/* Movement that needs to know something: where the pointer is, how fast you scroll, what time it is. */
import { $, $$, html, still, feel, chads, icons } from "./lib.js";

const seen = (el, fn, o = { threshold: .25 }) => { if (!el) return; const io = new IntersectionObserver((es) => es.forEach((e) => fn(e.isIntersecting, io)), o); io.observe(el); };
const once = (el, fn, o) => seen(el, (on, io) => { if (on) { io.disconnect(); fn(); } }, o);

/* Ink the outline of a drawing first, then let the colour come in. */
function draw(svg, step = 26) {
  if (still()) return; let n = 0;
  for (const p of $$("path,circle", svg)) {
    if (p.closest(".crumple,.beams,.lamps,.feed,.pile,.d-stars,.d-code,.d-cards") || p.matches(".ho,.d-steam,.d-shoot,.d-beam,.m-shadow,.d-caret")) continue;
    const cs = getComputedStyle(p), line = cs.fill === "none"; p.setAttribute("pathLength", 1);
    const ink = { stroke: line ? cs.stroke : "currentColor", strokeWidth: line ? cs.strokeWidth : "2.5px", strokeDasharray: "1" };
    const a = p.animate([{ ...ink, strokeDashoffset: 1, fillOpacity: 0, strokeOpacity: 1 }, { ...ink, strokeDashoffset: 0, fillOpacity: 0, strokeOpacity: 1, offset: .62 }, { ...ink, strokeDashoffset: 0, fillOpacity: 1, strokeOpacity: line ? 1 : 0 }], { duration: 1150, delay: Math.min(n++ * step, 600), fill: "backwards", easing: "cubic-bezier(.4,0,.2,1)" });
    a.onfinish = a.oncancel = () => p.removeAttribute("pathLength");
  }
  for (const e of $$(".m-name,.lamps,.beams,.feed,.pile,.d-code", svg)) e.animate([{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }], 1250);
}

/* Numbers roll up the first time you see them. The real number stays in the page for everyone else. */
function roll(el) {
  const to = +el.textContent.replace(/,/g, ""); if (!to || still()) return; const t0 = performance.now(), d = 900;
  const f = (t) => { const p = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - (1 - p) ** 4)).toLocaleString("en-US"); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}

/* Paper bits drift down the hero, get out of the way of the pointer, and jump when you type. */
function chadfield(hero) {
  const cv = document.createElement("canvas"); cv.className = "chadfield"; cv.setAttribute("aria-hidden", "true"); hero.prepend(cv);
  const c = cv.getContext("2d"), m = { x: -999, y: -999 }; let W, H, bits = [], on = false, raf, last = 0;
  const colours = () => { const s = getComputedStyle(html); return [0, 1, 2, 3, 4, 5].map((n) => s.getPropertyValue("--s" + n).trim()); }; let col = colours();
  const size = () => { const r = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); const n = Math.min(26, Math.round(W / 44)); while (bits.length < n) bits.push({ x: W * (W > 900 ? .45 + Math.random() * .55 : Math.random()), y: Math.random() * H, vx: 0, vy: 12 + Math.random() * 20, r: Math.random() * 6, s: (Math.random() - .5) * 1.6, k: bits.length % 6, z: .9 + Math.random() * .9 }); bits.length = n; };
  const step = (t) => {
    raf = on ? requestAnimationFrame(step) : 0; const dt = Math.min(.05, (t - last) / 1000); last = t; c.clearRect(0, 0, W, H);
    for (const b of bits) {
      const dx = b.x - m.x, dy = b.y - m.y, d = Math.hypot(dx, dy); if (d < 110 && d) { b.vx += (dx / d) * 420 * dt; b.vy += (dy / d) * 420 * dt; b.s += dt * 6 * Math.sign(dx); }
      b.vx *= 1 - 1.6 * dt; b.vy += (18 * b.z - b.vy) * 1.4 * dt; b.s *= 1 - .4 * dt; b.x += (b.vx + Math.sin(t / 1400 + b.k) * 7) * dt; b.y += b.vy * dt; b.r += b.s * dt;
      if (b.y > H + 20) { b.y = -16; b.x = W * (W > 900 ? .45 + Math.random() * .55 : Math.random()); } if (b.x < -20) b.x = W + 16; if (b.x > W + 20) b.x = -16;
      c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.scale(1, Math.cos(t / 900 + b.k * 1.7) * .55 + .45); c.globalAlpha = .62; c.fillStyle = col[b.k]; c.fillRect(-4 * b.z, -6.5 * b.z, 8 * b.z, 13 * b.z); c.restore();
    }
  };
  hero.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; }, { passive: true }); hero.addEventListener("pointerleave", () => (m.x = -999));
  $("input", hero)?.addEventListener("input", () => { for (const b of bits) { b.vy -= 50 * b.z; b.s += (Math.random() - .5) * 4; } });
  addEventListener("resize", size); addEventListener("cd:theme", () => (col = colours())); size();
  const set = (v) => { on = v && !document.hidden && !still(); if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(step); } if (still()) c.clearRect(0, 0, W, H); };
  let vis = false; seen(hero, (v) => set((vis = v)), { threshold: 0 }); document.addEventListener("visibilitychange", () => set(vis)); addEventListener("cd:theme", () => set(vis));
}

