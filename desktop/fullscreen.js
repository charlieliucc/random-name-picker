async function refreshFullscreen() {
  const full = await win.isFullscreen();
  $("full").title = full ? "退出全屏" : "全屏";
  $("full").replaceChildren(icon(full ? "exit" : "full"));
}
$("full").onclick = async () => {
  try {
    await win.setFullscreen(!await win.isFullscreen());
    await refreshFullscreen();
  } catch { notify("无法切换全屏"); }
};
window.addEventListener("resize", refreshFullscreen);
window.addEventListener("keydown", e => {
  if (e.key === "Escape" && !rolling && !document.querySelector("dialog[open]")) {
    win.setFullscreen(false);
  }
}, true);
