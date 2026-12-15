// Service worker TalcoInterimCloud : réseau d'abord (toujours la dernière version), cache en secours hors ligne
const CACHE = "talco-__V__";
const SHELL = ["./", "./index.html", "./manifest.json", "./icon.svg", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png", "./favicon.ico", "./version.json", "./css/apple.css", "./css/glass.css", "./css/vault.css", "./css/auth.css", "./css/base.css", "./css/buttons.css", "./css/layout.css", "./css/note.css", "./css/sheets.css", "./css/wide.css", "./js/account.js", "./js/auth.js", "./js/bulk.js", "./js/fb.js", "./js/folders.js", "./js/format.js", "./js/list.js", "./js/main.js", "./js/note.js", "./js/noteedit.js", "./js/notehtml.js", "./js/notemenu.js", "./js/pwa.js", "./js/session.js", "./js/settings.js", "./js/settingsui.js", "./js/sheet.js", "./js/state.js", "./js/sync.js", "./js/update.js", "./js/util.js", "./js/side.js", "./js/i18n.js", "./js/vault.js", "./js/consent.js", "./js/export.js"];
const FB = ["https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js", "https://www.gstatic.com/firebasejs/10.14.1/firebase-database-compat.js", "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js", "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-check-compat.js"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled([...SHELL.map((u) => c.add(u)), ...FB.map((u) => fetch(u, { mode: "no-cors" }).then((r) => c.put(u, r)))])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url), same = url.origin === location.origin;
  if (!same && !/gstatic\.com\/firebasejs/.test(url.host + url.pathname)) return;
  if (same && /^\/google[0-9a-f]+\.html$/.test(url.pathname)) return;
  e.respondWith(
    (same ? fetch(req.url, { cache: "no-store" }) : fetch(req))
      .then((res) => { if (res && (res.ok || res.type === "opaque")){ const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); } return res; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || (req.mode === "navigate" ? caches.match("./index.html") : Response.error())))
  );
});
