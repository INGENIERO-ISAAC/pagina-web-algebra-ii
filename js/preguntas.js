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

/* ---------------- Tema 4: Métodos numéricos sobre matrices ---------------- */
window.PREGUNTAS.tema4 = [
  {
    p: "Si $A$ es de tamaño $2 \\times 3$ y $B$ es de $3 \\times 4$, ¿de qué tamaño es $A \\cdot B$?",
    ops: ["$2 \\times 4$", "$3 \\times 3$", "$4 \\times 2$", "No se puede multiplicar"],
    ok: 0,
    exp: "Las columnas de $A$ (3) coinciden con las filas de $B$ (3), así que sí se puede. El resultado tiene las filas de $A$ y las columnas de $B$: $2 \\times 4$."
  },
  {
    p: "¿Cómo se llama una matriz cuadrada que tiene unos en la diagonal principal y ceros en todo lo demás?",
    ops: ["Matriz identidad", "Matriz nula", "Matriz triangular superior", "Matriz transpuesta"],
    ok: 0,
    exp: "Es la identidad $I$. Cumple $A \\cdot I = I \\cdot A = A$, como el número 1 en la multiplicación."
  },
  {
    p: "Calcula $\\begin{vmatrix} 1 & -2 \\\\ 2 & 3 \\end{vmatrix}$.",
    ops: ["$7$", "$-1$", "$-7$", "$1$"],
    ok: 0,
    exp: "$(1)(3) - (-2)(2) = 3 + 4 = 7$. ¡Cuidado con el signo de $-2$: menos por menos da más!"
  },
  {
    p: "Si $A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$, ¿cuál es $A^{T}$?",
    ops: [
      "$\\begin{pmatrix} 1 & 3 \\\\ 2 & 4 \\end{pmatrix}$",
      "$\\begin{pmatrix} 4 & 3 \\\\ 2 & 1 \\end{pmatrix}$",
      "$\\begin{pmatrix} -1 & -2 \\\\ -3 & -4 \\end{pmatrix}$",
      "$\\begin{pmatrix} 4 & -2 \\\\ -3 & 1 \\end{pmatrix}$"
    ],
    ok: 0,
    exp: "En la transpuesta, la primera fila $(1,\\ 2)$ pasa a ser la primera columna, y la segunda fila $(3,\\ 4)$ la segunda columna."
  },
  {
    p: "Si una fila de una matriz es el doble de otra fila, ¿cuánto vale su determinante?",
    ops: ["$0$", "$2$", "El doble del original", "No se puede saber"],
    ok: 0,
    exp: "Propiedad: si dos filas son proporcionales, el determinante es 0. Al restar una de la otra aparece una fila de ceros."
  },
  {
    p: "En la descomposición $A = L \\cdot U$, ¿qué se guarda en la matriz $L$?",
    ops: [
      "Unos en la diagonal y, debajo, los multiplicadores usados para hacer ceros",
      "La matriz escalonada que queda al final",
      "La inversa de $A$",
      "Los resultados del sistema"
    ],
    ok: 0,
    exp: "$U$ es la matriz escalonada (triangular superior). $L$ es triangular inferior: unos en la diagonal y los multiplicadores $m$ de cada operación $F_i - m\\,F_k$."
  },
  {
    p: "¿Cuándo una matriz cuadrada <strong>no</strong> tiene inversa?",
    ops: ["Cuando su determinante es 0", "Cuando tiene números negativos", "Cuando es de 3×3", "Cuando su determinante es 1"],
    ok: 0,
    exp: "La inversa es $A^{-1} = \\dfrac{1}{\\det(A)}\\operatorname{adj}(A)$: si $\\det(A) = 0$ habría que dividir entre cero. Esa matriz se llama singular."
  },
  {
    p: "Al escalonar una matriz $3 \\times 3$ quedan dos filas con números y una fila llena de ceros. ¿Cuál es su rango?",
    ops: ["$2$", "$3$", "$1$", "$0$"],
    ok: 0,
    exp: "El rango es el número de filas que no son de ceros después de escalonar: 2."
  }
];

