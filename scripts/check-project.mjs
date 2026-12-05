import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const required = [
  "package.json",
  "capacitor.config.json",
  "www/index.html",
  "www/styles.css",
  "www/app.js",
  "www/assets/product-storage-shelf.jpg",
  "scripts/strip-network-permission.mjs",
  ".github/workflows/android-debug.yml",
  "GITHUB_UPLOAD_GUIDE.md"
];

const missing = required.filter((file) => !fs.existsSync(path.join(root, file)));
if (missing.length) {
  console.error("缺少必要文件：", missing.join(", "));
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(path.join(root, "capacitor.config.json"), "utf8"));
if (config.webDir !== "www") {
  console.error("Capacitor webDir 必须指向 www。");
  process.exit(1);
}

const html = fs.readFileSync(path.join(root, "www/index.html"), "utf8");
for (const localRef of ['href="./styles.css"', 'src="./app.js"']) {
  if (!html.includes(localRef)) {
    console.error(`index.html 缺少本地资源引用：${localRef}`);
    process.exit(1);
  }
}

const localSources = ["www/index.html", "www/styles.css", "www/app.js"];
const remotePattern = /https?:\/\//i;
const networkApis = [
  /\bfetch\s*\(/,
  /\bXMLHttpRequest\b/,
  /\bWebSocket\s*\(/,
  /\bEventSource\s*\(/
];

for (const file of localSources) {
  const source = fs.readFileSync(path.join(root, file), "utf8");
  if (remotePattern.test(source)) {
    console.error(`发现远程 URL，请改为本地资源：${file}`);
    process.exit(1);
  }
  if (networkApis.some((pattern) => pattern.test(source))) {
    console.error(`发现网络请求 API，请确认是否符合离线要求：${file}`);
    process.exit(1);
  }
}

console.log("检查通过：必需文件齐全，webDir 与本地资源引用正确。");
console.log("检查通过：前端未发现远程 URL 或网络请求 API。");
console.log("说明：Android Manifest 的网络权限会在原生平台生成后由独立脚本移除并复核。");
