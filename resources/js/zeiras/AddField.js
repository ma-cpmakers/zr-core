// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È AddField di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { describedBy } from './interni/describedBy';
import { Icon } from './Icon';
import { Button } from './Button';
import { Label } from './Label';
import { Avatar } from './interni/Avatar';
import { tpl } from './interni/tpl';
import { useId } from './AppShell';
import { textOf } from './interni/textOf';
import { useEffect } from './interni/useEffect';
import { useCloseAfterPress } from './interni/useCloseAfterPress';
import { comboFold, usePopInView } from './interni/usePopInView';
import { fitOptions } from './interni/fitOptions';
import { useLabels } from './useLabels';
import { useCompLabels } from './interni/useCompLabels';
import '../../css/zeiras/Combobox.css';
import '../../css/zeiras/AddField.css';

  /* ---------- AddField: il campo «aggiungi una riga», sempre aperto (richiesta 549, mockup unico CampoAggiungi) ---------- */
  /* si salva con Invio, con «Aggiungi» o uscendo dal campo: il testo scritto e lasciato non si perde. Non è Composer: niente ✕ né Esc che annulla.
     onAdd che torna false, o una Promise rifiutata o risolta a false, lascia il testo nel campo (come Composer); controllato (value), il testo lo tiene chi lo usa */
  /* con suggestions (richiesta 554) mentre si scrive si apre l'elenco di ciò che corrisponde, senza «@». Si collega solo ciò che la persona sceglie, col clic o con Invio su una voce evidenziata
     dalle frecce: il mouse fermo dove l'elenco si apre non evidenzia. Invio senza una voce evidenziata, «Aggiungi «testo»» in fondo all'elenco e il pulsante aggiungono il testo, anche uguale a un
     suggerimento. Uscendo dal campo non si aggiunge niente, perché il testo può essere una ricerca a metà: resta scritto */
  var ADDFIELD_LABELS = { results: 'Suggerimenti', create: 'Aggiungi «{q}»', countOne: '1 suggerimento', countMany: '{n} suggerimenti', none: 'Nessun suggerimento', present: 'Già presente' };
  var ADDFIELD_TEXTS = { it: ADDFIELD_LABELS, /* nella lingua dell'app, da LabelsProvider o dalla pagina, come Combobox; labels vince */
    en: { results: 'Suggestions', create: 'Add “{q}”', countOne: '1 suggestion', countMany: '{n} suggestions', none: 'No suggestions', present: 'Already added' },
    es: { results: 'Sugerencias', create: 'Añadir «{q}»', countOne: '1 sugerencia', countMany: '{n} sugerencias', none: 'Ninguna sugerencia', present: 'Ya está' } };
  function AddField(p) {
    var C = useLabels(), L = useCompLabels(ADDFIELD_TEXTS, p.labels, 'AddField'), id = useId('add'), box = useRef(null), inp = useRef(null), tried = useRef(null), queued = useRef(false), refocus = useRef(false), popRef = useRef(null);
    var ctl = p.value !== undefined && p.value !== null;
    var st = useState(p.defaultValue || ''), own = st[0], setOwn = st[1];
    var bs = useState(false), busy = bs[0];
    var v = ctl ? String(p.value) : own, t = v.trim();
    var sug = !!p.suggestions, create = sug && p.onCreate || p.onAdd;
    var os = useState(false), as = useState(-1), q = comboFold(t);
    var list = sug && t ? fitOptions(p.suggestions.filter(function (s) { return p.filter === false || comboFold([s.name, s.email, s.phone, s.sub].filter(Boolean).join(' ')).indexOf(q) >= 0; }), p.maxResults || 8) : [];
    var count = list.length + (create ? 1 : 0), asked = sug && os[0] && !!t && !p.disabled && !busy, open = asked && count > 0; /* durante un salvataggio l'elenco aspetta: una voce non si potrebbe scegliere */
    var lk = list.map(function (s) { return s.id; }).join('\n'), pk = useState(lk); /* risultati nuovi, anche dal server con filter={false}: niente resta evidenziato, Invio non collega una voce che non si è scelta */
    if (pk[0] !== lk) { pk[1](lk); if (as[0] !== -1) as[1](-1); }
    var active = open && pk[0] === lk && as[0] < count ? as[0] : -1;
    useEffect(function () { var el = active >= 0 && document.getElementById(id + '-o' + active); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }, [active]);
    function close() { os[1](false); as[1](-1); }
    var leaveList = useCloseAfterPress(open, close, function () { return document.activeElement === inp.current; });
    usePopInView(open, count, popRef);
    function change(e) { tried.current = null; refocus.current = false; if (!ctl) setOwn(e.target.value); if (p.onChange) p.onChange(e.target.value); if (sug) { os[1](true); as[1](-1); if (p.onQuery) p.onQuery(e.target.value.trim() || null); } }
    function run(call) {
      if (sug) close();
      var r = call();
      function ok() { if (!ctl) setOwn(function (cur) { return cur.trim() === t ? '' : cur; }); var now = inp.current ? inp.current.value.trim() : ''; if (sug && p.onQuery && (!now || now === t)) p.onQuery(null); } /* non se intanto c'è già un testo nuovo */
      if (r === false) return;
      if (r && typeof r.then === 'function') {
        bs[1](true);
        r.then(function (res) { bs[1](false); if (res !== false) ok(); }, function () { bs[1](false); });
        return;
      }
      ok();
    }
    function add(fromBlur) {
      if (busy && fromBlur) queued.current = true; /* uscendo mentre il salvataggio di prima aspetta: il testo nuovo si salva quando ha finito */
      if (!t || busy || p.disabled || !create) return;
      if (fromBlur && tried.current === t) return; /* uscendo non si ripete il testo appena aggiunto (controllato, chi lo usa non l'ha tolto) o rifiutato */
      tried.current = t;
      run(function () { return create(t); });
    }
    function pick(s) { if (busy || p.disabled || s.disabled) return; /* s.disabled, già presente: si legge e non si sceglie, l'elenco resta (richiesta 579) */ run(function () { return p.onSelect ? p.onSelect(s) : false; }); }
    function choose(i) { if (inp.current) inp.current.focus(); if (i < list.length) pick(list[i]); else add(false); }
    useEffect(function () { if (!busy && queued.current) { queued.current = false; if (!(box.current && box.current.contains(document.activeElement))) add(true); } }, [busy]);
    /* salvato da «Aggiungi», il pulsante si spegne col campo vuoto: il fuoco torna al campo, non alla pagina */
    useEffect(function () { if (refocus.current && !t) { refocus.current = false; var a = document.activeElement; if (inp.current && (!a || a === document.body || (box.current && box.current.contains(a)))) inp.current.focus(); } }, [t]); /* non quando la persona è già altrove, con un salvataggio lento */
    /* uscendo dal campo, o da «Aggiungi» senza premerlo (Tab, Tab), verso fuori: si salva; non quando è la finestra a perdere il fuoco (scheda o app) */
    function leave(e) {
      if (sug) { if (document.activeElement === e.target) return; leaveList(); return; } /* coi suggerimenti uscire chiude l'elenco, anche andando su «Aggiungi» */
      var to = e.relatedTarget; if (to && box.current && box.current.contains(to)) return; if (document.activeElement === e.target) return; add(true);
    }
    function key(e) {
      if ((e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229) return;
      if (e.key === 'Enter') { e.preventDefault(); if (e.repeat) return; if (active >= 0) choose(active); else add(false); return; }
      if (!sug || !t) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!count || busy) return;
        e.preventDefault(); var down = e.key === 'ArrowDown'; os[1](true);
        as[1](active < 0 ? (down ? 0 : count - 1) : down ? (active + 1) % count : (active - 1 + count) % count);
      } else if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(); } /* Esc chiude l'elenco, non il dialogo intorno; il testo resta */
    }
    function opt(i, kids, cls, k, off) { return h('div', { key: k, id: id + '-o' + i, role: 'option', 'aria-selected': i === active, 'aria-disabled': off ? true : undefined, className: cx('zr-combo-opt', i === active && 'is-active', cls), onClick: function () { choose(i); } }, kids); }
    var name = p.label || p.placeholder, verb = p.addLabel || C.add, shown = p.showLabel && p.label; /* showLabel: l'etichetta si vede sopra, va a capo ed è la label del campo (richiesta 646); 'narrow': si vede solo col campo sotto i 30em, sopra resta la label ma nascosta (richiesta 685) */
    return h('div', { ref: box, className: cx('zr-addfield', sug && 'has-suggestions', shown && 'has-label', shown && p.showLabel === 'narrow' && 'is-label-narrow', p.className) },
      shown ? h('label', { htmlFor: id + '-i', className: 'zr-field-label zr-addfield-label' }, p.label) : null,
      h('input', Object.assign({ ref: inp, id: shown ? id + '-i' : undefined, type: 'text', className: 'zr-addfield-input', value: v, placeholder: p.placeholder, 'aria-label': shown ? undefined : name, 'aria-describedby': describedBy('', p), maxLength: p.maxLength, disabled: p.disabled, autoFocus: p.autoFocus,
        onChange: change,
        onKeyDown: key,
        onBlur: leave }, /* il fuoco che va su «Aggiungi» non salva: salva il suo clic, una volta sola */
        sug ? { autoComplete: 'off', role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': open, 'aria-controls': open ? id + '-l' : undefined, 'aria-activedescendant': active >= 0 ? id + '-o' + active : undefined } : null)),
      h(Button, { size: 'sm', variant: 'secondary', icon: 'plus', className: 'zr-addfield-btn', busy: busy, disabled: !t || p.disabled || (sug && !create),
        'aria-label': name ? verb + ': ' + name : verb, onMouseDown: function (e) { e.preventDefault(); }, /* il clic non toglie il fuoco al campo (Safari e Firefox non lo danno al pulsante): niente salvataggio dall'uscita prima del clic */
        onClick: function () { refocus.current = true; add(false); }, onBlur: leave }, verb),
      open ? h('div', { ref: popRef, className: 'zr-combo-pop', onMouseDown: function (e) { e.preventDefault(); } }, /* il clic sull'elenco lascia il fuoco nel campo */
        h('div', { id: id + '-l', role: 'listbox', tabIndex: -1, 'aria-label': L.results, className: 'zr-combo-list' },
          list.map(function (s, i) {
            var sub = [s.email, s.sub].filter(Boolean).join(' · ');
            return opt(i, [p.avatars === false ? null : h(Avatar, { key: 'a', name: s.name, src: s.src, size: 'sm', decorative: true }),
              h('span', { key: 't', className: 'zr-combo-opt-text' }, s.name, sub ? h('span', { className: 'zr-combo-opt-sub' }, sub) : null),
              s.disabled ? h(Label, { key: 'g', tone: 'neutral' }, s.disabledNote || L.present) : s.tag ? h(Label, { key: 'g', tone: s.tagTone || 'neutral' }, s.tag) : null], null, s.id, s.disabled);
          }),
          create ? opt(list.length, [h(Icon, { key: 'i', name: 'plus', size: 16 }), h('span', { key: 't', className: 'zr-combo-opt-text' }, textOf(L.create, '{q}', t))], cx('zr-addfield-new', list.length > 0 && 'is-after'), '+new') : null)) : null,
      sug ? h('span', { className: 'zr-visually-hidden', role: 'status' }, asked ? (!list.length ? L.none : list.length === 1 ? L.countOne : tpl(L.countMany, { n: list.length })) : '') : null);
  }

export { AddField };
