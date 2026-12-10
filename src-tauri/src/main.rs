#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::Serialize;
use std::{path::Path, process::Command, time::{SystemTime, UNIX_EPOCH}};
use tauri::Manager;

#[derive(Serialize)]
struct ConvertResult {
    output_path: String,
    preview_url: String,
    bytes: u64,
}

fn locate_ffmpeg(app: &tauri::AppHandle) -> Result<std::path::PathBuf, String> {
    if let Ok(resource_dir) = app.path().resource_dir() {
        let candidates = [
            resource_dir.join("resources").join("ffmpeg.exe"),
            resource_dir.join("ffmpeg.exe"),
        ];
        for candidate in candidates {
            if candidate.is_file() {
                return Ok(candidate);
            }
        }
    }

    // Also check beside the executable. This is the layout used by the portable ZIP.
    if let Ok(exe_path) = std::env::current_exe() {
        if let Some(exe_dir) = exe_path.parent() {
            let portable_ffmpeg = exe_dir.join("resources").join("ffmpeg.exe");
            if portable_ffmpeg.is_file() {
                return Ok(portable_ffmpeg);
            }
        }
    }

    // Developer fallback only. Portable releases are expected to contain the bundled binary.
    let path_candidate = if cfg!(windows) { "ffmpeg.exe" } else { "ffmpeg" };
    if Command::new(path_candidate).arg("-version").output().is_ok() {
        return Ok(std::path::PathBuf::from(path_candidate));
    }
    Err("未找到内置 FFmpeg。请确认你解压了完整的便携版 ZIP，并保留 resources 文件夹。".into())
}

#[tauri::command]
fn convert_media(
    app: tauri::AppHandle,
    input_path: String,
    size: u32,
    fps: u32,
    quality: u32
) -> Result<ConvertResult, String> {
    if !Path::new(&input_path).is_file() {
        return Err("输入文件不存在或无法访问".into());
    }
    if ![256, 400, 512].contains(&size) {
        return Err("不支持的输出尺寸".into());
    }
    if !(5..=30).contains(&fps) {
        return Err("帧率必须在 5–30 FPS 之间".into());
    }
    if !(40..=95).contains(&quality) {
        return Err("画质必须在 40–95 之间".into());
    }

    let ffmpeg = locate_ffmpeg(&app)?;
    let stamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_err(|e| e.to_string())?
        .as_millis();
    let output = std::env::temp_dir().join(format!("douyin-avatar-{stamp}.webp"));
    let filter = format!(
        "fps={fps},scale={size}:{size}:force_original_aspect_ratio=decrease,pad={size}:{size}:(ow-iw)/2:(oh-ih)/2:color=0x00000000"
    );

    let result = Command::new(ffmpeg)
        .args(["-y", "-hide_banner", "-loglevel", "error", "-i"])
        .arg(&input_path)
        .args(["-vf", &filter, "-an", "-c:v", "libwebp_anim", "-lossless", "0", "-quality"])
        .arg(quality.to_string())
        .args(["-loop", "0"])
        .arg(&output)
        .output()
        .map_err(|e| format!("无法启动 FFmpeg：{e}"))?;

    if !result.status.success() {
        let detail = String::from_utf8_lossy(&result.stderr);
        return Err(format!("媒体转换失败：{detail}"));
    }

    let bytes = std::fs::read(&output).map_err(|e| format!("读取转换结果失败：{e}"))?;
    if bytes.is_empty() {
        return Err("FFmpeg 输出文件为空".into());
    }
    let size_bytes = bytes.len() as u64;
    use base64::Engine;
    let encoded = base64::engine::general_purpose::STANDARD.encode(bytes);
    let preview_url = format!("data:image/webp;base64,{encoded}");

    Ok(ConvertResult {
        output_path: output.to_string_lossy().to_string(),
        preview_url,
        bytes: size_bytes,
    })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![convert_media])
        .run(tauri::generate_context!())
        .expect("error while running Tauri application");
}

fn main() {
    douyin_dynamic_avatar_lib::run();
}