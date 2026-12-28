// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 2 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { useState } from './useState';
import { useEffect } from './useEffect';

  /* la barra laterale a icone da 64 px (richieste 545 e 546): fra TOP_NARROW e la barra larga da 1280 px, la stessa misura di bundle.css */
  var RAIL = '(min-width: 720.02px) and (max-width: 1279.98px)';
  function useRail() {
    var st = useState(false); /* letto nell'effetto: col disegno sul server e l'idratazione il primo valore è lo stesso (revisione del lotto 0629, R9) */
    useEffect(function () { if (typeof window === 'undefined' || !window.matchMedia) return; var m = window.matchMedia(RAIL), f = function () { st[1](m.matches); }; f(); if (m.addEventListener) m.addEventListener('change', f); else m.addListener(f); return function () { if (m.removeEventListener) m.removeEventListener('change', f); else m.removeListener(f); }; }, []);
    return st[0];
  }

export { useRail };
