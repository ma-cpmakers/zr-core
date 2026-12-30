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
  /* le tacche a soli interi (richiesta 664): un conteggio non ha «1,5 prenotazioni». Il passo più piccolo fra 1, 2, 5, 10, 20, 50… che sta in m intervalli */
  function intStep(v, m) { var st = 1; for (var k = 1; Math.ceil(v / st - 1e-9) > m; k++) st = [1, 2, 5][k % 3] * Math.pow(10, Math.floor(k / 3)); return st; }
  function allInt(vals) { return vals.every(function (v) { return v === Math.floor(v); }); }
  /* da 0 al massimo in quarti; con int, se un quarto non è intero, a passo intero fino al primo multiplo sopra il massimo (richiesta 664) */
  function posScale(hi, m, int) {
    var max = niceMax(hi), q = [0, .25, .5, .75, 1].map(function (t) { return max * t; });
    if (int && !allInt(q)) { var st = intStep(hi, m || 4), n = Math.max(1, Math.ceil(hi / st - 1e-9)); q = []; for (var j = 0; j <= n; j++) q.push(j * st); max = n * st; }
    return { lo: 0, hi: max, ticks: q };
  }
  function useWidth(min) {
    var ref = useRef(null), st = useState(560);
    useEffect(function () {
      if (!ref.current || !window.ResizeObserver) return;
      var ro = new ResizeObserver(function (en) { st[1](Math.max(min || 200, Math.floor(en[0].contentRect.width))); });
      ro.observe(ref.current); return function () { ro.disconnect(); };
    }, [min]); /* il minimo segue mini (revisione del lotto 0566, R4) */
    return [ref, st[0]];
  }
  function Legend(p) {
    return h('ul', { className: 'zr-legend' }, p.items.map(function (it, i) {
      return h('li', { key: it.name }, h('span', { className: 'zr-swatch zr-bg-chart-' + (it.color || i + 1) }), it.name, it.value != null ? h('strong', null, it.value) : null);
    }));
  }
  function ChartTooltip(p) {
    var el = useRef(null), d = p.data;
    /* con data.fit il suggerimento sta dentro il grafico e dentro la finestra: a destra del punto, a sinistra se non ci sta,
       sotto il grafico e sopra se esce in fondo; poi spostato quanto basta per non uscire dai bordi della finestra (richiesta 430) */
    React.useLayoutEffect(function () {
      var t = el.current; if (!t || !d || !d.fit) return;
      t.style.left = '0px'; /* la misura senza il bordo destro che lo stringe (revisione del lotto 0566, R3) */
      var w = t.offsetWidth, hh = t.offsetHeight, L = d.ax + 12 + w <= d.w ? d.ax + 12 : d.ax - 12 - w;
      t.style.left = L + 'px'; t.style.top = d.y + 'px';
      var r = t.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight, M = 8, dx = 0;
      if (r.right > vw - M) dx = vw - M - r.right;
      if (r.left + dx < M) dx = M - r.left;
      t.style.left = (L + dx) + 'px';
      if (r.bottom > vh - M && r.top - d.y + d.top - hh - 4 >= M) t.style.top = (d.top - hh - 4) + 'px';
    });
    if (!d) return null;
    return h('div', { ref: el, className: 'zr-tip', style: { left: d.x, top: d.y } },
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
  var ELL = '\u2026';
  function Axes(p) {
    var T = p.t != null ? p.t : PAD.t, sc = p.scale, yAt = function (v) { return T + p.ih * (1 - (v - sc.lo) / (sc.hi - sc.lo)); };
    var L = p.l != null ? p.l : PAD.l; /* il margine sinistro: quello del LineChart, largo quanto la tacca più larga (richiesta 448) */
    var gr = useRef(null), ws = useState(null), wd = ws[0], setWd = ws[1], key = p.labels.join('\n'), Wt = L + p.iw + PAD.r, max = Wt - 2;
    var gy = useRef(null), onY = p.onY, ykey = sc.ticks.map(function (v) { return p.fmt(v); }).join('\n');
    React.useLayoutEffect(function () { /* la larghezza vera della tacca più larga dell'asse Y, per il margine sinistro (richiesta 448); di nuovo quando arriva
      il font e quando il grafico si apre da un contenitore nascosto, dove misura 0 e vale la stima */
      if (!onY || !gy.current) return;
      var g = gy.current, alive = true;
      var mis = function () {
        if (!alive) return;
        var w = 0;
        [].forEach.call(g.querySelectorAll('text'), function (t) { w = Math.max(w, (t.getComputedTextLength && t.getComputedTextLength()) || t.textContent.length * 7); });
        onY(function (o) { return o && o.key === ykey && o.w === w ? o : { key: ykey, w: w }; });
      };
      mis();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(mis);
      var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(mis) : null;
      if (ro) ro.observe(g);
      return function () { alive = false; if (ro) ro.disconnect(); };
    }, [ykey]);
    React.useLayoutEffect(function () { /* si misurano tutte, a testo intero, in un gruppo nascosto; di nuovo quando arriva il font e quando cambia la larghezza
      (un grafico montato in un contenitore nascosto misura 0: lì vale la stima, e si rimisura quando si apre, col ResizeObserver) */
      if (!p.fit || !gr.current) return;
      var g = gr.current, alive = true;
      var mis = function () {
        if (!alive) return;
        var ts = [].slice.call(g.querySelectorAll('text')), len = function (t) { return (t.getComputedTextLength && t.getComputedTextLength()) || t.textContent.length * 7; };
        var w = ts.map(len), e = w.pop();
        /* un'etichetta più larga del grafico si accorcia: quanti caratteri entrano con «…», dalla larghezza vera dei primi k (richiesta 405) */
        var cut = w.map(function (x, i) {
          if (x <= max) return null;
          var t = ts[i], n = t.textContent.length, sub = function (k) { try { return t.getSubStringLength(0, k); } catch (er) { return x * k / n; } };
          var lo = 0, hi = n - 1;
          while (lo < hi) { var m = (lo + hi + 1) >> 1; if (sub(m) + e <= max) lo = m; else hi = m - 1; }
          var c = lo > 0 ? t.textContent.charCodeAt(lo - 1) : 0;
          return c >= 0xD800 && c <= 0xDBFF ? lo - 1 : lo; /* il taglio non divide un carattere fuori dal piano base (un'emoji) */
        });
        setWd(function (o) { return o && o.key === key && o.at === max && o.w.join() === w.join() && o.cut.join() === cut.join() ? o : { key: key, at: max, w: w, cut: cut }; });
      };
      mis();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(mis);
      var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(mis) : null; /* si apre il contenitore nascosto: si rimisura */
      if (ro) ro.observe(g);
      return function () { alive = false; if (ro) ro.disconnect(); };
    }, [p.fit, key, p.iw]);
    var tw = wd && wd.key === key ? wd.w : p.labels.map(function (l) { return String(l).length * 7; });
    /* prima della misura alla larghezza di adesso, il taglio si stima in proporzione */
    var cut = wd && wd.key === key && wd.at === max ? wd.cut : tw.map(function (x, i) { var n = String(p.labels[i]).length; return x > max ? Math.max(0, Math.floor(n * max / x) - 1) : null; });
    var lw = tw.map(function (x) { return Math.min(x, max); });
    /* il centro di un'etichetta resta dentro il grafico: la prima e l'ultima, se larghe, si spostano verso l'interno e non si tagliano;
       una più larga del grafico intero si accorcia con «…» e sta al centro, col testo intero in <title> (richiesta 405) */
    var cx = p.fit ? p.labels.map(function (l, i) { return Math.min(Math.max(p.xAt(i), lw[i] / 2 + 1), Wt - lw[i] / 2 - 1); }) : null;
    var on = p.fit ? fitLabels(cx, lw) : null;
    /* le etichette accorciate che si vedono, intere, per il lettore di schermo: il LineChart le mette nella descrizione del grafico (R8 della richiesta 405) */
    var lunghe = on ? on.filter(function (i) { return cut[i] != null; }).map(function (i) { return String(p.labels[i]); }).join(', ') : '', onCut = p.onCut;
    useEffect(function () { if (onCut) onCut(lunghe); }, [lunghe]);
    var y = T + p.ih + 18;
    return h('g', null,
      h('g', { ref: gy }, sc.ticks.map(function (v, k, all) { var y = T + p.ih * (1 - k / (all.length - 1)); return h('g', { key: k }, h('line', { x1: L, x2: L + p.iw, y1: y, y2: y, className: 'zr-grid' }), h('text', { x: L - 8, y: y + 4, textAnchor: 'end', className: 'zr-axis' }, p.fmt(v))); })),
      sc.lo < 0 ? h('line', { x1: L, x2: L + p.iw, y1: yAt(0), y2: yAt(0), className: 'zr-zero' }) : null, /* la linea dello zero, sopra la griglia (richiesta 335) */
      p.fit ? h('g', { ref: gr, visibility: 'hidden', 'aria-hidden': 'true', 'data-misura': '' }, p.labels.map(function (l, i) { return h('text', { key: i, x: 0, y: y, className: 'zr-axis' }, l); }), h('text', { x: 0, y: y, className: 'zr-axis' }, ELL)) : null,
      h('g', null, p.labels.map(function (l, i) {
        if (!on) return (p.every && i % p.every) ? null : h('text', { key: i, x: p.xAt(i), y: y, textAnchor: 'middle', className: 'zr-axis' }, l);
        var c = cut[i];
        return h('text', { key: i, x: cx[i], y: y, textAnchor: 'middle', className: 'zr-axis', visibility: on.indexOf(i) < 0 ? 'hidden' : undefined },
          c == null ? l : [h('title', { key: 't' }, l), String(l).slice(0, c).replace(/\s+$/, '') + ELL]);
      })));
  }

export { Axes, ChartTooltip, Legend, PAD, allInt, posScale, useWidth };
