use std::{sync::Mutex, thread};

use rdev::{listen, Button, EventType, Key};
use serde::Serialize;
use tauri::{menu::MenuItem, AppHandle, Emitter, Manager, Wry};

use crate::app::state::AppState;

#[derive(Debug, Clone, Serialize)]
#[serde(tag = "type")]
pub enum InputEvent {
    KeyEvent { pressed: bool, name: String },
    MouseButtonEvent { pressed: bool, button: MouseButton },
    MouseMoveEvent { x: f64, y: f64 },
    MouseWheelEvent { delta_x: i64, delta_y: i64 },
}

#[derive(Debug, Clone, Serialize)]
pub enum MouseButton {
    Left,
    Right,
    Middle,
    Back,
    Forward,
    Other,
}

pub fn map_mouse_button(button: Button) -> MouseButton {
    match button {
        Button::Left => MouseButton::Left,
        Button::Right => MouseButton::Right,
        Button::Middle => MouseButton::Middle,
        // Common side-button codes across Windows, macOS, and Linux/X11.
        Button::Unknown(code) if matches!(code, 1 | 3 | 8) => MouseButton::Back,
        Button::Unknown(code) if matches!(code, 2 | 4 | 9) => MouseButton::Forward,
        _ => MouseButton::Other,
    }
}

/// Windows virtual-key code of a key, used to ask the system whether the key
/// is still held down.
#[cfg(target_os = "windows")]
fn key_code(key: Key) -> Option<i32> {
    rdev::win_code_from_key(key)
        .filter(|code| *code != 0)
        .map(|code| code as i32)
}

/// `true` when Windows still reports this key as held down.
#[cfg(target_os = "windows")]
fn key_is_down(code: i32) -> bool {
    let state = unsafe { winapi::um::winuser::GetAsyncKeyState(code) };
    (state as u16 & 0x8000) != 0
}

/// Releases keys that Windows no longer sees as held down.
///
/// Ctrl+Alt+Del and Win+L switch to a secure desktop, where the global hook
/// gets no events. The key-up of those keys is lost, so the overlay keeps them
/// in the combination and adds every new key to it. This checks the real state
/// of each held key and emits the missing key-up.
#[cfg(target_os = "windows")]
fn start_stuck_key_watchdog(app_handle: AppHandle) {
    thread::spawn(move || loop {
        thread::sleep(std::time::Duration::from_millis(200));

        let state = app_handle.state::<Mutex<AppState>>();
        let (listening, released) = {
            let mut app_state = state.lock().unwrap();
            if app_state.pressed_keys.is_empty() {
                continue;
            }

            let released: Vec<String> = app_state
                .pressed_keys
                .iter()
                .filter(|name| match app_state.pressed_key_codes.get(*name) {
                    Some(code) => !key_is_down(*code),
                    None => false,
                })
                .cloned()
                .collect();
            if released.is_empty() {
                continue;
            }

            let listening = app_state.listening;
            app_state.pressed_keys.retain(|name| !released.contains(name));
            for name in &released {
                app_state.pressed_key_codes.remove(name);
            }
            (listening, released)
        };

        if !listening {
            continue;
        }
        for name in released {
            let _ = app_handle.emit("input-event", InputEvent::KeyEvent { pressed: false, name });
        }
    });
}

pub fn start_listener(app_handle: AppHandle, toggle_menu_item: MenuItem<Wry>) {
    #[cfg(target_os = "windows")]
    start_stuck_key_watchdog(app_handle.clone());

    thread::spawn(move || {
        println!("Starting global input listener...");

        if let Err(err) = listen(move |event| {
            // get app state
            let state = app_handle.state::<Mutex<AppState>>();
            let mut app_state = state.lock().unwrap();

            // track pressed keys
            if let EventType::KeyPress(key) = event.event_type {
                let key_name = format!("{:?}", key);
                // If the name contains parenthesis (like "RawKey(123)", "Unknown()"), ignore it.
                if key_name.contains('(') {
                    return;
                }
                // if key is already marked as pressed, ignore repeat
                if app_state.pressed_keys.contains(&key_name) {
                    return;
                }
                // remember the key code to check later if Windows still sees
                // it held down
                #[cfg(target_os = "windows")]
                {
                    if let Some(code) = key_code(key) {
                        app_state.pressed_key_codes.insert(key_name.clone(), code);
                    }
                }
                // record key as pressed
                app_state.pressed_keys.push(key_name);
                // check if toggle shortcut is pressed
                if app_state.toggle_shortcut == app_state.pressed_keys {
                    app_state.toggle_listener(&app_handle, &toggle_menu_item);

                    if !app_state.listening {
                        // emit key releases for all pressed keys
                        for key_name in &app_state.pressed_keys {
                            app_handle
                                .emit_to(
                                    "main",
                                    "input-event",
                                    InputEvent::KeyEvent {
                                        pressed: false,
                                        name: key_name.clone(),
                                    },
                                )
                                .unwrap()
                        }
                    }
                }
            } else if let EventType::KeyRelease(key) = event.event_type {
                let key_name = format!("{:?}", key);
                if key_name.contains('(') {
                    return;
                }
                // remove key from pressed keys
                app_state.pressed_keys.retain(|k| k != &key_name);
                #[cfg(target_os = "windows")]
                app_state.pressed_key_codes.remove(&key_name);
            }

            // emit event if listening
            if !app_state.listening {
                return;
            }
            let input_event = match event.event_type {
                EventType::KeyPress(key) => Some(InputEvent::KeyEvent {
                    pressed: true,
                    name: format!("{:?}", key),
                }),
                EventType::KeyRelease(key) => Some(InputEvent::KeyEvent {
                    pressed: false,
                    name: format!("{:?}", key),
                }),
                EventType::ButtonPress(button) => Some(InputEvent::MouseButtonEvent {
                    pressed: true,
                    button: map_mouse_button(button),
                }),
                EventType::ButtonRelease(button) => Some(InputEvent::MouseButtonEvent {
                    button: map_mouse_button(button),
                    pressed: false,
                }),
                EventType::MouseMove { x, y } => {
                    // Convert Physical -> Logical
                    #[cfg(target_os = "macos")]
                    let (logical_x, logical_y) = (
                        x - app_state.monitor_position.0 as f64,
                        y - app_state.monitor_position.1 as f64,
                    );

                    #[cfg(not(target_os = "macos"))]
                    let (logical_x, logical_y) = {
                        let (offset_x, offset_y) = app_state.monitor_position;
                        (x - offset_x as f64, y - offset_y as f64)
                    };

                    Some(InputEvent::MouseMoveEvent {
                        x: logical_x,
                        y: logical_y,
                    })
                }
                EventType::Wheel { delta_x, delta_y } => {
                    Some(InputEvent::MouseWheelEvent { delta_x, delta_y })
                }
            };

            app_handle.emit("input-event", input_event).unwrap();
        }) {
            eprintln!("rdev listen failed: {:?}", err);
        }
    });
}
