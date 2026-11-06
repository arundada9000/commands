/* Job builder: order the cards, fill the gaps, save a script. */
import { JOBS } from "../jobs.mjs";
import { GAP } from "../card.mjs";
import { script } from "../script.mjs";
const CD = window.CD;
const { $, $$, store, feel, esc, icons } = CD;
const box = $("[data-steps]"), out = $("[data-out] code"), name = $("[data-name]");
const unix = (x) => x.steps.some((s) => s.t === "mac" || s.t === "linux");
let j = CD.job.get();
const pick = () => (/Win/.test(navigator.platform) && !unix(j) ? "ps" : "sh");
let fmt = store.get("fmt") || pick();
const keep = () => CD.job.save(j);

function draw() {
  name.value = j.name; const e = $("[data-none]"); e.hidden = j.steps.length > 0; $("[data-has]").hidden = !j.steps.length;
  const dup = {}, key = (x) => x.c + "|" + (dup[x.c] = (dup[x.c] || 0) + 1);
  CD.flip(box, () => { box.innerHTML = j.steps.map((s, n) => `<li class="step t-${s.t || "pnpm"}" data-n="${n}" data-key="${esc(key(s))}"><button class="ib hd" aria-label="Move step ${n + 1}. Use the up and down arrow keys">${icons.grip}</button><div class="g"><code>${esc(s.c)}</code><small>${esc(s.n || "")}</small></div><button class="ib" data-e aria-label="Edit step" data-tip="Edit">${icons.settings}</button><button class="ib" data-d aria-label="Remove step" data-tip="Remove">${icons.x}</button></li>`).join(""); });
  print();
}
function print() { const was = out.textContent; out.textContent = script(j, fmt); if (was && was !== out.textContent && !CD.still()) out.animate([{ opacity: .3, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }], { duration: 260 }); $$("[data-f]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.f === fmt)); const g = new Set(j.steps.flatMap((s) => [...s.c.matchAll(GAP)].map((m) => m[1]))); $("[data-gaps]").textContent = g.size ? (fmt === "md" ? `Blanks to fill by hand: ${[...g].join(", ")}` : `When you run it, the script asks for: ${[...g].join(", ").replace(/_/g, " ")}.`) : ""; }
function edit(n) {
  const s = n === undefined ? { c: "", n: "" } : j.steps[n];
  const w = CD.sheet(n === undefined ? "Write a card" : "Edit card", `<label class="fld"><span>Command</span><input data-c value="${esc(s.c)}" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="git push origin &lt;branch&gt;"></label><label class="fld"><span>What it does</span><input data-m value="${esc(s.n || "")}"></label><p style="color:var(--ink-2)">Put a name in angle brackets, like &lt;branch&gt;, and the script will ask for it.</p><div class="cta"><button class="btn" data-ok>Save card</button></div>`, { focus: "[data-c]" });
  let sent; const ok = () => { if (sent) return; const c = $("[data-c]", w.el).value.trim(); if (!c) { feel("bad"); return $("[data-c]", w.el).focus(); } const v = { ...s, c, n: $("[data-m]", w.el).value.trim() }; n === undefined ? j.steps.push(v) : (j.steps[n] = v); sent = true; keep(); draw(); feel("punch"); w.close(); };
  $("[data-ok]", w.el).onclick = ok; w.body.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.target.closest("button")) { e.preventDefault(); ok(); } });
}
const shift = (a, b) => { if (b < 0 || b >= j.steps.length) return; j.steps.splice(b, 0, j.steps.splice(a, 1)[0]); keep(); draw(); feel("slide"); $$(".hd", box)[b].focus(); };
box.addEventListener("click", (e) => { const li = e.target.closest(".step"); if (!li) return; const n = +li.dataset.n; if (e.target.closest("[data-e]")) edit(n); if (e.target.closest("[data-d]")) { const [s] = j.steps.splice(n, 1); keep(); draw(); feel("slide"); CD.toast("Card removed", "Undo", () => { j.steps.splice(n, 0, s); keep(); draw(); }); } });
box.addEventListener("keydown", (e) => { if (!e.target.closest(".hd")) return; const n = +e.target.closest(".step").dataset.n; if (e.key === "ArrowUp") { e.preventDefault(); shift(n, n - 1); } if (e.key === "ArrowDown") { e.preventDefault(); shift(n, n + 1); } });
let drag = null;
box.addEventListener("pointerdown", (e) => { const h = e.target.closest(".hd"); if (!h) return; drag = h.closest(".step"); drag.classList.add("lift"); h.setPointerCapture(e.pointerId); CD.buzz("hold"); });
box.addEventListener("pointermove", (e) => { if (!drag) return; const o = $$(".step", box).find((x) => x !== drag && e.clientY > x.getBoundingClientRect().top && e.clientY < x.getBoundingClientRect().bottom); if (!o) return; const r = o.getBoundingClientRect(), after = e.clientY > r.top + r.height / 2; const ref = after ? o.nextSibling : o; if (ref !== drag && ref !== drag.nextSibling) { box.insertBefore(drag, ref); feel("slide"); } });
const drop = () => { if (!drag) return; drag.classList.remove("lift"); drag = null; j.steps = $$(".step", box).map((x) => j.steps[x.dataset.n]); keep(); draw(); };
box.addEventListener("pointerup", drop); box.addEventListener("pointercancel", drop);

