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
import { Dialog } from './Dialog';
import { FILTER_TEXTS, filterCut } from './interni/FILTER_TEXTS';
import { onTip } from './interni/statusInFlow';

  function FilterBar(p) {
    var id = useId('flt'), L = useCompLabels(FILTER_TEXTS, p.labels, 'FilterBar'), act = Array.isArray(p.activeFilters) ? p.activeFilters : null;
    /* sotto i 720 px il pannello è un foglio che sale dal basso, il Dialog size="sm": titolo, ✕, i campi e «Mostra» largo in fondo (richiesta 660) */
    var nq = useState(function () { return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(max-width: 720px)').matches; }), narrow = nq[0];
    React.useEffect(function () {
      if (typeof window === 'undefined' || !window.matchMedia) return undefined;
      var m = window.matchMedia('(max-width: 720px)'), f = function () { nq[1](m.matches); }; f();
      if (m.addEventListener) m.addEventListener('change', f); else m.addListener(f);
      return function () { if (m.removeEventListener) m.removeEventListener('change', f); else m.removeListener(f); };
    }, []);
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
        var a = anc.current; if (!a || onTip(e) || a.contains(e.target)) return;
        setOpen(false); var ae = document.activeElement;
        if (!ae || ae === document.body || a.contains(ae)) { var b = fbtn(); if (b) b.focus(); }
      }
      document.addEventListener('click', out, true);
      return function () { document.removeEventListener('click', out, true); };
    }, [open]);
    /* aperto, il pannello resta nella finestra. Di lato: se a sinistra del pulsante esce a destra, si sposta a sinistra quanto serve (al più fino al margine); dentro un'area che taglia,
       come il corpo di un Dialog, conta quell'area, e se è più stretta del pannello il pannello si stringe (richiesta 607).
       In altezza (richiesta 606): se sotto «Filtra» non ci sta, si apre sopra; se non ci sta nemmeno lì prende il lato con più spazio, i campi scorrono e «Azzera» e «Mostra» restano in vista;
       se nessun lato basta per un campo e i due pulsanti (la tastiera del telefono aperta, il testo grande) copre «Filtra». Lo spazio è la finestra visibile meno le aree che tagliano (il contenuto
       dell'AppShell finisce sopra la barra di stato). Dove ci sta non scrive niente: un'area che scorre cambierebbe come si aprono gli elenchi dei campi */
    var side = useRef(''), shown = useRef(null), tall = useRef(0);
    function place() {
      var a = anc.current, pn = document.getElementById(id + '-p'), f = pn && pn.firstElementChild; if (!a || !f) return;
      var st = pn.style, cs = getComputedStyle(pn), root = document.documentElement, m = parseFloat(cs.getPropertyValue('--space-4')) || 16, g = parseFloat(cs.getPropertyValue('--space-2')) || 8, vw = root.clientWidth, xl = m, xr = vw - m, end = xr;
      st.maxWidth = ''; st.left = 'auto'; st.right = '0'; if (!side.current) { st.top = 'auto'; st.bottom = '0'; } /* mentre si misura sta a filo destro di «Filtra», e appena aperto verso l'alto: se sporgesse, le aree avrebbero per un momento barre di scorrimento che non restano */
      var v = window.visualViewport; if (v && v.scale > 1.05) v = null; /* con la pagina ingrandita dalle dita la finestra visibile è un pezzo della pagina: non conta */
      var y0 = v ? v.offsetTop : 0, y1 = Math.min(y0 + (v ? v.height : root.clientHeight), root.clientHeight - (parseFloat(cs.getPropertyValue('--zr-barre-in-basso')) || 0)), b = a.getBoundingClientRect();
      for (var e = a.parentElement; e && e !== document.body && e !== root; e = e.parentElement) {
        var es = getComputedStyle(e); if (/auto|scroll|hidden|clip/.test(es.overflowY)) { var t = e.getBoundingClientRect().top + e.clientTop; y0 = Math.max(y0, t); y1 = Math.min(y1, t + e.clientHeight); }
        if (/auto|scroll|hidden|clip/.test(es.overflowX)) { var o = e.getBoundingClientRect(), l = o.left + e.clientLeft, w = l + e.clientWidth; if (b.right > l && b.left < w) { xl = Math.max(xl, o.left >= m ? l + g : l); xr = Math.min(xr, o.right <= vw - m ? w - g : w); end = Math.min(end, w); } } /* un'area che arriva al bordo della finestra, o alla sua barra di scorrimento, ha già il margine della finestra */
        if (es.position === 'fixed') break;
      }
      var pw = pn.getBoundingClientRect().width, sx = '';
      if (b.left + pw > end) {
        if ((xr < vw - m || xl > m) && pw > xr - xl) { pw = xr - xl; st.maxWidth = pw + 'px'; }
        sx = Math.max(xl - b.left, xr - b.left - pw) + 'px';
      }
      st.left = sx; st.right = ''; if (!side.current) st.top = st.bottom = '';
      if (b.bottom < y0 || b.top > y1) return; /* «Filtra» è uscito scorrendo: il pannello se ne va con lui */
      var fit = pn.classList.contains('is-fit'), fh = fit ? f.scrollHeight : f.offsetHeight, nat = pn.offsetHeight - (fit ? f.clientHeight : fh) + fh, min = nat - Math.max(0, fh - 120);
      var room = { below: y1 - b.bottom - g, above: b.top - y0 - g }, s = side.current;
      if (!s || s === 'over' || room[s] - g < min) { /* scorrendo resta dal suo lato finché lì ci sta almeno un campo */
        s = nat <= room.below ? 'below' : nat <= room.above ? 'above' : room.below >= room.above ? 'below' : 'above';
        if (nat > room[s] && room[s] - g < min) s = 'over';
      }
      side.current = s; var max = s === 'over' ? y1 - y0 - 2 * g : nat > room[s] ? room[s] - g : nat; max = Math.max(max, nat - Math.max(0, fh - 76)); fit = nat > max; /* almeno un campo: dove non basta nemmeno lì (il telefono in orizzontale con la tastiera) scorre il contenitore */
      st.top = s === 'over' ? Math.max(y0 + g, Math.min(b.bottom + g, y1 - g - Math.min(nat, max))) - b.top + 'px' : s === 'above' ? 'auto' : '';
      st.bottom = s === 'above' ? 'calc(100% + ' + g + 'px)' : ''; st.maxHeight = fit ? Math.floor(max) + 'px' : ''; pn.classList.toggle('is-fit', fit);
      if (fit) { var cut = filterCut(f, f.clientHeight); if (cut) st.maxHeight = Math.floor(max - cut) + 'px'; } /* il bordo a metà di un campo (richiesta 660) */
      /* l'area è cambiata (la tastiera che si apre): il campo in cui si scrive resta in vista */
      var ae = document.activeElement, was = tall.current, fr = f.getBoundingClientRect(); tall.current = fit ? f.clientHeight : 0;
      if (fit && was !== f.clientHeight && ae !== f && f.contains(ae)) { var ar = ae.getBoundingClientRect(); if (ar.bottom > fr.bottom - 4) f.scrollTop += ar.bottom - fr.bottom + 4; else if (ar.top < fr.top + 4) f.scrollTop += ar.top - fr.top - 4; }
      /* un elenco che si apre fra i campi che scorrono si porta in vista, una volta sola: al telefono sta nel flusso e, se è più alto dell'area, scorre lui */
      var li = fit ? [].filter.call(f.querySelectorAll('[role="listbox"]:not([popover])'), function (x) { return x.offsetHeight; })[0] : null, pop = li && (li.closest('[class*="-pop"]') || li), seen = shown.current; shown.current = pop || null;
      if (!pop) return;
      var h0 = pop.parentElement.getBoundingClientRect().top, q = pop.getBoundingClientRect(), most = f.clientHeight - (q.bottom - h0) - 8;
      if (most < 0 && (li === pop || getComputedStyle(pop).position === 'static')) li.style.maxHeight = Math.max(72, parseFloat(getComputedStyle(li).height) + most) + 'px';
      if (pop === seen) return;
      h0 = pop.parentElement.getBoundingClientRect().top; var down = pop.getBoundingClientRect().bottom + 4 - fr.bottom; if (down > 0) f.scrollTop += Math.min(down, Math.max(0, h0 - fr.top - 4));
    }
    React.useLayoutEffect(function () { if (open && !narrow) place(); else side.current = ''; });
    /* nel foglio scorre il Dialog, sotto il piede che resta fermo: anche lì il bordo cade a metà di un campo (richiesta 660) */
    React.useLayoutEffect(function () {
      var f = open && narrow && document.getElementById(id + '-f'), box = f && f.closest('.zr-dialog'); if (!box) return undefined;
      function fit() {
        box.style.maxHeight = ''; if (box.scrollHeight <= box.clientHeight + 1) return;
        var foot = box.querySelector(':scope > .zr-dialog-foot'), br = box.getBoundingClientRect(), k = box.offsetHeight ? br.height / box.offsetHeight : 1,
          cut = filterCut(f, box.clientHeight - (foot ? foot.offsetHeight : 0) - ((f.getBoundingClientRect().top - br.top) / k - box.clientTop + box.scrollTop));
        if (cut) box.style.maxHeight = Math.floor(box.clientHeight - cut) + 'px';
      }
      var ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(function () { fit(); }); if (ro) ro.observe(f); /* i campi che cambiano altezza (il font che arriva, un errore sotto un campo) */
      fit(); window.addEventListener('resize', fit);
      return function () { if (ro) ro.disconnect(); window.removeEventListener('resize', fit); box.style.maxHeight = ''; };
    }, [open, narrow]);
    React.useEffect(function () {
      var pn = open && document.getElementById(id + '-p'), f = pn && pn.firstElementChild; if (!f) return;
      var raf = 0, v = window.visualViewport, ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(later);
      function later(e) { if (e && e.type === 'scroll' && e.target instanceof Node && pn.contains(e.target)) return; if (!raf) raf = requestAnimationFrame(function () { raf = 0; place(); }); }
      if (ro) [f, pn.lastElementChild].concat([].slice.call(f.children)).forEach(function (x) { ro.observe(x); }); /* un campo che cresce da sé */
      var mo = typeof MutationObserver === 'undefined' ? null : new MutationObserver(later); if (mo) mo.observe(f, { childList: true, subtree: true }); /* un campo o un elenco che compare: l'area che scorre non cambia misura */
      window.addEventListener('resize', later); document.addEventListener('scroll', later, true); if (v) { v.addEventListener('resize', later); v.addEventListener('scroll', later); }
      return function () { cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (mo) mo.disconnect(); window.removeEventListener('resize', later); document.removeEventListener('scroll', later, true); if (v) { v.removeEventListener('resize', later); v.removeEventListener('scroll', later); } };
    }, [open]);
    var n = act ? (p.filterCount != null ? p.filterCount : act.length) : 0;
    /* «Filtra» e sotto il suo pannello (richiesta 453, come «Filtra» aperto del design dei Contatti): i controlli del modulo (children), «Azzera» (con onClear) e «Mostra»
       (showLabel, per esempio «Mostra 12 contatti»), che chiude il pannello e rende il fuoco a «Filtra». Il pannello sta subito dopo il pulsante: il Tab ci entra da lì */
    /* filtersInTable: sotto i 720 px «Filtra» non c'è, i campi (children) li mostra il foglio «Filtra e ordina» della DataTable, che li riceve in moreFilters (richiesta 672, zr-pm-ac 30/12); la ricerca resta fuori */
    var fb = act && !(narrow && p.filtersInTable) ? h('span', { ref: anc, className: 'zr-filter-anchor', onKeyDown: shut },
      h(Button, { id: id + '-b', variant: 'secondary', icon: 'filter', 'aria-expanded': open, 'aria-controls': narrow ? undefined : id + '-p', 'aria-haspopup': 'dialog', 'aria-label': n > 0 || p.listName ? L.filter + (p.listName ? ': ' + p.listName : '') + (n > 0 ? ', ' + (n === 1 ? L.one : L.active.replace('{n}', n)) : '') : undefined, onClick: function (e) { into.current = !open && e.detail === 0; setOpen(!open); }, className: 'zr-filter-toggle' },
        L.filter, n > 0 ? h('span', { key: 'n', className: 'zr-filter-count', 'aria-hidden': true }, n) : null, h(Icon, { key: 'c', name: open ? 'chevronUp' : 'chevronDown', size: 14 })), /* la freccia dice se il pannello è aperto: giù chiuso, su aperto (richiesta 462) */ /* listName: con due liste nella pagina «Filtra» e il suo pannello dicono quale, «Filtra: Da incassare» (richiesta 658) */
      narrow ? h(Dialog, { open: open, size: 'sm', title: L.filters + (p.listName ? ': ' + p.listName : ''), onClose: close,
        footer: [p.onClear ? h(Button, { key: 'c', variant: 'ghost', onClick: p.onClear }, L.clear) : null, h(Button, { key: 's', onClick: close }, p.showLabel || L.show)] },
        h('div', { id: id + '-f', className: 'zr-filter-fields' }, p.children)) : /* aperto, i campi del foglio si montano; il modulo tiene ciò che c'è scritto nel suo stato */
      h('div', { id: id + '-p', className: 'zr-filter-panel', role: open ? 'dialog' : undefined, 'aria-label': open ? L.filters + (p.listName ? ': ' + p.listName : '') : undefined, hidden: !open }, /* chiuso resta montato (i campi del modulo tengono ciò che c'è scritto) ma non è un dialogo: il primo [role=dialog] della pagina è quello aperto (richiesta 491) */
        h('div', { className: 'zr-filter-fields', onKeyUp: function (e) { if (e.key === 'Tab' && e.currentTarget.parentElement.classList.contains('is-fit')) e.target.scrollIntoView({ block: 'nearest' }); } }, p.children), /* Safari lascia tagliato un campo che col Tab si vedeva già in parte */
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
        var tl = c.classList.contains('zr-tabs-fit') ? c.querySelector('[role="tablist"], nav.zr-seg') : null; /* anche le linguette coi link (richiesta 648) */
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
