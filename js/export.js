/* Export de la note ouverte : PDF (impression -> Enregistrer en PDF) ou Word (.doc, ouvrable aussi dans Google Docs) */
const escH = (s) => s.replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
function noteDoc(){ const c = convInfo(currentCid); return { t: (c.title || "").trim() || "Note", html: nBody.innerHTML }; }
function exportPdf(){
  const { t, html } = noteDoc(), f = el("iframe"); f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0"; document.body.append(f);
  const d = f.contentDocument; d.open();
  d.write(`<!doctype html><html lang="${LANG}"><head><meta charset="utf-8"><title>${escH(t)}</title><style>@page{margin:18mm}body{font:12pt/1.55 -apple-system,"Segoe UI",Roboto,sans-serif;color:#000;overflow-wrap:anywhere}h1{font-size:20pt;margin:0 0 12pt}img{max-width:100%}</style></head><body><h1>${escH(t)}</h1>${html}</body></html>`); d.close();
  setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 60000); }, 300);
}
function exportDoc(){
  const { t, html } = noteDoc();
  const doc = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${escH(t)}</title></head><body><h1>${escH(t)}</h1>${html}</body></html>`;
  const a = el("a"); a.href = URL.createObjectURL(new Blob(["\ufeff", doc], { type: "application/msword" }));
  a.download = (t.replace(/[\\/:*?"<>|]+/g, "_").slice(0, 60) || "note") + ".doc"; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}
