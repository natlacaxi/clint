let lm = "folders", tagFilter = null, editingFolders = false, animT = 0; const collapsed = {};
function playAnim(){ const g = $("#folderList").parentNode, n = $("#groups"); [g, n].forEach((x) => x.classList.add("anim")); clearTimeout(animT); animT = setTimeout(() => [g, n].forEach((x) => x.classList.remove("anim")), 900); }
function showList(f, t, keep){
  if (vlist && !keep) vLock();
  if (selecting) exitSelect();
  folderFilter = f; tagFilter = t || null; lm = "notes"; paneList.dataset.lm = "notes";
  renderList(); playAnim(); $("#lscroll").scrollTop = 0;
}
function showFolders(){ vLock(); if (selecting) exitSelect(); lm = "folders"; paneList.dataset.lm = "folders"; query = ""; $("#search").value = ""; renderList(); playAnim(); }
$("#backFolders").onclick = showFolders;

function frow(label, icon, count, click){
  const r = el("div", "row"); r.tabIndex = 0; r.setAttribute("role", "button");
  r.insertAdjacentHTML("beforeend", `<span class="ficon">${ico(icon)}</span>`);
  r.append(el("span", "fname", label), el("span", "fcount", String(count)));
  const ch = el("span", "fchev"); ch.innerHTML = ico("chevR"); r.append(ch);
  r.onclick = click; r.onkeydown = (e) => { if (e.key === "Enter") click(); };
  return r;
}
function sec(title, key, build){
  const h = el("h2", "gtitle"), b = el("button", "sec"); b.type = "button";
  b.append(el("span", "", title)); b.insertAdjacentHTML("beforeend", ico("chevron").replace("<svg", '<svg style="transform:rotate(-90deg)"'));
  const open = !collapsed[key]; b.setAttribute("aria-expanded", open);
  b.querySelector("svg").removeAttribute("style"); b.querySelector("svg").style.transform = "";
  b.onclick = () => { collapsed[key] = open; renderFolders(); };
  h.append(b); const box = $("#folderList"); box.append(h); if (open) box.append(build());
}
function renderFolders(){
  const box = $("#folderList"), all = allConvs(); box.replaceChildren();
  $("#editFoldersBtn").textContent = editingFolders ? T("Terminé") : T("Modifier");
  sec("TalcoCloud", "f", () => {
    const card = el("div", "gcard");
    card.append(frow(T("Toutes les notes"), "folder", all.length, () => showList(null)));
    folders().forEach((f) => card.append(frow(f, "folder", all.filter((c) => c.folder === f).length, () => editingFolders ? folderEdit(f) : showList(f))));
    if (vOn()) card.append(frow(T("Notes masquées"), "lock", "", () => vOpen()));
    return card;
  });
  const tags = allTags();
  if (tags.length) sec(T("Étiquettes"), "t", () => {
    const w = el("div", "tagbox");
    [["*", "Tous les tags"], ...tags.map((t) => [t, "#" + t])].forEach(([k, l]) => { const c = el("button", "tchip", l); c.type = "button"; c.onclick = () => showList(null, k); w.append(c); });
    return w;
  });
}
$("#editFoldersBtn").onclick = () => { editingFolders = !editingFolders; renderFolders(); };
function nameSheet(title, val, cb){
  openSheet(title, (b, close) => {
    const row = el("div", "sh-row"), inp = el("input"), ok = el("button", "", "OK"); ok.type = "button";
    inp.value = val; inp.maxLength = 30; inp.placeholder = "Nom";
    const go = () => { const n = inp.value.trim().slice(0, 30); if (!n) return; close(); cb(n); };
    ok.onclick = go; inp.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
    row.append(inp, ok); b.append(row); setTimeout(() => inp.focus(), 80);
  });
}
$("#newFolderBtn").onclick = () => nameSheet(T("Nouveau dossier"), "", (n) => {
  const id = push(ref(db, `${R()}/folders`)).key; data.folders[id] = { name: n };
  send({ [`folders/${id}`]: { name: n } }); renderList();
});
function folderEdit(name){
  if (name === "Notes") return;
  openSheet(name, (b, close) => {
    const l = el("div", "sh-list");
    l.append(
      shItem(T("Renommer"), "compose", () => { close(); nameSheet("Renommer le dossier", name, (n) => mutateFolder(name, n)); }),
      shItem("Supprimer le dossier", "trash", async () => { close(); if (await ask("Supprimer « " + name + " » ?", "Ses notes seront déplacées vers « Notes ».", T("Supprimer"), true)) mutateFolder(name, null); }, { danger: true })
    ); b.append(l);
  });
}
function mutateFolder(name, to){
  const upd = {};
  for (const [id, c] of Object.entries(data.convs)) if ((c.folder || "Notes") === name){ upd[`convs/${id}/folder`] = to || "Notes"; c.folder = to || "Notes"; }
  for (const [id, f] of Object.entries(data.folders)) if (f.name === name){ if (to){ upd[`folders/${id}/name`] = to; f.name = to; } else { upd[`folders/${id}`] = null; delete data.folders[id]; } }
  if (folderFilter === name) folderFilter = to;
  send(upd); renderList();
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = $("#micBtn");
if (!SR) mic.hidden = true; else mic.onclick = () => {
  const r = new SR(); r.lang = LOC;
  r.onresult = (e) => { const i = $("#search"); i.value = e.results[0][0].transcript; i.dispatchEvent(new Event("input")); };
  r.onend = r.onerror = () => mic.classList.remove("on");
  mic.classList.add("on"); try { r.start(); } catch {}
};


$("#fakeSearch").onclick = () => { showList(null); setTimeout(() => $("#search").focus({ preventScroll: true }), 330); };
