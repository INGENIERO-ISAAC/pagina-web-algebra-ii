/* =========================================================
   calc-programacion.js — calculadora del Tema 6
   Programación lineal con 2 variables por el método gráfico:
   rectas y cortes con los ejes, prueba del origen, región factible,
   vértices, tabla de Z y solución óptima (o el caso especial).
   ========================================================= */
(function () {
  "use strict";
  const A2 = window.A2;
  const TOL = 1e-7;
  const MAX_R = 5;

  const EJEMPLOS = {
    clase: { tipo: "max", c1: 150, c2: 220, R: [[2, 3, "<=", 600], [1, 2, "<=", 400], [0, 1, ">=", 100]] },
    minimo: { tipo: "min", c1: 2, c2: 3, R: [[1, 1, ">=", 4], [1, 3, ">=", 6], [1, 0, "<=", 5]] },
    multiple: { tipo: "max", c1: 2, c2: 4, R: [[1, 2, "<=", 8], [1, 0, "<=", 6]] },
    noAcotada: { tipo: "max", c1: 1, c2: 1, R: [[1, -1, "<=", 2], [0, 1, ">=", 1]] },
    infactible: { tipo: "max", c1: 3, c2: 2, R: [[1, 1, "<=", 2], [1, 1, ">=", 5]] }
  };

  /* ---------- Formato ---------- */
  function r4(x) { const v = Math.round(x * 1e4) / 1e4; return Object.is(v, -0) ? 0 : v; }
  function n(x) { return A2.num(r4(x), 4); }
  function t(x) { return A2.numTex(r4(x), 4); }
  function punto(p) { return "(" + t(p[0]) + ";\\ " + t(p[1]) + ")"; }
  const SIGNO = { "<=": "\\le", ">=": "\\ge", "=": "=" };
  function lin(a, b) {
    let s = "";
    [[a, "x_1"], [b, "x_2"]].forEach(function (par) {
      const c = par[0];
      if (Math.abs(c) < 1e-12) return;
      const abs = Math.abs(c) === 1 ? "" : t(Math.abs(c));
      s += (s === "" ? (c < 0 ? "-" : "") : (c < 0 ? " - " : " + ")) + abs + par[1];
    });
    return s || "0";
  }
  function aviso(txt, info) { return '<p class="aviso' + (info ? " aviso--info" : "") + '">' + txt + "</p>"; }
  function bloque(titulo, tex) { return '<div class="paso"><span class="paso__n">' + titulo + "</span>" + A2.texHTML(tex, true) + "</div>"; }
  function bloqueHTML(titulo, html) { return '<div class="paso"><span class="paso__n">' + titulo + "</span>" + html + "</div>"; }

  /* ---------- Geometría ---------- */
  function cumple(p, r) {
    const v = r.a * p[0] + r.b * p[1];
    const tol = TOL * (1 + Math.abs(r.c));
    if (r.s === "<=") return v <= r.c + tol;
    if (r.s === ">=") return v >= r.c - tol;
    return Math.abs(v - r.c) <= tol;
  }
  function corte(r1, r2) {
    const det = r1.a * r2.b - r2.a * r1.b;
    if (Math.abs(det) < 1e-12) return null;
    return [(r1.c * r2.b - r2.c * r1.b) / det, (r1.a * r2.c - r2.a * r1.c) / det];
  }
  /* Todos los puntos factibles donde se cortan dos de las rectas */
  function vertices(lineas) {
    const lista = [];
    for (let i = 0; i < lineas.length; i++) {
      for (let j = i + 1; j < lineas.length; j++) {
        const p = corte(lineas[i], lineas[j]);
        if (!p || !lineas.every(function (r) { return cumple(p, r); })) continue;
        const ya = lista.find(function (v) { return Math.abs(v.p[0] - p[0]) < 1e-6 && Math.abs(v.p[1] - p[1]) < 1e-6; });
        if (ya) { if (ya.de.indexOf(i) < 0) ya.de.push(i); if (ya.de.indexOf(j) < 0) ya.de.push(j); }
        else lista.push({ p: [r4(p[0]), r4(p[1])], de: [i, j] });
      }
    }
    return lista;
  }
  function ordenarPoligono(pts) {
    const cx = pts.reduce(function (s, p) { return s + p[0]; }, 0) / pts.length;
    const cy = pts.reduce(function (s, p) { return s + p[1]; }, 0) / pts.length;
    return pts.slice().sort(function (p, q) { return Math.atan2(p[1] - cy, p[0] - cx) - Math.atan2(q[1] - cy, q[0] - cx); });
  }

  /* Recorre los vértices en sentido antihorario empezando por el de más abajo a la izquierda
     (así las letras A, B, C… siguen el borde, como en el cuaderno) */
  function ordenarVertices(vs) {
    if (vs.length < 3) return vs;
    const orden = ordenarPoligono(vs.map(function (v) { return v.p; }));
    const lista = orden.map(function (p) { return vs.find(function (v) { return v.p === p; }); });
    let k = 0;
    lista.forEach(function (v, i) {
      const a = lista[k].p;
      if (v.p[0] < a[0] - 1e-9 || (Math.abs(v.p[0] - a[0]) < 1e-9 && v.p[1] < a[1])) k = i;
    });
    return lista.slice(k).concat(lista.slice(0, k));
  }

  /* ---------- Resolver el modelo ---------- */
  function resolver(m) {
    const ejes = [
      { a: 1, b: 0, s: ">=", c: 0, nombre: "x_1 = 0", eje: true },
      { a: 0, b: 1, s: ">=", c: 0, nombre: "x_2 = 0", eje: true }
    ];
    const R = m.R.map(function (r, i) { return Object.assign({ nombre: "R_{" + (i + 1) + "}" }, r); });
    const lineas = R.concat(ejes);
    const vs = ordenarVertices(vertices(lineas));
    const signo = m.tipo === "max" ? 1 : -1;
    const Z = function (p) { return m.c1 * p[0] + m.c2 * p[1]; };

    // escala del dibujo: cortes con los ejes y vértices
    let Lx = 1, Ly = 1;
    R.forEach(function (r) {
      if (Math.abs(r.a) > 1e-12 && r.c / r.a > 0) Lx = Math.max(Lx, r.c / r.a);
      if (Math.abs(r.b) > 1e-12 && r.c / r.b > 0) Ly = Math.max(Ly, r.c / r.b);
    });
    vs.forEach(function (v) { Lx = Math.max(Lx, v.p[0]); Ly = Math.max(Ly, v.p[1]); });
    const L = Math.max(Lx, Ly);

    // ¿la región es no acotada en la dirección que mejora Z? (se prueba con una caja enorme)
    const M = 1e7 * Math.max(1, L);
    const caja = lineas.concat([{ a: 1, b: 0, s: "<=", c: M }, { a: 0, b: 1, s: "<=", c: M }]);
    const vsCaja = vertices(caja);
    let res = { R: R, lineas: lineas, vs: vs, Z: Z, Lx: Lx, Ly: Ly, m: m };
    if (!vsCaja.length) { res.caso = "infactible"; return res; }
    const mejorCaja = Math.max.apply(null, vsCaja.map(function (v) { return signo * Z(v.p); }));
    const mejorReal = vs.length ? Math.max.apply(null, vs.map(function (v) { return signo * Z(v.p); })) : -Infinity;
    const abierta = vsCaja.some(function (v) { return v.p[0] > M / 2 || v.p[1] > M / 2; });
    res.abierta = abierta;
    if (mejorCaja > mejorReal + 1e-6 * (1 + Math.abs(mejorReal))) { res.caso = "noAcotada"; return res; }

    const zs = vs.map(function (v) { return Z(v.p); });
    const mejor = signo > 0 ? Math.max.apply(null, zs) : Math.min.apply(null, zs);
    res.optimos = vs.filter(function (v, i) { return Math.abs(zs[i] - mejor) <= 1e-6 * (1 + Math.abs(mejor)); });
    res.zOpt = mejor;
    res.caso = res.optimos.length > 1 ? "multiple" : "unica";
    return res;
  }

  /* ---------- Dibujo ---------- */
  function dibujar(lienzo, res, grafica) {
    grafica = grafica || new Grafica(lienzo);
    const X = res.Lx * 1.25, Y = res.Ly * 1.6;
    grafica.limpiar();
    grafica.rango = { xmin: -0.06 * X, xmax: X, ymin: -0.06 * Y, ymax: Y };
    // región (recortada a la zona visible)
    const visibles = vertices(res.lineas.concat([{ a: 1, b: 0, s: "<=", c: X * 1.5 }, { a: 0, b: 1, s: "<=", c: Y * 1.5 }]));
    if (visibles.length >= 3) {
      grafica.poligono(ordenarPoligono(visibles.map(function (v) { return v.p; })), { relleno: "rgba(253,143,4,0.22)", borde: "rgba(168,90,0,0.55)" });
    }
    res.R.forEach(function (r, i) {
      grafica.recta(r.a, r.b, r.c, { etiqueta: "R" + (i + 1) + ": " + linTexto(r) });
    });
    if (res.optimos) {
      grafica.recta(res.m.c1, res.m.c2, res.zOpt, { color: "#8A9099", discontinua: true, grosor: 1.5, etiqueta: "Z = " + n(res.zOpt) + " (óptimo)" });
    }
    const opt = res.optimos || [];
    const pts = res.vs.map(function (v, i) {
      const esOpt = opt.indexOf(v) >= 0;
      return [v.p[0], v.p[1], letra(i), esOpt ? "#A85A00" : "#24272B"];
    });
    grafica.puntos(pts).dibujar();
    return grafica;
  }
  function letra(i) { return "ABCDEFGHIJKL"[i] || "V" + (i + 1); }
  function linTexto(r) {
    const s = { "<=": "≤", ">=": "≥", "=": "=" }[r.s];
    const term = function (c, v, primero) {
      if (Math.abs(c) < 1e-12) return "";
      const abs = Math.abs(c) === 1 ? "" : n(Math.abs(c));
      return (primero ? (c < 0 ? "−" : "") : (c < 0 ? " − " : " + ")) + abs + v;
    };
    const a = term(r.a, "x₁", true);
    const b = term(r.b, "x₂", a === "");
    return (a + b || "0") + " " + s + " " + n(r.c);
  }

  /* ---------- Explicación paso a paso ---------- */
  function explicar(res) {
    const m = res.m;
    let html = "";
    const restr = res.R.map(function (r) { return lin(r.a, r.b) + " " + SIGNO[r.s] + " " + t(r.c); });
    html += bloque("Paso 1. El modelo",
      "\\begin{array}{l} \\text{" + (m.tipo === "max" ? "Maximizar" : "Minimizar") + "}\\ \\ Z = " + lin(m.c1, m.c2) +
      " \\\\[6pt] \\text{sujeto a:} \\\\[4pt] " + restr.map(function (s, i) { return "R_{" + (i + 1) + "}: \\ " + s; }).join(" \\\\[4pt] ") +
      " \\\\[4pt] x_1,\\ x_2 \\ge 0 \\end{array}");

    // tabla de rectas
    let tabla = '<div class="tabla-envoltura"><table class="tabla"><thead><tr><th>Restricción</th><th>Recta (con =)</th><th>Si ' + A2.texHTML("x_1 = 0") + "</th><th>Si " + A2.texHTML("x_2 = 0") + "</th><th>Prueba con (0; 0)</th></tr></thead><tbody>";
    res.R.forEach(function (r, i) {
      const c1 = Math.abs(r.b) > 1e-12 ? A2.texHTML("x_2 = " + t(r.c / r.b)) : "no corta";
      const c2 = Math.abs(r.a) > 1e-12 ? A2.texHTML("x_1 = " + t(r.c / r.a)) : "no corta";
      let prueba;
      if (Math.abs(r.c) < 1e-12 && r.s !== "=") {
        const ok = cumple([1, 1], r);
        prueba = "Pasa por el origen; con (1; 1): " + (ok ? "verdadero, la región incluye ese punto" : "falso, la región está del otro lado");
      } else if (r.s === "=") {
        prueba = "Es una igualdad: la región está <strong>sobre</strong> la recta";
      } else {
        const ok = cumple([0, 0], r);
        prueba = A2.texHTML("0 " + SIGNO[r.s] + " " + t(r.c)) + (ok ? ": verdadero, la región va <strong>hacia el origen</strong>" : ": falso, la región va <strong>del lado contrario</strong> al origen");
      }
      tabla += "<tr><td>" + A2.texHTML("R_{" + (i + 1) + "}") + "</td><td>" + A2.texHTML(lin(r.a, r.b) + " = " + t(r.c)) + "</td><td>" + c1 + "</td><td>" + c2 + "</td><td>" + prueba + "</td></tr>";
    });
    tabla += "</tbody></table></div>";
    html += bloqueHTML("Paso 2. Cambiar cada desigualdad por una igualdad, hallar dónde corta los ejes y ver hacia qué lado está la región", tabla);
    html += bloqueHTML("Paso 3. Graficar", "<p>La gráfica de arriba muestra cada recta y, sombreada, la <strong>región factible</strong>: los puntos que cumplen todas las restricciones a la vez (y " + A2.texHTML("x_1, x_2 \\ge 0") + ").</p>");

    if (res.caso === "infactible") {
      return html + aviso("<strong>No hay región factible:</strong> ningún punto cumple todas las restricciones a la vez (se contradicen). El problema no tiene solución.");
    }
    if (res.caso === "noAcotada") {
      return html + aviso("<strong>Solución no acotada:</strong> la región factible es abierta y Z puede " + (m.tipo === "max" ? "crecer" : "bajar") + " sin límite moviéndose dentro de ella. No existe un " + (m.tipo === "max" ? "máximo" : "mínimo") + ". En un problema real esto suele indicar que falta una restricción.");
    }

    // vértices
    const lineasV = res.vs.map(function (v, i) {
      const usadas = v.de.slice(0, 2).map(function (k) { return res.lineas[k]; });
      const sistema = "\\begin{cases} " + usadas.map(function (r) { return r.eje ? r.nombre : lin(r.a, r.b) + " = " + t(r.c); }).join(" \\\\ ") + " \\end{cases}";
      return letra(i) + ": \\ " + sistema + " \\ \\Rightarrow\\ " + letra(i) + punto(v.p);
    });
    html += bloque("Paso 4. Vértices de la región: donde se cortan dos de sus bordes", "\\begin{array}{l} " + lineasV.join(" \\\\[14pt] ") + " \\end{array}");
    if (res.abierta) html += aviso("La región es abierta (no está cerrada por todos lados), pero igual tiene " + (m.tipo === "max" ? "máximo" : "mínimo") + " en un vértice porque Z no mejora al alejarse.", true);

    // tabla de Z
    let tz = '<div class="tabla-envoltura"><table class="tabla"><thead><tr><th>Vértice</th><th>' + A2.texHTML("x_1") + "</th><th>" + A2.texHTML("x_2") + "</th><th>" + A2.texHTML("Z = " + lin(m.c1, m.c2)) + "</th></tr></thead><tbody>";
    res.vs.forEach(function (v, i) {
      const esOpt = res.optimos.indexOf(v) >= 0;
      tz += "<tr" + (esOpt ? ' class="destacada"' : "") + "><td>" + letra(i) + "</td><td>" + n(v.p[0]) + "</td><td>" + n(v.p[1]) + "</td><td>" +
        A2.texHTML(t(m.c1) + "(" + t(v.p[0]) + ") + " + t(m.c2) + "(" + t(v.p[1]) + ") = " + t(res.Z(v.p))) + "</td></tr>";
    });
    tz += "</tbody></table></div>";
    html += bloqueHTML("Paso 5. Evaluar Z en cada vértice y elegir el " + (m.tipo === "max" ? "mayor" : "menor"), tz);

    const o = res.optimos[0];
    const io = res.vs.indexOf(o);
    if (res.caso === "multiple") {
      const nombres = res.optimos.map(function (v) { return letra(res.vs.indexOf(v)); });
      html += aviso("<strong>Solución múltiple:</strong> los vértices " + nombres.join(" y ") + " dan el mismo Z = " + n(res.zOpt) + ". Todos los puntos del borde que los une también son óptimos, porque la recta de Z es paralela a ese borde.", true);
    }
    // holguras
    const lineasH = res.R.map(function (r, i) {
      const v = r.a * o.p[0] + r.b * o.p[1];
      const dif = r4(r.c - v);
      let texto;
      if (Math.abs(dif) < 1e-6) texto = "\\text{se usa todo (restricción activa)}";
      else if (r.s === "<=") texto = "\\text{sobran } " + t(dif);
      else texto = "\\text{se supera en } " + t(-dif);
      return "R_{" + (i + 1) + "}: \\ " + t(r.a) + "(" + t(o.p[0]) + ") + " + t(r.b) + "(" + t(o.p[1]) + ") = " + t(v) + " \\ " + SIGNO[r.s] + " " + t(r.c) + " \\ \\checkmark \\quad " + texto;
    });
    html += bloque("Paso 6. Verificación en el vértice óptimo " + letra(io), "\\begin{array}{l} " + lineasH.join(" \\\\[6pt] ") + " \\end{array}");
    html += aviso("Solución óptima: " + A2.texHTML("x_1 = " + t(o.p[0]) + ",\\ x_2 = " + t(o.p[1])) + " (vértice " + letra(io) + "), con " + A2.texHTML("Z = " + t(res.zOpt)) + ".", true);
    return html;
  }

  /* ---------- Formulario de restricciones ---------- */
  function filaRestriccion(valores) {
    const lista = document.getElementById("pl-restricciones");
    const i = lista.children.length + 1;
    const fila = A2.el("div", { class: "pl-fila", role: "group", "aria-label": "Restricción " + i });
    const inp = function (v, etiqueta) {
      return A2.el("input", { type: "text", inputmode: "decimal", autocomplete: "off", spellcheck: "false", value: String(v).replace(".", ","), "aria-label": etiqueta });
    };
    const sel = A2.el("select", { "aria-label": "Signo de la restricción " + i });
    [["<=", "≤"], [">=", "≥"], ["=", "="]].forEach(function (o) {
      const op = A2.el("option", { value: o[0], text: o[1] });
      if (o[0] === valores[2]) op.selected = true;
      sel.append(op);
    });
    const quitar = A2.el("button", { type: "button", class: "boton boton--claro boton--chico", text: "Quitar", "aria-label": "Quitar restricción " + i });
    quitar.addEventListener("click", function () { fila.remove(); renumerar(); });
    fila.append(
      A2.el("span", { class: "pl-nombre", text: "R" + i }),
      inp(valores[0], "Coeficiente de x1 en la restricción " + i), A2.el("span", { text: "x₁ +" }),
      inp(valores[1], "Coeficiente de x2 en la restricción " + i), A2.el("span", { text: "x₂" }),
      sel, inp(valores[3], "Límite de la restricción " + i), quitar
    );
    lista.append(fila);
    renumerar();
  }
  function renumerar() {
    const filas = document.querySelectorAll("#pl-restricciones .pl-fila");
    filas.forEach(function (f, k) { f.querySelector(".pl-nombre").textContent = "R" + (k + 1); f.setAttribute("aria-label", "Restricción " + (k + 1)); });
    document.getElementById("pl-agregar").disabled = filas.length >= MAX_R;
  }
  function cargar(ej) {
    document.getElementById("pl-tipo").value = ej.tipo;
    document.getElementById("pl-c1").value = String(ej.c1).replace(".", ",");
    document.getElementById("pl-c2").value = String(ej.c2).replace(".", ",");
    document.getElementById("pl-restricciones").innerHTML = "";
    ej.R.forEach(filaRestriccion);
  }
  function leer() {
    const num = function (el, nombre) {
      const v = A2.leerNumero(el.value);
      if (!isFinite(v)) { el.setAttribute("aria-invalid", "true"); throw new Error("Revisa " + nombre + ": debe ser un número."); }
      el.removeAttribute("aria-invalid");
      return v;
    };
    const m = {
      tipo: document.getElementById("pl-tipo").value,
      c1: num(document.getElementById("pl-c1"), "el coeficiente de x₁ en Z"),
      c2: num(document.getElementById("pl-c2"), "el coeficiente de x₂ en Z"),
      R: []
    };
    document.querySelectorAll("#pl-restricciones .pl-fila").forEach(function (f, k) {
      const ins = f.querySelectorAll("input");
      const r = { a: num(ins[0], "la restricción R" + (k + 1)), b: num(ins[1], "la restricción R" + (k + 1)), s: f.querySelector("select").value, c: num(ins[2], "la restricción R" + (k + 1)) };
      if (Math.abs(r.a) < 1e-12 && Math.abs(r.b) < 1e-12) throw new Error("En R" + (k + 1) + " los dos coeficientes son 0: no es una recta.");
      m.R.push(r);
    });
    if (!m.R.length) throw new Error("Agrega al menos una restricción.");
    return m;
  }

  let graficaCalc = null;
  function calcular() {
    const salida = document.getElementById("pl-salida");
    const lienzo = document.getElementById("pl-grafica");
    let m;
    try { m = leer(); } catch (e) { salida.innerHTML = aviso(e.message); lienzo.hidden = true; return; }
    lienzo.hidden = false;
    const res = resolver(m);
    graficaCalc = dibujar(lienzo, res, graficaCalc);
    salida.innerHTML = explicar(res);
  }

  /* API pequeña para dibujar los ejercicios resueltos de la página */
  A2.ProgLineal = {
    dibujarEjemplo: function (lienzo, clave) {
      const ej = EJEMPLOS[clave];
      const m = { tipo: ej.tipo, c1: ej.c1, c2: ej.c2, R: ej.R.map(function (r) { return { a: r[0], b: r[1], s: r[2], c: r[3] }; }) };
      return dibujar(lienzo, resolver(m));
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("canvas[data-ejemplo-pl]").forEach(function (c) { A2.ProgLineal.dibujarEjemplo(c, c.dataset.ejemploPl); });
    if (!document.getElementById("pl-form")) return;
    cargar(EJEMPLOS.clase);
    document.getElementById("pl-agregar").addEventListener("click", function () { filaRestriccion([1, 1, "<=", 10]); });
    document.getElementById("pl-form").addEventListener("submit", function (ev) { ev.preventDefault(); calcular(); });
    document.querySelectorAll("[data-ejemplo]").forEach(function (b) {
      b.addEventListener("click", function () { cargar(EJEMPLOS[b.dataset.ejemplo]); calcular(); });
    });
    calcular();
  });
})();
