// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È DataTable di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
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
import { useEffect } from './interni/useEffect';
import { fmtNum } from './interni/fmtNum';
import { Field } from './Field';
import { Checkbox } from './Checkbox';
import { useCompLabels } from './interni/useCompLabels';
import { Alert } from './Alert';
import { Dialog } from './Dialog';
import { EmptyState } from './EmptyState';
import { Skeleton } from './Skeleton';
import { DATATABLE_TEXTS, colonneMostrate } from './interni/DATATABLE_TEXTS';
import { fuoriDallaRiga } from './interni/ROW_CONTROLS';
import { DT_PRESETS, FiltroCampi, FiltroImbuto, dimensioneLetta, dimensioneScritta, erroreFiltro, filtroAttivo, giornoDT, opzioniFiltro, passaFiltro, pieno, vuotoDT } from './interni/righeLette';
import { breakMoney } from './interni/breakMoney';
import { Pager } from './Pager';
import '../../css/zeiras/DataTable.css';

  var DATATABLE_ONMORE_DETTO = false; /* l'avviso di onMore deprecato esce una volta sola, non a ogni tabella */
  function DataTable(p) {
    var tutte = p.columns || [], cols = colonneMostrate(tutte, p.visibleColumns), rows = p.rows || [], tid = useId('tbl');
    var body = useRef(null), pressoDaControllo = useRef(false);
    /* la colonna delle azioni di riga (l'ultima, senza titolo visibile) resta ferma a destra quando la tabella è più larga del riquadro (richiesta 455):
       ferma solo allora (is-wide), e con lo sfondo e il bordo solo quando sotto passa altro (is-under): la tabella che ci sta resta com'era */
    var actK = cols.length > 1 && !cols[cols.length - 1].label ? cols.length - 1 : -1, fit = p.cardsBelow > 0, scr = useRef(null), un = useState(0), under = un[0], setUnder = un[1];
    /* con cardsBelow le schede le decide il CSS dal riquadro (richiesta 608): qui si legge se ci sono, perché la finestra non lo dice */
    function aSchede() { var tb = body.current, w = tb && tb.ownerDocument.defaultView; return !!w && w.getComputedStyle(tb).display === 'block'; }
    React.useEffect(function () {
      var el = scr.current; if (actK < 0 || !el) { setUnder(0); return; }
      function f() { var d = fit && aSchede() ? 0 : el.scrollWidth - el.clientWidth; setUnder(d > 1 ? (d - Math.abs(el.scrollLeft) > 1 ? 2 : 1) : 0); }
      f(); el.addEventListener('scroll', f, { passive: true });
      var ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(f) : null; if (ro) { ro.observe(el); if (el.firstChild) ro.observe(el.firstChild); }
      return function () { el.removeEventListener('scroll', f); if (ro) ro.disconnect(); };
    }, [actK, fit]);
    /* una riga che si apre col clic e ha un link nella prima cella (il nome che apre il record) è una fermata sola: il link, col suo anello,
       che Invio segue da sé; la riga esce dal giro del Tab. Senza link la riga resta la fermata, con Invio che la apre (richiesta 406).
       Si guarda dopo ogni disegno, perché il link lo mette il render della colonna, e quando cambia il contenuto delle celle senza un disegno
       della tabella (un link che compare dopo uno stato della cella: revisione del lotto 0551, R1). Un link con tabindex -1 non è una fermata (R2).
       Il link vale in qualunque cella, non solo nella prima (richiesta 626); non in una colonna fuori dall'elenco di mobile="list" (list: 'none'), che lì non si vede */
    var syncRowStops = function () {
      if (!body.current || !p.onRowClick) return;
      Array.prototype.forEach.call(body.current.rows, function (tr) {
        if (!tr.classList.contains('is-clickable')) return;
        var link = tr.querySelector(':scope > td:not(.zr-td-nolist) a[href]:not([tabindex="-1"])');
        /* la riga che ha il fuoco e smette di essere una fermata lo passa al suo link: mai al body, che rimanderebbe in cima alla pagina (richiesta 408) */
        if (link) { var conFuoco = tr === tr.ownerDocument.activeElement; tr.removeAttribute('tabindex'); if (conFuoco) link.focus(); }
        else if (!tr.hasAttribute('tabindex')) tr.setAttribute('tabindex', '0');
      });
    };
    React.useLayoutEffect(syncRowStops);
    React.useEffect(function () {
      if (!body.current || !p.onRowClick || typeof MutationObserver === 'undefined') return;
      var mo = new MutationObserver(syncRowStops);
      mo.observe(body.current, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'tabindex'] });
      return function () { mo.disconnect(); };
    }, [!!p.onRowClick]); /* il clic che il browser manda alla riga quando ciò che ha preso il mousedown (lo sfondo di un Dialog che si chiude al mousedown) è uscito dalla pagina: lo si riconosce dal mousedown (revisione del lotto 0537, R5) */
    /* elenco compatto: il «·» fra due celle sta in fondo alla prima; quando la seconda va a capo, quello della prima non si vede (richiesta 515).
       visibility e non display: la cella tiene la sua larghezza e la riga non va e viene fra due disposizioni */
    /* una cella senza niente dentro, o con un elemento vuoto o soli spazi, è segnata data-empty in ogni modo, e non più quando si riempie:
       nelle schede non si mostra, e con lei la sua etichetta (richiesta 613), tranne quella accanto alla casella, che mostra «—»; un link, un nome o un title la fanno piena; nell'elenco non prende il «·» (richiesta 591). Solo le celle della DataTable: quelle della TreeTable sono fermate della griglia */
    var segnaVuote = function () {
      var tb = body.current;
      if (!tb) return;
      var lista = tb.closest('.is-mobile-list');
      Array.prototype.forEach.call(tb.rows, function (tr) {
        Array.prototype.forEach.call(tr.cells, function (td) {
          var vuota = !td.hasAttribute('colspan') && !td.classList.contains('zr-td-check') && !td.textContent.trim() && !td.querySelector('svg, img, picture, video, canvas, input, button, select, textarea, progress, meter, iframe, object, [role], a[href], [aria-label], [title]');
          if (td.hasAttribute('data-empty') !== vuota) td.toggleAttribute('data-empty', vuota);
        });
        if (lista) segnaElenco(tr);
      });
    };
    /* elenco compatto: al posto di :has, che a ogni cambio della pagina si ricalcolava su ogni cella (richiesta 645), due attributi scritti qui:
       data-block, la cella fatta di un solo blocco (div o p) che tiene il «·» accanto (591); data-dot, la cella sotto il nome seguita da un'altra non vuota, che prende il «·» (434) */
    var segnaElenco = function (tr) {
      var sotto = Array.prototype.filter.call(tr.cells, function (td) {
        var el = td.firstElementChild, blocco = td.childElementCount === 1 && (el.tagName === 'DIV' || el.tagName === 'P');
        if (td.hasAttribute('data-block') !== blocco) td.toggleAttribute('data-block', blocco);
        return td.matches(':not(.zr-td-check):not(.zr-td-first):not(.zr-td-end):not(.zr-td-nolist):not([data-empty]):not(:empty)');
      });
      Array.prototype.forEach.call(tr.cells, function (td) { var punto = sotto.indexOf(td) > -1 && sotto.indexOf(td) < sotto.length - 1; if (td.hasAttribute('data-dot') !== punto) td.toggleAttribute('data-dot', punto); });
    };
    var vuoteSu = useRef(null);
    React.useLayoutEffect(function () {
      var tb = body.current, st = vuoteSu.current;
      if (st && st.tb === tb) return;
      if (st && st.mo) st.mo.disconnect();
      segnaVuote();
      /* il contenuto delle celle cambia senza un render della tabella (un render che legge uno stato suo): si segue nel DOM; gli attributi no, data-empty è la scrittura di qui */
      var mo = tb && typeof MutationObserver !== 'undefined' ? new MutationObserver(segnaVuote) : null;
      if (mo) mo.observe(tb, { childList: true, subtree: true, characterData: true });
      vuoteSu.current = { tb: tb, mo: mo };
    });
    React.useEffect(function () { return function () { var st = vuoteSu.current; if (st && st.mo) st.mo.disconnect(); vuoteSu.current = null; }; }, []);
    var segnaFineRiga = function () {
      var tb = body.current, win = tb && tb.ownerDocument.defaultView;
      if (!tb) return '';
      segnaVuote(); /* prima le celle vuote: l'osservatore dell'elenco può arrivare prima del loro */
      var misura = tb.offsetWidth + 'x' + tb.offsetHeight;
      /* il «·» si nasconde solo nell'elenco compatto, sotto i 720 px: sopra non si misura niente; con cardsBelow conta il riquadro */
      if (p.mobile !== 'list' || (fit ? !aSchede() : win && win.matchMedia && !win.matchMedia('(max-width: 720px)').matches)) return misura;
      var righe = Array.prototype.map.call(tb.rows, function (tr) {
        return Array.prototype.filter.call(tr.cells, function (td) {
          return td.matches(':not(.zr-td-check):not(.zr-td-first):not(.zr-td-end):not(.zr-td-nolist):not([data-empty])'); /* vuota la dice segnaVuote, che gira prima (richiesta 591) */
        });
      });
      /* prima tutte le letture, una per cella, poi tutte le scritture: una lettura dopo una scrittura farebbe ricalcolare il layout a ogni cella */
      var alti = righe.map(function (cc) { return cc.map(function (td) { return td.getBoundingClientRect().top; }); });
      righe.forEach(function (cc, r) { cc.forEach(function (td, i) { td.toggleAttribute('data-line-end', i + 1 < cc.length && alti[r][i + 1] > alti[r][i] + 1); }); });
      return misura;
    };
    /* si rimisura quando cambiano le celle o la larghezza, non a ogni render: con 500 righe ogni tasto in un filtro della pagina rileggeva 3.000 rettangoli (voce #5250) */
    React.useLayoutEffect(function () {
      var ultima = segnaFineRiga(), tb = body.current;
      if (!tb || p.mobile !== 'list') return;
      var rimisura = function () { ultima = segnaFineRiga(); }, vivo = true;
      /* anche i soli attributi che cambiano la disposizione di una cella (l'ultima colonna che prende o perde zr-td-end); data-line-end no, è la scrittura di qui */
      var mo = typeof MutationObserver === 'undefined' ? null : new MutationObserver(rimisura);
      if (mo) mo.observe(tb, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
      var ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(function () { if (tb.offsetWidth + 'x' + tb.offsetHeight !== ultima) rimisura(); }); /* la misura che le celle cambiate hanno già fatto non si ripete */
      if (ro) ro.observe(tb);
      /* un font che arriva dopo (font-display: swap) manda una cella a capo senza cambiare l'altezza della tabella */
      var ff = tb.ownerDocument.fonts, carico = function () { if (vivo) rimisura(); };
      if (ff && ff.addEventListener) ff.addEventListener('loadingdone', carico);
      if (ff && ff.ready && ff.ready.then) ff.ready.then(carico);
      return function () { vivo = false; if (mo) mo.disconnect(); if (ro) ro.disconnect(); if (ff && ff.removeEventListener) ff.removeEventListener('loadingdone', carico); };
    }, [p.mobile, fit]);
    var L = useCompLabels(DATATABLE_TEXTS, p.labels, 'DataTable');
    var loc = p.locale, nf = null;
    if (loc) try { nf = new Intl.NumberFormat(loc); } catch (e) { loc = null; } /* una lingua che il browser non conosce non rompe la tabella: si usa la forma italiana */
    var num = nf ? function (v) { return nf.format(v); } : fmtNum;
    function fill(t, k, v) { return t.replace(k, function () { return v; }); } /* il testo del modulo entra com'è, anche con «$&» */
    /* ordine e selezione li può tenere la pagina (sort/onSort, selected/onSelect): allora la tabella mostra le righe come arrivano, già ordinate dal server, e chiede (richiesta 203) */
    var so = useState(p.defaultSort || null), sortOwn = p.sort !== undefined, sort = sortOwn ? p.sort : so[0];
    function setSort(v) { if (!sortOwn) so[1](v); if (p.onSort) p.onSort(v); }
    /* i filtri per colonna (richiesta 672): con filters/onFilter li tiene la pagina, e le righe arrivano già filtrate; senza, la tabella filtra in memoria. Un filtro cambiato riporta alla prima pagina */
    var fo = useState(p.defaultFilters || {}), filtersOwn = p.filters !== undefined, filters = (filtersOwn ? p.filters : fo[0]) || {};
    var fRef = useRef(filters), tm = useRef(null), fx = useState(null), fOpen = fx[0]; fRef.current = filters; /* fRef: due cambi nello stesso giro non si perdono l'uno con l'altro (R4) */
    function setFilters(v) { dopoTag.current = -1; fRef.current = v; /* un filtro cambiato da altrove disarma il fuoco in attesa di un'etichetta (richiesta 675, R11) */ if (!filtersOwn) fo[1](v); if (p.onFilter) p.onFilter(v); if (!p.onPage) pg[1](1); }
    function unFiltro(k, v) { var n = Object.assign({}, fRef.current); if (v) n[k] = v; else delete n[k]; setFilters(n); }
    function scarica(x) { var t = tm.current; if (!t) return; clearTimeout(t.t); tm.current = null; if (x !== false) t.fa(); } /* il filtro scritto nel foglio che aspetta: subito, o via (false) */
    useEffect(function () { return function () { scarica(false); }; }, []);
    var se = useState([]), selOwn = p.selected !== undefined, sel = selOwn ? p.selected || [] : se[0];
    function setSel(n, via) { if (!selOwn) se[1](n); if (p.onSelect) p.onSelect(n, { via: via }); } /* il secondo argomento dice da dove viene il cambio: «tutte» da «Seleziona tutti» e «Deseleziona», «riga» dalla casella di una riga (richiesta 483) */
    /* le pagine (richiesta 655): con onPage le dà il server (page da 1, pageSize, total o totalAtLeast) e la tabella mostra le righe come arrivano;
       senza, le fa la tabella in memoria, 25 righe per pagina. Il piè è il Pager, uno solo. onMore (le righe a blocchi) resta com'era, deprecato */
    var srv = !!p.onPage, more = !!p.onMore && !srv;
    if (more && !DATATABLE_ONMORE_DETTO) { DATATABLE_ONMORE_DETTO = true; try { if (process.env.NODE_ENV !== 'production') console.warn('DataTable: onMore è deprecato, usa page, pageSize, total e onPage (richiesta 655)'); } catch (e) {} }
    var showRange = p.showRange !== false; /* «1–N di T» nel piè di onMore: false quando lo mostra la StatusBar (richiesta 403) */
    var sizes = p.pageSizes || [25, 50, 100], sz = useState(function () { return dimensioneLetta(p.pageSizeKey) || p.pageSize || sizes[0]; });
    var size = srv && p.pageSize ? p.pageSize : sz[0];
    if (sizes.indexOf(size) < 0) sizes = sizes.concat([size]).sort(function (a, b) { return a - b; }); /* una dimensione del modulo fuori dall'elenco ci entra */
    var pg = useState(1), page = srv ? Math.max(1, p.page || 1) : pg[0], focusDopo = useRef(false), tbl = useRef(null);
    function vaiA(k) { focusDopo.current = true; if (srv) p.onPage(k); else pg[1](k); } /* dopo il cambio il fuoco va alla tabella */
    function dimensione(v) { dimensioneScritta(p.pageSizeKey, v); sz[1](v); if (!srv) pg[1](1); if (p.onPageSize) p.onPageSize(v); } /* il fuoco resta sul selettore */
    React.useEffect(function () { var v = dimensioneLetta(p.pageSizeKey); if (srv && v && v !== p.pageSize && p.onPageSize) p.onPageSize(v); }, []); /* dal server: la dimensione ricordata si chiede al modulo all'avvio */
    var fCols = tutte.filter(function (c) { return c.filter; }), fAct = fCols.filter(function (c) { return filtroAttivo(filters[c.key]); }), oggi = giornoDT(new Date());
    var sorted = filtersOwn || srv || !fAct.length ? rows.slice() : rows.filter(function (r) { return fAct.every(function (c) { return passaFiltro(c, filters[c.key], r, oggi, loc); }); });
    if (sort && !sortOwn && !srv) {
      var c = tutte.find(function (x) { return x.key === sort.key; }); /* anche una colonna nascosta ordina col suo sortValue */
      var get = (c && c.sortValue) || function (r) { return r[sort.key]; };
      var vuoto = vuotoDT; /* «non sappiamo»: null, undefined, '' o NaN (richiesta 659) */
      sorted.sort(function (a, b) { var x = get(a), y = get(b), vx = vuoto(x), vy = vuoto(y); if (vx || vy) return vx === vy ? 0 : vx ? 1 : -1; /* i vuoti in fondo nei due versi */ var r = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), loc || 'it'); return sort.dir === 'asc' ? r : -r; });
    }
    var pages = more || srv ? 1 : Math.max(1, Math.ceil(sorted.length / size));
    if (page > pages && !srv) page = pages; /* meno righe di prima: l'ultima pagina che c'è */
    var from = more ? 0 : (page - 1) * size;
    var shown = more || srv ? sorted : sorted.slice(from, from + size), total = p.total != null ? p.total : rows.length;
    /* il cambio di pagina dal server (loading con le righe di prima): attenuate, senza gesti, aria-busy; lo scheletro solo oltre 1 s */
    var busy = !!p.loading && rows.length > 0, sl = useState(false), slow = busy && sl[0];
    React.useEffect(function () { var tb = body.current; if (tb) tb.toggleAttribute('inert', busy); if (!busy) { sl[1](false); return; } var t = setTimeout(function () { sl[1](true); }, 1000); return function () { clearTimeout(t); }; }, [busy]);
    React.useEffect(function () {
      if (!focusDopo.current || p.loading) return;
      focusDopo.current = false;
      var t = tbl.current, w = t && t.ownerDocument.defaultView; if (!t) return;
      t.focus({ preventScroll: true });
      if (t.scrollIntoView) t.scrollIntoView({ block: 'start', behavior: w && w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    var rid = function (r, i) { return r.id != null ? r.id : i; };
    function sceglibile(r) { return !p.isRowSelectable || !!p.isRowSelectable(r); } /* una riga che non si può scegliere non ha la casella, e «Seleziona tutti» la salta (richiesta 661) */
    var pick = []; shown.forEach(function (r, i) { if (sceglibile(r)) pick.push(rid(r, from + i)); });
    var allOn = pick.length > 0 && pick.every(function (x) { return sel.indexOf(x) >= 0; });
    var someOn = !allOn && pick.some(function (x) { return sel.indexOf(x) >= 0; }); /* solo alcune: «Seleziona tutti» mostra il trattino (richiesta 571) */
    function all() { var ids = pick, n = allOn ? sel.filter(function (x) { return ids.indexOf(x) < 0; }) : Array.from(new Set(sel.concat(ids))); setSel(n, 'tutte'); } /* anche «Seleziona tutti» lo dice al modulo, come la casella di una riga */
    var off = !!p.selectionDisabled; /* durante un'operazione sulle righe scelte la selezione non cambia: caselle e «Deseleziona» spenti (richiesta 215) */
    /* una riga sola: «1 selezionato»; se la pagina ha dato solo il suo «selected», resta quello (richiesta 214) */
    /* la selezione è per id e resta cambiando pagina: il numero dice anche quante scelte stanno in altre pagine (richiesta 655); il «selected» del modulo resta com'era */
    var vis = shown.map(function (r, i) { return rid(r, from + i); }), altrove = sel.filter(function (x) { return vis.indexOf(x) < 0; }).length;
    var selText = p.labels && p.labels.selected ? (sel.length === 1 && p.labels.selectedOne ? L.selectedOne : L.selected) : altrove === 1 ? L.selectedHiddenOne : altrove > 1 ? L.selectedHidden : sel.length === 1 ? L.selectedOne : L.selected;
    var selPage = p.labels && p.labels.selectAll ? L.selectAll : L.selectPage; /* la casella in testa vale per la pagina */
    function rowLabel(r) { var n = p.rowName ? p.rowName(r) : null; return (n || n === 0) && !(p.labels && p.labels.selectRow && !p.labels.selectRowName) ? fill(L.selectRowName, '{name}', String(n)) : L.selectRow; } /* «Seleziona Mario Rossi»: il lettore di schermo distingue le righe (richiesta 213) */
    function toggle(id) { var n = sel.indexOf(id) >= 0 ? sel.filter(function (x) { return x !== id; }) : sel.concat([id]); setSel(n, 'riga'); }
    function ordina(c) { return c.sortable === true || (c.sortable !== false && !!c.label); } /* una colonna senza titolo (le azioni di riga) si ordina solo con sortable: true (richiesta 588) */
    var sortCols = cols.filter(ordina);
    if (sort && !cols.some(function (c) { return c.key === sort.key; })) { var nasc = tutte.find(function (c) { return c.key === sort.key && ordina(c); }); if (nasc) sortCols = sortCols.concat([nasc]); } /* l'ordine su una colonna nascosta resta fra le scelte di «Ordina per» (revisione del lotto 0559, R3) */
    var sortOpts = (sort ? [] : [{ value: '', label: L.sortNone }]).concat([].concat.apply([], sortCols.map(function (c) {
      return [{ value: c.key + ':asc', label: fill(L.ascending, '{col}', c.label || c.srLabel || '') }, { value: c.key + ':desc', label: fill(L.descending, '{col}', c.label || c.srLabel || '') }];
    })));
    function testa(c, active) { return !ordina(c) ? (c.label || (c.srLabel ? h('span', { className: 'zr-visually-hidden' }, c.srLabel) : null)) : h('button', { type: 'button', className: cx('zr-th-sort', active && 'is-active'), onClick: function () { setSort({ key: c.key, dir: active && sort.dir === 'desc' ? 'asc' : 'desc' }); } }, c.label || (c.srLabel ? h('span', { className: 'zr-visually-hidden' }, c.srLabel) : null), h(Icon, { name: active ? (sort.dir === 'asc' ? 'chevronUp' : 'chevronDown') : 'sort', size: 14 })); } /* il titolo della colonna, col pulsante che ordina */
    /* il filtro per colonna (richiesta 672): le etichette sopra le righe, il pulsante «Filtra e ordina» e il suo foglio sotto i 720 px e nelle schede */
    function nomeCol(c) { return typeof c.label === 'string' && c.label ? c.label : c.srLabel || String(c.key); }
    function opzioniDi(c) { return (c.filter.type || 'values') === 'values' ? opzioniFiltro(c, rows, filters[c.key] && filters[c.key].values, loc) : null; }
    function minuscola(x) { return x ? x.charAt(0).toLocaleLowerCase(loc || 'it') + x.slice(1) : x; } /* «Telefono: campo vuoto», «Quando: ultimi 7 giorni» */
    function etichetta(c, f) {
      var n = nomeCol(c), t = c.filter.type || 'values', vu = minuscola(L.filterEmpty);
      function tv(v) { return fill(fill(L.tagValue, '{col}', n), '{value}', v); }
      if (t === 'values') {
        var os = opzioniDi(c), vs = (f.values || []).map(function (v) { var o = os.find(function (x) { return String(x.value) === String(v); }); return o ? String(o.label) : String(v); });
        if (f.empty) vs.push(vu); /* «Campo vuoto» si somma ai valori */
        return vs.length > 2 ? fill(fill(L.tagValueMany, '{col}', n), '{n}', num(vs.length)) : tv(vs.join(', '));
      }
      if (f.empty) return tv(vu);
      if (t === 'text') return fill(fill(L.tagContains, '{col}', n), '{text}', f.text.trim());
      if (t === 'date' && f.preset) return tv(minuscola(L[DT_PRESETS[f.preset]]));
      var fm = t === 'date' ? function (g) { var x = g.split('-'); return x[2] + '/' + x[1] + '/' + x[0]; } : function (v) { return num(Number(v)); };
      var a = pieno(f.from) ? fm(String(f.from)) : null, b = pieno(f.to) ? fm(String(f.to)) : null; /* estremi compresi, date gg/mm/aaaa */
      return a && b ? fill(fill(fill(L.tagRange, '{col}', n), '{from}', a), '{to}', b) : a ? fill(fill(L.tagFrom, '{col}', n), '{from}', a) : fill(fill(L.tagTo, '{col}', n), '{to}', b);
    }
    /* tolta un'etichetta il fuoco va alla seguente (o alla precedente, se era l'ultima), e senza etichette alla tabella: mai al body */
    var tagsRef = useRef(null), dopoTag = useRef(-1), fSig = fAct.map(function (c) { return c.key; }).join('\u0001');
    useEffect(function () {
      var i = dopoTag.current; if (i < 0) return; dopoTag.current = -1;
      var d = tbl.current ? tbl.current.ownerDocument : document, a = d.activeElement; /* il fuoco si sposta solo se è ancora sulle etichette o è caduto sul body (richiesta 675, R11) */
      if (a && a !== d.body && !(tagsRef.current && tagsRef.current.contains(a))) return;
      var xs = tagsRef.current ? tagsRef.current.querySelectorAll('.zr-label-x') : [], t = xs[Math.min(i, xs.length - 1)] || tbl.current; if (t) t.focus();
    }, [fSig]);
    var fs = useState(false), sheet = fs[0], ac = useState(null), aperta = ac[0], bz = useState({}), bozze = bz[0], nAtt = fAct.length + (p.moreFiltersCount || 0);
    function chiudiFoglio() { scarica(); fs[1](false); bz[1]({}); }
    /* il numero dei risultati detto al lettore di schermo quando cambiano i filtri o la ricerca della pagina (query); al primo disegno niente (richiesta 675, R9c).
       Dal server (onPage) o dalla pagina (filters) il numero arriva dopo: si aspetta che cambino le righe o il totale, o che finisca il caricamento; con un errore niente (revisione del lotto 0697, R1).
       Si dice 500 ms dopo l'ultimo cambio, una volta (R5), col numero di quel momento; dal server senza total, con totalAtLeast «Oltre N», senza nessuno dei due niente (R2).
       A foglio aperto parla la regione dentro il dialogo (R3); lo stesso testo si riscrive dopo un attimo, perché si ripeta (R4); dopo 7 s si svuota (R6) */
    var annRef = useRef(null), annIn = useRef(null), sheetNow = useRef(false), nRef = useRef(null), an = useRef(null), sigNum = JSON.stringify(filters) + '|' + (p.query == null ? '' : String(p.query));
    function conto(n) { return n === 0 ? L.countNone : n === 1 ? L.countOne : fill(L.countMany, '{n}', num(n)); }
    sheetNow.current = sheet;
    nRef.current = srv ? (p.total != null ? conto(p.total) : p.totalAtLeast ? fill(L.countAtLeast, '{n}', num(p.totalAtLeast)) : null) : filtersOwn ? conto(total) : conto(sorted.length);
    function dici(t) {
      var s = an.current, fuori = annRef.current, dentro = sheetNow.current ? annIn.current : null, el = dentro || fuori;
      clearTimeout(s.v); clearTimeout(s.w);
      if (dentro && fuori) fuori.textContent = ''; else if (annIn.current) annIn.current.textContent = '';
      if (!el) return;
      function scrivi() { el.textContent = t; s.v = setTimeout(function () { el.textContent = ''; }, 7000); }
      if (el.textContent === t) { el.textContent = ''; s.w = setTimeout(scrivi, 100); } else scrivi();
    }
    useEffect(function () {
      var s = an.current;
      if (!s) { an.current = { sig: sigNum, r: rows, tot: p.total, att: null }; return; } /* il primo disegno: solo la base */
      if (s.sig !== sigNum) { s.sig = sigNum; clearTimeout(s.t); s.att = { r: s.r, tot: s.tot, car: false, armato: false }; }
      var a = s.att; s.r = rows; s.tot = p.total;
      if (!a) return;
      if (p.error) { clearTimeout(s.t); s.att = null; return; }
      if (p.loading) { a.car = true; a.armato = false; clearTimeout(s.t); return; }
      if (a.armato || ((srv || filtersOwn) && rows === a.r && p.total === a.tot && !a.car)) return;
      a.armato = true;
      s.t = setTimeout(function () { s.att = null; var x = nRef.current; if (x) dici(x); }, 500);
    }, [sigNum, rows, p.total, p.totalAtLeast, p.loading, p.error]);
    useEffect(function () { return function () { var s = an.current; if (s) { clearTimeout(s.t); clearTimeout(s.v); clearTimeout(s.w); } }; }, []);
    function campoOrdine(cls) { return h(Field, { className: cls, label: L.sortBy, options: sortOpts, value: sort ? sort.key + ':' + sort.dir : '',
      onChange: function (e) { var v = e.target.value.split(':'); setSort(v[0] ? { key: v[0], dir: v[1] } : null); if (!srv) pg[1](1); } }); }
    /* il foglio «Filtra e ordina»: «Ordina per», poi «Filtra per» con le colonne (ognuna apre i suoi campi), poi i filtri del modulo (moreFilters, i campi della FilterBar con filtersInTable).
       Le scelte valgono subito; ✕ è «Chiudi», «Mostra» chiude (zr-pm-ac 30/12: al telefono un solo pulsante) */
    var foglio = fCols.length ? h(Dialog, { open: sheet, size: 'sm', title: p.listName ? fill(L.panelTitleList, '{list}', p.listName) : L.sortFilter, onClose: chiudiFoglio, closeLabel: L.panelClose,
      footer: [nAtt ? h(Button, { key: 'c', variant: 'ghost', onClick: function () { scarica(false); bz[1]({}); setFilters({}); if (p.onClearMore) p.onClearMore(); } }, L.clear) : null, h(Button, { key: 's', onClick: chiudiFoglio }, L.filterShow)] },
      sheet ? h('div', { className: 'zr-table-sheet' },
        h('span', { className: 'zr-visually-hidden', role: 'status', 'aria-live': 'polite', ref: annIn }), /* fuori dal foglio aria-modal la regione può tacere (R3) */
        sortCols.length ? campoOrdine() : null,
        h('h3', { className: 'zr-table-sheet-head' }, L.filterTitle),
        h('ul', { className: 'zr-table-sheet-cols' }, fCols.filter(function (c) { return cols.indexOf(c) >= 0 || filtroAttivo(filters[c.key]); }).map(function (c, i) {
          var nm = nomeCol(c), su = aperta === c.key, f = filters[c.key], pid = tid + '-sf-' + i; /* l'id dal posto, non dalla chiave, che può avere spazi (R17) */
          return h('li', { key: c.key },
            h('button', { type: 'button', className: 'zr-table-sheet-col', 'aria-expanded': su, 'aria-controls': su ? pid : undefined, onClick: function () { ac[1](su ? null : c.key); } },
              h('span', { className: 'zr-table-sheet-name' }, nm, filtroAttivo(f) ? h('span', { className: 'zr-table-sheet-now' }, etichetta(c, f)) : null),
              h(Icon, { name: su ? 'chevronDown' : 'chevron', size: 16 })),
            su ? h('div', { id: pid, className: 'zr-table-sheet-fields' }, h(FiltroCampi, { c: c, f: bozze[c.key] || f, L: L, nome: nm, opts: opzioniDi(c),
              set: function (v) {
                var n = Object.assign({}, bozze), pr = bozze[c.key] || f || {}; n[c.key] = v; bz[1](n);
                if (tm.current && tm.current.k !== c.key) scarica(); else scarica(false);
                if (erroreFiltro(c, v, L)) return; /* un intervallo a rovescio resta scritto col suo errore, e non filtra */
                var fa = function () { unFiltro(c.key, filtroAttivo(v) ? v : null); };
                /* le caselle, le scelte pronte e «Campo vuoto» valgono subito; ciò che si scrive dopo una pausa, non a ogni carattere (revisione del lotto 0696, R4) */
                if ((c.filter.type || 'values') === 'values' || !!v.empty !== !!pr.empty || (v.preset || null) !== (pr.preset || null)) fa(); else tm.current = { k: c.key, fa: fa, t: setTimeout(function () { scarica(); }, 400) };
              } })) : null);
        })),
        p.moreFilters ? h('div', { className: 'zr-table-sheet-more' }, p.moreFilters) : null) : null) : null;
    var conLato = p.mobile === 'list' && cols.some(function (c, k) { return k && c.list === 'end'; }); /* il nome con una colonna a destra: una classe, non :has (richiesta 645) */
    var tabella = h('div', { className: cx('zr-table-wrap', p.flush && 'is-flush', p.mobile === 'list' && 'is-mobile-list', p.fillHeight && 'is-fill', busy && 'is-busy', slow && 'is-slow') }, /* mobile="list": sotto i 720 px l'elenco compatto, senza etichette sopra le celle (richiesta 434), con «Ordina per» (richiesta 627) */ /* flush: a tutta larghezza senza scheda, l'intestazione grigia a filo, righe da 33 px (44 al tocco), la freccia solo sulla colonna ordinata (richiesta 416) */
      p.onRowClick && shown.length ? h('span', { id: tid + '-o', hidden: true }, L.openRow) : null, /* nascosto: si legge solo dalla riga col fuoco, non come una riga a sé, e senza righe non c'è (revisione del lotto 0534, N3) */
      p.selectable && sel.length ? h('div', { className: 'zr-bulk' }, h('strong', null, fill(fill(selText, '{n}', num(sel.length)), '{m}', num(altrove))), p.bulkActions || null,
        h(Button, { variant: 'ghost', size: 'sm', disabled: off, onClick: function () { setSel([], 'tutte'); } }, L.deselect)) : null,
      fCols.length ? h('div', { className: 'zr-table-sortbar zr-table-filterbar' }, /* con un filtro per colonna «Ordina per» sta nel foglio (richiesta 672) */
        h(Button, { variant: 'secondary', icon: 'filter', 'aria-haspopup': 'dialog', 'aria-expanded': sheet, 'aria-label': nAtt ? fill(fill(nAtt === 1 ? L.filtersActiveOne : L.filtersActive, '{button}', L.sortFilter), '{n}', num(nAtt)) : undefined, onClick: function () { fs[1](true); } },
          h(React.Fragment, null, L.sortFilter, nAtt ? h('span', { className: 'zr-filter-count', 'aria-hidden': true }, num(nAtt)) : null))) : /* il numero conta le colonne filtrate, non i valori */
      sortCols.length && rows.length > 1 ? campoOrdine('zr-table-sortbar') : null,
      foglio,
      h('span', { className: 'zr-visually-hidden', role: 'status', 'aria-live': 'polite', ref: annRef }),
      fAct.length ? h('div', { className: 'zr-table-tags', ref: tagsRef }, fAct.map(function (c, i) {
        return h(Label, { key: c.key, removeLabel: L.filterClear, onRemove: function () { unFiltro(c.key, null); dopoTag.current = i; } }, etichetta(c, filters[c.key]));
      }), h(Button, { variant: 'ghost', size: 'sm', onClick: function () { setFilters({}); dopoTag.current = 0; } }, L.clear)) : null,
      p.selectable && shown.length ? h('div', { className: 'zr-table-selectall' }, h(Checkbox, { label: selPage, checked: allOn, indeterminate: someOn, disabled: off || !pick.length, onChange: all })) : null, /* sotto 720 px l'intestazione è nascosta: «Seleziona tutti» sta qui */
      h('div', { className: cx('zr-table-scroll', under && 'is-wide', under === 2 && 'is-under'), ref: scr },
        h('table', { className: cx('zr-table', p.stickyFirst && 'is-sticky-first'), ref: tbl, tabIndex: more ? undefined : -1, 'aria-label': p.label, 'aria-busy': p.loading ? 'true' : undefined }, /* tabindex -1: il fuoco dopo un cambio di pagina (richiesta 655) */ /* stickyFirst: la prima colonna (con la casella) resta ferma quando la tabella scorre di lato */
          h('thead', null, h('tr', null,
            p.selectable ? h('th', { className: 'zr-td-check' }, h(Checkbox, { 'aria-label': selPage, checked: allOn, indeterminate: someOn, disabled: off || !pick.length, onChange: all })) : null,
            cols.map(function (c, k) {
              var active = sort && sort.key === c.key;
              return h('th', { key: c.key, className: cx(c.align === 'right' && 'is-right', !k && 'zr-td-first', k === actK && 'zr-td-act', c.filter && fOpen === c.key && 'is-filtering'), style: c.width || c.minWidth ? { width: c.width, minWidth: c.minWidth } : undefined, 'aria-sort': active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined, 'aria-label': c.filter ? nomeCol(c) : undefined /* il nome dell'intestazione è la colonna, non «Filtra per» né il pannello aperto (richiesta 675, R9a) */ },
                c.filter ? h('span', { className: 'zr-th-in' }, testa(c, active), h(FiltroImbuto, { c: c, f: filters[c.key], L: L, nome: nomeCol(c), opts: function () { return opzioniDi(c); }, onOpen: function (o) { fx[1](function (k) { return o ? c.key : k === c.key ? null : k; }); }, onApply: function (v) { unFiltro(c.key, v); } })) : testa(c, active));
            }))),
          h('tbody', { ref: body }, shown.length ? shown.map(function (r, i) {
            var id = rid(r, from + i), can = sceglibile(r), on = can && sel.indexOf(id) >= 0;
            /* la riga che si apre col clic si apre anche da tastiera: una fermata del Tab per riga, Invio la apre; il Tab non entra nelle righe senza onRowClick (richiesta 258) */
            /* Invio apre la riga solo dalla riga, non da ciò che sta dentro; il clic apre la riga solo quando non nasce da un controllo dentro di lei (un pulsante, un link, un campo, una voce di menu: richiesta 341, che supera N1 della revisione del lotto 0534) né da un menu o un dialogo che una cella apre, dentro la cella o in un portale (React fa salire alla riga anche i clic di un portale); la riga col fuoco dice che Invio la apre (R3) */
            return h('tr', { key: id, className: cx(on && 'is-selected', p.onRowClick && 'is-clickable'), tabIndex: p.onRowClick ? 0 : undefined, 'aria-describedby': p.onRowClick ? tid + '-o' : undefined,
              onMouseDown: p.onRowClick ? function (e) { pressoDaControllo.current = fuoriDallaRiga(e); } : undefined,
              onClick: p.onRowClick ? function (e) { var presa = pressoDaControllo.current; pressoDaControllo.current = false; if (fuoriDallaRiga(e) || (presa && e.detail > 0)) return; p.onRowClick(r); } : undefined,
              onKeyDown: p.onRowClick ? function (e) { if (e.key === 'Enter' && e.target === e.currentTarget && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.repeat) { e.preventDefault(); p.onRowClick(r); } } : undefined },
              p.selectable ? h('td', { className: 'zr-td-check', onClick: function (e) { e.stopPropagation(); } }, can ? h(Checkbox, { 'aria-label': rowLabel(r), checked: on, disabled: off, onChange: function () { toggle(id); } }) : null) : null, /* la cella resta vuota: le colonne restano allineate */
              cols.map(function (c, k) { return h('td', { key: c.key, 'data-label': typeof c.label === 'string' && c.label ? c.label : c.srLabel, /* la colonna senza titolo visibile (il ⋯) ha comunque un nome (richiesta 15) */ className: cx(c.align === 'right' && 'is-right', c.align === 'right' && k !== actK && 'zr-td-num', !k && 'zr-td-first', !k && conLato && 'has-side', p.mobile === 'list' && k && (c.list === 'end' ? 'zr-td-end zr-td-side' : c.list === 'none' ? 'zr-td-nolist' : k === cols.length - 1 && !c.label && 'zr-td-end'), /* list: 'end' sta a destra sulla riga del nome, 'none' esce dall'elenco compatto e resta nella tabella (richiesta 591) */ k === actK && 'zr-td-act') }, c.render ? c.render(r) : breakMoney(r[c.key])); }));
          }) : p.loading ? h('tr', null, h('td', { colSpan: cols.length + (p.selectable ? 1 : 0) }, h(Skeleton, { lines: 5 }))) : p.error ? null : h('tr', null, h('td', { colSpan: cols.length + (p.selectable ? 1 : 0) }, (fAct.length ? null : p.empty) || h(EmptyState, { compact: true, icon: 'search', title: L.emptyTitle, text: L.emptyText })))))), /* la prima lettura: lo scheletro; con l'errore mai lo stato vuoto */
      p.error ? h(Alert, { tone: 'danger', className: 'zr-table-error', action: p.onRetry ? h(Button, { variant: 'secondary', size: 'sm', onClick: p.onRetry }, L.retry) : null }, rows.length ? L.error : L.errorList) : null, /* l'errore: restano righe e selezione, sopra il piè; senza righe niente piè */
      more && rows.length && (showRange || rows.length < total) ? h('div', { className: cx('zr-table-more', !showRange && 'is-norange') }, /* le righe a blocchi: quante sono arrivate sul totale vero, detto quando cambia, e «Mostra altri» finché ne mancano */
        showRange ? h('span', { 'aria-live': 'polite' }, fill(fill(fill(L.range, '{from}', num(1)), '{to}', num(rows.length)), '{total}', num(Math.max(total, rows.length)))) : null, /* showRange={false}: il conto e il suo annuncio li dà la StatusBar della pagina (count), il piè ha solo «Mostra altri», e senza quello non c'è (richiesta 403) */
        rows.length < total ? h(Button, { variant: 'secondary', size: 'sm', busy: p.loadingMore, onClick: p.onMore }, L.more) : null) :
      !more && rows.length ? h(Pager, { className: 'zr-table-pager', page: page, pageSize: size, pageSizes: sizes, total: srv ? p.total : sorted.length, totalAtLeast: srv ? p.totalAtLeast : undefined,
        onPage: vaiA, onPageSize: dimensione, label: p.label, href: srv ? p.pageHref : undefined }) : null);
    /* cardsBelow: due elementi attorno, solo con la prop. Il primo è largo il riquadro, il secondo fa da misura al CSS (bundle.css, «cardsBelow») */
    return fit ? h('div', { className: cx('zr-table-fit', p.fillHeight && 'is-fill') }, h('div', { className: 'zr-table-fit-in', style: { '--zr-fit': Math.min(Math.max(p.cardsBelow, 240), 2400) / 240 } }, tabella)) : tabella;
  }

export { DataTable };
