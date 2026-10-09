/* Small shared helpers: storage, sound, haptics, punching and drawing. */
import { HOLLERITH, rowIndex } from "../hollerith.mjs";
export { esc, icons, holes, punchCard } from "../art.mjs";
export { HOLLERITH as HOLES } from "../hollerith.mjs";

export const $ = (q, r = document) => r.querySelector(q);
export const $$ = (q, r = document) => [...r.querySelectorAll(q)];
export const html = document.documentElement;
export const ROOT = html.dataset.root;
export const isFile = location.protocol === "file:";
export const go = (p) => { location.href = ROOT + (isFile ? p.replace(/^$/, "index").replace(/\/$/, "/index").replace(/^([^?#]+)/, "$1.html") : p); };
export const still = () => html.classList.contains("calm") || matchMedia("(prefers-reduced-motion:reduce)").matches;
export const touch = () => matchMedia("(pointer:coarse)").matches;
export const isMac = /Mac|iPhone|iPad/.test(navigator.platform || "");
export const modKey = isMac ? "⌘" : "Ctrl";

export const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem("cd." + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("cd." + k, JSON.stringify(v)); return true; } catch { return false; } },
};
export const set = Object.assign({ theme: "auto", sound: false, buzz: true, cursor: true, view: "grid", desk: "tiles", veil: 60, calm: false }, store.get("set", {}));
export const saveSet = (o) => { Object.assign(set, o); store.set("set", set); };

/* Sound is synthesised, so there are no audio files to download. */
let ac;
const env = (node, t, a, d, v) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); node.connect(g); g.connect(ac.destination); };
const noise = (t, d, f, v) => { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; const q = ac.createBiquadFilter(); q.type = "bandpass"; q.frequency.value = f; q.Q.value = 1.1; s.connect(q); env(q, t, .001, d, v); s.start(t); };
const tone = (t, f, d, v, type = "square", to) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); env(o, t, .002, d, v); o.start(t); o.stop(t + d + .05); };
const SOUNDS = {
  punch: (t) => { noise(t, .035, 2100, .25); tone(t, 150, .05, .12, "triangle", 70); },
  read: (t) => { for (let i = 0; i < 7; i++) noise(t + i * .032, .02, 1500 + i * 190, .13); tone(t + .24, 1245, .22, .05, "sine"); },
  riffle: (t) => { for (let i = 0; i < 12; i++) noise(t + i * .021, .016, 2700 - i * 90, .1); },
  slide: (t) => noise(t, .13, 850, .1),
  star: (t) => { tone(t, 880, .1, .05, "sine"); tone(t + .08, 1318, .2, .05, "sine"); },
  good: (t) => { tone(t, 784, .09, .05, "sine"); tone(t + .08, 1046, .18, .05, "sine"); },
  bad: (t) => { tone(t, 130, .18, .09, "sawtooth", 78); noise(t, .1, 420, .15); },
  bell: (t) => [0, .12, .24].forEach((x) => tone(t + x, 1568, .5, .045, "sine")),
};
export function play(n) {
  if (!set.sound) return;
  try { ac ||= new AudioContext(); if (ac.state === "suspended") ac.resume(); SOUNDS[n](ac.currentTime + .005); } catch { /* audio unavailable */ }
}
const BUZZ = { punch: 8, read: [12, 24, 18], star: [10, 30, 10], bad: [40, 40, 40], good: 18, hold: 22, slide: 6, riffle: 6, bell: [20, 50, 20] };
export function buzz(n) { if (set.buzz && navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate(BUZZ[n] || 8); } catch { /* not allowed yet */ } }
export const feel = (n) => { play(n); buzz(n); };

/* Draw a field of holes on a canvas. `guide` adds the printed digits of a blank card. */
export function drawHoles(cv, text, { cols, guide = false, pop = -1, k = 1 } = {}) {
  const r = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
  if (!W) return;
  if (cv.width !== Math.round(W * r)) cv.width = Math.round(W * r);
  if (cv.height !== Math.round(H * r)) cv.height = Math.round(H * r);
  const c = cv.getContext("2d"); c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, W, H);
  const n = cols || Math.max(text.length, Math.floor(W / 8)), cw = W / n, rh = H / 12, w = Math.min(cw * .56, 7), h = Math.min(rh * .72, 11);
  const ink = getComputedStyle(cv).color;
  if (guide) { c.fillStyle = ink; c.globalAlpha = .3; c.font = `500 ${Math.min(rh * .74, 9.5)}px Archivo,sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; for (let i = 0; i < n; i++) for (let d = 0; d < 10; d++) c.fillText(d, i * cw + cw / 2, (d + 2) * rh + rh / 2); c.globalAlpha = 1; }
  c.fillStyle = ink; c.beginPath();
  const s = text.slice(0, n);
  for (let i = 0; i < s.length; i++) for (const row of HOLLERITH[s[i]] || []) { const z = i === pop ? k : 1, x = i * cw + cw / 2, y = rowIndex(row) * rh + rh / 2; c.rect(x - (w * z) / 2, y - (h * z) / 2, w * z, h * z); }
  c.fill();
}

/* The little paper bits that fly out of a punch. */
export function chads(x, y, colour, n = 12) {
  if (still()) return;
  for (let i = 0; i < n; i++) {
    const e = document.createElement("i"); e.className = "chad"; e.style.cssText = `left:${x}px;top:${y}px;--c:${colour}`; document.body.append(e);
    const a = Math.random() * 6.28, d = 30 + Math.random() * 70;
    e.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 40}px) rotate(${Math.random() * 400}deg)`, opacity: 1, offset: .5 }, { transform: `translate(${Math.cos(a) * d * 1.3}px,${Math.sin(a) * d + 90}px) rotate(${Math.random() * 800}deg)`, opacity: 0 }], { duration: 700 + Math.random() * 400, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => e.remove();
  }
}
export async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* fall through */ }
  const a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.append(a); a.select();
  let ok = false; try { ok = document.execCommand("copy"); } catch { /* blocked */ } a.remove(); return ok;
}
export function download(name, text, type = "text/plain") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

/* Right click on a mouse, press and hold on a finger. */
export function onMenu(root, sel, fn) {
  root.addEventListener("contextmenu", (e) => { const t = e.target.closest(sel); if (!t || e.target.closest("input,textarea,[contenteditable]:focus")) return; e.preventDefault(); if (!touch()) fn(t, e.clientX, e.clientY); });
  let tm, sx, sy;
  root.addEventListener("touchstart", (e) => { const t = e.target.closest(sel); clearTimeout(tm); if (!t || e.touches.length > 1 || e.target.closest("input,textarea,.blank")) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; tm = setTimeout(() => { buzz("hold"); held = Date.now(); fn(t, sx, sy); }, 480); }, { passive: true });
  root.addEventListener("touchmove", (e) => { if (Math.hypot(e.touches[0].clientX - sx, e.touches[0].clientY - sy) > 9) clearTimeout(tm); }, { passive: true });
  ["touchend", "touchcancel"].forEach((n) => root.addEventListener(n, () => clearTimeout(tm)));
}
let held = 0;
export const justHeld = () => Date.now() - held < 700;
