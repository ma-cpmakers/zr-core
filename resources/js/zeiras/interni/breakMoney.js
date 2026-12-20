// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 11 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './h';

  /* un importo che non sta nella riga va a capo fra cifra e valuta, anche se Intl le ha unite con uno spazio che non si spezza; mai dentro il numero (richiesta 592) */
  function breakMoney(t) {
    if (typeof t !== 'string') return t;
    var out = [], at = 0, re = /(\d[\u00a0\u202f](?=[^\d\s])|[^\d\s][\u00a0\u202f](?=[-−+]?\d))/g, m;
    while ((m = re.exec(t))) { out.push(t.slice(at, re.lastIndex), h('wbr', { key: re.lastIndex })); at = re.lastIndex; }
    return at ? out.concat(t.slice(at)) : t;
  }

export { breakMoney };
