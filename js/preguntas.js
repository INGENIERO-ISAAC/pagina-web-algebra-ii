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

/* ---------------- Tema 3: Sistemas de ecuaciones ---------------- */
window.PREGUNTAS.tema3 = [
  {
    p: "¿Cuál es la matriz aumentada del sistema $\\begin{cases} 2x - y = 5 \\\\ x + 3y = 4 \\end{cases}$?",
    ops: [
      "$\\left(\\begin{array}{cc|c} 2 & -1 & 5 \\\\ 1 & 3 & 4 \\end{array}\\right)$",
      "$\\left(\\begin{array}{cc|c} 2 & 1 & 5 \\\\ -1 & 3 & 4 \\end{array}\\right)$",
      "$\\left(\\begin{array}{cc|c} 2 & -1 & 4 \\\\ 1 & 3 & 5 \\end{array}\\right)$",
      "$\\left(\\begin{array}{cc|c} 5 & 2 & -1 \\\\ 4 & 1 & 3 \\end{array}\\right)$"
    ],
    ok: 0,
    exp: "Cada fila es una ecuación: primero los coeficientes de $x$ y de $y$ (con su signo) y, después de la línea, el término independiente."
  },
  {
    p: "Al reducir un sistema aparece la fila $\\left(\\begin{array}{ccc|c} 0 & 0 & 0 & 4 \\end{array}\\right)$. ¿Qué significa?",
    ops: [
      "El sistema no tiene solución",
      "El sistema tiene infinitas soluciones",
      "La última variable vale 4",
      "Hay que cambiar de método"
    ],
    ok: 0,
    exp: "Esa fila dice $0x + 0y + 0z = 4$, es decir $0 = 4$, lo cual es imposible. El sistema es incompatible."
  },
  {
    p: "Para hacer un cero debajo del pivote en $F_1 = (1,\\ 2,\\ -1 \\mid -1)$ y $F_2 = (2,\\ 6,\\ 1 \\mid 7)$, ¿qué operación usas?",
    ops: ["$F_2 \\leftarrow F_2 - 2F_1$", "$F_2 \\leftarrow F_2 + 2F_1$", "$F_1 \\leftarrow F_1 - 2F_2$", "$F_2 \\leftarrow 2F_2 - F_1$"],
    ok: 0,
    exp: "El multiplicador es $\\dfrac{2}{1} = 2$: al restar $2F_1$ a $F_2$, el primer número queda $2 - 2 \\cdot 1 = 0$. Resultado: $(0,\\ 2,\\ 3 \\mid 9)$."
  },
  {
    p: "¿Cuál es la diferencia principal entre Gauss y Gauss-Jordan?",
    ops: [
      "Gauss deja una matriz escalonada y usa sustitución hacia atrás; Gauss-Jordan llega a la forma reducida y la solución se lee directamente",
      "Gauss solo sirve para sistemas 2×2",
      "Gauss-Jordan usa determinantes",
      "No hay diferencia"
    ],
    ok: 0,
    exp: "Gauss hace ceros solo debajo de los pivotes. Gauss-Jordan además hace los pivotes iguales a 1 y pone ceros arriba, así que al final cada fila dice directamente $x = \\ldots$"
  },
  {
    p: "En la regla de Cramer, ¿cómo se calcula $x$?",
    ops: [
      "$x = \\dfrac{\\Delta_x}{\\Delta}$",
      "$x = \\dfrac{\\Delta}{\\Delta_x}$",
      "$x = \\Delta_x - \\Delta$",
      "$x = \\Delta \\cdot \\Delta_x$"
    ],
    ok: 0,
    exp: "$\\Delta_x$ es el determinante con la columna de $x$ cambiada por los resultados, y se divide entre el determinante del sistema $\\Delta$."
  },
  {
    p: "¿Cuándo <strong>no</strong> se puede usar la regla de Cramer?",
    ops: ["Cuando $\\Delta = 0$", "Cuando $\\Delta < 0$", "Cuando los resultados son negativos", "Cuando el sistema es 3×3"],
    ok: 0,
    exp: "Si $\\Delta = 0$ habría que dividir entre cero. En ese caso el sistema no tiene solución única."
  },
  {
    p: "Calcula $\\begin{vmatrix} 3 & 2 \\\\ 1 & 4 \\end{vmatrix}$.",
    ops: ["$10$", "$14$", "$2$", "$-10$"],
    ok: 0,
    exp: "Diagonal principal menos diagonal secundaria: $3 \\cdot 4 - 2 \\cdot 1 = 12 - 2 = 10$."
  },
  {
    p: "¿Qué condición conviene que cumpla un sistema antes de usar el método de Jacobi?",
    ops: [
      "Que sea diagonalmente dominante: en cada fila, el número de la diagonal es el más grande (en valor absoluto)",
      "Que todos los coeficientes sean positivos",
      "Que su determinante sea 1",
      "Que tenga más ecuaciones que incógnitas"
    ],
    ok: 0,
    exp: "Si en cada ecuación el coeficiente de la diagonal es mayor que la suma de los demás (en valor absoluto), Jacobi converge. Por eso en clase primero reordenamos las ecuaciones."
  }
];
