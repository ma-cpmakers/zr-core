// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È Tabs di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { countParts } from './interni/SIDE_DLG';
import { Icon } from './Icon';
import { useId } from './AppShell';
import { Menu } from './Menu';

  /* le schede non scorrono mai di lato (richiesta 344, Luciano 23/11: sostituisce lo scorrimento della 204): se entrano nella larghezza che hanno restano schede;
     se no la fila diventa un pulsante con la scheda scelta e il suo contatore, che apre l'elenco delle altre come un Menu. Il blocco è largo quanto la fila
     (al più quanto il contenitore, e si stringe in una riga flessibile) e si misura a ogni cambio di larghezza, di voci e di nomi */
  function Tabs(p) {
    var items = p.items || [];
    var ctrl = p.value !== undefined;
    var st = useState(p.defaultValue || (items[0] && (items[0].value || items[0]))), val = ctrl ? p.value : st[0];
    var vals = items.map(function (it) { return typeof it === 'string' ? it : it.value; });
    var stop = vals.indexOf(val) >= 0 ? val : vals[0]; /* una fermata sola del Tab: la linguetta scelta (richieste 151 e 69) */
    function pick(v) { if (!ctrl) st[1](v); if (p.onChange) p.onChange(v); }
    /* con href su ogni voce le linguette sono link di navigazione (richiesta 648): un <nav> di <a>, la voce scelta con aria-current="page", Tab da un link all'altro, niente frecce né pannelli; stesso aspetto */
    var links = items.length > 0 && items.every(function (it) { return typeof it !== 'string' && it.href; });
    function follow(v, e) { if (!ctrl) st[1](v); if (p.onChange) p.onChange(v, e); } /* onChange(value, event): con event.preventDefault() la navigazione resta al modulo */
    var ref = useRef(null), box = useRef(null), btn = useRef(null), back = useRef(false), from = useRef('first');
    var ws = useState(null), wide = ws[0], setWide = ws[1]; /* la larghezza delle voci, in px con le frazioni: col menu il blocco la chiede, così torna schede appena c'è spazio */
    var bid = useId('tabs');
    var fs = useState(true), fits = fs[0], setFits = fs[1];
    var ms = useState(false), open = ms[0], setOpen = ms[1];
    var sig = vals.join('\u0001') + '\u0002' + items.map(function (it) { return typeof it === 'string' ? '' : String(it.label) + (it.count != null ? it.count : ''); }).join('\u0001');
    React.useLayoutEffect(function () {
      var l = ref.current, w = box.current; if (!l || !w) return;
      function fit() {
        var b = l.children, cs = getComputedStyle(l); if (!b.length) return;
        /* la larghezza delle voci, non quella della fila: dove il contenitore allarga i figli la fila è più larga di quanto le serve */
        var r0 = b[0].getBoundingClientRect(), r1 = b[b.length - 1].getBoundingClientRect();
        var t = Math.max(r0.right, r1.right) - Math.min(r0.left, r1.left) + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
        var f = t <= w.getBoundingClientRect().width + 0.5;
        if (!f && w.closest('.zr-filterbar.is-one-row > .zr-filter-views')) return; /* nella riga unica della FilterBar prima del menu viene la seconda riga: la decide la barra, e qui si rimisura (richiesta 598) */
        setWide(t);
        setFits(function (was) { if (was !== f && w.contains(document.activeElement)) back.current = true; return f; }); /* il fuoco che era dentro passa al nuovo comando */
        if (f) setOpen(false);
      }
      fit();
      var ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
      if (ro) { ro.observe(w); ro.observe(l); }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (ref.current) fit(); });
      return function () { if (ro) ro.disconnect(); };
    }, [sig]);
    React.useEffect(function () {
      if (!back.current) return; back.current = false;
      var t = fits ? ref.current && (links ? ref.current.querySelector('a[aria-current="page"]') || ref.current.querySelector('a') : ref.current.querySelector('[role="tab"][tabindex="0"]')) : btn.current; if (t) t.focus();
    }, [fits]);
    React.useEffect(function () { /* il menu apre sulla scheda scelta (o sull'ultima, con ↑), non sulla prima */
      if (!open || !box.current) return;
      var all = box.current.querySelectorAll('.zr-menu [role="menuitemradio"]'), t = from.current === 'last' ? all[all.length - 1] : box.current.querySelector('.zr-menu [aria-checked="true"]');
      if (t) t.focus();
    }, [open]);
    function keys(e) {
      var i = vals.indexOf(e.target.getAttribute('data-value')); if (i < 0 || e.altKey || e.ctrlKey || e.metaKey) return; /* Alt+← resta «indietro» del browser */
      var n = e.key === 'ArrowRight' ? (i + 1) % vals.length : e.key === 'ArrowLeft' ? (i + vals.length - 1) % vals.length : e.key === 'Home' ? 0 : e.key === 'End' ? vals.length - 1 : -1;
      if (n < 0) return;
      e.preventDefault(); if (vals[n] !== val) pick(vals[n]);
      var b = e.currentTarget.querySelectorAll('[role="tab"]')[n]; if (b) b.focus();
    }
    var seg = cx('zr-seg', p.variant === 'underline' && 'is-underline', p.size === 'sm' && 'is-sm');
    /* la fila delle schede c'è sempre: col menu resta nascosta e serve a misurare, e i pannelli tengono il nome dalla loro scheda (aria-labelledby) */
    var list = links ? h('nav', { className: cx(seg, !fits && 'is-measure'), ref: ref, 'aria-label': p['aria-label'], 'aria-labelledby': p['aria-labelledby'], 'aria-hidden': fits ? undefined : 'true' },
      items.map(function (it) {
        var v = it.value;
        return h('a', { key: v, href: it.href, 'data-value': v, 'aria-current': v === val ? 'page' : undefined, tabIndex: fits ? undefined : -1, className: cx('zr-seg-item', v === val && 'is-active'),
          onClick: function (e) { if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; follow(v, e); } }, /* Ctrl/Cmd+clic, Maiusc+clic e il tasto centrale restano del browser e non cambiano la scelta */
          it.icon ? h(Icon, { name: it.icon, size: 16 }) : null, it.label, it.count != null ? countParts(it.count, 'zr-seg-count', it.countLabel) : null);
      }))
      : h('div', { className: cx(seg, !fits && 'is-measure'), ref: ref, role: 'tablist', 'aria-label': p['aria-label'], 'aria-labelledby': p['aria-labelledby'], 'aria-hidden': fits ? undefined : 'true', onKeyDown: keys },
      items.map(function (it) {
        var v = typeof it === 'string' ? it : it.value, l = typeof it === 'string' ? it : it.label;
        return h('button', { key: v, type: 'button', role: 'tab', 'data-value': v, 'aria-selected': v === val, 'aria-controls': it.panelId, id: it.panelId ? it.panelId + '-tab' : undefined, tabIndex: fits && v === stop ? 0 : -1, className: cx('zr-seg-item', v === val && 'is-active'),
          onClick: function () { pick(v); } }, it.icon ? h(Icon, { name: it.icon, size: 16 }) : null, l, it.count != null ? countParts(it.count, 'zr-seg-count', it.countLabel) : null);
      }));
    var root = { className: cx('zr-tabs-fit', !fits && 'is-menu', p.className), ref: box, style: !fits && wide != null ? { width: wide } : undefined };
    if (fits) return h('div', root, list);
    var lby = p['aria-labelledby'], ext = lby && typeof document !== 'undefined' ? lby.split(/\s+/).map(function (i) { var e = document.getElementById(i); return e ? e.textContent : ''; }).join(' ').trim() : '';
    var cur = items[vals.indexOf(val)], none = cur === undefined;
    var one = none ? { label: p['aria-label'] || ext || '' } : typeof cur === 'string' ? { value: cur, label: cur } : cur;
    /* il nome del pulsante: «<elenco>: <scheda>, <contatore>»; quello che si vede è «<scheda> · <contatore> ▾»; senza scelta, il nome dell'elenco e nessuna voce segnata, come le linguette */
    return h('div', root, list,
      h('div', { className: cx(seg, 'zr-seg-menubox') },
        h('button', { ref: btn, id: bid, type: 'button', className: cx('zr-seg-item', !none && 'is-active', 'zr-seg-menu'), 'aria-haspopup': 'menu', 'aria-labelledby': lby ? lby + ' ' + bid : undefined, 'aria-expanded': open, 'aria-controls': open ? undefined : one.panelId,
          onClick: function () { from.current = 'first'; setOpen(!open); },
          onKeyDown: function (e) { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !e.altKey) { e.preventDefault(); from.current = e.key === 'ArrowUp' ? 'last' : 'first'; setOpen(true); } } },
          p['aria-label'] && !none ? h('span', { className: 'zr-visually-hidden' }, p['aria-label'] + ': ') : null,
          one.icon ? h(Icon, { name: one.icon, size: 16 }) : null, h('span', { className: 'zr-seg-menu-label' }, one.label),
          one.count != null ? [h('span', { key: 'cs', className: 'zr-visually-hidden' }, ', ' + (one.countLabel || one.count)), h('span', { key: 'cn', className: 'zr-seg-count', 'aria-hidden': true }, '· ' + one.count)] : null,
          h(Icon, { name: 'chevronDown', size: 16, className: 'zr-seg-chev' }))),
      open ? h(Menu, { anchor: btn.current, label: p['aria-label'] || ext || undefined, onClose: function () { setOpen(false); },
        items: items.map(function (it) {
          var v = typeof it === 'string' ? it : it.value, l = typeof it === 'string' ? it : it.label;
          return { label: it.count != null ? [l, h('span', { key: 'cs', className: 'zr-visually-hidden' }, ', ' + (it.countLabel || it.count)), h('span', { key: 'cn', className: 'zr-seg-count', 'aria-hidden': true }, ' · ' + it.count)] : l, checked: v === val, onClick: links ? function () { var ev = { defaultPrevented: false, preventDefault: function () { this.defaultPrevented = true; } }; follow(v, ev); if (!ev.defaultPrevented) window.location.assign(it.href); } /* coi link la voce del menu va all'indirizzo, anche quella scelta, salvo preventDefault del modulo (richiesta 648) */ : function () { if (v !== val) pick(v); } };
        }) }) : null);
  }

export { Tabs };
