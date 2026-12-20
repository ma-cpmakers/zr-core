// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 3 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './h';
import { EUR } from './EUR';

  var MONEY = {};
  function fmtMoney(v, cur) { if (!cur || cur === 'EUR') return EUR.format(v); try { if (!MONEY[cur]) MONEY[cur] = new Intl.NumberFormat('it-IT', { style: 'currency', currency: cur, maximumFractionDigits: 0 }); return MONEY[cur].format(v); } catch (e) { return EUR.format(v); } }
  function dealMoney(p) { if (p.formatAmount) try { return p.formatAmount(p.amount, p.currency); } catch (e) {} return fmtMoney(p.amount, p.currency); }
  /* un importo che non sta nella riga va a capo fra cifra e valuta, anche se Intl le ha unite con uno spazio che non si spezza; mai dentro il numero (richiesta 592) */
  function breakMoney(t) {
    if (typeof t !== 'string') return t;
    var out = [], at = 0, re = /(\d[\u00a0\u202f](?=[^\d\s])|[^\d\s][\u00a0\u202f](?=[-−+]?\d))/g, m;
    while ((m = re.exec(t))) { out.push(t.slice(at, re.lastIndex), h('wbr', { key: re.lastIndex })); at = re.lastIndex; }
    return at ? out.concat(t.slice(at)) : t;
  }
  var DEAL_CARD_TEXTS = { it: { noAmount: 'valore non indicato', stale: 'Ferma' }, en: { noAmount: 'value not specified', stale: 'Stalled' }, es: { noAmount: 'valor no indicado', stale: 'Estancada' } };

export { DEAL_CARD_TEXTS, breakMoney, dealMoney, fmtMoney };
