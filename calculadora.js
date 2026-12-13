// Calculadora de precio aproximado (valores de referencia, netos por m², sin IVA)
(function () {
  var form = document.getElementById("form-calc");
  if (!form) return;

  // Rangos de mercado en Chile 2026, en pesos por m², netos.
  // La cabaña venía con IVA ($1.000.000 a $1.400.000) y se dejó en neto.
  var RANGOS = {
    madera:      { nombre: "madera o tabiquería", min: 550000, max: 750000 },
    metalcon:    { nombre: "metalcon",            min: 590000, max: 950000 },
    albanileria: { nombre: "albañilería",         min: 750000, max: 1120000 },
    hormigon:    { nombre: "hormigón",            min: 900000, max: 1200000 },
    cabana:      { nombre: "cabaña",              min: 840000, max: 1176000 },
    ampliacion:  { nombre: "ampliación",          min: 536000, max: 1904000 }
  };
  // Qué parte del rango usa cada terminación (0 = mínimo, 1 = máximo)
  var TERMINACION = { basica: [0, 0.5], media: [0.25, 0.75], premium: [0.5, 1] };
  var IVA = 1.19;

  var metros = document.getElementById("calc-metros");
  var total = document.getElementById("calc-total");
  var detalle = document.getElementById("calc-detalle");
  var actual = null;

  function valor(nombre) {
    var x = form.querySelector("input[name='" + nombre + "']:checked");
    return x ? x.value : null;
  }
  function pesos(n) { return "$" + Math.round(n).toLocaleString("es-CL"); }
  function millones(n) {
    var m = n / 1000000;
    return "$" + m.toLocaleString("es-CL", { maximumFractionDigits: m < 10 ? 1 : 0 }) + " millones";
  }

  function calcular() {
    var r = RANGOS[valor("calc-tipo")], t = TERMINACION[valor("calc-term")];
    var m2 = parseFloat(metros.value);
    if (!r || !t || !(m2 >= 10 && m2 <= 1000)) {
      actual = null;
      total.textContent = "—";
      detalle.textContent = "Ingresa entre 10 y 1.000 metros cuadrados.";
      return;
    }
    var a = r.min + (r.max - r.min) * t[0], b = r.min + (r.max - r.min) * t[1];
    actual = { m2: m2, desde: a * m2, hasta: b * m2 };
    total.textContent = millones(a * m2) + " a " + millones(b * m2) + " + IVA";
    detalle.textContent = "Entre " + pesos(a) + " y " + pesos(b) + " netos por m² en " + r.nombre +
      ". Con IVA serían unos " + millones(a * m2 * IVA) + " a " + millones(b * m2 * IVA) + ".";
  }

  form.addEventListener("input", calcular);
  form.addEventListener("change", calcular);
  calcular();

  // Pasa los datos al cotizador de abajo
  document.getElementById("calc-cotizar").addEventListener("click", function () {
    var cot = document.getElementById("form-contacto");
    if (cot) {
      var tipo = cot.querySelector("input[name='Tipo de proyecto'][value='Construcción de casas']");
      if (tipo) tipo.checked = true;
      var m = cot.querySelector("input[name='Metros cuadrados aproximados']");
      if (m && actual) m.value = String(Math.round(actual.m2));
      if (actual) {
        var medio = (actual.desde + actual.hasta) / 2, op;
        if (medio < 10e6) op = "Menos de $10 millones";
        else if (medio < 30e6) op = "$10 a $30 millones";
        else if (medio < 80e6) op = "$30 a $80 millones";
        else op = "Más de $80 millones";
        var p = cot.querySelector("input[name='Presupuesto estimado'][value='" + op + "']");
        if (p) p.checked = true;
      }
    }
    try { if (window.umami && window.umami.track) window.umami.track("calculadora-cotizar"); } catch (e) {}
    var destino = document.getElementById("contacto");
    if (destino) destino.scrollIntoView({ behavior: "smooth" });
  });
})();
