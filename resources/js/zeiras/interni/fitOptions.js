// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 2 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* le prime n voci, nel loro ordine: dove non ci stanno tutte escono prima quelle già presenti, se no coprirebbero chi si può scegliere (richiesta 579) */
  function fitOptions(l, n) { for (var i = l.length - 1; i >= 0 && l.length > n; i--) if (l[i].disabled) l.splice(i, 1); return l.slice(0, n); }

export { fitOptions };
