/* Local server that behaves like the live one: clean addresses, headers and the 404 page.
   node scripts/serve.mjs [--watch] [--port 4173] */
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync, watch } from "node:fs";
import { join, extname, normalize } from "node:path";
import { execFileSync } from "node:child_process";
import { gzipSync } from "node:zlib";

const ROOT = join(import.meta.dirname, ".."), DIST = join(ROOT, "dist");
const arg = (n) => process.argv.indexOf("--" + n), port = arg("port") > 0 ? +process.argv[arg("port") + 1] : 4173;
const build = () => { try { execFileSync(process.execPath, [join(ROOT, "scripts/build.mjs")], { stdio: "inherit" }); } catch { console.error("Build failed. Fix the error and save again."); } };
if (!existsSync(DIST) || arg("watch") > 0) build();
if (arg("watch") > 0) { let t; for (const d of ["src", "content", "public", "commands"]) watch(join(ROOT, d), { recursive: true }, () => { clearTimeout(t); t = setTimeout(build, 200); }); }

const TYPE = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8" };
const csp = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8")).headers[0].headers.find((h) => h.key === "Content-Security-Policy").value;

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname), safe = normalize(path).replace(/^([/\\]?\.\.)+/, "");
  const tries = path.endsWith("/") ? [join(DIST, safe, "index.html")] : [join(DIST, safe), join(DIST, safe + ".html")];
  let f = tries.find((t) => t.startsWith(DIST) && existsSync(t) && statSync(t).isFile()), code = 200;
  if (!f) { f = join(DIST, "404.html"); code = 404; }
  const type = TYPE[extname(f)] || "application/octet-stream", raw = readFileSync(f), zip = /text|json|svg|xml/.test(type) && /gzip/.test(req.headers["accept-encoding"] || "");
  res.writeHead(code, { "content-type": type, "cache-control": "no-cache", "content-security-policy": csp, ...(zip ? { "content-encoding": "gzip" } : {}) });
  res.end(zip ? gzipSync(raw) : raw);
}).listen(port, () => console.log(`http://localhost:${port}`));
