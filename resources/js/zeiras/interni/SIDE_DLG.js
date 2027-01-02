// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 62 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './h';
import { useState } from './useState';
import { MODULES_NAV } from '../MODULES_NAV';
import { APPSHELL_LABELS } from '../APPSHELL_LABELS';
import { useEffect } from './useEffect';
import { onTip } from './statusInFlow';

  /* il fuoco che tornerebbe a un elemento del cassetto chiuso o che si sta chiudendo (fino a 720 px, richiesta 546) va ad «Apri il menu» (richiesta 283): Dialog e DetailPanel */
  /* i dialoghi e i pannelli visibili fuori dalle azioni del cassetto (richiesta 283) */
  var SIDE_DLG = '[role="dialog"], [role="alertdialog"], dialog[open], .zr-scrim, .zr-detail';
  function sideShown(side) { return Array.prototype.filter.call(document.querySelectorAll(SIDE_DLG), function (x) { return !x.contains(side) && x.getClientRects().length > 0 && getComputedStyle(x).visibility !== 'hidden'; }); }
  /* il numero accanto a un nome: si vede da solo, il lettore di schermo lo sente staccato e col suo nome (richieste 12, 70, 35) */
  function countParts(n, cls, label) { return [h('span', { key: 'cs', className: 'zr-visually-hidden' }, ', ' + (label || n)), h('span', { key: 'cn', className: cls, 'aria-hidden': true }, n)]; }
  function capCount(n) { return n != null && n !== '' && Number(n) > 99 ? '99+' : n; } /* nella barra e nella testata un numero oltre 99 si vede «99+», come la campanella; il lettore di schermo sente il numero vero (richiesta 257) */
  var DEFAULT_NAV = [MODULES_NAV];
  /* la frase delle fonti a zero risultati nella lingua dell'app, se labels.searchSources non la dà (richiesta 295) */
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
  function useOutside(open, refs, onClose) {
    useEffect(function () {
      if (!open) return;
      function down(e) { if (onTip(e)) return; for (var i = 0; i < refs.length; i++) { if (refs[i].current && refs[i].current.contains(e.target)) return; } onClose(); }
      var t = setTimeout(function () { document.addEventListener('mousedown', down); document.addEventListener('touchstart', down); }, 0);
      return function () { clearTimeout(t); document.removeEventListener('mousedown', down); document.removeEventListener('touchstart', down); };
    }, [open]);
  }
  /* il testo che si vede di un elemento, senza i numeri e i testi per il solo lettore di schermo (il conteggio accanto al titolo di PageHeader) */
  function plainText(el) {
    var c = el.cloneNode(true); c.querySelectorAll('[aria-hidden="true"], .zr-visually-hidden').forEach(function (n) { n.remove(); });
    return c.textContent.replace(/\s+/g, ' ').trim();
  }
  function narrowShell() { return window.matchMedia ? window.matchMedia('(max-width: 720px)') : { matches: false }; }
  /* il primo titolo h1 che si vede nella pagina, non quello di un dialogo, dice `name`; un h1 per il solo lettore di schermo non conta */
  function titleSays(main, name) {
    var t = Array.from(main.querySelectorAll('h1')).find(function (el) { return el.offsetWidth > 1 && !el.closest('[role="dialog"], dialog, .zr-scrim'); });
    return !!name && !!t && plainText(t) === name;
  }
  /* ToastRegion: la regione aria-live che sta nella pagina prima dei Toast; un Toast che ci entra si annuncia anche coi lettori di schermo
     che leggono solo ciò che cambia in una regione che c'era già, e non ha più role="status" suo, per non essere detto due volte (richiesta 269) */
  /* il nome del modulo che l'AppShell scrive in alto, per chi sta dentro (richiesta 556) */
  var moduleCtx = null;
  function moduleContext() { return moduleCtx || (moduleCtx = React.createContext(null)); }

export { DEFAULT_NAV, SEARCH_SOURCES_TEXTS, SIDE_DLG, capCount, countParts, listOf, moduleContext, narrowShell, plainText, sideShown, sigla, titleSays, useOutside, useRail };
