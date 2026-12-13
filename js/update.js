/* Mise à jour forcée : sonde version.json, vide le cache et recharge */
(function(){
  let cur = null;
  async function apply(){
    try { await settleAll(); } catch {}
    try { const ks = await caches.keys(); await Promise.all(ks.map((k) => caches.delete(k))); } catch {}
    try { const r = await navigator.serviceWorker?.getRegistration(); await r?.update(); } catch {}
    location.reload();
  }
  async function check(){
    try {
      const r = await fetch("version.json?t=" + Date.now(), { cache: "no-store" }); if (!r.ok) return;
      const v = (await r.json()).v;
      if (cur === null) cur = v; else if (v !== cur) apply();
    } catch {}
  }
  check(); setInterval(check, 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
  addEventListener("online", check);
})();
