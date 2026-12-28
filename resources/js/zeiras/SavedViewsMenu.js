// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È SavedViewsMenu di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { Button } from './Button';
import { useEffect } from './interni/useEffect';
import { useId } from './interni/uid';
import { Field } from './Field';
import { useCompLabels } from './interni/useCompLabels';
import { Dialog } from './Dialog';
import { SAVEDVIEWS_TEXTS } from './SAVEDVIEWS_TEXTS';
import { Menu } from './Menu';
import '../../css/zeiras/SavedViewsMenu.css';

  function SavedViewsMenu(p) {
    var id = useId('svm'), L = useCompLabels(SAVEDVIEWS_TEXTS, p.labels, 'SavedViewsMenu'), views = Array.isArray(p.views) ? p.views : [];
    var os = useState(false), open = os[0], setOpen = os[1], ds = useState(null), dlg = ds[0], setDlg = ds[1], cur = useRef(null); cur.current = dlg;
    var ns = useState(''), name = ns[0], setName = ns[1], es = useState(''), err = es[0], setErr = es[1], fs = useState(''), fail = fs[0], setFail = fs[1], bs = useState(false), busy = bs[0], setBusy = bs[1], wip = useRef(false); wip.current = busy;
    var tick = useState(0), bump = tick[1];
    function fill(t, k, v) { return t.replace(k, function () { return v; }); }
    function eq(a, b) { return a != null && b != null && String(a) === String(b); } /* «2» e 2 sono la stessa vista */
    function same(a, b) { return String(a).trim().toLowerCase() === String(b).trim().toLowerCase(); }
    function btn() { return document.getElementById(id + '-b'); } /* per id: Button non passa ref con React 18 */
    function field() { return document.getElementById(id + '-n'); }
    var mine = views.filter(function (v) { return v.own; }), others = views.filter(function (v) { return !v.own && v.shared; }); /* una vista di altri non condivisa non si mostra */
    var act = null; views.forEach(function (v) { if (eq(v.id, p.activeId) && (v.own || v.shared)) act = v; });
    function pick(v) {
      return { label: v.name, clip: true, checked: eq(v.id, p.activeId), meta: v.own ? (v.shared ? L.sharedMark : null) : v.owner || null,
        ariaLabel: !v.own && v.owner ? fill(fill(L.byOwner, '{view}', v.name), '{owner}', v.owner) : v.own && v.shared ? fill(L.ownShared, '{view}', v.name) : undefined, onClick: function () { if (p.onSelect) p.onSelect(v.id); } };
    }
    function ask(kind, v) { setErr(''); setFail(''); setBusy(false); setName(kind === 'rename' ? v.name : ''); setDlg({ kind: kind, view: v }); }
    var items = [];
    if (mine.length) items = items.concat([{ heading: L.mine }], mine.map(pick));
    if (others.length) items = items.concat([{ heading: L.shared }], others.map(pick));
    if (!mine.length && !others.length) items.push({ label: L.none, note: true });
    var acts = [];
    if (p.onSave) acts.push({ icon: 'plus', label: L.save, onClick: function () { ask('save', null); } });
    if (act && act.editable) {
      if (p.onRename) acts.push({ icon: 'edit', label: L.rename, onClick: function () { ask('rename', act); } });
      if (act.own && p.onShare) acts.push({ icon: act.shared ? 'users' : 'share', label: act.shared ? L.unshare : L.share, onClick: function () { p.onShare(act.id, !act.shared); } });
      if (p.onDelete) acts.push({ icon: 'trash', label: L.remove, danger: true, onClick: function () { ask('remove', act); } });
    }
    if (acts.length) items = items.concat([{ sep: true }], acts);
    /* il nome attuale selezionato all'apertura di «Rinomina…»; un nome che non va: il fuoco al campo */
    useEffect(function () { var f = dlg && dlg.kind === 'rename' && field(); if (f && document.activeElement === f) f.select(); }, [dlg]);
    useEffect(function () { var f = err && field(); if (f) f.focus(); }, [err, tick[0]]);
    function wait(fn, msg) {
      var r; try { r = fn(); } catch (e) { r = Promise.reject(e); } /* anche un errore lanciato subito dà il messaggio */
      if (!(r && typeof r.then === 'function')) { setDlg(null); return; }
      var tok = dlg; setBusy(true); setFail('');
      r.then(function () { if (cur.current === tok) { setBusy(false); setDlg(null); } }, function (e) { if (cur.current === tok) { setBusy(false); setFail(e && e.name === 'Error' && typeof e.message === 'string' && e.message.trim() || msg); } }); /* il messaggio di un Error del modulo («C'è già una vista con questo nome»), se no il testo fisso: un TypeError della rete o un errore di una libreria non si mostra (richiesta 552) */
    }
    function submit(e) {
      if (e) e.preventDefault(); if (busy || !dlg) return;
      var t = name.trim(), v = dlg.view, group = v && !v.own ? others : mine;
      if (!t) { setErr(L.empty); bump(function (n) { return n + 1; }); return; }
      if (group.some(function (x) { return (!v || !eq(x.id, v.id)) && same(x.name, t); })) { setErr(L.taken); bump(function (n) { return n + 1; }); return; }
      wait(function () { return dlg.kind === 'rename' ? p.onRename(v.id, t) : p.onSave(t); }, L.failed);
    }
    function close() { if (wip.current) return; setDlg(null); } /* in attesa della risposta il dialogo resta: l'esito, o l'errore, si deve vedere */
    var anchor = open ? btn() : null, isRemove = dlg && dlg.kind === 'remove';
    var alert = fail ? h('p', { className: 'zr-field-msg is-error zr-svm-fail', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), fail) : null;
    return h('div', { className: cx('zr-svm', p.className) },
      h(Button, { id: id + '-b', size: p.size, variant: 'secondary', icon: 'star', 'aria-haspopup': 'menu', 'aria-expanded': open, className: 'zr-svm-toggle', onClick: function () { setOpen(!open); } },
        h(React.Fragment, null, L.button, h(Icon, { name: 'chevronDown', size: 14 }))), /* un figlio solo: Button lo mette in uno span */
      open && anchor ? h(Menu, { anchor: anchor, align: 'end', label: L.button, className: 'zr-svm-menu', items: items, onClose: function () { setOpen(false); } }) : null,
      dlg ? h(Dialog, { open: true, size: 'sm', onClose: close, destructive: isRemove || undefined,
        title: isRemove ? fill(L.removeTitle, '{view}', dlg.view.name) : dlg.kind === 'rename' ? L.renameTitle : L.saveTitle,
        description: isRemove ? L.removeText : undefined,
        footer: h(React.Fragment, null,
          h(Button, { variant: 'secondary', onClick: close }, L.cancel),
          isRemove ? h(Button, { variant: 'danger', busy: busy, onClick: function () { if (!busy) wait(function () { return p.onDelete(dlg.view.id); }, L.removeFailed); } }, L.removeConfirm)
            : h(Button, { type: 'submit', form: id + '-f', busy: busy }, L.submit)) },
        isRemove ? alert : h('form', { id: id + '-f', noValidate: true, onSubmit: submit },
          h(Field, { id: id + '-n', label: L.name, value: name, error: err || undefined, 'data-autofocus': true, autoComplete: 'off', maxLength: p.maxLength || 120,
            onChange: function (e) { setName(e.target.value); if (err) setErr(''); } }), alert)) : null);
  }

export { SavedViewsMenu };
