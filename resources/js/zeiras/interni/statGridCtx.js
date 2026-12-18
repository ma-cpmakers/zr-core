// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 3 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';

  /* StatGrid (richiesta 534): le StatCard dentro sono coppie dt/dd di un elenco di definizioni, senza riquadro */
  var statGridCtx = null; /* creato al primo uso, come labelsCtx */
  function statGridContext() { return statGridCtx || (statGridCtx = React.createContext(false)); }

export { statGridContext };
