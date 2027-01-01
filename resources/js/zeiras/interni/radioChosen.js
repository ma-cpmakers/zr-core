// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 12 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* la scelta del gruppo di radio di el: coi campi collegati con form= (RadioNodeList del modulo), o senza <form> le radio con lo stesso nome nel
     dialogo, fuori dai dialoghi annidati; niente selettori col name, che senza CSS.escape (jsdom) potrebbero lanciare (revisione del lotto 0545, M5) */
  function radioChosen(el, box) {
    var g = el.form ? el.form.elements.namedItem(el.name) : Array.prototype.filter.call(box.querySelectorAll('input[type="radio"]'), function (o) { return o.name === el.name && o.closest('.zr-dialog') === box; });
    return g ? Array.prototype.find.call(g.nodeType ? [g] : g, function (o) { return o.type === 'radio' && o.checked; }) || null : null;
  }
  /* un piede fisso (sticky) non copre il contenuto col testo grande: se i suoi pulsanti vanno su più righe, o l'altezza disponibile è sotto i 500 px,
     il piede prende la classe is-flow e scorre in fondo al contenuto (richiesta 623, WCAG 1.4.10) */
  function piedeInFlusso(foot, alto) {
    var su = Infinity, giu = -Infinity;
    Array.prototype.forEach.call(foot.querySelectorAll('.zr-btn'), function (b) { var r = b.getBoundingClientRect(); if (r.height > 0) { su = Math.min(su, r.bottom); giu = Math.max(giu, r.top); } });
    var flow = giu >= su - 1 || alto < 500;
    foot.classList.toggle('is-flow', flow); return flow;
  }

export { piedeInFlusso, radioChosen };
