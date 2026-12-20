// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 2 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { statMin } from './statGridCtx';
import { amountParts } from './amountParts';
import '../../../css/zeiras/StatCard.css';

  /* la larghezza, sullo schermo, dei caratteri da a a b del testo di un elemento */
  function charsWidth(el, a, b) {
    var r = document.createRange(), w = document.createTreeWalker(el, 4), n, at = 0, on = false;
    while ((n = w.nextNode())) { var l = n.data.length; if (!on && a < at + l) { r.setStart(n, a - at); on = true; } if (on && b <= at + l) { r.setEnd(n, b - at); break; } at += l; }
    return on && r.getBoundingClientRect ? r.getBoundingClientRect().width : 0;
  }
  /* la cifra si rimpicciolisce fino al corpo del testo (--zr-stat-fit); se non basta, va a capo fra numero e valuta: torna true */
  function fitAmount(el) {
    var t = el.textContent, q = amountParts(t); if (!q) return false;
    var i = t.indexOf(q[1]), k = 1, full, room, g = el.closest('.zr-stat-grid'), st = el.style, need;
    el.classList.add('is-measuring');
    st.setProperty('--zr-stat-fit', 0); need = Math.ceil(Math.max(charsWidth(el, i, i + q[1].length), q[0] ? charsWidth(el, 0, t.indexOf(q[0]) + q[0].length) : 0)) + 1;
    st.setProperty('--zr-stat-need', need + 'px'); if (g) statMin(g); else el.closest('.zr-stat').style.setProperty('--zr-stat-min', need + 'px');
    st.removeProperty('--zr-stat-fit');
    full = charsWidth(el, 0, t.length); room = el.getBoundingClientRect().width;
    for (var n = 0; n < 6 && full > room + .5; n++) { k = Math.floor(k * Math.min(room / full, .995) * 1000) / 1000; st.setProperty('--zr-stat-fit', k); full = charsWidth(el, 0, t.length); room = el.getBoundingClientRect().width; }
    el.classList.remove('is-measuring');
    return full > room + .5;
  }

export { fitAmount };
