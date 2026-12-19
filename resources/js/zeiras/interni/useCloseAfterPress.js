// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 4 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { useRef } from './useRef';
import { useEffect } from './useEffect';

  /* stretto l'elenco sta nel flusso: se il campo perde il fuoco perché si preme un pulsante sotto, l'elenco si chiude dopo il clic, se no il pulsante si sposta e il clic va perso (richieste 554 e 557). Torna la funzione da chiamare quando il fuoco esce; held(): il fuoco è ancora nel campo */
  function useCloseAfterPress(open, close, held) {
    var pressed = useRef(false), late = useRef(false), last = useRef(null); last.current = { close: close, held: held };
    useEffect(function () {
      if (!open) return;
      var timer;
      function press() { pressed.current = true; }
      function release() { pressed.current = false; timer = setTimeout(function () { if (late.current && !last.current.held()) last.current.close(); late.current = false; }, 0); }
      document.addEventListener('mousedown', press, true); ['mouseup', 'dragend'].forEach(function (n) { document.addEventListener(n, release, true); });
      return function () { clearTimeout(timer); pressed.current = late.current = false; document.removeEventListener('mousedown', press, true); ['mouseup', 'dragend'].forEach(function (n) { document.removeEventListener(n, release, true); }); };
    }, [open]);
    return function () { if (pressed.current) late.current = true; else close(); };
  }

export { useCloseAfterPress };
