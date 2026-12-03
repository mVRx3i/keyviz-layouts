use std::sync::Mutex;

use tauri::{Manager, PhysicalPosition, PhysicalSize};
use tauri_plugin_store::StoreExt;

use crate::app::state::{detect_system_keyboard_layout, AppState, SUPPORTED_KEYBOARD_LAYOUTS};

#[tauri::command]
pub fn log(message: String) {
    println!("[LOG] {}", message);
}

#[tauri::command]
pub fn set_toggle_shortcut(app: tauri::AppHandle, shortcut: Vec<String>) {
    let state = app.state::<Mutex<AppState>>();
    let mut app_state = state.lock().unwrap();
    app_state.toggle_shortcut = shortcut;
}

#[tauri::command]
pub fn set_locale(app: tauri::AppHandle, locale: String) -> Result<(), String> {
    let state = app.state::<Mutex<AppState>>();
    let mut app_state = state
        .lock()
        .map_err(|error| format!("Failed to access app state: {error}"))?;
    app_state.set_locale(&app, &locale)
}

#[tauri::command]
pub fn get_keyboard_layout(app: tauri::AppHandle) -> Result<String, String> {
    let state = app.state::<Mutex<AppState>>();
    let app_state = state
        .lock()
        .map_err(|error| format!("Failed to access app state: {error}"))?;
    Ok(app_state.keyboard_layout.clone())
}

#[tauri::command]
pub fn set_keyboard_layout(app: tauri::AppHandle, layout: String) -> Result<(), String> {
    if !SUPPORTED_KEYBOARD_LAYOUTS.contains(&layout.as_str()) {
        return Err(format!("Unsupported keyboard layout: {layout}"));
    }

    let store = app
        .store("store.json")
        .map_err(|error| format!("Failed to load settings store: {error}"))?;
    store.set("keyboard_layout", layout.clone());
    store
        .save()
        .map_err(|error| format!("Failed to save keyboard layout: {error}"))?;

    let state = app.state::<Mutex<AppState>>();
    let mut app_state = state
        .lock()
        .map_err(|error| format!("Failed to access app state: {error}"))?;
    app_state.keyboard_layout = layout;

    Ok(())
}

#[tauri::command]
pub fn detect_keyboard_layout(app: tauri::AppHandle) -> Result<String, String> {
    let layout = detect_system_keyboard_layout().to_string();
    set_keyboard_layout(app, layout.clone())?;
    Ok(layout)
}

#[tauri::command]
pub fn set_main_window_monitor(app: tauri::AppHandle, monitor_name: String) {
    let state = app.state::<Mutex<AppState>>();
    let mut app_state = state.lock().unwrap();

    if app_state.monitor_name == Some(monitor_name.clone()) {
        return;
    }

    if let Some(window) = app.get_webview_window("main") {
        let monitors = window.available_monitors().unwrap_or_default();
        let target_monitor = monitors.iter().find(|m| m.name() == Some(&monitor_name));

        if let Some(monitor) = target_monitor {
            let position = monitor.position();
            let size = monitor.size();
            let scale = monitor.scale_factor();

            // Update AppState
            app_state.monitor_name = Some(monitor_name.clone());
            app_state.monitor_scale = scale;
            app_state.monitor_position = (position.x, position.y);

            // Update window
            // a fullscreen window can't leave its monitor
            #[cfg(target_os = "windows")]
            window.set_fullscreen(false).unwrap_or(());
            window
                .set_position(PhysicalPosition {
                    x: position.x,
                    y: position.y,
                })
                .unwrap_or(());
            window
                .set_size(PhysicalSize {
                    width: size.width,
                    height: size.height,
                })
                .unwrap_or(());
            #[cfg(target_os = "windows")]
            window.set_fullscreen(true).unwrap_or(());
        }
    }
}
