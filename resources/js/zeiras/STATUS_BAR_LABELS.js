// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È STATUS_BAR_LABELS di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* ---- la barra di stato di una pagina di lavoro (lotto 0546, richiesta 372) ----
     In fondo a un oggetto di lavoro (una board, un elenco), fissa: le note sullo stato della pagina (i conti, l'ultima modifica, il filtro attivo),
     `end` a destra. Sotto i 560 px della barra (telefono, pannello aperto), o quando le note non ci stanno, si piega: la prima nota (che va a capo se serve) e «Altro», che apre le altre
     (`details`: si apre anche da tastiera, Esc lo chiude e rende il fuoco ad «Altro»); il nome di «Altro» dice quante note apre. */
  var STATUS_BAR_LABELS = { more: 'Altro', moreName: 'Altro: {n} note', moreNameOne: 'Altro: 1 nota' };

export { STATUS_BAR_LABELS };
