// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 5 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { DATATABLE_LABELS } from '../DATATABLE_LABELS';

  var DATATABLE_TEXTS = { it: DATATABLE_LABELS }; /* le altre lingue le dà l'app: LabelsProvider texts.DataTable o labels (richiesta 398); senza, l'italiano */
  /* le colonne che la tabella mostra con visibleColumns (richiesta 421): le chiavi date, nell'ordine dato (una chiave che non c'è si salta, una ripetuta conta una volta);
     una colonna required che la pagina omette si mostra lo stesso, al suo posto: prima della prima colonna data che in columns viene dopo di lei. Senza visibleColumns tutte, come sono */
  function colonneMostrate(cols, vis) {
    if (!Array.isArray(vis)) return cols;
    var out = [], at = Object.create(null);
    vis.forEach(function (k) { var c = cols.find(function (x) { return x.key === k; }); if (c && !at[k]) { at[k] = 1; out.push(c); } });
    cols.forEach(function (c, i) {
      if (!c.required || at[c.key]) return; at[c.key] = 1;
      var j = out.findIndex(function (x) { return cols.indexOf(x) > i; }); out.splice(j < 0 ? out.length : j, 0, c);
    });
    return out;
  }

export { DATATABLE_TEXTS, colonneMostrate };
