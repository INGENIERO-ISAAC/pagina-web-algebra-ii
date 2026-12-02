/* =========================================================
   fraccion.js — cuentas EXACTAS con fracciones
   Sirve para que las calculadoras (Gauss, Gauss-Jordan, LU,
   inversa...) muestren los pasos como en la pizarra:
   fracciones apiladas y sin errores de redondeo.
   Usa BigInt para que los números no se desborden.
   ========================================================= */
(function () {
  "use strict";

  function mcd(a, b) {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b) {
      const t = a % b;
      a = b;
      b = t;
    }
    return a;
  }

  class Fraccion {
    constructor(num, den) {
      num = BigInt(num);
      den = den === undefined ? 1n : BigInt(den);
      if (den === 0n) throw new Error("División entre cero");
      if (den < 0n) {
        num = -num;
        den = -den;
      }
      const g = mcd(num, den) || 1n;
      this.n = num / g;
      this.d = den / g;
    }

    /* Crea una fracción a partir de: número, texto ("3/4", "-2", "0,35", "1.5") u otra fracción */
    static de(valor) {
      if (valor instanceof Fraccion) return valor;
      if (typeof valor === "bigint") return new Fraccion(valor, 1n);
      if (typeof valor === "number") {
        if (!isFinite(valor)) throw new Error("Número no válido");
        return Fraccion.de(String(valor));
      }
      let t = String(valor).trim().replace(/\s/g, "").replace(",", ".").replace("−", "-");
      if (t === "") throw new Error("Casilla vacía");
      if (t.includes("/")) {
        const partes = t.split("/");
        if (partes.length !== 2) throw new Error("Fracción no válida: " + valor);
        return Fraccion.de(partes[0]).div(Fraccion.de(partes[1]));
      }
      // notación científica (1e-5): se pasa a decimal
      if (/e/i.test(t)) t = Number(t).toFixed(12).replace(/0+$/, "");
      const m = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(t);
      if (!m || (m[2] === "" && (m[3] === undefined || m[3] === ""))) {
        throw new Error("Número no válido: " + valor);
      }
      const signo = m[1] === "-" ? -1n : 1n;
      const entero = m[2] || "0";
      const dec = m[3] || "";
      const num = BigInt(entero + dec) * signo;
      const den = 10n ** BigInt(dec.length);
      return new Fraccion(num, den);
    }

    static cero() { return new Fraccion(0n, 1n); }
    static uno() { return new Fraccion(1n, 1n); }

    sumar(o) { o = Fraccion.de(o); return new Fraccion(this.n * o.d + o.n * this.d, this.d * o.d); }
    restar(o) { o = Fraccion.de(o); return new Fraccion(this.n * o.d - o.n * this.d, this.d * o.d); }
    mult(o) { o = Fraccion.de(o); return new Fraccion(this.n * o.n, this.d * o.d); }
    div(o) {
      o = Fraccion.de(o);
      if (o.n === 0n) throw new Error("División entre cero");
      return new Fraccion(this.n * o.d, this.d * o.n);
    }
    neg() { return new Fraccion(-this.n, this.d); }
    abs() { return new Fraccion(this.n < 0n ? -this.n : this.n, this.d); }
    inversa() { return Fraccion.uno().div(this); }

    esCero() { return this.n === 0n; }
    esUno() { return this.n === 1n && this.d === 1n; }
    esEntero() { return this.d === 1n; }
    esNegativo() { return this.n < 0n; }
    igual(o) { o = Fraccion.de(o); return this.n === o.n && this.d === o.d; }
    comparar(o) { o = Fraccion.de(o); const x = this.n * o.d - o.n * this.d; return x < 0n ? -1 : x > 0n ? 1 : 0; }

    valor() { return Number(this.n) / Number(this.d); }

    /* Texto plano: "3/4", "-2" */
    toString() { return this.d === 1n ? String(this.n) : this.n + "/" + this.d; }

    /* TeX con la fracción APILADA. "grande" usa \dfrac (tamaño completo). */
    tex(grande) {
      if (this.d === 1n) return String(this.n);
      const f = grande === false ? "\\frac" : "\\dfrac";
      const signo = this.n < 0n ? "-" : "";
      const n = this.n < 0n ? -this.n : this.n;
      return signo + f + "{" + n + "}{" + this.d + "}";
    }

    /* TeX para usarlo como coeficiente delante de algo: "+ \dfrac{1}{2}" */
    texConSigno() {
      return (this.n < 0n ? "- " : "+ ") + this.abs().tex();
    }
  }

  /* ---------- Matrices de fracciones ---------- */
  const Mat = {
    // Copia profunda
    copiar(M) { return M.map(function (f) { return f.slice(); }); },

    // Matriz identidad n×n
    identidad(n) {
      const I = [];
      for (let i = 0; i < n; i++) {
        I.push([]);
        for (let j = 0; j < n; j++) I[i].push(i === j ? Fraccion.uno() : Fraccion.cero());
      }
      return I;
    },

    // TeX de una matriz. "barra" = columna donde va la línea vertical (matriz aumentada)
    tex(M, barra, tipo) {
      const filas = M.length;
      const cols = M[0].length;
      const abre = tipo === "det" ? "\\left|" : "\\left(";
      const cierra = tipo === "det" ? "\\right|" : "\\right)";
      let formato = "";
      for (let j = 0; j < cols; j++) {
        formato += "c";
        if (barra !== undefined && barra !== null && j === barra - 1) formato += "|";
      }
      let s = abre + "\\begin{array}{" + formato + "}";
      for (let i = 0; i < filas; i++) {
        s += M[i].map(function (x) { return Fraccion.de(x).tex(); }).join(" & ");
        if (i < filas - 1) s += " \\\\[4pt] ";
      }
      return s + "\\end{array}" + cierra;
    }
  };

  window.Fraccion = Fraccion;
  window.MatFrac = Mat;
})();
