/* Opens every page at several sizes and themes. Fails on accessibility problems, sideways scrolling
   or script errors: npm run sweep */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { open, wait, serve, limit } from "./chrome.mjs";

const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
limit(240); const srv = await serve(4178);
const U = "http://localhost:4178", paths = [...readFileSync("dist/sitemap.xml", "utf8").matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1]).concat("/nope", "/offline", "/500", "/?q=undo%20commit", "/?q=zzqq");
const KEY = ["/", "/git-commands", "/job", "/drill", "/translate", "/developer", "/blog/", "/api", "/help"], jobs = [];
for (const p of paths) { jobs.push([p, 1280, "day", true]); jobs.push([p, 320, "night", KEY.includes(p)]); if (KEY.includes(p)) for (const t of ["graphite", "blueprint"]) jobs.push([p, 768, t, true]); if (KEY.includes(p)) jobs.push([p, 1024, "day", false]); }
const b = await open(), seen = new Map(); let n = 0;
const note = (k, where) => seen.set(k, [...(seen.get(k) || []), where]);
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let j; (j = jobs.shift()); n++) {
    const [path, w, theme, check] = j, c = await b.createBrowserContext(), p = await c.newPage(), at = `${path} ${w} ${theme}`;
    p.on("pageerror", (e) => note("script error: " + e.message, at)); p.on("console", (m) => m.type() === "error" && path !== "/nope" && note("console: " + m.text(), at));
    await p.setViewport({ width: w, height: 800 }); await p.evaluateOnNewDocument((t) => { localStorage.setItem("cd.intro", "1"); sessionStorage.setItem("cd.seen", "1"); localStorage.setItem("cd.set", JSON.stringify({ theme: t, calm: true })); }, theme);
    await p.goto(U + path, { waitUntil: "load" }); await wait(450);
    const wide = await p.evaluate(() => { const d = document.documentElement.scrollWidth - innerWidth; if (d <= 0) return 0; const e = [...document.querySelectorAll("body *")].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && !x.closest("pre,.rail,.pockets,.tw,svg")).at(0); return d + "px " + (e ? e.tagName + "." + e.className : ""); });
    if (wide) note("sideways scroll " + wide, at);
    if (check) { await p.evaluate(axe); for (const v of await p.evaluate(async () => (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] })).violations.map((v) => `${v.id} (${v.impact}): ${v.nodes[0].target.join(" ")} ${(v.nodes[0].any[0]?.message || "").slice(0, 150)}`))) note(v, at); }
    await c.close();
  }
}));
await b.close(); srv.kill();
for (const [k, v] of seen) console.log(`${k}\n    ${v.length} views, such as ${v.slice(0, 2).join(", ")}`);
console.log(seen.size ? `\n${seen.size} problems in ${n} views` : `${n} views, no problems`); process.exitCode = seen.size ? 1 : 0;
