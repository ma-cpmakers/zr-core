// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È Checkbox di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { describedBy } from './interni/describedBy';
import { omit } from './interni/omit';
import { Icon } from './Icon';
import { useEffect } from './interni/useEffect';
import { useId } from './interni/uid';

  function Checkbox(p) {
    var id = useId('chk');
    var rest = omit(p, ['label', 'className', 'indeterminate', 'hint', 'error', 'ref', 'aria-describedby']);
    var ref = useRef(null), own = Object.prototype.propertyIsEnumerable.call(p, 'ref') ? p.ref : undefined; /* il ref del modulo (React 19: una prop vera; con React 18 non si legge, e non dà un secondo avviso) e quello interno insieme: indeterminate resta (richiesta 251) */
    var setRef = React.useMemo(function () { return function (el) { ref.current = el;
      if (typeof own === 'function') { var c = own(el); if (typeof c === 'function') return function () { ref.current = null; c(); }; } /* la pulizia che il ref del modulo restituisce (React 19) resta sua */
      else if (own) own.current = el; }; }, [own]);
    var parte = useRef(false);
    useEffect(function () { parte.current = !!p.indeterminate; if (ref.current) ref.current.indeterminate = parte.current; });
    var desc = p.error || p.hint ? id + '-d' : undefined; /* aiuto ed errore sotto, come Field (richiesta 144) */
    var wrap = 'hint' in p || 'error' in p; /* dalle props passate, non dal valore: l'errore che sparisce non rimonta la casella */
    var box = h('label', { className: cx('zr-check', p.error && 'is-error', !wrap && p.className) },
      h('input', Object.assign({ type: 'checkbox', 'aria-describedby': describedBy(desc, p), 'aria-invalid': p.error ? true : undefined }, rest, { ref: setRef }, p.indeterminate ? { onChange: function (e) { if (p.onChange) p.onChange(e); setTimeout(function () { if (ref.current) ref.current.indeterminate = parte.current; }, 0); } } /* il clic toglie indeterminate: se la pagina non accetta la scelta, la casella torna in parte (richiesta 571) */ : null)),
      h('span', { className: 'zr-check-box', 'aria-hidden': true }, p.indeterminate ? h('svg', { className: 'zr-icon', width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', focusable: 'false' }, h('path', { d: 'M5 12h14' })) /* selezionata in parte: un trattino, non la × (richiesta 571) */
        : h(Icon, { name: 'check', size: 14 })),
      p.label ? h('span', null, p.label) : null);
    if (!wrap) return box;
    return h('div', { className: cx('zr-check-field', p.className) }, box,
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null);
  }

export { Checkbox };
