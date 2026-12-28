// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È BarChart di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useState } from './interni/useState';
import { cx } from './interni/cx';
import { useId } from './interni/uid';
import { Axes, ChartTooltip, Legend, PAD, niceMax, useWidth } from './interni/niceMax';
import { compact } from './interni/compact';
import { barPath } from './interni/barPath';
import '../../css/zeiras/LineChart.css';

  function BarChart(p) {
    var wr = useWidth(), ref = wr[0], W = wr[1], H = p.height || 240, gid = useId('zr-grad'); /* l'id della sfumatura delle barre, uno per grafico (richiesta 543) */
    var tt = useState(null), tip = tt[0], setTip = tt[1];
    var series = p.series || [], labels = p.labels || [];
    var fmt = p.format || compact;
    var max = niceMax(Math.max.apply(null, series.reduce(function (a, s) { return a.concat(s.data.filter(function (v) { return v != null; })); }, [1])));
    var ticks = [0, .25, .5, .75, 1].map(function (t) { return max * t; }), yk = ticks.map(function (v) { return fmt(v); }).join('\n'), yws = useState(null);
    var yw = yws[0] && yws[0].key === yk ? yws[0].w : Math.max.apply(null, ticks.map(function (v) { return String(fmt(v)).length * 7; })), L = Math.max(PAD.l, Math.ceil(yw) + 8); /* il margine sinistro largo quanto la tacca più larga, come nel LineChart: un importo si legge intero (richiesta 590) */
    var iw = Math.max(24, W - L - PAD.r), ih = H - PAD.t - PAD.b;
    var band = iw / labels.length, gw = Math.min(band * 0.7, series.length * 28), bw = (gw - (series.length - 1) * 2) / series.length;
    var xAt = function (i) { return L + band * i + band / 2; };
    var every = Math.ceil(labels.length / Math.max(2, Math.floor(iw / 56)));
    return h('div', { className: 'zr-chart', ref: ref },
      series.length > 1 ? h(Legend, { items: series }) : null,
      h('div', { className: 'zr-chart-plot' },
        h('svg', { width: W, height: H, role: 'img', 'aria-label': p.ariaLabel || 'Grafico a barre', onMouseLeave: function () { setTip(null); } },
          series.some(function (s, k) { return (s.color || k + 1) === 1; }) ? h('defs', null, h('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, h('stop', { offset: 0, className: 'zr-grad-bar-top' }), h('stop', { offset: 1, className: 'zr-grad-bar-bottom' }))) : null, /* le barre della serie 1 sfumano da chart-1 a chart-bar-bottom (richiesta 543) */
          h(Axes, { iw: iw, ih: ih, scale: { lo: 0, hi: max, ticks: ticks }, fmt: fmt, labels: labels, xAt: xAt, every: every, l: L, onY: yws[1] }),
          labels.map(function (l, i) {
            var x0 = xAt(i) - gw / 2;
            return h('g', { key: i, className: cx('zr-bar-group', tip && tip.i !== i && 'is-dim'),
              onMouseEnter: function () { setTip({ i: i, x: Math.min(xAt(i) + gw / 2 + 8, W - 170), y: 8, title: l, rows: series.map(function (s, k) { return { name: s.name, color: s.color || k + 1, value: s.data[i] == null ? '—' : fmt(s.data[i]) }; }) }); } },
              h('rect', { x: xAt(i) - band / 2, y: PAD.t, width: band, height: ih, fill: 'transparent' }),
              series.map(function (s, k) { var v = s.data[i], bh = Math.max(1, ih * v / max); return v == null ? null : h('path', { key: k, d: barPath(x0 + k * (bw + 2), PAD.t + ih - bh, bw, bh), className: 'zr-fill-chart-' + (s.color || k + 1), style: (s.color || k + 1) === 1 ? { fill: 'url(#' + gid + ')' } : undefined }); }));
          })),
        h(ChartTooltip, { data: tip })));
  }

export { BarChart };
