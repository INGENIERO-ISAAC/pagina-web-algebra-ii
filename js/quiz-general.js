/* =========================================================
   quiz-general.js — quiz general (quiz.html)
   20 preguntas al azar de los 6 temas (repartidas para que
   salgan todos), barra de progreso, nota sobre 100, resultado
   por tema, repaso de las falladas y mejor nota guardada en
   el navegador (localStorage).
   ========================================================= */
(function () {
  "use strict";
  const A2 = window.A2;
  const TOTAL = 20;
  const CLAVE = "algebra2-quiz-general";

  const TEMAS = {
    tema1: { nombre: "Tema 1: Teoría de errores", url: "temas/tema-1-errores.html" },
    tema2: { nombre: "Tema 2: Ecuaciones no lineales", url: "temas/tema-2-no-lineales.html" },
    tema3: { nombre: "Tema 3: Sistemas de ecuaciones", url: "temas/tema-3-sistemas.html" },
    tema4: { nombre: "Tema 4: Matrices", url: "temas/tema-4-matrices.html" },
    tema5: { nombre: "Tema 5: Interpolación", url: "temas/tema-5-interpolacion.html" },
    tema6: { nombre: "Tema 6: Programación lineal", url: "temas/tema-6-programacion-lineal.html" }
  };

  /* ---------- Guardado en el navegador ---------- */
  function leerGuardado() {
    try { return JSON.parse(localStorage.getItem(CLAVE)) || { mejor: null, intentos: 0 }; }
    catch (e) { return { mejor: null, intentos: 0 }; }
  }
  function guardar(nota) {
    const g = leerGuardado();
    g.intentos = (g.intentos || 0) + 1;
    const record = g.mejor === null || nota > g.mejor;
    if (record) { g.mejor = nota; g.fecha = new Date().toLocaleDateString("es-BO"); }
    try { localStorage.setItem(CLAVE, JSON.stringify(g)); } catch (e) { /* navegador sin almacenamiento */ }
    return { guardado: g, record: record };
  }

  /* ---------- Elegir preguntas ---------- */
  function elegir() {
    const claves = Object.keys(TEMAS);
    const porTema = Math.floor(TOTAL / claves.length); // 3 de cada tema
    let elegidas = [], sobrantes = [];
    claves.forEach(function (c) {
      const banco = A2.Quiz.mezclar((window.PREGUNTAS[c] || []).map(function (q) {
        return Object.assign({}, q, { tema: c, temaNombre: TEMAS[c].nombre });
      }));
      elegidas = elegidas.concat(banco.slice(0, porTema));
      sobrantes = sobrantes.concat(banco.slice(porTema));
    });
    // completar hasta 20 con preguntas de temas al azar
    elegidas = elegidas.concat(A2.Quiz.mezclar(sobrantes).slice(0, TOTAL - elegidas.length));
    return A2.Quiz.mezclar(elegidas);
  }

  /* ---------- Pantallas ---------- */
  let preguntasActuales = [];

  function mostrarMejor() {
    const g = leerGuardado();
    const caja = document.getElementById("qg-mejor");
    if (g.mejor === null) {
      caja.textContent = "Todavía no hiciste el quiz en este navegador.";
    } else {
      caja.innerHTML = "Tu mejor nota: <strong>" + g.mejor + "/100</strong>" + (g.fecha ? " (" + g.fecha + ")" : "") +
        ". Intentos: " + g.intentos + ".";
    }
  }

  function actualizarProgreso(respondidas, aciertos, total) {
    const barra = document.getElementById("qg-barra");
    barra.style.width = (respondidas / total * 100) + "%";
    document.getElementById("qg-progreso-texto").textContent = "Respondidas: " + respondidas + " de " + total + ". Correctas: " + aciertos + ".";
    document.getElementById("qg-progreso").setAttribute("aria-valuenow", String(respondidas));
  }

  function empezar(preguntas, esRepaso) {
    preguntasActuales = preguntas;
    document.getElementById("qg-inicio").hidden = true;
    document.getElementById("qg-resultado").hidden = true;
    document.getElementById("qg-resultado").innerHTML = "";
    const prog = document.getElementById("qg-progreso");
    prog.hidden = false;
    prog.setAttribute("aria-valuemax", String(preguntas.length));
    document.getElementById("qg-modo").textContent = esRepaso
      ? "Repaso: solo las preguntas que fallaste (esta ronda no cambia tu mejor nota)."
      : "Quiz general: " + preguntas.length + " preguntas de los 6 temas.";
    actualizarProgreso(0, 0, preguntas.length);
    const caja = document.getElementById("qg-quiz");
    caja.hidden = false;
    A2.Quiz.montar(caja, preguntas, {
      id: esRepaso ? "repaso" : "general",
      alResponder: actualizarProgreso,
      alTerminar: function (aciertos, total, falladas) { terminar(aciertos, total, falladas, esRepaso); },
      nuevas: function () {
        // "Volver a intentar": un quiz nuevo con otras preguntas
        const nuevas = elegir();
        setTimeout(function () { empezar(nuevas, false); }, 0);
        return nuevas;
      }
    });
    window.scrollTo({ top: document.getElementById("qg-zona").getBoundingClientRect().top + window.scrollY - 90 });
  }

  function terminar(aciertos, total, falladas, esRepaso) {
    const nota = Math.round(aciertos / total * 100);
    const res = document.getElementById("qg-resultado");
    document.getElementById("qg-progreso").hidden = true;
    let mensaje;
    if (nota === 100) mensaje = "¡Perfecto! Dominas Álgebra II.";
    else if (nota >= 80) mensaje = "¡Excelente! Estás muy bien preparado.";
    else if (nota >= 51) mensaje = "Aprobado. Repasa los temas donde fallaste para afianzarlos.";
    else mensaje = "Todavía no. Repasa los temas marcados abajo, con sus ejercicios resueltos, y vuelve a intentarlo. ¡Tú puedes!";
    let html = '<h2 id="qg-resultado-titulo">Tu resultado</h2>';
    html += '<p class="qg-nota"><span>' + nota + '</span>/100</p>';
    html += "<p>Respondiste bien " + aciertos + " de " + total + " preguntas. " + (esRepaso ? "" : mensaje) + "</p>";
    if (!esRepaso) {
      const g = guardar(nota);
      html += g.record && g.guardado.intentos > 1
        ? '<p class="nota-mano">¡Nuevo récord personal!</p>'
        : "<p>Tu mejor nota hasta ahora: <strong>" + g.guardado.mejor + "/100</strong>.</p>";
    }

    // resultado por tema
    if (!esRepaso) {
      const cuenta = {};
      preguntasActuales.forEach(function (q) { cuenta[q.tema] = cuenta[q.tema] || { total: 0, mal: 0 }; cuenta[q.tema].total++; });
      falladas.forEach(function (q) { cuenta[q.tema].mal++; });
      html += '<h3>Resultado por tema</h3><div class="tabla-envoltura"><table class="tabla tabla--texto"><thead><tr><th>Tema</th><th>Correctas</th><th>Sugerencia</th></tr></thead><tbody>';
      Object.keys(TEMAS).forEach(function (c) {
        const x = cuenta[c];
        if (!x) return;
        const bien = x.total - x.mal;
        html += "<tr><td><a href=\"" + TEMAS[c].url + "\">" + TEMAS[c].nombre + "</a></td><td>" + bien + " de " + x.total + "</td><td>" +
          (x.mal === 0 ? "¡Dominado!" : bien / x.total >= 0.5 ? "Bien; revisa la que fallaste" : "Repasa la teoría y el mini-quiz del tema") + "</td></tr>";
      });
      html += "</tbody></table></div>";
    }

    // repaso de las falladas
    if (falladas.length) {
      html += "<h3>Repaso de las que fallaste</h3><ol class=\"qg-falladas\">";
      falladas.forEach(function (q) {
        html += "<li><p class=\"qg-falladas__tema\">" + q.temaNombre + "</p><p><strong>" + q.p + "</strong></p>" +
          "<p class=\"qg-falladas__ok\">Respuesta correcta: " + q.ops[q.ok] + "</p>" +
          "<p>" + (q.exp || "") + "</p><p><a href=\"" + TEMAS[q.tema].url + "\">Repasar " + TEMAS[q.tema].nombre.replace(/^Tema \d: /, "") + "</a></p></li>";
      });
      html += "</ol>";
    } else {
      html += "<p>¡No fallaste ninguna! Excelente trabajo.</p>";
    }

    html += '<div class="qg-acciones">';
    if (falladas.length) html += '<button type="button" class="boton" id="qg-repasar">Practicar solo las que fallé (' + falladas.length + ")</button>";
    html += '<button type="button" class="boton boton--claro" id="qg-nuevo">Hacer un quiz nuevo</button></div>';
    res.innerHTML = html;
    res.hidden = false;
    A2.renderFormulas(res);

    const rep = document.getElementById("qg-repasar");
    if (rep) rep.addEventListener("click", function () { empezar(A2.Quiz.mezclar(falladas), true); });
    document.getElementById("qg-nuevo").addEventListener("click", function () { empezar(elegir(), false); });
    mostrarMejor();
    res.scrollIntoView({ block: "start" });
    window.scrollBy(0, -90);
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!document.getElementById("qg-empezar")) return;
    const total = Object.keys(TEMAS).reduce(function (s, c) { return s + (window.PREGUNTAS[c] || []).length; }, 0);
    document.getElementById("qg-banco").textContent = String(total);
    mostrarMejor();
    document.getElementById("qg-empezar").addEventListener("click", function () { empezar(elegir(), false); });
  });
})();
