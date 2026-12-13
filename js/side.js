/* Barre latérale repliable (tablette / ordinateur) */
function setSide(v){ appEl.dataset.side = v ? "1" : "0"; try { localStorage.setItem("talco.side", v ? "1" : "0"); } catch {} }
setSide(localStorage.getItem("talco.side") !== "0");
$("#sideBtn").onclick = $("#sideBtn2").onclick = () => setSide(appEl.dataset.side === "0");
