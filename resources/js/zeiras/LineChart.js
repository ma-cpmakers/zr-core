// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È LineChart di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { useId } from './AppShell';
import { useEffect } from './interni/useEffect';
import { Axes, ChartTooltip, Legend, PAD, allInt, useWidth } from './interni/niceMax';
import { PADM, yScale } from './interni/niceStep';
import { compact } from './interni/compact';
import '../../css/zeiras/LineChart.css';

  function LineChart(p) {
    var mini = !!p.mini, P = mini ? PADM : PAD;
    var wr = useWidth(mini ? 24 : 0), ref = wr[0], W = wr[1], H = p.height || (mini ? 60 : 240);
    var tt = useState(null), tip = tt[0], setTip = tt[1];
    var ds = useState(''), desc = ds[0], did = useId('zr-chart-desc'), gid = useId('zr-grad'); /* l'id della sfumatura dell'area: uno per grafico, due grafici nella stessa pagina non si prendono i colori (richiesta 543) */
    var series = p.series || [], labels = p.labels || [];
    var fmt = p.format || compact;
    var ih = H - P.t - P.b;
    var vals = series.reduce(function (a, s) { return a.concat(s.data.filter(function (v) { return v != null; })); }, []);
    /* mini: da zero (o dal minimo, se sotto zero) al massimo vero, senza tacche da arrotondare: il riquadro è tutto per la linea (richiesta 430) */
    var sc = mini ? (function () { var lo = Math.min.apply(null, vals.concat([0])), hi = Math.max.apply(null, vals.concat([0])); /* lo zero sempre dentro: l'area si chiude lì (revisione del lotto 0566, R1) */ return { lo: lo, hi: hi > lo ? hi : lo + 1 }; })()
      : yScale(vals, Math.max(2, Math.min(6, Math.floor(ih / 28))), p.integer != null ? !!p.integer : allInt(vals)); /* al più 6 intervalli, e almeno 28 px fra due tacche; a soli interi se tutti i valori lo sono (richiesta 664) */
    /* il margine sinistro è largo quanto la tacca più larga dell'asse Y più gli 8 px fra la tacca e il grafico (e 1 px d'aria), mai meno di 44:
       «2.000,00 €» si legge intera (richiesta 448). Prima della misura, che Axes fa sul testo vero, vale la stima di 7 px a carattere */
    var yk = mini ? '' : sc.ticks.map(function (v) { return fmt(v); }).join('\n'), yws = useState(null);
    var yw = mini ? 0 : yws[0] && yws[0].key === yk ? yws[0].w : Math.max.apply(null, sc.ticks.map(function (v) { return String(fmt(v)).length * 7; })); /* mini non ha tacche */
    var L = mini ? P.l : Math.max(PAD.l, Math.ceil(yw) + 8);
    var iw = W - L - P.r;
    var xAt = function (i) { return L + (labels.length > 1 ? iw * i / (labels.length - 1) : iw / 2); };
    var yAt = function (v) { return P.t + ih * (1 - (v - sc.lo) / (sc.hi - sc.lo)); };
    var base = yAt(Math.max(sc.lo, 0)); /* l'area si chiude sullo zero, o sul fondo se l'asse parte da zero */
    /* mark: l'indice di labels del punto da segnare (oggi); fuori dai limiti o non intero non segna niente (richiesta 430) */
    var mk = p.mark != null && p.mark === Math.floor(p.mark) && p.mark >= 0 && p.mark < labels.length ? p.mark : null;
    var name = p.ariaLabel || 'Grafico a linee';
    if (mini && mk != null) { /* il nome dice i numeri del punto segnato, se ariaLabel non li dice già (zr-pm-70, richiesta 430) */
      var nums = series.filter(function (s) { return s.data[mk] != null; }).map(function (s) { return { n: s.name, v: fmt(s.data[mk]) }; });
      /* il numero intero, non un pezzo di un altro («Sprint 12» non contiene 1 né 2); «; » fra i valori, che hanno la virgola decimale (revisione del lotto 0566, R2 R5) */
      if (nums.length && !nums.every(function (x) { return new RegExp('(^|[^0-9.,])' + x.v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![0-9]|[.,][0-9])').test(name); })) name += ' \u2014 ' + labels[mk] + ': ' + nums.map(function (x) { return x.n + ' ' + x.v; }).join('; ');
    }
    /* markValue: il valore della prima serie al punto mark, sopra il punto, col format del grafico; vicino al bordo si sposta e resta intero nel riquadro (richiesta 457) */
    var mv = p.markValue && mk != null && series.length && series[0].data[mk] != null ? String(fmt(series[0].data[mk])) : null;
    var mvr = useRef(null), mws = useState(null), mvw = mv == null ? 0 : mws[0] && mws[0].t === mv ? mws[0].w : mv.length * 7.5;
    React.useLayoutEffect(function () { var t = mvr.current; if (t && mv != null) { var w = 0; try { w = t.getBBox().width; } catch (e) { /* jsdom non ha getBBox, Firefox lo nega a un svg nascosto: resta la stima */ } if (w && (!mws[0] || mws[0].t !== mv || Math.abs(mws[0].w - w) > .5)) mws[1]({ t: mv, w: w }); } });
    var fr = useState(0); /* i font arrivati dopo la prima misura: si rimisura (revisione del lotto 0588, R2) */
    useEffect(function () { var on = true; if (p.markValue && document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (on) fr[1](1); }); return function () { on = false; }; }, []);
    var mlo = mini ? 1 : L, mhi = mini ? W - 1 : L + iw, mvx = 0, mvy = 0; /* fuori dal mini l'etichetta resta nell'area del grafico, lontana dalle tacche (R3) */
    if (mv != null) {
      var mpx = xAt(mk), mpy = yAt(series[0].data[mk]);
      mvx = mpx; mvy = mpy - 9; /* sopra il punto (r 4,5 + bordo) */
      if (mvy - 9 < 1) mvy = mpy + 18; /* in cima al riquadro non ci sta: sotto il punto */
      if (mvy > H - 1) { mvy = Math.min(Math.max(mpy + 4, 10), H - 1); mvx = mpx + 9 + mvw <= mhi ? mpx + 9 + mvw / 2 : mpx - 9 - mvw / 2; } /* né sopra né sotto (height piccolo): accanto al punto (R4) */
      mvx = Math.min(Math.max(mvx, mlo + mvw / 2), mhi - mvw / 2);
    }
    function move(e) {
      var r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left;
      var i = Math.max(0, Math.min(labels.length - 1, Math.round((x - L) / iw * (labels.length - 1))));
      var rows = series.map(function (s, k) { return { name: s.name, color: s.color || k + 1, value: s.data[i] == null ? '\u2014' : fmt(s.data[i]) }; });
      setTip(mini ? { i: i, x: xAt(i) + 12, y: H + 4, top: 0, ax: xAt(i), w: W, fit: true, title: labels[i], rows: rows }
        : { i: i, x: Math.min(xAt(i) + 12, W - 170), y: 8, title: labels[i], rows: rows });
    }
    return h('div', { className: cx('zr-chart', mini && 'is-mini'), ref: ref },
      series.length > 1 && !mini ? h(Legend, { items: series }) : null,
      h('div', { className: 'zr-chart-plot' },
        h('svg', { width: W, height: H, role: 'img', 'aria-label': name, 'aria-describedby': desc && !mini ? did : undefined, onMouseMove: move, onMouseLeave: function () { setTip(null); } },
          p.area && series[0] && (series[0].color || 1) === 1 ? h('defs', null, h('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, h('stop', { offset: 0, className: 'zr-grad-area-top' }), h('stop', { offset: 1, className: 'zr-grad-area-bottom' }))) : null, /* l'area della serie 1 sfuma da chart-1 a .30 in alto a 0 in basso (richiesta 543) */
          mini ? null : h(Axes, { iw: iw, ih: ih, scale: sc, fmt: fmt, labels: labels, xAt: xAt, fit: true, onCut: ds[1], l: L, onY: yws[1] }),
          tip ? h('line', { x1: xAt(tip.i), x2: xAt(tip.i), y1: P.t, y2: P.t + ih, className: 'zr-crosshair' }) : null,
          series.map(function (s, k) {
            var c = s.color || k + 1;
            var step = s.step !== undefined ? s.step : p.step; /* a gradino: orizzontale fino al punto dopo, poi il salto */
            /* un valore null (o che manca) interrompe la linea: il tratto dopo riparte con M, non scende a zero (richiesta 335) */
            var tratti = [], cur = null;
            s.data.forEach(function (v, i) { if (v == null) { cur = null; return; } if (!cur) tratti.push(cur = []); cur.push(i); });
            var dOf = function (t) { return t.map(function (i, j) { var v = s.data[i]; return !j ? 'M' + xAt(i).toFixed(1) + ' ' + yAt(v).toFixed(1) : step ? 'H' + xAt(i).toFixed(1) + ' V' + yAt(v).toFixed(1) : 'L' + xAt(i).toFixed(1) + ' ' + yAt(v).toFixed(1); }).join(' '); };
            var d = tratti.map(dOf).join(' ');
            var tv = tip ? s.data[tip.i] : null;
            return h('g', { key: s.name },
              p.area && k === 0 && tratti.length ? h('path', { d: tratti.map(function (t) { return dOf(t) + ' L' + xAt(t[t.length - 1]) + ' ' + base + ' L' + xAt(t[0]) + ' ' + base + 'Z'; }).join(' '), className: cx('zr-area', 'zr-fill-chart-' + c, c === 1 && 'is-grad'), style: c === 1 ? { fill: 'url(#' + gid + ')' } : undefined }) : null,
              h('path', { d: d, className: cx('zr-line', 'zr-stroke-chart-' + c, s.dashed && 'is-dashed') }),
              tratti.map(function (t) { var i = t[0]; return t.length === 1 && (i > 0 && s.data[i - 1] == null || i < labels.length - 1 && s.data[i + 1] == null) ? h('circle', { key: i, cx: xAt(i).toFixed(1), cy: yAt(s.data[i]).toFixed(1), r: 2.5, className: 'zr-fill-chart-' + c }) : null; }), /* un punto fra due dati che mancano: senza un tratto non si vedrebbe */
              mk != null && s.data[mk] != null && !(tip && tip.i === mk) ? h('circle', { cx: xAt(mk).toFixed(1), cy: yAt(s.data[mk]).toFixed(1), r: 4.5, className: 'zr-dot zr-mark zr-fill-chart-' + c }) : null, /* il punto di oggi (richiesta 430) */
              tip && tv != null ? h('circle', { cx: xAt(tip.i), cy: yAt(tv), r: 4.5, className: 'zr-dot zr-fill-chart-' + c }) : null);
          }),
          mv != null ? h('text', { ref: mvr, x: mvx.toFixed(1), y: mvy.toFixed(1), textAnchor: 'middle', className: 'zr-chart-mark-value', 'aria-hidden': 'true' }, mv) : null), /* il valore di oggi: lo dice già il nome del grafico (richiesta 457) */
        desc && !mini ? h('span', { id: did, hidden: true }, desc) : null,
        h(ChartTooltip, { data: tip })));
  }

export { LineChart };
