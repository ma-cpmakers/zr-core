// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È BotCheck di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { Button } from './Button';
import { useEffect } from './interni/useEffect';
import { useId } from './interni/uid';
import { Field } from './Field';
import { BOTCHECK_LABELS } from './BOTCHECK_LABELS';
import { useCompLabels } from './interni/useCompLabels';
import '../../css/zeiras/BotCheck.css';

  var BOTCHECK_TEXTS = { it: BOTCHECK_LABELS,
    en: { group: 'Bot check', check: 'I am not a robot', checking: 'Checking…', passed: 'Check complete', failed: 'Check failed: try again',
      note: 'Bot check · no tracking cookies', alternative: 'I would rather answer a question', verify: 'Check', wrong: 'That answer is not right. Try again.', registered: 'Answer recorded' },
    es: { group: 'Verificación anti-bot', check: 'No soy un robot', checking: 'Verificando…', passed: 'Verificación completada', failed: 'La verificación no se ha completado: inténtalo de nuevo',
      note: 'Verificación anti-bot · sin cookies de seguimiento', alternative: 'Prefiero responder a una pregunta', verify: 'Verificar', wrong: 'La respuesta no es correcta. Inténtalo de nuevo.', registered: 'Respuesta registrada' } };
  function BotCheck(p) {
    var L = useCompLabels(BOTCHECK_TEXTS, p.labels, 'BotCheck');
    var ctrl = p.value !== undefined, own = useState(false), ok = ctrl ? !!p.value : own[0];
    var ps = useState(ok ? 'passed' : 'idle'), phase = ps[0], setPhase = ps[1];
    var vs = useState('check'), via = vs[0];           /* da dove viene l'ultima verifica: il pulsante o la risposta scritta */
    var os = useState(false), open = os[0];             /* l'alternativa in testo aperta */
    var as = useState(''), answer = as[0];
    var rs = useState(false), reg = rs[0];            /* onAnswer ha risposto 'registered': la risposta è presa, la verifica la fa il modulo all'invio (richiesta 503) */
    var ws = useState(false), wrong = ws[0];          /* la risposta scritta è sbagliata: il testo si legge al render, nella lingua di adesso */
    var busy = useRef(false), alive = useRef(true), moved = useRef(false), btn = useRef(null), box = useRef(null), fin = useRef(null), wid = useId('bot');
    var solo = !p.onCheck && !!(p.question && p.onAnswer); /* senza onCheck solo la domanda, aperta, senza il pulsante (richiesta 500) */
    var pv = useState(solo); if (pv[0] !== solo) { pv[1](solo); if (pv[0] && !open && (answer || box.current && box.current.contains(document.activeElement))) os[1](true); } /* onCheck che arriva mentre si scrive: la domanda resta aperta, col testo e col fuoco */
    useEffect(function () { alive.current = true; return function () { alive.current = false; }; }, []);
    useEffect(function () { if (ok) setPhase('passed'); else { setPhase(function (f) { return f === 'passed' ? 'idle' : f; }); as[1](''); ws[1](false); rs[1](false); } }, [ok]); /* il modulo che rimette value a false (un invio rifiutato) ricomincia da capo, senza la risposta di prima */
    useEffect(function () { var i = open && box.current && box.current.querySelector('.zr-botcheck-q input'); if (i) i.focus(); }, [open]); /* il link sparisce: il fuoco va al campo che lo sostituisce */
    function done(v, how) {
      busy.current = false; if (!alive.current) return;
      var inside = box.current && box.current.contains(document.activeElement);
      if (v === true || (v === 'registered' && how === 'answer')) { /* 'registered' solo da onAnswer: onCheck resta true o false */
        moved.current = how === 'answer' && inside && (!!btn.current || solo); /* prima di ogni setState: con una radice di React 18 senza raggruppamento la regione viva non annuncia */
        setPhase(ctrl ? 'idle' : 'passed'); ws[1](false); rs[1](v === 'registered'); if (!ctrl) own[1](true); if (p.onChange) p.onChange(true); /* controllato: superata quando il modulo lo dice con value */
        if (moved.current && btn.current) btn.current.focus(); /* il campo sparisce: il fuoco va al pulsante, che dice «Verifica completata», e la regione viva tace; senza pulsante alla riga che lo dice */
      } else { setPhase('failed'); if (how === 'answer') ws[1](true); }
    }
    function run(fn, arg, how) {
      if (busy.current || passed || !fn) return; /* un secondo clic in corso non chiama il modulo di nuovo */
      busy.current = true; moved.current = false; vs[1](how); setPhase('checking'); ws[1](false);
      var r; try { r = fn(arg); } catch (e) { r = Promise.reject(e); }
      Promise.resolve(r).then(function (v) { done(v, how); }, function () { done(false, how); });
    }
    var passed = ctrl ? ok : phase === 'passed', state = passed ? 'passed' : phase === 'passed' ? 'idle' : phase,
      checking = state === 'checking', failed = state === 'failed', bfail = failed && via === 'check', done_ = reg ? L.registered : L.passed; /* una risposta sbagliata lo dice sotto il campo, non sul pulsante */
    var shown = !passed && !(checking && via === 'check') && p.question && p.onAnswer, eid = wid + '-e';
    useEffect(function () { if (passed && moved.current && fin.current) fin.current.focus(); }, [passed]);
    if (!p.onCheck && !solo) return p.error && !passed ? h('div', { className: cx('zr-botcheck', 'is-error', p.className), role: 'group', 'aria-label': L.group },
      h('p', { className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)) : null; /* né pulsante né domanda: nessun pulsante che non fa niente */
    return h('div', { ref: box, className: cx('zr-botcheck', (p.error && !passed || failed) && 'is-error', p.className), role: 'group', 'aria-label': L.group, 'data-state': state },
      solo ? (passed ? h('p', { ref: fin, tabIndex: -1, className: 'zr-botcheck-done' },
          h('span', { className: 'zr-botcheck-box is-passed', 'aria-hidden': true }, h(Icon, { name: 'check', size: 16 })), h('span', null, done_)) : null) :
      h('button', { ref: btn, type: 'button', className: 'zr-botcheck-btn', 'aria-pressed': passed, 'aria-busy': checking && via === 'check' || undefined, 'aria-disabled': checking || passed || undefined, 'aria-describedby': p.error && !passed ? eid : undefined,
        onClick: function () { if (!checking && !passed) run(p.onCheck, undefined, 'check'); } },
        h('span', { className: cx('zr-botcheck-box', 'is-' + (failed && !bfail ? 'idle' : state)), 'aria-hidden': true }, passed ? h(Icon, { name: 'check', size: 16 }) : bfail ? h(Icon, { name: 'alert', size: 16 }) : null),
        h('span', null, passed ? done_ : checking && via === 'check' ? L.checking : bfail ? L.failed : L.check)),
      solo ? null : h('p', { className: 'zr-botcheck-note' }, L.note),
      shown ? (open || solo
        ? h('div', { className: 'zr-botcheck-q' },
            h(Field, { label: p.question, value: answer, inputMode: p.inputMode || 'text', autoComplete: 'off', 'aria-invalid': !!wrong || undefined, 'aria-describedby': [wrong && wid, solo && p.error && !passed && eid].filter(Boolean).join(' ') || undefined, readOnly: checking || undefined,
              onChange: function (e) { as[1](e.target.value); ws[1](''); },
              onKeyDown: function (e) { if (e.key === 'Enter') { e.preventDefault(); run(p.onAnswer, answer, 'answer'); } } }), /* Invio verifica la risposta e non invia il form che contiene il campo */
            h(Button, { size: 'sm', variant: 'secondary', busy: checking && via === 'answer', onClick: function () { run(p.onAnswer, answer, 'answer'); } }, L.verify),
            wrong ? h('p', { id: wid, className: 'zr-field-msg is-error zr-botcheck-wrong' }, h(Icon, { name: 'alert', size: 14 }), L.wrong) : null) /* lo annuncia la regione viva, polite */ /* sotto la riga: il pulsante «Verifica» resta accanto al campo */
        : h('button', { type: 'button', className: 'zr-botcheck-alt', onClick: function () { os[1](true); } }, L.alternative)) : null,
      solo ? h('p', { className: 'zr-botcheck-note' }, L.note) : null, /* senza pulsante la nota sta sotto la domanda */
      h('span', { className: 'zr-visually-hidden', 'aria-live': 'polite' }, passed ? (moved.current ? '' : done_) : failed ? (via === 'check' ? L.failed : wrong ? L.wrong : '') : ''),
      p.error && !passed ? h('p', { id: eid, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error) : null);
  }

export { BotCheck };
