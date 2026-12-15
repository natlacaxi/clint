$("#moreBtn").onclick = () => {
  if (!currentCid) return; const cid = currentCid, c = convInfo(cid);
  openSheet(c.title.trim() || "Note", (b, close) => {
    const l = el("div", "sh-list");
    if (c.hidden){
      l.append(shItem(T("Ne plus masquer"), "eye", () => { close(); unhideConvs([cid]); }), shItem(T("Copier la note"), "copy", () => { close(); copyNote(); }),
      shItem(T("Exporter en PDF"), "share", () => { close(); exportPdf(); }),
      shItem(T("Exporter en Word"), "share", () => { close(); exportDoc(); }));
      b.append(l);
      const l3 = el("div", "sh-list"); l3.append(shItem(T("Supprimer la note"), "trash", () => { close(); deleteConvs([cid]); }, { danger: true })); b.append(l3);
      return;
    }
    l.append(
      shItem(c.pinned ? T("Détacher") : T("Épingler la note"), "pin", () => { close(); data.convs[cid].pinned = !c.pinned; send({ [`convs/${cid}/pinned`]: !c.pinned }); renderAll(); }),
      shItem(T("Déplacer vers un dossier"), "folder", () => { close(); folderSheet([cid]); }, { small: c.folder }),
      shItem(T("Étiquettes"), "hash", () => { close(); tagSheet([cid]); }),
      shItem(T("Copier la note"), "copy", () => { close(); copyNote(); }),
      shItem(T("Exporter en PDF"), "share", () => { close(); exportPdf(); }),
      shItem(T("Exporter en Word"), "share", () => { close(); exportDoc(); }),
      ...(vOn() ? [shItem(T("Masquer la note"), "lock", () => { close(); hideConvs([cid]); })] : [])
    );
    b.append(l);
    const l2 = el("div", "sh-list"); l2.append(shItem(T("Supprimer la note"), "trash", () => { close(); deleteConvs([cid]); }, { danger: true })); b.append(l2);
  });
};

