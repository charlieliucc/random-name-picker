#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use rusqlite::Connection;
use std::{path::PathBuf, sync::Mutex};
use tauri::{Manager, State};

struct Database(Mutex<Connection>);

fn open(dir: PathBuf) -> Result<Connection, Box<dyn std::error::Error>> {
    std::fs::create_dir_all(&dir)?;
    let conn = Connection::open(dir.join("classroom.db"))?;
    conn.execute_batch("PRAGMA locking_mode=EXCLUSIVE;
        PRAGMA synchronous=FULL;
        BEGIN EXCLUSIVE;
        CREATE TABLE IF NOT EXISTS classroom(id INTEGER PRIMARY KEY CHECK(id=1), data TEXT NOT NULL);
        COMMIT;")?;
    Ok(conn)
}

#[tauri::command]
fn load(db: State<Database>) -> Result<Option<String>, String> {
    use rusqlite::OptionalExtension;
    db.0.lock().unwrap().query_row("SELECT data FROM classroom WHERE id=1", [], |r| r.get(0))
        .optional().map_err(|e| e.to_string())
}

#[tauri::command]
fn save(data: String, db: State<Database>) -> Result<(), String> {
    db.0.lock().unwrap().execute("INSERT OR REPLACE INTO classroom VALUES(1, ?1)", [data])
        .map(|_| ()).map_err(|e| e.to_string())
}

#[tauri::command]
async fn export_record(name: String, content: String) -> Result<(), String> {
    let safe: String = name.chars().take(70).map(|c| {
        if c.is_control() || r#"\/:*?"<>|"#.contains(c) { '_' } else { c }
    }).collect();
    if let Some(file) = rfd::AsyncFileDialog::new()
        .set_file_name(format!("{safe}-课堂记录.txt")).add_filter("文本文件", &["txt"])
        .save_file().await {
        file.write(content.as_bytes()).await.map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
async fn ask(message: String) -> bool {
    rfd::AsyncMessageDialog::new().set_title("CC课堂点名神器")
        .set_description(message).set_buttons(rfd::MessageButtons::OkCancel)
        .show().await == rfd::MessageDialogResult::Ok
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let dir = if cfg!(feature = "portable") {
                std::env::current_exe()?.parent().unwrap().join("Data")
            } else {
                app.path().app_data_dir()?
            };
            match open(dir.clone()) {
                Ok(conn) => { app.manage(Database(Mutex::new(conn))); }
                Err(error) => {
                    rfd::MessageDialog::new().set_title("无法打开课堂数据")
                        .set_description(format!("请关闭重复运行的程序，并检查目录是否可写。\n{}\n{error}", dir.display()))
                        .show();
                    std::process::exit(1);
                }
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![load, save, export_record, ask])
        .run(tauri::generate_context!()).expect("启动失败");
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn portable_reopen() {
        let dir = std::env::temp_dir().join(format!("课堂测试-{}", std::process::id()));
        let conn = open(dir.clone()).unwrap();
        conn.execute("INSERT INTO classroom VALUES(1, '测试班')", []).unwrap();
        drop(conn);
        let moved = dir.with_extension("moved");
        std::fs::rename(dir, &moved).unwrap();
        let conn = open(moved.clone()).unwrap();
        assert_eq!(conn.query_row("SELECT data FROM classroom", [], |r| r.get::<_,String>(0)).unwrap(), "测试班");
        drop(conn);
        std::fs::remove_file(moved.join("classroom.db")).unwrap();
        std::fs::remove_dir(moved).unwrap();
    }
}
