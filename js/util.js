/* =====================================================================
   Outils
   ===================================================================== */
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const STORE = "talco.session.v1";

const ICONS = {
  xmark:'<path d="M6 6l12 12M18 6 6 18"/>',
  sidebar:'<rect x="3" y="4.5" width="18" height="15" rx="3.5"/><path d="M9.5 4.5v15"/>',
  gear:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  hash:'<path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  compose:'<path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/><path d="M18.5 3.5a2.1 2.1 0 0 1 3 3L12 16l-4 1 1-4z"/>',
  chevron:'<path d="m15 18-6-6 6-6"/>',
  up:'<path d="M12 19V6M6 12l6-6 6 6"/>',
  more:'<circle cx="5" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.8" fill="currentColor" stroke="none"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  download:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  pin:'<path d="M9 3h6l-.8 6.2L17.5 13v1.5h-11V13l3.3-3.8zM12 14.5V21"/>',
  copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  logout:'<path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M16 8l4 4-4 4M20 12H9"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  folderplus:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 10v5M9.5 12.5h5"/>',share:'<path d="M12 15V4M8 8l4-4 4 4M6 12H5a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-6a1 1 0 0 0-1-1h-1"/>',chevR:'<path d="m9 6 6 6-6 6"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',chk:'<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.3 2.4 2.4 4.6-4.9"/>',bul:'<circle cx="5" cy="7" r="1.2"/><circle cx="5" cy="12" r="1.2"/><circle cx="5" cy="17" r="1.2"/><path d="M10 7h10M10 12h10M10 17h10"/>',num:'<path d="M10 7h10M10 12h10M10 17h10M4 6l1.5-1v4M4 15.5c0-1 2.5-1 2.5.3S4 16.5 4 18h2.7"/>',sync:'<path d="M20 11a8 8 0 0 0-14-4M4 5v3h3M4 13a8 8 0 0 0 14 4M20 19v-3h-3"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
};
const ico = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
$$("[data-i]").forEach((e) => { e.innerHTML = ico(e.dataset.i); });

const startOfDay = (t) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
const dayDiff = (t) => Math.round((startOfDay(Date.now()) - startOfDay(t)) / 864e5);
const hhmm = (t) => new Date(t).toLocaleTimeString(LOC, { hour: "2-digit", minute: "2-digit" });
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function rowDate(t){
  const d = dayDiff(t);
  if (d <= 0) return hhmm(t);
  if (d === 1) return "hier";
  if (d < 7) return new Date(t).toLocaleDateString(LOC, { weekday: "long" });
  return new Date(t).toLocaleDateString(LOC);
}
function groupLabel(t){
  const d = dayDiff(t), dt = new Date(t), now = new Date();
  if (d <= 0) return T("Aujourd'hui");
  if (d === 1) return T("Hier");
  if (d <= 7) return "7 derniers jours";
  if (d <= 30) return "30 derniers jours";
  return dt.getFullYear() === now.getFullYear() ? cap(dt.toLocaleDateString(LOC, { month: "long" })) : String(dt.getFullYear());
}
function dayLabel(t){
  const d = dayDiff(t);
  if (d <= 0) return T("Aujourd'hui");
  if (d === 1) return T("Hier");
  const o = { weekday: "long", day: "numeric", month: "long" };
  if (new Date(t).getFullYear() !== new Date().getFullYear()) o.year = "numeric";
  return cap(new Date(t).toLocaleDateString(LOC, o));
}
const plural = (n, s, p) => `${n} ${n > 1 ? (p || s + "s") : s}`;

let toastTimer;
function toast(msg){ const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 1800); }

async function hashCode(code){
  if (window.crypto?.subtle){
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("talco-v1:" + code));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  return "c" + code;
}
const rootOf = (h) => `talco/${h}`;

