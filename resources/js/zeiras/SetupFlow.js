// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È SetupFlow di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { Button } from './Button';
import { tpl } from './interni/tpl';
import { useId } from './AppShell';
import { useEffect } from './interni/useEffect';
import { Field } from './Field';
import { DateField } from './DateField';
import { richTextClean } from './richTextClean';
import { RichTextField } from './RichTextField';
import { useLabels } from './useLabels';
import { useCompLabels } from './interni/useCompLabels';
import { piedeInFlusso } from './interni/radioChosen';
import { Dialog } from './Dialog';
import { Progress } from './Progress';
import { SETUP_TEXTS } from './interni/SETUP_TEXTS';
import '../../css/zeiras/DateField.css';
import '../../css/zeiras/RichTextField.css';
import '../../css/zeiras/SetupFlow.css';

  function isThen(r) { return !!r && typeof r.then === 'function'; }
  /* «Salvato» solo quando i salvataggi partiti sono tutti arrivati e nessuno è stato rifiutato; al cambio di passo si riparte da «Si salva da solo» */
  function useSetupSave(step) {
    var ss = useState(false), gen = useRef(0), pend = useRef(0), bad = useRef(false), live = useRef(true);
    useEffect(function () { live.current = true; return function () { live.current = false; }; }, []);
    React.useLayoutEffect(function () { gen.current += 1; pend.current = 0; bad.current = false; ss[1](false); }, [step]);
    function track(r) {
      var g = gen.current;
      if (!isThen(r)) { if (!pend.current) ss[1](true); return r; }
      if (!pend.current) bad.current = false;
      pend.current += 1; ss[1](false);
      function end(ok) { if (!live.current || g !== gen.current) return; pend.current -= 1; if (!ok) bad.current = true; if (!pend.current) ss[1](!bad.current); }
      r.then(function () { end(true); }, function () { end(false); });
      return r;
    }
    return [ss[0], track];
  }
  /* maxLength: il contatore «9.951 di 10.000 caratteri» da nove decimi del tetto in su; il campo non taglia niente, il rifiuto lo dice il modulo con `error` (richiesta 551) */
  function setupCount(p) {
    var max = p.f.maxLength > 0 ? p.f.maxLength : 0, lang = useLabels().lang, fmt = function (n) { return new Intl.NumberFormat(lang, { useGrouping: 'always' }).format(n); };
    return max ? { max: max, from: Math.ceil(max * 0.9), text: p.L.counter, format: fmt, full: tpl(p.L.counterFull, { max: fmt(max) }) } : undefined;
  }
  /* testo, testo lungo, importo: si salva al blur se è cambiato; il valore di fuori entra solo a campo senza fuoco, e dopo un rifiuto resta il testo scritto
     finché value non cambia: anche entrando e uscendo senza scrivere */
  function SetupText(p) {
    var f = p.f, own = String(f.value == null ? '' : f.value), ts = useState(own), focus = useRef(null), at = useRef(own), long = f.kind === 'longtext', count = setupCount(p);
    useEffect(function () { if (focus.current == null) ts[1](own); }, [own]);
    return h(Field, { className: p.cls, as: long ? 'textarea' : undefined, rows: long ? 3 : undefined, label: f.label, hint: f.hint, error: f.error || undefined, placeholder: f.placeholder,
      counter: count,
      inputMode: f.kind === 'amount' ? 'numeric' : undefined, autoComplete: 'off', value: ts[0],
      onFocus: function (e) { focus.current = e.target.value; at.current = own; },
      onChange: function (e) { ts[1](e.target.value); },
      onBlur: function (e) {
        var typed = e.target.value !== focus.current, x = e.target.value.trim(); focus.current = null;
        if (!typed && own !== at.current) { ts[1](own); return; } /* niente scritto: il valore di fuori solo se è cambiato mentre il campo aveva il fuoco */
        if (x !== own) p.track(f.onSave(x)); /* anche senza scrivere, dopo un rifiuto: si riprova passando dal campo */
      } });
  }
  /* testo formattato (richiesta 603): si salva quando il fuoco esce dal campo intero, non passando dal testo alla barra o alla riga del link;
     il resto come SetupText */
  function SetupRich(p) {
    var f = p.f, own = richTextClean(f.value), ts = useState(own), cur = useRef(own), from = useRef(null), at = useRef(own), ks = useState(0);
    /* un valore di fuori diverso da ciò che si vede rimonta il campo: RichTextField lo prenderebbe per l'eco di ciò che si è scritto negli ultimi 2 secondi */
    function take() { if (own !== cur.current) ks[1](function (n) { return n + 1; }); ts[1](own); cur.current = own; }
    useEffect(function () { if (from.current == null) take(); }, [own]);
    return h('div', { className: p.cls,
      onFocus: function () { if (from.current == null) { from.current = cur.current; at.current = own; } },
      onBlur: function (e) {
        if (e.relatedTarget && e.currentTarget.contains(e.relatedTarget)) return;
        var x = cur.current, typed = x !== from.current; from.current = null;
        if (!typed && own !== at.current) { take(); return; }
        if (x !== own) p.track(f.onSave(x));
      } },
      h(RichTextField, { key: ks[0], label: f.label, hint: f.hint, error: f.error || undefined, placeholder: f.placeholder, minRows: 3, value: ts[0], counter: setupCount(p),
        onChange: function (x) { cur.current = x; ts[1](x); } }));
  }
  function SetupPeople(p) {
    var f = p.f, L = p.L, sel = f.values || [], opts = f.options || [], box = useRef(null);
    function name(v) { for (var k = 0; k < opts.length; k++) if (opts[k].value === v) return opts[k].label; return v; }
    var free = opts.filter(function (o) { return sel.indexOf(o.value) < 0; });
    return h('fieldset', { ref: box, className: cx('zr-setup-group', p.cls) },
      h('legend', { className: 'zr-field-label' }, f.label),
      sel.length ? h('ul', { className: 'zr-setup-chips', 'aria-label': tpl(L.chosen, { label: f.label }) }, sel.map(function (v) {
        return h('li', { key: v, className: 'zr-setup-chip' }, h('span', null, name(v)),
          h('button', { type: 'button', className: 'zr-setup-chip-x', 'aria-label': tpl(L.removeFrom, { name: name(v), label: f.label }),
            onClick: function () { var s = box.current && box.current.querySelector('select'); if (s) s.focus(); p.track(f.onSave(sel.filter(function (x) { return x !== v; }))); } },
            h(Icon, { name: 'close', size: 12 })));
      })) : null,
      h(Field, { as: 'select', 'aria-label': tpl(L.addTo, { label: f.label }), options: [{ value: '', label: sel.length ? L.anotherPerson : L.person }].concat(free), value: '',
        hint: f.hint, error: f.error || undefined, onChange: function (e) { var v = e.target.value; if (v) p.track(f.onSave(sel.concat([v]))); } }));
  }
  /* una lista di righe (persone coinvolte, rischi, voci): la riga nuova è una bozza finché non si scrive la prima colonna, poi parte `onAdd`, una volta sola;
     ciò che si scrive mentre si aspetta l'id parte con `onChange` quando l'id arriva; la bozza sparisce quando la riga con quell'id è fra le `rows` */
  function SetupList(p) {
    var f = p.f, L = p.L, cols = f.columns || [], k0 = cols.length ? cols[0].key : '', rows = f.rows || [], gid = useId('stl');
    var dr = useRef([]), virt = useRef(null), seq = useRef(0), tk = useState(0), box = useRef(null), want = useRef(null), live = useRef(true), tmpOf = useRef({}), seen = useRef({}), seed = useRef({}), going = useRef({}), fa = useRef(null);
    useEffect(function () { live.current = true; return function () { live.current = false; }; }, []);
    function redraw() { if (live.current) tk[1](function (n) { return n + 1; }); }
    function draft() { seq.current += 1; return { tmp: gid + '-n' + seq.current, values: {}, sent: null, pending: false, id: null }; }
    var ids = {}; rows.forEach(function (r) { ids[r.id] = true; });
    dr.current = dr.current.filter(function (d) { return !(d.id != null && ids[d.id]); });
    var drafts = dr.current, shown = drafts.slice();
    if (!rows.length && !drafts.length) shown.push(virt.current || (virt.current = Object.assign(draft(), { virtual: true }))); /* una riga vuota di partenza: il primo campo è già lì */
    var full = f.max > 0 && rows.length + drafts.length >= f.max;
    function filled(d) { return Object.keys(d.values).some(function (k) { return d.values[k]; }); }
    var canAdd = !full && (rows.length || drafts.length) && !drafts.some(function (d) { return !d.id && !d.pending && !filled(d); });
    function send(d) {
      if (d.pending || d.id != null || !String(d.values[k0] || '').trim()) return;
      d.pending = true; d.sent = Object.assign({}, d.values);
      function got(id) {
        d.pending = false; d.id = id; tmpOf.current[id] = d.tmp; seed.current[id] = d.sent; /* la riga che arriva con quest'id resta il nodo della bozza: fuoco e testo non si perdono; ciò che è partito con onAdd è il punto da cui si confronta il valore di fuori (ciò che è partito dopo con onChange, se rifiutato, resta) */
        Object.keys(d.values).forEach(function (k) { if (d.values[k] !== d.sent[k]) p.track(f.onChange(id, k, d.values[k])); });
        redraw();
      }
      var r = f.onAdd(Object.assign({}, d.values)); p.track(r);
      if (isThen(r)) r.then(got, function () { d.pending = false; redraw(); }); else got(r);
    }
    function draftBlur(d, k, x) {
      if ((d.values[k] || '') === x) return;
      d.values[k] = x;
      if (d.virtual) { d.virtual = false; virt.current = null; dr.current.push(d); }
      if (d.id != null) p.track(f.onChange(d.id, k, x));
      else if (!d.pending) send(d);
      redraw();
    }
    function rowBlur(r, k, e) {
      var x = e.target.value.trim(), was = (r.values && r.values[k]) || '', q = fa.current; fa.current = null;
      if (q && q.el === e.target && e.target.value === q.at && was !== q.was) { e.target.value = was; return; } /* niente scritto, e il valore di fuori è cambiato col fuoco dentro: vale quello */
      if (k === k0 && !x) { e.target.value = was; return; } /* la prima colonna non si svuota: la riga si toglie con «Togli» */
      if (x !== was) p.track(f.onChange(r.id, k, x));
    }
    /* il valore di fuori di una riga salvata entra nella cella solo se la cella non ha il fuoco; non al passaggio da bozza a riga, che tiene ciò che è scritto */
    React.useLayoutEffect(function () {
      var b = box.current, now = {}; if (!b) return;
      rows.forEach(function (r) {
        var rk = tmpOf.current[r.id] || r.id, sd = seed.current[r.id]; delete seed.current[r.id];
        cols.forEach(function (c) {
          var v = (r.values && r.values[c.key]) || '', id = rk + '|' + c.key, was = seen.current[id], i;
          now[id] = v;
          if (was === undefined && sd) was = sd[c.key] || '';
          if (was === undefined || was === v) return;
          i = b.querySelector('[data-setup-row="' + esc(rk) + '"] [data-setup-cell="' + esc(c.key) + '"]');
          if (i && i !== document.activeElement && i.value !== v) i.value = v;
        });
      });
      seen.current = now;
    });
    /* il fuoco non si perde: dopo «Togli» va alla riga che prende il posto di quella tolta; se era l'ultima, ad «Aggiungi», e senza «Aggiungi» alla riga
       che ora è l'ultima; dopo «Aggiungi» al primo campo della riga nuova */
    React.useLayoutEffect(function () {
      var b = box.current, w = want.current, a = document.activeElement; if (!b || !w) return;
      if (w.tmp) { var i = b.querySelector('[data-setup-row="' + esc(w.tmp) + '"] input'); want.current = null; if (i) i.focus(); return; }
      if (a && a !== document.body && b.contains(a) && !a.closest('[data-setup-row="' + esc(w.gone) + '"]')) { want.current = null; return; }
      if (!a || a === document.body) {
        var li = b.querySelectorAll('.zr-setup-rows > li'), r = li[w.at], t = (r && r.querySelector('input')) || b.querySelector('.zr-setup-add button');
        if (!t && li.length) t = li[li.length - 1].querySelector('input'); want.current = null; if (t) t.focus();
      }
    });
    var lists = cols.filter(function (c) { return c.suggestions && c.suggestions.length; });
    function cell(c, val, blur, focus) {
      return h(Field, { key: c.key, className: 'zr-setup-cell', label: c.label, placeholder: c.placeholder, defaultValue: val || '', autoComplete: 'off',
        'data-setup-cell': c.key, list: c.suggestions && c.suggestions.length ? gid + '-' + c.key : undefined, onBlur: blur, onFocus: focus });
    }
    function at(r, k) { return function (e) { fa.current = { el: e.target, at: e.target.value, was: (r.values && r.values[k]) || '' }; }; }
    function esc(v) { v = String(v); return window.CSS && CSS.escape ? CSS.escape(v) : v.replace(/["\\]/g, '\\$&'); }
    var desc = f.error || f.hint ? gid + '-d' : undefined, mx = full && f.maxHint ? gid + '-m' : undefined; /* al tetto, la frase del modulo al posto di «Aggiungi», e descrive il campo (richiesta 532) */
    return h('fieldset', { ref: box, className: cx('zr-setup-group', 'zr-setup-list', f.error && 'is-error', p.cls), 'aria-describedby': [desc, mx].filter(Boolean).join(' ') || undefined },
      h('legend', { className: 'zr-field-label' }, f.label),
      f.hint && !f.error ? h('p', { id: desc, className: 'zr-field-msg' }, f.hint) : null,
      lists.map(function (c) { return h('datalist', { key: c.key, id: gid + '-' + c.key }, c.suggestions.map(function (s) { return h('option', { key: s, value: s }); })); }),
      /* righe e bozze in un elenco solo, così la bozza che diventa riga resta lo stesso nodo (la chiave della riga è quella della bozza) */
      h('ul', { className: 'zr-setup-rows', style: { '--zr-setup-cols': cols.length } },
        rows.map(function (r, n) {
          var nm = (r.values && r.values[k0]) || '', rk = tmpOf.current[r.id] || r.id;
          return h('li', { key: rk, className: 'zr-setup-row', 'data-setup-row': rk },
            cols.map(function (c) { return cell(c, (r.values && r.values[c.key]) || '', function (e) { rowBlur(r, c.key, e); }, at(r, c.key)); }),
            h(Button, { variant: 'ghost', size: 'sm', icon: 'trash', 'aria-label': tpl(L.removeRow, { name: nm }), onClick: function () {
              if (going.current[r.id]) return; /* una volta sola mentre si aspetta */
              var w = want.current = { gone: rk, at: n }, x = p.track(f.onRemove(r.id));
              if (isThen(x)) { going.current[r.id] = true; x.then(function () { delete going.current[r.id]; }, function () { delete going.current[r.id]; if (want.current === w) want.current = null; }); }
            } }, L.remove),
            r.error ? h('p', { className: 'zr-field-msg is-error zr-setup-row-msg', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), r.error) : null);
        }).concat(shown.map(function (d, n) {
          return h('li', { key: d.tmp, className: 'zr-setup-row is-new', 'data-setup-row': d.tmp },
            cols.map(function (c) { return cell(c, d.values[c.key], function (e) { draftBlur(d, c.key, e.target.value.trim()); }); }),
            d.virtual || d.pending || d.id != null ? h('span', { className: 'zr-setup-row-gap', 'aria-hidden': true }) : h(Button, { variant: 'ghost', size: 'sm', icon: 'close', 'aria-label': L.removeEmpty,
              onClick: function () { want.current = { gone: d.tmp, at: rows.length + n }; dr.current = dr.current.filter(function (x) { return x !== d; }); redraw(); } }, L.remove));
        }))),
      canAdd ? h('div', { className: 'zr-setup-add' }, h(Button, { variant: 'secondary', size: 'sm', icon: 'plus',
        onClick: function () { var d = draft(); dr.current.push(d); want.current = { tmp: d.tmp }; redraw(); } }, f.addLabel || L.add)) : null,
      mx ? h('p', { id: mx, className: 'zr-field-msg zr-setup-max' }, f.maxHint) : null,
      f.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), f.error) : null);
  }
  /* un campo che disegna chi usa la procedura: etichetta, aiuto ed errore li mette il componente, il controllo col fuoco porta `id` */
  function SetupCustom(p) {
    var f = p.f, id = useId('stc'), d = f.error || f.hint ? id + '-d' : undefined;
    return h('div', { className: cx('zr-field', f.error && 'is-error', p.cls) },
      h('label', { id: id + '-l', htmlFor: id, className: 'zr-field-label' }, f.label),
      f.render({ id: id, labelId: id + '-l', describedBy: d, invalid: !!f.error, save: function (r) { return p.track(r); } }),
      f.error ? h('p', { id: d, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), f.error)
        : f.hint ? h('p', { id: d, className: 'zr-field-msg' }, f.hint) : null);
  }
  /* la data: il campo mostra la data scritta, che segue value quando cambia e resta se il salvataggio è rifiutato */
  function SetupDate(p) {
    var f = p.f, own = f.value || '', ds = useState(own), cur = useRef(own), sent = useRef(null);
    useEffect(function () { ds[1](own); cur.current = own; sent.current = null; }, [own]);
    function save(d) {
      sent.current = d; var r = p.track(f.onSave(d));
      if (isThen(r)) r.then(null, function () { if (sent.current === d) sent.current = null; });
    }
    /* dopo un rifiuto la data scritta resta, e uscendo dal campo si riprova (il DateField avvisa solo quando la data cambia) */
    return h('div', { className: cx('zr-setup-date', p.cls), onBlur: function (e) {
        if (e.target.tagName !== 'INPUT' && e.relatedTarget && e.currentTarget.contains(e.relatedTarget)) return; /* dal campo di testo sempre, dal calendario quando il fuoco esce */
        if (cur.current !== own && sent.current !== cur.current) save(cur.current);
      } },
      h(DateField, { label: f.label, hint: f.hint, error: f.error || undefined, value: ds[0], min: f.min, max: f.max, onChange: function (d) { d = d || ''; ds[1](d); cur.current = d; save(d); } }));
  }
  function SetupFieldView(p) {
    var f = p.f, q = Object.assign({}, p, { cls: cx('zr-setup-f', f.half && 'is-half') });
    if (f.kind === 'date') return h(SetupDate, q);
    if (f.kind === 'choice') return h(Field, { className: q.cls, as: 'select', label: f.label, hint: f.hint, error: f.error || undefined,
      options: [{ value: '', label: f.emptyLabel || p.L.choose }].concat(f.options || []), value: f.value || '', onChange: function (e) { p.track(f.onSave(e.target.value)); } });
    if (f.kind === 'richtext') return h(SetupRich, q);
    if (f.kind === 'people') return h(SetupPeople, q);
    if (f.kind === 'list') return h(SetupList, q);
    if (f.kind === 'custom') return h(SetupCustom, q);
    return h(SetupText, q);
  }
  /* l'area accanto al passo (aside) resta in vista quando il componente è largo più di 820 px, la stessa soglia del CSS (@container 820px);
     sotto si apre da «Anteprima» (richiesta 404). Si misura il componente e non la finestra: col menu dell'app aperto, fra 1024 e ~1130 px di
     finestra, il CSS mette già l'area sotto il passo (R5 della revisione del lotto 0554). Prima della misura, e senza ResizeObserver, la finestra da 1024 px */
  var SETUP_WIDE = '(min-width: 1024px)', SETUP_WIDE_PX = 820, SETUP_NARROW = '(max-width: 559.98px)';
  /* richiesta 625: sotto i 560 px la frase che dice perché Avanti aspetta esce dal piede e sta nel passo, sopra la barra */
  function useSetupNarrow() {
    var ns = useState(function () { return typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(SETUP_NARROW).matches : false; });
    useEffect(function () {
      var m = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(SETUP_NARROW) : null; if (!m) return undefined;
      function f() { ns[1](m.matches); } f();
      if (m.addEventListener) m.addEventListener('change', f); else m.addListener(f);
      return function () { if (m.removeEventListener) m.removeEventListener('change', f); else m.removeListener(f); };
    }, []);
    return ns[0];
  }
  function useSetupWide(root) {
    var ws = useState(function () { return typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(SETUP_WIDE).matches : true; });
    useEffect(function () {
      var el = root.current, raf = 0;
      if (el && typeof ResizeObserver !== 'undefined') {
        /* lo stato nel fotogramma dopo: un setState dentro il ResizeObserver dà «ResizeObserver loop» con ReactDOM.render */
        var ro = new ResizeObserver(function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { ws[1](el.getBoundingClientRect().width > SETUP_WIDE_PX); }); });
        ws[1](el.getBoundingClientRect().width > SETUP_WIDE_PX); ro.observe(el);
        return function () { cancelAnimationFrame(raf); ro.disconnect(); };
      }
      var m = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(SETUP_WIDE) : null; if (!m) return;
      function f() { ws[1](m.matches); } f();
      if (m.addEventListener) m.addEventListener('change', f); else m.addListener(f);
      return function () { if (m.removeEventListener) m.removeEventListener('change', f); else m.removeListener(f); };
    }, []);
    return ws[0];
  }
  /* il primo campo in errore del passo: dopo un onNext che rifiuta il fuoco va lì */
  var SETUP_BAD = '[aria-invalid="true"], .is-error input, .is-error select, .is-error textarea, .is-error [tabindex]:not(.zr-rte-btn)';
  function SetupFlow(p) {
    var L = useCompLabels(SETUP_TEXTS, p.labels), steps = p.steps || [], noSum = !!p.noSummary && steps.length > 0, N = steps.length + (noSum ? 0 : 1);
    var i = Math.max(0, Math.min(N - 1, p.step | 0)), last = !noSum && i === N - 1, st = last ? null : steps[i];
    var sv = useSetupSave(i), track = sv[1], tid = useId('setup'), title = useRef(null), form = useRef(null), first = useRef(true), root = useRef(null), aside = useRef(null);
    var wide = useSetupWide(root), narrow = useSetupNarrow(), pv = useState(false), nb = useState(false), tk = useState(0), wantBad = useRef(false), wantGo = useRef(false), wantAside = useRef(false), live = useRef(true), cur = useRef(i);
    cur.current = i;
    useEffect(function () { live.current = true; return function () { live.current = false; }; }, []);
    /* richiesta 673: con autoFocus il fuoco va al titolo del passo anche al montaggio (la procedura che prende il posto della SetupCard dopo un clic) */
    useEffect(function () { if (first.current) { first.current = false; if (!p.autoFocus) return; } wantBad.current = false; if (title.current) title.current.focus(); }, [i]);
    /* richiesta 411: un passo che esegue un'operazione (operation.state) e il Rapporto finale (report) */
    var op = st && st.operation ? st.operation : null, ost = op ? op.state || 'idle' : null, running = ost === 'running', report = !!(st && st.report);
    var seq = !!p.sequential, hasAside = p.aside != null && p.aside !== false;
    /* la barra fissa dipende dalla procedura, non dal passo aperto (R13); la regione dell'esito c'è se un passo ha un'operazione */
    var anyOp = steps.some(function (s) { return !!(s && (s.operation || s.report)); }), hasOp = steps.some(function (s) { return !!(s && s.operation); });
    /* un passo è superato se è compilato; uno con un'operazione solo se l'operazione è riuscita, o riuscita con errori (R4; R1 della v5.44.0) */
    function passed(s) { var o = s.operation; return o ? o.state === 'ok' || o.state === 'partial' : !!s.done; }
    function nameOf(j) { return tpl(L.locked, { step: steps[j].short || steps[j].title }); }
    /* con sequential un passo si apre se quelli prima sono superati o saltabili: rende l'indice del primo che ferma, o -1. Un passo con
       un'operazione non riuscita (o non fatta) ferma i successivi anche senza sequential, e anche se saltabile (R1 della v5.44.0) */
    function stopAt(k) { for (var j = 0; j < k && j < steps.length; j++) { var t = steps[j]; if (t.operation ? !passed(t) : seq && !passed(t) && !t.skippable) return j; } return -1; }
    function lockOf(k) {
      if (k === i) return null;
      /* durante l'operazione, e mentre onNext non ha risposto (R8), gli altri passi sono chiusi */
      if (running || nb[0]) return L.runningLocked;
      if (report) return L.reportLocked;
      /* il Rapporto si apre solo dopo il passo che lo precede, anche senza sequential (R10) */
      if (steps[k] && steps[k].report && k > 0 && !passed(steps[k - 1])) return nameOf(k - 1);
      var j = stopAt(k); return j < 0 ? null : nameOf(j);
    }
    /* «Avanti»: un passo con un'operazione solo dopo l'esito (riuscito, o riuscito con errori); con sequential solo se compilato o saltabile; il Rapporto mai */
    var block = op ? (ost === 'ok' || ost === 'partial' ? null : L.nextWait) : seq && st && !report && !st.done && !st.skippable ? L.nextBlocked : null;
    /* chiudere la pagina durante l'operazione chiede conferma */
    useEffect(function () {
      if (!running || typeof window === 'undefined') return;
      function bu(e) { e.preventDefault(); e.returnValue = ''; return ''; }
      window.addEventListener('beforeunload', bu); return function () { window.removeEventListener('beforeunload', bu); };
    }, [running]);
    useEffect(function () { if (wide && pv[0]) { wantAside.current = true; pv[1](false); } }, [wide]);
    /* allargando con «Anteprima» aperta il dialogo si chiude e il fuoco va all'area, che ora sta accanto al passo (R12) */
    useEffect(function () { if (wantAside.current && !pv[0] && aside.current) { wantAside.current = false; aside.current.focus(); } });
    React.useLayoutEffect(function () {
      var fm = form.current; if (!fm) return;
      if (wantBad.current) { var b = fm.querySelector(SETUP_BAD); if (b) { wantBad.current = false; b.focus(); } }
      /* dopo «Riprova» il comando sparisce: il fuoco va ad «Avanti», che resta (R15) */
      if (wantGo.current) { wantGo.current = false; var a = document.activeElement; if (!a || a === document.body || !fm.contains(a)) { var g = fm.querySelector('button[type="submit"]'); if (g) g.focus(); } }
    });
    /* il campo che ha il fuoco si salva prima di cambiare passo (Invio non passa dal blur); DateField e TimeField confermano da sé con Invio,
       e un blur dopo il loro invio rileggerebbe il testo di prima */
    var SETUP_FIELD = 'input, select, textarea, [contenteditable="true"]';
    function fieldIn() { var a = document.activeElement, fm = form.current; return a && fm && fm.contains(a) && a.matches && a.matches(SETUP_FIELD) && !a.closest('.zr-datefield, .zr-timefield') ? a : null; }
    /* solo un campo: «Avanti» e gli altri comandi tengono il fuoco (R7) */
    function blurIn() { var a = fieldIn(); if (a) a.blur(); }
    /* Invio in un campo con «Avanti» spento (il submit implicito passa dal clic di «Avanti», che lo ferma): il campo si salva lo stesso, blur e il
       fuoco torna, così il passo può diventare compilato (R3) */
    function saveField() { var a = fieldIn(); if (a) { a.blur(); a.focus(); } }
    function go(n) { n = Math.max(0, Math.min(N - 1, n)); if (lockOf(n)) return; blurIn(); if (p.onStepChange) p.onStepChange(n); }
    function finish() { blurIn(); if (report) { if (p.onDone) p.onDone(); else if (p.onCreate) p.onCreate(); return; } if (p.onCreate) p.onCreate(); }
    function bad() { wantBad.current = true; tk[1](function (n) { return n + 1; }); }
    function next() {
      if (block) { saveField(); return; }
      if (nb[0]) return;
      var end = last || i === N - 1 || report;
      function on() { if (end) finish(); else go(i + 1); }
      if (last || report || !p.onNext) { on(); return; }
      /* il campo si salva e riprende il fuoco: se onNext rifiuta senza un campo in errore il fuoco resta lì, non sul body (R3 della v5.44.0) */
      saveField();
      var r = p.onNext(i);
      if (!isThen(r)) { if (r === false) bad(); else on(); return; }
      nb[1](true); var at = i;
      /* un esito che arriva quando il passo è già cambiato non sposta niente (R8) */
      r.then(function (ok) { if (!live.current) return; nb[1](false); if (cur.current !== at) return; if (ok === false) bad(); else on(); },
        function () { if (!live.current) return; nb[1](false); if (cur.current !== at) return; bad(); });
    }
    /* sotto i 560 px, con la barra fissa, il riquadro del passo arriva al fondo della finestra anche con un campo solo: la barra sta sempre lì, non a metà
       pagina (richiesta 586). Il margine sotto il riquadro si toglie solo se dopo la procedura la pagina non ha altro */
    var scritto = useState(-1); /* il passo in cui c'è del testo scritto e non ancora salvato: il pulsante dice già «Avanti» */
    var bar = seq || hasAside || noSum || anyOp, inStep = !!block && bar && narrow;
    /* richiesta 634: sotto i 560 px anche lo stato («✓ Salvato», la frase dell'autosalvataggio) sta nel passo, sopra la barra: la barra resta su una riga */
    var stStep = bar && narrow && !op && !report, status = sv[0] ? [h(Icon, { key: 'i', name: 'check', size: 14 }), L.saved] : L.autosave;
    React.useLayoutEffect(function () {
      var fm = form.current, box = root.current, win = fm && fm.ownerDocument.defaultView; if (!bar || !box || !win || !win.ResizeObserver) return undefined;
      var doc = fm.ownerDocument, raf = 0, sc = fm.parentElement;
      while (sc && sc !== doc.body && sc !== doc.documentElement && !/auto|scroll/.test(win.getComputedStyle(sc).overflowY)) sc = sc.parentElement;
      var page = !sc || sc === doc.body || sc === doc.documentElement;
      function via() { fm.style.removeProperty('min-height'); fm.style.removeProperty('margin-bottom'); var f = fm.querySelector('.zr-setup-foot'); if (f) f.style.removeProperty('bottom'); }
      function misura() {
        var foot = fm.querySelector('.zr-setup-foot'); if (!foot) return;
        piedeInFlusso(foot, page ? win.innerHeight : sc.clientHeight); /* pulsanti su più righe o meno di 500 px: il piede scorre col passo (richiesta 623) */
        if (win.getComputedStyle(foot).position !== 'sticky') { via(); return; }
        var alto = fm.getBoundingClientRect().top + (page ? win.scrollY : sc.scrollTop - sc.getBoundingClientRect().top - sc.clientTop), sotto = 0;
        for (var e = fm; e && e !== sc && e !== doc.documentElement; e = e.parentElement) {
          for (var n = e.nextElementSibling; n; n = n.nextElementSibling) { var r = n.getBoundingClientRect(); if (r.height > 1 && !/absolute|fixed/.test(win.getComputedStyle(n).position)) { sotto = 0; e = null; break; } }
          if (!e) break;
          var cs = win.getComputedStyle(e); if (e !== fm) sotto += (parseFloat(cs.paddingBottom) || 0) + (parseFloat(cs.borderBottomWidth) || 0) + (parseFloat(cs.marginBottom) || 0);
          if (e === doc.body) break;
        }
        /* richiesta 634: il riquadro arriva fino al fondo del contenitore che scorre, dentro il suo padding; la barra fissa si ferma al bordo del contenuto,
           cioè sopra il padding: con bottom = −padding sta a filo del fondo, come il riquadro, e non copre la fine del passo (voce #5678) */
        var pb = !page && e ? parseFloat(win.getComputedStyle(sc).paddingBottom) || 0 : 0; sotto += pb;
        if (pb) foot.style.bottom = -pb + 'px'; else foot.style.removeProperty('bottom');
        fm.style.minHeight = 'calc(' + (page ? '100dvh' : sc.clientHeight + 'px') + ' - ' + Math.round(alto * 100) / 100 + 'px)';
        fm.style.marginBottom = sotto ? -sotto + 'px' : '';
      }
      misura();
      function poi() { win.cancelAnimationFrame(raf); raf = win.requestAnimationFrame(misura); }
      var ro = new win.ResizeObserver(poi); win.addEventListener('resize', poi);
      ro.observe(box); if (box.firstElementChild) ro.observe(box.firstElementChild); if (!page) ro.observe(sc); if (page) ro.observe(doc.documentElement);
      var piede = fm.querySelector('.zr-setup-foot'); if (piede) ro.observe(piede); /* un'etichetta del piede che va a capo rimisura anche se il passo non cambia (revisione del lotto 0664, R4) */
      return function () { ro.disconnect(); win.removeEventListener('resize', poi); win.cancelAnimationFrame(raf); via(); };
    }, [bar, i]);
    /* Firefox non conta scroll-margin per un campo che si vede già in parte: se il campo col fuoco resta sotto la barra fissa, scorre sopra (richiesta 586) */
    function scopri(el) {
      var fm = form.current, foot = fm && fm.querySelector('.zr-setup-foot'), win = fm && fm.ownerDocument.defaultView;
      if (!bar || !foot || !win || foot.contains(el) || win.getComputedStyle(foot).position !== 'sticky') return;
      win.requestAnimationFrame(function () {
        if (fm.ownerDocument.activeElement !== el) return;
        var d = el.getBoundingClientRect().bottom + 8 - foot.getBoundingClientRect().top; if (d <= 8) return;
        for (var s = fm.parentElement; s && s !== fm.ownerDocument.body; s = s.parentElement) if (/auto|scroll/.test(win.getComputedStyle(s).overflowY)) { s.scrollTop += d; return; }
        win.scrollBy(0, d);
      });
    }
    var missing = []; steps.forEach(function (s, k) { if (!s.done) missing.push(k); });
    var done = steps.length - missing.length, prog = tpl(L.progress, { done: done, total: steps.length });
    function stepButton(k, label, isDone) {
      var lk = lockOf(k);
      return h('button', { type: 'button', 'aria-current': k === i ? 'step' : undefined, 'aria-disabled': lk ? true : undefined, className: lk ? 'is-locked' : undefined,
          onClick: function () { go(k); } },
        h('span', { className: 'zr-setup-num', 'aria-hidden': true }, isDone ? h(Icon, { name: 'check', size: 14 }) : k + 1),
        h('span', { className: 'zr-setup-name' }, label), isDone ? h('span', { className: 'zr-visually-hidden' }, L.stepDone) : null,
        lk ? h('span', { className: 'zr-visually-hidden' }, lk) : null);
    }
    var why = last ? (p.summaryText || L.summaryText) : st.why, bid = tid + '-b', asideName = p.asideLabel || L.preview;
    var opNote = null;
    if (op && ost !== 'idle') {
      var tone = running ? '' : ost === 'ok' ? 'is-ok' : ost === 'partial' ? 'is-warn' : 'is-error';
      var ico = running ? 'clock' : ost === 'ok' ? 'checkCircle' : ost === 'partial' ? 'warning' : 'alert';
      var msg = op.message || (running ? L.running : ost === 'ok' ? L.opOk : ost === 'partial' ? L.opPartial : op.onRetry ? L.opFailedRetry : L.opFailed);
      opNote = h('p', { className: cx('zr-setup-note', 'zr-setup-op-note', tone) }, h(Icon, { name: ico, size: 16 }), h('span', null, msg));
    }
    var skipBtn = running || report ? null : h(Button, { variant: 'secondary', 'aria-label': L.skipName, disabled: nb[0] || undefined, onClick: function () { blurIn(); if (p.onSkip) p.onSkip(); } }, L.skip);
    var retry = ost === 'failed' && op.onRetry ? h(Button, { variant: 'secondary', icon: 'refresh', onClick: function () { wantGo.current = true; op.onRetry(); } }, L.retry) : null;
    var primary = report ? L.done : last || (noSum && i === N - 1) ? (p.createLabel || L.create) : seq && st.skippable && !st.done && !op && scritto[0] !== i ? L.skipStep : L.next; /* con sequential, un passo saltabile ancora vuoto: il pulsante dice cosa fa (richiesta 586) */
    var goBtn = h(Button, { type: 'submit', busy: nb[0] || undefined, 'aria-disabled': block ? true : undefined, 'aria-describedby': block ? bid : undefined,
      className: block ? 'is-blocked' : undefined, onClick: block ? function (e) { e.preventDefault(); saveField(); } : undefined }, primary);
    return h('div', { ref: root, className: cx('zr-setup', bar && 'has-bar', p.className) },
      h('div', { className: 'zr-setup-head' }, h('div', { className: 'zr-setup-head-l' }, p.head),
        hasAside && !wide ? h('div', { className: 'zr-setup-head-r' }, h(Button, { variant: 'secondary', icon: 'eye', 'aria-haspopup': 'dialog', onClick: function () { pv[1](true); } }, asideName), skipBtn) : skipBtn),
      h('div', { className: cx('zr-setup-wrap', hasAside && wide && 'has-aside') },
        h('nav', { className: 'zr-setup-rail', 'aria-label': p.title },
          h('p', { className: 'zr-setup-rail-t' }, p.title),
          h(Progress, { value: done, max: steps.length || 1, tone: 'pine', 'aria-label': prog }),
          p.noProgressText ? null : h('p', { className: 'zr-setup-rail-n', 'aria-hidden': true }, prog), /* il nome della barra resta (richiesta 567) */
          h('ol', { className: 'zr-setup-steps' },
            steps.map(function (s, k) { return h('li', { key: s.id, className: cx(k === i && 'is-current', s.done && 'is-done') }, stepButton(k, s.short || s.title, s.done)); })
              .concat(noSum ? [] : [h('li', { key: '_summary', className: cx(last && 'is-current') }, stepButton(N - 1, L.summary, false))]))),
        /* niente aria-busy: tratterrebbe l'annuncio dell'esito (R1). Il fuoco o una lettera dopo un onNext che rifiuta tolgono la richiesta di portare il fuoco all'errore (R7) */
        h('form', { ref: form, className: cx('zr-setup-form', inStep && 'has-step-block', stStep && 'has-step-status'), noValidate: true, 'aria-labelledby': tid,
          onFocus: function (e) { wantBad.current = false; scopri(e.target); }, onInput: function (e) { wantBad.current = false; scritto[1]((e.target.isContentEditable ? e.target.textContent.trim() : e.target.value) ? i : -1); },
          onSubmit: function (e) { e.preventDefault(); next(); } },
          h('div', { className: 'zr-setup-form-h' },
            h('p', { className: 'zr-setup-n' }, tpl(L.stepOf, { n: i + 1, total: N })),
            h('h2', { id: tid, tabIndex: -1, ref: title }, last ? (p.summaryTitle || L.summaryTitle) : st.title),
            why ? h('p', { className: 'zr-setup-why' }, why) : null),
          /* l'esito dell'operazione si annuncia (role=status, aria-live polite): la regione c'è dall'apertura della procedura, senza key, e il testo
             cambia dentro; vuota è nascosta alla vista ma resta nell'albero (R1). Sta sotto il titolo: gli errori sono «qui sotto», nei campi (R11) */
          hasOp ? h('div', { className: 'zr-setup-op', role: 'status' }, opNote) : null,
          last ? h('div', { key: 'sum', className: 'zr-setup-fields is-summary' },
            h('dl', { className: 'zr-setup-sum' }, (p.summary || []).map(function (r, k) {
              var lk = lockOf(r.step);
              return h('div', { key: r.step + '-' + k, className: cx(r.empty && 'is-empty') }, h('dt', null, r.label),
                h('dd', null, r.empty ? h('span', { className: 'zr-setup-empty' }, h(Icon, { name: 'clock', size: 14 }), L.empty) : h('span', { className: 'zr-setup-val' }, r.value),
                  h(Button, { variant: 'ghost', size: 'sm', 'aria-disabled': lk ? true : undefined, className: lk ? 'is-locked' : undefined,
                    'aria-label': tpl(r.empty ? L.fillName : L.changeName, { label: r.label }) + (lk || ''), onClick: function () { go(r.step); } }, r.empty ? L.fill : L.change)));
            })),
            missing.length ? h('p', { className: 'zr-setup-note' }, h(Icon, { name: 'info', size: 16 }),
              h('span', null, tpl(missing.length === 1 ? L.missingOne : L.missingMany, { n: missing.length, steps: missing.map(function (k) { return steps[k].short || steps[k].title; }).join(', ') })))
              : h('p', { className: 'zr-setup-note is-ok' }, h(Icon, { name: 'checkCircle', size: 16 }), h('span', null, L.allDone)))
            : h('div', { key: 'f' + i, className: 'zr-setup-fields' }, (st.fields || []).map(function (f) { return h(SetupFieldView, { key: f.key, f: f, L: L, track: track }); })),
          /* richiesta 625: stesso id, stesso testo; Avanti la cita con aria-describedby come nel piede */
          inStep ? h('p', { id: bid, className: 'zr-setup-block is-step' }, block) : null,
          stStep ? h('p', { className: 'zr-setup-status is-step', role: 'status' }, status) : null,
          h('div', { className: 'zr-setup-foot' },
            running ? (op.onCancel ? h(Button, { variant: 'secondary', onClick: function () { op.onCancel(); } }, L.cancel) : h('span', { className: 'zr-setup-gap', 'aria-hidden': true }))
              : report ? h('span', { className: 'zr-setup-gap', 'aria-hidden': true })
              : h(Button, { variant: 'ghost', icon: 'chevronLeft', disabled: i === 0 || nb[0], onClick: function () { go(i - 1); } }, L.back),
            op || report || stStep ? h('span', { className: 'zr-setup-gap', 'aria-hidden': true }) : h('span', { className: 'zr-setup-status', role: 'status' }, status),
            /* con la barra «Avanti» sta sempre nello stesso contenitore: quando si spegne o si accende non viene ricreato e non perde il fuoco (R2) */
            block || retry || bar ? h('div', { className: 'zr-setup-go' }, block && !inStep ? h('span', { id: bid, className: 'zr-setup-block' }, block) : null, retry, goBtn) : goBtn)),
        hasAside && wide ? h('aside', { ref: aside, tabIndex: -1, className: 'zr-setup-aside', 'aria-label': asideName }, p.aside) : null),
      hasAside && !wide ? h(Dialog, { open: pv[0], title: asideName, size: 'lg', onClose: function () { pv[1](false); } }, p.aside) : null);
  }

export { SetupFlow };
