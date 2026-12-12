// Panel personal de ZENCO. Modo demostración: todos los datos de este archivo son de ejemplo.
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function sv(tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function $(id) { return document.getElementById(id); }

  // ---- Datos de ejemplo (aquí se conectará el servidor real) ----
  var CIUDADES = [
    ["Los Ángeles", -37.47, -72.35], ["Concepción", -36.83, -73.05], ["Santiago", -33.45, -70.67],
    ["Temuco", -38.74, -72.59], ["Chillán", -36.6, -72.1], ["Valdivia", -39.81, -73.25],
    ["La Serena", -29.9, -71.25], ["Antofagasta", -23.65, -70.4], ["Puerto Montt", -41.47, -72.94]
  ];
  var PAGINAS = ["Inicio", "Construcción de casas", "Remodelaciones", "Terrazas y quinchos", "Cotizador"];
  var visitasDia = [14, 22, 18, 31, 27, 19, 12];
  var cotizaciones = [
    { n: "María González", c: "maria@correo.cl", t: "+56 9 1234 5678", u: "Los Ángeles", p: "Construcción de casas", m: "120 m²", pl: "En 3 a 6 meses", b: "$30 a $80 millones", msg: "Quiero construir en terreno propio, ya tengo planos.", e: "Nueva", f: "Hoy 10:42" },
    { n: "Rodrigo Peña", c: "rpena@correo.cl", t: "+56 9 8765 4321", u: "Concepción", p: "Remodelaciones", m: "60 m²", pl: "Lo antes posible", b: "$10 a $30 millones", msg: "Cocina y baño de una casa antigua.", e: "Nueva", f: "Hoy 08:15" },
    { n: "Constanza Díaz", c: "cdiaz@correo.cl", t: "+56 9 5555 1212", u: "Temuco", p: "Terrazas y quinchos", m: "35 m²", pl: "En 1 a 3 meses", b: "Menos de $10 millones", msg: "Quincho con techumbre y piso.", e: "Contactada", f: "Ayer 17:30" },
    { n: "Comercial Norte SpA", c: "contacto@cnorte.cl", t: "+56 9 4444 3030", u: "Santiago", p: "Habilitación comercial", m: "400 m²", pl: "En 1 a 3 meses", b: "Más de $80 millones", msg: "Bodega con oficinas.", e: "En cotización", f: "Hace 3 días" }
  ];
  var eventos = [];

  // ---- Navegación ----
  var tabs = document.querySelectorAll(".tabs button");
  [].forEach.call(tabs, function (b) {
    b.addEventListener("click", function () {
      [].forEach.call(tabs, function (x) { x.classList.toggle("activa", x === b); });
      [].forEach.call(document.querySelectorAll(".vista"), function (v) { v.classList.toggle("activa", v.id === "v-" + b.dataset.v); });
      window.scrollTo(0, 0);
    });
  });

  // ---- Resumen y gráficos ----
  var MESES = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"], DIAS = ["D","L","M","M","J","V","S"];
  var visMes = [310, 340, 295, 380, 420, 390, 450, 480, 430, 510, 560, 262];
  var cotMes = [9, 11, 8, 13, 15, 12, 17, 18, 14, 21, 24, 9];
  function kpis() {
    var sem = visitasDia.reduce(function (a, b) { return a + b; }, 0);
    $("k-hoy").textContent = visitasDia[6]; $("k-sem").textContent = sem;
    $("k-cot").textContent = cotMes[11]; $("k-mes").textContent = visMes[11];
    $("k-conv").textContent = (cotMes[11] / visMes[11] * 100).toFixed(1).replace(".", ",") + "%";
    $("k-nue").textContent = cotizaciones.filter(function (q) { return q.e === "Nueva"; }).length;
    $("k-vivo").textContent = Math.min(eventos.length, 6);
  }
  function barras(id, vals, labs) {
    var g = $(id); g.textContent = "";
    var n = vals.length, max = Math.max.apply(null, vals) || 1, paso = 300 / n, ancho = Math.min(30, paso * 0.7);
    vals.forEach(function (v, i) {
      var h = v / max * 90, x = 10 + i * paso + (paso - ancho) / 2, ult = i === n - 1;
      g.appendChild(sv("rect", { x: x, y: 118 - h, width: ancho, height: h, rx: 3, class: "barra" + (ult ? " hoy" : "") }));
      var t = sv("text", { x: x + ancho / 2, y: 113 - h, class: "val" }); t.textContent = v; g.appendChild(t);
      var d = sv("text", { x: x + ancho / 2, y: 138, class: "eje" }); d.textContent = labs[i]; g.appendChild(d);
    });
  }
  function grafico() {
    var hoy = new Date(), d = hoy.getDay(), m = hoy.getMonth();
    barras("grafico", visitasDia, visitasDia.map(function (_, i) { return DIAS[(d - 6 + i + 7) % 7]; }));
    barras("g-vmes", visMes, visMes.map(function (_, i) { return MESES[(m - 11 + i + 12) % 12]; }));
    barras("g-cmes", cotMes, cotMes.map(function (_, i) { return MESES[(m - 11 + i + 12) % 12]; }));
  }
  function hbarras(id, datos) {
    var ul = $(id), max = Math.max.apply(null, datos.map(function (x) { return x[1]; })); ul.textContent = "";
    datos.forEach(function (x) {
      var li = el("li"), pista = el("div", "hb-p"), rel = el("i");
      rel.style.width = (x[1] / max * 100) + "%"; pista.appendChild(rel);
      li.appendChild(el("span", "", x[0])); li.appendChild(pista); li.appendChild(el("b", "", x[1] + (x[2] || "")));
      ul.appendChild(li);
    });
  }
  function resumenFijo() {
    hbarras("h-embudo", [["Entraron al sitio", visMes[11]], ["Abrieron el cotizador", Math.round(visMes[11] * 0.26)], ["Enviaron cotización", cotMes[11]]]);
    hbarras("h-tipos", [["Casas", 9], ["Remodelaciones", 6], ["Terrazas y quinchos", 4], ["Habilitación", 3], ["Gestión de obra", 2]]);
    hbarras("h-pags", [["Inicio", 1840], ["Casas", 620], ["Remodelaciones", 410], ["Terrazas", 330], ["Cotizador", 148]]);
    hbarras("h-orig", [["Google", 46, "%"], ["WhatsApp", 22, "%"], ["Directo", 20, "%"], ["Redes sociales", 12, "%"]]);
    hbarras("h-disp", [["Celular", 68, "%"], ["Computador", 27, "%"], ["Tablet", 5, "%"]]);
  }

  // ---- Mapa esquemático de Chile ----
  var CONTORNO = [[-70.3,-18.3],[-70.2,-23],[-70.6,-27],[-71.4,-30],[-71.7,-33],[-72.4,-37],[-73.4,-40],[-73.9,-43],[-74.6,-46],[-75.5,-50],[-75.2,-53],[-72,-54.6],[-68.6,-55],[-68.5,-52.5],[-72.6,-52],[-72.9,-48],[-71.8,-44],[-71.2,-39],[-70.1,-35],[-70,-31],[-68.3,-27],[-68.5,-22],[-69,-18]];
  function px(lon, lat) { return [((lon + 77) * 12).toFixed(1), ((-18 - lat) * 12).toFixed(1)]; }
  function dibujarMapa() {
    var m = $("mapa");
    m.appendChild(sv("polygon", { class: "pais", points: CONTORNO.map(function (p) { return px(p[0], p[1]).join(","); }).join(" ") }));
  }
  function punto(ciudad) {
    var p = px(ciudad[2], ciudad[1]), m = $("mapa");
    var g = sv("g", {});
    g.appendChild(sv("circle", { cx: p[0], cy: p[1], r: 3, class: "onda" }));
    g.appendChild(sv("circle", { cx: p[0], cy: p[1], r: 2.4, class: "punto" }));
    m.appendChild(g);
    setTimeout(function () { g.remove(); }, 9000);
  }
  function ranking() {
    var cuenta = {}, ul = $("ciudades"); ul.textContent = "";
    eventos.forEach(function (e) { cuenta[e.c[0]] = (cuenta[e.c[0]] || 0) + 1; });
    Object.keys(cuenta).sort(function (a, b) { return cuenta[b] - cuenta[a]; }).slice(0, 5).forEach(function (k) {
      var li = el("li"); li.appendChild(el("strong", "", k)); li.appendChild(el("span", "", cuenta[k] + " visitas")); ul.appendChild(li);
    });
  }

  // ---- Actividad en vivo (simulada) ----
  function nuevoEvento() {
    var c = CIUDADES[Math.floor(Math.random() * CIUDADES.length)], pg = PAGINAS[Math.floor(Math.random() * PAGINAS.length)];
    var e = { c: c, p: pg }; eventos.unshift(e); if (eventos.length > 30) eventos.pop();
    visitasDia[6]++; visMes[11]++;
    var li = el("li"); li.appendChild(el("strong", "", c[0])); li.appendChild(el("span", "", pg));
    var feed = $("feed"); feed.insertBefore(li, feed.firstChild);
    while (feed.children.length > 8) feed.lastChild.remove();
    punto(c); ranking(); kpis(); grafico();
  }

  // ---- Cotizaciones ----
  var filtro = "Todas";
  function listaCot() {
    var fs = $("filtros"); fs.textContent = "";
    ["Todas", "Nueva", "Contactada", "En cotización", "Cerrada"].forEach(function (f) {
      var b = el("button", f === filtro ? "activa" : "", f); b.type = "button";
      b.addEventListener("click", function () { filtro = f; listaCot(); }); fs.appendChild(b);
    });
    var ul = $("cotizaciones"); ul.textContent = "";
    cotizaciones.filter(function (q) { return filtro === "Todas" || q.e === filtro; }).forEach(function (q) {
      var li = el("li", "cot"), b = el("button"); b.type = "button"; b.setAttribute("aria-expanded", "false");
      var izq = el("div"); izq.appendChild(el("strong", "", q.n)); izq.appendChild(el("small", "", q.p + " · " + q.f));
      b.appendChild(izq); b.appendChild(el("span", "estado " + q.e.split(" ")[0], q.e));
      var det = el("div", "det"), dl = el("dl");
      [["Correo", q.c], ["Teléfono", q.t], ["Comuna", q.u], ["Superficie", q.m], ["Plazo", q.pl], ["Presupuesto", q.b], ["Mensaje", q.msg]].forEach(function (r) {
        dl.appendChild(el("dt", "", r[0])); dl.appendChild(el("dd", "", r[1]));
      });
      var ac = el("div", "acciones");
      var wa = el("a", "wa", "WhatsApp"); wa.href = "https://wa.me/" + q.t.replace(/\D/g, ""); wa.target = "_blank"; wa.rel = "noopener noreferrer";
      var ll = el("a", "", "Llamar"); ll.href = "tel:" + q.t.replace(/\s/g, "");
      var co = el("a", "", "Correo"); co.href = "mailto:" + q.c;
      var sel = el("select"); sel.setAttribute("aria-label", "Estado de " + q.n);
      ["Nueva", "Contactada", "En cotización", "Cerrada"].forEach(function (s) { var o = el("option", "", s); if (s === q.e) o.selected = true; sel.appendChild(o); });
      sel.addEventListener("change", function () { q.e = sel.value; listaCot(); kpis(); });
      [wa, ll, co, sel].forEach(function (x) { ac.appendChild(x); });
      det.appendChild(dl); det.appendChild(ac);
      b.addEventListener("click", function () { var a = li.classList.toggle("abierta"); b.setAttribute("aria-expanded", a ? "true" : "false"); });
      li.appendChild(b); li.appendChild(det); ul.appendChild(li);
    });
  }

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

  dibujarMapa(); fotos(); listaCot(); grafico(); resumenFijo();
  for (var i = 0; i < 4; i++) nuevoEvento();
  setInterval(nuevoEvento, 4000);
  var intro = $("intro");
  function cerrarIntro() { if (!intro) return; var i = intro; intro = null; i.classList.add("fuera"); setTimeout(function () { i.remove(); }, 700); }
  var visto = false; try { visto = sessionStorage.getItem("zencoPanelIntro") === "1"; sessionStorage.setItem("zencoPanelIntro", "1"); } catch (e) {}
  if (visto) { intro.remove(); intro = null; } else { setTimeout(cerrarIntro, 2300); intro.addEventListener("click", cerrarIntro); }
  if ("serviceWorker" in navigator) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
})();
