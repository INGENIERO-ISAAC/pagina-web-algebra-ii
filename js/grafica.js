/* =========================================================
   grafica.js — dibuja gráficas en un <canvas>
   Se usa en las calculadoras para mostrar:
   funciones f(x), puntos, rectas y regiones sombreadas
   (por ejemplo la región factible de programación lineal).
   ========================================================= */
(function () {
  "use strict";

  const COLORES = {
    ejes: "#24272B",
    cuadricula: "#E6EAEF",
    texto: "#555B63",
    serie: ["#D97300", "#24272B", "#2E6FB0", "#2E7D32", "#A00018", "#7B4BAA"]
  };

  // Elige un paso "bonito" para las marcas de los ejes (1, 2, 5, 10, 20...)
  function pasoBonito(rango, marcas) {
    const bruto = rango / marcas;
    const pot = Math.pow(10, Math.floor(Math.log10(bruto)));
    const f = bruto / pot;
    const bonito = f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10;
    return bonito * pot;
  }

  function formatoEje(v, paso) {
    const dec = Math.max(0, -Math.floor(Math.log10(paso)));
    return Number(v.toFixed(dec)).toLocaleString("es-BO", { maximumFractionDigits: dec, useGrouping: false });
  }

  class Grafica {
    /* lienzo: elemento <canvas>; rango: {xmin, xmax, ymin, ymax} */
    constructor(lienzo, rango) {
      this.lienzo = lienzo;
      this.ctx = lienzo.getContext("2d");
      this.rango = Object.assign({ xmin: -5, xmax: 5, ymin: -5, ymax: 5 }, rango || {});
      this.capas = [];
      this.margen = { izq: 46, der: 14, arr: 14, aba: 30 };
      const self = this;
      if ("ResizeObserver" in window) {
        this._obs = new ResizeObserver(function () { self.dibujar(); });
        this._obs.observe(lienzo);
      }
    }

    /* Ajusta el rango para que quepan todos los puntos dados (con un poco de aire) */
    ajustarA(puntos, incluirOrigen) {
      let xs = puntos.map(function (p) { return p[0]; });
      let ys = puntos.map(function (p) { return p[1]; });
      if (incluirOrigen) { xs = xs.concat([0]); ys = ys.concat([0]); }
      let xmin = Math.min.apply(null, xs), xmax = Math.max.apply(null, xs);
      let ymin = Math.min.apply(null, ys), ymax = Math.max.apply(null, ys);
      if (xmax - xmin < 1e-9) { xmin -= 1; xmax += 1; }
      if (ymax - ymin < 1e-9) { ymin -= 1; ymax += 1; }
      const ax = (xmax - xmin) * 0.12, ay = (ymax - ymin) * 0.12;
      this.rango = { xmin: xmin - ax, xmax: xmax + ax, ymin: ymin - ay, ymax: ymax + ay };
      return this;
    }

    limpiar() { this.capas = []; return this; }

    /* Agrega una función y = f(x) */
    funcion(f, opciones) {
      this.capas.push({ tipo: "funcion", f: f, o: opciones || {} });
      return this;
    }
    /* Agrega puntos [[x,y], ...] con etiqueta opcional */
    puntos(lista, opciones) {
      this.capas.push({ tipo: "puntos", lista: lista, o: opciones || {} });
      return this;
    }
    /* Recta a·x + b·y = c (sirve también para rectas verticales) */
    recta(a, b, c, opciones) {
      this.capas.push({ tipo: "recta", a: a, b: b, c: c, o: opciones || {} });
      return this;
    }
    /* Polígono sombreado [[x,y], ...] */
    poligono(vertices, opciones) {
      this.capas.push({ tipo: "poligono", v: vertices, o: opciones || {} });
      return this;
    }
    /* Línea quebrada que une puntos en orden [[x,y], ...] */
    linea(puntos, opciones) {
      this.capas.push({ tipo: "linea", lista: puntos, o: opciones || {} });
      return this;
    }
    /* Línea vertical en x (por ejemplo, para marcar una raíz) */
    vertical(x, opciones) {
      this.capas.push({ tipo: "recta", a: 1, b: 0, c: x, o: Object.assign({ discontinua: true }, opciones || {}) });
      return this;
    }

    /* --- conversión de coordenadas --- */
    _px(x) { const r = this.rango, m = this.margen; return m.izq + ((x - r.xmin) / (r.xmax - r.xmin)) * (this.w - m.izq - m.der); }
    _py(y) { const r = this.rango, m = this.margen; return this.h - m.aba - ((y - r.ymin) / (r.ymax - r.ymin)) * (this.h - m.arr - m.aba); }

    dibujar() {
      const lienzo = this.lienzo;
      const rect = lienzo.getBoundingClientRect();
      if (!rect.width) return this;
      const dpr = window.devicePixelRatio || 1;
      this.w = rect.width;
      this.h = rect.height;
      lienzo.width = Math.round(rect.width * dpr);
      lienzo.height = Math.round(rect.height * dpr);
      const ctx = this.ctx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, this.w, this.h);
      this._ejes();
      const self = this;
      let i = 0;
      this.capas.forEach(function (c) {
        const color = c.o.color || COLORES.serie[i % COLORES.serie.length];
        if (c.tipo === "funcion" || c.tipo === "recta") i++;
        self["_" + c.tipo](c, color);
      });
      return this;
    }

    _ejes() {
      const ctx = this.ctx, r = this.rango, m = this.margen;
      const px = this._px.bind(this), py = this._py.bind(this);
      const anchoUtil = this.w - m.izq - m.der;
      const altoUtil = this.h - m.arr - m.aba;
      const pasoX = pasoBonito(r.xmax - r.xmin, Math.max(3, Math.floor(anchoUtil / 70)));
      const pasoY = pasoBonito(r.ymax - r.ymin, Math.max(3, Math.floor(altoUtil / 45)));

      ctx.save();
      ctx.beginPath();
      ctx.rect(m.izq, m.arr, anchoUtil, altoUtil);
      ctx.clip();
      ctx.strokeStyle = COLORES.cuadricula;
      ctx.lineWidth = 1;
      for (let x = Math.ceil(r.xmin / pasoX) * pasoX; x <= r.xmax; x += pasoX) {
        ctx.beginPath(); ctx.moveTo(px(x), m.arr); ctx.lineTo(px(x), this.h - m.aba); ctx.stroke();
      }
      for (let y = Math.ceil(r.ymin / pasoY) * pasoY; y <= r.ymax; y += pasoY) {
        ctx.beginPath(); ctx.moveTo(m.izq, py(y)); ctx.lineTo(this.w - m.der, py(y)); ctx.stroke();
      }
      // ejes x = 0, y = 0
      ctx.strokeStyle = COLORES.ejes;
      ctx.lineWidth = 1.5;
      if (r.ymin <= 0 && r.ymax >= 0) { ctx.beginPath(); ctx.moveTo(m.izq, py(0)); ctx.lineTo(this.w - m.der, py(0)); ctx.stroke(); }
      if (r.xmin <= 0 && r.xmax >= 0) { ctx.beginPath(); ctx.moveTo(px(0), m.arr); ctx.lineTo(px(0), this.h - m.aba); ctx.stroke(); }
      ctx.restore();

      // marco y números
      ctx.strokeStyle = "#C9CED5";
      ctx.strokeRect(m.izq + 0.5, m.arr + 0.5, anchoUtil, altoUtil);
      ctx.fillStyle = COLORES.texto;
      ctx.font = "12px 'Lexend', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let x = Math.ceil(r.xmin / pasoX) * pasoX; x <= r.xmax + 1e-12; x += pasoX) {
        ctx.fillText(formatoEje(x, pasoX), px(x), this.h - m.aba + 6);
      }
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let y = Math.ceil(r.ymin / pasoY) * pasoY; y <= r.ymax + 1e-12; y += pasoY) {
        ctx.fillText(formatoEje(y, pasoY), m.izq - 6, py(y));
      }
    }

    _recortar() {
      const m = this.margen;
      this.ctx.beginPath();
      this.ctx.rect(m.izq, m.arr, this.w - m.izq - m.der, this.h - m.arr - m.aba);
      this.ctx.clip();
    }

    _funcion(c, color) {
      const ctx = this.ctx, r = this.rango;
      ctx.save();
      this._recortar();
      ctx.strokeStyle = color;
      ctx.lineWidth = c.o.grosor || 2.5;
      if (c.o.discontinua) ctx.setLineDash([6, 5]);
      ctx.beginPath();
      const n = Math.max(200, Math.floor(this.w * 1.5));
      let dibujando = false;
      let yPrev = null;
      const altoRango = r.ymax - r.ymin;
      for (let k = 0; k <= n; k++) {
        const x = r.xmin + ((r.xmax - r.xmin) * k) / n;
        let y;
        try { y = c.f(x); } catch (e) { y = NaN; }
        // corta la línea en saltos grandes (asíntotas) o valores no definidos
        if (!isFinite(y) || (yPrev !== null && Math.abs(y - yPrev) > altoRango * 3)) {
          dibujando = false;
          yPrev = isFinite(y) ? y : null;
          continue;
        }
        const X = this._px(x), Y = this._py(Math.max(r.ymin - altoRango * 2, Math.min(r.ymax + altoRango * 2, y)));
        if (dibujando) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
        dibujando = true;
        yPrev = y;
      }
      ctx.stroke();
      ctx.restore();
      if (c.o.etiqueta) this._leyenda(c.o.etiqueta, color);
    }

    _recta(c, color) {
      const r = this.rango;
      let p1, p2;
      if (Math.abs(c.b) < 1e-12) {
        const x = c.c / c.a;
        p1 = [x, r.ymin - 1e6]; p2 = [x, r.ymax + 1e6];
      } else {
        const y = function (x) { return (c.c - c.a * x) / c.b; };
        const ex = (r.xmax - r.xmin);
        p1 = [r.xmin - ex, y(r.xmin - ex)]; p2 = [r.xmax + ex, y(r.xmax + ex)];
      }
      const ctx = this.ctx;
      ctx.save();
      this._recortar();
      ctx.strokeStyle = color;
      ctx.lineWidth = c.o.grosor || 2;
      if (c.o.discontinua) ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(this._px(p1[0]), this._py(p1[1]));
      ctx.lineTo(this._px(p2[0]), this._py(p2[1]));
      ctx.stroke();
      ctx.restore();
      if (c.o.etiqueta) this._leyenda(c.o.etiqueta, color);
    }

    _linea(c, color) {
      if (!c.lista || c.lista.length < 2) return;
      const ctx = this.ctx;
      const self = this;
      ctx.save();
      this._recortar();
      ctx.strokeStyle = c.o.color || color;
      ctx.lineWidth = c.o.grosor || 1.5;
      if (c.o.discontinua) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      c.lista.forEach(function (p, k) {
        const X = self._px(p[0]), Y = self._py(p[1]);
        if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
      });
      ctx.stroke();
      ctx.restore();
      if (c.o.etiqueta) this._leyenda(c.o.etiqueta, c.o.color || color);
    }

    _poligono(c, color) {
      if (!c.v || c.v.length < 3) return;
      const ctx = this.ctx;
      ctx.save();
      this._recortar();
      ctx.fillStyle = c.o.relleno || "rgba(253, 143, 4, 0.22)";
      ctx.strokeStyle = c.o.borde || "rgba(168, 90, 0, 0.9)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const self = this;
      c.v.forEach(function (p, k) {
        const X = self._px(p[0]), Y = self._py(p[1]);
        if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    _puntos(c, color) {
      const ctx = this.ctx;
      const self = this;
      ctx.save();
      c.lista.forEach(function (p) {
        const X = self._px(p[0]), Y = self._py(p[1]);
        ctx.beginPath();
        ctx.arc(X, Y, c.o.radio || 5, 0, Math.PI * 2);
        ctx.fillStyle = p[3] || c.o.color || "#24272B";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#fff";
        ctx.stroke();
        if (p[2]) {
          ctx.font = "bold 13px 'Lexend', sans-serif";
          ctx.fillStyle = "#24272B";
          ctx.textAlign = X > self.w - 120 ? "right" : "left";
          ctx.textBaseline = "bottom";
          const dx = ctx.textAlign === "right" ? -8 : 8;
          ctx.lineWidth = 4;
          ctx.strokeStyle = "rgba(255,255,255,0.9)";
          ctx.strokeText(p[2], X + dx, Y - 6);
          ctx.fillText(p[2], X + dx, Y - 6);
        }
      });
      ctx.restore();
    }

    _leyenda(texto, color) {
      this._nLeyenda = (this._nLeyenda || 0);
      const ctx = this.ctx;
      const y = this.margen.arr + 12 + this._nLeyenda * 18;
      const x = this.margen.izq + 12;
      ctx.save();
      ctx.font = "bold 13px 'Lexend', sans-serif";
      const ancho = ctx.measureText(texto).width;
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.fillRect(x - 4, y - 9, ancho + 30, 18);
      ctx.fillStyle = color;
      ctx.fillRect(x, y - 2, 16, 4);
      ctx.fillStyle = "#24272B";
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillText(texto, x + 22, y);
      ctx.restore();
      this._nLeyenda++;
    }
  }

  // reinicia el contador de leyendas en cada dibujo
  const dibujarOriginal = Grafica.prototype.dibujar;
  Grafica.prototype.dibujar = function () {
    this._nLeyenda = 0;
    return dibujarOriginal.call(this);
  };

  window.Grafica = Grafica;
})();
