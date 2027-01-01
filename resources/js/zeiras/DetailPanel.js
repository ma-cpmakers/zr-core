// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È DetailPanel di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { drawerBack } from './interni/drawerBack';
import { Button } from './Button';
import { textOf } from './interni/textOf';
import { useScrollRegion } from './interni/useScrollRegion';
import { useLabels } from './useLabels';
import { PANEL_FULL } from './interni/PANEL_FULL';
import { FOCUSABLE } from './interni/FOCUSABLE';

  function DetailPanel(p) {
    var ref = useRef(null), last = useRef(p), C = useLabels(), bodyRef = useRef(null); last.current = p;
    useScrollRegion(bodyRef, textOf(C.content || '', '{name}', String(p.label == null ? '' : p.label))); /* 642 */
    var mqRef = useRef(undefined); if (mqRef.current === undefined) mqRef.current = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(PANEL_FULL) : null;
    var mq = mqRef.current;
    var fullSt = useState(mq ? mq.matches : false), full = fullSt[0], setFull = fullSt[1];
    React.useEffect(function () {
      if (!mq) return;
      function ch() { setFull(mq.matches); }
      if (mq.addEventListener) mq.addEventListener('change', ch); else mq.addListener(ch);
      return function () { if (mq.removeEventListener) mq.removeEventListener('change', ch); else mq.removeListener(ch); };
    }, []);
    /* modale: con modal={true}, o da solo quando copre la pagina (sotto 720 px, non inline) */
    var modal = p.modal !== undefined ? !!p.modal : (!p.inline && full);
    React.useEffect(function () {
      var origin = document.activeElement;
      var t = ref.current && (ref.current.querySelector('[data-autofocus]') || ref.current);
      if (t && t.focus) try { t.focus({ preventScroll: true }); } catch (e) {}
      function key(e) {
        /* un Esc già usato da altro, o con sopra un dialogo o un menu, non chiude il pannello */
        if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || !last.current.onClose) return;
        if (document.querySelector('.zr-scrim, .zr-menu, dialog[open], [role="menu"]')) return;
        last.current.onClose();
      }
      document.addEventListener('keydown', key);
      return function () {
        document.removeEventListener('keydown', key);
        var rf = last.current.returnFocus, target = rf && rf.current !== undefined ? rf.current : rf;
        var id = origin && origin.getAttribute && origin.getAttribute('data-id');
        var back = drawerBack(target && document.contains(target) ? target : id ? document.querySelector('[data-id="' + id + '"]') : origin); /* aperto dal cassetto, che si è chiuso: torna ad «Apri il menu» (richiesta 283) */
        if (back && document.contains(back) && back.focus && !document.querySelector('.zr-detail')) try { back.focus({ preventScroll: true }); } catch (e) {}
      };
    }, []);
    /* il Tab resta dentro quando il pannello è modale */
    function trap(e) {
      if (!modal || e.key !== 'Tab' || e.defaultPrevented || !ref.current || document.querySelector('.zr-scrim, dialog[open]')) return; /* un dialogo aperto sopra tiene lui il Tab */
      var els = Array.prototype.filter.call(ref.current.querySelectorAll(FOCUSABLE), function (el) { return el.getClientRects().length > 0; });
      if (!els.length) { e.preventDefault(); ref.current.focus(); return; }
      var first = els[0], lastEl = els[els.length - 1], a = document.activeElement;
      if (e.shiftKey && (a === first || a === ref.current)) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && a === lastEl) { e.preventDefault(); first.focus(); }
    }
    var hasActs = p.actions != null && p.actions !== false && !(Array.isArray(p.actions) && !p.actions.some(Boolean));
    var closeBtn = h(Button, { variant: 'ghost', size: 'sm', icon: 'close', className: 'zr-detail-close', 'aria-label': p.closeLabel || C.close, onClick: p.onClose });
    return h('div', { ref: ref, tabIndex: -1, className: cx('zr-detail', p.inline && 'is-inline', p.className), /* un div: il ruolo dialog su un aside ARIA non lo ammette (richiesta 303) */ role: 'dialog', 'aria-modal': modal ? 'true' : 'false', 'aria-label': p.label, onKeyDown: trap },
      h('header', { className: 'zr-detail-head' },
        h(Button, { variant: 'ghost', size: 'sm', icon: 'chevronLeft', className: 'zr-detail-back', onClick: p.onBack || p.onClose }, p.backLabel || C.back),
        h('div', { className: 'zr-detail-ctx' }, p.head),
        hasActs ? h('div', { className: 'zr-detail-actions' }, p.actions) : null, /* le azioni del pannello a destra, con la chiusura (richiesta 191): la ✕ resta al suo posto, non si rimonta */
        closeBtn),
      h('div', { ref: bodyRef, className: 'zr-detail-body' }, p.children),
      p.foot ? h('footer', { className: 'zr-detail-foot' }, p.foot) : null);
  }

export { DetailPanel };
