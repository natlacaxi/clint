/* =====================================================================
   Installation (PWA)
   ===================================================================== */
let deferredPrompt = null;
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
function updateInstallUI(){ $$("[data-install]").forEach((b) => { b.hidden = isStandalone(); }); }
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredPrompt = e; updateInstallUI(); });
addEventListener("appinstalled", () => { deferredPrompt = null; updateInstallUI(); toast("Application installée"); });
$$("[data-install]").forEach((b) => b.addEventListener("click", doInstall));
async function doInstall(){
  if (deferredPrompt){
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch {}
    deferredPrompt = null; updateInstallUI(); return;
  }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  openSheet("Installer TalcoCloud", (b, close) => {
    b.append(el("p", "sh-p", ios
      ? "Touche le bouton Partager (le carré avec une flèche vers le haut), puis « Sur l'écran d'accueil »."
      : "Ouvre le menu de ton navigateur (⋮ ou ⋯), puis choisis « Installer l'application » ou « Ajouter à l'écran d'accueil ». Sur ordinateur, l'icône d'installation se trouve aussi dans la barre d'adresse."));
    const w = el("div", "sh-btns"); const ok = el("button", "sh-btn gold", "Compris"); ok.onclick = close; w.append(ok); b.append(w);
  });
}
updateInstallUI();

