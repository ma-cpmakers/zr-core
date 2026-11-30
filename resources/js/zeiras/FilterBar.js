// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È FilterBar di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { useId } from './AppShell';

  function FilterBar(p) {
    var id = useId('flt');
    /* il nome del campo e la frase d'aiuto legata li dà il modulo, nella sua lingua (richieste 173 e 19) */
    var search = p.search !== false ? h('label', { className: 'zr-input has-icon zr-filter-search' }, h(Icon, { name: 'search', size: 16 }),
      h('input', { type: 'search', placeholder: p.searchPlaceholder || 'Cerca…', 'aria-label': p.searchLabel || 'Cerca', 'aria-describedby': p.searchHint ? id + '-h' : undefined, value: p.query, onChange: p.onQuery ? function (e) { p.onQuery(e.target.value); } : undefined })) : null;
    /* views (richiesta 345): le schede dell'elenco (o le sottoviste di un oggetto) nella barra. Da oneRowFrom px di larghezza della barra (1192, 1352 per un oggetto di lavoro:
       il contenuto della pagina da 1240 e 1400 meno i 48 px di margine di .zr-main-body) schede, ricerca, filtri e azioni stanno su una riga sola, se ci stanno interi:
       la fila intera delle schede più ricerca, filtri e azioni alla loro larghezza; se no, e sotto la soglia, le schede sopra e il resto sotto. Si misura la barra, non la finestra */
    var bar = useRef(null), or = useState(false), oneRow = or[0], setOneRow = or[1], flips = useRef(0), cur = useRef(false), from = p.oneRowFrom != null ? p.oneRowFrom : 1192, hasViews = p.views != null && p.views !== false;
    /* la larghezza di ciò che sta in una fila: un Tabs con la sua fila intera di linguette (anche quando è un menu), il resto alla sua larghezza */
    function row(box, list) {
      var t = 0, n = 0;
      (function add(b) { for (var c = b.firstElementChild; c; c = c.nextElementSibling) {
        if (getComputedStyle(c).display === 'contents') { add(c); continue; }
        var tl = c.classList.contains('zr-tabs-fit') ? c.querySelector('[role="tablist"]') : null;
        t += (tl || c).getBoundingClientRect().width; n++; if (list) list.push(tl || c);
      } })(box);
      if (list) list.push(box); /* anche la fila: un pezzo nuovo che un filtro aggiunge da sé allarga gli strumenti e stringe le schede */
      return t + (parseFloat(getComputedStyle(box).columnGap) || 0) * Math.max(0, n - 1);
    }
    function decide(list) {
      var el = bar.current; if (!el || !el.firstElementChild) return null;
      var cs = getComputedStyle(el), w = el.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
      var need = row(el.firstElementChild, list) + row(el.lastElementChild, list) + (parseFloat(cs.getPropertyValue('--space-4')) || 16);
      /* per entrare nella riga unica servono 8 px in più: una scheda che passa al grassetto o un contatore che cresce non la fanno cambiare sotto il puntatore; per restarci basta che ci stia */
      return w >= from && need <= w - (cur.current ? 0 : 8);
    }
    function fit() {
      var f = decide(); if (f == null || f === cur.current || ++flips.current > 4) return; /* niente va e vieni: al più quattro cambi in un fotogramma */
      if (flips.current === 1) requestAnimationFrame(function () { flips.current = 0; });
      cur.current = f; bar.current.classList.toggle('is-one-row', f); setOneRow(f); /* anche qui la classe sul DOM: l'observer può averla cambiata prima che React lo sappia */
    }
    React.useLayoutEffect(function () { if (hasViews) fit(); }); /* a ogni disegno: filtri, azioni o schede cambiate */
    var ros = useRef(null);
    React.useEffect(function () {
      var el = bar.current; if (!hasViews || !el || typeof ResizeObserver === 'undefined') return;
      /* si osservano la barra e ognuna delle cose che stanno nelle due file (un filtro che si allunga da sé, la fila delle schede):
         la classe cambia subito, nello stesso fotogramma (così Tabs non passa al menu per un attimo), e lo stato di React nel fotogramma dopo
         (con ReactDOM.render un setState dentro il ResizeObserver dava «ResizeObserver loop») */
      var raf = 0, ro = new ResizeObserver(function () {
        var f = decide(); if (f == null || f === cur.current) return;
        if (++flips.current > 4) return; if (flips.current === 1) requestAnimationFrame(function () { flips.current = 0; });
        /* la barra cambia forma qui, e le cose osservate cambiano misura: si smette di osservarle fino al fotogramma dopo, o il browser segnala «ResizeObserver loop» */
        cur.current = f; el.classList.toggle('is-one-row', f); ro.disconnect();
        cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { setOneRow(cur.current); watch(); });
      });
      function watch() { if (ros.current !== ro) return; ro.observe(el); var l = []; decide(l); l.forEach(function (x) { ro.observe(x); }); }
      ros.current = ro; ro.observe(el);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (bar.current) fit(); });
      return function () { cancelAnimationFrame(raf); ro.disconnect(); ros.current = null; };
    }, [hasViews, from]);
    React.useEffect(function () { var ro = ros.current; if (!ro) return; var l = []; decide(l); l.forEach(function (x) { ro.observe(x); }); }); /* le cose nuove si osservano a ogni disegno (observe due volte non fa niente) */
    /* compact: al telefono i filtri stanno sotto la ricerca, uno accanto all'altro, e vanno a capo (richiesta 51; la riga che scorreva l'ha tolta la 344) */
    var lead = search && p.searchHint ? h('div', { className: 'zr-filter-search-wrap' }, search, h('p', { id: id + '-h', className: 'zr-filter-hint' }, p.searchHint)) : search,
      items = p.compact ? h('div', { className: 'zr-filter-items' }, p.children) : p.children,
      acts = p.actions ? h('div', { className: 'zr-filter-actions' }, p.actions) : null;
    return hasViews
      ? h('div', { ref: bar, className: cx('zr-filterbar', 'has-views', oneRow && 'is-one-row', p.compact && 'is-compact') },
        h('div', { className: 'zr-filter-views' }, p.views), h('div', { className: 'zr-filter-tools' }, lead, items, acts))
      : h('div', { className: cx('zr-filterbar', p.compact && 'is-compact') }, lead, items, acts);
  }

export { FilterBar };
