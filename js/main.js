/* =====================================================================
   Clavier virtuel (mobile) et démarrage
   ===================================================================== */
if (window.visualViewport){
  const upd = () => { document.documentElement.style.setProperty("--vh", visualViewport.height + "px"); if (visualViewport.offsetTop) scrollTo(0, 0); };
  visualViewport.addEventListener("resize", upd); visualViewport.addEventListener("scroll", upd); upd();
}
needConsent(function start(){
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORE) || "null"); } catch {}
  if (saved?.code && saved?.h){ enterApp(saved.code, saved.h); return; }
  $("#auth").hidden = false;
  setMode(localStorage.getItem("talco.seen") ? "login" : "create");
  localStorage.setItem("talco.seen", "1");
});

addEventListener("pagehide", () => { try { cacheData(); flushAll(); } catch {} });
document.addEventListener("visibilitychange", () => { if (document.hidden) { try { cacheData(); flushAll(); } catch {} } });
if ("serviceWorker" in navigator && location.protocol.startsWith("http")){
  const had = !!navigator.serviceWorker.controller; let again = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (had && !again){ again = true; location.reload(); } });
  addEventListener("load", () => navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((r) => { r.update(); setInterval(() => r.update(), 60000); }).catch(() => {}));
}
