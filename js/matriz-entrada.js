/* =========================================================
   matriz-entrada.js — cuadrícula de casillas para escribir
   una matriz (o un sistema con su columna de resultados).
   La usan las calculadoras de los Temas 3 y 4.

   const m = A2.MatrizEntrada(contenedor, { filas: 3, columnas: 3, aumentada: true });
   m.leer()            -> matriz de Fracciones (lanza error si hay casillas mal escritas)
   m.cargar(valores)   -> llena las casillas con una matriz de números o textos
   m.redimensionar(f, c)
   ========================================================= */
(function () {
  "use strict";
  const A2 = (window.A2 = window.A2 || {});

  A2.MatrizEntrada = function (contenedor, opciones) {
    opciones = Object.assign({ filas: 3, columnas: 3, aumentada: false, etiqueta: "Matriz", nombresColumnas: null }, opciones || {});
    let filas = opciones.filas;
    let columnas = opciones.columnas;
    let casillas = [];

    function dibujar(valores) {
      contenedor.innerHTML = "";
      const totalCols = columnas + (opciones.aumentada ? 1 : 0);
      const rejilla = A2.el("div", { class: "matriz-entrada", role: "group", "aria-label": opciones.etiqueta });
      // con la columna aumentada se agrega una columna angosta para la línea vertical
      const plantilla = [];
      for (let j = 0; j < columnas; j++) plantilla.push("auto");
      if (opciones.aumentada) plantilla.push("4px", "auto");
      rejilla.style.gridTemplateColumns = plantilla.join(" ");

      casillas = [];
      for (let i = 0; i < filas; i++) {
        casillas.push([]);
        for (let j = 0; j < totalCols; j++) {
          if (opciones.aumentada && j === columnas) {
            rejilla.append(A2.el("span", { class: "separador", "aria-hidden": "true" }));
          }
          const nombre = opciones.aumentada && j === columnas
            ? "resultado de la ecuación " + (i + 1)
            : (opciones.nombresColumnas ? "coeficiente de " + opciones.nombresColumnas[j] + " en la ecuación " + (i + 1) : "fila " + (i + 1) + ", columna " + (j + 1));
          const input = A2.el("input", {
            type: "text", inputmode: "decimal", autocomplete: "off", spellcheck: "false",
            "aria-label": nombre
          });
          const v = valores && valores[i] && valores[i][j] !== undefined ? valores[i][j] : (opciones.aumentada && j === columnas ? 0 : (i === j ? 1 : 0));
          input.value = String(v).replace(".", ",");
          input.addEventListener("input", function () { input.removeAttribute("aria-invalid"); });
          casillas[i].push(input);
          rejilla.append(input);
        }
      }
      contenedor.append(rejilla);
    }

    function leer() {
      const M = [];
      let malas = 0;
      casillas.forEach(function (fila, i) {
        M.push([]);
        fila.forEach(function (input) {
          try {
            M[i].push(Fraccion.de(input.value));
            input.removeAttribute("aria-invalid");
          } catch (e) {
            input.setAttribute("aria-invalid", "true");
            malas++;
          }
        });
      });
      if (malas) throw new Error(malas === 1 ? "Hay una casilla vacía o mal escrita (marcada en rojo)." : "Hay " + malas + " casillas vacías o mal escritas (marcadas en rojo).");
      return M;
    }

    function cargar(valores) {
      filas = valores.length;
      columnas = valores[0].length - (opciones.aumentada ? 1 : 0);
      dibujar(valores);
    }

    function redimensionar(f, c) {
      // conserva los valores que ya estaban escritos
      const actuales = casillas.map(function (fila) { return fila.map(function (inp) { return inp.value; }); });
      const nuevos = [];
      const totalCols = c + (opciones.aumentada ? 1 : 0);
      for (let i = 0; i < f; i++) {
        nuevos.push([]);
        for (let j = 0; j < totalCols; j++) {
          let v;
          const jViejo = opciones.aumentada && j === c ? columnas : j; // la columna de resultados se mueve al final
          if (actuales[i] && (j < c ? j < columnas : true) && actuales[i][jViejo] !== undefined) v = actuales[i][jViejo];
          nuevos[i].push(v);
        }
      }
      filas = f;
      columnas = c;
      dibujar(nuevos);
    }

    dibujar(opciones.valores);
    return {
      leer: leer,
      cargar: cargar,
      redimensionar: redimensionar,
      get filas() { return filas; },
      get columnas() { return columnas; }
    };
  };
})();
