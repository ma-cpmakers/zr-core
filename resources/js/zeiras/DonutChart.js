// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È DonutChart di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { fmtNum } from './interni/fmtNum';
import { amountParts } from './interni/amountParts';
import { breakMoney } from './interni/breakMoney';
import '../../css/zeiras/LineChart.css';

  function DonutChart(p) {
    var data = p.data || [], fmt = p.format || fmtNum;
    var total = data.reduce(function (a, d) { return a + d.value; }, 0) || 1;
    var ho = useState(null), hover = ho[0], setHover = ho[1];
    var R = 70, r = 48, C = 80, a0 = -Math.PI / 2, gap = 0.025;
    function arc(s, e) {
      var p1 = [C + R * Math.cos(s), C + R * Math.sin(s)], p2 = [C + R * Math.cos(e), C + R * Math.sin(e)], p3 = [C + r * Math.cos(e), C + r * Math.sin(e)], p4 = [C + r * Math.cos(s), C + r * Math.sin(s)], lg = e - s > Math.PI ? 1 : 0;
      return 'M' + p1 + 'A' + R + ' ' + R + ' 0 ' + lg + ' 1 ' + p2 + 'L' + p3 + 'A' + r + ' ' + r + ' 0 ' + lg + ' 0 ' + p4 + 'Z';
    }
    var cur = a0;
    var focus = hover != null ? data[hover] : null;
    /* la cifra al centro sta nel buco (richiesta 590): su una riga finché basta rimpicciolirla fino al corpo del testo, poi numero e valuta su due righe */
    var mid = String(focus ? Math.round(focus.value / total * 100) + '%' : (p.centerValue || fmt(total))), tx = useRef(null), fs = useState(null), fit = fs[0] && fs[0].t === mid ? fs[0] : null, q2 = fit && fit.two ? amountParts(mid) : null;
    React.useLayoutEffect(function () {
      var el = tx.current, alive = true; if (!el || !el.getComputedTextLength) return;
      /* si misura sempre la cifra intera a grandezza piena, su una copia: una misura presa prima del font non decide per quelle dopo */
      var mis = function () {
        if (!alive || !el.parentNode) return; var q = amountParts(mid), c = el.cloneNode(false); c.removeAttribute('style'); c.setAttribute('visibility', 'hidden'); el.parentNode.appendChild(c);
        var lar = function (t) { c.textContent = t; return c.getComputedTextLength(); }, full = parseFloat(getComputedStyle(c).fontSize) || 20, w = lar(mid), size = Math.max(/\d/.test(mid) ? 0 : 14, Math.floor(full * 880 / w) / 10), two = false;
        if (w && full * 88 / w < 14 && q) { two = true; size = Math.min(14, Math.floor(full * 880 / Math.max(lar(q[0] || q[1]), lar(q[0] ? q[1] + (q[2] ? ' ' + q[2] : '') : q[2]))) / 10); } /* due righe a 14 px, sopra la scritta; solo un numero che da solo non sta nel buco scende ancora */
        el.parentNode.removeChild(c); if (!w) return; var o2 = w <= 88 ? null : { t: mid, two: two, size: Math.min(full, size) };
        fs[1](function (o) { return !o2 || !o ? o2 : o.t === mid && o.two === two && o.size === o2.size ? o : o2; });
      };
      mis(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(mis);
      var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(function () { requestAnimationFrame(mis); }) : null; if (ro) ro.observe(el);
      return function () { alive = false; if (ro) ro.disconnect(); };
    }, [mid]);
    return h('div', { className: 'zr-donut' },
      h('svg', { width: 160, height: 160, viewBox: '0 0 160 160', role: 'img', 'aria-label': p.ariaLabel || 'Grafico ad anello' },
        data.map(function (d, i) {
          var ang = d.value / total * Math.PI * 2, s = cur + gap / 2, e = cur + ang - gap / 2; cur += ang;
          return h('path', { key: d.label, d: arc(s, Math.max(s + 0.001, e)), className: cx('zr-fill-chart-' + (d.color || (i < 5 ? i + 1 : 'other')), hover != null && hover !== i && 'is-dim'), onMouseEnter: function () { setHover(i); }, onMouseLeave: function () { setHover(null); } });
        }),
        h('text', { ref: tx, x: C, y: q2 ? C - 13 : C - 2, textAnchor: 'middle', className: 'zr-donut-value', style: fit ? { fontSize: fit.size + 'px' } : undefined }, !q2 ? mid : [h('tspan', { key: 'a', x: C }, q2[0] || q2[1]), ' ', h('tspan', { key: 'b', x: C, dy: '1em' }, q2[0] ? q2[1] + (q2[2] ? ' ' + q2[2] : '') : q2[2])]),
        h('text', { x: C, y: C + 16, textAnchor: 'middle', className: 'zr-axis' }, focus ? focus.label : (p.centerLabel || 'Totale'))),
      h('ul', { className: 'zr-legend is-list' }, data.map(function (d, i) {
        return h('li', { key: d.label, onMouseEnter: function () { setHover(i); }, onMouseLeave: function () { setHover(null); } },
          h('span', { className: 'zr-swatch zr-bg-chart-' + (d.color || (i < 5 ? i + 1 : 'other')) }), h('span', { className: 'zr-legend-name' }, d.label),
          h('strong', null, breakMoney(fmt(d.value))), h('span', { className: 'zr-legend-pct' }, Math.round(d.value / total * 100) + '%'));
      })));
  }

export { DonutChart };
