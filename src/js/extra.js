/* Small behaviours for Translate, the data page, 404 and offline. */
const CD = window.CD;
const { $, $$, html, store, feel, esc } = CD;
const page = html.dataset.page;

if (page === "translate") {
  const inp = $("[data-tq]"), rows = $$(".tr-row"), none = $("[data-tnone]"); let me = store.get("shell", -1);
  const filter = () => { const q = inp.value.toLowerCase().trim().split(/\s+/).filter(Boolean); let n = 0; rows.forEach((r) => { const ok = q.every((w) => r.textContent.toLowerCase().includes(w)); r.hidden = !ok; n += ok; }); $$("[data-tgroup]").forEach((g) => (g.hidden = !$(".tr-row:not([hidden])", g))); none.hidden = n > 0; $("[data-tcount]").textContent = n + (n === 1 ? " task" : " tasks"); };
  const mark = () => { $$("[data-sh]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.sh === me)); $$(".tr-c").forEach((c) => c.classList.toggle("me", +c.dataset.c === me)); };
  inp.addEventListener("input", () => { feel("punch"); filter(); });
  document.addEventListener("click", async (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.sh) { me = me === +b.dataset.sh ? -1 : +b.dataset.sh; store.set("shell", me); mark(); feel("slide"); } if (b.matches(".tr-c") && (await CD.copyText($("code", b).textContent))) { feel("read"); b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); const r = b.getBoundingClientRect(); CD.chads(r.left + 30, r.top, "#ffb31a", 10); CD.toast("Copied"); } });
  const q = new URLSearchParams(location.search).get("q"); if (q) inp.value = q; filter(); mark();
  addEventListener("keydown", (e) => { if (e.key === "/" && !e.target.closest("input")) { e.preventDefault(); e.stopImmediatePropagation(); inp.focus(); } }, true);
}

if (page === "api") {
  const out = $("[data-res]"), st = $("[data-st]"); let cur = "git.json";
  const run = async () => { st.textContent = "Loading"; feel("slide"); const t = performance.now(); try { const r = await fetch(CD.ROOT + "api/" + cur); if (!r.ok) throw new Error(r.status); const txt = await r.text(), j = JSON.parse(txt); if (j.commands) j.commands = [...j.commands.slice(0, 3), `and ${j.commands.length - 3} more`]; out.textContent = JSON.stringify(j, null, 2); st.textContent = `${r.status} in ${Math.round(performance.now() - t)} ms, ${(txt.length / 1024).toFixed(0)} KB`; feel("good"); } catch (e) { st.textContent = navigator.onLine ? "That request failed. Try again." : "You are offline. This one needs a connection."; feel("bad"); } };
  document.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.ep) { cur = b.dataset.ep; $$("[data-ep]").forEach((x) => x.setAttribute("aria-pressed", x === b)); $("[data-url]").textContent = `curl ${location.origin}/api/${cur}`; run(); } if ("run" in b.dataset) run(); });
}

if (page === "404") {
  const p = decodeURIComponent(location.pathname).slice(0, 80), el = $("[data-path]"); el.textContent = p;
  const svg = $(".jam"); let n = 0;
  svg.style.cursor = "pointer"; svg.addEventListener("click", () => { n++; feel("bad"); svg.animate([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], { duration: 160 }); if (n === 3) { svg.classList.remove("on"); svg.classList.add("fixed"); feel("read"); CD.toast("Jam cleared. The page is still missing, though."); $(".m-name", svg).textContent = "READY"; } });
  CD.load().then(() => { const w = p.replace(/[^a-z0-9]+/gi, " ").trim(); const r = w ? CD.search(w).slice(0, 4) : []; if (r.length) $("[data-sug]").innerHTML = `<p class="rows-t">Were you after one of these?</p><div class="rows" style="background:var(--sheet);text-align:left">${r.map((i) => `<a href="/${CD.tools().find((t) => t.id === i.tool).page}#${i.id}"><span class="g"><code>${esc(i.command)}</code><small>${esc(i.description)}</small></span></a>`).join("")}</div>`; }).catch(() => {});
}
if (page === "offline") { addEventListener("online", () => { const s = $(".unplug"); s.classList.add("linked"); $(".m-name", s).textContent = "CONNECTED"; feel("good"); setTimeout(() => location.reload(), 1100); }); }
if (page === "500") $("[data-retry]").onclick = () => location.reload();
