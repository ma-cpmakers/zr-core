// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 5 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { pad2 } from './pad2';

  /* lo spostamento di un evento del mese su un altro giorno, col puntatore e con la tastiera (richiesta 524), nella lingua dell'app; labels vince */
  var CALENDAR_MOVE_TEXTS = {
    it: { moveHint: 'Spazio per spostare l’evento: le frecce scelgono il giorno, Invio o Spazio lo lasciano, Esc annulla.', picked: '{event} preso. Le frecce scelgono il giorno, Invio o Spazio lo lasciano, Esc annulla.',
      moved: '{event} spostato a {day}.', refused: '{day} non è disponibile: {event} non si può lasciare qui.', cancelled: 'Spostamento di {event} annullato.', overdue: 'in ritardo', available: 'disponibile', unavailable: 'non disponibile' },
    en: { moveHint: 'Press Space to move the event: the arrow keys choose the day, Enter or Space drops it, Escape cancels.', picked: '{event} picked up. The arrow keys choose the day, Enter or Space drops it, Escape cancels.',
      moved: '{event} moved to {day}.', refused: '{day} is not available: {event} can’t be dropped here.', cancelled: 'Move of {event} cancelled.', overdue: 'overdue', available: 'available', unavailable: 'not available' },
    es: { moveHint: 'Pulsa Espacio para mover el evento: las flechas eligen el día, Intro o Espacio lo sueltan, Esc cancela.', picked: '{event} tomado. Las flechas eligen el día, Intro o Espacio lo sueltan, Esc cancela.',
      moved: '{event} movido a {day}.', refused: '{day} no está disponible: {event} no se puede soltar aquí.', cancelled: 'Movimiento de {event} cancelado.', overdue: 'atrasado', available: 'disponible', unavailable: 'no disponible' }
  };
  var DAY_MS = 86400000;
  function isoOfT(t) { var d = new Date(t); return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate()); }
  function addMonths(iso, n) {
    var a = iso.split('-'), y = +a[0], m = +a[1] - 1 + n, d = +a[2];
    var last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return isoOfT(Date.UTC(y, m, Math.min(d, last)));
  }

export { CALENDAR_MOVE_TEXTS, DAY_MS, addMonths, isoOfT };
