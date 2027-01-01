// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È Dialog di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { drawerBack } from './interni/drawerBack';
import { Button } from './Button';
import { useId } from './AppShell';
import { useEffect } from './interni/useEffect';
import { useLabels } from './useLabels';
import { ToastRegion } from './ToastRegion';
import { piedeInFlusso, radioChosen } from './interni/radioChosen';
import { FOCUSABLE } from './interni/FOCUSABLE';

  function Dialog(p) {
    var id = useId('dlg'), C = useLabels(), ref = useRef(null), last = useRef(p); last.current = p;
    useEffect(function () {
      if (!p.open) return;
      /* un dialogo distruttivo senza description non ha descrizione: in sviluppo lo si dice in console (richiesta 409); process manca fuori da una build */
      if (p.destructive && !p.description) try { if (process.env.NODE_ENV !== 'production') console.warn('Dialog destructive senza description: dai sempre la domanda come description'); } catch (e) {}
      /* un Esc già usato da un elenco, un menu o un calendario dentro il dialogo non lo chiude, come nel DetailPanel; di due dialoghi uno dentro l'altro si chiude solo quello sopra (richiesta 560) */
      function k(e) {
        if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || !last.current.onClose) return; /* tenuto premuto è un Esc solo */
        var me = ref.current && ref.current.parentNode, top = Array.prototype.slice.call(document.querySelectorAll('.zr-scrim:not(.is-inline)')).pop(), nat = null;
        try { nat = Array.prototype.slice.call(document.querySelectorAll('dialog:modal')).pop(); } catch (x) {}
        if ((last.current.inline ? top : me && top !== me) || (nat && !nat.contains(me))) return; /* sopra c'è un altro dialogo, anche nativo; un'anteprima inline non prende l'Esc di quello vero */
        e.preventDefault(); last.current.onClose();
      }
      document.addEventListener('keydown', k); return function () { document.removeEventListener('keydown', k); };
    }, [p.open]);
    /* il fuoco entra all'apertura e torna a chi lo aveva alla chiusura (richiesta 4): a [data-autofocus], o al primo elemento che lo prende
       (la «×» Chiudi), o al dialogo stesso se non ha niente; il fuoco già dentro (autoFocus di React, o il modulo) resta dov'è. L'anteprima (inline) non lo tocca */
    var inline = !!p.inline, from = useRef(null);
    if (!p.open) from.current = null; else if (!from.current) from.current = { el: typeof document !== 'undefined' ? document.activeElement : null }; /* chi aveva il fuoco prima che un autoFocus del contenuto lo prenda */
    useEffect(function () {
      if (!p.open || inline || !ref.current) return;
      var box = ref.current, origin = from.current && from.current.el;
      if (!origin || !document.contains(origin)) origin = box.contains(document.activeElement) ? null : document.activeElement; /* un dialogo che ne sostituisce un altro: il pulsante di quello è uscito, e il fuoco è già tornato alla pagina */
      if (!box.contains(document.activeElement)) {
        var seen = function (el) { return el.getClientRects().length > 0; }, foot = Array.prototype.find.call(box.children, function (c) { return c.classList.contains('zr-dialog-foot'); });
        /* destructive (richiesta 407): la conferma di un'azione distruttiva apre sull'azione che non distrugge, il primo elemento del piede che non è variant="danger" (Annulla, «Non chiudere»); mai sulla «×» né sull'azione distruttiva: senza un'altra azione, il dialogo stesso */
        var t = box.querySelector('[data-autofocus]:not(:disabled)') || (last.current.destructive ? (foot && Array.prototype.find.call(foot.querySelectorAll(FOCUSABLE), function (el) { return seen(el) && !el.classList.contains('zr-btn-danger'); })) || box
          : Array.prototype.find.call(box.querySelectorAll(FOCUSABLE), function (el) { return seen(el) && !el.closest('.zr-toast'); }) || box); /* mai sull'azione di un Toast (richiesta 600) */
        try { t.focus({ preventScroll: true }); } catch (e) {}
      }
      return function () {
        if (document.contains(box)) return; /* il dialogo è ancora nella pagina (il doppio effetto di StrictMode): niente da rendere */
        var rf = last.current.returnFocus, target = rf && rf.current !== undefined ? rf.current : rf, back = target || origin;
        back = drawerBack(back); /* aperto da un'azione nel cassetto, che si è chiuso: torna ad «Apri il menu» (richiesta 283) */
        var a = document.activeElement; /* a chi ha preso il fuoco nel frattempo, fuori dal dialogo, non si toglie */
        if (back && back !== document.body && document.contains(back) && back.focus && (!a || a === document.body || box.contains(a) || !document.contains(a))) try { back.focus({ preventScroll: true }); } catch (e) {}
      };
    }, [p.open, inline]);
    /* dopo un invio rifiutato il fuoco va al primo campo in errore (richiesta 252): un <form> del dialogo manda submit, e il primo elemento
       con aria-invalid="true" che c'è subito dopo, o che compare dopo (la risposta del server, anche lenta), prende il fuoco; lo scrivere in un
       campo o il fuoco che va a un altro elemento chiudono l'attesa, e un campo che diventa invalido mentre si scrive non sposta niente.
       L'anteprima (inline) non lo tocca */
    useEffect(function () {
      if (!p.open || inline || !ref.current || typeof MutationObserver === 'undefined') return;
      var box = ref.current, wait = false, form = null, others = [], t = 0;
      function mine(el) { return el.closest('.zr-dialog') === box && el.getClientRects().length > 0; } /* del dialogo più interno, e che si vede: un campo in una scheda nascosta non ferma la ricerca (revisione del lotto 0545, R4 e R5) */
      function first(root) { return root ? Array.prototype.find.call(root.querySelectorAll('[aria-invalid="true"]'), mine) : null; }
      function go() {
        if (!wait) return;
        var all = box.querySelectorAll('[aria-invalid="true"]'), el = !form ? null : box.contains(form) ? first(form) || Array.prototype.find.call(all, function (x) { return x.form === form && mine(x); })
          : Array.prototype.find.call(all, function (x) { return others.indexOf(x.form || x.closest('form')) < 0 && mine(x); }); if (!el) return; /* nel modulo inviato, o un suo campo fuori dal <form> col suo attributo form=: un errore vecchio di un altro modulo del dialogo non conta (R5); il <form> inviato che il modulo ha sostituito (rimontato, o con un'altra key) non è più nel dialogo, e allora conta ogni campo che non è degli altri moduli che c'erano all'invio (M1) */
        wait = false;
        var f = el.type === 'radio' && el.name ? radioChosen(el, box) || el
          : el.matches(FOCUSABLE) ? el : el.querySelector('input[type="radio"]:checked') || el.querySelector(FOCUSABLE); /* di un gruppo di radio, la scelta (N5) */
        if (f && f !== document.activeElement) try { f.focus(); } catch (e) {}
      }
      function stop(e) { if (!e || e.target !== box) wait = false; } /* il fuoco che torna al dialogo stesso (un tocco sul testo, il Toast chiuso) non chiude l'attesa */
      function press(e) { var c = e.target && e.target.closest && e.target.closest(FOCUSABLE + ', label'); if (c && c !== box) wait = false; } /* il clic su un controllo chiude l'attesa anche dove non sposta il fuoco (Safari); il tocco su un testo no (M3) */
      function sent(e) {
        if (!e.target || !e.target.closest || e.target.closest('.zr-dialog') !== box) return; /* il submit di un dialogo dentro questo è suo */
        wait = true; form = e.target; others = Array.prototype.filter.call(box.querySelectorAll('form'), function (f) { return f !== form; }); clearTimeout(t); t = setTimeout(go, 0);
      }
      var mo = new MutationObserver(go);
      mo.observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-invalid'] });
      box.addEventListener('submit', sent); box.addEventListener('input', stop); box.addEventListener('focusin', stop); box.addEventListener('pointerdown', press); /* il fuoco che si sposta dopo l'invio (il Tab, un clic) chiude l'attesa: il clic sul pulsante d'invio lo sposta prima del submit (R3) */
      return function () { clearTimeout(t); mo.disconnect(); box.removeEventListener('submit', sent); box.removeEventListener('input', stop); box.removeEventListener('focusin', stop); box.removeEventListener('pointerdown', press); };
    }, [p.open, inline]);
    /* tolto il Toast col fuoco dentro (la «×», l'azione, o un Toast che si toglie da sé), il fuoco non resta sul body, da dove il Tab uscirebbe
       dal modale: torna al dialogo, che il lettore di schermo annuncia col titolo, e da lì Tab va al primo elemento e Maiusc+Tab all'ultimo
       (revisione del lotto 0545, R1, N2, N3). Il fuoco che è altrove, dentro o fuori, non si tocca */
    useEffect(function () {
      if (!p.open || inline || !ref.current || typeof MutationObserver === 'undefined') return;
      var box = ref.current, region = Array.prototype.find.call(box.children, function (c) { return c.classList.contains('zr-dialog-toasts'); });
      if (!region) return;
      var mo = new MutationObserver(function () {
        var a = document.activeElement; if (a && a !== document.body && document.contains(a)) return;
        if (Array.prototype.slice.call(document.querySelectorAll('.zr-scrim:not(.is-inline)')).pop() !== box.parentNode) return; /* sopra c'è un altro dialogo aperto (annidato in questo, o accanto): il fuoco non torna sotto la sua velatura (M4) */
        try { box.focus({ preventScroll: true }); } catch (e) {}
      });
      mo.observe(region, { childList: true, subtree: true });
      return function () { mo.disconnect(); };
    }, [p.open, inline]);
    /* il piede che resta in vista (sticky) scorre col contenuto quando i pulsanti vanno su più righe o la finestra è bassa (richiesta 623) */
    React.useLayoutEffect(function () {
      var box = ref.current, win = box && box.ownerDocument.defaultView; if (!p.open || !box || !win || !win.ResizeObserver) return undefined;
      var raf = 0;
      function misura() { var foot = box.querySelector(':scope > .zr-dialog-foot'); if (foot) piedeInFlusso(foot, win.innerHeight); }
      function poi() { win.cancelAnimationFrame(raf); raf = win.requestAnimationFrame(misura); }
      misura();
      var ro = new win.ResizeObserver(poi), piede = box.querySelector(':scope > .zr-dialog-foot'); ro.observe(box); if (piede) ro.observe(piede); win.addEventListener('resize', poi); /* anche il piede: un'etichetta che va a capo senza cambiare il dialogo rimisura (revisione del lotto 0664, R4) */
      return function () { ro.disconnect(); win.removeEventListener('resize', poi); win.cancelAnimationFrame(raf); };
    }, [p.open]);
    /* il Tab resta dentro: dall'ultimo elemento torna al primo, e da Maiusc+Tab sul primo all'ultimo (richiesta 4) */
    function trap(e) {
      if (e.key !== 'Tab' || inline || e.defaultPrevented || !ref.current || !ref.current.contains(e.target)) return;
      var box = ref.current, els = Array.prototype.filter.call(box.querySelectorAll(FOCUSABLE), function (el) {
        if (el.type === 'radio' && el.name && !el.checked && radioChosen(el, box)) return false; /* di un gruppo di radio con una scelta il Tab si ferma solo sulla scelta */
        return el.getClientRects().length > 0; });
      if (!els.length) { e.preventDefault(); box.focus(); return; }
      var first = els[0], lastEl = els[els.length - 1], a = document.activeElement, inLast = a === lastEl || (lastEl.type === 'radio' && a.type === 'radio' && a.name === lastEl.name), inFirst = a === first || (first.type === 'radio' && a.type === 'radio' && a.name === first.name);
      if (e.shiftKey && (inFirst || a === box)) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && inLast) { e.preventDefault(); first.focus(); }
    }
    /* senza size, un dialogo che si apre senza contenuto (una conferma: titolo, domanda e pulsanti) prende al telefono la forma breve di size="sm".
       La forma si decide all'apertura e non cambia finché è aperto: il contenuto che arriva dopo non fa saltare i pulsanti sotto il dito (richiesta 587) */
    var forma = useRef(null);
    if (!p.open) { forma.current = null; return null; }
    if (forma.current === null) forma.current = !React.Children.toArray(p.children).filter(function (c) { return c !== ''; }).length;
    var breve = p.size === 'sm' || (!p.size && forma.current);
    /* size="sm": una domanda sì/no resta piccola anche al telefono, in basso (richieste 53 e 587) */
    return h('div', { className: cx('zr-scrim', p.inline && 'is-inline', breve && 'is-compact'), onMouseDown: function (e) { if (e.target === e.currentTarget && p.onClose) p.onClose(); } },
      /* destructive: alertdialog, con la domanda (description) come descrizione (richiesta 407); description, anche un nodo React (un nome in grassetto), è sempre la descrizione del dialogo (richiesta 473); senza description niente aria-describedby, non il corpo coi suoi campi (richiesta 409) */
      h('div', { ref: ref, tabIndex: -1, className: cx('zr-dialog', p.size === 'lg' && 'is-lg', breve && 'is-sm'), role: p.destructive ? 'alertdialog' : 'dialog', 'aria-modal': true, 'aria-labelledby': id, 'aria-describedby': p.description ? id + '-d' : undefined, onKeyDown: trap },
        h('header', { className: 'zr-dialog-head' }, h('h2', { id: id }, p.title), p.onClose ? h(Button, { variant: 'ghost', size: 'sm', icon: 'close', 'aria-label': p.closeLabel || C.close, onClick: p.onClose }) : null),
        p.description ? h('p', { id: id + '-d', className: 'zr-dialog-desc' }, p.description) : null,
        h('div', { id: id + '-b', className: 'zr-dialog-body' }, p.children),
        p.footer ? h('footer', { className: 'zr-dialog-foot' }, p.footer) : null,
        /* i Toast del dialogo aperto (prop toast) stanno qui: dentro il modale, che il lettore di schermo legge, e nel giro del Tab dopo il piede;
           la regione aria-live c'è sempre, anche vuota, perché un Toast che ci entra si annunci (richieste 356 e 269) */
        h(ToastRegion, { className: 'zr-dialog-toasts' }, p.toast || null)));
  }

export { Dialog };
