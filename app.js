"use strict";
const $ = (id) => document.getElementById(id);
const paths = {
  settings: "M10 2h4l.6 2.6 2 .9L19 4.2l2.8 4.6-2.1 1.8v2.8l2.1 1.8-2.8 4.6-2.4-1.3-2 .9L14 22h-4l-.6-2.6-2-.9L5 19.8l-2.8-4.6 2.1-1.8v-2.8L2.2 8.8 5 4.2l2.4 1.3 2-.9ZM15.6 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 1 1 7.2 0",
  picture: "M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM3 17l5-5 4 4 4-6 5 7M9 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 8h.01M11 11h1v5h1",
  shuffle:
    "M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2c0-6 16-6 16 0v2Z",
  users:
    "M12 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M2 20v-1c0-6 13-6 13 0v1ZM16 5a3.5 3.5 0 0 1 0 7m1 3q5 0 5 5h-3",
  volume: "M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14",
  mute: "M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6",
  full: "M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5",
  exit: "M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5",
  book: "M2 7l10-5 10 5-10 5ZM6 10v6q6 5 12 0v-6m4-3v8",
  down: "M6 9l6 6 6-6",
  minus: "M6 12h12",
  plus: "M6 12h12M12 6v12",
  close: "M6 6l12 12M6 18 18 6",
  list: "M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1",
  history: "M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l4 2",
  play: "M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z",
  stop: "M5 5H19V19H5Z",
  undo: "M9 4L3 10l6 6M3 10h12q6 0 6 6v3",
};
function icon(key) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML =
    '<path stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="' +
    (["play", "stop"].includes(key) ? "currentColor" : "none") +
    '" d="' +
    paths[key] +
    '"/>';
  return svg;
}
for (const el of document.querySelectorAll("[data-icon]"))
  el.prepend(icon(el.dataset.icon));
function button(label, fn, key) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = fn;
  if (key) b.prepend(icon(key));
  return b;
}
for (const d of document.querySelectorAll("dialog")) {
  const close = button("", () => d.close(), "close");
  close.title = "关闭";
  close.className = "close";
  d.append(close);
  d.addEventListener("close", () => {
    if (!document.querySelector("dialog[open]")) {
      $("go").focus({ preventScroll: true });
    }
  });
  d.onclick = (e) => {
    if (e.target === d && !d.matches(":hover")) d.close();
  };
}
let timeout;
function notify(message) {
  const box = $("notice");
  (document.querySelector("dialog[open]") || document.body).append(box);
  box.textContent = message;
  clearTimeout(timeout);
  timeout = setTimeout(() => (box.textContent = ""), 3500);
}
function makeClass(title, names) {
  return { title, names, history: [], round: 1 };
}
const key = "classroom-picker-v1";
let db;
try {
  db = JSON.parse(localStorage.getItem(key));
} catch {}
const defaults = {
  classes: [],
  current: -1,
  speak: true,
  music: false,
  rate: 1,
  voice: "",
  unique: true,
};
db ??= defaults;
db.rollSpeed ??= 120;
db.prefix ??= "";
db.suffix ??= "";
// Match only the original, unchanged demo roster in older browser storage.
const demoIndex = db.classes.findIndex(({ title, names }) => {
  if (title !== "示例班级" || names.length !== 36) return false;
  let fingerprint = 0;
  for (const char of names.join(" ")) {
    fingerprint = (fingerprint * 31 + char.charCodeAt(0)) >>> 0;
  }
  return fingerprint === 713736796;
});
if (demoIndex !== -1) {
  const active = db.classes[db.current];
  db.classes.splice(demoIndex, 1);
  db.current = db.classes.length ? Math.max(0, db.classes.indexOf(active)) : -1;
  save();
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(db));
  } catch {
    notify("本地保存失败，关闭页面前请导出记录");
    return false;
  }
}
const emptyClass = makeClass("新建班级", []);
const current = () => db.classes[db.current] ?? emptyClass;
const synth = window.speechSynthesis;
let voices = [],
  speech,
  waiting;
