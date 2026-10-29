/* Draws the icons and share images. Run it after changing the logo, a tool or a post: npm run art
   Add --screens to retake the screenshots too (needs npm start in another terminal). */
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { open, wait } from "./chrome.mjs";
import { ROOT, loadDeck } from "../src/data.mjs";
import { TOOLS } from "../src/site.mjs";
import { punchCard, holes, esc } from "../src/art.mjs";
import { loadPosts } from "../src/blog.mjs";

const PUB = join(ROOT, "public"); ["icons", "og", "screens"].forEach((d) => mkdirSync(join(PUB, d), { recursive: true }));
const C = { windows: "#9fd3f0", mac: "#d6dce3", linux: "#f5d568", git: "#ffac86", npm: "#f8a3ae", pnpm: "#f0e2b4", vscode: "#a9bdf7", nextjs: "#fdfdfb", davinci: "#a6e0c0" };
const font = (f) => `url(data:font/woff2;base64,${readFileSync(join(PUB, "fonts", f + ".woff2")).toString("base64")})`;

/* The mark: one card with its corner cut, punched with a prompt. */
const mark = (s, pad, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${s}" height="${s}"><path fill="${bg ? "#1b3a8f" : "none"}" d="${bg === "round" ? "M112 0h288a112 112 0 0 1 112 112v288a112 112 0 0 1-112 112H112A112 112 0 0 1 0 400V112A112 112 0 0 1 112 0z" : "M0 0h512v512H0z"}"/><g transform="translate(${pad} ${pad}) scale(${(512 - 2 * pad) / 48})"><path fill="#ffac86" d="M17 8h25a3 3 0 0 1 3 3v31a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V18z"/><path fill="#f0e2b4" d="M13 3h25a3 3 0 0 1 3 3v31a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V13z"/><path fill="#141a2e" d="M10 13h5v7h-5zM16.500 18h5v7h-5zM10 23h5v7h-5zM24 26h10v5H24z"/></g></svg>`;
writeFileSync(join(PUB, "icons/icon.svg"), mark(512, 70, "round"));

const b = await open(), p = await b.newPage();
const shoot = async (html, w, h, file, clear) => { await p.setViewport({ width: w, height: h }); await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{width:${w}px;height:${h}px;overflow:hidden}svg{display:block}</style>${html}`); await p.evaluate(() => document.fonts.ready.then(() => 1)); return p.screenshot({ ...(file ? { path: join(PUB, file) } : {}), omitBackground: !!clear }); };
for (const s of [192, 512]) { await shoot(mark(s, 70, "round"), s, s, `icons/icon-${s}.png`, true); await shoot(mark(s, 112, "full"), s, s, `icons/icon-maskable-${s}.png`); }
await shoot(mark(180, 78, "full"), 180, 180, "icons/apple-touch-icon.png");
const ico = Buffer.from(await shoot(mark(32, 6, ""), 32, 32, null, true)), head = Buffer.alloc(22);
head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4); head[6] = 32; head[7] = 32; head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(ico.length, 14); head.writeUInt32LE(22, 18);
writeFileSync(join(PUB, "favicon.ico"), Buffer.concat([head, ico]));

/* Share images: the title on a cabinet panel, with cards fanned at the bottom. */
const css = `<style>@font-face{font-family:H;src:${font("hepta-slab")};font-weight:100 900}@font-face{font-family:A;src:${font("archivo")};font-weight:100 900}@font-face{font-family:J;src:${font("jetbrains-mono")};font-weight:100 800}
body{background:#1b3a8f;color:#f4f7ff;font-family:A;position:relative}h1{font:760 var(--fs)/1.08 H;letter-spacing:-.015em;position:absolute;left:64px;top:58px;width:1060px;text-wrap:balance}.f{position:absolute;left:0;right:0;bottom:0;height:72px;background:#142c70;padding:0 64px;display:flex;align-items:center;justify-content:space-between;font-size:25px;font-weight:600;z-index:5}.pc{position:absolute;width:620px;overflow:visible}.pc-text{font:600 12.5px J;fill:#141a2e}.pc-holes{fill:#141a2e}</style>`;
const og = (title, cards, foot = "easycommands.vercel.app") => `${css}<h1 style="--fs:${title.length > 54 ? 60 : title.length > 34 ? 72 : 84}px">${esc(title)}</h1>${cards.map(([t, c], i) => punchCard(t, { cols: 28, stock: c }).replace("<svg", `<svg style="left:${44 + i * 250}px;top:${344 + i * 12}px;transform:rotate(${[-3, 1.5, -1.5][i]}deg);z-index:${i}"`)).join("")}<div class="f"><span>Command Deck</span><span>${foot}</span></div>`;
const deck = loadDeck(), posts = loadPosts(), jobs = [
  ["home", "1,946 commands. One to a card.", [["git status", C.git], ["ls -la", C.linux], ["ipconfig /flushdns", C.windows]]],
  ["translate", "Same task, four shells", [["lsof -i :3000", C.mac], ["ss -ltnp", C.linux], ["netstat -ano", C.windows]]],
  ["job", "Stack commands into a script", [["git fetch origin", C.git], ["git rebase", C.git], ["npm run build", C.npm]]],
  ["drill", "Can you read this card?", [["git push", C.davinci], ["df -h", C.linux], ["pwd", C.mac]]],
  ["api", "Every command, as JSON", [["curl api/git.json", C.pnpm], ["fetch(url)", C.nextjs], ["200 OK", C.davinci]]],
  ["blog", "Short posts that start with the answer", [["git reflog", C.git], ["man ls", C.linux], ["Get-Help", C.windows]]],
  ["developer", "Arun Neupane made this, mostly after midnight", [["ARUN NEUPANE", C.pnpm], ["KATHMANDU", C.vscode], ["git commit", C.git]]],
  ...TOOLS.map((t) => { const s = deck.filter((i) => i.tool === t.id && i.command.length > 5 && i.command.length < 24 && !/</.test(i.command)); return [t.id, `${deck.filter((i) => i.tool === t.id).length} ${t.label} ${t.noun}`, [s[1], s[5], s[9]].map((i) => [i.command, C[t.id]])]; }),
  ...posts.map((q) => ["blog-" + q.slug, q.title, [[q.tag, C[q.tool]], ["READ", C.pnpm], [String(q.mins) + " MIN", C.nextjs]]]),
];
for (const [n, t, c] of jobs) await shoot(og(t, c), 1200, 630, `og/${n}.png`);
console.log(`Drew ${jobs.length} share images and the icons`);

if (process.argv.includes("--screens")) {
  const base = "http://localhost:4173", shot = async (name, path, w, h, dark, act) => {
    const q = await b.newPage(); await q.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
    await q.emulateMediaFeatures([{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }]);
    await q.evaluateOnNewDocument(() => { localStorage.setItem("cd.intro", "1"); sessionStorage.setItem("cd.seen", "1"); });
    await q.goto(base + path, { waitUntil: "load" }); await wait(1300); if (act) { await act(q); await wait(1000); } await q.screenshot({ path: join(PUB, "screens", name + ".png") }); await q.close();
  };
  const type = (t) => async (q) => { await q.type("[data-search]", t, { delay: 20 }); };
  const job = async (q) => { await q.click('[data-jobid="update-feature-branch"]'); await wait(700); await q.evaluate(() => scrollTo(0, 0)); };
  await shot("wide-home", "/", 1280, 800, false, type("git status")); await shot("wide-job", "/job", 1280, 800, false, job); await shot("wide-night", "/git-commands", 1280, 800, true); await shot("wide-developer", "/developer", 1280, 800, true);
  await shot("phone-home", "/", 390, 844, false, type("undo commit")); await shot("phone-drill", "/drill", 390, 844, true, async (q) => { await q.click("[data-daily]"); }); await shot("phone-blog", "/blog/how-to-read-a-punch-card", 390, 844, false);
  console.log("Took 7 screenshots");
}
await b.close();
