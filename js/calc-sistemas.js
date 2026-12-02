/* =========================================================
   calc-sistemas.js — calculadora del Tema 3 (sistemas de ecuaciones)
   Métodos: Gauss, Gauss-Jordan, Cramer (con fracciones exactas)
            y Jacobi (iterativo, con decimales como en clase).
   ========================================================= */
(function () {
  "use strict";
  const A2 = window.A2;
  const F = function (x) { return Fraccion.de(x); };

  let entrada;               // cuadrícula del sistema
  let metodo = "gauss";      // método elegido en las pestañas

  const EJEMPLOS = {
    gauss: { n: 3, M: [[2, 6, 1, 7], [1, 2, -1, -1], [5, 7, -4, 9]] },
    cramer: { n: 3, M: [[2, 1, -2, 1], [3, -2, 1, 0], [1, 3, -1, 2]] },
    jacobi: { n: 3, M: [[12, 1, 2, 15], [2, 9, 1, -7], [1, 1, 10, 8]] },
    cuatro: { n: 4, M: [[1, -1, 0, 0, -6], [0, 1, 1, 0, 3], [0, 0, 1, 2, 4], [2, 0, 0, -3, 5]] },
    sinSolucion: { n: 3, M: [[1, 1, 1, 3], [2, 2, 2, 7], [1, -1, 0, 1]] },
    infinitas: { n: 3, M: [[1, 1, 1, 3], [2, 2, 2, 6], [1, -1, 0, 1]] }
  };

  function nombres(n) { return n <= 3 ? ["x", "y", "z"].slice(0, n) : ["x_1", "x_2", "x_3", "x_4"]; }
  function nombresTexto(n) { return n <= 3 ? ["x", "y", "z"].slice(0, n) : ["x₁", "x₂", "x₃", "x₄"]; }

  function aviso(texto, info) { return '<p class="aviso' + (info ? " aviso--info" : "") + '">' + texto + "</p>"; }
  function bloque(titulo, tex) {
    return '<div class="paso"><span class="paso__n">' + titulo + "</span>" + A2.texHTML(tex, true) + "</div>";
  }

  /* Escribe el sistema en TeX:  2x + 6y + z = 7 */
  function texSistema(M, vars) {
    const n = vars.length;
    let s = "\\begin{cases} ";
    M.forEach(function (fila, i) {
      let eq = "";
      for (let j = 0; j < n; j++) {
        const a = F(fila[j]);
        if (a.esCero()) continue;
        const abs = a.abs();
        const coef = abs.esUno() ? "" : abs.tex();
        if (eq === "") eq += (a.esNegativo() ? "-" : "") + coef + vars[j];
        else eq += (a.esNegativo() ? " - " : " + ") + coef + vars[j];
      }
      if (eq === "") eq = "0";
      s += eq + " = " + F(fila[n]).tex() + (i < M.length - 1 ? " \\\\[4pt] " : "");
    });
    return s + " \\end{cases}";
  }

  /* Texto TeX de una operación de fila:  F_3 ← F_3 − (5/14) F_2 */
  function texOperacion(i, k, m) {
    const abs = m.abs();
    const coef = abs.esUno() ? "" : abs.tex();
    return "F_{" + (i + 1) + "} \\leftarrow F_{" + (i + 1) + "} " + (m.esNegativo() ? "+ " : "- ") + coef + "F_{" + (k + 1) + "}";
  }
  function texEscalar(k, factor) {
    return "F_{" + (k + 1) + "} \\leftarrow " + (factor.esNegativo() ? "-" : "") + (factor.abs().esUno() ? "" : factor.abs().tex()) + "F_{" + (k + 1) + "}";
  }
  /* Operaciones y matriz resultante en dos bloques: en el celular la matriz baja a la siguiente línea */
  function texPaso(ops, M, n) {
    return '<div class="paso-fila">' +
      A2.texHTML("\\begin{array}{l} " + ops.join(" \\\\[4pt] ") + " \\end{array}", true) +
      A2.texHTML("\\Longrightarrow\\quad " + MatFrac.tex(M, n), true) + "</div>";
  }
  function bloqueHTML(titulo, html) {
    return '<div class="paso"><span class="paso__n">' + titulo + "</span>" + html + "</div>";
  }

  /* ---------- Eliminación (Gauss o Gauss-Jordan) ---------- */
  function eliminar(M0, jordan) {
    const M = MatFrac.copiar(M0).map(function (f) { return f.map(F); });
    const filas = M.length;
    const n = M[0].length - 1;
    const pasos = [];
    let fila = 0;
    const pivotes = [];
    for (let k = 0; k < n && fila < filas; k++) {
      // buscar un pivote distinto de cero en la columna k
      // como en clase: si alguna fila tiene 1 o −1 en esa columna, se sube para evitar fracciones
      let p = -1;
      for (let i = fila; i < filas; i++) if (!M[i][k].esCero()) { p = i; break; }
      if (p === -1) continue;
      if (!M[p][k].abs().esUno()) {
        for (let i = p + 1; i < filas; i++) if (M[i][k].abs().esUno()) { p = i; break; }
      }
      const ops = [];
      if (p !== fila) {
        const eraCero = M[fila][k].esCero();
        const t = M[p]; M[p] = M[fila]; M[fila] = t;
        pasos.push({ titulo: eraCero ? "Intercambiar filas: el pivote no puede ser 0" : "Intercambiar filas para tener un pivote 1 (así hay menos fracciones)", tex: texPaso(["F_{" + (fila + 1) + "} \\leftrightarrow F_{" + (p + 1) + "}"], M, n) });
      }
      if (jordan && !M[fila][k].esUno()) {
        const factor = M[fila][k].inversa();
        M[fila] = M[fila].map(function (x) { return x.mult(factor); });
        ops.push(texEscalar(fila, factor));
      }
      for (let i = 0; i < filas; i++) {
        if (i === fila || (!jordan && i < fila)) continue;
        if (M[i][k].esCero()) continue;
        const m = M[i][k].div(M[fila][k]);
        M[i] = M[i].map(function (x, j) { return x.restar(m.mult(M[fila][j])); });
        ops.push(texOperacion(i, fila, m));
      }
      if (ops.length) {
        pasos.push({
          titulo: (jordan ? "Columna " + (k + 1) + ": pivote 1 y ceros arriba y abajo" : "Columna " + (k + 1) + ": ceros debajo del pivote"),
          tex: texPaso(ops, M, n)
        });
      }
      pivotes.push({ fila: fila, col: k });
      fila++;
    }
    // ¿qué tipo de solución tiene?
    let tipo = "unica";
    for (let i = 0; i < filas; i++) {
      const todoCero = M[i].slice(0, n).every(function (x) { return x.esCero(); });
      if (todoCero && !M[i][n].esCero()) { tipo = "ninguna"; break; }
    }
    if (tipo === "unica" && pivotes.length < n) tipo = "infinitas";
    return { M: M, pasos: pasos, tipo: tipo, pivotes: pivotes };
  }

  function explicarTipo(tipo, n) {
    if (tipo === "ninguna") return aviso("El sistema <strong>no tiene solución</strong> (es incompatible): apareció una fila del tipo [0 0 … 0 | b] con b ≠ 0, que dice 0 = b, algo imposible.");
    if (tipo === "infinitas") return aviso("El sistema tiene <strong>infinitas soluciones</strong> (compatible indeterminado): quedó al menos una fila de ceros, así que hay menos ecuaciones útiles que incógnitas (" + n + "). Una o más variables quedan libres.", true);
    return "";
  }

  function verificar(M0, sol, vars) {
    const n = vars.length;
    const lineas = M0.map(function (fila) {
      let s = "";
      let total = Fraccion.cero();
      for (let j = 0; j < n; j++) {
        const a = F(fila[j]);
        if (a.esCero()) continue;
        const termino = a.mult(sol[j]);
        total = total.sumar(termino);
        s += (s ? " + " : "") + "(" + a.tex() + ")(" + sol[j].tex() + ")";
      }
      return s + " = " + total.tex() + (total.igual(F(fila[n])) ? " \\;\\checkmark" : " \\;\\neq " + F(fila[n]).tex());
    });
    return bloque("Verificación: reemplazar en las ecuaciones originales", "\\begin{array}{l} " + lineas.join(" \\\\[6pt] ") + " \\end{array}");
  }

  function texSolucion(sol, vars) {
    return vars.map(function (v, j) { return v + " = " + sol[j].tex(); }).join(", \\quad ");
  }
  function decimales(sol, vars) {
    if (sol.every(function (s) { return s.esEntero(); })) return "";
    return " (en decimales: " + vars.map(function (v, j) { return v + " ≈ " + A2.num(sol[j].valor(), 4); }).join(", ") + ")";
  }

  /* ---------- Gauss ---------- */
  function gauss(M0, vars) {
    const n = vars.length;
    const r = eliminar(M0, false);
    let html = r.pasos.length ? "" : aviso("La matriz ya estaba escalonada.", true);
    r.pasos.forEach(function (p, i) { html += bloqueHTML("Paso " + (i + 1) + ". " + p.titulo, p.tex); });
    if (r.tipo !== "unica") return html + explicarTipo(r.tipo, n);

    // sustitución hacia atrás
    const M = r.M;
    const sol = new Array(n);
    const lineas = [];
    for (let i = n - 1; i >= 0; i--) {
      let suma = Fraccion.cero();
      let ecuacion = M[i][i].tex() === "1" ? vars[i] : M[i][i].tex() + vars[i];
      for (let j = i + 1; j < n; j++) {
        if (M[i][j].esCero()) continue;
        suma = suma.sumar(M[i][j].mult(sol[j]));
        ecuacion += (M[i][j].esNegativo() ? " - " : " + ") + (M[i][j].abs().esUno() ? "" : M[i][j].abs().tex()) + "(" + sol[j].tex() + ")";
      }
      sol[i] = M[i][n].restar(suma).div(M[i][i]);
      lineas.push(ecuacion + " = " + M[i][n].tex() + " \\;\\Rightarrow\\; " + vars[i] + " = " + sol[i].tex());
    }
    html += bloque("Paso " + (r.pasos.length + 1) + ". Sustitución hacia atrás (de la última ecuación a la primera)", "\\begin{array}{l} " + lineas.join(" \\\\[8pt] ") + " \\end{array}");
    html += verificar(M0, sol, vars);
    html += aviso("Solución: " + A2.texHTML(texSolucion(sol, vars)) + decimales(sol, nombresTexto(n)), true);
    return html;
  }

  /* ---------- Gauss-Jordan ---------- */
  function gaussJordan(M0, vars) {
    const n = vars.length;
    const r = eliminar(M0, true);
    let html = "";
    r.pasos.forEach(function (p, i) { html += bloqueHTML("Paso " + (i + 1) + ". " + p.titulo, p.tex); });
    if (r.tipo !== "unica") return html + explicarTipo(r.tipo, n);
    const sol = r.M.map(function (f) { return f[n]; }).slice(0, n);
    html += bloque("Paso " + (r.pasos.length + 1) + ". Leer la solución directamente (forma escalonada reducida)", texSolucion(sol, vars));
    html += verificar(M0, sol, vars);
    html += aviso("Solución: " + A2.texHTML(texSolucion(sol, vars)) + decimales(sol, nombresTexto(n)), true);
    return html;
  }

  /* ---------- Determinantes (exactos) ---------- */
  function determinante(A) {
    const M = MatFrac.copiar(A).map(function (f) { return f.map(F); });
    const n = M.length;
    let det = Fraccion.uno();
    for (let k = 0; k < n; k++) {
      let p = -1;
      for (let i = k; i < n; i++) if (!M[i][k].esCero()) { p = i; break; }
      if (p === -1) return Fraccion.cero();
      if (p !== k) { const t = M[p]; M[p] = M[k]; M[k] = t; det = det.neg(); }
      det = det.mult(M[k][k]);
      for (let i = k + 1; i < n; i++) {
        const m = M[i][k].div(M[k][k]);
        M[i] = M[i].map(function (x, j) { return x.restar(m.mult(M[k][j])); });
      }
    }
    return det;
  }

  function P(x) { return x.esNegativo() ? "(" + x.tex() + ")" : x.tex(); }

  /* Explica cómo se calcula el determinante según el tamaño */
  function texDeterminante(A, nombre) {
    const n = A.length;
    const d = determinante(A);
    const mat = MatFrac.tex(A, null, "det");
    if (n === 2) {
      return nombre + " = " + mat + " = " + P(A[0][0]) + P(A[1][1]) + " - " + P(A[0][1]) + P(A[1][0]) + " = " + d.tex();
    }
    if (n === 3) {
      const a = A[0], b = A[1], c = A[2];
      const pos = [a[0].mult(b[1]).mult(c[2]), a[1].mult(b[2]).mult(c[0]), a[2].mult(b[0]).mult(c[1])];
      const neg = [a[2].mult(b[1]).mult(c[0]), a[0].mult(b[2]).mult(c[1]), a[1].mult(b[0]).mult(c[2])];
      const sumaP = pos.reduce(function (s, x) { return s.sumar(x); });
      const sumaN = neg.reduce(function (s, x) { return s.sumar(x); });
      const lista = function (v) { return v.map(function (x, i) { return (i && !x.esNegativo() ? " + " : i ? " " : "") + x.tex(); }).join(""); };
      return nombre + " = " + mat + " = \\big[" + lista(pos) + "\\big] - \\big[" + lista(neg) + "\\big] = " + P(sumaP) + " - " + P(sumaN) + " = " + d.tex();
    }
    return nombre + " = " + mat + " = " + d.tex();
  }

  /* ---------- Cramer ---------- */
  function cramer(M0, vars) {
    const n = vars.length;
    const A = M0.map(function (f) { return f.slice(0, n).map(F); });
    const b = M0.map(function (f) { return F(f[n]); });
    let html = "";
    const metodoDet = n === 2 ? "producto cruzado" : n === 3 ? "regla de Sarrus: diagonales principales menos diagonales secundarias" : "eliminación (para 4×4 se usa cofactores o reducción)";
    html += bloque("Paso 1. Determinante del sistema (" + metodoDet + ")", texDeterminante(A, "\\Delta"));
    const D = determinante(A);
    if (D.esCero()) {
      return html + aviso("Δ = 0, así que <strong>no se puede usar Cramer</strong> (habría que dividir entre cero). El sistema no tiene solución o tiene infinitas: usa Gauss para saberlo.");
    }
    const sol = [];
    const lineasX = [];
    for (let j = 0; j < n; j++) {
      const Aj = A.map(function (fila, i) { return fila.map(function (x, c) { return c === j ? b[i] : x; }); });
      const Dj = determinante(Aj);
      html += bloque("Paso " + (j + 2) + ". Cambiar la columna de " + nombresTexto(n)[j] + " por los resultados", texDeterminante(Aj, "\\Delta_{" + vars[j] + "}"));
      sol.push(Dj.div(D));
      lineasX.push(vars[j] + " = \\dfrac{\\Delta_{" + vars[j] + "}}{\\Delta} = \\dfrac{" + Dj.tex(false) + "}{" + D.tex(false) + "} = " + sol[j].tex());
    }
    html += bloque("Paso " + (n + 2) + ". Dividir cada determinante entre Δ", "\\begin{array}{l} " + lineasX.join(" \\\\[10pt] ") + " \\end{array}");
    html += verificar(M0, sol, vars);
    html += aviso("Solución: " + A2.texHTML(texSolucion(sol, vars)) + decimales(sol, nombresTexto(n)), true);
    return html;
  }

  /* ---------- Jacobi ---------- */
  function esDominante(A) {
    return A.every(function (fila, i) {
      const resto = fila.reduce(function (s, x, j) { return j === i ? s : s + Math.abs(x); }, 0);
      return Math.abs(fila[i]) > resto;
    });
  }
  function permutaciones(n) {
    if (n === 1) return [[0]];
    const res = [];
    permutaciones(n - 1).forEach(function (p) {
      for (let i = 0; i <= p.length; i++) res.push(p.slice(0, i).concat([n - 1], p.slice(i)));
    });
    return res;
  }

  function jacobi(M0, vars) {
    const n = vars.length;
    const tol = A2.leerNumero(document.getElementById("sj-tol").value);
    const max = parseInt(document.getElementById("sj-max").value, 10);
    if (isNaN(tol) || tol <= 0) return aviso("Escribe un error admisible mayor que 0, por ejemplo 0,01.");
    if (isNaN(max) || max < 1 || max > 500) return aviso("El máximo de iteraciones debe estar entre 1 y 500.");

    let M = M0.map(function (f) { return f.map(function (x) { return F(x).valor(); }); });
    let html = "";
    if (!esDominante(M.map(function (f) { return f.slice(0, n); }))) {
      const orden = permutaciones(n).find(function (p) {
        return esDominante(p.map(function (i) { return M[i].slice(0, n); }));
      });
      if (orden) {
        M = orden.map(function (i) { return M[i]; });
        html += aviso("Reordenamos las ecuaciones para que en cada fila el número más grande (en valor absoluto) quede en la diagonal. Así Jacobi converge.", true);
      } else {
        html += aviso("El sistema no es diagonalmente dominante ni reordenando las ecuaciones: Jacobi podría no converger. Igual lo intentamos.");
      }
    }
    // despejes
    const despejes = M.map(function (fila, i) {
      let num = A2.numTex(fila[n], 4);
      for (let j = 0; j < n; j++) {
        if (j === i || fila[j] === 0) continue;
        const c = -fila[j];
        num += (c < 0 ? " - " : " + ") + (Math.abs(c) === 1 ? "" : A2.numTex(Math.abs(c), 4)) + vars[j];
      }
      return vars[i] + " = \\dfrac{" + num + "}{" + A2.numTex(fila[i], 4) + "}";
    });
    html += bloque("Paso 1. Despejar cada variable de su ecuación", "\\begin{array}{l} " + despejes.join(" \\\\[12pt] ") + " \\end{array}");
    html += bloque("Paso 2. Empezar con todos los valores en cero y calcular el error relativo de cada variable",
      vars.map(function (v) { return v + "^{(0)} = 0"; }).join(", \\;") + " \\qquad E_r = \\left| 1 - \\dfrac{x_{\\text{nuevo}}}{x_{\\text{anterior}}} \\right| \\le " + A2.numTex(tol, 6));

    let x = new Array(n).fill(0);
    const filas = [];
    let termino = false;
    let k;
    for (k = 1; k <= max; k++) {
      const nuevo = M.map(function (fila, i) {
        let s = fila[n];
        for (let j = 0; j < n; j++) if (j !== i) s -= fila[j] * x[j];
        return s / fila[i];
      });
      const er = nuevo.map(function (v, i) { return x[i] === 0 ? null : Math.abs(1 - v / x[i]); });
      filas.push({ k: k, x: nuevo, er: er });
      x = nuevo;
      if (nuevo.some(function (v) { return !isFinite(v) || Math.abs(v) > 1e10; })) {
        html += aviso("Los valores crecen sin control: el método diverge con este sistema.");
        break;
      }
      if (er.every(function (e) { return e !== null && e <= tol; })) { termino = true; break; }
    }

    let t = '<div class="tabla-envoltura"><table class="tabla"><thead><tr><th>Iteración</th>';
    vars.forEach(function (v) { t += "<th>" + A2.texHTML(v) + "</th>"; });
    vars.forEach(function (v) { t += "<th>" + A2.texHTML("E_r(" + v + ")") + "</th>"; });
    t += "</tr></thead><tbody>";
    filas.forEach(function (f, i) {
      t += "<tr" + (termino && i === filas.length - 1 ? ' class="destacada"' : "") + "><td>" + f.k + "</td>";
      f.x.forEach(function (v) { t += "<td>" + A2.num(v, 4) + "</td>"; });
      f.er.forEach(function (e) { t += "<td>" + (e === null ? "—" : A2.num(e, 4)) + "</td>"; });
      t += "</tr>";
    });
    t += "</tbody></table></div>";
    html += '<div class="paso"><span class="paso__n">Paso 3. Iterar: cada fila usa solo los valores de la fila anterior</span>' + t + "</div>";

    if (termino) {
      const redondeados = x.map(function (v) { return Number(v.toFixed(4)); });
      const lineas = M0.map(function (fila0) {
        const fila = fila0.map(function (v) { return F(v).valor(); });
        let s = 0;
        const partes = [];
        for (let j = 0; j < n; j++) {
          if (fila[j] === 0) continue;
          s += fila[j] * redondeados[j];
          partes.push(A2.numTex(fila[j], 4) + "(" + A2.numTex(redondeados[j], 4) + ")");
        }
        return partes.join(" + ") + " = " + A2.numTex(s, 4) + " \\approx " + A2.numTex(fila[n], 4);
      });
      html += bloque("Paso 4. Verificación en las ecuaciones originales", "\\begin{array}{l} " + lineas.join(" \\\\[6pt] ") + " \\end{array}");
      html += aviso("Solución aproximada (" + filas.length + " iteraciones): " + vars.map(function (v, j) { return A2.texHTML(v) + " ≈ " + A2.num(x[j], 4); }).join(", ") + ". Los decimales de la verificación no dan exacto por el error admisible.", true);
    } else if (k > max) {
      html += aviso("Se alcanzó el máximo de " + max + " iteraciones sin llegar al error admisible.");
    }
    return html;
  }

  /* ---------- Resolver ---------- */
  function resolver() {
    const salida = document.getElementById("sis-salida");
    let M;
    try { M = entrada.leer(); } catch (e) { salida.innerHTML = aviso(e.message); return; }
    const n = entrada.columnas;
    const vars = nombres(n);
    let html = bloque("El sistema", texSistema(M, vars));
    if (metodo === "gauss") html += gauss(M, vars);
    if (metodo === "jordan") html += gaussJordan(M, vars);
    if (metodo === "cramer") html += cramer(M, vars);
    if (metodo === "jacobi") html += jacobi(M, vars);
    salida.innerHTML = html;
  }

  document.addEventListener("DOMContentLoaded", function () {
    const caja = document.getElementById("sis-matriz");
    if (!caja) return;
    entrada = A2.MatrizEntrada(caja, { filas: 3, columnas: 3, aumentada: true, etiqueta: "Coeficientes del sistema", nombresColumnas: nombresTexto(3), valores: EJEMPLOS.gauss.M });

    document.getElementById("sis-n").addEventListener("change", function (ev) {
      const n = Number(ev.target.value);
      entrada.redimensionar(n, n);
      document.getElementById("sis-salida").innerHTML = "";
    });
    document.querySelectorAll("[data-ejemplo]").forEach(function (b) {
      b.addEventListener("click", function () {
        const ej = EJEMPLOS[b.dataset.ejemplo];
        document.getElementById("sis-n").value = String(ej.n);
        entrada.cargar(ej.M);
        resolver();
      });
    });
    document.getElementById("sis-form").addEventListener("submit", function (ev) { ev.preventDefault(); resolver(); });

    const lista = document.querySelector("#calculadora .pestanas");
    lista.addEventListener("cambio", function (ev) {
      metodo = { "panel-gauss": "gauss", "panel-jordan": "jordan", "panel-cramer": "cramer", "panel-jacobi": "jacobi" }[ev.detail];
      resolver();
    });
    resolver();
  });
})();
