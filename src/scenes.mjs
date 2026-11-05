/* Larger illustrations, used only when pages are built. */
import { holes } from "./art.mjs";

/* The card reader. Cards slide from the hopper, past the read head, into the stacker. */
export function reader() {
  const mini = (t, c, x, y, cls) => `<g class="${cls}" transform="translate(${x} ${y})"><g class="mv"><path fill="${c}" d="M10 0h118v62H0V10z"/><path class="ho" d="${holes(t, { x: 10, y: 8, cw: 6.2, rh: 4.1, w: 3, h: 2.9 })}"/></g></g>`;
  return `<svg class="reader" viewBox="0 0 640 330" role="img" aria-label="A card reader pulling command cards from its hopper, reading them and stacking them on the other side">
<path class="m-shadow" d="M40 306h560v8H40z"/>
<g class="hopper">${[0, 1, 2, 3, 4, 5].map((n) => `<path fill="var(--s${n})" d="M${82 + n * 2} ${92 - n * 9}h118v62H${72 + n * 2}v-52z"/>`).join("")}</g>
<g class="pile">${[0, 1, 2, 3, 4].map((n) => `<path style="--n:${n}" fill="var(--s${[3, 2, 4][n % 3]})" d="M${458 + (n % 2) * 4} ${96 - n * 8}h118v66H${448 + (n % 2) * 4}v-56z"/>`).join("")}</g>
${mini("git push", "var(--s3)", 72, 100, "feed f1")}${mini("ls -la", "var(--s2)", 72, 100, "feed f2")}${mini("npm run dev", "var(--s4)", 72, 100, "feed f3")}
<g class="m-machine"><path class="m-body" d="M30 152h580v118a12 12 0 0 1-12 12H42a12 12 0 0 1-12-12z"/>
<path class="m-top" d="M30 152h580v20H30z"/>
<path class="m-head" d="M262 62h116a8 8 0 0 1 8 8v92H254V70a8 8 0 0 1 8-8z"/>
<path class="m-glass" d="M272 78h96v44h-96z"/>
<g class="beams">${[0, 1, 2, 3, 4, 5, 6, 7].map((n) => `<path style="--n:${n}" d="M${279 + n * 11} 84h5v32h-5z"/>`).join("")}</g>
<g class="lamps">${[0, 1, 2, 3, 4, 5].map((n) => `<path style="--n:${n}" d="M${64 + n * 24} 196h14v14H${64 + n * 24}z"/>`).join("")}</g>
<g class="keys"><path class="k-go" d="M478 192h50v24h-50z"/><path class="k-stop" d="M540 192h40v24h-40z"/></g>
<text class="m-name" x="64" y="250">COMMAND DECK</text>
</g><path class="m-legs" d="M70 282h40v24H70zM530 282h40v24h-40z"/>
</svg>`;
}

/* 404: a card crumpled in the rollers. */
export const jam = `<svg class="jam" viewBox="0 0 520 300" role="img" aria-label="A punch card folded up in the rollers of a card reader"><path class="m-body" d="M20 168h480v86a12 12 0 0 1-12 12H32a12 12 0 0 1-12-12z"/><path class="m-top" d="M20 168h480v16H20z"/>
<g class="rollers"><g class="roll a"><circle cx="196" cy="140" r="30"/><path d="M196 114v52M170 140h52"/></g><g class="roll b"><circle cx="324" cy="140" r="30"/><path d="M324 114v52M298 140h52"/></g></g>
<g class="crumple"><path fill="var(--s3)" d="M70 118l96-10 24 26-14 20-106 6z"/><path fill="var(--s3)" d="M190 134l30-74 34 52 24-76 26 84 32-30-8 62-60 12-62-6z"/><path class="fold" d="M220 60l8 78M254 112l-4 42M278 36l4 112M304 120l8 30"/><path class="ho" d="M92 122h6v10h-6zM108 120h6v10h-6zM108 138h6v10h-6zM132 118h6v10h-6zM232 96h6v10h-6zM268 84h6v10h-6zM288 104h6v10h-6z"/></g>
<g class="lamps jamlamp"><path d="M60 206h16v16H60z"/><path d="M88 206h16v16H88z"/></g><text class="m-name" x="130" y="220">CARD JAM</text></svg>`;

