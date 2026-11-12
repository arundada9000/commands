/* iPhone-style sheets, alerts, action sheets, menus and the toast. One focus trap for all. */
import { $, $$, esc, icons, feel, touch } from "./lib.js";

const stack = [];
const FOCUS = 'a[href],button:not([disabled]),input,textarea,summary,[tabindex="0"],[contenteditable]';
function mount(el, { scrim = true, onclose, focus } = {}) {
  const from = document.activeElement, s = scrim && document.createElement("div");
  if (s) { s.className = "scrim"; document.body.append(s); s.addEventListener("click", () => close()); }
  document.body.append(el);
  const rec = { el, close };
  stack.push(rec);
  if (scrim) document.documentElement.style.overflow = "hidden";
  void el.offsetWidth; el.classList.add("on"); s && s.classList.add("on");
  const f = focus === null ? null : typeof focus === "string" ? $(focus, el) : el;
  if (f) { if (f === el) el.tabIndex = -1; f.focus({ preventScroll: true }); }
  let done = false;
  function close(v) {
    if (done) return; done = true;
    stack.splice(stack.indexOf(rec), 1);
    el.classList.remove("on"); s && s.classList.remove("on");
    if (!stack.length) document.documentElement.style.overflow = "";
    setTimeout(() => { el.remove(); s && s.remove(); }, 420);
    if (from && from.isConnected) from.focus({ preventScroll: true });
    onclose && onclose(v);
  }
  return rec;
}
addEventListener("keydown", (e) => {
  const top = stack.at(-1); if (!top) return;
  if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); top.close(); }
  if (e.key === "Tab") { const f = $$(FOCUS, top.el).filter((x) => x.offsetParent); if (!f.length) return e.preventDefault(); const i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0).focus(); } }
  if (/Arrow(Down|Up)/.test(e.key) && top.el.matches(".menu,.acts")) { e.preventDefault(); const f = $$("button,a", top.el), i = f.indexOf(document.activeElement); f.at((i + (e.key === "ArrowDown" ? 1 : -1) + f.length) % f.length).focus(); }
}, true);
export const anyOpen = () => stack.length > 0;
export const closeTop = () => stack.at(-1)?.close();

export function sheet(title, body, { wide, onclose, focus, cls = "" } = {}) {
  const el = document.createElement("section");
  el.className = `sheet ${wide ? "wide" : ""} ${cls}`; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", title);
  el.innerHTML = `<div class="grab"></div><header class="sheet-h"><h2>${esc(title)}</h2><button class="ib" data-x aria-label="Close">${icons.x}</button></header><div class="sheet-b">${body}</div>`;
  feel("slide");
  const m = mount(el, { onclose, focus });
  $("[data-x]", el).onclick = () => m.close();
  let y0 = null, dy = 0, t0 = 0;
  const down = (e) => { if (e.target.closest("button")) return; y0 = e.clientY; dy = 0; t0 = Date.now(); el.classList.add("drag"); e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => { if (y0 === null) return; dy = e.clientY - y0; el.style.setProperty("--dy", (dy > 0 ? dy : dy / 6) + "px"); };
  const up = () => { if (y0 === null) return; y0 = null; el.classList.remove("drag"); if (dy > 130 || (dy > 30 && dy / (Date.now() - t0) > .55)) { el.style.removeProperty("--dy"); m.close(); } else el.style.setProperty("--dy", "0px"); };
  for (const h of [$(".grab", el), $(".sheet-h", el)]) { h.addEventListener("pointerdown", down); h.addEventListener("pointermove", move); h.addEventListener("pointerup", up); h.addEventListener("pointercancel", up); }
  return { el, body: $(".sheet-b", el), close: m.close };
}

/* alertBox resolves true only when the action button is pressed. */
export function alertBox(title, text, { ok = "OK", cancel, red } = {}) {
  return new Promise((res) => {
    const el = document.createElement("div"); el.className = "alert"; el.setAttribute("role", "alertdialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", title);
    el.innerHTML = `<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="alert-a">${cancel ? `<button data-n>${esc(cancel)}</button>` : ""}<button data-y class="${red ? "red" : "strong"}">${esc(ok)}</button></div>`;
    const m = mount(el, { onclose: (v) => res(v === true), focus: cancel ? "[data-n]" : "[data-y]" });
    $("[data-y]", el).onclick = () => m.close(true); if (cancel) $("[data-n]", el).onclick = () => m.close();
  });
}

const row = (a, i) => (a === "-" ? "<hr>" : `<button data-i="${i}" class="${a.red ? "red" : ""} ${a.cls || ""}" role="menuitem">${a.swatch ? '<i class="sw-c"></i>' : a.icon ? icons[a.icon] : ""}<span class="g">${esc(a.label)}</span>${a.hint ? `<small>${esc(a.hint)}</small>` : ""}</button>`);
/* A menu at the pointer on desktop, an action sheet on touch. */
export function menu(items, x, y, title = "") {
  items = items.filter(Boolean);
  const el = document.createElement("div"), sheetStyle = touch() || innerWidth < 600;
  el.setAttribute("role", "menu");
  if (sheetStyle) { el.className = "acts"; el.innerHTML = `<div class="acts-g" style="max-height:66dvh;overflow:auto">${title ? `<p>${esc(title)}</p>` : ""}${items.map((a, i) => (a === "-" ? "" : row(a, i))).join("")}</div><div class="acts-c"><button data-c>Cancel</button></div>`; }
  else { el.className = "menu"; el.innerHTML = items.map(row).join(""); }
  feel("slide");
  const m = mount(el, { scrim: sheetStyle, focus: "button" });
  if (!sheetStyle) {
    const w = el.offsetWidth, h = el.offsetHeight, l = Math.max(8, Math.min(x, innerWidth - w - 8)), t = Math.max(8, Math.min(y, innerHeight - h - 8));
    el.style.cssText = `left:${l}px;top:${t}px;transform-origin:${x - l}px ${y - t}px`;
    /* The page may still be gliding when the menu opens, so only a later scroll closes it. */
    const born = performance.now(); let from = scrollY;
    const off = (e) => { if (!el.contains(e.target)) { m.close(); rm(); } }, sc = () => { if (performance.now() - born < 350) { from = scrollY; return; } if (Math.abs(scrollY - from) > 16) { m.close(); rm(); } };
    const rm = () => { removeEventListener("pointerdown", off, true); removeEventListener("scroll", sc); };
    addEventListener("pointerdown", off, true); addEventListener("scroll", sc, { passive: true });
  }
  el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; m.close(); if (b.dataset.i) items[b.dataset.i].run?.(); });
  return m;
}

let tt, tEl;
export function toast(text, action, run) {
  if (!tEl) { tEl = document.createElement("div"); tEl.className = "toast"; tEl.setAttribute("role", "status"); document.body.append(tEl); void tEl.offsetWidth; }
  tEl.innerHTML = `<span>${esc(text)}</span>${action ? `<button>${esc(action)}</button>` : ""}`; tEl.classList.add("on");
  if (action) $("button", tEl).onclick = () => { tEl.classList.remove("on"); run(); };
  clearTimeout(tt); tt = setTimeout(() => tEl.classList.remove("on"), action ? 6000 : 2400);
}
export const mountPanel = mount;
