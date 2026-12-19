// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 2 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import '../../../css/zeiras/Combobox.css';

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
      var gl = box.left - s.left - sc.clientLeft, gr = sc.clientWidth - gl - box.width, edge = Math.max(4, Math.min(gl, gr, 24)); /* ai bordi dell'area resta il margine che ha il campo */
      if (!flow && pop.offsetWidth > Math.ceil(box.width) && pop.offsetWidth > box.width + gr - edge) { /* al bordo destro si apre verso sinistra, se lì ci sta; dove non ci sta da nessuna parte è largo come il campo, con gli stessi bordi (richiesta 560) */
        if (pop.offsetWidth <= box.width + gl - edge) { pop.style.left = 'auto'; pop.style.right = '0'; }
        else pop.style.minWidth = '0';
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

export { comboFold, usePopInView };
