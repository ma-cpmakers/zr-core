// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È Disclosure di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import '../../css/zeiras/Disclosure.css';

  /* ---------- Disclosure: un <details> aperto da un pulsante con l'aspetto del Button (richiesta 451) ---------- */
  /* il summary porta le classi e gli stati del Button (variant, size, icon) e la freccia che gira; Invio e Spazio aprono e chiudono (lo fa il summary da sé), Esc dentro il details lo chiude e rende il fuoco al pulsante */
  function Disclosure(p) {
    var v = p.variant || 'secondary', s = p.size || 'md', ref = useRef(null);
    function onKey(e) {
      var d = ref.current;
      if (e.key !== 'Escape' || e.defaultPrevented || !d || !d.open) return;
      e.preventDefault(); e.stopPropagation(); d.open = false; /* Esc chiude il più interno: non arriva al Dialog che lo contiene */
      if (d.firstElementChild) d.firstElementChild.focus();
    }
    return h('details', { ref: ref, className: cx('zr-disclosure', p.className), open: p.defaultOpen ? true : undefined, onKeyDown: onKey,
      onToggle: p.onToggle ? function (e) { p.onToggle(e.currentTarget.open); } : undefined },
      h('summary', { className: cx('zr-btn', 'zr-btn-' + v, 'zr-btn-' + s, 'zr-disclosure-btn') },
        p.icon ? h(Icon, { name: p.icon, size: s === 'sm' ? 16 : 18 }) : null, h('span', null, p.summary),
        h(Icon, { name: 'chevronDown', size: s === 'sm' ? 14 : 16, className: 'zr-disclosure-chev' })),
      h('div', { className: 'zr-disclosure-body' }, p.children));
  }

export { Disclosure };
