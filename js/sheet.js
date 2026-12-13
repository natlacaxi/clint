/* =====================================================================
   Feuilles (menus du bas) et confirmations
   ===================================================================== */
const sheetEl = $("#sheet");
let prevFocus = null;
function openSheet(title, build){
  prevFocus = document.activeElement;
  $("#sheetTitle").textContent = title;
  const body = $("#sheetBody"); body.replaceChildren();
  build(body, () => { if (sheetEl.open) sheetEl.close(); });
  if (!sheetEl.open) sheetEl.showModal();
}
sheetEl.addEventListener("click", (e) => {
  const r = sheetEl.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) sheetEl.close();
});
$("#sheetX").onclick = () => sheetEl.close();
sheetEl.addEventListener("close", () => { if (prevFocus === nBody && typeof back === "function") back(); });
function shItem(label, icon, onClick, opts = {}){
  const b = el("button", "sh-item" + (opts.danger ? " danger" : "")); b.type = "button";
  if (icon) b.insertAdjacentHTML("beforeend", ico(icon));
  b.append(el("span", "", label));
  if (opts.small) b.append(el("small", "", opts.small));
  if (opts.tick) b.insertAdjacentHTML("beforeend", ico("check").replace("<svg", '<svg class="tick"'));
  b.onclick = onClick; return b;
}
function ask(title, text, okLabel, danger){
  return new Promise((res) => {
    let done = false; const fin = (v) => { if (!done){ done = true; res(v); } };
    openSheet(title, (b, close) => {
      b.append(el("p", "sh-p", text));
      const w = el("div", "sh-btns");
      const ok = el("button", "sh-btn " + (danger ? "red" : "gold"), okLabel);
      const no = el("button", "sh-btn", T("Annuler"));
      ok.onclick = () => { fin(true); close(); }; no.onclick = () => { fin(false); close(); };
      w.append(ok, no); b.append(w);
    });
    sheetEl.addEventListener("close", () => fin(false), { once: true });
  });
}

