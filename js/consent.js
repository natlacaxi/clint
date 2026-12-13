/* Règles d'utilisation, cookies et données : à accepter la première fois. Refus = accès bloqué (ou modification du choix). */
const CK = "talco.consent.v1", RV = 3;
const RULES = {
fr: [
["1. Qui sommes-nous", "TalcoInterimCloud (TalcoCloud) est édité par GroupeTalco, avec TalcoAdministration, Talco-IT-Networks et Talco ITN-3. Contact : talcoitn@gmail.com."],
["2. Le service", "Un bloc-notes en ligne avec dossiers, étiquettes, synchronisation en temps réel, mode hors ligne et application installable."],
["3. Ton compte et ton code", "L'accès se fait avec un code à 6 chiffres, sans e-mail ni mot de passe. Il est impossible de le retrouver : garde-le secret, car quiconque le connaît peut lire tes notes."],
["4. Notes masquées", "Option activable dans les réglages, protégée par un code de 4 ou 6 chiffres, ou par une double authentification (deux codes à 6 chiffres saisis l'un après l'autre). Leur contenu est chiffré (AES-GCM) sur ton appareil avant l'envoi. Si tu oublies ce code, les notes masquées sont définitivement perdues : nous ne pouvons pas les récupérer. Après 3 erreurs, l'accès est bloqué 30 s, puis 1 min, 5 min, 15 min, 1 h, 5 h et 24 h à chaque nouvelle erreur. Ce compteur de blocage est conservé localement sur ton appareil (localStorage)."],
["5. Données", "Tes notes, dossiers, étiquettes, réglages, langue et choix sur ces règles sont stockés sur Google Firebase (Realtime Database, Europe). Ton code d'accès n'est conservé que sous forme d'empreinte (hash). Nous ne vendons pas tes données, n'affichons pas de publicité et ne faisons aucun profilage."],
["6. Cookies et stockage local", "Nous n'utilisons aucun cookie publicitaire ni de mesure d'audience. Seul le stockage local de ton navigateur (localStorage, cache, service worker), strictement nécessaire, sert à garder ta session, tes réglages, ta langue, ce choix et une copie hors ligne, ainsi que le compteur de blocage des notes masquées. Le chargement de Firebase (Google) peut transmettre ton adresse IP à Google. Un identifiant anonyme Firebase (sans nom ni e-mail) est créé pour limiter les essais de code. Effacer les données du navigateur te déconnecte."],
["7. Utilisation acceptable", "Pas de contenu illégal, pas de tentative d'accéder aux notes d'autrui ni de perturber le service."],
["8. Responsabilité", "Le service est fourni « en l'état », sans garantie de disponibilité. Garde une copie de tes notes importantes."],
["9. Tes droits", "Tu peux demander l'accès, la rectification ou la suppression de tes données à talcoitn@gmail.com."],
["10. Ton choix", "Accepter ces règles est obligatoire à la première utilisation : en cas de refus, l'accès est bloqué tant que tu ne modifies pas ton choix. Tu peux les relire et modifier ton choix à tout moment dans Réglages. Si elles changent, une nouvelle acceptation sera demandée. Version 3 · décembre 2026."]
],
en: [
["1. Who we are", "TalcoInterimCloud (TalcoCloud) is published by GroupeTalco, with TalcoAdministration, Talco-IT-Networks and Talco ITN-3. Contact: talcoitn@gmail.com."],
["2. The service", "An online notepad with folders, tags, real-time sync, offline mode and an installable app."],
["3. Your account and passcode", "Access uses a 6-digit code, with no e-mail or password. It cannot be recovered: keep it secret, since anyone who knows it can read your notes."],
["4. Hidden notes", "Optional feature enabled in settings, protected by a 4- or 6-digit code, or by two-step protection (two 6-digit codes entered one after the other). Their content is encrypted (AES-GCM) on your device before upload. If you forget this code, hidden notes are lost forever: we cannot recover them. After 3 wrong attempts access is blocked for 30 s, then 1 min, 5 min, 15 min, 1 h, 5 h and 24 h for each further error. This lockout counter is kept locally on your device (localStorage)."],
["5. Data", "Your notes, folders, tags, settings, language and your choice on these rules are stored on Google Firebase (Realtime Database, Europe). Your access code is only kept as a hash. We do not sell your data, show ads or profile you."],
["6. Cookies and local storage", "We use no advertising or audience-measurement cookies. Only strictly necessary browser storage (localStorage, cache, service worker) keeps your session, settings, language, this choice and an offline copy and the hidden-notes lockout counter. Loading Firebase (Google) may send your IP address to Google. An anonymous Firebase identifier (no name or e-mail) is created to limit code attempts. Clearing browser data signs you out."],
["7. Acceptable use", "No illegal content, no attempt to access other people's notes or disrupt the service."],
["8. Liability", "The service is provided “as is” with no availability guarantee. Keep a copy of your important notes."],
["9. Your rights", "You may request access, correction or deletion of your data at talcoitn@gmail.com."],
["10. Your choice", "Accepting these rules is required on first use: if you decline, access stays blocked until you change your choice. You can reread them and change your choice at any time in Settings. If they change, you will be asked again. Version 3 · December 2026."]
]};
const cGet = () => { try { return JSON.parse(localStorage.getItem(CK) || "null"); } catch { return null; } };
const cSet = (ok) => { const o = { ok, v: RV, t: Date.now() }; try { localStorage.setItem(CK, JSON.stringify(o)); } catch {} return o; };
function rulesNodes(){ const w = el("div", "rules"); (RULES[LANG] || RULES.en).forEach(([h, p]) => w.append(el("h3", "", h), el("p", "", p))); return w; }
function syncConsent(){ const c = cGet(); if (session && c?.ok) send({ consent: { ok: true, v: c.v, t: c.t } }); }
function needConsent(go){
  const c = cGet(); if (c?.ok && c.v >= RV){ go(); return; }
  document.documentElement.dataset.gate = "1";
  const g = el("div", "gate"); document.body.append(g);
  const btn = (cls, t, fn) => { const b = el("button", "sh-btn " + cls, T(t)); b.type = "button"; b.onclick = fn; return b; };
  const choose = () => {
    const box = el("div", "gbox"), w = el("div", "gbtns");
    w.append(btn("gold", "Accepter et continuer", () => { cSet(true); delete document.documentElement.dataset.gate; g.remove(); go(); }), btn("", "Refuser", () => { cSet(false); blocked(); }));
    box.append(el("h1", "", T("Règles d'utilisation et cookies")), rulesNodes(), w); g.replaceChildren(box);
  };
  const blocked = () => {
    const box = el("div", "gbox gblock");
    box.append(el("h1", "", T("Accès bloqué")), el("p", "sh-p", T("Pour utiliser TalcoCloud, tu dois accepter les règles d'utilisation et les cookies.")), btn("gold", "Modifier mon choix", choose)); g.replaceChildren(box);
  };
  c && c.ok === false ? blocked() : choose();
}
function rulesSheet(){
  openSheet(T("Règles d'utilisation et cookies"), (b, close) => {
    b.append(rulesNodes()); const c = cGet();
    if (c?.ok) b.append(el("p", "sh-p", T("Tu as accepté ces règles") + " · " + new Date(c.t).toLocaleDateString(LOC)));
    const w = el("div", "sh-btns"), ok = el("button", "sh-btn gold", T("Fermer")), rm = el("button", "sh-btn red", T("Retirer mon consentement"));
    ok.onclick = close;
    rm.onclick = async () => { close(); if (await ask(T("Retirer mon consentement"), T("Pour utiliser TalcoCloud, tu dois accepter les règles d'utilisation et les cookies."), T("Retirer mon consentement"), true)){ cSet(false); send({ consent: { ok: false, v: RV, t: Date.now() } }); await settleAll(); location.reload(); } };
    w.append(ok, rm); b.append(w);
  });
}
