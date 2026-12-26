import {execFileSync} from "node:child_process";
import {readFileSync, existsSync, mkdirSync, mkdtempSync, copyFileSync} from "node:fs";
import {resolve} from "node:path";
const {productName, version} = JSON.parse(readFileSync("src-tauri/tauri.conf.json", "utf8"));
const archive = productName.replaceAll(" ", "-") + "-" + version.replace(/\.0$/, "") + "-Windows-x64.zip";
const native = process.platform === "win32";
const target = native ? "x86_64-pc-windows-msvc" : "x86_64-pc-windows-gnu";
const run = (cmd,args) => execFileSync(cmd,args,{stdio:"inherit"});
run(process.execPath, ["prepare.mjs"]);
run("cargo", ["build","--locked","--release","--target",target,"--manifest-path","src-tauri/Cargo.toml","--features","portable,tauri/custom-protocol"]);
const bin = "src-tauri/target/" + target + "/release/";
mkdirSync("release",{recursive:true});
// Stage only pristine files. Never include an existing portable user's Data folder.
const stage = mkdtempSync("release/portable-");
const dir = stage + "/files";
mkdirSync(dir);
for (const [src,dest] of [
  [bin+"cc-classroom.exe",productName+".exe"],
  ["portable.txt","README.txt"],
  ["../LICENSE","LICENSE.txt"],
  ["../vendor/LICENSE","SheetJS-LICENSE.txt"]
]) copyFileSync(src,dir+"/"+dest);
if (!native || existsSync(bin+"WebView2Loader.dll")) {
  copyFileSync(bin+"WebView2Loader.dll",dir+"/WebView2Loader.dll");
}
const out = resolve(stage,archive);
if (native) {
  run("powershell.exe",["-NoProfile","-Command",
    "Compress-Archive -Path '"+dir+"/*' -DestinationPath '"+stage+"/"+archive+"'"]);
} else {
  execFileSync("zip",["-q",out,"-r","."],{cwd:dir});
}
console.log(out);
