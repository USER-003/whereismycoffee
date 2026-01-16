use std::process::{Command, Child};
use std::sync::Mutex;
use tauri::Manager;

#[cfg(windows)]
use std::os::windows::process::CommandExt;

// Windows flag to hide console window
#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x08000000;

// Store the backend process handle to kill it on app exit
static BACKEND_PROCESS: Mutex<Option<Child>> = Mutex::new(None);

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            // Get the path to the backend executable
            let resource_path = app.path().resource_dir()
                .expect("Failed to get resource directory");
            
            let backend_path = resource_path.join("backend").join("wheresmycoffee-backend.exe");
            
            println!("🚀 Starting backend from: {:?}", backend_path);
            
            // Start the backend process
            if backend_path.exists() {
                let backend_dir = backend_path.parent().unwrap();
                
                #[cfg(windows)]
                let result = Command::new(&backend_path)
                    .current_dir(backend_dir)
                    .creation_flags(CREATE_NO_WINDOW)
                    .spawn();
                
                #[cfg(not(windows))]
                let result = Command::new(&backend_path)
                    .current_dir(backend_dir)
                    .spawn();
                
                match result {
                    Ok(child) => {
                        println!("✅ Backend started with PID: {}", child.id());
                        *BACKEND_PROCESS.lock().unwrap() = Some(child);
                    }
                    Err(e) => {
                        eprintln!("❌ Failed to start backend: {}", e);
                    }
                }
            } else {
                println!("⚠️ Backend executable not found at {:?}", backend_path);
                println!("   (This is normal during development)");
            }

            // Setup logging in debug mode
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            
            Ok(())
        })
        .on_window_event(|window, event| {
            // Kill backend when main window is closed
            if let tauri::WindowEvent::Destroyed = event {
                if window.label() == "main" {
                    if let Some(mut child) = BACKEND_PROCESS.lock().unwrap().take() {
                        println!("🛑 Stopping backend process...");
                        let _ = child.kill();
                    }
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
