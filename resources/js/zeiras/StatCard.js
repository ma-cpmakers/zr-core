// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È StatCard di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { Sparkline } from './Sparkline';
import { statGridContext } from './interni/statGridCtx';
import { amountParts } from './interni/amountParts';
import { fitAmount } from './interni/charsWidth';
import '../../css/zeiras/StatCard.css';

  var statCardUid = 0;
  function StatCard(p) {
    var up = p.delta > 0, good = p.invert ? !up : up, inGrid = React.useContext(statGridContext());
    var idRef = useRef(null), act = p.href != null || !!p.onClick;
    if (act && !idRef.current) { statCardUid += 1; idRef.current = 'zr-stat-' + statCardUid; }
    var lid = idRef.current && idRef.current + '-l', vid = idRef.current && idRef.current + '-v';
    /* con href o onClick tutta la tessera è il comando (richiesta 533): il comando è l'etichetta, il suo ::after copre la tessera; il nome letto è etichetta e valore */
    var label = act ? h(p.href != null ? 'a' : 'button', { key: 'l', id: lid, className: 'zr-stat-label zr-stat-cmd', type: p.href != null ? undefined : 'button', href: p.href, onClick: p.onClick, 'aria-labelledby': lid + ' ' + vid }, p.label)
      : h('span', { key: 'l', className: 'zr-stat-label' }, p.label);
    var top = [label, p.icon ? h('span', { key: 'i', className: 'zr-stat-icon' }, h(Icon, { name: p.icon, size: 16 })) : null];
    var txt = typeof p.value === 'string' || typeof p.value === 'number' ? String(p.value) : null, parts = txt != null && amountParts(txt);
    var tv = inGrid && txt != null && !parts ? txt : undefined; /* nella griglia un valore che non è un importo sta su una riga: il testo intero nel title */
    var val = useRef(null), ws = useState(false), wrap = ws[0] && !!parts;
    React.useLayoutEffect(function () {
      var el = val.current; if (!parts || !el) return;
      var alive = true, raf = 0, w = '', row = el.parentNode, lab = el.closest('.zr-stat').querySelector('.zr-stat-label');
      function mis() { return row.clientWidth + 'x' + lab.offsetHeight; } /* l'etichetta dice che il testo si è ingrandito */
      function fit() { if (!alive) return; w = mis(); if (row.clientWidth) ws[1](fitAmount(el)); }
      fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(function () { if (mis() !== w) { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); } }) : null;
      if (ro) { ro.observe(row); ro.observe(lab); }
      return function () { alive = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); };
    }, [txt, wrap, inGrid, !!p.compact, !!p.trend]);
    var rest = [
      h('div', { key: 'r', className: 'zr-stat-row' },
        h('strong', { ref: val, id: vid || undefined, className: cx('zr-stat-value', parts && 'is-amount', wrap && 'is-wrap'), title: tv }, !wrap ? p.value : [ /* a capo solo fra numero e valuta, anche se il modulo li ha uniti con lo spazio di Intl */
          parts[0] ? h('span', { key: 'a' }, parts[0]) : null, parts[0] ? ' ' : null, h('span', { key: 'n' }, parts[1]), parts[2] ? ' ' : null, parts[2] ? h('span', { key: 'b' }, parts[2]) : null]),
        p.trend ? h(Sparkline, { data: p.trend }) : null),
      p.subtitle ? h('div', { key: 's', className: 'zr-stat-sub' }, p.subtitle) : null,
      /* il piede c'è sempre, alto almeno 16 px anche vuoto: in una fila le tessere sono alte uguali e le cifre alla stessa altezza (richiesta 533) */
      h('div', { key: 'f', className: 'zr-stat-foot' }, p.delta != null ? [
        h('span', { key: 'd', className: cx('zr-delta', p.delta === 0 ? 'is-flat' : good ? 'is-good' : 'is-bad') }, h(Icon, { name: up ? 'trendUp' : 'trendDown', size: 14 }), (up ? '+' : '') + String(p.delta).replace('.', ',') + '%'),
        h('span', { key: 't' }, p.deltaLabel || 'vs periodo precedente')] : null)];
    var cls = cx('zr-stat', parts && 'has-amount', p.compact && 'is-compact', act && 'is-action', p.className);
    if (inGrid) return h('div', { className: cls }, h('dt', { className: 'zr-stat-top' }, top), h('dd', { className: 'zr-stat-dd' }, rest));
    return h('div', { className: cls }, h('div', { className: 'zr-stat-top' }, top), rest);
  }

export { StatCard };
