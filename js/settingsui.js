/* Écran Réglages */
function settingsSheet(){
  openSheet(T("Réglages"), (b, close) => {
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
    group(T("Apparence")); l = card();
    row(l, T("Thème"), sel("theme", [["auto", T("Automatique")], ["light", T("Clair")], ["dark", T("Sombre")]]));
    row(l, T("Effet verre"), sw("glass"));
    row(l, T("Transparence"), rng("alpha", 0, 100, 1, "%"));
    row(l, T("Flou"), rng("blur", 0, 40, 1, " px"));
    row(l, T("Animations"), sw("anim"));
    const ac = el("span", "swatches");
    [["#ffd60a", "Jaune"], ["#ff9f0a", "Orange"], ["#ff375f", "Rose"], ["#bf5af2", "Violet"], ["#0a84ff", "Bleu"], ["#30d158", "Vert"]].forEach(([c, n]) => {
      const s = el("button", "sw"); s.type = "button"; s.style.background = c; s.title = n; s.setAttribute("aria-label", n);
      s.setAttribute("aria-pressed", (settings.accent || DEF.accent) === c);
      s.onclick = () => { settings.accent = c; saveSettings(); ac.querySelectorAll(".sw").forEach((x) => x.setAttribute("aria-pressed", x === s)); };
      ac.append(s);
    });
    row(l, "Couleur d'accent", ac);
    { const w = el("div", "selrow"), ci = el("input"), rb = el("button", "chip", T("Par défaut")); ci.type = "color"; ci.value = settings.sel || settings.accent || DEF.accent; rb.type = "button";
      ci.oninput = () => { settings.sel = ci.value; saveSettings(); };
      rb.onclick = () => { settings.sel = ""; ci.value = settings.accent || DEF.accent; saveSettings(); };
      w.append(ci, rb); row(l, T("Couleur de sélection du texte"), w); }
    group("Notes par défaut"); l = card();
    row(l, T("Police"), sel("font", [["", "Système"], ["Georgia,serif", "Serif"], ["Menlo,Consolas,monospace", "Mono"], ["'Snell Roundhand','Comic Sans MS',cursive", "Cursive"]]));
    row(l, T("Taille du texte"), rng("fs", 14, 28, 1, " px"));
    row(l, "Interligne", rng("lh", 1.2, 2, 0.1, ""));
    row(l, "Dossier des nouvelles notes", sel("folder", [["", "Notes"], ...folders().filter((f) => f !== "Notes").map((f) => [f, f])]));
    group("Liste"); l = card();
    row(l, T("Trier par"), sel("sort", [["mod", "Date de modification"], ["created", "Date de création"], ["title", "Titre"]]));
    row(l, "Grouper par date", sw("group"));
    row(l, "Aperçu du texte", sw("preview"));
    row(l, "Afficher la date", sw("showDate"));
    row(l, "Afficher le dossier", sw("showFolder"));
    row(l, "Ouvrir sur", sel("start", [["folders", T("Dossiers")], ["notes", T("Toutes les notes")]]));
    group(T("Synchronisation")); l = card();
    const on = el("input"); on.type = "checkbox"; on.className = "swc"; on.checked = isOnline();
    on.onchange = () => { localStorage.setItem("talco.online", on.checked ? "1" : "0"); applyOnline(); toast(on.checked ? "En ligne : synchronisation avec le serveur" : "Hors ligne : enregistré sur l'appareil"); };
    row(l, "En ligne (enregistrement sur le serveur)", on);
    group(T("Stockage")); l = card();
    row(l, T("Taille totale des notes"), el("span", "", fmtSize(new Blob([JSON.stringify(data.convs || {}) + JSON.stringify(data.msgs || {})]).size)));
    group(T("Langue")); l = card();
    row(l, T("Langue"), (() => { const s = el("select"); Object.entries(LANGS).forEach(([k, n]) => { const o = el("option", "", n); o.value = k; s.append(o); }); s.value = LANG; s.onchange = () => { settings.lang = s.value; localStorage.setItem("talco.lang", s.value); saveSettings(); setTimeout(() => location.reload(), 900); }; return s; })());
    group(T("Notes masquées")); l = card(); vSettings(l, row, close);
    group(T("Règles d'utilisation et cookies")); l = card();
    l.append(shItem(T("Règles d'utilisation et cookies"), "eye", () => { close(); rulesSheet(); }));
    b.append(el("p", "sh-p", "Les réglages s'enregistrent tout seuls et suivent ton compte sur tous tes appareils."));
    const w = el("div", "sh-btns"), rs = el("button", "sh-btn", T("Rétablir les réglages par défaut")), ok = el("button", "sh-btn gold", T("Terminé"));
    rs.onclick = () => { settings = { ...DEF }; saveSettings(); close(); toast("Réglages rétablis"); };
    ok.onclick = close; w.append(ok, rs); b.append(w);
  });
}
$("#setBtn").onclick = settingsSheet;
