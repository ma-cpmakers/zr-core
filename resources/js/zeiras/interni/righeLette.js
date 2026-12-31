// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 4 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './h';
import { useState } from './useState';
import { useRef } from './useRef';
import { cx } from './cx';
import { Icon } from '../Icon';
import { Button } from '../Button';
import { useId } from '../AppShell';
import { useEffect } from './useEffect';
import { Field } from '../Field';
import { Checkbox } from '../Checkbox';
import { RadioGroup } from '../RadioGroup';
import { onTip } from './onTip';
import '../../../css/zeiras/DataTable.css';

  /* richiesta 655: la dimensione della pagina scelta si ricorda per lista sul dispositivo, con la chiave data dal modulo (pageSizeKey), nel cookie funzionale zr_rows
     che il server legge alla prima pagina («crm.contatti:50,project.progetti:25»: solo il nome della lista e il numero, al più 20 liste); senza chiave niente.
     Niente archivi del browser: il cookie lo toglie la cornice all'uscita (zr-pm-ac 29/12) */
  function righeLette() { try { var m = /(?:^|;\s*)zr_rows=([^;]*)/.exec(document.cookie); return m ? decodeURIComponent(m[1]).split(',').filter(Boolean) : []; } catch (e) { return []; } }
  function chiaveDi(x) { return x.slice(0, x.lastIndexOf(':')); }
  function dimensioneLetta(k) { if (!k) return null; var v = null; righeLette().forEach(function (x) { if (chiaveDi(x) === k) v = Number(x.slice(x.lastIndexOf(':') + 1)); }); return v > 0 && v === Math.floor(v) ? v : null; }
  function dimensioneScritta(k, n) {
    if (!k || /[,;:\s]/.test(k)) return;
    var l = righeLette().filter(function (x) { return chiaveDi(x) !== k; }).concat([k + ':' + n]).slice(-20);
    try { document.cookie = 'zr_rows=' + encodeURIComponent(l.join(',')) + '; path=/; max-age=31536000; samesite=lax' + (location.protocol === 'https:' ? '; secure' : ''); } catch (e) {}
  }
  /* ---------- il filtro per colonna della DataTable (richiesta 672) ----------
     columns[].filter: { type: 'values' | 'text' | 'number' | 'date', options, empty, presets }. Il valore di un filtro: { values, empty } per values, { text, empty } per text,
     { from, to, empty } per number, { preset, from, to, empty } per date (giorni «aaaa-mm-gg»). Con testo, numeri e date «Campo vuoto» sta da solo; con i valori si somma */
  function vuotoDT(v) { return v == null || v === '' || v !== v; } /* «non sappiamo»: null, undefined, '' o NaN (richiesta 659); mai lo zero */
  function dueCifre(n) { return (n < 10 ? '0' : '') + n; }
  function giornoDT(v) { /* il giorno di una Date, di un numero (ms) o di una stringa ISO; null se non è una data */
    if (vuotoDT(v)) return null;
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
    var d = v instanceof Date ? v : new Date(v); if (isNaN(d.getTime())) return null;
    return d.getFullYear() + '-' + dueCifre(d.getMonth() + 1) + '-' + dueCifre(d.getDate());
  }
  function spostaGiorno(g, n) { var x = g.split('-'); return giornoDT(new Date(+x[0], +x[1] - 1, +x[2] + n)); }
  var DT_PRESETS = { today: 'presetToday', last7: 'presetLast7', last30: 'presetLast30', month: 'presetMonth', next7: 'presetNext7', before: 'presetBefore' };
  /* estremi compresi; ultimi e prossimi 7 giorni comprendono oggi, «Prima di oggi» no */
  function intervalloDT(k, oggi) {
    if (k === 'today') return [oggi, oggi]; if (k === 'last7') return [spostaGiorno(oggi, -6), oggi]; if (k === 'last30') return [spostaGiorno(oggi, -29), oggi];
    if (k === 'next7') return [oggi, spostaGiorno(oggi, 6)]; if (k === 'before') return [null, spostaGiorno(oggi, -1)];
    if (k === 'month') { var x = oggi.split('-'); return [x[0] + '-' + x[1] + '-01', giornoDT(new Date(+x[0], +x[1], 0))]; }
    return [null, null];
  }
  function pieno(x) { return x != null && x !== ''; }
  function formaFiltro(f) { return f && filtroAttivo(f) ? JSON.stringify([(f.values || []).map(String).sort(), !!f.empty, String(f.text || '').trim(), pieno(f.from) ? String(f.from) : '', pieno(f.to) ? String(f.to) : '', DT_PRESETS[f.preset] ? f.preset : '']) : ''; }
  function filtroAttivo(f) { return !!f && (!!f.empty || (Array.isArray(f.values) && f.values.length > 0) || (typeof f.text === 'string' && f.text.trim() !== '') || pieno(f.from) || pieno(f.to) || !!DT_PRESETS[f.preset]); } /* una scelta pronta sconosciuta non è un filtro (revisione del lotto 0696, R12) */
  function valoreFiltro(c, r) { return c.filterValue ? c.filterValue(r) : c.sortValue ? c.sortValue(r) : r[c.key]; }
  function passaFiltro(c, f, r, oggi, loc) {
    var v = valoreFiltro(c, r), vu = vuotoDT(v), t = c.filter.type || 'values';
    if (t === 'values') return (!vu && (f.values || []).some(function (x) { return String(x) === String(v); })) || (!!f.empty && vu);
    if (f.empty) return vu; if (vu) return false;
    if (t === 'text') return String(v).toLocaleLowerCase(loc || 'it').indexOf(String(f.text || '').trim().toLocaleLowerCase(loc || 'it')) >= 0;
    if (t === 'number') { var n = Number(v); return (!pieno(f.from) || n >= Number(f.from)) && (!pieno(f.to) || n <= Number(f.to)); }
    var g = giornoDT(v), ab = f.preset ? intervalloDT(f.preset, oggi) : [pieno(f.from) ? f.from : null, pieno(f.to) ? f.to : null];
    return !!g && (!ab[0] || g >= ab[0]) && (!ab[1] || g <= ab[1]);
  }
  function erroreFiltro(c, f, L) {
    var t = c.filter.type; if (!f || f.empty) return null;
    if (t === 'number' && pieno(f.from) && pieno(f.to) && Number(f.from) > Number(f.to)) return L.errRange;
    if (t === 'date' && !f.preset && pieno(f.from) && pieno(f.to) && f.from > f.to) return L.errRangeDate;
    return null;
  }
  /* le scelte di un filtro values: quelle date dal modulo, o i valori delle righe più quelli già scelti, in ordine alfabetico e coi numeri in ordine di numero (revisione del lotto 0696, R2 e R5);
     con filters o onPage le righe sono già filtrate o sono una pagina sola: lì le scelte intere le dà options */
  function opzioniFiltro(c, rows, scelti, loc) {
    if (c.filter.options) return c.filter.options.map(function (o) { return o && typeof o === 'object' ? o : { value: o, label: String(o) }; });
    var seen = Object.create(null), out = [];
    function add(v) { if (!vuotoDT(v) && !seen[v]) { seen[v] = 1; out.push({ value: v, label: String(v) }); } }
    rows.forEach(function (r) { add(valoreFiltro(c, r)); }); (scelti || []).forEach(add);
    return out.sort(function (a, b) { return a.label.localeCompare(b.label, loc || 'it', { numeric: true }); });
  }
  /* i campi di un filtro, uguali nel pannello dell'imbuto e nel foglio del telefono: f è ciò che si sta scegliendo, set(f) lo cambia */
  function FiltroCampi(p) {
    var c = p.c, f = p.f || {}, L = p.L, t = c.filter.type || 'values', nome = p.nome, qs = useState(''), q = qs[0], err = erroreFiltro(c, f, L);
    function fill(s, k, v) { return s.replace(k, function () { return v; }); }
    function set(x) { p.set(Object.assign({}, f, x)); }
    var vuotoBox = c.filter.empty !== false ? h(Checkbox, { label: L.filterEmpty, checked: !!f.empty, onChange: function (e) { set({ empty: e.target.checked }); } }) : null;
    if (t === 'values') {
      var opts = p.opts || [], ql = q.trim().toLocaleLowerCase(), vis = ql ? opts.filter(function (o) { return String(o.label).toLocaleLowerCase().indexOf(ql) >= 0; }) : opts, vs = f.values || [];
      return h('div', { className: 'zr-colfilter-fields' },
        opts.length > 8 ? h(Field, { label: fill(L.searchIn, '{col}', nome), type: 'search', icon: 'search', value: q, onChange: function (e) { qs[1](e.target.value); } }) : null, /* tante scelte: si cercano */
        h('div', { className: 'zr-colfilter-values', role: 'group', 'aria-label': nome }, vis.length ? vis.map(function (o) {
          var on = vs.some(function (x) { return String(x) === String(o.value); });
          return h(Checkbox, { key: String(o.value), label: o.label, checked: on, onChange: function () { set({ values: on ? vs.filter(function (x) { return String(x) !== String(o.value); }) : vs.concat([o.value]) }); } });
        }) : h('p', { className: 'zr-colfilter-none' }, (q.trim() ? fill(L.noResultsFor, '{q}', q.trim()) : L.emptyTitle))),
        vuotoBox);
    }
    if (t === 'text') return h('div', { className: 'zr-colfilter-fields' },
      h(Field, { label: L.filterContains, hint: L.containsHelp, value: f.text || '', disabled: !!f.empty, onChange: function (e) { set({ text: e.target.value }); } }), vuotoBox);
    var num = t === 'number', ps = num ? [] : (c.filter.presets || ['today', 'last7', 'last30', 'month']).filter(function (k) { return DT_PRESETS[k]; });
    function estremo(k, lab, last) {
      return h(Field, Object.assign({ label: lab, type: num ? 'number' : 'date', inputMode: num ? 'decimal' : undefined, value: pieno(f[k]) ? f[k] : '', disabled: !!f.empty,
        onChange: function (e) { var x = { preset: null }; x[k] = e.target.value; set(x); } }, last && err ? { error: err } : {})); /* l'errore sotto il secondo campo, che è quello da cambiare */
    }
    return h('div', { className: 'zr-colfilter-fields' },
      ps.length ? h(RadioGroup, { 'aria-label': nome, value: f.preset || null, disabled: !!f.empty, options: ps.map(function (k) { return { value: k, label: L[DT_PRESETS[k]] }; }), onChange: function (v) { set({ preset: v, from: '', to: '' }); } }) : null,
      h('div', { className: 'zr-colfilter-range', role: 'group', 'aria-label': nome }, estremo('from', num ? L.numFrom : L.dateFrom), estremo('to', num ? L.numTo : L.dateTo, true)),
      vuotoBox);
  }
  /* l'imbuto accanto al titolo della colonna: il pannello si apre sotto (o sopra, se sotto non ci sta), sempre nella finestra, anche fuori dal riquadro che scorre;
     il fuoco va al primo campo; «Mostra» applica e chiude, «Togli il filtro» lo toglie; Esc, un clic fuori o di nuovo l'imbuto chiudono senza applicare */
  function FiltroImbuto(p) {
    var id = useId('cf'), L = p.L, os = useState(false), open = os[0], setOpen = os[1], ds = useState(null), draft = ds[0], tk = useState(0)[1];
    var wrap = useRef(null), pop = useRef(null), btn = useRef(null), on = filtroAttivo(p.f), err = open ? erroreFiltro(p.c, draft, L) : null;
    function fill(s, k, v) { return s.replace(k, function () { return v; }); }
    function chiudi(back) { setOpen(false); if (back && btn.current) btn.current.focus(); }
    function applica(v) { if (formaFiltro(v) !== formaFiltro(p.f)) p.onApply(v && filtroAttivo(v) ? v : null); chiudi(true); } /* «Mostra» senza cambi non chiede di nuovo (R8) */
    function mostra() { /* «Mostra» e Invio; con l'intervallo a rovescio il fuoco va al campo da cambiare, che dice l'errore (R7) */
      if (!err) return applica(draft); var xs = pop.current ? pop.current.querySelectorAll('.zr-colfilter-range input') : []; if (xs.length) xs[xs.length - 1].focus();
    }
    useEffect(function () {
      if (!open) return;
      var u = pop.current, t = u && u.querySelector('input:not([disabled]), select:not([disabled]), button:not([disabled])'); if (t) t.focus({ preventScroll: true });
      function down(e) { if (wrap.current && !onTip(e) && !wrap.current.contains(e.target)) setOpen(false); }
      function size(e) { if (e && e.type === 'scroll' && pop.current && pop.current.contains(e.target)) return; tk(function (n) { return n + 1; }); } /* lo scorrere dentro il pannello non lo rimisura (revisione del lotto 0696, R1) */
      document.addEventListener('mousedown', down); window.addEventListener('resize', size); document.addEventListener('scroll', size, true);
      return function () { document.removeEventListener('mousedown', down); window.removeEventListener('resize', size); document.removeEventListener('scroll', size, true); };
    }, [open]);
    React.useLayoutEffect(function () {
      var m = pop.current, b = btn.current; if (!open || !m || !b) return;
      var g = parseFloat(getComputedStyle(m).getPropertyValue('--space-2')) || 8, vw = document.documentElement.clientWidth || window.innerWidth, vh = window.innerHeight, st = m.style;
      var sc = m.scrollTop; st.maxHeight = ''; st.maxWidth = (vw - 2 * g) + 'px';
      var a = b.getBoundingClientRect(), r = m.getBoundingClientRect(), below = vh - g - a.bottom - 4, above = a.top - g - 4;
      st.left = Math.max(g, Math.min(a.left, vw - g - r.width)) + 'px';
      if (r.height <= below || below >= above) { st.top = a.bottom + 4 + 'px'; if (r.height > below) st.maxHeight = Math.max(below, 0) + 'px'; }
      else { st.top = a.top - 4 - Math.min(r.height, above) + 'px'; if (r.height > above) st.maxHeight = Math.max(above, 0) + 'px'; }
      m.scrollTop = sc; /* rimisurato, il pannello resta dove lo si era fatto scorrere (R1) */
    });
    useEffect(function () { if (p.onOpen) p.onOpen(open); }, [open]); /* la tabella alza la colonna dell'imbuto aperto, senza :has (R14) */
    return h('span', { ref: wrap, className: 'zr-colfilter', onKeyDown: function (e) { if (e.key === 'Escape' && open && !e.defaultPrevented) { e.preventDefault(); e.stopPropagation(); chiudi(true); }
        else if (e.key === 'Enter' && open && e.target.tagName === 'INPUT' && !/^(checkbox|radio|search)$/.test(e.target.type)) { e.preventDefault(); mostra(); } } },
      h('button', { ref: btn, type: 'button', className: cx('zr-colfilter-btn', on && 'is-on', open && 'is-open'), 'aria-label': fill(on ? L.filterByOn : L.filterBy, '{col}', p.nome),
        'aria-expanded': open, 'aria-haspopup': 'dialog', 'aria-controls': open ? id : undefined, onClick: function () { if (open) chiudi(false); else { ds[1](Object.assign({}, p.f || {})); setOpen(true); } } },
        h(Icon, { name: 'filter', size: 14 })),
      open ? h('div', { ref: pop, id: id, className: 'zr-colfilter-pop', role: 'dialog', 'aria-labelledby': id + '-t' },
        h('strong', { id: id + '-t', className: 'zr-colfilter-title' }, p.nome),
        h(FiltroCampi, { c: p.c, f: draft, set: ds[1], L: L, nome: p.nome, opts: p.opts() }),
        h('div', { className: 'zr-colfilter-foot' },
          h(Button, { variant: 'secondary', size: 'sm', onClick: function () { applica(null); } }, L.filterClear),
          h(Button, { size: 'sm', onClick: mostra }, L.filterShow))) : null);
  }

export { DT_PRESETS, FiltroCampi, FiltroImbuto, dimensioneLetta, dimensioneScritta, erroreFiltro, filtroAttivo, giornoDT, opzioniFiltro, passaFiltro, pieno, vuotoDT };
