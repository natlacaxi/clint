/* ---------- Compte ---------- */
function accountSheet(){
  openSheet(T("Mon compte"), (b, close) => {
    b.append(el("p", "sh-p", "Ce code donne accès à toutes tes notes. Garde-le : il est impossible de le retrouver."));
    const box = el("div", "codebox"), code = el("span", "", "••••••"), eye = el("button", "circle-btn sm"); eye.type = "button"; eye.innerHTML = ico("eye"); eye.setAttribute("aria-label", "Afficher le code");
    let shown = false; eye.onclick = () => { shown = !shown; code.textContent = shown ? session.code : "••••••"; };
    box.append(code, eye); b.append(box);
    const l = el("div", "sh-list");
    l.append(shItem(T("Réglages"), "gear", () => { close(); settingsSheet(); }));
    const sw = el("label", "sh-item"), cb = el("input"); cb.type = "checkbox"; cb.className = "swc"; cb.checked = isOnline();
    cb.onchange = () => { localStorage.setItem("talco.online", cb.checked ? "1" : "0"); applyOnline(); toast(cb.checked ? "En ligne : synchronisation avec le serveur" : "Hors ligne : enregistré sur l'appareil"); };
    sw.append(el("span", "", "En ligne (enregistrement sur le serveur)"), cb); l.append(sw);
    l.append(shItem("Enregistrer et synchroniser maintenant", "sync", async () => { close(); await manualSave(); toast(lastError ? "Échec de la synchronisation" : "Tout est synchronisé"); }));
    if (!isStandalone()) l.append(shItem(T("Installer l'application"), "download", () => { close(); doInstall(); }));
    l.append(shItem(T("Se déconnecter"), "logout", () => { close(); leaveApp(); }, { danger: true }));
    b.append(l);
    const ok = el("button", "sh-btn", T("Fermer")); ok.onclick = close; const w = el("div", "sh-btns"); w.append(ok); b.append(w);
  });
}

