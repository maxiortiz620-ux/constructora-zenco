(function () {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
  var standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  if (standalone) return;
  var cta = document.querySelector(".hero-main-wrapper .btn-primary");
  if (!cta) return;
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "pwa-install";
  btn.textContent = "INSTALAR APP";
  btn.hidden = true;
  var tip = document.createElement("p");
  tip.className = "pwa-tip";
  tip.hidden = true;
  cta.insertAdjacentElement("afterend", btn);
  btn.insertAdjacentElement("afterend", tip);
  var deferred = null;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (ios) btn.hidden = false;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    btn.hidden = false;
  });
  window.addEventListener("appinstalled", function () {
    btn.hidden = true;
    tip.hidden = true;
    deferred = null;
  });
  btn.addEventListener("click", function () {
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; btn.hidden = true; });
      return;
    }
    tip.textContent = ios
      ? "En iPhone: toca el botón Compartir y luego \"Agregar a pantalla de inicio\"."
      : "Abre el menú del navegador y elige \"Instalar app\" o \"Agregar a pantalla de inicio\".";
    tip.hidden = false;
  });
})();