/* The reader speeds up as you scroll, and its green and red keys work. */
function readerToy(svg) {
  let boost = 0, ly = scrollY, vis = false, raf; const rate = (r) => svg.getAnimations({ subtree: true }).forEach((a) => a.animationName && !/^(lamp|lit)$/.test(a.animationName) && (a.playbackRate = r));
  const ease = () => { boost *= .93; rate(1 + boost); raf = boost > .05 && vis ? requestAnimationFrame(ease) : 0; if (!raf) { boost = 0; rate(1); } };
  seen(svg, (v) => { vis = v; svg.classList.toggle("in", v); }, { threshold: 0 }); once(svg, () => draw(svg));
  addEventListener("scroll", () => { const d = Math.abs(scrollY - ly); ly = scrollY; if (!vis || still()) return; boost = Math.min(5, boost + d / 90); raf ||= requestAnimationFrame(ease); }, { passive: true });
  svg.addEventListener("click", (e) => { const go = e.target.closest(".k-go"), stop = e.target.closest(".k-stop"); if (!go && !stop) return; svg.classList.toggle("stopped", !!stop); feel(stop ? "bad" : "riffle"); if (go && !still()) { boost = 5; raf ||= requestAnimationFrame(ease); } });
}

/* The desk shows day or night as it is in Kathmandu. Tap the lamp. */
function deskToy(svg) {
  const note = $(".desk-t"); let lamp = null;
  const tick = () => { const d = new Date(), h = +new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hour12: false, timeZone: "Asia/Kathmandu" }).format(d), day = h >= 6 && h < 18; svg.classList.toggle("day", day); svg.classList.toggle("off", lamp === null ? day : !lamp); svg.setAttribute("aria-label", `A desk by a window ${day ? "in daylight" : "at night"}, with cards stacked beside a screen and hills outside`); if (note) note.textContent = `It is ${new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kathmandu" }).format(d)} in Kathmandu. The lamp has a switch.`; };
  tick(); setInterval(tick, 20000); draw(svg, 16);
  svg.addEventListener("click", (e) => { if (!e.target.closest(".d-lamp")) return; lamp = svg.classList.contains("off"); svg.classList.toggle("off", !lamp); feel("punch"); });
  svg.parentElement.addEventListener("pointermove", (e) => { if (still()) return; const r = svg.getBoundingClientRect(); svg.style.setProperty("--lx", ((e.clientX - r.left) / r.width - .5).toFixed(3)); svg.style.setProperty("--ly", ((e.clientY - r.top) / r.height - .5).toFixed(3)); }, { passive: true });
}

/* The jam happens in front of you, then bits keep falling out until it is cleared. */
function jamToy(svg) {
  once(svg, () => {
    svg.classList.add("on"); if (still()) return; draw(svg, 20); if (svg.matches(".unplug")) return;
    const puff = (n) => { const r = svg.getBoundingClientRect(); chads(r.left + r.width * .5, r.top + r.height * .42, "#ffac86", n); }; setTimeout(() => { puff(22); feel("bad"); }, 1480);
    const t = setInterval(() => { if (svg.matches(".fixed") || !svg.isConnected) return clearInterval(t); if (!document.hidden) puff(3); }, 2600);
  }, { threshold: .1 });
}

