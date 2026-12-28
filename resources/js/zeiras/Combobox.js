// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È Combobox di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { describedBy } from './interni/describedBy';
import { Icon } from './Icon';
import { tpl } from './interni/tpl';
import { useEffect } from './interni/useEffect';
import { useId } from './interni/uid';
import { useCloseAfterPress } from './interni/useCloseAfterPress';
import { comboFold, usePopInView } from './interni/usePopInView';
import { COMBOBOX_LABELS } from './COMBOBOX_LABELS';
import { useCompLabels } from './interni/useCompLabels';
import '../../css/zeiras/Combobox.css';
import '../../css/zeiras/AddField.css';

  var COMBOBOX_TEXTS = { it: COMBOBOX_LABELS, /* nella lingua dell'app, da LabelsProvider o dalla pagina, come InlineEdit; labels vince */
    en: { results: 'Options', empty: 'No results for “{q}”', countOne: '1 result', countMany: '{n} results', clear: 'Clear the choice', placeholder: 'Search or choose', chosen: 'selected' },
    es: { results: 'Opciones', empty: 'Ningún resultado para «{q}»', countOne: '1 resultado', countMany: '{n} resultados', clear: 'Quitar la elección', placeholder: 'Busca o elige', chosen: 'elegida' } };
  function comboOpt(o) { return typeof o === 'string' ? { value: o, label: o } : o; }
  function Combobox(p) {
    var id = useId('cmb');
    var L = useCompLabels(COMBOBOX_TEXTS, p.labels, 'Combobox');
    /* options: voci { value, label, sub?, keywords? } e gruppi { label, options: [voci] }; le voci senza gruppo stanno dove sono */
    var groups = [], all = [];
    (p.options || []).forEach(function (o) {
      if (o && o.options) { var it = o.options.map(comboOpt); groups.push({ label: o.label, items: it }); all = all.concat(it); }
      else { var g = groups[groups.length - 1]; if (!g || g.label != null) groups.push(g = { label: null, items: [] }); o = comboOpt(o); g.items.push(o); all.push(o); }
    });
    var ctrl = p.value !== undefined;
    var vs = useState(p.defaultValue != null ? p.defaultValue : null), value = ctrl ? p.value : vs[0];
    var last = useRef(null); /* la voce scelta resta col suo nome anche quando le options (dal server, filter={false}) non la contengono più */
    var chosen = null; [].concat(all, p.selectedOption ? [comboOpt(p.selectedOption)] : [], last.current ? [last.current] : []).forEach(function (o) { if (!chosen && value != null && String(o.value) === String(value)) chosen = o; });
    var ts = useState(null), typed = ts[0]; /* null: il campo mostra la voce scelta; una stringa: si sta cercando */
    var os = useState(false), open = os[0] && !p.disabled;
    var as = useState(-1);
    var q = typed != null ? comboFold(typed.trim()) : '';
    var shown = [], flat = [];
    groups.forEach(function (g) {
      var items = p.filter === false || !q ? g.items : g.items.filter(function (o) { return comboFold([o.label].concat(o.keywords || []).join(' ')).indexOf(q) >= 0; });
      if (items.length) { shown.push({ label: g.label, items: items, start: flat.length }); flat = flat.concat(items); }
    });
    var active = flat.length && as[0] >= 0 ? Math.min(as[0], flat.length - 1) : -1;
    var ci = chosen ? flat.indexOf(chosen) : -1;
    useEffect(function () { var el = open && active >= 0 && document.getElementById(id + '-o' + active); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }, [open, active]);
    function show(at) { os[1](true); as[1](at); }
    function query(t) { ts[1](t); if (p.onQuery) p.onQuery(t); } /* onQuery(testo) mentre si scrive, onQuery(null) quando la ricerca finisce: per cercare sul server */
    var popRef = useRef(null); usePopInView(open, flat.length, popRef);
    function close() { if (typed != null) query(null); os[1](false); as[1](-1); } /* una ricerca lasciata a metà non sceglie niente: torna la voce scelta */
    var leave = useCloseAfterPress(open, close, function () { var a = document.activeElement; return !!a && a.id === id; });
    function pick(o) { last.current = o || null; if (!ctrl) vs[1](o ? o.value : null); close(); if (p.onChange) p.onChange(o ? o.value : null, o || null); }
    function onKey(e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); var down = e.key === 'ArrowDown', n = flat.length;
        if (!open) { show(ci >= 0 ? ci : down ? 0 : n - 1); return; }
        if (n) as[1](active < 0 ? (down ? 0 : n - 1) : down ? (active + 1) % n : (active - 1 + n) % n);
      } else if (e.key === 'Enter') { if (open && active >= 0) { e.preventDefault(); pick(flat[active]); } }
      else if (e.key === 'Escape') { if (open || typed != null) { e.preventDefault(); e.stopPropagation(); close(); } } /* Esc chiude l'elenco, non il dialogo intorno */
    }
    var live = open && typed != null ? (flat.length ? (flat.length === 1 ? L.countOne : tpl(L.countMany, { n: flat.length })) : tpl(L.empty, { q: typed.trim() })) : '';
    var desc = p.error || p.hint ? id + '-d' : undefined, lid = p.label ? id + '-lb' : undefined;
    var canClear = chosen && !p.disabled && p.clearable !== false;
    return h('div', { className: cx('zr-field', 'zr-combo', p.error && 'is-error', p.className) },
      p.label ? h('label', { id: lid, htmlFor: id, className: 'zr-field-label' }, p.label, p.required ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      h('div', { className: 'zr-combo-anchor' },
        h('div', { className: cx('zr-input', 'has-icon', 'zr-combo-box', canClear && 'has-clear') },
          h(Icon, { name: 'search', size: 16 }),
          h('input', { id: id, type: 'text', value: typed != null ? typed : chosen ? chosen.label : '', placeholder: p.placeholder || L.placeholder, autoComplete: 'off', role: 'combobox', 'aria-label': lid ? undefined : L.results,
            disabled: p.disabled, required: p.required,
            'aria-expanded': open && flat.length > 0, 'aria-controls': open && flat.length ? id + '-l' : undefined, 'aria-autocomplete': 'list', 'aria-describedby': describedBy(desc, p), 'aria-invalid': !!p.error || undefined,
            'aria-activedescendant': open && active >= 0 ? id + '-o' + active : undefined,
            onChange: function (e) { query(e.target.value); os[1](true); as[1](0); }, onKeyDown: onKey,
            onFocus: function (e) { if (chosen && typed == null) e.target.select(); }, /* con una voce scelta la prima lettera sostituisce il nome, non gli si aggiunge */
            onClick: function (e) { if (!open) { show(ci); if (chosen && typed == null) e.target.select(); } else if (typed == null) close(); }, /* il clic apre senza voce attiva (Invio non sceglie da solo) e, senza ricerca in corso, richiude */
            onBlur: leave }),
          canClear ? h('button', { type: 'button', className: 'zr-combo-x', 'aria-label': L.clear, onClick: function () { pick(null); document.getElementById(id).focus(); } }, h(Icon, { name: 'close', size: 14 })) : null,
          h('span', { className: 'zr-combo-chev', 'aria-hidden': true }, h(Icon, { name: 'chevronDown', size: 16 }))),
        open ? h('div', { ref: popRef, className: 'zr-combo-pop', onMouseDown: function (e) { e.preventDefault(); } }, /* il fuoco resta nel campo anche col clic sulla barra di scorrimento */
          flat.length ? h('div', { id: id + '-l', role: 'listbox', tabIndex: -1, 'aria-labelledby': lid, 'aria-label': lid ? undefined : L.results, className: 'zr-combo-list' },
            shown.map(function (g, gi) {
              var opts = g.items.map(function (o, k) {
                var i = g.start + k;
                return h('div', { key: String(o.value), id: id + '-o' + i, role: 'option', 'aria-selected': i === active, className: cx('zr-combo-opt', i === active && 'is-active', o === chosen && 'is-chosen'),
                  onClick: function () { pick(o); }, onMouseMove: function () { if (active !== i) as[1](i); } },
                  h('span', { className: 'zr-combo-opt-text' }, o.label, o === chosen ? h('span', { className: 'zr-visually-hidden' }, ', ' + L.chosen) : null, o.sub ? h('span', { className: 'zr-combo-opt-sub' }, o.sub) : null),
                  o === chosen ? h(Icon, { name: 'check', size: 16 }) : null);
              });
              return g.label == null ? h(React.Fragment, { key: 'g' + gi }, opts) /* i titoli dei gruppi non si scelgono: role="group" col nome, fuori dalle frecce */
                : h('div', { key: 'g' + gi, role: 'group', 'aria-labelledby': id + '-g' + gi, className: 'zr-combo-group' }, h('div', { id: id + '-g' + gi, role: 'presentation', className: 'zr-combo-head' }, g.label), opts);
            })) : h('p', { className: 'zr-combo-empty' }, tpl(L.empty, { q: (typed || '').trim() }))) : null),
      p.name ? h('input', { type: 'hidden', name: p.name, value: value == null ? '' : value }) : null,
      h('span', { className: 'zr-visually-hidden', 'aria-live': 'polite' }, live),
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null);
  }

export { Combobox };
