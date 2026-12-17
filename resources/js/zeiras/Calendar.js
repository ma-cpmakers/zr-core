// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È Calendar di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { Button } from './Button';
import { TONES } from './interni/TONES';
import { tpl } from './interni/tpl';
import { useId } from './AppShell';
import { useEffect } from './interni/useEffect';
import { CALENDAR_LABELS } from './CALENDAR_LABELS';
import { CALENDAR_MOVE_TEXTS, DAY_MS, addMonths, isoOfT } from './interni/CALENDAR_MOVE_TEXTS';
import { localTodayIso, tOfIso } from './interni/tOfIso';
import { useCompLabels } from './interni/useCompLabels';
import '../../css/zeiras/Calendar.css';

  function Calendar(p) {
    var id = useId('cal');
    var loc = p.locale || 'it-IT';
    var L = Object.assign({}, CALENDAR_LABELS, p.labels || {});
    var variant = p.variant === 'month' || p.variant === 'week' ? p.variant : 'picker';
    var T = useCompLabels(CALENDAR_MOVE_TEXTS, p.labels, 'Calendar'), canMove = variant === 'month' && !!p.onEventMove;
    var ms = useState(null), mv = ms[0], mvRef = useRef(null), drag = useRef(null), dragged = useRef(false), refocus = useRef(null), sd = useState('');
    mvRef.current = mv;
    function setMv(v) { mvRef.current = v; ms[1](v); }
    function say(t, o) { var x = tpl(t, o); sd[1](function (v) { return v === x ? x + '\u00a0' : x; }); } /* lo stesso annuncio due volte di fila si sente due volte (R3 e R1 della revisione del lotto 0620) */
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
    useEffect(function () { /* Esc durante lo spostamento rende il fuoco all'evento, anche dopo il ritorno al suo mese (richiesta 524) */
      var r = refocus.current, root = rootRef.current; if (!r || !root) return;
      var b = root.querySelector('[data-ev="' + (window.CSS && CSS.escape ? CSS.escape(r) : r) + '"]'); if (b) { refocus.current = null; b.focus(); }
    });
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
    var evIndex = {}, target = mv ? (mv.ptr ? mv.to : cursor) : null;
    useEffect(function () { if (mv && mv.ptr && !evIndex[mv.key]) { drag.current = null; setMv(null); } }); /* l'evento trascinato non c'è più (events cambiati durante il trascinamento): il trascinamento finisce (R6) */
    function dayText(iso) { return fLong.format(tOfIso(iso)); }
    function pick(f) { setMv({ ev: f.ev, key: f.key, from: f.from }); if (f.from !== cursor) go(f.from, false); say(T.picked, { event: f.ev.label }); }
    function endMove(m, back) { setMv(null); say(T.cancelled, { event: m.ev.label }); if (back) { if (m.from !== cursor) go(m.from, false); refocus.current = m.key; } }
    function place(m, t, keep) { /* un solo onEventMove per rilascio; mai su un giorno che non si può scegliere */
      if (!t || t === m.from) return endMove(m, keep);
      if (off(t)) { say(T.refused, { day: dayText(t), event: m.ev.label }); if (!keep) setMv(null); return; }
      setMv(null); p.onEventMove(m.ev, t); say(T.moved, { event: m.ev.label, day: dayText(t) });
    }
    function dayAt(x, y) { var el = document.elementFromPoint(x, y), root = rootRef.current, td = el && el.closest ? el.closest('.zr-cal-cell') : null; if (!td || !root || !root.contains(td)) return null; var b = td.querySelector('[data-iso]'); return b ? b.getAttribute('data-iso') : null; }
    function evDown(ev, e, key, iso) {
      dragged.current = false; if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      drag.current = { ev: e, key: key, from: iso, x: ev.clientX, y: ev.clientY, pid: ev.pointerId, on: false };
      try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (er) {}
    }
    function evMove(ev) {
      var d = drag.current; if (!d || d.pid !== ev.pointerId || d.dead) return;
      if (!d.on) { if (Math.abs(ev.clientX - d.x) + Math.abs(ev.clientY - d.y) < 6) return; d.on = true; } /* sotto i 6 px è ancora un clic */
      var t = dayAt(ev.clientX, ev.clientY), m = mvRef.current; if (!m || !m.ptr || m.to !== t) setMv({ ev: d.ev, key: d.key, from: d.from, to: t, ptr: true });
    }
    function evUp(ev) {
      var d = drag.current; if (!d || d.pid !== ev.pointerId) return; drag.current = null; if (!d.on) return;
      dragged.current = true; setTimeout(function () { dragged.current = false; }, 0); /* il clic che segue il rilascio non apre l'evento */
      if (d.dead) return;
      place(d, dayAt(ev.clientX, ev.clientY), false);
    }
    function evCancel() { var d = drag.current; drag.current = null; if (d && d.on) setMv(null); }
    function onKey(e) {
      var k = e.key, t = null;
      if (canMove) {
        var m = mvRef.current, evk = e.target && e.target.getAttribute ? e.target.getAttribute('data-ev') : null;
        if (m && k === 'Escape') { e.preventDefault(); e.stopPropagation(); if (m.ptr) { if (drag.current) drag.current.dead = true; endMove(m, false); } else endMove(m, true); return; } /* Esc col puntatore: il rilascio che segue non apre l'evento */
        if (m && !m.ptr && (k === 'Enter' || k === ' ')) { e.preventDefault(); if (!e.repeat) place(m, cursor, true); return; }
        if (!m && evk && evIndex[evk] && (k === ' ' || (k === 'Enter' && !p.onEventClick))) { e.preventDefault(); if (!e.repeat) pick(evIndex[evk]); return; }
      }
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
          var mk = canMove ? mvRef.current : null; /* durante lo spostamento con la tastiera il giorno scelto si annuncia a ogni freccia */
          if (mk && !mk.ptr) say(off(t) ? T.refused : '{day}', { day: dayText(t), event: mk.ev.label });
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
          return h('td', { key: iso, role: 'gridcell', 'aria-selected': iso === sel, className: cx('zr-cal-cell', out && 'is-outside', target === iso && (off(iso) ? 'is-drop-off' : 'is-drop')) },
            dayButton(iso, t),
            variant === 'month' && list.length ? h('ul', { className: 'zr-cal-evs' },
              shown.map(function (e, k) {
                var tone = TONES.indexOf(e.tone) >= 0 ? e.tone : 'pine';
                var ek = iso + '|' + (e.id != null ? e.id : k), cls = cx('zr-cal-ev', 'zr-cal-ev-' + tone, e.overdue && 'is-overdue', mv && mv.key === ek && 'is-moving');
                var c = p.renderEvent ? p.renderEvent(e) : e.label; /* renderEvent: il contenuto dell'evento lo dà il modulo (richiesta 524) */
                if (e.overdue) c = [h(Icon, { key: 'i', name: 'clock', size: 12 }), h('span', { key: 't' }, c), h('span', { key: 's', className: 'zr-visually-hidden' }, ', ' + T.overdue)]; /* in ritardo: corallo, l'orologio e il testo, mai il solo colore */
                if (canMove) evIndex[ek] = { ev: e, key: ek, from: iso };
                return h('li', { key: e.id || k }, p.onEventClick || canMove
                  ? h('button', Object.assign({ type: 'button', tabIndex: iso === cursor ? 0 : -1, className: cls, onClick: function () { if (dragged.current) return; if (p.onEventClick) p.onEventClick(e); } },
                      canMove ? { 'data-ev': ek, 'aria-describedby': id + '-mh', onPointerDown: function (ev) { evDown(ev, e, ek, iso); }, onPointerMove: evMove, onPointerUp: evUp, onPointerCancel: evCancel, onLostPointerCapture: function (ev) { var d = drag.current; if (d && d.pid === ev.pointerId) evCancel(); } } : null), c)
                  : h('span', { className: cls }, c));
              }),
              list.length > shown.length ? h('li', { key: 'more' }, h('button', { type: 'button', tabIndex: iso === cursor ? 0 : -1, className: 'zr-cal-more', onClick: function () { if (p.onMore) p.onMore(iso); else choose(iso); } }, L.more(list.length - shown.length))) : null) : null);
        })));
      }
      body = h('table', { role: 'grid', 'aria-labelledby': titleId, className: 'zr-cal-grid', onKeyDown: onKey },
        h('thead', null, h('tr', null, Array.from({ length: 7 }, function (_, i) { var t = from + i * DAY_MS; return h('th', { key: i, scope: 'col', abbr: fWdL.format(t) }, fWdS.format(t)); }))),
        h('tbody', null, rows));
    }
    /* chi porta il fuoco fuori dal calendario non se lo vede riportare dal mese che arriva dopo; un giorno tolto dal cambio di mese non conta (Chromium dà focusout anche lì) */
    function onOut(e) { var t = e.target, r = e.relatedTarget, root = rootRef.current; if (root && r && root.contains(r)) return; Promise.resolve().then(function () { if (t.isConnected && !(rootRef.current && rootRef.current.contains(document.activeElement))) { moveFocus.current = null; var m = mvRef.current; if (m && !m.ptr) endMove(m, false); } }); } /* il fuoco che esce annulla lo spostamento con la tastiera */
    return h('div', { ref: rootRef, className: cx('zr-cal', 'is-' + variant, p.className, mv && mv.ptr && 'is-dragging', mv && mv.ptr && mv.to && off(mv.to) && 'is-no-drop'), onBlur: onOut }, head, body,
      canMove ? h('span', { id: id + '-mh', hidden: true }, T.moveHint) : null,
      canMove ? h('span', { className: 'zr-visually-hidden', role: 'status', 'aria-live': 'polite' }, sd[0]) : null);
  }

export { Calendar };
