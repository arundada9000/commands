/* Follows every internal link and #anchor in dist/. Add --web to check other sites too. */
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
const D = join(import.meta.dirname, "../dist"), bad = [], web = new Map(), ids = new Map();
const files = [...readdirSync(D), ...readdirSync(join(D, "blog")).map((f) => "blog/" + f)].filter((f) => f.endsWith(".html"));
const find = (p) => [p, p + ".html", join(p, "index.html")].map((x) => join(D, x)).find((x) => existsSync(x) && statSync(x).isFile());
const has = (f, id) => { if (!ids.has(f)) ids.set(f, new Set([...readFileSync(f, "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))); return ids.get(f).has(id); };
let n = 0;
for (const f of files) for (const [, raw] of readFileSync(join(D, f), "utf8").matchAll(/(?:href|src)="([^"]+)"/g)) {
  const u = new URL(raw.replace(/&amp;/g, "&"), "http://x/" + f); if (u.protocol === "mailto:") continue;
  if (u.host === "easycommands.vercel.app") u.host = "x"; if (u.host !== "x") { web.set(u.href, f); continue; }
  n++; const t = find(decodeURIComponent(u.pathname)); if (!t) bad.push(`${f}: ${raw}`); else if (u.hash && !u.hash.includes("=") && t.endsWith(".html") && !has(t, decodeURIComponent(u.hash.slice(1)))) bad.push(`${f}: ${raw} (no such section)`);
}
if (process.argv.includes("--web")) await Promise.all([...web].map(async ([u, f]) => { try { const r = await fetch(u, { signal: AbortSignal.timeout(15000) }); if ([404, 410].includes(r.status) || (r.status >= 500 && r.status !== 999)) bad.push(`${f}: ${u} (${r.status})`); } catch (e) { bad.push(`${f}: ${u} (${e.cause?.code || e.name})`); } }));
console.log([...new Set(bad)].join("\n")); console.log(`${n} internal links, ${web.size} outside links, ${bad.length} broken`); process.exitCode = bad.length ? 1 : 0;
