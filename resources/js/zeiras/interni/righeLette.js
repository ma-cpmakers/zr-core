// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 4 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* richiesta 655: la dimensione della pagina scelta si ricorda per lista sul dispositivo, con la chiave data dal modulo (pageSizeKey), nel cookie funzionale zr_rows
     che il server legge alla prima pagina («crm.contatti:50,project.progetti:25»: solo il nome della lista e il numero, al più 20 liste); senza chiave niente.
     Niente archivi del browser: il cookie lo toglie la cornice all'uscita (zr-pm-ac 29/12) */
  function righeLette() { try { var m = /(?:^|;\s*)zr_rows=([^;]*)/.exec(document.cookie); return m ? decodeURIComponent(m[1]).split(',').filter(Boolean) : []; } catch (e) { return []; } }
  function chiaveDi(x) { return x.slice(0, x.lastIndexOf(':')); }
  function dimensioneLetta(k) { if (!k) return null; var v = null; righeLette().forEach(function (x) { if (chiaveDi(x) === k) v = Number(x.slice(x.lastIndexOf(':') + 1)); }); return v > 0 && v === Math.floor(v) ? v : null; }
  function dimensioneScritta(k, n) {
    if (!k || /[,;:\s]/.test(k)) return;
    var l = righeLette().filter(function (x) { return chiaveDi(x) !== k; }).concat([k + ':' + n]).slice(-20);
    try { document.cookie = 'zr_rows=' + encodeURIComponent(l.join(',')) + '; path=/; max-age=31536000; samesite=lax' + (location.protocol === 'https:' ? '; secure' : ''); } catch (e) {}
  }

export { dimensioneLetta, dimensioneScritta };
