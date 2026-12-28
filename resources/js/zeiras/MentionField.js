// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È MentionField di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { describedBy } from './interni/describedBy';
import { Icon } from './Icon';
import { Label } from './Label';
import { Avatar } from './interni/Avatar';
import { useEffect } from './interni/useEffect';
import { useId } from './interni/uid';
import { MENTION_LABELS } from './MENTION_LABELS';
import { useCloseAfterPress } from './interni/useCloseAfterPress';
import { fitOptions } from './interni/fitOptions';
import { useCompLabels } from './interni/useCompLabels';
import '../../css/zeiras/MentionField.css';

  var MENTION_TEXTS = { it: MENTION_LABELS, /* nella lingua dell'app, da LabelsProvider o dalla pagina, come InlineEdit (richiesta 263) */
    en: { remove: 'Remove', create: 'Create “{q}” in the CRM', empty: 'No client with this name', hint: 'Type @ and the name to choose a client from the CRM', results: 'CRM clients', placeholder: '@name', present: 'Already added' },
    es: { remove: 'Quitar', create: 'Crear «{q}» en el CRM', empty: 'Ningún cliente con este nombre', hint: 'Escribe @ y el nombre para elegir un cliente del CRM', results: 'Clientes del CRM', placeholder: '@nombre', present: 'Ya está' } };
  /* l'elenco di un campo nella cella di una tabella: sopra la pagina, agganciato al campo. La tabella scorre e taglia ciò che esce, quindi l'elenco sta nel top layer (popover), sotto il campo o sopra se sotto non ci sta, e non sposta niente (richiesta 558) */
  function usePopOver(open, n, ref) {
    React.useLayoutEffect(function () {
      var pop = open && ref.current, anchor = pop && pop.parentElement; if (!pop) return;
      if (pop.showPopover && !pop.matches(':popover-open')) pop.showPopover();
      var root = document.documentElement, raf, was, areas = [];
      for (var e = anchor.parentElement; e && e !== document.body && e !== root; e = e.parentElement) { var cs = getComputedStyle(e); if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') areas.push(e); if (cs.position === 'fixed') break; } /* le aree che tagliano il campo: oltre un elemento fisso (il Dialog) non contano */
      function look() { /* a ogni fotogramma, ma si riscrive solo se il campo o la finestra si sono mossi: il campo si sposta anche senza uno scorrimento (il percorso dell'AppShell che esce, un avviso che arriva sopra) */
        var v = window.visualViewport, y = v ? v.offsetTop : 0, end = y + (v ? v.height : root.clientHeight), b = anchor.getBoundingClientRect();
        var out = [{ top: y, bottom: end, left: 0, right: root.clientWidth }].concat(areas.map(function (a) { return a.getBoundingClientRect(); })).some(function (a) { return b.bottom <= a.top || b.top >= a.bottom || b.right <= a.left || b.left >= a.right; });
        var now = [b.left, b.top, b.width, b.height, y, end, root.clientWidth, pop.scrollHeight, out].join();
        raf = requestAnimationFrame(look); if (now === was) return; was = now;
        var st = pop.scrollTop; pop.style.minWidth = Math.round(b.width) + 'px'; pop.style.maxHeight = '';
        var under = end - b.bottom - 12, over = b.top - y - 12, up = pop.offsetHeight > under && over > under;
        pop.style.maxHeight = Math.max(72, Math.min(360, up ? over : under)) + 'px';
        pop.style.left = Math.max(8, Math.min(b.left, root.clientWidth - pop.offsetWidth - 8)) + 'px';
        pop.style.top = (up ? b.top - pop.offsetHeight - 4 : b.bottom + 4) + 'px'; pop.scrollTop = st;
        pop.style.visibility = out ? 'hidden' : ''; /* il campo è uscito dall'area che scorre o dalla finestra: l'elenco non resta sopra le altre cose, e torna con lui */
      }
      look();
      return function () { cancelAnimationFrame(raf); };
    }, [open, n]);
  }
  function MentionField(p) {
    var id = useId('mnt');
    var L = useCompLabels(MENTION_TEXTS, p.labels);
    var ctrlVal = p.value !== undefined;
    var vs = useState(p.defaultValue || []), values = ctrlVal ? p.value : vs[0];
    var ts = useState(p.defaultQuery != null ? '@' + p.defaultQuery : ''), text = p.query != null ? '@' + p.query : ts[0];
    var os = useState(!!p.defaultOpen), open = p.open !== undefined ? p.open : os[0];
    var as = useState(0), active = as[0];
    var multiple = p.multiple !== false;
    var at = text.lastIndexOf('@');
    var q = at >= 0 ? text.slice(at + 1).trim().toLowerCase() : null;
    var taken = values.map(function (v) { return v.id; });
    var list = q === null ? [] : fitOptions((p.suggestions || []).filter(function (s) {
      if (taken.indexOf(s.id) >= 0) return false;
      if (p.filter === false) return true;
      var hay = [s.name, s.email, s.phone, s.sub].filter(Boolean).join(' ').toLowerCase();
      return !q || hay.indexOf(q) >= 0;
    }), p.maxResults || 8);
    var canCreate = !!(p.onCreate || p.createLabel) && q;
    var count = list.length + (canCreate ? 1 : 0);
    var lk = list.map(function (x) { return x.id; }).join('\n'), pk = useState(lk); /* risultati nuovi (anche dal server, con filter={false}): l'opzione attiva torna la prima */
    if (pk[0] !== lk) { pk[1](lk); if (active) as[1](0); }
    if (active >= count && count) active = 0;
    var showList = open && q !== null;
    function setText(t) { if (p.query == null) ts[1](t); var i = t.lastIndexOf('@'); if (p.onQuery) p.onQuery(i >= 0 ? t.slice(i + 1) : null); if (p.open === undefined) os[1](i >= 0); as[1](0); }
    function setValues(v) { if (!ctrlVal) vs[1](v); if (p.onChange) p.onChange(v); }
    function pick(s) { if (s.disabled) return; /* già presente: si legge e non si sceglie, l'elenco resta (richiesta 579) */ setValues(multiple ? values.concat([s]) : [s]); setText(at >= 0 ? text.slice(0, at) : ''); if (p.open === undefined) os[1](false); }
    function create() { var name = text.slice(at + 1).trim(); if (p.onCreate) p.onCreate(name); setText(text.slice(0, at)); }
    function close() { if (p.open === undefined) os[1](false); }
    var leave = useCloseAfterPress(showList, close, function () { var a = document.activeElement; return !!a && a.id === id; }); /* a 390 px l'elenco sta nel flusso: si chiude dopo il clic, se no il pulsante premuto sotto si sposta (richiesta 560) */
    function remove(v) { setValues(values.filter(function (x) { return x.id !== v.id; })); }
    function onKey(e) {
      if (e.key === 'Backspace' && !text && values.length) { remove(values[values.length - 1]); return; }
      if (e.key === 'Escape' && showList && p.open === undefined) { e.preventDefault(); e.stopPropagation(); close(); return; } /* Esc chiude l'elenco, anche vuoto, non il dialogo intorno (richiesta 560) */
      if (!showList || !count) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); as[1]((active + 1) % count); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); as[1]((active - 1 + count) % count); }
      else if (e.key === 'Enter') { e.preventDefault(); if (active < list.length) pick(list[active]); else create(); }
    }
    /* in riga, per modificare la cella di una tabella (richiesta 558): una persona sola, senza etichetta visibile né suggerimento se il modulo non lo chiede */
    var inline = !!p.inline && !multiple, hint = p.hint === false || (inline && !p.hint) ? null : p.hint || L.hint;
    var popRef = useRef(null); usePopOver(showList && inline, count, popRef);
    useEffect(function () { var f = document.activeElement, el = showList && f && f.id === id && document.getElementById(id + '-o' + active); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }, [showList, active]); /* con le frecce la persona attiva resta in vista: Invio non sceglie chi non si vede (richiesta 560) */
    var desc = p.error || hint ? id + '-d' : undefined;
    return h('div', { className: cx('zr-field', 'zr-mention', inline && 'is-inline', p.error && 'is-error', p.className) },
      p.label && !inline ? h('label', { htmlFor: id, className: 'zr-field-label' }, p.label, p.required ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      h('div', { className: 'zr-mention-anchor' },
      h('div', { className: 'zr-mention-box', onMouseDown: function (e) { /* il tocco o il clic sul riquadro, fuori dal campo e dai «Togli», porta il fuoco nel campo senza toglierlo prima: la lista aperta resta (richiesta 246) */
        if (e.button || e.target.closest('button, input')) return; var i = e.currentTarget.querySelector('input'); if (i) { e.preventDefault(); i.focus(); } } },
        values.map(function (v) {
          return h('span', { key: v.id, className: 'zr-mention-chip' }, h(Avatar, { name: v.name, size: 'sm' }), h('span', { className: 'zr-mention-chip-name', title: inline ? v.name : undefined }, v.name),
            h('button', { type: 'button', className: 'zr-mention-x', 'aria-label': L.remove + ' ' + v.name, onClick: function () { remove(v); } }, h(Icon, { name: 'close', size: 14 })));
        }),
        h('input', { id: id, type: 'text', value: text, placeholder: values.length ? '' : (p.placeholder || L.placeholder), autoComplete: 'off', role: 'combobox', 'aria-label': inline ? p.label : undefined, 'aria-required': (inline && p.required) || undefined,
          'aria-expanded': showList, 'aria-controls': showList ? id + '-l' : undefined, 'aria-autocomplete': 'list', 'aria-describedby': describedBy(desc, p), 'aria-invalid': !!p.error || undefined,
          'aria-activedescendant': showList && count ? id + '-o' + active : undefined,
          onChange: function (e) { setText(e.target.value); }, onKeyDown: onKey,
          onBlur: leave })),
      showList ? h('ul', { ref: popRef, id: id + '-l', role: 'listbox', popover: inline ? 'manual' : undefined, tabIndex: -1, className: 'zr-mention-list', 'aria-label': L.results, onMouseDown: function (e) { e.preventDefault(); } },
        list.map(function (s, i) {
          return h('li', { key: s.id, id: id + '-o' + i, role: 'option', 'aria-selected': i === active, 'aria-disabled': s.disabled ? true : undefined, className: cx('zr-mention-opt', i === active && 'is-active'),
            onMouseDown: function (e) { e.preventDefault(); pick(s); }, onMouseMove: function () { if (active !== i) as[1](i); } },
            h(Avatar, { name: s.name, size: 'md' }),
            h('span', { className: 'zr-mention-opt-text' }, h('strong', null, s.name), h('span', null, [s.email, s.sub].filter(Boolean).join(' · '))),
            s.disabled ? h(Label, { tone: 'neutral' }, s.disabledNote || L.present) : s.tag ? h(Label, { tone: s.tagTone || 'neutral' }, s.tag) : null);
        }),
        canCreate ? h('li', { id: id + '-o' + list.length, role: 'option', 'aria-selected': active === list.length, className: cx('zr-mention-opt', 'is-create', active === list.length && 'is-active'),
          onMouseDown: function (e) { e.preventDefault(); create(); } },
          h('span', { className: 'zr-mention-plus', 'aria-hidden': true }, h(Icon, { name: 'plus', size: 16 })),
          h('span', { className: 'zr-mention-opt-text' }, h('strong', null, (p.createLabel || L.create).replace('{q}', text.slice(at + 1).trim())))) : null,
        !count ? h('li', { className: 'zr-mention-empty', role: 'option', 'aria-disabled': true }, L.empty) : null) : null),
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : hint ? h('p', { id: desc, className: 'zr-field-msg' }, hint) : null);
  }

export { MentionField };
