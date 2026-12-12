// Menú hamburguesa y encabezado que se oscurece al bajar la página
(function () {
  var header = document.querySelector("header");
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("menu-principal");
  if (!header) return;

  // --- Encabezado: se oscurece y se achica un poco al hacer scroll ---
  function alScroll() {
    if (header.classList.contains("compact")) return;
    header.classList.toggle("scrolled", window.scrollY > 40);
  }
  window.addEventListener("scroll", alScroll, { passive: true });
  alScroll();

  // --- Menú hamburguesa ---
  if (!toggle || !nav) return;

  function abrirCerrar(abrir) {
    toggle.classList.toggle("active", abrir);
    nav.classList.toggle("active", abrir);
    toggle.setAttribute("aria-expanded", abrir ? "true" : "false");
    toggle.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
    document.body.style.overflow = abrir ? "hidden" : "";
    document.body.classList.toggle("menu-abierto", abrir);
  }

  toggle.addEventListener("click", function () {
    abrirCerrar(!nav.classList.contains("active"));
  });

  // Se cierra al elegir una opción, con Escape o si se agranda la pantalla
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) abrirCerrar(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") abrirCerrar(false);
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 768) abrirCerrar(false);
  });
})();

// --- Galerías: si una imagen no existe todavía, se muestra el recuadro "Aquí irá la imagen" ---
(function () {
  document.querySelectorAll(".gallery-slot img").forEach(function (img) {
    function sinImagen() { img.style.display = "none"; img.parentElement.classList.add("empty"); }
    img.addEventListener("error", sinImagen);
    if (img.complete && img.naturalWidth === 0) sinImagen();
  });
})();

// --- Visor de fotos: al tocar una imagen de una galería o de proyectos se abre en grande ---
(function () {
  var SEL = ".gallery-slot img, .project-card img";
  var caja = null, grande = null, pie = null, btnPrev = null, btnSig = null, btnCerrar = null;
  var lista = [], pos = 0, previo = null, inicioX = null;

  function utilizable(i) {
    return i.naturalWidth > 0 && i.style.display !== "none" && !i.closest(".oculto");
  }

  function construir() {
    caja = document.createElement("div");
    caja.className = "lightbox";
    caja.setAttribute("role", "dialog");
    caja.setAttribute("aria-modal", "true");
    caja.setAttribute("aria-label", "Galería de imágenes");
    caja.hidden = true;

    btnCerrar = document.createElement("button");
    btnCerrar.type = "button"; btnCerrar.className = "lb-btn lb-cerrar";
    btnCerrar.setAttribute("aria-label", "Cerrar"); btnCerrar.textContent = "\u00D7";

    btnPrev = document.createElement("button");
    btnPrev.type = "button"; btnPrev.className = "lb-btn lb-prev";
    btnPrev.setAttribute("aria-label", "Imagen anterior"); btnPrev.textContent = "\u2039";

    btnSig = document.createElement("button");
    btnSig.type = "button"; btnSig.className = "lb-btn lb-sig";
    btnSig.setAttribute("aria-label", "Imagen siguiente"); btnSig.textContent = "\u203A";

    var figura = document.createElement("figure");
    grande = document.createElement("img");
    grande.className = "lb-img"; grande.alt = "";
    pie = document.createElement("figcaption");
    pie.className = "lb-pie";
    figura.appendChild(grande); figura.appendChild(pie);

    caja.appendChild(btnCerrar); caja.appendChild(btnPrev);
    caja.appendChild(figura); caja.appendChild(btnSig);
    document.body.appendChild(caja);

    btnCerrar.addEventListener("click", cerrar);
    btnPrev.addEventListener("click", function () { ir(-1); });
    btnSig.addEventListener("click", function () { ir(1); });
    caja.addEventListener("click", function (e) { if (e.target === caja || e.target === figura) cerrar(); });
    caja.addEventListener("touchstart", function (e) { inicioX = e.changedTouches[0].clientX; }, { passive: true });
    caja.addEventListener("touchend", function (e) {
      if (inicioX === null) return;
      var dx = e.changedTouches[0].clientX - inicioX; inicioX = null;
      if (Math.abs(dx) > 50) ir(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  function pintar() {
    var i = lista[pos];
    grande.src = i.currentSrc || i.src;
    grande.alt = i.alt || "";
    pie.textContent = (i.alt ? i.alt + " \u00B7 " : "") + (pos + 1) + " / " + lista.length;
    var varias = lista.length > 1;
    btnPrev.hidden = !varias; btnSig.hidden = !varias;
  }

  function ir(d) { pos = (pos + d + lista.length) % lista.length; pintar(); }

  function abrir(img) {
    var grupo = img.closest(".detail-gallery, .project-grid") || document;
    lista = [].slice.call(grupo.querySelectorAll(SEL)).filter(utilizable);
    pos = lista.indexOf(img);
    if (pos < 0) return;
    if (!caja) construir();
    previo = document.activeElement;
    pintar();
    caja.hidden = false;
    document.body.style.overflow = "hidden";
    btnCerrar.focus();
  }

  function cerrar() {
    if (!caja || caja.hidden) return;
    caja.hidden = true;
    grande.removeAttribute("src");
    document.body.style.overflow = "";
    if (previo && previo.focus) previo.focus();
  }

  document.addEventListener("click", function (e) {
    var img = e.target.closest ? e.target.closest(SEL) : null;
    if (img && utilizable(img)) abrir(img);
  });

  document.addEventListener("keydown", function (e) {
    if (caja && !caja.hidden) {
      if (e.key === "Escape") cerrar();
      else if (e.key === "ArrowRight" && lista.length > 1) ir(1);
      else if (e.key === "ArrowLeft" && lista.length > 1) ir(-1);
      else if (e.key === "Tab") {
        var foco = [btnCerrar, btnPrev, btnSig].filter(function (b) { return !b.hidden; });
        var n = foco.indexOf(document.activeElement);
        e.preventDefault();
        foco[(n + (e.shiftKey ? -1 : 1) + foco.length) % foco.length].focus();
      }
      return;
    }
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(SEL) && utilizable(e.target)) {
      e.preventDefault(); abrir(e.target);
    }
  });

  // Las imágenes cargadas se pueden usar con teclado y lectores de pantalla
  document.querySelectorAll(SEL).forEach(function (img) {
    function marcar() {
      if (img.naturalWidth > 0) {
        img.setAttribute("tabindex", "0");
        img.setAttribute("role", "button");
        img.setAttribute("aria-label", "Ampliar imagen: " + (img.alt || ""));
      }
    }
    img.addEventListener("load", marcar);
    marcar();
  });
})();

// --- Botón "volver arriba" ---
(function () {
  var b = document.querySelector(".to-top");
  if (!b) return;
  function revisar() { b.classList.toggle("visible", window.scrollY > 700); }
  window.addEventListener("scroll", revisar, { passive: true });
  revisar();
  b.addEventListener("click", function () {
    var menos = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: menos ? "auto" : "smooth" });
  });
})();
