// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::process::{Child, Command};
use std::sync::{Arc, Mutex};
use tauri::{Manager, State};
use tauri::tray::{TrayIconBuilder, MouseButton, MouseButtonState};
use tauri_plugin_shell::ShellExt;

struct AppState {
    launcher_process: Arc<Mutex<Option<Child>>>,
    is_running: Arc<Mutex<bool>>,
}

#[tauri::command]
async fn start_launcher(state: State<'_, AppState>) -> Result<String, String> {
    let mut is_running = state.is_running.lock().unwrap();
    
    if *is_running {
        return Ok("启动器已在运行".to_string());
    }

    // 获取当前 exe 所在目录的父目录作为项目根目录
    let exe_path = std::env::current_exe()
        .map_err(|e| format!("获取程序路径失败: {}", e))?;
    let exe_dir = exe_path.parent()
        .ok_or("无法获取程序目录")?;
    
    // 路径解析:
    // 开发环境: comfyui-canvas-launcher/src-tauri/target/debug/xxx.exe
    //           -> 向上 4 级到 ComfyUI-Local-Infinite-Canvas/
    // 发布环境: ComfyUI-Local-Infinite-Canvas/comfyui-canvas-launcher.exe
    //           -> 当前目录就是根目录
    let root_dir = if exe_dir.ends_with("debug") || exe_dir.ends_with("release") {
        // target/debug -> target -> src-tauri -> comfyui-canvas-launcher -> 项目根
        exe_dir.parent()
            .and_then(|p| p.parent())
            .and_then(|p| p.parent())
            .and_then(|p| p.parent())
            .ok_or("无法解析项目根目录")?
    } else {
        // 发布环境,exe 在根目录
        exe_dir
    };

    let launcher_path = root_dir.join("launcher").join("start.mjs");
    
    if !launcher_path.exists() {
        return Err(format!("启动器脚本不存在: {:?}", launcher_path));
    }

    // 检查 node 是否可用
    let node_check = Command::new("node")
        .arg("--version")
        .output();
    
    if node_check.is_err() {
        return Err("Node.js 未安装或不在 PATH 中".to_string());
    }

    // 启动 Node.js 进程,在 Windows 上隐藏控制台窗口
    #[cfg(windows)]
    let child = {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x08000000;
        
        Command::new("node")
            .arg(launcher_path)
            .arg("--no-open")
            .current_dir(root_dir)
            .creation_flags(CREATE_NO_WINDOW)
            .spawn()
            .map_err(|e| format!("启动失败: {}", e))?
    };
    
    #[cfg(not(windows))]
    let child = Command::new("node")
        .arg(launcher_path)
        .arg("--no-open")
        .current_dir(root_dir)
        .spawn()
        .map_err(|e| format!("启动失败: {}", e))?;

    let mut process = state.launcher_process.lock().unwrap();
    *process = Some(child);
    *is_running = true;

    Ok("启动器已启动,正在拉起服务...".to_string())
}

#[tauri::command]
async fn stop_launcher(state: State<'_, AppState>) -> Result<String, String> {
    let mut process = state.launcher_process.lock().unwrap();
    let mut is_running = state.is_running.lock().unwrap();

    if let Some(mut child) = process.take() {
        child.kill().map_err(|e| format!("停止失败: {}", e))?;
        *is_running = false;
        Ok("启动器已停止".to_string())
    } else {
        Ok("启动器未运行".to_string())
    }
}

#[tauri::command]
async fn open_canvas(app: tauri::AppHandle) -> Result<(), String> {
    use tauri_plugin_shell::ShellExt;
    
    // 使用系统默认浏览器打开
    let shell = app.shell();
    shell.open("http://127.0.0.1:3000", None)
        .map_err(|e| format!("打开浏览器失败: {}", e))?;
    Ok(())
}

#[tauri::command]
async fn get_status(state: State<'_, AppState>) -> Result<bool, String> {
    let is_running = state.is_running.lock().unwrap();
    Ok(*is_running)
}

fn main() {
    let app_state = AppState {
        launcher_process: Arc::new(Mutex::new(None)),
        is_running: Arc::new(Mutex::new(false)),
    };

    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .manage(app_state)
        .setup(|app| {
            // 创建托盘图标
            let _ = TrayIconBuilder::new()
                .tooltip("ComfyUI 画布启动器")
                .on_tray_icon_event(|tray, event| {
                    if let tauri::tray::TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event {
                        let app = tray.app_handle();
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.show();
                            let _ = window.set_focus();
                        }
                    }
                })
                .build(app)?;

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            start_launcher,
            stop_launcher,
            open_canvas,
            get_status
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
