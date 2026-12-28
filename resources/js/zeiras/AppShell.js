// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È AppShell di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { countParts } from './interni/countParts';
import { Icon } from './Icon';
import { Button } from './Button';
import { Avatar } from './interni/Avatar';
import { MODULES_NAV } from './MODULES_NAV';
import { APPSHELL_LABELS } from './APPSHELL_LABELS';
import { TOP_NARROW } from './interni/TOP_NARROW';
import { useRail } from './interni/RAIL';
import { IS_MAC } from './interni/IS_MAC';
import { Logo } from './Logo';
import { NotificationItem } from './NotificationItem';
import { scrollStop } from './interni/SHELL_FOCUSABLE';
import { useEffect } from './interni/useEffect';
import { assegna$uid, uid } from './interni/uid';
import { useLabels } from './useLabels';
import { moduleContext } from './interni/moduleCtx';
import { EmptyState } from './EmptyState';
import { Skeleton } from './Skeleton';
import { Menu } from './Menu';
import { PlusMark } from './PlusMark';

  /* il fuoco che tornerebbe a un elemento del cassetto chiuso o che si sta chiudendo (fino a 720 px, richiesta 546) va ad «Apri il menu» (richiesta 283): Dialog e DetailPanel */
  /* i dialoghi e i pannelli visibili fuori dalle azioni del cassetto (richiesta 283) */
  var SIDE_DLG = '[role="dialog"], [role="alertdialog"], dialog[open], .zr-scrim, .zr-detail';
  function sideShown(side) { return Array.prototype.filter.call(document.querySelectorAll(SIDE_DLG), function (x) { return !x.contains(side) && x.getClientRects().length > 0 && getComputedStyle(x).visibility !== 'hidden'; }); }
  function capCount(n) { return n != null && n !== '' && Number(n) > 99 ? '99+' : n; } /* nella barra e nella testata un numero oltre 99 si vede «99+», come la campanella; il lettore di schermo sente il numero vero (richiesta 257) */
  var DEFAULT_NAV = [MODULES_NAV];
  /* la frase delle fonti a zero risultati nella lingua dell'app, se labels.searchSources non la dà (richiesta 295) */
  var SEARCH_SOURCES_TEXTS = { it: APPSHELL_LABELS.searchSources, en: 'You can search {sources}.', es: 'Aquí puedes buscar {sources}.' };
  function listOf(items, lang) { try { return new Intl.ListFormat(lang, { type: 'conjunction' }).format(items); } catch (e) { return items.join(', '); } }
  /* la sigla del workspace nella barra a icone: le iniziali delle prime due parole con la maiuscola («Officina Verde › Sede di Brescia» → «OV»), o della prima parola */
  function grafema(x) { try { return new Intl.Segmenter().segment(x)[Symbol.iterator]().next().value.segment; } catch (e) { return Array.from(x)[0] || ''; } } /* il primo grafema intero: bandiere e sequenze ZWJ non si tagliano (revisione del lotto 0629, R10) */
  function sigla(t) { var w = t.split(/\s+/).filter(Boolean), u = w.filter(function (x) { return /^\p{Lu}/u.test(x); }); return (u.length ? u : w).slice(0, 2).map(function (x) { return grafema(grafema(x).toUpperCase()); }).join(''); } /* «ß» → «S», non «SS» */
  function useOutside(open, refs, onClose) {
    useEffect(function () {
      if (!open) return;
      function down(e) { for (var i = 0; i < refs.length; i++) { if (refs[i].current && refs[i].current.contains(e.target)) return; } onClose(); }
      var t = setTimeout(function () { document.addEventListener('mousedown', down); document.addEventListener('touchstart', down); }, 0);
      return function () { clearTimeout(t); document.removeEventListener('mousedown', down); document.removeEventListener('touchstart', down); };
    }, [open]);
  }
  /* il testo che si vede di un elemento, senza i numeri e i testi per il solo lettore di schermo (il conteggio accanto al titolo di PageHeader) */
  function plainText(el) {
    var c = el.cloneNode(true); c.querySelectorAll('[aria-hidden="true"], .zr-visually-hidden').forEach(function (n) { n.remove(); });
    return c.textContent.replace(/\s+/g, ' ').trim();
  }
  function narrowShell() { return window.matchMedia ? window.matchMedia('(max-width: 720px)') : { matches: false }; }
  /* il primo titolo h1 che si vede nella pagina, non quello di un dialogo, dice `name`; un h1 per il solo lettore di schermo non conta */
  function titleSays(main, name) {
    var t = Array.from(main.querySelectorAll('h1')).find(function (el) { return el.offsetWidth > 1 && !el.closest('[role="dialog"], dialog, .zr-scrim'); });
    return !!name && !!t && plainText(t) === name;
  }
  function AppShell(p) {
    var L = Object.assign({}, APPSHELL_LABELS, p.labels), C = useLabels(), lang = C.lang || 'it';
    var nav = p.nav || DEFAULT_NAV;
    var active = p.active === null ? null : (p.active || 'home'); /* null: nessuna voce attiva (richiesta 29) */
    var user = p.user || L.userFallback;
    var prodGroup = p.product ? nav.find(function (g) { return g.products || (g.group === 'Prodotti' || g.group === 'Moduli'); }) : null;
    var current = prodGroup ? prodGroup.items.find(function (it) { return it.id === p.product; }) : null;
    var openSt = useState(false), open = openSt[0], setOpen = openSt[1];
    var drawerSt = useState(false), drawer = drawerSt[0], setDrawer = drawerSt[1];
    var rail = useRail(); /* fra 720 e 1279 px la barra a icone: i nomi nel title (richiesta 546) */
    var popSt = useState(null), pop = popSt[0], setPop = popSt[1]; /* 'ws' | 'notif' | 'profile' | 'search' */
    var createSt = useState(null), createAt = createSt[0], setCreateAt = createSt[1];
    var qSt = useState(''), q = qSt[0], setQ = qSt[1];
    var hiSt = useState(0), hi = hiSt[0], setHi = hiSt[1];
    var tabSt = useState('me'), tab = tabSt[0], setTab = tabSt[1];
    var switchRef = useRef(null), prodRef = useRef(null), wsRef = useRef(null), wsBtn = useRef(null), bellRef = useRef(null), notifRef = useRef(null);
    var avatarRef = useRef(null), searchRef = useRef(null), inputRef = useRef(null), timer = useRef(null), mainRef = useRef(null);
    var ids = useRef(null); if (!ids.current) { assegna$uid(uid + (1)); ids.current = 'zr-shell-' + uid; }
    var sid = ids.current;
    /* il menu «+» se ne va con le sue voci: create vuoto lo chiude, e non torna da solo quando le voci tornano (richiesta 28) */
    var hasCreate = !!(p.create && p.create.length);
    /* sotto i 720 px, quando le azioni del modulo non stanno nella barra in alto (320 px col testo al 200%), vanno nel cassetto,
       e campanella e profilo restano nella finestra; tornano nella barra quando ci stanno di nuovo (richiesta 283) */
    var topRef = useRef(null), sideActRef = useRef(null), actOut = useRef(null), sideSnap = useRef(null); /* lo spazio della barra quando le azioni sono uscite */
    var actSideSt = useState(false), actSide = actSideSt[0], setActSide = actSideSt[1];
    var hasActions = !!p.actions, noSearch = p.search === false, noBell = p.bell === false; /* bell={false}: niente campanella né pannello (richiesta 437) */ /* prima dell'effetto, che lo ha fra le dipendenze */
    React.useLayoutEffect(function () {
      var top = topRef.current; if (!top || typeof window === 'undefined' || !window.matchMedia) return;
      if (!hasActions) { setActSide(false); return; }
      var mq = window.matchMedia(TOP_NARROW);
      function gap(el) { return parseFloat(getComputedStyle(el).columnGap) || 0; }
      function kids(el) { var w = 0, n = 0; for (var c = el.firstElementChild; c; c = c.nextElementSibling) { var cs = getComputedStyle(c); if (cs.display === 'none' || cs.position === 'absolute' || cs.position === 'fixed') continue; w += c.getBoundingClientRect().width; n += 1; } return { w: w, n: n }; }
      function tall(el) { for (var c = el && el.firstElementChild; c; c = c.nextElementSibling) { var cs = getComputedStyle(c); if (cs.display === 'none' || cs.position === 'absolute' || cs.position === 'fixed') continue; /* i pannelli aperti sotto la barra non contano, come in kids() */ if (c.getBoundingClientRect().height > top.clientHeight + 0.5) return true; } return top.scrollHeight > top.clientHeight + 0.5; } /* un'azione che va a capo e supera l'altezza della barra */
      function fit() {
        if (!mq.matches) { actOut.current = null; setActSide(false); return; }
        if (top.querySelector(':scope > .zr-search.is-open')) return; /* la ricerca aperta copre la barra: si misura a ricerca chiusa */
        var s = getComputedStyle(top), room = top.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
        var k = kids(top), used = k.w + gap(top) * Math.max(0, k.n - 1), side = sideActRef.current, acts = top.querySelector(':scope > .zr-top-actions');
        if (!side) { if (used > room + 0.5 || tall(acts)) { actOut.current = {}; setActSide(true); } return; }
        side.classList.add('is-measuring'); var a = kids(side); side.classList.remove('is-measuring'); /* la larghezza delle azioni su una riga, non quella tagliata dal cassetto: tornano nella barra quando ci stanno senza andare a capo */
        var o = actOut.current; if (o) { if (o.w === undefined) { o.w = a.w; o.free = room - used; } if (room - used <= o.free + 0.5 && a.w >= o.w - 0.5) return; } /* né lo spazio libero della barra né le azioni sono cambiati da quando sono uscite: restano, senza va e vieni */
        if (used + a.w + (acts ? gap(acts) : 0) * a.n <= room - 4) { actOut.current = null; setActSide(false); } /* 4 px di margine: un'azione che ci sta appena non va e viene */
      }
      fit();
      var ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
      if (ro) { ro.observe(top); for (var c = top.firstElementChild; c; c = c.nextElementSibling) ro.observe(c); if (sideActRef.current) for (var d = sideActRef.current.firstElementChild; d; d = d.nextElementSibling) ro.observe(d); } /* nel cassetto le singole azioni: il contenitore è largo quanto il cassetto */
      if (mq.addEventListener) mq.addEventListener('change', fit); else mq.addListener(fit);
      return function () { if (ro) ro.disconnect(); if (mq.removeEventListener) mq.removeEventListener('change', fit); else mq.removeListener(fit); };
    }, [hasActions, actSide, noSearch, !!current]);
    useEffect(function () { if (!hasCreate) setCreateAt(null); }, [hasCreate]);
    useEffect(function () { if (noBell && pop === 'notif') setPop(null); }, [noBell, pop]); /* la campanella che sparisce col pannello aperto lo chiude: Esc e onNotificationsClose non restano appesi (richiesta 437, R1) */

    /* un Esc già gestito da altri, o dato con un <dialog> del browser aperto sopra, non chiude anche il cassetto (richiesta 136) */
    useEffect(function () { if (!drawer || typeof window === 'undefined' || !window.matchMedia) return; var m = window.matchMedia(TOP_NARROW), f = function () { if (!m.matches) { setDrawer(false); setPop(null); } }; f(); if (m.addEventListener) m.addEventListener('change', f); else m.addListener(f); return function () { if (m.removeEventListener) m.removeEventListener('change', f); else m.removeListener(f); }; }, [drawer]); /* il cassetto aperto si chiude quando la finestra passa sopra i 720 px (il telefono che ruota): fuori dal cassetto non c'è (revisione del lotto 0629, R2); come col clic sul velo si chiude anche il menu aperto dentro (seconda lettura, N2) */
    useEffect(function () { if (!drawer) return; function k(e) { if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('.zr-scrim, dialog:modal') && !pop) setDrawer(false); } document.addEventListener('keydown', k); return function () { document.removeEventListener('keydown', k); }; }, [drawer, pop]);
    /* Ctrl+K / Cmd+K apre la ricerca da ogni pagina; con search={false} la ricerca non c'è e il tasto resta della pagina (richiesta 201) */
    useEffect(function () {
      if (noSearch) return;
      function k(e) { if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey /* Ctrl+Maiusc+K è dell'AssistantAsk (richiesta 547) */ && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); setDrawer(false); setPop('search'); if (inputRef.current) { inputRef.current.focus(); inputRef.current.select(); } } }
      document.addEventListener('keydown', k); return function () { document.removeEventListener('keydown', k); };
    }, [noSearch]);
    useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
    useOutside(pop === 'ws', [wsRef], function () { setPop(null); });
    useOutside(pop === 'notif', [notifRef, bellRef], function () { setPop(null); });
    useOutside(pop === 'search', [searchRef], function () { setPop(null); });
    useOutside(open, [prodRef], function () { setOpen(false); }); /* il menu Moduli si chiude anche col clic fuori, come gli altri (richiesta 211) */
    useEffect(function () {
      if (pop !== 'notif') return;
      function k(e) { if (e.key === 'Escape') { e.stopPropagation(); setPop(null); if (bellRef.current) bellRef.current.focus(); } }
      document.addEventListener('keydown', k, true); return function () { document.removeEventListener('keydown', k, true); };
    }, [pop]);
    var notifOpenRef = useRef(false); /* il pannello delle notifiche si chiude da qualunque strada: una chiamata sola (richiesta 91) */
    useEffect(function () { if (pop === 'notif') { notifOpenRef.current = true; return; } if (notifOpenRef.current) { notifOpenRef.current = false; if (p.onNotificationsClose) p.onNotificationsClose(); } }, [pop]);

    /* con navigate un clic semplice su una voce con href di questa origine non ricarica la pagina (richieste 27 e 98); Ctrl, Cmd, Maiusc, Alt, il tasto centrale e un'altra origine restano del browser */
    function spa(e) { var a = e && e.currentTarget; return !!(p.navigate && a && a.href && !e.defaultPrevented && !e.button && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && a.protocol === location.protocol && a.host === location.host); }
    function blank(it) { return !!(it.href && (it.target === '_blank' || it.external) && !it.soon && !it.inactive); } /* target: '_blank' o external: la voce si apre in una scheda nuova, anche con la stessa origine, e il clic resta del browser (richiesta 287) */
    function go(it, e) { if (it.soon || it.inactive) { if (e) e.preventDefault(); return; } /* «Presto» e «Non attivo» non portano da nessuna parte, nemmeno con un href (richiesta 239) */ var to = it.href && !blank(it) && spa(e) ? e.currentTarget.href : null; if ((!it.href || to) && e) e.preventDefault(); setOpen(false); setDrawer(false); setPop(null); if (p.onNavigate) p.onNavigate(it.id); if (to) p.navigate(to); }
    /* plus: il segno Plus accanto al nome della voce di un modulo a pagamento, col nome «Plus» per il lettore di schermo dopo una virgola (richiesta 417) */
    function plus(it) { return it.plus ? h('span', { className: 'zr-nav-plus' }, h('span', { className: 'zr-visually-hidden' }, ', '), h(PlusMark, null)) : null; }
    function item(it, i, all, inProducts) { /* inProducts: la voce sta nel menu Moduli esteso, su una riga col nome intero nel title del nome (richiesta 419) */
      var isActive = it.id === active;
      return h('a', {
        key: it.id, href: it.soon || it.inactive ? '#' : it.href || '#', className: cx('zr-nav-item', isActive && 'is-active', (it.soon || it.inactive) && 'is-soon', it.inactive && 'is-inactive', it.off && 'is-off'), /* inactive: si comporta come «Presto», col suo testo (richiesta 239) */
        'aria-current': isActive ? 'page' : undefined, 'aria-disabled': it.soon || it.inactive ? 'true' : undefined, tabIndex: it.soon || it.inactive ? -1 : undefined,
        title: rail ? it.label : undefined /* nella barra a icone il nome di ogni voce, anche nel menu Moduli esteso della Dashboard (revisione del lotto 0629, R1); il title è il nome visibile, come chiede la 546 (R8: scelta dichiarata) */, target: blank(it) ? '_blank' : undefined, rel: blank(it) ? 'noopener noreferrer' : undefined,
        onClick: function (e) { go(it, e); }
      },
        h(Icon, { name: it.icon, size: 18 }),
        h('span', { className: 'zr-nav-label', title: it.label /* il nome intero al passaggio del mouse: una riga sola, con «…» quando non ci sta (richiesta 463) */ }, it.label), plus(it),
        blank(it) ? h('span', { className: 'zr-visually-hidden' }, ' ' + C.newTab) : null,
        it.soon || it.inactive ? h('span', { className: 'zr-nav-soon' }, h('span', { className: 'zr-visually-hidden' }, ', '), it.soon ? L.soon : L.inactive) : it.off ? h('span', { className: 'zr-nav-soon' }, h('span', { className: 'zr-visually-hidden' }, ', '), L.off) : null,
        it.count ? countParts(capCount(it.count), 'zr-count', it.countLabel || it.count) : null);
    }

    /* ---- Assistenti (richiesta 306): la sezione (AssistantNav) e il fumetto (AssistantBubble) li porta chi usa la cornice; un loro clic chiude il cassetto ---- */
    function slotClick(e) { if (e.target.closest(e.currentTarget.tagName === 'NAV' ? '[data-asst]' : 'a, button')) { setDrawer(false); setPop(null); } } /* nel nav solo la riga di un assistente, per il suo attributo e non per la classe (l'AppShell non nomina le classi della sezione, e un'app senza assistenti non ne porta gli stili): le voci dei moduli le chiude go(), e una voce «Presto» lascia il cassetto aperto; nella zona il fumetto */

    /* ---- Selettore Azienda › workspace ---- */
    var companies = p.companies || [];
    var curCompany = null, curWs = null;
    companies.forEach(function (c) { (c.workspaces || []).forEach(function (w) { if (w.slug === p.workspaceSlug) { curCompany = c; curWs = w; } }); });
    var personal = p.personal || null, onPersonal = !!(personal && personal.active); /* «Il mio spazio»: la persona come cliente (zr-account) */
    if (onPersonal) { curCompany = null; curWs = null; }
    else if (!curCompany && companies.length) { curCompany = companies[0]; curWs = (curCompany.workspaces || [])[0] || null; }
    function wsKeys(e) {
      if (e.key === 'Escape') { e.stopPropagation(); setPop(null); if (wsBtn.current) wsBtn.current.focus(); return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
      var list = Array.prototype.slice.call(wsRef.current.querySelectorAll('.zr-ws-item')); if (!list.length) return;
      e.preventDefault();
      var i = list.indexOf(document.activeElement); var n = e.key === 'Home' ? list[0] : e.key === 'End' ? list[list.length - 1] : list[(i + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length]; if (n) n.focus(); /* Home e Fine: la prima e l'ultima voce (richiesta 48) */
    }
    /* in fondo alla barra l'elenco si apre verso l'alto: alto al più quanto lo spazio sopra il selettore che si vede, misurato all'apertura (revisione del lotto 0556, R2; richiesta 422), e la voce col fuoco si porta in vista se la barra scorre (richiesta 415) */
    var wsPrev = React.useRef(null); /* il pop di prima: il fuoco va alla voce solo all'apertura, non quando cambia la barra col selettore aperto (seconda lettura del lotto 0629, N1) */
    React.useLayoutEffect(function () { var w = wsRef.current, nuovo = wsPrev.current !== 'ws'; wsPrev.current = pop; if (pop === 'ws' && w) { var m = w.querySelector('.zr-ws-menu'), s = w.parentElement, a = w.querySelector('.zr-ws-item[aria-current]') || w.querySelector('.zr-ws-item'); if (m && rail) m.style.maxHeight = ''; /* l'altezza misurata della barra larga non resta nella barra a icone (revisione del lotto 0629, R6) */ if (m && !rail) { /* nella barra a icone l'elenco si apre accanto alla barra, alto quanto la finestra lo lascia (richiesta 545) */ var sr = s.getBoundingClientRect(), top = Math.max(sr.top, 0) + (parseFloat(getComputedStyle(s).paddingTop) || 0), room = w.getBoundingClientRect().top - top - 8; if (room < 120 && s.scrollTop > 0) { s.scrollTop -= Math.max(0, Math.min(120 - room, Math.min(sr.bottom, window.innerHeight) - w.getBoundingClientRect().bottom)); room = w.getBoundingClientRect().top - top - 8; } m.style.maxHeight = Math.max(120, room) + 'px'; } /* il bordo alto è quello del contenuto della barra, dopo il suo padding (la tacca del telefono nel cassetto); con meno di 120 px sopra il selettore la barra scorre in giù quanto basta, senza portare il selettore fuori dalla barra (revisione del lotto 0558, R2 R3) */ /* lo spazio sopra il selettore che si vede: con la barra che scorre l'elenco non esce dallo schermo (richiesta 422) */ if (a && nuovo) { a.focus({ preventScroll: true }); a.scrollIntoView({ block: 'nearest' }); } } }, [pop, rail]);
    var wsSettings = !!(curWs && (p.workspaceSettingsHref || p.onWorkspaceSettings));
    var personalName = personal ? (personal.label || L.personal) : '';
    var wsSigla = onPersonal ? '' : sigla((curCompany ? curCompany.name + ' ' : '') + (curWs ? curWs.name : '')); /* una volta per disegno (seconda lettura del lotto 0629, N3) */
    var wsName = onPersonal ? L.personalGroup + ' › ' + personalName : (curCompany ? curCompany.name + ' › ' : '') + (curWs ? curWs.name : '');
    var wsSwitch = (companies.length || personal) ? h('div', { ref: wsRef, className: cx('zr-ws', pop === 'ws' && 'is-open'), onKeyDown: wsKeys, onBlur: function (e) { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setPop(function (v) { return v === 'ws' ? null : v; }); } /* il fuoco esce verso un altro elemento: il selettore si chiude (richiesta 48) */ },
      h('button', { ref: wsBtn, type: 'button', className: 'zr-ws-switch', 'aria-expanded': pop === 'ws' ? 'true' : 'false', 'aria-controls': pop === 'ws' ? sid + '-ws' : undefined /* solo quando l'elenco c'è (richiesta 286) */, 'aria-label': L.workspaceSwitch + ': ' + wsName, title: rail ? wsName || L.workspaceSwitch : undefined, 'data-sigla': wsSigla || undefined /* richiesta 546; senza sigla l'icona building (revisione del lotto 0629, R3) */,
        onClick: function () { setPop(pop === 'ws' ? null : 'ws'); } },
        onPersonal ? h('span', { className: 'zr-iconbox zr-iconbox-sm zr-label-pine zr-ws-me', 'aria-hidden': 'true' }, h(Icon, { name: 'user', size: 16 })) : null,
        rail && !onPersonal && !wsSigla ? h(Icon, { name: 'building', size: 18 }) : null,
        h('span', { className: 'zr-ws-text' },
          h('span', { className: 'zr-ws-company' }, onPersonal ? L.personalGroup : (curCompany ? curCompany.name : '')),
          h('span', { className: 'zr-ws-name' }, onPersonal ? personalName : (curWs ? curWs.name : ''))),
        h(Icon, { name: 'chevronDown', size: 16, className: 'zr-ws-chev' })),
      pop === 'ws' ? h('div', { id: sid + '-ws', className: 'zr-ws-menu', role: 'group', 'aria-label': L.workspaceSwitch },
        personal ? h('div', { className: 'zr-ws-group' },
          h('div', { className: 'zr-ws-group-title' }, h(Icon, { name: 'user', size: 14 }), h('span', null, L.personalGroup)),
          h(personal.href ? 'a' : 'button', { type: personal.href ? undefined : 'button', href: personal.href, className: cx('zr-ws-item', onPersonal && 'is-active'), 'aria-current': onPersonal ? 'true' : undefined,
            onClick: function (e) { setPop(null); setDrawer(false); if (!onPersonal && personal.onSelect) personal.onSelect(e); } },
            h('span', { className: 'zr-ws-dot', style: { background: 'var(--pine)' }, 'aria-hidden': 'true' }),
            h('span', { className: 'zr-nav-label' }, personalName),
            onPersonal ? h(Icon, { name: 'check', size: 16 }) : null)) : null,
        companies.map(function (c) {
          return h('div', { key: c.id, className: 'zr-ws-group' },
            h('div', { className: 'zr-ws-group-title' }, h(Icon, { name: 'building', size: 14 }), h('span', null, c.name)),
            (c.workspaces || []).map(function (w) {
              var isCur = curWs && w.slug === curWs.slug && c === curCompany;
              return h('button', { key: w.slug, type: 'button', className: cx('zr-ws-item', isCur && 'is-active'), 'aria-current': isCur ? 'true' : undefined,
                onClick: function () { setPop(null); setDrawer(false); if (!isCur && p.onSelectWorkspace) p.onSelectWorkspace(w.slug, c.id); } },
                h('span', { className: 'zr-ws-dot', style: { background: 'var(--' + (w.tone || 'pine') + ')' }, 'aria-hidden': 'true' }),
                h('span', { className: 'zr-nav-label' }, w.name),
                isCur ? h(Icon, { name: 'check', size: 16 }) : null);
            }));
        }),
        p.onNewWorkspace || wsSettings ? h('div', { className: 'zr-product-sep', role: 'separator' }) : null,
        wsSettings ? h(p.workspaceSettingsHref ? 'a' : 'button', { type: p.workspaceSettingsHref ? undefined : 'button', href: p.workspaceSettingsHref, className: 'zr-ws-item zr-ws-new',
          onClick: function (e) { setPop(null); setDrawer(false); if (p.onWorkspaceSettings) p.onWorkspaceSettings(e, curWs ? curWs.slug : undefined, curCompany ? curCompany.id : undefined); } },
          h(Icon, { name: 'settings', size: 16 }), h('span', { className: 'zr-nav-label' }, L.workspaceSettings)) : null,
        p.onNewWorkspace ? h('button', { type: 'button', className: 'zr-ws-item zr-ws-new', onClick: function () { setPop(null); setDrawer(false); p.onNewWorkspace(curCompany ? curCompany.id : undefined); } },
          h(Icon, { name: 'plus', size: 16 }), h('span', { className: 'zr-nav-label' }, companies.length ? L.newWorkspace : L.firstWorkspace)) : null) : null)
      : (p.workspace ? h('span', { className: 'zr-workspace' }, p.workspace) : null);

    /* ---- Menu Prodotti collassabile ---- */
    var switcher = current ? h('div', { ref: prodRef, className: cx('zr-product', open && 'is-open'), onBlur: function (e) { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); } /* il fuoco esce dal pulsante e dalla lista: il menu si chiude, come selettore e ricerca (richiesta 212) */ },
      h('button', {
        ref: switchRef, type: 'button', className: 'zr-product-switch', title: rail ? prodGroup.group + ': ' + current.label : undefined /* richiesta 546 */, 'aria-expanded': open ? 'true' : 'false', 'aria-controls': open ? sid + '-products' : undefined /* solo quando il menu c'è (richiesta 286) */,
        onClick: function () { setOpen(!open); },
        onKeyDown: function (e) { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); } }
      },
        h('span', { className: cx('zr-iconbox', 'zr-product-icon', 'zr-label-' + (current.tone || 'pine')) }, h(Icon, { name: current.icon, size: 18 })),
        h('span', { className: 'zr-product-text' }, h('span', { className: 'zr-product-over' }, prodGroup.group), h('span', { className: 'zr-product-name' }, current.label, plus(current) /* il segno Plus anche nel pulsante del modulo, come nel menu (richiesta 440) */)),
        h(Icon, { name: 'chevronDown', size: 16, className: 'zr-product-chev' })),
      open ? h('div', {
        id: sid + '-products', className: 'zr-product-menu', role: 'group', 'aria-label': prodGroup.group,
        onKeyDown: function (e) { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); if (switchRef.current) switchRef.current.focus(); } }
      }, prodGroup.items.map(function (it) {
        var isCur = it.id === current.id;
        return h('a', {
          key: it.id, href: it.soon || it.inactive ? '#' : it.href || '#', className: cx('zr-nav-item', isCur && 'is-active', (it.soon || it.inactive) && 'is-soon', it.inactive && 'is-inactive', it.off && 'is-off'),
          'aria-current': isCur ? 'true' : undefined, 'aria-disabled': it.soon || it.inactive ? 'true' : undefined, tabIndex: it.soon || it.inactive ? -1 : undefined,
          target: blank(it) ? '_blank' : undefined, rel: blank(it) ? 'noopener noreferrer' : undefined, /* anche nel menu Moduli una voce con target o external si apre in una scheda nuova (richiesta 287) */
          onClick: function (e) { if (!it.href || it.soon || it.inactive) e.preventDefault(); if (isCur) { setOpen(false); return; } go(it, e); }
        },
          h(Icon, { name: it.icon, size: 18 }),
          h('span', { className: 'zr-nav-label', title: it.label /* il nome intero al passaggio del mouse sul nome, non sulla voce: il lettore di schermo non lo sente due volte (richiesta 419, R1 della revisione) */ }, it.label), plus(it),
          blank(it) ? h('span', { className: 'zr-visually-hidden' }, ' ' + C.newTab) : null,
          it.soon || it.inactive ? h('span', { className: 'zr-nav-soon' }, h('span', { className: 'zr-visually-hidden' }, ', '), it.soon ? L.soon : L.inactive) : it.off ? h('span', { className: 'zr-nav-soon' }, h('span', { className: 'zr-visually-hidden' }, ', '), L.off) : isCur ? h(Icon, { name: 'check', size: 16 }) : null);
      }).reduce(function (acc, el, i) { acc.push(el); var it = prodGroup.items[i]; if (it.home && i < prodGroup.items.length - 1) acc.push(h('div', { key: 'sep', className: 'zr-product-sep', role: 'separator' })); return acc; }, [])) : null) : null;
    var groups = nav.filter(function (g) { return !(prodGroup && g === prodGroup); });

    /* ---- Ricerca ---- */
    var results = p.searchResults || [];
    /* fra il tasto e onSearch (300 ms) la ricerca è già in caricamento: non «Nessun risultato» per la parola nuova né i risultati della vecchia (richiesta 46) */
    var pendSt = useState(false), pending = pendSt[0], setPending = pendSt[1];
    var sState = pending && q.trim().length >= 2 ? 'loading' : p.searchState || 'ready';
    var showPanel = pop === 'search';
    var onSubmit = p.searchOn === 'submit'; /* la ricerca parte solo con Invio */
    var askedSt = useState(null), asked = askedSt[0], setAsked = askedSt[1];
    useEffect(function () { if (pop !== 'search') setAsked(null); }, [pop]); /* chiuso il pannello, la parola si ricerca con Invio */
    function runSearch(v) {
      setQ(v); setHi(0); setPop('search');
      clearTimeout(timer.current);
      var go = !onSubmit && v.trim().length >= 2 && p.onSearch; setPending(!!go);
      if (go) timer.current = setTimeout(function () { setPending(false); p.onSearch(v.trim()); }, 300);
    }
    function pick(r) { if (!r) return; setPop(null); if (inputRef.current) inputRef.current.blur(); if (p.onSelectResult) p.onSelectResult(r); }
    function searchKeys(e) {
      if (e.key === 'Escape') { e.preventDefault(); if (showPanel) { e.stopPropagation(); setPop(null); } return; } /* il fuoco resta nel campo, con la parola (richiesta 47); a pannello chiuso Esc arriva alla pagina, e il campo non si svuota */
      if (onSubmit && e.key === 'Enter' && q.trim().length >= 2 && (q.trim() !== asked || sState === 'error' || (sState === 'ready' && !results.length))) { e.preventDefault(); setAsked(q.trim()); setHi(0); setPop('search'); if (p.onSearch) p.onSearch(q.trim()); return; }
      if (!showPanel || q.trim().length < 2 || !results.length || sState !== 'ready' || (onSubmit && q.trim() !== asked)) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var n = (hi + (e.key === 'ArrowDown' ? 1 : results.length - 1)) % results.length; arrowed.current = n; setHi(n); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(results[hi]); }
    }
    var qOk = q.trim().length >= 2;
    var panelBody;
    if (!qOk) panelBody = h('p', { className: 'zr-search-note' }, onSubmit ? L.searchSubmitHint : L.searchHint);
    else if (onSubmit && q.trim() !== asked) panelBody = h('p', { className: 'zr-search-note' }, h('strong', null, L.searchPressEnter + ' «' + q.trim() + '»'));
    else if (sState === 'loading') panelBody = h('div', { className: 'zr-search-note', role: 'status' }, h('span', { className: 'zr-visually-hidden' }, L.searchLoading), h(Skeleton, { lines: 3 }));
    else if (sState === 'error') panelBody = h('p', { className: 'zr-search-note is-error', role: 'alert' }, L.searchError);
    else if (!results.length) panelBody = h('div', { className: 'zr-search-note', role: 'status' }, h('strong', null, L.searchEmpty + ' «' + q.trim() + '»'), h('span', null, L.searchEmptyText),
      p.searchSources && p.searchSources.length ? h('span', null, ((p.labels && p.labels.searchSources) || SEARCH_SOURCES_TEXTS[lang] || SEARCH_SOURCES_TEXTS.it).replace('{sources}', function () { return listOf(p.searchSources, lang); })) : null); /* che cosa si può cercare: le fonti che la cornice passa (richiesta 295) */
    else {
      var lastGroup = null, rows = [];
      results.forEach(function (r, i) {
        if (r.group && r.group !== lastGroup) { lastGroup = r.group; rows.push(h('div', { key: 'g' + i, className: 'zr-search-group', role: 'presentation' }, r.group)); }
        rows.push(h('div', { key: r.id || i, id: sid + '-r' + i, role: 'option', 'aria-selected': i === hi ? 'true' : 'false', className: cx('zr-search-item', i === hi && 'is-active'),
          onMouseDown: function (e) { e.preventDefault(); }, onMouseEnter: function () { setHi(i); }, onClick: function () { pick(r); } },
          h('span', { className: cx('zr-iconbox', 'zr-iconbox-sm', 'zr-label-' + (r.tone || 'neutral')) }, h(Icon, { name: r.icon || 'file', size: 16 })),
          h('span', { className: 'zr-search-text' }, h('span', { className: 'zr-search-title' }, r.title), r.subtitle ? h('span', { className: 'zr-search-sub' }, r.subtitle) : null),
          r.product ? h('span', { className: 'zr-search-product' }, r.product) : null));
      });
      panelBody = h('div', { id: sid + '-results', role: 'listbox', 'aria-label': L.searchResults }, rows);
    }
    /* con le frecce l'opzione attiva scorre in vista, quanto basta; il mouse non fa scorrere (richiesta 135): scorre solo l'opzione che la freccia ha scelto, e una freccia che non la cambia (un risultato solo) non lascia il segno al mouse */
    var arrowed = useRef(null);
    useEffect(function () { var t = arrowed.current; arrowed.current = null; if (t !== hi) return; var o = document.getElementById(sid + '-r' + hi); var pn = o && o.closest('.zr-search-panel'); if (pn && hi === 0) pn.scrollTop = 0; else if (o) o.scrollIntoView({ block: 'nearest' }); }, [hi]); /* la prima: il pannello in cima, col suo gruppo */
    var listOpen = showPanel && qOk && sState === 'ready' && results.length > 0 && !(onSubmit && q.trim() !== asked);
    /* quanti risultati, in una zona viva sempre montata: vuota mentre cerca, così lo stesso numero si dice di nuovo (richiesta 134) */
    var countText = listOpen ? (L.searchCount || '').replace('{n}', function () { return results.length; }) : '';

    /* ---- Notifiche ---- */
    var notes = p.notifications || [];
    var nState = p.notificationsState || 'ready';
    var unread = p.unreadCount != null ? p.unreadCount : notes.filter(function (n) { return n.unread; }).length;
    /* la zona viva delle notifiche: dice l'ultimo dei due che cambia, notificationsNotice (richiesta 14) o il numero sceso (richiesta 56) */
    var liveSt = useState([p.notificationsNotice || '', 'notice']), live = liveSt[0], setLive = liveSt[1];
    /* il numero che scende entro 10 s da un clic su una notifica non letta si dice col numero vero; un cambio per altro toglie ciò che aveva detto (richiesta 56) */
    var readClick = useRef(0), prevUnread = useRef(unread);
    useEffect(function () {
      var before = prevUnread.current; prevUnread.current = unread; if (unread === before) return;
      var fresh = readClick.current && Date.now() - readClick.current < 10000; if (unread < before) readClick.current = 0; /* una notifica nuova in mezzo non consuma il clic */
      if (fresh && unread < before) setLive([unread ? L.notifications + ', ' + unread + ' ' + (unread === 1 ? L.unreadOne : L.unread) : L.unreadNone, 'count']);
      else setLive(function (v) { return v[1] === 'count' ? ['', ''] : v; });
    }, [unread]);
    useEffect(function () { setLive([p.notificationsNotice || '', 'notice']); }, [p.notificationsNotice]); /* dopo quello del numero: se cambiano insieme vince l'avviso */
    /* aperto il pannello, il fuoco entra sulla linguetta scelta: una volta, qualunque cosa cambi dentro dopo (richiesta 87) */
    useEffect(function () { if (pop === 'notif' && notifRef.current) { var t = notifRef.current.querySelector('[role="tab"][aria-selected="true"]'); if (t) t.focus({ preventScroll: true }); } }, [pop]);
    var shown = tab === 'me' ? notes.filter(function (n) { return n.forMe !== false; }) : notes;
    var notifBody;
    if (nState === 'loading') notifBody = h('div', { className: 'zr-notif-state', role: 'status' }, h('span', { className: 'zr-visually-hidden' }, L.loading), h(Skeleton, { lines: 4 }));
    else if (nState === 'error') notifBody = h('div', { className: 'zr-notif-state', role: 'alert' }, h('p', null, L.notificationsError), p.onRetryNotifications ? h(Button, { variant: 'secondary', size: 'sm', icon: 'refresh', onClick: p.onRetryNotifications }, L.retry) : null);
    else if (!shown.length) notifBody = h(EmptyState, { compact: true, icon: 'bell', title: L.notificationsEmpty, text: L.notificationsEmptyText });
    else notifBody = h('ul', { className: 'zr-notif-list' }, shown.map(function (n) {
      return h('li', { key: n.id }, h(NotificationItem, { title: n.title, text: n.text, time: n.time, product: n.product, unread: n.unread, actor: n.actor, icon: n.icon, tone: n.tone, unreadLabel: L.unreadOne,
        onClick: function () { if (n.unread) readClick.current = Date.now(); setPop(null); if (p.onOpenNotification) p.onOpenNotification(n); } }));
    }));
    var notifPanel = pop === 'notif' ? h('div', { ref: notifRef, id: sid + '-notif', className: 'zr-pop zr-notif', role: 'dialog', 'aria-label': L.notifications },
      h('div', { className: 'zr-pop-head' }, /* testa e piede del pannello non sono punti di riferimento (richiesta 124) */
        h('h2', null, L.notifications, unread ? h('span', { className: 'zr-count' }, unread) : null),
        unread && p.onMarkAllRead ? h(Button, { variant: 'ghost', size: 'sm', onClick: function () { readClick.current = 0; p.onMarkAllRead(); } }, L.markAllRead) : null),
      /* le linguette: una fermata del Tab sola, frecce (in giro), Home e Fine scelgono; con Alt, Ctrl o Meta restano del browser; legate al pannello (richiesta 133) */
      h('div', { className: 'zr-notif-tabs', role: 'tablist', onKeyDown: function (e) {
        var keys = ['me', 'all'], at = keys.indexOf(tab), to = { ArrowRight: at + 1, ArrowLeft: at + keys.length - 1, Home: 0, End: keys.length - 1 }[e.key];
        if (to === undefined || e.altKey || e.ctrlKey || e.metaKey || !e.target.closest('[role="tab"]')) return;
        e.preventDefault(); to = to % keys.length; setTab(keys[to]); var b = e.currentTarget.querySelectorAll('[role="tab"]')[to]; if (b) b.focus();
      } },
        [['me', L.forMe], ['all', L.all]].map(function (t) { return h('button', { key: t[0], id: sid + '-tab-' + t[0], type: 'button', role: 'tab', 'aria-selected': tab === t[0] ? 'true' : 'false', 'aria-controls': sid + '-notif-panel', tabIndex: tab === t[0] ? 0 : -1, className: cx('zr-tab', tab === t[0] && 'is-active'), onClick: function () { setTab(t[0]); } }, t[1]); })),
      h('div', { className: 'zr-pop-body', id: sid + '-notif-panel', role: 'tabpanel', 'aria-labelledby': sid + '-tab-' + tab }, notifBody),
      p.onAllNotifications ? h('div', { className: 'zr-pop-foot' }, h(Button, { variant: 'secondary', size: 'sm', icon: 'arrow', onClick: function () { setPop(null); p.onAllNotifications(); } }, L.seeAll)) : null) : null;

    /* ---- Menu del profilo ---- */
    function acc(id) { return function () { setPop(null); if (p.onAccount) p.onAccount(id); }; }
    var profileItems = p.accountItems || [
      { icon: 'user', label: L.profile, onClick: acc('profile') },
      { icon: 'settings', label: L.accountSettings, onClick: acc('settings') },
      { icon: 'star', label: L.plan, onClick: acc('plan') },
      { icon: 'building', label: L.company, onClick: acc('company') },
      { sep: true },
      { icon: 'arrow', label: L.logout, onClick: acc('logout') }
    ];

    /* ---- Percorso ---- */
    var crumbGo = function (c, i) { return function (e) { if (!c.href) e.preventDefault(); if (p.onCrumb) p.onCrumb(c, i, e); if (c.href && spa(e)) { e.preventDefault(); p.navigate(e.currentTarget.href); } }; } /* onCrumb con l'evento, poi navigate come la sidebar (richiesta 130) */;
    /* sotto i 720 px il percorso si legge intero e va a capo; la prima voce non c'è quando è il nome del modulo, già scritto accanto ad «Apri il menu», e se resta solo la pagina aperta il percorso non c'è (richiesta 550, al posto di «‹ genitore» della 476) */
    var kids = h(moduleContext().Provider, { value: current ? String(current.label).trim() : null }, p.children); /* la KanbanBoard sa quale modulo è scritto accanto ad «Apri il menu» (richiesta 556) */
    var crumbDup = !!(current && p.crumbs && p.crumbs.length && typeof p.crumbs[0].label === 'string' && p.crumbs[0].label.trim() === String(current.label).trim());
    var crumbSolo = !!(p.crumbs && p.crumbs.length) && p.crumbs.length - (crumbDup ? 1 : 0) < 2;
    /* sotto i 720 px la pagina aperta non si scrive nel percorso quando il titolo della pagina dice lo stesso nome: resta per il lettore di schermo (richiesta 559). Il titolo lo scrive il modulo, anche dopo una richiesta: si legge dalla pagina */
    var ti = useState(false), crumbTitled = ti[0], hasTrail = !!(p.crumbs && p.crumbs.length), titledRef = useRef(null);
    titledRef.current = function () { var m = mainRef.current, c = m && m.querySelector(':scope > .zr-crumbbar [aria-current]'); ti[1](!!c && titleSays(m, plainText(c))); };
    React.useLayoutEffect(function () { if (hasTrail && narrowShell().matches) titledRef.current(); }, [p.crumbs, p.children]);
    React.useLayoutEffect(function () {
      var m = mainRef.current; if (!hasTrail || !m || typeof MutationObserver === 'undefined') return;
      var mq = narrowShell(), go = function () { if (mq.matches) titledRef.current(); }, mo = new MutationObserver(go);
      go(); mo.observe(m, { childList: true, subtree: true, characterData: true });
      if (mq.addEventListener) mq.addEventListener('change', go);
      return function () { mo.disconnect(); if (mq.removeEventListener) mq.removeEventListener('change', go); };
    }, [hasTrail]);
    var crumbs = hasTrail ? h('nav', { className: cx('zr-crumbs zr-shell-crumbs', crumbDup && 'is-in-module', crumbTitled && 'is-titled'), 'aria-label': L.crumbs },
      p.crumbs.map(function (c, i) {
        var last = i === p.crumbs.length - 1;
        return [i ? h(Icon, { key: 'i' + i, name: 'chevron', size: 14 }) : null,
          last ? h('span', { key: 'c' + i, 'aria-current': 'page', title: typeof c.label === 'string' ? c.label : undefined }, c.label)
            : h('a', { key: 'c' + i, href: c.href || '#', title: typeof c.label === 'string' ? c.label : undefined /* il nome intero al passaggio del mouse (richiesta 449) */, onClick: crumbGo(c, i) }, h('span', { className: 'zr-crumb-text' }, c.label))];
      })) : null;

    var settingsItem = { id: 'settings', label: L.settings, icon: 'settings', href: p.settingsHref };
    /* la barra dietro il selettore o il menu Moduli, e il piede, sono attenuati e inert (richiesta 110): l'attributo da un effetto, che React 18 non scrive inert */
    var behind = open || pop === 'ws', navRef = useRef(null), footRef = useRef(null);
    useEffect(function () { [navRef.current, footRef.current].forEach(function (el) { if (el) { if (behind) el.setAttribute('inert', ''); else el.removeAttribute('inert'); } }); }, [behind]);
    /* l'area che scorre (il main, o col percorso il suo corpo; flush non scorre) è nel giro del Tab quando dentro niente prende il fuoco: chi usa la tastiera la fa scorrere (richiesta 30) */
    var hasCrumbs = !!crumbs, statusBar = p.statusBar || null, hasBody = hasCrumbs || !!statusBar, statusRef = useRef(null);
    /* la testata che si riduce scorrendo (richiesta 541): un'area del contenuto scesa oltre 24 px, con più di 160 px da scorrere, nasconde il percorso; in cima (≤ 2 px) torna. Conta il corpo, o con flush un suo figlio diretto, l'area che il modulo mette dentro */
    var sc0 = useState(false), scorso = sc0[0], setScorso = sc0[1], giuRef = useRef(null);
    /* un'area scesa che smette di scorrere (un filtro accorcia l'elenco), torna in cima o esce dal documento (il modulo la sostituisce) non tiene nascosto il percorso */
    var contaGiu = function () { var giu = giuRef.current; if (!giu) return; giu.forEach(function (x) { if (!x.isConnected || x.scrollHeight - x.clientHeight <= 0 || x.scrollTop <= 2) giu.delete(x); }); setScorso(giu.size > 0); };
    useEffect(function () {
      var m = mainRef.current, body = hasCrumbs && m && m.querySelector(':scope > .zr-main-body'); if (!body) { giuRef.current = null; setScorso(false); return; }
      var giu = giuRef.current = new Set();
      var on = function (e) { var t = e.target; if (!t || t.nodeType !== 1 || !(t === body || (p.flush && t.parentElement === body))) { if (giu.size) contaGiu(); return; } /* solo l'area del contenuto: un Menu, una textarea, una colonna o una conversazione che scorre dentro di lei non conta, ma ricontrolla l'area scesa (un componente dentro il modulo può averla sostituita) */
        var room = t.scrollHeight - t.clientHeight;
        var bar = m.querySelector(':scope > .zr-crumbbar'); /* nascosto, il percorso dà la sua altezza all'area: deve restarle da scorrere, o torna in cima e il percorso riappare (al tocco un percorso a capo supera i 160 px: richiesta 550) */
        if (room > Math.max(160, (bar ? bar.offsetHeight : 0) + 24) && t.scrollTop > 24) giu.add(t); else if (room <= 0 || t.scrollTop <= 2) giu.delete(t);
        contaGiu(); };
      body.addEventListener('scroll', on, true);
      return function () { body.removeEventListener('scroll', on, true); giuRef.current = null; setScorso(false); };
    }, [hasCrumbs, hasBody, !!p.flush]);
    useEffect(contaGiu, [p.crumbs, p.children]);
    useEffect(function () {
      var m = mainRef.current; var el = m && (p.flush ? null : hasBody ? m.querySelector(':scope > .zr-main-body') : m); if (!el) return;
      return scrollStop(el);
    }, [p.flush, hasBody]);
    /* la barra di stato (richiesta 512): in fondo alla colonna del contenuto, fuori dall'area che scorre; finché c'è, la sua altezza (senza il bordo sicuro) sta sul :root in --zr-barre-in-basso, dove i Toast della cornice la leggono (Decisione 41656) */
    useEffect(function () {
      var el = statusRef.current; if (!el) return;
      var root = el.ownerDocument.documentElement, before = root.style.getPropertyValue('--zr-barre-in-basso'), mine = null;
      var put = function () { var cs = getComputedStyle(el); mine = Math.max(0, el.getBoundingClientRect().height - (parseFloat(cs.paddingBottom) || 0)) + 'px'; root.style.setProperty('--zr-barre-in-basso', mine); };
      put(); var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(put) : null; if (ro) ro.observe(el);
      return function () { if (ro) ro.disconnect(); if (root.style.getPropertyValue('--zr-barre-in-basso') !== mine) return; /* un altro l'ha scritta dopo: resta la sua */ if (before) root.style.setProperty('--zr-barre-in-basso', before); else root.style.removeProperty('--zr-barre-in-basso'); };
    }, [!!statusBar]);
    /* il pannello della ricerca, quando scorre, lo stesso: col fuoco su di lui la tastiera lo fa scorrere (richiesta 129) */
    useEffect(function () { var el = showPanel && searchRef.current && searchRef.current.querySelector(':scope > .zr-search-panel'); if (el) return scrollStop(el, true); }, [showPanel]);
    /* «Salta al contenuto» porta il fuoco al main: tabindex -1 solo per il salto, tolto quando il fuoco se ne va; un tabindex che ha già resta (richiesta 5) */
    function skipToMain(e) {
      e.preventDefault(); var m = mainRef.current; if (!m) return;
      if (!m.hasAttribute('tabindex')) { var off = function () { if (m.ownerDocument.activeElement !== m) { m.removeAttribute('tabindex'); m.removeEventListener('blur', off); } }; m.setAttribute('tabindex', '-1'); m.addEventListener('blur', off); }
      m.focus();
    }
    var kbd = IS_MAC ? '⌘K' : 'Ctrl K';
    var unreadText = unread > 99 ? '99+' : String(unread);

    return h('div', { className: cx('zr-shell', drawer && 'is-drawer', p.className) },
      h('a', { className: 'zr-btn zr-btn-secondary zr-btn-sm zr-skip', href: '#' + sid + '-main', onClick: skipToMain }, L.skipToContent),
      drawer ? h('div', { className: 'zr-side-scrim', 'aria-hidden': 'true', onClick: function () { setDrawer(false); setPop(null); } }) : null,
      h('aside', { className: cx('zr-side', drawer && 'is-open'), id: sid + '-side', 'aria-label': L.nav },
        h('div', { className: cx('zr-brand', 'zr-brand-v2', hasCreate && 'has-create') },
          h('div', { className: 'zr-brand-row' },
            h(Logo, { size: 24 }),
            hasCreate ? h(Button, { variant: 'ghost', size: 'sm', icon: 'plus', className: 'zr-create', 'aria-label': p.createLabel || L.create, title: rail ? p.createLabel || L.create : undefined, 'aria-haspopup': 'menu', 'aria-expanded': createAt ? 'true' : 'false',
              onClick: function (e) { setCreateAt(createAt ? null : e.currentTarget); } }) : null)),
        actSide && hasActions ? h('div', { ref: sideActRef, className: 'zr-side-actions', onClickCapture: function (e) { sideSnap.current = sideShown(e.currentTarget); } /* la foto prima che il pulsante apra qualcosa */, onClick: function (e) { var b = e.target.closest && e.target.closest('button, a'), side = e.currentTarget, hp = b && b.getAttribute('aria-haspopup'); if (!b || (hp && hp !== 'false' && hp !== 'dialog')) return; var d = b.closest(SIDE_DLG.replace('dialog[open]', 'dialog')); if (d && side.contains(d)) return; /* un clic dentro un dialogo disegnato in actions (×, Annulla) non chiude il cassetto: il fuoco torna all'azione; il cassetto stesso, che può essere un dialogo, non conta */ var before = sideSnap.current || [], had = b.hasAttribute('aria-expanded'); setTimeout(function () { if (side.querySelector(SIDE_DLG)) return; if (had || b.hasAttribute('aria-expanded')) { /* prima o dopo il clic: un modulo può scriverlo solo da aperto */ var t = document.getElementById(b.getAttribute('aria-controls') || ''); if (t ? side.contains(t) : !sideShown(side).some(function (x) { return before.indexOf(x) < 0; })) return; } setDrawer(false); }, 0); } /* un'azione che apre un dialogo o un pannello chiude il cassetto, che starebbe sopra; restano aperti un menu col suo pulsante (aria-haspopup, non «dialog» né «false»), ciò che si apre o si chiude dentro il cassetto (aria-expanded con aria-controls dentro, o senza aria-controls nessun dialogo o pannello comparso fuori col clic) e un dialogo disegnato dentro actions, che il cassetto chiuso porterebbe via (richiesta 283) */ }, p.actions) : null,
        createAt && hasCreate ? h(Menu, { anchor: createAt, align: rail ? 'beside' : undefined /* nella barra a icone accanto alla barra, non sopra (revisione del lotto 0629, R4) */, items: p.create, label: p.createLabel || L.create, onClose: function () { setCreateAt(null); } }) : null,
        switcher,
        h('nav', { ref: navRef, onClick: p.assistantNav ? slotClick : undefined, className: cx('zr-nav', behind && 'is-dimmed'), 'aria-label': L.sideNav, 'aria-hidden': behind ? 'true' : undefined }, /* il nome del nav della barra, accanto al «Percorso» (richiesta 223) */
          groups.map(function (g, gi) {
            return h('div', { key: g.group || '#' + gi, className: cx('zr-nav-group', (g.products || (g.group === 'Prodotti' || g.group === 'Moduli')) && 'is-products') }, /* un gruppo senza titolo: niente titolo vuoto, la chiave dalla posizione (richiesta 629) */
              g.group ? h('div', { className: 'zr-nav-title' }, g.group) : null,
              g.items.map(function (it, i, all) { return item(it, i, all, !!(g.products || g.group === 'Prodotti' || g.group === 'Moduli')); }));
          }), p.assistantNav || null),
        wsSwitch, /* il selettore «Azienda › workspace» fra le voci e il piede con «Impostazioni», fuori dal piede che diventa inert quando si apre (richieste 415 e 422) */
        h('div', { ref: footRef, className: cx('zr-side-foot', behind && 'is-dimmed') },
          p.settings === false ? null : item(settingsItem),
          p.plan === false ? null : h('div', { className: 'zr-plan' },
            h('strong', null, L.planTitle),
            h('span', null, L.planText)))),
      p.assistantNav ? h('div', { className: 'zr-bubble-zone', role: 'status', onClick: slotClick }, p.assistantBubble || null) : null, /* sempre presente con la sezione: il fumetto nuovo si annuncia (306) */
      h('header', { ref: topRef, className: cx('zr-top', noSearch && 'no-search') },
        h('button', { type: 'button', className: 'zr-btn zr-btn-ghost zr-btn-md zr-top-menu', 'aria-label': current ? undefined : (drawer ? L.closeMenu : L.openMenu), 'aria-description': current ? (drawer ? L.closeMenu : L.openMenu) : undefined /* col nome del modulo il nome è quello che si vede, «Apri il menu» la descrizione (richiesta 281) */, 'aria-expanded': drawer ? 'true' : 'false', 'aria-controls': sid + '-side', onClick: function () { setDrawer(!drawer); setPop(null); } },
          h(Icon, { name: 'menu', size: 20 }), current ? h('span', { className: 'zr-top-product' }, current.label) : null, current ? plus(current) : null /* richiesta 440 */),
        noSearch ? null : h('div', { ref: searchRef, className: cx('zr-search', showPanel && 'is-open'), onBlur: function (e) { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setPop(function (v) { return v === 'search' ? null : v; }); } /* il fuoco esce dalla ricerca: il pannello si chiude (richieste 7 e 90) */, onMouseDown: function (e) { if (e.target === e.currentTarget || (e.target.closest && e.target.closest('.zr-search-icon'))) { e.preventDefault(); if (inputRef.current) inputRef.current.focus(); setPop('search'); } } /* anche col fuoco già nel campo, chiuso con Esc: il tocco sull'icona lo riapre */ },
          h('span', { className: 'zr-search-icon' }, h(Icon, { name: 'search', size: 18 })),
          h('input', { ref: inputRef, type: 'search', value: q, placeholder: p.searchPlaceholder || L.searchPlaceholder, 'aria-label': L.search, role: 'combobox', 'aria-autocomplete': 'list',
            'aria-expanded': listOpen ? 'true' : 'false', 'aria-controls': listOpen ? sid + '-results' : undefined, 'aria-activedescendant': listOpen ? sid + '-r' + hi : undefined, 'aria-keyshortcuts': IS_MAC ? 'Meta+K' : 'Control+K', enterKeyHint: onSubmit ? 'search' : undefined,
            onFocus: function () { setPop('search'); }, onClick: function () { setPop('search'); } /* chiuso con Esc il fuoco resta: il clic lo riapre (richiesta 47) */, onChange: function (e) { runSearch(e.target.value); }, onKeyDown: searchKeys }),
          h('kbd', null, kbd),
          h('div', { className: 'zr-visually-hidden', role: 'status', 'aria-live': 'polite' }, countText),
          showPanel ? h('div', { className: 'zr-search-panel', role: 'group', 'aria-label': L.searchResults, onKeyDown: function (e) { if (e.key === 'Escape' && e.target === e.currentTarget) { e.preventDefault(); e.stopPropagation(); if (inputRef.current) inputRef.current.focus(); setPop(null); } } /* Esc dal pannello: si chiude e il fuoco torna al campo (richiesta 131) */ }, panelBody) : null),
        h('div', { className: 'zr-top-actions' },
          actSide ? null : (p.actions || null),
          noBell ? null : h('button', { ref: bellRef, type: 'button', className: cx('zr-btn zr-btn-ghost zr-btn-md zr-btn-icon zr-bell', pop === 'notif' && 'is-active'), 'aria-label': L.notifications + (unread ? ', ' + unreadText + ' ' + (unread === 1 ? L.unreadOne : L.unread) : ''),
            'aria-expanded': pop === 'notif' ? 'true' : 'false', 'aria-controls': pop === 'notif' ? sid + '-notif' : undefined /* solo quando il pannello c'è (richiesta 286) */,
            onClick: function () { var next = pop === 'notif' ? null : 'notif'; setPop(next); if (next && p.onNotificationsOpen) p.onNotificationsOpen(); } },
            h(Icon, { name: 'bell', size: 18 }), unread ? h('span', { className: cx('zr-bell-count', unreadText.length > 2 && 'is-wide'), 'aria-hidden': 'true' }, unreadText) : null),
          h('button', { ref: avatarRef, type: 'button', className: 'zr-avatar-btn', 'aria-label': L.account + ': ' + user, 'aria-haspopup': 'menu', 'aria-expanded': pop === 'profile' ? 'true' : 'false',
            onClick: function () { setPop(pop === 'profile' ? null : 'profile'); } }, h(Avatar, { name: user, src: p.userPhoto })),
          noBell ? null : notifPanel,
          h('div', { className: 'zr-visually-hidden', role: 'status', 'aria-live': 'polite' }, live[0]), /* l'avviso letto ad alta voce, sempre montato (richiesta 14), o il numero sceso (richiesta 56) */
          pop === 'profile' ? h(Menu, { anchor: avatarRef.current, inline: true, label: L.account, items: profileItems, className: 'zr-profile-menu',
        head: h('div', { className: 'zr-profile-head' }, h(Avatar, { name: user, src: p.userPhoto, decorative: true }), h('span', null, h('strong', null, user), p.email ? h('span', null, p.email) : null, p.planName ? h('span', null, p.planName) : null)),
        onClose: function () { setPop(null); } }) : null)),
      h('main', { ref: mainRef, id: sid + '-main', className: cx('zr-main', p.flush && 'is-flush', crumbs && 'has-crumbs', crumbSolo && 'is-crumb-solo', crumbs && scorso && 'is-scorso', statusBar && 'has-status'), 'aria-label': L.mainContent },
        hasBody ? [crumbs ? h('div', { key: 'cb', className: 'zr-crumbbar' }, crumbs) : null, h('div', { key: 'body', className: 'zr-main-body' }, kids),
          statusBar ? h('div', { key: 'status', ref: statusRef, className: 'zr-main-status' }, statusBar) : null] : kids));
  }

export { AppShell };
