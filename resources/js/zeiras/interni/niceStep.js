// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 2 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { niceMax } from './niceMax';

  /* il passo delle tacche quando l'asse scende sotto zero (richiesta 335): 1, 2, 2,5, 5 per una potenza di 10 */
  function niceStep(v) { if (!(v > 0)) return 1; var e = Math.pow(10, Math.floor(Math.log10(v))), n = v / e; var st = [1, 2, 2.5, 5, 10]; for (var i = 0; i < st.length; i++) if (n <= st[i] + 1e-9) return st[i] * e; return 10 * e; }
  /* le tacche dell'asse Y: da 0 al massimo in quarti, come sempre; con un valore sotto zero (richiesta 335) da un valore tondo
     sotto il minimo a uno sopra il massimo, a passo tondo, con lo 0 fra le tacche */
  function yScale(vals, m) {
    var hi = Math.max.apply(null, vals.concat([1])), lo = Math.min.apply(null, vals.concat([0]));
    if (lo >= 0) { var max = niceMax(hi); return { lo: 0, hi: max, ticks: [0, .25, .5, .75, 1].map(function (t) { return max * t; }) }; }
    var top = Math.max.apply(null, vals.concat([0])), span = top - lo;
    var giri = function (st) { return Math.ceil(top / st - 1e-9) - Math.floor(lo / st + 1e-9); };
    m = m || 6; var step = niceStep(span / m); while (giri(step) > m) step = niceStep(step * 1.01); /* il passo tondo più fitto che sta in m intervalli: un millesimo sotto zero non prende un terzo del grafico */
    var a = Math.floor(lo / step + 1e-9), b = Math.max(Math.ceil(top / step - 1e-9), a + 1), ticks = [];
    for (var i = a; i <= b; i++) ticks.push(+(i * step).toPrecision(12) || 0);
    return { lo: ticks[0], hi: ticks[ticks.length - 1], ticks: ticks };
  }
  var PADM = { l: 6, r: 6, t: 6, b: 6 }; /* il margine del LineChart mini: quanto basta al tratto e al punto di oggi (r 4,5 + bordo), richiesta 430 */

export { PADM, yScale };
