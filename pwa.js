// App de ZENCO: service worker, instalación (Android, iPhone, iPad y computador) y modo "app".
(function () {
  "use strict";

  // 1) Service worker: abre rápido y funciona sin conexión (en todas las páginas)
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  var ua = navigator.userAgent || "";
  var esIOS = /iphone|ipad|ipod/i.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);   // iPad con Safari de escritorio
  var enApp = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
    window.navigator.standalone === true;
  // Navegadores dentro de otras apps (Instagram, Facebook...) no pueden instalar: hay que abrir Safari
  var enAppSocial = esIOS && /FBAN|FBAV|Instagram|Line\/|MicroMessenger|Twitter|TikTok|Snapchat/i.test(ua);

  var raiz = document.documentElement;
  var svgCompartir = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l4.2 4.2-1.4 1.4L13 5.8V15h-2V5.8L9.2 7.6 7.8 6.2 12 2zM5 10h3v2H7v8h10v-8h-1v-2h3v12H5V10z"/></svg>';
  var svgMas = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h16a1 1 0 011 1v16a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1zm1 2v14h14V5H5zm6 3h2v3h3v2h-3v3h-2v-3H8v-2h3V8z"/></svg>';

  // ---------- Modo app: barra inferior tipo aplicación ----------
  function armarBarraApp() {
    var barra = document.querySelector(".mobile-bar");
    if (!barra || barra.querySelector(".mb-tab")) return;
    raiz.classList.add("app-mode");

    var ruta = location.pathname.split("/").pop() || "index.html";
    var enInicio = (ruta === "" || ruta === "index.html");
    var enServicio = !enInicio && ruta !== "privacidad.html";

    function pestana(href, etiqueta, icono, activa) {
      var a = document.createElement("a");
      a.href = href;
      a.className = "mb-btn mb-tab" + (activa ? " activa" : "");
      if (activa) a.setAttribute("aria-current", "page");
      a.innerHTML = icono + "<span></span>";
      a.lastChild.textContent = etiqueta;
      return a;
    }
    var iInicio = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3l9-8z"/></svg>';
    var iServ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4V4zm9 0h7v7h-7V4zM4 13h7v7H4v-7zm9 0h7v7h-7v-7z"/></svg>';
    var iTel = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.6a1 1 0 01-.25 1L6.6 10.8z"/></svg>';

    barra.insertBefore(pestana("index.html", "Inicio", iInicio, enInicio), barra.firstChild);
    barra.insertBefore(pestana("index.html#servicios", "Servicios", iServ, enServicio), barra.children[1]);
    var tel = pestana("tel:+56958478140", "Llamar", iTel, false);
    barra.insertBefore(tel, barra.querySelector(".mb-wa"));
  }

  if (enApp) {
    raiz.classList.add("app-mode");
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", armarBarraApp);
    else armarBarraApp();
    return;   // ya está instalada: no se muestra nada de instalación
  }

  // ---------- Instalación ----------
  var diferido = null;                 // aviso de instalación de Chrome / Edge / Android
  var botonHero = null, aviso = null, hoja = null, previo = null;

  function puedeInstalar() { return esIOS || !!diferido; }

  function recordarCierre() {
    try { localStorage.setItem("zencoPwaCierre", String(Date.now())); } catch (e) {}
  }
  function cerradoRecien() {
    try {
      var t = parseInt(localStorage.getItem("zencoPwaCierre") || "0", 10);
      return Date.now() - t < 14 * 24 * 3600 * 1000;
    } catch (e) { return false; }
  }

  function instalar() {
    if (diferido) {
      var ev = diferido;
      diferido = null;
      ev.prompt();
      ev.userChoice.then(function (r) {
        if (r && r.outcome === "accepted") { ocultarTodo(); }
        else { diferido = ev; }          // si lo canceló, puede intentarlo de nuevo
      });
      return;
    }
    abrirHoja();
  }

  function ocultarTodo() {
    if (botonHero) botonHero.hidden = true;
    cerrarAviso(false);
    cerrarHoja();
  }

  // ---------- Hoja con los pasos (iPhone / iPad / navegadores sin aviso automático) ----------
  function abrirHoja() {
    if (!hoja) construirHoja();
    previo = document.activeElement;
    hoja.hidden = false;
    document.body.classList.add("hoja-abierta");
    hoja.querySelector(".pwa-cerrar").focus();
  }

  function cerrarHoja() {
    if (!hoja || hoja.hidden) return;
    hoja.hidden = true;
    document.body.classList.remove("hoja-abierta");
    if (previo && previo.focus) previo.focus();
  }

  function paso(n, html) {
    return '<li><span class="pwa-n">' + n + '</span><span class="pwa-t">' + html + '</span></li>';
  }

  function construirHoja() {
    hoja = document.createElement("div");
    hoja.className = "pwa-hoja";
    hoja.hidden = true;
    hoja.setAttribute("role", "dialog");
    hoja.setAttribute("aria-modal", "true");
    hoja.setAttribute("aria-labelledby", "pwa-titulo");

    var cuerpo;
    if (enAppSocial) {
      cuerpo =
        '<p class="pwa-lead">Este navegador no permite instalar la app.</p>' +
        '<ol class="pwa-pasos">' +
        paso(1, 'Toca los tres puntos o el ícono de Safari de esta pantalla.') +
        paso(2, 'Elige <strong>Abrir en Safari</strong>.') +
        paso(3, 'Vuelve a tocar <strong>Instalar app</strong>.') +
        '</ol>';
    } else if (esIOS) {
      cuerpo =
        '<p class="pwa-lead">Se instala en 3 toques, sin pasar por la App Store.</p>' +
        '<ol class="pwa-pasos">' +
        paso(1, 'Toca el botón <strong>Compartir</strong> <span class="pwa-ico">' + svgCompartir + '</span> de tu navegador (abajo en Safari, arriba a la derecha en Chrome).') +
        paso(2, 'Baja en el menú y elige <strong>Agregar a pantalla de inicio</strong> <span class="pwa-ico">' + svgMas + '</span>.') +
        paso(3, 'Toca <strong>Agregar</strong>. El ícono de ZENCO queda en tu pantalla de inicio.') +
        '</ol>';
    } else {
      cuerpo =
        '<p class="pwa-lead">Tu navegador no muestra el aviso automático.</p>' +
        '<ol class="pwa-pasos">' +
        paso(1, 'Abre el <strong>menú del navegador</strong> (los tres puntos o la barra de direcciones).') +
        paso(2, 'Elige <strong>Instalar app</strong> o <strong>Agregar a pantalla de inicio</strong>.') +
        paso(3, 'Confirma. ZENCO queda como una app más en tu equipo.') +
        '</ol>';
    }

    hoja.innerHTML =
      '<div class="pwa-fondo"></div>' +
      '<div class="pwa-panel">' +
        '<button type="button" class="pwa-cerrar" aria-label="Cerrar">\u00D7</button>' +
        '<img class="pwa-logo" src="icon-192.png" alt="" width="64" height="64">' +
        '<h2 id="pwa-titulo">Instala la app de ZENCO</h2>' + cuerpo +
        '<button type="button" class="pwa-ok">Entendido</button>' +
        (esIOS && !enAppSocial ? '<span class="pwa-flecha" aria-hidden="true"></span>' : '') +
      '</div>';
    document.body.appendChild(hoja);

    hoja.querySelector(".pwa-fondo").addEventListener("click", cerrarHoja);
    hoja.querySelector(".pwa-cerrar").addEventListener("click", cerrarHoja);
    hoja.querySelector(".pwa-ok").addEventListener("click", cerrarHoja);
    hoja.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { cerrarHoja(); return; }
      if (e.key === "Tab") {
        var f = [].slice.call(hoja.querySelectorAll("button"));
        var i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
  }

  // ---------- Botón en la portada ----------
  function crearBotonHero() {
    var cta = document.querySelector(".hero-main-wrapper .btn-primary");
    if (!cta) return;
    botonHero = document.createElement("button");
    botonHero.type = "button";
    botonHero.className = "pwa-install";
    botonHero.textContent = "INSTALAR APP";
    botonHero.hidden = !puedeInstalar();
    botonHero.addEventListener("click", instalar);
    cta.insertAdjacentElement("afterend", botonHero);
  }

  // ---------- Aviso discreto para instalar (aparece una vez, se puede cerrar) ----------
  function mostrarAviso() {
    if (aviso || !puedeInstalar() || cerradoRecien()) return;
    try { if (sessionStorage.getItem("zencoPwaAviso") === "1") return; } catch (e) {}
    if (document.body.classList.contains("menu-abierto")) return;

    aviso = document.createElement("div");
    aviso.className = "pwa-aviso";
    aviso.setAttribute("role", "region");
    aviso.setAttribute("aria-label", "Instalar la app de ZENCO");
    aviso.innerHTML =
      '<img src="icon-192.png" alt="" width="40" height="40">' +
      '<div class="pwa-aviso-t"><strong>App de ZENCO</strong><span>Cotiza y escríbenos con un toque</span></div>' +
      '<button type="button" class="pwa-aviso-ok">Instalar</button>' +
      '<button type="button" class="pwa-aviso-x" aria-label="Cerrar aviso">\u00D7</button>';
    document.body.appendChild(aviso);
    requestAnimationFrame(function () { aviso.classList.add("visible"); });
    try { sessionStorage.setItem("zencoPwaAviso", "1"); } catch (e) {}

    aviso.querySelector(".pwa-aviso-ok").addEventListener("click", function () { cerrarAviso(false); instalar(); });
    aviso.querySelector(".pwa-aviso-x").addEventListener("click", function () { cerrarAviso(true); });
  }

  function cerrarAviso(recordar) {
    if (!aviso) return;
    if (recordar) recordarCierre();
    var a = aviso; aviso = null;
    a.classList.remove("visible");
    setTimeout(function () { a.remove(); }, 400);
  }

  // ---------- Eventos ----------
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    diferido = e;
    if (botonHero) botonHero.hidden = false;
    setTimeout(mostrarAviso, 6000);
  });
  window.addEventListener("appinstalled", function () { diferido = null; ocultarTodo(); });

  function iniciar() {
    crearBotonHero();
    if (esIOS) setTimeout(mostrarAviso, 8000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
