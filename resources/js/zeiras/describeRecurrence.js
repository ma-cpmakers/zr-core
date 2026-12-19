// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È describeRecurrence di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { tpl } from './interni/tpl';
import { dfShow } from './interni/dfShow';
import { recLabels } from './interni/RECURRENCE_TEXTS';
import { recCount, recDays, recEvery, recMax, recOf, recOk, recRun } from './interni/REC0';

  function describeRecurrence(value, start, options) {
    var v = recOf(value), L = options && options.L || recLabels(options), every = recEvery(v);
    if (v.repeat !== 'day' && v.repeat !== 'week' && v.repeat !== 'month') return L.none;
    var t = v.repeat === 'day' ? (every === 1 ? L.day : tpl(L.everyDays, { n: every })) : v.repeat === 'week' ? (every === 1 ? L.week : tpl(L.everyWeeks, { n: every })) : (every === 1 ? L.month : tpl(L.everyMonths, { n: every }));
    if (v.repeat === 'week') { var g = recDays(v, start).map(function (d) { return L.daysOn[d]; }); if (g.length) t += tpl(L.onDays, { list: g.length > 1 ? g.slice(0, -1).join(', ') + L.and + g[g.length - 1] : g[0] }); }
    if (v.repeat === 'month' && recOk(start)) t += tpl(L.onMonthDay, { d: +start.slice(8, 10) });
    if (v.end === 'date' && recOk(v.until)) t += tpl(L.untilDate, { date: dfShow(v.until) });
    else if (v.end === 'count') { var n = recCount(v, recMax(options)); t += n === 1 ? L.once : tpl(L.times, { n: n }); }
    var e = recOk(start) ? recRun(start, v, recMax(options)).skipped : (v.except || []).length; /* le date saltate che cadono nella serie */ if (e) t += e === 1 ? L.exceptOne : tpl(L.exceptMany, { n: e });
    return t;
  }

export { describeRecurrence };
