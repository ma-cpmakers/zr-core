// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 5 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { PAGER_LABELS } from '../PAGER_LABELS';

  /* richiesta 655 (voce #5973 di zr-core, paginazione unica di Luciano del 29/12): il Pager, il piè unico sotto una lista. Pagine dal server (total)
     o oltre il tetto (totalAtLeast): si sfogliano le prime 10.000. Totale fino a 25: niente piè, se non c'è un totalAtLeast più grande (richiesta 662); fino alla dimensione scelta: intervallo e selettore;
     oltre: «‹ Precedente 1 … 5 [6] 7 … 12 Successiva ›», al più 7 posizioni, «…» è testo. Sotto i 720 px «Pagina n di N» al posto dei numeri, sotto
     i 640 le sole frecce (696). Spenti con aria-disabled, mai disabled: il fuoco non si perde. La regione viva c'è da prima e parla solo dopo un cambio */
  var PAGER_CAP = 10000;
  var PAGER_TEXTS = { it: PAGER_LABELS,
    en: { range: '{from}–{to} of {total}', rangeCap: '{from}–{to} of 10,000+', rangeSpoken: '{from} to {to} of {total}', rangeCapSpoken: '{from} to {to} of more than 10,000',
      nav: 'Pages: {list}', prev: 'Previous', next: 'Next', prevLabel: 'Previous page', nextLabel: 'Next page', pageLabel: 'Page {n}', pageOnly: 'Page {n}', pageOf: 'Page {n} of {tot}',
      pageSize: 'Rows per page', pageSizeCards: 'Items per page', pageSizeColumn: 'Cards per column',
      announce: 'Page {n} of {tot}: {from} to {to} of {total}', announceCap: 'Page {n}: {from} to {to} of more than 10,000',
      cap: 'You can browse the first 10,000 items. To find the others, use search or filters.',
      rangeAtLeast: '{from}–{to} of {total}+', rangeAtLeastSpoken: '{from} to {to} of at least {total}', announceAtLeast: 'Page {n}: {from} to {to} of at least {total}',
      capAtLeast: 'You can browse the first {max} items. To find the others, use search or filters.' },
    es: { range: '{from}–{to} de {total}', rangeCap: '{from}–{to} de 10.000+', rangeSpoken: 'De {from} a {to}, {total} en total', rangeCapSpoken: 'De {from} a {to}, más de 10.000 en total',
      nav: 'Páginas: {list}', prev: 'Anterior', next: 'Siguiente', prevLabel: 'Página anterior', nextLabel: 'Página siguiente', pageLabel: 'Página {n}', pageOnly: 'Página {n}', pageOf: 'Página {n} de {tot}',
      pageSize: 'Filas por página', pageSizeCards: 'Elementos por página', pageSizeColumn: 'Tarjetas por columna',
      announce: 'Página {n} de {tot}: de {from} a {to}, {total} en total', announceCap: 'Página {n}: de {from} a {to}, más de 10.000 en total',
      cap: 'Puedes recorrer los primeros 10.000 elementos. Para encontrar los demás, usa la búsqueda o los filtros.',
      rangeAtLeast: '{from}–{to} de {total}+', rangeAtLeastSpoken: 'De {from} a {to}, al menos {total} en total', announceAtLeast: 'Página {n}: de {from} a {to}, al menos {total} en total',
      capAtLeast: 'Puedes recorrer los primeros {max} elementos. Para encontrar los demás, usa la búsqueda o los filtros.' } };
  /* le posizioni: prima, ultima (non oltre il tetto), la corrente e le vicine; un buco di una pagina mostra la pagina, di più «…» */
  function pagerItems(page, pages, capped) {
    var set = [1, page - 1, page, page + 1].concat(capped ? [] : [pages]).filter(function (n, i, a) { return n >= 1 && n <= pages && a.indexOf(n) === i; }).sort(function (a, b) { return a - b; }), out = [];
    set.forEach(function (n, i) { var prev = set[i - 1]; if (prev != null && n - prev === 2) out.push(prev + 1); else if (prev != null && n - prev > 2) out.push('…'); out.push(n); });
    if (capped && set[set.length - 1] < pages) out.push('…');
    return out;
  }

export { PAGER_CAP, PAGER_TEXTS, pagerItems };
