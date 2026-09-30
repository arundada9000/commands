/* Reads commands/*.json, gives every card a stable id and packs the deck for the browser. */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { TOOLS } from "./site.mjs";
import { notesFor } from "./notes.mjs";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const GROUP_IN_TITLE = new Set(["mac", "linux", "pnpm"]);
const RENAME = { ui: "UI", cool: "Nice to have", config: "Settings", viewing: "History" };
const human = (s) => RENAME[s] || (s[0].toUpperCase() + s.slice(1)).replace(/-/g, " ");

export const slug = (s) =>
  s.toLowerCase().replace(/\+/g, " plus ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60).replace(/-$/, "") || "card";

export function loadDeck() {
  const items = [];
  const seen = new Set();
  for (const tool of TOOLS) {
    const raw = JSON.parse(readFileSync(join(ROOT, "commands", tool.id + ".json"), "utf8"));
    raw.forEach((e, n) => {
      const grouped = GROUP_IN_TITLE.has(tool.id);
      const group = e.category ? human(e.category) : grouped ? human(e.title) : "";
      const title = !grouped && e.title && tool.id !== "npm" ? e.title.trim() : "";
      const name = slug(tool.kind === "keys" || tool.id === "nextjs" ? e.title : e.command);
      const base = name.startsWith(tool.id + "-") ? name : tool.id + "-" + name;
      let id = base;
      for (let k = 2; seen.has(id); k++) id = base + "-" + k;
      seen.add(id);
      const item = { id, n, tool: tool.id, title, group, command: e.command, description: e.description.trim(), tags: e.tags || [] };
      item.notes = notesFor(item);
      items.push(item);
    });
  }
  return items;
}

/* Strings that repeat (groups, tags, notes) are stored once and referenced by number. */
export function pack(items) {
  const table = () => {
    const m = new Map();
    return { at: (s) => (m.has(s) || m.set(s, m.size), m.get(s)), list: () => [...m.keys()] };
  };
  const g = table(), t = table(), n = table();
  const rows = items.map((i) => [
    TOOLS.findIndex((x) => x.id === i.tool), i.id.slice(i.tool.length + 1), i.title, g.at(i.group), i.command, i.description,
    i.tags.map(t.at), i.notes.map((x) => n.at(x.join("|"))),
  ]);
  return { tools: TOOLS.map(({ id, label, page, kind }) => ({ id, label, page, kind })), groups: g.list(), tags: t.list(), notes: n.list(), rows };
}

export { unpack } from "./data-unpack.mjs";
