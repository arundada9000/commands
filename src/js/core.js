/* Loaded on every page: navigation, settings, search palette, motion, install, cursor and shortcuts. */
import * as L from "./lib.js";
import * as O from "./overlay.js";
import { search as find } from "./search.js";
import { motion, done, flip } from "./motion.js";
import { unpack } from "../data-unpack.mjs";
const { $, $$, html, ROOT, store, set, saveSet, feel, esc, icons, go, isFile } = L;

/* The deck is loaded with the page on tool pages and fetched on first use elsewhere. */
let deck, byId, loading;
function build() { if (!deck && window.CD_DATA) { deck = unpack(window.CD_DATA); byId = new Map(deck.map((i) => [i.id, i])); migrate(); } return deck; }
function load() {
  if (build()) return Promise.resolve(deck);
  return (loading ||= new Promise((ok, no) => { const s = document.createElement("script"); s.src = ROOT + "deck-data.js?v=__V__"; s.onload = () => ok(build()); s.onerror = () => { loading = null; no(new Error("deck")); }; document.head.append(s); }));
}
/* Version 1 saved stars by position. Turn those into the new ids once. */
function migrate() {
  if (store.get("stars") !== null && store.get("stars") !== undefined) return;
  const old = (k) => { try { return (JSON.parse(localStorage.getItem(k)) || []).map((x) => deck[+String(x).split("@")[1]]?.id).filter(Boolean); } catch { return []; } };
  store.set("stars", old("cd.deck.favs")); store.set("recent", old("cd.deck.recents"));
}

const CD = (window.CD = { ...L, ...O, load, get deck() { return build(); }, item: (id) => byId?.get(id), tools: () => window.CD_DATA?.tools || [] });

