// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 2 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { RICH_TEXT_LABELS } from '../RICH_TEXT_LABELS';
import { richTextClean } from '../richTextClean';

  var RICH_TEXT_TEXTS = { it: RICH_TEXT_LABELS, /* nella lingua dell'app, da LabelsProvider o dalla pagina, come InlineEdit; labels vince */
    en: { toolbar: 'Formatting', bold: 'Bold', italic: 'Italic', heading: 'Heading', bulleted: 'Bulleted list', numbered: 'Numbered list',
      link: 'Link', undo: 'Undo the last change', redo: 'Redo the change', address: 'Link address', apply: 'Apply', unlink: 'Remove the link', close: 'Close', invalid: 'Address not valid: type a web address (https://…) or an email.', ctrl: 'Ctrl', shift: 'Shift' },
    es: { toolbar: 'Formato', bold: 'Negrita', italic: 'Cursiva', heading: 'Título', bulleted: 'Lista con viñetas', numbered: 'Lista numerada',
      link: 'Enlace', undo: 'Deshacer el último cambio', redo: 'Rehacer el cambio', address: 'Dirección del enlace', apply: 'Aplicar', unlink: 'Quitar el enlace', close: 'Cerrar', invalid: 'Dirección no válida: escribe una dirección web (https://…) o un correo.', ctrl: 'Ctrl', shift: 'Mayús' } };
  /* il testo semplice di un contenuto (per un conteggio, per un messaggio che parte come testo): un a capo fra i blocchi */
  function richTextPlain(html) {
    var x = richTextClean(html);
    /* un link porta il suo indirizzo fra parentesi (se il testo non è già l'indirizzo), un elenco i suoi segni: «-» e «1.» */
    x = x.replace(/<a href="([^"]*)">([\s\S]*?)<\/a>/g, function (m, href, t) { var a = href.replace(/^mailto:/i, ''), v = t.replace(/<[^>]*>/g, '').trim(); return t + (v === a || v === href ? '' : ' (' + a + ')'); });
    var open = []; /* gli elenchi aperti: il segno della voce, e due spazi per ogni livello */
    x = x.replace(/<(\/?)(ul|ol|li)>/g, function (m, end, t, at, all) {
      if (t !== 'li') { if (end) { open.pop(); return ''; } open.push({ ol: t === 'ol', n: 0 }); return open.length > 1 ? '\n' : ''; }
      if (end) return /<\/[uo]l>$/.test(all.slice(at - 5, at)) ? '' : '\n';
      var l = open[open.length - 1] || {}; l.n += 1;
      return '  '.repeat(Math.max(0, open.length - 1)) + (l.ol ? l.n + '. ' : '- ');
    });
    return x.replace(/<br>/g, '\n').replace(/<\/(p|h3)>/g, '\n').replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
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

export { RICH_TEXT_TEXTS, RT_MAC, richTextPlain, rtFix, rtOut, rtRestore, rtSave };
