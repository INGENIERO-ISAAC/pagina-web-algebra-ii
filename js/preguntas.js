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

/* ---------------- Tema 2: Ecuaciones no lineales ---------------- */
window.PREGUNTAS.tema2 = [
  {
    p: "Para usar el método de bisección en el intervalo $[x_I, x_S]$, ¿qué condición debe cumplirse?",
    ops: [
      "$f(x_I) \\cdot f(x_S) < 0$ (la función cambia de signo)",
      "$f(x_I) \\cdot f(x_S) > 0$",
      "$f'(x_I) = 0$",
      "$x_I$ y $x_S$ deben ser enteros"
    ],
    ok: 0,
    exp: "Si $f$ es negativa en un extremo y positiva en el otro, la curva tiene que cruzar el eje $x$ en algún punto del medio. Eso garantiza que hay una raíz."
  },
  {
    p: "En bisección, con $x_I = 2$ y $x_S = 3$, ¿cuánto vale el primer $x_r$?",
    ops: ["$2{,}5$", "$5$", "$1$", "$2{,}25$"],
    ok: 0,
    exp: "$x_r = \\dfrac{x_I + x_S}{2} = \\dfrac{2 + 3}{2} = 2{,}5$. Siempre es el punto medio del intervalo."
  },
  {
    p: "En bisección obtienes $f(x_I) \\cdot f(x_r) < 0$. ¿Qué haces en la siguiente iteración?",
    ops: ["$x_S = x_r$", "$x_I = x_r$", "Te detienes: $x_r$ es la raíz", "Cambias de método"],
    ok: 0,
    exp: "El producto negativo indica que hay cambio de signo entre $x_I$ y $x_r$: la raíz está en la mitad izquierda, así que el nuevo extremo superior es $x_r$."
  },
  {
    p: "¿Cuál es la fórmula del método de Newton-Raphson?",
    ops: [
      "$x_{n+1} = x_n - \\dfrac{f(x_n)}{f'(x_n)}$",
      "$x_{n+1} = \\dfrac{x_I + x_S}{2}$",
      "$x_{n+1} = g(x_n)$",
      "$x_{n+1} = x_n + f(x_n) \\cdot f'(x_n)$"
    ],
    ok: 0,
    exp: "Newton sigue la recta tangente a la curva hasta donde corta el eje $x$. Esa idea da la fórmula $x_{n+1} = x_n - \\dfrac{f(x_n)}{f'(x_n)}$."
  },
  {
    p: "Con Newton-Raphson, $f(x) = x^2 - 5$ y $x_0 = 2$, ¿cuánto vale $x_1$?",
    ops: ["$2{,}25$", "$2{,}5$", "$1{,}75$", "$2{,}2361$"],
    ok: 0,
    exp: "$f(2) = -1$ y $f'(x) = 2x$, así que $f'(2) = 4$. Entonces $x_1 = 2 - \\dfrac{-1}{4} = 2{,}25$."
  },
  {
    p: "¿En qué caso falla Newton-Raphson?",
    ops: [
      "Cuando $f'(x_n) = 0$",
      "Cuando $f(x_n) < 0$",
      "Cuando $x_0$ es negativo",
      "Nunca falla"
    ],
    ok: 0,
    exp: "Si la derivada vale 0, habría que dividir entre cero: la recta tangente es horizontal y nunca corta el eje $x$."
  },
  {
    p: "En el método de punto fijo con $x = g(x)$, ¿qué condición asegura que el método converge cerca de la raíz?",
    ops: ["$|g'(x)| < 1$", "$|g'(x)| > 1$", "$g(x) = 0$", "$f'(x) = 0$"],
    ok: 0,
    exp: "Si $|g'(x)| < 1$, cada paso acerca más los valores al punto fijo. Si $|g'(x)| > 1$, los errores crecen y el método diverge."
  },
  {
    p: "Si $x_n = 2{,}1$ y $x_{n+1} = 2{,}0946$, ¿cuál es el error aproximado porcentual que usamos en clase?",
    ops: ["$\\approx 0{,}26\\%$", "$\\approx 0{,}0054\\%$", "$\\approx 2{,}6\\%$", "$\\approx 25\\%$"],
    ok: 0,
    exp: "$E_a = \\left|\\dfrac{x_{n+1} - x_n}{x_{n+1}}\\right| \\cdot 100 = \\left|\\dfrac{2{,}0946 - 2{,}1}{2{,}0946}\\right| \\cdot 100 \\approx 0{,}26\\%$."
  }
];
