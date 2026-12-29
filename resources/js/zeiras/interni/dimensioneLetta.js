// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 4 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* richiesta 655: la dimensione della pagina scelta si ricorda per lista sul dispositivo, con la chiave data dal modulo (pageSizeKey); senza chiave niente */
  function dimensioneLetta(k) { if (!k) return null; try { var v = Number(window.localStorage.getItem('zr-pagesize:' + k)); return v > 0 ? v : null; } catch (e) { return null; } }

export { dimensioneLetta };
