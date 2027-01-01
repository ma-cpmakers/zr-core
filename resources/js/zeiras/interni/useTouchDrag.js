// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 2 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './h';
import { useRef } from './useRef';
import { cx } from './cx';
import { Icon } from '../Icon';
import { touchHold, touchNow, touchPress } from './TOUCH_WAIT';
import { useEffect } from './useEffect';
import { useFiltroARichiesta } from './testiFiltro';
import '../../../css/zeiras/DataTable.css';
import '../../../css/zeiras/KanbanBoard.css';

  /* la lavagna ascolta il dito dal suo primo disegno: Chromium decide quando il dito si posa se i suoi touchmove si possono fermare, e lo sono solo se chi sta sotto ha già chi li ascolta senza passive */
  function useTouchDrag(ref, key, side) {
    var held = useRef(null);
    /* il touchmove senza passive solo da quando la lavagna ha schede che si trascinano: una board in sola lettura lascia scorrere il dito senza aspettare la pagina (revisione del lotto 0536, R2) */
    useEffect(function () {
      var el = ref.current; if (!el || held.current === el || !el.querySelector('.zr-card[draggable="true"]')) return;
      held.current = el; el.addEventListener('touchmove', touchHold, { passive: false });
    });
    useEffect(function () {
      var el = ref.current; if (!el) return;
      function down(e) { if (/touch|pen/.test(e.pointerType)) touchPress(e, el, key, side); }
      el.addEventListener('pointerdown', down, true);
      return function () {
        el.removeEventListener('pointerdown', down, true); el.removeEventListener('touchmove', touchHold, { passive: false }); held.current = null;
        if (touchNow && touchNow.lanes === el) touchNow.end(); /* smontata mentre il dito tiene una scheda (una navigazione): la copia, gli ascolti e lo scorrimento finiscono con lei (R3) */
      };
    }, []);
  }
  function conData(get) { return function (c) { var v = get(c); return v instanceof Date ? v.getTime() : v; }; } /* una Date nei valori d'ordine vale i suoi millisecondi: confrontaDT ordina numeri e testi, non oggetti (revisione del lotto 0704, R13) */
  /* «Filtra» sopra i 720 px nelle lavagne (richiesta 651, revisione del lotto 0704, R1): un pannello non modale sotto il pulsante, titolo «Filtra per», i campi a fisarmonica come nel foglio del telefono (il primo aperto),
     «Applica» in fondo e, se ci sono filtri, «Togli i filtri»; niente «Ordina per», che ha il suo pulsante. Si lavora su una bozza: «Applica» applica tutto e chiude; Esc, un clic fuori o di nuovo il pulsante chiudono senza applicare,
     e il fuoco torna al pulsante. Posto, chiusura e fuoco come FiltroImbuto; riceve tutto per prop: cols sono i campi, filters i filtri di adesso, onApply(filters) li cambia tutti insieme */
  function FiltroPannello(p) { /* finché il modulo non è arrivato, il pulsante «Filtra» senza il pannello; se ha il fuoco, lo passa a quello vero, e se è stato premuto lo preme (lotto 0704) */
    var m = useFiltroARichiesta(), fz = useRef(false), cl = useRef(false), su = useRef(null);
    useEffect(function () { var b = m && (fz.current || cl.current) && su.current ? su.current.querySelector('.zr-board-filter') : null, k = cl.current; fz.current = cl.current = false; if (b) { b.focus({ preventScroll: true }); if (k) b.click(); } }, [m]);
    if (m) return h(m.FiltroPannello, p);
    return h('span', { className: cx('zr-filtro-wrap', p.className), ref: function (e) { if (e) su.current = e.parentNode; } }, h('button', { type: 'button', className: 'zr-btn zr-btn-secondary zr-btn-sm zr-board-filter', 'aria-haspopup': 'dialog', 'aria-expanded': false, 'aria-label': p.ariaLabel,
      onClick: function () { cl.current = true; }, onFocus: function () { fz.current = true; }, onBlur: function () { fz.current = false; } }, h(Icon, { name: 'filter', size: 16 }), h('span', null, p.label, p.count ? h('span', { key: 'n', className: 'zr-filter-count', 'aria-hidden': true }, p.num(p.count)) : null)));
  }

export { FiltroPannello, conData, useTouchDrag };
