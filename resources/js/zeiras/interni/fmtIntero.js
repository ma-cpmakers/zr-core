// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 5 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { fmtNum } from './fmtNum';

  function fmtIntero(v, lang) { try { return new Intl.NumberFormat(lang || 'it', { useGrouping: 'always' }).format(v); } catch (e) { return fmtNum(v); } } /* il punto delle migliaia anche a quattro cifre, nella lingua dell'app (richiesta 682) */
  /* crumbs: il percorso sopra il titolo, al posto del soprattitolo; size: 'object', il titolo della pagina di un oggetto a 28/34 (heading-1) (richiesta 414) */
  var PAGE_HEAD_TEXTS = { it: { crumbs: 'Percorso' }, en: { crumbs: 'Breadcrumb' }, es: { crumbs: 'Ruta' } };

export { PAGE_HEAD_TEXTS, fmtIntero };
