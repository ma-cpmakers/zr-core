// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 2 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { useRef } from './useRef';
import { touchHold, touchNow, touchPress } from './TOUCH_WAIT';
import { useEffect } from './useEffect';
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

export { useTouchDrag };
