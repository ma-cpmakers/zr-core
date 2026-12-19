// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 2 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { useRef } from './useRef';
import { useEffect } from './useEffect';
import '../../../css/zeiras/Combobox.css';

  /* stretto l'elenco sta nel flusso: se il campo perde il fuoco perché si preme un pulsante sotto, l'elenco si chiude dopo il clic, se no il pulsante si sposta e il clic va perso (richieste 554 e 557). Torna la funzione da chiamare quando il fuoco esce; held(): il fuoco è ancora nel campo */
  function useCloseAfterPress(open, close, held) {
    var pressed = useRef(false), late = useRef(false), last = useRef(null); last.current = { close: close, held: held };
    useEffect(function () {
      if (!open) return;
      var timer;
      function press() { pressed.current = true; }
      function release() { pressed.current = false; timer = setTimeout(function () { if (late.current && !last.current.held()) last.current.close(); late.current = false; }, 0); }
      document.addEventListener('mousedown', press, true); ['mouseup', 'dragend'].forEach(function (n) { document.addEventListener(n, release, true); });
      return function () { clearTimeout(timer); pressed.current = late.current = false; document.removeEventListener('mousedown', press, true); ['mouseup', 'dragend'].forEach(function (n) { document.removeEventListener(n, release, true); }); };
    }, [open]);
    return function () { if (pressed.current) late.current = true; else close(); };
  }
  /* l'elenco aperto sopra la pagina, dentro un'area che scorre (il corpo di un Dialog, una colonna): non più largo né più alto di lei, e portato in vista, così l'ultima voce non resta sotto il piede; se non ci sta, entra nel flusso come sotto i 720 px e il Dialog cresce finché può (richiesta 557) */
  function usePopInView(open, n, ref) {
    React.useLayoutEffect(function () {
      var pop = open && ref.current; if (!pop) return;
      var list = pop.querySelector('.zr-combo-list') || pop;
      pop.style.minWidth = pop.style.left = pop.style.right = ''; list.style.maxHeight = '';
      var flow = pop.classList.contains('is-in-flow'); /* una volta nel flusso ci resta finché è aperto: scrivendo il Dialog non cambia forma a ogni lettera */
      if (!flow && getComputedStyle(pop).position !== 'absolute') return;
      var sc = pop.parentElement, root = document.documentElement;
      while (sc && sc !== root && sc !== document.body && !/auto|scroll/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
      if (!sc || sc === root || sc === document.body) return;
      var box = pop.parentElement.getBoundingClientRect(), s = sc.getBoundingClientRect(), top = s.top + sc.clientTop;
      var room = Math.floor(s.left + sc.clientLeft + sc.clientWidth - box.left) - 4;
      if (pop.offsetWidth > room) { /* al bordo destro si apre verso sinistra, se lì c'è più posto; dove non ci sta si stringe al posto che c'è */
        var back = Math.floor(box.right - s.left - sc.clientLeft) - 4, left = !flow && back > room;
        if (left) { pop.style.left = 'auto'; pop.style.right = '0'; }
        if (!left || pop.offsetWidth > back) pop.style.minWidth = Math.max(0, left ? back : room) + 'px';
      }
      function fit() { return Math.floor(sc.clientHeight - (pop.getBoundingClientRect().top - pop.parentElement.getBoundingClientRect().top) - (pop.offsetHeight - list.offsetHeight)) - 8; }
      if (!flow && list.offsetHeight > fit()) { pop.classList.add('is-in-flow'); pop.style.minWidth = pop.style.left = pop.style.right = ''; } /* nel flusso è largo come il campo */
      if (list.offsetHeight > fit()) list.style.maxHeight = Math.max(72, fit()) + 'px'; /* almeno due voci */
      box = pop.parentElement.getBoundingClientRect(); top = sc.getBoundingClientRect().top + sc.clientTop;
      var over = pop.getBoundingClientRect().bottom + 4 - (top + sc.clientHeight);
      if (over > 0) sc.scrollTop += Math.min(over, Math.max(0, box.top - top - 4)); /* il campo resta in vista */
    }, [open, n]);
  }
  function comboFold(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); } /* maiuscole e accenti non contano: «perche» trova «Perché» */

export { comboFold, useCloseAfterPress, usePopInView };
