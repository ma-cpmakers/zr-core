// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È ColumnsMenu di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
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
import { Checkbox } from './Checkbox';
import { useCompLabels } from './interni/useCompLabels';
import { DATATABLE_TEXTS } from './interni/DATATABLE_TEXTS';
import { colonneMostrate } from './interni/colonneMostrate';
import { onTip } from './interni/statusInFlow';
import '../../css/zeiras/ColumnsMenu.css';

  /* ---------- ColumnsMenu: «Colonne», quali colonne della DataTable si vedono e in che ordine (richiesta 421) ---------- */
  /* controllato: lo stato lo tiene la pagina (visibleColumns, le chiavi nell'ordine), il menu chiede con onChange(chiavi) e non salva niente da sé.
     Le colonne che si vedono in alto, nel loro ordine, con «Sposta su» e «Sposta giù»; sotto, separate, quelle nascoste, nell'ordine di columns.
     Una colonna required è spuntata e spenta, e il lettore di schermo la sente «Nome, obbligatoria». Lo spostamento si annuncia quando la pagina lo ha fatto,
     e il fuoco segue la colonna (anche la casella appena spuntata o tolta, che cambia gruppo). Esc chiude e rende il fuoco a «Colonne»; i testi sono quelli della DataTable */
  function ColumnsMenu(p) {
    var id = useId('colm'), L = useCompLabels(DATATABLE_TEXTS, p.labels, 'DataTable'), cols = p.columns || [];
    var os = useState(false), open = os[0], setOpen = os[1], ms = useState(''), said = ms[0], say = ms[1], tk = useState(0)[1];
    var wrap = useRef(null), pop = useRef(null), want = useRef(null);
    var shown = colonneMostrate(cols, Array.isArray(p.visibleColumns) ? p.visibleColumns : cols.map(function (c) { return c.key; }));
    var keys = shown.map(function (c) { return c.key; }), sig = keys.join('\u0001');
    var hidden = cols.filter(function (c) { return keys.indexOf(c.key) < 0; });
    function fill(t, k, v) { return t.replace(k, function () { return v; }); }
    function nameOf(c) { return typeof c.label === 'string' && c.label ? c.label : c.srLabel || String(c.key); }
    function btn() { return document.getElementById(id + '-b'); } /* per id: Button non passa ref con React 18 */
    function ask(next, w) { want.current = Object.assign({ from: sig, to: next.join('\u0001') }, w); if (p.onChange) p.onChange(next); }
    function toggle(c) { if (c.required || (keys.length === 1 && keys[0] === c.key)) return; ask(keys.indexOf(c.key) >= 0 ? keys.filter(function (k) { return k !== c.key; }) : keys.concat([c.key]), { key: c.key, how: 'check' }); }
    function move(k, to, how) { if (to < 0 || to >= keys.length) return; var n = keys.slice(), x = n.splice(k, 1)[0]; n.splice(to, 0, x); ask(n, { key: x, how: how, text: fill(fill(fill(L.colMoved, '{col}', nameOf(shown[k])), '{n}', String(to + 1)), '{total}', String(n.length)) }); }
    /* finché la pagina non ridà visibleColumns non cambia niente; quando arriva l'ordine chiesto, l'annuncio e il fuoco; un altro ordine fa scordare la richiesta */
    useEffect(function () {
      var w = want.current, u = pop.current; if (!w || w.from === sig) return; want.current = null;
      if (w.to !== sig || !u) return;
      var li = [].filter.call(u.querySelectorAll('[data-col]'), function (x) { return x.getAttribute('data-col') === w.key; })[0], t = null;
      if (li && w.how === 'check') t = li.querySelector('input');
      else if (li) { var k = keys.indexOf(w.key); t = li.querySelector('[data-move="' + (w.how === 'up' ? (k === 0 ? 'down' : 'up') : (k === keys.length - 1 ? 'up' : 'down')) + '"]'); say(w.text); } /* all'estremo il fuoco passa all'altro pulsante, come ReorderList */
      if (t && open) t.focus();
    });
    /* fuori dal pannello: il clic chiude; il fuoco che va altrove chiude (una riga che cambia gruppo perde il fuoco per un attimo: quello non chiude) */
    useEffect(function () {
      if (!open) return;
      function down(e) { if (wrap.current && !onTip(e) && !wrap.current.contains(e.target)) setOpen(false); }
      function size() { tk(function (n) { return n + 1; }); }
      document.addEventListener('mousedown', down); window.addEventListener('resize', size);
      return function () { document.removeEventListener('mousedown', down); window.removeEventListener('resize', size); };
    }, [open]);
    /* il pannello sta nella finestra, anche a 390 px e col testo al 200%: allineato a destra di «Colonne» e spostato quanto serve, sotto se ci sta, altrimenti sopra, con lo scorrimento se non ci sta da nessuna parte */
    React.useLayoutEffect(function () {
      var m = pop.current, b = btn(); if (!open || !m || !b) return;
      var g = parseFloat(getComputedStyle(m).getPropertyValue('--space-2')) || 8, vw = document.documentElement.clientWidth || window.innerWidth; /* il margine dai bordi è --space-2, come nel CSS, e la larghezza è quella senza la barra di scorrimento (revisione del lotto 0559, R5) */
      var st = m.style; st.right = ''; st.top = ''; st.bottom = ''; st.maxHeight = ''; st.maxWidth = (vw - 2 * g) + 'px';
      var vh = window.innerHeight, r = m.getBoundingClientRect(), a = b.getBoundingClientRect(), dx = 0;
      if (r.right > vw - g) dx = vw - g - r.right; if (r.left + dx < g) dx = g - r.left;
      if (dx) st.right = -dx + 'px';
      var below = vh - g - r.top, above = a.top - g - (r.top - a.bottom);
      if (r.height > below && above > below) { st.top = 'auto'; st.bottom = '100%'; if (r.height > above) st.maxHeight = Math.max(above, 0) + 'px'; }
      else if (r.height > below) st.maxHeight = Math.max(below, 0) + 'px';
    });
    function shut(e) { if (e.key === 'Escape' && open && !e.defaultPrevented) { e.preventDefault(); e.stopPropagation(); setOpen(false); var b = btn(); if (b) b.focus(); } } /* Esc chiude il pannello, non il Dialog intorno */
    function row(c, k, on) {
      var nm = nameOf(c), req = !!c.required, sola = on && keys.length === 1; /* l'ultima colonna che si vede non si toglie (revisione del lotto 0559, R2) */
      function mv(dir) {
        var to = dir === 'up' ? k - 1 : k + 1, off = to < 0 || to >= keys.length;
        return h(Button, { variant: 'ghost', size: 'sm', icon: dir === 'up' ? 'chevronUp' : 'chevronDown', 'data-move': dir, 'aria-label': fill(dir === 'up' ? L.colUp : L.colDown, '{col}', nm),
          'aria-disabled': off ? true : undefined, onClick: function () { if (!off) move(k, to, dir); } });
      }
      return h('li', { key: c.key, 'data-col': c.key, className: cx('zr-colmenu-item', !on && 'is-off') },
        h(Checkbox, { label: h('span', null, nm, req ? h('span', { className: 'zr-colmenu-req', 'aria-hidden': true }, L.colRequired) : null),
          'aria-label': req ? fill(L.colRequiredName, '{col}', nm) : sola ? fill(L.colOnlyName, '{col}', nm) : undefined, checked: on, /* l'unica visibile dice perché non si spegne (richiesta 423) */ 'aria-disabled': req || sola ? true : undefined, onChange: function () { toggle(c); } }), /* aria-disabled e non disabled: la casella resta nel giro del Tab e il lettore di schermo sente «obbligatoria» (R4); il clic non la cambia, perché checked è della pagina */
        on && keys.length > 1 ? h('div', { className: 'zr-colmenu-moves' }, mv('up'), mv('down')) : null);
    }
    return h('div', { ref: wrap, className: cx('zr-colmenu', p.className), onKeyDown: shut,
      onBlur: function (e) { var t = e.relatedTarget; if (open && t && wrap.current && !wrap.current.contains(t)) setOpen(false); } },
      h(Button, { id: id + '-b', size: p.size, variant: 'secondary', icon: 'list', 'aria-expanded': open, 'aria-controls': id + '-p', className: 'zr-colmenu-toggle', onClick: function () { setOpen(!open); } },
        h(React.Fragment, null, L.columns, h(Icon, { name: 'chevronDown', size: 14 }))), /* un figlio solo: Button lo mette in uno span */
      h('div', { ref: pop, id: id + '-p', className: 'zr-colmenu-pop', role: 'group', 'aria-labelledby': id + '-b', hidden: !open },
        h('ul', { className: 'zr-colmenu-list' }, shown.map(function (c, k) { return row(c, k, true); }).concat(hidden.map(function (c) { return row(c, -1, false); }))),
        h('p', { className: 'zr-visually-hidden', 'aria-live': 'polite' }, said)));
  }

export { ColumnsMenu };
