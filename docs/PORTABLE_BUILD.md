# Portable Windows build notes

The GitHub Actions workflow creates a folder containing the Tauri executable and its bundled `resources/ffmpeg.exe`, then ZIPs that folder as a portable package.

The EXE must remain beside the `resources` directory. This is a portable folder package, not a single-file self-extracting executable.

The build uses a Windows x64 GitHub-hosted runner. The workflow artifact is intended for Windows 10/11 x64. WebView2 Runtime remains a Windows system prerequisite.