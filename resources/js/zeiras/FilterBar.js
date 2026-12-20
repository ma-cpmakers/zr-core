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
import { Button } from './Button';
import { Label } from './Label';
import { useId } from './AppShell';
import { useCompLabels } from './interni/useCompLabels';
import { FILTER_TEXTS } from './interni/FILTER_TEXTS';

  function FilterBar(p) {
    var id = useId('flt'), L = useCompLabels(FILTER_TEXTS, p.labels, 'FilterBar'), act = Array.isArray(p.activeFilters) ? p.activeFilters : null;
    var os = useState(false), open = os[0], setOpen = os[1], chips = useRef(null), next = useRef(null), into = useRef(false), anc = useRef(null);
    function fk(f, i) { return f.id != null ? String(f.id) : '#' + i; }
    var sig = act ? act.map(fk).join('\u0001') : '';
    /* tolto un filtro il fuoco va al seguente, o a «Filtra» se era l'ultimo: solo quando il modulo ha tolto davvero quel filtro (anche dopo una chiamata);
       se l'elenco cambia e quel filtro c'è ancora (la chiamata non è andata) l'intenzione si scorda e il fuoco resta dov'è */
    React.useEffect(function () {
      var w = next.current; if (!w || !act || w.sig === sig) return; next.current = null;
      if (act.some(function (f, i) { return fk(f, i) === w.k; })) return;
      var xs = chips.current ? chips.current.querySelectorAll('.zr-label-x') : [];
      var t = xs[w.i] || fbtn(); if (t) t.focus();
    }, [sig]);
    /* aperto «Filtra» dalla tastiera il fuoco va al primo controllo del pannello: il pannello sta dopo la barra, e il Tab passerebbe prima dalle azioni (WCAG 2.4.3) */
    React.useEffect(function () {
      if (!open || !into.current) return; into.current = false;
      var pn = document.getElementById(id + '-p'), t = pn && pn.querySelector('input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
      if (t) t.focus();
    }, [open]);
    function fbtn() { return document.getElementById(id + '-b'); } /* per id: Button non passa ref con React 18 */
    function close() { setOpen(false); var b = fbtn(); if (b) b.focus(); }
    function shut(e) { if (e.key === 'Escape' && open && !e.defaultPrevented) { e.preventDefault(); e.stopPropagation(); close(); } } /* Esc chiude il pannello, non il Dialog intorno (richiesta 560) */
    /* il pannello (richiesta 453) sta sotto «Filtra», non modale: un clic fuori lo chiude, e il fuoco che resterebbe a nessuno (o nel pannello chiuso) torna a «Filtra»;
       un clic su un comando fuori lascia il fuoco a quel comando. Si ascolta il clic, non il pointerdown: al tocco il fuoco si sposta dopo */
    React.useEffect(function () {
      if (!open) return;
      function out(e) {
        var a = anc.current; if (!a || a.contains(e.target)) return;
        setOpen(false); var ae = document.activeElement;
        if (!ae || ae === document.body || a.contains(ae)) { var b = fbtn(); if (b) b.focus(); }
      }
      document.addEventListener('click', out, true);
      return function () { document.removeEventListener('click', out, true); };
    }, [open]);
    /* aperto, il pannello resta nella finestra: se a sinistra del pulsante esce a destra, si sposta a sinistra quanto serve (al più fino al margine) */
    React.useLayoutEffect(function () {
      var pn = document.getElementById(id + '-p'); if (!open || !pn) return;
      pn.style.left = ''; var r = pn.getBoundingClientRect(), m = parseFloat(getComputedStyle(pn).getPropertyValue('--space-4')) || 16, vw = document.documentElement.clientWidth;
      if (r.right > vw - m) pn.style.left = Math.max(m - r.left, vw - m - r.right) + 'px';
    }, [open]);
    var n = act ? (p.filterCount != null ? p.filterCount : act.length) : 0;
    /* «Filtra» e sotto il suo pannello (richiesta 453, come «Filtra» aperto del design dei Contatti): i controlli del modulo (children), «Azzera» (con onClear) e «Mostra»
       (showLabel, per esempio «Mostra 12 contatti»), che chiude il pannello e rende il fuoco a «Filtra». Il pannello sta subito dopo il pulsante: il Tab ci entra da lì */
    var fb = act ? h('span', { ref: anc, className: 'zr-filter-anchor', onKeyDown: shut },
      h(Button, { id: id + '-b', variant: 'secondary', icon: 'filter', 'aria-expanded': open, 'aria-controls': id + '-p', 'aria-haspopup': 'dialog', 'aria-label': n > 0 ? L.filter + ', ' + (n === 1 ? L.one : L.active.replace('{n}', n)) : undefined, onClick: function (e) { into.current = !open && e.detail === 0; setOpen(!open); }, className: 'zr-filter-toggle' },
        L.filter, n > 0 ? h('span', { key: 'n', className: 'zr-filter-count', 'aria-hidden': true }, n) : null, h(Icon, { key: 'c', name: open ? 'chevronUp' : 'chevronDown', size: 14 })), /* la freccia dice se il pannello è aperto: giù chiuso, su aperto (richiesta 462) */
      h('div', { id: id + '-p', className: 'zr-filter-panel', role: open ? 'dialog' : undefined, 'aria-label': open ? L.filters : undefined, hidden: !open }, /* chiuso resta montato (i campi del modulo tengono ciò che c'è scritto) ma non è un dialogo: il primo [role=dialog] della pagina è quello aperto (richiesta 491) */
        h('div', { className: 'zr-filter-fields' }, p.children),
        h('div', { className: 'zr-filter-foot' },
          p.onClear ? h(Button, { variant: 'ghost', size: 'sm', onClick: p.onClear }, L.clear) : h('span'),
          h(Button, { size: 'sm', onClick: close }, p.showLabel || L.show)))) : null;
    /* il nome del campo e la frase d'aiuto legata li dà il modulo, nella sua lingua (richieste 173 e 19) */
    var search = p.search !== false ? h('label', { className: 'zr-input has-icon zr-filter-search' }, h(Icon, { name: 'search', size: 16 }),
      h('input', { type: 'search', placeholder: p.searchPlaceholder || 'Cerca…', 'aria-label': p.searchLabel || 'Cerca', 'aria-describedby': p.searchHint ? id + '-h' : undefined, value: p.query, onChange: p.onQuery ? function (e) { p.onQuery(e.target.value); } : undefined })) : null;
    /* views (richiesta 345): le schede dell'elenco (o le sottoviste di un oggetto) nella barra. Schede, ricerca, filtri e azioni stanno su una riga sola quando ci stanno interi (richiesta 575; prima solo dai 1192 px della barra):
       la fila intera delle schede più ricerca, filtri e azioni alla loro larghezza; se no, e sotto oneRowFrom se la pagina lo dà, le schede sopra e il resto sotto. Si misura la barra, non la finestra */
    var bar = useRef(null), or = useState(false), oneRow = or[0], setOneRow = or[1], flips = useRef(0), cur = useRef(false), from = p.oneRowFrom || 0, hasViews = p.views != null && p.views !== false;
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
      /* con la ricerca, sotto i 720 px della finestra sempre due righe: lì il campo è largo il 100% della sua fila e la misura non vale (revisione del lotto 0640, R1) */
      if (p.search !== false && window.matchMedia && window.matchMedia('(max-width: 720px)').matches) return false;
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
      var raf = 0, ro = new ResizeObserver(function (en) {
        var f = decide(); if (f == null || f === cur.current) return;
        /* se la barra è larga come prima e cambia solo ciò che c'è dentro (il font che arriva, un contatore), la forma cambia nel fotogramma dopo:
           cambiarla qui ridimensiona le linguette dopo che il browser le ha già misurate, ed è un «ResizeObserver loop» (richiesta 598) */
        if (!en.some(function (x) { return x.target === el; })) { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { if (!bar.current) return; fit(); setOneRow(cur.current); watch(); }); return; }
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
      items = act ? fb : p.compact ? h('div', { className: 'zr-filter-items' }, p.children) : p.children,
      acts = p.actions ? h('div', { className: 'zr-filter-actions' }, p.actions) : null;
    var barEl = hasViews
      ? h('div', { ref: bar, className: cx('zr-filterbar', 'has-views', oneRow && 'is-one-row', p.compact && 'is-compact') },
        h('div', { className: 'zr-filter-views' }, p.views), h('div', { className: 'zr-filter-tools' }, lead, items, acts))
      : h('div', { className: cx('zr-filterbar', p.compact && 'is-compact') }, lead, items, acts);
    if (!act) return barEl;
    /* con activeFilters: sotto la barra i filtri attivi; i controlli del modulo stanno nel pannello di «Filtra» */
    return h('div', { className: 'zr-filter-group' }, barEl,
      act.length ? h('ul', { ref: chips, className: 'zr-filter-active', 'aria-label': L.current }, act.map(function (f, i) {
        return h('li', { key: f.id != null ? f.id : i }, h(Label, { tone: 'sky', wrap: true, onRemove: function () { next.current = { i: i, k: fk(f, i), sig: sig }; if (f.onRemove) f.onRemove(); } }, f.label));
      })) : null);
  }

export { FilterBar };
