// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 3 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './h';
import { useState } from './useState';
import { useRef } from './useRef';
import { cx } from './cx';
import { useEffect } from './useEffect';

  /* ---------- Charts ---------- */
  function niceMax(v) { if (v <= 0) return 1; var e = Math.pow(10, Math.floor(Math.log10(v))), n = v / e; var st = [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10]; for (var i = 0; i < st.length; i++) if (n <= st[i]) return st[i] * e; return 10 * e; }
  function useWidth() {
    var ref = useRef(null), st = useState(560);
    useEffect(function () {
      if (!ref.current || !window.ResizeObserver) return;
      var ro = new ResizeObserver(function (en) { st[1](Math.max(200, Math.floor(en[0].contentRect.width))); });
      ro.observe(ref.current); return function () { ro.disconnect(); };
    }, []);
    return [ref, st[0]];
  }
  function Legend(p) {
    return h('ul', { className: 'zr-legend' }, p.items.map(function (it, i) {
      return h('li', { key: it.name }, h('span', { className: 'zr-swatch zr-bg-chart-' + (it.color || i + 1) }), it.name, it.value != null ? h('strong', null, it.value) : null);
    }));
  }
  function ChartTooltip(p) {
    if (!p.data) return null;
    return h('div', { className: 'zr-tip', style: { left: p.data.x, top: p.data.y } },
      h('div', { className: 'zr-tip-title' }, p.data.title),
      p.data.rows.map(function (r) { return h('div', { key: r.name, className: 'zr-tip-row' }, h('span', { className: 'zr-swatch zr-bg-chart-' + r.color }), h('span', null, r.name), h('strong', null, r.value)); }));
  }
  var PAD = { l: 44, r: 12, t: 12, b: 28 };
  var GAP = 8; /* lo spazio minimo fra due etichette dell'asse X, = --space-2 (un SVG misurato in JS non legge il token senza getComputedStyle; richiesta 395) */
  /* Le etichette dell'asse X che si vedono, dalla loro larghezza vera: tutte se ci stanno, altrimenti una ogni k, sempre la prima e
     l'ultima (le penultime lasciano il posto all'ultima), mai due che si toccano; se nemmeno la prima e l'ultima ci stanno insieme, resta
     l'ultima, il periodo più vicino (richiesta 395) */
  function fitLabels(xs, ws) {
    var n = xs.length, ok = function (a, b) { return xs[b] - xs[a] >= (ws[a] + ws[b]) / 2 + GAP; };
    if (n < 3) return n === 2 && !ok(0, 1) ? [1] : xs.map(function (x, i) { return i; });
    for (var k = 1; k < n; k++) {
      var on = [];
      for (var i = 0; i < n - 1; i += k) on.push(i);
      while (on.length > 1 && !ok(on[on.length - 1], n - 1)) on.pop();
      on.push(n - 1);
      if (on.every(function (a, j) { return !j || ok(on[j - 1], a); })) return on;
    }
    return [n - 1];
  }
  function Axes(p) {
    var sc = p.scale, yAt = function (v) { return PAD.t + p.ih * (1 - (v - sc.lo) / (sc.hi - sc.lo)); };
    var gr = useRef(null), ws = useState(null), wd = ws[0], setWd = ws[1], key = p.labels.join('\n');
    React.useLayoutEffect(function () { /* si misurano tutte, anche quelle nascoste; di nuovo quando arriva il font e quando cambia la larghezza
      (un grafico montato in un contenitore nascosto misura 0: lì vale la stima, e si rimisura quando si apre, col ResizeObserver) */
      if (!p.fit || !gr.current) return;
      var g = gr.current, alive = true;
      var mis = function () {
        if (!alive) return;
        var w = [].map.call(g.querySelectorAll('text'), function (t) { return (t.getComputedTextLength && t.getComputedTextLength()) || t.textContent.length * 7; });
        setWd(function (o) { return o && o.key === key && o.w.join() === w.join() ? o : { key: key, w: w }; });
      };
      mis();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(mis);
      var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(mis) : null; /* si apre il contenitore nascosto: si rimisura */
      if (ro) ro.observe(g);
      return function () { alive = false; if (ro) ro.disconnect(); };
    }, [p.fit, key, p.iw]);
    var tw = wd && wd.key === key ? wd.w : p.labels.map(function (l) { return String(l).length * 7; }), Wt = PAD.l + p.iw + PAD.r;
    /* il centro di un'etichetta resta dentro il grafico: la prima e l'ultima, se larghe, si spostano verso l'interno e non si tagliano */
    var cx = p.fit ? p.labels.map(function (l, i) { return Math.min(Math.max(p.xAt(i), tw[i] / 2 + 1), Wt - tw[i] / 2 - 1); }) : null;
    var on = p.fit ? fitLabels(cx, tw) : null;
    return h('g', null,
      sc.ticks.map(function (v, k, all) { var y = PAD.t + p.ih * (1 - k / (all.length - 1)); return h('g', { key: k }, h('line', { x1: PAD.l, x2: PAD.l + p.iw, y1: y, y2: y, className: 'zr-grid' }), h('text', { x: PAD.l - 8, y: y + 4, textAnchor: 'end', className: 'zr-axis' }, p.fmt(v))); }),
      sc.lo < 0 ? h('line', { x1: PAD.l, x2: PAD.l + p.iw, y1: yAt(0), y2: yAt(0), className: 'zr-zero' }) : null, /* la linea dello zero, sopra la griglia (richiesta 335) */
      h('g', { ref: gr }, p.labels.map(function (l, i) { return on ? h('text', { key: i, x: cx[i], y: PAD.t + p.ih + 18, textAnchor: 'middle', className: 'zr-axis', visibility: on.indexOf(i) < 0 ? 'hidden' : undefined }, l) : (p.every && i % p.every) ? null : h('text', { key: i, x: p.xAt(i), y: PAD.t + p.ih + 18, textAnchor: 'middle', className: 'zr-axis' }, l); })));
  }

export { Axes, ChartTooltip, Legend, PAD, niceMax, useWidth };
