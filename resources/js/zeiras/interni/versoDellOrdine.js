// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 5 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './h';
import { useRef } from './useRef';
import { cx } from './cx';
import { Icon } from '../Icon';
import { useEffect } from './useEffect';
import { filtroAttivo, useFiltroARichiesta } from './testiFiltro';
import '../../../css/zeiras/DataTable.css';

  /* il verso dell'ordine detto col tipo del dato, come la KanbanBoard (richiesta 657): «Da quando, dalla data più vecchia»; il tipo è Column.kind o il tipo del filtro
     (date, number, text); senza tipo resta «crescente»/«decrescente», per non dire «dalla A alla Z» di una colonna di numeri. Gli stessi testi della KanbanBoard */
  function versoDellOrdine(c, d, L, n) {
    var t = c.kind || (c.filter && c.filter.type), a = d !== 'desc';
    var k = t === 'date' ? (a ? 'sortOld' : 'sortNew') : t === 'number' ? (a ? 'sortLow' : 'sortHigh') : t === 'text' ? (a ? 'sortAZ' : 'sortZA') : null;
    return ttFill(k ? L[k] : a ? L.ascending : L.descending, { col: n });
  }
  /* i controlli dentro una riga che non la aprono col loro clic, e i menu e i dialoghi che una cella apre accanto a sé (il Menu e il Dialog del design system si disegnano dove li mette chi li usa, quindi dentro la cella; revisione del lotto 0537, R1 e R4) (richiesta 341) */
  var ROW_CONTROLS = 'a[href], area[href], button, input, select, textarea, label, summary, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [role="button"], [role="link"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="option"], [role="combobox"], [role="textbox"], [role="searchbox"], [role="slider"], [role="spinbutton"], [role="treeitem"], dialog, [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], .zr-scrim';
  /* vero quando l'evento nasce da un controllo dentro la riga, o da fuori dalla riga nella pagina (un portale) */
  function fuoriDallaRiga(e) { var t = e.target, tr = e.currentTarget, c = t && t.closest ? t.closest(ROW_CONTROLS) : null; return !t || !tr.contains(t) || !!(c && c !== tr && tr.contains(c)); }
  /* l'imbuto accanto al titolo della colonna: il pannello si apre sotto (o sopra, se sotto non ci sta), sempre nella finestra, anche fuori dal riquadro che scorre;
     il fuoco va al primo campo; «Applica» applica e chiude, «Togli il filtro» lo toglie; Esc, un clic fuori o di nuovo l'imbuto chiudono senza applicare */
  function FiltroImbuto(p) { /* finché il modulo non è arrivato, il pulsante dell'imbuto senza il pannello; se ha il fuoco, lo passa a quello vero, e se è stato premuto lo preme (31/12) */
    var m = useFiltroARichiesta(), fz = useRef(false), cl = useRef(false), su = useRef(null), on = filtroAttivo(p.f);
    useEffect(function () { var b = m && (fz.current || cl.current) && su.current ? su.current.querySelector('.zr-colfilter-btn') : null, k = cl.current; fz.current = cl.current = false; if (b) { b.focus({ preventScroll: true }); if (k) b.click(); } }, [m]);
    if (m) return h(m.FiltroImbuto, p);
    return h('span', { className: 'zr-colfilter', ref: function (e) { if (e) su.current = e.parentNode; } }, h('button', { type: 'button', className: cx('zr-colfilter-btn', on && 'is-on'), 'aria-label': p.L[on ? 'filterByOn' : 'filterBy'].replace('{col}', function () { return p.nome; }),
      'aria-expanded': false, 'aria-haspopup': 'dialog', onClick: function () { cl.current = true; }, onFocus: function () { fz.current = true; }, onBlur: function () { fz.current = false; } }, h(Icon, { name: 'filter', size: 14 })));
  }
  function ttFill(t, o) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }

export { FiltroImbuto, fuoriDallaRiga, ttFill, versoDellOrdine };
