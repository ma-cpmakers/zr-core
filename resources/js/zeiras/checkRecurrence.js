// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È checkRecurrence di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { recLabels } from './interni/RECURRENCE_TEXTS';

  /* check(data): null, undefined o true se la data entra; false se non entra («Non è disponibile»); una frase, il motivo */
  function checkRecurrence(dates, check, options) {
    var L = options && options.L || recLabels(options), included = [], excluded = [];
    (dates || []).forEach(function (d) { var r = check ? check(d) : null; if (r == null || r === true) included.push(d); else excluded.push({ date: d, reason: typeof r === 'string' && r.trim() ? r : L.unavailable }); /* senza una frase, «Non è disponibile» */ });
    return { included: included, excluded: excluded };
  }

export { checkRecurrence };
