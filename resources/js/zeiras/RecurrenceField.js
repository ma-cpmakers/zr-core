// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È RecurrenceField di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Label } from './Label';
import { tpl } from './interni/tpl';
import { useEffect } from './interni/useEffect';
import { useId } from './interni/uid';
import { Field } from './Field';
import { RadioGroup } from './RadioGroup';
import { dfShow } from './interni/dfShow';
import { DateField } from './DateField';
import { useCompLabels } from './interni/useCompLabels';
import { TimeField } from './TimeField';
import { RECURRENCE_TEXTS } from './interni/RECURRENCE_TEXTS';
import { recCount, recDays, recEvery, recMax, recOf, recOk } from './interni/REC0';
import { expandRecurrence } from './expandRecurrence';
import { describeRecurrence } from './describeRecurrence';
import { checkRecurrence } from './checkRecurrence';
import '../../css/zeiras/RecurrenceField.css';

  /* un intero da min a max scritto a cifre: il campo tiene le sole cifre, fino a max; il valore cambia solo con un numero da min in su, e lasciando il campo torna quello del valore */
  function RecNumber(p) {
    var dSt = useState(null), draft = dSt[0];
    return h(Field, { label: p.label, inputMode: 'numeric', autoComplete: 'off', value: draft != null ? draft : String(p.value),
      onChange: function (e) { var s = e.target.value.replace(/\D/g, '').slice(0, 4), n = +s; if (s && n > p.max) { s = String(p.max); n = p.max; } dSt[1](s); if (s && n >= 1) p.onChange(n); },
      onBlur: function () { dSt[1](null); } });
  }
  function RecurrenceField(p) {
    var L = useCompLabels(RECURRENCE_TEXTS, p.labels, 'RecurrenceField'), max = recMax(p), skipRef = useRef(null);
    var ctrl = p.value !== undefined, iSt = useState(function () { return recOf(p.defaultValue); });
    var v = ctrl ? recOf(p.value) : iSt[0], start = p.start, id = useId('rec');
    var mSt = useState(false); useEffect(function () { var t = setTimeout(function () { mSt[1](true); }, 100); return function () { clearTimeout(t); }; }, []); /* la sintesi si monta vuota e si riempie in un altro momento: il primo testo è un cambiamento, e si annuncia (con React 18 l'effetto cade nello stesso compito della resa) */
    function change(o) { var n = Object.assign({}, v, o); if (!ctrl) iSt[1](n); if (p.onChange) p.onChange(n); } /* onChange riceve la serie intera */
    var all = expandRecurrence(start, v, { max: max }), res = checkRecurrence(all, p.check, { L: L }), dates = res.included, out = res.excluded;
    var rep = v.repeat === 'day' || v.repeat === 'week' || v.repeat === 'month' ? v.repeat : 'none', on = rep !== 'none';
    var days = recDays(v, start), except = v.except || [];
    var sum = describeRecurrence(v, start, { L: L, max: max }) + (p.time && /^\d{2}:\d{2}$/.test(v.time || '') ? tpl(L.at, { time: v.time }) : '')
      + (on && dates.length ? (dates.length === 1 ? L.datesOne : tpl(L.datesMany, { n: dates.length })) + dates.slice(0, 4).map(function (d) { return dfShow(d); }).join(', ') + (dates.length > 4 ? '…' : '') : '')
      + (out.length ? (out.length === 1 ? L.outOne : tpl(L.outMany, { n: out.length })) : '');
    return h('fieldset', { className: cx('zr-recurrence', p.className) },
      h('legend', { className: 'zr-recurrence-legend' }, p.label || L.legend),
      h('div', { className: 'zr-recurrence-row' },
        h(Field, { as: 'select', label: L.repeat, value: rep, options: [{ value: 'none', label: L.none }, { value: 'day', label: L.day }, { value: 'week', label: L.week }, { value: 'month', label: L.month }],
          onChange: function (e) { change({ repeat: e.target.value }); } }),
        on ? h(RecNumber, { key: rep, label: rep === 'day' ? L.howManyDays : rep === 'week' ? L.howManyWeeks : L.howManyMonths, value: recEvery(v), max: 52, onChange: function (n) { change({ every: n }); } }) : null),
      rep === 'week' ? h('div', { className: 'zr-recurrence-days', role: 'group', 'aria-labelledby': id + '-days' },
        h('span', { className: 'zr-field-label zr-recurrence-days-label', id: id + '-days' }, L.whichDays),
        h('div', { className: 'zr-recurrence-days-row' }, L.dayShort.map(function (s, j) {
          var lit = days.indexOf(j) >= 0;
          return h('button', { key: j, type: 'button', className: cx('zr-recurrence-day', lit && 'is-on'), 'aria-pressed': lit, 'aria-label': L.dayNames[j],
            onClick: function () { var n = lit ? days.filter(function (x) { return x !== j; }) : days.concat([j]).sort(function (a, b) { return a - b; }); if (n.length) change({ days: n }); } }, s); /* l'ultimo giorno acceso non si spegne */
        }))) : null,
      on ? h(RadioGroup, { label: L.ends, value: v.end === 'date' || v.end === 'count' ? v.end : 'never', onChange: function (x) { change({ end: x }); },
        options: [{ value: 'never', label: tpl(L.never, { max: max }) }, { value: 'date', label: L.onDate }, { value: 'count', label: L.after }] }) : null,
      on && v.end === 'date' ? h(DateField, { label: L.until, value: v.until || '', min: recOk(start) ? start : undefined, onChange: function (x) { change({ until: x }); } }) : null,
      on && v.end === 'count' ? h(RecNumber, { label: L.count, value: recCount(v, max), max: max, onChange: function (n) { change({ count: n }); } }) : null,
      on ? h('div', { className: 'zr-recurrence-skip', ref: skipRef },
        h(DateField, { label: L.skip, hint: L.skipHint, value: '', min: recOk(start) ? start : undefined, isDisabled: function (x) { return all.indexOf(x) < 0 && except.indexOf(x) < 0; }, onChange: function (x) { if (x && except.indexOf(x) < 0 && all.indexOf(x) >= 0) change({ except: except.concat([x]).sort() }); } }),
        except.length ? h('ul', { className: 'zr-recurrence-chips', 'aria-label': L.skipped }, except.map(function (d) {
          return h('li', { key: d }, h(Label, { onRemove: function () { change({ except: except.filter(function (x) { return x !== d; }) }); var f = skipRef.current && skipRef.current.querySelector('input'); if (f) f.focus(); }, removeLabel: L.remove }, dfShow(d)));
        })) : null) : null,
      p.time ? h(TimeField, { label: L.time, value: v.time || '', onChange: function (x) { change({ time: x }); } }) : null,
      h('p', { className: 'zr-field-msg zr-recurrence-summary', 'aria-live': 'polite' }, mSt[0] ? sum : ''),
      out.length ? h('ul', { className: 'zr-recurrence-out', 'aria-label': L.excluded }, out.map(function (x) { return h('li', { key: x.date }, h('b', null, dfShow(x.date)), ' · ' + x.reason); })) : null,
      p.hint ? h('p', { className: 'zr-field-msg' }, p.hint) : null);
  }

export { RecurrenceField };
