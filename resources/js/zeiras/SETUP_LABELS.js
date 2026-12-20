// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È SETUP_LABELS di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* ---- la procedura d'avvio e la sua carta (lotto 0548, richiesta 379; C9 · Procedura a passi) ----
     Regola di Luciano (27/11): un contenitore che parte vuoto (una board, un progetto) si apre la prima volta su una procedura a passi che chiede
     le informazioni di partenza; chi la salta entra nella parte centrale. `SetupFlow` è la procedura, controllata: il passo, i dati e cosa salvare
     li tiene chi la usa; il componente disegna i passi, i campi, il riepilogo, «Salvato» e il fuoco. `SetupCard` è la carta della vista centrale
     che la riapre al primo passo che manca. Nessun campo è obbligatorio e ogni modifica si salva da sola (al blur, alla scelta). */
  var SETUP_LABELS = { skip: 'Salta', skipName: 'Salta la procedura', stepOf: 'Passo {n} di {total}', progress: '{done} su {total} passi compilati', stepDone: ', compilato',
    summary: 'Riepilogo', summaryTitle: 'Controlla e crea', summaryText: 'Ecco cosa hai scritto. Qualsiasi dato lo cambi dopo.', create: 'Crea', back: 'Indietro', next: 'Avanti',
    autosave: 'Si salva da solo', saved: 'Salvato', empty: 'Da compilare', fill: 'Compila', fillName: 'Compila: {label}', change: 'Cambia', changeName: 'Cambia: {label}',
    missingOne: 'Manca un passo: {steps}. Non è obbligatorio: lo completi dopo.', missingMany: 'Mancano {n} passi: {steps}. Non sono obbligatori: li completi dopo.', allDone: 'Hai compilato tutti i passi.',
    choose: 'Scegli…', person: 'Scegli una persona…', anotherPerson: 'Aggiungi un’altra persona…', addTo: 'Aggiungi a «{label}»', chosen: '{label}: scelte', removeFrom: 'Togli {name} da «{label}»',
    add: 'Aggiungi', remove: 'Togli', removeRow: 'Togli: {name}', removeEmpty: 'Togli la riga vuota',
    cardTitle: 'Completa le informazioni di partenza', cardCount: '{done} di {total}', cardNext: 'Il prossimo passo: {step}.', cardThenOne: 'Poi ne resta uno.', cardThenMany: 'Poi ne restano {n}.', start: 'Comincia', resume: 'Continua',
    preview: 'Anteprima', locked: ', disponibile dopo «{step}»', skipStep: 'Salta questo passo', nextBlocked: 'Completa questo passo per andare avanti.', nextWait: 'Avanti si attiva quando l’operazione è riuscita, anche con errori.',
    running: 'Operazione in corso…', opOk: 'Operazione completata.', opPartial: 'Completata con errori: li trovi qui sotto.', opFailed: 'Operazione non riuscita.', opFailedRetry: 'Operazione non riuscita. Riprova.',
    counter: '{n} di {max} caratteri', counterFull: 'Limite raggiunto: {max} caratteri',
    retry: 'Riprova', cancel: 'Annulla', done: 'Fatto', runningLocked: ', non disponibile durante l’operazione', reportLocked: ', la procedura è conclusa' };

export { SETUP_LABELS };
