// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) tolte da interni/testiFiltro.js, interni/versoDellOrdine.js, interni/useTouchDrag.js: FiltroCampi, FiltroImbuto, FiltriAttivi, FiltroFoglio, BarraFiltri, AnnunciDT, FiltroPannello
// con opzioniFiltro, che chiamano solo loro, e ciò che serve a loro soli (etichettaFiltro, erroreFiltro, formaFiltro). testiFiltro.js, versoDellOrdine.js, useTouchDrag.js le chiedono con import() (voci 0698 e 0699, richieste 676 e 677; lotto 0704).
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './h';
import { useState } from './useState';
import { useRef } from './useRef';
import { Icon } from '../Icon';
import { Button } from '../Button';
import { Label } from '../Label';
import { useEffect } from './useEffect';
import { Field } from '../Field';
import { Checkbox } from '../Checkbox';
import { RadioGroup } from '../RadioGroup';
import { Dialog } from '../Dialog';
import { DT_PRESETS, filtroAttivo, nomeColonna, pieno, valoreFiltro, vuotoDT } from './testiFiltro';
import { cx } from './cx';
import { useId } from '../AppShell';
import { onTip } from './statusInFlow';
import { testiFiltro } from './testiDelFiltro';
import '../../../css/zeiras/DataTable.css';
import '../../../css/zeiras/KanbanBoard.css';

  function FiltroCampi(p) {
    var c = p.c, f = p.f || {}, L = testiFiltro(p.L), t = c.filter.type || 'values', nome = p.nome, qs = useState(''), q = qs[0], err = erroreFiltro(c, f, L);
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
  function FiltroImbuto(p) {
    var id = useId('cf'), L = testiFiltro(p.L), os = useState(false), open = os[0], setOpen = os[1], ds = useState(null), draft = ds[0], tk = useState(0)[1];
    var wrap = useRef(null), pop = useRef(null), btn = useRef(null), on = filtroAttivo(p.f), err = open ? erroreFiltro(p.c, draft, L) : null;
    function fill(s, k, v) { return s.replace(k, function () { return v; }); }
    function chiudi(back) { setOpen(false); if (back && btn.current) btn.current.focus(); }
    function applica(v) { if (formaFiltro(v) !== formaFiltro(p.f)) p.onApply(v && filtroAttivo(v) ? v : null); chiudi(true); } /* «Applica» senza cambi non chiede di nuovo (R8) */
    function mostra() { /* «Applica» e Invio; con l'intervallo a rovescio il fuoco va al campo da cambiare, che dice l'errore (R7) */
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
  function FiltriAttivi(p) {
    var L = testiFiltro(p.L), x = { L: L, loc: p.loc, num: p.num, opts: p.opts };
    return h('div', { className: 'zr-table-tags', ref: p.tagsRef }, p.cols.map(function (c, i) {
      return h(Label, { key: c.key, removeLabel: L.filterClear, onRemove: function () { p.onRemove(c.key, i); } }, etichettaFiltro(c, p.filters[c.key], x));
    }), h(Button, { variant: 'ghost', size: 'sm', onClick: p.onClear }, L.clear));
  }
  function FiltroFoglio(p) {
    var L = testiFiltro(p.L), ac = useState(null), aperta = ac[0], bz = useState({}), bozze = bz[0], tm = useRef(null), x = { L: L, loc: p.loc, num: p.num, opts: p.opts };
    function scarica(y) { var t = tm.current; if (!t) return; clearTimeout(t.t); tm.current = null; if (y !== false) t.fa(); } /* il filtro scritto che aspetta: subito, o via (false) */
    useEffect(function () { return function () { scarica(false); }; }, []);
    function chiudi() { scarica(); p.onClose(); bz[1]({}); }
    return h(Dialog, { open: p.open, size: 'sm', title: p.listName ? L.panelTitleList.replace('{list}', function () { return p.listName; }) : L.sortFilter, onClose: chiudi, closeLabel: L.panelClose,
      footer: [p.count ? h(Button, { key: 'c', variant: 'ghost', onClick: function () { scarica(false); bz[1]({}); p.onClearAll(); } }, L.clear) : null, h(Button, { key: 's', onClick: chiudi }, L.filterShow)] },
      p.open ? h('div', { className: 'zr-table-sheet' },
        h('span', { className: 'zr-visually-hidden', role: 'status', 'aria-live': 'polite', ref: p.annRef }), /* fuori dal foglio aria-modal la regione può tacere (R3) */
        p.sort || null,
        h('h3', { className: 'zr-table-sheet-head' }, L.filterTitle),
        h('ul', { className: 'zr-table-sheet-cols' }, p.cols.map(function (c, i) {
          var nm = nomeColonna(c), su = aperta === c.key, f = p.filters[c.key], pid = p.tid + '-sf-' + i; /* l'id dal posto, non dalla chiave, che può avere spazi (R17) */
          return h('li', { key: c.key },
            h('button', { type: 'button', className: 'zr-table-sheet-col', 'aria-expanded': su, 'aria-controls': su ? pid : undefined, onClick: function () { ac[1](su ? null : c.key); } },
              h('span', { className: 'zr-table-sheet-name' }, nm, filtroAttivo(f) ? h('span', { className: 'zr-table-sheet-now' }, etichettaFiltro(c, f, x)) : null),
              h(Icon, { name: su ? 'chevronDown' : 'chevron', size: 16 })),
            su ? h('div', { id: pid, className: 'zr-table-sheet-fields' }, h(FiltroCampi, { c: c, f: bozze[c.key] || f, L: L, nome: nm, opts: p.opts(c),
              set: function (v) {
                var n = Object.assign({}, bozze), pr = bozze[c.key] || f || {}; n[c.key] = v; bz[1](n);
                if (tm.current && tm.current.k !== c.key) scarica(); else scarica(false);
                if (erroreFiltro(c, v, L)) return; /* un intervallo a rovescio resta scritto col suo errore, e non filtra */
                var fa = function () { p.onSet(c.key, filtroAttivo(v) ? v : null); };
                /* le caselle, le scelte pronte e «Campo vuoto» valgono subito; ciò che si scrive dopo una pausa, non a ogni carattere (revisione del lotto 0696, R4) */
                if ((c.filter.type || 'values') === 'values' || !!v.empty !== !!pr.empty || (v.preset || null) !== (pr.preset || null)) fa(); else tm.current = { k: c.key, fa: fa, t: setTimeout(function () { scarica(); }, 400) };
              } })) : null);
        })),
        p.more ? h('div', { className: 'zr-table-sheet-more' }, p.more) : null) : null);
  }
  function BarraFiltri(p) {
    var L = testiFiltro(p.L), n = p.n, num = p.num;
    function fill(t, k, v) { return t.replace(k, function () { return v; }); }
    return h('div', { className: 'zr-table-sortbar zr-table-filterbar' }, /* con un filtro per colonna «Ordina per» sta nel foglio (richiesta 672) */
      h(Button, { variant: 'secondary', icon: 'filter', 'aria-haspopup': 'dialog', 'aria-expanded': p.open, 'aria-label': n ? fill(fill(n === 1 ? L.filtersActiveOne : L.filtersActive, '{button}', L.sortFilter), '{n}', num(n)) : undefined, onClick: p.onOpen },
        h(React.Fragment, null, L.sortFilter, n ? h('span', { className: 'zr-filter-count', 'aria-hidden': true }, num(n)) : null)));
  }
  function AnnunciDT(p) {
    var L = testiFiltro(p.L), num = p.num, rows = p.rows, annRef = useRef(null), sheetNow = useRef(false), nRef = useRef(null), an = useRef(null);
    function fill(t, k, v) { return t.replace(k, function () { return v; }); }
    function conto(n) { return n === 0 ? L.countNone : n === 1 ? L.countOne : fill(L.countMany, '{n}', num(n)); }
    sheetNow.current = p.sheet;
    nRef.current = p.srv ? (p.total != null ? conto(p.total) : p.atLeast ? fill(L.countAtLeast, '{n}', num(p.atLeast)) : null)
      : p.atLeast > p.n ? fill(L.countAtLeast, '{n}', num(p.atLeast)) : conto(p.n); /* in memoria con totalAtLeast: «Oltre N» (richiesta 662) */
    function dici(t) {
      var s = an.current, fuori = annRef.current, dentro = sheetNow.current ? p.annIn.current : null, el = dentro || fuori;
      clearTimeout(s.v); clearTimeout(s.w);
      if (dentro && fuori) fuori.textContent = ''; else if (p.annIn.current) p.annIn.current.textContent = '';
      if (!el) return;
      function scrivi() { el.textContent = t; s.v = setTimeout(function () { el.textContent = ''; }, 7000); }
      if (el.textContent === t) { el.textContent = ''; s.w = setTimeout(scrivi, 100); } else scrivi();
    }
    useEffect(function () {
      var s = an.current;
      if (!s) { an.current = { sig: p.sig, r: rows, tot: p.total, att: null }; return; } /* il primo disegno: solo la base */
      if (s.sig !== p.sig) { s.sig = p.sig; clearTimeout(s.t); s.att = { r: s.r, tot: s.tot, car: false, armato: false }; }
      var a = s.att; s.r = rows; s.tot = p.total;
      if (!a) return;
      if (p.error) { clearTimeout(s.t); s.att = null; return; }
      if (p.loading) { a.car = true; a.armato = false; clearTimeout(s.t); return; }
      if (a.armato || ((p.srv || p.own) && rows === a.r && p.total === a.tot && !a.car)) return;
      a.armato = true;
      s.t = setTimeout(function () { s.att = null; var x = nRef.current; if (x) dici(x); }, 500);
    }, [p.sig, rows, p.total, p.atLeast, p.loading, p.error]);
    useEffect(function () { return function () { var s = an.current; if (s) { clearTimeout(s.t); clearTimeout(s.v); clearTimeout(s.w); } }; }, []);
    return h('span', { className: 'zr-visually-hidden', role: 'status', 'aria-live': 'polite', ref: annRef });
  }
  function FiltroPannello(p) {
    var id = useId('fp'), L = testiFiltro(p.L), os = useState(false), open = os[0], setOpen = os[1], ds = useState(null), draft = ds[0] || {}, ac = useState(null), aperta = ac[0], tk = useState(0)[1];
    var wrap = useRef(null), pop = useRef(null), btn = useRef(null), x = { L: L, loc: p.loc, num: p.num, opts: p.opts };
    function chiudi(back) { setOpen(false); if (back && btn.current) btn.current.focus(); }
    function applica(v) {
      var n = Object.assign({}, p.filters); p.cols.forEach(function (c) { if (filtroAttivo(v[c.key])) n[c.key] = v[c.key]; else delete n[c.key]; });
      if (p.cols.some(function (c) { return formaFiltro(n[c.key]) !== formaFiltro(p.filters[c.key]); })) p.onApply(n); /* «Applica» senza cambi non chiede di nuovo */
      chiudi(true);
    }
    function mostra() { /* «Applica» e Invio; con un intervallo a rovescio il fuoco va al campo da cambiare, che dice l'errore */
      var bad = p.cols.filter(function (c) { return erroreFiltro(c, draft[c.key], L); })[0]; if (!bad) return applica(draft);
      ac[1](bad.key); setTimeout(function () { var xs = pop.current ? pop.current.querySelectorAll('.zr-colfilter-range input') : []; if (xs.length) xs[xs.length - 1].focus(); }, 0);
    }
    useEffect(function () {
      if (!open) return;
      var u = pop.current, t = u && (u.querySelector('.zr-table-sheet-fields input:not([disabled]), .zr-table-sheet-fields select:not([disabled])') || u.querySelector('button:not([disabled])')); if (t) t.focus({ preventScroll: true });
      function down(e) { if (wrap.current && !onTip(e) && !wrap.current.contains(e.target)) setOpen(false); }
      function size(e) {
        if (e && e.type === 'scroll' && pop.current && pop.current.contains(e.target)) return; /* lo scorrere dentro il pannello non lo rimisura */
        if (btn.current && !btn.current.offsetParent) { setOpen(false); return; } /* il pulsante è sparito (sotto i 720 px c'è «Filtra e ordina»): il pannello non resta aperto senza di lui */
        tk(function (n) { return n + 1; });
      }
      document.addEventListener('mousedown', down); window.addEventListener('resize', size); document.addEventListener('scroll', size, true);
      return function () { document.removeEventListener('mousedown', down); window.removeEventListener('resize', size); document.removeEventListener('scroll', size, true); };
    }, [open]);
    React.useLayoutEffect(function () {
      var m = pop.current, b = btn.current; if (!open || !m || !b) return;
      var g = parseFloat(getComputedStyle(m).getPropertyValue('--space-2')) || 8, vw = document.documentElement.clientWidth || window.innerWidth, vh = window.innerHeight, st = m.style;
      var sc = m.scrollTop; st.maxHeight = ''; st.maxWidth = (vw - 2 * g) + 'px';
      var a = b.getBoundingClientRect(), r = m.getBoundingClientRect(), below = vh - g - a.bottom - 4, above = a.top - g - 4;
      st.left = Math.max(g, Math.min(a.right - r.width, vw - g - r.width)) + 'px'; /* il bordo destro sotto quello del pulsante, che sta a destra della barra */
      if (r.height <= below || below >= above) { st.top = a.bottom + 4 + 'px'; if (r.height > below) st.maxHeight = Math.max(below, 0) + 'px'; }
      else { st.top = a.top - 4 - Math.min(r.height, above) + 'px'; if (r.height > above) st.maxHeight = Math.max(above, 0) + 'px'; }
      m.scrollTop = sc;
    });
    return h('span', { ref: wrap, className: cx('zr-filtro-wrap', p.className), onKeyDown: function (e) { if (e.key === 'Escape' && open && !e.defaultPrevented) { e.preventDefault(); e.stopPropagation(); chiudi(true); }
        else if (e.key === 'Enter' && open && e.target.tagName === 'INPUT' && !/^(checkbox|radio|search)$/.test(e.target.type)) { e.preventDefault(); mostra(); } } },
      h('button', { ref: btn, type: 'button', className: 'zr-btn zr-btn-secondary zr-btn-sm zr-board-filter', 'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': open ? id : undefined, 'aria-label': p.ariaLabel,
        onClick: function () { if (open) chiudi(false); else { ds[1](Object.assign({}, p.filters)); ac[1](p.cols.length ? p.cols[0].key : null); setOpen(true); } } },
        h(Icon, { name: 'filter', size: 16 }), h('span', null, p.label, p.count ? h('span', { key: 'n', className: 'zr-filter-count', 'aria-hidden': true }, p.num(p.count)) : null)),
      open ? h('div', { ref: pop, id: id, className: 'zr-colfilter-pop zr-filtro-pannello', role: 'dialog', 'aria-labelledby': id + '-t' },
        h('strong', { id: id + '-t', className: 'zr-colfilter-title' }, L.filterTitle),
        h('ul', { className: 'zr-table-sheet-cols' }, p.cols.map(function (c, i) {
          var nm = nomeColonna(c), su = aperta === c.key, f = draft[c.key], pid = id + '-f-' + i;
          return h('li', { key: c.key },
            h('button', { type: 'button', className: 'zr-table-sheet-col', 'aria-expanded': su, 'aria-controls': su ? pid : undefined, onClick: function () { ac[1](su ? null : c.key); } },
              h('span', { className: 'zr-table-sheet-name' }, nm, filtroAttivo(f) ? h('span', { className: 'zr-table-sheet-now' }, etichettaFiltro(c, f, x)) : null),
              h(Icon, { name: su ? 'chevronDown' : 'chevron', size: 16 })),
            su ? h('div', { id: pid, className: 'zr-table-sheet-fields' }, h(FiltroCampi, { c: c, f: f, L: L, nome: nm, opts: p.opts(c), set: function (v) { var n = Object.assign({}, draft); n[c.key] = v; ds[1](n); } })) : null);
        })),
        h('div', { className: 'zr-colfilter-foot' },
          p.count ? h(Button, { variant: 'secondary', size: 'sm', onClick: function () { applica({}); } }, L.clear) : null,
          h(Button, { size: 'sm', onClick: mostra }, L.filterShow))) : null);
  }
  function opzioniFiltro(c, rows, scelti, loc) {
    if (c.filter.options) return c.filter.options.map(function (o) { return o && typeof o === 'object' ? o : { value: o, label: String(o) }; });
    var seen = Object.create(null), out = [];
    function add(v) { if (!vuotoDT(v) && !seen[v]) { seen[v] = 1; out.push({ value: v, label: String(v) }); } }
    rows.forEach(function (r) { add(valoreFiltro(c, r)); }); (scelti || []).forEach(add);
    return out.sort(function (a, b) { return a.label.localeCompare(b.label, loc || 'it', { numeric: true }); });
  }
  function etichettaFiltro(c, f, x) { /* «Stato: aperta, chiusa», «Telefono: campo vuoto», «Quando: ultimi 7 giorni» */
    var L = x.L, num = x.num, n = nomeColonna(c), t = c.filter.type || 'values';
    function fill(s, k, v) { return s.replace(k, function () { return v; }); }
    function minuscola(s) { return s ? s.charAt(0).toLocaleLowerCase(x.loc || 'it') + s.slice(1) : s; }
    var vu = minuscola(L.filterEmpty);
    function tv(v) { return fill(fill(L.tagValue, '{col}', n), '{value}', v); }
    if (t === 'values') {
      var os = x.opts(c) || [], vs = (f.values || []).map(function (v) { var o = os.find(function (y) { return String(y.value) === String(v); }); return o ? String(o.label) : String(v); });
      if (f.empty) vs.push(vu); /* «Campo vuoto» si somma ai valori */
      return vs.length > 2 ? fill(fill(L.tagValueMany, '{col}', n), '{n}', num(vs.length)) : tv(vs.join(', '));
    }
    if (f.empty) return tv(vu);
    if (t === 'text') return fill(fill(L.tagContains, '{col}', n), '{text}', f.text.trim());
    if (t === 'date' && f.preset) return tv(minuscola(L[DT_PRESETS[f.preset]]));
    var fm = t === 'date' ? function (g) { var z = g.split('-'); return z[2] + '/' + z[1] + '/' + z[0]; } : function (v) { return num(Number(v)); };
    var a = pieno(f.from) ? fm(String(f.from)) : null, b = pieno(f.to) ? fm(String(f.to)) : null; /* estremi compresi, date gg/mm/aaaa */
    return a && b ? fill(fill(fill(L.tagRange, '{col}', n), '{from}', a), '{to}', b) : a ? fill(fill(L.tagFrom, '{col}', n), '{from}', a) : fill(fill(L.tagTo, '{col}', n), '{to}', b);
  }
  function erroreFiltro(c, f, L) {
    var t = c.filter.type; if (!f || f.empty) return null;
    if (t === 'number' && pieno(f.from) && pieno(f.to) && Number(f.from) > Number(f.to)) return L.errRange;
    if (t === 'date' && !f.preset && pieno(f.from) && pieno(f.to) && f.from > f.to) return L.errRangeDate;
    return null;
  }
  function formaFiltro(f) { return f && filtroAttivo(f) ? JSON.stringify([(f.values || []).map(String).sort(), !!f.empty, String(f.text || '').trim(), pieno(f.from) ? String(f.from) : '', pieno(f.to) ? String(f.to) : '', DT_PRESETS[f.preset] ? f.preset : '']) : ''; }

export { FiltroCampi, FiltroImbuto, FiltriAttivi, FiltroFoglio, BarraFiltri, AnnunciDT, FiltroPannello, opzioniFiltro };
