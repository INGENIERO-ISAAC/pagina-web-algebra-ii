/* =========================================================
   comun.js — código compartido por todas las páginas
   - Menú para celular
   - Dibujar las fórmulas con KaTeX
   - Índice lateral automático en las páginas de tema
   - Utilidades pequeñas (formatear números, crear elementos)
   ========================================================= */
(function () {
  "use strict";

  const A2 = (window.A2 = window.A2 || {});

  /* ---------- Fórmulas con KaTeX ----------
     Busca $...$ (en línea) y $$...$$ (centrada) dentro de un elemento.
     \frac en KaTeX SIEMPRE se dibuja apilado (numerador arriba). */
  const OPCIONES_KATEX = {
    delimiters: [
      { left: "$$", right: "$$", display: true },
      { left: "\\[", right: "\\]", display: true },
      { left: "$", right: "$", display: false },
      { left: "\\(", right: "\\)", display: false }
    ],
    throwOnError: false,
    ignoredClasses: ["sin-katex"],
    macros: {
      "\\sen": "\\operatorname{sen}"
    }
  };

  A2.renderFormulas = function (elemento) {
    if (window.renderMathInElement) {
      window.renderMathInElement(elemento || document.body, OPCIONES_KATEX);
    }
  };

  /* Dibuja un código TeX directamente en un elemento */
  A2.tex = function (elemento, codigo, centrada) {
    if (!window.katex) { elemento.textContent = codigo; return; }
    window.katex.render(codigo, elemento, {
      displayMode: !!centrada,
      throwOnError: false,
      macros: OPCIONES_KATEX.macros
    });
  };

  /* Devuelve el HTML de una fórmula (para armar resultados de calculadoras) */
  A2.texHTML = function (codigo, centrada) {
    if (!window.katex) return codigo;
    return window.katex.renderToString(codigo, {
      displayMode: !!centrada,
      throwOnError: false,
      macros: OPCIONES_KATEX.macros
    });
  };

  /* ---------- Números ---------- */
  // Redondea a "dec" decimales y usa coma decimal, como en clase
  A2.num = function (x, dec) {
    if (dec === undefined) dec = 4;
    if (!isFinite(x)) return x > 0 ? "∞" : x < 0 ? "−∞" : "indefinido";
    const r = Number(x.toFixed(dec));
    // usa el signo menos tipográfico (−) en vez del guion (-)
    return (Object.is(r, -0) ? 0 : r)
      .toLocaleString("es-BO", { maximumFractionDigits: dec, useGrouping: false })
      .replace("-", "\u2212");
  };

  // Lo mismo pero para escribir dentro de TeX (coma decimal sin espacio)
  A2.numTex = function (x, dec) {
    return A2.num(x, dec).replace(",", "{,}").replace("−", "-");
  };

  // Lee un número escrito con coma o con punto ("3,5" o "3.5")
  A2.leerNumero = function (texto) {
    if (typeof texto !== "string") return NaN;
    const limpio = texto.trim().replace(/\s/g, "").replace(",", ".");
    if (limpio === "") return NaN;
    return Number(limpio);
  };

  /* ---------- Crear elementos de forma corta ---------- */
  A2.el = function (etiqueta, atributos, hijos) {
    const e = document.createElement(etiqueta);
    if (atributos) {
      for (const k in atributos) {
        if (k === "class") e.className = atributos[k];
        else if (k === "html") e.innerHTML = atributos[k];
        else if (k === "text") e.textContent = atributos[k];
        else e.setAttribute(k, atributos[k]);
      }
    }
    (hijos || []).forEach(function (h) {
      e.append(h);
    });
    return e;
  };

  /* ---------- Menú para celular ---------- */
  function iniciarMenu() {
    const boton = document.querySelector(".menu__boton");
    const menu = document.getElementById("menu-principal");
    if (!boton || !menu) return;
    boton.addEventListener("click", function () {
      const abierto = menu.classList.toggle("abierto");
      boton.setAttribute("aria-expanded", abierto ? "true" : "false");
      boton.textContent = abierto ? "Cerrar" : "Menú";
    });
    function cerrar() {
      menu.classList.remove("abierto");
      boton.setAttribute("aria-expanded", "false");
      boton.textContent = "Menú";
    }
    menu.addEventListener("click", function (ev) {
      if (ev.target.tagName === "A") cerrar();
    });
    // la tecla Esc también cierra el menú
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && menu.classList.contains("abierto")) { cerrar(); boton.focus(); }
    });
  }

  /* ---------- Índice lateral automático ----------
     Lee los <section id> y sus <h3 id> dentro de .contenido
     y arma la lista de enlaces del <nav class="indice">. */
  function iniciarIndice() {
    const indice = document.querySelector(".indice [data-indice]");
    const contenido = document.querySelector(".contenido");
    if (!indice || !contenido) return;

    // en el celular el índice empieza cerrado para no tapar el contenido
    const detalles = indice.closest("details");
    if (detalles && window.matchMedia("(max-width: 960px)").matches) detalles.open = false;

    const enlaces = [];
    contenido.querySelectorAll(":scope > section[id]").forEach(function (sec) {
      const h2 = sec.querySelector("h2");
      if (!h2) return;
      const li = A2.el("li");
      const a = A2.el("a", { href: "#" + sec.id, text: h2.dataset.corto || h2.textContent });
      li.append(a);
      enlaces.push({ a: a, objetivo: sec });
      const subs = sec.querySelectorAll("h3[id]:not(.ejercicio__titulo)");
      if (subs.length) {
        const ol = A2.el("ol", { class: "sub" });
        subs.forEach(function (h3) {
          const a3 = A2.el("a", { href: "#" + h3.id, text: h3.dataset.corto || h3.textContent });
          ol.append(A2.el("li", null, [a3]));
        });
        li.append(ol);
      }
      indice.append(li);
    });

    // Resalta la sección que se está leyendo
    if (!("IntersectionObserver" in window)) return;
    const obs = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (en) {
          if (en.isIntersecting) {
            enlaces.forEach(function (x) {
              x.a.classList.toggle("activo", x.objetivo === en.target);
            });
          }
        });
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );
    enlaces.forEach(function (x) {
      obs.observe(x.objetivo);
    });
  }

  /* ---------- Pestañas ----------
     <div class="pestanas" role="tablist"> con <button role="tab" aria-controls="id-panel">
     y paneles <div role="tabpanel" id="id-panel">. Se manejan con clic y flechas. */
  function iniciarPestanas() {
    document.querySelectorAll('.pestanas[role="tablist"]').forEach(function (lista) {
      const botones = Array.from(lista.querySelectorAll('[role="tab"]'));
      function activar(boton, enfocar) {
        botones.forEach(function (b) {
          const activo = b === boton;
          b.setAttribute("aria-selected", activo ? "true" : "false");
          b.tabIndex = activo ? 0 : -1;
          const panel = document.getElementById(b.getAttribute("aria-controls"));
          if (panel) panel.hidden = !activo;
        });
        if (enfocar) boton.focus();
        lista.dispatchEvent(new CustomEvent("cambio", { detail: boton.getAttribute("aria-controls") }));
      }
      botones.forEach(function (b, i) {
        b.addEventListener("click", function () { activar(b); });
        b.addEventListener("keydown", function (ev) {
          if (ev.key === "ArrowRight") activar(botones[(i + 1) % botones.length], true);
          if (ev.key === "ArrowLeft") activar(botones[(i - 1 + botones.length) % botones.length], true);
        });
      });
      activar(botones.find(function (b) { return b.getAttribute("aria-selected") === "true"; }) || botones[0]);
    });
  }

  /* Formatea un número para TeX mostrando siempre algunas cifras útiles:
     0,00000735 no debe aparecer como 0. "dec" es el mínimo de decimales. */
  A2.numTexSig = function (x, dec) {
    if (dec === undefined) dec = 4;
    if (x === 0 || !isFinite(x)) return A2.numTex(x, dec);
    const necesarios = Math.ceil(-Math.log10(Math.abs(x))) + 3;
    return A2.numTex(x, Math.min(12, Math.max(dec, necesarios)));
  };

  document.addEventListener("DOMContentLoaded", function () {
    iniciarMenu();
    iniciarPestanas();
    iniciarIndice();
    A2.renderFormulas(document.body);
  });
})();
