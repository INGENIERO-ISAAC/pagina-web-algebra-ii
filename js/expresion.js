/* =========================================================
   expresion.js — lector de funciones matemáticas
   Convierte un texto como "x^3 - 2x - 5" o "e^(-x) - x"
   en algo que la computadora puede evaluar, SIN usar eval()
   (eval ejecutaría cualquier código: sería inseguro).

   Acepta:
     + - * / ^   paréntesis   multiplicación implícita (2x, 3(x+1))
     funciones: sen, sin, cos, tan, exp, ln, log, raiz, sqrt, abs, cbrt
     constantes: pi, e      variable: x (y también y, para 2 variables)
   ========================================================= */
(function () {
  "use strict";

  const FUNCIONES = {
    sen: Math.sin, sin: Math.sin, cos: Math.cos, tan: Math.tan, tg: Math.tan,
    exp: Math.exp, ln: Math.log, log: Math.log10,
    raiz: Math.sqrt, sqrt: Math.sqrt, abs: Math.abs, cbrt: Math.cbrt
  };
  const CONSTANTES = { pi: Math.PI, e: Math.E };

  /* ---------- 1) Separar el texto en piezas (tokens) ---------- */
  function tokenizar(texto) {
    const t = texto
      .replace(/−/g, "-")
      .replace(/[×·]/g, "*")
      .replace(/÷/g, "/")
      .replace(/π/g, "pi")
      .replace(/√/g, "raiz")
      .replace(/\*\*/g, "^");
    const tokens = [];
    let i = 0;
    while (i < t.length) {
      const c = t[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.,]/.test(c)) {
        let j = i;
        while (j < t.length && /[0-9.,]/.test(t[j])) j++;
        // notación científica 1e-5
        if (/[eE]/.test(t[j] || "") && /[-+0-9]/.test(t[j + 1] || "") && /[0-9]/.test(t[j + 1] === "-" || t[j + 1] === "+" ? t[j + 2] || "" : t[j + 1])) {
          j += 2;
          while (j < t.length && /[0-9]/.test(t[j])) j++;
        }
        const s = t.slice(i, j).replace(",", ".");
        const v = Number(s);
        if (isNaN(v)) throw new Error("Número mal escrito: " + t.slice(i, j));
        tokens.push({ tipo: "num", valor: v });
        i = j;
        continue;
      }
      if (/[a-zA-Záéíóú]/.test(c)) {
        let j = i;
        while (j < t.length && /[a-zA-Záéíóú]/.test(t[j])) j++;
        let palabra = t.slice(i, j).toLowerCase();
        // separa palabras pegadas como "xsen" o "pix" en piezas conocidas
        while (palabra.length) {
          const conocida = ["sqrt", "raiz", "cbrt", "sen", "sin", "cos", "tan", "exp", "abs", "log", "tg", "ln", "pi", "e", "x", "y"]
            .find(function (k) { return palabra.startsWith(k); });
          if (!conocida) throw new Error("No reconozco «" + palabra + "». Usa x como variable.");
          if (FUNCIONES[conocida]) tokens.push({ tipo: "fun", valor: conocida });
          else if (conocida === "x" || conocida === "y") tokens.push({ tipo: "var", valor: conocida });
          else tokens.push({ tipo: "const", valor: conocida });
          palabra = palabra.slice(conocida.length);
        }
        i = j;
        continue;
      }
      if ("+-*/^()".includes(c)) {
        tokens.push({ tipo: "op", valor: c });
        i++;
        continue;
      }
      if (c === "[" || c === "{") { tokens.push({ tipo: "op", valor: "(" }); i++; continue; }
      if (c === "]" || c === "}") { tokens.push({ tipo: "op", valor: ")" }); i++; continue; }
      throw new Error("Símbolo no permitido: «" + c + "»");
    }
    return tokens;
  }

  /* ---------- 2) Armar el árbol de la expresión ---------- */
  function analizar(texto) {
    const tokens = tokenizar(texto);
    if (!tokens.length) throw new Error("Escribe una función.");
    let p = 0;
    const ver = function () { return tokens[p]; };
    const es = function (tipo, valor) {
      const k = tokens[p];
      return k && k.tipo === tipo && (valor === undefined || k.valor === valor);
    };

    function expr() {
      let izq = termino();
      while (es("op", "+") || es("op", "-")) {
        const op = tokens[p++].valor;
        izq = { tipo: op, a: izq, b: termino() };
      }
      return izq;
    }
    function empiezaFactor() {
      const k = ver();
      return k && (k.tipo === "num" || k.tipo === "var" || k.tipo === "const" || k.tipo === "fun" || (k.tipo === "op" && k.valor === "("));
    }
    function termino() {
      let izq = unario();
      for (;;) {
        if (es("op", "*") || es("op", "/")) {
          const op = tokens[p++].valor;
          izq = { tipo: op, a: izq, b: unario() };
        } else if (empiezaFactor()) {
          izq = { tipo: "*", a: izq, b: potencia(), implicita: true };
        } else break;
      }
      return izq;
    }
    function unario() {
      if (es("op", "-")) { p++; return { tipo: "neg", a: unario() }; }
      if (es("op", "+")) { p++; return unario(); }
      return potencia();
    }
    function potencia() {
      const base = primario();
      if (es("op", "^")) { p++; return { tipo: "^", a: base, b: unario() }; }
      return base;
    }
    function primario() {
      const k = ver();
      if (!k) throw new Error("La expresión está incompleta.");
      if (k.tipo === "num") { p++; return { tipo: "num", v: k.valor }; }
      if (k.tipo === "var") { p++; return { tipo: "var", n: k.valor }; }
      if (k.tipo === "const") { p++; return { tipo: "const", n: k.valor }; }
      if (k.tipo === "fun") {
        p++;
        let arg;
        if (es("op", "(")) {
          p++;
          arg = expr();
          if (!es("op", ")")) throw new Error("Falta cerrar un paréntesis.");
          p++;
        } else {
          arg = potencia(); // permite "sen x"
        }
        return { tipo: "fun", n: k.valor, a: arg };
      }
      if (k.tipo === "op" && k.valor === "(") {
        p++;
        const dentro = expr();
        if (!es("op", ")")) throw new Error("Falta cerrar un paréntesis.");
        p++;
        return { tipo: "par", a: dentro };
      }
      throw new Error("Hay un «" + k.valor + "» en un lugar inesperado.");
    }

    const arbol = expr();
    if (p < tokens.length) throw new Error("Sobra «" + tokens[p].valor + "» al final.");
    return arbol;
  }

  /* ---------- 3) Evaluar ---------- */
  function evaluar(n, vars) {
    switch (n.tipo) {
      case "num": return n.v;
      case "var":
        if (!(n.n in vars)) throw new Error("Falta el valor de " + n.n);
        return vars[n.n];
      case "const": return CONSTANTES[n.n];
      case "par": return evaluar(n.a, vars);
      case "neg": return -evaluar(n.a, vars);
      case "+": return evaluar(n.a, vars) + evaluar(n.b, vars);
      case "-": return evaluar(n.a, vars) - evaluar(n.b, vars);
      case "*": return evaluar(n.a, vars) * evaluar(n.b, vars);
      case "/": return evaluar(n.a, vars) / evaluar(n.b, vars);
      case "^": {
        const b = evaluar(n.a, vars);
        const e = evaluar(n.b, vars);
        // raíces impares de negativos: (-8)^(1/3) = -2
        if (b < 0 && !Number.isInteger(e)) {
          const inv = 1 / e;
          if (Number.isInteger(Math.round(inv)) && Math.abs(inv - Math.round(inv)) < 1e-9 && Math.round(inv) % 2 !== 0) {
            return -Math.pow(-b, e);
          }
        }
        return Math.pow(b, e);
      }
      case "fun": return FUNCIONES[n.n](evaluar(n.a, vars));
    }
    throw new Error("Expresión no válida");
  }

  /* ---------- 4) Escribir en TeX (para mostrar bonito) ---------- */
  function aTex(n, padre) {
    switch (n.tipo) {
      case "num": return formatoNum(n.v);
      case "var": return n.n;
      case "const": return n.n === "pi" ? "\\pi" : "e";
      case "par": return "\\left(" + aTex(n.a) + "\\right)";
      case "neg": return "-" + aTex(n.a, "neg");
      case "+": return aTex(n.a) + " + " + aTex(n.b);
      case "-": return aTex(n.a) + " - " + aTex(n.b, "-");
      case "*": {
        const a = aTex(n.a, "*");
        const b = aTex(n.b, "*");
        const sinPunto = n.implicita || (n.a.tipo === "num" && n.b.tipo !== "num");
        return a + (sinPunto ? " " : " \\cdot ") + b;
      }
      case "/": return "\\dfrac{" + aTex(quitarPar(n.a)) + "}{" + aTex(quitarPar(n.b)) + "}";
      case "^": return llaves(aTex(n.a, "^")) + "^{" + aTex(quitarPar(n.b)) + "}";
      case "fun": {
        const nombres = { sen: "\\operatorname{sen}", sin: "\\operatorname{sen}", cos: "\\cos", tan: "\\tan", tg: "\\tan", ln: "\\ln", log: "\\log", abs: null, raiz: null, sqrt: null, exp: null, cbrt: null };
        const arg = aTex(quitarPar(n.a));
        if (n.n === "raiz" || n.n === "sqrt") return "\\sqrt{" + arg + "}";
        if (n.n === "cbrt") return "\\sqrt[3]{" + arg + "}";
        if (n.n === "abs") return "\\left|" + arg + "\\right|";
        if (n.n === "exp") return "e^{" + arg + "}";
        return nombres[n.n] + "\\left(" + arg + "\\right)";
      }
    }
    return "";
  }
  function quitarPar(n) { return n.tipo === "par" ? n.a : n; }
  function llaves(s) { return s.length > 1 && !/^\\left\(/.test(s) ? "{" + s + "}" : s; }
  function formatoNum(v) {
    return String(Number(v.toPrecision(10))).replace(".", "{,}");
  }

  /* ---------- 5) Derivada simbólica (para Newton-Raphson) ---------- */
  const N = function (v) { return { tipo: "num", v: v }; };
  function esNum(n, v) { return n.tipo === "num" && (v === undefined || n.v === v); }
  function suma(a, b) {
    if (esNum(a, 0)) return b;
    if (esNum(b, 0)) return a;
    if (esNum(a) && esNum(b)) return N(a.v + b.v);
    if (b.tipo === "neg") return resta(a, b.a);
    return { tipo: "+", a: a, b: b };
  }
  function resta(a, b) {
    if (esNum(b, 0)) return a;
    if (esNum(a, 0)) return neg(b);
    if (esNum(a) && esNum(b)) return N(a.v - b.v);
    return { tipo: "-", a: a, b: envolver(b, "-") };
  }
  function neg(a) {
    if (esNum(a)) return N(-a.v);
    if (a.tipo === "neg") return a.a;
    return { tipo: "neg", a: envolver(a, "neg") };
  }
  function mult(a, b) {
    if (esNum(a, 0) || esNum(b, 0)) return N(0);
    if (esNum(a, 1)) return b;
    if (esNum(b, 1)) return a;
    if (esNum(a) && esNum(b)) return N(a.v * b.v);
    if (esNum(b)) { const t = a; a = b; b = t; }
    if (esNum(a, -1)) return neg(b);
    if (a.tipo === "neg") return neg(mult(a.a, b));
    if (b.tipo === "neg") return neg(mult(a, b.a));
    // 3 * (2 * x) = 6x
    if (esNum(a) && b.tipo === "*" && esNum(b.a)) return mult(N(a.v * b.a.v), b.b);
    return { tipo: "*", a: envolver(a, "*"), b: envolver(b, "*"), implicita: esNum(a) };
  }
  function divi(a, b) {
    if (esNum(a, 0)) return N(0);
    if (esNum(b, 1)) return a;
    if (esNum(a) && esNum(b) && Number.isInteger(a.v / b.v)) return N(a.v / b.v);
    return { tipo: "/", a: a, b: b };
  }
  function pot(a, b) {
    if (esNum(b, 0)) return N(1);
    if (esNum(b, 1)) return a;
    if (esNum(a) && esNum(b)) return N(Math.pow(a.v, b.v));
    return { tipo: "^", a: envolver(a, "^"), b: b };
  }
  function envolver(n, contexto) {
    const prioridad = { "+": 1, "-": 1, neg: 2, "*": 3, "/": 3, "^": 4 };
    const pn = prioridad[n.tipo];
    if (pn === undefined) return n;
    const pc = prioridad[contexto];
    if (pn < pc || (contexto === "-" && pn === 1) || (contexto === "^" && pn <= 4)) return { tipo: "par", a: n };
    return n;
  }
  function contieneVar(n, v) {
    if (n.tipo === "var") return n.n === v;
    return ["a", "b"].some(function (k) { return n[k] && contieneVar(n[k], v); });
  }

  function derivar(n, v) {
    v = v || "x";
    switch (n.tipo) {
      case "num": case "const": return N(0);
      case "var": return N(n.n === v ? 1 : 0);
      case "par": return derivar(n.a, v);
      case "neg": return neg(derivar(n.a, v));
      case "+": return suma(derivar(n.a, v), derivar(n.b, v));
      case "-": return resta(derivar(n.a, v), derivar(n.b, v));
      case "*": return suma(mult(derivar(n.a, v), n.b), mult(n.a, derivar(n.b, v)));
      case "/":
        return divi(resta(mult(derivar(n.a, v), n.b), mult(n.a, derivar(n.b, v))), pot(n.b, N(2)));
      case "^": {
        const baseVar = contieneVar(n.a, v);
        const expVar = contieneVar(n.b, v);
        if (!baseVar && !expVar) return N(0);
        if (baseVar && !expVar) {
          // (u^c)' = c · u^(c-1) · u'
          const c = n.b;
          const cMenos1 = esNum(quitarPar(c)) ? N(quitarPar(c).v - 1) : resta(c, N(1));
          return mult(mult(c, pot(n.a, cMenos1)), derivar(n.a, v));
        }
        // (a^u)' = a^u · ln(a) · u'
        const lnA = n.a.tipo === "const" && n.a.n === "e" ? N(1) : { tipo: "fun", n: "ln", a: n.a };
        if (!baseVar) return mult(mult(n, lnA), derivar(n.b, v));
        // u^w general
        return mult(n, suma(mult(derivar(n.b, v), { tipo: "fun", n: "ln", a: n.a }), divi(mult(n.b, derivar(n.a, v)), n.a)));
      }
      case "fun": {
        const u = n.a;
        const du = derivar(u, v);
        let ext;
        switch (n.n) {
          case "sen": case "sin": ext = { tipo: "fun", n: "cos", a: u }; break;
          case "cos": ext = neg({ tipo: "fun", n: "sen", a: u }); break;
          case "tan": case "tg": ext = divi(N(1), pot({ tipo: "fun", n: "cos", a: u }, N(2))); break;
          case "exp": ext = n; break;
          case "ln": ext = divi(N(1), u); break;
          case "log": ext = divi(N(1), mult(u, { tipo: "fun", n: "ln", a: N(10) })); break;
          case "raiz": case "sqrt": ext = divi(N(1), mult(N(2), n)); break;
          case "cbrt": ext = divi(N(1), mult(N(3), pot(n, N(2)))); break;
          case "abs": ext = divi(u, n); break;
        }
        return mult(ext, du);
      }
    }
    throw new Error("No se pudo derivar");
  }

  /* ---------- 6) De árbol a texto plano (para rellenar un campo) ---------- */
  function aTexto(n) {
    switch (n.tipo) {
      case "num": return String(Number(n.v.toPrecision(10)));
      case "var": return n.n;
      case "const": return n.n;
      case "par": return "(" + aTexto(n.a) + ")";
      case "neg": return "-" + aTexto(n.a);
      case "+": return aTexto(n.a) + " + " + aTexto(n.b);
      case "-": return aTexto(n.a) + " - " + aTexto(n.b);
      case "*": return n.implicita || (esNum(n.a) && !esNum(n.b)) ? aTexto(n.a) + aTexto(n.b) : aTexto(n.a) + "*" + aTexto(n.b);
      case "/": return aTexto(envolver(n.a, "*")) + "/" + aTexto(envolverDiv(n.b));
      case "^": return aTexto(n.a) + "^" + (esNum(n.b) && n.b.v >= 0 || n.b.tipo === "var" || n.b.tipo === "par" ? aTexto(n.b) : "(" + aTexto(n.b) + ")");
      case "fun": return n.n + "(" + aTexto(quitarPar(n.a)) + ")";
    }
    return "";
  }
  function envolverDiv(n) {
    return ["+", "-", "*", "/", "neg"].includes(n.tipo) ? { tipo: "par", a: n } : n;
  }

  /* ---------- API pública ---------- */
  class Expresion {
    constructor(texto) {
      this.texto = texto;
      this.arbol = typeof texto === "string" ? analizar(texto) : texto;
    }
    // f(x) para un número
    evaluar(x, y) {
      return evaluar(this.arbol, y === undefined ? { x: x } : { x: x, y: y });
    }
    // función lista para usar: f = expr.funcion(); f(2)
    funcion() {
      const self = this;
      return function (x, y) { return self.evaluar(x, y); };
    }
    tex() { return aTex(this.arbol); }
    derivada(v) { return new Expresion(derivar(this.arbol, v || "x")); }
    toString() { return aTexto(this.arbol); }
  }

  /* Derivada numérica (por si la expresión no se puede derivar) */
  Expresion.derivadaNumerica = function (f, x) {
    const h = 1e-6 * Math.max(1, Math.abs(x));
    return (f(x + h) - f(x - h)) / (2 * h);
  };

  window.Expresion = Expresion;
})();
