/* Notes masquées : code 4/6 chiffres, contenu chiffré AES-GCM (clé dérivée du code, PBKDF2), verrouillage progressif.
   Tout est stocké dans Firebase (vault/meta, convs/<id>/enc) ; blocage progressif en localStorage en base64. */
const LKS = [0, 0, 0, 30, 60, 300, 900, 3600, 18000, 86400];
const b64 = (a) => { a = new Uint8Array(a); let s = ""; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
let vkey = null, vault = {}, vlist = false, vT = {}, vHid = 0;
const vm = () => { if (data.vault?.meta) return data.vault.meta; try { return JSON.parse(localStorage.getItem("talco.vmeta." + session.h) || "null"); } catch { return null; } };
const vOn = () => !!(session && vm()?.on);
function vCacheMeta(){ try { const m = data.vault?.meta, k = "talco.vmeta." + session.h; m ? localStorage.setItem(k, JSON.stringify(m)) : localStorage.removeItem(k); } catch {} }
const lkGet = () => { try { const a = JSON.parse(localStorage.getItem("talco.vlock." + session.h) || "{}"); return { n: a.n || 0, until: a.until || 0 }; } catch { return { n: 0, until: 0 }; } };
const lkSet = (o) => { try { localStorage.setItem("talco.vlock." + session.h, JSON.stringify(o)); } catch {} };

async function kdf(pin, salt){
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode("talco-vault:" + pin), "PBKDF2", false, ["deriveBits"]);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: unb64(salt), iterations: 150000 }, k, 512));
  return { chk: b64(bits.slice(0, 32)), key: await crypto.subtle.importKey("raw", bits.slice(32), "AES-GCM", false, ["encrypt", "decrypt"]) };
}
async function enc(o, key = vkey){ const iv = crypto.getRandomValues(new Uint8Array(12)); return { iv: b64(iv), d: b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(o)))) }; }
async function dec(c){ return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(c.iv) }, vkey, unb64(c.d)))); }