/* ---- Job: the stack of commands being collected ---- */
const jobs = { get: () => store.get("job", { name: "My job", steps: [] }), save(j) { store.set("job", j); count(); dispatchEvent(new CustomEvent("cd:job")); } };
CD.job = jobs;
CD.addStep = (cmd, note, tool, from) => {
  const j = jobs.get(); j.steps.push({ c: cmd, n: note, t: tool }); jobs.save(j); feel("punch");
  if (from) fly(from);
  O.toast(`Added to your job. ${j.steps.length} ${j.steps.length === 1 ? "card" : "cards"}.`, "Open job", () => go("job"));
};
function count() { const n = jobs.get().steps.length; $$("[data-jobcount]").forEach((b) => { b.hidden = !n; if (b.textContent !== String(n)) { b.textContent = n; b.classList.remove("badge-bump"); void b.offsetWidth; b.classList.add("badge-bump"); } }); }
function fly(el) {
  if (L.still()) return;
  const t = $$('.tabs a[href$="job"],.nav a[href$="job"],.tabs a[href$="job.html"],.nav a[href$="job.html"]').find((x) => x.offsetParent); if (!t) return;
  const a = el.getBoundingClientRect(), b = t.getBoundingClientRect(), g = document.createElement("i");
  g.className = "chad"; g.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${Math.min(a.height, 200)}px;--c:${getComputedStyle(el).getPropertyValue("--stock")};border-radius:5px;transform-origin:0 0`;
  document.body.append(g); g.animate([{ opacity: .9 }, { transform: `translate(${b.left + b.width / 2 - a.left}px,${b.top - a.top}px) scale(.07) rotate(12deg)`, opacity: .5 }], { duration: 480, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = () => g.remove();
}

/* ---- Theme ---- */
const THEMES = [["auto", "Auto"], ["day", "Day shift", "#dde4e9", "#1b3a8f"], ["night", "Night shift", "#0d1418", "#ffb31a"], ["graphite", "Graphite", "#26282c", "#ff7a52"], ["blueprint", "Blueprint", "#123a7a", "#ffe066"]];
THEMES[0].push("#dde4e9", "#0d1418");
const dark = matchMedia("(prefers-color-scheme:dark)");
function paint() {
  html.dataset.theme = set.theme === "auto" ? (dark.matches ? "night" : "day") : set.theme;
  html.dataset.desk = set.desk; html.classList.toggle("calm", !!set.calm); html.classList.toggle("cursor", set.cursor && matchMedia("(hover:hover) and (pointer:fine)").matches);
  $('meta[name="theme-color"]').content = getComputedStyle(html).getPropertyValue("--panel").trim();
  html.style.setProperty("--veil", set.veil + "%");
  dispatchEvent(new CustomEvent("cd:theme"));
}
if (!store.get("set")) { try { const o = JSON.parse(localStorage.getItem("cd.deck.settings") || "{}"); set.theme = { daylight: "day", graphite: "graphite", night: "night", nightshift: "night" }[o.theme] || "auto"; if (o.sound) set.sound = true; } catch { /* nothing saved */ } }
dark.addEventListener("change", paint);
const swap = (fn) => { if (!document.startViewTransition || L.still()) return fn(); html.classList.add("vt-theme"); document.startViewTransition(fn).finished.finally(() => html.classList.remove("vt-theme")); };
const setTheme = (t) => { saveSet({ theme: t }); swap(paint); feel("slide"); };

/* ---- Settings ---- */
const sw = (k, t, s) => `<label><span class="g">${t}<small>${s}</small></span><input type="checkbox" class="sw" role="switch" data-k="${k}"${set[k] ? " checked" : ""}></label>`;
function settings() {
  const s = O.sheet("Settings", `<p class="rows-t">Theme</p><div class="swatches">${THEMES.map(([k, n, a, b]) => `<button class="swatch" data-t="${k}" aria-pressed="${set.theme === k}"><i style="--a:${a};--b:${b}"></i>${n}</button>`).join("")}</div>
<p class="rows-t">Background</p><div class="seg" role="group" aria-label="Background">${[["tiles", "Tiles"], ["greenbar", "Greenbar"], ["pegs", "Pegs"], ["plain", "Plain"], ["photo", "Photo"]].map(([k, n]) => `<button data-d="${k}" aria-pressed="${set.desk === k}">${n}</button>`).join("")}</div>
<div class="rows" data-veil ${set.desk === "photo" ? "" : "hidden"}><label><span class="g">Fade the photo</span><input type="range" class="range" min="0" max="95" value="${set.veil}" aria-label="Fade the photo"></label><button data-pick><span class="g">Choose another photo</span></button></div>
<p class="rows-t">Feel</p><div class="rows">${sw("sound", "Machine sounds", "Punches, reads and a bell when you finish")}${"vibrate" in navigator ? sw("buzz", "Vibration", "Short taps on phones that support it") : ""}${sw("calm", "Less movement", "Turns animations off everywhere")}${matchMedia("(pointer:fine)").matches ? sw("cursor", "Punch cursor", "Use the punch as your pointer") : ""}</div>
<p class="rows-t">Your data</p><div class="rows"><button data-a="export"><span class="g">Save a backup<small>Stars, jobs, scores and settings as one file</small></span>${icons.download}</button><button data-a="import"><span class="g">Restore a backup</span></button><button data-a="intro"><span class="g">Show the introduction again</span></button><button data-a="wipe"><span class="g red">Erase everything on this device</span></button></div>
<input type="file" accept="image/*" hidden data-img><input type="file" accept=".json,application/json" hidden data-json>`, {});
  const b = s.body;
  b.addEventListener("change", (e) => { const k = e.target.dataset.k; if (k) { saveSet({ [k]: e.target.checked }); paint(); feel(k === "sound" ? "read" : "punch"); } });
  $(".range", b).oninput = (e) => { saveSet({ veil: +e.target.value }); html.style.setProperty("--veil", set.veil + "%"); };
  b.addEventListener("click", async (e) => {
    const x = e.target.closest("button"); if (!x) return;
    if (x.dataset.t) { $$("[data-t]", b).forEach((y) => y.setAttribute("aria-pressed", y === x)); setTheme(x.dataset.t); }
    if (x.dataset.d) { if (x.dataset.d === "photo" && !store.get("photo-ok")) return $("[data-img]", b).click(); desk(x.dataset.d); }
    if ("pick" in x.dataset) $("[data-img]", b).click();
    const a = x.dataset.a;
    if (a === "export") { const o = {}; KEYS.forEach((k) => (o[k] = store.get(k))); L.download("command-deck-backup.json", JSON.stringify({ app: "command-deck", v: 2, data: o }, null, 1), "application/json"); O.toast("Backup saved"); }
    if (a === "import") $("[data-json]", b).click();
    if (a === "intro") { s.close(); setTimeout(intro, 350); }
    if (a === "wipe" && (await O.alertBox("Erase everything?", "Your stars, jobs, scores and settings on this device will be deleted. This cannot be undone.", { ok: "Erase", cancel: "Keep", red: true }))) { Object.keys(localStorage).filter((k) => k.startsWith("cd.")).forEach((k) => localStorage.removeItem(k)); location.reload(); }
  });
  const desk = (d) => { saveSet({ desk: d }); $$("[data-d]", b).forEach((y) => y.setAttribute("aria-pressed", y.dataset.d === d)); $("[data-veil]", b).hidden = d !== "photo"; paint(); feel("slide"); };
  $("[data-img]", b).onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const im = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      const u = c.toDataURL("image/webp", .72); localStorage.setItem("cd.photo", u); store.set("photo-ok", 1); html.style.setProperty("--photo", `url("${u}")`); desk("photo");
    } catch { O.alertBox("That photo did not work", "Try a JPG or PNG under about 10 MB."); }
  };
  $("[data-json]", b).onchange = async (e) => {
    try { const o = JSON.parse(await e.target.files[0].text()); if (o.app !== "command-deck" || typeof o.data !== "object") throw 0; KEYS.forEach((k) => o.data[k] !== undefined && o.data[k] !== null && store.set(k, o.data[k])); location.reload(); }
    catch { O.alertBox("Not a Command Deck backup", "Choose the file you saved from this screen. Nothing was changed."); }
  };
}
const KEYS = ["stars", "recent", "job", "jobs", "drill", "set"];

/* ---- Search palette ---- */
const PAGES = [["Translate a command between systems", "translate", "swap"], ["Build a job", "job", "job"], ["Keypunch drill", "drill", "drill"], ["Blog", "blog/", "blog"], ["How to use Command Deck", "help", "help"], ["The developer, Arun Neupane", "developer", "person"], ["JSON data", "api", "data"], ["What changed", "changelog", "clock"], ["Privacy", "privacy", "help"], ["About", "about", "deck"]];
const ACTS = [["Settings", settings, "settings"], ["Change theme", () => nextTheme(), "theme"], ["Turn sounds on or off", () => { saveSet({ sound: !set.sound }); feel("read"); O.toast(set.sound ? "Sounds on" : "Sounds off"); }, "sound"], ["Keyboard shortcuts", keys, "drill"]];
function palette() {
  if (O.anyOpen()) return;
  const el = document.createElement("div"); el.className = "pal"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Search everything");
  el.innerHTML = `<div class="pal-i">${icons.search}<input type="text" placeholder="undo commit, free port, settings" aria-label="Search commands, pages and settings" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><kbd>Esc</kbd></div><div class="pal-l" aria-live="polite"></div>`;
  const m = O.mountPanel(el, { focus: "input" }), inp = $("input", el), list = $(".pal-l", el); let rows = [], sel = 0;
  const draw = () => {
    const q = inp.value.trim(), lq = q.toLowerCase(); rows = [];
    for (const [t, p, i] of PAGES) if (!q ? rows.length < 5 : t.toLowerCase().includes(lq)) rows.push({ i: icons[i], t, run: () => go(p) });
    for (const [t, f, i] of ACTS) if (!q || t.toLowerCase().includes(lq)) rows.push({ i: icons[i], t, run: () => setTimeout(f, 60) });
    if (q && deck) search(q).slice(0, 30).forEach((x) => rows.push({ i: `<i class="t-${x.tool}"></i>`, t: x.command, s: x.title || x.description, code: 1, cls: "t-" + x.tool, run: () => (/</.test(x.command) ? setTimeout(() => CD.openCard ? CD.openCard(x.id) : go(page(x)), 60) : copyItem(x)) }));
    sel = 0;
    list.innerHTML = rows.length ? rows.map((r, n) => `<button data-n="${n}" class="${r.cls || ""}${n ? "" : " sel"}">${r.i}<span class="g">${r.code ? `<code>${hi(r.t, q)}</code><small>${esc(r.s)}</small>` : esc(r.t)}</span></button>`).join("") : `<p>${deck ? "No card matches that. Try fewer words." : "Getting the deck"}</p>`;
  };
  inp.oninput = () => { L.play("punch"); draw(); }; load().then(draw, () => { list.innerHTML = "<p>The deck could not load. Check your connection and try again.</p>"; });
  inp.onkeydown = (e) => { if (/Arrow(Up|Down)/.test(e.key)) { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length; $$("button", list).forEach((b, n) => { b.classList.toggle("sel", n === sel); if (n === sel) b.scrollIntoView({ block: "nearest" }); }); } if (e.key === "Enter" && rows[sel]) { m.close(); rows[sel].run(); } };
  list.onclick = (e) => { const b = e.target.closest("button"); if (b) { m.close(); rows[b.dataset.n].run(); } };
  draw();
}
const page = (x) => CD.tools().find((t) => t.id === x.tool).page + "#" + x.id;
async function copyItem(x) { if (await L.copyText(x.command)) { remember(x.id); feel("read"); O.toast("Copied " + x.command.slice(0, 44)); } else O.toast("Copying was blocked by your browser"); }
const remember = (CD.remember = (id) => store.set("recent", [id, ...store.get("recent", []).filter((x) => x !== id)].slice(0, 40)));
const hi = (CD.hi = (s, q) => { const w = q.split(/\s+/).filter((x) => x.length > 1 && !/^[@#]/.test(x)).map((x) => x.replace(/["]/g, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).filter(Boolean); return w.length ? esc(s).replace(new RegExp("(" + w.map(esc).join("|") + ")(?![^&]*;)", "gi"), "<mark>$1</mark>") : esc(s); });

const search = (CD.search = (q) => find(deck, q));

/* ---- Help ---- */
const SHORT = [["/", "Jump to search"], [L.modKey + " K", "Search everything"], ["J  K", "Next and previous card"], ["Enter", "Open the card"], ["C", "Copy the card"], ["S", "Star the card"], ["A", "Add the card to your job"], ["1 to 9", "Pick a deck"], ["0", "All decks"], ["V", "Cards or list"], ["T", "Change theme"], ["M", "Sounds on or off"], ["G then D, T, J, R, B, H", "Go to Deck, Translate, Job, Drill, Blog, Help"], ["?", "This list"], ["Esc", "Close or clear"]];
function keys() { O.sheet("Keyboard shortcuts", `<dl class="keys-t">${SHORT.map(([k, t]) => `<dt>${k.split("  ").map((x) => `<kbd>${x}</kbd>`).join(" ")}</dt><dd>${t}</dd>`).join("")}</dl>`); }
CD.keys = keys;
const nextTheme = () => { const k = ["day", "night", "graphite", "blueprint"]; const t = k[(k.indexOf(html.dataset.theme) + 1) % k.length]; setTheme(t); O.toast(THEMES.find((x) => x[0] === t)[1]); };

/* ---- Introduction ---- */
function intro() {
  const V = [
    ["Every command is a card", "The holes are real. They spell the command in the code IBM punch cards used, so each card looks different because it is.", `<div class="fill">${L.punchCard("git status", { cols: 18, stock: "var(--s3)" })}</div>`],
    ["Fill in the blanks, then copy", "Underlined gaps are yours to type in. Tap the command or Copy and the finished line is on your clipboard.", L.punchCard("git switch -c login", { cols: 22, stock: "var(--s2)" })],
    L.touch() ? ["Swipe a card", "Left copies it, right stars it. Press and hold for everything else.", `<div class="swipe">${L.punchCard("ls -la", { cols: 18, stock: "var(--s5)" })}</div>`] : ["Keep your hands on the keys", "Press / to search, J and K to move, C to copy. Press ? whenever you forget.", L.punchCard("/ J K C ?", { cols: 18, stock: "var(--s5)" })],
    ["Stack cards into a job", "Press + on a few cards to build a script. Command Deck asks for the blanks and saves it for bash or PowerShell.", `<div class="pile">${["git add -A", "git commit", "git push"].map((t, i) => L.punchCard(t, { cols: 18, stock: `var(--s${i + 2})` })).join("")}</div>`],
  ]; let n = 0;
  const s = O.sheet("Welcome to the deck", `<div class="ob"></div>`, { onclose: () => store.set("intro", 1) });
  const draw = () => { const [t, d, v] = V[n]; $(".ob", s.el).innerHTML = `<div class="ob-v">${v}</div><h3>${t}</h3><p>${d}</p><div class="ob-d" aria-label="Step ${n + 1} of ${V.length}">${V.map((_, i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</div><button class="btn">${n === V.length - 1 ? "Start" : "Next"}</button>`; $(".ob .btn", s.el).onclick = () => { feel("punch"); if (++n === V.length) s.close(); else draw(); }; };
  draw();
}
CD.intro = intro;

/* ---- More sheet and Tools menu ---- */
const TOOLPAGES = [["windows", "Windows", "windows-commands", 257], ["mac", "macOS", "macos-commands", 324], ["linux", "Linux", "linux-commands", 290], ["git", "Git", "git-commands", 280], ["npm", "npm", "npm-packages", 66], ["pnpm", "pnpm", "pnpm-commands", 198], ["vscode", "VS Code", "vscode-shortcuts", 259], ["nextjs", "Next.js", "nextjs-commands", 125], ["davinci", "DaVinci Resolve", "davinci-resolve-shortcuts", 147]];
const toolItems = () => TOOLPAGES.map(([id, n, p, c]) => ({ label: n, hint: String(c), swatch: 1, cls: "t-" + id, run: () => go(p) }));
function more() {
  const s = O.sheet("More", `<div class="rows">${[["blog/", "Blog", "blog"], ["help", "How to use it", "help"], ["api", "JSON data", "data"], ["developer", "The developer", "person"], ["about", "About", "deck"], ["changelog", "What changed", "clock"]].map(([p, n, i]) => `<button data-p="${p}">${icons[i]}<span class="g">${n}</span></button>`).join("")}</div><p class="rows-t">Decks</p><div class="rows">${TOOLPAGES.map(([id, n, p, c]) => `<button data-p="${p}" class="t-${id}"><i style="width:28px;height:19px;background:var(--stock);clip-path:polygon(6px 0,100% 0,100% 100%,0 100%,0 6px)"></i><span class="g">${n}</span><span class="v">${c}</span></button>`).join("")}</div><div class="rows"><button data-s>${icons.settings}<span class="g">Settings</span></button>${install ? `<button data-in2>${icons.download}<span class="g">Install the app</span></button>` : ""}<button data-p="privacy"><span class="g">Privacy</span></button><button data-p="terms"><span class="g">Terms</span></button></div>`);
  s.body.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.p) go(b.dataset.p); else { s.close(); setTimeout("s" in b.dataset ? settings : doInstall, 200); } };
}

/* ---- Install, offline and updates ---- */
let install = null;
const standalone = matchMedia("(display-mode:standalone)").matches || navigator.standalone;
const ios = /iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
if (ios && !standalone && !isFile) install = "ios";
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); install = e; $$("[data-install]").forEach((b) => (b.hidden = false)); });
addEventListener("appinstalled", () => { install = null; $$("[data-install]").forEach((b) => (b.hidden = true)); feel("good"); O.toast("Installed. Find Command Deck with your apps."); });
function doInstall() {
  if (install === "ios") return O.sheet("Add to your Home Screen", `<div class="rows"><div>${icons.share}<span class="g">Tap Share in Safari</span></div><div>${icons.plus}<span class="g">Choose Add to Home Screen</span></div><div>${icons.check}<span class="g">Tap Add. It opens like an app and works offline.</span></div></div>`);
  install?.prompt?.();
}
if (install) $$("[data-install]").forEach((b) => (b.hidden = false));
if ("serviceWorker" in navigator && !isFile) addEventListener("load", async () => {
  try {
    const reg = await navigator.serviceWorker.register("/sw.js"), had = !!navigator.serviceWorker.controller;
    const ready = (w) => w && had && O.toast("A newer deck is ready", "Load it", () => { w.postMessage("skip"); navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true }); });
    if (reg.waiting) ready(reg.waiting);
    reg.addEventListener("updatefound", () => { const w = reg.installing; w?.addEventListener("statechange", () => w.state === "installed" && ready(w)); });
  } catch { /* the site still works without it */ }
});
addEventListener("offline", () => O.toast("You are offline. Everything still works.")); addEventListener("online", () => O.toast("Back online"));

/* ---- Cursor and tooltips, for real mice only ---- */
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
if (fine) {
  const die = document.createElement("div"); die.className = "die off"; document.body.append(die);
  const tip = document.createElement("div"); tip.className = "tip"; document.body.append(tip); let tt;
  addEventListener("pointermove", (e) => {
    die.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; const t = e.target; if (!t.closest) return; die.classList.remove("off");
    die.classList.toggle("text", !!t.closest("input:not([type=checkbox],[type=range]),textarea,.blank")); die.classList.toggle("hot", !!t.closest("a,button,label,summary,.line"));
  }, { passive: true });
  addEventListener("pointerdown", () => die.classList.add("down")); addEventListener("pointerup", () => die.classList.remove("down")); html.addEventListener("mouseleave", () => die.classList.add("off"));
  const show = (b) => { clearTimeout(tt); tt = setTimeout(() => { const r = b.getBoundingClientRect(); tip.textContent = b.dataset.tip; const up = r.top > 70; tip.style.left = Math.min(innerWidth - 50, Math.max(50, r.left + r.width / 2)) + "px"; tip.style.top = (up ? r.top - 36 : r.bottom + 8) + "px"; tip.classList.add("on"); }, 380); };
  document.addEventListener("pointerover", (e) => { const b = e.target.closest?.("[data-tip]"); if (b) show(b); else { clearTimeout(tt); tip.classList.remove("on"); } });
  document.addEventListener("pointerdown", () => { clearTimeout(tt); tip.classList.remove("on"); });
}

/* ---- Scrolling: reveal, back to top, hide the bottom bar while reading ---- */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: .08 });
CD.reveal = (r = document) => $$("[data-in],[data-draw],[data-print]", r).forEach((e) => io.observe(e));
CD.reveal(); motion(io); CD.done = done; CD.flip = flip;
const rew = $("[data-rewind]"), tabs = $(".tabs"); let ly = scrollY, tick;
function onScroll() { tick = 0; const y = scrollY, m = html.scrollHeight - innerHeight, p = m > 0 ? Math.min(1, y / m) : 0; rew.style.setProperty("--p", p.toFixed(3)); rew.dataset.n = Math.ceil(p * 5); rew.classList.toggle("on", y > 500); if (Math.abs(y - ly) > 8) { tabs.classList.toggle("away", y > ly && y > 300 && m - y > 120); ly = y; } }
addEventListener("scroll", () => (tick ||= requestAnimationFrame(onScroll)), { passive: true }); onScroll();
rew.onclick = () => { rew.classList.add("go"); feel("riffle"); scrollTo({ top: 0, behavior: L.still() ? "auto" : "smooth" }); setTimeout(() => rew.classList.remove("go"), 900); };

/* ---- Clicks that exist on every page ---- */
document.addEventListener("click", (e) => {
  const t = e.target.closest("a,button,summary"); if (!t) return;
  if (t.matches("[data-palette]")) palette();
  else if (t.matches("[data-settings]")) settings();
  else if (t.matches("[data-theme-next]")) nextTheme();
  else if (t.matches("[data-more]")) more();
  else if (t.matches("[data-install]")) doInstall();
  else if (t.matches("[data-intro]")) intro();
  else if (t.matches("[data-keys]")) keys();
  else if (t.matches("[data-tools]")) { const r = t.getBoundingClientRect(); t.setAttribute("aria-expanded", "true"); O.menu(toolItems(), r.left, r.bottom + 8); const mo = setInterval(() => { if (!$(".menu.on")) { t.setAttribute("aria-expanded", "false"); clearInterval(mo); } }, 200); }
  else if (t.matches("[data-copy]")) { const c = t.dataset.copy || $("code", t.parentElement).innerText; L.copyText(c).then((ok) => { feel(ok ? "read" : "bad"); O.toast(ok ? "Copied" : "Copying was blocked by your browser"); ok && done(t); const r = t.getBoundingClientRect(); ok && L.chads(r.left + r.width / 2, r.top, "#ffb31a", 8); }); }
  else if (t.matches("[data-share]")) share(document.title.split(" | ")[0], location.href.split("#")[0]);
  else if (t.matches("summary")) { const d = t.parentElement, b = $(".fold-b", d); if (!b || L.still()) return; e.preventDefault(); feel("slide"); if (d.open) { const a = b.animate([{ height: b.offsetHeight + "px" }, { height: 0 }], { duration: 240, easing: "ease-out" }); a.onfinish = () => (d.open = false); } else { d.open = true; b.animate([{ height: 0 }, { height: b.offsetHeight + "px" }], { duration: 300, easing: "cubic-bezier(.16,1,.3,1)" }); } }
  /* Opened from disk, pretty addresses need their real file names. */
  else if (isFile && t.matches("a[href]") && t.protocol === "file:") { let h = t.getAttribute("href"); const [p, k] = h.split("#"); if (!p || /\.\w+$/.test(p)) return; e.preventDefault(); location.href = (/\/$/.test(p) ? p + "index.html" : p + ".html") + (k ? "#" + k : ""); }
});
async function share(title, url) { if (navigator.share && L.touch()) { try { await navigator.share({ title, url }); } catch { /* closed */ } } else if (await L.copyText(url)) { feel("good"); O.toast("Link copied"); } }
CD.share = share;

/* Right click on empty space, or hold it on a phone. */
L.onMenu(document, "main,.foot,.top", (_, x, y) => { if (O.anyOpen() || document.activeElement?.matches?.(".blank") || _menuTaken) return; const sel = String(getSelection()).trim(); O.menu([sel && { label: "Copy selection", icon: "copy", run: () => L.copyText(sel).then(() => O.toast("Copied")) }, { label: "Search everything", icon: "search", hint: L.modKey + " K", run: palette }, { label: "Change theme", icon: "theme", hint: "T", run: nextTheme }, { label: "Share this page", icon: "share", run: () => share(document.title, location.href) }, "-", { label: "Settings", icon: "settings", run: settings }, { label: "Keyboard shortcuts", icon: "help", hint: "?", run: keys }], x, y); });
let _menuTaken = false; CD.takeMenu = () => { _menuTaken = true; setTimeout(() => (_menuTaken = false), 50); };

/* ---- Keyboard ---- */
let g = 0;
addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); return palette(); }
  if (e.metaKey || e.ctrlKey || e.altKey || O.anyOpen() || e.target.closest("input,textarea,[contenteditable]")) return;
  const k = e.key.toLowerCase();
  if (Date.now() - g < 900) { const p = { d: "", t: "translate", j: "job", r: "drill", b: "blog/", h: "help" }[k]; g = 0; if (p !== undefined) { e.preventDefault(); e.stopImmediatePropagation(); return go(p); } }
  if (k === "g") g = Date.now(); else if (k === "?") keys(); else if (k === "t") nextTheme(); else if (k === "m") ACTS[2][1](); else if (k === "/" && !$("[data-search]")) { e.preventDefault(); palette(); }
});

/* ---- Nepal time, kbd labels, title while away ---- */
const npt = $("[data-npt]"); const clock = () => (npt.textContent = "Kathmandu " + new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kathmandu", hour: "2-digit", minute: "2-digit" })); clock(); setInterval(clock, 20000);
if (L.isMac) $$("[data-mod]").forEach((k) => (k.textContent = "⌘ " + k.dataset.mod));

/* ---- Daily drill reminder, shown in the app if you asked for one ---- */
const dr = store.get("drill", {}); if (dr.remind && dr.day !== today() && new Date().toTimeString().slice(0, 5) >= dr.remind && sessionStorage.getItem("cd.nag") !== "1" && html.dataset.page !== "drill") { try { sessionStorage.setItem("cd.nag", "1"); } catch { /* fine */ } setTimeout(() => O.toast("Today's drill is waiting", "Start", () => go("drill")), 2500); }
function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; } CD.today = today;

/* ---- Splash: once per visit, under a second, never in the way of a link to a card ---- */
paint(); count();
if (!html.classList.contains("seen")) {
  try { sessionStorage.setItem("cd.seen", "1"); } catch { /* fine */ }
  const first = !store.get("intro") && html.dataset.page === "index" && !location.hash && !location.search && !navigator.webdriver;
  if (html.dataset.page === "index" && (standalone || first) && !L.still()) {
    const s = document.createElement("div"); s.className = "splash"; s.setAttribute("aria-hidden", "true"); s.innerHTML = L.punchCard("COMMAND DECK", { cols: 15, stock: "#f0e2b4" }); document.body.append(s);
    const out = () => { s.classList.add("out"); setTimeout(() => s.remove(), 700); }; s.onclick = out; setTimeout(out, 950);
  }
  if (first) setTimeout(() => !O.anyOpen() && !document.activeElement?.value && intro(), L.still() ? 700 : 2100);
}

/* ---- For anyone who opens the console ---- */
console.log("%c COMMAND DECK %c\nBuilt by Arun Neupane, Kathmandu. https://arundada9000.vercel.app\nTry deck.find('undo commit') or deck.punch('hello')", "background:#f0e2b4;color:#141a2e;font:700 20px monospace;padding:6px 10px", "");
window.deck = { find: async (q) => { await load(); console.table(search(q).slice(0, 15).map(({ command, description }) => ({ command, description }))); }, punch: (t) => { const R = [12, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; console.log(R.map((r) => String(r).padStart(2) + " " + [...String(t)].map((c) => ((L.HOLES[c] || []).includes(r) ? "█" : "·")).join("")).join("\n")); } };
