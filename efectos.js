// Aparición suave de los bloques al hacer scroll.
// Si el navegador no lo soporta o el visitante prefiere menos movimiento, todo se ve normal.
(function () {
  var menos = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window) || menos) return;

  var selectores = [
    ".about-grid > *", ".services-header", ".service-card",
    ".process-header", ".process-step", ".contact-grid > *",
    ".map-grid > *", ".detail-block", ".gallery-slot", ".other-services li"
  ];
  var elementos = document.querySelectorAll(selectores.join(","));
  if (!elementos.length) return;

  document.documentElement.classList.add("reveal-on");
  elementos.forEach(function (el) {
    var pos = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.classList.add("reveal");
    el.style.transitionDelay = Math.min(pos, 5) * 0.08 + "s";
  });

  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      el.classList.add("visible");
      observador.unobserve(el);
      // Se limpia al terminar para no interferir con los efectos hover
      setTimeout(function () {
        el.classList.remove("reveal", "visible");
        el.style.transitionDelay = "";
      }, 1400);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  elementos.forEach(function (el) { observador.observe(el); });
})();
