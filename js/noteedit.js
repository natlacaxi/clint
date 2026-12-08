let saved = null;
document.addEventListener("selectionchange", () => { const g = getSelection(); if (g.rangeCount && nBody.contains(g.anchorNode)) saved = g.getRangeAt(0).cloneRange(); });
function back(){ if (document.activeElement !== nBody) nBody.focus({ preventScroll: true }); if (saved){ const g = getSelection(); g.removeAllRanges(); g.addRange(saved); } }
function cmd(c, v){ back(); document.execCommand("styleWithCSS", false, false); document.execCommand(c, false, v); saveBody(); }
function curLi(){ let n = getSelection().anchorNode; while (n && n !== nBody){ if (n.tagName === "LI") return n; n = n.parentNode; } return null; }
function listCmd(kind){
  back(); const li = curLi(), ul = li?.parentNode;
  if (kind === "chk"){
    if (li && ul.tagName === "UL" && !ul.classList.contains("cl")) ul.className = "cl";
    else { document.execCommand("insertUnorderedList"); const l = curLi(); if (l && l.parentNode.tagName === "UL" && !li) l.parentNode.className = "cl"; }
  } else if (kind === "bul" && li && ul.classList.contains("cl")) ul.removeAttribute("class");
  else document.execCommand(kind === "bul" ? "insertUnorderedList" : "insertOrderedList");
  saveBody();
}
nBody.addEventListener("input", (e) => {
  if (e.inputType === "insertParagraph"){ const li = curLi(); if (li) li.removeAttribute("data-done"); }
  saveBody();
});
nBody.addEventListener("paste", (e) => { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain")); });
nBody.addEventListener("blur", () => flushAll());
nBody.addEventListener("click", (e) => {
  const li = e.target.closest?.("ul.cl>li"); if (!li || !nBody.contains(li)) return;
  if (e.clientX - li.getBoundingClientRect().left < 32){ e.preventDefault(); li.hasAttribute("data-done") ? li.removeAttribute("data-done") : li.setAttribute("data-done", "1"); saveBody(); }
});
$("#tscroll").addEventListener("click", (e) => { if (e.target === $("#tscroll") || e.target.classList.contains("nwrap")) nBody.focus({ preventScroll: true }); });
$("#saveBtn").onclick = () => { document.activeElement?.blur(); manualSave(); };
const noteText = () => { const c = convInfo(currentCid); return (c.title ? c.title + "\n\n" : "") + c.body; };
const copyNote = async () => { if (!currentCid) return; try { await navigator.clipboard.writeText(noteText()); toast("Note copiée"); } catch { toast("Copie impossible"); } };
$("#copyBtn").onclick = copyNote;
$("#shareBtn").onclick = () => { if (!currentCid) return; const c = convInfo(currentCid); navigator.share({ title: c.title, text: c.body }).catch(() => {}); };
$$(".ntools [data-k]").forEach((b) => { b.onmousedown = (e) => e.preventDefault(); b.onclick = () => listCmd(b.dataset.k); });

