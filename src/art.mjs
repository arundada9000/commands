/* Drawings. Every illustration is inline SVG, coloured by CSS variables so it follows the theme. */
import { HOLLERITH, rowIndex } from "./hollerith.mjs";

/* Path data for the holes that spell `text`. Each hole is a tall slot, like the real thing. */
export function holes(text, { x = 0, y = 0, cw = 8, rh = 9, w = 4, h = 6 } = {}) {
  let d = "";
  [...text].forEach((c, i) => {
    for (const r of HOLLERITH[c] || []) d += `M${+(x + i * cw).toFixed(1)} ${+(y + rowIndex(r) * rh).toFixed(1)}h${w}v${h}h-${w}z`;
  });
  return d;
}

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* A complete card: cut corner, printed line, holes. */
export function punchCard(text, { cols = 32, cls = "", label = "", stock = "var(--stock)" } = {}) {
  const cw = 9, W = cols * cw + 32, H = 152;
  return `<svg class="pc ${cls}" viewBox="0 0 ${W} ${H}" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}><path class="pc-body" fill="${stock}" d="M18 0H${W - 5}a5 5 0 0 1 5 5V${H - 5}a5 5 0 0 1-5 5H5a5 5 0 0 1-5-5V20z"/><text class="pc-text" x="17" y="17" textLength="${Math.min(text.length, cols) * cw - 2}">${esc(text)}</text><path class="pc-holes" d="${holes(text, { x: 18, y: 27, cw, rh: 9.9, w: 4.6, h: 7 })}"/></svg>`;
}

const I = (d, extra = "") => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${extra}>${d}</svg>`;
/* Icons share one shape language: cut corners and square slots. */
export const icons = {
  deck: I('<path d="M8 4h12v11"/><path d="M7 8h10v12H4V11z"/><path class="f" d="M8 13h2v3H8zM12 13h2v3h-2z"/>'),
  job: I('<path d="M7 3h13v18H4V6z"/><path d="M8 9h8M8 13h8M8 17h5"/>'),
  drill: I('<path d="M4 9h16v11H4z"/><path class="f" d="M7 12h2v2H7zM11 12h2v2h-2zM15 12h2v2h-2zM8 16h8v1.6H8z"/><path d="M12 9V4h5"/>'),
  blog: I('<path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h4"/><path class="f" d="M3 5h1.4v1.4H3zM3 10h1.4v1.4H3zM3 15h1.4v1.4H3zM19.6 5H21v1.4h-1.4zM19.6 10H21v1.4h-1.4zM19.6 15H21v1.4h-1.4z"/>'),
  more: I('<path class="f" d="M4 10h3.4v4H4zM10.3 10h3.4v4h-3.4zM16.6 10H20v4h-3.4z"/>'),
  search: I('<path d="M4 4h11v11H4z"/><path d="M15 15l6 6"/>'),
  star: I('<path d="M12 3.6l2.5 5.3 5.8.7-4.3 4 1.1 5.8L12 16.6l-5.1 2.8L8 13.6l-4.3-4 5.8-.7z"/>'),
  copy: I('<path d="M9 8h11v12H6V11z"/><path d="M4 15V4h11"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  check: I('<path d="M4 12.5l5 5L20 6.5"/>'),
  theme: I('<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><path d="M8 8h8v8H8z"/><path class="f" d="M12 8h4v8h-4z"/>'),
  settings: I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><path d="M13 4.5h4v5h-4zM7 14.5h4v5H7z"/>'),
  share: I('<path d="M12 15V3M8 7l4-4 4 4"/><path d="M5 11v10h14V11"/>'),
  filter: I('<path d="M4 6h16M7 12h10M10 18h4"/>'),
  warn: I('<path d="M12 3.5L21.5 20h-19z"/><path d="M12 10v4.5"/><path class="f" d="M11 16.4h2v2h-2z"/>'),
  clock: I('<path d="M4 4h16v16H4z"/><path d="M12 8v4.5h4"/>'),
  swap: I('<path d="M4 8h15l-4-4M20 16H5l4 4"/>'),
  arrow: I('<path d="M4 12h15M13 6l6 6-6 6"/>'),
  down: I('<path d="M6 9l6 6 6-6"/>'),
  download: I('<path d="M12 3v12M8 11l4 4 4-4M4 20h16"/>'),
  grip: I('<path class="f" d="M8 5h2.4v3H8zM13.6 5H16v3h-2.4zM8 10.5h2.4v3H8zM13.6 10.5H16v3h-2.4zM8 16h2.4v3H8zM13.6 16H16v3h-2.4z"/>'),
  help: I('<path d="M7 3h13v18H4V6z"/><path d="M9.5 9.5c0-3 5-3 5 0 0 2-2.5 2-2.5 4"/><path class="f" d="M11 16h2v2h-2z"/>'),
  person: I('<path d="M7 3h13v18H4V6z"/><path d="M10 8h4v4h-4zM8 17c0-3 8-3 8 0"/>'),
  data: I('<path d="M9 5c-4 0-1 7-5 7 4 0 1 7 5 7M15 5c4 0 1 7 5 7-4 0-1 7-5 7"/>'),
  trash: I('<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>'),
  home: I('<path d="M4 11l8-7 8 7v9H4z"/><path class="f" d="M10.8 14h2.4v6h-2.4z"/>'),
  sound: I('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9v6M20 7v10"/>'),
};
for (const k in icons) icons[k] = icons[k].replace('class="i"', `class="i i-${k}"`);

export const logo = `<svg class="logo" viewBox="0 0 48 48" aria-hidden="true"><path class="logo-b" d="M14 3h27a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V14z"/><path class="logo-h" d="M12 15h5v7h-5zM18.500 20.500h5v7h-5zM12 26h5v7h-5zM27 29h10v5H27z"/></svg>`;
