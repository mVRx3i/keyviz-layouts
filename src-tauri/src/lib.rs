use std::sync::Mutex;

use tauri::{
    image::Image,
    include_image,
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Manager, WebviewWindowBuilder,
};

mod app;
use app::commands::{
    detect_keyboard_layout, get_keyboard_layout, get_notice_preferences, hide_settings_window,
    list_font_families, log, quit, quit_app, reset_notice_preferences, set_keyboard_layout,
    set_locale, set_main_window_monitor, set_notice_preference, set_toggle_shortcut,
};
use app::event::start_listener;
use app::state::{tray_labels, AppState, TrayMenuItems};
use app::window::config_window;
use tauri_plugin_store::StoreExt;

// Sizes are in logical pixels, the unit the window builder takes.
const SETTINGS_DEFAULT_SIZE: (f64, f64) = (800.0, 640.0);
const SETTINGS_MIN_SIZE: (f64, f64) = (650.0, 480.0);
const SETTINGS_MAX_SIZE: (f64, f64) = (1000.0, 800.0);

fn clamp_to_settings_limits(value: f64, min: f64, max: f64) -> f64 {
    if value.is_finite() {
        value.clamp(min, max)
    } else {
        min
    }
}

/// Reads the size the settings window had when the app last closed, so it opens
/// the same way again. A missing or broken value falls back to the default.
fn saved_settings_window_size(app: &tauri::AppHandle) -> (f64, f64) {
    let Ok(store) = app.store("store.json") else {
        return SETTINGS_DEFAULT_SIZE;
    };
    let Some(size) = store.get("settings_window_size") else {
        return SETTINGS_DEFAULT_SIZE;
    };
    let dimension = |key: &str, fallback: f64, min: f64, max: f64| {
        size.get(key)
            .and_then(|value| value.as_f64())
            .map(|value| clamp_to_settings_limits(value, min, max))
            .unwrap_or(fallback)
    };

    (
        dimension("width", SETTINGS_DEFAULT_SIZE.0, SETTINGS_MIN_SIZE.0, SETTINGS_MAX_SIZE.0),
        dimension("height", SETTINGS_DEFAULT_SIZE.1, SETTINGS_MIN_SIZE.1, SETTINGS_MAX_SIZE.1),
    )
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .device_event_filter(tauri::DeviceEventFilter::Always)
        .plugin(tauri_plugin_single_instance::init(|_, __, ___| {}))
        .plugin(tauri_plugin_prevent_default::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // prepare window
            if let Some(window) = app.get_webview_window("main") {
                config_window(&window);
            }

            let app_handle = app.handle();
            let mut app_state = AppState::new(&app_handle);
            let labels = tray_labels(&app_state.locale);

            // tray actions
            let toggle_item = MenuItem::with_id(app, "toggle", labels.stop, true, None::<&str>)?;
            let settings_item =
                MenuItem::with_id(app, "settings", labels.settings, true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", labels.quit, true, None::<&str>)?;

            app_state.tray_menu_items = Some(TrayMenuItems {
                toggle: toggle_item.clone(),
                settings: settings_item.clone(),
                quit: quit_item.clone(),
            });
            app.manage(Mutex::new(app_state));

            // start global input listener
            start_listener(app_handle.clone(), toggle_item.clone());

            // setup tray menu
            let menu = Menu::with_items(app, &[&toggle_item, &settings_item, &quit_item])?;
            let _ = TrayIconBuilder::with_id("keyviz-tray")
                .icon(Image::from(include_image!("icons/tray.png")))
                .menu(&menu)
                .show_menu_on_left_click(true)
                .on_menu_event(move |app, event| match event.id.as_ref() {
                    "toggle" => {
                        let state = app.state::<Mutex<AppState>>();
                        let mut app_state = state.lock().unwrap();
                        app_state.toggle_listener(app, &toggle_item);
                    }
                    "settings" => {
                        // the window may be hidden in the tray, so show it again
                        if let Some(window) = app.get_webview_window("settings") {
                            let _ = window.show();
                            let _ = window.set_focus();
                            return;
                        }
                        let webview_url = tauri::WebviewUrl::App("index.html#/settings".into());
                        // The window draws its own bar: no native border, and the
                        // rounded corners come from CSS over a transparent window.
                        // It also opens with the size it had when the app closed.
                        let (width, height) = saved_settings_window_size(app);
                        WebviewWindowBuilder::new(app, "settings", webview_url.clone())
                            .title("Keyviz Layouts")
                            .inner_size(width, height)
                            .min_inner_size(SETTINGS_MIN_SIZE.0, SETTINGS_MIN_SIZE.1)
                            .max_inner_size(SETTINGS_MAX_SIZE.0, SETTINGS_MAX_SIZE.1)
                            .maximizable(false)
                            .decorations(false)
                            .transparent(true)
                            .shadow(false)
                            .build()
                            .unwrap();
                    }
                    "quit" => quit(app),
                    _ => println!("um... what?"),
                })
                .build(app);

            Ok(())
        })
        .on_window_event(|window, event| {
            #[cfg(target_os = "windows")]
            if window.label() == "main" && matches!(event, tauri::WindowEvent::Destroyed) {
                app::window::stop_keeping_on_top();
            }

            if window.label() != "settings" {
                return;
            }
            match event {
                // closing the settings window closes the whole app, like the
                // close button of its own bar
                tauri::WindowEvent::CloseRequested { .. } => {
                    quit(window.app_handle());
                }
                _ => {}
            }
        })
        .invoke_handler(tauri::generate_handler![
            log,
            set_locale,
            set_toggle_shortcut,
            set_main_window_monitor,
            get_keyboard_layout,
            set_keyboard_layout,
            detect_keyboard_layout,
            list_font_families,
            hide_settings_window,
            quit_app,
            get_notice_preferences,
            set_notice_preference,
            reset_notice_preferences
        ])
        .build(tauri::generate_context!())
        .expect("error while building tauri application");
    #[cfg(target_os = "macos")]
    let app = {
        let mut app = app;
        app.set_activation_policy(tauri::ActivationPolicy::Accessory);
        app
    };

    app.run(|_, _| {});
}
