/* =========================================================
   calc-raices.js — calculadora del Tema 2 (ecuaciones no lineales)
   Métodos: bisección, Newton-Raphson y punto fijo.
   Muestra el primer paso desarrollado, la tabla de iteraciones
   (como en el cuaderno) y una gráfica.
   Criterio de parada de la clase:
       Ea% = | (x_nuevo − x_anterior) / x_nuevo | · 100  <  tolerancia
   ========================================================= */
(function () {
  "use strict";
  const A2 = window.A2;
  // 6 decimales; un valor diminuto pero distinto de cero se muestra como "≈ 0"
  const N6 = function (x) { return x !== 0 && Math.abs(x) < 5e-7 ? "≈ 0" : A2.num(x, 6); };
  const T6 = function (x) { return A2.numTex(x, 6); };

  function aviso(texto, info) {
    return '<p class="aviso' + (info ? " aviso--info" : "") + '">' + texto + "</p>";
  }
  function paso(titulo, tex) {
    return '<div class="paso"><span class="paso__n">' + titulo + "</span>" + A2.texHTML(tex, true) + "</div>";
  }
  function P(x) { return x < 0 ? "\\left(" + T6(x) + "\\right)" : T6(x); }

  function errorPct(nuevo, anterior) {
    if (nuevo === 0) return Infinity;
    return Math.abs((nuevo - anterior) / nuevo) * 100;
  }
  function textoError(e) {
    if (e === null) return "—";
    if (!isFinite(e)) return "indefinido";
    if (e === 0) return "0 %";
    // errores muy pequeños: se muestran con 2 cifras significativas (0,0000001 %)
    const dec = Math.min(12, Math.max(4, Math.ceil(-Math.log10(e)) + 1));
    return A2.num(e, dec) + " %";
  }

  // Lee una función; si falla, muestra el error en "salida" y devuelve null
  function leerFuncion(id, nombre, salida) {
    const texto = document.getElementById(id).value;
    try {
      const ex = new Expresion(texto);
      ex.evaluar(1); // comprueba que solo use x
      return ex;
    } catch (e) {
      salida.innerHTML = aviso("Revisa " + nombre + ": " + e.message);
      return null;
    }
  }
  function leerNum(id, nombre, salida) {
    const v = A2.leerNumero(document.getElementById(id).value);
    if (isNaN(v)) {
      salida.innerHTML = aviso("Escribe un número válido en «" + nombre + "».");
      return null;
    }
    return v;
  }
  function leerTolerancia(prefijo, salida) {
    const tol = leerNum(prefijo + "-tol", "tolerancia", salida);
    if (tol === null) return null;
    const max = parseInt(document.getElementById(prefijo + "-max").value, 10);
    if (tol <= 0) { salida.innerHTML = aviso("La tolerancia debe ser mayor que 0."); return null; }
    if (isNaN(max) || max < 1 || max > 500) { salida.innerHTML = aviso("El máximo de iteraciones debe estar entre 1 y 500."); return null; }
    return { tol: tol, max: max };
  }

  // Rango vertical razonable para graficar f entre a y b
  function rangoY(f, a, b, extras) {
    const ys = (extras || []).slice();
    for (let k = 0; k <= 200; k++) {
      const y = f(a + ((b - a) * k) / 200);
      if (isFinite(y)) ys.push(y);
    }
    ys.sort(function (p, q) { return p - q; });
    let lo = ys[Math.floor(ys.length * 0.03)];
    let hi = ys[Math.ceil(ys.length * 0.97) - 1];
    lo = Math.min(lo, 0); hi = Math.max(hi, 0);
    if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
    const m = (hi - lo) * 0.12;
    return [lo - m, hi + m];
  }

  function tabla(cabeceras, filas, destacarUltima) {
    let h = '<div class="tabla-envoltura"><table class="tabla"><thead><tr>';
    cabeceras.forEach(function (c) { h += "<th>" + A2.texHTML(c) + "</th>"; });
    h += "</tr></thead><tbody>";
    filas.forEach(function (f, i) {
      h += "<tr" + (destacarUltima && i === filas.length - 1 ? ' class="destacada"' : "") + ">";
      f.forEach(function (c) { h += "<td>" + c + "</td>"; });
      h += "</tr>";
    });
    return h + "</tbody></table></div>";
  }

  /* ================= Bisección ================= */
  let graficaB, graficaN, graficaP;

  function biseccion() {
    const salida = document.getElementById("rb-salida");
    const ex = leerFuncion("rb-f", "f(x)", salida); if (!ex) return;
    let a = leerNum("rb-a", "x inferior", salida); if (a === null) return;
    let b = leerNum("rb-b", "x superior", salida); if (b === null) return;
    const lim = leerTolerancia("rb", salida); if (!lim) return;
    const f = ex.funcion();
    if (a > b) { const t = a; a = b; b = t; }
    if (a === b) { salida.innerHTML = aviso("Los dos extremos del intervalo no pueden ser iguales."); return; }
    const a0 = a, b0 = b; // intervalo original, para la gráfica
    const fa0 = f(a), fb0 = f(b);
    if (!isFinite(fa0) || !isFinite(fb0)) { salida.innerHTML = aviso("La función no está definida en uno de los extremos del intervalo."); return; }

    let html = paso("Paso 0. Comprobar el cambio de signo",
      "f(" + T6(a) + ") = " + T6(fa0) + ", \\qquad f(" + T6(b) + ") = " + T6(fb0));
    if (fa0 * fb0 > 0) {
      salida.innerHTML = html + aviso("f(x) tiene el mismo signo en los dos extremos, así que no hay garantía de que exista una raíz en el intervalo. Prueba con otros valores: mira la gráfica para ver dónde la curva cruza el eje x.");
      dibujarB(f, a, b, []);
      return;
    }
    if (fa0 === 0 || fb0 === 0) {
      salida.innerHTML = html + aviso("¡Uno de los extremos ya es una raíz exacta: x = " + N6(fa0 === 0 ? a : b) + "!", true);
      dibujarB(f, a, b, [fa0 === 0 ? a : b]);
      return;
    }

    const filas = [];
    const rs = [];
    let anterior = null, r = a, e = null, termino = false;
    for (let i = 1; i <= lim.max; i++) {
      r = (a + b) / 2;
      const fa = f(a), fr = f(r);
      const prod = fa * fr;
      e = anterior === null ? null : errorPct(r, anterior);
      filas.push([i, N6(a), N6(b), N6(r), N6(fa), N6(fr), N6(prod), textoError(e)]);
      rs.push(r);
      if (i === 1) {
        html += paso("Paso 1. Primer punto medio", "x_r = \\dfrac{x_I + x_S}{2} = \\dfrac{" + T6(a) + " + " + P(b) + "}{2} = " + T6(r));
        html += paso("Paso 2. ¿En qué mitad está la raíz?",
          "f(x_I) \\cdot f(x_r) = " + P(fa) + " \\cdot " + P(fr) + " = " + T6(prod) +
          (prod < 0 ? " < 0 \\;\\Rightarrow\\; x_S = x_r" : prod > 0 ? " > 0 \\;\\Rightarrow\\; x_I = x_r" : " = 0 \\;\\Rightarrow\\; \\text{¡raíz exacta!}"));
      }
      if (fr === 0 || (e !== null && e < lim.tol)) { termino = true; break; }
      if (prod < 0) b = r; else a = r;
      anterior = r;
    }
    html += '<p class="paso"><span class="paso__n">Paso 3. Repetir hasta que el error sea menor que ' + A2.num(lim.tol, 6) + " %</span></p>";
    html += tabla(["i", "x_I", "x_S", "x_r", "f(x_I)", "f(x_r)", "f(x_I)\\cdot f(x_r)", "E_a\\%"], filas, termino);
    if (termino) html += aviso("Raíz aproximada: x ≈ " + N6(r) + " (después de " + filas.length + " iteraciones" + (e !== null ? ", con un error de " + textoError(e) : "") + ").", true);
    else html += aviso("Se alcanzó el máximo de " + lim.max + " iteraciones sin llegar a la tolerancia. La mejor aproximación es x ≈ " + N6(r) + ". Aumenta el máximo de iteraciones.");
    salida.innerHTML = html;
    dibujarB(f, a0, b0, rs);
  }

  function dibujarB(f, a, b, rs) {
    const ancho = b - a;
    const xmin = a - ancho * 0.25, xmax = b + ancho * 0.25;
    const ry = rangoY(f, xmin, xmax);
    graficaB = graficaB || new Grafica(document.getElementById("rb-grafica"));
    graficaB.limpiar();
    graficaB.rango = { xmin: xmin, xmax: xmax, ymin: ry[0], ymax: ry[1] };
    graficaB.poligono([[a, ry[0]], [b, ry[0]], [b, ry[1]], [a, ry[1]]], { relleno: "rgba(253,143,4,0.10)", borde: "rgba(168,90,0,0.35)" });
    graficaB.funcion(f, { etiqueta: "f(x)" });
    const pts = rs.slice(0, 6).map(function (r, i) { return [r, 0, i < 3 ? "x" + (i + 1) : "", "#A85A00"]; });
    if (rs.length) pts.push([rs[rs.length - 1], 0, "raíz ≈ " + N6(rs[rs.length - 1]), "#24272B"]);
    graficaB.puntos(pts).dibujar();
  }

  /* ================= Newton-Raphson ================= */
  function newton() {
    const salida = document.getElementById("rn-salida");
    const ex = leerFuncion("rn-f", "f(x)", salida); if (!ex) return;
    let dx;
    const textoD = document.getElementById("rn-df").value.trim();
    let origen = "";
    if (textoD) {
      dx = leerFuncion("rn-df", "f'(x)", salida); if (!dx) return;
      origen = "escrita por ti";
    } else {
      try { dx = ex.derivada(); origen = "calculada automáticamente"; }
      catch (e) { salida.innerHTML = aviso("No pude derivar f(x). Escribe tú la derivada en el campo f'(x)."); return; }
    }
    const x0 = leerNum("rn-x0", "valor inicial", salida); if (x0 === null) return;
    const lim = leerTolerancia("rn", salida); if (!lim) return;
    const f = ex.funcion(), df = dx.funcion();

    let html = paso("Paso 1. Derivada (" + origen + ")", "f(x) = " + ex.tex() + " \\quad\\Rightarrow\\quad f'(x) = " + dx.tex());
    const filas = [];
    const xs = [x0];
    let x = x0, e = null, termino = false, problema = "";
    for (let n = 0; n < lim.max; n++) {
      const fx = f(x), dfx = df(x);
      if (!isFinite(fx) || !isFinite(dfx)) { problema = "La función o su derivada no están definidas en x = " + N6(x) + "."; break; }
      if (dfx === 0) { problema = "La derivada vale 0 en x = " + N6(x) + ": la recta tangente es horizontal y nunca corta el eje x. Prueba con otro valor inicial."; filas.push([n, N6(x), N6(fx), N6(dfx), "—", "—"]); break; }
      const xn = x - fx / dfx;
      e = errorPct(xn, x);
      filas.push([n, N6(x), N6(fx), N6(dfx), N6(xn), textoError(e)]);
      if (n === 0) {
        html += paso("Paso 2. Primera iteración", "x_1 = x_0 - \\dfrac{f(x_0)}{f'(x_0)} = " + T6(x) + " - \\dfrac{" + T6(fx) + "}{" + T6(dfx) + "} = " + T6(xn));
        html += paso("Paso 3. Error de esta iteración", "E_a = \\left|\\dfrac{x_1 - x_0}{x_1}\\right| \\cdot 100 = " + (isFinite(e) ? T6(e) + "\\%" : "\\text{indefinido (}x_1 = 0\\text{)}"));
      }
      x = xn;
      xs.push(x);
      if (Math.abs(x) > 1e12) { problema = "Los valores crecen sin control: el método diverge con este valor inicial."; break; }
      if (e < lim.tol) { termino = true; break; }
    }
    html += '<p class="paso"><span class="paso__n">Paso 4. Repetir hasta que el error sea menor que ' + A2.num(lim.tol, 6) + " %</span></p>";
    html += tabla(["n", "x_n", "f(x_n)", "f'(x_n)", "x_{n+1}", "E_a\\%"], filas, termino);
    if (problema) html += aviso(problema);
    else if (termino) html += aviso("Raíz aproximada: x ≈ " + A2.num(x, 8) + " (en " + filas.length + " iteraciones, con un error de " + textoError(e) + ").", true);
    else html += aviso("Se alcanzó el máximo de " + lim.max + " iteraciones sin llegar a la tolerancia. Prueba con un valor inicial más cercano a la raíz (mira la gráfica).");
    salida.innerHTML = html;
    dibujarN(f, df, xs);
  }

  function dibujarN(f, df, xs) {
    const visibles = xs.filter(function (v) { return isFinite(v) && Math.abs(v) < 1e6; }).slice(0, 8);
    let xmin = Math.min.apply(null, visibles), xmax = Math.max.apply(null, visibles);
    if (xmax - xmin < 0.6) { xmin -= 0.3; xmax += 0.3; }
    const m = (xmax - xmin) * 0.3;
    xmin -= m; xmax += m;
    const ry = rangoY(f, xmin, xmax);
    graficaN = graficaN || new Grafica(document.getElementById("rn-grafica"));
    graficaN.limpiar();
    graficaN.rango = { xmin: xmin, xmax: xmax, ymin: ry[0], ymax: ry[1] };
    graficaN.funcion(f, { etiqueta: "f(x)" });
    // rectas tangentes de las primeras iteraciones
    const pts = [];
    for (let k = 0; k < Math.min(3, xs.length - 1); k++) {
      const xk = xs[k], fk = f(xk), dk = df(xk);
      graficaN.recta(dk, -1, dk * xk - fk, { color: "#2E6FB0", discontinua: true, grosor: 1.5, etiqueta: k === 0 ? "rectas tangentes" : "" });
      pts.push([xk, fk, "", "#2E6FB0"]);
      pts.push([xs[k + 1], 0, "x" + (k + 1), "#A85A00"]);
    }
    const ult = xs[xs.length - 1];
    if (isFinite(ult) && Math.abs(ult) < 1e6) pts.push([ult, 0, "raíz ≈ " + N6(ult), "#24272B"]);
    graficaN.puntos(pts).dibujar();
  }

  /* ================= Punto fijo ================= */
  function puntoFijo() {
    const salida = document.getElementById("rp-salida");
    const ex = leerFuncion("rp-g", "g(x)", salida); if (!ex) return;
    const x0 = leerNum("rp-x0", "valor inicial", salida); if (x0 === null) return;
    const lim = leerTolerancia("rp", salida); if (!lim) return;
    const g = ex.funcion();

    let html = "";
    const filas = [];
    const xs = [x0];
    let x = x0, e = null, termino = false, problema = "";
    for (let n = 0; n < lim.max; n++) {
      const gx = g(x);
      if (!isFinite(gx)) { problema = "g(x) no está definida en x = " + N6(x) + "."; break; }
      e = errorPct(gx, x);
      filas.push([n, N6(x), N6(gx), textoError(e)]);
      if (n === 0) {
        html += paso("Paso 1. Primera iteración", "x_1 = g(x_0) = g(" + T6(x) + ") = " + T6(gx));
        html += paso("Paso 2. Error de esta iteración", "E_a = \\left|\\dfrac{x_1 - x_0}{x_1}\\right| \\cdot 100 = " + (isFinite(e) ? T6(e) + "\\%" : "\\text{indefinido}"));
      }
      x = gx;
      xs.push(x);
      if (Math.abs(x) > 1e12) { problema = "Los valores crecen sin control: con esta g(x) el método diverge."; break; }
      if (e < lim.tol) { termino = true; break; }
    }
    html += '<p class="paso"><span class="paso__n">Paso 3. Repetir hasta que el error sea menor que ' + A2.num(lim.tol, 6) + " %</span></p>";
    html += tabla(["n", "x_n", "g(x_n) = x_{n+1}", "E_a\\%"], filas, termino);

    // criterio de convergencia |g'(x)| < 1 cerca de la raíz
    let dg = NaN;
    try { dg = ex.derivada().evaluar(x); } catch (err) { dg = Expresion.derivadaNumerica(g, x); }
    if (problema) html += aviso(problema);
    else if (termino) html += aviso("Punto fijo (raíz) aproximado: x ≈ " + A2.num(x, 8) + " (en " + filas.length + " iteraciones, con un error de " + textoError(e) + ").", true);
    else html += aviso("Se alcanzó el máximo de " + lim.max + " iteraciones sin llegar a la tolerancia.");
    if (isFinite(dg)) {
      html += paso("Comprobación de convergencia", "|g'(" + A2.numTex(x, 4) + ")| \\approx " + A2.numTex(Math.abs(dg), 4) +
        (Math.abs(dg) < 1 ? " < 1 \\;\\Rightarrow\\; \\text{converge}" : " \\ge 1 \\;\\Rightarrow\\; \\text{no hay garantía de convergencia}"));
      if (Math.abs(dg) > 0.9 && Math.abs(dg) < 1) html += aviso("|g'(x)| está muy cerca de 1, por eso el método avanza muy lento.", true);
    }
    salida.innerHTML = html;
    dibujarP(g, xs);
  }

  function dibujarP(g, xs) {
    const visibles = xs.filter(function (v) { return isFinite(v) && Math.abs(v) < 1e6; }).slice(0, 12);
    let xmin = Math.min.apply(null, visibles), xmax = Math.max.apply(null, visibles);
    if (xmax - xmin < 1) { xmin -= 0.75; xmax += 0.75; }
    const m = (xmax - xmin) * 0.25;
    xmin -= m; xmax += m;
    graficaP = graficaP || new Grafica(document.getElementById("rp-grafica"));
    graficaP.limpiar();
    graficaP.rango = { xmin: xmin, xmax: xmax, ymin: xmin, ymax: xmax };
    graficaP.funcion(function (t) { return t; }, { color: "#24272B", grosor: 1.5, etiqueta: "y = x" });
    graficaP.funcion(g, { color: "#D97300", etiqueta: "y = g(x)" });
    // diagrama de telaraña: (x0,x0) -> (x0,g(x0)) -> (x1,x1) -> ...
    const tela = [];
    for (let k = 0; k < visibles.length - 1; k++) {
      tela.push([visibles[k], visibles[k]]);
      tela.push([visibles[k], visibles[k + 1]]);
    }
    if (tela.length) tela.push([visibles[visibles.length - 1], visibles[visibles.length - 1]]);
    graficaP.linea(tela, { color: "#2E6FB0", etiqueta: "iteraciones" });
    const ult = xs[xs.length - 1];
    // la etiqueta "x0" solo si no queda encima de la del punto fijo
    const lejos = Math.abs(xs[0] - ult) > (xmax - xmin) * 0.12;
    const pts = [[xs[0], xs[0], lejos ? "x0" : "", "#2E6FB0"]];
    if (isFinite(ult) && Math.abs(ult) < 1e6) pts.push([ult, ult, "punto fijo ≈ " + N6(ult), "#24272B"]);
    graficaP.puntos(pts).dibujar();
  }

  /* ================= Conectar ================= */
  document.addEventListener("DOMContentLoaded", function () {
    [["rb-form", biseccion], ["rn-form", newton], ["rp-form", puntoFijo]].forEach(function (par) {
      const form = document.getElementById(par[0]);
      if (!form) return;
      form.addEventListener("submit", function (ev) { ev.preventDefault(); par[1](); });
    });
    // Calcula cada método la primera vez que se muestra su pestaña
    // (un canvas oculto no tiene tamaño y la gráfica saldría vacía)
    const hechos = {};
    const lista = document.querySelector("#calculadora .pestanas");
    function alMostrar(panel) {
      if (hechos[panel]) { [graficaB, graficaN, graficaP].forEach(function (g) { if (g) g.dibujar(); }); return; }
      hechos[panel] = true;
      if (panel === "panel-bis") biseccion();
      if (panel === "panel-new") newton();
      if (panel === "panel-pf") puntoFijo();
    }
    if (lista) lista.addEventListener("cambio", function (ev) { alMostrar(ev.detail); });
    alMostrar("panel-bis");
  });
})();
