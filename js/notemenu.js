$("#moreBtn").onclick = () => {
  if (!currentCid) return; const cid = currentCid, c = convInfo(cid);
  openSheet(c.title.trim() || "Note", (b, close) => {
    const l = el("div", "sh-list");
    l.append(
      shItem(c.pinned ? "Détacher" : "Épingler la note", "pin", () => { close(); data.convs[cid].pinned = !c.pinned; send({ [`convs/${cid}/pinned`]: !c.pinned }); renderAll(); }),
      shItem("Déplacer vers un dossier", "folder", () => { close(); folderSheet([cid]); }, { small: c.folder }),
      shItem("Étiquettes", "hash", () => { close(); tagSheet([cid]); }),
      shItem("Copier la note", "copy", () => { close(); copyNote(); })
    );
    b.append(l);
    const l2 = el("div", "sh-list"); l2.append(shItem("Supprimer la note", "trash", () => { close(); deleteConvs([cid]); }, { danger: true })); b.append(l2);
  });
};

