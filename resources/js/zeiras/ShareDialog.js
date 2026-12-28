// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È ShareDialog di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { Button } from './Button';
import { Label } from './Label';
import { useEffect } from './interni/useEffect';
import { useId } from './interni/uid';
import { Field } from './Field';
import { Checkbox } from './Checkbox';
import { Switch } from './Switch';
import { RadioGroup } from './RadioGroup';
import { DateField } from './DateField';
import { useLabels } from './useLabels';
import { useCompLabels } from './interni/useCompLabels';
import { Alert } from './Alert';
import { Toast } from './Toast';
import { Dialog } from './Dialog';
import { SHARE_TEXTS } from './SHARE_TEXTS';
import { copyText } from './interni/copyText';
import '../../css/zeiras/ShareDialog.css';

  /* con `address` il dialogo mostra solo l'indirizzo della pagina e «Copia»: niente link da creare, né scadenza, codice o link attivi (richiesta 605) */
  function ShareDialog(p) { return h(p.address ? ShareAddress : ShareLinks, p); }
  function ShareAddress(p) {
    var id = useId('shr'), L = useCompLabels(SHARE_TEXTS, p.labels, 'ShareDialog'), a = p.address, act = a.action;
    var things = Array.isArray(p.things) ? p.things : [], thing = things.filter(function (x) { return x.id === p.defaultThing; })[0] || things[0];
    var ms = useState(''), msg = ms[0], setMsg = ms[1], ks = useState(0), denied = ks[0], setDenied = ks[1], turn = useRef(0), box = useRef(null);
    /* a ogni apertura, e a ogni indirizzo nuovo, si riparte senza messaggi; una copia partita prima non scrive più niente */
    useEffect(function () { setMsg(''); setDenied(0); return function () { turn.current++; }; }, [p.open, a.url]);
    /* l'esito si porta in vista dove il contenuto scorre (320 px col testo al 200%, il telefono in orizzontale): al centro, perché la barra in fondo copre il bordo */
    useEffect(function () { var el = box.current && (denied ? box.current.nextElementSibling : msg ? box.current : null); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }, [msg, denied]);
    function copy() {
      var t = ++turn.current; setMsg(''); setDenied(0);
      /* il messaggio si svuota e si riscrive dopo: così si annuncia anche la seconda copia, e il secondo rifiuto */
      function say(fn) { return function () { setTimeout(function () { if (turn.current === t) fn(); }, 60); }; }
      copyText(a.url).then(say(function () { setMsg(L.addressCopied); }), say(function () { setDenied(t); }));
    }
    return h(Dialog, { open: p.open, size: 'sm', title: L.title, onClose: p.onClose,
      footer: act ? act.href ? h('a', { className: 'zr-btn zr-btn-secondary zr-btn-md', href: act.href, onClick: act.onClick }, act.icon ? h(Icon, { name: act.icon, size: 18 }) : null, h('span', null, act.label))
        : h(Button, { variant: 'secondary', icon: act.icon, onClick: act.onClick }, act.label) : undefined },
      thing ? h('p', { className: 'zr-share-line' }, h('strong', null, L.what), L.sep, thing.title) : null,
      thing && thing.description ? h('p', { className: 'zr-share-muted' }, thing.description) : null,
      h('div', { className: 'zr-share-addr' },
        h(Field, { label: L.address, value: a.url || '', readOnly: true, dir: 'ltr', 'aria-describedby': a.note ? id + '-n' : undefined,
          onClick: function (e) { var el = e.target; if (el.selectionStart === el.selectionEnd) el.select(); } }), /* un clic lo seleziona tutto; chi ne ha scelto un pezzo lo tiene */
        h(Button, { icon: 'link', busy: !a.url || undefined, 'aria-label': L.copyAddress, 'data-autofocus': true, onClick: copy }, L.copy)),
      a.note ? h('p', { id: id + '-n', className: 'zr-share-muted' }, a.note) : null,
      h('p', { ref: box, className: 'zr-share-done', role: 'status' }, msg),
      denied ? h(Alert, { key: denied, tone: 'danger' }, L.copyDenied) : null);
  }
  function ShareLinks(p) {
    var id = useId('shr'), C = useLabels(), L = useCompLabels(SHARE_TEXTS, p.labels, 'ShareDialog');
    var things = Array.isArray(p.things) ? p.things : [], links = Array.isArray(p.links) ? p.links : [], opts = Array.isArray(p.options) ? p.options : [];
    var D = Object.assign({ who: 'members', expiry: '30', code: true, personExpiry: '7' }, p.defaults), canCreate = p.canCreate !== false;
    var whos = ['members'].concat(p.allowPublic !== false ? ['anyone'] : [], p.allowPerson === true ? ['person'] : []);
    function fill(t, o) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
    function iso(d) { return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
    var now = new Date(), today = p.today || iso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
    function plus(n) { var d = new Date(today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
    function day(s) { if (!s) return ''; var d = /^\d{4}-\d\d-\d\d$/.test(s) ? new Date(s + 'T00:00:00Z') : new Date(s); /* i giorni dei dati sono in UTC, come le date della DataTable */
      try { return new Intl.DateTimeFormat(C.lang || 'it', { day: 'numeric', month: 'long', year: 'numeric', timeZone: /^\d{4}-\d\d-\d\d$/.test(s) ? 'UTC' : undefined }).format(d); } catch (e) { return String(s); } }
    function initial() { var t = things.filter(function (x) { return x.id === p.defaultThing; })[0] || things[0], ch = {};
      ((t && t.choices) || []).forEach(function (c) { var o = c.options || []; ch[c.id] = c.defaultValue != null ? c.defaultValue : o[0] ? (typeof o[0] === 'string' ? o[0] : o[0].value) : ''; });
      var on = {}; opts.forEach(function (o) { on[o.id] = !!o.defaultChecked; });
      return { thing: t ? t.id : null, choices: ch, who: whos.indexOf(D.who) >= 0 ? D.who : 'members', expiry: D.expiry, date: '', code: !!D.code, email: '', personExpiry: D.personExpiry, personDate: '', on: on }; }
    var ss = useState(initial), f = ss[0], setF = ss[1], es = useState({}), err = es[0], setErr = es[1], bs = useState(false), busy = bs[0], setBusy = bs[1];
    var fs = useState(''), fail = fs[0], setFail = fs[1], ns = useState(null), fresh = ns[0], setFresh = ns[1], ts = useState(null), toast = ts[0], setToast = ts[1];
    var copied = useRef(null), open = useRef(false), tries = useState(0), want = useRef(null), ms = useState(''), msg = ms[0], setMsg = ms[1], em = useState(''), shownEmail = em[0], setShownEmail = em[1];
    /* la chiusura passa sempre di qui: il Dialog tiene la funzione della sua apertura, e durante l'attesa Esc e la «×» non chiudono (revisione del lotto 0561, B2) */
    var live = useRef({}); live.current = { busy: busy, onClose: p.onClose, open: p.open };
    var close = useRef(function () { if (!live.current.busy && live.current.onClose) live.current.onClose(); }).current;
    /* a ogni apertura si riparte dalla regola di partenza */
    useEffect(function () { if (p.open && !open.current) { setF(initial()); setErr({}); setFail(''); setFresh(null); setToast(null); setBusy(false); setMsg(''); setShownEmail(''); copied.current = null; want.current = null; } open.current = !!p.open; }, [p.open]);
    function set(k, v) { setF(function (o) { var n = Object.assign({}, o); n[k] = v; return n; }); if (err[k]) setErr(function (o) { var n = Object.assign({}, o); delete n[k]; return n; }); }
    var thing = things.filter(function (x) { return x.id === f.thing; })[0] || things[0] || { title: '' };
    function pickThing(v) { var t = things.filter(function (x) { return x.id === v; })[0], ch = {};
      ((t && t.choices) || []).forEach(function (c) { var o = c.options || []; ch[c.id] = c.defaultValue != null ? c.defaultValue : o[0] ? (typeof o[0] === 'string' ? o[0] : o[0].value) : ''; });
      setF(function (o) { return Object.assign({}, o, { thing: v, choices: ch }); }); }
    function linkOf(lid) { return links.filter(function (l) { return l.id != null && String(l.id) === String(lid); })[0]; }
    function copy(l) { var r; try { r = p.onCopy ? p.onCopy(l) : l.url ? copyText(l.url) : Promise.reject(); } catch (x) { r = Promise.reject(x); }
      return r && typeof r.then === 'function' ? r : r === false ? Promise.reject() : Promise.resolve(); }
    /* il messaggio della creazione: «copiato» solo dopo la copia riuscita; si svuota e si riscrive al giro dopo, così anche la seconda creazione si annuncia (B3, B4) */
    function say(t) { setMsg(''); setTimeout(function () { if (live.current.open) setMsg(t); }, 60); }
    /* il link nuovo si copia appena la pagina lo ridà in links, col suo url */
    useEffect(function () { var l = fresh != null && copied.current !== fresh && linkOf(fresh); if (!l || !p.open) return; copied.current = fresh;
      copy(l).then(function () { say(L.created + L.createdMore); }, function () { say(L.createdNoCopy); }); }, [fresh, links]);
    /* un campo che non va: il fuoco al primo */
    useEffect(function () { var k = ['email', 'date', 'personDate'].filter(function (x) { return err[x]; })[0], el = k && document.getElementById(id + '-' + k);
      if (el) { el = el.matches('input,button') ? el : el.querySelector('input,button'); if (el) el.focus(); } }, [err, tries[0]]);
    function days(v, d) { return v === 'never' ? null : v === 'date' ? d || null : plus(parseInt(v, 10) || 30); }
    function submit(e) {
      if (e) e.preventDefault(); if (busy || !canCreate || !p.onCreate) return;
      var bad = {};
      if (f.who === 'person' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) bad.email = L.emailError;
      if (f.who === 'anyone' && f.expiry === 'date' && !f.date) bad.date = L.dateEmpty;
      if (f.who === 'person' && f.personExpiry === 'date' && !f.personDate) bad.personDate = L.dateEmpty;
      if (Object.keys(bad).length) { setErr(bad); tries[1](function (n) { return n + 1; }); return; }
      var req = { thing: f.thing, choices: Object.assign({}, f.choices), who: f.who,
        expires: f.who === 'anyone' ? days(f.expiry, f.date) : f.who === 'person' ? days(f.personExpiry, f.personDate) : null,
        code: f.who !== 'members' ? f.code : false, email: f.who === 'person' ? f.email.trim() : undefined,
        options: opts.filter(function (o) { return shown(o) && f.on[o.id]; }).map(function (o) { return o.id; }) };
      var r; try { r = p.onCreate(req); } catch (x) { r = Promise.reject(x); } /* anche un errore lanciato subito dà il messaggio */
      setFail(''); setShownEmail(f.email.trim());
      if (!(r && typeof r.then === 'function')) { if (r != null) setFresh(r); return; }
      setBusy(true);
      r.then(function (v) { setBusy(false); if (v != null && live.current.open) setFresh(v); }, function () { setBusy(false); setFail(L.failed); });
    }
    function shown(o) { return (!o.only || o.only === f.who) && (!o.things || o.things.indexOf(f.thing) >= 0); }
    var exp = [{ value: '7', label: L.d7 }, { value: '30', label: L.d30 }, { value: '90', label: L.d90 }];
    function section(key, title, body) { return h('section', { className: 'zr-share-sec', 'aria-labelledby': id + '-' + key }, h('h3', { id: id + '-' + key, className: 'zr-share-h', tabIndex: key === 'links' ? -1 : undefined }, title), body); }
    function line(key, k, v) { return h('p', { key: key, className: 'zr-share-line' }, h('strong', null, k), L.sep, v); }
    /* Cosa si condivide */
    var what = [things.length > 1 ? h(RadioGroup, { key: 't', label: L.sees, value: f.thing, onChange: pickThing, name: id + '-t',
        options: things.map(function (t) { return { value: t.id, label: t.title, hint: t.description }; }) }) : line('t', L.sees, thing.title)]
      .concat((thing.choices || []).map(function (c) { return h(Field, { key: 'c' + c.id, label: c.label, options: c.options || [], value: f.choices[c.id] != null ? f.choices[c.id] : '',
        onChange: function (e) { var v = e.target.value; setF(function (o) { var ch = Object.assign({}, o.choices); ch[c.id] = v; return Object.assign({}, o, { choices: ch }); }); } }); }));
    if (thing.description && things.length < 2) what.push(h('p', { key: 'd', className: 'zr-share-muted' }, thing.description));
    /* Link */
    var whoNames = { members: [L.members, L.membersHint], anyone: [L.anyone, L.anyoneHint], person: [L.person, L.personHint] };
    var form = [whos.length > 1 ? h(RadioGroup, { key: 'w', variant: 'card', label: L.who, value: f.who, onChange: function (v) { set('who', v); }, name: id + '-w',
        options: whos.map(function (w) { return { value: w, label: whoNames[w][0], hint: whoNames[w][1] }; }) })
      : line('w', L.who, L.members)];
    if (whos.length < 2) form.push(h('p', { key: 'wh', className: 'zr-share-muted' }, L.membersHint));
    if (p.allowPublic === false) form.push(h('p', { key: 'wo', className: 'zr-share-muted' }, L.onlyMembers)); /* anche con la persona ammessa (B9) */
    if (f.who === 'members') form.push(h('p', { key: 'm', className: 'zr-share-muted' }, L.membersNote));
    if (f.who === 'anyone') form.push(
      h(Field, { key: 'e', label: L.expiry, value: f.expiry, options: exp.concat([{ value: 'never', label: L.never }, { value: 'date', label: L.pickDate }]), onChange: function (e) { set('expiry', e.target.value); } }),
      f.expiry === 'date' ? h(DateField, { key: 'ed', id: id + '-date', label: L.expiresOn, min: today, today: today, required: true, value: f.date, error: err.date, onChange: function (v) { set('date', v); } }) : null,
      h(Switch, { key: 's', label: L.code, checked: f.code, onChange: function (v) { set('code', v); } }));
    if (f.who === 'person') form.push(
      h(Field, { key: 'pe', id: id + '-email', type: 'email', autoComplete: 'off', label: L.email, value: f.email, error: err.email, required: true, onChange: function (e) { set('email', e.target.value); }, onBlur: function (e) { setShownEmail(e.target.value.trim()); } }),
      h(Field, { key: 'px', label: L.personExpiry, value: f.personExpiry, options: exp.concat([{ value: 'date', label: L.pickDate }]), onChange: function (e) { set('personExpiry', e.target.value); } }),
      f.personExpiry === 'date' ? h(DateField, { key: 'pd', id: id + '-personDate', label: L.expiresOn, min: today, today: today, required: true, value: f.personDate, error: err.personDate, onChange: function (v) { set('personDate', v); } }) : null,
      h(Switch, { key: 'ps', label: L.code, checked: f.code, onChange: function (v) { set('code', v); } }));
    opts.forEach(function (o) { if (shown(o)) form.push(h(Checkbox, { key: 'o' + o.id, label: o.label, checked: !!f.on[o.id], onChange: function (e) { var c = e.target.checked; setF(function (x) { var on = Object.assign({}, x.on); on[o.id] = c; return Object.assign({}, x, { on: on }); }); } })); });
    if (f.who === 'anyone') form.push(h(Alert, { key: 'aa', tone: 'warning', title: fill(L.anyoneTitle, { what: thing.title }) }, L.anyoneText));
    if (f.who === 'person') form.push(h(Alert, { key: 'ap', tone: 'info', title: fill(L.personTitle, { email: shownEmail || L.somebody }) }, L.personText));
    if (fail) form.push(h(Alert, { key: 'ko', tone: 'danger' }, fail));
    /* Link attivi */
    function stateOf(l) { return l.status || (l.revoked ? 'revoked' : l.expires && String(l.expires).slice(0, 10) < today ? 'expired' : 'active'); }
    var nActive = links.filter(function (l) { return stateOf(l) === 'active'; }).length;
    function chip(o) { var x = opts.filter(function (y) { return y.id === o; })[0]; return x ? x.chip || x.label : o; }
    function whoText(l) { return l.who === 'anyone' ? L.forAnyone : l.who === 'person' ? fill(L.forPerson, { email: l.email || L.somebody }) : L.forMembers; }
    /* il nome di un link nelle sue azioni: il titolo, e se un altro link ha lo stesso titolo anche per chi è, poi il giorno, poi il posto (revisione del lotto 0561, R1) */
    var names = {}, steps = [function (l) { return String(l.title); }, function (l) { return l.title + L.sep + whoText(l); }, function (l) { return l.title + L.sep + whoText(l) + (l.createdAt ? L.sep + day(l.createdAt) : ''); }];
    links.forEach(function (l, i) { var n, k = 0;
      for (; k < steps.length; k++) { n = steps[k](l); if (!links.some(function (m) { return m !== l && steps[k](m) === n; })) break; }
      names[String(l.id)] = k === steps.length ? n + L.sep + (i + 1) : n; });
    links.forEach(function (l, i) { var n = names[String(l.id)]; /* un nome uguale a quello di un altro passo (B12): si aggiunge il posto */
      if (links.some(function (m) { return m !== l && names[String(m.id)] === n; })) names[String(l.id)] = n + L.sep + (i + 1); });
    function mark(l, a) { return id + ':' + l.id + ':' + a; }
    function after(l, a) { want.current = { row: mark(l, 'row'), to: a ? mark(l, a) : null, from: document.activeElement }; }
    /* il fuoco che va a un altro elemento (non al dialogo stesso, dove lo rimette chi toglie il pulsante) chiude l'attesa (B7) */
    useEffect(function () { function fi(e) { var w = want.current, t = e.target; if (w && t !== w.from && !(t.classList && t.classList.contains('zr-dialog'))) want.current = null; }
      document.addEventListener('focusin', fi); return function () { document.removeEventListener('focusin', fi); }; }, []);
    /* dopo un'azione che toglie il suo pulsante il fuoco va al gemello, o al titolo della riga, o a «Link attivi» (R3) */
    useEffect(function () { var w = want.current; if (!w) return;
      function find(v) { return v && [].filter.call(document.querySelectorAll('[data-share]'), function (x) { return x.getAttribute('data-share') === v; })[0]; }
      var el = find(w.to), ae = document.activeElement;
      if (!el && ae && ae !== document.body && document.contains(ae) && !(ae.classList && ae.classList.contains('zr-dialog'))) return;
      want.current = null; el = el || find(w.row) || document.getElementById(id + '-links'); if (el) el.focus(); });
    var rows = links.map(function (l) {
      var st = stateOf(l), on = st === 'active', isNew = fresh != null && String(fresh) === String(l.id), tags = [];
      tags.push(h(Label, { key: 'w', wrap: true, tone: l.who === 'anyone' ? 'citrus' : l.who === 'person' ? 'sky' : 'pine' }, whoText(l)));
      if (l.expires) tags.push(h(Label, { wrap: true, key: 'x' }, fill(L.expires, { date: day(l.expires) }))); else if (l.who === 'anyone') tags.push(h(Label, { wrap: true, key: 'x' }, L.noExpiry));
      if (l.code != null && l.code !== false) tags.push(h(Label, { wrap: true, key: 'c' }, l.code === true ? L.withCode : fill(L.codeIs, { code: l.code })));
      if (l.version != null) tags.push(h(Label, { wrap: true, key: 'v', tone: 'sky' }, fill(L.version, { n: l.version })));
      (l.options || []).forEach(function (o) { tags.push(h(Label, { wrap: true, key: 'o' + o }, chip(o))); });
      var acts = [], nm = names[String(l.id)];
      if (on) {
        acts.push(h(Button, { key: 'cp', size: 'sm', variant: isNew ? 'primary' : 'ghost', icon: 'link', 'aria-label': fill(L.copyOf, { title: nm }), 'data-share': mark(l, 'cp'), onClick: function () { copy(l).catch(function () {}); } }, L.copy));
        if (canCreate && p.onChangeWho && l.who === 'anyone') acts.push(h(Button, { key: 'tm', size: 'sm', variant: 'ghost', icon: 'users', 'aria-label': fill(L.toMembersOf, { title: nm }), 'data-share': mark(l, 'tm'), onClick: function () { after(l, 'ta'); p.onChangeWho(l.id, 'members'); } }, L.toMembers));
        if (canCreate && p.onChangeWho && l.who === 'members' && p.allowPublic !== false) acts.push(h(Button, { key: 'ta', size: 'sm', variant: 'ghost', icon: 'globe', 'aria-label': fill(L.toAnyoneOf, { title: nm }), 'data-share': mark(l, 'ta'), onClick: function () { after(l, 'tm'); p.onChangeWho(l.id, 'anyone'); } }, L.toAnyone));
        if (p.onOpenExternal && l.who !== 'members') acts.push(h(Button, { key: 'ex', size: 'sm', variant: 'ghost', icon: 'eye', 'aria-label': fill(L.externalOf, { title: nm }), onClick: function () { p.onOpenExternal(l); } }, L.external));
        if (canCreate && p.onRevoke) acts.push(h(Button, { key: 'rv', size: 'sm', variant: 'ghost', icon: 'trash', 'aria-label': fill(L.revokeOf, { title: nm }), 'data-share': mark(l, 'rv'),
          onClick: function () { after(l, null); p.onRevoke(l.id); setToast({ id: l.id, k: Date.now(), name: nm }); } }, L.revoke));
      }
      var newer = on && l.version != null && l.latestVersion != null && l.latestVersion > l.version;
      return h('li', { key: l.id, className: cx('zr-share-item', isNew && 'is-new', !on && 'is-off') },
        h('div', { className: 'zr-share-item-head' }, h('strong', { className: 'zr-share-item-title', tabIndex: -1, 'data-share': mark(l, 'row') }, l.title),
          h(Label, { tone: on ? 'pine' : 'neutral' }, st === 'revoked' ? L.statusRevoked : st === 'expired' ? L.statusExpired : L.statusActive)),
        h('div', { className: 'zr-share-tags' }, tags),
        l.createdAt ? h('p', { className: 'zr-share-muted' }, l.createdBy ? fill(L.createdBy, { date: day(l.createdAt), who: l.createdBy }) : fill(L.createdOn, { date: day(l.createdAt) })) : null,
        newer ? h(Alert, { tone: 'warning', title: fill(L.newer, { n: l.latestVersion }), action: canCreate && p.onUpdateVersion ? h(Button, { size: 'sm', variant: 'secondary', 'aria-label': fill(L.updateOf, { title: nm }), onClick: function () { after(l, 'cp'); p.onUpdateVersion(l.id); } }, L.update) : null },
          fill(L.newerText, { v: l.version })) : null,
        acts.length ? h('div', { className: 'zr-share-acts' }, acts) : null);
    });
    /* Esporta */
    var fmts = (p.onExport && Array.isArray(p.exportFormats) ? p.exportFormats : []).map(function (x) { return typeof x === 'string' ? { id: x, label: L[x] || x } : x; });
    var toastEl = toast ? h(Toast, { key: toast.k, tone: 'success', actionLabel: p.onRestore ? L.undo : undefined, onAction: function () { if (p.onRestore) { after({ id: toast.id }, 'rv'); p.onRestore(toast.id); } setToast(null); },
      actionAriaLabel: p.onRestore ? fill(L.undoOf, { title: toast.name }) : undefined, onClose: function () { setToast(null); } }, L.revoked) : null;
    return h(Dialog, { open: p.open, size: 'lg', title: L.title, description: L.description + (p.rule ? ' ' + fill(L.rule, { rule: p.rule }) : ''), onClose: p.onClose ? close : undefined, toast: toastEl,
      footer: [h(Button, { key: 'x', variant: 'ghost', onClick: close }, fresh != null ? L.done : L.cancel),
        canCreate && p.onCreate ? h(Button, { key: 'ok', type: 'submit', form: id + '-f', busy: busy || undefined }, L.create) : null] },
      section('what', L.what, h('div', { className: 'zr-share-stack' }, what)),
      canCreate && !p.onCreate ? null : section('link', L.link, canCreate ? h('form', { id: id + '-f', className: 'zr-share-stack', noValidate: true, onSubmit: submit }, form)
        : h('p', { className: 'zr-share-muted' }, p.cannotCreate || L.cannot)),
      h('p', { className: 'zr-share-done', role: 'status' }, msg), /* la region c'è da subito, vuota: un messaggio che nasce col suo contenitore molti lettori non lo dicono (R2) */
      section('links', fill(L.active, { n: nActive }), links.length ? h('ul', { className: 'zr-share-list' }, rows) : h('p', { className: 'zr-share-muted' }, canCreate ? L.none : L.noneRead)),
      fmts.length ? section('exp', L.exportTitle, h('div', { className: 'zr-share-stack' }, h('p', { className: 'zr-share-muted' }, fill(L.exportText, { what: thing.title })),
        h('div', { className: 'zr-share-acts' }, fmts.map(function (x) { return h(Button, { key: x.id, size: 'sm', variant: 'secondary', icon: 'download', onClick: function () { p.onExport(x.id, { thing: f.thing, choices: Object.assign({}, f.choices) }); } }, x.label); })))) : null);
  }

export { ShareDialog };
