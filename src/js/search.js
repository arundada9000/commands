/* Search ranking. People type what they want to do, so plain words are matched to the words commands use. */
const GROUPS = ["delete remove rm del erase", "undo revert reset restore", "folder directory dir", "show list display view print", "kill stop terminate end close", "copy cp duplicate", "move mv", "rename mv", "zip compress archive", "unzip extract decompress", "clear flush clean", "find search locate", "update upgrade", "download fetch pull", "wifi wlan wi-fi airport", "password credential", "space usage free storage", "ip address", "start launch run open", "shutdown shut", "reboot restart", "user account", "color colour", "quit exit", "make create new", "see show view", "change modify edit set", "program process app application", "computer system", "history log", "split cut razor", "comment commenting", "line lines"];
const SAME = {};
for (const g of GROUPS) { const w = g.split(" "); for (const a of w) SAME[a] = [...new Set([...(SAME[a] || []), ...w.filter((b) => b !== a)])]; }
SAME.port = ["lsof", "netstat", "ss"]; SAME.install = ["add"]; SAME.lsof = ["netstat", "ss"]; SAME.uninstall = ["remove"]; SAME.merge = ["squash"];
const SKIP = new Set("a an the how to do i my in on of is it what which for with and or from can you me that this get using use".split(" "));
const NAME = { windows: "windows", mac: "macos", linux: "linux", git: "git", npm: "npm", pnpm: "pnpm", vscode: "vs code vscode", nextjs: "next.js nextjs", davinci: "davinci resolve" };
const stem = (w) => (w.length > 4 ? w.replace(/(ies)$/, "y").replace(/(ing|ed|es|s)$/, "") : w.length > 3 ? w.replace(/s$/, "") : w).replace(/e$/, "");
const words = (s) => s.toLowerCase().split(/[^a-z0-9+#~_.-]+/).map((w) => w.replace(/^[.-]+|[.,-]+$/g, "")).filter(Boolean);
const cache = new WeakMap();
function prep(i) {
  let p = cache.get(i); if (p) return p;
  const lead = (i.title || i.description.split(/[.,;:(]/)[0]), desc = i.description.toLowerCase();
  cache.set(i, (p = { cmd: i.command.toLowerCase(), ct: words(i.command), lead: words(lead).map(stem).filter((w) => !SKIP.has(w)), dw: new Set(words(desc).map(stem)), all: `${i.title} ${i.description}`.toLowerCase(), tags: i.tags.map((t) => t.toLowerCase()), tagw: new Set(i.tags.flatMap(words).map(stem)), home: `${NAME[i.tool]} ${i.group}`.toLowerCase() }));
  return p;
}

/* How well one word fits one card. */
function fit(w, p) {
  const s = stem(w); let v = 0;
  if (p.ct[0] === w) v = 9; else if (p.ct.includes(w)) v = 7; else if (w.length > 2 && p.cmd.includes(w)) v = 4;
  const at = p.lead.indexOf(s); if (at === 0) v = Math.max(v, 9); else if (at > 0) v = Math.max(v, 7);
  if (p.tagw.has(s)) v = Math.max(v, 6); if (p.dw.has(s)) v = Math.max(v, 5);
  if (!v && w.length > 1) { if (p.lead.some((x) => x.startsWith(s))) v = 4; else if (p.home.includes(w)) v = 3.5; else if (w.length > 2 && (p.all.includes(w) || p.tags.some((t) => t.startsWith(w)))) v = 3; }
  return v;
}

export function search(deck, q) {
  const phrase = (q.match(/"([^"]+)"/) || [])[1]?.toLowerCase(), line = q.replace(/(^|\s)[@#]\S*/g, " ").trim().toLowerCase(); let tool, tag, port, ask = [];
  for (const w of q.replace(/"[^"]*"?/g, " ").toLowerCase().split(/\s+/).filter(Boolean)) { if (w[0] === "@" && w[1]) tool = w.slice(1); else if (w[0] === "#" && w[1]) tag = w.slice(1); else if (!/^[@#]$/.test(w)) ask.push(w); }
  /* "what is on port 3000" and "free port 8080" are about finding the owner of a port. */
  if (/\bports?\b/.test(line) && /\d{2,}|free|busy|using|used|use|on\b|taken|block|kill|who/.test(line)) { ask = ["lsof"]; port = true; }
  const plain = ask.filter((w) => !SKIP.has(w)); if (plain.length) ask = plain;
  const pass = (slack) => {
    const out = [];
    for (const i of deck) {
      if (tool && !NAME[i.tool].split(" ").some((n) => n.startsWith(tool)) && !i.tool.startsWith(tool)) continue;
      const p = prep(i);
      if (tag && !p.tags.some((t) => t.startsWith(tag))) continue;
      if (phrase && !(p.cmd.includes(phrase) || p.all.includes(phrase))) continue;
      let s = 0, miss = 0; const pos = [];
      for (const w of ask) {
        let v = 0; for (const [n, x] of [w, ...(SAME[w] || [])].entries()) { let y = fit(x, p); if (n && (y < 5 && x.length < 4)) y = 0; y *= n ? .86 : 1; if (y > v) v = y; const a = p.lead.indexOf(stem(x)); if (a >= 0 && !pos.includes(a)) { pos.push(a); } }
        if (!v && ++miss > slack) break; s += v;
      }
      if (miss > slack) continue;
      if (ask.length > 1 && p.lead.length) s += 9 * Math.min(1, pos.length / p.lead.length);
      if (pos.length > 1 && Math.abs(pos[0] - pos[1]) === 1) s += 4;
      if (port && /:|listen|tulpn/i.test(i.command)) s += 7;
      if (line && p.cmd === line) s += 40; else if (line.length > 1 && p.cmd.startsWith(line)) s += 14; else if (line.length > 2 && p.cmd.includes(line)) s += 8;
      out.push([s - p.cmd.length / 28 - miss * 4 - (i.notes.some((n) => n[0] !== "danger") ? 6 : 0), i]);
    }
    return out;
  };
  let out = pass(0); if (!out.length && ask.length > 2) out = pass(1);
  return (ask.length || phrase ? out.sort((a, b) => b[0] - a[0]) : out).map((x) => x[1]);
}
