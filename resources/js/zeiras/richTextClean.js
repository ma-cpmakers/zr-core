// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È richTextClean di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { RT_BLOCKS, RT_DROP, RT_PARA, RT_TAG, RT_WRAP, rtEsc, rtHref } from './interni/rtEsc';

  function richTextClean(src) {
    if (src == null || src === '') return '';
    var s = String(src);
    if (!RT_TAG.test(s)) {
      var rows = s.replace(/\r\n?/g, '\n').split('\n');
      return rows.join('').trim() ? rows.map(function (r) { return '<p>' + (r.trim() ? rtEsc(r) : '<br>') + '</p>'; }).join('') : '';
    }
    if (typeof DOMParser === 'undefined') return '<p>' + rtEsc(s.replace(/<[^>]*>/g, '')) + '</p>';
    var body = new DOMParser().parseFromString('<!doctype html><body>' + s + '</body>', 'text/html').body;
    var out = [];
    function name(n) { return String(n.nodeName).toUpperCase(); }
    function trimBr(t) { return t.replace(/^(<br>)+|(<br>)+$/g, ''); }
    function filled(t) { return !!t.replace(/<[^>]*>/g, '').replace(/&nbsp;|\u00a0/g, ' ').trim(); }
    /* il contenuto in linea di una fila di nodi: un blocco dentro una riga diventa un a capo. Nessun nodo esce dal documento inerte del DOMParser
       (un'immagine adottata dalla pagina si caricherebbe) */
    function inl(nodes, deep) { /* deep: il livello dell'elenco di cui si legge una voce; un elenco dentro la voce resta un elenco fino al terzo livello (richiesta 604) */
      var parts = [];
      Array.prototype.forEach.call(nodes, function (c) {
        if (c.nodeType === 3) { parts.push(rtEsc(c.nodeValue)); return; }
        if (c.nodeType !== 1) return;
        var t = name(c), x;
        if (RT_DROP.test(t)) return;
        if (t === 'BR') { parts.push('<br>'); return; }
        if (deep && deep < 3 && (t === 'UL' || t === 'OL')) { x = list(c, deep + 1); if (x) parts.push(x); return; }
        x = inl(c.childNodes, RT_PARA.test(t) || RT_WRAP.test(t) ? deep : 0);
        if (t === 'STRONG' || t === 'B') { if (x) parts.push('<strong>' + x + '</strong>'); return; }
        if (t === 'EM' || t === 'I') { if (x) parts.push('<em>' + x + '</em>'); return; }
        if (t === 'A') { var href = rtHref(c.getAttribute('href')); if (x) parts.push(href ? '<a href="' + rtEsc(href) + '">' + x + '</a>' : x); return; }
        if (RT_PARA.test(t) || RT_WRAP.test(t) || t === 'UL' || t === 'OL') { x = trimBr(x); if (x && parts.length && parts[parts.length - 1] !== '<br>') parts.push('<br>'); if (x) parts.push(x, '<br>'); }
        else parts.push(x);
      });
      return parts.join('');
    }
    /* una voce: l'a capo accanto a un elenco interno non serve, l'elenco va già a capo */
    function item(nodes, deep) { return trimBr(inl(nodes, deep).replace(/(<br>)+(?=<[uo]l>)|(<\/[uo]l>)(<br>)+/g, '$2')); }
    function list(c, deep) {
      var items = [], loose = [], tag = name(c).toLowerCase();
      function rest() { if (loose.length) items.push(trimBr(loose.join(''))); loose = []; }
      Array.prototype.forEach.call(c.childNodes, function (li) {
        var t = li.nodeType === 1 ? name(li) : '', x;
        if (t === 'LI') { rest(); items.push(item(li.childNodes, deep)); }
        else if (t === 'UL' || t === 'OL') { /* un elenco scritto fra le voci è della voce che lo precede */
          rest(); items = items.filter(filled); x = deep < 3 && items.length ? list(li, deep + 1) : '';
          if (x) items[items.length - 1] += x; else Array.prototype.forEach.call(li.querySelectorAll('li'), function (y) { items.push(trimBr(inl(y.childNodes))); });
        } else if (li.nodeType === 3 || (t && !RT_DROP.test(t))) loose.push(inl([li]));
      });
      rest(); items = items.filter(filled);
      return items.length ? '<' + tag + '>' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</' + tag + '>' : '';
    }
    function para(tag, x) { x = trimBr(x); if (filled(x)) out.push('<' + tag + '>' + x + '</' + tag + '>'); else if (tag === 'p') out.push('<p><br></p>'); }
    function blocks(n) {
      var line = [];
      function flush() { var t = trimBr(line.join('')); line = []; if (filled(t)) out.push('<p>' + t + '</p>'); }
      Array.prototype.forEach.call(n.childNodes, function (c) {
        if (c.nodeType === 3) { line.push(rtEsc(c.nodeValue)); return; }
        if (c.nodeType !== 1) return;
        var t = name(c);
        if (RT_DROP.test(t)) return;
        if (t === 'UL' || t === 'OL') {
          flush();
          var x = list(c, 1); if (x) out.push(x);
          return;
        }
        if (RT_WRAP.test(t) || (RT_PARA.test(t) && c.querySelector(RT_BLOCKS))) { flush(); blocks(c); return; }
        if (RT_PARA.test(t)) { flush(); para(/^H[1-6]$/.test(t) ? 'h3' : 'p', inl(c.childNodes)); return; }
        line.push(inl([c]));
      });
      flush();
    }
    blocks(body);
    while (out.length && out[0] === '<p><br></p>') out.shift();
    while (out.length && out[out.length - 1] === '<p><br></p>') out.pop();
    var html = out.join('');
    return filled(html) ? html : '';
  }

export { richTextClean };
