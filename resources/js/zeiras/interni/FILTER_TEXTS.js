// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 3 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* «Filtra» col numero dei filtri attivi e i filtri attivi come Label sky che si tolgono (richiesta 401, linea guida 50) */
  var FILTER_TEXTS = { it: { filter: 'Filtra', active: '{n} attivi', one: '1 attivo', filters: 'Filtri', current: 'Filtri attivi', show: 'Mostra', clear: 'Azzera' },
    en: { filter: 'Filter', active: '{n} active', one: '1 active', filters: 'Filters', current: 'Active filters', show: 'Show', clear: 'Reset' },
    es: { filter: 'Filtrar', active: '{n} activos', one: '1 activo', filters: 'Filtros', current: 'Filtros activos', show: 'Mostrar', clear: 'Restablecer' } };
  /* richiesta 660: i campi che scorrono finiscono a metà di un campo, mai fra due, così si vede che sotto ce ne sono altri. H è l'altezza in vista dell'area el (dall'alto, senza scorrere);
     torna di quanto accorciarla perché il bordo cada a metà dell'ultimo campo che ci arriva, sempre con almeno un campo intero sopra. Un solo figlio che ne contiene altri: contano quelli */
  function filterCut(el, H) {
    var xs = el.children, d = 0; while (xs.length === 1 && xs[0].children.length > 1) xs = xs[0].children;
    var er = el.getBoundingClientRect(), k = el.offsetHeight ? er.height / el.offsetHeight : 1, top = er.top + el.clientTop * k - el.scrollTop * k; /* k: il foglio che entra è ancora rimpicciolito dall'animazione */
    for (var i = 1; i < xs.length; i++) { var r = xs[i].getBoundingClientRect(); if (!r.height) continue; var mid = (r.top - top + r.height / 2) / k; if (mid > H) break; d = H - mid; }
    return d > 1 ? d : 0;
  }

export { FILTER_TEXTS, filterCut };
