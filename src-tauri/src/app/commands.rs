use std::sync::Mutex;

use tauri::{Manager, PhysicalPosition, PhysicalSize};
use tauri_plugin_store::StoreExt;

use crate::app::state::{detect_system_keyboard_layout, AppState, SUPPORTED_KEYBOARD_LAYOUTS};

#[tauri::command]
pub fn log(message: String) {
    println!("[LOG] {}", message);
}

/// Saves the size of the settings window in logical pixels, the same unit the
/// window builder uses when it opens the window again.
pub fn save_settings_window_size(app: &tauri::AppHandle) {
    let Some(window) = app.get_webview_window("settings") else {
        return;
    };
    let Ok(size) = window.inner_size() else {
        return;
    };
    let scale = window.scale_factor().unwrap_or(1.0);
    let logical = size.to_logical::<f64>(scale);

    if let Ok(store) = app.store("store.json") {
        store.set(
            "settings_window_size",
            serde_json::json!({ "width": logical.width, "height": logical.height }),
        );
    }
}

/// Saves the pending settings and then closes the whole app. The close button,
/// Alt+F4 and the tray quit item all go through here, so no change is lost.
pub fn quit(app: &tauri::AppHandle) {
    save_settings_window_size(app);
    if let Ok(store) = app.store("store.json") {
        let _ = store.save();
    }
    app.exit(0);
}

/// Hides the settings window and keeps the app running in the tray.
#[tauri::command]
pub fn hide_settings_window(app: tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("settings") {
        let _ = window.hide();
    }
}

#[tauri::command]
pub fn quit_app(app: tauri::AppHandle) {
    quit(&app);
}

#[derive(serde::Serialize)]
pub struct NoticePreferences {
    pub hide_minimize_notice: bool,
    pub hide_quit_notice: bool,
}

fn notice_key(notice: &str) -> Result<&'static str, String> {
    match notice {
        "minimize" => Ok("hide_minimize_notice"),
        "quit" => Ok("hide_quit_notice"),
        _ => Err(format!("Unknown notice: {notice}")),
    }
}

#[tauri::command]
pub fn get_notice_preferences(app: tauri::AppHandle) -> Result<NoticePreferences, String> {
    let store = app
        .store("store.json")
        .map_err(|error| format!("Failed to load settings store: {error}"))?;
    let flag = |key: &str| {
        store
            .get(key)
            .and_then(|value| value.as_bool())
            .unwrap_or(false)
    };

    Ok(NoticePreferences {
        hide_minimize_notice: flag("hide_minimize_notice"),
        hide_quit_notice: flag("hide_quit_notice"),
    })
}

/// Saves a "do not show again" flag right away, so the preference is kept even
/// when the app exits immediately after.
#[tauri::command]
pub fn set_notice_preference(
    app: tauri::AppHandle,
    notice: String,
    hidden: bool,
) -> Result<(), String> {
    let key = notice_key(&notice)?;
    let store = app
        .store("store.json")
        .map_err(|error| format!("Failed to load settings store: {error}"))?;
    store.set(key, hidden);
    store
        .save()
        .map_err(|error| format!("Failed to save the notice preference: {error}"))
}

#[tauri::command]
pub fn reset_notice_preferences(app: tauri::AppHandle) -> Result<(), String> {
    let store = app
        .store("store.json")
        .map_err(|error| format!("Failed to load settings store: {error}"))?;
    store.set("hide_minimize_notice", false);
    store.set("hide_quit_notice", false);
    store
        .save()
        .map_err(|error| format!("Failed to save the notice preferences: {error}"))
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

/// Lists the font families installed on the system.
///
/// The settings window uses this to offer every font available on the machine
/// instead of a fixed list. Only Windows can enumerate them through GDI; other
/// platforms get a small, sensible fallback list.
#[cfg(target_os = "windows")]
#[tauri::command]
pub fn list_font_families() -> Result<Vec<String>, String> {
    use windows::Win32::Foundation::{HWND, LPARAM};
    use windows::Win32::Graphics::Gdi::{
        EnumFontFamiliesExW, GetDC, ReleaseDC, DEFAULT_CHARSET, LOGFONTW, TEXTMETRICW,
    };

    unsafe extern "system" fn collect_font(
        logfont: *const LOGFONTW,
        _text_metric: *const TEXTMETRICW,
        _font_type: u32,
        lparam: LPARAM,
    ) -> i32 {
        let fonts = &mut *(lparam.0 as *mut Vec<String>);
        let face_name = &(*logfont).lfFaceName;
        let length = face_name
            .iter()
            .position(|character| *character == 0)
            .unwrap_or(face_name.len());
        let name = String::from_utf16_lossy(&face_name[..length]);

        // Names starting with '@' are vertical-writing variants of the same
        // family, so they are not useful in a regular font picker.
        if !name.is_empty() && !name.starts_with('@') {
            fonts.push(name);
        }

        1
    }

    unsafe {
        let hdc = GetDC(HWND(0));
        if hdc.is_invalid() {
            return Err("Failed to get a device context for font enumeration".to_string());
        }

        let logfont = LOGFONTW {
            lfCharSet: DEFAULT_CHARSET,
            ..Default::default()
        };
        let mut fonts: Vec<String> = Vec::new();

        EnumFontFamiliesExW(
            hdc,
            &logfont,
            Some(collect_font),
            LPARAM(&mut fonts as *mut _ as isize),
            0,
        );
        ReleaseDC(HWND(0), hdc);

        fonts.sort_by_key(|font| font.to_lowercase());
        fonts.dedup_by(|left, right| left.eq_ignore_ascii_case(right));

        Ok(fonts)
    }
}

#[cfg(not(target_os = "windows"))]
#[tauri::command]
pub fn list_font_families() -> Result<Vec<String>, String> {
    Ok(vec![
        "Inter Variable".to_string(),
        "Arial".to_string(),
        "Helvetica".to_string(),
        "Verdana".to_string(),
        "Georgia".to_string(),
        "Courier New".to_string(),
    ])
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
