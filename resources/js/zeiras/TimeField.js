// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È TimeField di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { useId } from './AppShell';
import { useEffect } from './interni/useEffect';
import { pad2 } from './interni/pad2';
import { useCompLabels } from './interni/useCompLabels';
import { TIME_FIELD_LABELS } from './TIME_FIELD_LABELS';

  var TIME_FIELD_TEXTS = { it: TIME_FIELD_LABELS,
    en: { placeholder: 'hh:mm', required: 'Enter the time.', invalid: 'Enter the time as hh:mm.', unavailable: 'This time isn’t available.',
      from: 'From', to: 'Until', afterTo: 'Choose a time before “Until”.', beforeFrom: 'Choose a time after “From”.' },
    es: { placeholder: 'hh:mm', required: 'Escribe la hora.', invalid: 'Escribe la hora como hh:mm.', unavailable: 'Esta hora no está disponible.',
      from: 'Desde', to: 'Hasta', afterTo: 'Elige una hora anterior a «Hasta».', beforeFrom: 'Elige una hora posterior a «Desde».' } };
  var TF_RE = /^([01]?\d|2[0-3])(?:[:.,h]?([0-5]\d))?$/;
  function tfNorm(v) { var s = String(v == null ? '' : v).trim(), m = TF_RE.exec(s); if (!m || (!m[2] && s.length > 2)) return ''; return pad2(+m[1]) + ':' + (m[2] || '00'); }
  function tfMin(hm) { var m = /^(\d\d):(\d\d)$/.exec(hm || ''); return m ? +m[1] * 60 + +m[2] : null; }
  function tfHm(n) { return pad2(Math.floor(n / 60)) + ':' + pad2(n % 60); }
  function TimeFieldOne(p) {
    var L = p.L, own = useId('tmf'), id = p.id || own, ctrl = p.value !== undefined, step = p.step > 0 ? p.step : 15;
    var is = useState(function () { return tfNorm(p.defaultValue); }), val = ctrl ? tfNorm(p.value) : is[0];
    var ts = useState(val), text = ts[0], es = useState(''), err = es[0], inRef = useRef(null);
    React.useLayoutEffect(function () { ts[1](val); es[1](''); }, [val]);
    var lo = tfMin(tfNorm(p.min)), hi = tfMin(tfNorm(p.max));
    function off(hm) { var n = tfMin(hm); return (lo != null && n < lo) || (hi != null && n > hi); }
    function commit(v) { if (!ctrl) is[1](v); ts[1](ctrl ? val : v); es[1](''); if (p.onChange && v !== val) p.onChange(v); }
    function check(s) {
      var t = String(s).trim();
      if (!t) return !p.required ? { v: '' } : { err: L.required };
      var v = tfNorm(t); if (!v) return { err: L.invalid };
      if (off(v)) return { err: (typeof p.offMessage === 'function' ? p.offMessage(v) : p.offMessage) || L.unavailable };
      return { v: v };
    }
    React.useLayoutEffect(function () { var i = inRef.current; if (i && i.setCustomValidity) i.setCustomValidity(text !== val && check(text).err || ''); }); /* il form non parte con l'ora di prima mentre il campo ne mostra un'altra */
    var said = useRef('');
    useEffect(function () { if (said.current !== err) { said.current = err; if (p.onInvalid) p.onInvalid(err); } }, [err]);
    function confirm() { var r = check(text); if (r.err) { es[1](r.err); return false; } commit(r.v); return true; }
    var sendRef = useRef(false), sends = useState(0);
    useEffect(function () { if (!sendRef.current) return; sendRef.current = false; var f = inRef.current && inRef.current.form; if (!f) return; if (f.requestSubmit) f.requestSubmit(); else { var b = f.querySelector('button:not([type]), button[type="submit"], input[type="submit"]'); if (b) b.click(); } });
    function move(d) {
      var r = check(text), n0 = r.v ? tfMin(r.v) : null;
      var n = n0 != null ? n0 + d : lo != null ? lo : 9 * 60; /* vuoto: dal minimo, o dalle 9 */
      n = Math.max(0, Math.min(23 * 60 + 59, n)); if (lo != null && n < lo) n = lo; if (hi != null && n > hi) n = hi;
      commit(tfHm(n));
    }
    var shown = p.error || err, desc = shown || p.hint ? id + '-d' : undefined;
    return h('div', { className: cx('zr-field', 'zr-timefield', shown && 'is-error', p.className) },
      p.label ? h('label', { htmlFor: id, className: 'zr-field-label' }, p.label, p.required ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      h('div', { className: 'zr-input has-icon zr-timefield-box' }, h(Icon, { name: 'clock', size: 16 }),
        h('input', { ref: inRef, id: id, type: 'text', inputMode: 'decimal', autoComplete: 'off', value: text, placeholder: p.placeholder || L.placeholder, disabled: p.disabled, required: p.required,
          'aria-label': p.label ? undefined : p['aria-label'], 'aria-describedby': cx(desc, p.describedBy) || undefined, 'aria-invalid': !!(shown || p.invalid) || undefined, 'aria-keyshortcuts': 'ArrowUp ArrowDown PageUp PageDown',
          onChange: function (e) { ts[1](e.target.value); if (err) es[1](''); },
          onInvalid: function () { var r = check(text); if (r.err) es[1](r.err); },
          onBlur: function () { confirm(); },
          onKeyDown: function (e) {
            var k = e.key, d = k === 'ArrowUp' ? step : k === 'ArrowDown' ? -step : k === 'PageUp' ? 60 : k === 'PageDown' ? -60 : 0;
            if (d && !e.altKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); move(d); }
            else if (k === 'Enter') { e.preventDefault(); if (confirm() && !e.repeat && !e.nativeEvent.isComposing) { sendRef.current = true; sends[1](function (n) { return n + 1; }); } } } })),
      p.name ? h('input', { type: 'hidden', name: p.name, value: val }) : null,
      shown ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), shown)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null);
  }
  function TimeFieldRange(p) {
    var L = p.L, gid = useId('tmr'), ctrl = p.value !== undefined;
    function norm(o) { o = o || {}; return { from: tfNorm(o.from), to: tfNorm(o.to) }; }
    var is = useState(function () { return norm(p.defaultValue); }), v = ctrl ? norm(p.value) : is[0];
    var cur = useRef(v); cur.current = v;
    var errs = useRef({ from: '', to: '', said: '' });
    function invalid(k, m) { var e = errs.current; e[k] = m; var g = e.from || e.to; if (g !== e.said) { e.said = g; if (p.onInvalid) p.onInvalid(g); } }
    function set(k, x) { var n = Object.assign({}, cur.current); n[k] = x; cur.current = n; if (!ctrl) is[1](n); if (p.onChange) p.onChange(n); }
    var a = tfMin(v.from), b = tfMin(v.to), mn = tfMin(tfNorm(p.min)), mx = tfMin(tfNorm(p.max));
    var fromMax = b != null ? tfHm(Math.max(0, b - 1)) : p.max, toMin = a != null ? tfHm(Math.min(23 * 60 + 59, a + 1)) : p.min; /* l'«Alle» dopo le «Dalle», almeno un minuto */
    if (b != null && mx != null && b - 1 > mx) fromMax = p.max; if (a != null && mn != null && a + 1 < mn) toMin = p.min;
    var desc = p.error || p.hint ? gid + '-d' : undefined;
    function part(k, label, min, max, msg) {
      return h(TimeFieldOne, { L: L, label: label, value: v[k], step: p.step, required: p.required, disabled: p.disabled, min: min, max: max, name: p.name && p.name[k], offMessage: msg,
        onInvalid: function (m) { invalid(k, m); }, invalid: !!p.error, describedBy: p.error ? desc : undefined,
        error: k === 'to' && a != null && b != null && b <= a ? L.beforeFrom : undefined, onChange: function (x) { set(k, x); } });
    }
    return h('fieldset', { id: p.id, className: cx('zr-timefield-range', p.error && 'is-error', p.className), 'aria-describedby': desc },
      p.label || p['aria-label'] ? h('legend', { className: cx('zr-field-label', !p.label && 'zr-visually-hidden') }, p.label || p['aria-label'], p.required && p.label ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      h('div', { className: 'zr-timefield-pair' },
        part('from', L.from, p.min, fromMax, function (hm) { return b != null && tfMin(hm) >= b ? L.afterTo : L.unavailable; }),
        part('to', L.to, toMin, p.max, function (hm) { return a != null && tfMin(hm) <= a ? L.beforeFrom : L.unavailable; })),
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null);
  }
  function TimeField(p) {
    var L = useCompLabels(TIME_FIELD_TEXTS, p.labels);
    return p.mode === 'range' ? h(TimeFieldRange, Object.assign({}, p, { L: L })) : h(TimeFieldOne, Object.assign({}, p, { L: L }));
  }

export { TimeField };
