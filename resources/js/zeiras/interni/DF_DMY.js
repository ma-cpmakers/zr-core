// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 4 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { pad2 } from './pad2';

  var DF_DMY = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/, DF_YMD = /^(\d{4})-(\d{1,2})-(\d{1,2})$/, DF_HM = /^([01]?\d|2[0-3])[:.]([0-5]\d)$/;
  /* gg/mm/aaaa (anche con - o .) o aaaa-mm-gg → aaaa-mm-gg; null se il giorno non esiste (31/02) */
  function dfDay(s) {
    var m = DF_DMY.exec(s), y, mo, d;
    if (m) { d = +m[1]; mo = +m[2]; y = +m[3]; } else if ((m = DF_YMD.exec(s))) { y = +m[1]; mo = +m[2]; d = +m[3]; } else return null;
    var t = new Date(Date.UTC(y, mo - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? y + '-' + pad2(mo) + '-' + pad2(d) : null;
  }
  function dfTime(s) { var m = DF_HM.exec(s); return m ? pad2(+m[1]) + ':' + m[2] : null; }
  /* un valore dei dati, comunque scritto (aaaa-mm-gg, gg/mm/aaaa, con o senza l'ora; secondi e fuso si ignorano) → il valore del campo; '' se non è una data */
  function dfNorm(v, timed) {
    var s = String(v == null ? '' : v).trim(), m = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{1,2}[:.]\d{2}))?/.exec(s) || /^(\S+)(?:\s+(\d{1,2}[:.]\d{2}))?$/.exec(s), d = m && dfDay(m[1]);
    if (!d) return '';
    return timed ? d + 'T' + ((m[2] && dfTime(m[2])) || '00:00') : d;
  }
  function dfShow(v, timed) { return v ? v.slice(8, 10) + '/' + v.slice(5, 7) + '/' + v.slice(0, 4) + (timed && v.length > 10 ? ' ' + v.slice(11, 16) : '') : ''; }

export { dfDay, dfNorm, dfShow, dfTime };
