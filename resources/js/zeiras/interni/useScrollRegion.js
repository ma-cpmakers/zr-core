// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 4 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { useRef } from './useRef';
import { scrollStop } from './SHELL_FOCUSABLE';

  /* il corpo del DetailPanel e la lista di una colonna vuota in una board bassa: se scorrono e dentro niente prende il fuoco entrano nel giro del Tab, col loro nome (richiesta 642, WCAG 2.1.1) */
  function useScrollRegion(ref, label) {
    var lab = useRef(label); lab.current = label;
    React.useEffect(function () { var el = ref.current; return el && typeof MutationObserver !== 'undefined' ? scrollStop(el, true, function () { return lab.current; }) : undefined; }, []);
    React.useEffect(function () { var el = ref.current; if (el && el.getAttribute('role') === 'region') el.setAttribute('aria-label', label || ''); }, [label]);
  }

export { useScrollRegion };
