/* Drives the built site in a real browser, the way a person would. Needs Chrome: npm run smoke
   Each flow runs in its own private window, all at once. */
import { open, wait, serve, limit } from "./chrome.mjs";

limit(150);
const U = "http://localhost:4177", main = await serve(4177);
const b = await open(), bad = [];
const ok = (n, c, x = "") => { console.log((c ? "ok   " : "FAIL ") + n + (c ? "" : "  " + JSON.stringify(x))); if (!c) bad.push(n); };
const mk = async (w = 1280, h = 800, first) => { const c = await b.createBrowserContext(); await c.overridePermissions(U, ["clipboard-read", "clipboard-write", "clipboard-sanitized-write"]); const p = await c.newPage(); await p.setViewport({ width: w, height: h, isMobile: w < 500, hasTouch: w < 500 }); p.on("pageerror", (e) => ok("no page error", false, e.message + " @ " + p.url())); p.on("console", (m) => m.type() === "error" && ok("no console error", false, m.text() + " @ " + p.url())); await p.evaluateOnNewDocument((f) => { navigator.clipboard.writeText = async (t) => { window.__c = t; }; if (f) Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); }, first); if (!first) await p.evaluateOnNewDocument(() => { localStorage.setItem("cd.intro", "1"); sessionStorage.setItem("cd.seen", "1"); }); return p; };
const txt = (p, s) => p.$eval(s, (e) => e.textContent).catch(() => null);
const clip = (p) => p.evaluate(() => window.__c);
const jobs = {
  async home() {
    const p = await mk(); await p.goto(U); await wait(800);
    await p.keyboard.press("/"); await p.keyboard.type("undo commit", { delay: 15 }); await wait(400);
    ok("search lists undo first", (await txt(p, "[data-grid] .card code")).includes("git reset"), await txt(p, "[data-grid] .card code"));
    await p.keyboard.press("Enter"); await wait(300); await p.keyboard.press("c"); await wait(500);
    ok("copying with an empty gap asks for it", /Fill in/.test(await txt(p, ".toast")), await txt(p, ".toast"));
    await p.click('[data-deck="git"]'); await wait(400); ok("pocket filters", (await p.$$eval("[data-grid] .card", (a) => a.every((x) => x.classList.contains("t-git")))));
    await p.click("[data-clear]"); await wait(400); ok("show all clears", (await txt(p, "[data-count]")).includes("1,946"), await txt(p, "[data-count]"));
    await p.click("[data-filter]"); await wait(600); ok("filter sheet opens", !!(await p.$(".sheet"))); await p.keyboard.press("Escape"); await wait(600); ok("escape closes sheet", !(await p.$(".sheet.on")));
    await p.click(".card", { button: "right", offset: { x: 60, y: 110 } }); await wait(400); ok("right click menu", !!(await p.$(".menu.on"))); await p.keyboard.press("Escape"); await wait(300);
    await p.evaluate(() => { const c = document.querySelector(".card"); scrollBy({ top: 120, behavior: "instant" }); c.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 300, clientY: 300 })); }); await wait(500); ok("menu opens while the page glides", !!(await p.$(".menu.on"))); await p.keyboard.press("Escape"); await wait(300);
    const n = (await p.$$(".card")).length; await p.click("[data-deal]"); await wait(300); ok("deal more", (await p.$$(".card")).length > n);
    await p.click(".card .star"); await wait(300); ok("star saved", (await p.evaluate(() => JSON.parse(localStorage.getItem("cd.stars")))).length === 1); await p.click('[data-only="stars"]'); await wait(300); ok("starred view has one", (await p.$$("[data-grid] .card")).length === 1);
    await p.click("[data-view]"); await wait(300); ok("list view", !!(await p.$("[data-wrap].list")));
  },
  async gaps() {
    const p = await mk(); await p.goto(U + "/git-commands"); await wait(800); const s = '[id="git-clone-repository-url-directory-name"]';
    const card = (await p.$(s)) || (await p.$(".card:has(.blank)")); await (await card.$(".blank")).click(); await p.keyboard.type("https://x.test/a.git"); const two = (await card.$$(".blank")).length; await p.keyboard.press("Enter"); if (two > 1) { await p.keyboard.type("here"); await p.keyboard.press("Enter"); } await wait(400);
    ok("gaps fill and copy", /^git clone https:\/\/x\.test\/a\.git( here)?$/.test(await clip(p)), await clip(p));
    await p.goto(U + "/git-commands#git-stash-pop"); await wait(900); ok("anchor lands on card", await p.evaluate(() => { const r = document.getElementById("git-stash-pop")?.getBoundingClientRect(); return !!r && r.top > 0 && r.bottom < innerHeight; }));
  },
  async palette() {
    const p = await mk(); await p.goto(U + "/about"); await wait(600); await p.keyboard.down("Control"); await p.keyboard.press("k"); await p.keyboard.up("Control"); await wait(400); await p.keyboard.type("flush dns", { delay: 15 }); await wait(700);
    ok("palette finds commands off the deck page", (await txt(p, ".pal-l")).includes("flushdns"), await txt(p, ".pal-l")); await p.keyboard.press("Enter"); await wait(700); ok("palette copies", (await clip(p))?.includes("flush"), await clip(p));
    await p.keyboard.press("?"); await wait(500); ok("shortcut sheet", !!(await p.$(".sheet"))); 
  },
  async job() {
    const p = await mk(); await p.goto(U + "/git-commands"); await wait(800); await p.click('.card [data-job], .card [aria-label*="job"]').catch((e) => ok("add button", false, e.message)); await wait(500);
    await p.goto(U + "/job"); await wait(700); ok("job has the card", (await p.$$(".step")).length === 1); ok("script text", (await txt(p, "[data-out] code")).includes("git"));
    await p.click("[data-add]"); await wait(600); const inp = await p.$(".sheet input, .sheet textarea"); await inp.type("echo <your_name>"); await p.keyboard.press("Enter"); await wait(200); const btn = await p.$(".sheet .btn:not(.ghost)"); await btn?.click().catch(() => {}); await wait(700);
    ok("custom card added", (await p.$$(".step")).length === 2, (await p.$$(".step")).length); await p.click('[data-f="sh"]'); ok("asks for the blank", (await txt(p, "[data-out] code")).includes("read -rp"), await txt(p, "[data-out] code"));
    await p.focus(".step:nth-child(2) .hd"); await p.keyboard.press("ArrowUp"); await wait(300); ok("keyboard reorder", (await txt(p, ".step:first-child code")).startsWith("echo")); await p.click("[data-save]"); await wait(400); ok("job kept", !!(await p.$("[data-open]")));
    await p.click("[data-link]"); await wait(400); const u = await clip(p); ok("share link", u.includes("#j="), u); const q = await mk(); await q.goto(u); await wait(900); const o = await q.$(".alert .ok, .alert button:last-child"); ok("shared job asks first", !!o); await o?.click(); await wait(800); ok("shared job opens", (await q.$$(".step")).length === 2);
    await p.click("[data-wipe]"); await wait(500); ok("clear asks", !!(await p.$(".alert")));
  },
  async drill() {
    const p = await mk(); await p.goto(U + "/drill"); await wait(1000); await p.click("[data-daily]"); await wait(600);
    for (let i = 0; i < 10; i++) { await p.keyboard.press(String(1 + (i % 4))); await wait(250); const nx = await p.$("[data-next]"); nx ? await nx.click().catch(() => {}) : await p.keyboard.press("Enter"); await wait(450); }
    await wait(800);
    ok("drill reaches a result", /\d\/10/.test(await txt(p, "[data-station]")));
    await p.goto(U + "/drill"); await wait(700); await p.click('[data-m="type"]'); await wait(400); await p.evaluate(() => document.querySelector(".menu button").click()); await wait(500);
    await p.keyboard.type("abc"); ok("typing drill takes letters", (await p.$eval(".type", (e) => e.value)) === "abc"); await p.keyboard.press("Enter"); await wait(250); ok("answer stays on screen", (await txt(p, ".station-h span")).startsWith("1 of"));
  },
  async phone() {
    const p = await mk(390, 844); await p.goto(U + "/git-commands"); await wait(900); const c = await p.$(".card"); const r = await c.boundingBox(); const y = r.y + 20; const cdp = await p.createCDPSession();
    const drag = async (x0, x1, yy) => { await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x0, y: yy }] }); for (let i = 1; i <= 10; i++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x0 + ((x1 - x0) * i) / 10, y: yy }] }); await wait(16); } await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await wait(500); };
    await drag(300, 90, y); ok("swipe left copies", /Copied|Fill/i.test((await txt(p, ".toast")) || ""), await txt(p, ".toast")); await drag(90, 300, y); ok("swipe right stars", (await p.evaluate(() => JSON.parse(localStorage.getItem("cd.stars") || "[]"))).length === 1);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 120, y }] }); await wait(750); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await wait(400); ok("hold opens options", !!(await p.$(".acts.on")));
  },
  async first() { const p = await mk(390, 844, true); await p.goto(U); await wait(3200); ok("introduction shows once", !!(await p.$(".sheet, .intro"))); },
  async offline() {
    const srv = await serve(4188);
    const V = "http://localhost:4188", p = await mk(); await p.goto(V); await p.evaluate(() => navigator.serviceWorker.ready); await wait(2500); srv.kill(); await wait(400);
    await p.goto(V + "/linux-commands"); await wait(900); ok("deck page offline", (await p.$$(".card")).length === 290); await p.goto(V + "/?q=git"); await wait(700); ok("search offline", (await p.$$(".card")).length > 5); await p.goto(V + "/blog/"); await wait(400); ok("blog list offline", (await txt(p, "h1")) === "Printouts"); await p.goto(V + "/privacy").catch(() => {}); await wait(500); ok("offline page for unsaved pages", (await txt(p, "h1")) === "The cable is out", await txt(p, "h1"));
  },
};
await Promise.all(Object.entries(jobs).map(async ([n, f]) => { try { await f(); } catch (e) { ok(n + " ran", false, e.message.slice(0, 300)); } }));
await b.close(); main.kill();
console.log(bad.length ? `\n${bad.length} failed` : "\nEvery flow passed"); process.exitCode = bad.length ? 1 : 0;
