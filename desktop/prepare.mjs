import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
mkdirSync("dist", { recursive: true });
for (const file of ["style.css","logo.svg","landscape.svg","resources/voice","vendor/xlsx.full.min.js","vendor/LICENSE","LICENSE"]) {
  cpSync("../" + file, "dist/" + file, {recursive:true});
}
const read = file => readFileSync(file, "utf8");
writeFileSync("dist/index.html", read("../template.html")
  .replace("当前浏览器中", "本地课堂数据库中")
  .replace('src="app.js"', 'src="desktop.js"'));

// Only adapt the generated desktop copy. Fail loudly if an upstream hook changes.
let js = read("../app.js");
function patch(pattern, replacement) {
  const next = js.replace(pattern, () => replacement);
  if (next === js) throw Error("网页接口已变化，请检查 " + pattern);
  js = next;
}
patch(/let db;[\s\S]*?catch \{\}/, 'let db = JSON.parse(await invoke("load"));');
patch(/function save\(\) \{[\s\S]*?\n\}/, read("storage.js"));
patch(/\$\("full"\).onclick[\s\S]*?let grouping/, read("fullscreen.js") + "\nlet grouping");
for (const id of ["remove","reset","erase"]) {
  patch('$("' + id + '").onclick = () =>', '$("' + id + '").onclick = async () =>');
  patch("confirm(", "await ask(");
}
patch(/\$\("export"\).onclick[\s\S]*?\n\};/, read("export.js"));
if (/localStorage|\bconfirm\(/.test(js)) throw Error("发现未适配的网页接口");
writeFileSync("dist/desktop.js", `"use strict";
(async () => {
const {invoke} = window.__TAURI__.core;
const win = window.__TAURI__.window.getCurrentWindow();
const ask = message => invoke("ask", {message});
${js}
})().catch(error => {
  document.body.textContent = "无法加载课堂数据，请关闭程序并检查数据库。" + String(error);
});`);
