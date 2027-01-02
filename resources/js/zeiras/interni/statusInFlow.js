// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 63 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* la barra di stato nel flusso (richiesta 695): a finestra stretta (≤ 720 px) e testo grande (radice ≥ 24 px, il 150 %) la barra non resta fissa, è l'ultima riga della pagina */
  function statusInFlow() { if (typeof window === 'undefined') return false; var fs = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; return window.innerWidth <= 720 && fs >= 24; }
  /* un bersaglio dentro un suggerimento: per chi chiude «col clic fuori» non è fuori (D1, anche nel ripiego senza popover) */
  function onTip(e) { var t = e && e.target; return !!(t && t.closest && t.closest('.zr-tooltip')); }

export { onTip, statusInFlow };
