// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È RichTextField di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { describedBy } from './interni/describedBy';
import { Icon } from './Icon';
import { Button } from './Button';
import { useId } from './AppShell';
import { useEffect } from './interni/useEffect';
import { RICH_TEXT_LABELS } from './RICH_TEXT_LABELS';
import { rtEsc, rtHref } from './interni/rtEsc';
import { richTextClean } from './richTextClean';
import { useCompLabels } from './interni/useCompLabels';
import '../../css/zeiras/RichTextField.css';

  var RICH_TEXT_TEXTS = { it: RICH_TEXT_LABELS, /* nella lingua dell'app, da LabelsProvider o dalla pagina, come InlineEdit; labels vince */
    en: { toolbar: 'Formatting', bold: 'Bold', italic: 'Italic', heading: 'Heading', bulleted: 'Bulleted list', numbered: 'Numbered list',
      link: 'Link', undo: 'Undo the last change', redo: 'Redo the change', address: 'Link address', apply: 'Apply', unlink: 'Remove the link', close: 'Close', invalid: 'Address not valid: type a web address (https://…) or an email.', ctrl: 'Ctrl', shift: 'Shift' },
    es: { toolbar: 'Formato', bold: 'Negrita', italic: 'Cursiva', heading: 'Título', bulleted: 'Lista con viñetas', numbered: 'Lista numerada',
      link: 'Enlace', undo: 'Deshacer el último cambio', redo: 'Rehacer el cambio', address: 'Dirección del enlace', apply: 'Aplicar', unlink: 'Quitar el enlace', close: 'Cerrar', invalid: 'Dirección no válida: escribe una dirección web (https://…) o un correo.', ctrl: 'Ctrl', shift: 'Mayús' } };
  /* il testo semplice di un contenuto (per un conteggio, per un messaggio che parte come testo): un a capo fra i blocchi */
  function richTextPlain(html) {
    var x = richTextClean(html), n = 0;
    /* un link porta il suo indirizzo fra parentesi (se il testo non è già l'indirizzo), un elenco i suoi segni: «-» e «1.» */
    x = x.replace(/<a href="([^"]*)">([\s\S]*?)<\/a>/g, function (m, href, t) { var a = href.replace(/^mailto:/i, ''), v = t.replace(/<[^>]*>/g, '').trim(); return t + (v === a || v === href ? '' : ' (' + a + ')'); })
      .replace(/<ol>([\s\S]*?)<\/ol>/g, function (m, t) { n = 0; return t.replace(/<li>/g, function () { n += 1; return '<li>' + n + '. '; }); })
      .replace(/<ul>([\s\S]*?)<\/ul>/g, function (m, t) { return t.replace(/<li>/g, '<li>- '); });
    return x.replace(/<br>/g, '\n').replace(/<\/(p|h3|li)>/g, '\n').replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
      .replace(/\u00a0/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  /* il cursore come numero di caratteri dall'inizio del campo (un inizio di riga e un a capo valgono uno): resta giusto quando un comando rifà i nodi */
  var RT_LINE = /^(P|DIV|LI|H[1-6])$/;
  function rtIdx(n) { var i = 0; while ((n = n.previousSibling)) i++; return i; }
  function rtWalk(root, fn) { var w = root.ownerDocument.createTreeWalker(root, 5), n; while ((n = w.nextNode())) if (fn(n) === false) return; }
  var RT_TOP = /^(P|DIV|UL|OL|H[1-6])$/;
  /* una riga comincia con un blocco o, in cima al campo, col primo nodo del testo sciolto (quello che rtFix mette in un paragrafo) */
  function rtStarts(root, n) {
    if (n.nodeType === 1 && RT_LINE.test(String(n.nodeName).toUpperCase())) return true;
    if (n.parentNode !== root || (n.nodeType === 1 && RT_TOP.test(String(n.nodeName).toUpperCase()))) return false;
    var q = n.previousSibling; return !q || (q.nodeType === 1 && RT_TOP.test(String(q.nodeName).toUpperCase()));
  }
  function rtOffset(root, node, off) {
    var r = root.ownerDocument.createRange(), c = 0; r.setStart(node, off);
    rtWalk(root, function (n) {
      if (rtStarts(root, n)) { if (r.comparePoint(n.parentNode, rtIdx(n)) < 0 || (n.nodeType === 1 && r.comparePoint(n, 0) <= 0) || (n.nodeType === 3 && r.comparePoint(n, 0) <= 0)) c += 1; else return false; }
      if (n.nodeType === 3) { if (r.comparePoint(n, n.length) <= 0) { c += n.length; return; } if (n === node) c += off; return false; }
      if (String(n.nodeName).toUpperCase() === 'BR') { if (r.comparePoint(n.parentNode, rtIdx(n) + 1) <= 0) c += 1; else return false; }
    });
    return c;
  }
  function rtPoint(root, k) {
    var c = 0, res = null, cand = null;
    rtWalk(root, function (n) {
      if (rtStarts(root, n)) { c += 1; if (c === k) cand = n.nodeType === 1 ? [n, 0] : [n, 0]; else if (c > k) return false; }
      if (n.nodeType === 3) { if (c + n.length >= k) { res = [n, Math.max(0, k - c)]; return false; } c += n.length; return; }
      if (String(n.nodeName).toUpperCase() === 'BR') { c += 1; if (c === k) cand = [n.parentNode, rtIdx(n) + 1]; else if (c > k) return false; }
    });
    return res || cand || [root, root.childNodes.length];
  }
  function rtSave(root) { var s = root.ownerDocument.getSelection(); if (!s || !s.rangeCount) return null; var r = s.getRangeAt(0); if (!root.contains(r.commonAncestorContainer)) return null; return [rtOffset(root, r.startContainer, r.startOffset), rtOffset(root, r.endContainer, r.endOffset)]; }
  function rtRestore(root, sv) {
    if (!sv) return; var a = rtPoint(root, sv[0]), b = sv[1] === sv[0] ? a : rtPoint(root, sv[1]), r = root.ownerDocument.createRange(), s = root.ownerDocument.getSelection();
    r.setStart(a[0], a[1]); r.setEnd(b[0], b[1]); s.removeAllRanges(); s.addRange(r);
  }
  /* la forma dei nodi dopo un comando del browser: un elenco non sta dentro un paragrafo (Chrome lo mette lì), il testo sciolto va in un paragrafo, un div è un paragrafo */
  function rtFix(root) {
    var doc = root.ownerDocument, changed = false;
    var isList = function (n) { return n.nodeType === 1 && /^(UL|OL)$/.test(String(n.nodeName).toUpperCase()); };
    var blank = function (n) { return !isList(n) && !String(n.textContent).replace(/ /g, ' ').trim(); };
    Array.prototype.slice.call(root.children).forEach(function (b) {
      var t = String(b.nodeName).toUpperCase();
      if (!/^(P|DIV|H[1-6])$/.test(t) || !Array.prototype.some.call(b.childNodes, isList)) return;
      var frag = doc.createDocumentFragment(), cur = null;
      Array.prototype.slice.call(b.childNodes).forEach(function (c) {
        if (isList(c)) { cur = null; frag.appendChild(c); return; }
        if (!cur) { cur = doc.createElement(t === 'DIV' ? 'p' : t.toLowerCase()); frag.appendChild(cur); }
        cur.appendChild(c);
      });
      Array.prototype.slice.call(frag.childNodes).forEach(function (x) { if (blank(x)) frag.removeChild(x); });
      root.replaceChild(frag, b); changed = true;
    });
    /* gli stili che il browser aggiunge (uno span con la misura del titolo dopo un Backspace, il font di WebKit sulle voci) non restano nel campo */
    Array.prototype.slice.call(root.querySelectorAll('[style], span, font')).forEach(function (n) {
      if (n.hasAttribute('style')) { n.removeAttribute('style'); changed = true; }
      if (/^(SPAN|FONT)$/.test(String(n.nodeName).toUpperCase())) { while (n.firstChild) n.parentNode.insertBefore(n.firstChild, n); n.parentNode.removeChild(n); changed = true; }
    });
    var run = [];
    function wrap() {
      var rows = [[]];
      run.forEach(function (n) { if (n.nodeType === 1 && String(n.nodeName).toUpperCase() === 'BR') { rows.push([]); n.parentNode.removeChild(n); changed = true; } else rows[rows.length - 1].push(n); });
      rows.forEach(function (row) { if (row.length && row.some(function (n) { return n.nodeType === 1 || n.nodeValue.trim(); })) { var q = doc.createElement('p'); root.insertBefore(q, row[0]); row.forEach(function (n) { q.appendChild(n); }); changed = true; } });
      run = [];
    }
    Array.prototype.slice.call(root.childNodes).forEach(function (c) {
      var t = c.nodeType === 1 ? String(c.nodeName).toUpperCase() : '';
      if (/^(P|H[1-6]|UL|OL|DIV)$/.test(t)) {
        wrap();
        if (t === 'DIV') { var q = doc.createElement('p'); while (c.firstChild) q.appendChild(c.firstChild); root.replaceChild(q, c); changed = true; }
        return;
      }
      if (c.nodeType === 1 || c.nodeType === 3) run.push(c);
    });
    wrap();
    return changed;
  }
  /* in lettura un link web si apre in una scheda nuova (chi legge non perde la pagina, né ciò che stava scrivendo); lo mette il campo, non il valore, che tiene solo href */
  function rtOut(html) { return html.replace(/<a href="(https?:[^"]*)">/g, '<a href="$1" target="_blank" rel="noopener noreferrer">'); }
  var RT_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || '');
  function RichTextField(p) {
    var L = useCompLabels(RICH_TEXT_TEXTS, p.labels);
    var auto = useId('rte'), id = p.id || auto;
    var ref = useRef(null), barRef = useRef(null), linkRef = useRef(null), saved = useRef(null), anchor = useRef(null), last = useRef(null), inside = useRef(false), hist = useRef({ list: [], i: -1, at: 0 }), busy = useRef(false), sent = useRef([]);
    var ctrl = p.value !== undefined;
    var src = ctrl ? p.value : p.defaultValue;
    var es = useState(function () { return !richTextClean(src); }), empty = es[0], setEmpty = es[1];
    var hs = useState(function () { return richTextClean(src); }), html = hs[0], setHtml = hs[1];
    var fs = useState({}), fmt = fs[0], setFmt = fs[1];
    var ls = useState(null), link = ls[0], setLink = ls[1];
    var le = useState(false), bad = le[0], setBad = le[1];
    var ts = useState(0), tab = ts[0], setTab = ts[1];
    var fc = useState(false), focus = fc[0], setFocus = fc[1];
    var rows = Math.max(1, +p.minRows || 4);
    function isEmpty(el) { return !el.textContent.replace(/\u00a0/g, ' ').trim() && !el.querySelector('ul,ol,h1,h2,h3,h4,h5,h6'); }
    /* il valore che arriva dai dati: si scrive nel campo solo se è diverso da ciò che il campo contiene già, così il cursore resta dov'è */
    /* senza value il campo tiene ciò che si è scritto (anche dopo un giro in sola lettura); con value, un valore uguale a uno che il campo ha mandato da poco
       è l'eco del genitore (anche in ritardo) e non riscrive il campo; un valore nuovo lo riscrive col cursore al suo posto */
    React.useLayoutEffect(function () {
      var el = ref.current; if (!el || p.readOnly) return;
      var want = !ctrl && last.current !== null ? last.current : richTextClean(src), now = Date.now(), has = richTextClean(el.innerHTML);
      if (ctrl && hist.current.i >= 0 && want !== has && sent.current.some(function (x) { return x.h === want && now - x.t < 2000; })) return;
      if (has !== want || hist.current.i < 0) {
        if (has !== want) { var sv = document.activeElement === el ? rtSave(el) : null; el.innerHTML = want; if (sv) rtRestore(el, sv); }
        hist.current = { list: [{ h: el.innerHTML, s: null }], i: 0, at: 0, how: '' };
      }
      last.current = want; setHtml(want); setEmpty(isEmpty(el));
    }, [ctrl ? p.value : null, !!p.readOnly]);
    function selIn() { var s = document.getSelection(), el = ref.current; return s && s.rangeCount && el && el.contains(s.getRangeAt(0).commonAncestorContainer) ? s : null; }
    function readFmt() {
      if (!selIn()) return;
      var q = function (c) { try { return document.queryCommandState(c); } catch (e) { return false; } };
      var b = ''; try { b = String(document.queryCommandValue('formatBlock') || ''); } catch (e) { /* niente */ }
      var h = /^h[1-6]$/i.test(b), ul = q('insertUnorderedList'), ol = q('insertOrderedList');
      setFmt({ b: q('bold') && !h, i: q('italic'), ul: ul, ol: ol, h: h, li: ul || ol }); /* un titolo è già grassetto; in un elenco non c'è titolo */
    }
    useEffect(function () {
      if (p.readOnly) return undefined;
      function on() { var s = selIn(); if (!s) return; saved.current = s.getRangeAt(0).cloneRange(); readFmt(); }
      document.addEventListener('selectionchange', on);
      return function () { document.removeEventListener('selectionchange', on); };
    }, [!!p.readOnly]);
    useEffect(function () { if (p.disabled && link !== null) { setLink(null); setBad(false); anchor.current = null; } }, [!!p.disabled]); /* spento, la riga del link si chiude col campo */
    useEffect(function () { if (link !== null && linkRef.current && document.activeElement !== linkRef.current) linkRef.current.focus(); }, [link !== null]);
    /* la storia delle modifiche è del campo: Annulla e Ripeti tornano indietro anche dopo un comando che il browser non sa annullare bene (un elenco) */
    function record(how) {
      var el = ref.current, H = hist.current, now = Date.now(), snap = { h: el.innerHTML, s: rtSave(el) };
      if (H.i >= 0 && H.list[H.i].h === snap.h) { H.list[H.i].s = snap.s; return; }
      if (how === 'type' && H.how === 'type' && now - H.at < 1000 && H.i > 0 && H.i === H.list.length - 1) H.list[H.i] = snap;
      else { H.list = H.list.slice(0, H.i + 1); H.list.push(snap); if (H.list.length > 100) H.list.shift(); H.i = H.list.length - 1; }
      H.at = now; H.how = how;
    }
    function emit(how) {
      var el = ref.current; if (!el) return;
      if (how !== 'hist' && hist.current.i >= 0) record(how || 'edit');
      setEmpty(isEmpty(el));
      var x = richTextClean(el.innerHTML);
      if (x === last.current) return;
      last.current = x; setHtml(x);
      var now = Date.now(); sent.current = sent.current.filter(function (y) { return now - y.t < 2000; }).concat([{ h: x, t: now }]);
      if (p.onChange) p.onChange(x, richTextPlain(x));
    }
    function step(d) {
      var el = ref.current, H = hist.current, to = H.i + d;
      if (p.disabled || !el || to < 0 || to >= H.list.length) return;
      H.i = to; H.how = ''; el.innerHTML = H.list[to].h;
      if (document.activeElement !== el) el.focus({ preventScroll: true });
      if (H.list[to].s) rtRestore(el, H.list[to].s); else { var r = document.createRange(); r.selectNodeContents(el); r.collapse(false); var s = document.getSelection(); s.removeAllRanges(); s.addRange(r); }
      emit('hist'); readFmt();
    }
    useEffect(function () {
      var el = ref.current; if (!el || p.readOnly) return undefined;
      function bi(e) {
        if (busy.current) return;
        if (e.inputType === 'historyUndo' || e.inputType === 'historyRedo') { e.preventDefault(); step(e.inputType === 'historyUndo' ? -1 : 1); }
        else if (/^format(Underline|StrikeThrough|Superscript|Subscript|FontColor|FontName|BackColor|Justify|Indent|Outdent|Set)/.test(e.inputType || '')) e.preventDefault(); /* una forma che il campo non tiene non si mostra (menu Formato, scorciatoie del browser) */
      }
      el.addEventListener('beforeinput', bi);
      return function () { el.removeEventListener('beforeinput', bi); };
    });
    /* il fuoco torna al testo con la scelta di prima (un clic o un Invio sulla barra la lascerebbe sul pulsante) */
    function back() {
      var el = ref.current; if (!el) return;
      var had = selIn();
      if (document.activeElement !== el) el.focus({ preventScroll: true });
      if (!had && saved.current) { var s = document.getSelection(); s.removeAllRanges(); s.addRange(saved.current); }
    }
    function cmd(c, a) {
      if (p.disabled) return;
      if (c === 'undo' || c === 'redo') { back(); step(c === 'undo' ? -1 : 1); return; }
      back();
      var blk = ''; try { blk = String(document.queryCommandValue('formatBlock') || ''); } catch (e) { /* niente */ }
      if (c === 'bold' && /^h[1-6]$/i.test(blk)) return;
      if (c === 'formatBlock' && (document.queryCommandState('insertUnorderedList') || document.queryCommandState('insertOrderedList'))) return;
      var el = ref.current, before = rtSave(el), list = /List$/.test(c);
      try { document.execCommand('styleWithCSS', false, false); document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) { /* niente */ }
      run(c, a);
      var after = list ? before : rtSave(el); /* Chrome porta il cursore all'inizio della riga dopo un elenco */
      if (rtFix(el) || list) rtRestore(el, after);
      emit('cmd'); readFmt();
    }
    /* un comando del browser manda il suo input mentre lavora: la storia prende solo la forma finale */
    function run(c, a) { busy.current = true; try { return document.execCommand(c, false, a == null ? null : a); } finally { busy.current = false; } }
    function anchorOf(r) { var n = r && r.commonAncestorContainer; while (n && n !== ref.current) { if (n.nodeType === 1 && name1(n) === 'A') return n; n = n.parentNode; } return null; }
    function name1(n) { return String(n.nodeName).toUpperCase(); }
    function openLink() {
      if (p.disabled) return;
      if (link !== null) { if (linkRef.current) linkRef.current.focus(); return; }
      var s = selIn(); if (s) saved.current = s.getRangeAt(0).cloneRange();
      var a = anchorOf(saved.current); anchor.current = a;
      setLink(a ? a.getAttribute('href') || '' : '');
    }
    function closeLink() { setLink(null); setBad(false); anchor.current = null; back(); }
    function applyLink(v) {
      if (p.disabled) return;
      var u = String(v || '').trim(), a = anchor.current, href = '';
      if (u) {
        /* javascript:, data:, tel: e un indirizzo con uno spazio non diventano un link: la riga resta aperta e dice perché; zeiras.com:8080 e localhost:3000 sì */
        var scheme = /^[a-z][a-z0-9+.\-]*:/i.test(u) && !/^(https?:\/\/|mailto:)/i.test(u) && !/^(localhost|([a-z0-9-]+\.)+[a-z]{2,}):\d+(\/|$)/i.test(u);
        href = scheme ? '' : /^(https?:\/\/|mailto:)/i.test(u) ? u : /^[^\s@\/]+@[^\s@\/]+\.[^\s@\/]+$/.test(u) ? 'mailto:' + u : 'https://' + u.replace(/^\/+/, '');
        if (!rtHref(href)) { setBad(true); if (linkRef.current) linkRef.current.focus(); return; }
      }
      setLink(null); setBad(false); anchor.current = null; back();
      var s = document.getSelection();
      if (a && ref.current.contains(a)) { var r = document.createRange(); r.selectNodeContents(a); s.removeAllRanges(); s.addRange(r); }
      if (!u) { if (a) run('unlink'); emit('cmd'); return; }
      if (s.isCollapsed) run('insertHTML', '<a href="' + rtEsc(href) + '">' + rtEsc(u) + '</a>');
      else run('createLink', href);
      emit('cmd');
    }
    function insertPlain(t) { if (t) { run('insertText', t.replace(/\r\n?/g, '\n')); var el = ref.current, sv = rtSave(el); if (rtFix(el)) rtRestore(el, sv); } emit('cmd'); }
    function onInput(e) {
      if (busy.current) return;
      var t = (e.nativeEvent && e.nativeEvent.inputType) || '', el = ref.current;
      if (!(e.nativeEvent && e.nativeEvent.isComposing)) { var sv = rtSave(el); if (rtFix(el)) rtRestore(el, sv); }
      emit(/^(insertText|insertCompositionText|deleteContentBackward|deleteContentForward)$/.test(t) ? 'type' : 'edit');
    }
    function onKeyDown(e) {
      var mod = (RT_MAC ? e.metaKey : e.ctrlKey) && !e.altKey, k = String(e.key || '').toLowerCase();
      if (!mod) return;
      if (!/^[a-z]$/.test(k) && /^Key[A-Z]$/.test(e.code || '')) k = e.code.charAt(3).toLowerCase(); /* il carattere del tasto (su QWERTZ e Dvorak Ctrl+Y e Ctrl+C restano loro); con un alfabeto non latino il tasto fisico, come fa il browser */
      var is = function (ch) { return k === ch; };
      if (is('b') && !e.shiftKey) { e.preventDefault(); cmd('bold'); }
      else if (is('i') && !e.shiftKey) { e.preventDefault(); cmd('italic'); }
      else if (is('k') && !e.shiftKey) { e.preventDefault(); openLink(); }
      else if (is('z')) { e.preventDefault(); step(e.shiftKey ? 1 : -1); }
      else if (is('y') && !e.shiftKey) { e.preventDefault(); step(1); }
      else if (is('u') && !e.shiftKey) { e.preventDefault(); } /* il sottolineato non è nella forma del campo */
    }
    function onPaste(e) {
      e.preventDefault();
      var d = e.clipboardData || window.clipboardData;
      insertPlain(d ? d.getData('text/plain') || d.getData('Text') : '');
    }
    function onDrop(e) {
      if (inside.current) return; /* un pezzo del testo spostato dentro il campo si sposta com'è */
      e.preventDefault();
      var t = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
      if (!t) return;
      var r = null;
      if (document.caretRangeFromPoint) r = document.caretRangeFromPoint(e.clientX, e.clientY);
      else if (document.caretPositionFromPoint) { var cp = document.caretPositionFromPoint(e.clientX, e.clientY); if (cp) { r = document.createRange(); r.setStart(cp.offsetNode, cp.offset); r.collapse(true); } }
      ref.current.focus({ preventScroll: true });
      if (r && ref.current.contains(r.startContainer)) { var s = document.getSelection(); s.removeAllRanges(); s.addRange(r); }
      insertPlain(t);
    }
    /* il separatore resta in fondo alla riga quando Annulla e Ripeti vanno a capo: lì non si vede (richiesta 570). visibility e non display: la barra tiene la stessa disposizione */
    React.useLayoutEffect(function () {
      var bar = barRef.current, win = bar && bar.ownerDocument.defaultView;
      if (!bar) return undefined;
      var segna = function () { var s = bar.querySelector('.zr-rte-sep'); s.toggleAttribute('data-line-end', s.nextElementSibling.offsetTop > s.previousElementSibling.offsetTop + 1); };
      segna();
      var ro = win && win.ResizeObserver ? new win.ResizeObserver(segna) : null;
      if (ro) [bar].concat(Array.prototype.slice.call(bar.children)).forEach(function (el) { ro.observe(el); }); /* anche i pulsanti: un testo o un font che cambia li allarga senza cambiare la barra */
      return function () { if (ro) ro.disconnect(); };
    }, [!!p.readOnly]);
    var label = p.label, named = label || p['aria-label'];
    var desc = p.error || p.hint ? id + '-d' : undefined;
    var msg = p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
      : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null;
    var head = label ? h('div', { id: id + '-l', className: 'zr-field-label', onClick: p.readOnly ? undefined : function () { back(); } }, label,
      p.required && !p.readOnly ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null;
    if (p.readOnly) {
      var shown = ctrl || last.current === null ? richTextClean(src) : last.current;
      return h('div', { className: cx('zr-field', 'zr-rte', 'is-readonly', p.className) }, head,
        p.name ? h('input', { type: 'hidden', name: p.name, value: shown }) : null,
        h('div', { id: id, className: 'zr-rte-text zr-rte-read', role: 'group', 'aria-labelledby': label ? id + '-l' : undefined, 'aria-label': label ? undefined : p['aria-label'], 'aria-describedby': describedBy(desc, p),
          dangerouslySetInnerHTML: { __html: rtOut(shown) } }), msg);
    }
    var key = RT_MAC ? '⌘' : L.ctrl + '+', shift = RT_MAC ? '⇧' : L.shift + '+';
    var aria = function (ch, sh) { return (RT_MAC ? 'Meta+' : 'Control+') + (sh ? 'Shift+' : '') + ch; };
    var btns = [
      { k: 'b', label: L.bold, on: fmt.b, off: fmt.h, run: function () { cmd('bold'); }, kids: h('b', { 'aria-hidden': true }, L.bold.charAt(0).toUpperCase()), keys: key + 'B', aria: aria('B') },
      { k: 'i', label: L.italic, on: fmt.i, run: function () { cmd('italic'); }, kids: h('i', { 'aria-hidden': true }, L.italic.charAt(0).toUpperCase()), keys: key + 'I', aria: aria('I') },
      { k: 'h', label: L.heading, on: fmt.h, off: fmt.li, run: function () { cmd('formatBlock', fmt.h ? 'p' : 'h3'); }, text: true },
      { k: 'ul', label: L.bulleted, on: fmt.ul, run: function () { cmd('insertUnorderedList'); }, kids: h(Icon, { name: 'list', size: 16 }) },
      { k: 'ol', label: L.numbered, on: fmt.ol, run: function () { cmd('insertOrderedList'); }, kids: h('span', { 'aria-hidden': true, className: 'zr-rte-num' }, '1.') },
      { k: 'a', label: L.link, expanded: link !== null, run: function () { if (link !== null) closeLink(); else openLink(); }, kids: h(Icon, { name: 'link', size: 16 }), keys: key + 'K', aria: aria('K') },
      { sep: true },
      { k: 'u', label: L.undo, run: function () { cmd('undo'); }, kids: h('span', { 'aria-hidden': true, className: 'zr-rte-glyph' }, '\u21B6'), keys: key + 'Z', aria: aria('Z') },
      { k: 'r', label: L.redo, run: function () { cmd('redo'); }, kids: h('span', { 'aria-hidden': true, className: 'zr-rte-glyph' }, '\u21B7'), keys: key + shift + 'Z', aria: aria('Z', true) }
    ];
    var n = 0;
    function barKey(e) {
      var all = Array.prototype.slice.call(barRef.current.querySelectorAll('.zr-rte-btn')), i = all.indexOf(document.activeElement);
      if (i < 0) return;
      var to = e.key === 'ArrowRight' ? (i + 1) % all.length : e.key === 'ArrowLeft' ? (i + all.length - 1) % all.length : e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : -1;
      if (to < 0) return;
      e.preventDefault(); setTab(to); all[to].focus();
    }
    /* Annulla e Ripeti, gli ultimi due, stanno insieme anche quando la barra va a capo (richiesta 565) */
    function pair(all) { return all.slice(0, -2).concat(h('span', { key: 'ur', className: 'zr-rte-pair' }, all.slice(-2))); }
    var bar = h('div', { ref: barRef, className: 'zr-rte-bar', role: 'toolbar', 'aria-label': L.toolbar + (named ? ': ' + named : ''), 'aria-controls': id, onKeyDown: barKey },
      pair(btns.map(function (b, i) {
        if (b.sep) return h('span', { key: 'sep', className: 'zr-rte-sep', 'aria-hidden': true });
        var at = n++;
        return h('button', { key: b.k, type: 'button', className: cx('zr-rte-btn', b.text && 'is-text', b.on && 'is-on'), tabIndex: at === tab ? 0 : -1, disabled: p.disabled,
          'aria-label': b.text ? undefined : b.label, 'aria-pressed': 'on' in b ? !!b.on : undefined, 'aria-expanded': 'expanded' in b ? b.expanded : undefined,
          'aria-controls': 'expanded' in b && b.expanded ? id + '-link' : undefined, 'aria-keyshortcuts': b.aria, title: b.label + (b.keys ? ' (' + b.keys + ')' : ''),
          'aria-disabled': b.off ? true : undefined, onMouseDown: function (e) { e.preventDefault(); }, onFocus: function () { setTab(at); }, onClick: b.off ? undefined : b.run }, b.text ? b.label : b.kids);
      })));
    var linkRow = link === null || p.disabled ? null : h('div', { id: id + '-link', className: cx('zr-rte-link', bad && 'is-error'), onKeyDown: function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeLink(); } } },
      h('div', { className: 'zr-input' }, h('input', { ref: linkRef, type: 'text', inputMode: 'url', autoComplete: 'off', spellCheck: false, 'aria-label': L.address, placeholder: 'https://', value: link,
        'aria-invalid': bad || undefined, 'aria-describedby': bad ? id + '-link-e' : undefined,
        onChange: function (e) { setLink(e.target.value); setBad(false); },
        onKeyDown: function (e) { if (e.key === 'Enter') { e.preventDefault(); applyLink(link); } } })),
      h(Button, { size: 'sm', onClick: function () { applyLink(link); } }, L.apply),
      anchor.current ? h(Button, { size: 'sm', variant: 'ghost', onClick: function () { applyLink(''); } }, L.unlink) : null,
      h(Button, { size: 'sm', variant: 'ghost', onClick: closeLink }, L.close),
      bad ? h('p', { id: id + '-link-e', className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), L.invalid) : null);
    var text = h('div', { ref: ref, id: id, className: cx('zr-rte-text', empty && 'is-empty'), contentEditable: p.disabled ? 'false' : 'true', suppressContentEditableWarning: true,
      role: 'textbox', 'aria-multiline': true, 'aria-labelledby': label ? id + '-l' : undefined, 'aria-label': label ? undefined : p['aria-label'], 'aria-describedby': describedBy(desc, p),
      'aria-invalid': !!p.error || undefined, 'aria-required': p.required || undefined, 'aria-disabled': p.disabled || undefined, 'aria-placeholder': p.placeholder || undefined,
      'data-placeholder': p.placeholder || undefined, spellCheck: true, style: { '--zr-rte-rows': String(rows) },
      onInput: onInput, onPaste: onPaste, onDrop: onDrop, onKeyDown: onKeyDown,
      onDragStart: function () { inside.current = true; }, onDragEnd: function () { inside.current = false; },
      onFocus: function () { setFocus(true); try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) { /* niente */ } }, onBlur: function () { setFocus(false); } });
    return h('div', { className: cx('zr-field', 'zr-rte', p.error && 'is-error', p.disabled && 'is-disabled', p.className) }, head,
      h('div', { className: cx('zr-rte-box', focus && 'is-focus') }, bar, linkRow, text),
      p.name && !p.disabled ? h('input', { type: 'hidden', name: p.name, value: html }) : null, msg); /* come un campo spento, il valore non parte col form */
  }

export { RichTextField };
