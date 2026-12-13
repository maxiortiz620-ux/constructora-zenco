// Código de la página principal: intro, título animado, cotizador por pasos y proyectos

// --- Intro: se cierra sola (o al hacer clic) y recién ahí parte la animación del hero ---
(function () {
  var raiz = document.documentElement;
  var intro = document.getElementById("intro");
  if (!intro) return;
  if (!raiz.classList.contains("intro-on")) { intro.remove(); return; }
  var cerrada = false;
  function cerrar() {
    if (cerrada) return;
    cerrada = true;
    intro.classList.add("saliendo");
    raiz.classList.remove("intro-on");
    setTimeout(function () { intro.remove(); }, 900);
  }
  var comoApp = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  setTimeout(cerrar, comoApp ? 1200 : 2800);
  intro.addEventListener("click", cerrar);
})();

// --- Título animado: el texto ya está en el HTML; el script solo lo separa en letras ---
(function () {
  var titulo = document.getElementById("titulo-animado");
  if (!titulo) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var texto = titulo.textContent.trim();
  titulo.textContent = "";
  texto.split("").forEach(function (letra, indice) {
    var span = document.createElement("span");
    span.textContent = letra;
    span.setAttribute("aria-hidden", "true");
    span.style.animationDelay = (indice * 0.15) + "s";
    titulo.appendChild(span);
  });
})();

