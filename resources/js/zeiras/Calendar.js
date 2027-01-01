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
import { TOUCH_SLOP, TOUCH_WAIT, touchBusy, touchHold, touchScroller, touchSpeed, touchState } from './interni/TOUCH_WAIT';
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
    var ms = useState(null), mv = ms[0], mvRef = useRef(null), drag = useRef(null), tapWait = useRef(null), dragged = useRef(false), refocus = useRef(null), sd = useState('');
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
    var marked = p.marked || [], avail = variant === 'picker' && !!p.availability; /* availability: si sceglie solo un giorno di marked; gli altri grigi senza barra, detti «non disponibile» (richiesta 654) */
    var evs = {}; (p.events || []).forEach(function (e) { (evs[e.date] = evs[e.date] || []).push(e); });
    function shut(iso) { return (p.min && iso < p.min) || (p.max && iso > p.max) || (p.isDisabled ? !!p.isDisabled(iso) : false); }
    function off(iso) { return shut(iso) || (avail && marked.indexOf(iso) < 0); }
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
    useEffect(function () { if (mv && mv.ptr && !evIndex[mv.key]) { holdEnd(drag.current); drag.current = null; setMv(null); } }); /* l'evento trascinato non c'è più (events cambiati durante il trascinamento): il trascinamento finisce (R6) */
    /* gli eventi che si spostano, e i giorni che li hanno, ascoltano il dito dal loro primo disegno, senza passive: Chromium decide quando il dito si posa se i suoi touchmove si possono fermare. Il giorno sempre, a ogni larghezza (il telefono girato non ridisegna il calendario; touchHold ferma la pagina solo a evento preso): sugli altri giorni la pagina scorre senza aspettare (richiesta 526, R4; terza lettura, R1) */
    useEffect(function () { var el = rootRef.current; if (canMove && el) el.querySelectorAll('.zr-cal-ev[data-ev]').forEach(function (b) { var c = b.closest('.zr-cal-cell'); b.addEventListener('touchmove', touchHold, { passive: false }); if (c) c.addEventListener('touchmove', touchHold, { passive: false }); }); }); /* sotto i 720 px il dito si posa accanto al punto: ascolta anche il giorno che ha i punti (N1) */
    useEffect(function () { return function () { holdEnd(drag.current); clearTimeout(tapWait.current); }; }, []); /* smontato mentre il dito tiene un evento: la copia e gli ascolti finiscono con lui */
    function dayText(iso) { return fLong.format(tOfIso(iso)); }
    function pick(f) { setMv({ ev: f.ev, key: f.key, from: f.from }); if (f.from !== cursor) go(f.from, false); say(T.picked, { event: f.ev.label }); }
    function endMove(m, back) { setMv(null); say(T.cancelled, { event: m.ev.label }); if (back) { if (m.from !== cursor) go(m.from, false); refocus.current = m.key; } }
    function place(m, t, keep) { /* un solo onEventMove per rilascio; mai su un giorno che non si può scegliere */
      if (!t || t === m.from) return endMove(m, keep);
      if (off(t)) { say(T.refused, { day: dayText(t), event: m.ev.label }); if (!keep) setMv(null); return; }
      setMv(null); p.onEventMove(m.ev, t); say(T.moved, { event: m.ev.label, day: dayText(t) });
    }
    function dayAt(x, y) { var el = document.elementFromPoint(x, y), root = rootRef.current, td = el && el.closest ? el.closest('.zr-cal-cell') : null; if (!td || !root || !root.contains(td)) return null; var b = td.querySelector('[data-iso]'); return b ? b.getAttribute('data-iso') : null; }
    function evDown(ev, e, key, iso, el) {
      var near = !!el; el = el || ev.currentTarget;
      if (drag.current || (ev.pointerType !== 'mouse' && touchBusy)) return; /* un puntatore alla volta: un secondo dito, il palmo o il mouse durante una presa non la tolgono al primo (revisione del lotto 0622, R1) */
      dragged.current = false; if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      var d = drag.current = { ev: e, key: key, from: iso, x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, pid: ev.pointerId, on: false, near: near };
      if (ev.pointerType !== 'mouse') { /* col dito e con la penna una pressione ferma di 250 ms prende l'evento, come le schede di DealPipeline e KanbanBoard; prima la pagina scorre (richiesta 526) */
        d.touch = true; touchState(true, false); d.el = el; d.timer = setTimeout(function () { holdTake(d); }, TOUCH_WAIT);
      }
      try { el.setPointerCapture(ev.pointerId); } catch (er) {}
    }
    /* sotto i 720 px l'evento è un punto di 6 px: col dito e con la penna la pressione ferma accanto al punto (entro 12 px dal centro) prende il punto più vicino, e nessuna area più larga copre i punti vicini, il «+N» o il giorno (revisione del lotto 0622, N1) */
    function cellDown(ev) {
      if (ev.pointerType === 'mouse' || drag.current || touchBusy || (ev.target.closest && ev.target.closest('button'))) return;
      var best = null, bd = 12, day = ev.currentTarget.querySelector('[data-iso]'), r0 = day && day.getBoundingClientRect();
      if (r0) bd = Math.min(bd, Math.hypot(Math.max(r0.left - ev.clientX, 0, ev.clientX - r0.right), Math.max(r0.top - ev.clientY, 0, ev.clientY - r0.bottom))); /* il numero del giorno è un candidato, dal suo bordo: il dito che lo manca di poco non prende un punto (terza lettura, R3) */
      ev.currentTarget.querySelectorAll('.zr-cal-ev, .zr-cal-more').forEach(function (b) { var r = b.getBoundingClientRect(), dd = Math.hypot(ev.clientX - r.left - r.width / 2, ev.clientY - r.top - r.height / 2); if (r.width < 48 && dd <= bd) { bd = dd; best = b; } });
      var f = best && evIndex[best.getAttribute('data-ev')]; if (f) evDown(ev, f.ev, f.key, f.from, best); /* il «+N» più vicino: niente presa, il tocco resta suo */
    }
    /* presa col dito: una copia dell'evento segue il dito, la pagina non scorre più (touchHold), e vicino ai bordi di ciò che scorre il dito lo fa scorrere */
    function holdTake(d) {
      if (drag.current !== d || !d.el.isConnected) { holdEnd(d); if (drag.current === d) drag.current = null; return; }
      var r = d.el.getBoundingClientRect(), g = d.el.cloneNode(true);
      ['data-ev', 'aria-describedby', 'id'].forEach(function (a) { g.removeAttribute(a); });
      g.setAttribute('aria-hidden', 'true'); g.setAttribute('tabindex', '-1'); g.inert = true; g.classList.add('zr-cal-ghost'); g.classList.remove('is-moving');
      var dot = r.width < 48; if (!dot) g.style.width = r.width + 'px'; /* sotto i 720 px l'evento è un punto: la copia ha il suo testo */
      d.dx = d.x - r.left; d.dy = d.y - r.top; d.ghost = g; document.body.appendChild(g);
      if (dot) { var gr = g.getBoundingClientRect(); d.dx = gr.width / 2; d.dy = gr.height + 16; } /* sopra il dito, che altrimenti la copre (R3) */
      holdFollow(d);
      d.on = true; touchState(true, true);
      d.block = function (e) { e.preventDefault(); }; addEventListener('contextmenu', d.block, true); addEventListener('selectstart', d.block, true);
      holdAim(d); d.raf = requestAnimationFrame(function roll() {
        var col = touchScroller(rootRef.current || d.el), page = col === document.scrollingElement || col === document.documentElement;
        var b = page ? { top: 0, bottom: innerHeight } : col.getBoundingClientRect(), vy = touchSpeed(d.y, Math.max(b.top, 0), Math.min(b.bottom, innerHeight));
        if (vy && d.moved) { col.scrollTop += vy; holdAim(d); } /* il bordo fa scorrere chi trascina, non chi tiene fermo il dito (terza lettura, R2) */
        d.raf = requestAnimationFrame(roll);
      });
    }
    function holdFollow(d) { if (d.ghost) d.ghost.style.transform = 'translate(' + Math.max(0, Math.min(d.x - d.dx, innerWidth - d.ghost.offsetWidth)) + 'px, ' + Math.max(0, d.y - d.dy) + 'px)'; } /* la copia resta nello schermo */
    function holdAim(d) { var t = dayAt(d.x, d.y), m = mvRef.current; if (!m || !m.ptr || m.to !== t) setMv({ ev: d.ev, key: d.key, from: d.from, to: t, ptr: true }); }
    function holdEnd(d) {
      if (!d || !d.touch || d.ended) return; d.ended = true;
      clearTimeout(d.timer); cancelAnimationFrame(d.raf);
      if (d.ghost && d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
      if (d.block) { removeEventListener('contextmenu', d.block, true); removeEventListener('selectstart', d.block, true); }
      touchState(false, false);
    }
    function evMove(ev) {
      var d = drag.current; if (!d || d.pid !== ev.pointerId || d.dead) return;
      if (d.touch) { /* prima della presa il dito che si muove fa scorrere la pagina: l'evento non si prende */
        if (!d.on) { if (Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > TOUCH_SLOP) { holdEnd(d); drag.current = null; } return; }
        d.x = ev.clientX; d.y = ev.clientY; if (Math.hypot(d.x - d.x0, d.y - d.y0) > TOUCH_SLOP) d.moved = true; holdFollow(d); holdAim(d); return;
      }
      if (!d.on) { if (Math.abs(ev.clientX - d.x) + Math.abs(ev.clientY - d.y) < 6) return; d.on = true; } /* sotto i 6 px è ancora un clic */
      var t = dayAt(ev.clientX, ev.clientY), m = mvRef.current; if (!m || !m.ptr || m.to !== t) setMv({ ev: d.ev, key: d.key, from: d.from, to: t, ptr: true });
    }
    function evUp(ev) {
      var d = drag.current; if (!d || d.pid !== ev.pointerId) return; drag.current = null; holdEnd(d);
      if (!d.on) { if (d.near) { dragged.current = true; setTimeout(function () { dragged.current = false; }, 400); } return; } /* il tocco breve accanto al punto non lo apre, in nessun browser: il clic che segue andrebbe al punto catturato solo in alcuni (terza lettura, R3) */
      var t = d.touch ? dayAt(d.x, d.y) : dayAt(ev.clientX, ev.clientY); /* col dito e con la penna il giorno è quello già segnato dal bordo (terza lettura, R6) */
      if (d.touch && !d.moved && !d.dead && t === d.from) { /* fermo e lasciato sul giorno di partenza (N2: non sul giorno accanto, che il bordo segnava) */ /* tenuto fermo e lasciato lì: è un tocco lento, e il clic è l'alternativa di chi non trascina (WCAG 2.5.7, R2); se il browser non lo manda dopo la pressione lunga, lo fa il calendario */
        setMv(null); clearTimeout(tapWait.current); tapWait.current = setTimeout(function () { tapWait.current = null; if (p.onEventClick) p.onEventClick(d.ev); }, 350); return;
      }
      dragged.current = true; setTimeout(function () { dragged.current = false; }, d.touch ? 400 : 0); /* il clic che segue il rilascio non apre l'evento (col dito il browser lo manda più tardi) */
      if (d.dead) return;
      place(d, t, false);
    }
    function evCancel() { var d = drag.current; drag.current = null; holdEnd(d); if (d && d.on) setMv(null); }
    function onKey(e) {
      var k = e.key, t = null;
      if (canMove) {
        var m = mvRef.current, evk = e.target && e.target.getAttribute ? e.target.getAttribute('data-ev') : null;
        if (m && k === 'Escape') { e.preventDefault(); e.stopPropagation(); if (m.ptr) { if (drag.current) { drag.current.dead = true; holdEnd(drag.current); } endMove(m, false); } else endMove(m, true); return; } /* Esc col puntatore: il rilascio che segue non apre l'evento */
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
      var dis = off(iso), list = evs[iso] || [], isMarked = marked.indexOf(iso) >= 0 && !(avail && dis);
      var name = fLong.format(t) + (avail ? ', ' + (dis ? T.unavailable : T.available) : isMarked ? ', ' + L.marked : '') + (list.length ? ', ' + L.events(list.length) : '');
      return h('button', { type: 'button', 'data-iso': iso, tabIndex: iso === cursor ? 0 : -1, className: cx('zr-cal-day', iso === sel && 'is-selected', iso === today && 'is-today', dis && (avail ? 'is-unavailable' : 'is-disabled'), isMarked && 'is-marked', avail && !dis && 'is-available'),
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
          return h('td', { key: iso, role: 'gridcell', 'aria-selected': iso === sel, className: cx('zr-cal-cell', out && 'is-outside', target === iso && (off(iso) ? 'is-drop-off' : 'is-drop')), onPointerDown: canMove && list.length ? cellDown : undefined },
            dayButton(iso, t),
            variant === 'month' && list.length ? h('ul', { className: 'zr-cal-evs' },
              shown.map(function (e, k) {
                var tone = TONES.indexOf(e.tone) >= 0 ? e.tone : 'pine';
                var ek = iso + '|' + (e.id != null ? e.id : k), cls = cx('zr-cal-ev', 'zr-cal-ev-' + tone, e.overdue && 'is-overdue', mv && mv.key === ek && 'is-moving');
                var c = p.renderEvent ? p.renderEvent(e) : e.label; /* renderEvent: il contenuto dell'evento lo dà il modulo (richiesta 524) */
                if (e.overdue) c = [h(Icon, { key: 'i', name: 'clock', size: 12 }), h('span', { key: 't' }, c), h('span', { key: 's', className: 'zr-visually-hidden' }, ', ' + T.overdue)]; /* in ritardo: corallo, l'orologio e il testo, mai il solo colore */
                if (canMove) evIndex[ek] = { ev: e, key: ek, from: iso };
                return h('li', { key: e.id || k }, p.onEventClick || canMove
                  ? h('button', Object.assign({ type: 'button', tabIndex: iso === cursor ? 0 : -1, className: cls, onClick: function () { if (tapWait.current) { clearTimeout(tapWait.current); tapWait.current = null; } if (dragged.current) return; if (p.onEventClick) p.onEventClick(e); } },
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