/* ---------- Digicode tactile (clavier aussi) ---------- */
function pinPad({ title, len, until = 0, check, msg = "", pre: pre0 = "" }){
  return new Promise((res) => {
    const o = el("div", "vlay"); o.setAttribute("role", "dialog"); o.setAttribute("aria-label", title);
    o.innerHTML = '<div class="vbox"><h2></h2><div class="vdots"></div><p class="verr" role="alert"></p><div class="vkeys"></div><div class="vbar"><button type="button" class="vcancel"></button></div></div>';
    o.querySelector("h2").textContent = title;
    const dots = o.querySelector(".vdots"), err = o.querySelector(".verr"), keys = o.querySelector(".vkeys"), cb = o.querySelector(".vcancel");
    for (let i = 0; i < len; i++) dots.append(el("i"));
    let pin = "", busy = false, tm = 0, pre = pre0;
    const paint = () => [...dots.children].forEach((d, i) => d.classList.toggle("on", i < pin.length));
    const wait = (u) => {
      clearInterval(tm);
      const tick = () => {
        const s = Math.ceil((u - Date.now()) / 1000);
        if (s <= 0){ clearInterval(tm); err.textContent = ""; busy = false; keys.classList.remove("off"); return; }
        busy = true; keys.classList.add("off");
        err.textContent = (pre ? pre + " · " : "") + T("Trop d'essais. Réessaie dans") + " " + (s >= 3600 ? Math.floor(s / 3600) + " h " + String(Math.floor(s % 3600 / 60)).padStart(2, "0") + " min" : Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"));
      };
      tick(); tm = setInterval(tick, 1000);
    };
    const done = (v) => { clearInterval(tm); document.removeEventListener("keydown", kd, true); o.classList.add("out"); setTimeout(() => o.remove(), 220); res(v); };
    const press = async (d) => {
      if (busy || pin.length >= len) return;
      pin += d; paint(); navigator.vibrate?.(5);
      if (pin.length < len) return;
      busy = true; const r = await check(pin);
      if (r.ok){ done(pin); return; }
      dots.classList.remove("shake"); void dots.offsetWidth; dots.classList.add("shake"); navigator.vibrate?.(60);
      err.textContent = r.msg || ""; pre = r.pre || ""; pin = ""; setTimeout(paint, 280); busy = false; if (r.until) wait(r.until);
    };
    const back = () => { if (!busy && pin){ pin = pin.slice(0, -1); paint(); } };
    function kd(e){ if (/^\d$/.test(e.key)) press(e.key); else if (e.key === "Backspace") back(); else if (e.key === "Escape") done(null); else return; e.preventDefault(); e.stopPropagation(); }
    document.addEventListener("keydown", kd, true);
    const L = { 2: "ABC", 3: "DEF", 4: "GHI", 5: "JKL", 6: "MNO", 7: "PQRS", 8: "TUV", 9: "WXYZ" };
    [1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].forEach((d) => {
      const b = el("button", "vk" + (d === "" ? " ghost" : d === "⌫" ? " del" : "")); b.type = "button";
      if (d === "⌫"){ b.textContent = d; b.setAttribute("aria-label", "Backspace"); b.onclick = back; }
      else if (d !== ""){ b.innerHTML = `${d}<small>${L[d] || ""}</small>`; b.onclick = () => press(String(d)); }
      keys.append(b);
    });
    cb.textContent = T("Annuler"); cb.onclick = () => done(null);
    document.body.append(o);
    if (msg) err.textContent = msg;
    if (until > Date.now()) wait(until);
  });
}
async function checkPin(pin, step = 1, p1 = ""){
  const L = lkGet(); if (L.until > Date.now()) return { ok: false, until: L.until };
  const m = vm(), two = step === 2, k = await kdf(pin, two ? m.salt2 : m.salt);
  if (k.chk === (two ? m.chk2 : m.chk)){
    if (m.dbl && !two) return { ok: true };
    lkSet({ n: 0, until: 0 });
    return { ok: true, key: m.dbl ? (await kdf(p1 + "|" + pin, m.salt)).key : k.key };
  }
  const n = L.n + 1, s = LKS[Math.min(n, 9)], until = s ? Date.now() + s * 1000 : 0, base = T(two ? "Deuxième code incorrect" : "Code incorrect");
  lkSet({ n, until });
  return until ? { ok: false, until, pre: base } : { ok: false, msg: base + " · " + (3 - n) + " " + T("essais restants") };
}
function vLoad(ms){ return new Promise((r) => { const o = el("div", "vlay"); o.innerHTML = '<div class="vbox"><div class="vspin"></div><p class="vsub"></p></div>'; o.querySelector(".vsub").textContent = T("Vérification…"); document.body.append(o); setTimeout(() => { o.remove(); r(); }, ms); }); }
const noCrypto = () => { if (window.crypto?.subtle) return false; toast("Navigateur non compatible (HTTPS requis)"); return true; };
const blankNote = () => ({ title: "", body: "", html: "", folder: "Notes", tags: {}, pinned: false });
async function checkBoth(p1, p2){
  const L = lkGet(), m = vm(), base = T("Un ou plusieurs codes erronés");
  if (L.until > Date.now()) return { ok: false, until: L.until, pre: base };
  let ok, key = null;
  if (m.salt2){ ok = (await kdf(p1, m.salt)).chk === m.chk && (await kdf(p2, m.salt2)).chk === m.chk2; if (ok) key = (await kdf(p1 + "|" + p2, m.salt)).key; }
  else { const k = await kdf(p1 + "|" + p2, m.salt); ok = k.chk === m.chk; key = k.key; }
  if (ok){ lkSet({ n: 0, until: 0 }); return { ok: true, key }; }
  const n = L.n + 1, sec = LKS[Math.min(n, 9)], until = sec ? Date.now() + sec * 1000 : 0; lkSet({ n, until });
  return until ? { ok: false, until, pre: base } : { ok: false, msg: base + " · " + (3 - n) + " " + T("essais restants") };
}
async function vUnlock(){
  if (!vOn() || noCrypto()) return false;
  const m = vm(); let key = null;
  if (!m.dbl){
    const a = await pinPad({ title: T("Saisis ton code"), len: m.len, until: lkGet().until, check: async (p) => { const r = await checkPin(p, 1); if (r.ok) key = r.key; return r; } });
    if (!a) return false;
  } else {
    /* double authentification : l'erreur n'est annoncée qu'après les deux codes */
    let msg = "", pre = "";
    for (;;){
      let p1 = "";
      const a = await pinPad({ title: T("Premier code"), len: 6, until: lkGet().until, msg, pre, check: async (p) => { const L = lkGet(); if (L.until > Date.now()) return { ok: false, until: L.until, pre }; p1 = p; return { ok: true }; } });
      if (!a) return false;
      await vLoad(1000);
      const c = await pinPad({ title: T("Deuxième code"), len: 6, check: async () => ({ ok: true }) });
      if (!c) return false;
      const r = await checkBoth(p1, c);
      if (r.ok){ key = r.key; break; }
      msg = r.msg || ""; pre = r.pre || "";
    }
  }
  vkey = key; vault = {};
  for (const [id, c] of Object.entries(data.convs)){ if (!c.hidden) continue; try { vault[id] = c.enc ? await dec(c.enc) : blankNote(); } catch (e) { console.error(e); } }
  return true;
}
async function vOpen(){ if (await vUnlock()){ vlist = true; showList(null, null, true); } }
function vLock(){
  if (!vkey && !vlist) return;
  for (const id of Object.keys(vT)){ clearTimeout(vT[id]); vaultSave(id); } vT = {};
  const open = currentCid && data.convs[currentCid]?.hidden;
  vkey = null; vault = {}; vlist = false;
  if (open){ currentCid = null; nTitle.value = ""; nBody.innerHTML = ""; setView("list"); }
  renderAll();
}
function vaultPatch(cid, p){
  if (!vkey || !vault[cid]) return;
  Object.assign(vault[cid], p); data.convs[cid].updatedAt = Date.now();
  clearTimeout(vT[cid]); vT[cid] = setTimeout(() => { delete vT[cid]; vaultSave(cid); }, 400); scheduleListRender();
}
async function vaultSave(cid){
  if (!vkey || !vault[cid] || !data.convs[cid]) return;
  const e = await enc(vault[cid]), now = Date.now();
  if (!data.convs[cid]) return; data.convs[cid].enc = e;
  send({ [`convs/${cid}/enc`]: e, [`convs/${cid}/updatedAt`]: now });
}
async function hideConvs(ids){
  if (!vOn() || !ids.length) return;
  const was = !!vkey; if (!was && !(await vUnlock())) return;
  flushAll(); const upd = {}, now = Date.now();
  for (const id of ids){
    const c = data.convs[id]; if (!c || c.hidden) continue;
    const i = convInfo(id), p = { title: i.title, body: i.body, html: i.html ?? null, folder: i.folder, tags: c.tags || {}, pinned: i.pinned };
    const nc = { hidden: true, enc: await enc(p), createdAt: c.createdAt || now, updatedAt: now };
    vault[id] = p; data.convs[id] = nc; upd[`convs/${id}`] = nc; upd[`msgs/${id}`] = null; delete data.msgs[id];
    for (const k of Object.keys(pending)) if (k.startsWith(`m:${id}/`) || k === `t:${id}`) delete pending[k];
  }
  persistOutbox();
  if (ids.includes(currentCid)){ currentCid = null; setView("list"); }
  send(upd); toast(T("Note masquée")); if (selecting) exitSelect();
  if (!was && !vlist) vLock(); else renderAll();
}
function unhideConvs(ids){
  if (!vkey) return; const upd = {}, now = Date.now();
  for (const id of ids){
    const c = data.convs[id], p = vault[id]; if (!c?.hidden || !p) continue;
    const nc = { title: p.title || "", body: p.body || "", folder: p.folder || "Notes", pinned: !!p.pinned, createdAt: c.createdAt || now, updatedAt: now };
    if (p.html != null) nc.html = p.html; if (p.tags && Object.keys(p.tags).length) nc.tags = p.tags;
    data.convs[id] = nc; upd[`convs/${id}`] = nc; delete vault[id];
  }
  if (ids.includes(currentCid)){ currentCid = null; nTitle.value = ""; nBody.innerHTML = ""; setView("list"); }
  send(upd); toast(T("Notes affichées")); if (selecting) exitSelect(); else renderAll();
}
function vBar(n){
  const b = $("#hideBtn"); if (!b) return;
  b.hidden = !vOn(); b.disabled = n === 0; const l = vlist ? T("Ne plus masquer") : T("Masquer la note"); b.setAttribute("aria-label", l); b.title = l;
  if (vlist){ $("#moveBtn").disabled = true; $("#tagBtn").disabled = true; }
}
$("#hideBtn").onclick = () => vlist ? unhideConvs([...selected]) : hideConvs([...selected]);

/* ---------- Activation / changement / désactivation (réglages) ---------- */
async function newCode(len, dbl){
  if (dbl) len = 6;
  const two = async (t1, n) => { const a = await pinPad({ title: T(t1), len: n, check: async () => ({ ok: true }) }); if (!a) return null; return pinPad({ title: T("Confirme ton code"), len: n, check: async (p) => p === a ? { ok: true } : { ok: false, msg: T("Les codes ne correspondent pas") } }); };
  const p1 = await two(dbl ? "Premier code" : "Crée ton code", len); if (!p1) return null;
  let p2 = ""; if (dbl){ await vLoad(1000); p2 = await two("Deuxième code", 6); if (!p2) return null; }
  const salt = b64(crypto.getRandomValues(new Uint8Array(16))), k = await kdf(dbl ? p1 + "|" + p2 : p1, salt);
  return { len, dbl: !!dbl, salt, chk: k.chk, key: k.key };
}
const metaOf = (n) => { const m = { on: true, len: n.len, dbl: n.dbl, salt: n.salt, chk: n.chk, at: Date.now() }; return m; };
function vSetup(){
  if (noCrypto()) return;
  openSheet(T("Notes masquées"), (b, close) => {
    b.append(el("p", "sh-p", T("Si tu oublies ce code, tes notes masquées sont définitivement perdues. Elles sont chiffrées avec lui : personne ne peut les récupérer, pas même nous.")), el("p", "sh-p", T("Longueur du code")));
    let len = 4, dbl = false; const ch = el("div", "chips");
    [4, 6].forEach((n) => { const c = el("button", "chip", n + " " + T("chiffres")); c.type = "button"; c.setAttribute("aria-pressed", n === len); c.onclick = () => { len = n; [...ch.children].forEach((x) => x.setAttribute("aria-pressed", x === c)); }; ch.append(c); });
    const dc = el("button", "chip", T("Double authentification") + " · 2 × 6"); dc.type = "button"; dc.setAttribute("aria-pressed", false); dc.onclick = () => { dbl = !dbl; dc.setAttribute("aria-pressed", dbl); }; ch.append(dc);
    b.append(ch);
    const w = el("div", "sh-btns"), ok = el("button", "sh-btn gold", T("J'ai compris, continuer")), no = el("button", "sh-btn", T("Annuler"));
    ok.onclick = async () => {
      close(); const n = await newCode(len, dbl); if (!n) return;
      const meta = metaOf(n); data.vault = data.vault || {}; data.vault.meta = meta; vCacheMeta(); lkSet({ n: 0, until: 0 }); send({ "vault/meta": meta }); renderAll(); toast(T("Notes masquées"));
    };
    no.onclick = close; w.append(ok, no); b.append(w);
  });
}
async function vChange(dbl){
  if (!(await vUnlock())) return; const m = vm(), n = await newCode(m.len, dbl);
  if (!n){ vLock(); return; }
  const upd = {};
  for (const id of Object.keys(vault)){ const e = await enc(vault[id], n.key); upd[`convs/${id}/enc`] = e; data.convs[id].enc = e; }
  const meta = metaOf(n); upd["vault/meta"] = meta; data.vault.meta = meta; vCacheMeta(); send(upd); vLock(); toast(T("Notes masquées"));
}
async function vDisable(){
  if (!(await vUnlock())) return;
  const ids = Object.keys(vault); if (ids.length) unhideConvs(ids);
  data.vault = {}; vCacheMeta(); send({ vault: null }); vLock();
}
function vSettings(l, row, close){
  const on = el("input"); on.type = "checkbox"; on.className = "swc"; on.checked = vOn();
  on.onchange = () => { close(); on.checked ? vSetup() : vDisable(); };
  row(l, T("Activer les notes masquées"), on);
  if (vOn()){
    const d = el("input"); d.type = "checkbox"; d.className = "swc"; d.checked = !!vm().dbl; d.onchange = () => { close(); vChange(d.checked); };
    row(l, T("Double authentification") + " (2 × 6)", d);
    l.append(shItem(T("Changer le code"), "lock", () => { close(); vChange(!!vm().dbl); }));
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden){ vHid = Date.now(); return; }
  if ((vkey || vlist) && Date.now() - vHid > 30000){ const was = vlist; vLock(); if (was) showFolders(); }
});
