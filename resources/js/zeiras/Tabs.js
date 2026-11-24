// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È Tabs di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { countParts } from './interni/countParts';
import { Icon } from './Icon';
import { Menu } from './Menu';

  /* le schede non scorrono mai di lato (richiesta 344, Luciano 23/11: sostituisce lo scorrimento della 204): se entrano nella larghezza che hanno restano schede;
     se no la fila diventa un pulsante con la scheda scelta e il suo contatore, che apre l'elenco delle altre come un Menu. Si misura lo spazio vero a ogni cambio di larghezza e di voci */
  function Tabs(p) {
    var items = p.items || [];
    var ctrl = p.value !== undefined;
    var st = useState(p.defaultValue || (items[0] && (items[0].value || items[0]))), val = ctrl ? p.value : st[0];
    var vals = items.map(function (it) { return typeof it === 'string' ? it : it.value; });
    var stop = vals.indexOf(val) >= 0 ? val : vals[0]; /* una fermata sola del Tab: la linguetta scelta (richieste 151 e 69) */
    function pick(v) { if (!ctrl) st[1](v); if (p.onChange) p.onChange(v); }
    var ref = useRef(null), box = useRef(null), btn = useRef(null);
    var fs = useState(true), fits = fs[0], setFits = fs[1];
    var ms = useState(false), open = ms[0], setOpen = ms[1];
    var sig = vals.join('\u0001') + '\u0002' + items.map(function (it) { return typeof it === 'string' ? '' : String(it.label) + (it.count != null ? it.count : ''); }).join('\u0001');
    React.useLayoutEffect(function () {
      var l = ref.current, w = box.current; if (!l || !w) return;
      function fit() { var f = l.scrollWidth <= w.clientWidth + 0.5; setFits(f); if (f) setOpen(false); }
      fit();
      var ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
      if (ro) { ro.observe(w); ro.observe(l); }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      return function () { if (ro) ro.disconnect(); };
    }, [sig]);
    function keys(e) {
      var i = vals.indexOf(e.target.getAttribute('data-value')); if (i < 0 || e.altKey || e.ctrlKey || e.metaKey) return; /* Alt+← resta «indietro» del browser */
      var n = e.key === 'ArrowRight' ? (i + 1) % vals.length : e.key === 'ArrowLeft' ? (i + vals.length - 1) % vals.length : e.key === 'Home' ? 0 : e.key === 'End' ? vals.length - 1 : -1;
      if (n < 0) return;
      e.preventDefault(); if (vals[n] !== val) pick(vals[n]);
      var b = e.currentTarget.querySelectorAll('[role="tab"]')[n]; if (b) b.focus();
    }
    var seg = cx('zr-seg', p.variant === 'underline' && 'is-underline', p.size === 'sm' && 'is-sm', p.className);
    /* la fila delle schede c'è sempre: col menu resta nascosta e serve a misurare, e i pannelli tengono il nome dalla loro scheda (aria-labelledby) */
    var list = h('div', { className: cx(seg, !fits && 'is-measure'), ref: ref, role: 'tablist', 'aria-label': p['aria-label'], 'aria-hidden': fits ? undefined : 'true', onKeyDown: keys },
      items.map(function (it) {
        var v = typeof it === 'string' ? it : it.value, l = typeof it === 'string' ? it : it.label;
        return h('button', { key: v, type: 'button', role: 'tab', 'data-value': v, 'aria-selected': v === val, 'aria-controls': it.panelId, id: it.panelId ? it.panelId + '-tab' : undefined, tabIndex: fits && v === stop ? 0 : -1, className: cx('zr-seg-item', v === val && 'is-active'),
          onClick: function () { pick(v); } }, it.icon ? h(Icon, { name: it.icon, size: 16 }) : null, l, it.count != null ? countParts(it.count, 'zr-seg-count', it.countLabel) : null);
      }));
    if (fits) return h('div', { className: 'zr-tabs-fit', ref: box }, list);
    var cur = items[vals.indexOf(stop)], one = typeof cur === 'string' ? { label: cur } : cur || {};
    /* il nome del pulsante: «<elenco>: <scheda>, <contatore>»; quello che si vede è «<scheda> · <contatore> ▾» */
    return h('div', { className: 'zr-tabs-fit is-menu', ref: box }, list,
      h('div', { className: seg },
        h('button', { ref: btn, type: 'button', className: 'zr-seg-item is-active zr-seg-menu', 'aria-haspopup': 'menu', 'aria-expanded': open,
          onClick: function () { setOpen(!open); },
          onKeyDown: function (e) { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !e.altKey) { e.preventDefault(); setOpen(true); } } },
          p['aria-label'] ? h('span', { className: 'zr-visually-hidden' }, p['aria-label'] + ': ') : null,
          one.icon ? h(Icon, { name: one.icon, size: 16 }) : null, one.label,
          one.count != null ? [h('span', { key: 'cs', className: 'zr-visually-hidden' }, ', ' + (one.countLabel || one.count)), h('span', { key: 'cn', className: 'zr-seg-count', 'aria-hidden': true }, '· ' + one.count)] : null,
          h(Icon, { name: 'chevronDown', size: 16, className: 'zr-seg-chev' }))),
      open ? h(Menu, { anchor: btn.current, label: p['aria-label'], onClose: function () { setOpen(false); },
        items: items.map(function (it) {
          var v = typeof it === 'string' ? it : it.value, l = typeof it === 'string' ? it : it.label;
          return { label: it.count != null ? [l, h('span', { key: 'cs', className: 'zr-visually-hidden' }, ', ' + (it.countLabel || it.count)), h('span', { key: 'cn', className: 'zr-seg-count', 'aria-hidden': true }, ' · ' + it.count)] : l, checked: v === val, onClick: function () { if (v !== val) pick(v); } };
        }) }) : null);
  }

export { Tabs };
