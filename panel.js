// Panel personal de ZENCO: cotizaciones reales desde la base de datos (Supabase).
// Entrada con enlace al correo; solo los usuarios creados en Supabase pueden entrar.
(function () {
  "use strict";
  var SB = "https://dohngymvkmkvjazymtlb.supabase.co";
  var KEY = "sb_publishable_p9i_MzexFqvA-txZgVlejQ_CD1o80ox";
  var NS = "http://www.w3.org/2000/svg";
  var ESTADOS = ["Nueva", "Contactada", "En cotización", "Ganada", "Perdida"];
  var MESES = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function sv(tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function $(id) { return document.getElementById(id); }

  // ---- Sesión ----
  var sesion = null;
  function guardarSesion(s) { sesion = s; try { if (s) localStorage.setItem("zencoSesion", JSON.stringify(s)); else localStorage.removeItem("zencoSesion"); } catch (e) {} }
  function leerSesion() { try { return JSON.parse(localStorage.getItem("zencoSesion") || "null"); } catch (e) { return null; } }
  function desdeEnlace() {
    if (!location.hash || location.hash.length < 2) return null;
    var p = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, "", location.pathname + location.search);
    if (p.get("error_description")) { mensaje("error", "El enlace no es válido o ya venció. Pide uno nuevo."); return null; }
    if (!p.get("access_token")) return null;
    return { at: p.get("access_token"), rt: p.get("refresh_token"), exp: Date.now() + (parseInt(p.get("expires_in") || "3600", 10) - 60) * 1000 };
  }
  function renovar() {
    if (!sesion || !sesion.rt) return Promise.reject(new Error("sin sesión"));
    return fetch(SB + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST", headers: { "apikey": KEY, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: sesion.rt })
    }).then(function (r) { if (!r.ok) throw new Error("renovar"); return r.json(); })
      .then(function (d) { guardarSesion({ at: d.access_token, rt: d.refresh_token, exp: Date.now() + (d.expires_in - 60) * 1000 }); });
  }
  function token() { return sesion && Date.now() < sesion.exp ? Promise.resolve(sesion.at) : renovar().then(function () { return sesion.at; }); }
  function api(ruta, opciones) {
    return token().then(function (t) {
      opciones = opciones || {};
      opciones.headers = Object.assign({ "apikey": KEY, "Authorization": "Bearer " + t, "Content-Type": "application/json" }, opciones.headers || {});
      return fetch(SB + "/rest/v1/" + ruta, opciones);
    }).then(function (r) { if (r.status === 401) { salir(); throw new Error("401"); } if (!r.ok) throw new Error("api " + r.status); return r.status === 204 ? null : r.json(); });
  }
  function mensaje(tipo, txt) { var m = $("msg-acceso"); m.className = "msg " + tipo; m.textContent = txt; }
  function mostrarAcceso() { $("acceso").hidden = false; $("contenido").hidden = true; $("tabs").hidden = true; $("salir").hidden = true; }
  function mostrarPanel() { $("acceso").hidden = true; $("contenido").hidden = false; $("tabs").hidden = false; $("salir").hidden = false; }
  function salir() {
    var t = sesion && sesion.at; guardarSesion(null); mostrarAcceso();
    if (t) fetch(SB + "/auth/v1/logout", { method: "POST", headers: { "apikey": KEY, "Authorization": "Bearer " + t } }).catch(function () {});
  }
  $("salir").addEventListener("click", salir);
  $("f-acceso").addEventListener("submit", function (e) {
    e.preventDefault();
    var correo = $("correo-acceso").value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) { mensaje("error", "Escribe un correo válido."); return; }
    mensaje("", "Enviando…");
    var vuelta = location.origin + location.pathname;
    fetch(SB + "/auth/v1/otp?redirect_to=" + encodeURIComponent(vuelta), {
      method: "POST", headers: { "apikey": KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email: correo, create_user: false })
    }).then(function (r) {
      if (r.ok) mensaje("ok", "Listo. Revisa tu correo y abre el enlace desde este mismo equipo.");
      else if (r.status === 429) mensaje("error", "Ya pediste un enlace hace poco. Espera un minuto e inténtalo de nuevo.");
      else mensaje("error", "Ese correo no tiene acceso al panel.");
    }).catch(function () { mensaje("error", "No hay conexión. Inténtalo de nuevo."); });
  });

  // ---- Navegación ----
  var tabs = document.querySelectorAll(".tabs button");
  [].forEach.call(tabs, function (b) {
    b.addEventListener("click", function () {
      [].forEach.call(tabs, function (x) { x.classList.toggle("activa", x === b); });
      [].forEach.call(document.querySelectorAll(".vista"), function (v) { v.classList.toggle("activa", v.id === "v-" + b.dataset.v); });
      window.scrollTo(0, 0);
    });
  });

  // ---- Datos ----
  var cotizaciones = [];
  function cargar() {
    return api("cotizaciones?select=*&order=creada.desc").then(function (d) { cotizaciones = d || []; pintar(); });
  }
  function clave(f) { return f.getFullYear() * 12 + f.getMonth(); }
  function contar(campo, vacio) {
    var c = {}; cotizaciones.forEach(function (q) { var k = (q[campo] || vacio || "").trim(); if (k) c[k] = (c[k] || 0) + 1; });
    return Object.keys(c).map(function (k) { return [k, c[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
  }
  function kpis() {
    var hoy = clave(new Date()), mes = 0, ant = 0;
    cotizaciones.forEach(function (q) { var k = clave(new Date(q.creada)); if (k === hoy) mes++; else if (k === hoy - 1) ant++; });
    $("k-mes").textContent = mes; $("k-ant").textContent = ant;
    $("k-nue").textContent = cotizaciones.filter(function (q) { return q.estado === "Nueva"; }).length;
    $("k-proc").textContent = cotizaciones.filter(function (q) { return q.estado === "Contactada" || q.estado === "En cotización"; }).length;
    $("k-gan").textContent = cotizaciones.filter(function (q) { return q.estado === "Ganada"; }).length;
    $("k-tot").textContent = cotizaciones.length;
  }
  function barras(id, vals, labs) {
    var g = $(id); g.textContent = "";
    var n = vals.length, max = Math.max.apply(null, vals) || 1, paso = 300 / n, ancho = Math.min(30, paso * 0.7);
    vals.forEach(function (v, i) {
      var h = v / max * 90, x = 10 + i * paso + (paso - ancho) / 2, ult = i === n - 1;
      g.appendChild(sv("rect", { x: x, y: 118 - h, width: ancho, height: Math.max(h, 0.5), rx: 3, class: "barra" + (ult ? " hoy" : "") }));
      var t = sv("text", { x: x + ancho / 2, y: 113 - h, class: "val" }); t.textContent = v; g.appendChild(t);
      var d = sv("text", { x: x + ancho / 2, y: 138, class: "eje" }); d.textContent = labs[i]; g.appendChild(d);
    });
  }
  function porMes() {
    var hoy = new Date(), base = clave(hoy) - 11, vals = [], labs = [];
    for (var i = 0; i < 12; i++) { vals.push(0); labs.push(MESES[(hoy.getMonth() - 11 + i + 12) % 12]); }
    cotizaciones.forEach(function (q) { var k = clave(new Date(q.creada)) - base; if (k >= 0 && k < 12) vals[k]++; });
    barras("g-cmes", vals, labs);
  }
  function hbarras(id, datos) {
    var ul = $(id); ul.textContent = "";
    if (!datos.length) { ul.appendChild(el("li", "vacio", "Aún no hay datos")); return; }
    var max = Math.max.apply(null, datos.map(function (x) { return x[1]; }));
    datos.slice(0, 6).forEach(function (x) {
      var li = el("li"), pista = el("div", "hb-p"), rel = el("i");
      rel.style.width = (x[1] / max * 100) + "%"; pista.appendChild(rel);
      li.appendChild(el("span", "", x[0])); li.appendChild(pista); li.appendChild(el("b", "", x[1]));
      ul.appendChild(li);
    });
  }
  function fecha(s) {
    var f = new Date(s), hoy = new Date(), ayer = new Date(Date.now() - 864e5);
    var hm = ("0" + f.getHours()).slice(-2) + ":" + ("0" + f.getMinutes()).slice(-2);
    if (f.toDateString() === hoy.toDateString()) return "Hoy " + hm;
    if (f.toDateString() === ayer.toDateString()) return "Ayer " + hm;
    return f.getDate() + " " + MESES[f.getMonth()] + " " + f.getFullYear();
  }
  function pintar() {
    kpis(); porMes();
    hbarras("h-tipos", contar("tipo")); hbarras("h-ciud", contar("ciudad")); hbarras("h-pres", contar("presupuesto", "No indicado"));
    listaCot();
  }

  // ---- Cotizaciones ----
  var filtro = "Todas";
  function listaCot() {
    var fs = $("filtros"); fs.textContent = "";
    ["Todas"].concat(ESTADOS).forEach(function (f) {
      var b = el("button", f === filtro ? "activa" : "", f); b.type = "button";
      b.addEventListener("click", function () { filtro = f; listaCot(); }); fs.appendChild(b);
    });
    var ul = $("cotizaciones"); ul.textContent = "";
    var lista = cotizaciones.filter(function (q) { return filtro === "Todas" || q.estado === filtro; });
    if (!lista.length) { ul.appendChild(el("li", "vacio", cotizaciones.length ? "No hay cotizaciones con este estado." : "Todavía no llegan cotizaciones. Aparecerán aquí apenas alguien use el cotizador.")); return; }
    lista.forEach(function (q) {
      var li = el("li", "cot"), b = el("button"); b.type = "button"; b.setAttribute("aria-expanded", "false");
      var izq = el("div"); izq.appendChild(el("strong", "", q.nombre)); izq.appendChild(el("small", "", q.tipo + " · " + fecha(q.creada)));
      b.appendChild(izq); b.appendChild(el("span", "estado " + q.estado.split(" ")[0], q.estado));
      var det = el("div", "det"), dl = el("dl");
      [["Correo", q.correo], ["Teléfono", q.telefono], ["Comuna", q.ciudad], ["Superficie", q.metros], ["Plazo", q.plazo], ["Presupuesto", q.presupuesto], ["Mensaje", q.mensaje], ["Llegó desde", q.origen]].forEach(function (r) {
        if (!r[1]) return; dl.appendChild(el("dt", "", r[0])); dl.appendChild(el("dd", "", r[1]));
      });
      var ac = el("div", "acciones"), tel = (q.telefono || "").replace(/\D/g, "");
      var wa = el("a", "wa", "WhatsApp"); wa.href = "https://wa.me/" + (tel.length === 9 ? "56" + tel : tel); wa.target = "_blank"; wa.rel = "noopener noreferrer";
      var ll = el("a", "", "Llamar"); ll.href = "tel:" + (q.telefono || "").replace(/\s/g, "");
      var co = el("a", "", "Correo"); co.href = "mailto:" + q.correo;
      var sel = el("select"); sel.setAttribute("aria-label", "Estado de " + q.nombre);
      ESTADOS.forEach(function (s) { var o = el("option", "", s); if (s === q.estado) o.selected = true; sel.appendChild(o); });
      sel.addEventListener("change", function () {
        var nuevo = sel.value, previo = q.estado; q.estado = nuevo; pintar();
        api("cotizaciones?id=eq." + encodeURIComponent(q.id), { method: "PATCH", headers: { "Prefer": "return=minimal" }, body: JSON.stringify({ estado: nuevo }) })
          .catch(function () { q.estado = previo; pintar(); alertaError(); });
      });
      [wa, ll, co, sel].forEach(function (x) { ac.appendChild(x); });
      det.appendChild(dl); det.appendChild(ac);
      b.addEventListener("click", function () { var a = li.classList.toggle("abierta"); b.setAttribute("aria-expanded", a ? "true" : "false"); });
      li.appendChild(b); li.appendChild(det); ul.appendChild(li);
    });
  }
  function alertaError() { var ul = $("cotizaciones"); ul.insertBefore(el("li", "vacio", "No se pudo guardar el cambio. Revisa tu conexión."), ul.firstChild); }

  // ---- Fotos del sitio ----
  var SERVICIOS = [["Construcción de casas", "casas"], ["Remodelaciones", "remodelaciones"], ["Habilitación comercial", "habilitacion"], ["Terrazas y quinchos", "terrazas"], ["Gestión de obra", "gestion"]];
  function fotos() {
    var raiz = $("fotos");
    SERVICIOS.forEach(function (s) {
      var g = el("div", "grupo"); g.appendChild(el("h3", "", s[0]));
      var fila = el("div", "slots");
      for (var i = 1; i <= 3; i++) {
        var slot = el("div", "slot"), img = el("img"); img.alt = s[0] + ", foto " + i; img.src = "img/" + s[1] + "-" + i + ".jpg";
        img.addEventListener("error", function () { this.remove(); });
        var lab = el("label", "", "Cambiar"), inp = el("input"); inp.type = "file"; inp.accept = "image/*";
        inp.setAttribute("aria-label", "Cambiar foto " + i + " de " + s[0]);
        inp.addEventListener("change", (function (im, sl) { return function () {
          var f = this.files[0]; if (!f) return;
          var r = new FileReader(); r.onload = function () { im.src = r.result; if (!im.parentNode) sl.insertBefore(im, sl.firstChild); }; r.readAsDataURL(f);
        }; })(img, slot));
        lab.appendChild(inp); slot.appendChild(img); slot.appendChild(el("span", "", "Foto " + i)); slot.appendChild(lab); fila.appendChild(slot);
      }
      g.appendChild(fila); raiz.appendChild(g);
    });
  }

  // ---- Inicio ----
  fotos();
  sesion = desdeEnlace() || leerSesion();
  if (sesion) {
    guardarSesion(sesion); mostrarPanel();
    cargar().catch(function () { if (!sesion) mostrarAcceso(); });
    setInterval(function () { if (sesion && !document.hidden) cargar().catch(function () {}); }, 60000);
  } else {
    mostrarAcceso();
  }
  var intro = $("intro");
  function cerrarIntro() { if (!intro) return; var i = intro; intro = null; i.classList.add("fuera"); setTimeout(function () { i.remove(); }, 700); }
  var visto = false; try { visto = sessionStorage.getItem("zencoPanelIntro") === "1"; sessionStorage.setItem("zencoPanelIntro", "1"); } catch (e) {}
  if (visto) { intro.remove(); intro = null; } else { setTimeout(cerrarIntro, 2300); intro.addEventListener("click", cerrarIntro); }
  if ("serviceWorker" in navigator) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
})();
