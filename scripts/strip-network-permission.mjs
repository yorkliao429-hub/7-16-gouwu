import fs from "node:fs";

const manifestPath = "android/app/src/main/AndroidManifest.xml";
if (!fs.existsSync(manifestPath)) {
  console.error(`找不到 ${manifestPath}。请先执行 npx cap add android。`);
  process.exit(1);
}

const targets = [
  "android.permission.INTERNET",
  "android.permission.ACCESS_NETWORK_STATE"
];

let xml = fs.readFileSync(manifestPath, "utf8");
const rootMatch = xml.match(/<manifest\b[^>]*>/s);
if (!rootMatch) {
  console.error("AndroidManifest.xml 中找不到 manifest 根元素。");
  process.exit(1);
}

const permissionTag = /<uses-permission\b(?=[^>]*android:name=["']android\.permission\.(?:INTERNET|ACCESS_NETWORK_STATE)["'])[^>]*\/\s*>/g;
xml = xml.replace(permissionTag, "");

// Add the tools namespace required by Android manifest merger.
const currentRoot = xml.match(/<manifest\b[^>]*>/s)?.[0];
if (!currentRoot) {
  console.error("无法读取 manifest 根元素。");
  process.exit(1);
}
if (!/\bxmlns:tools=/.test(currentRoot)) {
  xml = xml.replace(currentRoot, currentRoot.replace(/>$/, ' xmlns:tools="http://schemas.android.com/tools">'));
}

// Remove any previous copies of our directives, then insert exactly one of each.
xml = xml.replace(
  /<uses-permission\b(?=[^>]*tools:node=["']remove["'])(?=[^>]*android:name=["']android\.permission\.(?:INTERNET|ACCESS_NETWORK_STATE)["'])[^>]*\/\s*>/g,
  ""
);
const directives = targets
  .map((permission) => `    <uses-permission android:name="${permission}" tools:node="remove" />`)
  .join("\n");

const finalRoot = xml.match(/<manifest\b[^>]*>/s)?.[0];
xml = xml.replace(finalRoot, `${finalRoot}\n${directives}`);

fs.writeFileSync(manifestPath, xml, "utf8");

for (const permission of targets) {
  const escaped = permission.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const directive = new RegExp(
    `<uses-permission\\b(?=[^>]*android:name=["']${escaped}["'])(?=[^>]*tools:node=["']remove["'])[^>]*\\/\\s*>`
  );
  if (!directive.test(xml)) {
    console.error(`缺少网络权限移除指令：${permission}`);
    process.exit(1);
  }
}

console.log("已添加 Android Manifest Merger 移除指令：");
console.log(" - android.permission.INTERNET");
console.log(" - android.permission.ACCESS_NETWORK_STATE");
console.log("请在 APK 构建后检查 merged manifest，确认权限确实未进入最终应用。");