name.addEventListener("input", () => { j.name = name.value; keep(); print(); });
const file = () => (j.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "job");
const enc = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const dec = (s) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))));
async function replace(next) { if (j.steps.length && !(await CD.alertBox("Replace your job?", "The cards in the builder now will be cleared. Save the job first if you want to keep it.", { ok: "Replace", cancel: "Cancel", red: true }))) return; j = next; if (!store.get("fmt")) fmt = pick(); keep(); draw(); feel("riffle"); scrollTo({ top: 0, behavior: CD.still() ? "auto" : "smooth" }); }
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.f) { fmt = d.f; store.set("fmt", fmt); print(); feel("slide"); }
  if ("add" in d) edit();
  if ("find" in d) CD.go("");
  if ("cp" in d) { (await CD.copyText(out.textContent)) ? (feel("read"), CD.toast("Script copied")) : CD.toast("Copying was blocked by your browser"); }
  if ("dl" in d) { CD.download(file() + { sh: ".sh", ps: ".ps1", md: ".md" }[fmt], out.textContent); feel("good"); }
  if ("link" in d) { const u = location.href.split("#")[0] + "#j=" + enc({ name: j.name, steps: j.steps.map(({ c, n, t }) => ({ c, n, t })) }); CD.share(j.name, u); }
  if ("save" in d) { const a = store.get("jobs", []).filter((x) => x.name !== j.name); store.set("jobs", [structuredClone(j), ...a].slice(0, 50)); feel("star"); CD.toast("Job saved on this device"); saved(); }
  if ("wipe" in d && (await CD.alertBox("Clear this job?", "All its cards will be removed.", { ok: "Clear", cancel: "Keep", red: true }))) { j = { name: "My job", steps: [] }; keep(); draw(); feel("riffle"); }
  if (d.jobid) { const t = JOBS.find((x) => x.id === d.jobid); replace({ name: t.name, steps: t.steps.map(([c, n]) => ({ c, n, t: t.tool })) }); }
  if (d.open) replace(structuredClone(store.get("jobs", [])[d.open]));
  if (d.del) { const a = store.get("jobs", []), [x] = a.splice(d.del, 1); store.set("jobs", a); saved(); CD.toast("Job deleted", "Undo", () => { a.splice(d.del, 0, x); store.set("jobs", a); saved(); }); }
});
function saved() { const a = store.get("jobs", []), s = $("[data-saved]"); s.hidden = !a.length; $(".rows", s).innerHTML = a.map((x, n) => `<div><button class="g" data-open="${n}" style="text-align:left;min-height:44px">${esc(x.name)}<small>${x.steps.length} cards</small></button><button class="ib" data-del="${n}" aria-label="Delete ${esc(x.name)}">${icons.trash}</button></div>`).join(""); }

const h = location.hash;
if (h.startsWith("#j=")) { try { const o = dec(h.slice(3)), steps = o.steps.slice(0, 60).map((s) => ({ c: String(s.c).slice(0, 400), n: String(s.n || "").slice(0, 200), t: /^[a-z]+$/.test(s.t) ? s.t : undefined })); history.replaceState(null, "", location.pathname); CD.alertBox("Open this shared job?", `"${String(o.name).slice(0, 60)}" has ${steps.length} cards. Read each command before you run it.`, { ok: "Open", cancel: "Not now" }).then((y) => y && replace({ name: String(o.name).slice(0, 80), steps })); } catch { CD.toast("That job link is damaged"); } }
else if (h.startsWith("#start=")) { const b = $(`[data-jobid="${CSS.escape(h.slice(7))}"]`); history.replaceState(null, "", location.pathname); b?.click(); }
draw(); saved();
