/* =========================================================
   preguntas.js — banco de preguntas de los quiz
   Cada pregunta tiene:
     p   : el enunciado (puede llevar fórmulas entre $...$)
     ops : las opciones
     ok  : el número de la opción correcta (empieza en 0)
     exp : explicación que aparece al responder
   Es un archivo .js (y no .json) para que funcione
   abriendo la página con doble clic, sin servidor.
   ========================================================= */
window.PREGUNTAS = window.PREGUNTAS || {};

/* ---------------- Tema 1: Teoría de errores ---------------- */
window.PREGUNTAS.tema1 = [
  {
    p: "El valor exacto de una medida es $V_e = 50$ y el aproximado es $V_a = 48$. ¿Cuánto vale el error absoluto?",
    ops: ["$E_a = 2$", "$E_a = -2$", "$E_a = 0{,}04$", "$E_a = 4\\%$"],
    ok: 0,
    exp: "$E_a = |V_e - V_a| = |50 - 48| = 2$. El error absoluto nunca es negativo, por eso lleva valor absoluto."
  },
  {
    p: "Con los mismos datos ($V_e = 50$, $V_a = 48$), ¿cuál es el error relativo?",
    ops: ["$E_r = \\dfrac{2}{48} \\approx 0{,}0417$", "$E_r = \\dfrac{2}{50} = 0{,}04$", "$E_r = 2$", "$E_r = \\dfrac{50}{48}$"],
    ok: 1,
    exp: "Se divide el error absoluto entre el valor <strong>exacto</strong>: $E_r = \\dfrac{E_a}{V_e} = \\dfrac{2}{50} = 0{,}04$."
  },
  {
    p: "Si el error relativo es $E_r = 0{,}04$, ¿cuál es el error relativo porcentual?",
    ops: ["$0{,}04\\%$", "$0{,}4\\%$", "$4\\%$", "$40\\%$"],
    ok: 2,
    exp: "Solo hay que multiplicar por 100: $E_\\% = 0{,}04 \\cdot 100 = 4\\%$."
  },
  {
    p: "¿Cuál de estos errores <strong>no tiene unidades</strong> (no lleva cm, kg, °C...)?",
    ops: ["El error absoluto", "El error relativo", "El valor aproximado", "Ninguno: todos llevan unidades"],
    ok: 1,
    exp: "En $E_r = \\dfrac{E_a}{V_e}$ las unidades de arriba y de abajo se cancelan. El error absoluto sí lleva las unidades de la medida."
  },
  {
    p: "Dos estudiantes miden: uno se equivoca 1 cm al medir una mesa de 100 cm y otro se equivoca 1 cm al medir un lápiz de 10 cm. ¿Quién midió con más precisión?",
    ops: [
      "Los dos igual, porque ambos se equivocaron 1 cm",
      "El del lápiz",
      "El de la mesa",
      "No se puede saber"
    ],
    ok: 2,
    exp: "El error absoluto es igual (1 cm), pero el relativo no: mesa $\\dfrac{1}{100} = 1\\%$, lápiz $\\dfrac{1}{10} = 10\\%$. Para comparar precisión se usa el error relativo."
  },
  {
    p: "Si truncamos $\\pi = 3{,}14159\\ldots$ a 3 decimales, ¿qué obtenemos?",
    ops: ["$3{,}142$", "$3{,}141$", "$3{,}14$", "$3{,}1416$"],
    ok: 1,
    exp: "Truncar es <strong>cortar</strong> sin mirar la cifra siguiente: $3{,}141\\cancel{59}$. Redondear daría $3{,}142$ porque la siguiente cifra (5) es mayor o igual a 5."
  },
  {
    p: "Redondea $8{,}9876$ a <strong>un</strong> decimal.",
    ops: ["$8{,}9$", "$8{,}10$", "$9{,}0$", "$8{,}98$"],
    ok: 2,
    exp: "La cifra que sigue al primer decimal es 8 (≥ 5), así que el 9 sube a 10 y se \"lleva\" uno: $8{,}9876 \\approx 9{,}0$."
  },
  {
    p: "Se midió 5 veces una longitud y la media es $\\bar{x} = 15{,}3$ cm. Si una de las medidas fue $x_i = 15{,}5$ cm, ¿cuál es su error aparente?",
    ops: ["$E_{ap} = 0{,}2$ cm", "$E_{ap} = -0{,}2$ cm", "$E_{ap} = 30{,}8$ cm", "$E_{ap} = 1{,}3\\%$"],
    ok: 0,
    exp: "$E_{ap} = x_i - \\bar{x} = 15{,}5 - 15{,}3 = 0{,}2$ cm. El error aparente sí puede ser negativo: indica si esa medida quedó por encima o por debajo de la media."
  }
];
