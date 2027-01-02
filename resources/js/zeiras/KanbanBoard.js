// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È KanbanBoard di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { moduleContext } from './interni/SIDE_DLG';
import { Icon } from './Icon';
import { Button } from './Button';
import { Label } from './Label';
import { AvatarStack } from './AvatarStack';
import { useId } from './AppShell';
import { KANBAN_HEAD_LABELS } from './KANBAN_HEAD_LABELS';
import { kanbanTexts } from './interni/kanbanTexts';
import { textOf } from './interni/textOf';
import { KanbanCard } from './KanbanCard';
import { FiltroPannello, conData, useTouchDrag } from './interni/useTouchDrag';
import { KanbanColumn } from './KanbanColumn';
import { AddList } from './AddList';
import { useEffect } from './interni/useEffect';
import { fmtNum } from './interni/fmtNum';
import { Field } from './Field';
import { Tabs } from './Tabs';
import { useLabels } from './useLabels';
import { useCompLabels } from './interni/useCompLabels';
import { Toast } from './Toast';
import { EmptyState } from './EmptyState';
import { AnnunciDT, BarraFiltri, FiltriAttivi, FiltroFoglio, confrontaDT, filtroAttivo, giornoDT, opzioniFiltro, passaFiltro } from './interni/testiFiltro';
import { testiFiltro } from './interni/testiDelFiltro';
import { DATATABLE_TEXTS } from './interni/DATATABLE_TEXTS';
import { Menu } from './Menu';
import { onTip } from './interni/statusInFlow';
import '../../css/zeiras/KanbanBoard.css';

  var KANBAN_HEAD_TEXTS = { it: KANBAN_HEAD_LABELS,
    en: { crumbs: 'Breadcrumb', board: 'Board', list: 'List', calendar: 'Calendar', filter: 'Filter', filterOne: '1 active', filterActive: '{n} active', views: 'Views', share: 'Share', more: 'More board actions', jumpTo: 'Go to list', lanes: 'Board lists',
      sort: 'Sort', sortHand: 'Manual', sortHandX: 'Sort manually', sortOld: '{col}, oldest first', sortNew: '{col}, newest first', sortLow: '{col}, lowest first', sortHigh: '{col}, highest first',
      sortAZ: '{col}, A to Z', sortZA: '{col}, Z to A', sortKept: 'The position depends on the chosen sort order.', sortNow: 'Sort: {sort}', tryFilters: 'Try changing the filters.', shownOf: '{n} of {total} {list}', noResults: 'No results', countFiltered: '{n} of {total}' },
    es: { crumbs: 'Ruta', board: 'Tablero', list: 'Lista', calendar: 'Calendario', filter: 'Filtrar', filterOne: '1 activo', filterActive: '{n} activos', views: 'Vistas', share: 'Compartir', more: 'Más acciones del tablero', jumpTo: 'Ir a la lista', lanes: 'Listas del tablero',
      sort: 'Ordenar', sortHand: 'A mano', sortHandX: 'Ordenar a mano', sortOld: '{col}, de la fecha más antigua', sortNew: '{col}, de la fecha más reciente', sortLow: '{col}, del valor más bajo', sortHigh: '{col}, del valor más alto',
      sortAZ: '{col}, de la A a la Z', sortZA: '{col}, de la Z a la A', sortKept: 'La posición depende del orden elegido.', sortNow: 'Orden: {sort}', tryFilters: 'Prueba a cambiar los filtros.', shownOf: '{n} de {total} {list}', noResults: 'Sin resultados', countFiltered: '{n} de {total}' } };
  function boardNames(HL) { return [HL.board].concat(Object.keys(KANBAN_HEAD_TEXTS).map(function (l) { return KANBAN_HEAD_TEXTS[l].board; })); } /* senza `product` la prima voce è la Board: è il modulo in alto solo se lì è scritto uno dei suoi nomi, non in un altro modulo */
  function crumbTitle(t) { return typeof t === 'string' ? t : undefined; } /* il nome intero al passaggio del mouse (richiesta 474) */
  /* ---------- KanbanBoard ---------- */
  var SAMPLE_LISTS = [
    { id: 'todo', title: 'Da fare', cards: [
      { id: 'c1', title: 'Definire gli obiettivi del corso', labels: [{ text: 'Strategia', tone: 'plum' }], due: '3 ott', checklist: { done: 1, total: 4 }, assignees: ['Luciano Castro'] },
      { id: 'c2', title: 'Raccogliere testimonianze degli ex corsisti', labels: [{ text: 'Marketing', tone: 'sky' }], comments: 2, assignees: ['Costanza Rossi', 'Marco Neri'] },
      { id: 'c3', title: 'Preventivo per lo studio di registrazione', due: '25 set', overdue: true, labels: [{ text: 'Urgente', tone: 'coral' }] }
    ] },
    { id: 'doing', title: 'In corso', limit: 3, cards: [
      { id: 'c4', title: 'Scrivere la scaletta del modulo 2', cover: 'citrus', labels: [{ text: 'Contenuti', tone: 'citrus' }], due: '1 ott', checklist: { done: 3, total: 5 }, comments: 4, assignees: ['Luciano Castro', 'Giulia Bianchi'] },
      { id: 'c5', title: 'Landing page di iscrizione', labels: [{ text: 'Marketing', tone: 'sky' }, { text: 'Design', tone: 'pine' }], assignees: ['Marco Neri'] }
    ] },
    { id: 'review', title: 'In revisione', cards: [
      { id: 'c6', title: 'Email di benvenuto (sequenza 3 invii)', labels: [{ text: 'Marketing', tone: 'sky' }], checklist: { done: 3, total: 3 }, comments: 1, assignees: ['Giulia Bianchi'] }
    ] },
    { id: 'done', title: 'Fatto', cards: [
      { id: 'c7', title: 'Scelta del titolo del corso', labels: [{ text: 'Strategia', tone: 'plum' }], checklist: { done: 2, total: 2 } },
      { id: 'c8', title: 'Apertura della cartella di progetto' }
    ] }
  ];
  /* perché una scheda non entra nella lista: i passaggi della lista da cui parte, il limite che blocca, i requisiti del modulo; in quest'ordine (richieste 225-227). null: entra */
  function kanbanRefusal(T, lists, card, from, to, canEnter) {
    if (!card || !from || !to || from.id === to.id) return null; /* dentro la stessa lista si riordina sempre */
    if (from.transitions) {
      if (from.transitions.indexOf(to.id) < 0) {
        var ns = from.transitions.map(function (id) { var l = lists.filter(function (x) { return x.id === id; })[0]; return l ? '“' + l.title + '”' : null; }).filter(Boolean);
        return textOf(textOf(T.onlyTo, '{from}', from.title), '{lists}', ns.length ? ns.join(', ') : T.nowhere);
      }
    }
    if (to.blocks && to.limit != null && (to.cards || []).length + 1 > to.limit) return textOf(textOf(to.limit == 1 ? T.atLimitOne : T.atLimit, '{list}', to.title), '{n}', String(to.limit));
    if (canEnter) { var r; try { r = canEnter(card, to, from); } catch (e) { r = null; } if (typeof r === 'string' && r) return r; }
    return null;
  }
  function kanbanWhere(ls, id) { for (var i = 0; i < ls.length; i++) for (var k = 0; k < ls[i].cards.length; k++) if (ls[i].cards[k].id === id) return { list: ls[i], index: k, card: ls[i].cards[k] }; return null; }
  function kanbanPut(ls, id, toList, at) { /* toglie la scheda e la mette in toList: prima della scheda at (un id), al posto at (un numero), o in fondo */
    var card = null;
    var n = ls.map(function (l) { return Object.assign({}, l, { cards: l.cards.filter(function (c) { if (c.id === id) { card = c; return false; } return true; }) }); });
    if (!card) return ls;
    return n.map(function (l) {
      if (l.id !== toList) return l;
      var cards = l.cards.slice(), i = typeof at === 'number' ? Math.min(at, cards.length) : at ? cards.findIndex(function (c) { return c.id === at; }) : -1;
      if (i < 0) cards.push(card); else cards.splice(i, 0, card);
      return Object.assign({}, l, { cards: cards });
    });
  }
  function kanbanCopy(ls) { return ls.map(function (l) { return Object.assign({}, l, { cards: (l.cards || []).map(function (c) { return Object.assign({}, c); }) }); }); } /* copia che tiene le funzioni delle actions (non JSON) */
  /* scorrimento al bordo: fascia del 20% per lato, fino a 600 px/s, al più 0,25 s per fotogramma (richiesta 231) */
  var EDGE_BAND = 0.2;
  var EDGE_SPEED = 600;
  var EDGE_STEP = 0.25;
  function KanbanBoard(p) {
    var C = useLabels(), HL = useCompLabels(KANBAN_HEAD_TEXTS), T = kanbanTexts(Object.assign({ noResults: HL.noResults, countFiltered: HL.countFiltered }, p.texts)); /* «Nessun risultato» e «1 di 5» nella lingua dell'app (richiesta 651) */
    Object.keys(KANBAN_HEAD_LABELS).forEach(function (k) { if (p.texts && p.texts[k] != null) HL[k] = p.texts[k]; if (p.labels && p.labels[k] != null) HL[k] = p.labels[k]; });
    if (!p.texts || p.texts.add == null) T.add = C.add; /* «Aggiungi» e «Annulla» del riquadro di scrittura nella lingua dell'app, se il modulo non li passa (richiesta 186) */
    if (!p.texts || p.texts.cancel == null) T.cancel = C.cancel;
    var votes = {}, metas = {}; (p.lists || []).forEach(function (l) { (l.cards || []).forEach(function (c) { if (c.votes) votes[c.id] = c.votes; metas[c.id] = c.meta; }); }); /* i voti e il contenuto del modulo seguono le liste che il modulo ripassa (richieste 170 e 301) */
    /* ordinare e filtrare le schede (richiesta 651): stato proprio o del modulo, come il TreeTable; l'ordine vale per tutte le liste insieme (regola 1), i vuoti in fondo nei due versi (regola 3).
       La board ordina e filtra sempre le schede che ha, anche con sort e filters del modulo: rifarlo su schede già ordinate e filtrate non cambia niente */
    var LD = testiFiltro(useCompLabels(DATATABLE_TEXTS, p.labels, 'DataTable')), loc = p.locale, nf = null;
    if (loc) try { nf = new Intl.NumberFormat(loc); } catch (e) { loc = null; }
    var num = nf ? function (v) { return nf.format(v); } : fmtNum, fid = useId('kbf');
    var so = useState(p.defaultSort || null), sortOwn = p.sort !== undefined, sort = sortOwn ? p.sort : so[0];
    function setSort(v) { if (!sortOwn) so[1](v); if (p.onSort) p.onSort(v); }
    var fo = useState(p.defaultFilters || {}), filtersOwn = p.filters !== undefined, filters = (filtersOwn ? p.filters : fo[0]) || {};
    var fRef = useRef(filters), tagsRef = useRef(null), dopoTag = useRef(-1), fs = useState(false), sheet = fs[0], annIn = useRef(null); fRef.current = filters;
    var sm = useState(false), sortOpen = sm[0], sortBtn = useRef(null), kp = useState(null), kept = kp[0];
    function setFilters(v) { dopoTag.current = -1; fRef.current = v; if (!filtersOwn) fo[1](v); if (p.onFilterChange) p.onFilterChange(v); }
    function unFiltro(k, v) { var n = Object.assign({}, fRef.current); if (v) n[k] = v; else delete n[k]; setFilters(n); }
    var sorts = p.sorts || [], srt = sort ? sorts.filter(function (x) { return x.key === sort.key; })[0] || null : null, sortRef = useRef(srt); sortRef.current = srt;
    var fCols = p.filterFields || [], fAct = fCols.filter(function (c) { return filtroAttivo(filters[c.key]); }), sigF = JSON.stringify(filters), sigS = srt ? srt.key + ':' + sort.dir : '';
    useEffect(function () { kp[1](null); }, [sigS]); /* l'avviso è di quel rilascio con quell'ordine: cambiato o tolto l'ordine non resta (revisione del lotto 0704, R4) */
    function frase(x, d) { /* «Scadenza, dalla data più vecchia»: il verso detto col tipo del dato */
      var a = d !== 'desc', k = x.kind === 'date' ? (a ? 'sortOld' : 'sortNew') : x.kind === 'number' ? (a ? 'sortLow' : 'sortHigh') : (a ? 'sortAZ' : 'sortZA');
      return textOf(HL[k], '{col}', x.label || String(x.key));
    }
    var ro = !!p.readOnly; /* la board in sola lettura: niente maniglie, «⋯» delle liste, «Aggiungi», trascinamento (richiesta 467) */
    var st = useState(function () { return kanbanCopy(p.lists || SAMPLE_LISTS); });
    var lists = st[0], cur = useRef(lists); cur.current = lists;
    var ov = useState(null), overId = ov[0], setOverId = ov[1];
    var dg = useState(null), dragId = dg[0], setDragId = dg[1];
    var rf = useState(null), refused = rf[0], setRefused = rf[1], refusedRef = useRef(null); /* { list, reason }: la lista sotto la scheda che non la prende */
    var ad = useState(null), addingIn = ad[0], setAddingIn = ad[1];
    var tx = useState(''), draft = tx[0], setDraft = tx[1];
    var ed = useState(null), editingId = ed[0], setEditingId = ed[1];
    var jm = useState(false), jumpOpen = jm[0], jumpBtn = useRef(null), mo = useState(false), moreOpen = mo[0];
    var lv = useState(''), said = lv[0], setSaid = lv[1], told = useRef({ text: '', at: 0 });
    var pd = useState({}), busy = pd[0], setBusy = pd[1], pend = useRef({});
    var ld = useState(null), lift = ld[0], setLift = ld[1], liftRef = useRef(null); /* la lista presa: { i, to, dx, rows, pid | kb } */
    var lanes = useRef(null), edge = useRef(null), refocus = useRef(null), lastJ = useRef(null), live = useRef(true), seq = useRef(100);
    useTouchDrag(lanes, 'id', false); /* le schede anche col dito (richiesta 294): di lato la lavagna la scorre la board, dal dragover, come col mouse */
    var pl = useState(null), busyList = pl[0], pendList = useRef(null); /* la lista spostata che aspetta il modulo: { id, to } */
    var dragRef = useRef(null), held = useRef(false), moved = useRef(false), lost = useRef(false); /* la scheda trascinata resta dov'è finché il trascinamento non finisce, anche se il modulo la sposta */
    var keysId = useId('zr-listkeys');
    var kl = useState(null), cardLift = kl[0], cardLiftRef = useRef(null), cardFocus = useRef(null); /* la scheda presa dalla tastiera: { id, from, index, to, at } (richiesta 466) */
    var ae = useState(null), addErr = ae[0], setAddErr = ae[1], addBusy = useRef(false), addErrId = useId('zr-adderr'); /* l'aggiunta che il modulo rifiuta (richiesta 465) */
    useEffect(function () { live.current = true; return function () { live.current = false; if (edge.current) cancelAnimationFrame(edge.current.raf); }; }, []);

    function set(n) { cur.current = n; st[1](n); }
    function withVotes(c) { return p.lists ? Object.assign({}, c, { votes: votes[c.id] }) : c; } /* con le liste del modulo i voti sono i suoi di adesso, non quelli della copia */
    function commit(next) { set(next); if (p.onChange) p.onChange(p.lists ? next.map(function (l) { return Object.assign({}, l, { cards: l.cards.map(withVotes) }); }) : next); }
    function say(x) { setSaid(function (v) { return v === x ? x + '\u00a0' : x; }); } /* lo stesso testo detto due volte si sente due volte */
    function titleOf(id) { var l = cur.current.filter(function (x) { return x.id === id; })[0]; return l ? l.title : ''; }

    /* liste controllate: con onMove o onMoveList, quando il modulo passa liste diverse (la risposta del server) la board le prende;
       gli spostamenti che aspettano il modulo restano dove vanno, e la scheda trascinata resta dov'è fino al rilascio (richiesta 230).
       Senza, la board copia le liste una volta, come prima */
    var controlled = !!(p.lists && (p.onMove || p.onMoveList || p.onAddCard || p.onAddList));
    function synced(src) {
      var n = kanbanCopy(src);
      Object.keys(pend.current).forEach(function (id) { var w = kanbanWhere(n, id), q = pend.current[id]; if (w && w.list.id !== q.to) n = kanbanPut(n, id, q.to, q.at); });
      var d = dragRef.current, w0 = d && kanbanWhere(cur.current, d), w1 = d && kanbanWhere(n, d);
      if (w0 && (!w1 || w1.list.id !== w0.list.id) && !n.some(function (l) { return l.id === w0.list.id; })) lost.current = true; /* la lista da cui parte non c'è più: la scheda va dove la mette il modulo, e il trascinamento finisce */
      else if (w0 && (!w1 || w1.list.id !== w0.list.id)) {
        held.current = true;
        if (w1) n = kanbanPut(n, d, w0.list.id, w0.index);
        else n = n.map(function (l) { if (l.id !== w0.list.id) return l; var cs = l.cards.slice(); cs.splice(Math.min(w0.index, cs.length), 0, w0.card); return Object.assign({}, l, { cards: cs }); });
      }
      var q = pendList.current, i = q ? n.map(function (l) { return l.id; }).indexOf(q.id) : -1;
      if (i >= 0 && i !== q.to) { var m = n.slice(), x = m.splice(i, 1)[0]; m.splice(Math.min(q.to, m.length), 0, x); n = m; }
      return n;
    }
    useEffect(function () {
      if (!controlled) return;
      var j = JSON.stringify(p.lists, function (k, v) { return v && typeof v === 'object' && v.$$typeof ? null : v; }); /* il contenuto del modulo (meta) è React: non entra nel confronto, si legge sempre dalle liste di adesso */
      if (lastJ.current === null) { lastJ.current = j; return; }
      if (j === lastJ.current) return;
      lastJ.current = j; kp[1](null); /* liste nuove dal modulo: l'avviso del rilascio di prima non vale più (R4) */
      set(synced(p.lists));
      if (lost.current) { lost.current = false; dragRef.current = null; held.current = false; moved.current = false; refusedRef.current = null; setRefused(null); setDragId(null); setOverId(null); edgeStop(); } /* la scheda si rismonta: dragend non arriverebbe */
    }, [p.lists, controlled]);
    function release() { /* fine del trascinamento di una scheda: se il modulo l'aveva spostata e il rilascio non l'ha mossa, vale la sua lista */
      var h0 = held.current, m0 = moved.current; dragRef.current = null; held.current = false; moved.current = false;
      if (h0 && !m0 && controlled && live.current) set(synced(p.lists));
    }
    function colOf(id) { var cs = cols(); for (var i = 0; i < cs.length; i++) if (cs[i].getAttribute('data-list-id') === String(id)) return cs[i]; return null; }
    /* il fuoco dopo uno spostamento della lista (dal menu o dalla tastiera): torna al suo pulsante, anche se la lista ha cambiato posto */
    useEffect(function () {
      var r = refocus.current; if (!r || !lanes.current) return; refocus.current = null;
      var col = colOf(r.id), t = col && col.querySelector(r.what === 'menu' ? '.zr-col-menu' : '.zr-col-handle');
      if (t && document.activeElement !== t) t.focus();
    });

    /* spostare una scheda. onMove può fermarlo: false lo ferma prima, una Promise rifiutata o risolta a false la riporta dov'era (richiesta 230, come DealPipeline) */
    function move(cardId, toList, at) {
      var ls = cur.current, w = kanbanWhere(ls, cardId), to = ls.filter(function (l) { return l.id === toList; })[0];
      if (!w || !to || pend.current[cardId] || at === cardId) return;
      kp[1](null); /* un altro spostamento: l'avviso di prima non vale più */
      if (sortRef.current) { /* con un ordine: in un'altra lista la scheda va al posto che le dà l'ordine; nella stessa torna dov'era, e l'avviso offre «Ordina a mano» (regola 5); lo dice anche la zona viva */
        if (to.id === w.list.id) { kp[1]({ card: cardId, list: toList, at: at, sort: sortRef.current, dir: sort && sort.dir }); say(HL.sortKept); return; }
        at = null;
      }
      var why = kanbanRefusal(T, ls, w.card, w.list, to, p.canEnter); if (why) return;
      var n = kanbanPut(ls, cardId, toList, at), now = kanbanWhere(n, cardId);
      if (now.list.id === w.list.id && now.index === w.index) return; /* lasciata dov'era */
      var r; if (p.onMove) { try { r = p.onMove(withVotes(w.card), toList, w.list.id, typeof at === 'string' ? at : null); } catch (e) { r = false; } }
      if (r === false) { say(textOf(textOf(T.cardBack, '{card}', w.card.title), '{list}', w.list.title)); return; }
      if (cardId === dragRef.current) moved.current = true;
      commit(n);
      if (!r || typeof r.then !== 'function') return;
      pend.current[cardId] = { to: toList, at: now.index }; setBusy(Object.assign({}, pend.current));
      function end(ok) {
        if (!live.current) return;
        delete pend.current[cardId]; setBusy(Object.assign({}, pend.current));
        if (ok !== false || !kanbanWhere(cur.current, cardId)) return;
        commit(kanbanPut(cur.current, cardId, w.list.id, w.index));
        say(textOf(textOf(T.cardBack, '{card}', w.card.title), '{list}', w.list.title));
      }
      r.then(end, function () { end(false); });
    }
    function addCard(listId) {
      var t = draft.trim();
      if (!t) { setAddingIn(null); return; }
      var to = cur.current.filter(function (l) { return l.id === listId; })[0];
      if (to && to.blocks && to.limit != null && to.cards.length + 1 > to.limit) { say(textOf(T.refusedSay, '{reason}', textOf(textOf(to.limit == 1 ? T.atLimitOne : T.atLimit, '{list}', to.title), '{n}', String(to.limit)))); return; } /* piena col limite che blocca: il testo resta (richiesta 227) */
      if (p.onAddCard) { /* la scheda la crea il modulo, col suo id: arriva con le liste che ripassa; rifiutata, il testo resta col perché (richiesta 465) */
        if (addBusy.current) return;
        var r; try { r = p.onAddCard(listId, t); } catch (e) { r = Promise.reject(e); }
        if (!r || typeof r.then !== 'function') { setDraft(''); setAddErr(null); return; }
        addBusy.current = true;
        r.then(function () { addBusy.current = false; if (!live.current) return; setDraft(''); setAddErr(null); },
          function (e) { addBusy.current = false; if (!live.current) return; setAddErr({ list: listId, text: e && typeof e.message === 'string' && e.message ? e.message : T.addFailed }); });
        return;
      }
      seq.current += 1;
      commit(cur.current.map(function (l) { return l.id === listId ? Object.assign({}, l, { cards: l.cards.concat([{ id: 'n' + seq.current, title: t }]) }) : l; }));
      setDraft('');
    }
    function addList() {
      if (p.onAddList) { /* la lista la crea il modulo (richiesta 465) */
        if (addBusy.current) return;
        var r; try { r = p.onAddList(T.newList); } catch (e) { r = Promise.reject(e); }
        if (!r || typeof r.then !== 'function') return;
        addBusy.current = true;
        r.then(function () { addBusy.current = false; }, function (e) { addBusy.current = false; if (live.current) say(e && typeof e.message === 'string' && e.message ? e.message : T.addFailed); });
        return;
      }
      seq.current += 1;
      commit(cur.current.concat([{ id: 'l' + seq.current, title: T.newList, cards: [] }]));
    }

    /* spostare una lista: dalla maniglia (puntatore o tastiera) o dal menu. onMoveList può fermarlo come onMove (richieste 224 e 230) */
    function placeSay(k, l, n) { return textOf(textOf(textOf(T[k], '{title}', l.title), '{n}', String(n + 1)), '{total}', String(cur.current.length)); }
    function moveList(from, to, how) {
      var ls = cur.current, l = ls[from];
      if (pendList.current) return; /* un altro spostamento di lista aspetta il modulo */
      if (!l || from === to || to < 0 || to >= ls.length) { if (l && (how === 'keys' || how === 'pointer')) say(placeSay('listDropped', l, from)); return; } /* lasciata dov'era */
      var r; if (p.onMoveList) { try { r = p.onMoveList(l, to, from); } catch (e) { r = false; } }
      if (how) refocus.current = { id: l.id, what: how === 'menu' ? 'menu' : 'handle' };
      if (r === false) { say(placeSay('listBack', l, from)); return; }
      var n = ls.slice(); n.splice(from, 1); n.splice(to, 0, l); commit(n);
      say(placeSay('listDropped', l, to));
      if (!r || typeof r.then !== 'function') return;
      pendList.current = { id: l.id, to: to }; pl[1](l.id);
      function end(ok) {
        if (!live.current) return;
        pendList.current = null; pl[1](null);
        if (ok !== false) return;
        var c = cur.current, i = c.indexOf(c.filter(function (x) { return x.id === l.id; })[0]); if (i < 0) return;
        var m = c.slice(); m.splice(i, 1); m.splice(Math.min(from, m.length), 0, c[i]); commit(m);
        say(placeSay('listBack', l, from));
      }
      r.then(end, function () { end(false); });
    }

    /* scorrimento al bordo con velocità fissa, non quella del carico della pagina: a ogni fotogramma, solo dopo un movimento verso quel lato (richiesta 231) */
    function edgeStart(x) {
      edgeStop();
      var e = edge.current = { x: x, dir: 0, pos: null, t: 0, raf: 0 };
      function tick(now) {
        var el = lanes.current; if (edge.current !== e || !el) return;
        var r = el.getBoundingClientRect(), band = r.width * EDGE_BAND, v = 0, dt = e.t ? Math.min(EDGE_STEP, (now - e.t) / 1000) : 0; e.t = now;
        if (band > 0 && e.dir < 0 && e.x < r.left + band) v = -EDGE_SPEED * Math.min(1, (r.left + band - e.x) / band);
        if (band > 0 && e.dir > 0 && e.x > r.right - band) v = EDGE_SPEED * Math.min(1, (e.x - (r.right - band)) / band);
        if (band > 0 && (e.x < r.left + band || e.x > r.right - band)) { /* nella fascia lo scorrimento è solo della board: quello del browser, che in Chromium si somma, si annulla a ogni fotogramma */
          if (e.pos == null) e.pos = el.scrollLeft;
          if (v && dt) e.pos = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, e.pos + v * dt));
          if (el.scrollLeft !== e.pos) el.scrollLeft = e.pos;
          if (v && dt && liftRef.current && !liftRef.current.kb) follow(e.x);
        } else e.pos = null;
        e.raf = requestAnimationFrame(tick);
      }
      e.raf = requestAnimationFrame(tick);
    }
    function edgeMove(x) { var e = edge.current; if (!e || x == null) return; if (x < e.x - 1) e.dir = -1; else if (x > e.x + 1) e.dir = 1; e.x = x; }
    function edgeStop() { if (edge.current) cancelAnimationFrame(edge.current.raf); edge.current = null; }
    useEffect(function () { /* la scheda trascinata: la posizione del puntatore la dà dragover */
      if (!dragId) return;
      function over(e) { edgeMove(e.clientX); }
      document.addEventListener('dragover', over, true);
      return function () { document.removeEventListener('dragover', over, true); };
    }, [dragId]);

    /* la lista presa col puntatore: le altre si spostano, lei segue il puntatore anche quando la board scorre */
    function cols() { return lanes.current ? Array.prototype.filter.call(lanes.current.children, function (x) { return x.classList.contains('zr-col'); }) : []; }
    function measure() { var el = lanes.current, b = el.getBoundingClientRect(); return cols().map(function (c) { var r = c.getBoundingClientRect(); return { left: r.left - b.left + el.scrollLeft, w: r.width }; }); }
    function grab(e, i) {
      if (e.button > 0 || cur.current.length < 2 || liftRef.current || pendList.current) return;
      e.preventDefault();
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* senza cattura si segue lo stesso */ }
      var el = lanes.current, b = el.getBoundingClientRect();
      liftRef.current = { i: i, to: i, dx: 0, rows: measure(), pid: e.pointerId, x0: e.clientX - b.left + el.scrollLeft };
      setLift(liftRef.current); edgeStart(e.clientX);
      say(textOf(T.listTaken, '{title}', cur.current[i].title));
    }
    function follow(x) {
      var d = liftRef.current, el = lanes.current; if (!d || d.kb || !el) return;
      var dx = x - el.getBoundingClientRect().left + el.scrollLeft - d.x0, r = d.rows[d.i], mid = r.left + r.w / 2 + dx, to = 0;
      d.rows.forEach(function (q, k) { if (k !== d.i && mid > q.left + q.w / 2) to++; });
      if (to !== d.to) say(placeSay('listAt', cur.current[d.i], to));
      liftRef.current = Object.assign({}, d, { dx: dx, to: to }); setLift(liftRef.current);
    }
    function pointerMove(e) { var d = liftRef.current; if (!d || d.kb || e.pointerId !== d.pid) return; edgeMove(e.clientX); follow(e.clientX); }
    function drop() { var d = liftRef.current; if (!d || d.kb) return; liftRef.current = null; setLift(null); edgeStop(); moveList(d.i, d.to, 'pointer'); }
    function cancelLift(said) { var d = liftRef.current; if (!d) return; liftRef.current = null; setLift(null); edgeStop(); if (said) say(textOf(T.listCancelled, '{title}', cur.current[d.i].title)); }
    useEffect(function () { /* Esc mentre si trascina col puntatore lascia tutto com'era */
      if (!lift || lift.kb) return;
      function k(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancelLift(true); } }
      document.addEventListener('keydown', k, true); return function () { document.removeEventListener('keydown', k, true); };
    }, [!!lift && !lift.kb]);
    /* dalla tastiera, sulla maniglia: Spazio prende, ← → spostano, Spazio o Invio lasciano, Esc rimette dov'era */
    function handleKey(e, i) {
      var k = e.key, d = liftRef.current;
      if (!d) { if ((k === ' ' || k === 'Spacebar') && cur.current.length > 1) { e.preventDefault(); if (pendList.current) { say(textOf(T.listWait, '{title}', titleOf(pendList.current.id))); return; } liftRef.current = { i: i, to: i, kb: true, rows: measure() }; setLift(liftRef.current); say(textOf(T.listTaken, '{title}', cur.current[i].title)); } return; }
      if (!d.kb) return;
      if (k === 'ArrowLeft' || k === 'ArrowRight') {
        e.preventDefault(); var to = Math.max(0, Math.min(cur.current.length - 1, d.to + (k === 'ArrowRight' ? 1 : -1)));
        if (to !== d.to) { liftRef.current = Object.assign({}, d, { to: to }); setLift(liftRef.current); }
        say(placeSay('listAt', cur.current[d.i], to));
      } else if (k === ' ' || k === 'Spacebar' || k === 'Enter') { e.preventDefault(); liftRef.current = null; setLift(null); moveList(d.i, d.to, 'keys'); }
      else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); cancelLift(true); }
      else if (k === 'Tab') cancelLift(true);
    }
    function shiftOf(k) { /* di quanto si sposta la lista k mentre una è presa */
      var d = lift; if (!d) return 0;
      var gap = d.rows.length > 1 ? d.rows[1].left - d.rows[0].left - d.rows[0].w : 0, wi = d.rows[d.i] ? d.rows[d.i].w + gap : 0;
      if (k === d.i) {
        if (!d.kb) return d.dx;
        var s = 0; if (d.to > d.i) for (var a = d.i + 1; a <= d.to; a++) s += d.rows[a].w + gap; else for (var b = d.to; b < d.i; b++) s -= d.rows[b].w + gap; return s;
      }
      return d.i < k && k <= d.to ? -wi : d.to <= k && k < d.i ? wi : 0;
    }
    useEffect(function () { /* la lista presa dalla tastiera resta in vista */
      if (!lift || !lift.kb || !lanes.current) return;
      var c = cols()[lift.i], el = lanes.current; if (!c) return;
      var r = c.getBoundingClientRect(), b = el.getBoundingClientRect();
      if (r.left < b.left) el.scrollLeft -= b.left - r.left + 16; else if (r.right > b.right) el.scrollLeft += r.right - b.right + 16;
    }, [lift && lift.kb ? lift.to : -1]);

    /* trascinare una scheda: la lista che non la prende si vede e si sente (richieste 225-227) */
    function reasonFor(l) { var w = dragId && kanbanWhere(cur.current, dragId); return w ? kanbanRefusal(T, cur.current, w.card, w.list, l, p.canEnter) : null; }
    function sayRefusal(reason) { var t = textOf(T.refusedSay, '{reason}', reason); if (told.current.text !== t) say(t); told.current = { text: t, at: Date.now() }; }
    function endDrag(e, card) {
      var r = refusedRef.current, none = !e || !e.dataTransfer || e.dataTransfer.dropEffect === 'none';
      if (r && none) {
        if (Date.now() - told.current.at < 2000) setTimeout(function () { if (live.current) say(textOf(T.refusedSay, '{reason}', r.reason)); }, 150); /* lasciata subito dopo l'annuncio: la ragione si ridice */
        if (p.onRefuse) { var to = cur.current.filter(function (l) { return l.id === r.list; })[0]; if (to) p.onRefuse(withVotes(card), to, r.reason); }
      }
      refusedRef.current = null; setRefused(null); told.current.text = ''; setDragId(null); setOverId(null); edgeStop(); release();
    }

    /* spostare una scheda dalla tastiera (richiesta 466): Spazio la prende, ↑ ↓ Home Fine nella lista, ← → fra le liste che la prendono (transitions, blocks, canEnter), Spazio o Invio la lasciano con move (onMove e onChange come col puntatore), Esc la rimette dov'era */
    /* le schede di una lista come si vedono, senza quella presa: col filtro solo quelle che passano, nell'ordine scelto; i posti dalla tastiera contano queste (revisione del lotto 0704, R2) */
    function vedi(cs) { var v = fAct.length ? cs.filter(passa) : cs.slice(); if (cmp) v.sort(cmp); return v; }
    function liveCards(listId, without) { var l = cur.current.filter(function (x) { return x.id === listId; })[0]; return l ? vedi(l.cards.filter(function (c) { return c.id !== without; })) : []; }
    function cardSay(k, d) {
      var w = kanbanWhere(cur.current, d.id), l = cur.current.filter(function (x) { return x.id === d.to; })[0], rest = liveCards(d.to, d.id), n = Math.min(d.at, rest.length);
      if (cmp && w) { /* con un ordine il posto è quello che l'ordine le dà: dov'è, o dove arriva in un'altra lista */
        var at = (d.to === d.from ? vedi(w.list.cards) : vedi(rest.concat([w.card]))).map(function (c) { return c.id; }).indexOf(d.id); if (at >= 0) n = at;
      }
      return textOf(textOf(textOf(textOf(T[k], '{title}', w ? w.card.title : ''), '{list}', l ? l.title : ''), '{n}', String(n + 1)), '{total}', String(rest.length + 1));
    }
    function liftArg(d) { if (cmp) return null; if (!fAct.length) return d.at; var rest = liveCards(d.to, d.id); return rest[d.at] ? rest[d.at].id : null; } /* dove mettere la scheda presa per mostrarla: in fondo (l'ordine la mette a posto), al posto d.at, o prima della scheda visibile che c'è lì */
    function setCardLift(d) { cardLiftRef.current = d; kl[1](d); if (d) cardFocus.current = d.id; }
    function cancelCard(said) { var d = cardLiftRef.current; if (!d) return; setCardLift(null); cardFocus.current = d.id; if (said) { var w = kanbanWhere(cur.current, d.id); say(textOf(T.cardCancelled, '{title}', w ? w.card.title : '')); } }
    function cardKey(e, id) {
      if (ro || e.target !== e.currentTarget || e.ctrlKey || e.altKey || e.metaKey) return;
      var k = e.key, d = cardLiftRef.current;
      if (!d) {
        if ((k === ' ' || k === 'Spacebar') && !e.shiftKey) {
          e.preventDefault(); var w = kanbanWhere(cur.current, id); if (!w) return;
          if (pend.current[id]) { say(textOf(T.cardWait, '{title}', w.card.title)); return; }
          if (liftRef.current) return; /* una lista presa */
          var vi = vedi(w.list.cards).map(function (c) { return c.id; }).indexOf(id); if (vi < 0) vi = w.index; /* il posto fra le schede che si vedono */
          var nd = { id: id, from: w.list.id, index: vi, to: w.list.id, at: vi }; setCardLift(nd); say(cardSay('cardTaken', nd));
        }
        return;
      }
      if (d.id !== id) return;
      if (k === 'Tab') { cancelCard(true); return; }
      e.preventDefault();
      var n = liveCards(d.to, d.id).length;
      if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'Home' || k === 'End') {
        if (cmp) { say(d.to === d.from ? HL.sortKept : HL.sortKept + ' ' + cardSay('cardAt', d)); return; } /* con un ordine la scheda non si sposta dentro la lista: il posto lo dà l'ordine, e la zona viva lo dice (R2, regola 5) */
        var at = k === 'Home' ? 0 : k === 'End' ? n : Math.max(0, Math.min(n, d.at + (k === 'ArrowDown' ? 1 : -1)));
        var nd2 = Object.assign({}, d, { at: at }); if (at !== d.at) setCardLift(nd2); say(cardSay('cardAt', nd2));
      } else if (k === 'ArrowLeft' || k === 'ArrowRight') {
        var ls = cur.current, dir = k === 'ArrowRight' ? 1 : -1, i = ls.map(function (x) { return x.id; }).indexOf(d.to), from = ls.filter(function (x) { return x.id === d.from; })[0], wc = kanbanWhere(ls, d.id), why = null;
        for (var j = i + dir; j >= 0 && j < ls.length; j += dir) {
          var r = kanbanRefusal(T, ls, wc && wc.card, from, ls[j], p.canEnter); /* null anche per la lista da cui parte */
          if (!r) { var nd3 = Object.assign({}, d, { to: ls[j].id, at: Math.min(d.at, liveCards(ls[j].id, d.id).length) }); setCardLift(nd3); say(cardSay('cardAt', nd3)); return; }
          if (why == null) why = r;
        }
        say(why ? textOf(T.refusedSay, '{reason}', why) : cardSay('cardAt', d)); /* nessuna lista da quel lato la prende: resta dov'è, e lo dice */
      } else if (k === ' ' || k === 'Spacebar' || k === 'Enter') {
        setCardLift(null); cardFocus.current = d.id;
        var rest = liveCards(d.to, d.id), before = rest[d.at] ? rest[d.at].id : null;
        say(cardSay('cardDropped', d)); /* se il modulo lo ferma, move dice che è tornata */
        if (d.to !== d.from || d.at !== d.index) move(d.id, d.to, before);
      } else if (k === 'Escape') { e.stopPropagation(); cancelCard(true); }
    }
    useEffect(function () { /* la scheda presa resta col fuoco e in vista anche quando cambia lista */
      var id = cardFocus.current; if (id == null || !lanes.current) return; cardFocus.current = null;
      var cs = lanes.current.querySelectorAll('.zr-card'), el = null; for (var q = 0; q < cs.length; q++) if (cs[q].getAttribute('id') === String(id)) el = cs[q];
      if (el && document.activeElement !== el) el.focus();
      if (el && cardLiftRef.current && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    useEffect(function () { /* un clic altrove lascia la scheda dov'era */
      if (!cardLift) return;
      function down(e) { if (onTip(e)) return; var c = e.target.closest && e.target.closest('.zr-card'); if (!c || c.getAttribute('id') !== String(cardLiftRef.current && cardLiftRef.current.id)) cancelCard(true); }
      document.addEventListener('pointerdown', down, true); return function () { document.removeEventListener('pointerdown', down, true); };
    }, [!!cardLift]);

    function jump(l) { /* «Vai alla lista»: il fuoco sulla scheda corrente della lista scelta, o sul suo «Aggiungi scheda» (richiesta 229) */
      var col = colOf(l.id); if (!col) return;
      var t = col.querySelector('.zr-col-body .zr-card[tabindex="0"]') || col.querySelector('.zr-col-add, .zr-composer textarea') || col.querySelector('.zr-col-menu');
      if (t) { t.focus(); if (t.scrollIntoView) t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    }

    var fc = Math.max(0, Math.floor(Number(p.filterCount) || 0)); /* i filtri attivi, solo un numero intero sopra zero si mostra */
    /* il filtro e l'ordine prima di `shown`: la scheda presa dalla tastiera li usa per il suo posto */
    var oggi = giornoDT(new Date()), tutte = [].concat.apply([], lists.map(function (l) { return l.cards; }));
    var cmp = srt ? confrontaDT(conData(srt.value || srt.sortValue || function (c) { return c[srt.key]; }), sort.dir, loc) : null;
    var passa = function (c) { return fAct.every(function (f) { return passaFiltro(f, filters[f.key], c, oggi, loc); }); };
    var shown = cardLift ? cmp && cardLift.to === cardLift.from ? lists : kanbanPut(lists, cardLift.id, cardLift.to, liftArg(cardLift)) : lists; /* la scheda presa dalla tastiera si vede dove andrà; con un ordine, nella stessa lista resta dov'è */
    /* la vista: ogni lista con le sue schede che passano i filtri, nell'ordine scelto; all = tutte le schede della lista, per «1 di 5» e per il limite (regole 10 e 11) */
    var vista = React.useMemo(function () { /* ordinare e filtrare solo quando cambiano le liste, l'ordine o i filtri, non a ogni dragover (revisione del lotto 0704, R7) */
      return cmp || fAct.length ? shown.map(function (l) { return Object.assign({}, l, { cards: vedi(l.cards), all: l.cards.length }); }) : shown;
    }, [shown, sigS, sigF, oggi, loc]);
    var nVis = 0, nAll = 0; vista.forEach(function (l) { nVis += l.cards.length; nAll += l.total != null ? l.total : l.all != null ? l.all : l.cards.length; }); /* il totale della lista, se il modulo lo dà, è quello di «n di total» anche in testa (R12) */
    var vuotaF = fAct.length > 0 && nVis === 0; /* tutte le liste vuote per il filtro: «Nessun risultato» al posto delle liste (regola 12) */
    function opzioniDi(c) { return (c.filter.type || 'values') === 'values' ? opzioniFiltro(c, tutte, filters[c.key] && filters[c.key].values, loc) : null; }
    var sortItems = [{ label: HL.sortHand, checked: !srt, onClick: function () { setSort(null); } }].concat([].concat.apply([], sorts.map(function (x) {
      return ['asc', 'desc'].map(function (d) { return { label: frase(x, d), checked: srt === x && sort.dir === d, onClick: function () { setSort({ key: x.key, dir: d }); } }; });
    })));
    function campoOrdine() { /* nel foglio «Filtra e ordina» sotto i 720 px */
      return h(Field, { label: LD.sortBy, options: [{ value: '', label: HL.sortHand }].concat([].concat.apply([], sorts.map(function (x) { return [{ value: x.key + ':asc', label: frase(x, 'asc') }, { value: x.key + ':desc', label: frase(x, 'desc') }]; }))),
        value: srt ? sort.key + ':' + sort.dir : '', onChange: function (e) { var v = e.target.value.split(':'); setSort(v[0] ? { key: v[0], dir: v[1] } : null); } });
    }
    /* tolta un'etichetta il fuoco va alla seguente (o alla precedente), e senza etichette alla fila delle liste: mai al body (come la DataTable) */
    useEffect(function () {
      var i = dopoTag.current; if (i < 0) return; dopoTag.current = -1;
      var d = lanes.current ? lanes.current.ownerDocument : document, a = d.activeElement;
      if (a && a !== d.body && !(tagsRef.current && tagsRef.current.contains(a))) return;
      var xs = tagsRef.current ? tagsRef.current.querySelectorAll('.zr-label-x') : [], t = xs[Math.min(i, xs.length - 1)] || lanes.current; if (t) t.focus();
    }, [fAct.map(function (c) { return c.key; }).join('\u0001')]);
    var inApp = React.useContext(moduleContext()), inModule = !!inApp && (p.product ? String(p.product).trim() === inApp : boardNames(HL).indexOf(inApp) >= 0);
    var colTexts = ro ? Object.assign({ noResults: T.noResults, countFiltered: T.countFiltered }, p.texts) : Object.assign({ noResults: T.noResults, countFiltered: T.countFiltered }, p.texts, { cardKeys: T.cardKeys + '. ' + T.cardMoveKeys });
    /* senza dati la testata non mostra esempi; header={false} la toglie tutta, con la barra dei comandi (richiesta 464) */
    return h('div', { className: 'zr-board' },
      p.header === false ? null : h('header', { className: 'zr-board-head is-tabless' },
        /* sotto i 720 px il percorso si legge intero e va a capo, come quello della cornice; senza la prima voce quando è il modulo scritto accanto ad «Apri il menu» dell'AppShell, e allora se resta solo la board non c'è (richiesta 556, al posto di «‹ genitore» della 476); il nome della board sta nel titolo sotto e nel percorso resta per il lettore di schermo (richiesta 559) */
        p.crumbs === false ? null : h('nav', { className: cx('zr-crumbs zr-board-crumbs', inModule && 'is-in-module', inModule && !p.folder && 'is-solo', p.title && 'is-titled'), 'aria-label': HL.crumbs },
          h('a', { href: '#', title: crumbTitle(p.product || HL.board), onClick: function (e) { e.preventDefault(); if (p.onCrumb) p.onCrumb('product', e); } }, h('span', { className: 'zr-crumb-text' }, p.product || HL.board)),
          p.folder ? h(Icon, { name: 'chevron', size: 14 }) : null,
          p.folder ? h('a', { href: '#', title: crumbTitle(p.folder), onClick: function (e) { e.preventDefault(); if (p.onCrumb) p.onCrumb('folder', e); } }, h('span', { className: 'zr-crumb-text' }, p.folder)) : null,
          p.title ? h(Icon, { name: 'chevron', size: 14 }) : null,
          p.title ? h('span', { 'aria-current': 'page', title: crumbTitle(p.title) }, p.title) : null),
        h('div', { className: 'zr-board-titlebar' },
          p.title ? h('h1', { className: 'zr-board-title' }, p.title) : null,
          /* come l'Oggetto di lavoro della linea guida 50 (richiesta 384): membri, «Condividi» secondario, il «⋯» con «Vai alla lista» e le voci del modulo,
             il comando della vista primario; «Filtra» sta nella barra dei comandi sotto le viste */
          h('div', { className: 'zr-board-actions' },
            p.members && p.members.length ? h(AvatarStack, { people: p.members, max: 3 }) : null,
            p.onShare ? h(Button, { variant: 'secondary', size: 'sm', icon: 'share', onClick: p.onShare }, HL.share) : null,
            h('button', { ref: jumpBtn, type: 'button', className: 'zr-btn zr-btn-secondary zr-btn-sm zr-btn-icon', 'aria-label': HL.more, 'aria-haspopup': 'menu', 'aria-expanded': moreOpen || jumpOpen,
              onClick: function () { if (jumpOpen) jm[1](false); else mo[1](!moreOpen); } }, h(Icon, { name: 'more', size: 16 })),
            p.command ? h(Button, { variant: 'primary', size: 'sm', icon: p.command.icon || 'plus', onClick: p.command.onClick }, p.command.label) : null))),
      /* le viste del modulo nella fascia delle sottoviste (richiesta 494): 40 px, un Tabs segmented sm; con meno di due viste la fascia non c'è, e le viste fisse Board/Lista/Calendario non ci sono più */
      p.header !== false && p.views && p.views.length > 1 ? h('div', { className: 'zr-board-subviews' },
        h(Tabs, { size: 'sm', 'aria-label': HL.views, value: p.view, onChange: p.onViewChange, items: p.views.map(function (v) { return { value: v.id, label: v.label, count: v.count, countLabel: v.countLabel }; }) })) : null,
      /* a destra «Filtra» col numero dei filtri attivi, come «Filtra» della FilterBar (richiesta 401), poi `aside` del modulo (richiesta 495) */
      p.header !== false && (p.onFilter || p.commands || p.aside || p.search || sorts.length || fCols.length) ? h('div', { className: cx('zr-board-cmdbar', p.search && 'has-search') }, h('div', { className: 'zr-board-cmds' }, p.commands || null),
        p.onFilter || p.aside || p.search || sorts.length || fCols.length ? h('div', { className: 'zr-board-cmdbar-r' },
          p.search ? h('div', { className: 'zr-board-search' }, p.search) : null, /* la ricerca del modulo prima di «Ordina»: è la prima a stringersi (revisione del lotto 0704, R15) */
          /* «Ordina» col suo menu e «Filtra» col pannello dei campi (richiesta 651); sotto i 720 px, con i campi del filtro, un pulsante solo «Filtra e ordina» */
          sorts.length ? h('button', { ref: sortBtn, type: 'button', className: cx('zr-btn zr-btn-secondary zr-btn-sm zr-board-sort', fCols.length && 'zr-board-wide', srt && 'is-on'), 'aria-haspopup': 'menu', 'aria-expanded': sortOpen,
            title: srt ? frase(srt, sort.dir) : undefined, onClick: function () { sm[1](!sortOpen); } },
            h(Icon, { name: 'sort', size: 16 }), h('span', { className: 'zr-board-sort-text' }, srt ? textOf(HL.sortNow, '{sort}', frase(srt, sort.dir)) : HL.sort)) : null, /* attivo: «Ordine: Scadenza, dalla data più vecchia», il testo è il nome (R8) */
          fCols.length ? h(FiltroPannello, { className: 'zr-board-wide', L: LD, loc: loc, num: num, opts: opzioniDi, cols: fCols, filters: filters, count: fAct.length, label: HL.filter, onApply: setFilters,
            ariaLabel: fAct.length ? HL.filter + ', ' + (fAct.length === 1 ? HL.filterOne : textOf(HL.filterActive, '{n}', num(fAct.length))) : undefined }) : null,
          fCols.length ? h(BarraFiltri, { L: LD, num: num, n: fAct.length, open: sheet, onOpen: function () { fs[1](true); } }) : null,
          !fCols.length && p.onFilter ? h(Button, { variant: 'secondary', size: 'sm', icon: 'filter', onClick: p.onFilter, 'aria-label': fc > 0 ? HL.filter + ', ' + (fc === 1 ? HL.filterOne : textOf(HL.filterActive, '{n}', String(fc))) : undefined },
            HL.filter, fc > 0 ? h('span', { key: 'n', className: 'zr-filter-count', 'aria-hidden': true }, fc) : null) : null,
          p.aside || null) : null) : null,
      moreOpen ? h(Menu, { anchor: jumpBtn.current, align: 'end', label: HL.more, onClose: function () { mo[1](false); },
        items: [{ label: HL.jumpTo, icon: 'list', onClick: function () { jm[1](true); } }].concat(p.menu || []) }) : null,
      jumpOpen ? h(Menu, { anchor: jumpBtn.current, align: 'end', label: HL.jumpTo, onClose: function () { jm[1](false); }, items: lists.map(function (l) { return { label: l.title, onClick: function () { jump(l); } }; }) }) : null,
      sortOpen ? h(Menu, { anchor: sortBtn.current, align: 'end', label: HL.sort, onClose: function () { sm[1](false); }, items: sortItems }) : null,
      fCols.length ? h(FiltroFoglio, { open: sheet, listName: p.listName, L: LD, loc: loc, num: num, opts: opzioniDi, tid: fid, cols: fCols, filters: filters, sort: sheet && sorts.length ? campoOrdine() : null, count: fAct.length, annRef: annIn,
        onSet: unFiltro, onClose: function () { fs[1](false); }, onClearAll: function () { setFilters({}); } }) : null,
      fCols.length ? h(AnnunciDT, { L: LD, num: num, sig: sigF, rows: tutte, srv: false, own: false, n: nVis, sheet: sheet, annIn: annIn }) : null,
      /* con un filtro: quante schede si vedono e le etichette da togliere (regola 10); con un ordine, al telefono, la sua etichetta con la ✕ «Ordina a mano» */
      fAct.length || srt ? h('div', { className: cx('zr-board-filtered', !fAct.length && 'is-sort-only') },
        fAct.length ? h('span', { className: 'zr-board-shown' }, textOf(textOf(textOf(HL.shownOf, '{n}', num(nVis)), '{total}', num(nAll)), '{list}', (nAll === 1 && p.itemName ? p.itemName : p.listName) || '').trim()) : null,
        srt ? h(Label, { className: 'zr-board-sorttag', removeLabel: HL.sortHandX, onRemove: function () { setSort(null); } }, frase(srt, sort.dir)) : null,
        fAct.length ? h(FiltriAttivi, { cols: fAct, filters: filters, L: LD, loc: loc, num: num, opts: opzioniDi, tagsRef: tagsRef,
          onRemove: function (k, i) { unFiltro(k, null); dopoTag.current = i; }, onClear: function () { setFilters({}); dopoTag.current = 0; } }) : null) : null,
      h('span', { className: 'zr-visually-hidden', 'aria-live': 'polite' }, said),
      h('span', { id: keysId, hidden: true }, T.listKeys),
      vuotaF ? h('div', { className: 'zr-board-empty' }, h(EmptyState, { compact: true, icon: 'filter', title: T.noResults, text: HL.tryFilters, action: h(Button, { variant: 'secondary', onClick: function () { setFilters({}); dopoTag.current = 0; } }, LD.clear) })) : null,
      h('div', { ref: lanes, className: cx('zr-lanes', lift && 'is-moving'), hidden: vuotaF || undefined, tabIndex: 0, role: 'region', 'aria-label': HL.lanes }, /* la fila che scorre di lato si raggiunge dal Tab e scorre con le frecce (richiesta 616) */
        vista.map(function (l, i) {
          var err = addErr && addErr.list === l.id ? addErr.text : null;
          var composer = addingIn === l.id ? h('div', { className: 'zr-composer' },
            h('textarea', {
              autoFocus: true, rows: 2, value: draft, placeholder: T.cardTitle, 'aria-label': T.cardTitleLabel, 'aria-invalid': err ? true : undefined, 'aria-describedby': err ? addErrId : undefined,
              onChange: function (e) { setDraft(e.target.value); if (addErr) setAddErr(null); },
              onKeyDown: function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); addCard(l.id); } if (e.key === 'Escape') { setAddingIn(null); setDraft(''); setAddErr(null); } }
            }),
            err ? h('p', { id: addErrId, className: 'zr-composer-error', role: 'alert' }, err) : null,
            h('div', { className: 'zr-composer-row' },
              h(Button, { size: 'sm', onClick: function () { addCard(l.id); } }, T.add),
              h(Button, { size: 'sm', variant: 'ghost', icon: 'close', 'aria-label': p.closeLabel || T.cancel, onClick: function () { setAddingIn(null); setDraft(''); setAddErr(null); } }))) : null;
          var src = (p.lists || []).filter(function (x) { return x.id === l.id; })[0] || l, wait = busyList === l.id; /* le funzioni di action e actions sono quelle del modulo di adesso, non della copia */
          var acts = (p.onRenameList ? [{ icon: 'edit', label: T.rename, onClick: function () { setEditingId(l.id); } }] : []).concat(src.actions || []);
          if (lists.length > 1 && !l.fixed) acts = acts.concat(acts.length ? [{ sep: true }] : [], [
            { icon: 'chevronLeft', label: T.moveLeft, disabled: i === 0 || !!busyList, onClick: function () { moveList(i, i - 1, 'menu'); } },
            { icon: 'chevron', label: T.moveRight, disabled: i === lists.length - 1 || !!busyList, onClick: function () { moveList(i, i + 1, 'menu'); } }]);
          var y = shiftOf(i), lifted = lift && lift.i === i;
          var handle = lists.length > 1 && !ro && !l.fixed ? h('button', { type: 'button', className: 'zr-col-handle', 'aria-disabled': busyList ? true : undefined, 'aria-label': textOf(T.moveList, '{title}', l.title), 'aria-describedby': keysId,
            onPointerDown: function (e) { grab(e, i); }, onPointerMove: pointerMove, onPointerUp: drop, onPointerCancel: function () { cancelLift(false); },
            onKeyDown: function (e) { handleKey(e, i); }, onBlur: function () { if (liftRef.current && liftRef.current.kb) cancelLift(true); } }, h(Icon, { name: 'menu', size: 16 })) : null;
          return h(KanbanColumn, {
            key: l.id, 'data-list-id': l.id, title: l.title, headingLevel: p.columnHeadingLevel, count: l.cards.length, total: fAct.length ? (l.total != null ? l.total : l.all) : l.total, meta: src.meta, countBeside: true, /* la riga sotto il titolo della lista, il numero accanto al nome (richiesta 637) */ limit: l.limit, blocks: l.blocks, kind: l.kind, threshold: l.threshold, rules: l.rules, empty: l.empty, action: src.action, texts: colTexts, 'aria-busy': wait || undefined,
            readOnly: ro, nameMaxLength: p.listNameMaxLength,
            onOpen: p.onOpenList ? function (e) { p.onOpenList(l.id, e); } : undefined, headingHref: src.headingHref, openLabel: src.openLabel || p.openLabel, /* il titolo della lista apre la lista, anche in sola lettura (richiesta 652) */
            isOver: overId === l.id && dragId != null, refused: refused && refused.list === l.id ? refused.reason : null,
            className: lifted ? 'is-lifted' : undefined, style: y ? { transform: 'translateX(' + y + 'px)' } : undefined,
            handle: handle, actions: acts,
            editing: editingId === l.id, onEditingChange: function (v) { if (!v) { setEditingId(null); refocus.current = { id: l.id, what: 'menu' }; } },
            onRename: p.onRenameList ? function (v) {
              var r = p.onRenameList(l, v);
              function apply() { if (!live.current) return; commit(cur.current.map(function (x) { return x.id === l.id ? Object.assign({}, x, { title: v }) : x; })); }
              if (r && typeof r.then === 'function') return r.then(function (x) { apply(); return x; });
              apply();
            } : undefined,
            composer: composer, onAdd: function () { setAddingIn(l.id); setDraft(''); setAddErr(null); },
            onDragOver: function (e) {
              if (!dragId) return;
              var why = reasonFor(l);
              if (why) { /* niente preventDefault: qui la scheda non si lascia */
                if (!refusedRef.current || refusedRef.current.list !== l.id) { refusedRef.current = { list: l.id, reason: why }; setRefused(refusedRef.current); sayRefusal(why); }
                if (overId !== null) setOverId(null); return;
              }
              e.preventDefault(); if (refusedRef.current) { refusedRef.current = null; setRefused(null); told.current.text = ''; }
              if (overId !== l.id) setOverId(l.id);
            },
            onDragLeave: function (e) { if (!e.currentTarget.contains(e.relatedTarget)) { setOverId(null); if (refusedRef.current && refusedRef.current.list === l.id && e.relatedTarget) { refusedRef.current = null; setRefused(null); } } },
            onDrop: function (e) { e.preventDefault(); if (dragId) move(dragId, l.id, null); setOverId(null); setDragId(null); edgeStop(); release(); }
          }, l.cards.map(function (c) {
            var wait = !!busy[c.id];
            var up = cardLift && cardLift.id === c.id;
            return h(KanbanCard, Object.assign({ key: c.id, texts: p.texts, headingLevel: p.cardHeadingLevel }, c, {
              votes: p.lists ? votes[c.id] : c.votes, meta: p.lists ? metas[c.id] : c.meta, sortNote: c.sortNote != null ? c.sortNote : srt && srt.note ? srt.note(c) : undefined, draggable: !wait && !ro, dragging: dragId === c.id, 'aria-busy': wait || undefined,
              className: up ? cx(c.className, 'is-lifted') : c.className, onKeyDown: function (e) { if (cardLiftRef.current) { cardKey(e, c.id); return; } if (c.onKeyDown) c.onKeyDown(e); if (!e.defaultPrevented) cardKey(e, c.id); }, /* con la scheda presa i tasti sono dello spostamento, non del modulo */
              onDragStart: function (e) { setDragId(c.id); dragRef.current = c.id; held.current = false; moved.current = false; told.current = { text: '', at: 0 }; edgeStart(e.clientX); try { e.dataTransfer.setData('text/plain', c.id); e.dataTransfer.effectAllowed = 'move'; } catch (x) {} },
              onDragEnd: function (e) { endDrag(e, c); },
              onDrop: function (e) { e.preventDefault(); e.stopPropagation(); if (dragId && dragId !== c.id) move(dragId, l.id, c.id); setOverId(null); setDragId(null); edgeStop(); release(); },
              onClick: p.onOpenCard ? function () { p.onOpenCard(withVotes(c)); } : undefined
            }));
          }));
        }),
        ro ? null : h(AddList, { label: T.addList, onClick: addList })),
      /* l'avviso della regola 5 sta in basso al centro, sopra la lavagna e fuori dal flusso: le liste non si spostano; lo dice già la zona viva (say), per questo il Toast non si annuncia da sé (revisione del lotto 0704, R3 e R5) */
      kept && srt ? h('div', { className: 'zr-board-notice' }, h(Toast, { tone: 'info', announce: false, actionLabel: HL.sortHandX, onClose: function () { kp[1](null); },
        onAction: function () { var k = kept; kp[1](null); sortRef.current = null; setSort(null); move(k.card, k.list, k.at); } }, HL.sortKept)) : null);
  }

export { KanbanBoard };