/* Offline: the plug is out, the lamps run on the battery. */
export const unplugged = `<svg class="jam unplug" viewBox="0 0 520 300" role="img" aria-label="A card reader with its network cable pulled out and its lamps still lit"><path class="m-body" d="M150 90h250a12 12 0 0 1 12 12v146H138V102a12 12 0 0 1 12-12z"/><path class="m-top" d="M138 130h274v14H138z"/><g fill="var(--s1)"><path d="M190 50h180v40H180V60z"/></g><path class="ho" d="M204 58h5v9h-5zM220 64h5v9h-5zM236 58h5v9h-5zM236 72h5v9h-5zM260 62h5v9h-5zM282 58h5v9h-5zM300 70h5v9h-5z"/><g class="lamps"><path style="--n:0" d="M164 166h16v16h-16z"/><path style="--n:1" d="M190 166h16v16h-16z"/><path style="--n:2" d="M216 166h16v16h-16z"/></g><text class="m-name" x="164" y="222">STILL RUNNING</text><path class="cable" d="M412 210c40 0 30 46 62 46"/><g class="plug"><path d="M470 244h22v24h-22z"/><path d="M492 250h10M492 262h10"/></g><path class="socket" d="M20 206h40v54H20zM34 222v6M34 238v6"/></svg>`;

/* The developer's desk at night, for the developer page. */
export const desk = `<svg class="desk" viewBox="0 0 640 360" role="img" aria-label="A desk by a window at night. A lamp is on, cards are stacked beside a screen, and hills show outside under a moon">
<path class="d-wall" d="M0 0h640v360H0z"/><path class="d-sky" d="M330 36h250v170H330z"/><svg x="330" y="36" width="250" height="170" viewBox="330 36 250 170"><g class="d-par" style="--z:8"><circle class="d-sun" cx="512" cy="74" r="18"/><path class="d-moon" d="M526 76a20 20 0 1 1-24-24 16 16 0 0 0 24 24z"/>
<g class="d-stars">${[[360, 62], [392, 92], [424, 56], [452, 84], [548, 118], [470, 52], [372, 118]].map(([x, y], n) => `<path style="--n:${n}" d="M${x} ${y}h3v3h-3z"/>`).join("")}</g>
<path class="d-shoot" d="M350 50l150 66"/></g><g class="d-par" style="--z:-10"><path class="d-hill2" d="M310 174l70-48 38 30 52-66 46 54 30-22 54 34v70H310z"/><path class="d-snow" d="M452 112l18-22 17 20-9 6-8-8-10 10z"/></g><g class="d-par" style="--z:-20"><path class="d-hill" d="M310 186l80-22 60 18 64-24 90 26v42H310z"/></g></svg>
<path class="d-frame" d="M330 36h250v170H330zM455 36v170M330 120h250"/>
<path class="d-top" d="M0 286h640v14H0z"/><path class="d-front" d="M0 300h640v60H0z"/>
<path class="d-screen" d="M180 168h190a8 8 0 0 1 8 8v92H172v-92a8 8 0 0 1 8-8zM254 268h42v18h-42z"/><path class="d-glass" d="M182 178h186v80H182z"/>
<g class="d-code"><path style="--n:0" d="M194 192h60v5h-60z"/><path style="--n:1" d="M194 205h104v5H194z"/><path style="--n:2" d="M206 218h72v5h-72z"/><path style="--n:3" d="M206 231h120v5H206z"/><path style="--n:4" d="M194 244h40v5h-40z"/></g><path class="d-caret" d="M240 243h5v8h-5z"/>
<path class="d-beam" d="M78 150l-58 136h170z"/><path class="d-lamp" d="M96 286h-44v-7h18l-6-96 34-46 7 5-31 44 6 93h16zM84 122l46 20-10 22-56-25z"/>
<g class="d-cards">${[0, 1, 2, 3, 4, 5, 6].map((n) => `<path style="--n:${n}" fill="var(--s${n % 6})" d="M${430 + (n % 3) * 3} ${277 - n * 9}h130v8h-130z"/>`).join("")}</g><path class="d-cup" d="M588 254h30v32h-30zM618 262h9v14h-9"/><path class="d-steam" d="M596 246c-5-9 5-11 0-20M609 246c-5-9 5-11 0-20"/></svg>`;
