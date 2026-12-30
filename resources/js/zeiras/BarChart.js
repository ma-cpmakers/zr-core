// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È BarChart di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { useId } from './AppShell';
import { useEffect } from './interni/useEffect';
import { Axes, ChartTooltip, Legend, PAD, allInt, posScale, useWidth } from './interni/niceMax';
import { compact } from './interni/compact';
import { barPath } from './interni/barPath';
import '../../css/zeiras/LineChart.css';

  function BarChart(p) {
    var wr = useWidth(), ref = wr[0], W = wr[1], H = p.height || 240, gid = useId('zr-grad'); /* l'id della sfumatura delle barre, uno per grafico (richiesta 543) */
    var tt = useState(null), tip = tt[0], setTip = tt[1];
    var series = p.series || [], labels = p.labels || [];
    var fmt = p.format || compact;
    var vals = series.reduce(function (a, s) { return a.concat(s.data.filter(function (v) { return v != null; })); }, []);
    var sv = !!p.showValues, T = PAD.t + (sv ? 14 : 0), ih = H - T - PAD.b; /* con i valori sopra le barre, 14 px in alto per la barra più alta (richiesta 664) */
    var sc = posScale(Math.max.apply(null, vals.concat([1])), Math.max(2, Math.min(6, Math.floor(ih / 28))), p.integer != null ? !!p.integer : allInt(vals)), max = sc.hi; /* a soli interi se tutti i valori lo sono (richiesta 664) */
    var ticks = sc.ticks, yk = ticks.map(function (v) { return fmt(v); }).join('\n'), yws = useState(null);
    var yw = yws[0] && yws[0].key === yk ? yws[0].w : Math.max.apply(null, ticks.map(function (v) { return String(fmt(v)).length * 7; })), L = Math.max(PAD.l, Math.ceil(yw) + 8); /* il margine sinistro largo quanto la tacca più larga, come nel LineChart: un importo si legge intero (richiesta 590) */
    var iw = Math.max(24, W - L - PAD.r);
    var band = iw / labels.length, gw = Math.min(band * 0.7, series.length * 28), bw = (gw - (series.length - 1) * 2) / series.length;
    var xAt = function (i) { return L + band * i + band / 2; };
    var every = Math.ceil(labels.length / Math.max(2, Math.floor(iw / 56)));
    /* showValues: il valore sopra ogni barra, col format del grafico (richiesta 664). Si vedono se il più largo sta nello spazio della sua barra
       (il passo fra due barre vicine meno 4 px di respiro; con una serie sola la fascia della categoria meno 4 px): se no nessuno, e i valori vanno in una tabella accanto */
    var vr = useRef(null), vws = useState(null), vkey = sv ? labels.length + '|' + series.map(function (s) { return s.data.map(function (v) { return v == null ? '' : fmt(v); }).join(','); }).join(';') : '';
    var vw = !sv ? 0 : vws[0] && vws[0].k === vkey ? vws[0].w : Math.max.apply(null, [0].concat(vals.map(function (v) { return String(fmt(v)).length * 6.5; })));
    var vroom = (series.length > 1 ? bw + 2 : band) - 4, vfit = vw <= vroom;
    React.useLayoutEffect(function () { var g = vr.current; if (!g) return; var w = 0; try { [].forEach.call(g.querySelectorAll('text'), function (t) { w = Math.max(w, t.getBBox().width); }); } catch (e) { return; /* jsdom non ha getBBox: resta la stima */ } if (w && (!vws[0] || vws[0].k !== vkey || Math.abs(vws[0].w - w) > .5)) vws[1]({ k: vkey, w: w }); });
    var vfr = useState(0); /* i font arrivati dopo la prima misura, anche dopo che fonts.ready è risolto: si rimisura (revisione del lotto 0690, R2) */
    useEffect(function () { var on = true, ff = document.fonts; if (!sv || !ff) return undefined; var su = function () { if (on) vfr[1](function (n) { return n + 1; }); }; if (ff.ready) ff.ready.then(su); if (ff.addEventListener) ff.addEventListener('loadingdone', su); return function () { on = false; if (ff.removeEventListener) ff.removeEventListener('loadingdone', su); }; }, [sv]);
    return h('div', { className: 'zr-chart', ref: ref },
      series.length > 1 ? h(Legend, { items: series }) : null,
      h('div', { className: 'zr-chart-plot' },
        h('svg', { width: W, height: H, role: 'img', 'aria-label': p.ariaLabel || 'Grafico a barre', onMouseLeave: function () { setTip(null); } },
          series.some(function (s, k) { return (s.color || k + 1) === 1; }) ? h('defs', null, h('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, h('stop', { offset: 0, className: 'zr-grad-bar-top' }), h('stop', { offset: 1, className: 'zr-grad-bar-bottom' }))) : null, /* le barre della serie 1 sfumano da chart-1 a chart-bar-bottom (richiesta 543) */
          h(Axes, { iw: iw, ih: ih, scale: sc, fmt: fmt, labels: labels, xAt: xAt, every: every, l: L, t: T, onY: yws[1] }),
          labels.map(function (l, i) {
            var x0 = xAt(i) - gw / 2;
            return h('g', { key: i, className: cx('zr-bar-group', tip && tip.i !== i && 'is-dim'),
              onMouseEnter: function () { setTip({ i: i, x: Math.min(xAt(i) + gw / 2 + 8, W - 170), y: 8, title: l, rows: series.map(function (s, k) { return { name: s.name, color: s.color || k + 1, value: s.data[i] == null ? '—' : fmt(s.data[i]) }; }) }); } },
              h('rect', { x: xAt(i) - band / 2, y: PAD.t, width: band, height: ih + T - PAD.t, fill: 'transparent' }), /* anche sopra la barra più alta, dove sta il suo valore (revisione del lotto 0690, R4) */
              series.map(function (s, k) { var v = s.data[i], bh = Math.max(1, ih * v / max); return v == null ? null : h('path', { key: k, d: barPath(x0 + k * (bw + 2), T + ih - bh, bw, bh), className: 'zr-fill-chart-' + (s.color || k + 1), style: (s.color || k + 1) === 1 ? { fill: 'url(#' + gid + ')' } : undefined }); }));
          }),
          sv ? h('g', { ref: vr, className: 'zr-bar-values', visibility: vfit ? undefined : 'hidden', 'aria-hidden': 'true' }, labels.map(function (l, i) { /* i valori: il nome del grafico non li dice, li dà il tooltip o una tabella */
            var x0 = xAt(i) - gw / 2;
            return series.map(function (s, k) { var v = s.data[i]; return v == null ? null : h('text', { key: i + '-' + k, x: (x0 + k * (bw + 2) + bw / 2).toFixed(1), y: (T + ih - Math.max(1, ih * v / max) - 4).toFixed(1), textAnchor: 'middle', className: cx('zr-chart-bar-value', tip && tip.i !== i && 'is-dim') }, fmt(v)); });
          })) : null),
        h(ChartTooltip, { data: tip })));
  }

export { BarChart };
