// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È LineChart di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useState } from './interni/useState';
import { cx } from './interni/cx';
import { useId } from './AppShell';
import { Axes, ChartTooltip, Legend, PAD, useWidth } from './interni/niceMax';
import { PADM, yScale } from './interni/niceStep';
import { compact } from './interni/compact';

  function LineChart(p) {
    var mini = !!p.mini, P = mini ? PADM : PAD;
    var wr = useWidth(mini ? 24 : 0), ref = wr[0], W = wr[1], H = p.height || (mini ? 60 : 240);
    var tt = useState(null), tip = tt[0], setTip = tt[1];
    var ds = useState(''), desc = ds[0], did = useId('zr-chart-desc');
    var series = p.series || [], labels = p.labels || [];
    var fmt = p.format || compact;
    var ih = H - P.t - P.b;
    var vals = series.reduce(function (a, s) { return a.concat(s.data.filter(function (v) { return v != null; })); }, []);
    /* mini: da zero (o dal minimo, se sotto zero) al massimo vero, senza tacche da arrotondare: il riquadro è tutto per la linea (richiesta 430) */
    var sc = mini ? (function () { var lo = Math.min.apply(null, vals.concat([0])), hi = Math.max.apply(null, vals.concat([0])); /* lo zero sempre dentro: l'area si chiude lì (revisione del lotto 0566, R1) */ return { lo: lo, hi: hi > lo ? hi : lo + 1 }; })()
      : yScale(vals, Math.max(2, Math.min(6, Math.floor(ih / 28)))); /* al più 6 intervalli, e almeno 28 px fra due tacche */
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
              p.area && k === 0 && tratti.length ? h('path', { d: tratti.map(function (t) { return dOf(t) + ' L' + xAt(t[t.length - 1]) + ' ' + base + ' L' + xAt(t[0]) + ' ' + base + 'Z'; }).join(' '), className: 'zr-area zr-fill-chart-' + c }) : null,
              h('path', { d: d, className: cx('zr-line', 'zr-stroke-chart-' + c, s.dashed && 'is-dashed') }),
              tratti.map(function (t) { var i = t[0]; return t.length === 1 && (i > 0 && s.data[i - 1] == null || i < labels.length - 1 && s.data[i + 1] == null) ? h('circle', { key: i, cx: xAt(i).toFixed(1), cy: yAt(s.data[i]).toFixed(1), r: 2.5, className: 'zr-fill-chart-' + c }) : null; }), /* un punto fra due dati che mancano: senza un tratto non si vedrebbe */
              mk != null && s.data[mk] != null && !(tip && tip.i === mk) ? h('circle', { cx: xAt(mk).toFixed(1), cy: yAt(s.data[mk]).toFixed(1), r: 4.5, className: 'zr-dot zr-mark zr-fill-chart-' + c }) : null, /* il punto di oggi (richiesta 430) */
              tip && tv != null ? h('circle', { cx: xAt(tip.i), cy: yAt(tv), r: 4.5, className: 'zr-dot zr-fill-chart-' + c }) : null);
          })),
        desc && !mini ? h('span', { id: did, hidden: true }, desc) : null,
        h(ChartTooltip, { data: tip })));
  }

export { LineChart };
