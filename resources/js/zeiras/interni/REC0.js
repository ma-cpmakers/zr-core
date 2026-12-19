// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 3 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.

  var REC0 = { repeat: 'none', every: 1, days: [], end: 'never', until: '', count: 10, except: [] };
  function recOf(v) { return Object.assign({}, REC0, v || {}); }
  function recT(iso) { return Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)); }
  function recIso(t) { return new Date(t).toISOString().slice(0, 10); }
  function recOk(iso) { return typeof iso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(iso) && recIso(recT(iso)) === iso; }
  function recPlus(iso, n) { return recIso(recT(iso) + n * 86400000); }
  function recWeekday(iso) { return (new Date(recT(iso)).getUTCDay() + 6) % 7; } /* 0 = lunedì */
  function recMonths(iso, n) { var y = +iso.slice(0, 4), m = +iso.slice(5, 7) - 1, d = +iso.slice(8, 10), last = new Date(Date.UTC(y, m + n + 1, 0)).getUTCDate(); return recIso(Date.UTC(y, m + n, Math.min(d, last))); } /* il 31 di un mese corto cade sull'ultimo giorno */
  function recEvery(v) { return Math.min(52, Math.max(1, Math.floor(+v.every) || 1)); } /* da 1 a 52 */
  function recCount(v, max) { return Math.min(max, Math.max(1, Math.floor(+v.count) || 1)); } /* da 1 a max */
  function recMax(o) { return Math.max(1, Math.floor(+(o && o.max)) || 60); }
  function recDays(v, start) { var d = (v.days || []).filter(function (x, i, a) { return Number.isInteger(x) && x >= 0 && x <= 6 && a.indexOf(x) === i; }); /* interi da 0 a 6, una volta sola */ return (d.length ? d.slice() : recOk(start) ? [recWeekday(start)] : []).sort(function (a, b) { return a - b; }); }
  /* le date della serie e quante date saltate cadono nella serie: con «Dopo N volte» una data saltata conta fra le N, con «Mai» e «Il giorno» no (le prime max date restano max) */
  function recRun(start, v, max) {
    var out = [], skipped = 0, ex = v.except || [];
    if (!recOk(start)) return { dates: out, skipped: 0 };
    var every = recEvery(v), counted = v.end === 'count', limit = counted ? recCount(v, max) : max;
    var until = v.end === 'date' && recOk(v.until) ? v.until : null;
    function inside(d) { return !until || d <= until; }
    function full() { return out.length + (counted ? skipped : 0) >= limit; }
    function add(d) { if (ex.indexOf(d) >= 0) skipped++; else out.push(d); }
    if (v.repeat === 'day') { for (var d = start, n = 0; !full() && inside(d) && n < 20000; d = recPlus(d, every), n++) add(d); }
    else if (v.repeat === 'week') {
      var days = recDays(v, start), mon = recPlus(start, -recWeekday(start));
      for (var w = 0, n2 = 0; !full() && n2 < 2000; w += every, n2++) {
        if (!inside(recPlus(mon, w * 7))) break;
        for (var i = 0; i < days.length && !full(); i++) { var x = recPlus(mon, w * 7 + days[i]); if (x >= start && inside(x)) add(x); } /* mai prima dell'inizio */
      }
    } else if (v.repeat === 'month') { for (var k = 0, n3 = 0; !full() && n3 < 2000; k += every, n3++) { var y = recMonths(start, k); if (!inside(y)) break; add(y); } }
    else add(start);
    return { dates: out, skipped: skipped };
  }

export { recCount, recDays, recEvery, recMax, recOf, recOk, recRun };
