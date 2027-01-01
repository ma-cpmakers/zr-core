// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 72 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { Icon } from '../Icon';

  /* un'icona fra i figli dell'etichetta: una classe al posto di :has, che a ogni cambio della pagina si ricalcola su ogni pulsante (richiesta 645) */
  function hasIcon(ch) { return React.Children.toArray(ch).some(function (c) { return c && (c.type === Icon || /(^|\s)zr-icon(\s|$)/.test((c.props && c.props.className) || '')); }); }

export { hasIcon };
