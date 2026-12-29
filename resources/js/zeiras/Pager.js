// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È Pager di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useState } from './interni/useState';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { tpl } from './interni/tpl';
import { useId } from './AppShell';
import { useLabels } from './useLabels';
import { useCompLabels } from './interni/useCompLabels';
import { PAGER_LABELS } from './PAGER_LABELS';
import '../../css/zeiras/DataTable.css';

  /* richiesta 655 (voce #5973 di zr-core, paginazione unica di Luciano del 29/12): il Pager, il piè unico sotto una lista. Pagine dal server (total)
     o oltre il tetto (totalAtLeast): si sfogliano le prime 10.000. Totale fino a 25: niente piè; fino alla dimensione scelta: intervallo e selettore;
     oltre: «‹ Precedente 1 … 5 [6] 7 … 12 Successiva ›», al più 7 posizioni, «…» è testo. Sotto i 720 px «Pagina n di N» al posto dei numeri, sotto
     i 360 le sole frecce. Spenti con aria-disabled, mai disabled: il fuoco non si perde. La regione viva c'è da prima e parla solo dopo un cambio */
  var PAGER_CAP = 10000;
  var PAGER_TEXTS = { it: PAGER_LABELS,
    en: { range: '{from}–{to} of {total}', rangeCap: '{from}–{to} of 10,000+', rangeSpoken: '{from} to {to} of {total}', rangeCapSpoken: '{from} to {to} of more than 10,000',
      nav: 'Pages: {list}', prev: 'Previous', next: 'Next', prevLabel: 'Previous page', nextLabel: 'Next page', pageLabel: 'Page {n}', pageOnly: 'Page {n}', pageOf: 'Page {n} of {tot}',
      pageSize: 'Rows per page', pageSizeCards: 'Items per page', pageSizeColumn: 'Cards per column',
      announce: 'Page {n} of {tot}: {from} to {to} of {total}', announceCap: 'Page {n}: {from} to {to} of more than 10,000',
      cap: 'You can browse the first 10,000 items. To find the others, use search or filters.' },
    es: { range: '{from}–{to} de {total}', rangeCap: '{from}–{to} de 10.000+', rangeSpoken: 'De {from} a {to}, {total} en total', rangeCapSpoken: 'De {from} a {to}, más de 10.000 en total',
      nav: 'Páginas: {list}', prev: 'Anterior', next: 'Siguiente', prevLabel: 'Página anterior', nextLabel: 'Página siguiente', pageLabel: 'Página {n}', pageOnly: 'Página {n}', pageOf: 'Página {n} de {tot}',
      pageSize: 'Filas por página', pageSizeCards: 'Elementos por página', pageSizeColumn: 'Tarjetas por columna',
      announce: 'Página {n} de {tot}: de {from} a {to}, {total} en total', announceCap: 'Página {n}: de {from} a {to}, más de 10.000 en total',
      cap: 'Puedes recorrer los primeros 10.000 elementos. Para encontrar los demás, usa la búsqueda o los filtros.' } };
  /* le posizioni: prima, ultima (non oltre il tetto), la corrente e le vicine; un buco di una pagina mostra la pagina, di più «…» */
  function pagerItems(page, pages, capped) {
    var set = [1, page - 1, page, page + 1].concat(capped ? [] : [pages]).filter(function (n, i, a) { return n >= 1 && n <= pages && a.indexOf(n) === i; }).sort(function (a, b) { return a - b; }), out = [];
    set.forEach(function (n, i) { var prev = set[i - 1]; if (prev != null && n - prev === 2) out.push(prev + 1); else if (prev != null && n - prev > 2) out.push('…'); out.push(n); });
    if (capped && set[set.length - 1] < pages) out.push('…');
    return out;
  }
  function Pager(p) {
    var C = useLabels(), L = useCompLabels(PAGER_TEXTS, p.labels, 'Pager'), id = useId('pgs');
    var sizes = p.pageSizes || [25, 50, 100], size = p.pageSize || sizes[0];
    var n = p.total != null ? p.total : p.totalAtLeast || 0, capped = n > PAGER_CAP;
    var pages = Math.max(1, capped ? Math.floor(PAGER_CAP / size) : Math.ceil(n / size)), page = Math.min(Math.max(1, p.page || 1), pages);
    var nf = new Intl.NumberFormat(C.lang || 'it', { useGrouping: 'always' }), f = function (x) { return nf.format(x); };
    var from = (page - 1) * size + 1, to = capped ? page * size : Math.min(page * size, n), v = { from: f(from), to: f(to), total: f(n), n: f(page), tot: f(pages) };
    var said = capped ? tpl(L.announceCap, v) : tpl(L.announce, v);
    var ps = useState(page + '/' + size), ms = useState('');
    if (ps[0] !== page + '/' + size) { ps[1](page + '/' + size); ms[1](said); } /* l'annuncio solo dopo un cambio: al primo disegno la regione è vuota */
    if (n <= sizes[0]) return null;
    var full = n > size;
    var go = function (k) { return function (e) { if (k < 1 || k > pages || k === page) { if (e && k !== page) e.preventDefault(); return; }
      if (p.onPage) { if (p.href && e && (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return; if (e) e.preventDefault(); p.onPage(k); } }; };
    var cmd = function (k, cls, props, kids) { var off = k < 1 || k > pages, a = Object.assign({ className: cls, onClick: off ? function (e) { e.preventDefault(); } : go(k) }, props);
      return p.href && !off ? h('a', Object.assign({ href: p.href(k) }, a), kids) : h('button', Object.assign({ type: 'button', 'aria-disabled': off ? true : undefined }, a), kids); };
    var lastOff = page >= pages;
    return h('nav', { className: cx('zr-pager', p.className), 'aria-label': tpl(L.nav, { list: p.label || '' }) },
      h('p', { className: 'zr-pager-range' }, h('span', { 'aria-hidden': true }, tpl(capped ? L.rangeCap : L.range, v)), h('span', { className: 'zr-visually-hidden' }, tpl(capped ? L.rangeCapSpoken : L.rangeSpoken, v))),
      full ? h('div', { className: 'zr-pager-ctl' },
        cmd(page > 1 ? page - 1 : 0, 'zr-pager-prev', { 'aria-label': L.prevLabel }, [h(Icon, { key: 'i', name: 'chevronLeft', size: 16 }), h('span', { key: 'w', className: 'zr-pager-word' }, L.prev)]),
        h('ol', { className: 'zr-pager-pages' }, pagerItems(page, pages, capped).map(function (k, i) {
          return h('li', { key: k === '…' ? 'e' + i : k }, k === '…' ? h('span', { className: 'zr-pager-gap', 'aria-hidden': true }, '…')
            : cmd(k, cx('zr-pager-page', k === page && 'is-current'), { 'aria-current': k === page ? 'page' : undefined, 'aria-label': tpl(L.pageLabel, { n: f(k) }) }, f(k)));
        })),
        h('span', { className: 'zr-pager-of' }, capped ? tpl(L.pageOnly, v) : tpl(L.pageOf, v)),
        cmd(lastOff ? 0 : page + 1, 'zr-pager-next', { 'aria-label': L.nextLabel }, [h('span', { key: 'w', className: 'zr-pager-word' }, L.next), h(Icon, { key: 'i', name: 'chevron', size: 16 })])) : null,
      h('div', { className: 'zr-pager-size' }, h('label', { htmlFor: id }, p.column ? L.pageSizeColumn : p.cards ? L.pageSizeCards : L.pageSize),
        h('div', { className: 'zr-select' }, h('select', { id: id, value: size, onChange: function (e) { if (p.onPageSize) p.onPageSize(Number(e.target.value)); } },
          sizes.map(function (s) { return h('option', { key: s, value: s }, f(s)); })), h(Icon, { name: 'chevronDown', size: 16 }))),
      capped && lastOff ? h('p', { className: 'zr-pager-cap' }, L.cap) : null,
      h('div', { className: 'zr-visually-hidden', 'aria-live': 'polite' }, ms[0]));
  }

export { Pager };
