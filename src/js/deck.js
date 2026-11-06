/* Cards: search, filters, blanks, copying, swiping. Used on the home page and every tool page. */
import { cardHtml, GAP } from "../card.mjs";
const CD = window.CD;
const { $, $$, store, set, saveSet, feel, esc, icons, html } = CD;
const deck = CD.deck || [], page = html.dataset.tool || "";
const grid = $("[data-grid]"), inp = $("[data-search]"), cnt = $("[data-count]"), more = $("[data-dealmore]");
const total = {}; deck.forEach((i) => (total[i.tool] = (total[i.tool] || 0) + 1));
const LABEL = Object.fromEntries(CD.tools().map((t) => [t.id, t]));
const f = { q: "", tool: page, only: "", groups: new Set(), level: "", blanks: false, sort: "deck" };
let list = [], shown = 0;
const STEP = 36, stars = () => store.get("stars", []);

/* ---- Card parts ---- */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); punch(e.target.closest(".card")); } }), { rootMargin: "300px" });
const typed = (card) => $$(".blank", card).map((b) => b.textContent.trim());
function line(card) { let n = 0; const t = typed(card), c = CD.item(card.dataset.id).command; return c.replace(GAP, (m) => t[n++] || m); }
function punch(card) { const cv = $(".ho-c", card); if (cv && cv.clientWidth) CD.drawHoles(cv, line(card)); }
const colour = (el) => getComputedStyle(el).getPropertyValue("--stock").trim();
function dress(root) { const s = new Set(stars()); $$(".card", root).forEach((c) => { $(".star", c)?.setAttribute("aria-pressed", s.has(c.dataset.id)); const v = $(".ho-c", c); v && io.observe(v); }); }

async function copy(card, el) {
  const blanks = $$(".blank", card), empty = blanks.find((b) => !b.textContent.trim());
  if (empty && el?.dataset.act !== "raw") { empty.focus(); feel("bad"); CD.toast(`Fill in ${empty.dataset.name.replace(/_/g, " ")}, or copy it with the gap`, "Copy anyway", () => copy(card, { dataset: { act: "raw" } })); return; }
  const ok = await CD.copyText(line(card));
  if (!ok) return CD.toast("Copying was blocked by your browser");
  const it = CD.item(card.dataset.id); CD.remember(it.id); feel("read");
  CD.done($(".b-copy", card)); card.classList.remove("read"); void card.offsetWidth; card.classList.add("read"); setTimeout(() => card.classList.remove("read"), 600);
  const b = $(".b-copy", card); if (b) { b.innerHTML = icons.check + "<span>Copied</span>"; clearTimeout(b._t); b._t = setTimeout(() => (b.innerHTML = icons.copy + "<span>Copy</span>"), 1500); const r = b.getBoundingClientRect(); CD.chads(r.left + 20, r.top, colour(card), 12); }
  const d = it.notes.find((n) => n[0] === "danger"); CD.toast(d ? "Copied. Careful: " + d[1] : "Copied");
}
function star(card) {
  const id = card.dataset.id, s = stars(), on = !s.includes(id); store.set("stars", on ? [id, ...s] : s.filter((x) => x !== id));
  $$(`.card[data-id="${CSS.escape(id)}"] .star,.detail[data-id="${CSS.escape(id)}"] .star`).forEach((b) => { b.setAttribute("aria-pressed", on); b.classList.add("pop"); setTimeout(() => b.classList.remove("pop"), 460); });
  feel("star"); CD.toast(on ? "Starred" : "Star removed"); if (f.only === "stars") run(); chips();
}
const addJob = (card) => { const it = CD.item(card.dataset.id); CD.addStep(line(card), it.title || it.description, it.tool, card); };
const link = (it) => new URL(CD.ROOT + LABEL[it.tool].page + (CD.isFile ? ".html" : "") + "#" + it.id, location.href).href;

