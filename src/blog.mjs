/* Blog posts live in content/blog as Markdown with a small header. */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { ROOT, slug } from "./data.mjs";
import { SITE, AUTHOR, toolById } from "./site.mjs";
import { esc, icons, personLd } from "./templates.mjs";
import { postRow } from "./pages.mjs";

const DIR = join(ROOT, "content/blog");

export function loadPosts() {
  return readdirSync(DIR).filter((f) => f.endsWith(".md")).map((f) => {
    const [, head, body] = readFileSync(join(DIR, f), "utf8").replace(/\r/g, "").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    const o = Object.fromEntries(head.split("\n").map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()]));
    return { ...o, updated: o.updated || o.date, slug: f.slice(0, -3), body, mins: Math.max(2, Math.round(body.split(/\s+/).length / 200)) };
  }).sort((a, b) => b.date.localeCompare(a.date) || (a.order || 50) - (b.order || 50));
}

/* A deliberately small Markdown subset: headings, lists, tables, code, bold, links. */
const inline = (s, R) => esc(s.replace(/\\\|/g, "\u0001")).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => `<a href="${u.startsWith("/") ? R + u.slice(1) : u}">${t}</a>`).replace(/\u0001/g, "|");
const shade = (c) => esc(c).split("\n").map((l) => (/^\s*(#|\/\/)(?!!)/.test(l) ? `<span class="cm">${l}</span>` : l)).join("\n");

export function markdown(md, R = "./") {
  const out = [], L = md.replace(/\r/g, "").split("\n");
  for (let i = 0; i < L.length; i++) {
    const l = L[i];
    if (!l.trim()) continue;
    let m;
    if (l.startsWith("```")) { const c = []; while (!L[++i].startsWith("```")) c.push(L[i]); out.push(`<div class="code"><pre tabindex="0"><code>${shade(c.join("\n"))}</code></pre><button class="ib" data-copy aria-label="Copy code">${icons.copy}</button></div>`); }
    else if ((m = l.match(/^(#{2,3}) (.*)/))) out.push(`<h${m[1].length} id="${slug(m[2])}">${inline(m[2], R)}</h${m[1].length}>`);
    else if (l.startsWith("|")) {
      const rows = []; for (; i < L.length && L[i].startsWith("|"); i++) rows.push(L[i].replace(/\\\|/g, "\u0002").split("|").slice(1, -1).map((c) => inline(c.trim().replace(/\u0002/g, "\\|"), R))); i--;
      out.push(`<div class="tw"><table><thead><tr>${rows[0].map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
    } else if ((m = l.match(/^(- |\d+\. )/))) {
      const tag = m[1] === "- " ? "ul" : "ol", re = tag === "ul" ? /^- / : /^\d+\. /, it = []; for (; i < L.length && re.test(L[i]); i++) it.push(inline(L[i].replace(re, ""), R)); i--;
      out.push(`<${tag}>${it.map((x) => `<li>${x}</li>`).join("")}</${tag}>`);
    } else { const p = [l]; while (L[i + 1]?.trim() && !/^(#|\||- |\d+\. |```)/.test(L[i + 1])) p.push(L[++i]); out.push(`<p>${inline(p.join(" "), R)}</p>`); }
  }
  return out.join("\n");
}

const nice = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function postPages(posts) {
  const list = { path: "blog/index", kind: "blog", title: "Blog: short, practical posts about commands", short: "Blog", og: "blog",
    desc: "Undo a commit, free a port, replace wmic, read a punch card. Short posts about terminal commands and getting the most out of Command Deck.",
    ld: [{ "@type": "Blog", name: SITE.name + " blog", url: SITE.url + "/blog/", author: { "@id": personLd["@id"] }, blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${SITE.url}/blog/${p.slug}`, datePublished: p.date })) }],
    body: ({ L }) => `<div class="wrap"><div class="paper wide" data-print><h1>Printouts</h1><p class="lede">Short posts about commands, and about this site. Each one starts with the answer.</p><h2 class="sr">All posts</h2><div class="posts">${posts.map((p) => postRow(p, L)).join("")}</div><p style="margin-top:26px"><a href="../feed.xml">Follow by RSS</a></p></div></div>` };
  return [list, ...posts.map((p, n) => {
    const heads = [...p.body.matchAll(/^## (.*)$/gm)].map((m) => m[1]), t = toolById[p.tool], next = posts.filter((q) => q !== p && q.tool === p.tool).concat(posts.slice(n + 1), posts).filter((q, k, a) => q !== p && a.indexOf(q) === k).slice(0, 3);
    return { path: "blog/" + p.slug, kind: "post", title: p.title, short: p.title, og: "blog-" + p.slug, desc: p.desc, article: { date: p.date, updated: p.updated }, crumbs: [["Blog", "/blog/"], [p.title, "/blog/" + p.slug]],
      ld: [{ "@type": "BlogPosting", headline: p.title, description: p.desc, abstract: p.answer, url: `${SITE.url}/blog/${p.slug}`, mainEntityOfPage: `${SITE.url}/blog/${p.slug}`, image: `${SITE.url}/og/blog-${p.slug}.png`, datePublished: p.date, dateModified: p.updated, author: { "@id": personLd["@id"] }, publisher: { "@id": personLd["@id"] }, inLanguage: "en", wordCount: p.body.split(/\s+/).length }],
      body: ({ R, L }) => `<div class="wrap"><article class="paper" data-print><h1>${esc(p.title)}</h1><p class="by">By <a href="${L("developer")}">${AUTHOR.name}</a><span>${nice(p.date)}</span>${p.updated !== p.date ? `<span>Updated ${nice(p.updated)}</span>` : ""}<span>${p.mins} minute read</span><button class="chip" data-share>${icons.share}Share</button></p><p class="answer"><b>Short answer</b>${esc(p.answer)}</p>${heads.length > 3 ? `<nav class="toc" aria-label="On this page" style="margin-top:28px">${heads.map((h) => `<a href="#${slug(h)}">${esc(h)}</a>`).join("")}</nav>` : ""}<div class="prose">${markdown(p.body, R)}</div>${t ? `<div class="cta" style="margin-top:44px"><a class="btn" href="${L(t.page)}">Open the ${t.label} deck</a></div>` : ""}</article><section style="max-width:860px;margin:56px auto 0"><h2>Read next</h2><div class="posts">${next.map((q) => postRow(q, L)).join("")}</div></section><section style="max-width:860px;margin:48px auto 0"><div class="devstrip"><div><h2>Written by ${AUTHOR.name}</h2><p>Frontend developer and designer in Kathmandu, and the person who built Command Deck.</p></div><a class="btn ghost" href="${L("developer")}">About the developer</a></div></section></div>` };
  })];
}
