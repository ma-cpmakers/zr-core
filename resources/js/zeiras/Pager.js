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
import { PAGER_CAP, PAGER_TEXTS, pagerItems } from './interni/PAGER_CAP';
import '../../css/zeiras/Pager.css';

  function Pager(p) {
    var C = useLabels(), L = useCompLabels(PAGER_TEXTS, p.labels, 'Pager'), id = useId('pgs');
    var sizes = p.pageSizes || [25, 50, 100], size = p.pageSize || sizes[0];
    var n = p.total != null ? p.total : p.totalAtLeast || 0, capped = n > PAGER_CAP;
    /* richiesta 662: total e totalAtLeast insieme (una lista letta in parte, paginata in memoria): si sfogliano i total, ce ne sono almeno totalAtLeast.
       Come oltre il tetto: nessun numero dell'ultima pagina, «1–25 di 500+», all'ultima la riga della ricerca e dei filtri */
    var atl = !capped && p.total > 0 && p.totalAtLeast > p.total ? p.totalAtLeast : 0, open = capped || !!atl;
    var pages = Math.max(1, capped ? Math.floor(PAGER_CAP / size) : Math.ceil(n / size)), page = Math.min(Math.max(1, p.page || 1), pages);
    var nf = new Intl.NumberFormat(C.lang || 'it', { useGrouping: 'always' }), f = function (x) { return nf.format(x); };
    var from = (page - 1) * size + 1, to = capped ? page * size : Math.min(page * size, n), v = { from: f(from), to: f(to), total: f(atl || n), n: f(page), tot: f(pages), max: f(n) };
    var said = capped ? tpl(L.announceCap, v) : atl ? tpl(L.announceAtLeast, v) : tpl(L.announce, v);
    var ps = useState(page + '/' + size), ms = useState('');
    if (ps[0] !== page + '/' + size) { ps[1](page + '/' + size); ms[1](said); } /* l'annuncio solo dopo un cambio: al primo disegno la regione è vuota */
    if (n <= sizes[0] && !atl) return null;
    var full = n > size;
    var go = function (k) { return function (e) { if (k < 1 || k > pages || k === page) { if (e && k !== page) e.preventDefault(); return; }
      if (p.onPage) { if (p.href && e && (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return; if (e) e.preventDefault(); p.onPage(k); } }; };
    var cmd = function (k, cls, props, kids) { var off = k < 1 || k > pages, a = Object.assign({ className: cls, onClick: off ? function (e) { e.preventDefault(); } : go(k) }, props);
      return p.href && !off ? h('a', Object.assign({ href: p.href(k) }, a), kids) : h('button', Object.assign({ type: 'button', 'aria-disabled': off ? true : undefined }, a), kids); };
    var lastOff = page >= pages;
    return h('nav', { className: cx('zr-pager', p.className), 'aria-label': tpl(L.nav, { list: p.label || '' }) },
      h('p', { className: 'zr-pager-range' }, h('span', { 'aria-hidden': true }, tpl(capped ? L.rangeCap : atl ? L.rangeAtLeast : L.range, v)), h('span', { className: 'zr-visually-hidden' }, tpl(capped ? L.rangeCapSpoken : atl ? L.rangeAtLeastSpoken : L.rangeSpoken, v))),
      full ? h('div', { className: 'zr-pager-ctl' },
        cmd(page > 1 ? page - 1 : 0, 'zr-pager-prev', { 'aria-label': L.prevLabel }, [h(Icon, { key: 'i', name: 'chevronLeft', size: 16 }), h('span', { key: 'w', className: 'zr-pager-word' }, L.prev)]),
        h('ol', { className: 'zr-pager-pages' }, pagerItems(page, pages, open).map(function (k, i) {
          return h('li', { key: k === '…' ? 'e' + i : k }, k === '…' ? h('span', { className: 'zr-pager-gap', 'aria-hidden': true }, '…')
            : cmd(k, cx('zr-pager-page', k === page && 'is-current'), { 'aria-current': k === page ? 'page' : undefined, 'aria-label': tpl(L.pageLabel, { n: f(k) }) }, f(k)));
        })),
        h('span', { className: 'zr-pager-of' }, open ? tpl(L.pageOnly, v) : tpl(L.pageOf, v)),
        cmd(lastOff ? 0 : page + 1, 'zr-pager-next', { 'aria-label': L.nextLabel }, [h('span', { key: 'w', className: 'zr-pager-word' }, L.next), h(Icon, { key: 'i', name: 'chevron', size: 16 })])) : null,
      sizes.length > 1 ? h('div', { className: 'zr-pager-size' }, h('label', { htmlFor: id }, p.column ? L.pageSizeColumn : p.cards ? L.pageSizeCards : L.pageSize),
        h('div', { className: 'zr-select' }, h('select', { id: id, value: size, onChange: function (e) { if (p.onPageSize) p.onPageSize(Number(e.target.value)); } },
          sizes.map(function (s) { return h('option', { key: s, value: s }, f(s)); })), h(Icon, { name: 'chevronDown', size: 16 }))) : null, /* con una sola dimensione non c'è niente da scegliere: niente selettore (richiesta 690) */
      open && lastOff ? h('p', { className: 'zr-pager-cap' }, capped ? L.cap : tpl(L.capAtLeast, v)) : null,
      h('div', { className: 'zr-visually-hidden', 'aria-live': 'polite' }, ms[0]));
  }

export { Pager };
