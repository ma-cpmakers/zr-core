// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 3 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.

  function copyText(text) { /* gli appunti del browser; dove mancano (pagina non sicura), la copia di una selezione */
    function old() { var t = document.createElement('textarea'), ok = false, a = document.activeElement; t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { ok = document.execCommand('copy'); } catch (e) {} t.remove(); if (a && a.focus) a.focus(); return ok ? Promise.resolve() : Promise.reject(); }
    try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(old); } catch (e) {}
    return old();
  }

export { copyText };
