// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È LineChart di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useState } from './interni/useState';
import { cx } from './interni/cx';
import { useId } from './AppShell';
import { Axes, ChartTooltip, Legend, PAD, useWidth } from './interni/niceMax';
import { yScale } from './interni/niceStep';
import { compact } from './interni/compact';

  function LineChart(p) {
    var wr = useWidth(), ref = wr[0], W = wr[1], H = p.height || 240;
    var tt = useState(null), tip = tt[0], setTip = tt[1];
    var ds = useState(''), desc = ds[0], did = useId('zr-chart-desc');
    var series = p.series || [], labels = p.labels || [];
    var fmt = p.format || compact;
    var iw = W - PAD.l - PAD.r, ih = H - PAD.t - PAD.b;
    var sc = yScale(series.reduce(function (a, s) { return a.concat(s.data.filter(function (v) { return v != null; })); }, []), Math.max(2, Math.min(6, Math.floor(ih / 28)))); /* al più 6 intervalli, e almeno 28 px fra due tacche */
    var xAt = function (i) { return PAD.l + (labels.length > 1 ? iw * i / (labels.length - 1) : iw / 2); };
    var yAt = function (v) { return PAD.t + ih * (1 - (v - sc.lo) / (sc.hi - sc.lo)); };
    var base = yAt(Math.max(sc.lo, 0)); /* l'area si chiude sullo zero, o sul fondo se l'asse parte da zero */
    function move(e) {
      var r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left;
      var i = Math.max(0, Math.min(labels.length - 1, Math.round((x - PAD.l) / iw * (labels.length - 1))));
      setTip({ i: i, x: Math.min(xAt(i) + 12, W - 170), y: 8, title: labels[i], rows: series.map(function (s, k) { return { name: s.name, color: s.color || k + 1, value: s.data[i] == null ? '—' : fmt(s.data[i]) }; }) });
    }
    return h('div', { className: 'zr-chart', ref: ref },
      series.length > 1 ? h(Legend, { items: series }) : null,
      h('div', { className: 'zr-chart-plot' },
        h('svg', { width: W, height: H, role: 'img', 'aria-label': p.ariaLabel || 'Grafico a linee', 'aria-describedby': desc ? did : undefined, onMouseMove: move, onMouseLeave: function () { setTip(null); } },
          h(Axes, { iw: iw, ih: ih, scale: sc, fmt: fmt, labels: labels, xAt: xAt, fit: true, onCut: ds[1] }),
          tip ? h('line', { x1: xAt(tip.i), x2: xAt(tip.i), y1: PAD.t, y2: PAD.t + ih, className: 'zr-crosshair' }) : null,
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
              p.area && k === 0 && tratti.length ? h('path', { d: tratti.map(function (t) { return dOf(t) + ' L' + xAt(t[t.length - 1]) + ' ' + base + ' L' + xAt(t[0]) + ' ' + base + 'Z'; }).join(' '), className: 'zr-area zr-fill-chart-' + c }) : null,
              h('path', { d: d, className: cx('zr-line', 'zr-stroke-chart-' + c, s.dashed && 'is-dashed') }),
              tratti.map(function (t) { var i = t[0]; return t.length === 1 && (i > 0 && s.data[i - 1] == null || i < labels.length - 1 && s.data[i + 1] == null) ? h('circle', { key: i, cx: xAt(i).toFixed(1), cy: yAt(s.data[i]).toFixed(1), r: 2.5, className: 'zr-fill-chart-' + c }) : null; }), /* un punto fra due dati che mancano: senza un tratto non si vedrebbe */
              tip && tv != null ? h('circle', { cx: xAt(tip.i), cy: yAt(tv), r: 4.5, className: 'zr-dot zr-fill-chart-' + c }) : null);
          })),
        desc ? h('span', { id: did, hidden: true }, desc) : null,
        h(ChartTooltip, { data: tip })));
  }

export { LineChart };
