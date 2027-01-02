// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È StatusBar di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { useEffect } from './interni/useEffect';
import { useCompLabels } from './interni/useCompLabels';
import { onTip, statusInFlow } from './interni/statusInFlow';
import { STATUS_BAR_LABELS } from './STATUS_BAR_LABELS';

  var STATUS_BAR_TEXTS = { it: STATUS_BAR_LABELS,
    en: { more: 'More', moreName: 'More: {n} notes', moreNameOne: 'More: 1 note' },
    es: { more: 'Más', moreName: 'Más: {n} notas', moreNameOne: 'Más: 1 nota' } };
  function StatusBar(p) {
    var L = useCompLabels(STATUS_BAR_TEXTS, p.labels), ref = useRef(null), fw = useState(false), ns = useState(false), narrow = ns[0], at = p.foldAt || 560, need = useRef(0), txt = useRef(null);
    /* si piega sotto `foldAt` e quando le note non ci stanno (testo al 200%, note lunghe): `need` è la larghezza che le note chiedono, misurata
       a barra distesa; piegata non si misura, e si distende quando la barra torna larga quanto basta (niente altalena). Quando il testo
       delle note cambia (anche dentro un elemento) la barra piegata si distende, si rimisura e se serve si ripiega, prima di disegnare */
    function notesText(el) { return Array.prototype.map.call(el.querySelectorAll('.zr-statusbar-note'), function (n) { return n.textContent; }).join('|'); }
    function measure() {
      var el = ref.current; if (!el) return;
      var t = notesText(el), folded = el.classList.contains('is-folded');
      if (t !== txt.current) { txt.current = t; if (folded) { need.current = 0; ns[1](false); return; } }
      fw[1](statusInFlow());
      var w = el.clientWidth; if (!folded) need.current = el.scrollWidth;
      ns[1](w > 0 && (w <= at || need.current > w + 1)); /* un pixel di arrotondamento non piega */
    }
    var kids = React.Children.toArray(p.children);
    /* a ogni disegno si legge solo il testo delle note (textContent non chiede il layout) e si misura solo se cambiano il testo, la piega o
       `foldAt`: clientWidth e scrollWidth a ogni disegno ricalcolavano il layout di tutta la pagina (richiesta 647, una board con 1.000 schede:
       548 ms su 1.300). Il resto, la barra che cambia misura, lo dice il ResizeObserver */
    var seen = useRef(null);
    React.useLayoutEffect(function () {
      var el = ref.current; if (!el) return;
      var k = notesText(el) + '\u0000' + el.classList.contains('is-folded') + '\u0000' + at;
      if (k === seen.current) return; seen.current = k; measure();
    });
    React.useLayoutEffect(function () {
      var el = ref.current; if (!el) return;
      var f = measure;
      if (typeof ResizeObserver === 'undefined') return;
      var raf = 0, ro = new ResizeObserver(function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(f); }); /* lo stato nel fotogramma dopo: niente «ResizeObserver loop» */
      ro.observe(el);
      return function () { ro.disconnect(); cancelAnimationFrame(raf); };
    }, [at]);
    var notes = kids.filter(function (x) { return x != null && x !== false && x !== ''; })
      .map(function (x, i) { return h('span', { key: 'n' + i, className: 'zr-statusbar-note' }, x); });
    var count = p.count != null && p.count !== false && p.count !== ''; /* il conto della pagina (richiesta 403): la prima nota, che non si piega in «Altro»; letto intero quando cambia, e da solo (aria-atomic sulla nota, non sulla barra) */
    if (count) notes.unshift(h('span', { key: 'count', className: 'zr-statusbar-note zr-statusbar-count', 'aria-atomic': 'true' }, p.count));
    if (p.end != null && p.end !== false && p.end !== '') notes.push(h('span', { key: 'end', className: 'zr-statusbar-note zr-statusbar-end' }, p.end));
    var fold = narrow && notes.length > 1, n = notes.length - 1, more = useRef(null);
    function key(e) { if (e.key === 'Escape' && more.current && more.current.open) { e.preventDefault(); e.stopPropagation(); more.current.open = false; var s = more.current.querySelector('summary'); if (s) s.focus(); } }
    useEffect(function () {
      if (!fold) return;
      function out(e) { var d = more.current; if (d && d.open && !onTip(e) && !d.contains(e.target)) d.open = false; }
      document.addEventListener('pointerdown', out);
      return function () { document.removeEventListener('pointerdown', out); };
    }, [fold]);
    return h('div', { ref: ref, role: 'status', 'aria-atomic': count ? 'false' : undefined, 'aria-label': p['aria-label'], className: cx('zr-statusbar', narrow && notes.length > 0 && 'is-folded', fw[0] && 'is-flow', p.className) },
      fold ? [notes[0], h('details', { key: 'more', ref: more, className: 'zr-statusbar-more', onKeyDown: key },
        h('summary', { 'aria-label': n === 1 ? L.moreNameOne : L.moreName.replace('{n}', n) }, L.more),
        h('div', { className: 'zr-statusbar-pop' }, notes.slice(1)))] : notes);
  }

export { StatusBar };
