// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) tolte da interni/testiFiltro.js: testiFiltro, che il TreeTable
// legge subito e il pezzo a richiesta del filtro della DataTable (lotto 0703, richiesta 651): chi usa la sola DataTable non le porta nell'ingresso.
// A un riallineamento si rigenera con `npm run componenti`.
import { DATATABLE_FILTER_LABELS } from '../DATATABLE_FILTER_LABELS';

  function testiFiltro(L) { return Object.assign({}, DATATABLE_FILTER_LABELS, L); }

export { testiFiltro };
