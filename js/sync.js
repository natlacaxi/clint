/* =====================================================================
   Synchronisation : enregistrement auto + manuel immédiat
   ===================================================================== */
const OB = () => `talco.outbox.${session.h}`;
function persistOutbox(){ cacheData(); try { Object.keys(pending).length ? localStorage.setItem(OB(), JSON.stringify(pending)) : localStorage.removeItem(OB()); } catch {} }
function applyPending(){
  for (const e of Object.values(pending)){
    const p = e.path.split("/");
    if (p[0] === "msgs" && data.msgs[p[1]]?.[p[2]]) Object.assign(data.msgs[p[1]][p[2]], e.data);
    if (p[0] === "convs" && data.convs[p[1]]) Object.assign(data.convs[p[1]], e.data);
  }
}
function prunePending(){
  for (const [k, e] of Object.entries(pending)){
    const p = e.path.split("/");
    const ok = p[0] === "msgs" ? !!data.msgs[p[1]]?.[p[2]] : !!data.convs[p[1]];
    if (!ok) delete pending[k];
  }
}
function track(p){
  inflight++; refreshStatus();
  const w = p.then(() => { lastError = false; }).catch((e) => { console.error(e); lastError = true; }).finally(() => { inflight--; writes.delete(w); refreshStatus(); });
  writes.add(w); return w;
}
function refreshStatus(){
  const busy = inflight > 0 || Object.keys(pending).length > 0;
  let s = "saved", t = T("Synchronisé");
  if (lastError){ s = "error"; t = T("Erreur de synchronisation"); }
  else if (!connected){ s = "offline"; t = busy ? T("Hors ligne · en attente") : T("Hors ligne"); }
  else if (busy){ s = "saving"; t = T("Enregistrement…"); }
  $("#syncDot").dataset.s = s; $("#convSub").dataset.s = s;
  $("#convSubTxt").textContent = t;
}
function scheduleSave(){ clearTimeout(saveTimer); saveTimer = setTimeout(flushAll, 60); }
function flushAll(){
  clearTimeout(saveTimer);
  const entries = Object.entries(pending);
  if (!entries.length || !session || !connected) return Promise.resolve();
  const now = Date.now(), upd = {};
  for (const [, e] of entries){
    for (const [f, v] of Object.entries(e.data)) upd[`${e.path}/${f}`] = v;
    upd[`${e.path}/updatedAt`] = now;
  }
  return track(update(ref(db, R()), upd).then(() => {
    for (const [k, e] of entries){ if (pending[k] === e) delete pending[k]; }
    persistOutbox();
  }));
}
async function settleAll(){ await flushAll(); await Promise.race([Promise.allSettled([...writes]), new Promise((r) => setTimeout(r, connected ? 15000 : 300))]); }
const isOnline = () => localStorage.getItem("talco.online") !== "0";
function applyOnline(){ try { isOnline() ? goOnline(db) : goOffline(db); } catch {} }
function cacheData(){ try { if (session) localStorage.setItem("talco.cache." + session.h, JSON.stringify({ convs: data.convs, msgs: data.msgs, folders: data.folders })); } catch {} }
let unsent = {}, cacheT = 0;
const UN = () => `talco.unsent.${session.h}`;
const scheduleCache = () => { clearTimeout(cacheT); cacheT = setTimeout(cacheData, 250); };
function loadUnsent(){ try { unsent = JSON.parse(localStorage.getItem(UN()) || "{}"); } catch { unsent = {}; } }
function saveUnsent(){ try { Object.keys(unsent).length ? localStorage.setItem(UN(), JSON.stringify(unsent)) : localStorage.removeItem(UN()); } catch {} }
function send(upd){
  Object.assign(unsent, upd); saveUnsent();
  return track(update(ref(db, R()), upd).then(() => { for (const k in upd) if (unsent[k] === upd[k]) delete unsent[k]; saveUnsent(); }));
}
function sendUnsent(){ if (session && connected && Object.keys(unsent).length) send({ ...unsent }); }
function applyUnsent(){
  for (const [k, v] of Object.entries(unsent)){
    const p = k.split("/"); let o = data;
    for (const x of p.slice(0, -1)){ if (v === null && !o[x]) { o = null; break; } o = o[x] = o[x] || {}; }
    if (!o) continue; v === null ? delete o[p.at(-1)] : (o[p.at(-1)] = v);
  }
}
function queueMsg(cid, mid, text){
  pending[`m:${cid}/${mid}`] = { path: `msgs/${cid}/${mid}`, data: { text } };
  if (data.msgs[cid]?.[mid]) data.msgs[cid][mid].text = text;
  persistOutbox(); scheduleSave(); scheduleListRender(); refreshStatus();
}
function queueTitle(cid, title){
  pending[`t:${cid}`] = { path: `convs/${cid}`, data: { title } };
  if (data.convs[cid]) data.convs[cid].title = title;
  persistOutbox(); scheduleSave(); scheduleListRender(); refreshStatus();
}
async function manualSave(){
  if (!session) return;
  const btn = $("#saveBtn"); if (currentCid) saveBody();
  await settleAll();
  if (lastError){ toast("Échec de l'enregistrement"); return; }
  btn.dataset.state = "done"; $("#saveTxt").textContent = connected ? T("Enregistré") : "En attente";
  setTimeout(() => { btn.dataset.state = ""; $("#saveTxt").textContent = T("Enregistrer"); }, 1600);
}
addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s"){ e.preventDefault(); if (session) manualSave(); }
  if (e.key === "Escape" && selecting && !sheetEl.open) exitSelect();
});
addEventListener("pagehide", () => { flushAll(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) flushAll(); });
addEventListener("online", refreshStatus); addEventListener("offline", refreshStatus);

