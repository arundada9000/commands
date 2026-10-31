import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { loadDeck, pack, unpack } from "../src/data.mjs";
import { TOOLS, SITE, AUTHOR } from "../src/site.mjs";
import { HOLLERITH } from "../src/hollerith.mjs";
import { TASKS, SHELLS } from "../src/translate.mjs";
import { JOBS } from "../src/jobs.mjs";
import { script } from "../src/script.mjs";
import { search } from "../src/js/search.js";
import { cardHtml } from "../src/card.mjs";

const deck = loadDeck(), top = (q, n = 5) => search(deck, q).slice(0, n).map((i) => i.command);

test("the deck is complete and every id is unique", () => {
  assert.equal(deck.length, 1946);
  assert.equal(new Set(deck.map((i) => i.id)).size, deck.length);
  for (const t of TOOLS) assert.ok(deck.some((i) => i.tool === t.id), t.id);
  for (const i of deck) { assert.ok(i.command && i.description, i.id); assert.match(i.id, /^[a-z0-9-]+$/); }
});
test("packing for the browser loses nothing", () => assert.deepEqual(JSON.parse(JSON.stringify(unpack(JSON.parse(JSON.stringify(pack(deck)))))), JSON.parse(JSON.stringify(deck))));
test("every card character has its own hole pattern", () => {
  assert.deepEqual([HOLLERITH.A, HOLLERITH.g, HOLLERITH["7"], HOLLERITH["-"]].map((h) => [...h].sort((a, b) => a - b)), [[1, 12], [0, 7, 12], [7], [11]]);
  assert.equal(new Set(Object.values(HOLLERITH).map((h) => [...h].sort().join())).size, Object.keys(HOLLERITH).length);
});
test("risky and retired commands carry a note", () => {
  const level = (c) => deck.filter((i) => i.command.startsWith(c)).map((i) => i.notes[0]?.[0]);
  assert.ok(level("rm -rf").every((l) => l === "danger")); assert.ok(level("git reset --hard").every((l) => l === "danger")); assert.ok(level("wmic").every((l) => l));
});
test("search finds what people ask for", () => {
  const first = { "delete folder": /^rmdir/, "undo last commit": /^git reset/, "flush dns": /flush/i, "what is on port 3000": /lsof|netstat|ss /, "git status": /^git status$/, "kill process": /kill/, "delete branch": /^git branch -[dD]/, ls: /^ls/, "rename a branch": /^git branch -m/ };
  for (const [q, re] of Object.entries(first)) assert.match(top(q)[0] || "", re, q);
  assert.ok(top("undo commit").some((c) => c.startsWith("git revert")));
  assert.ok(search(deck, "@linux port").every((i) => i.tool === "linux"));
  assert.ok(search(deck, "#network").every((i) => i.tags.some((t) => t.startsWith("network"))));
  assert.equal(search(deck, "zzqqxx").length, 0);
  for (const q of ["(", "[a", "\\", "@", "#", '"', '""', "*", "   "]) assert.doesNotThrow(() => search(deck, q), q);
});
test("gaps are fields, redirects are not", () => {
  const html = (c) => cardHtml({ ...deck[0], command: c }, 1);
  assert.match(html("git push <remote>"), /data-name="remote"/); assert.doesNotMatch(html("sort < file.txt"), /data-name/); assert.doesNotMatch(html("<img src=x>"), /<img/);
});
test("translate rows are complete", () => { for (const t of TASKS) { assert.equal(t.length, 2 + SHELLS.length, t[1]); assert.ok(t.slice(2).filter(Boolean).length >= 2, t[1]); } });
test("jobs become scripts that ask for blanks and parse", () => {
  const job = { name: 'My "odd" `job` $(x)', steps: [{ c: "git push origin <branch>", t: "git" }, { c: "git commit -m '<message>'", n: "Two\nlines", t: "git" }, { c: 'echo "<my name>" && echo <1st>', t: "linux" }] };
  const sh = script(job, "sh"), ps = script(job, "ps");
  assert.match(sh, /read -rp "branch: " BRANCH/); assert.match(sh, /git push origin "\$\{BRANCH\}"/); assert.match(sh, /set -euo pipefail/); assert.match(ps, /Read-Host "branch"/);
  for (const j of JOBS) { const s = script({ name: j.name, steps: j.steps.map(([c, n]) => ({ c, n, t: j.tool })) }, "sh"); assert.ok(s.startsWith("#!")); assert.doesNotMatch(s, /<\w+>/, j.id); }
  const run = (s) => execFileSync("bash", ["-n"], { input: s }); let has = true; try { run("true"); } catch { has = false; }
  if (has) { run(sh); for (const j of JOBS) run(script({ name: j.name, steps: j.steps.map(([c, n]) => ({ c, n, t: j.tool })) }, "sh")); }
});
test("names and addresses are right", () => { assert.equal(SITE.url, "https://easycommands.vercel.app"); assert.match(AUTHOR.url, /arundada9000\.vercel\.app/); });
