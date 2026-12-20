// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 3 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* un importo non si taglia mai (richiesta 590): un numero solo, con la valuta o l'unità prima o dopo. I tre pezzi: prima, numero, dopo */
  function amountParts(v) {
    var m = /^([^\d]*?)([-−+]?\d(?:[\d.,'’\s]*\d)?)([^\d]*)$/.exec(v);
    return m && [m[1].trim(), m[2], m[3].trim()];
  }

export { amountParts };
