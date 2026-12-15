/* Réglages : appliqués tout de suite, enregistrés automatiquement (appareil + serveur) */
const SKEY = "talco.settings";
const DEF = { theme: "dark", glass: true, alpha: 70, blur: 22, accent: "#ffd60a", anim: true, fs: 18, lh: 1.5, font: "", folder: "", sort: "mod", preview: true, showDate: true, showFolder: true, group: true, start: "folders", lang: LANG, sel: "" };
let settings;
try { settings = { ...DEF, ...JSON.parse(localStorage.getItem(SKEY) || "{}") }; } catch { settings = { ...DEF }; }
const sorter = (a, b) => settings.sort === "title" ? (a.title || "").localeCompare(b.title || "", "fr") : settings.sort === "created" ? b.createdAt - a.createdAt : b.sortAt - a.sortAt;
function applySettings(){
  const h = document.documentElement, st = h.style;
  settings.theme === "auto" ? h.removeAttribute("data-theme") : h.setAttribute("data-theme", settings.theme);
  h.classList.toggle("noglass", !settings.glass); h.classList.toggle("noanim", !settings.anim);
  st.setProperty("--glass-alpha", settings.alpha + "%"); st.setProperty("--glass-blur", settings.blur + "px");
  st.setProperty("--note-fs", settings.fs + "px"); st.setProperty("--note-lh", settings.lh); st.setProperty("--note-font", settings.font || "inherit");
  const dark = settings.theme === "dark" || (settings.theme === "auto" && matchMedia("(prefers-color-scheme:dark)").matches);
  const ac = settings.accent || DEF.accent, hx = ac.replace("#", ""), lum = [0, 2, 4].map((i) => { const v = parseInt(hx.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((t, v, i) => t + v * [.2126, .7152, .0722][i], 0);
  const ink = lum > .35 ? "#1d1400" : "#ffffff";
  st.setProperty("--sel", settings.sel ? `color-mix(in srgb,${settings.sel} 55%,transparent)` : "");
  st.setProperty("--gold", ac); st.setProperty("--gold-text", dark ? ac : `color-mix(in srgb,${ac} 72%,#000)`);
  st.setProperty("--gold-ink", ink); st.setProperty("--chk", ink === "#ffffff" ? "#ffffff" : "#000000");
  st.setProperty("--gold-soft", `color-mix(in srgb,${ac} ${dark ? 22 : 26}%,transparent)`);
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.removeAttribute("media"); m.content = dark ? "#000000" : "#f2f2f7"; });
}
let setT = 0, setDirty = 0;
function saveSettings(){
  applySettings(); setDirty = Date.now();
  try { localStorage.setItem(SKEY, JSON.stringify(settings)); } catch {}
  clearTimeout(setT); setT = setTimeout(() => { if (session) track(update(ref(db, R()), { settings })); }, 300);
  if (session) scheduleListRender();
}
function applyRemoteSettings(v){
  if (Date.now() - setDirty < 2500 || JSON.stringify({ ...DEF, ...v }) === JSON.stringify(settings)) return;
  settings = { ...DEF, ...v }; try { localStorage.setItem(SKEY, JSON.stringify(settings)); } catch {}
  if (settings.lang !== LANG && LANGS[settings.lang]){ setTimeout(() => location.reload(), 80); return; }
  applySettings(); if (session) scheduleListRender();
}
applySettings();
