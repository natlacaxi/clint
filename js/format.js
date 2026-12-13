/* panneau Format : style, police, taille, couleur */
const fmt = el("div", "fmt"); fmt.hidden = true; $(".ntools").before(fmt);
function fmtRow(label, items){
  fmt.append(el("p", "sh-p", label)); const w = el("div", "chips");
  items.forEach(([t, fn, st]) => { const c = el("button", "chip", t); c.type = "button"; if (st) c.style.cssText = st; c.onmousedown = (e) => e.preventDefault(); c.onclick = fn; w.append(c); });
  fmt.append(w);
}
fmtRow("Style", [["Titre", () => cmd("formatBlock", "h1")], ["Sous-titre", () => cmd("formatBlock", "h2")], ["Corps", () => cmd("formatBlock", "div")], ["G", () => cmd("bold"), "font-weight:700"], ["I", () => cmd("italic"), "font-style:italic"], ["S", () => cmd("underline"), "text-decoration:underline"], ["B", () => cmd("strikeThrough"), "text-decoration:line-through"]]);
fmtRow(T("Police"), [["Système", () => cmd("fontName", "-apple-system,Segoe UI,Roboto,sans-serif")], ["Serif", () => cmd("fontName", "Georgia,serif"), "font-family:Georgia,serif"], ["Mono", () => cmd("fontName", "Menlo,Consolas,monospace"), "font-family:monospace"], ["Cursive", () => cmd("fontName", "'Snell Roundhand','Comic Sans MS',cursive"), "font-family:cursive"]]);
fmtRow("Taille", [["Petit", () => cmd("fontSize", 2)], ["Normal", () => cmd("fontSize", 3)], ["Grand", () => cmd("fontSize", 5)], ["Très grand", () => cmd("fontSize", 6)]]);
fmtRow("Couleur", ["#000000", "#ff3b30", "#ff9500", "#eaa700", "#34c759", "#007aff", "#af52de", "#8e8e93"].map((c) => ["", () => cmd("foreColor", c), ""]));
[...fmt.lastChild.children].forEach((b, i) => { b.className = "sw"; b.setAttribute("aria-label", "Couleur"); b.style.background = ["#000000", "#ff3b30", "#ff9500", "#eaa700", "#34c759", "#007aff", "#af52de", "#8e8e93"][i]; });
$("#aaBtn").onmousedown = (e) => e.preventDefault();
$("#aaBtn").onclick = () => { fmt.hidden = !fmt.hidden; };

