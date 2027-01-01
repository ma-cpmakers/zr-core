// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È DATATABLE_FILTER_LABELS di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* i testi del pannello dell'imbuto, delle etichette, della barra e del foglio «Filtra e ordina» e del numero dei risultati: li leggono solo le funzioni del filtro, attraverso testiFiltro,
     sotto quelli che la tabella ha già (della lingua dell'app o di labels), così chi distribuisce il design system li carica col filtro (richiesta 677). «Applica» a tutte le larghezze (richiesta 678) */
  var DATATABLE_FILTER_LABELS = {
    sortFilter: 'Filtra e ordina', panelTitleList: 'Filtra e ordina: {list}', filtersActiveOne: '{button}, 1 filtro attivo', filtersActive: '{button}, {n} filtri attivi', panelClose: 'Chiudi',
    filterTitle: 'Filtra per', filterShow: 'Applica', filterClear: 'Togli il filtro', clear: 'Togli i filtri',
    filterContains: 'Contiene', containsHelp: 'Basta un pezzo, anche in mezzo o alla fine.', numFrom: 'Da', numTo: 'a', dateFrom: 'Dal', dateTo: 'al', filterEmpty: 'Campo vuoto',
    presetToday: 'Oggi', presetLast7: 'Ultimi 7 giorni', presetLast30: 'Ultimi 30 giorni', presetMonth: 'Questo mese', presetNext7: 'Prossimi 7 giorni', presetBefore: 'Prima di oggi',
    tagValue: '{col}: {value}', tagValueMany: '{col}: {n} valori', tagContains: '{col}: contiene «{text}»', tagRange: '{col}: da {from} a {to}', tagFrom: '{col}: da {from} in poi', tagTo: '{col}: fino a {to}',
    errRange: 'Il primo numero è più grande del secondo: cambiane uno.', errRangeDate: 'La prima data viene dopo la seconda: cambiane una.', searchIn: 'Cerca in {col}', noResultsFor: 'Nessun risultato per «{q}»',
    countMany: '{n} risultati', countOne: '1 risultato', countNone: 'Nessun risultato', countAtLeast: 'Oltre {n} risultati' /* il numero delle righe detto al lettore di schermo quando cambiano i filtri o la ricerca (richiesta 675) */ };

export { DATATABLE_FILTER_LABELS };
