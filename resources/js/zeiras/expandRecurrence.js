// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È expandRecurrence di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { recMax, recOf, recRun } from './interni/REC0';

  function expandRecurrence(start, value, options) { return recRun(start, recOf(value), recMax(options)).dates; }

export { expandRecurrence };
