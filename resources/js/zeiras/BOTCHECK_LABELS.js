// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È BOTCHECK_LABELS di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* ---------- BotCheck: la verifica anti-bot delle pagine pubbliche (richiesta 499) ---------- */
  /* quattro stati (idle, checking, passed, failed) e un'alternativa in testo; la verifica la fa il modulo, sul suo server: onCheck() e onAnswer(testo) rendono una promessa con true o false.
     Il componente non conosce la risposta giusta e non scrive cookie */
  var BOTCHECK_LABELS = { group: 'Verifica anti-bot', check: 'Non sono un robot', checking: 'Verifica in corso…', passed: 'Verifica completata', failed: 'Verifica non riuscita: riprova',
    note: 'Verifica anti-bot · nessun cookie di tracciamento', alternative: 'Preferisco rispondere a una domanda', verify: 'Verifica', wrong: 'La risposta non è giusta. Riprova.', registered: 'Risposta registrata' };

export { BOTCHECK_LABELS };
