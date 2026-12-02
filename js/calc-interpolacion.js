/* =========================================================
   calc-interpolacion.js — calculadora del Tema 5 (interpolación)
   Métodos: lineal (con extrapolación), polinomio de Newton con
   diferencias divididas y Lagrange. Cálculos exactos con Fraccion
   y gráfica de los puntos con el polinomio.
   ========================================================= */
(function () {
  "use strict";
  const A2 = window.A2;
  const F = function (x) { return Fraccion.de(x); };

  let metodo = "lineal";
  let grafica = null;

  const EJEMPLOS = {
    ram: { x: "2; 4; 6; 8; 10; 12", y: "8; 14; 20; 26; 32; 38", v: "5", tab: "tab-lineal" },
    extra: { x: "2; 4; 6; 8; 10; 12", y: "8; 14; 20; 26; 32; 38", v: "16", tab: "tab-lineal" },
    newton: { x: "-1; 0; 1; 2", y: "0; 1; -10; -15", v: "1,2", tab: "tab-newton" },
    lag3: { x: "0; 1; 2", y: "1; 3; 0", v: "1,5", tab: "tab-lagrange" },
    memoria: { x: "10; 20; 30", y: "4; 7; 12", v: "25", tab: "tab-lagrange" },
    lag4: { x: "1,5; 2,7; 5,6; 7,2", y: "-5; 2; -2; 10", v: "3,5", tab: "tab-lagrange" }
  };

  /* ---------- Presentación ---------- */
  function aviso(t, info) { return '<p class="aviso' + (info ? " aviso--info" : "") + '">' + t + "</p>"; }
  function bloque(titulo, tex) { return '<div class="paso"><span class="paso__n">' + titulo + "</span>" + A2.texHTML(tex, true) + "</div>"; }
  function bloqueHTML(titulo, html) { return '<div class="paso"><span class="paso__n">' + titulo + "</span>" + html + "</div>"; }

  /* Un número: fracción si es "amable", decimal si no */
  let usarDecimal = false;   // true si el usuario escribió datos con decimales
  function amable(c) { return c.d <= 1000n && (c.n < 0n ? -c.n : c.n) < 1000000n; }
  function decimalExacto(c) {
    let d = c.d;
    while (d % 2n === 0n) d /= 2n;
    while (d % 5n === 0n) d /= 5n;
    return d === 1n && c.d <= 1000000n;
  }
  function N(c) {
    if (usarDecimal && !c.esEntero()) return decimalExacto(c) ? A2.numTex(c.valor(), 6) : A2.numTexSig(c.valor(), 4);
    return amable(c) ? c.tex(false) : A2.numTexSig(c.valor(), 4);
  }
  /* El valor donde se estima: siempre en decimal si se puede (1,2 y no 6/5) */
  function NV(c) { return !c.esEntero() && decimalExacto(c) ? A2.numTex(c.valor(), 6) : N(c); }
  function resultadoTex(r) {
    if (r.esEntero() || decimalExacto(r)) return NV(r);
    return N(r) + (amable(r) ? " \\approx " + A2.numTex(r.valor(), 6) : "");
  }
  function NP(c) { return c.esNegativo() ? "\\left(" + N(c) + "\\right)" : N(c); }
  function decimal(c) { return A2.num(c.valor(), 6); }

  /* ---------- Polinomios (coeficientes de grado 0 hacia arriba) ---------- */
  function psuma(a, b) {
    const r = [];
    for (let i = 0; i < Math.max(a.length, b.length); i++) r.push((a[i] || Fraccion.cero()).sumar(b[i] || Fraccion.cero()));
    return r;
  }
  function pescalar(a, k) { return a.map(function (c) { return c.mult(k); }); }
  function pmult(a, b) {
    const r = [];
    for (let i = 0; i < a.length + b.length - 1; i++) r.push(Fraccion.cero());
    a.forEach(function (x, i) { b.forEach(function (y, j) { r[i + j] = r[i + j].sumar(x.mult(y)); }); });
    return r;
  }
  function peval(a, x) { return a.reduceRight(function (s, c) { return s.mult(x).sumar(c); }, Fraccion.cero()); }
  function pevalNum(a) {
    const v = a.map(function (c) { return c.valor(); });
    return function (x) { return v.reduceRight(function (s, c) { return s * x + c; }, 0); };
  }
  function ptex(a) {
    let s = "";
    for (let k = a.length - 1; k >= 0; k--) {
      const c = a[k];
      if (c.esCero()) continue;
      const abs = c.abs();
      const coef = k > 0 && abs.esUno() ? "" : N(abs);
      const pot = k === 0 ? "" : k === 1 ? "x" : "x^{" + k + "}";
      s += (s === "" ? (c.esNegativo() ? "-" : "") : (c.esNegativo() ? " - " : " + ")) + coef + pot;
    }
    return s || "0";
  }
  function factor(xj) {
    if (xj.esCero()) return "x";
    return "(x " + (xj.esNegativo() ? "+ " + N(xj.abs()) : "- " + N(xj)) + ")";
  }

  /* ---------- Lectura de datos ---------- */
  function leerLista(id, nombre) {
    const texto = document.getElementById(id).value.trim();
    if (!texto) throw new Error("Escribe los valores de " + nombre + ", separados por punto y coma (;).");
    return texto.split(/[;\s]+/).filter(Boolean).map(function (t) {
      try { return F(t); } catch (e) { throw new Error("No entiendo el valor «" + t + "» en " + nombre + ". Usa números como 2, -1,5 o 3/4."); }
    });
  }
  function leerDatos() {
    const xs = leerLista("pi-x", "x");
    const ys = leerLista("pi-y", "y");
    if (xs.length !== ys.length) throw new Error("Hay " + xs.length + " valores de x y " + ys.length + " de y: deben ser la misma cantidad.");
    if (xs.length < 2) throw new Error("Se necesitan al menos 2 puntos.");
    if (xs.length > 8) throw new Error("Usa como máximo 8 puntos.");
    for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) {
      if (xs[i].igual(xs[j])) throw new Error("El valor x = " + xs[i].toString().replace(".", ",") + " está repetido: cada x debe ser distinto.");
    }
    usarDecimal = ["pi-x", "pi-y"].some(function (id) { return /[.,]\d/.test(document.getElementById(id).value); });
    let v;
    try { v = F(document.getElementById("pi-valor").value); } catch (e) { throw new Error("Escribe el valor de x donde quieres estimar y."); }
    return { xs: xs, ys: ys, v: v };
  }

  /* ---------- Gráfica ---------- */
  function dibujar(d, f, puntoEstimado, opcionesCurva) {
    grafica = grafica || new Grafica(document.getElementById("pi-grafica"));
    const xsNum = d.xs.map(function (x) { return x.valor(); }).concat([puntoEstimado[0]]);
    let xmin = Math.min.apply(null, xsNum), xmax = Math.max.apply(null, xsNum);
    const ax = (xmax - xmin) * 0.12 || 1;
    xmin -= ax; xmax += ax;
    let ymin = Infinity, ymax = -Infinity;
    for (let i = 0; i <= 200; i++) {
      const y = f(xmin + (xmax - xmin) * i / 200);
      if (isFinite(y)) { ymin = Math.min(ymin, y); ymax = Math.max(ymax, y); }
    }
    d.ys.forEach(function (y) { ymin = Math.min(ymin, y.valor()); ymax = Math.max(ymax, y.valor()); });
    const ay = (ymax - ymin) * 0.12 || 1;
    grafica.limpiar();
    grafica.rango = { xmin: xmin, xmax: xmax, ymin: ymin - ay, ymax: ymax + ay };
    grafica.funcion(f, Object.assign({ etiqueta: "P(x)" }, opcionesCurva || {}));
    grafica.puntos(d.xs.map(function (x, i) { return [x.valor(), d.ys[i].valor(), "", "#24272B"]; }));
    grafica.puntos([[puntoEstimado[0], puntoEstimado[1], "P(" + A2.num(puntoEstimado[0], 4) + ") ≈ " + A2.num(puntoEstimado[1], 4), "#A85A00"]]);
    grafica.dibujar();
  }

  /* ---------- Interpolación lineal ---------- */
  function lineal(d) {
    const orden = d.xs.map(function (x, i) { return i; }).sort(function (a, b) { return d.xs[a].comparar(d.xs[b]); });
    const xs = orden.map(function (i) { return d.xs[i]; });
    const ys = orden.map(function (i) { return d.ys[i]; });
    const n = xs.length;
    let k = -1;
    for (let i = 0; i < n - 1; i++) {
      if (d.v.comparar(xs[i]) >= 0 && d.v.comparar(xs[i + 1]) <= 0) { k = i; break; }
    }
    let html = "";
    let extrapola = false;
    if (k === -1) {
      extrapola = true;
      k = d.v.comparar(xs[0]) < 0 ? 0 : n - 2;
      html += aviso("x = " + decimal(d.v) + " está <strong>fuera</strong> de la tabla (de " + decimal(xs[0]) + " a " + decimal(xs[n - 1]) + "): esto es una <strong>extrapolación</strong>. Usamos los dos puntos del extremo más cercano y suponemos que la tendencia sigue igual.", true);
    }
    const x0 = xs[k], x1 = xs[k + 1], y0 = ys[k], y1 = ys[k + 1];
    const m = y1.restar(y0).div(x1.restar(x0));
    const b = y0.restar(m.mult(x0));
    const res = y0.sumar(m.mult(d.v.restar(x0)));
    html += bloque("Paso 1. Elegir los dos puntos " + (extrapola ? "del extremo" : "entre los que está x"),
      "(x_0,\\ y_0) = (" + N(x0) + ",\\ " + N(y0) + "), \\qquad (x_1,\\ y_1) = (" + N(x1) + ",\\ " + N(y1) + ")");
    html += bloque("Paso 2. Pendiente de la recta",
      "m = \\dfrac{y_1 - y_0}{x_1 - x_0} = \\dfrac{" + N(y1) + " - " + NP(y0) + "}{" + N(x1) + " - " + NP(x0) + "} = " + N(m));
    html += bloque("Paso 3. Fórmula de interpolación lineal",
      "y = y_0 + \\dfrac{y_1 - y_0}{x_1 - x_0}\\,(x - x_0) = " + N(y0) + " + " + NP(m) + "\\left(" + NV(d.v) + " - " + NP(x0) + "\\right) = " + N(res));
    html += bloque("También como recta y = mx + b", "b = y_0 - m\\,x_0 = " + N(y0) + " - " + NP(m) + " \\cdot " + NP(x0) + " = " + N(b) + " \\quad\\Longrightarrow\\quad y = " + ptex([b, m]));
    html += aviso("Para x = " + decimal(d.v) + ", la estimación es y ≈ <strong>" + decimal(res) + "</strong>.", true);
    dibujar({ xs: xs, ys: ys }, function (x) { return b.valor() + m.valor() * x; }, [d.v.valor(), res.valor()], { etiqueta: "recta", discontinua: extrapola });
    return html;
  }

  /* ---------- Newton (diferencias divididas) ---------- */
  function newton(d) {
    const n = d.xs.length;
    const xs = d.xs, ys = d.ys;
    // tabla[k][i] = f[x_{i-k}, ..., x_i]
    const tabla = [ys.slice()];
    const calculos = [];
    const nombre = function (a, b) {
      const idx = [];
      for (let t = a; t <= b; t++) idx.push("x_{" + t + "}");
      return "f[" + idx.join(", ") + "]";
    };
    for (let k = 1; k < n; k++) {
      tabla.push([]);
      const lineas = [];
      for (let i = k; i < n; i++) {
        const arriba = tabla[k - 1][i], abajo = tabla[k - 1][i - 1];
        const val = arriba.restar(abajo).div(xs[i].restar(xs[i - k]));
        tabla[k][i] = val;
        lineas.push(nombre(i - k, i) + " = \\dfrac{" + N(arriba) + " - " + NP(abajo) + "}{" + N(xs[i]) + " - " + NP(xs[i - k]) + "} = " + N(val));
      }
      calculos.push({ k: k, lineas: lineas });
    }
    let html = "";
    const ordinal = ["", "1.er", "2.º", "3.er", "4.º", "5.º", "6.º", "7.º"];
    calculos.forEach(function (c, i) {
      html += bloque("Paso " + (i + 1) + ". Diferencias divididas de " + ordinal[c.k] + " orden", "\\begin{array}{l} " + c.lineas.join(" \\\\[12pt] ") + " \\end{array}");
    });
    // tabla HTML
    let t = '<div class="tabla-envoltura"><table class="tabla"><thead><tr><th>' + A2.texHTML("j") + "</th><th>" + A2.texHTML("x_j") + "</th><th>" + A2.texHTML("f(x_j)") + "</th>";
    for (let k = 1; k < n; k++) t += "<th>" + ordinal[k] + " orden</th>";
    t += "</tr></thead><tbody>";
    for (let i = 0; i < n; i++) {
      t += "<tr><td>" + i + "</td><td>" + A2.texHTML(N(xs[i])) + "</td>";
      for (let k = 0; k < n; k++) {
        const val = tabla[k][i];
        const esB = k === i;
        t += "<td" + (esB ? ' class="celda-b"' : "") + ">" + (val ? A2.texHTML(N(val)) : "") + "</td>";
      }
      t += "</tr>";
    }
    t += "</tbody></table></div>";
    const b = tabla.map(function (col, k) { return col[k]; });
    html += bloqueHTML("Paso " + (n) + ". Tabla de diferencias: los coeficientes " + A2.texHTML("b_0, b_1, \\ldots") + " están en la diagonal (resaltados)", t);

    // forma de Newton
    let forma = "";
    let poli = [Fraccion.cero()];
    let producto = [Fraccion.uno()];
    let factores = "";
    for (let k = 0; k < n; k++) {
      if (k > 0) {
        factores += factor(xs[k - 1]);
        producto = pmult(producto, [xs[k - 1].neg(), Fraccion.uno()]);
      }
      poli = psuma(poli, pescalar(producto, b[k]));
      if (b[k].esCero()) continue;
      const signo = forma === "" ? (b[k].esNegativo() ? "-" : "") : (b[k].esNegativo() ? " - " : " + ");
      const coef = k > 0 && b[k].abs().esUno() ? "" : N(b[k].abs());
      forma += signo + coef + factores;
    }
    html += bloque("Paso " + (n + 1) + ". Armar el polinomio de Newton", "P_{" + (n - 1) + "}(x) = " + (forma || "0"));
    while (poli.length > 1 && poli[poli.length - 1].esCero()) poli.pop();
    html += bloque("Paso " + (n + 2) + ". Desarrollar y simplificar", "P(x) = " + ptex(poli));
    const res = peval(poli, d.v);
    html += bloque("Paso " + (n + 3) + ". Evaluar en x = " + decimal(d.v), "P\\left(" + NV(d.v) + "\\right) = " + resultadoTex(res));
    html += aviso("P(x) = " + A2.texHTML(ptex(poli)) + " y P(" + decimal(d.v) + ") ≈ <strong>" + decimal(res) + "</strong>.", true);
    dibujar(d, pevalNum(poli), [d.v.valor(), res.valor()]);
    return html;
  }

  /* ---------- Lagrange ---------- */
  function lagrange(d) {
    const n = d.xs.length;
    const xs = d.xs, ys = d.ys;
    let html = "";
    let poli = [Fraccion.cero()];
    const valoresL = [];
    for (let i = 0; i < n; i++) {
      let num = [Fraccion.uno()];
      let den = Fraccion.uno();
      let numTex = "", denTex = "";
      for (let j = 0; j < n; j++) {
        if (j === i) continue;
        num = pmult(num, [xs[j].neg(), Fraccion.uno()]);
        den = den.mult(xs[i].restar(xs[j]));
        numTex += factor(xs[j]);
        denTex += "(" + N(xs[i]) + " - " + NP(xs[j]) + ")";
      }
      const Li = pescalar(num, den.inversa());
      poli = psuma(poli, pescalar(Li, ys[i]));
      valoresL.push(peval(Li, d.v));
      html += bloque("Paso " + (i + 1) + ". L" + i + "(x): se usan todos los puntos menos el de i = " + i,
        "L_{" + i + "}(x) = \\dfrac{" + numTex + "}{" + denTex + "} = \\dfrac{" + ptex(num) + "}{" + N(den) + "}");
    }
    const sumaTex = ys.map(function (y, i) { return (i ? (y.esNegativo() ? " - " : " + ") : (y.esNegativo() ? "-" : "")) + N(y.abs()) + "\\,L_{" + i + "}(x)"; }).join("");
    html += bloque("Paso " + (n + 1) + ". Sumar cada f(xᵢ) por su Lᵢ(x)", "P_{" + (n - 1) + "}(x) = \\sum_{i=0}^{" + (n - 1) + "} f(x_i)\\,L_i(x) = " + sumaTex);
    while (poli.length > 1 && poli[poli.length - 1].esCero()) poli.pop();
    html += bloque("Paso " + (n + 2) + ". Desarrollar y simplificar", "P(x) = " + ptex(poli));
    const res = peval(poli, d.v);
    const evalTex = ys.map(function (y, i) { return (i ? " + " : "") + NP(y) + "\\left(" + N(valoresL[i]) + "\\right)"; }).join("");
    html += bloque("Paso " + (n + 3) + ". Evaluar en x = " + decimal(d.v) + " (con los valores de cada Lᵢ)", "P\\left(" + NV(d.v) + "\\right) = " + evalTex + " = " + resultadoTex(res));
    html += aviso("P(x) = " + A2.texHTML(ptex(poli)) + " y P(" + decimal(d.v) + ") ≈ <strong>" + decimal(res) + "</strong>.", true);
    dibujar(d, pevalNum(poli), [d.v.valor(), res.valor()]);
    return html;
  }

  /* ---------- Coordinación ---------- */
  function calcular() {
    const salida = document.getElementById("pi-salida");
    const lienzo = document.getElementById("pi-grafica");
    let d;
    try { d = leerDatos(); } catch (e) { salida.innerHTML = aviso(e.message); lienzo.hidden = true; return; }
    lienzo.hidden = false;
    if (metodo === "lineal") salida.innerHTML = lineal(d);
    if (metodo === "newton") salida.innerHTML = newton(d);
    if (metodo === "lagrange") salida.innerHTML = lagrange(d);
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!document.getElementById("pi-form")) return;
    document.getElementById("pi-form").addEventListener("submit", function (ev) { ev.preventDefault(); calcular(); });
    document.querySelectorAll("[data-ejemplo]").forEach(function (boton) {
      boton.addEventListener("click", function () {
        const ej = EJEMPLOS[boton.dataset.ejemplo];
        document.getElementById("pi-x").value = ej.x;
        document.getElementById("pi-y").value = ej.y;
        document.getElementById("pi-valor").value = ej.v;
        const tab = document.getElementById(ej.tab);
        if (tab.getAttribute("aria-selected") === "true") calcular(); else tab.click();
      });
    });
    document.querySelector("#calculadora .pestanas").addEventListener("cambio", function (ev) {
      metodo = { "panel-lineal": "lineal", "panel-newton": "newton", "panel-lagrange": "lagrange" }[ev.detail];
      calcular();
    });
    calcular();
  });
})();
