// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È TreeTable di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { useId } from './AppShell';
import { useEffect } from './interni/useEffect';
import { fmtNum } from './interni/fmtNum';
import { Field } from './Field';
import { InlineEdit } from './InlineEdit';
import { useCompLabels } from './interni/useCompLabels';
import { EmptyState } from './EmptyState';
import { AnnunciDT, BarraFiltri, FiltriAttivi, FiltroFoglio, confrontaDT, filtroAttivo, giornoDT, nomeColonna, opzioniFiltro, passaFiltro } from './interni/testiFiltro';
import { testiFiltro } from './interni/testiDelFiltro';
import { DATATABLE_TEXTS } from './interni/DATATABLE_TEXTS';
import { FiltroImbuto, fuoriDallaRiga } from './interni/ROW_CONTROLS';
import { TREETABLE_LABELS } from './TREETABLE_LABELS';
import { breakMoney } from './interni/breakMoney';
import { Menu } from './Menu';
import '../../css/zeiras/TreeTable.css';
import '../../css/zeiras/DataTable.css';

  var TREETABLE_TEXTS = { it: TREETABLE_LABELS }; /* le altre lingue le dà l'app: LabelsProvider texts.TreeTable o labels, come la DataTable (richiesta 398); senza, l'italiano */
  var TT_FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]';
  function ttFill(t, o) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  /* le righe piatte in albero (come `alberi` di zr-project): una radice per ogni riga senza padre o col padre che non c'è, i figli nell'ordine dell'elenco, e una riga sta in un posto solo anche se i dati hanno un giro */
  function ttBuild(rows, pk) {
    var by = {}, under = {}, seen = {}, roots = [], all = [];
    rows.forEach(function (r) { by[String(r.id)] = r; });
    rows.forEach(function (r) { var q = r[pk], k = q == null || q === '' || String(q) === String(r.id) || !by[String(q)] ? '' : String(q); if (k) (under[k] = under[k] || []).push(r); });
    function node(r, level, parent) {
      var n = { row: r, id: String(r.id), level: level, parent: parent, kids: [] }; seen[n.id] = n; all.push(n);
      (under[n.id] || []).forEach(function (c) { if (!seen[String(c.id)]) n.kids.push(node(c, level + 1, n)); });
      return n;
    }
    rows.forEach(function (r) { var q = r[pk]; if ((q == null || q === '' || String(q) === String(r.id) || !by[String(q)]) && !seen[String(r.id)]) roots.push(node(r, 1, null)); });
    rows.forEach(function (r) { if (!seen[String(r.id)]) roots.push(node(r, 1, null)); }); /* un giro non ha radice: le sue righe partono da dove l'elenco le mette */
    return { roots: roots, all: all, by: seen };
  }
  /* le righe che si vedono, in ordine di lettura: i rami chiusi non danno le loro figlie; con `maxLevel` le righe più in basso non ci sono e l'ultimo livello non è un ramo */
  function ttFlat(roots, isOpen, maxLevel, kidsOf) { /* kidsOf: i figli della vista, ordinati o filtrati (richiesta 651); senza, quelli dei dati */
    var out = [];
    (function walk(list) {
      list.forEach(function (n, i) {
        var ks = kidsOf ? kidsOf[n.id] || [] : n.kids, br = ks.length > 0 && (!maxLevel || n.level < maxLevel), op = br && isOpen(n.id);
        out.push({ n: n, pos: i + 1, size: list.length, branch: br, open: op });
        if (op) walk(ks);
      });
    })(roots);
    return out;
  }
  function TreeTable(p) {
    var L = useCompLabels(TREETABLE_TEXTS, p.labels, 'TreeTable'), tid = useId('tt');
    var cols = p.columns || [], rows = p.rows || [], pk = p.parentKey || 'parentId', canEdit = typeof p.onEdit === 'function', canMv = typeof p.onMove === 'function', off = canMv ? 1 : 0, ncell = cols.length + off;
    var body = useRef(null), want = useRef(null), dragRef = useRef(null), skipClick = useRef(false), lastCol = useRef(null), alive = useRef(true);
    useEffect(function () { alive.current = true; return function () { alive.current = false; }; }, []);
    var tree = React.useMemo(function () { return ttBuild(rows, pk); }, [rows, pk]), by = tree.by;
    var treeIx = Math.max(0, p.treeColumn ? cols.map(function (c) { return c.key; }).indexOf(p.treeColumn) : 0);
    function nameOf(row) { var n = p.rowName ? p.rowName(row) : cols[treeIx] ? row[cols[treeIx].key] : null; return n == null || n === '' ? String(row.id) : String(n); }
    /* rami aperti: dalla pagina (expanded, gli id) o da sé; senza niente di detto, tutti aperti, e una riga nuova sta aperta anche lei */
    var ex = useState(function () { var d = p.defaultExpanded, on = {}; if (Array.isArray(d)) { d.forEach(function (x) { on[String(x)] = true; }); return { all: false, on: on, off: {} }; } return { all: true, on: {}, off: {} }; });
    var ctrl = Array.isArray(p.expanded), ctrlOn = {}; if (ctrl) p.expanded.forEach(function (x) { ctrlOn[String(x)] = true; });
    function openIn(st, id) { return st.all ? !st.off[id] : !!st.on[id]; }
    function isOpen(id) { return ctrl ? !!ctrlOn[id] : openIn(ex[0], id); }
    function setOpen(id, v) {
      var cur = ctrl ? { all: false, on: ctrlOn, off: {} } : ex[0], nx = { all: cur.all, on: Object.assign({}, cur.on), off: Object.assign({}, cur.off) };
      if (nx.all) { if (v) delete nx.off[id]; else nx.off[id] = true; } else if (v) nx.on[id] = true; else delete nx.on[id];
      if (!ctrl) ex[1](nx);
      if (p.onExpandedChange) p.onExpandedChange(tree.all.filter(function (n) { return n.kids.length && openIn(nx, n.id); }).map(function (n) { return n.row.id; }));
    }
    /* ordine e filtri per colonna come la DataTable (richiesta 651): una colonna si ordina con sortable: true e si filtra con filter; senza, il TreeTable è come prima.
       Con sort/onSort o filters/onFilter li tiene la pagina e le righe arrivano già ordinate o filtrate; senza, l'ordine sta dentro ogni ramo e un ramo resta se lui o un discendente passa */
    var LD = testiFiltro(useCompLabels(DATATABLE_TEXTS, p.labels, 'DataTable')), loc = p.locale, nf = null;
    if (loc) try { nf = new Intl.NumberFormat(loc); } catch (e) { loc = null; }
    var num = nf ? function (v) { return nf.format(v); } : fmtNum, tbl = useRef(null);
    var so = useState(p.defaultSort || null), sortOwn = p.sort !== undefined, sort = sortOwn ? p.sort : so[0];
    function setSort(v) { if (!sortOwn) so[1](v); if (p.onSort) p.onSort(v); }
    var fo = useState(p.defaultFilters || {}), filtersOwn = p.filters !== undefined, filters = (filtersOwn ? p.filters : fo[0]) || {};
    var fRef = useRef(filters), fx = useState(null), fOpen = fx[0], tagsRef = useRef(null), dopoTag = useRef(-1); fRef.current = filters;
    function setFilters(v) { dopoTag.current = -1; fRef.current = v; if (!filtersOwn) fo[1](v); if (p.onFilter) p.onFilter(v); }
    function unFiltro(k, v) { var n = Object.assign({}, fRef.current); if (v) n[k] = v; else delete n[k]; setFilters(n); }
    function ordina(c) { return c.sortable === true; }
    var sortCols = cols.filter(ordina), fCols = cols.filter(function (c) { return c.filter; }), fAct = fCols.filter(function (c) { return filtroAttivo(filters[c.key]); }), oggi = giornoDT(new Date());
    var inOrdine = !!sort && !sortOwn, filtrata = !filtersOwn && fAct.length > 0, fermo = !!sort || fAct.length > 0, sigF = JSON.stringify(filters); /* fermo: l'ordine dei dati non è quello che si vede, e la riga non si sposta (S3) */
    var kidsV = null, rootsV = tree.roots, nPassa = rows.length;
    if (inOrdine || filtrata) {
      var sc = inOrdine ? cols.find(function (x) { return x.key === sort.key; }) : null, cmp = inOrdine ? confrontaDT((sc && sc.sortValue) || function (r) { return r[sort.key]; }, sort.dir, loc) : null;
      var passa = function (n) { return fAct.every(function (c) { return passaFiltro(c, filters[c.key], n.row, oggi, loc); }); };
      kidsV = {}; nPassa = 0;
      var vista = function (list) {
        var out = list.filter(function (n) { var k = vista(n.kids), ok = !filtrata || passa(n); kidsV[n.id] = k; if (ok) nPassa++; return ok || k.length > 0; });
        return cmp ? out.sort(function (a, b) { return cmp(a.row, b.row); }) : out;
      };
      rootsV = vista(tree.roots);
    }
    /* con un filtro i rami che portano a una riga trovata si vedono aperti; chiuderne uno vale finché il filtro resta quello, e expanded non cambia */
    var sigA = JSON.stringify(fAct.map(function (c) { return [c.key, filters[c.key]]; })), fz = useState({ sig: '', off: {} }), chiusiF = filtrata && fz[0].sig === sigA ? fz[0].off : {};
    useEffect(function () { if (!filtrata && fz[0].sig) fz[1]({ sig: '', off: {} }); }, [filtrata]); /* tolto il filtro le chiusure si dimenticano */
    function apertoV(id) { return filtrata ? !chiusiF[id] : isOpen(id); }
    function apri(id, v) { if (!filtrata) { setOpen(id, v); return; } var o = Object.assign({}, chiusiF); if (v) delete o[id]; else o[id] = true; fz[1]({ sig: sigA, off: o }); }
    var vis = ttFlat(rootsV, apertoV, p.maxLevel, kidsV), pos = {}; vis.forEach(function (v, i) { pos[v.n.id] = i; });
    /* la fermata del Tab: una sola, la riga o la cella dove il fuoco è stato per ultimo (la riga che non c'è più lascia la prima) */
    var ts = useState(null), stop = ts[0], stopId = stop && pos[stop.id] != null ? stop.id : vis.length ? vis[0].n.id : null, stopCol = stop && stop.id === stopId && stop.col != null && stop.col < ncell ? stop.col : null;
    function tabIx(id, ci) { return id === stopId && stopCol === ci ? 0 : -1; }
    var es = useState(null), edit = es[0], rk = useState({}), remount = rk[0], dg = useState(null), drag = dg[0], mn = useState(null), menu = mn[0], ms = useState(''), msg = ms[0];
    function say(t) { ms[1](''); setTimeout(function () { if (alive.current) ms[1](t); }, 60); } /* si svuota e si riscrive: anche lo stesso testo di prima si annuncia */
    function rowEl(id) { var rs = body.current ? body.current.rows : []; for (var i = 0; i < rs.length; i++) if (rs[i].getAttribute('data-tt') === id) return rs[i]; return null; }
    function cellEl(id, ci) { var tr = rowEl(id); return tr ? (ci == null ? tr : tr.cells[ci] || tr) : null; }
    function focusAt(id, ci) { var el = cellEl(id, ci); if (el) el.focus(); }
    function go(i, ci) { if (i >= 0 && i < vis.length) focusAt(vis[i].n.id, ci); }
    /* niente dentro le celle è una fermata del Tab (un pulsante, un link, un campo che non si scrive): ci si arriva con Invio sulla cella; il campo che si sta scrivendo resta com'è */
    function stops() { var b = body.current; if (!b) return; [].forEach.call(b.querySelectorAll(TT_FOCUSABLE), function (el) { if (el.tagName !== 'TR' && el.tagName !== 'TD' && el.getAttribute('tabindex') !== '-1' && !el.closest('.zr-inline-edit.is-editing')) el.setAttribute('tabindex', '-1'); }); }
    React.useLayoutEffect(stops);
    useEffect(function () {
      if (!body.current || typeof MutationObserver === 'undefined') return;
      var mo = new MutationObserver(stops); mo.observe(body.current, { childList: true, subtree: true });
      return function () { mo.disconnect(); };
    }, []);
    /* il fuoco che il disegno nuovo ha perso (la riga spostata cambia posto nel DOM) o che deve tornare alla cella dopo la scrittura */
    useEffect(function () {
      var w = want.current; if (!w) return;
      if (!w.wait && Date.now() - w.t > 2000) { want.current = null; return; } /* finché la Promise di onMove non risponde, il fuoco si aspetta */
      var el = cellEl(w.id, w.ci), ae = document.activeElement;
      if (el && (w.force || !ae || ae === document.body)) { want.current = null; el.focus(); }
    });
    useEffect(function () { /* Esc mentre si trascina lascia tutto com'era */
      if (!drag) return;
      function k(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (dragRef.current) dragRef.current.cancelled = true; dg[1](null); } } /* il rilascio che segue non sposta e non apre il menu */
      document.addEventListener('keydown', k, true); return function () { document.removeEventListener('keydown', k, true); };
    }, [!!drag]);
    function isEd(c, row) { return canEdit && !!c.editable && (typeof c.editable !== 'function' || !!c.editable(row)); }
    function startEdit(id, ci) { var c = cols[ci - off]; if (!c) return false; lastCol.current = ci; es[1]({ id: id, key: c.key }); ts[1]({ id: id, col: ci }); return true; }
    function editFromRow(id) { var row = by[id].row, ok = function (ci) { return ci >= off && ci < ncell && isEd(cols[ci - off], row); }, ci = ok(lastCol.current) ? lastCol.current : -1;
      for (var i = off; ci < 0 && i < ncell; i++) if (ok(i)) ci = i;
      if (ci >= 0) startEdit(id, ci); }
    /* dove va una riga: `to` è { parent, index, before } con index fra i figli del nuovo padre senza la riga spostata */
    function moveTo(id, kind) {
      var n = by[id], sibs = n.parent ? n.parent.kids : tree.roots, i = sibs.indexOf(n), np, idx, before;
      if (kind === 'up') { if (i < 1) return { err: L.isFirst }; np = n.parent; idx = i - 1; before = sibs[i - 1]; }
      else if (kind === 'down') { if (i >= sibs.length - 1) return { err: L.isLast }; np = n.parent; idx = i + 1; before = sibs[i + 2] || null; }
      else if (kind === 'in') { if (i < 1) return { err: L.noPrev }; np = sibs[i - 1]; if (p.maxLevel && np.level >= p.maxLevel) return { err: ttFill(L.tooDeep, { max: p.maxLevel }) }; idx = np.kids.length; before = null; }
      else { if (!n.parent) return { err: L.isTop }; np = n.parent.parent; var up = np ? np.kids : tree.roots; idx = up.indexOf(n.parent) + 1; before = up[idx] || null; }
      return { to: { parent: np, index: idx, before: before } };
    }
    function req(to) { return { parentId: to.parent ? to.parent.row.id : null, index: to.index, beforeId: to.before ? to.before.row.id : null }; }
    /* la pagina può dire di no (`canMove` rende false, o il perché): vale per la tastiera, il menu e il trascinamento */
    function veto(id, to) { if (!p.canMove) return null; var r = p.canMove(by[id].row.id, req(to)); return r === false ? L.cantMove : typeof r === 'string' && r ? r : null; }
    function doMove(id, to, ci) {
      var n = by[id], no = veto(id, to);
      if (!no && to.parent && p.maxLevel && to.parent.level >= p.maxLevel) no = ttFill(L.tooDeep, { max: p.maxLevel }); /* oltre maxLevel la riga non si vedrebbe più */
      if (no) { say(no); return false; }
      var shut = !!to.parent && !isOpen(to.parent.id), hide = shut && ctrl && !p.onExpandedChange; /* `expanded` senza onExpandedChange: il ramo che riceve resta chiuso, il fuoco va su di lui */
      if (shut && !hide) setOpen(to.parent.id, true); /* il ramo che riceve si apre: la riga spostata resta in vista */
      var text = ttFill(L.moved, { name: nameOf(n.row), level: to.parent ? to.parent.level + 1 : 1, n: to.index + 1, total: (to.parent ? to.parent.kids : tree.roots).filter(function (k) { return k !== n; }).length + 1 }) + (hide ? ttFill(L.inClosed, { name: nameOf(to.parent.row) }) : '');
      var w = want.current = { id: hide ? to.parent.id : id, ci: hide ? null : ci, t: Date.now() }, r = p.onMove(n.row.id, req(to));
      if (r === false) { want.current = null; say(L.cantMove); return false; } /* scartato dalla pagina: si dice, come per la Promise risolta a false */
      if (r && typeof r.then === 'function') { /* lo spostamento va al server: il fuoco e l'annuncio aspettano la risposta, e un rifiuto si dice */
        w.wait = true;
        r.then(function (ok) { if (!alive.current) return; w.wait = false; w.t = Date.now(); if (ok === false) { if (want.current === w) want.current = null; say(L.cantMove); } else say(text); },
          function (e) { if (!alive.current) return; if (want.current === w) want.current = null; say(e && e.message ? e.message : L.cantMove); });
        return true;
      }
      say(text);
      return true;
    }
    function key(kind) { return { ArrowUp: 'up', ArrowDown: 'down', ArrowRight: 'in', ArrowLeft: 'out' }[kind]; }
    function stepBy(id, kind, ci) { if (fermo) { say(L.moveOff); return; } var m = moveTo(id, kind); if (m.err) say(m.err); else doMove(id, m.to, ci); }
    function openMenu(id, anchor) {
      var items = [['up', L.up, 'chevronUp'], ['down', L.down, 'chevronDown'], ['in', L.indent, 'chevron'], ['out', L.outdent, 'chevronLeft']].map(function (k) {
        var m = moveTo(id, k[0]), why = fermo ? L.moveOff : m.err || (m.to && veto(id, m.to)) || null;
        return { label: k[1], icon: k[2], disabled: !!why, reason: why || undefined, onClick: function () { doMove(id, m.to, 0); } };
      });
      mn[1]({ id: id, anchor: anchor, items: items });
    }
    function onKey(e) {
      var t = e.target, tr = t.closest ? t.closest('tr[data-tt]') : null;
      if (!tr || !body.current || !body.current.contains(tr) || e.nativeEvent.isComposing) return;
      var id = tr.getAttribute('data-tt'), i = pos[id], v = vis[i], k = e.key, own = t === tr || (t.tagName === 'TD' && t.parentNode === tr), ci = t === tr ? null : t.closest('td') ? t.closest('td').cellIndex : null;
      want.current = null;
      if (i == null || t.closest('input, select, textarea, [contenteditable="true"]')) return;
      if (k === 'Escape' && t.closest('.zr-dialog')) return; /* in un Dialog Esc, a menu chiuso, chiude il dialogo e non torna prima alla riga (richiesta 560) */
      if (canMv && e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && key(k)) { e.preventDefault(); stepBy(id, key(k), ci); return; } /* la tastiera dello spostamento, anche dal pulsante «Sposta» */
      if (!own) { if (k === 'Escape' && ci != null) { e.preventDefault(); focusAt(id, ci); } return; } /* Esc da un comando dentro la cella: torna alla cella */
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var done = true;
      if (ci == null) { /* la riga */
        if (k === 'ArrowDown') go(i + 1, null);
        else if (k === 'ArrowUp') go(i - 1, null);
        else if (k === 'Home') go(0, null);
        else if (k === 'End') go(vis.length - 1, null);
        else if (k === 'ArrowRight') { if (v.branch && !v.open) apri(id, true); else if (v.branch) go(i + 1, null); else if (ncell) focusAt(id, 0); }
        else if (k === 'ArrowLeft') { if (v.branch && v.open) apri(id, false); else if (v.n.parent) focusAt(v.n.parent.id, null); }
        else if (k === 'Enter' || k === 'F2') editFromRow(id);
        else if (k === ' ' && p.onSelect) p.onSelect(v.n.row.id);
        else done = false;
      } else { /* la cella */
        if (k === 'ArrowLeft') focusAt(id, ci > 0 ? ci - 1 : null);
        else if (k === 'ArrowRight') { if (ci < ncell - 1) focusAt(id, ci + 1); }
        else if (k === 'ArrowDown') go(i + 1, ci);
        else if (k === 'ArrowUp') go(i - 1, ci);
        else if (k === 'Home') focusAt(id, 0);
        else if (k === 'End') focusAt(id, ncell - 1);
        else if (k === 'Escape') focusAt(id, null);
        else if (k === 'Enter' || k === 'F2' || k === ' ') {
          var inner = (ci - off === treeIx && t.querySelector('.zr-tt-main') || t).querySelector(TT_FOCUSABLE); /* nella cella dell'albero il ramo si apre con le frecce: Invio va al link o al pulsante del nome */
          if (off && ci === 0) openMenu(id, inner);
          else if (k !== ' ' && isEd(cols[ci - off], v.n.row)) startEdit(id, ci);
          else if (k !== ' ' && inner) inner.focus();
          else done = false;
        } else done = false;
      }
      if (done) e.preventDefault();
    }
    function onFocusIn(e) {
      var t = e.target, tr = t.closest ? t.closest('tr[data-tt]') : null; if (!tr || !body.current || !body.current.contains(tr)) return;
      var td = t === tr ? null : t.closest('td'), id = tr.getAttribute('data-tt'), ci = td && td.parentNode === tr ? td.cellIndex : null;
      if (!stop || stop.id !== id || stop.col !== ci) ts[1]({ id: id, col: ci });
    }
    /* il trascinamento: dal pulsante «Sposta» col mouse o col dito; la riga sotto il puntatore, prima (30 % in alto), dopo (30 % in basso) o dentro; mai dentro il proprio ramo */
    function dropTo(id, tid2, where, sib) {
      var n = by[id], t = by[tid2];
      if (where === 'into') return { parent: t, index: t.kids.filter(function (x) { return x !== n; }).length, before: null };
      var open = where === 'after' && !sib && t.kids.length && isOpen(t.id) && (!p.maxLevel || t.level < p.maxLevel), kids = t.kids.filter(function (x) { return x !== n; });
      if (open) return { parent: t, index: 0, before: kids[0] || null }; /* sotto una riga col ramo aperto la riga diventa la sua prima figlia: è lì che si vede la linea */
      var sibs = (t.parent ? t.parent.kids : tree.roots).filter(function (x) { return x !== n; }), j = sibs.indexOf(t);
      return where === 'before' ? { parent: t.parent, index: j, before: t } : { parent: t.parent, index: j + 1, before: sibs[j + 1] || null };
    }
    function inBranch(n, id) { for (var q = n; q; q = q.parent) if (q.id === id) return true; return false; }
    function hit(x, y, id) {
      var els = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
      for (var i = 0; i < els.length; i++) {
        var tr = els[i].closest ? els[i].closest('tr[data-tt]') : null;
        if (!tr || !body.current || !body.current.contains(tr)) continue;
        var tid2 = tr.getAttribute('data-tt'), t = by[tid2]; if (!t || inBranch(t, id)) return null; /* il proprio ramo non è un posto */
        var b = tr.getBoundingClientRect(), f = (y - b.top) / b.height, n = by[id], deep = p.maxLevel && t.level >= p.maxLevel;
        var where = f < 0.3 || (deep && f < 0.5) ? 'before' : f > 0.7 || deep ? 'after' : 'into', to = null, out = 0; /* all'ultimo livello mostrato non c'è «dentro» */
        if (where === 'after' && !(t.kids.length && isOpen(t.id) && !deep)) { /* l'ultima riga di uno o più rami: più a sinistra il puntatore, più in fuori va la riga, come il rientro */
          var tw = tr.querySelector('.zr-tt-tree'), a = t;
          if (tw) {
            var cs = getComputedStyle(tw), step = parseFloat(cs.getPropertyValue('--tt-step')) || 20, base = tw.getBoundingClientRect().left + (parseFloat(cs.paddingLeft) || 0), lv = x < base ? t.level - Math.ceil((base - x) / step) : t.level;
            while (a.level > lv && a.parent) { var ks = a.parent.kids.filter(function (q) { return q !== n; }); if (ks[ks.length - 1] !== a) break; a = a.parent; }
          }
          if (a !== t) { to = dropTo(id, a.id, 'after', true); out = a.level; }
        }
        if (!to) to = dropTo(id, tid2, where);
        if (to.parent === n.parent && to.index === (n.parent ? n.parent.kids : tree.roots).indexOf(n)) return null; /* dove sta già */
        return { id: tid2, where: where, to: to, out: out, ok: !veto(id, to) && !(to.parent && p.maxLevel && to.parent.level >= p.maxLevel) };
      }
      return null;
    }
    function grab(e, id) {
      if (e.button > 0 || !canMv || fermo) return; /* con ordine o filtri il clic apre il menu, che dice perché no */
      e.preventDefault(); e.currentTarget.focus({ preventScroll: true });
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* senza cattura si segue lo stesso */ }
      dragRef.current = { id: id, x0: e.clientX, y0: e.clientY, pid: e.pointerId, started: false, over: null, key: '' };
    }
    function follow(e) {
      var d = dragRef.current; if (!d || e.pointerId !== d.pid) return;
      if (!d.started) { if (Math.abs(e.clientX - d.x0) + Math.abs(e.clientY - d.y0) < 4) return; d.started = true; }
      if (d.cancelled) return;
      var o = hit(e.clientX, e.clientY, d.id), k = o ? o.id + ':' + o.where : '';
      if (k !== d.key || !drag) { d.key = k; d.over = o; dg[1]({ id: d.id, over: o }); }
    }
    function drop() {
      var d = dragRef.current; if (!d) return; dragRef.current = null; dg[1](null);
      if (!d.started) return; /* senza movimento è un clic: apre il menu */
      skipClick.current = true; setTimeout(function () { skipClick.current = false; }, 0);
      if (d.over && !d.cancelled) doMove(d.id, d.over.to, 0); /* se la pagina dice di no, doMove lo annuncia */
    }
    function cancel() { dragRef.current = null; dg[1](null); }
    function cell(v, row, c, ci) {
      var id = v.n.id, name = nameOf(row), raw = c.value ? c.value(row) : row[c.key], view = c.render ? function () { return c.render(row); } : undefined;
      if (isEd(c, row)) {
        var opts = typeof c.options === 'function' ? c.options(row) : c.options, here = !!edit && edit.id === id && edit.key === c.key, ck = id + ':' + c.key, err = c.error ? c.error(row) : null;
        var mine = function (cur) { return cur && cur.id === id && cur.key === c.key ? null : cur; }; /* chiude solo se è ancora questa la cella aperta: una risposta che arriva tardi non chiude quella dove si scrive adesso */
        var ie = h(InlineEdit, { key: 'e' + (remount[ck] || 0), label: (c.label || c.srLabel || c.key) + ' · ' + name, value: raw == null ? '' : String(raw), as: opts ? 'select' : undefined, options: opts, type: c.inputType, maxLength: c.maxLength, multiline: c.multiline,
          placeholder: c.placeholder || '—', validate: c.validate ? function (x) { return c.validate(x, row); } : undefined, required: c.requiredValue, view: view,
          onSave: function (x) { return Promise.resolve(p.onEdit(row.id, c.key, x)).then(function (r) { /* false: la pagina non ha salvato (in sospeso, o il server ha detto un altro valore): il campo riparte dal valore di `rows`, senza «Salvato» */
            if (r === false && alive.current) { rk[1](function (m) { var o = Object.assign({}, m); o[ck] = (o[ck] || 0) + 1; return o; }); es[1](mine); }
            return r; }); }, editing: here,
          onEditingChange: function (on) {
            if (on) { es[1]({ id: id, key: c.key }); return; }
            var td = cellEl(id, ci), had = td && td.contains(document.activeElement); es[1](mine);
            if (had) want.current = { id: id, ci: ci, t: Date.now(), force: true }; /* il fuoco torna alla cella, dove la scrittura è finita */
          } });
        return err ? [ie, h('p', { key: 'm', className: 'zr-field-msg is-error zr-tt-err', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), err)] : ie; /* l'errore che dà la pagina (il server ha rifiutato) sta sotto la cella */
      }
      return c.render ? c.render(row) : raw == null || raw === '' ? null : breakMoney(String(raw));
    }
    var hint = L.hint + (canMv && !fermo ? L.hintMove : '');
    /* tolta un'etichetta il fuoco va alla seguente (o alla precedente), e senza etichette alla riga dove il Tab torna: mai al body (come la DataTable) */
    useEffect(function () {
      var i = dopoTag.current; if (i < 0) return; dopoTag.current = -1;
      var d = tbl.current ? tbl.current.ownerDocument : document, a = d.activeElement;
      if (a && a !== d.body && !(tagsRef.current && tagsRef.current.contains(a))) return;
      var xs = tagsRef.current ? tagsRef.current.querySelectorAll('.zr-label-x') : [], t = xs[Math.min(i, xs.length - 1)] || (stopId && cellEl(stopId, null)); if (t) t.focus();
    }, [fAct.map(function (c) { return c.key; }).join('\u0001')]);
    function opzioniDi(c) { return (c.filter.type || 'values') === 'values' ? opzioniFiltro(c, rows, filters[c.key] && filters[c.key].values, loc) : null; }
    var fs = useState(false), sheet = fs[0], annIn = useRef(null);
    var sortOpts = [{ value: '', label: LD.sortNone }].concat([].concat.apply([], sortCols.map(function (c) { var n = c.label || c.srLabel || ''; return [{ value: c.key + ':asc', label: ttFill(LD.ascending, { col: n }) }, { value: c.key + ':desc', label: ttFill(LD.descending, { col: n }) }]; })));
    function campoOrdine(cls) { return h(Field, { className: cls, label: LD.sortBy, options: sortOpts, value: sort ? sort.key + ':' + sort.dir : '', onChange: function (e) { var v = e.target.value.split(':'); setSort(v[0] ? { key: v[0], dir: v[1] } : null); } }); }
    function testa(c) {
      var active = !!sort && sort.key === c.key, tit = c.label || (c.srLabel ? h('span', { className: 'zr-visually-hidden' }, c.srLabel) : null);
      if (!ordina(c)) return tit;
      return h('button', { type: 'button', className: cx('zr-th-sort', active && 'is-active'), onClick: function () { if (active && sort.dir === 'asc') { setSort(null); say(LD.sortNone); return; } var d = active ? 'asc' : 'desc'; setSort({ key: c.key, dir: d }); say(ttFill(d === 'asc' ? LD.ascending : LD.descending, { col: nomeColonna(c) })); } }, /* desc, asc, poi nessun ordine: con un ordine le righe non si spostano, e si deve poter tornare */
        tit, h(Icon, { name: active ? (sort.dir === 'asc' ? 'chevronUp' : 'chevronDown') : 'sort', size: 14 }));
    }
    var vuotoF = fAct.length > 0 && !vis.length;
    return h('div', { className: cx('zr-table-wrap zr-tt', p.flush && 'is-flush', drag && 'is-dragging', p.className) },
      h('span', { id: tid + '-h', hidden: true }, hint),
      h('div', { className: 'zr-visually-hidden', role: 'status', 'aria-live': 'polite' }, msg),
      fCols.length ? h(BarraFiltri, { L: LD, num: num, n: fAct.length, open: sheet, onOpen: function () { fs[1](true); } }) : sortCols.length && rows.length > 1 ? campoOrdine('zr-table-sortbar') : null, /* sotto i 720 px, dove l'intestazione non si vede */
      fCols.length ? h(FiltroFoglio, { open: sheet, listName: p.listName, L: LD, loc: loc, num: num, opts: opzioniDi, tid: tid, cols: fCols, filters: filters, sort: sheet && sortCols.length ? campoOrdine() : null, count: fAct.length, annRef: annIn,
        onSet: unFiltro, onClose: function () { fs[1](false); }, onClearAll: function () { setFilters({}); } }) : null,
      fCols.length ? h(AnnunciDT, { L: LD, num: num, sig: sigF + '|' + (p.query == null ? '' : String(p.query)), rows: rows, srv: false, own: filtersOwn, n: filtersOwn ? rows.length : nPassa, sheet: sheet, annIn: annIn }) : null,
      fAct.length ? h(FiltriAttivi, { cols: fAct, filters: filters, L: LD, loc: loc, num: num, opts: opzioniDi, tagsRef: tagsRef,
        onRemove: function (k, i) { unFiltro(k, null); dopoTag.current = i; }, onClear: function () { setFilters({}); dopoTag.current = 0; } }) : null,
      h('div', { className: 'zr-table-scroll' },
        h('table', { ref: tbl, className: 'zr-table zr-tt-table', role: 'treegrid', 'aria-label': p.label, 'aria-labelledby': p['aria-labelledby'], 'aria-describedby': tid + '-h', onKeyDown: onKey, onFocus: onFocusIn },
          h('thead', null, h('tr', { role: 'row' },
            off ? h('th', { role: 'columnheader', scope: 'col', className: 'zr-tt-hd' }, h('span', { className: 'zr-visually-hidden' }, L.moveCol)) : null,
            cols.map(function (c) {
              var active = !!sort && sort.key === c.key;
              return h('th', { key: c.key, role: 'columnheader', scope: 'col', className: cx(c.align === 'right' && 'is-right', c.filter && fOpen === c.key && 'is-filtering'), style: c.width || c.minWidth ? { width: c.width, minWidth: c.minWidth } : undefined,
                'aria-sort': active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined, 'aria-label': c.filter ? nomeColonna(c) : undefined },
                c.filter ? h('span', { className: 'zr-th-in' }, testa(c), h(FiltroImbuto, { c: c, f: filters[c.key], L: LD, nome: nomeColonna(c), opts: function () { return opzioniDi(c); }, onOpen: function (o) { fx[1](function (k) { return o ? c.key : k === c.key ? null : k; }); }, onApply: function (v) { unFiltro(c.key, v); } })) : testa(c));
            }))),
          h('tbody', { ref: body }, vis.length ? vis.map(function (v) {
            var n = v.n, id = n.id, row = n.row, name = nameOf(row), ov = drag && drag.over && drag.over.id === id ? drag.over : null, sel = p.selected != null && String(p.selected) === id;
            return h('tr', { key: id, role: 'row', 'data-tt': id, 'aria-level': n.level, 'aria-posinset': v.pos, 'aria-setsize': v.size, 'aria-expanded': v.branch ? v.open : undefined, 'aria-selected': p.onSelect ? sel : undefined,
              tabIndex: tabIx(id, null), className: cx('zr-tt-row', v.branch && 'is-branch', p.strong && p.strong(row) && 'is-strong', sel && 'is-selected', drag && drag.id === id && 'is-moving', ov && (ov.ok ? 'is-drop-' + ov.where : 'is-no-drop'), ov && ov.ok && ov.out && 'is-drop-out'), style: ov && ov.ok && ov.out ? { '--tt-drop': ov.out - 1 } : undefined,
              onClick: p.onSelect ? function (e) { if (!fuoriDallaRiga(e)) p.onSelect(row.id); } : undefined },
              off ? h('td', { role: 'gridcell', className: 'zr-tt-hd', tabIndex: tabIx(id, 0) },
                h('button', { type: 'button', className: 'zr-tt-handle', tabIndex: -1, 'aria-label': ttFill(L.handle, { name: name }), 'aria-haspopup': 'menu', 'aria-expanded': !!menu && menu.id === id,
                  onPointerDown: function (e) { grab(e, id); }, onPointerMove: follow, onPointerUp: drop, onPointerCancel: cancel, onLostPointerCapture: function (e) { var d = dragRef.current; if (d && d.pid === e.pointerId && !d.cancelled) cancel(); }, /* la riga ridisegnata perde la cattura: niente trascinamento appeso */
                  onClick: function (e) { if (skipClick.current) return; openMenu(id, e.currentTarget); } }, h(Icon, { name: 'menu', size: 16 }))) : null,
              cols.map(function (c, k) {
                var ci = k + off, inner = cell(v, row, c, ci);
                return h('td', { key: c.key, role: 'gridcell', tabIndex: tabIx(id, ci), 'data-label': typeof c.label === 'string' && c.label ? c.label : c.srLabel, className: cx(c.align === 'right' && 'is-right', k === treeIx && 'zr-tt-first') },
                  k !== treeIx ? inner : h('div', { className: 'zr-tt-tree', style: { '--tt-level': n.level - 1 } },
                    v.branch ? h('button', { type: 'button', className: 'zr-tt-toggle', tabIndex: -1, 'aria-label': ttFill(v.open ? L.collapse : L.expand, { name: name }), onClick: function () { focusAt(id, null); apri(id, !v.open); } }, h(Icon, { name: v.open ? 'chevronDown' : 'chevron', size: 16 }))
                      : h('span', { className: 'zr-tt-spacer', 'aria-hidden': true }),
                    h('div', { className: 'zr-tt-main' }, inner)));
              }));
          }) : h('tr', { role: 'row' }, h('td', { role: 'gridcell', colSpan: ncell || 1 }, vuotoF ? p.emptyFiltered || h(EmptyState, { compact: true, icon: 'search', title: LD.emptyTitle, text: LD.emptyText }) : p.empty || h('span', { className: 'zr-tt-empty' }, L.empty)))))),
      p.footer ? h('div', { className: 'zr-tt-foot' }, p.footer) : null,
      menu ? h(Menu, { anchor: menu.anchor, label: ttFill(L.handle, { name: by[menu.id] ? nameOf(by[menu.id].row) : '' }), items: menu.items, onClose: function () { mn[1](null); } }) : null);
  }

export { TreeTable };
