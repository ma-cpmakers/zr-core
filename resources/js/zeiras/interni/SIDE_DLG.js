// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 58 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './h';
import { useState } from './useState';
import { Icon } from '../Icon';
import { MODULES_NAV } from '../MODULES_NAV';
import { APPSHELL_LABELS } from '../APPSHELL_LABELS';
import { useEffect } from './useEffect';

  /* il fuoco che tornerebbe a un elemento del cassetto chiuso o che si sta chiudendo (fino a 720 px, richiesta 546) va ad «Apri il menu» (richiesta 283): Dialog e DetailPanel */
  /* i dialoghi e i pannelli visibili fuori dalle azioni del cassetto (richiesta 283) */
  var SIDE_DLG = '[role="dialog"], [role="alertdialog"], dialog[open], .zr-scrim, .zr-detail';
  function sideShown(side) { return Array.prototype.filter.call(document.querySelectorAll(SIDE_DLG), function (x) { return !x.contains(side) && x.getClientRects().length > 0 && getComputedStyle(x).visibility !== 'hidden'; }); }
  /* il numero accanto a un nome: si vede da solo, il lettore di schermo lo sente staccato e col suo nome (richieste 12, 70, 35) */
  function countParts(n, cls, label) { return [h('span', { key: 'cs', className: 'zr-visually-hidden' }, ', ' + (label || n)), h('span', { key: 'cn', className: cls, 'aria-hidden': true }, n)]; }
  function capCount(n) { return n != null && n !== '' && Number(n) > 99 ? '99+' : n; } /* nella barra e nella testata un numero oltre 99 si vede «99+», come la campanella; il lettore di schermo sente il numero vero (richiesta 257) */
  var DEFAULT_NAV = [MODULES_NAV];
  /* la frase delle fonti a zero risultati nella lingua dell'app, se labels.searchSources non la dà (richiesta 295) */
  /* il nome del link «‹ genitore» del percorso sotto i 720 px nella lingua dell'app, se labels.crumbBack non lo dà (richiesta 476) */
  var CRUMB_BACK_TEXTS = { it: APPSHELL_LABELS.crumbBack, en: 'Back to {parent}. Breadcrumb: {path}', es: 'Volver a {parent}. Ruta: {path}' };
  var SEARCH_SOURCES_TEXTS = { it: APPSHELL_LABELS.searchSources, en: 'You can search {sources}.', es: 'Aquí puedes buscar {sources}.' };
  function listOf(items, lang) { try { return new Intl.ListFormat(lang, { type: 'conjunction' }).format(items); } catch (e) { return items.join(', '); } }
  /* la barra laterale a icone da 64 px (richieste 545 e 546): fra TOP_NARROW e la barra larga da 1280 px, la stessa misura di bundle.css */
  var RAIL = '(min-width: 720.02px) and (max-width: 1279.98px)';
  function useRail() {
    var st = useState(false); /* letto nell'effetto: col disegno sul server e l'idratazione il primo valore è lo stesso (revisione del lotto 0629, R9) */
    useEffect(function () { if (typeof window === 'undefined' || !window.matchMedia) return; var m = window.matchMedia(RAIL), f = function () { st[1](m.matches); }; f(); if (m.addEventListener) m.addEventListener('change', f); else m.addListener(f); return function () { if (m.removeEventListener) m.removeEventListener('change', f); else m.removeListener(f); }; }, []);
    return st[0];
  }
  /* la sigla del workspace nella barra a icone: le iniziali delle prime due parole con la maiuscola («Officina Verde › Sede di Brescia» → «OV»), o della prima parola */
  function grafema(x) { try { return new Intl.Segmenter().segment(x)[Symbol.iterator]().next().value.segment; } catch (e) { return Array.from(x)[0] || ''; } } /* il primo grafema intero: bandiere e sequenze ZWJ non si tagliano (revisione del lotto 0629, R10) */
  function sigla(t) { var w = t.split(/\s+/).filter(Boolean), u = w.filter(function (x) { return /^\p{Lu}/u.test(x); }); return (u.length ? u : w).slice(0, 2).map(function (x) { return grafema(grafema(x).toUpperCase()); }).join(''); } /* «ß» → «S», non «SS» */
  var IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  function useOutside(open, refs, onClose) {
    useEffect(function () {
      if (!open) return;
      function down(e) { for (var i = 0; i < refs.length; i++) { if (refs[i].current && refs[i].current.contains(e.target)) return; } onClose(); }
      var t = setTimeout(function () { document.addEventListener('mousedown', down); document.addEventListener('touchstart', down); }, 0);
      return function () { clearTimeout(t); document.removeEventListener('mousedown', down); document.removeEventListener('touchstart', down); };
    }, [open]);
  }
  /* il link «‹ genitore» che sotto i 720 px sostituisce il percorso: il nome intero, il percorso completo nel nome per il lettore di schermo, che contiene il testo visibile (richiesta 476) */
  function crumbBack(labels, up, text, href, onClick) {
    var s = function (x) { return typeof x === 'string' ? x : ''; }, path = labels.map(s).filter(Boolean).join(' › ');
    return h('a', { key: 'back', className: 'zr-crumb-back', href: href, 'aria-label': s(up) ? textOf(textOf(text, '{parent}', up), '{path}', path) : undefined, onClick: onClick },
      h(Icon, { name: 'chevronLeft', size: 14 }), h('span', { className: 'zr-crumb-text' }, up));
  }
  function textOf(t, k, v) { return t.replace(k, function () { return v; }); } /* il testo del modulo entra com'è, anche con «$&» */

export { CRUMB_BACK_TEXTS, DEFAULT_NAV, IS_MAC, SEARCH_SOURCES_TEXTS, SIDE_DLG, capCount, countParts, crumbBack, listOf, sideShown, sigla, textOf, useOutside, useRail };
