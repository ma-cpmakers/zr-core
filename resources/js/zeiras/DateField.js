// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È DateField di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { Button } from './Button';
import { useId } from './AppShell';
import { useEffect } from './interni/useEffect';
import { Field } from './Field';
import { pad2 } from './interni/pad2';
import { localTodayIso } from './interni/tOfIso';
import { Calendar } from './Calendar';
import { DATE_FIELD_LABELS } from './DATE_FIELD_LABELS';
import { useCompLabels } from './interni/useCompLabels';

  var DATE_FIELD_TEXTS = { it: DATE_FIELD_LABELS, /* nella lingua dell'app, da LabelsProvider o dalla pagina, come InlineEdit; labels vince */
    en: { open: 'Open the calendar', choose: 'Choose the date', today: 'Today', clear: 'Remove the date', done: 'Done', time: 'Time', from: 'From', to: 'To',
      placeholder: 'dd/mm/yyyy', placeholderTime: 'dd/mm/yyyy hh:mm', timePlaceholder: 'hh:mm', required: 'Enter the date.', invalid: 'Enter the date as dd/mm/yyyy.',
      invalidTime: 'Enter the date and time as dd/mm/yyyy hh:mm.', timeInvalid: 'Enter the time as hh:mm.', unavailable: 'This date isn’t available.',
      afterTo: '“From” can’t be after “To”.', beforeFrom: '“To” can’t be before “From”.', prevMonth: 'Previous month', nextMonth: 'Next month', locale: 'en-GB' },
    es: { open: 'Abrir el calendario', choose: 'Elige la fecha', today: 'Hoy', clear: 'Quitar la fecha', done: 'Hecho', time: 'Hora', from: 'Desde', to: 'Hasta',
      placeholder: 'dd/mm/aaaa', placeholderTime: 'dd/mm/aaaa hh:mm', timePlaceholder: 'hh:mm', required: 'Escribe la fecha.', invalid: 'Escribe la fecha como dd/mm/aaaa.',
      invalidTime: 'Escribe la fecha y la hora como dd/mm/aaaa hh:mm.', timeInvalid: 'Escribe la hora como hh:mm.', unavailable: 'Esta fecha no está disponible.',
      afterTo: '«Desde» no puede ser posterior a «Hasta».', beforeFrom: '«Hasta» no puede ser anterior a «Desde».', prevMonth: 'Mes anterior', nextMonth: 'Mes siguiente', locale: 'es-ES' } };
  var DF_DMY = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/, DF_YMD = /^(\d{4})-(\d{1,2})-(\d{1,2})$/, DF_HM = /^([01]?\d|2[0-3])[:.]([0-5]\d)$/;
  /* gg/mm/aaaa (anche con - o .) o aaaa-mm-gg → aaaa-mm-gg; null se il giorno non esiste (31/02) */
  function dfDay(s) {
    var m = DF_DMY.exec(s), y, mo, d;
    if (m) { d = +m[1]; mo = +m[2]; y = +m[3]; } else if ((m = DF_YMD.exec(s))) { y = +m[1]; mo = +m[2]; d = +m[3]; } else return null;
    var t = new Date(Date.UTC(y, mo - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? y + '-' + pad2(mo) + '-' + pad2(d) : null;
  }
  function dfTime(s) { var m = DF_HM.exec(s); return m ? pad2(+m[1]) + ':' + m[2] : null; }
  /* un valore dei dati, comunque scritto (aaaa-mm-gg, gg/mm/aaaa, con o senza l'ora; secondi e fuso si ignorano) → il valore del campo; '' se non è una data */
  function dfNorm(v, timed) {
    var s = String(v == null ? '' : v).trim(), m = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{1,2}[:.]\d{2}))?/.exec(s) || /^(\S+)(?:\s+(\d{1,2}[:.]\d{2}))?$/.exec(s), d = m && dfDay(m[1]);
    if (!d) return '';
    return timed ? d + 'T' + ((m[2] && dfTime(m[2])) || '00:00') : d;
  }
  function dfShow(v, timed) { return v ? v.slice(8, 10) + '/' + v.slice(5, 7) + '/' + v.slice(0, 4) + (timed && v.length > 10 ? ' ' + v.slice(11, 16) : '') : ''; }
  /* il riquadro ancorato al campo: il calendario, l'ora (datetime), «Oggi», «Togli la data», «Fatto»; segue il campo quando la pagina scorre */
  function DateFieldPop(p) {
    var L = p.L, ref = useRef(null), timed = p.timed, last = useRef(p); last.current = p;
    var ds = useState(p.value ? p.value.slice(0, 10) : null), day = ds[0];
    var ts = useState(p.value && p.value.length > 10 ? p.value.slice(11, 16) : '09:00'), time = ts[0];
    var es = useState(''), terr = es[0];
    var follow = useState(0)[1];
    useEffect(function () {
      var root = ref.current, g = root && (root.querySelector('.zr-cal-day[tabindex="0"]') || root.querySelector('.zr-cal-day'));
      if (g) try { g.focus({ preventScroll: true }); } catch (e) { g.focus(); }
      function out(e) { var q = last.current; if (ref.current && !ref.current.contains(e.target) && !(q.anchor && q.anchor.contains(e.target))) q.onClose(false); }
      var raf = 0;
      function move(e) { if (e && e.type === 'scroll' && ref.current && e.target instanceof Node && ref.current.contains(e.target)) return; if (!raf) raf = requestAnimationFrame(function () { raf = 0; follow(function (n) { return n + 1; }); }); }
      var t = setTimeout(function () { document.addEventListener('pointerdown', out); }, 0);
      window.addEventListener('resize', move); document.addEventListener('scroll', move, true);
      return function () { clearTimeout(t); document.removeEventListener('pointerdown', out); window.removeEventListener('resize', move); document.removeEventListener('scroll', move, true); if (raf) cancelAnimationFrame(raf); };
    }, []);
    /* sotto il campo se ci sta, altrimenti sopra, altrimenti dal lato con più spazio con lo scorrimento; dentro la finestra a 8 px dai bordi */
    React.useLayoutEffect(function () {
      var m = ref.current, a = p.anchor; if (!m || !a || !document.contains(a)) return;
      var r = a.getBoundingClientRect(), vw = document.documentElement.clientWidth || window.innerWidth || 1024, vh = window.innerHeight || 768;
      var top0 = 0, bot0 = vh;
      for (var c = a.parentElement; c && c !== document.body; c = c.parentElement) { var cs = getComputedStyle(c); if (cs.overflowY !== 'visible' || cs.overflowX !== 'visible') { var cr = c.getBoundingClientRect(); top0 = Math.max(top0, cr.top); bot0 = Math.min(bot0, cr.bottom); } }
      if (r.bottom < top0 || r.top > bot0) { p.onClose(false); return; } /* il campo è uscito dalla finestra o dal contenitore che scorre: il riquadro non resta sopra la pagina */
      m.style.maxHeight = ''; m.style.overflowY = '';
      var hgt = m.getBoundingClientRect().height, lo = r.bottom + 6, hi = r.top - 6, below = vh - 8 - lo, above = hi - 8, top;
      if (hgt <= below) top = lo;
      else if (hgt <= above) top = hi - hgt;
      else { var dn = below >= above; m.style.maxHeight = Math.max(dn ? below : above, 0) + 'px'; m.style.overflowY = 'auto'; top = dn ? lo : 8; }
      m.style.top = Math.max(8, top) + 'px';
      m.style.left = Math.max(8, Math.min(r.left, vw - m.getBoundingClientRect().width - 8)) + 'px';
    });
    function pick(d, t) {
      if (!timed) { p.onPick(d); return; }
      var tt = dfTime(String(t).trim()); if (!tt) { es[1](L.timeInvalid); return; }
      p.onPick(d + 'T' + tt);
    }
    var today = p.today, month = !day && p.min && today < p.min ? p.min.slice(0, 7) : !day && p.max && today > p.max ? p.max.slice(0, 7) : undefined;
    return h('div', { ref: ref, id: p.id, role: 'dialog', 'aria-label': L.choose + (p.label ? ': ' + p.label : ''), className: 'zr-datefield-pop',
      onKeyDown: function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); p.onClose(true); } }, /* Esc chiude il riquadro e non il Dialog che lo contiene */
      onBlur: function (e) { var n = e.relatedTarget; if (n && ref.current && !ref.current.contains(n) && !(p.anchor && p.anchor.contains(n))) p.onClose(false); } }, /* il Tab che esce chiude */
      h(Calendar, { value: day, today: today, defaultMonth: month, weekStartsOn: 1, locale: L.locale, min: p.min, max: p.max, isDisabled: p.isDisabled, labels: { prevMonth: L.prevMonth, nextMonth: L.nextMonth },
        onChange: function (d) { ds[1](d); if (!timed) pick(d); } }),
      timed ? h(Field, { className: 'zr-datefield-time', label: L.time, value: time, placeholder: L.timePlaceholder, autoComplete: 'off', error: terr || undefined,
        onChange: function (e) { ts[1](e.target.value); if (terr) es[1](''); }, onKeyDown: function (e) { if (e.key === 'Enter') { e.preventDefault(); if (day) pick(day, time); } } }) : null,
      h('div', { className: 'zr-datefield-actions' },
        h(Button, { variant: 'ghost', size: 'sm', disabled: p.off(today), onClick: function () { ds[1](today); pick(today, time); } }, L.today),
        p.clearable ? h(Button, { variant: 'ghost', size: 'sm', onClick: function () { p.onPick(''); } }, L.clear) : null,
        timed ? h(Button, { size: 'sm', className: 'zr-datefield-done', disabled: !day, onClick: function () { pick(day, time); } }, L.done) : null));
  }
  function DateFieldOne(p) {
    var L = p.L, timed = p.mode === 'datetime';
    var own = useId('dtf'), id = p.id || own, popId = id + '-pop';
    var ctrl = p.value !== undefined;
    var is = useState(function () { return dfNorm(p.defaultValue, timed); }), val = ctrl ? dfNorm(p.value, timed) : is[0];
    var ts = useState(function () { return dfShow(val, timed); }), text = ts[0];
    var es = useState(''), err = es[0];
    var os = useState(false), open = os[0];
    var boxRef = useRef(null), inRef = useRef(null);
    React.useLayoutEffect(function () { ts[1](dfShow(val, timed)); es[1](''); }, [val]);
    var today = p.today || localTodayIso();
    function off(iso) { return !!((p.min && iso < p.min) || (p.max && iso > p.max) || (p.isDisabled && p.isDisabled(iso))); }
    function commit(v) { if (!ctrl) is[1](v); ts[1](dfShow(ctrl ? val : v, timed)); /* controllato: il testo segue value, che cambia solo se chi usa il campo lo accetta */ es[1](''); if (p.onChange && v !== val) p.onChange(v); }
    /* il testo scritto: la data (e l'ora) che dice, o l'errore da mostrare sotto il campo */
    function check(s) {
      var t = String(s).trim();
      if (!t) return !val || !p.required ? { v: '' } : { err: L.required };
      var a = /^(\S+)(?:\s+(\S+))?$/.exec(t), d = a && dfDay(a[1]), tm = '';
      if (!d) return { err: timed ? L.invalidTime : L.invalid };
      if (timed) { tm = a[2] ? dfTime(a[2]) : null; if (!tm) return { err: L.invalidTime }; }
      else if (a[2]) return { err: L.invalid };
      if (off(d)) return { err: p.offMessage ? p.offMessage(d) : L.unavailable };
      return { v: timed ? d + 'T' + tm : d };
    }
    React.useLayoutEffect(function () { var i = inRef.current; if (i && i.setCustomValidity) i.setCustomValidity(text !== dfShow(val, timed) && check(text).err || ''); }); /* il form non parte con la data di prima mentre il campo ne mostra un'altra; un valore dei dati non blocca */
    var said = useRef('');
    useEffect(function () { if (said.current !== err) { said.current = err; if (p.onInvalid) p.onInvalid(err); } }, [err]); /* chi salva da un clic sa che il campo ha un errore ('' quando sparisce) */
    function confirm() { var r = check(text); if (r.err) { es[1](r.err); return false; } commit(r.v); return true; }
    /* Invio col calendario chiuso: confermata la data, il form parte con quella, dopo che il valore è arrivato nel campo nascosto e in chi lo controlla (richiesta 383) */
    var sendRef = useRef(false), sends = useState(0);
    function send() { var i = inRef.current, f = i && i.form; if (!f) return; if (f.requestSubmit) f.requestSubmit(); else { var b = f.querySelector('button:not([type]), button[type="submit"], input[type="submit"]'); if (b) b.click(); } }
    useEffect(function () { if (sendRef.current) { sendRef.current = false; send(); } });
    function close(back) { os[1](false); if (back) setTimeout(function () { if (inRef.current) inRef.current.focus(); }, 0); }
    function openPop() { if (p.disabled) return; confirm(); os[1](true); }
    var shown = p.error || err, desc = shown || p.hint ? id + '-d' : undefined;
    return h('div', { className: cx('zr-field', 'zr-datefield', shown && 'is-error', p.className) },
      p.label ? h('label', { htmlFor: id, className: 'zr-field-label' }, p.label, p.required ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      h('div', { ref: boxRef, className: 'zr-input zr-datefield-box' },
        h('input', { ref: inRef, id: id, type: 'text', role: 'combobox', 'aria-autocomplete': 'none', 'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': open ? popId : undefined, autoComplete: 'off', value: text, placeholder: p.placeholder || (timed ? L.placeholderTime : L.placeholder),
          disabled: p.disabled, required: p.required, 'aria-label': p.label ? undefined : p['aria-label'], 'aria-describedby': cx(desc, p.describedBy) || undefined, 'aria-invalid': !!(shown || p.invalid) || undefined,
          onChange: function (e) { ts[1](e.target.value); if (err) es[1](''); },
          onInvalid: function () { var r = check(text); if (r.err) es[1](r.err); }, /* il browser ha fermato il form: l'errore si vede anche senza essere usciti dal campo */
          onBlur: function () { if (!open) confirm(); }, /* anche verso il pulsante del calendario: la data scritta si controlla appena si esce */
          onKeyDown: function (e) {
            if (e.key === 'Enter') { e.preventDefault(); if (!confirm()) return; if (open) close(false); else if (!e.repeat && !e.nativeEvent.isComposing) { sendRef.current = true; sends[1](function (n) { return n + 1; }); } } /* Invio non manda il form con la data di prima: aperto chiude il riquadro, chiuso conferma e poi manda il form (richiesta 383) */
            else if (e.key === 'ArrowDown' && !open) { e.preventDefault(); openPop(); }
            else if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(false); } } }),
        h('button', { type: 'button', className: 'zr-datefield-open', disabled: p.disabled, 'aria-label': L.open + (p.label || p['aria-label'] ? ': ' + (p.label || p['aria-label']) : ''),
          'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': open ? popId : undefined,
          onKeyDown: function (e) { if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(false); } }, /* come nel campo: chiude il riquadro, non il Dialog */
          onClick: function () { if (open) close(true); else openPop(); } }, h(Icon, { name: 'calendar', size: 18 }))),
      p.name ? h('input', { type: 'hidden', name: p.name, value: val }) : null, /* in un form che si manda, il valore dei dati */
      shown ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), shown)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null,
      open ? h(DateFieldPop, { id: popId, anchor: boxRef.current, L: L, timed: timed, value: val, label: p.label || p['aria-label'], today: today, min: p.min, max: p.max, isDisabled: p.isDisabled,
        off: off, clearable: !p.required && !!val, onPick: function (v) { commit(v); close(true); }, onClose: function (back) { confirm(); close(back); } }) : null);
  }
  /* l'intervallo: «Dal» e «Al» legati, l'«Al» non viene prima del «Dal»; il valore è { from, to } */
  function DateFieldRange(p) {
    var L = p.L, gid = useId('dtr'), ctrl = p.value !== undefined;
    function norm(o) { o = o || {}; return { from: dfNorm(o.from, false), to: dfNorm(o.to, false) }; }
    var is = useState(function () { return norm(p.defaultValue); }), v = ctrl ? norm(p.value) : is[0];
    var cur = useRef(v); cur.current = v;
    var errs = useRef({ from: '', to: '', said: '' });
    function invalid(k, m) { var e = errs.current; e[k] = m; var g = e.from || e.to; if (g !== e.said) { e.said = g; if (p.onInvalid) p.onInvalid(g); } } /* onInvalid parla del gruppo: '' quando nessuno dei due ha un errore */
    function set(k, x) { var n = Object.assign({}, cur.current); n[k] = x; cur.current = n; if (!ctrl) is[1](n); if (p.onChange) p.onChange(n); }
    var fromMax = v.to && (!p.max || v.to < p.max) ? v.to : p.max, toMin = v.from && (!p.min || v.from > p.min) ? v.from : p.min;
    var desc = p.error || p.hint ? gid + '-d' : undefined;
    function part(k, label, min, max, msg) {
      return h(DateFieldOne, { L: L, mode: 'date', label: label, value: v[k], required: p.required, disabled: p.disabled, min: min, max: max, isDisabled: p.isDisabled, today: p.today, name: p.name && p.name[k],
        offMessage: msg, onInvalid: function (m) { invalid(k, m); }, invalid: !!p.error, describedBy: p.error ? desc : undefined,
        error: k === 'to' && v.from && v.to && v.to < v.from ? L.beforeFrom : undefined, onChange: function (x) { set(k, x); } }); /* l'errore del gruppo arriva ai due campi; i dati rovesciati si segnalano sotto l'«Al» */
    }
    return h('fieldset', { id: p.id, className: cx('zr-datefield-range', p.error && 'is-error', p.className), 'aria-describedby': desc },
      p.label || p['aria-label'] ? h('legend', { className: cx('zr-field-label', !p.label && 'zr-visually-hidden') }, p.label || p['aria-label'], p.required && p.label ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      h('div', { className: 'zr-datefield-pair' },
        part('from', L.from, p.min, fromMax, function (iso) { return v.to && iso > v.to ? L.afterTo : L.unavailable; }),
        part('to', L.to, toMin, p.max, function (iso) { return v.from && iso < v.from ? L.beforeFrom : L.unavailable; })),
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null);
  }
  function DateField(p) {
    var L = useCompLabels(DATE_FIELD_TEXTS, p.labels);
    return p.mode === 'range' ? h(DateFieldRange, Object.assign({}, p, { L: L })) : h(DateFieldOne, Object.assign({}, p, { L: L, mode: p.mode === 'datetime' ? 'datetime' : 'date' }));
  }

export { DateField };
