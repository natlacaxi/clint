/* Firebase (version "compat" : scripts classiques). Sans réseau, l'app tourne sur le stockage local. */
const FB = typeof firebase !== "undefined";
if (FB) firebase.initializeApp({
  apiKey: "AIzaSyB0_QxDZsGQTvYxOcF1eTaxALMT885DpCQ",
  authDomain: "itn-7-df651.firebaseapp.com",
  databaseURL: "https://itn-7-df651-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "itn-7-df651",
  storageBucket: "itn-7-df651.firebasestorage.app",
  messagingSenderId: "3099123291",
  appId: "1:3099123291:web:43d417a19df6924a64297e"
});
const db = FB ? firebase.database() : null;
/* Protection : App Check (optionnel, colle ici la clé de site reCAPTCHA v3) + connexion anonyme + limitation des essais de code */
const APPCHECK_KEY = "";
try { if (FB && APPCHECK_KEY && firebase.appCheck) firebase.appCheck().activate(APPCHECK_KEY, true); } catch (e) { console.error(e); }
const authReady = FB && firebase.auth ? new Promise((res) => { const off = firebase.auth().onAuthStateChanged((u) => { if (u){ off(); res(u); } }); firebase.auth().signInAnonymously().catch((e) => console.error(e)); }) : Promise.resolve(null);
async function claim(h){
  if (!FB || !firebase.auth) return;
  const u = await Promise.race([authReady, new Promise((r) => setTimeout(() => r(null), 6000))]); if (!u) return;
  const mk = u.uid + ":" + h; if (localStorage.getItem("talco.claimed") === mk) return;
  await Promise.race([db.ref("sessions/" + u.uid).set({ h, t: firebase.database.ServerValue.TIMESTAMP }), new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 8000))]);
  localStorage.setItem("talco.claimed", mk);
}
const NEVER = () => new Promise(() => {});
const ref = (_, p) => FB ? db.ref(p) : { p };
const get = (r) => FB ? r.get() : Promise.reject(new Error("hors ligne"));
const set = (r, v) => FB ? r.set(v) : NEVER();
const update = (r, u) => FB ? r.update(u) : NEVER();
const push = (r) => FB ? r.push() : { key: "o" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7) };
const onValue = (r, cb, err) => {
  if (!FB){ if (r.p === ".info/connected") cb({ val: () => false }); return () => {}; }
  const f = (s) => cb(s); r.on("value", f, err); return () => r.off("value", f);
};
const goOffline = () => FB && db.goOffline();
const goOnline = () => FB && db.goOnline();
if (!FB) addEventListener("online", () => location.reload());
