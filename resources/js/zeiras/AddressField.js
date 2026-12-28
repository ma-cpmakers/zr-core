// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È AddressField di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useState } from './interni/useState';
import { cx } from './interni/cx';
import { describedBy } from './interni/describedBy';
import { Icon } from './Icon';
import { Label } from './Label';
import { useEffect } from './interni/useEffect';
import { useId } from './interni/uid';
import { ADDRESS_LABELS } from './ADDRESS_LABELS';
import { useCloseAfterPress } from './interni/useCloseAfterPress';
import { useCompLabels } from './interni/useCompLabels';
import '../../css/zeiras/MentionField.css';
import '../../css/zeiras/AddressField.css';

  var ADDRESS_TEXTS = { it: ADDRESS_LABELS, /* nella lingua dell'app, da LabelsProvider o dalla pagina, come InlineEdit (richiesta 263) */
    en: { results: 'Suggestions', empty: 'No suggestions: you can save the text as it is', hint: 'Type a city or a full address', attribution: 'Suggestions from Google', city: 'City', address: 'Address', freeText: 'Free text, not verified', clear: 'Clear the address', placeholder: 'E.g. London or 10 Downing Street, London' },
    es: { results: 'Sugerencias', empty: 'Ninguna sugerencia: puedes guardar el texto tal como está', hint: 'Escribe una ciudad o una dirección completa', attribution: 'Sugerencias de Google', city: 'Ciudad', address: 'Dirección', freeText: 'Texto libre, no verificado', clear: 'Borrar la dirección', placeholder: 'P. ej. Madrid o Calle Mayor 4, Madrid' } };
  function AddressField(p) {
    var id = useId('adr');
    var L = useCompLabels(ADDRESS_TEXTS, p.labels);
    var ctrl = p.value !== undefined;
    var vs = useState(p.defaultValue || ''), text = ctrl ? (p.value || '') : vs[0];
    var ps = useState(p.defaultPlace || null), place = p.place !== undefined ? p.place : ps[0];
    var os = useState(!!p.defaultOpen), open = p.open !== undefined ? p.open : os[0];
    var as = useState(0), active = as[0];
    var q = text.trim().toLowerCase();
    var list = q.length < (p.minChars || 2) || (place && place.label === text) ? [] : (p.suggestions || []).filter(function (s) {
      if (p.onQuery) return true;
      return [s.main, s.secondary].filter(Boolean).join(' ').toLowerCase().indexOf(q) >= 0;
    }).slice(0, p.maxResults || 4);
    var showList = open && q.length >= (p.minChars || 2) && !(place && place.label === text);
    function setText(t) { if (!ctrl) vs[1](t); if (p.onChange) p.onChange(t); if (p.onQuery) p.onQuery(t); if (p.place === undefined) ps[1](null); if (p.onSelect && place) p.onSelect(null); if (p.open === undefined) os[1](true); as[1](0); }
    function pick(s) {
      var label = [s.main, s.secondary].filter(Boolean).join(', ');
      var pl = Object.assign({}, s, { label: label });
      if (!ctrl) vs[1](label); if (p.onChange) p.onChange(label);
      if (p.place === undefined) ps[1](pl); if (p.onSelect) p.onSelect(pl);
      if (p.open === undefined) os[1](false);
    }
    function close() { if (p.open === undefined) os[1](false); }
    var leave = useCloseAfterPress(showList, close, function () { var a = document.activeElement; return !!a && a.id === id; });
    useEffect(function () { var f = document.activeElement, el = showList && f && f.id === id && document.getElementById(id + '-o' + active); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }, [showList, active]); /* con le frecce il suggerimento attivo resta in vista (richiesta 560) */
    function onKey(e) {
      if (e.key === 'Escape' && showList && p.open === undefined) { e.preventDefault(); e.stopPropagation(); close(); return; } /* Esc chiude l'elenco, anche vuoto, non il dialogo intorno (richiesta 560) */
      if (!showList || !list.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); as[1]((active + 1) % list.length); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); as[1]((active - 1 + list.length) % list.length); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(list[active]); }
    }
    var desc = id + '-d';
    var status = place ? (place.kind === 'citta' ? L.city : L.address) + ' · ' + place.label : (text.trim() && !showList ? L.freeText : '');
    return h('div', { className: cx('zr-field', 'zr-address', p.error && 'is-error', p.className) },
      p.label ? h('label', { htmlFor: id, className: 'zr-field-label' }, p.label, p.required ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      h('div', { className: 'zr-mention-anchor' },
        h('label', { className: 'zr-input has-icon zr-address-box' }, h(Icon, { name: place ? 'checkCircle' : 'search', size: 16 }),
          h('input', { id: id, type: 'text', value: text, placeholder: p.placeholder || L.placeholder, autoComplete: 'off', role: 'combobox',
            'aria-expanded': showList, 'aria-controls': showList ? id + '-l' : undefined, 'aria-autocomplete': 'list', 'aria-describedby': describedBy(desc, p), 'aria-invalid': !!p.error || undefined,
            'aria-activedescendant': showList && list.length ? id + '-o' + active : undefined,
            onChange: function (e) { setText(e.target.value); }, onKeyDown: onKey, onFocus: function () { if (p.open === undefined) os[1](true); },
            onBlur: leave }),
          text ? h('button', { type: 'button', className: 'zr-mention-x', 'aria-label': L.clear, onClick: function () { setText(''); } }, h(Icon, { name: 'close', size: 14 })) : null),
        showList ? h('ul', { id: id + '-l', role: 'listbox', tabIndex: -1, className: 'zr-mention-list zr-address-list', 'aria-label': L.results, onMouseDown: function (e) { e.preventDefault(); } },
          list.map(function (s, i) {
            return h('li', { key: s.id, id: id + '-o' + i, role: 'option', 'aria-selected': i === active, className: cx('zr-mention-opt', i === active && 'is-active'),
              onMouseDown: function (e) { e.preventDefault(); pick(s); }, onMouseMove: function () { if (active !== i) as[1](i); } },
              h('span', { className: 'zr-address-ico', 'aria-hidden': true }, h(Icon, { name: s.kind === 'citta' ? 'globe' : 'home', size: 16 })),
              h('span', { className: 'zr-mention-opt-text' }, h('strong', null, s.main), s.secondary ? h('span', null, s.secondary) : null),
              h(Label, { tone: s.kind === 'citta' ? 'sky' : 'neutral' }, s.kind === 'citta' ? L.city : L.address));
          }),
          !list.length ? h('li', { className: 'zr-mention-empty', role: 'option', 'aria-disabled': true }, L.empty) : null,
          p.attribution !== false ? h('li', { className: 'zr-address-attr', role: 'presentation', 'aria-hidden': true }, L.attribution) : null) : null),
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : h('p', { id: desc, className: cx('zr-field-msg', place && 'zr-address-ok') }, status || p.hint || L.hint));
  }

export { AddressField };