// --- Cotizador por pasos ---
(function () {
  var form = document.getElementById("form-contacto");
  if (!form) return;
  var pasos = [].slice.call(form.querySelectorAll(".quote-step"));
  var barra = form.querySelector(".quote-bar");
  var etiqueta = document.getElementById("quote-label");
  var btnAtras = document.getElementById("q-atras");
  var btnSig = document.getElementById("q-sig");
  var btnEnviar = document.getElementById("q-enviar");
  var estado = document.getElementById("form-status");
  var actual = 0;
  var cargadaEn = Date.now();
  var ultimo = pasos.length - 1;

  form.classList.add("js-steps");
  form.noValidate = true;   // validamos paso a paso con mensajes propios

  function avisar(clase, texto) {
    estado.className = "form-status" + (clase ? " " + clase : "");
    estado.textContent = texto;
  }

  function mostrar(i, enfocar) {
    actual = i;
    pasos.forEach(function (p, n) { p.classList.toggle("activo", n === i); });
    barra.style.width = ((i + 1) / pasos.length * 100) + "%";
    etiqueta.textContent = "Paso " + (i + 1) + " de " + pasos.length;
    btnAtras.hidden = (i === 0);
    btnSig.hidden = (i === ultimo);
    btnEnviar.hidden = (i !== ultimo);
    avisar("", "");
    if (enfocar) {
      var leyenda = pasos[i].querySelector("legend");
      if (leyenda) { leyenda.setAttribute("tabindex", "-1"); leyenda.focus({ preventScroll: true }); }
    }
  }

  // Devuelve true si el paso es válido; si no, muestra el motivo
  function validar(i) {
    var campos = [].slice.call(pasos[i].querySelectorAll("input, textarea"));
    for (var k = 0; k < campos.length; k++) {
      var c = campos[k];
      if (c.name === "_honey") continue;
      if (!c.checkValidity()) {
        var texto = c.type === "radio" ? "Elige una opción para continuar."
          : c.type === "checkbox" ? "Debes aceptar la política de privacidad para enviar."
          : (c.validity.valueMissing ? "Completa este campo para continuar." : (c.title || c.validationMessage));
        avisar("error", texto);
        c.focus();
        return false;
      }
    }
    return true;
  }

  // Arma el mensaje de WhatsApp con los datos que la persona escribió en el cotizador
  function prepararWhatsApp(datos) {
    var caja = document.getElementById("quote-wa");
    var enlace = document.getElementById("quote-wa-link");
    if (!caja || !enlace) return;
    function v(nombre, max) {
      var x = String(datos.get(nombre) || "").replace(/\s+/g, " ").trim().slice(0, max || 120);
      return x || "-";
    }
    var tipo = v("Tipo de proyecto", 60);
    var texto =
      "Hola, vengo desde la página web de ZENCO y quiero cotizar" + (tipo !== "-" ? ": " + tipo : "") + "\n\n" +
      "*DATOS DEL CLIENTE*\n" +
      "Cliente: " + v("Nombre", 80) + "\n" +
      "Correo: " + v("Correo", 100) + "\n" +
      "Teléfono: " + v("Telefono", 20) + "\n" +
      "Ciudad o comuna: " + v("Ciudad o comuna", 80) + "\n\n" +
      "*DATOS DEL PROYECTO*\n" +
      "Tipo de proyecto: " + tipo + "\n" +
      "Metros cuadrados aproximados: " + v("Metros cuadrados aproximados", 30) + "\n" +
      "Para cuándo lo necesito: " + v("Plazo", 40) + "\n" +
      "Presupuesto estimado: " + v("Presupuesto estimado", 40) + "\n\n" +
      "*MENSAJE*\n" +
      "Mensaje: " + v("Mensaje", 500);
    enlace.href = "https://wa.me/56958478140?text=" + encodeURIComponent(texto);
    caja.hidden = false;
  }

  btnSig.addEventListener("click", function () { if (validar(actual)) mostrar(actual + 1, true); });
  btnAtras.addEventListener("click", function () { mostrar(actual - 1, true); });

  // Enter avanza de paso en lugar de enviar el formulario antes de tiempo
  form.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT" && actual < ultimo) {
      e.preventDefault();
      btnSig.click();
    }
  });

  // Si llegan desde la página de un servicio, se marca el tipo de proyecto y se salta al paso 2
  var servicio = new URLSearchParams(window.location.search).get("servicio");
  if (servicio) {
    var opciones = [].slice.call(form.querySelectorAll("input[name='Tipo de proyecto']"));
    var elegida = opciones.filter(function (o) { return o.value === servicio; })[0];
    if (elegida) { elegida.checked = true; mostrar(1, false); } else { mostrar(0, false); }
  } else {
    mostrar(0, false);
  }

  // Correo automático de confirmación para el cliente, enviado con EmailJS desde el Gmail de ZENCO.
  // La "public key" de EmailJS es pública por diseño (se usa desde el navegador).
  function enviarConfirmacion(d) {
    var correo = String(d.get("Correo") || "").trim();
    if (!correo) return;
    try {
      fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: "service_u0bq9p8",
          template_id: "template_flpcg76",
          user_id: "4-S5fVZbS--qNudFX",
          template_params: {
            correo: correo,
            nombre: String(d.get("Nombre") || "").trim().split(" ")[0] || "",
            tipo: String(d.get("Tipo de proyecto") || "tu proyecto")
          }
        })
      }).catch(function () {});
    } catch (e) {}
  }

  // Aviso instantáneo al celular de ZENCO (app ntfy). Solo envía el tipo de proyecto, nunca datos del cliente.
  function avisarCelular(d) {
    try {
      fetch("https://ntfy.sh/zenco-cotiza-ff8c5640cbd8", {
        method: "POST",
        headers: { "Title": "Nueva cotizacion ZENCO", "Tags": "house", "Priority": "high" },
        body: "Llego una solicitud de cotizacion: " + String(d.get("Tipo de proyecto") || "sin tipo").slice(0, 60) + ". Revisa el correo de ZENCO."
      }).catch(function () {});
    } catch (e) {}
  }

  // Guarda una copia de cada cotización en la base de datos (Supabase) para el panel.
  // La clave "publishable" es pública por diseño: solo permite AGREGAR cotizaciones, no leerlas.
  function guardarEnBase(d) {
    var v = function (k) { var x = d.get(k); return x ? String(x).trim() : null; };
    try {
      fetch("https://dohngymvkmkvjazymtlb.supabase.co/rest/v1/cotizaciones", {
        method: "POST",
        headers: {
          "apikey": "sb_publishable_p9i_MzexFqvA-txZgVlejQ_CD1o80ox",
          "Content-Type": "application/json",
          "Prefer": "return=minimal"
        },
        body: JSON.stringify({
          tipo: v("Tipo de proyecto") || "Sin tipo",
          ciudad: v("Ciudad o comuna") || "",
          metros: v("Metros cuadrados aproximados"),
          plazo: v("Plazo"),
          presupuesto: v("Presupuesto estimado"),
          nombre: v("Nombre") || "",
          telefono: v("Telefono") || "",
          correo: v("Correo") || "",
          mensaje: v("Mensaje"),
          origen: (document.referrer || "directo").slice(0, 200)
        })
      }).catch(function () {});
    } catch (err) {}
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (actual < ultimo) { btnSig.click(); return; }

    for (var i = 0; i <= ultimo; i++) {
      if (!validar(i)) { if (i !== actual) mostrar(i, true); return; }
    }

    // Protecciones contra robots: campo trampa, envío demasiado rápido y reenvíos seguidos
    var trampa = form.querySelector("[name='_honey']");
    if (trampa && trampa.value) return;
    if (Date.now() - cargadaEn < 3000) { avisar("error", "Espera un momento e inténtalo nuevamente."); return; }
    var previo = 0;
    try { previo = parseInt(sessionStorage.getItem("zencoUltimoEnvio") || "0", 10); } catch (err) {}
    if (Date.now() - previo < 30000) { avisar("error", "Ya enviaste una solicitud hace un momento. Espera unos segundos."); return; }

    var datos = new FormData(form);
    datos.set("_subject", "Nueva solicitud de cotización: " + (datos.get("Tipo de proyecto") || "sin tipo"));
    avisar("", "Enviando…");
    btnEnviar.disabled = true;
    guardarEnBase(datos);

    fetch("https://formsubmit.co/ajax/empresa.zenco@gmail.com", {
      method: "POST",
      headers: { "Accept": "application/json" },
      body: datos
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (!res.ok || res.d.success === "false" || res.d.success === false) throw new Error("envio");
        prepararWhatsApp(datos);
        enviarConfirmacion(datos);
        avisarCelular(datos);
        form.reset();
        try { sessionStorage.setItem("zencoUltimoEnvio", String(Date.now())); } catch (err) {}
        form.classList.add("enviado");
        document.dispatchEvent(new CustomEvent("zenco:cotizacion"));
        avisar("ok", "¡Gracias! Recibimos tu solicitud. Te contactaremos pronto para coordinar una reunión.");
      })
      .catch(function () {
        estado.className = "form-status error";
        estado.textContent = "No pudimos enviar la solicitud. Escríbenos por ";
        var wa = document.createElement("a");
        wa.href = "https://wa.me/56958478140"; wa.target = "_blank"; wa.rel = "noopener noreferrer";
        wa.textContent = "WhatsApp";
        var correo = document.createElement("a");
        correo.href = "mailto:empresa.zenco@gmail.com"; correo.textContent = "empresa.zenco@gmail.com";
        estado.appendChild(wa);
        estado.appendChild(document.createTextNode(" o a "));
        estado.appendChild(correo);
        estado.appendChild(document.createTextNode("."));
      })
      .then(function () { btnEnviar.disabled = false; });
  });
})();

