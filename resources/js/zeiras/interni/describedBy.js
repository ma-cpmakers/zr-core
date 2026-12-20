// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 25 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { cx } from './cx';

  /* la descrizione di un campo: gli id del componente (aiuto, errore) e poi quelli che gli passa il modulo, una volta sola (richiesta 584) */
  function describedBy(own, p) { return cx(own, p['aria-describedby']).split(/\s+/).filter(function (x, i, a) { return x && a.indexOf(x) === i; }).join(' ') || undefined; }

export { describedBy };
