/* =====================================================================
   Note (bloc-notes)
   ===================================================================== */
const nTitle = $("#nTitle"), nBody = $("#nBody");
const esc = (t) => t.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
function textToHtml(t){
  const out = []; let list = [];
  const flush = () => { if (list.length){ out.push('<ul class="cl">' + list.join("") + "</ul>"); list = []; } };
  (t || "").split("\n").forEach((l) => {
    const m = l.match(/^([☐☑]) ?(.*)$/);
    if (m) list.push(`<li${m[1] === "☑" ? ' data-done="1"' : ""}>${esc(m[2]) || "<br>"}</li>`);
    else { flush(); out.push(`<div>${esc(l) || "<br>"}</div>`); }
  });
  flush(); return out.join("");
}
const OK_TAGS = new Set("B,STRONG,I,EM,U,S,STRIKE,FONT,SPAN,UL,OL,LI,DIV,P,BR,H1,H2,H3".split(","));
function clean(root){
  [...root.childNodes].forEach((n) => {
    if (n.nodeType === 3) return;
    if (n.nodeType !== 1){ n.remove(); return; }
    const t = n.tagName;
    if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|LINK|META|IMG|SVG)$/.test(t)){ n.remove(); return; }
    clean(n);
    if (!OK_TAGS.has(t)){ n.replaceWith(...n.childNodes); return; }
    const keep = { FONT: ["color", "size", "face"], UL: ["class"], LI: ["data-done"], SPAN: ["style"] }[t] || [];
    [...n.attributes].forEach((a) => { if (!keep.includes(a.name)) n.removeAttribute(a.name); });
    if (t === "UL" && n.className !== "cl") n.removeAttribute("class");
    if (n.hasAttribute("style")) n.setAttribute("style", n.getAttribute("style").split(";").filter((d) => /^\s*(color|font-size|font-family|font-weight|font-style|text-decoration(-line)?)\s*:/i.test(d) && !/url\(|expression/i.test(d)).join(";"));
  });
}
function setHtml(c){
  const body = new DOMParser().parseFromString(c.html != null ? c.html : textToHtml(c.body), "text/html").body;
  clean(body); nBody.innerHTML = body.innerHTML;
}
function saveBody(){
  if (!currentCid) return;
  if (!nBody.textContent.trim() && !nBody.querySelector("li")) nBody.innerHTML = "";
  queueConv(currentCid, { html: nBody.innerHTML, body: nBody.innerText.replace(/\u00a0/g, " ") });
}
