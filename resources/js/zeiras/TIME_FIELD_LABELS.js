// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È TIME_FIELD_LABELS di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* ---- il selettore dell'ora (lotto 0546, richiesta 373; complemento della 346, DateField) ----
     La sola ora `hh:mm`, scrivibile («9.30», «9,30», «930» e «9» valgono anche); ↑ e ↓ di `step` minuti (15), PagSu e PagGiù di un'ora; `min` e `max`;
     Invio conferma e manda il form come negli altri campi (come DateField, richiesta 383); il modo `range`: «Dalle» e «Alle», l'«Alle» dopo le «Dalle». */
  var TIME_FIELD_LABELS = { placeholder: 'hh:mm', required: 'Scrivi l’ora.', invalid: 'Scrivi l’ora come hh:mm.', unavailable: 'Quest’ora non è disponibile.',
    from: 'Dalle', to: 'Alle', afterTo: 'Scegli un’ora prima di quella di fine.', beforeFrom: 'Scegli un’ora dopo quella di inizio.' };

export { TIME_FIELD_LABELS };
