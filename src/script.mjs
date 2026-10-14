import { GAP } from "./card.mjs";
/* Turns a job into a runnable script. Gaps become questions asked once at the top. */
const KEYS = new Set(["vscode", "davinci"]);
const gapsOf = (j) => [...new Set(j.steps.flatMap((s) => (KEYS.has(s.t) ? [] : [...s.c.matchAll(GAP)].map((m) => m[1]))))];
const oneLine = (s) => String(s || "").replace(/\s+/g, " ").trim();
const varName = (g, used) => {
  let v = g.replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, "") || "value";
  if (/^\d/.test(v)) v = "v" + v;
  let n = v, k = 2; while (used.has(n.toUpperCase())) n = v + k++;
  used.add(n.toUpperCase()); return n;
};
/* Is position i inside single or double quotes? Decides how the variable must be quoted. */
function quoteAt(s, i, esc) { let q = ""; for (let k = 0; k < i; k++) { const c = s[k]; if (q !== "'" && c === esc) k++; else if (q) { if (c === q) q = ""; } else if (c === "'" || c === '"') q = c; } return q; }

export function script(j, fmt) {
  const name = oneLine(j.name) || "My job";
  if (fmt === "md") return `# ${name}\n\n` + j.steps.map((s, n) => `${n + 1}. ${oneLine(s.n) || "Run this"}\n\n   \`\`\`sh\n   ${oneLine(s.c)}\n   \`\`\``).join("\n\n") + "\n\nMade with Command Deck, https://easycommands.vercel.app\n";
  const ps = fmt === "ps", used = new Set(ps ? ["HOME", "PID", "HOST", "INPUT", "ARGS", "ERROR", "PROFILE", "MATCHES"] : ["PATH", "HOME", "USER", "UID", "SHELL", "PWD", "IFS", "HOSTNAME", "RANDOM", "SECONDS"]);
  const map = new Map(gapsOf(j).map((g) => [g, varName(g, used)]));
  const head = ps ? [`# ${name}`, '$ErrorActionPreference = "Stop"'] : ["#!/usr/bin/env bash", `# ${name}`, "set -euo pipefail"];
  const ask = [...map].map(([g, v]) => (ps ? `$${v} = Read-Host "${g.replace(/["`$]/g, "").replace(/_/g, " ")}"` : `read -rp "${g.replace(/["`$\\!]/g, "").replace(/_/g, " ")}: " ${v.toUpperCase()}`));
  const body = j.steps.map((s) => {
    const c = oneLine(s.c);
    if (KEYS.has(s.t)) return `# Press ${c}${s.n ? " (" + oneLine(s.n) + ")" : ""}`;
    const code = c.replace(GAP, (m, g, i) => {
      const v = map.get(g), q = quoteAt(c, i, ps ? "`" : "\\"), ref = ps ? "${" + v + "}" : "${" + v.toUpperCase() + "}";
      return q === '"' ? ref : q === "'" ? (ps ? `' + ${ref} + '` : `'"${ref}"'`) : `"${ref}"`;
    });
    return (s.n ? `# ${oneLine(s.n)}\n` : "") + code + (ps && !/^(cd|Set-Location)\b/i.test(c) ? "\nif ($LASTEXITCODE) { exit $LASTEXITCODE }" : "");
  });
  return [head.join("\n"), ask.join("\n"), ...body].filter(Boolean).join("\n\n") + "\n";
}
