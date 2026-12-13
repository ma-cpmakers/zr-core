// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È formatDate di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { dfNorm, dfShow } from './interni/DF_DMY';

  /* la data come la scrive il DateField: la stessa dfNorm che legge i dati e la stessa dfShow che li mostra nel campo, gg/mm/aaaa in ogni lingua (e con mode 'datetime' l'ora dopo); '' se non è una data (richiesta 478) */
  function formatDate(value, options) { var timed = !!options && options.mode === 'datetime'; return dfShow(dfNorm(value, timed), timed); }

export { formatDate };
