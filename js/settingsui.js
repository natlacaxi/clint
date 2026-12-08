/* Écran Réglages */
function settingsSheet(){
  openSheet("Réglages", (b, close) => {
    const group = (t) => b.append(el("p", "sh-p set-t", t));
    const card = () => { const l = el("div", "sh-list"); b.append(l); return l; };
    const row = (l, label, ctl) => { const r = el("label", "sh-item set"); r.append(el("span", "", label), ctl); l.append(r); };
    const sw = (k) => { const c = el("input"); c.type = "checkbox"; c.className = "swc"; c.checked = !!settings[k]; c.onchange = () => { settings[k] = c.checked; saveSettings(); }; return c; };
    const sel = (k, opts) => { const s = el("select"); opts.forEach(([v, t]) => { const o = el("option", "", t); o.value = v; s.append(o); }); s.value = String(settings[k]); s.onchange = () => { settings[k] = s.value; saveSettings(); }; return s; };
    const rng = (k, min, max, step, unit) => {
      const w = el("span", "rng"), i = el("input"), v = el("span", "val", settings[k] + unit);
      i.type = "range"; i.min = min; i.max = max; i.step = step; i.value = settings[k];
      i.oninput = () => { settings[k] = +i.value; v.textContent = i.value + unit; saveSettings(); };
      w.append(i, v); return w;
    };
    let l;
    group("Apparence"); l = card();
    row(l, "Thème", sel("theme", [["auto", "Automatique"], ["light", "Clair"], ["dark", "Sombre"]]));
    row(l, "Effet verre", sw("glass"));
    row(l, "Transparence", rng("alpha", 0, 100, 1, "%"));
    row(l, "Flou", rng("blur", 0, 40, 1, " px"));
    row(l, "Animations", sw("anim"));
    const ac = el("span", "swatches");
    [["#ffd60a", "Jaune"], ["#ff9f0a", "Orange"], ["#ff375f", "Rose"], ["#bf5af2", "Violet"], ["#0a84ff", "Bleu"], ["#30d158", "Vert"]].forEach(([c, n]) => {
      const s = el("button", "sw"); s.type = "button"; s.style.background = c; s.title = n; s.setAttribute("aria-label", n);
      s.setAttribute("aria-pressed", (settings.accent || DEF.accent) === c);
      s.onclick = () => { settings.accent = c; saveSettings(); ac.querySelectorAll(".sw").forEach((x) => x.setAttribute("aria-pressed", x === s)); };
      ac.append(s);
    });
    row(l, "Couleur d'accent", ac);
    group("Notes par défaut"); l = card();
    row(l, "Police", sel("font", [["", "Système"], ["Georgia,serif", "Serif"], ["Menlo,Consolas,monospace", "Mono"], ["'Snell Roundhand','Comic Sans MS',cursive", "Cursive"]]));
    row(l, "Taille du texte", rng("fs", 14, 28, 1, " px"));
    row(l, "Interligne", rng("lh", 1.2, 2, 0.1, ""));
    row(l, "Dossier des nouvelles notes", sel("folder", [["", "Notes"], ...folders().filter((f) => f !== "Notes").map((f) => [f, f])]));
    group("Liste"); l = card();
    row(l, "Trier par", sel("sort", [["mod", "Date de modification"], ["created", "Date de création"], ["title", "Titre"]]));
    row(l, "Grouper par date", sw("group"));
    row(l, "Aperçu du texte", sw("preview"));
    row(l, "Afficher la date", sw("showDate"));
    row(l, "Afficher le dossier", sw("showFolder"));
    row(l, "Ouvrir sur", sel("start", [["folders", "Dossiers"], ["notes", "Toutes les notes"]]));
    group("Synchronisation"); l = card();
    const on = el("input"); on.type = "checkbox"; on.className = "swc"; on.checked = isOnline();
    on.onchange = () => { localStorage.setItem("talco.online", on.checked ? "1" : "0"); applyOnline(); toast(on.checked ? "En ligne : synchronisation avec le serveur" : "Hors ligne : enregistré sur l'appareil"); };
    row(l, "En ligne (enregistrement sur le serveur)", on);
    b.append(el("p", "sh-p", "Les réglages s'enregistrent tout seuls et suivent ton compte sur tous tes appareils."));
    const w = el("div", "sh-btns"), rs = el("button", "sh-btn", "Rétablir les réglages par défaut"), ok = el("button", "sh-btn gold", "Terminé");
    rs.onclick = () => { settings = { ...DEF }; saveSettings(); close(); toast("Réglages rétablis"); };
    ok.onclick = close; w.append(ok, rs); b.append(w);
  });
}
$("#setBtn").onclick = settingsSheet;
