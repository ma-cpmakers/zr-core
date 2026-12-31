// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È DATATABLE_LABELS di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* ---------- Data ---------- */
  var DATATABLE_LABELS = { selected: 'Selezione: {n}', selectedOne: 'Selezione: {n}', selectedHiddenOne: 'Selezione: {n}, di cui 1 non visibile qui', selectedHidden: 'Selezione: {n}, di cui {m} non visibili qui', deselect: 'Togli la selezione', selectPage: 'Seleziona questa pagina', error: 'Non riusciamo a caricare la pagina richiesta.', errorList: 'Non riusciamo a caricare questo elenco.', retry: 'Riprova', selectAll: 'Seleziona tutti', selectRow: 'Seleziona riga', selectRowName: 'Seleziona {name}', range: '{from}–{to} di {total}', prev: 'Pagina precedente', next: 'Pagina successiva', emptyTitle: 'Nessun risultato', emptyText: 'Prova a cambiare i filtri.', sortBy: 'Ordina per', sortNone: 'Ordine iniziale', ascending: '{col}, crescente', descending: '{col}, decrescente', more: 'Mostra altri', openRow: 'Invio per aprire',
    columns: 'Colonne', colRequired: 'obbligatoria', colRequiredName: '{col}, obbligatoria', colOnlyName: '{col}, l\'unica visibile', colUp: 'Sposta su: {col}', colDown: 'Sposta giù: {col}', colMoved: '{col}: posizione {n} di {total}', /* le ultime sette: «Colonne», ColumnsMenu (richiesta 421; colOnlyName, il nome dell'unica colonna visibile, richiesta 423) */
    /* il filtro per colonna (richiesta 672, testi della versione 6 di team-ux, 30/12) */
    sortFilter: 'Filtra e ordina', panelTitleList: 'Filtra e ordina: {list}', filtersActiveOne: '{button}, 1 filtro attivo', filtersActive: '{button}, {n} filtri attivi', panelClose: 'Chiudi',
    filterTitle: 'Filtra per', filterBy: 'Filtra per {col}', filterByOn: 'Filtra per {col}, filtro attivo', filterShow: 'Mostra', filterClear: 'Togli il filtro', clear: 'Togli i filtri',
    filterContains: 'Contiene', containsHelp: 'Basta un pezzo, anche in mezzo o alla fine.', numFrom: 'Da', numTo: 'a', dateFrom: 'Dal', dateTo: 'al', filterEmpty: 'Campo vuoto',
    presetToday: 'Oggi', presetLast7: 'Ultimi 7 giorni', presetLast30: 'Ultimi 30 giorni', presetMonth: 'Questo mese', presetNext7: 'Prossimi 7 giorni', presetBefore: 'Prima di oggi',
    tagValue: '{col}: {value}', tagValueMany: '{col}: {n} valori', tagContains: '{col}: contiene «{text}»', tagRange: '{col}: da {from} a {to}', tagFrom: '{col}: da {from} in poi', tagTo: '{col}: fino a {to}',
    errRange: 'Il primo numero è più grande del secondo: cambiane uno.', errRangeDate: 'La prima data viene dopo la seconda: cambiane una.', searchIn: 'Cerca in {col}', noResultsFor: 'Nessun risultato per «{q}»',
    countMany: '{n} risultati', countOne: '1 risultato', countNone: 'Nessun risultato', countAtLeast: 'Oltre {n} risultati' /* il numero delle righe detto al lettore di schermo quando cambiano i filtri o la ricerca (richiesta 675) */ };

export { DATATABLE_LABELS };
