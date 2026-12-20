// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 14 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './h';
import { cx } from './cx';
import { tpl } from './tpl';

  /* ---------- Form ---------- */
  /* sotto il campo: aiuto o errore e, da `from` in su, il conto dei caratteri (Field e RichTextField) */
  function fieldFoot(cnt, n, cid, msg) {
    return h('div', { className: 'zr-field-foot' }, msg,
        cid ? h('span', { id: cid, className: cx('zr-field-count', n === cnt.max && 'is-full', n > cnt.max && 'is-over') }, cnt.text ? tpl(cnt.text, { n: cnt.format ? cnt.format(n) : n, max: cnt.format ? cnt.format(cnt.max) : cnt.max }) : n + '/' + cnt.max) : null,
        h('span', { className: 'zr-visually-hidden', 'aria-live': 'polite' }, n >= cnt.max ? (cnt.full || 'Limite raggiunto: {max} caratteri').replace('{max}', function () { return cnt.max; }) : ''));
  }

export { fieldFoot };
