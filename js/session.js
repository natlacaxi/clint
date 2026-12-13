/* =====================================================================
   Entrée / sortie
   ===================================================================== */
async function enterApp(code, h){ try { await claim(h); } catch (e) { console.error(e); } enterApp0(code, h); }
function enterApp0(code, h){
  session = { code, h }; data = { convs: {}, msgs: {}, folders: {} }; currentCid = null; firstSnap = true; lastError = false;
  selecting = false; selected.clear(); query = ""; folderFilter = null; $("#search").value = "";
  try { Object.assign(pending, JSON.parse(localStorage.getItem(OB()) || "{}")); } catch {}
  $("#auth").hidden = true; appEl.hidden = false; setView("list"); lm = "folders"; paneList.dataset.lm = "folders"; tagFilter = null; editingFolders = false;
  if (settings.start === "notes"){ lm = "notes"; paneList.dataset.lm = "notes"; folderFilter = null; }
  paneList.dataset.sel = "0";
  unsub?.(); offUnsub?.();
  unsub = onValue(ref(db, R()), (snap) => onSnapshot(snap.val()), (err) => { console.error(err); lastError = true; refreshStatus(); toast("Accès refusé par la base de données"); });
  offUnsub = onValue(ref(db, ".info/connected"), (s) => { connected = !!s.val(); refreshStatus(); if (connected){ flushAll(); sendUnsent(); } });
  let cached = false;
  try { const c = JSON.parse(localStorage.getItem("talco.cache." + h) || "null"); if (c){ Object.assign(data, { convs: c.convs || {}, msgs: c.msgs || {}, folders: c.folders || {} }); cached = true; } } catch {}
  loadUnsent(); applyUnsent(); started = false;
  applyOnline(); syncConsent();
  renderAll();
  if (cached) firstStart();
}
function leaveApp(msg){
  vLock(); flushAll();
  unsub?.(); offUnsub?.(); unsub = offUnsub = null;
  localStorage.removeItem(STORE);
  session = null; currentCid = null; data = { convs: {}, msgs: {}, folders: {} };
  for (const k of Object.keys(pending)) delete pending[k];
  appEl.hidden = true; $("#auth").hidden = false; setMode("login"); if (msg) setMsg(msg);
}

let started = false;
function firstStart(){
  started = true;
  const params = new URLSearchParams(location.search);
  if (params.get("new") === "1"){ history.replaceState(null, "", location.pathname); createConv(); }
  else if (isSplit()){ showList(null); const top = visibleConvs()[0]; if (top) openConv(top.id); }
}
let migrating = false;
async function migrateOld(old){
  if (migrating) return; migrating = true;
  const upd = {};
  for (const [id, n] of Object.entries(old)){
    const t = n.updatedAt || Date.now();
    upd[`convs/${id}`] = { title: n.title || "Note importée", folder: "Notes", createdAt: t, updatedAt: t, pinned: !!n.pinned };
    if ((n.body || "").trim()){
      const mid = push(ref(db, `${R()}/msgs/${id}`)).key;
      upd[`msgs/${id}/${mid}`] = { text: n.body, createdAt: t, updatedAt: t };
    }
  }
  upd.notes = null;
  try { await update(ref(db, R()), upd); toast("Anciennes notes importées"); } catch (e) { console.error(e); migrating = false; }
}

function onSnapshot(v){
  if (firstSnap && v === null){ leaveApp("Ce compte n'existe plus."); return; }
  v = v || {};
  data.vault = v.vault || {}; vCacheMeta();
  data.convs = v.convs || {}; data.msgs = v.msgs || {}; data.folders = v.folders || {};
  if (v.settings && !sheetEl.open) applyRemoteSettings(v.settings);
  applyUnsent(); if (firstSnap){ prunePending(); }
  applyPending(); cacheData();
  if (v.notes) migrateOld(v.notes);
  if (currentCid && !data.convs[currentCid]){ currentCid = null; setView("list"); }
  renderAll();
  if (firstSnap){
    firstSnap = false;
    if (Object.keys(pending).length) flushAll();
    if (!started) firstStart();
  }
}

