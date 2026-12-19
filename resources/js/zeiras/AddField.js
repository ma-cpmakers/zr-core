// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È AddField di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Button } from './Button';
import { useEffect } from './interni/useEffect';
import { useLabels } from './useLabels';
import '../../css/zeiras/AddField.css';

  /* ---------- AddField: il campo «aggiungi una riga», sempre aperto (richiesta 549, mockup unico CampoAggiungi) ---------- */
  /* si salva con Invio, con «Aggiungi» o uscendo dal campo: il testo scritto e lasciato non si perde. Non è Composer: niente ✕ né Esc che annulla.
     onAdd che torna false, o una Promise rifiutata o risolta a false, lascia il testo nel campo (come Composer); controllato (value), il testo lo tiene chi lo usa */
  function AddField(p) {
    var C = useLabels(), box = useRef(null), inp = useRef(null), tried = useRef(null), queued = useRef(false), refocus = useRef(false);
    var ctl = p.value !== undefined && p.value !== null;
    var st = useState(p.defaultValue || ''), own = st[0], setOwn = st[1];
    var bs = useState(false), busy = bs[0];
    var v = ctl ? String(p.value) : own, t = v.trim();
    function change(e) { tried.current = null; refocus.current = false; if (!ctl) setOwn(e.target.value); if (p.onChange) p.onChange(e.target.value); }
    function add(fromBlur) {
      if (busy && fromBlur) queued.current = true; /* uscendo mentre il salvataggio di prima aspetta: il testo nuovo si salva quando ha finito */
      if (!t || busy || p.disabled || !p.onAdd) return;
      if (fromBlur && tried.current === t) return; /* uscendo non si ripete il testo appena aggiunto (controllato, chi lo usa non l'ha tolto) o rifiutato */
      tried.current = t;
      var r = p.onAdd(t);
      function ok() { if (!ctl) setOwn(function (cur) { return cur.trim() === t ? '' : cur; }); }
      if (r === false) return;
      if (r && typeof r.then === 'function') {
        bs[1](true);
        r.then(function (res) { bs[1](false); if (res !== false) ok(); }, function () { bs[1](false); });
        return;
      }
      ok();
    }
    useEffect(function () { if (!busy && queued.current) { queued.current = false; if (!(box.current && box.current.contains(document.activeElement))) add(true); } }, [busy]);
    /* salvato da «Aggiungi», il pulsante si spegne col campo vuoto: il fuoco torna al campo, non alla pagina */
    useEffect(function () { if (refocus.current && !t) { refocus.current = false; var a = document.activeElement; if (inp.current && (!a || a === document.body || (box.current && box.current.contains(a)))) inp.current.focus(); } }, [t]); /* non quando la persona è già altrove, con un salvataggio lento */
    /* uscendo dal campo, o da «Aggiungi» senza premerlo (Tab, Tab), verso fuori: si salva; non quando è la finestra a perdere il fuoco (scheda o app) */
    function leave(e) { var to = e.relatedTarget; if (to && box.current && box.current.contains(to)) return; if (document.activeElement === e.target) return; add(true); }
    var name = p.label || p.placeholder, verb = p.addLabel || C.add;
    return h('div', { ref: box, className: cx('zr-addfield', p.className) },
      h('input', { ref: inp, type: 'text', className: 'zr-addfield-input', value: v, placeholder: p.placeholder, 'aria-label': name, maxLength: p.maxLength, disabled: p.disabled, autoFocus: p.autoFocus,
        onChange: change,
        onKeyDown: function (e) { if (e.key === 'Enter' && !(e.nativeEvent && e.nativeEvent.isComposing) && e.keyCode !== 229) { e.preventDefault(); if (!e.repeat) add(false); } },
        onBlur: leave }), /* il fuoco che va su «Aggiungi» non salva: salva il suo clic, una volta sola */
      h(Button, { size: 'sm', variant: 'secondary', icon: 'plus', className: 'zr-addfield-btn', busy: busy, disabled: !t || p.disabled,
        'aria-label': name ? verb + ': ' + name : verb, onMouseDown: function (e) { e.preventDefault(); }, /* il clic non toglie il fuoco al campo (Safari e Firefox non lo danno al pulsante): niente salvataggio dall'uscita prima del clic */
        onClick: function () { refocus.current = true; add(false); }, onBlur: leave }, verb));
  }

export { AddField };
