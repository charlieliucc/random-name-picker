function save() {
  const data = JSON.stringify(db);
  pending = (pending || Promise.resolve())
    .then(() => invoke("save", {data}))
    .then(() => { failed = false; }, () => {
      failed = true;
      notify("保存失败，请检查磁盘空间和写入权限");
    });
}
// The legacy demo cleanup can call save before this block runs.
var pending, failed;
let closing = false;
await win.onCloseRequested(async event => {
  event.preventDefault();
  if (closing) return;
  closing = true;
  document.body.inert = true;
  try {
    if (failed) save();
    do {
      const last = pending;
      await last;
      if (pending === last) break;
    } while (true);
    if (!failed || await ask("最新修改尚未保存。仍要退出并放弃这些修改吗？")) {
      await win.destroy();
    }
  } finally {
    document.body.inert = false;
    closing = false;
  }
});
