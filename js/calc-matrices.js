/* =========================================================
   calc-matrices.js — calculadora del Tema 4 (matrices)
   Pestañas: operaciones (suma, resta, k·A, producto, transpuesta),
   determinante y rango, descomposición LU e inversa
   (Gauss-Jordan o adjunta). Todo con fracciones exactas.
   ========================================================= */
(function () {
  "use strict";
  const A2 = window.A2;
  const F = function (x) { return Fraccion.de(x); };

  let entA, entB, entb;
  let pestana = "op";

  const EJEMPLOS = {
    producto: { A: [[1, 2], [3, 4]], B: [[0, 1], [2, -1]], tab: "tab-op", op: "producto" },
    sarrus: { A: [[5, 3, 5], [0, 7, 1], [1, 0, 8]], tab: "tab-det" },
    cuatro: { A: [[2, -3, -1, 4], [0, -2, 0, 0], [3, 7, -1, 2], [4, 1, -3, 8]], tab: "tab-det" },
    rango: { A: [[1, 2, 3], [2, 4, 6], [1, 0, 1]], tab: "tab-det" },
    lu: { A: [[1, 4, -2], [3, -2, 5], [2, 3, 1]], b: [[3], [14], [11]], tab: "tab-lu" },
    inversa: { A: [[1, 2, 3], [0, 1, 4], [5, 6, 0]], tab: "tab-inv" }
  };

  /* ---------- Ayudantes de presentación ---------- */
  function aviso(t, info) { return '<p class="aviso' + (info ? " aviso--info" : "") + '">' + t + "</p>"; }
  function bloque(titulo, tex) { return '<div class="paso"><span class="paso__n">' + titulo + "</span>" + A2.texHTML(tex, true) + "</div>"; }
  function bloqueHTML(titulo, html) { return '<div class="paso"><span class="paso__n">' + titulo + "</span>" + html + "</div>"; }
  function T(M, barra, tipo) { return MatFrac.tex(M, barra, tipo); }
  function P(x) { return x.esNegativo() ? "\\left(" + x.tex() + "\\right)" : x.tex(); }
  function texTextos(filas) {
    return "\\left(\\begin{array}{" + "c".repeat(filas[0].length) + "}" + filas.map(function (f) { return f.join(" & "); }).join(" \\\\[6pt] ") + "\\end{array}\\right)";
  }
  function texPaso(ops, M, barra) {
    return '<div class="paso-fila">' +
      A2.texHTML("\\begin{array}{l} " + ops.join(" \\\\[4pt] ") + " \\end{array}", true) +
      A2.texHTML("\\Longrightarrow\\quad " + T(M, barra), true) + "</div>";
  }
  function texOperacion(i, k, m) {
    const c = m.abs().esUno() ? "" : m.abs().tex();
    return "F_{" + (i + 1) + "} \\leftarrow F_{" + (i + 1) + "} " + (m.esNegativo() ? "+ " : "- ") + c + "F_{" + (k + 1) + "}";
  }
  function texEscalar(k, f) {
    return "F_{" + (k + 1) + "} \\leftarrow " + (f.esNegativo() ? "-" : "") + (f.abs().esUno() ? "" : f.abs().tex()) + "F_{" + (k + 1) + "}";
  }

  /* ---------- Álgebra básica ---------- */
  function copia(M) { return M.map(function (f) { return f.map(F); }); }
  function mult(A, B) {
    return A.map(function (fila) {
      return B[0].map(function (_, j) {
        return fila.reduce(function (s, a, k) { return s.sumar(a.mult(B[k][j])); }, Fraccion.cero());
      });
    });
  }
  function transpuesta(A) { return A[0].map(function (_, j) { return A.map(function (f) { return f[j]; }); }); }
  function menor(A, i, j) {
    return A.filter(function (_, r) { return r !== i; }).map(function (f) { return f.filter(function (_, c) { return c !== j; }); });
  }
  function det(A0) {
    const A = copia(A0);
    const n = A.length;
    let d = Fraccion.uno();
    for (let k = 0; k < n; k++) {
      let p = -1;
      for (let i = k; i < n; i++) if (!A[i][k].esCero()) { p = i; break; }
      if (p === -1) return Fraccion.cero();
      if (p !== k) { const t = A[p]; A[p] = A[k]; A[k] = t; d = d.neg(); }
      d = d.mult(A[k][k]);
      for (let i = k + 1; i < n; i++) {
        const m = A[i][k].div(A[k][k]);
        A[i] = A[i].map(function (x, j) { return x.restar(m.mult(A[k][j])); });
      }
    }
    return d;
  }
  function igualIdentidad(M) {
    return M.every(function (f, i) { return f.every(function (x, j) { return x.igual(i === j ? 1 : 0); }); });
  }

  /* ---------- Reducción por filas (escalonar o Gauss-Jordan) ---------- */
  function reducir(M0, jordan, barra) {
    const M = copia(M0);
    const filas = M.length;
    const cols = barra || M[0].length;
    const pasos = [];
    let fila = 0;
    for (let k = 0; k < cols && fila < filas; k++) {
      let p = -1;
      for (let i = fila; i < filas; i++) if (!M[i][k].esCero()) { p = i; break; }
      if (p === -1) continue;
      if (!M[p][k].abs().esUno()) {
        for (let i = p + 1; i < filas; i++) if (M[i][k].abs().esUno()) { p = i; break; }
      }
      const ops = [];
      if (p !== fila) {
        const t = M[p]; M[p] = M[fila]; M[fila] = t;
        ops.push("F_{" + (fila + 1) + "} \\leftrightarrow F_{" + (p + 1) + "}");
      }
      if (jordan && !M[fila][k].esUno()) {
        const f = M[fila][k].inversa();
        M[fila] = M[fila].map(function (x) { return x.mult(f); });
        ops.push(texEscalar(fila, f));
      }
      for (let i = 0; i < filas; i++) {
        if (i === fila || (!jordan && i < fila) || M[i][k].esCero()) continue;
        const m = M[i][k].div(M[fila][k]);
        M[i] = M[i].map(function (x, j) { return x.restar(m.mult(M[fila][j])); });
        ops.push(texOperacion(i, fila, m));
      }
      if (ops.length) pasos.push({ titulo: "Columna " + (k + 1) + (jordan ? ": pivote 1 y ceros arriba y abajo" : ": ceros debajo del pivote"), html: texPaso(ops, M, barra) });
      fila++;
    }
    return { M: M, pasos: pasos, rango: fila };
  }

  /* ---------- Determinante explicado ---------- */
  function texSarrus(A) {
    const a = A[0], b = A[1], c = A[2];
    const pos = [a[0].mult(b[1]).mult(c[2]), a[1].mult(b[2]).mult(c[0]), a[2].mult(b[0]).mult(c[1])];
    const neg = [a[2].mult(b[1]).mult(c[0]), a[0].mult(b[2]).mult(c[1]), a[1].mult(b[0]).mult(c[2])];
    const sP = pos.reduce(function (s, x) { return s.sumar(x); });
    const sN = neg.reduce(function (s, x) { return s.sumar(x); });
    const lista = function (v) { return v.map(function (x, i) { return (i ? (x.esNegativo() ? " " : " + ") : "") + x.tex(); }).join(""); };
    return T(A, null, "det") + " = \\big[" + lista(pos) + "\\big] - \\big[" + lista(neg) + "\\big] = " + P(sP) + " - " + P(sN) + " = " + det(A).tex();
  }
  function texDos(A) {
    return T(A, null, "det") + " = " + P(A[0][0]) + " \\cdot " + P(A[1][1]) + " - " + P(A[0][1]) + " \\cdot " + P(A[1][0]) + " = " + det(A).tex();
  }
  /* Desarrollo por cofactores por la fila (o columna) k */
  function texDesarrollo(A, k, porFila) {
    const n = A.length;
    const l1 = [], l2 = [];
    let total = Fraccion.cero();
    const menores = [];
    for (let t = 0; t < n; t++) {
      const i = porFila ? k : t, j = porFila ? t : k;
      const a = A[i][j];
      if (a.esCero()) continue;
      const Mm = menor(A, i, j);
      const dm = det(Mm);
      const neg = (i + j) % 2 === 1;
      total = total.sumar(a.mult(neg ? dm.neg() : dm));
      const signo = l1.length ? (neg ? " - " : " + ") : (neg ? "-" : "");
      l1.push(signo + P(a) + " \\cdot " + T(Mm, null, "det"));
      l2.push(signo + P(a) + " \\cdot " + P(dm));
      menores.push({ i: i, j: j, M: Mm });
    }
    if (!l1.length) return { tex: "\\det = 0", menores: [] };
    return {
      tex: "\\begin{aligned} \\det &= " + l1.join("") + " \\\\[6pt] &= " + l2.join("") + " \\\\[6pt] &= " + total.tex() + " \\end{aligned}",
      menores: menores
    };
  }
  function lineaConMasCeros(A) {
    const n = A.length;
    let mejor = { k: 0, porFila: true, ceros: -1 };
    for (let k = 0; k < n; k++) {
      const zf = A[k].filter(function (x) { return x.esCero(); }).length;
      const zc = A.filter(function (f) { return f[k].esCero(); }).length;
      if (zf > mejor.ceros) mejor = { k: k, porFila: true, ceros: zf };
      if (zc > mejor.ceros) mejor = { k: k, porFila: false, ceros: zc };
    }
    return mejor;
  }
  function explicarDeterminante(A) {
    const n = A.length;
    if (n === 1) return bloque("Determinante de una matriz 1×1", "\\det(A) = " + A[0][0].tex());
    if (n === 2) return bloque("Determinante 2×2: diagonal principal menos diagonal secundaria", "\\det(A) = " + texDos(A));
    if (n === 3) {
      return bloque("Regla de Sarrus: diagonales hacia la derecha menos diagonales hacia la izquierda", "\\det(A) = " + texSarrus(A)) +
        bloque("Comprobación por cofactores (desarrollo por la fila 1)", texDesarrollo(A, 0, true).tex);
    }
    const l = lineaConMasCeros(A);
    const d = texDesarrollo(A, l.k, l.porFila);
    let html = bloque("Desarrollo por cofactores por la " + (l.porFila ? "fila " : "columna ") + (l.k + 1) + " (la que tiene más ceros). Cada término lleva el signo " + A2.texHTML("(-1)^{i+j}"), d.tex);
    d.menores.forEach(function (m) {
      html += bloque("Menor " + A2.texHTML("M_{" + (m.i + 1) + (m.j + 1) + "}") + " (se quita la fila " + (m.i + 1) + " y la columna " + (m.j + 1) + ") con Sarrus", "|M_{" + (m.i + 1) + (m.j + 1) + "}| = " + texSarrus(m.M));
    });
    return html;
  }

  /* ---------- Pestaña: operaciones ---------- */
  function operaciones(A) {
    const op = document.getElementById("mo-op").value;
    if (op === "transpuesta") {
      return bloque("Las filas de A pasan a ser las columnas de Aᵀ", "A = " + T(A) + " \\quad\\Longrightarrow\\quad A^{T} = " + T(transpuesta(A))) +
        aviso("A es de " + A.length + "×" + A[0].length + " y Aᵀ es de " + A[0].length + "×" + A.length + ".", true);
    }
    if (op === "escalar") {
      let k;
      try { k = F(document.getElementById("mo-k").value); } catch (e) { return aviso("Escribe el número k, por ejemplo 3 o -1/2."); }
      const R = A.map(function (f) { return f.map(function (x) { return x.mult(k); }); });
      const textos = A.map(function (f) { return f.map(function (x) { return P(k) + " \\cdot " + P(x); }); });
      return bloque("Se multiplica cada elemento por k = " + k.toString().replace(".", ","), P(k) + " \\cdot " + T(A) + " = " + texTextos(textos) + " = " + T(R));
    }
    let B;
    try { B = entB.leer(); } catch (e) { return aviso("Matriz B: " + e.message); }
    if (op === "suma" || op === "resta") {
      if (A.length !== B.length || A[0].length !== B[0].length) {
        return aviso("Para " + (op === "suma" ? "sumar" : "restar") + " las matrices deben tener el mismo tamaño. A es " + A.length + "×" + A[0].length + " y B es " + B.length + "×" + B[0].length + ".");
      }
      const s = op === "suma" ? " + " : " - ";
      const R = A.map(function (f, i) { return f.map(function (x, j) { return op === "suma" ? x.sumar(B[i][j]) : x.restar(B[i][j]); }); });
      const textos = A.map(function (f, i) { return f.map(function (x, j) { return x.tex() + s + P(B[i][j]); }); });
      return bloque("Se " + (op === "suma" ? "suman" : "restan") + " los elementos que están en el mismo lugar", T(A) + s + T(B) + " = " + texTextos(textos) + " = " + T(R));
    }
    // producto
    if (A[0].length !== B.length) {
      return aviso("Para multiplicar A·B, el número de columnas de A (" + A[0].length + ") debe ser igual al número de filas de B (" + B.length + ").");
    }
    const R = mult(A, B);
    const textos = A.map(function (fila) {
      return B[0].map(function (_, j) {
        return fila.map(function (a, k) { return P(a) + P(B[k][j]); }).join(" + ");
      });
    });
    return bloque("Tamaños: (" + A.length + "×" + A[0].length + ")·(" + B.length + "×" + B[0].length + ") = " + A.length + "×" + B[0].length, T(A) + " \\cdot " + T(B)) +
      bloque("Cada elemento = fila de A por columna de B (se multiplica uno a uno y se suma)", "A \\cdot B = " + texTextos(textos)) +
      bloque("Resultado", "A \\cdot B = " + T(R));
  }

  /* ---------- Pestaña: determinante y rango ---------- */
  function determinanteYRango(A) {
    let html = "";
    if (A.length === A[0].length) {
      html += explicarDeterminante(A);
      const d = det(A);
      html += aviso("det(A) = " + A2.texHTML(d.tex()) + (d.esCero() ? ". Como es 0, la matriz <strong>no tiene inversa</strong> (es singular)." : ". Como no es 0, la matriz <strong>sí tiene inversa</strong>."), true);
    } else {
      html += aviso("El determinante solo existe para matrices cuadradas. Igual calculamos el rango.", true);
    }
    const r = reducir(A, false);
    let pasos = "";
    r.pasos.forEach(function (p, i) { pasos += bloqueHTML("Rango, paso " + (i + 1) + ". " + p.titulo, p.html); });
    html += pasos || aviso("La matriz ya está escalonada.", true);
    html += aviso("Rango = número de filas que no quedaron llenas de ceros = <strong>" + r.rango + "</strong>.", true);
    return html;
  }

  /* ---------- Pestaña: LU ---------- */
  function lu(A) {
    const n = A.length;
    if (n !== A[0].length) return aviso("La descomposición LU necesita una matriz cuadrada.");
    const U = copia(A);
    const L = MatFrac.identidad(n);
    let html = "";
    let paso = 1;
    for (let k = 0; k < n - 1; k++) {
      if (U[k][k].esCero()) {
        return html + aviso("Apareció un 0 en la diagonal (pivote " + (k + 1) + "). Sin intercambiar filas no hay LU: cambia el orden de las ecuaciones y vuelve a intentar.");
      }
      const ops = [], mults = [];
      for (let i = k + 1; i < n; i++) {
        const m = U[i][k].div(U[k][k]);
        L[i][k] = m;
        if (m.esCero()) continue;
        U[i] = U[i].map(function (x, j) { return x.restar(m.mult(U[k][j])); });
        ops.push(texOperacion(i, k, m));
        mults.push("\\ell_{" + (i + 1) + (k + 1) + "} = " + m.tex());
      }
      if (ops.length) {
        html += bloqueHTML("Paso " + (paso++) + ". Columna " + (k + 1) + ": ceros debajo del pivote. Los multiplicadores se guardan en L", texPaso(ops, U) + A2.texHTML(mults.join(", \\quad "), true));
      }
    }
    if (U[n - 1][n - 1].esCero()) html += aviso("El último elemento de U es 0: la matriz es singular, así que Ax = b no tiene solución única.");
    html += bloque("Paso " + (paso++) + ". L lleva unos en la diagonal y los multiplicadores debajo; U es la matriz escalonada",
      "L = " + T(L) + " \\qquad U = " + T(U));
    const LU = mult(L, U);
    html += bloque("Paso " + (paso++) + ". Comprobación: L · U debe dar A", "L \\cdot U = " + T(LU) + (LU.every(function (f, i) { return f.every(function (x, j) { return x.igual(A[i][j]); }); }) ? " = A \\;\\checkmark" : ""));

    if (!document.getElementById("lu-resolver").checked || U[n - 1][n - 1].esCero()) return html;
    let b;
    try { b = entb.leer().map(function (f) { return f[0]; }); } catch (e) { return html + aviso("Vector b: " + e.message); }
    const vx = n <= 3 ? ["x", "y", "z"] : ["x_1", "x_2", "x_3", "x_4"];
    // L c = b (sustitución hacia adelante)
    const c = [];
    const lineasC = [];
    for (let i = 0; i < n; i++) {
      let s = Fraccion.cero();
      let eq = "";
      for (let j = 0; j < i; j++) {
        if (L[i][j].esCero()) continue;
        s = s.sumar(L[i][j].mult(c[j]));
        eq += (L[i][j].esNegativo() ? " - " : (eq ? " + " : "")) + (L[i][j].abs().esUno() ? "" : L[i][j].abs().tex()) + "(" + c[j].tex() + ")";
      }
      c.push(b[i].restar(s));
      lineasC.push((eq ? eq + " + " : "") + "c_{" + (i + 1) + "} = " + b[i].tex() + " \\;\\Rightarrow\\; c_{" + (i + 1) + "} = " + c[i].tex());
    }
    html += bloque("Paso " + (paso++) + ". Resolver L·c = b de arriba hacia abajo", "\\begin{array}{l} " + lineasC.join(" \\\\[8pt] ") + " \\end{array}");
    // U x = c (sustitución hacia atrás)
    const x = new Array(n);
    const lineasX = [];
    for (let i = n - 1; i >= 0; i--) {
      let s = Fraccion.cero();
      let eq = (U[i][i].esUno() ? "" : U[i][i].tex()) + vx[i];
      for (let j = i + 1; j < n; j++) {
        if (U[i][j].esCero()) continue;
        s = s.sumar(U[i][j].mult(x[j]));
        eq += (U[i][j].esNegativo() ? " - " : " + ") + (U[i][j].abs().esUno() ? "" : U[i][j].abs().tex()) + "(" + x[j].tex() + ")";
      }
      x[i] = c[i].restar(s).div(U[i][i]);
      lineasX.push(eq + " = " + c[i].tex() + " \\;\\Rightarrow\\; " + vx[i] + " = " + x[i].tex());
    }
    html += bloque("Paso " + (paso++) + ". Resolver U·x = c de abajo hacia arriba", "\\begin{array}{l} " + lineasX.join(" \\\\[8pt] ") + " \\end{array}");
    html += aviso("Solución: " + A2.texHTML(vx.map(function (v, i) { return v + " = " + x[i].tex(); }).join(", \\quad ")), true);
    return html;
  }

  /* ---------- Pestaña: inversa ---------- */
  function inversa(A) {
    const n = A.length;
    if (n !== A[0].length) return aviso("Solo las matrices cuadradas pueden tener inversa.");
    const metodoInv = document.getElementById("inv-metodo").value;
    const d = det(A);
    let html = "";
    if (metodoInv === "gj") {
      const aum = A.map(function (f, i) { return f.concat(MatFrac.identidad(n)[i]); });
      html += bloque("Paso 1. Escribir la matriz aumentada [A | I]", T(aum, n));
      const r = reducir(aum, true, n);
      r.pasos.forEach(function (p, i) { html += bloqueHTML("Paso " + (i + 2) + ". " + p.titulo, p.html); });
      if (r.rango < n) return html + aviso("No se pudo llegar a la identidad a la izquierda (quedó una fila de ceros): det(A) = 0 y la matriz <strong>no tiene inversa</strong>.");
      const inv = r.M.map(function (f) { return f.slice(n); });
      html += bloque("Paso " + (r.pasos.length + 2) + ". A la izquierda quedó I; a la derecha está la inversa", "A^{-1} = " + T(inv));
      const comp = mult(A, inv);
      html += bloque("Comprobación: A · A⁻¹ debe dar la identidad", "A \\cdot A^{-1} = " + T(comp) + (igualIdentidad(comp) ? " = I \\;\\checkmark" : ""));
      return html;
    }
    // adjunta
    html += explicarDeterminante(A);
    if (d.esCero()) return html + aviso("det(A) = 0: la matriz <strong>no tiene inversa</strong>.");
    if (n === 1) return html + bloque("Inversa", "A^{-1} = \\dfrac{1}{" + d.tex(false) + "} = " + d.inversa().tex());
    const C = A.map(function (f, i) {
      return f.map(function (_, j) {
        const m = n === 1 ? Fraccion.uno() : det(menor(A, i, j));
        return (i + j) % 2 ? m.neg() : m;
      });
    });
    if (n <= 3) {
      const lineas = [];
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          const Mm = menor(A, i, j);
          const txt = n === 2 ? Mm[0][0].tex() : T(Mm, null, "det");
          lineas.push("C_{" + (i + 1) + (j + 1) + "} = " + ((i + j) % 2 ? "-" : "+") + txt + " = " + C[i][j].tex());
        }
      }
      // tres por fila para que quepa
      const filas = [];
      for (let i = 0; i < lineas.length; i += n) filas.push(lineas.slice(i, i + n).join(" & "));
      html += bloque("Cofactores: " + A2.texHTML("C_{ij} = (-1)^{i+j} \\cdot |M_{ij}|") + ", donde " + A2.texHTML("|M_{ij}|") + " es el determinante que queda al tapar la fila i y la columna j", "\\begin{array}{" + "l".repeat(n) + "} " + filas.join(" \\\\[10pt] ") + " \\end{array}");
    }
    html += bloque("Matriz de cofactores y su transpuesta (la adjunta)", "C = " + T(C) + " \\qquad \\operatorname{adj}(A) = C^{T} = " + T(transpuesta(C)));
    const inv = transpuesta(C).map(function (f) { return f.map(function (x) { return x.div(d); }); });
    html += bloque("Inversa: dividir la adjunta entre el determinante", "A^{-1} = \\dfrac{1}{\\det(A)} \\operatorname{adj}(A) = \\dfrac{1}{" + d.tex(false) + "}" + T(transpuesta(C)) + " = " + T(inv));
    const comp = mult(A, inv);
    html += bloque("Comprobación: A · A⁻¹ debe dar la identidad", "A \\cdot A^{-1} = " + T(comp) + (igualIdentidad(comp) ? " = I \\;\\checkmark" : ""));
    return html;
  }

  /* ---------- Coordinación ---------- */
  function calcular() {
    const salida = document.getElementById("mat-salida");
    let A;
    try { A = entA.leer(); } catch (e) { salida.innerHTML = aviso("Matriz A: " + e.message); return; }
    let html = "";
    if (pestana === "op") html = operaciones(A);
    if (pestana === "det") html = determinanteYRango(A);
    if (pestana === "lu") html = lu(A);
    if (pestana === "inv") html = inversa(A);
    salida.innerHTML = html;
  }

  function actualizarTamano() {
    const f = Number(document.getElementById("ma-f").value);
    const c = Number(document.getElementById("ma-c").value);
    entA.redimensionar(f, c);
    entb.redimensionar(f, 1);
  }
  function sincronizarSelects() {
    document.getElementById("ma-f").value = String(entA.filas);
    document.getElementById("ma-c").value = String(entA.columnas);
    document.getElementById("mb-f").value = String(entB.filas);
    document.getElementById("mb-c").value = String(entB.columnas);
  }
  function mostrarCamposOp() {
    const op = document.getElementById("mo-op").value;
    document.getElementById("mo-k-campo").hidden = op !== "escalar";
    document.getElementById("mo-b").hidden = op === "escalar" || op === "transpuesta";
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!document.getElementById("ma-matriz")) return;
    entA = A2.MatrizEntrada(document.getElementById("ma-matriz"), { filas: 2, columnas: 2, etiqueta: "Matriz A", valores: EJEMPLOS.producto.A });
    entB = A2.MatrizEntrada(document.getElementById("mb-matriz"), { filas: 2, columnas: 2, etiqueta: "Matriz B", valores: EJEMPLOS.producto.B });
    entb = A2.MatrizEntrada(document.getElementById("lu-b"), { filas: 2, columnas: 1, etiqueta: "Vector b", valores: [[1], [1]] });

    ["ma-f", "ma-c"].forEach(function (id) {
      document.getElementById(id).addEventListener("change", function () { actualizarTamano(); document.getElementById("mat-salida").innerHTML = ""; });
    });
    ["mb-f", "mb-c"].forEach(function (id) {
      document.getElementById(id).addEventListener("change", function () {
        entB.redimensionar(Number(document.getElementById("mb-f").value), Number(document.getElementById("mb-c").value));
        document.getElementById("mat-salida").innerHTML = "";
      });
    });
    document.getElementById("mo-op").addEventListener("change", function () { mostrarCamposOp(); calcular(); });
    document.getElementById("inv-metodo").addEventListener("change", calcular);
    document.getElementById("lu-resolver").addEventListener("change", function (ev) {
      document.getElementById("lu-b-caja").hidden = !ev.target.checked;
      calcular();
    });
    document.querySelectorAll("[data-ejemplo]").forEach(function (boton) {
      boton.addEventListener("click", function () {
        const ej = EJEMPLOS[boton.dataset.ejemplo];
        entA.cargar(ej.A);
        if (ej.B) entB.cargar(ej.B);
        if (ej.b) { entb.cargar(ej.b); document.getElementById("lu-resolver").checked = true; document.getElementById("lu-b-caja").hidden = false; }
        else entb.redimensionar(ej.A.length, 1);
        if (ej.op) { document.getElementById("mo-op").value = ej.op; mostrarCamposOp(); }
        sincronizarSelects();
        const tab = document.getElementById(ej.tab);
        if (tab.getAttribute("aria-selected") === "true") calcular(); else tab.click();
      });
    });
    document.getElementById("mat-form").addEventListener("submit", function (ev) { ev.preventDefault(); calcular(); });

    document.querySelector("#calculadora .pestanas").addEventListener("cambio", function (ev) {
      pestana = { "panel-op": "op", "panel-det": "det", "panel-lu": "lu", "panel-inv": "inv" }[ev.detail];
      calcular();
    });
    mostrarCamposOp();
    sincronizarSelects();
    calcular();
  });
})();
