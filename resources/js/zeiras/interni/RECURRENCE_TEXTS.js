// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 3 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { pageLabels } from './labelsLang';
import { RECURRENCE_LABELS } from '../RECURRENCE_LABELS';

  var RECURRENCE_TEXTS = { it: RECURRENCE_LABELS,
    en: { legend: 'Repeat', repeat: 'Repeats', none: 'Doesn’t repeat', day: 'Every day', week: 'Every week', month: 'Every month',
      everyDays: 'Every {n} days', everyWeeks: 'Every {n} weeks', everyMonths: 'Every {n} months', howManyDays: 'Repeat every (days)', howManyWeeks: 'Repeat every (weeks)', howManyMonths: 'Repeat every (months)',
      whichDays: 'Which days', dayShort: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], dayNames: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      daysOn: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], onDays: ', on {list}', and: ' and ', onMonthDay: ', on day {d}',
      untilDate: ', until {date}', times: ', {n} times', once: ', once', exceptMany: ', except {n} dates', exceptOne: ', except 1 date',
      ends: 'Ends', never: 'Never (the first {max} dates)', onDate: 'On a date', after: 'After a number of times', until: 'Until', count: 'How many times',
      skip: 'Skip a date', skipHint: 'A date when it doesn’t repeat.', skipped: 'Skipped dates', remove: 'Remove', time: 'Start time', at: ' at {time}',
      datesMany: ' · {n} dates: ', datesOne: ' · 1 date: ', outMany: ' · {n} don’t fit', outOne: ' · 1 doesn’t fit', excluded: 'Dates that don’t fit', unavailable: 'Not available' },
    es: { legend: 'Repetición', repeat: 'Se repite', none: 'No se repite', day: 'Cada día', week: 'Cada semana', month: 'Cada mes',
      everyDays: 'Cada {n} días', everyWeeks: 'Cada {n} semanas', everyMonths: 'Cada {n} meses', howManyDays: 'Cada cuántos días', howManyWeeks: 'Cada cuántas semanas', howManyMonths: 'Cada cuántos meses',
      whichDays: 'Qué días', dayShort: ['L', 'M', 'X', 'J', 'V', 'S', 'D'], dayNames: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'],
      daysOn: ['el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado', 'el domingo'], onDays: ', {list}', and: ' y ', onMonthDay: ', el día {d}',
      untilDate: ', hasta el {date}', times: ', {n} veces', once: ', 1 vez', exceptMany: ', excepto {n} fechas', exceptOne: ', excepto 1 fecha',
      ends: 'Termina', never: 'Nunca (las primeras {max} fechas)', onDate: 'El día', after: 'Tras un número de veces', until: 'Hasta el', count: 'Cuántas veces',
      skip: 'Omitir una fecha', skipHint: 'Una fecha en la que no se repite.', skipped: 'Fechas omitidas', remove: 'Quitar', time: 'Hora de inicio', at: ' a las {time}',
      datesMany: ' · {n} fechas: ', datesOne: ' · 1 fecha: ', outMany: ' · {n} no entran', outOne: ' · 1 no entra', excluded: 'Fechas que no entran', unavailable: 'No está disponible' } };
  function recLabels(o) { var C = pageLabels(); return Object.assign({}, RECURRENCE_TEXTS[o && o.lang] || RECURRENCE_TEXTS[C.lang] || RECURRENCE_LABELS, (o && o.labels) || {}); } /* fuori da React: la lingua di <html lang> */

export { RECURRENCE_TEXTS, recLabels };
