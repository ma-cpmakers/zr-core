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
    function fit() {
      var el = bar.current; if (!el || !el.firstElementChild) return;
      var w = el.clientWidth, vw = el.firstElementChild, tl = el.lastElementChild, strip = vw.querySelector('[role="tablist"]'), n = 0;
      var need = (strip ? strip.getBoundingClientRect().width : vw.scrollWidth) + (parseFloat(getComputedStyle(el).getPropertyValue('--space-4')) || 16);
      (function add(box) { for (var c = box.firstElementChild; c; c = c.nextElementSibling) { if (getComputedStyle(c).display === 'contents') add(c); else { need += c.getBoundingClientRect().width; n++; } } })(tl);
      need += (parseFloat(getComputedStyle(tl).columnGap) || 0) * Math.max(0, n - 1);
      var f = w >= from && need <= w + (cur.current ? 1 : 0);
      if (f === cur.current || ++flips.current > 4) return; /* niente va e vieni: al più quattro cambi in un fotogramma */
      if (flips.current === 1) requestAnimationFrame(function () { flips.current = 0; });
      cur.current = f; setOneRow(f);
    }
    React.useLayoutEffect(function () { if (hasViews) fit(); }); /* a ogni disegno: filtri, azioni o schede cambiate */
    React.useEffect(function () {
      var el = bar.current; if (!hasViews || !el || typeof ResizeObserver === 'undefined') return;
      var raf = 0, ro = new ResizeObserver(function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); }); /* fuori dal giro del ResizeObserver: con ReactDOM.render il setState sincrono dava «ResizeObserver loop» */
      ro.observe(el);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (bar.current) fit(); });
      return function () { cancelAnimationFrame(raf); ro.disconnect(); };
    }, [hasViews, from]);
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