// --- Proyectos: la sección solo aparece cuando hay fotos reales; los filtros se arman solos ---
(function () {
  var seccion = document.getElementById("proyectos");
  if (!seccion) return;
  var tarjetas = [].slice.call(seccion.querySelectorAll(".project-card"));
  var contenedorFiltros = seccion.querySelector(".project-filters");
  var etiquetas = {
    casas: "Casas", remodelaciones: "Remodelaciones", habilitacion: "Habilitación comercial",
    terrazas: "Terrazas y quinchos", gestion: "Gestión de obra"
  };
  var pendientes = tarjetas.length;
  if (!pendientes) return;

  function listo() {
    pendientes--;
    if (pendientes > 0) return;
    var vivas = tarjetas.filter(function (t) { return t.isConnected; });
    if (!vivas.length) return;
    seccion.hidden = false;

    var categorias = [];
    vivas.forEach(function (t) { if (categorias.indexOf(t.dataset.categoria) < 0) categorias.push(t.dataset.categoria); });
    if (categorias.length < 2) return;   // con una sola categoría no hace falta filtrar

    function chip(texto, valor) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "filter-chip"; b.textContent = texto;
      b.setAttribute("aria-pressed", valor === "todos" ? "true" : "false");
      b.dataset.filtro = valor;
      contenedorFiltros.appendChild(b);
    }
    chip("Todos", "todos");
    categorias.forEach(function (c) { chip(etiquetas[c] || c, c); });
    contenedorFiltros.hidden = false;

    contenedorFiltros.addEventListener("click", function (e) {
      var b = e.target.closest(".filter-chip");
      if (!b) return;
      [].forEach.call(contenedorFiltros.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      vivas.forEach(function (t) {
        t.classList.toggle("oculto", b.dataset.filtro !== "todos" && t.dataset.categoria !== b.dataset.filtro);
      });
    });
  }

  tarjetas.forEach(function (t) {
    var img = t.querySelector("img");
    function ok() { listo(); }
    function falla() { t.remove(); listo(); }
    if (!img) { falla(); return; }
    if (img.complete) { (img.naturalWidth > 0 ? ok : falla)(); return; }
    img.addEventListener("load", ok);
    img.addEventListener("error", falla);
  });
})();