function updateVoices() {
  voices = (synth?.getVoices() || [])
    .filter((v) => v.localService && /^(zh|cmn|yue)/i.test(v.lang))
    .sort(
      (a, b) =>
        Number(/zh[-_]CN/i.test(b.lang)) - Number(/zh[-_]CN/i.test(a.lang)),
    );
  $("voices").replaceChildren(
    new Option(
      voices.length ? "自动选择 · " + voices[0].name : "暂无本机中文语音",
      "",
    ),
    ...voices.map((v) => new Option(v.name + " · " + v.lang, v.voiceURI)),
  );
  if (voices.some((v) => v.voiceURI === db.voice)) $("voices").value = db.voice;
  $("voiceInfo").textContent = voices.length
    ? "点名停止后，按屏幕顺序朗读。"
    : "请在系统中安装中文语音，并尝试用 Edge 或 Chrome 重新打开。";
}
synth?.addEventListener("voiceschanged", updateVoices);
updateVoices();
const bg = new Audio("resources/voice/start.mp3"),
  end = new Audio("resources/voice/congrats.mp3");
bg.loop = true;
bg.volume = 0.3;
end.volume = 0.45;
function silence() {
  speech = null;
  clearTimeout(waiting);
  synth?.cancel();
  for (const a of [bg, end]) {
    a.pause();
    a.currentTime = 0;
  }
}
function say(names, retries = 12) {
  silence();
  updateVoices();
  const voice = voices.find((v) => v.voiceURI === db.voice) || voices[0];
  if (!voice && synth && retries) {
    waiting = setTimeout(() => say(names, retries - 1), 150);
    return;
  }
  if (!voice) return notify("没有可用的本机中文语音，请查看点名速度与播报设置");
  const u = new SpeechSynthesisUtterance(announcement(names));
  speech = u;
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = db.rate;
  u.onerror = () => {
    if (speech === u) notify("播报失败，请在声音设置中更换语音并试听");
  };
  synth.speak(u);
}
for (const id of ["music", "speak", "rate", "unique", "rollSpeed"]) {
  const el = $(id),
    prop = el.type === "checkbox" ? "checked" : "value";
  el[prop] = db[id];
  el.onchange = () => {
    silence();
    db[id] = prop === "value" ? Number(el.value) : el.checked;
    save();
    render();
  };
}
$("voices").onchange = () => {
  silence();
  db.voice = $("voices").value;
  save();
};
function announcement(names) {
  return db.prefix + names.join("，") + db.suffix;
}
function previewAnnouncement() {
  $("speechPreview").textContent = "试听示例 · " + announcement(["张小明"]);
}
for (const id of ["prefix", "suffix"]) {
  const field = $(id);
  field.value = db[id];
  field.oninput = () => {
    db[id] = field.value;
    previewAnnouncement();
  };
  field.onchange = save;
}
previewAnnouncement();
$("test").onclick = () => say(["张小明"]);
function applyBackground(value) {
  const color = /^#[\da-f]{6}$/i.test(value);
  const photo = /^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(value);
  const body = document.body;
  body.classList.toggle("custom-bg", color || photo);
  body.style.background = photo
    ? 'linear-gradient(#ffffffa6,#ffffffa6), url("' + value + '") center/cover no-repeat'
    : color ? value : "";
  if (color) $("bgColor").value = value;
  const [r,g,b] = $("bgColor").value.slice(1).match(/../g).map(v => parseInt(v,16));
  body.classList.toggle("dark-bg", color && r*.299 + g*.587 + b*.114 < 145);
}
applyBackground(db.background);
function settingsPage(background) {
  silence();
  $("appearance").setAttribute("aria-pressed", String(background));
  $("sound").setAttribute("aria-pressed", String(!background));
  $("background").hidden = !background;
  $("audio").hidden = background;
  $("preferences").scrollTop = 0;
}
$("appearance").onclick = () => settingsPage(true);
$("sound").onclick = () => settingsPage(false);
function setBackground(value) {
  const previous = db.background;
  db.background = value;
  if (save() === false) {
    db.background = previous;
    return;
  }
  applyBackground(value);
  $("preferences").close();
}
$("useColor").onclick = () => setBackground($("bgColor").value);
$("restoreBg").onclick = () => setBackground("");
$("chooseBg").onclick = () => $("bgFile").click();
$("bgFile").onchange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = "";
  if (!/^image\/(png|jpeg|webp)$/i.test(file.type) || file.size > 20*1024*1024)
    return notify("请选择 20 MB 以内的 JPG、PNG 或 WebP 图片");
  const dialog = $("preferences");
  const url = URL.createObjectURL(file);
  const image = new Image();
  $("chooseBg").disabled = true;
  try {
    image.src = url;
    await image.decode();
    if (!dialog.open || $("background").hidden) return;
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1920 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    for (const quality of [.85,.68,.48,.3]) {
      const data = canvas.toDataURL("image/jpeg",quality);
      if (data.startsWith("data:image/jpeg;") && data.length < 750000)
        return setBackground(data);
    }
    notify("图片压缩后仍过大，请换一张较小的图片");
  } catch {
    notify("无法读取图片，请重新选择");
  } finally {
    URL.revokeObjectURL(url);
    $("chooseBg").disabled = false;
  }
};
$("openAbout").onclick = () => $("about").showModal();
$("settings").onclick = () => {
  updateVoices();
  settingsPage(false);
  $("preferences").showModal();
};
$("preferences").onclose = () => {
  silence();
  save();
};
$("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    notify("请使用浏览器的全屏功能");
  }
};
document.onfullscreenchange = () => {
  $("full").title = document.fullscreenElement ? "退出全屏" : "全屏";
  $("full").replaceChildren(icon(document.fullscreenElement ? "exit" : "full"));
};
let grouping = false,
  quantity = 1,
  teams = 4,
  rolling = false,
  timer;
