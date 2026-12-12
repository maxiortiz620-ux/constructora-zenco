// Se ejecuta en el <head>: decide si se muestra la intro (una vez por visita)
(function () {
  var sinMovimiento = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var yaVista = false;
  try { yaVista = sessionStorage.getItem("zencoIntro") === "1"; } catch (e) {}
  if (!sinMovimiento && !yaVista) {
    document.documentElement.classList.add("intro-on");
    try { sessionStorage.setItem("zencoIntro", "1"); } catch (e) {}
  }
})();
