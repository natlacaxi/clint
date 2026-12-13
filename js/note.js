function createConv(){
  if (!session) return;
  flushAll(); pruneEmpty(currentCid);
  const cid = push(ref(db, `${R()}/convs`)).key, now = Date.now();
  const conv = { title: "", body: "", folder: folderFilter || settings.folder || "Notes", createdAt: now, updatedAt: now, pinned: false };
  let cv = conv;
  if (vlist && vkey){ vault[cid] = blankNote(); cv = { hidden: true, createdAt: now, updatedAt: now }; }
  data.convs[cid] = cv;
  send({ [`convs/${cid}`]: cv });
  if (selecting) exitSelect();
  openConv(cid);
  setTimeout(() => nTitle.focus({ preventScroll: true }), 60);
}
function pruneEmpty(cid){
  if (!cid || !data.convs[cid]) return;
  const c = convInfo(cid);
  if (!c.title.trim() && !c.body.trim()){ delete data.convs[cid]; send({ [`convs/${cid}`]: null }); }
}
function openConv(cid){
  if (currentCid === cid && appEl.dataset.view === "conv") return;
  flushAll(); const old = currentCid;
  if (old && old !== cid){ delete frozen[old]; pruneEmpty(old); }
  const c = convInfo(cid); frozen[cid] = c.at; currentCid = cid;
  if (!isSplit() && history.state?.conv == null) history.pushState({ conv: cid }, "");
  setView("conv");
  nTitle.value = c.title; setHtml(c);
  $("#nDate").textContent = new Date(c.createdAt || Date.now()).toLocaleString(LOC, { dateStyle: "long", timeStyle: "short" });
  $("#backTxt").textContent = folderFilter || "Notes";
  $("#shareBtn").hidden = !navigator.share;
  renderConv(); scheduleListRender();
}
function closeConv(){
  flushAll(); const old = currentCid; currentCid = null; delete frozen[old]; pruneEmpty(old);
  setView("list"); renderAll();
}
$("#backBtn").onclick = () => { if (history.state?.conv != null) history.back(); else closeConv(); };
addEventListener("popstate", () => { if (currentCid && !isSplit()) closeConv(); });
matchMedia(SPLIT).addEventListener?.("change", () => {
  if (!session) return;
  if (isSplit()){ setView(currentCid ? "conv" : "list"); if (!currentCid){ showList(folderFilter); const top = visibleConvs()[0]; if (top) openConv(top.id); } }
  else setView(currentCid ? "conv" : "list");
});
function renderConv(){
  const has = !!(currentCid && data.convs[currentCid]);
  $("#convBlank").hidden = has; $("#convMain").hidden = !has;
  if (has){
    const c = convInfo(currentCid);
    if (document.activeElement !== nTitle && nTitle.value !== c.title) nTitle.value = c.title;
    if (document.activeElement !== nBody && c.html != null && c.html !== nBody.innerHTML && !pending[`t:${currentCid}`]) setHtml(c);
  }
  refreshStatus(); syncSelection();
}
nTitle.addEventListener("input", () => currentCid && queueConv(currentCid, { title: nTitle.value }));
nTitle.addEventListener("keydown", (e) => { if (e.key === "Enter"){ e.preventDefault(); nBody.focus({ preventScroll: true }); } });
nTitle.addEventListener("blur", () => flushAll());