const display = $("display");
function drawn() {
  return new Set(
    current()
      .history.filter((r) => r.round === current().round && !r.groups)
      .flatMap((r) => r.names),
  );
}
function pool() {
  const used = drawn();
  return current().names.filter((n) => !db.unique || !used.has(n));
}
function sample(names, n) {
  const a = names.slice();
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(Math.random() * (a.length - i));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}
function fit() {
  if (display.classList.contains("groups")) return;
  const stage = $("stage");
  let size = Math.min(
    stage.clientHeight * 0.75,
    innerWidth *
      (display.classList.contains("intro")
        ? innerWidth < 750
          ? 0.15
          : 0.098
        : 0.155),
  );
  display.style.fontSize = size + "px";
  const scale = Math.min(
    1,
    stage.clientWidth / display.scrollWidth,
    stage.clientHeight / display.scrollHeight,
  );
  display.style.fontSize = Math.floor(size * scale) + "px";
}
function show(names) {
  display.replaceChildren();
  const cols =
    names.length <= 3 && innerWidth >= 750
      ? names.length
      : names.length <= 3
        ? 1
        : 2;
  for (let i = 0; i < names.length; i += cols) {
    const line = document.createElement("div");
    line.textContent = names.slice(i, i + cols).join("　");
    display.append(line);
  }
  fit();
}
function board(groups) {
  display.style.fontSize = "";
  display.style.gridTemplateColumns =
    "repeat(" +
    Math.min(groups.length, innerWidth < 750 ? 2 : groups.length > 6 ? 4 : 3) +
    ",minmax(0,1fr))";
  display.replaceChildren(
    ...groups.map((names, i) => {
      const cell = document.createElement("div"),
        label = document.createElement("small");
      label.textContent = "第 " + (i + 1) + " 组 · " + names.length + " 人";
      cell.append(label, names.join("　"));
      return cell;
    }),
  );
  display.scrollTop = 0;
}
function render() {
  const c = current(),
    left = pool().length,
    total = c.names.length;
  const last = c.history[0],
    r = last?.round === c.round && !!last.groups === grouping ? last : null;
  const done = !grouping && !left;
  teams = Math.min(total, Math.max(2, teams));
  $("classBtn").querySelector("span").textContent =
    c.title + " · " + total + " 人";
  $("pick").setAttribute("aria-pressed", !grouping);
  $("group").setAttribute("aria-pressed", grouping);
  $("rule").hidden = grouping;
  $("count").textContent = grouping
    ? teams + " 组"
    : (left ? Math.min(quantity, left) : quantity) + " 人";
  $("minus").disabled =
    rolling || (grouping ? teams <= 2 : Math.min(quantity, left) <= 1);
  $("plus").disabled =
    rolling ||
    (grouping ? teams >= Math.min(12, total) : quantity >= Math.min(6, left));
  for (const id of [
    "classBtn",
    "manage",
    "records",
    "unique",
    "group",
    "pick",
    "settings",
    "openAbout",
  ])
    $(id).disabled = rolling;
  $("records").disabled = rolling || !total;
  $("options").hidden = !total;
  if (!total) {
    $("classBtn").querySelector("span").textContent = "新建班级";
    $("progress").textContent = "暂无班级";
    $("go").disabled = false;
    $("go").replaceChildren(icon("plus"), "导入名单");
    $("hint").textContent = "支持 Excel、CSV、TXT 或粘贴姓名";
    $("stage").classList.remove("board");
    display.className = "intro";
    show([grouping ? "随机分组" : "谁来回答？"]);
    return;
  }
  $("progress").replaceChildren();
  const b = document.createElement("b");
  b.textContent = drawn().size;
  $("progress").append("本轮已点 ", b, " / " + total + " 人");
  $("go").className = rolling ? "running" : "";
  $("go").replaceChildren(
    icon(rolling ? "stop" : grouping ? "shuffle" : done ? "history" : "play"),
    rolling
      ? "停止点名"
      : grouping
        ? r
          ? "重新分组"
          : "开始分组"
        : done
          ? "开始新一轮"
          : r
            ? "继续点名"
            : "开始点名",
  );
  $("go").disabled = grouping && total < 2;
  $("hint").replaceChildren();
  if (r && !rolling) {
    if (!grouping)
      $("hint").append(button("重读", () => say(r.names), "volume"));
    $("hint").append(button("撤销", undo, "undo"));
  } else {
    const k = document.createElement("kbd");
    k.textContent = "空格键";
    if ($("go").disabled) $("hint").append("至少需要两人才能分组");
    else $("hint").append("按", k, rolling ? "停止" : "开始");
  }
  $("stage").classList.toggle("board", !!r?.groups);
  display.className = r?.groups ? "groups" : r || rolling ? "" : "intro";
  if (rolling) return;
  if (r?.groups) board(r.groups);
  else show(r?.names || [grouping ? "随机分组" : "谁来回答？"]);
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function act() {
  if ($("go").disabled) return;
  if (!db.classes.length) return edit(-1);
  silence();
  const c = current(),
    a = pool();
  if (!grouping && !a.length) return reset();
  if (!grouping && !rolling) {
    rolling = true;
    render();
    const frame = () => show(sample(a, Math.min(quantity, a.length)));
    if (reduced.matches) show(["抽取中…"]);
    else {
      frame();
      timer = setInterval(frame, db.rollSpeed);
    }
    if (db.music) bg.play().catch(() => notify("无法播放音乐"));
    return;
  }
  clearInterval(timer);
  rolling = false;
  const result = { time: Date.now(), round: c.round };
  if (grouping) {
    result.groups = Array.from({ length: teams }, () => []);
    sample(c.names, c.names.length).forEach((n, i) =>
      result.groups[i % teams].push(n),
    );
  } else result.names = sample(a, Math.min(quantity, a.length));
  c.history.unshift(result);
  save();
  render();
  if (!reduced.matches)
    display.animate(
      [
        { opacity: 0.5, transform: "scale(.94)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 320, easing: "cubic-bezier(.2,.85,.25,1)" },
    );
  if (db.speak && !grouping) say(result.names);
  else if (db.music) end.play().catch(() => notify("无法播放音效"));
}
function undo() {
  silence();
  current().history.shift();
  save();
  render();
}
function reset() {
  silence();
  current().round++;
  save();
  render();
  if ($("log").open) $("log").close();
}
$("go").onclick = act;
$("pick").onclick = () => {
  grouping = false;
  render();
};
$("group").onclick = () => {
  silence();
  grouping = true;
  render();
};
function adjust(delta) {
  if (grouping) teams += delta;
  else quantity = Math.min(quantity, pool().length) + delta;
  render();
}
$("minus").onclick = () => adjust(-1);
$("plus").onclick = () => adjust(1);
document.onkeydown = (e) => {
  if (
    document.querySelector("dialog[open]") ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey
  )
    return;
  if (
    e.code === "Space" &&
    (rolling ||
      !e.target.matches("input:focus-visible") ||
      e.target === $("go"))
  ) {
    e.preventDefault();
    if (!e.repeat) act();
  }
  if (e.key === "Escape" && rolling) {
    clearInterval(timer);
    rolling = false;
    silence();
    render();
  }
};
window.onresize = () => {
  if (rolling) fit();
  else render();
};
function switchClass(i) {
  silence();
  db.current = i;
  quantity = 1;
  grouping = false;
  save();
  render();
}
$("classBtn").onclick = () => {
  if (!db.classes.length) return edit(-1);
  $("choices").replaceChildren(
    ...db.classes.map((c, i) => {
      const btn = button(c.title + " · " + c.names.length + " 人", () => {
        switchClass(i);
        $("choose").close();
      });
      btn.setAttribute("aria-current", i === db.current);
      return btn;
    }),
  );
  $("choose").showModal();
};
function lines(text) {
  return text
    .split(/\r\n?|\n/)
    .map((n) => n.trim())
    .filter(Boolean);
}
function edit(i) {
  const c = db.classes[i];
  $("classes").replaceChildren(
    ...db.classes.map((c, k) => new Option(c.title, k)),
    new Option("新建班级", -1),
  );
  $("classes").value = i;
  $("title").value = c?.title || "";
  $("names").value = c?.names.join("\n") || "";
  $("remove").hidden = !c;
  $("names").oninput();
  if (!$("roster").open) $("roster").showModal();
}
$("manage").onclick = () => edit(db.current);
$("newClass").onclick = () => {
  $("choose").close();
  edit(-1);
};
$("add").onclick = () => edit(-1);
$("classes").onchange = () => edit(+$("classes").value);
$("names").oninput = () => {
  $("total").textContent = lines($("names").value).length + " 人";
};
$("clear").onclick = () => {
  $("names").value = "";
  $("names").oninput();
};
$("remove").onclick = () => {
  const i = +$("classes").value;
  if (!confirm("删除「" + db.classes[i].title + "」及其所有记录？")) return;
  db.classes.splice(i, 1);
  switchClass(
    i < db.current
      ? db.current - 1
      : Math.min(db.current, db.classes.length - 1),
  );
  $("roster").close();
};
function storeClass(i, title, names) {
  if (!title || !names.length) return notify("请填写班级名称和学生名单");
  if (db.classes.some((c, j) => c.title === title && i !== j))
    return notify("已存在同名班级，请更换班级名");
  if (new Set(names).size !== names.length)
    return notify("名单中有同名学生，请加编号区分");
  if (i < 0) i = db.classes.push(makeClass(title, names)) - 1;
  else {
    const c = db.classes[i];
    if (c.names.join("\n") !== names.join("\n")) c.round++;
    c.names = names;
    c.title = title;
  }
  switchClass(i);
  return true;
}
$("save").onclick = () => {
  if (
    storeClass(
      +$("classes").value,
      $("title").value.trim(),
      lines($("names").value),
    )
  )
    $("roster").close();
};
let files = [],
  workbook,
  rows = [],
  file,
  selected = [];
$("importBtn").onclick = () => $("file").click();
$("file").onchange = () => {
  files = Array.from($("file").files);
  $("file").value = "";
  if (files.length) nextFile();
};
async function nextFile() {
  if ($("sheet").open) $("sheet").close();
  workbook = null;
  rows = [];
  selected = [];
  if (!files.length) return;
  file = files.shift();
  try {
    const data = await file.arrayBuffer();
    if (/\.txt$/i.test(file.name)) {
      workbook = {
        SheetNames: ["名单"],
        Sheets: {
          名单: XLSX.utils.aoa_to_sheet(
            lines(new TextDecoder().decode(data)).map((n) => [n]),
          ),
        },
      };
    } else workbook = XLSX.read(data, { type: "array", codepage: 65001 });
    $("filename").textContent = file.name;
    $("sheets").replaceChildren(
      ...workbook.SheetNames.map((n) => new Option(n, n)),
    );
    $("another").hidden = workbook.SheetNames.length < 2;
    loadSheet();
    $("sheet").showModal();
  } catch {
    alert("无法读取 " + file.name + "，请检查文件格式或解除工作簿密码。");
    nextFile();
  }
}
function loadSheet() {
  const sheet = workbook.Sheets[$("sheets").value];
  rows = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    raw: false,
    range: sheet["!ref"] ? "A1:" + sheet["!ref"].split(":").pop() : 0,
    blankrows: true,
  });
  const width = rows.reduce((a, row) => Math.max(a, row.length), 0);
  let header = -1;
  let col = 0,
    first = 1;
  const options = [];
  for (let i = 0; i < width; i++) {
    let seen = 0;
    for (let j = 0; j < rows.length && seen < 4; j++) {
      const val = String(rows[j][i] ?? "").trim();
      if (!val) continue;
      if (/^(学生姓名|姓名|名字|name|student name)$/i.test(val)) {
        col = i;
        header = j;
        first = j + 2;
      }
      seen++;
    }
  }
  for (let i = 0; i < width; i++) {
    const title = String(rows[header]?.[i] ?? "")
      .trim()
      .slice(0, 32);
    options.push(
      new Option(
        XLSX.utils.encode_col(i) + " 列" + (title ? " · " + title : ""),
        i,
      ),
    );
  }
  $("column").replaceChildren(...options);
  $("column").value = col;
  $("first").value = first;
  $("className").value =
    workbook.SheetNames.length > 1
      ? $("sheets").value
      : file.name.replace(/\.[^.]+$/, "");
  preview();
}
function preview() {
  const start = Number($("first").value);
  selected =
    Number.isInteger(start) && start > 0
      ? rows
          .slice(start - 1)
          .map((row) => String(row[+$("column").value] ?? "").trim())
          .filter(Boolean)
      : [];
  $("preview").textContent =
    "共 " +
    selected.length +
    " 人　" +
    selected.slice(0, 8).join("、") +
    (selected.length > 8 ? "…" : "");
  $("accept").disabled = $("another").disabled = !selected.length;
}
$("sheets").onchange = loadSheet;
$("column").onchange = $("first").oninput = preview;
function accept(again) {
  const title = $("className").value.trim();
  if (new Set(selected).size !== selected.length) {
    notify("有重名，请先在表格中加编号区分");
    return;
  }
  if (!storeClass(-1, title, selected)) return;
  $("roster").close();
  if (again) {
    const sel = $("sheets");
    sel.remove(sel.selectedIndex);
    sel.selectedIndex = 0;
    $("another").hidden = sel.length < 2;
    loadSheet();
    notify("已导入 " + title);
  } else nextFile();
}
$("another").onclick = () => accept(true);
$("accept").onclick = () => accept(false);
$("skip").onclick = nextFile;
$("sheet").addEventListener("cancel", () => {
  files = [];
});
function describe(r) {
  return r.groups
    ? r.groups
        .map((g, i) => "第 " + (i + 1) + " 组　" + g.join("、"))
        .join("\n")
    : r.names.join("、");
}
function stamp(r) {
  return new Date(r.time).toLocaleString() + " · 第 " + r.round + " 轮";
}
$("records").onclick = () => {
  const c = current();
  $("log").querySelector("h2").textContent = c.title + " · 课堂记录";
  $("entries").replaceChildren(
    ...c.history.map((r) => {
      const a = document.createElement("article"),
        s = document.createElement("small");
      s.textContent = stamp(r);
      a.style.whiteSpace = "pre-line";
      a.append(s, "\n" + describe(r));
      return a;
    }),
  );
  if (!c.history.length) $("entries").textContent = "还没有记录";
  $("erase").disabled = $("export").disabled = !c.history.length;
  $("log").showModal();
};
$("reset").onclick = () => {
  if (confirm("开始新一轮？之前的记录会保留。")) reset();
};
$("erase").onclick = () => {
  if (confirm("清空当前班级全部历史记录和点名进度？")) {
    current().history = [];
    current().round = 0;
    reset();
  }
};
$("export").onclick = () => {
  const c = current(),
    a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        "\ufeff",
        c.title,
        "\n",
        ...c.history.map((r) => stamp(r) + "\n" + describe(r) + "\n\n"),
      ],
      { type: "text/plain;charset=utf-8" },
    ),
  );
  a.download = c.title + "-课堂记录.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
};
render();