/* ---------------- Tema 5: Interpolación ---------------- */
window.PREGUNTAS.tema5 = [
  {
    p: "¿Qué es interpolar?",
    ops: [
      "Estimar un valor que está entre datos conocidos de una tabla",
      "Calcular la raíz de una ecuación",
      "Resolver un sistema de ecuaciones",
      "Redondear un número"
    ],
    ok: 0,
    exp: "Interpolar es estimar valores <em>dentro</em> del rango de la tabla. Si el valor está <em>fuera</em> del rango, se llama extrapolar."
  },
  {
    p: "Con los puntos $(2,\\ 8)$ y $(4,\\ 14)$, ¿cuánto vale $y$ en $x = 3$ por interpolación lineal?",
    ops: ["$11$", "$10$", "$12$", "$22$"],
    ok: 0,
    exp: "$m = \\dfrac{14 - 8}{4 - 2} = 3$, así que $y = 8 + 3(3 - 2) = 11$."
  },
  {
    p: "Si la tabla va de $x = 2$ a $x = 12$ y quieres estimar $y$ en $x = 16$, ¿qué estás haciendo?",
    ops: ["Una extrapolación", "Una interpolación", "Una diferencia dividida", "Un redondeo"],
    ok: 0,
    exp: "16 está fuera de la tabla, así que es una extrapolación: suponemos que la tendencia sigue igual. Es menos confiable que interpolar."
  },
  {
    p: "Calcula la diferencia dividida $f[x_0, x_1]$ con $(x_0, f_0) = (0,\\ 1)$ y $(x_1, f_1) = (1,\\ -10)$.",
    ops: ["$-11$", "$-9$", "$11$", "$-10$"],
    ok: 0,
    exp: "$f[x_0, x_1] = \\dfrac{f_1 - f_0}{x_1 - x_0} = \\dfrac{-10 - 1}{1 - 0} = -11$."
  },
  {
    p: "Con 4 puntos, ¿de qué grado (como máximo) es el polinomio de interpolación?",
    ops: ["3", "4", "2", "5"],
    ok: 0,
    exp: "Con $n$ puntos se obtiene un polinomio de grado $n - 1$ como máximo. Con 4 puntos, grado 3."
  },
  {
    p: "En Lagrange, ¿cuánto vale $L_0(x)$ cuando $x = x_0$?",
    ops: ["$1$", "$0$", "$f(x_0)$", "Depende de los datos"],
    ok: 0,
    exp: "Cada $L_i(x)$ vale 1 en su propio punto $x_i$ y 0 en todos los demás. Por eso $P(x_i) = f(x_i)$."
  },
  {
    p: "¿Dónde se leen los coeficientes $b_0, b_1, b_2, \\ldots$ del polinomio de Newton?",
    ops: [
      "En la diagonal superior de la tabla de diferencias divididas (el primer valor de cada columna)",
      "En la última fila de la tabla",
      "En la columna de los $x$",
      "Se adivinan y luego se verifican"
    ],
    ok: 0,
    exp: "$b_0 = f(x_0)$, $b_1 = f[x_0, x_1]$, $b_2 = f[x_0, x_1, x_2]$, etc.: el primer valor de cada orden."
  },
  {
    p: "Los puntos $(10,\\ 4)$, $(20,\\ 7)$ y $(30,\\ 12)$ dan $P(x) = 0{,}01x^2 + 3$. ¿Cuánto vale $P(25)$?",
    ops: ["$9{,}25$", "$9{,}5$", "$8{,}25$", "$28$"],
    ok: 0,
    exp: "$P(25) = 0{,}01 \\cdot 625 + 3 = 6{,}25 + 3 = 9{,}25$."
  }
];

