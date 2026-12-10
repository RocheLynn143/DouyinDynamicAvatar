import "./style.css";
import { open } from "@tauri-apps/plugin-dialog";
import { invoke } from "@tauri-apps/api/core";

document.querySelector("#app").innerHTML = `
  <main class="shell">
    <header>
      <div class="brandmark">DA</div>
      <div><h1>Douyin Dynamic Avatar</h1><p>动态头像制作与兼容性研究工具</p></div>
      <span class="version">PORTABLE · 0.2.0</span>
    </header>
    <section class="hero">
      <div>
        <div class="eyebrow">MEDIA WORKSPACE</div>
        <h2>让每一帧，都恰到好处。</h2>
        <p>导入动态素材，预览并转换为方形动画 WebP。便携版已内置 FFmpeg，无需另外安装转换工具。</p>
      </div>
      <div class="avatar-frame">
        <div id="empty" class="empty">选择素材<br><small>预览区域</small></div>
        <img id="preview" hidden alt="转换后的动态头像预览">
      </div>
    </section>
    <section class="panel">
      <div class="panel-head">
        <div><h3>素材工作区</h3><p>支持 GIF / WebP / APNG / PNG / JPG / MP4 / MOV</p></div>
        <button id="choose" class="primary">＋ 导入素材</button>
      </div>
      <div class="fileline"><span id="filename">尚未选择文件</span><span id="fileinfo">—</span></div>
      <div class="controls">
        <label>输出尺寸<select id="size"><option value="512">512 × 512</option><option value="400">400 × 400</option><option value="256">256 × 256</option></select></label>
        <label>帧率<select id="fps"><option>15</option><option>20</option><option>24</option><option>30</option></select></label>
        <label>画质<select id="quality"><option>80</option><option>70</option><option>90</option><option>95</option></select></label>
        <button id="convert" disabled>转换动画 WebP</button>
      </div>
      <div id="status" class="status" role="status" aria-live="polite">等待导入素材。便携版转换引擎随软件一同提供。</div>
      <div class="resultline" id="resultline" hidden>
        <span>转换完成，结果保存在 Windows 临时目录。</span>
        <button id="show-result">复制结果路径</button>
      </div>
    </section>
    <section class="notice">
      <strong>兼容性提示</strong>
      <p>成功生成动画文件不代表抖音个人头像支持该格式。官方素材上传接口与个人头像更新是不同功能。本工具不调用未经验证的私有上传接口。</p>
    </section>
    <footer>LOCAL-FIRST · YOUR MEDIA STAYS ON YOUR DEVICE</footer>
  </main>`;

let selectedPath = null;
let lastOutputPath = "";
let previewUrl = null;
const $ = (id) => document.getElementById(id);

$("choose").addEventListener("click", async () => {
  try {
    const path = await open({
      multiple: false,
      filters: [{
        name: "动态及视频素材",
        extensions: ["gif", "webp", "apng", "png", "jpg", "jpeg", "mp4", "mov", "mkv"]
      }]
    });
    if (!path) return;
    selectedPath = path;
    $("filename").textContent = path.split(/[\\\\/]/).pop();
    $("fileinfo").textContent = "已导入";
    $("convert").disabled = false;
    $("resultline").hidden = true;
    $("status").textContent = "素材已选择。点击转换以生成方形动画 WebP。";
    $("empty").hidden = false;
    $("preview").hidden = true;
  } catch (error) {
    $("status").textContent = `无法打开文件选择窗口：${String(error)}`;
  }
});

$("convert").addEventListener("click", async () => {
  if (!selectedPath) return;
  $("convert").disabled = true;
  $("choose").disabled = true;
  $("status").textContent = "正在转换，请稍候……";
  try {
    const result = await invoke("convert_media", {
      inputPath: selectedPath,
      size: Number($("size").value),
      fps: Number($("fps").value),
      quality: Number($("quality").value)
    });
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = result.preview_url;
    lastOutputPath = result.output_path;
    $("preview").src = previewUrl;
    $("preview").hidden = false;
    $("empty").hidden = true;
    $("fileinfo").textContent = `${(result.bytes / 1024).toFixed(1)} KB`;
    $("status").textContent = "转换成功。动画预览已更新。";
    $("resultline").hidden = false;
  } catch (error) {
    $("status").textContent = `转换失败：${String(error)}`;
  } finally {
    $("convert").disabled = false;
    $("choose").disabled = false;
  }
});

$("show-result").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(lastOutputPath);
    $("status").textContent = "结果文件路径已复制。可粘贴到文件资源管理器地址栏打开。";
  } catch {
    $("status").textContent = `结果文件路径：${lastOutputPath}`;
  }
});