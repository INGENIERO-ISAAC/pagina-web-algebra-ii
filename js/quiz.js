/* =========================================================
   quiz.js — mini-quiz de cada tema (y base del quiz general)
   Las preguntas están en js/preguntas.js.
   Uso en HTML:  <div class="quiz" data-quiz="tema1"></div>
   ========================================================= */
(function () {
  "use strict";

  const A2 = (window.A2 = window.A2 || {});

  // Mezcla una lista (algoritmo de Fisher-Yates)
  function mezclar(lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* Arma un quiz dentro de "contenedor".
     preguntas: [{ p, ops: [...], ok: índice correcto, exp: explicación }]
     opciones: { id, alTerminar(aciertos, total, falladas), alResponder(respondidas, aciertos, total),
                 nuevas() -> preguntas para "Volver a intentar" }
     Si una pregunta trae "temaNombre", se muestra junto a su número (quiz general). */
  function montar(contenedor, preguntas, opciones) {
    opciones = opciones || {};
    const id = opciones.id || "quiz";
    contenedor.innerHTML = "";

    const form = A2.el("form", { novalidate: "" });
    let respondidas = 0;
    let aciertos = 0;
    const falladas = [];

    const marcador = A2.el("p", { class: "quiz__nota", "aria-live": "polite" });

    preguntas.forEach(function (q, k) {
      const fs = A2.el("fieldset", { class: "pregunta" });
      const leyenda = A2.el("legend");
      leyenda.append(A2.el("span", { class: "pregunta__num", text: "Pregunta " + (k + 1) + " de " + preguntas.length + (q.temaNombre ? " (" + q.temaNombre + ")" : "") }));
      leyenda.append(A2.el("span", { html: q.p }));
      fs.append(leyenda);

      // mezclamos las opciones para que la correcta no esté siempre en el mismo lugar
      const orden = mezclar(q.ops.map(function (_, i) { return i; }));
      const nombre = id + "-p" + k;
      const etiquetas = [];
      orden.forEach(function (i) {
        const input = A2.el("input", { type: "radio", name: nombre, value: String(i) });
        const lab = A2.el("label", { class: "opcion" }, [input, A2.el("span", { html: q.ops[i] })]);
        etiquetas.push({ lab: lab, i: i, input: input });
        fs.append(lab);
      });
      const retro = A2.el("p", { class: "retro", role: "status" });
      retro.hidden = true;
      fs.append(retro);

      fs.addEventListener("change", function (ev) {
        if (fs.dataset.respondida) return;
        fs.dataset.respondida = "1";
        const elegida = Number(ev.target.value);
        const bien = elegida === q.ok;
        etiquetas.forEach(function (x) {
          x.input.disabled = true;
          if (x.i === q.ok) x.lab.classList.add("correcta");
          else if (x.i === elegida) x.lab.classList.add("incorrecta");
        });
        retro.hidden = false;
        retro.className = "retro " + (bien ? "bien" : "mal");
        retro.innerHTML = "<strong>" + (bien ? "¡Correcto! " : "No es esa. ") + "</strong>" + (q.exp || "");
        A2.renderFormulas(retro);
        respondidas++;
        if (bien) aciertos++;
        else falladas.push(q);
        if (opciones.alResponder) opciones.alResponder(respondidas, aciertos, preguntas.length);
        actualizar();
      });

      form.append(fs);
    });

    function actualizar() {
      if (respondidas < preguntas.length) {
        marcador.textContent = "Llevas " + aciertos + " de " + respondidas + " correctas.";
        return;
      }
      const nota = Math.round((aciertos / preguntas.length) * 100);
      let mensaje;
      if (nota === 100) mensaje = "¡Perfecto! Dominas este tema.";
      else if (nota >= 70) mensaje = "¡Muy bien! Repasa las que fallaste y estarás listo.";
      else if (nota >= 50) mensaje = "Vas bien, pero conviene repasar la teoría y los ejercicios resueltos.";
      else mensaje = "Vuelve a leer el tema con calma y sigue los ejercicios paso a paso. ¡Tú puedes!";
      marcador.textContent = "Resultado: " + aciertos + " de " + preguntas.length + " (" + nota + "/100). " + mensaje;
      if (opciones.alTerminar) opciones.alTerminar(aciertos, preguntas.length, falladas);
    }

    const reiniciar = A2.el("button", { type: "button", class: "boton boton--claro boton--chico", text: "Volver a intentar" });
    reiniciar.addEventListener("click", function () {
      montar(contenedor, opciones.nuevas ? opciones.nuevas() : preguntas, opciones);
      contenedor.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    contenedor.append(form, marcador, reiniciar);
    A2.renderFormulas(contenedor);
  }

  A2.Quiz = { montar: montar, mezclar: mezclar };

  // Monta automáticamente los mini-quiz de los temas
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-quiz]").forEach(function (caja) {
      const clave = caja.dataset.quiz;
      const banco = (window.PREGUNTAS || {})[clave];
      if (!banco) {
        caja.textContent = "No se encontraron preguntas para este tema.";
        return;
      }
      montar(caja, banco, { id: clave });
    });
  });
})();
