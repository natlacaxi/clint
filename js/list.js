/* =====================================================================
   Liste des conversations
   ===================================================================== */
let listRaf = 0;
function scheduleListRender(){ if (listRaf) return; listRaf = requestAnimationFrame(() => { listRaf = 0; renderList(); }); }
function renderAll(){ renderList(); renderConv(); refreshStatus(); }

function updateListHeader(list){
  const n = selected.size;
  $("#bigTitle").textContent = selecting ? (n ? `${n} sélectionnée${n > 1 ? "s" : ""}` : T("Sélectionner")) : (vlist ? T("Notes masquées") : tagFilter ? (tagFilter === "*" ? "Tous les tags" : "#" + tagFilter) : folderFilter || T("Toutes les notes"));
  $("#subTitle").textContent = plural(list.length, "note");
  const allSel = list.length > 0 && list.every((c) => selected.has(c.id));
  $("#selAllBtn").textContent = allSel ? T("Tout désélectionner") : T("Tout sélectionner");
  ["moveBtn", "tagBtn", "trashBtn"].forEach((id) => { $("#" + id).disabled = n === 0; }); vBar(n);
}

function renderList(){
  if (!session) return;
  renderFolders(); let ri = 0;
  scheduleCache();
  const box = $("#groups"), list = visibleConvs();
  for (const id of [...selected]) if (!list.some((c) => c.id === id)) selected.delete(id);
  box.replaceChildren();
  updateListHeader(list);
  if (!list.length){
    const e = el("div", "empty");
    e.append(el("strong", "", query ? T("Aucun résultat") : T("Aucune note")), document.createTextNode(query ? "Essaie avec un autre mot." : "Touche le bouton en bas à droite pour écrire ta première note."));
    box.append(e); return;
  }
  const groups = [];
  const pinned = list.filter((c) => c.pinned), rest = list.filter((c) => !c.pinned);
  if (pinned.length) groups.push([T("Épinglées"), pinned]);
  for (const c of rest){
    const label = settings.group && settings.sort !== "title" ? groupLabel(settings.sort === "created" ? c.createdAt : c.at) : "", g = groups[groups.length - 1];
    if (g && g[0] === label && label !== T("Épinglées")) g[1].push(c); else groups.push([label, [c]]);
  }
  for (const [label, items] of groups){
    if (label) box.append(el("h2", "gtitle", label));
    const card = el("div", "gcard");
    items.forEach((c) => { const r = makeRow(c); r.style.setProperty("--i", Math.min(ri++, 14)); card.append(r); });
    box.append(card);
  }
  syncSelection();
}

function makeRow(c){
  const row = el("div", "row"); row.dataset.id = c.id; row.tabIndex = 0; row.setAttribute("role", "button");
  const chk = el("span", "chk"); const circ = el("span", "circle"); circ.innerHTML = ico("check"); chk.append(circ);
  const rt = el("div", "rt");
  const t = el("div", "rtitle");
  if (c.pinned) t.insertAdjacentHTML("beforeend", ico("pin"));
  t.append(el("span", "", c.title.trim() || T("Nouvelle note")));
  const sub = el("div", "rsub");
  sub.append(...(settings.showDate ? [el("b", "", rowDate(c.at))] : []), document.createTextNode(settings.preview ? ((c.body || "").replace(/\s+/g, " ").trim().slice(0, 120) || "Aucun texte supplémentaire") : ""));
  const fold = el("div", "rfold"); fold.insertAdjacentHTML("beforeend", ico("folder")); fold.append(el("span", "", c.folder));
  if (c.tags.length) fold.append(el("em", "", c.tags.map((x) => "#" + x).join(" ")));
  rt.append(t); if (settings.preview || settings.showDate) rt.append(sub); if (settings.showFolder) rt.append(fold); row.append(chk, rt);

  let lp = null, fired = false;
  row.addEventListener("pointerdown", (e) => {
    if (selecting || (e.pointerType === "mouse")) return;
    fired = false; lp = setTimeout(() => { fired = true; navigator.vibrate?.(8); startSelect(c.id); }, 450);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => row.addEventListener(ev, () => clearTimeout(lp)));
  row.addEventListener("click", () => {
    if (fired){ fired = false; return; }
    selecting ? toggleSel(c.id) : openConv(c.id);
  });
  row.addEventListener("contextmenu", (e) => { e.preventDefault(); if (!selecting) startSelect(c.id); });
  row.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); row.click(); } });
  return row;
}

function syncSelection(){
  $$("#groups .row").forEach((r) => {
    r.setAttribute("aria-selected", selected.has(r.dataset.id));
    r.classList.toggle("cur", r.dataset.id === currentCid);
  });
}
function startSelect(id){ selecting = true; paneList.dataset.sel = "1"; if (id) selected.add(id); renderList(); }
function exitSelect(){ selecting = false; selected.clear(); paneList.dataset.sel = "0"; renderList(); }
function toggleSel(id){ selected.has(id) ? selected.delete(id) : selected.add(id); syncSelection(); updateListHeader(visibleConvs()); }
$("#selBtn").onclick = () => startSelect();
$("#doneBtn").onclick = exitSelect;
$("#selAllBtn").onclick = () => {
  const list = visibleConvs(), all = list.every((c) => selected.has(c.id));
  list.forEach((c) => all ? selected.delete(c.id) : selected.add(c.id));
  syncSelection(); updateListHeader(list);
};
$("#search").addEventListener("input", (e) => { query = e.target.value.trim(); if (query && lm === "folders") showList(null); else renderList(); });
$("#newBtn").onclick = () => createConv();
$("#accBtn").onclick = () => accountSheet();

