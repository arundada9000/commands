/* Keypunch drill: three ways to practise. Pick the command, type it, or read the holes. */
const CD = window.CD;
const { $, $$, store, feel, esc, HOLES } = CD;
const deck = CD.deck || [], box = $("[data-station]");
const ROUND = 10; let g = null;
const save = (o) => store.set("drill", { ...store.get("drill", {}), ...o });
const seeded = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
const pick = (a, n, r) => { const c = a.slice(), o = []; while (o.length < n && c.length) o.push(c.splice(Math.floor(r() * c.length), 1)[0]); return o; };
const good = (i) => !i.notes.some((n) => n[0] !== "danger") && i.description.length > 12 && i.command.length < 46;
const pool = (tool, mode) => deck.filter((i) => good(i) && (!tool || i.tool === tool) && (mode !== "type" || (i.command.length < 30 && !/[<>]/.test(i.command) && !["vscode", "davinci"].includes(i.tool))) && (mode !== "holes" || (i.command.length < 17 && i.command.length > 3)) );
const uniq = (a) => { const s = new Set(); return a.filter((i) => !s.has(i.command) && s.add(i.command)); };

function home() {
  g = null; const d = store.get("drill", {}), did = d.day === CD.today();
  box.innerHTML = `<h2 class="sr">Choose a mode</h2><div class="modes">${[["pick", "Pick the card", "Read what it does, choose the right command.", "var(--s1)"], ["type", "Type it", "No choices. Type the command from memory.", "var(--s3)"], ["holes", "Read the holes", "A card with no printing. Decode it with the chart.", "var(--s5)"]].map(([k, n, t, c]) => `<button class="mode" data-m="${k}" style="--stock:${c}"><h3>${n}</h3><p>${t}</p><b>${d["b_" + k] ? "Best " + d["b_" + k] + "/10" : "Not played yet"}</b></button>`).join("")}</div>
<div class="station-h" style="margin:28px 0 0;flex-wrap:wrap"><div><h3>Today's ten</h3><p style="color:var(--on-2)">${did ? `Done, ${d.score}/10. New cards tomorrow.` : "The same ten cards for everyone, once a day."}${d.run > 1 ? ` ${d.run} days in a row.` : ""}</p></div><div class="cta" style="margin:0"><button class="btn" data-daily>${did ? "Play it again" : "Start today's drill"}</button><button class="btn ghost" data-remind>${CD.icons.clock}${d.remind ? "Reminder " + d.remind : "Remind me"}</button></div></div>`;
}
function start(mode, tool = "", daily = false) {
  const r = daily ? seeded("deck" + CD.today()) : Math.random, p = uniq(pool(tool, mode));
  g = { mode, tool, daily, n: 0, hits: [], r, all: p, set: pick(p, ROUND, r), t0: Date.now() }; feel("riffle"); ask();
}
function choose(mode) {
  const ids = CD.tools().filter((t) => uniq(pool(t.id, mode)).length >= ROUND);
  CD.menu([{ label: "All decks", icon: "deck", run: () => start(mode) }, ...ids.map((t) => ({ label: t.label, swatch: 1, cls: "t-" + t.id, run: () => start(mode, t.id) }))], innerWidth / 2 - 120, innerHeight / 3, "Which deck?");
}
const head = () => `<div class="station-h"><div class="streak" aria-label="${g.hits.filter(Boolean).length} right so far">${Array.from({ length: ROUND }, (_, i) => `<i class="${g.hits[i] === undefined ? "" : g.hits[i] ? "y" : "n"}"></i>`).join("")}</div><span style="white-space:nowrap">${g.n + 1} of ${ROUND}</span><button class="btn ghost" data-quit style="min-height:42px">Stop</button></div>`;
const label = (i) => CD.tools().find((t) => t.id === i.tool).label;
const hide = (i) => { let d = i.description; if (i.command.length > 3) d = d.split(i.command).join("this"); return d; };
function ask() {
  const it = g.set[g.n]; g.done = false;
  if (g.mode === "pick") {
    const near = uniq(g.all.filter((x) => x.tool === it.tool && x.command !== it.command && x.description !== it.description)), same = near.filter((x) => x.group === it.group && x.group), o = pick(same.length >= 3 ? same : near, 3, g.r); o.push(it); g.opts = pick(o, 4, g.r);
    box.innerHTML = `${head()}<p class="q"><small>${label(it)}</small>${esc(hide(it))}</p><div class="opts">${g.opts.map((x, n) => `<button class="opt" data-o="${n}"><kbd>${n + 1}</kbd><span>${esc(x.command)}</span></button>`).join("")}</div><p class="fb" aria-live="polite"></p>`;
  } else if (g.mode === "type") {
    box.innerHTML = `${head()}<p class="q"><small>${label(it)}</small>${esc(hide(it))}</p><canvas aria-hidden="true" style="color:var(--on)"></canvas><input class="type" aria-label="Type the command" placeholder="${esc(it.command[0])}${"·".repeat(Math.max(0, it.command.length - 1))}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><p class="fb" aria-live="polite">${it.command.length} characters. Press Enter to check.</p>`; live(it);
  } else {
    box.innerHTML = `${head()}<p class="q"><small>${label(it)}</small>What does this card say?</p><div style="max-width:760px;margin-bottom:18px;background:var(--s1);border-radius:6px;padding:12px 14px;--hole:#141a2e"><canvas role="img" aria-label="Punched card with ${it.command.length} columns" style="color:#141a2e;margin:0"></canvas></div><input class="type" aria-label="Type what the card says" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><div class="cta" style="margin-top:14px"><button class="btn ghost" data-chart>Show the chart</button><button class="btn ghost" data-letter>Give me a letter</button></div><p class="fb" aria-live="polite"></p>`;
    requestAnimationFrame(() => CD.drawHoles($("canvas", box), it.command, { cols: 20, guide: true })); g.help = 0; const t = $(".type", box); if (!CD.touch()) t.focus(); t.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); check(t.value); } };
  }
}
function live(it) { const t = $(".type", box), c = $("canvas", box), d = () => CD.drawHoles(c, t.value, { cols: 32, guide: true }); requestAnimationFrame(d); t.oninput = () => { const ok = it.command.startsWith(t.value); feel(ok ? "punch" : "bad"); $(".fb", box).textContent = ok ? `${Math.max(0, it.command.length - t.value.length)} to go` : "That column is off. Backspace, or press Enter to give up."; d(); }; t.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); check(t.value); } }; if (!CD.touch()) t.focus(); }
const norm = (s) => s.trim().replace(/\s+/g, " ");
function check(v) { if (g.done) return next(); const it = g.set[g.n]; result(norm(v) === norm(it.command), it); }
function result(ok, it) {
  g.done = true; g.hits[g.n] = ok; feel(ok ? "good" : "bad"); $$(".streak i", box)[g.n].className = ok ? "y" : "n";
  const r = $(".fb", box); r.innerHTML = `${ok ? "Right." : `It was <code>${esc(it.command)}</code>`} <button class="btn" data-next style="min-height:42px;margin-left:10px">${g.n === ROUND - 1 ? "See your score" : "Next"}</button>`;
  if (ok) { const b = r.getBoundingClientRect(); CD.chads(b.left + 40, b.top, "#ffb31a", 14); } $("[data-next]", box).focus({ preventScroll: true });
}
function next() { if (++g.n < ROUND) ask(); else end(); }
function end() {
  const n = g.hits.filter(Boolean).length, d = store.get("drill", {}), k = "b_" + g.mode, best = n > (d[k] || 0), o = {}; if (best) o[k] = n;
  if (g.daily && d.day !== CD.today()) { const y = new Date(Date.now() - 864e5), ys = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, "0")}-${String(y.getDate()).padStart(2, "0")}`; o.run = d.day === ys ? (d.run || 1) + 1 : 1; o.day = CD.today(); o.score = n; } save(o);
  const miss = g.set.filter((_, i) => !g.hits[i]); feel(n > 6 ? "bell" : "read");
  box.innerHTML = `<div style="text-align:center"><p class="score">${n}/10</p><h2>${n === 10 ? "A clean run" : n > 6 ? "Good run" : n > 3 ? "Getting there" : "A first pass"}</h2><p style="color:var(--on-2);margin-top:8px">${best ? "Your best so far in this mode. " : ""}${Math.round((Date.now() - g.t0) / 1000)} seconds.</p><div class="cta" style="justify-content:center"><button class="btn" data-again>Another ten</button><button class="btn ghost" data-sh>Share</button><button class="btn ghost" data-quit>All modes</button></div></div>${miss.length ? `<h3 style="margin:34px 0 12px">Worth another look</h3><div class="opts">${miss.map((i) => `<button class="opt t-${i.tool}" data-copy="${esc(i.command)}"><span>${esc(i.command)}<small style="display:block;font:500 .9rem var(--body)">${esc(i.description)}</small></span></button>`).join("")}</div>` : ""}`;
  if (n > 6) for (let i = 0; i < 5; i++) setTimeout(() => CD.chads(innerWidth * (.2 + Math.random() * .6), innerHeight * .35, `var(--s${i})`, 16), i * 130);
}
function chart() { const row = (r) => (r.length ? r.join(" + ") : "none"); CD.sheet("Hole chart", `<p>Each column is one character. Find which rows are punched, counting from 12 at the top, then 11, then 0 to 9.</p>${[["Small letters", "abcdefghijklmnopqrstuvwxyz"], ["Digits", "0123456789"], ["Symbols", " -./:_=@~*\"'$|"], ["Capitals", "ABCDEFGHIJKLMNOPQRSTUVWXYZ"]].map(([t, s]) => `<p class="rows-t">${t}</p><div class="chart">${[...s].map((c) => `<span><b>${c === " " ? "space" : esc(c)}</b> ${row(HOLES[c])}</span>`).join("")}</div>`).join("")}`); }
function remind() {
  const d = store.get("drill", {}), s = CD.sheet("Daily reminder", `<p>Pick a time. Command Deck will nudge you the next time it is open after that, and can add a repeating alert to your calendar so you hear about it even when it is closed.</p><div class="seg" role="group" aria-label="Time">${["08:00", "12:30", "18:00", "21:00"].map((t) => `<button data-t="${t}" aria-pressed="${d.remind === t}">${t}</button>`).join("")}</div><div class="cta"><button class="btn" data-ics ${d.remind ? "" : "disabled"}>Add to my calendar</button><button class="btn ghost" data-off>Turn off</button></div>`);
  s.body.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.t) { save({ remind: b.dataset.t }); $$("[data-t]", s.el).forEach((x) => x.setAttribute("aria-pressed", x === b)); $("[data-ics]", s.el).disabled = false; feel("punch"); CD.toast("Reminder set for " + b.dataset.t); } if ("off" in b.dataset) { save({ remind: "" }); s.close(); CD.toast("Reminder off"); }
    if ("ics" in b.dataset) { const t = store.get("drill").remind.replace(":", ""), day = CD.today().replace(/-/g, ""); CD.download("command-deck-drill.ics", ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Command Deck//Drill//EN", "BEGIN:VEVENT", `UID:drill-${day}@easycommands.vercel.app`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART:${day}T${t}00`, "DURATION:PT5M", "RRULE:FREQ=DAILY", "SUMMARY:Command Deck drill", "URL:https://easycommands.vercel.app/drill", "DESCRIPTION:Ten cards. https://easycommands.vercel.app/drill", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Command Deck drill", "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n"), "text/calendar"); } if (!g) home(); };
}
box.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.m) choose(d.m); else if ("daily" in d) start("pick", "", true); else if ("remind" in d) remind(); else if ("next" in d) next(); else if ("again" in d) start(g.mode, g.tool); else if ("chart" in d) chart();
  else if ("quit" in d) { if (g && g.n > 0 && g.n < ROUND) CD.alertBox("Stop this drill?", "This round will not be scored.", { ok: "Stop", cancel: "Keep going", red: true }).then((y) => y && home()); else home(); }
  else if ("letter" in d) { const t = $(".type", box), c = g.set[g.n].command; if (g.help < c.length) t.value = c.slice(0, ++g.help); t.focus(); feel("punch"); }
  else if ("sh" in d) CD.share(`I got ${g.hits.filter(Boolean).length}/10 on the Command Deck drill`, location.href.split("#")[0]);
  else if (d.o !== undefined && !g.done) { const it = g.set[g.n], ok = g.opts[d.o] === it; $$(".opt", box).forEach((x, n) => x.classList.add(g.opts[n] === it ? "y" : n === +d.o ? "n" : "dim")); result(ok, it); }
});
addEventListener("keydown", (e) => { if (!g || CD.anyOpen() || g.mode !== "pick" || e.ctrlKey || e.metaKey) return; if (/^[1-4]$/.test(e.key) && !g.done) $(`[data-o="${e.key - 1}"]`, box)?.click(); });
if (deck.length) home(); else box.innerHTML = "<h2>The deck did not load</h2><p>Check your connection, then refresh.</p>";
