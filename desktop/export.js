$("export").onclick = async () => {
  const c = current();
  const content = "\ufeff" + c.title + "\n" +
    c.history.map(r => stamp(r) + "\n" + describe(r) + "\n\n").join("");
  try { await invoke("export_record", {name:c.title, content}); }
  catch { notify("导出失败，请选择可写入的位置"); }
};
