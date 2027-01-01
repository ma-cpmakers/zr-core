// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È KANBAN_HEAD_LABELS di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* la testata della KanbanBoard nelle tre lingue (lotto 0548, richiesta 384): `texts` del modulo li cambia ancora, `labels` vince */
  var KANBAN_HEAD_LABELS = { crumbs: 'Percorso', board: 'Board', list: 'Lista', calendar: 'Calendario', filter: 'Filtra', filterOne: '1 attivo', filterActive: '{n} attivi', views: 'Viste', share: 'Condividi', more: 'Altre azioni della board', jumpTo: 'Vai alla lista', lanes: 'Liste della board',
    /* ordinare e filtrare le schede (richiesta 651): le date «dalla più vecchia» e «dalla più nuova» come nell'Elenco (regola 7) */
    sort: 'Ordina', sortHand: 'A mano', sortHandX: 'Ordina a mano', sortOld: '{col}, dalla data più vecchia', sortNew: '{col}, dalla data più nuova', sortLow: '{col}, dal valore più basso', sortHigh: '{col}, dal valore più alto',
    sortAZ: '{col}, dalla A alla Z', sortZA: '{col}, dalla Z alla A', sortKept: 'La posizione dipende dall’ordine scelto.', sortNow: 'Ordine: {sort}', tryFilters: 'Prova a cambiare i filtri.', shownOf: '{n} di {total} {list}', noResults: 'Nessun risultato', countFiltered: '{n} di {total}' };

export { KANBAN_HEAD_LABELS };
