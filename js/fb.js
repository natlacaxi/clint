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
