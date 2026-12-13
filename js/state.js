/* =====================================================================
   État de l'application
   ===================================================================== */
const SPLIT = "(min-width:900px),(min-width:640px) and (orientation:landscape)";
const isSplit = () => matchMedia(SPLIT).matches;
let session = null, data = { convs: {}, msgs: {}, folders: {} };
let currentCid = null, selecting = false, selected = new Set(), query = "", folderFilter = null;
let connected = true, unsub = null, offUnsub = null, firstSnap = true, lastError = false;
const pending = {}; let saveTimer = null, inflight = 0; const writes = new Set();
const R = () => rootOf(session.h);
const appEl = $("#app"), paneList = $("#paneList");
const setView = (v) => { appEl.dataset.view = v; };

/* ---------- Données dérivées ---------- */
const msgsOf = (cid) => Object.entries(data.msgs[cid] || {}).map(([id, m]) => ({ id, ...m })).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
const frozen = {};
function convInfo(id){
  const c = data.convs[id] || {};
  if (c.hidden){ const p = vault[id] || {}, t = c.updatedAt || c.createdAt || 0; return { id, title: p.title || "", body: p.body || "", html: p.html, folder: p.folder || "Notes", tags: Object.keys(p.tags || {}), pinned: !!p.pinned, createdAt: c.createdAt || 0, at: t, sortAt: frozen[id] ?? t, hidden: true }; }
  const ms = msgsOf(id);
  const body = c.body != null ? c.body : ms.map((m) => m.text || "").join("\n\n");
  const at = Math.max(c.createdAt || 0, c.updatedAt || 0, ...ms.map((m) => m.updatedAt || m.createdAt || 0));
  return { id, title: c.title || "", body, html: c.html, folder: c.folder || "Notes", tags: Object.keys(c.tags || {}), pinned: !!c.pinned, createdAt: c.createdAt || 0, at, sortAt: frozen[id] ?? at };
}
const allConvs = (h) => Object.keys(data.convs).filter((id) => h || !data.convs[id].hidden).map(convInfo);
const folders = () => [...new Set(["Notes", ...Object.values(data.folders || {}).map((f) => f.name), ...allConvs().map((c) => c.folder)])].sort((a, b) => a === "Notes" ? -1 : b === "Notes" ? 1 : a.localeCompare(b, "fr"));
const allTags = () => [...new Set(allConvs().flatMap((c) => c.tags))].sort((a, b) => a.localeCompare(b, "fr"));
function visibleConvs(){
  const q = query.toLowerCase();
  return (vlist ? allConvs(true).filter((c) => c.hidden && vault[c.id]) : allConvs()).filter((c) => {
    if (folderFilter && c.folder !== folderFilter) return false;
    if (tagFilter === "*" ? !c.tags.length : tagFilter && !c.tags.includes(tagFilter)) return false;
    if (!q) return true;
    if (q.startsWith("#")) return c.tags.some((t) => ("#" + t).toLowerCase().includes(q));
    return c.title.toLowerCase().includes(q) || c.body.toLowerCase().includes(q) || c.folder.toLowerCase().includes(q) || c.tags.some((t) => t.toLowerCase().includes(q));
  }).sort(sorter);
}
function queueConv(cid, patch){
  if (data.convs[cid]?.hidden) return vaultPatch(cid, patch);
  const k = "t:" + cid; pending[k] = pending[k] || { path: `convs/${cid}`, data: {} };
  Object.assign(pending[k].data, patch); if (data.convs[cid]) Object.assign(data.convs[cid], patch);
  persistOutbox(); scheduleSave(); scheduleListRender(); refreshStatus();
}

