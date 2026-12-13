/* ---------- Actions groupées ---------- */
$("#moveBtn").onclick = () => folderSheet([...selected]);
$("#tagBtn").onclick = () => tagSheet([...selected]);
$("#trashBtn").onclick = () => deleteConvs([...selected]);

function folderSheet(ids){
  openSheet(T("Déplacer vers un dossier"), (b, close) => {
    const cur = new Set(ids.map((id) => data.convs[id]?.folder || "Notes"));
    const wrap = el("div", "sh-list");
    folders().forEach((f) => wrap.append(shItem(f, "folder", () => { applyFolder(ids, f); close(); }, { tick: cur.size === 1 && cur.has(f) })));
    b.append(wrap);
    const row = el("div", "sh-row"), inp = el("input"); inp.placeholder = T("Nouveau dossier"); inp.maxLength = 30;
    const add = el("button", "", "Créer"); add.type = "button";
    const go = () => { const n = inp.value.trim().slice(0, 30); if (!n) return; applyFolder(ids, n); close(); };
    add.onclick = go; inp.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
    row.append(inp, add); b.append(row);
  });
}
function applyFolder(ids, name){
  const upd = {}; ids.forEach((id) => { upd[`convs/${id}/folder`] = name; if (data.convs[id]) data.convs[id].folder = name; });
  send(upd);
  toast(`Déplacé vers « ${name} »`);
  renderAll();
}
const cleanTag = (s) => s.trim().replace(/^#+/, "").replace(/[.$#\[\]\/\s]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24);
function tagSheet(ids){
  openSheet(T("Étiquettes"), (b, close) => {
    const chips = el("div", "chips"); b.append(chips);
    const draw = () => {
      chips.replaceChildren();
      const tags = allTags();
      if (!tags.length) chips.append(el("p", "sh-p", "Aucune étiquette pour l'instant. Crée-en une ci-dessous."));
      tags.forEach((t) => {
        const n = ids.filter((id) => data.convs[id]?.tags?.[t]).length;
        const ch = el("button", "chip", "#" + t); ch.type = "button";
        ch.setAttribute("aria-pressed", n === ids.length); if (n && n < ids.length) ch.dataset.part = "1";
        ch.onclick = () => setTag(ids, t, n !== ids.length, draw);
        chips.append(ch);
      });
    };
    draw();
    const row = el("div", "sh-row"), inp = el("input"); inp.placeholder = "Nouvelle étiquette"; inp.maxLength = 24;
    const add = el("button", "", "Ajouter"); add.type = "button";
    const go = () => { const t = cleanTag(inp.value); if (!t) return; setTag(ids, t, true, draw); inp.value = ""; };
    add.onclick = go; inp.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
    row.append(inp, add); b.append(row);
    const w = el("div", "sh-btns"), ok = el("button", "sh-btn gold", T("Terminé")); ok.onclick = close; w.append(ok); b.append(w);
  });
}
function setTag(ids, tag, on, redraw){
  const upd = {};
  ids.forEach((id) => {
    upd[`convs/${id}/tags/${tag}`] = on ? true : null;
    const c = data.convs[id]; if (!c) return;
    c.tags = c.tags || {}; if (on) c.tags[tag] = true; else delete c.tags[tag];
  });
  send(upd); redraw(); scheduleListRender();
}
async function deleteConvs(ids){
  if (!ids.length) return;
  const ok = await ask(ids.length > 1 ? `Supprimer ${ids.length} notes ?` : "Supprimer la note ?", "Les notes seront supprimées sur tous tes appareils. Cette action est définitive.", T("Supprimer"), true);
  if (!ok) return;
  const upd = {};
  ids.forEach((id) => {
    upd[`convs/${id}`] = null; upd[`msgs/${id}`] = null;
    delete data.convs[id]; delete data.msgs[id];
    for (const k of Object.keys(pending)) if (k.startsWith(`m:${id}/`) || k === `t:${id}`) delete pending[k];
  });
  persistOutbox();
  if (ids.includes(currentCid)){ currentCid = null; setView("list"); }
  send(upd);
  toast(ids.length > 1 ? "Notes supprimées" : "Note supprimée");
  if (selecting) exitSelect(); else renderAll();
}
