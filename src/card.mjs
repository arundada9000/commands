import { esc, icons } from "./art.mjs";

/* A gap to fill looks like <name>. "sort < file" is a redirect, not a gap. */
export const GAP = /<(\w[^<>\s]*)>/g;
const LABEL = { windows: "Windows", mac: "macOS", linux: "Linux", git: "Git", npm: "npm", pnpm: "pnpm", vscode: "VS Code", nextjs: "Next.js", davinci: "DaVinci Resolve" };
/* One command card. Shared by the page builder and the browser, so both always match. */
export function cardHtml(it, total) {
  const line = esc(it.command).replace(/&lt;(\w[^&\s]*)&gt;/g, (_, n) => `<span class="blank" data-name="${n}" role="textbox" contenteditable="plaintext-only" spellcheck="false" aria-label="${n.replace(/_/g, " ")}"></span>`);
  return `<article class="card t-${it.tool}" id="${it.id}" data-id="${it.id}" tabindex="0"><header class="card-h"><span class="seq">${esc(it.group || LABEL[it.tool])}</span><span class="no">${String(it.n + 1).padStart(3, "0")}/${total}</span></header><div class="line" data-act="copy"><code>${line}</code></div><canvas class="ho-c" height="44" aria-hidden="true"></canvas><div class="card-b">${it.title ? `<h3>${esc(it.title)}</h3>` : ""}<p>${esc(it.description)}</p>${it.notes.map(([l, x]) => `<p class="note n-${l}">${icons.warn}<span><b>${NOTE[l]}</b> ${esc(x)}</span></p>`).join("")}</div><footer class="card-f"><button class="b-copy" data-act="copy">${icons.copy}<span>Copy</span></button><button class="ib" data-act="job" aria-label="Add to job" data-tip="Add to job">${icons.plus}</button><button class="ib star" data-act="star" aria-label="Star" aria-pressed="false" data-tip="Star">${icons.star}</button><button class="ib" data-act="more" aria-label="More options" data-tip="More">${icons.more}</button></footer></article>`;
}
export const NOTE = { danger: "Careful.", retired: "Retired.", check: "Check first." };

