// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È DealPipeline di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { Button } from './Button';
import { Label } from './Label';
import { useId } from './AppShell';
import { textOf } from './interni/textOf';
import { FiltroPannello, conData, useTouchDrag } from './interni/useTouchDrag';
import { KanbanColumn } from './KanbanColumn';
import { useEffect } from './interni/useEffect';
import { NF } from './interni/NF';
import { fmtNum } from './interni/fmtNum';
import { fmtMoney } from './interni/MONEY';
import { Field } from './Field';
import { useLabels } from './useLabels';
import { useCompLabels } from './interni/useCompLabels';
import { EmptyState } from './EmptyState';
import { PageHeader } from './PageHeader';
import { AnnunciDT, BarraFiltri, FiltriAttivi, FiltroFoglio, confrontaDT, filtroAttivo, giornoDT, opzioniFiltro, passaFiltro } from './interni/testiFiltro';
import { testiFiltro } from './interni/testiDelFiltro';
import { DATATABLE_TEXTS } from './interni/DATATABLE_TEXTS';
import { breakMoney } from './interni/breakMoney';
import { DealCard } from './DealCard';
import { Menu } from './Menu';
import '../../css/zeiras/KanbanBoard.css';

  var SAMPLE_STAGES = [
    { id: 'new', title: 'Nuovo lead', deals: [{ id: 'd1', title: 'Corso Leadership · 12 posti', company: 'Rossi Logistica', amount: 7200, owner: 'Luciano Castro', probability: 10, age: 2 }, { id: 'd2', title: 'Formazione PM interna', company: 'Studio Bianchi', amount: 3400, owner: 'Giulia Bianchi', probability: 10, age: 5 }] },
    { id: 'qual', title: 'Qualificato', deals: [{ id: 'd3', title: 'Certificazione PMP ×4', company: 'Nexa Srl', amount: 9800, owner: 'Marco Neri', probability: 30, age: 9 }] },
    { id: 'prop', title: 'Proposta', deals: [{ id: 'd4', title: 'Percorso manager 2027', company: 'Alfa Costruzioni', amount: 18500, owner: 'Luciano Castro', probability: 55, age: 18, stale: true }, { id: 'd5', title: 'Coaching team vendite', company: 'Verdi & Figli', amount: 4200, owner: 'Giulia Bianchi', probability: 50, age: 4 }] },
    { id: 'neg', title: 'Negoziazione', deals: [{ id: 'd6', title: 'Academy aziendale', company: 'Orion Spa', amount: 26000, owner: 'Marco Neri', probability: 75, age: 7 }] },
    { id: 'won', title: 'Vinto', deals: [{ id: 'd7', title: 'Workshop Agile', company: 'Blu Digital', amount: 2900, owner: 'Luciano Castro', probability: 100, age: 1 }] }
  ];
  /* Le somme per valuta (richiesta 592). Una somma è null (non si mostra) o una lista di { currency, amount }: valute diverse non si sommano mai.
     La valuta di una trattativa è la sua, o quella della lavagna (cy) */
  function dealCurs(deals, cy) { /* le valute delle trattative; quelle senza importo contano solo se non ce n'è altre */
    function of(ds) { var c = []; ds.forEach(function (d) { var x = d.currency || cy; if (c.indexOf(x) < 0) c.push(x); }); return c; }
    var c = of(deals.filter(function (d) { return d.amount; })); return c.length ? c : of(deals).length === 1 ? of(deals) : [cy];
  }
  function addMoney(list, c, v, added) { /* la riga della valuta c cambia di v; una valuta nuova entra in fondo (solo se added) ed esce quando torna a zero */
    var hit = false, n = list.map(function (x) { if (x.currency !== c) return x; hit = true; return Object.assign({}, x, { amount: Math.round((x.amount + v) * 1e6) / 1e6 }); });
    if (!hit && added && v) n.push({ currency: c, amount: v, added: true });
    return n.filter(function (x) { return !x.added || x.amount; });
  }
  /* sposta una trattativa nella fase `to`, alla posizione `at` (in fondo se -1); numero e totali passati dal modulo seguono lo spostamento (richiesta 1) */
  function dealMove(list, id, to, at, put, cy) {
    var deal = null, from = null;
    if (!list.some(function (s) { return s.id === to; })) return list;
    var n = list.map(function (s) { var ds = s.deals.filter(function (d) { if (d.id === id) { deal = d; from = s.id; return false; } return true; }); return ds.length === s.deals.length ? s : Object.assign({}, s, { deals: ds }); });
    if (!deal || from === to) return list;
    var x = put || deal, a = x.amount || 0, w = a * (x.probability || 0) / 100;
    function shift(s, k) {
      var o = Object.assign({}, s), was = list.filter(function (q) { return q.id === s.id; })[0].deals, cs = dealCurs(was, cy), c = x.currency || cy; if (o.count != null) o.count += k;
      [['total', a], ['weighted', w]].forEach(function (q) {
        var v = o[q[0]]; if (v == null || !q[1]) return;
        if (Array.isArray(v)) { if (x.currency || v.length < 2) o[q[0]] = addMoney(v, x.currency || (v[0] ? v[0].currency : cy), k * q[1], k > 0); return; } /* senza valuta, fra più valute, non si sa quale riga cambiare */
        if (cs.length > 1) { delete o[q[0]]; return; } /* un numero solo su valute diverse non vale niente: si torna a contare le carte */
        if (c === cy && cs[0] === cy) o[q[0]] = v + k * q[1]; /* nella valuta della lavagna resta un numero; in un'altra, o con due, diventa una lista */
        else o[q[0]] = addMoney(v ? [{ currency: cs[0], amount: v }] : [], c, k * q[1], k > 0);
      });
      return o;
    }
    return n.map(function (s) {
      if (s.id === from) return shift(s, -1);
      if (s.id !== to) return s;
      var o = shift(s, 1), ds = s.deals.slice(); if (at >= 0 && at < ds.length) ds.splice(at, 0, x); else ds.push(x); o.deals = ds; return o;
    });
  }
  function dealStageOf(list, id) { var r = null; list.forEach(function (s) { s.deals.forEach(function (d, i) { if (d.id === id) r = { stage: s.id, index: i, deal: d }; }); }); return r; }
  var DEAL_SUMS_TEXTS = { it: { total: 'Totale', deals: '{n} trattative', dealsOne: '1 trattativa', dealsMore: 'più di {n} trattative', probability: 'probabilità {p}', percent: '{p}%', moreCurrencies: '+ altre {n}', moreCurrenciesName: '+ altre {n} valute', fewerCurrencies: 'Mostra meno',
    /* ordinare e filtrare le trattative (richiesta 651): «Ordine iniziale» al posto di «A mano», perché trascinare cambia la fase e non il posto */
    sort: 'Ordina', sortHand: 'Ordine iniziale', sortHandX: 'Torna all\'ordine iniziale', sortOld: '{col}, dalla data più vecchia', sortNew: '{col}, dalla data più nuova', sortLow: '{col}, dal valore più basso', sortHigh: '{col}, dal valore più alto',
    sortAZ: '{col}, dalla A alla Z', sortZA: '{col}, dalla Z alla A', shownOf: '{n} di {total} {list}', noResults: 'Nessun risultato', countFiltered: '{n} di {total}', filterOne: '1 attivo', filterActive: '{n} attivi', sortNow: 'Ordine: {sort}', tryFilters: 'Prova a cambiare i filtri.' }, en: { total: 'Total', deals: '{n} deals', dealsOne: '1 deal', dealsMore: 'more than {n} deals', probability: 'probability {p}', percent: '{p}%', moreCurrencies: '+ {n} more', moreCurrenciesName: '+ {n} more currencies', fewerCurrencies: 'Show less',
    sort: 'Sort', sortHand: 'Original order', sortHandX: 'Back to original order', sortOld: '{col}, oldest first', sortNew: '{col}, newest first', sortLow: '{col}, lowest first', sortHigh: '{col}, highest first',
    sortAZ: '{col}, A to Z', sortZA: '{col}, Z to A', shownOf: '{n} of {total} {list}', noResults: 'No results', countFiltered: '{n} of {total}', filterOne: '1 active', filterActive: '{n} active', sortNow: 'Sort: {sort}', tryFilters: 'Try changing the filters.' }, es: { total: 'Total', deals: '{n} oportunidades', dealsOne: '1 oportunidad', dealsMore: 'más de {n} oportunidades', probability: 'probabilidad {p}', percent: '{p} %', moreCurrencies: '+ {n} más', moreCurrenciesName: '+ {n} más monedas', fewerCurrencies: 'Mostrar menos',
    sort: 'Ordenar', sortHand: 'Orden inicial', sortHandX: 'Volver al orden inicial', sortOld: '{col}, de la fecha más antigua', sortNew: '{col}, de la fecha más reciente', sortLow: '{col}, del valor más bajo', sortHigh: '{col}, del valor más alto',
    sortAZ: '{col}, de la A a la Z', sortZA: '{col}, de la Z a la A', shownOf: '{n} de {total} {list}', noResults: 'Sin resultados', countFiltered: '{n} de {total}', filterOne: '1 activo', filterActive: '{n} activos', sortNow: 'Orden: {sort}', tryFilters: 'Prueba a cambiar los filtros.' } }; /* sums="head": la frase del lettore di schermo nella lingua dell'app; le labels del modulo vincono (revisione del lotto 0574, R1) */
  var DEAL_EMPTY_TEXTS = { it: 'Nessuna trattativa', en: 'No deals', es: 'Ninguna oportunidad' }; /* il testo della colonna senza carte nella lingua dell'app; labels.empty vince, anche con {stage} (richiesta 358) */
  /* richiesta 644: la lavagna con mille carte. A ogni spostamento si ridisegnano solo le colonne toccate e, dentro, solo le carte cambiate: colonne e carte sono memoizzate.
     Le funzioni del modulo (onOpen, onMove, onMore, onSeeAll, formatAmount, dealActions) si chiamano all'ultima versione; testi e opzioni della lavagna, se cambiano, ridisegnano tutto, e così formatAmount e dealActions quando ne cambia il testo (una funzione scritta in linea con lo stesso testo non ridisegna) */
  function dealReuse(old, n) { /* stages nuova dal modulo: le fasi e le carte uguali a quelle che c'erano restano gli stessi oggetti, così la memo le riconosce */
    var by = {}; (old || []).forEach(function (s) { by[s.id] = s; });
    return n.map(function (s) {
      var o = by[s.id]; if (!o) return s; if (JSON.stringify(o) === JSON.stringify(s)) return o;
      var od = {}; (o.deals || []).forEach(function (d) { od[d.id] = d; });
      return Object.assign({}, s, { deals: (s.deals || []).map(function (d) { var x = od[d.id]; return x && JSON.stringify(x) === JSON.stringify(d) ? x : d; }) });
    });
  }
  var DealSlot = null, DealLane = null; /* React.memo al primo disegno: il bundle non chiama React quando si carica */
  function DealSlotBody(q) {
    var X = q.x.current, p = X.p, L = X.L, cy = X.cy, d = q.d, k = q.kind;
            var acts = (p.onOpen ? [{ label: L.openDeal, onClick: function () { q.x.current.p.onOpen(d); } }, { sep: true }] : []).concat(q.targets.filter(function (x) { return x.id !== q.sid; }).map(function (x) { return { label: textOf(L.moveTo, '{stage}', x.title), onClick: function () { q.x.current.move(d.id, x.id, true); } }; }));
            var extra = p.dealActions ? p.dealActions(d) || [] : [];
            extra = extra.map(function (a, i) { return a && a.onClick ? Object.assign({}, a, { onClick: function () { var P = q.x.current.p, z = P.dealActions ? (P.dealActions(d) || [])[i] : null; return (z && z.onClick ? z : a).onClick.apply(this, arguments); } }) : a; }); /* al clic la voce dell'ultima dealActions (rilievo 2) */
            if (extra.length) acts = acts.concat([{ sep: true }], extra);
            /* la scheda non è un role="button": dentro c'è il «⋯», che deve restare raggiungibile; «Apri» sta anche nel menu */
            return h(DealCard, Object.assign({ headingLevel: p.cardHeadingLevel, colorNames: p.colorNames, companyIcon: p.companyIcon, currency: cy, formatAmount: p.formatAmount ? function (v, c) { return q.x.current.money(v, false, c); } : undefined, ageLabel: p.labels && p.labels.days, ageTitle: p.labels && p.labels.daysTitle, amountMissingLabel: p.labels && p.labels.noAmount, staleLabel: p.labels && p.labels.stale, noDateLabel: p.labels && p.labels.noDate }, d, { sortNote: d.sortNote != null ? d.sortNote : X.srt && X.srt.note ? X.srt.note(d) : undefined, 'data-deal-id': d.id, className: cx(k !== 'open' && 'is-stage-' + k, d.className), busy: q.busy, actions: acts, actionsLabel: L.dealActions + ': ' + d.title,
              draggable: true, dragging: q.dragging, onDragStart: function (e) { q.x.current.setDrag(d.id); try { e.dataTransfer.setData('text/plain', d.id); } catch (x) {} }, onDragEnd: function () { var Y = q.x.current; Y.setDrag(null); Y.setOver(null); },
              onClick: p.onOpen ? function () { q.x.current.p.onOpen(d); } : undefined,
              onKeyDown: p.onOpen ? function (e) { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); q.x.current.p.onOpen(d); } } : undefined }));
  }
  function dealSlotEq(a, b) { return a.d === b.d && a.kind === b.kind && a.sid === b.sid && a.busy === b.busy && a.dragging === b.dragging && a.targets === b.targets && a.cview === b.cview; }
  function DealLaneBody(q) {
    var X = q.x.current, p = X.p, L = X.L, HT = X.HT, s = q.s, money = X.money, curBtn = X.curBtn;
        var k = q.kind, sum = X.sumOf(s), wsum = X.weightOf(s);
        var top = p.sums === 'head', cnt = s.filt ? s.deals.length : s.count != null ? s.count : s.hasMore ? s.deals.length + '+' : s.deals.length; /* con un filtro il numero delle carte che si vedono, mai «1+»: il filtro agisce sulle caricate (R12) */
        /* sums="head": sotto il titolo «n · %» e, su una riga sua, «Totale» e il totale della fase (richiesta 492); in fondo solo il ponderato; il lettore di schermo sente una frase sola (richiesta 436) */
        var pct = top && typeof s.percent === 'number' && isFinite(s.percent) ? textOf(HT.percent, '{p}', String(Math.round(s.percent))) : null;
        var nn = s.count != null ? s.count : s.deals.length, plus = s.count == null && s.hasMore, ns = typeof nn === 'number' ? NF.format(nn) : String(nn); /* il numero coi separatori, e «più di n» quando le schede non sono tutte (R2) */
        var meta = top ? [h('span', { key: 'v', className: 'zr-col-meta-n', 'aria-hidden': true }, [ns + (plus ? '+' : ''), pct].filter(Boolean).join(' · ')),
          sum ? X.shown(sum, s.id + ':t').map(function (x, i) { return h('span', { key: 't' + i, className: cx('zr-col-meta-tot', k !== 'open' && 'is-end', sum.length > 1 && !i && 'is-main'), 'aria-hidden': true }, i ? null : HT.total + ' ', breakMoney(money(x.amount, false, x.currency))); }) : null, /* «Totale 28.000 €» scritto, grigio sulle aperte e inchiostro su vinta e persa (richiesta 492) */
          h('span', { key: 's', className: 'zr-visually-hidden' }, [plus ? textOf(HT.dealsMore, '{n}', ns) : nn === 1 ? HT.dealsOne : textOf(HT.deals, '{n}', ns), pct ? textOf(HT.probability, '{p}', pct) : null, sum ? HT.total + ' ' + X.inline(sum) : null].filter(Boolean).join(', ')), sum ? curBtn(sum, s.id + ':t', HT.total + ', ' + s.title) : null] : undefined;
        /* stageWeighted={false}: niente ponderato in fondo alle fasi aperte, il ponderato sta solo nelle metriche in alto; predefinita true, come prima (richiesta 492) */
        var foot = [!top && sum ? X.footSum(sum, 't', L.total, null, false, s) : null,
          k === 'open' && wsum && p.stageWeighted !== false ? X.footSum(wsum, 'w', L.stageWeighted, !top && sum && 'is-sub', true, s) : null,
          k !== 'open' && p.onSeeAll ? h(Button, { key: 's', variant: 'ghost', size: 'sm', className: 'zr-col-see', onClick: function () { q.x.current.p.onSeeAll(s.id); } }, L.seeAll) : null];
        /* «Vedi tutte» anche nelle fasi aperte con altre trattative (seeAllOpen): il modulo apre l'Elenco coi filtri e l'ordine della lavagna (richiesta 651) */
        if (k === 'open' && s.hasMore && p.seeAllOpen && p.onSeeAll) foot[2] = h(Button, { key: 's', variant: 'ghost', size: 'sm', className: 'zr-col-see', onClick: function () { q.x.current.p.onSeeAll(s.id); } }, L.seeAll);
        var more = s.hasMore && p.onMore && !(k === 'open' && p.seeAllOpen && p.onSeeAll) ? h(Button, { key: 'more', variant: 'ghost', size: 'sm', className: 'zr-col-more', 'data-more': s.id, busy: !!s.loadingMore, onClick: function () { q.x.current.p.onMore(s.id); } }, L.more) : null;
        return h(KanbanColumn, { key: s.id, 'data-stage': s.id, title: s.title, headingLevel: p.columnHeadingLevel, meta: meta, count: cnt, total: s.filt ? s.all : undefined, texts: s.filt ? { noResults: HT.noResults, countFiltered: HT.countFiltered } : undefined, isOver: q.isOver, className: k === 'won' ? 'is-won' : undefined,
          onDragOver: function (e) { e.preventDefault(); var Y = q.x.current; if (Y.over !== s.id) Y.setOver(s.id); },
          onDragLeave: function (e) { if (!e.currentTarget.contains(e.relatedTarget)) q.x.current.setOver(function (o) { return o === s.id ? null : o; }); }, /* uscito il puntatore dalla colonna, anche fuori dalla lavagna, la colonna non resta segnata (richiesta 299) */
          onDrop: function (e) { e.preventDefault(); var Y = q.x.current; if (Y.drag) Y.move(Y.drag, s.id); Y.setDrag(null); Y.setOver(null); },
          composer: foot.some(Boolean) || p.stageWeighted !== false ? h('div', { className: 'zr-col-sums' }, foot[0], foot[1], foot[2]) : h(React.Fragment, null) }, /* con stageWeighted={false} e niente in fondo: nessuna riga e nessuno spazio, e non il «+» della KanbanColumn; senza la prop il contenitore resta, anche vuoto, come prima (richiesta 492) */
          s.deals.map(function (d) { return h(DealSlot, { key: d.id, x: q.x, d: d, kind: k, sid: s.id, targets: q.targets, cview: q.cview, busy: !!q.busy[d.id], dragging: q.drag === d.id }); }).concat(more ? [more] : [],
            !s.deals.length && !s.hasMore && !(s.count > 0) && !s.filt && L.empty ? [h('p', { key: 'empty', className: 'zr-col-empty' }, textOf(L.empty, '{stage}', s.title))] : [])); /* una fase senza trattative lo dice nel suo corpo, anche vinte e perse; con carte niente (richiesta 358) */
  }
  function vistaDealEq(a, b) { /* la fase vista è quella di prima se ha le stesse trattative, una per una, e gli stessi altri campi (revisione del lotto 0704, R7) */
    var ka = Object.keys(a), kb = Object.keys(b); if (ka.length !== kb.length || a.deals.length !== b.deals.length) return false;
    for (var i = 0; i < a.deals.length; i++) if (a.deals[i] !== b.deals[i]) return false;
    return ka.every(function (k) { return k === 'deals' || a[k] === b[k]; });
  }
  function dealLaneEq(a, b) { return a.s === b.s && a.kind === b.kind && a.isOver === b.isOver && a.drag === b.drag && a.busyKey === b.busyKey && a.targets === b.targets && a.view === b.view; }
  function DealPipeline(p) {
    var st = useState(function () { return JSON.parse(JSON.stringify(p.stages || SAMPLE_STAGES)); }), stages = st[0], setStages = st[1];
    var cur = useRef(stages); cur.current = stages;
    var dg = useState(null), drag = dg[0], setDrag = dg[1];
    var ov = useState(null), over = ov[0], setOver = ov[1];
    var pd = useState({}), busy = pd[0], setBusy = pd[1], pend = useRef({});
    var lv = useState(''), said = lv[0], setSaid = lv[1];
    var pm = useState(false), plMenu = pm[0], plBtn = useRef(null);
    var root = useRef(null), refocus = useRef(null), lastStages = useRef(null), live = useRef(true), lanes = useRef(null);
    useTouchDrag(lanes, 'data-deal-id', true); /* le carte anche col dito (richiesta 293) */
    var cy = p.currency || 'EUR', cw = useState({}), curOpen = cw[0], setCurOpen = cw[1]; /* curOpen: le somme con tutte le valute aperte, per fase */
    var adj = useRef({}), lastTotals = useRef(undefined);
    var HT = useCompLabels(DEAL_SUMS_TEXTS, p.labels);
    /* ordinare e filtrare le trattative (richiesta 651), come la KanbanBoard: stato proprio o del modulo, ordine per tutte le fasi insieme, vuoti in fondo nei due versi.
       Niente «A mano»: trascinare cambia la fase, e con un ordine la trattativa va al posto che l'ordine le dà, senza avviso */
    var LD = testiFiltro(useCompLabels(DATATABLE_TEXTS, p.labels, 'DataTable')), loc = p.locale, nf = null;
    if (loc) try { nf = new Intl.NumberFormat(loc); } catch (e) { loc = null; }
    var num = nf ? function (v) { return nf.format(v); } : fmtNum, fid = useId('dpf');
    var so = useState(p.defaultSort || null), sortOwn = p.sort !== undefined, sort = sortOwn ? p.sort : so[0];
    function setSort(v) { if (!sortOwn) so[1](v); if (p.onSort) p.onSort(v); }
    var fo = useState(p.defaultFilters || {}), filtersOwn = p.filters !== undefined, filters = (filtersOwn ? p.filters : fo[0]) || {};
    var fRef = useRef(filters), tagsRef = useRef(null), dopoTag = useRef(-1), fs = useState(false), sheet = fs[0], annIn = useRef(null); fRef.current = filters;
    var sm = useState(false), sortOpen = sm[0], sortBtn = useRef(null);
    function setFilters(v) { dopoTag.current = -1; fRef.current = v; if (!filtersOwn) fo[1](v); if (p.onFilterChange) p.onFilterChange(v); }
    function unFiltro(k, v) { var n = Object.assign({}, fRef.current); if (v) n[k] = v; else delete n[k]; setFilters(n); }
    var sorts = p.sorts || [], srt = sort ? sorts.filter(function (x) { return x.key === sort.key; })[0] || null : null;
    var fCols = p.filterFields || [], fAct = fCols.filter(function (c) { return filtroAttivo(filters[c.key]); }), sigF = JSON.stringify(filters), sigS = srt ? srt.key + ':' + sort.dir : '';
    function frase(x, d) { var a = d !== 'desc', k = x.kind === 'date' ? (a ? 'sortOld' : 'sortNew') : x.kind === 'number' ? (a ? 'sortLow' : 'sortHigh') : (a ? 'sortAZ' : 'sortZA'); return textOf(HT[k], '{col}', x.label || String(x.key)); }
    var L = Object.assign({ overline: 'CRM', title: 'Pipeline vendite', open: 'Aperte', weighted: 'Ponderate', filter: 'Filtra', newDeal: 'Nuova trattativa', total: 'Totale', stageWeighted: 'Ponderato', more: 'Mostra altre', seeAll: 'Vedi tutte', openDeal: 'Apri', moveTo: 'Sposta in {stage}', moved: '{deal} spostata in {stage}', back: '{deal} resta in {stage}', dealActions: 'Azioni rapide', pipeline: 'Pipeline', empty: DEAL_EMPTY_TEXTS[useLabels().lang] || DEAL_EMPTY_TEXTS.it }, p.labels || {});
    React.useEffect(function () { live.current = true; return function () { live.current = false; }; }, []);
    function kindOf(s) { return s.kind || (s.id === 'won' ? 'won' : s.id === 'lost' ? 'lost' : 'open'); }
    function set(n) { cur.current = n; setStages(n); }
    /* lo stesso testo detto due volte si sente due volte */
    function say(x) { setSaid(function (v) { return v === x ? x + '\u00a0' : x; }); }
    /* quanto cambiano aperte e ponderate della testa se la trattativa passa da una fase all'altra */
    function delta(list, deal, from, to) {
      var k = {}; list.forEach(function (s) { k[s.id] = kindOf(s); });
      var g = (k[to] === 'open' ? 1 : 0) - (k[from] === 'open' ? 1 : 0), a = deal.amount || 0;
      return { cur: deal.currency || '', open: g * a, weighted: g * a * (deal.probability || 0) / 100 };
    }
    function bump(d, k) { var o = adj.current[d.cur] || { open: 0, weighted: 0 }, n = {}; n[d.cur] = { open: o.open + k * d.open, weighted: o.weighted + k * d.weighted }; adj.current = Object.assign({}, adj.current, n); } /* per valuta: '' è la carta che non la dice */
    function dealEl(rt, id) { /* la carta cercata per id nella sua fase, senza scorrere le carte di tutta la lavagna (richiesta 665) */
      var w = dealStageOf(cur.current, id), q = function (v) { return '="' + String(v).replace(/["\\]/g, '\\$&') + '"]'; }, c = null;
      try { var col = w && rt.querySelector('[data-stage' + q(w.stage)); return (col || rt).querySelector('[data-deal-id' + q(id)) || (col ? rt.querySelector('[data-deal-id' + q(id)) : null); }
      catch (e) { Array.prototype.forEach.call(rt.querySelectorAll('[data-deal-id]'), function (el) { if (el.getAttribute('data-deal-id') === id) c = el; }); return c; } /* un id che non sta in un selettore (un a capo): la ricerca di prima */
    }
    function keep() { var a = document.activeElement; if (!a || !root.current || !root.current.contains(a)) return null; var m = a.getAttribute('data-more'); return { el: a, id: a.getAttribute('data-deal-id'), more: m, n: m ? (cur.current.filter(function (s) { return s.id === m; })[0] || { deals: [] }).deals.length : 0 }; }
    /* stages controllata: il modulo la rinnova (anche ogni 20 s); gli spostamenti che aspettano il modulo restano dove sono, e il fuoco resta dov'era (richiesta 1) */
    React.useEffect(function () {
      if (!p.stages) return;
      var j = JSON.stringify(p.stages);
      if (lastStages.current === null) { lastStages.current = j; return; }
      if (j === lastStages.current) return;
      lastStages.current = j;
      var n = dealReuse(cur.current, JSON.parse(j)); /* le fasi che non cambiano restano gli stessi oggetti: non si ridisegnano (richiesta 644) */
      Object.keys(pend.current).forEach(function (id) { var w = dealStageOf(n, id), to = pend.current[id].to; if (w && w.stage !== to) n = dealMove(n, id, to, -1, Object.assign({}, w.deal, { age: 0 }), cy); });
      /* il fuoco chiesto da uno spostamento (il modulo che rimanda onChange come stages) vale per le fasi nuove; altrimenti si tiene dov'è */
      var k = keep(), q = refocus.current; if (k) refocus.current = q && q.acts ? { id: q.id, acts: true } : k; if (refocus.current) refocus.current.for = n; set(n); /* il ritorno al «⋯» chiesto da «Sposta in…» annullato resta (richiesta 490, R1) */
    }, [p.stages]);
    /* i totali della testa dal modulo: le correzioni degli spostamenti valgono finché non arrivano totali nuovi; da lì restano solo quelle degli spostamenti che aspettano ancora il modulo */
    var tj = JSON.stringify(p.totals || null);
    if (lastTotals.current !== tj) { if (lastTotals.current !== undefined) { adj.current = {}; Object.keys(pend.current).forEach(function (id) { bump(pend.current[id].d, 1); }); } lastTotals.current = tj; }
    React.useEffect(function () {
      var r = refocus.current; if (!r || !root.current || r.for && r.for !== stages) return; refocus.current = null; /* aspetta il disegno con le fasi per cui è stato chiesto */
      /* annullato «Sposta in…» dal «⋯»: il fuoco torna sul «⋯» della carta, dopo che il menu chiuso l'ha reso alla carta; non se nel frattempo è andato altrove (richiesta 490) */
      if (r.acts) { var rt = root.current; setTimeout(function () { var c = null, x = document.activeElement; c = dealEl(rt, r.id); var b = c && c.querySelector('.zr-card-actions'); if (b && document.contains(b) && (!x || x === document.body || c.contains(x))) b.focus(); }, 0); return; }
      var a = document.activeElement; if (a && a !== document.body && document.contains(a)) return;
      if (r.el && document.contains(r.el)) { r.el.focus(); return; }
      if (r.id) { var e = dealEl(root.current, r.id); if (e) e.focus(); return; } /* la carta cercata per id, senza scorrere tutte le carte della lavagna (richiesta 665) */
      /* «Mostra altre» sparito con l'ultima pagina: il fuoco va alla prima scheda arrivata, o all'ultima della fase */
      if (r.more) { var col = root.current.querySelector('[data-stage="' + r.more.replace(/["\\]/g, '') + '"]'), cs = col ? col.querySelectorAll('[data-deal-id]') : []; var t = cs[r.n] || cs[cs.length - 1]; if (t) t.focus(); }
    });
    function money(v, round, c) { c = c || cy; if (p.formatAmount && (c === cy || p.formatAmount.length > 1)) try { return p.formatAmount(v, c); } catch (e) {} return fmtMoney(round ? Math.round(v) : v, c); } /* una formatAmount che non prende la valuta scrive solo quella della lavagna (richiesta 592) */ /* totali e ponderati scritti dal modulo, nella sua valuta e lingua (richiesta 190); se la sua funzione sbaglia, come prima */
    function stageTitle(id) { var s = cur.current.filter(function (x) { return x.id === id; })[0]; return s ? s.title : ''; }
    function told(k, deal, id) { return textOf(textOf(L[k], '{deal}', deal.title), '{stage}', stageTitle(id)); }
    /* spostare: trascinando, o con «Sposta in…» dal «⋯». onMove può fermarlo: false lo ferma prima, una Promise rifiutata o risolta a false riporta la scheda dov'era */
    function move(id, to, keys) {
      var w = dealStageOf(cur.current, id);
      if (!w || w.stage === to || pend.current[id] || !cur.current.some(function (s) { return s.id === to; })) return;
      var r; if (p.onMove) { try { r = p.onMove(w.deal, to, w.stage); } catch (e) { r = false; } }
      if (r === false) { if (keys) { refocus.current = { id: id, acts: true }; say(told('back', w.deal, w.stage)); } return; }
      var d = delta(cur.current, w.deal, w.stage, to);
      var n = dealMove(cur.current, id, to, -1, Object.assign({}, w.deal, { age: 0 }), cy);
      if (keys) { refocus.current = { id: id, for: n }; var fa = document.activeElement; if (fa && fa !== document.body && root.current && root.current.contains(fa)) fa.blur(); } /* il fuoco lascia la carta prima che si sposti: gli stili si ricalcolano una volta, quando arriva sulla carta nella fase nuova, non anche alla carta tolta (richiesta 644) */
      bump(d, 1); set(n); if (p.onChange) p.onChange(n);
      if (keys) say(told('moved', w.deal, to));
      if (!r || typeof r.then !== 'function') return;
      pend.current[id] = { to: to, d: d }; setBusy(Object.assign({}, pend.current));
      function end(ok) {
        if (!live.current) return; /* smontata nel frattempo (un'altra pipeline): niente più onChange */
        delete pend.current[id]; setBusy(Object.assign({}, pend.current));
        if (ok !== false) return;
        var now = dealStageOf(cur.current, id); if (!now) return;
        var a = document.activeElement, mine = !a || a === document.body || a.getAttribute('data-deal-id') === id;
        var m = dealMove(cur.current, id, w.stage, w.index, Object.assign({}, now.deal, { age: w.deal.age }), cy);
        if (m === cur.current) return;
        if (mine || keys) refocus.current = { id: id, for: m, acts: keys }; /* partito dal «⋯»: torna lì anche se il no arriva col fuoco nel dialogo del modulo (richiesta 493) */
        bump(delta(cur.current, now.deal, now.stage, w.stage), 1); set(m); if (p.onChange) p.onChange(m);
        if (mine || keys) say(told('back', w.deal, w.stage));
      }
      r.then(end, function () { end(false); });
    }
    /* un numero che non si conosce non si mostra: con una parte delle trattative (hasMore, count) la somma di quelle caricate sarebbe sbagliata */
    function partial(s) { return s.hasMore || s.count != null && s.count !== s.deals.length; }
    /* una somma del modulo: null = non disponibile; una lista, una voce per valuta; un numero vale solo se le trattative hanno una valuta sola. Senza, si contano le carte (richiesta 592) */
    function given(v, curs) { if (v === null) return null; if (Array.isArray(v)) { v = v.filter(function (x) { return x && x.currency && x.amount != null; }); return v.length ? v : [{ currency: cy, amount: 0 }]; } return curs.length > 1 ? null : [{ currency: curs[0], amount: v }]; }
    function sums(s, key, of) {
      var curs = dealCurs(s.deals, cy); if (s[key] !== undefined) return given(s[key], curs);
      return partial(s) || curs.length > 1 ? null : [{ currency: curs[0], amount: s.deals.reduce(function (b, d) { return b + of(d); }, 0) }];
    }
    function sumOf(s) { return sums(s, 'total', function (d) { return d.amount || 0; }); }
    function weightOf(s) { return sums(s, 'weighted', function (d) { return (d.amount || 0) * (d.probability || 0) / 100; }); }
    /* la vista: ogni fase con le trattative che passano i filtri, nell'ordine scelto; stessi oggetti finché non cambiano fasi, ordine o filtri (memo, richiesta 644).
       Con un filtro numero, totale e ponderato della fase, e Aperte e Ponderate in testa, contano solo le trattative che si vedono (regola 10) */
    var oggi = giornoDT(new Date());
    var vprev = useRef({}); /* le fasi viste di prima: una che non cambia resta lo stesso oggetto, e la colonna non si ridisegna (R7) */
    var vista = React.useMemo(function () {
      if (!srt && !fAct.length) { vprev.current = {}; return stages; }
      var cmp = srt ? confrontaDT(conData(srt.value || srt.sortValue || function (d) { return d[srt.key]; }), sort.dir, loc) : null, prev = vprev.current, next = {};
      var out = stages.map(function (s) {
        var ds = fAct.length ? s.deals.filter(function (d) { return fAct.every(function (f) { return passaFiltro(f, filters[f.key], d, oggi, loc); }); }) : s.deals.slice(); if (cmp) ds.sort(cmp);
        var v = fAct.length ? Object.assign({}, s, { deals: ds, all: s.count != null ? s.count : s.deals.length, filt: true, count: undefined, total: undefined, weighted: undefined }) : Object.assign({}, s, { deals: ds });
        if (prev[s.id] && vistaDealEq(prev[s.id], v)) v = prev[s.id]; next[s.id] = v; return v;
      });
      vprev.current = next; return out;
    }, [stages, sigS, sigF, oggi, loc]);
    var tutte = [].concat.apply([], stages.map(function (s) { return s.deals; })), nVis = 0, nAll = 0;
    vista.forEach(function (s) { nVis += s.deals.length; nAll += s.all != null ? s.all : s.deals.length; });
    var vuotaF = fAct.length > 0 && nVis === 0;
    function opzioniDi(c) { return (c.filter.type || 'values') === 'values' ? opzioniFiltro(c, tutte, filters[c.key] && filters[c.key].values, loc) : null; }
    var sortItems = [{ label: HT.sortHand, checked: !srt, onClick: function () { setSort(null); } }].concat([].concat.apply([], sorts.map(function (x) {
      return ['asc', 'desc'].map(function (d) { return { label: frase(x, d), checked: srt === x && sort.dir === d, onClick: function () { setSort({ key: x.key, dir: d }); } }; });
    })));
    function campoOrdine() {
      return h(Field, { label: LD.sortBy, options: [{ value: '', label: HT.sortHand }].concat([].concat.apply([], sorts.map(function (x) { return [{ value: x.key + ':asc', label: frase(x, 'asc') }, { value: x.key + ':desc', label: frase(x, 'desc') }]; }))),
        value: srt ? sort.key + ':' + sort.dir : '', onChange: function (e) { var v = e.target.value.split(':'); setSort(v[0] ? { key: v[0], dir: v[1] } : null); } });
    }
    useEffect(function () { /* tolta un'etichetta il fuoco va alla seguente, e senza etichette alla fila delle fasi (come la KanbanBoard) */
      var i = dopoTag.current; if (i < 0) return; dopoTag.current = -1;
      var d = lanes.current ? lanes.current.ownerDocument : document, a = d.activeElement;
      if (a && a !== d.body && !(tagsRef.current && tagsRef.current.contains(a))) return;
      var xs = tagsRef.current ? tagsRef.current.querySelectorAll('.zr-label-x') : [], t = xs[Math.min(i, xs.length - 1)] || root.current.querySelector('.zr-board-filter'); if (t) t.focus(); /* senza etichette a «Filtra»: mai al body, anche quando il filtro lo toglie «Togli i filtri» del vuoto */
    }, [fAct.map(function (c) { return c.key; }).join('\u0001')]);
    var openStages = vista.filter(function (s) { return kindOf(s) === 'open'; });
    var T = p.totals || {};
    /* la testa: i totali del modulo con le correzioni degli spostamenti, ognuna sulla sua valuta; senza, le somme delle fasi aperte, valuta per valuta */
    function headSum(v, key, of) {
      if (v === undefined) {
        var all = []; return openStages.every(function (s) { var l = of(s); if (l) l.forEach(function (x) { if (x.amount || l.length > 1) all = addMoney(all, x.currency, x.amount, true); }); return l; }) ? all.length ? all : [{ currency: cy, amount: 0 }] : null;
      }
      var curs = []; openStages.forEach(function (s) { dealCurs(s.deals, cy).concat((Array.isArray(s.total) ? s.total : []).map(function (x) { return x.currency; })).forEach(function (c) { if (curs.indexOf(c) < 0 && (c !== cy || s.deals.some(function (d) { return d.amount; }))) curs.push(c); }); });
      Object.keys(adj.current).forEach(function (c) { if (c && adj.current[c][key] && curs.indexOf(c) < 0) curs.push(c); });
      var l = given(v, curs.length ? curs : [cy]); if (!l) return null;
      var one = !Array.isArray(v) || l.length < 2;
      Object.keys(adj.current).forEach(function (c) { var d = adj.current[c][key]; if (d && (c || one)) l = addMoney(l, c || l[0].currency, d, d > 0); });
      return l;
    }
    function inline(l, round) { return l.map(function (x) { return money(x.amount, round, x.currency); }).join(', '); }
    var total = headSum(fAct.length ? undefined : T.open, 'open', sumOf), weighted = headSum(fAct.length ? undefined : T.weighted, 'weighted', weightOf);
    var sub = [total ? L.open + ' ' + inline(total) : null, weighted ? L.weighted + ' ' + inline(weighted, true) : null].filter(Boolean).join(' · ');
    /* più pipeline (piano Team): il menu accanto alle azioni, solo se ce n'è più d'una */
    /* più valute: una riga per valuta; oltre tre se ne vedono due e «+ altre N», che apre e richiude le altre (richiesta 592) */
    function shown(l, key) { return l.length > 3 && !curOpen[key] ? l.slice(0, 2) : l; }
    function curBtn(l, key, title) {
      if (l.length <= 3) return null; var on = !!curOpen[key], n = String(l.length - 2);
      return h('button', { key: 'cb', type: 'button', className: 'zr-cur-more', 'aria-expanded': on, 'aria-label': (on ? HT.fewerCurrencies : textOf(HT.moreCurrenciesName, '{n}', n)) + ': ' + title, onClick: function () { var o = {}; o[key] = !on; setCurOpen(Object.assign({}, curOpen, o)); } }, on ? HT.fewerCurrencies : textOf(HT.moreCurrencies, '{n}', n));
    }
    function footSum(l, key, name, cls, round, title) {
      if (l.length < 2) return h('div', { key: key, className: cx('zr-col-sum', cls) }, h('span', null, name), h('strong', null, breakMoney(money(l[0].amount, round, l[0].currency))));
      var k = title.id + ':' + key;
      return h('div', { key: key, className: cx('zr-col-sum is-multi', cls) }, h('span', null, name), h('div', { className: 'zr-cur' }, h('ul', { className: 'zr-cur-list' }, shown(l, k).map(function (x, i) { return h('li', { key: x.currency }, i ? breakMoney(money(x.amount, round, x.currency)) : h('strong', null, breakMoney(money(x.amount, round, x.currency)))); })), curBtn(l, k, name + ', ' + title.title)));
    }
    var pls = p.pipelines || [], pl = pls.filter(function (x) { return x.id === p.pipelineId; })[0] || pls[0];
    var plPick = pls.length > 1 ? h('button', { key: 'p', ref: plBtn, type: 'button', className: 'zr-btn zr-btn-secondary zr-btn-sm zr-deal-pipeline', 'aria-haspopup': 'menu', 'aria-expanded': plMenu, 'aria-label': L.pipeline + ': ' + pl.name, onClick: function () { pm[1](!plMenu); } },
      h('span', null, pl.name), h(Icon, { name: 'chevronDown', size: 16 })) : null;
    var cmds = [p.search ? h('div', { key: 'q', className: 'zr-board-search' }, p.search) : null, /* la ricerca del modulo prima di «Ordina»: la prima a stringersi (R15) */
      sorts.length ? h('button', { key: 'o', ref: sortBtn, type: 'button', className: cx('zr-btn zr-btn-secondary zr-btn-sm zr-board-sort', fCols.length && 'zr-board-wide', srt && 'is-on'), 'aria-haspopup': 'menu', 'aria-expanded': sortOpen,
        title: srt ? frase(srt, sort.dir) : undefined, onClick: function () { sm[1](!sortOpen); } },
        h(Icon, { name: 'sort', size: 16 }), h('span', { className: 'zr-board-sort-text' }, srt ? textOf(HT.sortNow, '{sort}', frase(srt, sort.dir)) : HT.sort)) : null, /* attivo: «Ordine: Chiusura prevista, dalla data più vecchia», il testo è il nome (R8) */
      fCols.length ? h(FiltroPannello, { key: 'f', className: 'zr-board-wide', L: LD, loc: loc, num: num, opts: opzioniDi, cols: fCols, filters: filters, count: fAct.length, label: L.filter, onApply: setFilters,
        ariaLabel: fAct.length ? L.filter + ', ' + (fAct.length === 1 ? HT.filterOne : textOf(HT.filterActive, '{n}', num(fAct.length))) : undefined }) : null,
      fCols.length ? h(BarraFiltri, { key: 'b', L: LD, num: num, n: fAct.length, open: sheet, onOpen: function () { fs[1](true); } }) : null].filter(Boolean);
    var acts = cmds.concat(fCols.length ? [] : [h(Button, { key: 'f', variant: 'secondary', size: 'sm', icon: 'filter', onClick: p.onFilter }, L.filter)], [h(Button, { key: 'n', size: 'sm', icon: 'plus', onClick: p.onNew }, L.newDeal)]);
    /* compact: «Filtra» e «Nuova» in un contenitore loro, così vanno a capo insieme e restano a destra (richiesta 431) */
    var actions = p.compact ? [plPick, h('span', { key: 'a', className: 'zr-board-head-acts' }, acts)] : [plPick].concat(acts);
    /* header={false}: la testata (h1, somme, menu delle pipeline, «Filtra», «Nuova») la mette il modulo sopra la lavagna; l'annuncio e il resto restano (richiesta 410) */
    /* richiesta 644: i valori dell'ultimo disegno per colonne e carte memoizzate; le fasi per «Sposta in…» restano lo stesso elenco finché non cambiano nomi o ordine */
    if (!DealLane) { DealLane = React.memo(DealLaneBody, dealLaneEq); DealSlot = React.memo(DealSlotBody, dealSlotEq); }
    var fx = useRef(null); fx.current = { p: p, L: L, HT: HT, cy: cy, srt: srt, money: money, move: move, setDrag: setDrag, setOver: setOver, drag: drag, over: over, sumOf: sumOf, weightOf: weightOf, shown: shown, curBtn: curBtn, footSum: footSum, inline: inline };
    var tk = JSON.stringify(stages.map(function (s) { return [s.id, s.title]; }));
    var targets = React.useMemo(function () { return stages.map(function (s) { return { id: s.id, title: s.title }; }); }, [tk]);
    var cview = JSON.stringify([L, HT, cy, p.colorNames, p.companyIcon === undefined ? 0 : [p.companyIcon], p.cardHeadingLevel, p.columnHeadingLevel, p.sums, p.stageWeighted, !!p.onOpen, !!p.onSeeAll, !!p.onMore, p.formatAmount ? String(p.formatAmount) : 0, p.dealActions ? String(p.dealActions) : 0, sigS, srt && srt.note ? String(srt.note) : 0]), view = cview + JSON.stringify(curOpen); /* companyIcon: assente e null sono diversi (rilievo 1); curOpen solo per le colonne (rilievo 4) */
    var dragIn = drag ? (dealStageOf(stages, drag) || {}).stage : null, busyIn = {}, vById = {}; vista.forEach(function (s) { vById[s.id] = s; });
    Object.keys(busy).forEach(function (id) { var w = dealStageOf(stages, id); if (w) busyIn[w.stage] = (busyIn[w.stage] || '') + JSON.stringify(id); });
    var head = p.header !== false; /* compact: da 1280 px la testata su una riga, ~46 px (richiesta 431); sotto, e senza la prop, come prima */
    return h('div', { ref: root, className: 'zr-board' },
      head ? h('div', { className: cx('zr-board-head zr-board-head-plain', p.compact && 'is-compact') },
        h(PageHeader, { overline: L.overline, title: p.title || L.title, subtitle: sub || undefined, actions: actions })) : null,
      head && plMenu && plPick ? h(Menu, { anchor: plBtn.current, align: 'end', label: L.pipeline, onClose: function () { pm[1](false); },
        items: pls.map(function (x) { return { label: x.name, checked: x.id === pl.id, onClick: function () { if (x.id !== pl.id && p.onPipeline) p.onPipeline(x.id); } }; }) }) : null,
      !head && cmds.length ? h('div', { className: cx('zr-board-cmdbar', p.search && 'has-search') }, h('div', { className: 'zr-board-cmds' }), h('div', { className: 'zr-board-cmdbar-r' }, cmds)) : null, /* header={false}: «Ordina» e «Filtra» restano della lavagna */
      sortOpen ? h(Menu, { anchor: sortBtn.current, align: 'end', label: HT.sort, onClose: function () { sm[1](false); }, items: sortItems }) : null,
      fCols.length ? h(FiltroFoglio, { open: sheet, listName: p.listName, L: LD, loc: loc, num: num, opts: opzioniDi, tid: fid, cols: fCols, filters: filters, sort: sheet && sorts.length ? campoOrdine() : null, count: fAct.length, annRef: annIn,
        onSet: unFiltro, onClose: function () { fs[1](false); }, onClearAll: function () { setFilters({}); } }) : null,
      fCols.length ? h(AnnunciDT, { L: LD, num: num, sig: sigF, rows: tutte, srv: false, own: false, n: nVis, sheet: sheet, annIn: annIn }) : null,
      fAct.length || srt ? h('div', { className: cx('zr-board-filtered', !fAct.length && 'is-sort-only') },
        fAct.length ? h('span', { className: 'zr-board-shown' }, textOf(textOf(textOf(HT.shownOf, '{n}', num(nVis)), '{total}', num(nAll)), '{list}', (nAll === 1 && p.itemName ? p.itemName : p.listName) || '').trim()) : null,
        srt ? h(Label, { className: 'zr-board-sorttag', removeLabel: HT.sortHandX, onRemove: function () { setSort(null); } }, frase(srt, sort.dir)) : null,
        fAct.length ? h(FiltriAttivi, { cols: fAct, filters: filters, L: LD, loc: loc, num: num, opts: opzioniDi, tagsRef: tagsRef,
          onRemove: function (k, i) { unFiltro(k, null); dopoTag.current = i; }, onClear: function () { setFilters({}); dopoTag.current = 0; } }) : null) : null,
      h('span', { className: 'zr-visually-hidden', 'aria-live': 'polite' }, said),
      vuotaF ? h('div', { className: 'zr-board-empty' }, h(EmptyState, { compact: true, icon: 'filter', title: HT.noResults, text: HT.tryFilters, action: h(Button, { variant: 'secondary', onClick: function () { setFilters({}); dopoTag.current = 0; } }, LD.clear) })) : null,
      h('div', { ref: lanes, className: 'zr-lanes', hidden: vuotaF || undefined }, stages.map(function (s) {
        return h(DealLane, { key: s.id, x: fx, s: vById[s.id] || s, kind: kindOf(s), isOver: !!(over === s.id && drag), drag: drag && dragIn === s.id ? drag : null, busy: busy, busyKey: busyIn[s.id] || '', targets: targets, view: view, cview: cview });
      })));
  }

export { DealPipeline };
