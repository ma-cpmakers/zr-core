// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È RECURRENCE_LABELS di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* ---- la ripetizione di una data (lotto 0631, richiesta 548; mockup unico, SerieDate) ----
     Il valore: { repeat: 'none' | 'day' | 'week' | 'month', every: 1-52, days: [0..6] (0 = lunedì; solo 'week'), end: 'never' | 'date' | 'count', until: 'AAAA-MM-GG', count, except: ['AAAA-MM-GG'], time: 'hh:mm' }.
     expandRecurrence dà le date, describeRecurrence la frase, checkRecurrence quali date entrano e il motivo di quelle che non entrano: funzioni pure, per chi usa le date
     fuori dal campo (Bookings, le landing del Web, le scadenze, le spese ricorrenti). I testi nella lingua dell'app (LabelsProvider o <html lang>); labels vince */
  var RECURRENCE_LABELS = { legend: 'Ripetizione', repeat: 'Si ripete', none: 'Non si ripete', day: 'Ogni giorno', week: 'Ogni settimana', month: 'Ogni mese',
    everyDays: 'Ogni {n} giorni', everyWeeks: 'Ogni {n} settimane', everyMonths: 'Ogni {n} mesi', howManyDays: 'Ogni quanti giorni', howManyWeeks: 'Ogni quante settimane', howManyMonths: 'Ogni quanti mesi',
    whichDays: 'Quali giorni', dayShort: ['L', 'M', 'M', 'G', 'V', 'S', 'D'], dayNames: ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'],
    daysOn: ['il lunedì', 'il martedì', 'il mercoledì', 'il giovedì', 'il venerdì', 'il sabato', 'la domenica'], onDays: ', {list}', and: ' e ', onMonthDay: ', il giorno {d}',
    untilDate: ', fino al {date}', times: ', per {n} volte', once: ', per 1 volta', exceptMany: ', tranne {n} date', exceptOne: ', tranne 1 data',
    ends: 'Finisce', never: 'Mai (le prime {max} date)', onDate: 'Il giorno', after: 'Dopo un numero di volte', until: 'Fino al', count: 'Quante volte',
    skip: 'Salta una data', skipHint: 'Una data in cui non si ripete.', skipped: 'Date saltate', remove: 'Togli', time: 'Ora d’inizio', at: ' alle {time}',
    datesMany: ' · {n} date: ', datesOne: ' · 1 data: ', outMany: ' · {n} non entrano', outOne: ' · 1 non entra', excluded: 'Date che non entrano', unavailable: 'Non è disponibile' };

export { RECURRENCE_LABELS };
