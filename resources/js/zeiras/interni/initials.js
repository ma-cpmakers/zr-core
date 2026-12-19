// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 63 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* ---------- Avatar ---------- */
  /* la prima lettera coi suoi segni di ogni parola che ne ha: un'emoji o un simbolo si saltano, un accento scomposto (NFD) resta; «?» se il nome non ha lettere (richiesta 267). Ciò che sta fra parentesi, anche mai chiuse, non conta («Davide Conti (PM 2)» è DC), salvo che il nome sia tutto lì (richiesta 555) */
  function initials(name) {
    function of(t) { return t.split(/\s+/).map(function (w) { var m = w.match(/\p{L}\p{M}*/u); return m ? m[0] : ''; }).filter(Boolean); }
    var s = String(name || '').normalize('NFC'), out = s, before;
    do { before = out; out = out.replace(/\([^()]*\)/g, ' '); } while (out !== before); /* dalle parentesi più interne */
    var parts = of(out.replace(/\([^]*$/, ' ')); if (!parts.length) parts = of(s);
    return parts.length ? (parts[0] + (parts.length > 1 ? parts[parts.length - 1] : '')).toUpperCase().normalize('NFC') : '?';
  }
  function toneFor(name) {
    var s = String(name || ''), n = 0;
    for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 997;
    return ['pine', 'citrus', 'sky', 'plum', 'coral'][n % 5];
  }

export { initials, toneFor };
