// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 4 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './h';
import { useState } from './useState';
import { useRef } from './useRef';
import { cx } from './cx';
import { Icon } from '../Icon';
import { Button } from '../Button';
import { useEffect } from './useEffect';
import { DATATABLE_FILTER_LABELS } from '../DATATABLE_FILTER_LABELS';
import '../../../css/zeiras/DataTable.css';

  function testiFiltro(L) { return Object.assign({}, DATATABLE_FILTER_LABELS, L); }
  /* richiesta 655: la dimensione della pagina scelta si ricorda per lista sul dispositivo, con la chiave data dal modulo (pageSizeKey), nel cookie funzionale zr_rows
     che il server legge alla prima pagina («crm.contatti:50,project.progetti:25»: solo il nome della lista e il numero, al più 20 liste); senza chiave niente.
     Niente archivi del browser: il cookie lo toglie la cornice all'uscita (zr-pm-ac 29/12) */
  function righeLette() { try { var m = /(?:^|;\s*)zr_rows=([^;]*)/.exec(document.cookie); return m ? decodeURIComponent(m[1]).split(',').filter(Boolean) : []; } catch (e) { return []; } }
  function chiaveDi(x) { return x.slice(0, x.lastIndexOf(':')); }
  function dimensioneLetta(k) { if (!k) return null; var v = null; righeLette().forEach(function (x) { if (chiaveDi(x) === k) v = Number(x.slice(x.lastIndexOf(':') + 1)); }); return v > 0 && v === Math.floor(v) ? v : null; }
  function dimensioneScritta(k, n) {
    if (!k || /[,;:\s]/.test(k)) return;
    var l = righeLette().filter(function (x) { return chiaveDi(x) !== k; }).concat([k + ':' + n]).slice(-20);
    try { document.cookie = 'zr_rows=' + encodeURIComponent(l.join(',')) + '; path=/; max-age=31536000; samesite=lax' + (location.protocol === 'https:' ? '; secure' : ''); } catch (e) {}
  }
  /* ---------- il filtro per colonna della DataTable (richiesta 672) ----------
     columns[].filter: { type: 'values' | 'text' | 'number' | 'date', options, empty, presets }. Il valore di un filtro: { values, empty } per values, { text, empty } per text,
     { from, to, empty } per number, { preset, from, to, empty } per date (giorni «aaaa-mm-gg»). Con testo, numeri e date «Campo vuoto» sta da solo; con i valori si somma */
  function vuotoDT(v) { return v == null || v === '' || v !== v; } /* «non sappiamo»: null, undefined, '' o NaN (richiesta 659); mai lo zero */
  function dueCifre(n) { return (n < 10 ? '0' : '') + n; }
  function giornoDT(v) { /* il giorno di una Date, di un numero (ms) o di una stringa ISO; null se non è una data */
    if (vuotoDT(v)) return null;
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
    var d = v instanceof Date ? v : new Date(v); if (isNaN(d.getTime())) return null;
    return d.getFullYear() + '-' + dueCifre(d.getMonth() + 1) + '-' + dueCifre(d.getDate());
  }
  function spostaGiorno(g, n) { var x = g.split('-'); return giornoDT(new Date(+x[0], +x[1] - 1, +x[2] + n)); }
  var DT_PRESETS = { today: 'presetToday', last7: 'presetLast7', last30: 'presetLast30', month: 'presetMonth', next7: 'presetNext7', before: 'presetBefore' };
  /* estremi compresi; ultimi e prossimi 7 giorni comprendono oggi, «Prima di oggi» no */
  function intervalloDT(k, oggi) {
    if (k === 'today') return [oggi, oggi]; if (k === 'last7') return [spostaGiorno(oggi, -6), oggi]; if (k === 'last30') return [spostaGiorno(oggi, -29), oggi];
    if (k === 'next7') return [oggi, spostaGiorno(oggi, 6)]; if (k === 'before') return [null, spostaGiorno(oggi, -1)];
    if (k === 'month') { var x = oggi.split('-'); return [x[0] + '-' + x[1] + '-01', giornoDT(new Date(+x[0], +x[1], 0))]; }
    return [null, null];
  }
  function pieno(x) { return x != null && x !== ''; }
  function filtroAttivo(f) { return !!f && (!!f.empty || (Array.isArray(f.values) && f.values.length > 0) || (typeof f.text === 'string' && f.text.trim() !== '') || pieno(f.from) || pieno(f.to) || !!DT_PRESETS[f.preset]); } /* una scelta pronta sconosciuta non è un filtro (revisione del lotto 0696, R12) */
  function valoreFiltro(c, r) { return c.filterValue ? c.filterValue(r) : c.sortValue ? c.sortValue(r) : r[c.key]; }
  function passaFiltro(c, f, r, oggi, loc) {
    var v = valoreFiltro(c, r), vu = vuotoDT(v), t = c.filter.type || 'values';
    if (t === 'values') return (!vu && (f.values || []).some(function (x) { return String(x) === String(v); })) || (!!f.empty && vu);
    if (f.empty) return vu; if (vu) return false;
    if (t === 'text') return String(v).toLocaleLowerCase(loc || 'it').indexOf(String(f.text || '').trim().toLocaleLowerCase(loc || 'it')) >= 0;
    if (t === 'number') { var n = Number(v); return (!pieno(f.from) || n >= Number(f.from)) && (!pieno(f.to) || n <= Number(f.to)); }
    var g = giornoDT(v), ab = f.preset ? intervalloDT(f.preset, oggi) : [pieno(f.from) ? f.from : null, pieno(f.to) ? f.to : null];
    return !!g && (!ab[0] || g >= ab[0]) && (!ab[1] || g <= ab[1]);
  }
  /* le scelte di un filtro values: quelle date dal modulo, o i valori delle righe più quelli già scelti, in ordine alfabetico e coi numeri in ordine di numero (revisione del lotto 0696, R2 e R5);
     con filters o onPage le righe sono già filtrate o sono una pagina sola: lì le scelte intere le dà options */
  /* zr-core (voce 0698, richiesta 676): il pannello dell'imbuto, le etichette dei filtri attivi e il foglio «Filtra e ordina» stanno in ./filtroARichiesta.js,
     chiesto al primo montaggio di uno dei tre; qui gli involucri coi nomi di prima, che finché non è arrivato non mostrano niente */
  var filtroDi = null, filtroIn = null;
  function caricaFiltro() { return filtroIn || (filtroIn = import('./filtroARichiesta').then(function (m) { filtroDi = m; return m; }, function (e) { filtroIn = null; throw e; })); }
  function useFiltroARichiesta() { var s = useState(!!filtroDi); useEffect(function () { if (!filtroDi) caricaFiltro().then(function () { s[1](true); }, function () {}); }, []); return filtroDi; }
  function opzioniFiltro(c, rows, scelti, loc) { return filtroDi ? filtroDi.opzioniFiltro(c, rows, scelti, loc) : []; }
  /* i campi di un filtro, uguali nel pannello dell'imbuto e nel foglio del telefono: f è ciò che si sta scegliendo, set(f) lo cambia */
  function FiltroCampi(p) { /* arrivato dopo l'apertura: il fuoco, che l'imbuto ha dato al primo pulsante, va al primo campo */
    var m = useFiltroARichiesta(), tardi = useRef(!m);
    useEffect(function () { if (!m || !tardi.current) return; tardi.current = false; var a = document.activeElement, d = a && a.closest ? a.closest('.zr-colfilter-pop') : null, t = d && d.querySelector('input:not([disabled]), select:not([disabled]), button:not([disabled])'); if (t) t.focus({ preventScroll: true }); }, [m]);
    return m ? h(m.FiltroCampi, p) : null;
  }
  /* l'imbuto accanto al titolo della colonna: il pannello si apre sotto (o sopra, se sotto non ci sta), sempre nella finestra, anche fuori dal riquadro che scorre;
     il fuoco va al primo campo; «Applica» applica e chiude, «Togli il filtro» lo toglie; Esc, un clic fuori o di nuovo l'imbuto chiudono senza applicare */
  function FiltroImbuto(p) { /* finché il modulo non è arrivato, il pulsante dell'imbuto senza il pannello; se ha il fuoco, lo passa a quello vero */
    var m = useFiltroARichiesta(), fz = useRef(false), su = useRef(null), on = filtroAttivo(p.f);
    useEffect(function () { var b = m && fz.current && su.current ? su.current.querySelector('.zr-colfilter-btn') : null; fz.current = false; if (b) b.focus({ preventScroll: true }); }, [m]);
    if (m) return h(m.FiltroImbuto, p);
    return h('span', { className: 'zr-colfilter', ref: function (e) { if (e) su.current = e.parentNode; } }, h('button', { type: 'button', className: cx('zr-colfilter-btn', on && 'is-on'), 'aria-label': p.L[on ? 'filterByOn' : 'filterBy'].replace('{col}', function () { return p.nome; }),
      'aria-expanded': false, 'aria-haspopup': 'dialog', onFocus: function () { fz.current = true; }, onBlur: function () { fz.current = false; } }, h(Icon, { name: 'filter', size: 14 })));
  }
  /* richiesta 676: il resto del filtro per colonna (il nome della colonna, l'etichetta di un filtro attivo, la fila delle etichette, il foglio «Filtra e ordina»)
     sta in funzioni di primo livello che ricevono tutto per prop, come FiltroImbuto e FiltroCampi: chi distribuisce la tabella le può caricare a parte, quando servono.
     La tabella tiene i filtri, filtra le righe e dice il numero dei risultati; x = { L, loc, num, opts } sono i testi, la lingua, i numeri e le scelte di una colonna */
  function nomeColonna(c) { return typeof c.label === 'string' && c.label ? c.label : c.srLabel || String(c.key); }
  /* le etichette dei filtri attivi sopra le righe, ognuna con la ✕, e «Cancella»: cols sono le colonne filtrate, onRemove(chiave, posto) ne toglie una, onClear tutte */
  function FiltriAttivi(p) { var m = useFiltroARichiesta(); return m ? h(m.FiltriAttivi, p) : null; }
  /* il foglio «Filtra e ordina» sotto i 720 px e nelle schede: «Ordina per» (sort, il campo che dà la tabella), poi «Filtra per» con le colonne (ognuna apre i suoi campi),
     poi i filtri del modulo (more). Le scelte valgono subito con onSet(chiave, filtro); ✕ è «Chiudi», «Applica» chiude (zr-pm-ac 30/12: al telefono un solo pulsante).
     La colonna aperta e ciò che si sta scrivendo li tiene il foglio; annRef è la regione che dice il numero dei risultati a foglio aperto */
  function FiltroFoglio(p) { var m = useFiltroARichiesta(); return m ? h(m.FiltroFoglio, p) : null; }
  /* la barra sopra la tabella col pulsante «Filtra e ordina», che apre il foglio, e il numero delle colonne filtrate, non dei valori (richiesta 672; dalla 677 fuori dalla DataTable, che gli dà tutto per prop) */
  function BarraFiltri(p) {
    var L = testiFiltro(p.L), n = p.n, num = p.num;
    function fill(t, k, v) { return t.replace(k, function () { return v; }); }
    return h('div', { className: 'zr-table-sortbar zr-table-filterbar' }, /* con un filtro per colonna «Ordina per» sta nel foglio (richiesta 672) */
      h(Button, { variant: 'secondary', icon: 'filter', 'aria-haspopup': 'dialog', 'aria-expanded': p.open, 'aria-label': n ? fill(fill(n === 1 ? L.filtersActiveOne : L.filtersActive, '{button}', L.sortFilter), '{n}', num(n)) : undefined, onClick: p.onOpen },
        h(React.Fragment, null, L.sortFilter, n ? h('span', { className: 'zr-filter-count', 'aria-hidden': true }, num(n)) : null)));
  }
  /* il numero dei risultati detto al lettore di schermo quando cambiano i filtri o la ricerca della pagina (sig); al primo disegno niente (richiesta 675, R9c). Dalla 677 fuori dalla DataTable, che gli dà tutto per prop.
     Dal server (onPage) o dalla pagina (filters) il numero arriva dopo: si aspetta che cambino le righe o il totale, o che finisca il caricamento; con un errore niente (revisione del lotto 0697, R1).
     Si dice 500 ms dopo l'ultimo cambio, una volta (R5), col numero di quel momento; dal server senza total, con totalAtLeast «Oltre N», senza nessuno dei due niente (R2).
     A foglio aperto parla la regione dentro il dialogo (R3); lo stesso testo si riscrive dopo un attimo, perché si ripeta (R4); dopo 7 s si svuota (R6) */
  function AnnunciDT(p) {
    var L = testiFiltro(p.L), num = p.num, rows = p.rows, annRef = useRef(null), sheetNow = useRef(false), nRef = useRef(null), an = useRef(null);
    function fill(t, k, v) { return t.replace(k, function () { return v; }); }
    function conto(n) { return n === 0 ? L.countNone : n === 1 ? L.countOne : fill(L.countMany, '{n}', num(n)); }
    sheetNow.current = p.sheet;
    nRef.current = p.srv ? (p.total != null ? conto(p.total) : p.atLeast ? fill(L.countAtLeast, '{n}', num(p.atLeast)) : null) : conto(p.n);
    function dici(t) {
      var s = an.current, fuori = annRef.current, dentro = sheetNow.current ? p.annIn.current : null, el = dentro || fuori;
      clearTimeout(s.v); clearTimeout(s.w);
      if (dentro && fuori) fuori.textContent = ''; else if (p.annIn.current) p.annIn.current.textContent = '';
      if (!el) return;
      function scrivi() { el.textContent = t; s.v = setTimeout(function () { el.textContent = ''; }, 7000); }
      if (el.textContent === t) { el.textContent = ''; s.w = setTimeout(scrivi, 100); } else scrivi();
    }
    useEffect(function () {
      var s = an.current;
      if (!s) { an.current = { sig: p.sig, r: rows, tot: p.total, att: null }; return; } /* il primo disegno: solo la base */
      if (s.sig !== p.sig) { s.sig = p.sig; clearTimeout(s.t); s.att = { r: s.r, tot: s.tot, car: false, armato: false }; }
      var a = s.att; s.r = rows; s.tot = p.total;
      if (!a) return;
      if (p.error) { clearTimeout(s.t); s.att = null; return; }
      if (p.loading) { a.car = true; a.armato = false; clearTimeout(s.t); return; }
      if (a.armato || ((p.srv || p.own) && rows === a.r && p.total === a.tot && !a.car)) return;
      a.armato = true;
      s.t = setTimeout(function () { s.att = null; var x = nRef.current; if (x) dici(x); }, 500);
    }, [p.sig, rows, p.total, p.atLeast, p.loading, p.error]);
    useEffect(function () { return function () { var s = an.current; if (s) { clearTimeout(s.t); clearTimeout(s.v); clearTimeout(s.w); } }; }, []);
    return h('span', { className: 'zr-visually-hidden', role: 'status', 'aria-live': 'polite', ref: annRef });
  }

export { AnnunciDT, BarraFiltri, DT_PRESETS, FiltriAttivi, FiltroCampi, FiltroFoglio, FiltroImbuto, dimensioneLetta, dimensioneScritta, filtroAttivo, giornoDT, nomeColonna, opzioniFiltro, passaFiltro, pieno, testiFiltro, valoreFiltro, vuotoDT };
