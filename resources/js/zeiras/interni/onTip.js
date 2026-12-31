// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 63 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* un bersaglio dentro un suggerimento: per chi chiude «col clic fuori» non è fuori (D1, anche nel ripiego senza popover) */
  function onTip(e) { var t = e && e.target; return !!(t && t.closest && t.closest('.zr-tooltip')); }

export { onTip };
