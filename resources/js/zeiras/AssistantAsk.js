// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È AssistantAsk di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { Button } from './Button';
import { ASSISTANT_TEXTS } from './interni/ASSISTANT_TEXTS';
import { tpl } from './interni/tpl';
import { AssistantAvatar } from './AssistantAvatar';
import { IS_MAC } from './interni/IS_MAC';
import { useEffect } from './interni/useEffect';
import { useLabels } from './useLabels';
import { useCompLabels } from './interni/useCompLabels';
import { compact } from './interni/compact';
import { assistantName } from './interni/assistantName';
import '../../css/zeiras/AssistantAsk.css';

  /* il campo «Chiedi a <assistente>…» nella barra in alto (richiesta 547, mockup unico E2): nello spazio actions dell'AppShell.
     Sopra i 1099 px il campo; sotto, il pulsante con l'avatar che apre il campo sopra la barra. Ctrl/Cmd+Maiusc+K porta al campo da ogni punto della pagina */
  var ASK_COMPACT = '(max-width: 1099px)';
  function AssistantAsk(p) {
    var T = useCompLabels(ASSISTANT_TEXTS, p.labels), C = useLabels(), name = assistantName(p);
    var label = p.label || tpl(T.ask, { name: name });
    var keys = (IS_MAC ? '⌘' : 'Ctrl') + ' ⇧ K', shortcut = p.shortcut !== false;
    var mq = useRef(undefined); if (mq.current === undefined) mq.current = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(ASK_COMPACT) : null;
    var sSt = useState(false), inSide = sSt[0]; /* nel cassetto dell'AppShell (azioni che non stanno nella barra): il campo sta nel cassetto, senza il campo sopra la barra */
    var cSt = useState(mq.current ? mq.current.matches : false), compact = p.compact !== undefined ? !!p.compact : cSt[0] && !inSide;
    var oSt = useState(false), open = oSt[0];
    var wrap = useRef(null), input = useRef(null);
    /* da largo a compatto col fuoco nel campo (un tablet che ruota): il campo si apre sopra la barra e il fuoco resta lì */
    useEffect(function () { var m = mq.current; if (!m) return; function ch() { if (m.matches && input.current && document.activeElement === input.current) oSt[1](true); cSt[1](m.matches); } if (m.addEventListener) m.addEventListener('change', ch); else m.addListener(ch); return function () { if (m.removeEventListener) m.removeEventListener('change', ch); else m.removeListener(ch); }; }, []);
    var vSt = useState(''), val = vSt[0];
    var popSt = useState(false), pop = popSt[0];
    useEffect(function () { var s = !!(wrap.current && wrap.current.closest && wrap.current.closest('.zr-side')); if (s !== inSide) sSt[1](s); });
    var btn = useRef(null), back = useRef(false), refocus = useRef(false), last = useRef(compact); last.current = compact;
    var r = p.result, sug = p.suggestions || [];
    function target() { return last.current ? btn.current : input.current; }
    function shown(el) { if (!el || !el.getClientRects().length) return false; var q = el.getBoundingClientRect(); return q.right > 0 && q.left < window.innerWidth && q.bottom > 0 && q.top < window.innerHeight; }
    function focusSafe(el) { if (el && el.focus) try { el.focus({ preventScroll: true }); } catch (e) {} }
    /* chiude il campo sopra la barra: il fuoco torna al pulsante (mai al body) */
    function close(toBtn) { popSt[1](false); if (!last.current) return; back.current = !!toBtn; oSt[1](false); }
    useEffect(function () {
      if (open) { focusSafe(input.current); return; }
      if (back.current) { back.current = false; focusSafe(btn.current); }
    }, [open]);
    useEffect(function () { if (!compact) oSt[1](false); }, [compact]);
    /* Ctrl/Cmd+Maiusc+K, da ogni punto: Ctrl+K senza Maiusc resta della ricerca; fermo sotto un dialogo modale */
    useEffect(function () {
      if (!shortcut) return;
      function k(e) {
        if (!(e.ctrlKey || e.metaKey) || !e.shiftKey || e.altKey || e.defaultPrevented || e.repeat || String(e.key).toLowerCase() !== 'k') return;
        if (!shown(target())) return; /* nel cassetto chiuso, o nascosto: la scorciatoia non è sua */
        if (Array.prototype.some.call(document.querySelectorAll('dialog[open], [aria-modal="true"]'), function (d) { return d.getClientRects().length > 0; })) return;
        e.preventDefault();
        if (last.current) oSt[1](true); else { focusSafe(input.current); popSt[1](true); }
      }
      window.addEventListener('keydown', k);
      return function () { window.removeEventListener('keydown', k); };
    }, [shortcut]);
    /* dopo «Annulla», «Chiudi» o una scelta il pulsante sparisce: il fuoco torna al campo o al pulsante */
    useEffect(function () {
      if (!refocus.current) return; refocus.current = false;
      var a = document.activeElement;
      if (!a || a === document.body || !document.contains(a)) focusSafe(target());
    }, [r]);
    var hasPop = pop && !r && (p.context != null || sug.length > 0); /* con una risposta aperta il riquadro non si apre: starebbe sotto la risposta */
    function send(t) {
      var x = String(t != null ? t : val).trim();
      if (!x) return;
      if (p.onAsk) p.onAsk(x);
      vSt[1](''); popSt[1](false);
      if (last.current) close(true);
    }
    function key(e) {
      if ((e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229) return; /* Invio ed Esc dell'IME confermano o annullano la composizione */
      if (e.key === 'Enter') { e.preventDefault(); send(); return; }
      if (e.key === 'Escape' && (hasPop || open)) { e.preventDefault(); e.stopPropagation(); if (e.nativeEvent && e.nativeEvent.stopImmediatePropagation) e.nativeEvent.stopImmediatePropagation(); if (open) close(true); else popSt[1](false); }
    }
    /* il riquadro resta aperto finché il fuoco sta dentro (Tab ai suggerimenti); un clic fuori lo chiude */
    function blur(e) { var to = e.relatedTarget; if (to && wrap.current && wrap.current.contains(to)) return; popSt[1](false); if (last.current && open) oSt[1](false); }
    function act(fn, arg) { return function () { refocus.current = true; if (fn) { if (arg === undefined) fn(); else fn(arg); } }; }
    var who = (p.role ? p.role + ' · ' : '') + tpl(T.sees, { name: name });
    var popEl = hasPop ? h('div', { className: 'zr-ask-pop', role: 'region', 'aria-label': T.askSees, onMouseDown: function (e) { e.preventDefault(); } /* il clic dentro non toglie il fuoco al campo */ },
      p.context != null ? h('p', null, h('b', null, who), ' ', p.context) : null,
      sug.length ? h('div', { className: 'zr-ask-sug' }, sug.map(function (s, i) { return h('button', { key: i, type: 'button', onClick: function () { send(s); } }, s); })) : null) : null;
    var field = h('div', { className: cx('zr-ask-field', compact && 'is-over'), onMouseDown: function (e) { if (e.target !== input.current) e.preventDefault(); } /* un clic su «Chiudi» o sui suggerimenti non toglie il fuoco al campo (Safari non dà il fuoco ai pulsanti) */ },
      h('span', { className: 'zr-ask-av' }, h(AssistantAvatar, { assistant: p.assistant, size: 24, decorative: true })),
      h('input', { ref: input, className: 'zr-ask-in', type: 'text', autoComplete: 'off', value: val, placeholder: label + '…', 'aria-label': label, 'aria-keyshortcuts': shortcut ? (IS_MAC ? 'Meta+Shift+K' : 'Control+Shift+K') : undefined,
        onChange: function (e) { vSt[1](e.target.value); popSt[1](true); }, onFocus: function () { popSt[1](true); }, onKeyDown: key }),
      compact ? h('button', { type: 'button', className: 'zr-ask-x', 'aria-label': C.close, title: C.close, onClick: function () { close(true); } }, h(Icon, { name: 'close', size: 16 }))
        : shortcut ? h('kbd', { className: 'zr-ask-k', 'aria-hidden': 'true' }, keys) : null,
      popEl);
    /* la zona di stato c'è sempre, vuota finché non arriva la risposta: così il lettore di schermo la annuncia */
    var res = h('div', { className: cx('zr-ask-res', !r && 'is-empty', compact && 'is-over'), role: 'status', 'aria-live': 'polite' },
      !r ? null : r.kind === 'choices'
        ? [h('p', { key: 't' }, h('b', null, r.text)),
           h('div', { key: 'a', className: 'zr-ask-row' }, (r.choices || []).map(function (c, i) { return h(Button, { key: i, variant: 'secondary', size: 'sm', onClick: act(p.onChoice, c) }, c); }),
             h(Button, { variant: 'ghost', size: 'sm', onClick: act(p.onClear) }, C.close))]
        : [h('p', { key: 'd', className: 'zr-ask-done' }, h(Icon, { name: 'check', size: 16 }), h('b', null, tpl(T.done, { short: r.short || '' }))),
           r.text ? h('p', { key: 't' }, r.text) : null,
           h('div', { key: 'a', className: 'zr-ask-row' }, p.onUndo ? h(Button, { variant: 'secondary', size: 'sm', onClick: act(p.onUndo) }, T.undo) : null,
             h(Button, { variant: 'ghost', size: 'sm', onClick: act(p.onClear) }, C.close))]);
    return h('div', { ref: wrap, className: cx('zr-ask', compact && 'is-compact', inSide && 'is-inline', p.className), onBlur: blur,
      onClick: inSide ? function (e) { e.stopPropagation(); } : undefined /* nel cassetto un clic nel campo, nei suggerimenti o nella risposta non chiude il cassetto (l'AppShell lo chiude dopo le azioni) */ },
      compact ? h('button', { ref: btn, type: 'button', className: 'zr-ask-btn', 'aria-label': label, title: shortcut ? label + ' (' + keys + ')' : label, 'aria-expanded': open ? 'true' : 'false', tabIndex: open ? -1 : undefined /* coperto dal campo aperto: Maiusc+Tab esce */, onClick: function () { oSt[1](true); } },
        h(AssistantAvatar, { assistant: p.assistant, size: 28, decorative: true })) : null,
      !compact || open ? field : null,
      res);
  }

export { AssistantAsk };
