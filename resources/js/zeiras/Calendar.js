// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È Calendar di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Button } from './Button';
import { TONES } from './interni/TONES';
import { useId } from './AppShell';
import { useEffect } from './interni/useEffect';
import { CALENDAR_LABELS } from './CALENDAR_LABELS';
import { DAY_MS, addMonths, isoOfT } from './interni/DAY_MS';
import { localTodayIso, tOfIso } from './interni/tOfIso';
import '../../css/zeiras/Calendar.css';

  function Calendar(p) {
    var id = useId('cal');
    var loc = p.locale || 'it-IT';
    var L = Object.assign({}, CALENDAR_LABELS, p.labels || {});
    var variant = p.variant === 'month' || p.variant === 'week' ? p.variant : 'picker';
    var today = p.today || localTodayIso();
    var ctrl = p.value !== undefined;
    var vs = useState(p.defaultValue || null), sel = ctrl ? p.value : vs[0];
    var mctrl = variant !== 'week' && p.month != null; /* il mese in vista dato da chi usa il calendario, con onMonthChange (richiesta 487) */
    var inMonth = function () { return sel && sel.slice(0, 7) === p.month ? sel : p.month + '-01'; };
    var cs = useState(mctrl ? inMonth() : sel || (p.defaultMonth ? p.defaultMonth + '-01' : today)), cursor = cs[0];
    var shown = useRef(null); /* in attesa del mese chiesto il cursore resta il giorno mostrato, non l'1 (richiesta 488) */
    if (mctrl && cursor.slice(0, 7) !== p.month) cursor = shown.current && shown.current.slice(0, 7) === p.month ? shown.current : inMonth();
    shown.current = cursor;
    var moveFocus = useRef(null), rootRef = useRef(null), asked = useRef([]), prevMonth = useRef(p.month); /* asked: i mesi chiesti a onMonthChange e non ancora arrivati */
    useEffect(function () { if (ctrl && p.value) cs[1](p.value); }, [p.value]);
    var wk = p.weekStartsOn != null ? p.weekStartsOn : 1;
    var dow = function (t) { return (new Date(t).getUTCDay() - wk + 7) % 7; };
    var ct = tOfIso(cursor);
    var from, n;
    if (variant === 'week') { from = ct - dow(ct) * DAY_MS; n = 7; }
    else {
      var first = tOfIso(cursor.slice(0, 7) + '-01');
      var days = new Date(Date.UTC(new Date(first).getUTCFullYear(), new Date(first).getUTCMonth() + 1, 0)).getUTCDate();
      from = first - dow(first) * DAY_MS;
      n = variant === 'picker' ? 42 : Math.ceil((dow(first) + days) / 7) * 7;
    }
    var fromIso = isoOfT(from), toIso = isoOfT(from + (n - 1) * DAY_MS);
    var month = cursor.slice(0, 7);
    useEffect(function () { if (p.onRangeChange) p.onRangeChange({ from: fromIso, to: toIso }); }, [fromIso, toIso]);
    useEffect(function () {
      /* il giorno che deve prendere il fuoco: col mese controllato arriva al render in cui il mese nuovo c'è; se il genitore dà un altro mese, il giorno del cursore;
         mai a chi ha il fuoco fuori dal calendario (richiesta 488) */
      var changed = mctrl && prevMonth.current !== p.month, q = asked.current, mid = false;
      prevMonth.current = p.month;
      if (changed) {
        var i = q.lastIndexOf(p.month);
        if (i >= 0 && i < q.length - 1) mid = true; /* la risposta a una richiesta di prima: si aspetta ancora l'ultima */
        else { q.length = 0; if (cs[0].slice(0, 7) !== p.month) cs[1](cursor); } /* l'ultimo mese chiesto, o un altro che il genitore ha scelto: il cursore è il suo */
      }
      var m = moveFocus.current, root = rootRef.current;
      if (!m || !root || (m.iso !== cursor && !changed)) return;
      if (!mid && !q.length) moveFocus.current = null; /* con mesi chiesti ancora in viaggio il bersaglio resta per l'ultima risposta */
      var a = document.activeElement;
      if (a && a !== document.body && !(root.contains(a) && a.classList.contains('zr-cal-day'))) { moveFocus.current = null; return; }
      var b = root.querySelector('[data-iso="' + cursor + '"]'); if (b) b.focus();
    }, [cursor, p.month]);
    var fmt = function (o) { return new Intl.DateTimeFormat(loc, Object.assign({ timeZone: 'UTC' }, o)); };
    var fLong = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), fWdS = fmt({ weekday: 'short' }), fWdL = fmt({ weekday: 'long' });
    var titleText = fmt({ month: 'long', year: 'numeric' }).format(ct);
    titleText = titleText.charAt(0).toLocaleUpperCase(loc) + titleText.slice(1);
    var marked = p.marked || [];
    var evs = {}; (p.events || []).forEach(function (e) { (evs[e.date] = evs[e.date] || []).push(e); });
    function off(iso) { return (p.min && iso < p.min) || (p.max && iso > p.max) || (p.isDisabled ? !!p.isDisabled(iso) : false); }
    function setCursor(iso, again) { /* anche verso il mese mostrato, se ne era stato chiesto un altro */
      var m = iso.slice(0, 7), q = asked.current, last = mctrl && q.length ? q[q.length - 1] : month;
      cs[1](iso); if (variant !== 'week' && p.onMonthChange && (m !== last || (mctrl && m !== p.month && again !== false))) { if (mctrl) q.push(m); p.onMonthChange(m); } /* un mese chiesto e mai arrivato si chiede di nuovo, non a ogni ripetizione del tasto tenuto premuto */
    }
    function aim(iso) { moveFocus.current = { iso: iso, month: month }; }
    function choose(iso) { if (off(iso)) return; moveFocus.current = null; if (iso !== cursor) aim(iso); setCursor(iso); if (!ctrl) vs[1](iso); if (p.onChange) p.onChange(iso); }
    function go(iso, focus, held) { if (iso === cursor) return; moveFocus.current = null; if (focus) aim(iso); setCursor(iso, !held); }
    /* un mese (o una settimana) tutto prima di min o tutto dopo max: le frecce e la tastiera non ci vanno (richiesta 487) */
    function outside(iso) {
      if (variant === 'week') { var w = tOfIso(iso) - dow(tOfIso(iso)) * DAY_MS; return !!((p.min && isoOfT(w + 6 * DAY_MS) < p.min) || (p.max && isoOfT(w) > p.max)); }
      var m = iso.slice(0, 7); return !!((p.min && m < p.min.slice(0, 7)) || (p.max && m > p.max.slice(0, 7)));
    }
    function step(k) { return variant === 'week' ? isoOfT(ct + k * 7 * DAY_MS) : addMonths(cursor, k); }
    function shift(k) { var t = step(k); if (!outside(t)) go(t, false); }
    var prevOff = outside(step(-1)), nextOff = outside(step(1));
    function onKey(e) {
      var k = e.key, t = null;
      if (k === 'ArrowLeft') t = isoOfT(ct - DAY_MS);
      else if (k === 'ArrowRight') t = isoOfT(ct + DAY_MS);
      else if (k === 'ArrowUp' && variant !== 'week') t = isoOfT(ct - 7 * DAY_MS);
      else if (k === 'ArrowDown' && variant !== 'week') t = isoOfT(ct + 7 * DAY_MS);
      else if (k === 'Home') t = isoOfT(ct - dow(ct) * DAY_MS);
      else if (k === 'End') t = isoOfT(ct + (6 - dow(ct)) * DAY_MS);
      else if (k === 'PageUp') t = variant === 'week' ? isoOfT(ct - 7 * DAY_MS) : addMonths(cursor, e.shiftKey ? -12 : -1);
      else if (k === 'PageDown') t = variant === 'week' ? isoOfT(ct + 7 * DAY_MS) : addMonths(cursor, e.shiftKey ? 12 : 1);
      if (t) {
        e.preventDefault();
        if (!outside(t)) {
          /* Pagina su e giù verso un mese in parte fuori: il giorno sceglibile più vicino (richiesta 488) */
          if (k === 'PageUp' || k === 'PageDown') { if (p.min && t < p.min) t = p.min; if (p.max && t > p.max) t = p.max; }
          go(t, true, e.repeat);
        }
      }
    }
    function dayButton(iso, t, extra) {
      var dis = off(iso), list = evs[iso] || [], isMarked = marked.indexOf(iso) >= 0;
      var name = fLong.format(t) + (isMarked ? ', ' + L.marked : '') + (list.length ? ', ' + L.events(list.length) : '');
      return h('button', { type: 'button', 'data-iso': iso, tabIndex: iso === cursor ? 0 : -1, className: cx('zr-cal-day', iso === sel && 'is-selected', iso === today && 'is-today', dis && 'is-disabled', isMarked && 'is-marked'),
        'aria-label': name, 'aria-current': iso === today ? 'date' : undefined, 'aria-disabled': dis ? 'true' : undefined, 'aria-pressed': variant === 'week' ? iso === sel : undefined,
        onFocus: function () { if (iso !== cursor && (variant === 'week' || iso.slice(0, 7) === month)) setCursor(iso); }, /* le frecce ripartono dal giorno col fuoco; un giorno di un altro mese cambia mese solo al clic */ onClick: function () { choose(iso); } }, extra, h('span', { className: 'zr-cal-num' }, new Date(t).getUTCDate()), isMarked ? h('span', { className: 'zr-cal-dot', 'aria-hidden': true }) : null);
    }
    var titleId = id + '-t';
    var head = h('div', { className: 'zr-cal-head' },
      h('div', { id: titleId, className: 'zr-cal-title', 'aria-live': 'polite' }, titleText),
      h('div', { className: 'zr-cal-nav' },
        h(Button, { variant: 'ghost', size: 'sm', icon: 'chevronLeft', 'aria-label': variant === 'week' ? L.prevWeek : L.prevMonth, 'aria-disabled': prevOff ? true : undefined, onClick: function () { shift(-1); } }),
        h(Button, { variant: 'ghost', size: 'sm', icon: 'chevron', 'aria-label': variant === 'week' ? L.nextWeek : L.nextMonth, 'aria-disabled': nextOff ? true : undefined, onClick: function () { shift(1); } })));
    var body;
    if (variant === 'week') {
      body = h('div', { role: 'group', 'aria-labelledby': titleId, className: 'zr-cal-week', onKeyDown: onKey },
        Array.from({ length: 7 }, function (_, i) {
          var t = from + i * DAY_MS, iso = isoOfT(t);
          return h('div', { key: iso, className: 'zr-cal-week-cell' }, dayButton(iso, t, h('span', { className: 'zr-cal-wd', 'aria-hidden': true }, fWdS.format(t))));
        }));
    } else {
      var rows = [];
      for (var r = 0; r < n / 7; r++) {
        rows.push(h('tr', { key: r }, Array.from({ length: 7 }, function (_, i) {
          var t = from + (r * 7 + i) * DAY_MS, iso = isoOfT(t), out = iso.slice(0, 7) !== month, list = evs[iso] || [];
          var max = p.maxEvents || 3, shown = list.length > max ? list.slice(0, max - 1) : list;
          return h('td', { key: iso, role: 'gridcell', 'aria-selected': iso === sel, className: cx('zr-cal-cell', out && 'is-outside') },
            dayButton(iso, t),
            variant === 'month' && list.length ? h('ul', { className: 'zr-cal-evs' },
              shown.map(function (e, k) {
                var tone = TONES.indexOf(e.tone) >= 0 ? e.tone : 'pine';
                return h('li', { key: e.id || k }, p.onEventClick
                  ? h('button', { type: 'button', tabIndex: iso === cursor ? 0 : -1, className: cx('zr-cal-ev', 'zr-cal-ev-' + tone), onClick: function () { p.onEventClick(e); } }, e.label)
                  : h('span', { className: cx('zr-cal-ev', 'zr-cal-ev-' + tone) }, e.label));
              }),
              list.length > shown.length ? h('li', { key: 'more' }, h('button', { type: 'button', tabIndex: iso === cursor ? 0 : -1, className: 'zr-cal-more', onClick: function () { if (p.onMore) p.onMore(iso); else choose(iso); } }, L.more(list.length - shown.length))) : null) : null);
        })));
      }
      body = h('table', { role: 'grid', 'aria-labelledby': titleId, className: 'zr-cal-grid', onKeyDown: onKey },
        h('thead', null, h('tr', null, Array.from({ length: 7 }, function (_, i) { var t = from + i * DAY_MS; return h('th', { key: i, scope: 'col', abbr: fWdL.format(t) }, fWdS.format(t)); }))),
        h('tbody', null, rows));
    }
    /* chi porta il fuoco fuori dal calendario non se lo vede riportare dal mese che arriva dopo; un giorno tolto dal cambio di mese non conta (Chromium dà focusout anche lì) */
    function onOut(e) { var t = e.target, r = e.relatedTarget, root = rootRef.current; if (root && r && root.contains(r)) return; Promise.resolve().then(function () { if (t.isConnected && !(rootRef.current && rootRef.current.contains(document.activeElement))) moveFocus.current = null; }); }
    return h('div', { ref: rootRef, className: cx('zr-cal', 'is-' + variant, p.className), onBlur: onOut }, head, body);
  }

export { Calendar };
