// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È STEPNAV_LABELS di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* richiesta 631 (voce #5745 di zr-core): i passi di un percorso con una pagina per tappa, dalle tappe del mockup di AI Board (v74-v76).
     Ogni passo con href è un link; quello di adesso ha aria-current="step"; lo stato (fatto, adesso, dopo) è scritto, non solo il colore.
     Sotto i 720 px si vede una riga «Passo N di M · nome» e l'elenco resta per chi legge con lo schermo; col fuoco dentro torna visibile. */
  var STEPNAV_LABELS = { label: 'Passi', stepOf: 'Passo {n} di {total}', allDone: 'Tutti i passi sono fatti', done: ' (fatto)', current: ' (il passo di adesso)', next: ' (dopo)' };

export { STEPNAV_LABELS };
