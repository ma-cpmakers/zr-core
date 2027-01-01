// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 2 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* richiesta 663 (lotto 0687, voce #6103 di zr-core): il suggerimento, Tooltip. Il nome di un pulsante a sola icona, o il testo intero di un nome tagliato
     con «…» (whenTruncated); mai un'informazione che non stia anche altrove. Mouse: dopo 300 ms; resta finché il mouse è sul pulsante, sul suggerimento
     o fra i due; subito se un altro è aperto o si è chiuso da meno di 300 ms; un pulsante che arriva sotto il mouse fermo non conta. Tastiera: subito, ma solo
     col fuoco spostato da Tab, frecce, Home o Fine, mai col fuoco dato dal programma (un dialogo che si apre o si chiude). Dito o penna: tenuti 500 ms; resta
     dopo aver alzato il dito e l'azione non parte; il tocco breve è l'azione; sui link resta il menu del telefono. Esc chiude solo lui, e solo se si vede.
     Sopra a 8 px, sotto se sopra non c'è posto; «side» a sinistra del gruppo di icone. Accanto al pulsante con popover="manual" (sopra dialoghi e avvisi, e
     dentro i pannelli che si chiudono col clic fuori); senza popover in fondo alla pagina o nel <dialog> aperto, a z-index 81. Spento, o col suo menu aperto
     (aria-expanded="true"), niente. Gli ascolti sulla pagina sono uno per tutti i suggerimenti, tolti quando esce l'ultimo */
  var TIP = { wait: 300, out: 150, near: 300, press: 500, slop: 8, gap: 8, edge: 8 };
  var TIP_NAV = ['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
  var tipG = { pend: null, open: null, closedAt: -1e9, nav: false, mx: null, my: null, moved: false, skip: null, n: 0, uses: 0 };
  /* il fuoco conta solo se lo sposta la persona: un tasto di spostamento, nello stesso istante, e solo il primo fuoco che ne segue (quello dato dopo dal programma no) */
  function tipKey(e) { tipG.nav = TIP_NAV.indexOf(e.key) >= 0; if (tipG.nav) setTimeout(function () { tipG.nav = false; }, 0); }
  /* il mouse conta solo se si muove: un dialogo che si chiude o una riga che scorre sotto il mouse fermo non bastano */
  function tipMove(e) { if (e.pointerType === 'mouse') { tipG.moved = e.clientX !== tipG.mx || e.clientY !== tipG.my; tipG.mx = e.clientX; tipG.my = e.clientY; } }
  /* aperto col dito: il tocco fuori lo chiude e fa la sua azione; il fuoco che va altrove (D5) e la pagina che scorre lo chiudono. Il clic da scartare vale fino al tocco dopo */
  function tipDown(e) { tipG.skip = null; var a = tipG.open; if (a && a.touched() && !a.owns(e.target)) a.untouch(); }
  function tipFocus(e) { tipG.nav = false; var a = tipG.open; if (a && a.touched() && !a.el.contains(e.target)) a.untouch(); }
  function tipScroll() { var a = tipG.open; if (a && a.touched() && !a.held()) a.untouch(); }
  /* Esc: si ascolta solo mentre un suggerimento è aperto, prima di dialoghi, pannelli e menu; nascosto dallo scorrimento, Esc è di chi sta sotto (D2) */
  function tipEsc(e) { var a = tipG.open; if (e.key === 'Escape' && a && a.seen()) { e.preventDefault(); e.stopImmediatePropagation(); a.drop(); } }
  function tipListen(on) { var f = on ? 'addEventListener' : 'removeEventListener'; document[f]('keydown', tipKey, true); document[f]('pointermove', tipMove, true); document[f]('pointerdown', tipDown, true); document[f]('focusin', tipFocus, true); window[f]('scroll', tipScroll, true); }

export { TIP, tipEsc, tipG, tipListen };
