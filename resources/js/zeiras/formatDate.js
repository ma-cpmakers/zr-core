// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È formatDate di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { dfNorm } from './interni/DF_DMY';
import { dfShow } from './interni/dfShow';

  /* la data come la scrive il DateField: la stessa dfNorm che legge i dati e la stessa dfShow che li mostra nel campo, gg/mm/aaaa in ogni lingua (e con mode 'datetime' l'ora dopo); '' se non è una data (richiesta 478).
     Con mode 'short' la forma corta dei registri, giorno e mese abbreviato nella lingua dell'app (options.locale, altrimenti <html lang>, mai quella del browser), l'anno solo se non è quello di oggi: «7 dic», «Dec 7, 2025» (richiesta 484) */
  function dfShort(d, locale) {
    var l = locale || typeof document !== 'undefined' && document.documentElement.lang || 'it', y = +d.slice(0, 4), o = { day: 'numeric', month: 'short', timeZone: 'UTC', calendar: 'gregory', numberingSystem: 'latn' }; /* il calendario e le cifre di tutti: l'anno che si confronta è gregoriano */
    if (y !== new Date().getFullYear()) o.year = 'numeric';
    var t = new Date(Date.UTC(y, +d.slice(5, 7) - 1, +d.slice(8, 10)));
    try { if (!Intl.DateTimeFormat.supportedLocalesOf([l]).length) l = 'it'; } catch (e) { l = 'it'; } /* una lingua che il browser non conosce, o scritta male: la forma italiana, mai quella del browser */
    return new Intl.DateTimeFormat(l, o).format(t);
  }
  function formatDate(value, options) { var mode = options && options.mode, timed = mode === 'datetime'; if (mode === 'short') { var d = dfNorm(value, false); return d ? dfShort(d, options.locale) : ''; } return dfShow(dfNorm(value, timed), timed); }

export { formatDate };
