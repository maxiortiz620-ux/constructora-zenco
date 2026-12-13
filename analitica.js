// Estadísticas de visitas SIN cookies, con Umami Cloud (plan gratuito).
//
// PARA ACTIVARLAS:
//  1. Crea una cuenta gratis en https://cloud.umami.is y agrega tu sitio.
//  2. Copia el "Website ID" (un código largo con guiones).
//  3. Pégalo entre las comillas de la línea de abajo y sube este archivo.
// Mientras esté vacío, no se carga nada ni se envía ningún dato.
(function () {
  var WEBSITE_ID = "b3ffbbe2-97c1-4ff9-846d-7b6b3c4792e4";
  if (!WEBSITE_ID) return;

  var s = document.createElement("script");
  s.defer = true;
  s.src = "https://cloud.umami.is/script.js";
  s.setAttribute("data-website-id", WEBSITE_ID);
  s.setAttribute("data-domains", "maxiortiz620-ux.github.io");   // no cuenta visitas de copias locales
  s.setAttribute("data-do-not-track", "true");   // respeta a quien pide no ser medido
  document.head.appendChild(s);

  // Cada evento lleva la página donde ocurrió (ej. /casas.html) para saber de dónde vienen los clientes
  function evento(nombre) {
    try {
      if (window.umami && window.umami.track) {
        var pagina = location.pathname.replace(/^\/constructora-zenco/, "") || "/";
        window.umami.track(nombre, { pagina: pagina });
      }
    } catch (e) {}
  }

  // Cuántas personas tocan WhatsApp, correo o teléfono
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var h = a.getAttribute("href") || "";
    if (h.indexOf("wa.me") > -1) evento("clic-whatsapp");
    else if (h.indexOf("mailto:") === 0) evento("clic-correo");
    else if (h.indexOf("tel:") === 0) evento("clic-telefono");
  });

  // Cuántas solicitudes de cotización se envían
  document.addEventListener("zenco:cotizacion", function () { evento("cotizacion-enviada"); });
})();
