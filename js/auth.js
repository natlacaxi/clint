/* =====================================================================
   Écran d'accès
   ===================================================================== */
const cells = $$(".cell");
let mode = "login";
const getCode = () => cells.map((c) => c.value).join("");
const refreshAuth = () => { $("#authBtn").disabled = getCode().length !== 6; };
const clearCells = () => { cells.forEach((c) => c.value = ""); refreshAuth(); cells[0].focus(); };
const setMsg = (t) => { $("#authMsg").textContent = t || ""; };
const shake = () => { const e = $("#cells"); e.classList.remove("shake"); void e.offsetWidth; e.classList.add("shake"); };

function setMode(m){
  mode = m;
  $("#tab-login").setAttribute("aria-selected", m === "login");
  $("#tab-create").setAttribute("aria-selected", m === "create");
  $("#authBtn").textContent = m === "login" ? T("Se connecter") : T("Créer mon compte");
  $("#genBtn").hidden = m !== "create";
  $("#lead").textContent = m === "login" ? "Entre ton code à 6 chiffres pour retrouver tes notes." : "Choisis un code à 6 chiffres. Ce sera ta seule clé d'accès, note-le bien.";
  $("#fine").textContent = m === "login" ? "Sur cet appareil, la connexion est mémorisée." : "Si quelqu'un connaît ton code, il peut lire tes notes.";
  cells.forEach((c) => c.type = m === "login" ? "password" : "text");
  setMsg(""); clearCells();
}
cells.forEach((c, i) => {
  c.addEventListener("input", () => { c.value = c.value.replace(/\D/g, "").slice(-1); if (c.value && i < 5) cells[i + 1].focus(); setMsg(""); refreshAuth(); });
  c.addEventListener("keydown", (e) => {
    if (e.key === "Backspace" && !c.value && i > 0){ cells[i - 1].value = ""; cells[i - 1].focus(); refreshAuth(); }
    else if (e.key === "ArrowLeft" && i > 0) cells[i - 1].focus();
    else if (e.key === "ArrowRight" && i < 5) cells[i + 1].focus();
    else if (e.key === "Enter" && getCode().length === 6) submitAuth();
  });
  c.addEventListener("paste", (e) => {
    const d = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 6);
    if (!d) return; e.preventDefault();
    [...d].forEach((ch, k) => cells[k].value = ch);
    cells[Math.min(d.length, 5)].focus(); refreshAuth();
  });
});
$("#tab-login").onclick = () => setMode("login");
$("#tab-create").onclick = () => setMode("create");
$("#genBtn").onclick = () => {
  const n = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, "0");
  [...n].forEach((ch, k) => cells[k].value = ch); refreshAuth(); setMsg("");
};
$("#authBtn").onclick = submitAuth;

async function submitAuth(){
  const code = getCode(); if (code.length !== 6) return;
  const btn = $("#authBtn"); btn.disabled = true; setMsg("");
  try {
    const h = await hashCode(code);
    try { await claim(h); } catch (e) { if (/PERMISSION/i.test((e.code || "") + (e.message || ""))){ setMsg("Patiente quelques secondes avant de réessayer."); shake(); btn.disabled = false; return; } }
    const snap = await get(ref(db, `${rootOf(h)}/meta`));
    if (mode === "login"){
      if (!snap.exists()){ setMsg("Aucun compte avec ce code."); shake(); btn.disabled = false; return; }
    } else {
      if (snap.exists()){ setMsg("Ce code est déjà utilisé. Choisis-en un autre."); shake(); btn.disabled = false; return; }
      const now = Date.now(), cid = push(ref(db, `${rootOf(h)}/convs`)).key;
      await update(ref(db, rootOf(h)), {
        meta: { createdAt: now },
        [`convs/${cid}`]: { title: "Bienvenue sur Talco", body: "Écris ici comme dans Notes.\n\n☐ Touche le bouton liste à cocher\n• ou la liste à puces\n1. ou la liste numérotée\n\nTout s'enregistre automatiquement.", folder: "Notes", createdAt: now, updatedAt: now, pinned: true }
      });
    }
    localStorage.setItem(STORE, JSON.stringify({ code, h }));
    enterApp(code, h);
  } catch (err){
    console.error(err);
    setMsg(navigator.onLine ? "Connexion impossible. Vérifie les règles de la base de données." : "Pas de connexion internet.");
    btn.disabled = false;
  }
}

