/* Runs before first paint: theme, desk and motion preferences, so nothing flashes. */
(function () {
  var h = document.documentElement, s = {};
  h.classList.add("js");
  try {
    s = JSON.parse(localStorage.getItem("cd.set") || "null");
    if (!s) {
      var old = JSON.parse(localStorage.getItem("cd.deck.settings") || "{}");
      s = { theme: { daylight: "day", graphite: "graphite", night: "night", nightshift: "night" }[old.theme] || "auto" };
    }
    if (sessionStorage.getItem("cd.seen")) h.classList.add("seen");
  } catch (e) { s = {}; }
  var t = s.theme || "auto";
  if (t === "auto") t = matchMedia("(prefers-color-scheme:dark)").matches ? "night" : "day";
  h.dataset.theme = t;
  if (s.desk) h.dataset.desk = s.desk;
  if (s.calm) h.classList.add("calm");
  if (s.desk === "photo") try {
    var p = localStorage.getItem("cd.photo");
    if (p) { h.style.setProperty("--photo", 'url("' + p + '")'); h.style.setProperty("--veil", (s.veil || 60) + "%"); }
  } catch (e) { /* storage blocked */ }
  /* Old addresses used hashes. Send them to the real pages. */
  var m = { git: "git-commands", mac: "macos-commands", linux: "linux-commands", windows: "windows-commands", pnpm: "pnpm-commands", npm: "npm-packages", vscode: "vscode-shortcuts", nextjs: "nextjs-commands", davinci: "davinci-resolve-shortcuts", articles: "blog/", api: "api" };
  var k = location.hash.slice(1), x = location.protocol === "file:" ? ".html" : "";
  if (h.dataset.page === "index" && k) {
    if (m[k]) location.replace(h.dataset.root + (k === "articles" && x ? "blog/index" + x : m[k] + (k === "articles" ? "" : x)));
    else if (k.indexOf("article/") === 0 && /^[a-z0-9-]+$/.test(k.slice(8))) location.replace(h.dataset.root + "blog/" + k.slice(8) + x);
  }
})();
