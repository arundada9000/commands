/* Builds the whole site into dist/. Usage: node scripts/build.mjs */
import { mkdirSync, rmSync, readFileSync, writeFileSync, readdirSync, cpSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { createHash } from "node:crypto";
import { build as esbuild, transform } from "esbuild";
import { ROOT, loadDeck, pack } from "../src/data.mjs";
import { SITE, AUTHOR, TOOLS } from "../src/site.mjs";
import { page } from "../src/templates.mjs";
import { pages } from "../src/pages.mjs";
import { loadPosts, postPages, markdown } from "../src/blog.mjs";
import { SHELLS, TASKS } from "../src/translate.mjs";

const OUT = join(ROOT, "dist"), t0 = Date.now();
const put = (p, s) => { const f = join(OUT, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); return s; };
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
cpSync(join(ROOT, "public"), OUT, { recursive: true, filter: (f) => !f.endsWith("README.md") });

const deck = loadDeck(), posts = loadPosts();

/* Scripts and styles */
const js = join(ROOT, "src/js"), target = ["es2022", "safari16"];
await esbuild({ entryPoints: ["boot", "core", "deck", "job", "drill", "extra"].map((n) => join(js, n + ".js")), bundle: true, minify: true, format: "iife", target, outdir: OUT, legalComments: "none" });
const css = ["base", "deck", "overlay", "pages", "motion"].map((n) => readFileSync(join(ROOT, `src/css/${n}.css`), "utf8")).join("\n");
put("site.css", (await transform(css, { loader: "css", minify: true, target })).code);
put("deck-data.js", "window.CD_DATA=" + JSON.stringify(pack(deck)) + ";");

/* One version for every asset, taken from their contents */
const hash = createHash("sha256");
for (const f of ["boot.js", "core.js", "deck.js", "job.js", "drill.js", "extra.js", "site.css", "deck-data.js"]) hash.update(readFileSync(join(OUT, f)));
const V = hash.digest("hex").slice(0, 10);
put("core.js", readFileSync(join(OUT, "core.js"), "utf8").replaceAll("__V__", V));

/* Pages */
const all = [...pages({ deck, posts }), ...postPages(posts)];
const log = markdown(readFileSync(join(ROOT, "CHANGELOG.md"), "utf8").replace(/^# .*\n/, ""));
for (const p of all) put(p.path + ".html", page(p).replaceAll("__V__", V).replace("__CHANGELOG__", () => log));

/* Data files */
const json = (o) => JSON.stringify(o);
const clean = (i) => ({ id: i.id, tool: i.tool, title: i.title, group: i.group, command: i.command, description: i.description, tags: i.tags, notes: i.notes.map(([level, text]) => ({ level, text })) });
const meta = { source: SITE.url, credit: `${SITE.name} by ${AUTHOR.name}`, terms: SITE.url + "/terms#data" };
put("api/index.json", json({ ...meta, total: deck.length, decks: TOOLS.map((t) => ({ id: t.id, name: t.label, kind: t.kind, count: deck.filter((i) => i.tool === t.id).length, page: `${SITE.url}/${t.page}`, data: `${SITE.url}/api/${t.id}.json` })) }));
for (const t of TOOLS) put(`api/${t.id}.json`, json({ ...meta, tool: t.label, commands: deck.filter((i) => i.tool === t.id).map(clean) }));
put("api/commands.json", json({ ...meta, commands: deck.map(clean) }));
put("api/translate.json", json({ ...meta, tasks: TASKS.map(([group, task, ...c]) => ({ group, task, ...Object.fromEntries(SHELLS.map((s, n) => [s, c[n]])) })) }));

/* Discovery: sitemap, robots, feed, llms.txt, search box */
const x = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const url = (p) => SITE.url + (p === "index" ? "/" : "/" + p.replace(/\/index$/, "/"));
const pub = all.filter((p) => !p.noindex), UPDATED = "2027-01-01";
put("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${pub.map((p) => `<url><loc>${url(p.path)}</loc><lastmod>${p.article?.updated || UPDATED}</lastmod><image:image><image:loc>${SITE.url}/og/${p.og || "home"}.png</image:loc></image:image></url>`).join("\n")}\n</urlset>\n`);
put("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
put("feed.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${SITE.name} blog</title><link>${SITE.url}/blog/</link><description>Short, practical posts about commands and the tools around them.</description><language>en</language><atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml"/>\n${posts.map((p) => `<item><title>${x(p.title)}</title><link>${SITE.url}/blog/${p.slug}</link><guid>${SITE.url}/blog/${p.slug}</guid><pubDate>${new Date(p.date + "T06:00:00Z").toUTCString()}</pubDate><description>${x(p.desc)}</description></item>`).join("\n")}\n</channel></rss>\n`);
const about = `# ${SITE.name}\n\n> A free, offline reference of ${deck.length.toLocaleString("en-US")} commands and keyboard shortcuts for Windows, macOS, Linux, Git, npm, pnpm, VS Code, Next.js and DaVinci Resolve. Made by ${AUTHOR.name} (${AUTHOR.url}).\n`;
put("llms.txt", `${about}\nEach card has a command, a plain explanation, tags and, where needed, a note that it is risky, retired or undocumented. Every deck page contains all its commands as HTML. The same data is available as JSON.\n\n## Decks\n\n${TOOLS.map((t) => `- [${t.h1}](${SITE.url}/${t.page}): ${t.blurb}`).join("\n")}\n\n## Tools\n\n- [Translate](${SITE.url}/translate): one task across Linux, macOS, Command Prompt and PowerShell\n- [Job builder](${SITE.url}/job): turn commands into a bash or PowerShell script\n- [Drill](${SITE.url}/drill): practice game\n- [JSON data](${SITE.url}/api): files and fields\n- [Help](${SITE.url}/help): how everything works\n\n## Blog\n\n${posts.map((p) => `- [${p.title}](${SITE.url}/blog/${p.slug}): ${p.desc}`).join("\n")}\n\n## About\n\n- [About](${SITE.url}/about)\n- [Developer](${SITE.url}/developer)\n- [Full text](${SITE.url}/llms-full.txt)\n`);
put("llms-full.txt", `${about}\n${posts.map((p) => `# ${p.title}\n\nURL: ${SITE.url}/blog/${p.slug}\n\nShort answer: ${p.answer}\n\n${p.body.trim()}`).join("\n\n---\n\n")}\n\n---\n\n# The same task in four shells\n\n${TASKS.map(([, t, ...c]) => `- ${t}: ${c.map((v, n) => `${SHELLS[n]}: ${v ? "`" + v + "`" : "none"}`).join("; ")}`).join("\n")}\n`);
put("opensearch.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<OpenSearchDescription xmlns="http://a9.com/-/spec/opensearch/1.1/"><ShortName>${SITE.name}</ShortName><Description>Search developer commands</Description><InputEncoding>UTF-8</InputEncoding><Image width="32" height="32" type="image/x-icon">${SITE.url}/favicon.ico</Image><Url type="text/html" template="${SITE.url}/?q={searchTerms}"/></OpenSearchDescription>\n`);
put("humans.txt", `Design, code and words: ${AUTHOR.name}\nPlace: ${AUTHOR.place}\nSite: ${AUTHOR.url}\nMade with: HTML, CSS, JavaScript and a lot of holes\n`);
put(".well-known/security.txt", `Contact: mailto:${AUTHOR.email}\nExpires: 2027-12-31T23:59:59Z\nPreferred-Languages: en, ne\nCanonical: ${SITE.url}/.well-known/security.txt\n`);

/* App manifest */
const icon = (s, p) => ({ src: `/icons/icon${p === "maskable" ? "-maskable" : ""}-${s}.png`, sizes: `${s}x${s}`, type: "image/png", purpose: p });
const shot = (n, w, h, f, label) => ({ src: `/screens/${n}.png`, sizes: `${w}x${h}`, type: "image/png", form_factor: f, label });
put("manifest.webmanifest", JSON.stringify({ id: "/", name: SITE.name, short_name: SITE.name, description: "1,946 developer commands on punch cards. Search, fill in the blanks, copy. Works offline.", start_url: "/?source=app", scope: "/", display: "standalone", display_override: ["window-controls-overlay", "standalone"].slice(1), orientation: "any", background_color: "#1b3a8f", theme_color: "#1b3a8f", lang: "en", dir: "ltr", categories: ["developer", "productivity", "education", "utilities"],
  icons: [icon(192, "any"), icon(512, "any"), icon(192, "maskable"), icon(512, "maskable"), { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  shortcuts: [["Starred cards", "/?show=stars"], ["Build a job", "/job"], ["Today's drill", "/drill"], ["Git commands", "/git-commands"]].map(([name, url]) => ({ name, url, icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] })),
  screenshots: [shot("wide-home", 1280, 800, "wide", "Search and sort the deck"), shot("wide-job", 1280, 800, "wide", "Build a script from cards"), shot("phone-home", 390, 844, "narrow", "The deck on a phone"), shot("phone-drill", 390, 844, "narrow", "Practise ten cards")].filter((s) => existsSync(join(OUT, s.src))) }, null, 1));

/* Service worker */
const core = ["/", ...TOOLS.map((t) => "/" + t.page), "/translate", "/job", "/drill", "/help", "/blog/", "/offline"];
const assets = ["site.css", "boot.js", "core.js", "deck.js", "job.js", "drill.js", "extra.js", "deck-data.js"].map((f) => `/${f}?v=${V}`);
const pageHash = createHash("sha256"); for (const p of all) pageHash.update(readFileSync(join(OUT, p.path + ".html")));
put("sw.js", readFileSync(join(ROOT, "src/sw.js"), "utf8").replace("__BUILD__", V + "-" + pageHash.digest("hex").slice(0, 8)).replace("__CORE__", JSON.stringify([...core, ...assets, ...readdirSync(join(OUT, "fonts")).filter((f) => f.endsWith(".woff2")).map((f) => "/fonts/" + f), "/icons/icon.svg", "/manifest.webmanifest"])));

const kb = (f) => (readFileSync(join(OUT, f)).length / 1024).toFixed(0) + " KB";
console.log(`Built ${all.length} pages, ${deck.length} cards, ${posts.length} posts in ${Date.now() - t0} ms (version ${V})`);
console.log(`core ${kb("core.js")}, deck ${kb("deck.js")}, css ${kb("site.css")}, data ${kb("deck-data.js")}, home ${kb("index.html")}, largest deck page ${kb("macos-commands.html")}`);
