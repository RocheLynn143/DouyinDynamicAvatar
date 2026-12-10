# Douyin Dynamic Avatar

A Windows desktop utility for preparing animated avatar media and documenting compatibility tests.

## What this project does

- Imports GIF, animated WebP, APNG, PNG, JPEG and common video formats.
- Converts supported media to a square animated WebP.
- Uses a bundled FFmpeg executable in the portable release; users do not need to install FFmpeg.
- Builds on GitHub Actions. No local Node.js, Rust, Visual Studio, Git or compiler setup is required for end users.

## Important platform limitation

This tool prepares media files. It does **not** upload an avatar to Douyin and does not claim that arbitrary GIF/WebP/MP4 files are accepted as animated personal profile photos. Public enterprise material-upload APIs are not personal-avatar update APIs. Do not use private endpoints, replay private requests, or bypass account security.

## End-user installation

1. Download `DouyinDynamicAvatar-windows-x64-portable.zip` from the GitHub Actions artifact or GitHub Release.
2. Extract the entire ZIP to a normal folder.
3. Run `douyin-dynamic-avatar.exe`.
4. Keep the `resources` folder beside the EXE. Do not move the EXE out of that folder.

Windows WebView2 Runtime is required by the Tauri desktop shell. Most current Windows 10/11 systems already include it. If Windows reports that WebView2 is missing, install the official Microsoft WebView2 Runtime.

## Build without a local development environment

The repository includes `.github/workflows/build-windows.yml`.

- Open the repository on GitHub.
- Select **Actions**.
- Select **Build Windows portable app**.
- Click **Run workflow**.
- Wait for the green check mark.
- Open the completed workflow run and download the `DouyinDynamicAvatar-windows-x64-portable` artifact.

For a public release, push a tag such as `v0.2.0`; the workflow will attach the ZIP to a GitHub Release.

## Project development

The GitHub runner installs Node.js, Rust and the Windows build tools, downloads FFmpeg, and performs the build remotely. End users do not need those development tools.

## License and third-party notices

The application source is MIT licensed. FFmpeg is a separate third-party component and retains its own license. The build workflow currently downloads a Windows FFmpeg essentials build from Gyan.dev. Before distributing public releases, review the exact FFmpeg build configuration and its license obligations, and include the corresponding notices/source offer where required.

Unofficial community project; not affiliated with Douyin or ByteDance.