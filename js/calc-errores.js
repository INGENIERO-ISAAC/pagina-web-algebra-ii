/* =========================================================
   calc-errores.js — calculadora del Tema 1 (Teoría de errores)
   Tres modos:
     1) Un valor: error absoluto, relativo y porcentual
     2) Varias mediciones: media, error aparente, absoluto y %
     3) Redondeo y truncamiento
   ========================================================= */
(function () {
  "use strict";
  const A2 = window.A2;
  const T = A2.numTexSig; // número bonito para fórmulas

  function aviso(texto, info) {
    return '<p class="aviso' + (info ? " aviso--info" : "") + '">' + texto + "</p>";
  }
  function paso(n, titulo, tex) {
    return '<div class="paso"><span class="paso__n">Paso ' + n + ". " + titulo + "</span>" + A2.texHTML(tex, true) + "</div>";
  }
  // Los datos que escribe el estudiante se muestran completos (sin redondear)
  function D(x) { return A2.numTex(x, 10); }
  // Escribe un dato entre paréntesis si es negativo: 5 - (-3)
  function P(x) { return x < 0 ? "\\left(" + D(x) + "\\right)" : D(x); }

  /* ---------- 1) Un valor ---------- */
  function calcularUno() {
    const ve = A2.leerNumero(document.getElementById("err-ve").value);
    const va = A2.leerNumero(document.getElementById("err-va").value);
    const u = document.getElementById("err-unidad").value.trim();
    const salida = document.getElementById("err-uno-salida");
    if (isNaN(ve) || isNaN(va)) {
      salida.innerHTML = aviso("Escribe el valor exacto y el valor aproximado. Puedes usar coma o punto decimal, por ejemplo 3,1416.");
      return;
    }
    const uTex = u ? "\\ \\text{" + u.replace(/[\\{}$&#^_%~]/g, "") + "}" : "";
    const ea = Math.abs(ve - va);
    let html = paso(1, "Error absoluto", "E_a = |V_e - V_a| = |" + D(ve) + " - " + P(va) + "| = " + T(ea) + uTex);
    if (ve === 0) {
      html += aviso("El valor exacto es 0, así que no se puede calcular el error relativo: no se puede dividir entre cero.");
      salida.innerHTML = html;
      return;
    }
    const er = ea / Math.abs(ve);
    html += paso(2, "Error relativo", "E_r = \\dfrac{E_a}{|V_e|} = \\dfrac{" + T(ea) + "}{" + D(Math.abs(ve)) + "} = " + T(er));
    html += paso(3, "Error relativo porcentual", "E_{\\%} = E_r \\cdot 100 = " + T(er) + " \\cdot 100 = " + T(er * 100) + "\\%");
    let lectura;
    const pct = er * 100;
    if (pct === 0) lectura = "La aproximación es exacta: no hay error.";
    else if (pct < 1) lectura = "El error es menor al 1 %: es una aproximación muy buena.";
    else if (pct < 5) lectura = "El error está entre 1 % y 5 %: es una aproximación aceptable para muchos usos.";
    else lectura = "El error pasa del 5 %: la aproximación se aleja bastante del valor real.";
    html += aviso("¿Cómo se lee? El valor aproximado se aleja un " + A2.num(pct, 4) + " % del valor exacto. " + lectura, true);
    salida.innerHTML = html;
  }

  /* ---------- 2) Varias mediciones ---------- */
  function leerLista(texto) {
    // separadores: espacios, punto y coma o saltos de línea (la coma es decimal)
    return texto.split(/[\s;]+/).filter(Boolean).map(A2.leerNumero);
  }

  function calcularVarias() {
    const datos = leerLista(document.getElementById("err-lista").value);
    const salida = document.getElementById("err-varias-salida");
    if (datos.some(isNaN)) {
      salida.innerHTML = aviso("Hay un dato que no es un número. Sepáralos con espacios, punto y coma o en líneas distintas (la coma es para decimales).");
      return;
    }
    const n = datos.length;
    if (n < 2) {
      salida.innerHTML = aviso("Necesitas al menos 2 mediciones para calcular el error absoluto con esta fórmula.");
      return;
    }
    const suma = datos.reduce(function (a, b) { return a + b; }, 0);
    const media = suma / n;
    const ap = datos.map(function (x) { return x - media; });
    const ap2 = ap.map(function (e) { return e * e; });
    const sumaAp2 = ap2.reduce(function (a, b) { return a + b; }, 0);
    const eabs = Math.sqrt(sumaAp2 / (n * (n - 1)));

    let html = paso(1, "Valor medio", "\\bar{x} = \\dfrac{x_1 + x_2 + \\cdots + x_n}{n} = \\dfrac{" + A2.numTex(suma, 6) + "}{" + n + "} = " + T(media));

    // tabla de errores aparentes
    let tabla = '<div class="paso"><span class="paso__n">Paso 2. Error aparente de cada medida: ' + A2.texHTML("E_{ap} = x_i - \\bar{x}") + '</span><div class="tabla-envoltura"><table class="tabla"><thead><tr><th>' + A2.texHTML("i") + "</th><th>" +
      A2.texHTML("x_i") + "</th><th>" + A2.texHTML("E_{ap}") + "</th><th>" + A2.texHTML("E_{ap}^{\\,2}") + "</th></tr></thead><tbody>";
    datos.forEach(function (x, i) {
      tabla += "<tr><td>" + (i + 1) + "</td><td>" + A2.num(x, 6) + "</td><td>" + A2.num(ap[i], 6) + "</td><td>" + A2.num(ap2[i], 6) + "</td></tr>";
    });
    tabla += '<tr class="destacada"><td colspan="3">' + A2.texHTML("\\sum E_{ap}^{\\,2}") + "</td><td>" + A2.num(sumaAp2, 6) + "</td></tr></tbody></table></div></div>";
    html += tabla;

    html += paso(3, "Error absoluto", "E_{abs} = \\sqrt{\\dfrac{\\sum E_{ap}^{\\,2}}{n(n-1)}} = \\sqrt{\\dfrac{" + T(sumaAp2) + "}{" + n + "(" + (n - 1) + ")}} = " + T(eabs));
    if (media === 0) {
      html += aviso("La media es 0, así que no se puede calcular el error porcentual.");
    } else {
      const pct = (eabs / Math.abs(media)) * 100;
      html += paso(4, "Error porcentual", "E_{\\%} = \\dfrac{E_{abs}}{\\bar{x}} \\cdot 100 = \\dfrac{" + T(eabs) + "}{" + T(Math.abs(media)) + "} \\cdot 100 = " + T(pct) + "\\%");
      html += aviso("Resultado final de la medición: " + A2.texHTML(T(media) + " \\pm " + T(eabs)) + ", con un error de " + A2.num(pct, 4) + " %.", true);
    }
    salida.innerHTML = html;
  }

  /* ---------- 3) Redondeo y truncamiento ----------
     Se trabaja con el texto del número (no con decimales binarios),
     así 1,005 redondeado a 2 decimales da 1,01 como en la pizarra. */
  function partes(texto) {
    const t = texto.trim().replace(",", ".").replace("−", "-");
    const m = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(t);
    if (!m) return null;
    return { signo: m[1] === "-" ? "-" : "", entero: m[2], dec: m[3] || "" };
  }
  function aTexto(signo, entero, dec) {
    entero = entero.replace(/^0+(?=\d)/, "");
    const s = dec ? entero + "," + dec : entero;
    return /[1-9]/.test(s) ? signo + s : s;
  }
  function truncar(p, d) {
    return aTexto(p.signo, p.entero, p.dec.padEnd(d, "0").slice(0, d));
  }
  function redondear(p, d) {
    const dec = p.dec.padEnd(d + 1, "0");
    const siguiente = Number(dec[d]);
    let digitos = p.entero + dec.slice(0, d);
    if (siguiente >= 5) {
      digitos = (BigInt(digitos) + 1n).toString().padStart(digitos.length, "0");
    }
    const corte = digitos.length - d;
    return aTexto(p.signo, digitos.slice(0, corte), digitos.slice(corte));
  }

  function calcularRedondeo() {
    const texto = document.getElementById("err-num").value;
    const d = parseInt(document.getElementById("err-dec").value, 10);
    const salida = document.getElementById("err-red-salida");
    const p = partes(texto);
    if (!p) {
      salida.innerHTML = aviso("Escribe un número decimal, por ejemplo 25,67841 o 3,14159.");
      return;
    }
    if (isNaN(d) || d < 0 || d > 10) {
      salida.innerHTML = aviso("Elige cuántos decimales quieres conservar (de 0 a 10).");
      return;
    }
    const original = A2.leerNumero(texto);
    const tr = truncar(p, d);
    const re = redondear(p, d);
    const eaT = Math.abs(original - A2.leerNumero(tr));
    const eaR = Math.abs(original - A2.leerNumero(re));
    const siguiente = p.dec.padEnd(d + 1, "0")[d];
    const tx = function (s) { return s.replace(",", "{,}"); };

    let html = paso(1, "Truncar: cortar después del decimal " + d, "x = " + tx(aTexto(p.signo, p.entero, p.dec)) + " \\;\\Rightarrow\\; " + tx(tr) + ", \\qquad E_a = " + T(eaT));
    html += paso(2, "Redondear: mirar la cifra siguiente (" + siguiente + ")",
      siguiente + (Number(siguiente) >= 5 ? " \\ge 5 \\text{: la última cifra sube}" : " < 5 \\text{: la última cifra se queda igual}") + " \\;\\Rightarrow\\; " + tx(re) + ", \\qquad E_a = " + T(eaR));
    let conclusion;
    if (tr === re) conclusion = "En este caso truncar y redondear dan lo mismo, porque la cifra siguiente es menor que 5.";
    else conclusion = "Redondear deja un error menor (" + A2.num(eaR, 10) + ") que truncar (" + A2.num(eaT, 10) + "). Por eso, si no te piden lo contrario, conviene redondear.";
    html += aviso(conclusion, true);
    salida.innerHTML = html;
  }

  /* ---------- Conectar botones ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    const enlaces = [
      ["err-uno-form", calcularUno],
      ["err-varias-form", calcularVarias],
      ["err-red-form", calcularRedondeo]
    ];
    enlaces.forEach(function (par) {
      const f = document.getElementById(par[0]);
      if (!f) return;
      f.addEventListener("submit", function (ev) {
        ev.preventDefault();
        par[1]();
      });
      par[1](); // muestra un resultado de ejemplo al cargar
    });
  });
})();
