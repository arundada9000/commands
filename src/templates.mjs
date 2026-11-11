/* Shared page shell and the parts that repeat. Links are relative so a built copy also opens from disk. */
import { SITE, AUTHOR, TOOLS } from "./site.mjs";
import { esc, icons, logo } from "./art.mjs";

export { esc, icons };
export const num = (n) => n.toLocaleString("en-US");

export const personLd = {
  "@type": "Person", "@id": AUTHOR.url + "/#person", name: AUTHOR.name, alternateName: AUTHOR.handle, url: AUTHOR.url, jobTitle: AUTHOR.role,
  address: { "@type": "PostalAddress", addressLocality: "Kathmandu", addressCountry: "NP" }, sameAs: AUTHOR.links.slice(1).map((l) => l[1]),
};
export const siteLd = { "@type": "WebSite", "@id": SITE.url + "/#website", url: SITE.url + "/", name: SITE.name, alternateName: ["Easy Commands", "easycommands"], inLanguage: "en", publisher: { "@id": personLd["@id"] } };
export const faqLd = (faq) => ({ "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });

export const faqHtml = (faq) => `<div class="faq">${faq.map(([q, a]) => `<details class="fold"><summary><span>${esc(q)}</span>${icons.plus}</summary><div class="fold-b"><p>${esc(a)}</p></div></details>`).join("")}</div>`;

export { cardHtml } from "./card.mjs";

const NAV = [["index", "Deck", "deck"], ["translate", "Translate", "swap"], ["job", "Job", "job"], ["drill", "Drill", "drill"], ["blog/index", "Blog", "blog"], ["help", "Help", "help"]];

/* Each word of a headline gets its own slot, so it can rise into place. */
const words = (t) => { let n = 0; return t.replace(/(<[^>]+>)|([^\s<]+)/g, (m, tag) => tag || `<span class="w"><span style="--i:${n++}">${m}</span></span>`); };

export function page(p) {
  const depth = p.path.split("/").length - 1;
  const R = p.absolute ? "/" : depth ? "../".repeat(depth) : "./";
  const L = (to) => (to === "index" ? R : to === "blog/index" ? R + "blog/" : R + to);
  const clean = p.path === "index" ? "/" : "/" + p.path.replace(/(^|\/)index$/, "$1");
  const url = SITE.url + clean;
  const og = `${SITE.url}/og/${p.og || "home"}.png`;
  const crumbs = p.crumbs || (p.path === "index" ? [] : [[p.short || p.title, clean]]);
  const graph = [siteLd, personLd, ...(p.ld || [])];
  if (crumbs.length) graph.push({ "@type": "BreadcrumbList", itemListElement: [["Deck", "/"], ...crumbs].map(([name, u], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE.url + u })) });
  /* Search results cut a title near 60 letters, so a long one goes without the site name. */
  const full = `${p.title} | ${SITE.name}`, title = p.path === "index" || full.length > 60 ? p.title : full;
  const body = (typeof p.body === "function" ? p.body({ R, L }) : p.body).replace(/(<h1(?![^>]*class="sr")[^>]*>)([\s\S]*?)(<\/h1>)/, (_, a, t, z) => a + words(t) + z);
  const on = (to) => (p.path === to || (to === "blog/index" && p.path.startsWith("blog/")) || (to === "index" && p.tool) ? ' aria-current="page"' : "");
  return `<!doctype html>
<html lang="en" data-theme="day" data-root="${R}" data-page="${p.kind || p.path}"${p.tool ? ` data-tool="${p.tool}"` : ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(p.desc)}">
${p.path === "index" ? `<meta name="google-site-verification" content="${SITE.google}">\n` : ""}${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">\n<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">`}
<meta name="author" content="${AUTHOR.name}">
<meta name="theme-color" content="#1b3a8f">
<meta property="og:type" content="${p.article ? "article" : "website"}"><meta property="og:site_name" content="${SITE.name}"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(p.title)}">
${p.article ? `<meta property="article:published_time" content="${p.article.date}"><meta property="article:modified_time" content="${p.article.updated}"><meta property="article:author" content="${AUTHOR.url}">` : ""}<meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@arundada9000"><meta name="twitter:creator" content="@arundada9000"><meta name="twitter:image" content="${og}">
<link rel="icon" href="${R}icons/icon.svg" type="image/svg+xml"><link rel="icon" href="${R}favicon.ico" sizes="32x32"><link rel="apple-touch-icon" href="${R}icons/apple-touch-icon.png"><link rel="manifest" href="${R}manifest.webmanifest">
<link rel="search" type="application/opensearchdescription+xml" title="${SITE.name}" href="${R}opensearch.xml"><link rel="alternate" type="application/rss+xml" title="${SITE.name} blog" href="${R}feed.xml">
<link rel="preload" href="${R}fonts/hepta-slab.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${R}fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}site.css?v=__V__">
<script src="${R}boot.js?v=__V__"></script>
${p.data ? `<script defer src="${R}deck-data.js?v=__V__"></script>` : ""}<script defer src="${R}core.js?v=__V__"></script>${p.script ? `<script defer src="${R}${p.script}.js?v=__V__"></script>` : ""}
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="brand" href="${L("index")}" aria-label="${SITE.name}, home">${logo}<span>${SITE.name}</span></a>
<nav class="nav" aria-label="Main"><button class="nav-tools" aria-haspopup="true" aria-expanded="false" data-tools>Tools${icons.down}</button>${NAV.map(([to, n]) => `<a href="${L(to)}"${on(to)}>${n}</a>`).join("")}</nav>
<div class="top-r"><button class="find" data-palette aria-label="Search everything">${icons.search}<span>Search</span><kbd data-mod="K">Ctrl K</kbd></button><button class="ib" data-theme-next aria-label="Change theme" data-tip="Theme">${icons.theme}</button><button class="ib" data-settings aria-label="Settings" data-tip="Settings">${icons.settings}</button></div></header>
<main id="main">${body}</main>
<footer class="foot"><div class="foot-in"><div class="foot-a"><a class="brand" href="${L("index")}">${logo}<span>${SITE.name}</span></a><p>1,946 commands and shortcuts on punch cards. Free, works offline, no account.</p><button class="btn ghost" data-install hidden>${icons.download}Install the app</button></div>
<nav aria-label="Tools"><h2>Decks</h2>${TOOLS.map((t) => `<a href="${L(t.page)}">${t.label}</a>`).join("")}</nav>
<nav aria-label="Use"><h2>Use</h2><a href="${L("translate")}">Translate a command</a><a href="${L("job")}">Build a job</a><a href="${L("drill")}">Keypunch drill</a><a href="${L("api")}">JSON data</a><a href="${L("blog/index")}">Blog</a></nav>
<nav aria-label="About"><h2>About</h2><a href="${L("help")}">How to use it</a><a href="${L("about")}">About</a><a href="${L("developer")}">The developer</a><a href="${L("changelog")}">What changed</a><a href="${L("accessibility")}">Accessibility</a><a href="${L("privacy")}">Privacy</a><a href="${L("terms")}">Terms</a></nav></div>
<p class="foot-by"><span>Designed and built by <a href="${L("developer")}">Arun Neupane</a> in Kathmandu</span><span class="npt" data-npt></span></p></footer>
<nav class="tabs" aria-label="App">${[["index", "Deck", "deck"], ["translate", "Translate", "swap"], ["job", "Job", "job"], ["drill", "Drill", "drill"]].map(([to, n, i]) => `<a href="${L(to)}"${on(to)}><i class="slot">${icons[i]}</i><span>${n}</span>${to === "job" ? '<b class="bdg" data-jobcount hidden></b>' : ""}</a>`).join("")}<button data-more><i class="slot">${icons.more}</i><span>More</span></button></nav>
<button class="rewind" data-rewind aria-label="Back to the top" data-tip="Back to top"><svg viewBox="0 0 56 64" aria-hidden="true"><g class="rw-d">${[0, 1, 2, 3, 4].map((n) => `<path fill="var(--s${n})" d="M${8 + n} ${52 - n * 7}h40v6H${8 + n}z"/>`).join("")}</g><path class="rw-c" d="M17 6h31v14H10v-7z"/><path class="rw-h" d="M20 10h3v6h-3zM27 10h3v6h-3zM34 10h3v6h-3z"/><path class="rw-p" d="M4 58L52 22" pathLength="1"/></svg></button>
<noscript><p class="nojs">Search, copying and drills need JavaScript. The command lists work without it.</p></noscript>
</body></html>`;
}