function open(id) {
  const it = CD.item(id); if (!it) return;
  const near = deck.filter((x) => x.tool === it.tool && x.id !== id && (x.group && x.group === it.group || x.tags[0] === it.tags[0])).slice(0, 6);
  const s = CD.sheet(it.title || it.group || CD.tools().find((t) => t.id === it.tool)?.label, `<div class="detail t-${it.tool}" data-id="${id}">${CD.punchCard(it.command, { cols: Math.max(28, Math.min(44, it.command.length)), label: "Punch card for " + it.command })}</div>
<div class="detail card-x t-${it.tool}" data-id="${id}"><div class="line" data-act="copy"><code>${cardLine(it)}</code></div></div><p>${esc(it.description)}</p>${it.notes.map(([l, x]) => `<p class="note n-${l}" style="background:var(--sheet-2)">${icons.warn}<span>${esc(x)}</span></p>`).join("")}
<div class="cta" style="margin-top:18px"><button class="btn" data-act="copy">${icons.copy}Copy</button><button class="btn ghost" data-act="job">${icons.plus}Add to job</button><button class="btn ghost" data-act="share">${icons.share}Share</button></div>
<div class="tags">${it.tags.map((t) => `<button data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div>${near.length ? `<p class="rows-t">Cards nearby</p><div class="rows">${near.map((x) => `<button data-open="${x.id}"><span class="g"><code>${esc(x.command)}</code><small>${esc(x.description)}</small></span></button>`).join("")}</div>` : ""}`);
  const w = $(".card-x", s.el);
  s.body.addEventListener("click", async (e) => {
    const b = e.target.closest("button,[data-act]"); if (!b || e.target.closest(".blank")) return;
    if (b.dataset.act === "copy") copy(w, b); else if (b.dataset.act === "job") { addJob(w); } else if (b.dataset.act === "share") CD.share(it.command, link(it));
    else if (b.dataset.tag) { s.close(); query("#" + b.dataset.tag); } else if (b.dataset.open) { s.close(); setTimeout(() => open(b.dataset.open), 200); }
  });
}
const cardLine = (it) => { const t = document.createElement("template"); t.innerHTML = cardHtml(it, 1); return $("code", t.content).innerHTML; };
CD.openCard = open;
function options(card, x, y) {
  const it = CD.item(card.dataset.id), on = stars().includes(it.id);
  CD.takeMenu(); CD.menu([{ label: "Copy", icon: "copy", hint: "C", run: () => copy(card) }, { label: on ? "Remove star" : "Star", icon: "star", hint: "S", run: () => star(card) }, { label: "Add to job", icon: "plus", hint: "A", run: () => addJob(card) }, { label: "Open card", icon: "deck", run: () => open(it.id) }, "-", { label: "Copy with its description", icon: "blog", run: () => CD.copyText(`# ${it.description}\n${line(card)}`).then(() => { feel("read"); CD.toast("Copied"); }) }, { label: "Share link", icon: "share", run: () => CD.share(it.command, link(it)) }, it.group && { label: "Show all in " + it.group, icon: "filter", run: () => { f.groups = new Set([it.tool + "|" + it.group]); f.tool = page || it.tool; run(); top(); } }], x, y, it.command);
}

/* ---- Events on cards ---- */
document.addEventListener("click", (e) => {
  const card = e.target.closest(".card"); if (!card || CD.justHeld() || e.target.closest(".blank")) return;
  const a = e.target.closest("[data-act]");
  if (!a) { if (!String(getSelection())) open(card.dataset.id); return; }
  const n = a.dataset.act, r = a.getBoundingClientRect();
  ({ copy: () => copy(card, a), star: () => star(card), job: () => addJob(card), more: () => options(card, r.left, r.bottom + 4) })[n]?.();
});
document.addEventListener("input", (e) => { const c = e.target.closest?.(".blank") && e.target.closest(".card"); if (c) { CD.play("punch"); punch(c); } });
document.addEventListener("keydown", (e) => { const b = e.target.closest?.(".blank"); if (!b) return; if (e.key === "Enter") { e.preventDefault(); const all = $$(".blank", b.closest("[data-id]")), n = all[all.indexOf(b) + 1]; n ? n.focus() : copy(b.closest("[data-id]")); } if (e.key === "Escape") { e.stopPropagation(); b.blur(); } }, true);
CD.onMenu(document, ".card", options);

/* Swipe left to copy, right to star. */
let sx = 0, sy = 0, sc = null, dx = 0, lock = 0;
document.addEventListener("touchstart", (e) => { sc = e.target.closest(".blank") ? null : e.target.closest(".card"); sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0; lock = 0; }, { passive: true });
document.addEventListener("touchmove", (e) => {
  if (!sc) return; const mx = e.touches[0].clientX - sx, my = e.touches[0].clientY - sy;
  if (!lock && Math.hypot(mx, my) > 10) lock = Math.abs(mx) > Math.abs(my) * 1.4 ? 1 : 2; if (lock !== 1) return;
  const was = Math.abs(dx) > 76; dx = Math.max(-130, Math.min(130, mx)); sc.style.translate = dx + "px 0"; sc.style.rotate = dx / 50 + "deg"; sc.classList.add("hint"); sc.dataset.hint = dx < 0 ? "Copy" : "Star"; sc.style.setProperty("--ho", Math.min(.95, Math.abs(dx) / 90)); if (was !== Math.abs(dx) > 76) CD.buzz("slide");
}, { passive: true });
document.addEventListener("touchend", () => { if (!sc || lock !== 1) return; const c = sc; sc = null; c.style.translate = c.style.rotate = ""; c.classList.remove("hint"); c.style.removeProperty("--ho"); if (dx < -76) copy(c); else if (dx > 76) star(c); });

/* ---- Results ---- */
function run({ keep } = {}) {
  let r = f.q.trim() ? CD.search(f.q) : deck.slice();
  if (f.tool) r = r.filter((i) => i.tool === f.tool);
  if (f.only) { const ids = store.get(f.only === "stars" ? "stars" : "recent", []), m = new Map(ids.map((x, n) => [x, n])); r = r.filter((i) => m.has(i.id)).sort((a, b) => m.get(a.id) - m.get(b.id)); }
  if (f.groups.size) r = r.filter((i) => f.groups.has(i.tool + "|" + i.group));
  if (f.level === "safe") r = r.filter((i) => !i.notes.length); else if (f.level) r = r.filter((i) => i.notes.some((n) => n[0] === f.level));
  if (f.blanks) r = r.filter((i) => /<\w[^<>\s]*>/.test(i.command));
  if (f.sort === "az") r.sort((a, b) => a.command.localeCompare(b.command)); if (f.sort === "short") r.sort((a, b) => a.command.length - b.command.length);
  list = r; shown = 0;
  const idle = !page && !filtered();
  $(".hero")?.classList.toggle("hunt", !idle && !!f.q.trim()); $$("[data-idle]").forEach((e) => (e.hidden = !idle));
  grid.innerHTML = ""; deal(idle ? 12 : STEP);
  cnt.innerHTML = `<b>${r.length.toLocaleString("en-US")}</b> ${r.length === 1 ? "card" : "cards"}`;
  $(".empty")?.remove(); if (!r.length) blank(); chips(); if (!keep) at = -1;
}
const filtered = () => f.q.trim() || f.tool !== page || f.only || f.groups.size || f.level || f.blanks || f.sort !== "deck";
/* A card tips up into place once, the first time it scrolls into view from below. */
const tip = new IntersectionObserver((es) => es.forEach(({ isIntersecting: on, target: e, boundingClientRect: r }) => { if (!on) return; tip.unobserve(e); if (!CD.still() && !e.classList.contains("deal") && r.top > innerHeight * .55) e.animate([{ opacity: .2, transform: "translateY(46px) rotate(2.2deg) scale(.95)" }, { opacity: 1, transform: "none" }], { duration: 480, easing: "cubic-bezier(.16,1,.3,1)" }); }));
function deal(n = STEP) {
  const t = document.createElement("template"); t.innerHTML = list.slice(shown, shown + n).map((i) => cardHtml(i, total[i.tool])).join("");
  const c = [...t.content.children]; c.forEach((x) => tip.observe(x)); if (!CD.still()) c.slice(0, 14).forEach((x, k) => { x.classList.add("deal"); x.style.setProperty("--k", k); x.addEventListener("animationend", () => x.classList.remove("deal"), { once: true }); });
  if (f.q.trim()) c.forEach((x) => { const p = $(".card-b p", x), h = $("h3", x); p.innerHTML = CD.hi(p.textContent, f.q); if (h) h.innerHTML = CD.hi(h.textContent, f.q); });
  grid.append(...c); dress(grid); shown += c.length; more.hidden = shown >= list.length; const l = $("small", more); if (l) l.textContent = `${shown} of ${list.length.toLocaleString("en-US")}`;
}
function blank() {
  const d = document.createElement("div"); d.className = "empty";
  const [h, p] = f.only === "stars" ? ["No starred cards yet", "Press the star on any card, or swipe it right, and it waits here for you."] : f.only === "recent" ? ["Nothing copied yet", "Cards you copy show up here, newest first."] : ["No card says that", "Try fewer or plainer words, like undo, port or disk space. Filters may also be hiding cards."];
  d.innerHTML = `${CD.punchCard(f.q.slice(0, 26) || "?", { cols: 28, stock: "var(--s1)" })}<h2>${h}</h2><p>${p}</p><button class="btn" data-reset>Show all cards</button>`; grid.after(d);
}
function chips() {
  $$("[data-only]").forEach((b) => { b.setAttribute("aria-pressed", f.only === b.dataset.only); const n = store.get(b.dataset.only === "stars" ? "stars" : "recent", []).length; $("b", b).textContent = n || ""; });
  $$("[data-deck]").forEach((b) => b.setAttribute("aria-pressed", f.tool === b.dataset.deck));
  const n = f.groups.size + !!f.level + f.blanks + (f.sort !== "deck"); const fb = $("[data-filter]"); fb.classList.toggle("on", !!n); $("b", fb).textContent = n || "";
  $("[data-clear]").hidden = !filtered();
  const v = $("[data-view]"); v.lastElementChild.textContent = set.view === "list" ? "Cards" : "List"; $("[data-wrap]").classList.toggle("list", set.view === "list");
  if (!page) { const b = $(".big"); b && (b.className = "big" + (f.tool ? " t-" + f.tool : "")); }
}
const top = () => { const y = $(".rail").getBoundingClientRect().top + scrollY - 66; if (scrollY > y || $(".rail").getBoundingClientRect().top > innerHeight * .7) scrollTo({ top: y, behavior: CD.still() ? "auto" : "smooth" }); };
function query(q) { f.q = q; if (inp) { inp.value = q; bigCard(); } run(); top(); }
function reset() { f.q = ""; f.tool = page; f.only = ""; f.groups.clear(); f.level = ""; f.blanks = false; f.sort = "deck"; if (inp) inp.value = ""; bigCard(); run(); feel("riffle"); }

/* ---- Filter sheet ---- */
function filters() {
  const gs = new Map(); deck.filter((i) => i.group && (!f.tool || i.tool === f.tool)).forEach((i) => { const k = i.tool + "|" + i.group; gs.set(k, (gs.get(k) || 0) + 1); });
  const seg = (k, o) => `<div class="seg" role="group" aria-label="${k}">${o.map(([v, n]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${f[k] === v}">${n}</button>`).join("")}</div>`;
  const s = CD.sheet("Filter cards", `<p class="rows-t">Order</p>${seg("sort", [["deck", "Deck order"], ["az", "A to Z"], ["short", "Shortest"]])}<p class="rows-t">Notes on the card</p>${seg("level", [["", "Any"], ["safe", "No notes"], ["danger", "Careful"], ["retired", "Retired"]])}<div class="rows"><label><span class="g">Only cards with blanks<small>Commands that need a name, path or number from you</small></span><input class="sw" type="checkbox" role="switch" ${f.blanks ? "checked" : ""}></label></div>${gs.size ? `<p class="rows-t">Groups</p><div class="tags">${[...gs].map(([k, n]) => { const [t, g] = k.split("|"); return `<button class="chip" data-g="${esc(k)}" aria-pressed="${f.groups.has(k)}">${f.tool ? "" : LABEL[t].label + ": "}${esc(g)} <b>${n}</b></button>`; }).join("")}</div>` : ""}<div class="cta"><button class="btn" data-done>Show <span>${list.length}</span> cards</button><button class="btn ghost" data-r>Reset</button></div>`);
  const upd = () => { run(); $("[data-done] span", s.el).textContent = list.length; feel("punch"); };
  s.body.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if ("done" in b.dataset) { s.close(); return top(); } if ("r" in b.dataset) { s.close(); return reset(); } if (b.dataset.k) { f[b.dataset.k] = b.dataset.v; $$(`[data-k=${b.dataset.k}]`, s.el).forEach((x) => x.setAttribute("aria-pressed", x === b)); upd(); } if (b.dataset.g) { const k = b.dataset.g; f.groups.has(k) ? f.groups.delete(k) : f.groups.add(k); b.setAttribute("aria-pressed", f.groups.has(k)); upd(); } });
  $(".sw", s.el).onchange = (e) => { f.blanks = e.target.checked; upd(); };
}

/* ---- The big card: what you type is what gets punched ---- */
const bc = $(".big canvas"); let lastV = "", raf;
const IDLE = ["undo last commit", "what is on port 3000", "flush dns", "clear cache", "find large files", "rename a branch"]; let idleT = "";
function bigCard() {
  if (!bc) return; const v = inp.value, cols = innerWidth < 600 ? 26 : innerWidth < 1000 ? 48 : 72, text = v || idleT, pop = v.length > lastV.length ? v.length - 1 : -1; lastV = v; cancelAnimationFrame(raf);
  const shown = text.slice(-cols), at = pop < 0 ? -1 : shown.length - 1, t0 = performance.now(); bc.style.color = "#141a2e"; bc.style.opacity = v ? 1 : .55;
  const step = (t) => { const p = Math.min(1, (t - t0) / 150); CD.drawHoles(bc, shown, { cols, guide: true, pop: at, k: 1.9 - .9 * p }); if (at >= 0 && p < 1) raf = requestAnimationFrame(step); };
  CD.still() ? CD.drawHoles(bc, shown, { cols, guide: true }) : step(t0);
}
if (bc) {
  let w = 0, n = 0;
  const type = () => { if (document.hidden || inp.value || document.activeElement === inp) return setTimeout(type, 1200); const s = IDLE[w % IDLE.length]; if (n <= s.length) { idleT = s.slice(0, n++); inp.placeholder = idleT || " "; bigCard(); setTimeout(type, 70 + Math.random() * 60); } else { n = 0; w++; setTimeout(type, 2400); } };
  if (CD.still()) { idleT = IDLE[0]; inp.placeholder = IDLE[0]; } else setTimeout(type, 1100);
  new ResizeObserver(bigCard).observe(bc); document.fonts?.ready.then(bigCard); $(".hero").classList.add("go");
}

/* ---- Controls ---- */
let deb;
inp?.addEventListener("input", () => { f.q = inp.value; feel("punch"); bigCard(); clearTimeout(deb); deb = setTimeout(run, 110); });
inp?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); clearTimeout(deb); run(); if (CD.touch()) inp.blur(); top(); move(1); } if (e.key === "Escape") { if (inp.value) { inp.value = ""; f.q = ""; bigCard(); run(); } else inp.blur(); } if (e.key === "ArrowDown") { e.preventDefault(); move(1); } });
document.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.deck !== undefined) { f.tool = f.tool === d.deck ? "" : d.deck; f.groups.clear(); feel("riffle"); run(); top(); }
  else if (d.only) { f.only = f.only === d.only ? "" : d.only; feel("slide"); run(); top(); }
  else if ("filter" in d) filters(); else if ("clear" in d || "reset" in d) reset(); else if ("view" in d) view();
  else if ("deal" in d) { const n = shown; deal(STEP); feel("riffle"); grid.children[n]?.focus({ preventScroll: true }); }
});
const view = () => { saveSet({ view: set.view === "list" ? "grid" : "list" }); chips(); feel("slide"); $$(".ho-c", grid).forEach((c) => io.observe(c)); };
let at = -1;
function move(d) { const c = $$(".card", grid); if (!c.length) return; const cur = c.indexOf(document.activeElement); at = Math.max(0, Math.min(c.length - 1, (cur >= 0 ? cur : at) + d)); if (at >= c.length - 2 && !more.hidden) deal(); c[at].focus({ preventScroll: true }); c[at].scrollIntoView({ block: "center", behavior: CD.still() ? "auto" : "smooth" }); CD.play("slide"); }
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || CD.anyOpen() || e.target.closest("input,textarea,[contenteditable]")) return;
  const c = document.activeElement?.closest?.(".card"), k = e.key.toLowerCase();
  if (k === "/") { e.preventDefault(); inp.focus(); inp.select(); }
  else if (k === "j" || k === "arrowdown" && c) { e.preventDefault(); move(1); } else if (k === "k" || k === "arrowup" && c) { e.preventDefault(); move(-1); }
  else if (c && k === "c") copy(c); else if (c && k === "s") star(c); else if (c && k === "a") addJob(c); else if (c && k === "enter" && document.activeElement === c) open(c.dataset.id);
  else if (k === "v") view(); else if (k === "0") reset(); else if (/^[1-9]$/.test(k) && !page) $$("[data-deck]")[k - 1]?.click(); else if (k === "escape" && filtered()) reset();
});
addEventListener("cd:theme", () => { $$(".ho-c", grid).forEach((c) => c.width > 300 && punch(c.closest(".card"))); bigCard(); });
addEventListener("storage", (e) => { if (/stars|recent/.test(e.key || "")) chips(); });

/* ---- Start ---- */
if (!deck.length) { cnt.textContent = "The deck did not load. Refresh to try again."; } else {
  const p = new URLSearchParams(location.search), q = p.get("q"), o = p.get("show");
  if (["stars", "recent"].includes(o)) f.only = o;
  if (q) { f.q = q; if (inp) inp.value = q; }
  if (q || f.only) run(); else { list = deck.filter((i) => !page || i.tool === page); shown = grid.children.length; dress(grid); chips(); more.hidden = shown >= list.length; }
  bigCard();
  /* Cards size themselves as they come into view, so aim again until the target stops moving. */
  const land = () => {
    const id = decodeURIComponent(location.hash.slice(1)), c = id && document.getElementById(id); if (!c || !c.matches(".card")) return;
    let n = 0, was = null; const aim = () => { const y = c.getBoundingClientRect().top; if (y !== was || n < 3) c.scrollIntoView({ block: "center", behavior: "instant" }); was = c.getBoundingClientRect().top; if (++n < 12) setTimeout(aim, 60); }; aim();
    c.classList.add("at"); setTimeout(() => c.classList.remove("at"), 2600); c.focus({ preventScroll: true });
  };
  setTimeout(land, 80); addEventListener("hashchange", land);
}