/* Press marks: every key leaves a punched hole where you hit it. */
function presses() {
  document.addEventListener("pointerdown", (e) => { const b = e.target.closest?.(".btn,.chip,.b-copy,.mode"); if (!b || still()) return; const r = b.getBoundingClientRect(), i = document.createElement("i"); i.className = "press"; i.style.left = e.clientX - r.left + "px"; i.style.top = e.clientY - r.top + "px"; b.append(i); setTimeout(() => i.remove(), 520); }, { passive: true });
}

/* The selected half of a switch slides across instead of jumping. */
function thumbs() {
  document.addEventListener("click", (e) => {
    const seg = e.target.closest?.(".seg"), a = seg && $("[aria-pressed=true]", seg); if (!a || still()) return; const from = { left: a.offsetLeft, width: a.offsetWidth };
    requestAnimationFrame(() => { const b = $("[aria-pressed=true]", seg); if (!b || b === a || !seg.isConnected) return; const t = document.createElement("i"); t.className = "thumb"; t.style.cssText = `left:${b.offsetLeft}px;width:${b.offsetWidth}px;height:${b.offsetHeight}px`; seg.prepend(t); seg.classList.add("sliding"); t.animate([{ transform: `translateX(${from.left - b.offsetLeft}px) scaleX(${from.width / b.offsetWidth})` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.3,1.3,.5,1)" }).onfinish = () => { t.remove(); seg.classList.remove("sliding"); }; });
  }, true);
}

/* Copy turns into a tick that draws itself. */
export function done(btn) {
  const i = btn && $(".i", btn); if (!i || btn.dataset.busy) return; const old = i.outerHTML; btn.dataset.busy = 1; i.outerHTML = icons.check.replace("<path", '<path pathLength="1"'); btn.classList.add("did");
  setTimeout(() => { const n = $(".i", btn); if (n) n.outerHTML = old; btn.classList.remove("did"); delete btn.dataset.busy; }, 1300);
}

/* Things that changed place slide to where they went. */
export function flip(box, change) {
  if (still()) return change(); const key = (e) => e.dataset.key, was = new Map([...box.children].map((e) => [key(e), e.getBoundingClientRect().top])); change();
  for (const e of box.children) { const t = was.get(key(e)); if (t === undefined) { if (was.size) e.classList.add("new"); continue; } const d = t - e.getBoundingClientRect().top; if (d) e.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 340, easing: "cubic-bezier(.2,1,.3,1)" }); }
}

export function split(h) {
  let n = 0; const walk = (node) => { for (const c of [...node.childNodes]) { if (c.nodeType === 1) walk(c); else if (c.nodeType === 3 && c.data.trim()) { const f = document.createDocumentFragment(); for (const w of c.data.split(/(\s+)/)) { if (!w.trim()) { f.append(w); continue; } const o = document.createElement("span"), s = document.createElement("span"); o.className = "w"; s.textContent = w; s.style.setProperty("--i", n++); o.append(s); f.append(o); } c.replaceWith(f); } } }; walk(h);
}

export function motion(io) {
  presses(); thumbs();
  $$("main h2:not(.sr),.devstrip h2").forEach((h) => { if (h.closest(".paper,.station,.badge,.post")) return; split(h); h.removeAttribute("data-in"); h.classList.add("split-h"); io.observe(h); });
  $$(".pocket small").forEach((e) => roll(e));
  const hero = $(".hero"); if (hero) (window.requestIdleCallback || setTimeout)(() => chadfield(hero));
  const rd = $(".reader"); if (rd) readerToy(rd); const dk = $(".desk"); if (dk) deskToy(dk); $$(".jam").forEach(jamToy);
  if (matchMedia("(hover:hover)").matches) document.addEventListener("pointermove", (e) => { const c = e.target.closest?.(".card"); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); }, { passive: true });
  /* The contents list fills in as you read, and a post's title travels from the list to the page. */
  const links = new Map($$(".toc a").map((a) => [a.hash.slice(1), a])); if (links.size) { const to = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && links.get(e.target.id)?.classList.add("read")), { rootMargin: "0px 0px -45% 0px" }); $$(".prose h2[id]").forEach((h) => to.observe(h)); }
  document.addEventListener("click", (e) => { const h = e.target.closest?.("a.post") && $("h3", e.target.closest("a.post")); if (h) h.style.viewTransitionName = "title"; });
  addEventListener("pageshow", () => $$(".post h3").forEach((h) => (h.style.viewTransitionName = "")));
}
