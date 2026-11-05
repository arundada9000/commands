/* Checks the built pages. Run npm run build first; npm test does it for you. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const D = join(import.meta.dirname, "../dist"), read = (f) => readFileSync(join(D, f), "utf8");
const files = [...readdirSync(D), ...readdirSync(join(D, "blog")).map((f) => "blog/" + f)].filter((f) => f.endsWith(".html"));
const pages = files.map((f) => [f, read(f)]), pub = pages.filter(([, h]) => !h.includes('content="noindex'));

test("every public page has its own title, description, address and picture", () => {
  const t = new Set(), d = new Set();
  for (const [f, h] of pub) {
    const title = h.match(/<title>([^<]+)/)[1], desc = h.match(/name="description" content="([^"]+)/)[1], can = h.match(/rel="canonical" href="([^"]+)/)[1], og = h.match(/property="og:image" content="([^"]+)/)[1];
    assert.ok(!t.has(title), f + " title repeats"); t.add(title); assert.ok(!d.has(desc), f + " description repeats"); d.add(desc);
    assert.ok(desc.length > 60 && desc.length <= 165, `${f} description is ${desc.length}`); assert.equal((h.match(/<h1[\s>]/g) || []).length, 1, f + " h1");
    assert.ok(read("sitemap.xml").includes(`<loc>${can}</loc>`), can); assert.ok(existsSync(join(D, new URL(og).pathname)), og);
  }
});
test("structured data parses", () => { for (const [f, h] of pages) for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) assert.doesNotThrow(() => JSON.parse(m[1]), f); });
test("no inline scripts, so the security policy holds", () => { for (const [f, h] of pages) for (const m of h.matchAll(/<script(?![^>]*(src=|ld\+json))[^>]*>/g)) assert.fail(`${f}: ${m[0]}`); });
test("no placeholders, emoji or long dashes reach a page", () => { for (const [f, h] of pages) { assert.doesNotMatch(h, /__[A-Z]+__|undefined<|\[object Object|NaN/, f); const own = h.replace(/<article class="card[\s\S]*?<\/article>/g, ""); assert.doesNotMatch(own, /\u2014|\p{Extended_Pictographic}(?<![©®™↔])/u, f); } });
test("the offline list only names files that exist", () => { const core = JSON.parse(read("sw.js").match(/const CORE = (\[.*?\]);/)[1]); assert.ok(core.length > 20); for (const u of core) { const p = u.split("?")[0]; assert.ok([p, p + ".html", join(p, "index.html")].some((x) => existsSync(join(D, x)) && !(x === p && p.endsWith("/"))), u); } });
test("the app manifest points at real files", () => { const m = JSON.parse(read("manifest.webmanifest")); for (const i of [...m.icons, ...m.screenshots]) assert.ok(existsSync(join(D, i.src)), i.src); assert.ok(m.icons.some((i) => i.purpose === "maskable")); });
test("the data files match the deck", () => { const all = JSON.parse(read("api/commands.json")).commands, ix = JSON.parse(read("api/index.json")); assert.equal(all.length, ix.total); assert.equal(ix.decks.reduce((a, d) => a + d.count, 0), ix.total); });
test("pages stay small", () => { assert.ok(read("core.js").length < 60000); assert.ok(read("site.css").length < 70000); assert.ok(read("index.html").length < 70000); });
