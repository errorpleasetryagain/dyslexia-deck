use std::fs;
use std::path::PathBuf;
use tauri::command;

fn notes_dir() -> PathBuf {
    let home = dirs::home_dir().expect("could not find home directory");
    home.join("Documents").join("DyslexiaDeck").join("notes")
}

#[command]
fn ensure_notes_dir() -> Result<String, String> {
    let dir = notes_dir();
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.to_string_lossy().to_string())
}

#[command]
fn save_file(path: String, content: String) -> Result<(), String> {
    let path = PathBuf::from(&path);
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    fs::write(&path, &content).map_err(|e| e.to_string())
}

#[command]
fn read_file(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| e.to_string())
}

#[command]
fn list_files() -> Result<Vec<String>, String> {
    let dir = notes_dir();
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;

    let mut files: Vec<String> = fs::read_dir(&dir)
        .map_err(|e| e.to_string())?
        .filter_map(|entry| {
            let entry = entry.ok()?;
            let path = entry.path();
            if path.extension().map_or(false, |ext| ext == "md") {
                Some(path.to_string_lossy().to_string())
            } else {
                None
            }
        })
        .collect();

    files.sort();
    Ok(files)
}

#[command]
fn create_new_file(name: String) -> Result<String, String> {
    let dir = notes_dir();
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;

    let sanitized = name
        .chars()
        .map(|c| if c.is_alphanumeric() || c == '-' || c == '_' || c == ' ' { c } else { '_' })
        .collect::<String>();

    let filename = if sanitized.ends_with(".md") {
        sanitized
    } else {
        format!("{}.md", sanitized)
    };

    let path = dir.join(&filename);
    let header = format!("# {}\n\n", filename.trim_end_matches(".md"));
    fs::write(&path, &header).map_err(|e| e.to_string())?;

    Ok(path.to_string_lossy().to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            ensure_notes_dir,
            save_file,
            read_file,
            list_files,
            create_new_file,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