/* ---------------- Tema 6: Programación lineal ---------------- */
window.PREGUNTAS.tema6 = [
  {
    p: "En un problema de programación lineal, ¿qué es la función objetivo?",
    ops: [
      "La expresión que se quiere maximizar o minimizar, como la ganancia o el costo",
      "La lista de recursos disponibles",
      "El punto donde se cortan dos restricciones",
      "La región sombreada de la gráfica"
    ],
    ok: 0,
    exp: "La función objetivo $Z$ mide lo que nos interesa (ganancia, costo, tiempo). Las restricciones son los límites de los recursos."
  },
  {
    p: "Una fábrica tiene 600 horas de ensamblaje. El modelo A usa 2 horas y el modelo B usa 3 horas. ¿Cuál es la restricción?",
    ops: ["$2x_1 + 3x_2 \\le 600$", "$2x_1 + 3x_2 \\ge 600$", "$3x_1 + 2x_2 \\le 600$", "$x_1 + x_2 \\le 600$"],
    ok: 0,
    exp: "Las horas que se usan ($2$ por cada A y $3$ por cada B) no pueden pasar de las disponibles: $2x_1 + 3x_2 \\le 600$."
  },
  {
    p: "¿Dónde corta la recta $2x_1 + 3x_2 = 600$ al eje $x_2$?",
    ops: ["En $(0;\\ 200)$", "En $(300;\\ 0)$", "En $(0;\\ 300)$", "En $(200;\\ 0)$"],
    ok: 0,
    exp: "En el eje $x_2$ se cumple $x_1 = 0$: $3x_2 = 600 \\Rightarrow x_2 = 200$."
  },
  {
    p: "Al probar el origen en $x_2 \\ge 100$ se obtiene $0 \\ge 100$, que es falso. ¿Qué significa?",
    ops: [
      "La región factible está del lado contrario al origen (arriba de la recta)",
      "El problema no tiene solución",
      "La región factible incluye al origen",
      "Hay que cambiar el signo de la restricción"
    ],
    ok: 0,
    exp: "Si el origen no cumple la desigualdad, se sombrea el otro lado de la recta: en este caso, los puntos con $x_2 \\ge 100$."
  },
  {
    p: "¿Dónde se encuentra siempre la solución óptima (si existe)?",
    ops: ["En un vértice de la región factible", "En el origen", "En el centro de la región factible", "Fuera de la región factible"],
    ok: 0,
    exp: "Es el teorema fundamental de la programación lineal: el óptimo está en una esquina (vértice). Por eso basta con evaluar $Z$ en los vértices."
  },
  {
    p: "Con $Z = 150x_1 + 220x_2$, ¿cuánto vale $Z$ en el vértice $(150;\\ 100)$?",
    ops: ["$44\\,500$", "$44\\,000$", "$37\\,000$", "$22\\,000$"],
    ok: 0,
    exp: "$Z = 150(150) + 220(100) = 22\\,500 + 22\\,000 = 44\\,500$."
  },
  {
    p: "Si dos vértices dan el mismo valor máximo de $Z$, ¿qué tipo de solución hay?",
    ops: ["Solución múltiple (infinitas soluciones óptimas)", "No hay solución", "Solución no acotada", "Hay un error en las cuentas"],
    ok: 0,
    exp: "Todos los puntos del borde entre esos dos vértices son óptimos. Pasa cuando la recta de $Z$ es paralela a ese borde."
  },
  {
    p: "Las restricciones $x_1 + x_2 \\le 2$ y $x_1 + x_2 \\ge 5$ aparecen en el mismo problema. ¿Qué pasa?",
    ops: [
      "No hay región factible: el problema no tiene solución",
      "La solución es no acotada",
      "La solución está en $(2;\\ 5)$",
      "Hay solución múltiple"
    ],
    ok: 0,
    exp: "Ningún punto puede sumar a la vez como máximo 2 y como mínimo 5: las restricciones se contradicen y la región factible está vacía."
  }
];
