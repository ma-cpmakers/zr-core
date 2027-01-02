/* @ds-bundle: {"format":4,"namespace":"Zeiras","components":[{"name":"Logo"},{"name":"Button"},{"name":"Disclosure"},{"name":"Label"},{"name":"Avatar"},{"name":"AppShell"},{"name":"DashboardHome"},{"name":"ProductTile"},{"name":"ProjectFolder"},{"name":"KanbanCard"},{"name":"KanbanColumn"},{"name":"KanbanBoard"},{"name":"LandingPage"},{"name":"SiteHeader"},{"name":"Hero"},{"name":"PricingCard"},{"name":"FAQ"},{"name":"CtaBand"},{"name":"SiteFooter"},{"name":"Icon"},{"name":"BrandIcon"},{"name":"Field"},{"name":"BotCheck"},{"name":"MentionField"},{"name":"Combobox"},{"name":"AddressField"},{"name":"Checkbox"},{"name":"RadioGroup"},{"name":"ToggleGroup"},{"name":"InlineEdit"},{"name":"Calendar"},{"name":"DateField"},{"name":"RecurrenceField"},{"name":"RichTextField"},{"name":"Switch"},{"name":"Tabs"},{"name":"Alert"},{"name":"Toast"},{"name":"Dialog"},{"name":"EmptyState"},{"name":"Progress"},{"name":"PageHeader"},{"name":"DataTable"},{"name":"ColumnsMenu"},{"name":"SavedViewsMenu"},{"name":"ShareDialog"},{"name":"TreeTable"},{"name":"StatCard"},{"name":"StatGrid"},{"name":"LineChart"},{"name":"BarChart"},{"name":"DonutChart"},{"name":"CrmContacts"},{"name":"DealPipeline"},{"name":"DescriptionList"},{"name":"ContactDetail"},{"name":"ReportDashboard"},{"name":"AutomationList"},{"name":"WorkflowBuilder"},{"name":"ContentStudio"},{"name":"DetailPanel"},{"name":"AssistantAvatar"},{"name":"AiLabel"},{"name":"AssistantNav"},{"name":"AssistantBubble"},{"name":"AssistantAsk"},{"name":"AssistantPanel"},{"name":"AssistantSession"},{"name":"Composer"},{"name":"AddField"},{"name":"Menu"},{"name":"SectionHeading"},{"name":"StepList"},{"name":"AudienceGrid"},{"name":"Skeleton"},{"name":"FilterBar"},{"name":"ChartCard"},{"name":"SectionCard"},{"name":"Sparkline"},{"name":"StatusLabel"},{"name":"RecordHeader"},{"name":"ActivityTimeline"},{"name":"DealCard"},{"name":"AutomationStep"},{"name":"LanguageSwitch"},{"name":"SectorGrid"},{"name":"Breadcrumb"},{"name":"SectionNav"},{"name":"SettingsLayout"},{"name":"AppointmentItem"},{"name":"AddList"},{"name":"AgendaGrid"},{"name":"ColorPicker"},{"name":"LabelsProvider"},{"name":"NotificationItem"},{"name":"ReorderList"},{"name":"CardColorPicker"},{"name":"Pager"},{"name":"Tooltip"}]} */
(function () {
  var React = window.React;
  var h = React.createElement;
  var useState = React.useState;
  var useRef = React.useRef;

  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(' '); }
  /* la descrizione di un campo: gli id del componente (aiuto, errore) e poi quelli che gli passa il modulo, una volta sola (richiesta 584) */
  function describedBy(own, p) { return cx(own, p['aria-describedby']).split(/\s+/).filter(function (x, i, a) { return x && a.indexOf(x) === i; }).join(' ') || undefined; }
  /* il fuoco che tornerebbe a un elemento del cassetto chiuso o che si sta chiudendo (fino a 720 px, richiesta 546) va ad «Apri il menu» (richiesta 283): Dialog e DetailPanel */
  /* i dialoghi e i pannelli visibili fuori dalle azioni del cassetto (richiesta 283) */
  var SIDE_DLG = '[role="dialog"], [role="alertdialog"], dialog[open], .zr-scrim, .zr-detail';
  function sideShown(side) { return Array.prototype.filter.call(document.querySelectorAll(SIDE_DLG), function (x) { return !x.contains(side) && x.getClientRects().length > 0 && getComputedStyle(x).visibility !== 'hidden'; }); }
  function drawerBack(el) { return el && el.closest && el.closest('.zr-side:not(.is-open)') && window.matchMedia && window.matchMedia(TOP_NARROW).matches ? (document.querySelector('.zr-shell .zr-top-menu') || el) : el; }
  function omit(o, keys) { var r = {}; for (var k in o) { if (keys.indexOf(k) < 0) r[k] = o[k]; } return r; }

  /* Icone: tratto 1.75 su griglia 24, angoli arrotondati */
  var PATHS = {
    home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    board: 'M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z',
    users: 'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M21 19v-1a4 4 0 0 0-3-3.9M15 4.1a3 3 0 0 1 0 5.8',
    megaphone: 'M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a3 3 0 0 1 0 6M18 6a7 7 0 0 1 0 12',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
    plus: 'M12 5v14M5 12h14',
    calendar: 'M4 6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 10h16M8 3v4M16 3v4',
    checklist: 'M9 11l2 2 4-4M4 5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z',
    message: 'M4 5h16v11H9l-5 4z',
    bell: 'M6 16v-5a6 6 0 1 1 12 0v5l2 2H4zM10 21h4',
    settings: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4',
    more: 'M5 12h.01M12 12h.01M19 12h.01',
    menu: 'M4 6h16M4 12h16M4 18h16',
    chevron: 'M9 6l6 6-6 6',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    filter: 'M4 5h16l-6 8v5l-4 2v-7z',
    list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    close: 'M6 6l12 12M18 6L6 18',
    share: 'M12 4v12M7 9l5-5 5 5M5 14v5h14v-5',
    chart: 'M5 20v-9M12 20V5M19 20v-6M3 20h18',
    bolt: 'M13 3L5 14h6l-1 7 8-11h-6z',
    sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7z',
    mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
    phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z',
    building: 'M5 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M15 10h3a1 1 0 0 1 1 1v10M3 21h18M9 8h2M9 12h2M9 16h2',
    euro: 'M17 6.5A6 6 0 0 0 7 11v2a6 6 0 0 0 10 4.5M5 10h9M5 14h9',
    trendUp: 'M3 17l6-6 4 4 8-8M15 7h6v6',
    trendDown: 'M3 7l6 6 4-4 8 8M15 17h6v-6',
    download: 'M12 4v12M7 11l5 5 5-5M5 20h14',
    upload: 'M12 20V8M7 13l5-5 5 5M5 4h14',
    edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
    trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    copy: 'M8 8h12v12H8zM16 8V4H4v12h4',
    refresh: 'M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4',
    play: 'M7 4l13 8-13 8z',
    pause: 'M7 4h4v16H7zM13 4h4v16h-4z',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
    link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    tag: 'M3 12V4h8l9 9-8 8zM7.5 8.5h.01',
    star: 'M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.3L12 17.4l-5.5 3 1-6.3L3 9.7l6.2-.9z',
    info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01',
    alert: 'M12 4l9 16H3zM12 10v4M12 17h.01',
    checkCircle: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6',
    xCircle: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9l6 6M15 9l-6 6',
    split: 'M6 3v18M6 9c0 4 12 2 12 8v4M18 3v3',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
    sort: 'M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4',
    chevronDown: 'M6 9l6 6 6-6',
    chevronUp: 'M6 15l6-6 6 6', /* la freccia in su: l'ordine crescente, il «chiudi» di un riquadro aperto (richiesta 152) */
    chevronLeft: 'M15 6l-6 6 6 6',
    check: 'M5 12l5 5 9-10',
    file: 'M6 3h8l5 5v13H6zM14 3v5h5',
    form: 'M4 4h16v16H4zM8 9h8M8 13h8M8 17h4',
    target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01',
    gantt: 'M4 4v16M7 7h7M10 12h10M7 17h6',
    archive: 'M3 4h18v4H3zM5 8v12h14V8M10 12h4', /* la scatola col coperchio: «Archivia» (richiesta 187) */
    gem: 'M6 3h12l4 6-10 12L2 9zM2 9h20M10 3 8 9l4 12 4-12-2-6', /* la gemma del segno «Plus» (richiesta 374): coi token plus e plus-soft in PlusMark */
    lock: 'M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM8 11V7a4 4 0 0 1 8 0v4', /* il lucchetto: una voce che non si apre perché non è attiva (richieste 238 e 239) */
    bot: 'M12 4v3M8 7h8a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3zM9.5 11.5v2M14.5 11.5v2M3 12v2M21 12v2' /* gli agenti: AI Board nel menu Moduli (richiesta 616) */
  };
  var ICON_NAMES = Object.keys(PATHS);
  /* il numero accanto a un nome: si vede da solo, il lettore di schermo lo sente staccato e col suo nome (richieste 12, 70, 35) */
  function countParts(n, cls, label) { return [h('span', { key: 'cs', className: 'zr-visually-hidden' }, ', ' + (label || n)), h('span', { key: 'cn', className: cls, 'aria-hidden': true }, n)]; }
  function capCount(n) { return n != null && n !== '' && Number(n) > 99 ? '99+' : n; } /* nella barra e nella testata un numero oltre 99 si vede «99+», come la campanella; il lettore di schermo sente il numero vero (richiesta 257) */

  function Icon(p) {
    var size = p.size || 20;
    return h('svg', {
      className: cx('zr-icon', p.className), width: size, height: size, viewBox: '0 0 24 24',
      fill: 'none', stroke: 'currentColor', strokeWidth: p.name === 'more' ? 3 : 1.75,
      strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false'
    }, h('path', { d: PATHS[p.name] || PATHS.more }));
  }

  /* ---------- BrandIcon ---------- */
  /* I marchi dei servizi esterni (richiesta 199) come li danno i loro proprietari, coi loro colori: non si ridisegnano col
     tratto del set, non si ricolorano e stanno solo accanto al nome del servizio. Gli id interni (maschere, sfumature) sono
     di ogni istanza, così due marchi nella stessa pagina, o uno in un menu chiuso, non si rubano i colori. */
  var BRANDS = {
    'google-calendar': { box: '0 0 800 859.1', svg: '<path fill="#bbe2ff" d="M 64.74,150.87 C 64.74,67.54 132.29,0 215.61,0 h 368.78 c 83.32,0 150.87,67.54 150.87,150.87 v 159.25 c 0,83.32 -67.54,150.87 -150.87,150.87 H 215.61 c -83.32,0 -150.87,-67.54 -150.87,-150.87 z"/><path fill="#3c90ff" d="M 1.19,216.83 C -9.55,135.26 53.95,62.86 136.22,62.86 h 527.56 c 82.27,0 145.77,72.39 135.04,153.97 l -32.13,244.15 32.13,244.15 c 10.73,81.57 -52.76,153.97 -135.04,153.97 H 136.22 c -82.27,0 -145.77,-72.39 -135.04,-153.97 L 33.31,460.98 Z"/><mask id="__ID__0" width="154" height="152" x="19" y="20" maskUnits="userSpaceOnUse"><path fill="#3c90ff" d="M 19.87,49.39 C 17.82,33.82 29.94,20 45.65,20 h 100.71 c 15.71,0 27.83,13.82 25.78,29.39 L 166,96 l 6.13,46.61 C 174.18,158.18 162.06,172 146.35,172 H 45.65 C 29.94,172 17.82,158.18 19.87,142.61 L 26,96 Z"/></mask><g mask="url(#__ID__0)" transform="matrix(5.2384,0,0,5.2384,-102.8851,-41.9071)"><path fill="url(#__ID__2)" d="M 0,0 H 166 V 76 H 0 Z" transform="matrix(1,0,0,-1,13,172)"/></g><mask id="__ID__1" width="154" height="152" x="19" y="20" maskUnits="userSpaceOnUse"><path fill="#3186ff" d="M 19.87,49.39 C 17.82,33.82 29.94,20 45.65,20 h 100.71 c 15.71,0 27.83,13.82 25.78,29.39 L 166,96 l 6.13,46.61 C 174.18,158.18 162.06,172 146.35,172 H 45.65 C 29.94,172 17.82,158.18 19.87,142.61 L 26,96 Z"/></mask><g mask="url(#__ID__1)" transform="matrix(5.2384,0,0,5.2384,-102.8851,-41.9071)"><path fill="url(#__ID__3)" d="M 32,27.2 C 32,16.6 40.6,8 51.2,8 h 89.6 C 151.4,8 160,16.6 160,27.2 V 96 H 32 Z" filter="url(#__ID__4)"/></g><path fill="#ffffff" d="m 291.84,656.56 q -32.91,0 -56.45,-10.7 -23.55,-10.7 -39.86,-28.63 -16.06,-18.2 -22.75,-35.58 -6.69,-17.39 -5.35,-21.14 a 10.84,10.84 0 0 1 5.35,-5.89 l 29.7,-11.77 q 3.74,-1.87 7.49,-0.53 3.74,1.07 8.83,12.3 5.35,11.24 14.98,23.81 a 74.91,74.91 0 0 0 23.55,19.53 q 13.65,6.96 33.71,6.96 32.37,0 51.37,-18.73 19.26,-18.73 19.26,-47.62 0,-31.3 -20.34,-48.16 Q 321.01,473.28 287.56,473.28 H 259.47 a 9.95,9.95 0 0 1 -6.96,-2.67 q -2.67,-2.94 -2.68,-6.69 v -28.63 q 0,-4.02 2.67,-6.69 a 9.53,9.53 0 0 1 6.96,-2.94 h 24.34 q 29.97,0 48.16,-16.32 18.19,-16.32 18.19,-42.27 0,-25.68 -16.32,-41.47 -16.32,-15.79 -44.95,-15.79 -16.06,0 -27.83,5.35 a 60.24,60.24 0 0 0 -20.34,14.98 118.91,118.91 0 0 0 -14.71,19.8 q -6.15,10.17 -9.9,11.24 -3.74,0.8 -7.22,-1.34 l -28.09,-13.65 q -3.48,-1.88 -4.55,-5.89 -1.07,-4.01 6.42,-18.73 7.76,-14.98 23.54,-30.5 a 110.01,110.01 0 0 1 36.93,-24.08 q 21.14,-8.56 49.23,-8.56 52.17,0 82.67,27.55 30.5,27.29 30.5,72.24 0,31.04 -14.98,53.78 -14.72,22.73 -41.74,32.11 v 1.07 q 32.64,9.63 51.37,35.31 19,25.42 18.99,60.73 0,50.57 -35.32,82.94 -35.31,32.37 -92.04,32.37 z m 268.47,-6.16 q -4.55,0 -8.03,-3.48 a 11.79,11.79 0 0 1 -3.21,-8.29 V 341.11 l -60.2,43.34 q -3.22,2.41 -7.5,1.61 a 10.27,10.27 0 0 1 -6.42,-4.01 l -17.39,-24.62 a 10.37,10.37 0 0 1 -1.88,-7.49 q 0.8,-4.27 4.28,-6.68 l 106.75,-76.26 q 1.34,-1.07 2.94,-1.6 1.61,-0.8 3.75,-0.8 h 22.48 q 4.55,0 7.22,3.21 2.94,2.93 2.94,7.49 v 363.33 q 0,4.82 -3.48,8.29 a 10.48,10.48 0 0 1 -8.03,3.48 z"/><defs><linearGradient id="__ID__2" x1="83" x2="83" y1="76" gradientUnits="userSpaceOnUse"><stop stop-color="#4fa0ff"/><stop offset="1" stop-color="#3186ff"/></linearGradient><linearGradient id="__ID__3" x1="89.06" x2="89.06" y1="21.75" y2="96.39" gradientUnits="userSpaceOnUse"><stop stop-color="#a9a8ff"/><stop offset="0.8" stop-color="#3c90ff"/></linearGradient><filter id="__ID__4" width="152" height="112" x="20" y="-4" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse"><feFlood flood-opacity="0" result="BackgroundImageFix"/><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" mode="normal"/><feGaussianBlur result="effect1_foregroundBlur_37330_7673" stdDeviation="6"/></filter></defs>' },
    outlook: { box: '60 90.4 570.02 539.67', svg: '<defs><linearGradient id="__ID__0" gradientUnits="userSpaceOnUse" x1="9.99" y1="22.36" x2="30.93" y2="9.37" gradientTransform="matrix(15,0,0,15,0,0)"><stop offset="0" stop-color="#20a7fa"/><stop offset="0.4" stop-color="#3bd5ff"/><stop offset="1" stop-color="#c4b0ff"/></linearGradient><linearGradient id="__ID__1" gradientUnits="userSpaceOnUse" x1="17.2" y1="26.79" x2="28.86" y2="8.13" gradientTransform="matrix(15,0,0,15,0,0)"><stop offset="0" stop-color="#165ad9"/><stop offset="0.5" stop-color="#1880e5"/><stop offset="1" stop-color="#8587ff"/></linearGradient><linearGradient id="__ID__2" gradientUnits="userSpaceOnUse" x1="25.7" y1="27.05" x2="12.76" y2="16.5" gradientTransform="matrix(15,0,0,15,0,0)"><stop offset="0.24" stop-color="#448aff" stop-opacity="0"/><stop offset="0.79" stop-color="#0032b1" stop-opacity="0.2"/></linearGradient><linearGradient id="__ID__3" gradientUnits="userSpaceOnUse" x1="24.05" y1="31.11" x2="44.51" y2="18.02" gradientTransform="matrix(15,0,0,15,0,0)"><stop offset="0" stop-color="#1a43a6"/><stop offset="0.49" stop-color="#2052cb"/><stop offset="1" stop-color="#5f20cb"/></linearGradient><linearGradient id="__ID__4" gradientUnits="userSpaceOnUse" x1="29.83" y1="30.33" x2="17.4" y2="19.57" gradientTransform="matrix(15,0,0,15,0,0)"><stop offset="0" stop-color="#0045b9" stop-opacity="0"/><stop offset="0.67" stop-color="#0d1f69" stop-opacity="0.2"/></linearGradient><radialGradient id="__ID__5" gradientUnits="userSpaceOnUse" cx="0" cy="0" fx="0" fy="0" r="1" gradientTransform="matrix(0,-405.0405,438.393,0,360.027,102.2682)"><stop offset="0.57" stop-color="#275ff0" stop-opacity="0"/><stop offset="0.99" stop-color="#002177"/></radialGradient><linearGradient id="__ID__6" gradientUnits="userSpaceOnUse" x1="42" y1="29.94" x2="23.85" y2="29.94" gradientTransform="matrix(15,0,0,15,0,0)"><stop offset="0" stop-color="#4dc4ff"/><stop offset="0.2" stop-color="#0fafff"/></linearGradient><radialGradient id="__ID__7" gradientUnits="userSpaceOnUse" cx="0" cy="0" fx="0" fy="0" r="1" gradientTransform="matrix(122.7396,-122.7396,122.7396,122.7396,421.392,568.6755)"><stop offset="0.26" stop-color="#0060d1" stop-opacity="0.4"/><stop offset="0.91" stop-color="#0383f1" stop-opacity="0"/></radialGradient><radialGradient id="__ID__8" gradientUnits="userSpaceOnUse" cx="0" cy="0" fx="0" fy="0" r="1" gradientTransform="matrix(357.407,-468.4459,423.5946,323.1871,159.471,697.08)"><stop offset="0.73" stop-color="#f4a7f7" stop-opacity="0"/><stop offset="1" stop-color="#f4a7f7" stop-opacity="0.501961"/></radialGradient><radialGradient id="__ID__9" gradientUnits="userSpaceOnUse" cx="0" cy="0" fx="0" fy="0" r="1" gradientTransform="matrix(-170.8609,259.7254,-674.0181,-443.4042,278.562,412.9785)"><stop offset="0" stop-color="#49deff"/><stop offset="0.72" stop-color="#29c3ff"/></radialGradient><linearGradient id="__ID__10" gradientUnits="userSpaceOnUse" x1="3.46" y1="37.87" x2="20.93" y2="37.86" gradientTransform="matrix(15,0,0,15,0,0)"><stop offset="0.21" stop-color="#6ce0ff"/><stop offset="0.54" stop-color="#50d5ff" stop-opacity="0"/></linearGradient><radialGradient id="__ID__11" gradientUnits="userSpaceOnUse" cx="0" cy="0" fx="0" fy="0" r="1" gradientTransform="matrix(215.7672,230.7691,-230.7691,215.7672,59.1436,354.231)"><stop offset="0.04" stop-color="#0091ff"/><stop offset="0.92" stop-color="#183dad"/></radialGradient><radialGradient id="__ID__12" gradientUnits="userSpaceOnUse" cx="0" cy="0" fx="0" fy="0" r="1" gradientTransform="matrix(0,168,-193.782,0,180,491.1585)"><stop offset="0.56" stop-color="#0fa5f7" stop-opacity="0"/><stop offset="1" stop-color="#74c6ff" stop-opacity="0.501961"/></radialGradient></defs><g><path fill="url(#__ID__0)" d="M 463.98 140.14 L 119.64 358.41 L 90.02 311.7 L 90.02 271.44 C 90.02 256.78 97.45 243.12 109.74 235.14 L 309.91 105.26 C 340.41 85.47 379.69 85.46 410.19 105.25 Z M 463.98 140.14 "/><path fill="url(#__ID__1)" d="M 407.1 103.34 C 408.14 103.95 409.16 104.59 410.18 105.25 L 566.4 206.59 L 179.06 452.11 L 119.62 358.34 L 403.89 177.8 C 430.82 160.7 432 122.23 407.1 103.34 Z M 407.1 103.34 "/><path fill="url(#__ID__2)" d="M 407.1 103.34 C 408.14 103.95 409.16 104.59 410.18 105.25 L 566.4 206.59 L 179.06 452.11 L 119.62 358.34 L 403.89 177.8 C 430.82 160.7 432 122.23 407.1 103.34 Z M 407.1 103.34 "/><path fill="url(#__ID__3)" d="M 333.6 498.99 L 179.07 452.11 L 507.63 243.84 C 535.3 226.3 535.23 185.9 507.5 168.46 L 506.02 167.53 L 510.28 170.18 L 610.27 235.04 C 622.57 243.02 630 256.68 630 271.34 L 630 310.3 Z M 333.6 498.99 "/><path fill="url(#__ID__4)" d="M 333.6 498.99 L 179.07 452.11 L 507.63 243.84 C 535.3 226.3 535.23 185.9 507.5 168.46 L 506.02 167.53 L 510.28 170.18 L 610.27 235.04 C 622.57 243.02 630 256.68 630 271.34 L 630 310.3 Z M 333.6 498.99 "/><path fill="url(#__ID__5)" d="M 410.19 105.25 C 379.69 85.46 340.41 85.47 309.91 105.26 L 109.74 235.14 C 97.45 243.12 90.02 256.78 90.02 271.44 L 90.02 273.41 C 90.51 288.12 98.25 301.68 110.76 309.57 L 359.64 466.48 L 609.16 309.8 C 622.12 301.67 629.98 287.44 629.98 272.14 L 629.98 310.31 L 629.99 271.34 C 629.99 256.68 622.57 243.02 610.27 235.04 Z M 410.19 105.25 "/><path fill="url(#__ID__6)" d="M 315.77 630.05 L 536.22 630.05 C 588 630.05 629.97 588.08 629.97 536.3 L 629.97 272.14 C 629.97 287.44 622.11 301.67 609.15 309.8 L 281.24 515.7 C 263.55 526.8 252.82 546.22 252.82 567.11 C 252.82 601.87 281 630.05 315.77 630.05 Z M 315.77 630.05 "/><path fill="url(#__ID__7)" d="M 315.77 630.05 L 536.22 630.05 C 588 630.05 629.97 588.08 629.97 536.3 L 629.97 272.14 C 629.97 287.44 622.11 301.67 609.15 309.8 L 281.24 515.7 C 263.55 526.8 252.82 546.22 252.82 567.11 C 252.82 601.87 281 630.05 315.77 630.05 Z M 315.77 630.05 "/><path fill="url(#__ID__8)" d="M 315.77 630.05 L 536.22 630.05 C 588 630.05 629.97 588.08 629.97 536.3 L 629.97 272.14 C 629.97 287.44 622.11 301.67 609.15 309.8 L 281.24 515.7 C 263.55 526.8 252.82 546.22 252.82 567.11 C 252.82 601.87 281 630.05 315.77 630.05 Z M 315.77 630.05 "/><path fill="url(#__ID__9)" d="M 405.4 630.04 L 183.74 630.04 C 131.96 630.04 89.99 588.06 89.99 536.29 L 89.99 271.95 C 89.99 287.22 97.82 301.42 110.74 309.57 L 438.32 516.09 C 456.26 527.39 467.13 547.11 467.13 568.31 C 467.13 602.4 439.49 630.04 405.4 630.04 Z M 405.4 630.04 "/><path fill="url(#__ID__10)" d="M 405.4 630.04 L 183.74 630.04 C 131.96 630.04 89.99 588.06 89.99 536.29 L 89.99 271.95 C 89.99 287.22 97.82 301.42 110.74 309.57 L 438.32 516.09 C 456.26 527.39 467.13 547.11 467.13 568.31 C 467.13 602.4 439.49 630.04 405.4 630.04 Z M 405.4 630.04 "/><path fill="url(#__ID__11)" d="M 108.75 345 L 251.25 345 C 278.18 345 300 366.82 300 393.75 L 300 536.25 C 300 563.18 278.18 585 251.25 585 L 108.75 585 C 81.82 585 60 563.18 60 536.25 L 60 393.75 C 60 366.82 81.82 345 108.75 345 Z M 108.75 345 "/><path fill="url(#__ID__12)" d="M 108.75 345 L 251.25 345 C 278.18 345 300 366.82 300 393.75 L 300 536.25 C 300 563.18 278.18 585 251.25 585 L 108.75 585 C 81.82 585 60 563.18 60 536.25 L 60 393.75 C 60 366.82 81.82 345 108.75 345 Z M 108.75 345 "/><path fill="#ffffff" d="M 179.39 534 C 159.54 534 143.25 527.79 130.51 515.38 C 117.77 502.96 111.4 486.76 111.4 466.77 C 111.4 445.66 117.87 428.59 130.8 415.55 C 143.73 402.52 160.66 396 181.59 396 C 201.38 396 217.47 402.24 229.89 414.71 C 242.38 427.19 248.62 443.64 248.62 464.07 C 248.62 485.05 242.15 501.96 229.22 514.82 C 216.35 527.61 199.74 534 179.39 534 Z M 179.96 507.65 C 190.78 507.65 199.48 503.95 206.08 496.57 C 212.67 489.18 215.97 478.9 215.97 465.74 C 215.97 452.02 212.77 441.35 206.37 433.71 C 199.96 426.07 191.42 422.26 180.73 422.26 C 169.72 422.26 160.85 426.2 154.13 434.08 C 147.41 441.91 144.05 452.27 144.05 465.18 C 144.05 478.29 147.41 488.65 154.13 496.29 C 160.85 503.86 169.46 507.65 179.96 507.65 Z M 179.96 507.65 "/><path fill="#ffffff" d="M 179.33 535.85 C 159.56 535.85 143.33 529.47 130.64 516.72 C 117.95 503.96 111.61 487.32 111.61 466.79 C 111.61 445.11 118.05 427.57 130.93 414.18 C 143.81 400.79 160.68 394.09 181.53 394.09 C 201.23 394.09 217.27 400.5 229.64 413.32 C 242.08 426.14 248.3 443.04 248.3 464.02 C 248.3 485.57 241.86 502.95 228.98 516.14 C 216.16 529.28 199.61 535.85 179.33 535.85 Z M 179.9 508.78 C 190.68 508.78 199.36 504.98 205.92 497.4 C 212.49 489.81 215.77 479.25 215.77 465.73 C 215.77 451.64 212.59 440.68 206.21 432.83 C 199.83 424.99 191.32 421.07 180.67 421.07 C 169.7 421.07 160.87 425.11 154.17 433.21 C 147.48 441.25 144.13 451.9 144.13 465.16 C 144.13 478.62 147.48 489.27 154.17 497.11 C 160.87 504.89 169.45 508.78 179.9 508.78 Z M 179.9 508.78 "/></g>' }
  };
  var BRAND_ICON_NAMES = Object.keys(BRANDS);
  function BrandIcon(p) {
    var id = 'zrb' + React.useId().replace(/[^A-Za-z0-9_-]/g, '');
    var b = BRANDS[p.name];
    if (!b) return null;
    var size = p.size || 20;
    return h('svg', {
      className: cx('zr-brand-icon', p.className), width: size, height: size, viewBox: b.box, focusable: 'false',
      role: p.title ? 'img' : undefined, 'aria-label': p.title || undefined, 'aria-hidden': p.title ? undefined : true,
      dangerouslySetInnerHTML: { __html: b.svg.replace(/__ID__/g, id + '-') }
    });
  }

  /* ---------- Button ---------- */
  function Button(p) {
    var v = p.variant || 'primary', s = p.size || 'md';
    var rest = omit(p, ['variant', 'size', 'icon', 'className', 'children', 'busy']);
    /* busy: l'azione è partita e si aspetta. Resta raggiungibile col fuoco, ma né il clic né l'invio del modulo partono di nuovo (richiesta 99) */
    if (p.busy) rest = Object.assign(rest, { 'aria-busy': true, 'aria-disabled': true, onClick: function (e) { e.preventDefault(); } });
    return h('button', Object.assign({ type: 'button' }, rest, {
      className: cx('zr-btn', 'zr-btn-' + v, 'zr-btn-' + s, !p.children && 'zr-btn-icon', p.busy && 'is-busy', p.className)
    }), p.busy ? h('span', { className: 'zr-btn-spin', 'aria-hidden': true }) : p.icon ? h(Icon, { name: p.icon, size: s === 'sm' ? 16 : 18 }) : null, p.children ? h('span', { className: hasIcon(p.children) ? 'zr-btn-iconspan' : undefined }, p.children) : null);
  }
  /* un'icona fra i figli dell'etichetta: una classe al posto di :has, che a ogni cambio della pagina si ricalcola su ogni pulsante (richiesta 645) */
  function hasIcon(ch) { return React.Children.toArray(ch).some(function (c) { return c && (c.type === Icon || /(^|\s)zr-icon(\s|$)/.test((c.props && c.props.className) || '')); }); }

  /* ---------- Disclosure: un <details> aperto da un pulsante con l'aspetto del Button (richiesta 451) ---------- */
  /* il summary porta le classi e gli stati del Button (variant, size, icon) e la freccia che gira; Invio e Spazio aprono e chiudono (lo fa il summary da sé), Esc dentro il details lo chiude e rende il fuoco al pulsante */
  function Disclosure(p) {
    var v = p.variant || 'secondary', s = p.size || 'md', ref = useRef(null);
    function onKey(e) {
      var d = ref.current;
      if (e.key !== 'Escape' || e.defaultPrevented || !d || !d.open) return;
      e.preventDefault(); e.stopPropagation(); d.open = false; /* Esc chiude il più interno: non arriva al Dialog che lo contiene */
      if (d.firstElementChild) d.firstElementChild.focus();
    }
    return h('details', { ref: ref, className: cx('zr-disclosure', p.className), open: p.defaultOpen ? true : undefined, onKeyDown: onKey,
      onToggle: p.onToggle ? function (e) { p.onToggle(e.currentTarget.open); } : undefined },
      h('summary', { className: cx('zr-btn', 'zr-btn-' + v, 'zr-btn-' + s, 'zr-disclosure-btn') },
        p.icon ? h(Icon, { name: p.icon, size: s === 'sm' ? 16 : 18 }) : null, h('span', null, p.summary),
        h(Icon, { name: 'chevronDown', size: s === 'sm' ? 14 : 16, className: 'zr-disclosure-chev' })),
      h('div', { className: 'zr-disclosure-body' }, p.children));
  }

  /* ---------- Label ---------- */
  var TONES = ['pine', 'citrus', 'coral', 'sky', 'plum', 'tang', 'neutral']; /* tang: il tono di Project (richiesta 378) */
  function Label(p) {
    var tone = TONES.indexOf(p.tone) >= 0 ? p.tone : 'neutral', vid = useId('lbl'), C = useLabels();
    /* un'etichetta scelta senza nome scrive il nome del suo colore: la tinta da sola sta a 1,1-1,2:1 sul fondo, e il colore da solo non dice niente a chi non lo vede (richiesta 58) */
    var text = p.children == null || p.children === '' || p.children === false ? Object.assign({}, COLOR_TEXTS[C.lang] || COLOR_TEXTS.it, p.colorNames)[tone] : p.children;
    /* variant="type": il tipo di una cosa (Storia, Bug…), a contorno col puntino del tono, da non confondere con le etichette scelte (richiesta 154) */
    if (p.variant === 'type') return h('span', { className: cx('zr-label', 'zr-label-type', p.wrap && 'is-wrap', p.className) }, h('span', { className: cx('zr-label-dot', 'is-' + tone), 'aria-hidden': true }), p.children);
    /* un'etichetta che si aggiunge («+») o si toglie («×»): il nome del pulsante dice anche quale, col testo dell'etichetta anche quando è un nodo (richiesta 143); wrap: una frase lunga va a capo (richiesta 161) */
    if (p.onAdd) return h('button', { type: 'button', className: cx('zr-label', 'zr-label-add', p.wrap && 'is-wrap', p.className), onClick: p.onAdd }, h(Icon, { name: 'plus', size: 14 }), h('span', { className: 'zr-visually-hidden' }, (p.addLabel || C.add) + ': '), p.children);
    return h('span', { className: cx('zr-label', 'zr-label-' + tone, p.wrap && 'is-wrap', p.onRemove && 'has-remove', p.className) }, p.onRemove ? h('span', { id: vid + '-t' }, text) : text,
      p.onRemove ? h('button', { type: 'button', className: 'zr-label-x', onClick: p.onRemove, 'aria-labelledby': vid + ' ' + vid + '-t' }, h('span', { id: vid, className: 'zr-visually-hidden' }, (p.removeLabel || C.remove) + ':'), h(Icon, { name: 'close', size: 12 })) : null);
  }

  /* ---------- Avatar ---------- */
  /* la prima lettera coi suoi segni di ogni parola che ne ha: un'emoji o un simbolo si saltano, un accento scomposto (NFD) resta; «?» se il nome non ha lettere (richiesta 267). Ciò che sta fra parentesi, anche mai chiuse, non conta («Davide Conti (PM 2)» è DC), salvo che il nome sia tutto lì (richiesta 555) */
  function initials(name) {
    function of(t) { return t.split(/\s+/).map(function (w) { var m = w.match(/\p{L}\p{M}*/u); return m ? m[0] : ''; }).filter(Boolean); }
    var s = String(name || '').normalize('NFC'), out = s, before;
    do { before = out; out = out.replace(/\([^()]*\)/g, ' '); } while (out !== before); /* dalle parentesi più interne */
    var parts = of(out.replace(/\([^]*$/, ' ')); if (!parts.length) parts = of(s);
    return parts.length ? (parts[0] + (parts.length > 1 ? parts[parts.length - 1] : '')).toUpperCase().normalize('NFC') : '?';
  }
  function toneFor(name) {
    var s = String(name || ''), n = 0;
    for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 997;
    return ['pine', 'citrus', 'sky', 'plum', 'coral'][n % 5];
  }
  function Avatar(p) {
    var size = p.size || 'md';
    var failSt = useState(null), failed = failSt[0], setFailed = failSt[1];
    var photo = p.src && failed !== p.src ? p.src : null; /* senza foto, o se non si carica: le iniziali */
    return h('span', {
      className: cx('zr-avatar', 'zr-avatar-' + size, 'zr-label-' + (p.tone || toneFor(p.name)), photo && 'has-photo', p.className),
      title: p.decorative ? undefined : p.name, role: p.decorative ? undefined : 'img', 'aria-label': p.decorative ? undefined : p.name, 'aria-hidden': p.decorative ? 'true' : undefined /* decorative: il nome è già accanto (richiesta 109) */
    }, String(p.initials || '').trim() || initials(p.name), photo ? h('img', { className: 'zr-avatar-img', src: photo, alt: '', onError: function () { setFailed(photo); } }) : null);
  }
  /* il «+n» nella lingua dell'app; la prop labels vince (richiesta 265) */
  var AVATAR_STACK_TEXTS = {
    it: { moreOne: "un'altra persona", moreMany: 'altre {n} persone' },
    en: { moreOne: '1 more person', moreMany: '{n} more people' },
    es: { moreOne: 'una persona más', moreMany: '{n} personas más' } };
  function AvatarStack(p) {
    /* una persona è un nome, o { id, name, initials, tone }: la chiave è l'id, così due persone con lo stesso nome restano due (265, 300) */
    var people = (p.people || []).filter(function (x) { return x != null && x !== ''; }).map(function (x) { return typeof x === 'object' ? x : { name: String(x) }; }), max = p.max || 3;
    var T = useCompLabels(AVATAR_STACK_TEXTS, p.labels);
    var shown = people.slice(0, max), extra = people.length - shown.length;
    var more = extra > 0 ? tpl(extra === 1 ? T.moreOne : T.moreMany, { n: extra }) : null;
    return h('span', { className: 'zr-avatars' },
      shown.map(function (x, i) { return h(Avatar, { key: x.id != null ? 'id-' + x.id : 'n-' + i, name: x.name, initials: x.initials, tone: x.tone, size: p.size || 'sm' }); }),
      extra > 0 ? h('span', { className: cx('zr-avatar', 'zr-avatar-' + (p.size || 'sm'), 'zr-label-neutral'), role: 'img', 'aria-label': more, title: more }, '+' + extra) : null);
  }
  Avatar.Stack = AvatarStack;

  /* ---------- Assistenti (richieste 306-310, design zr-squadra--agenti) ---------- */
  /* I sette assistenti della squadra: nome fisso (deciso da Luciano) e tono del loro modulo (309) */
  var ASSISTANTS = {
    zed: { name: 'Zed', tone: 'pine' }, kai: { name: 'Kai', tone: 'sky' }, ivy: { name: 'Ivy', tone: 'plum' }, dex: { name: 'Dex', tone: 'coral' },
    rio: { name: 'Rio', tone: 'tang' }, lex: { name: 'Lex', tone: 'indigo' }, ari: { name: 'Ari', tone: 'rose' }
  };
  /* i testi degli assistenti nella lingua dell'app, come i testi comuni (186); la prop labels vince (205) */
  var ASSISTANT_LABELS = {
    aiLabel: 'Assistente AI', group: 'Assistenti', writing: 'sta scrivendo…', online: 'disponibile', unreadOne: '1 messaggio non letto', unreadMany: '{n} messaggi non letti',
    openChat: 'Apri la conversazione con {name}', openSession: 'Apri la sessione di {name} a schermo intero',
    conversation: 'Conversazione con {name}', messages: 'Messaggi', fullScreen: 'Apri a schermo intero', settings: 'Impostazioni', closeChat: 'Chiudi la conversazione',
    sees: '{name} vede:', removeContext: 'Togli il contesto', noContext: '{name} non vede la pagina.', restoreContext: 'Rimetti il contesto',
    placeholder: 'Scrivi a {name}…', send: 'Invia',
    sessions: 'Sessioni', sessionsOf: 'Sessioni di {name}', newSession: 'Nuova sessione', newSessionWith: 'Nuova sessione con {name}', newShort: 'Nuova', view: 'Vista', chat: 'Chat', document: 'Documento', workArea: 'Area di lavoro',
    emptyTitle: 'Qui compare quello che crei con {name}', emptyText: 'Allega un file, cita un elemento o usa un comando: il documento si scrive qui mentre {name} lavora.',
    writingDoc: '{name} sta scrivendo…', redo: 'Rifai', redoSection: 'Rifai la sezione {title}', editedBy: 'Modificato da {name}', closeDocument: 'Chiudi il documento',
    ask: 'Chiedi a {name}', askSees: 'Cosa vede l’assistente', done: 'Fatto: {short}', undo: 'Annulla'
  };
  var ASSISTANT_TEXTS = { it: ASSISTANT_LABELS,
    en: { aiLabel: 'AI assistant', group: 'Assistants', writing: 'typing…', online: 'available', unreadOne: '1 unread message', unreadMany: '{n} unread messages',
      openChat: 'Open the conversation with {name}', openSession: 'Open the session with {name} full screen',
      conversation: 'Conversation with {name}', messages: 'Messages', fullScreen: 'Open full screen', settings: 'Settings', closeChat: 'Close the conversation',
      sees: '{name} sees:', removeContext: 'Remove the context', noContext: '{name} can’t see the page.', restoreContext: 'Restore the context',
      placeholder: 'Write to {name}…', send: 'Send',
      sessions: 'Sessions', sessionsOf: 'Sessions with {name}', newSession: 'New session', newSessionWith: 'New session with {name}', newShort: 'New', view: 'View', chat: 'Chat', document: 'Document', workArea: 'Work area',
      emptyTitle: 'What you create with {name} shows up here', emptyText: 'Attach a file, mention an item or use a command: the document is written here while {name} works.',
      writingDoc: '{name} is writing…', redo: 'Redo', redoSection: 'Redo the section {title}', editedBy: 'Edited by {name}', closeDocument: 'Close the document',
      ask: 'Ask {name}', askSees: 'What the assistant sees', done: 'Done: {short}', undo: 'Undo' },
    es: { aiLabel: 'Asistente de IA', group: 'Asistentes', writing: 'está escribiendo…', online: 'disponible', unreadOne: '1 mensaje sin leer', unreadMany: '{n} mensajes sin leer',
      openChat: 'Abrir la conversación con {name}', openSession: 'Abrir la sesión con {name} a pantalla completa',
      conversation: 'Conversación con {name}', messages: 'Mensajes', fullScreen: 'Abrir a pantalla completa', settings: 'Configuración', closeChat: 'Cerrar la conversación',
      sees: '{name} ve:', removeContext: 'Quitar el contexto', noContext: '{name} no ve la página.', restoreContext: 'Volver a poner el contexto',
      placeholder: 'Escribe a {name}…', send: 'Enviar',
      sessions: 'Sesiones', sessionsOf: 'Sesiones con {name}', newSession: 'Nueva sesión', newSessionWith: 'Nueva sesión con {name}', newShort: 'Nueva', view: 'Vista', chat: 'Chat', document: 'Documento', workArea: 'Área de trabajo',
      emptyTitle: 'Aquí aparece lo que creas con {name}', emptyText: 'Adjunta un archivo, menciona un elemento o usa un comando: el documento se escribe aquí mientras {name} trabaja.',
      writingDoc: '{name} está escribiendo…', redo: 'Rehacer', redoSection: 'Rehacer la sección {title}', editedBy: 'Modificado por {name}', closeDocument: 'Cerrar el documento',
      ask: 'Pregunta a {name}', askSees: 'Lo que ve el asistente', done: 'Hecho: {short}', undo: 'Deshacer' }
  };
  function tpl(t, o) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function assistantOf(id) { return ASSISTANTS[id] || ASSISTANTS.zed; }
  var BOT_BASE = [["rect","fa",{"x":9,"y":46,"width":10,"height":24,"rx":5}],["rect","fa",{"x":101,"y":46,"width":10,"height":24,"rx":5}],["rect","fc",{"x":16,"y":22,"width":88,"height":70,"rx":22}],["rect","fs",{"x":25,"y":31,"width":70,"height":52,"rx":15}],["rect","fe",{"x":41,"y":47,"width":10,"height":14,"rx":5}],["rect","fe",{"x":69,"y":47,"width":10,"height":14,"rx":5}],["path","se",{"strokeWidth":3,"d":"M39 41q6-4 13-1M68 40q7-3 13 1"}],["path","se",{"strokeWidth":3.5,"d":"M50 70q10 7 20 0"}],["circle","fc",{"cx":24,"cy":118,"r":7.5}],["circle","fc",{"cx":96,"cy":118,"r":7.5}],["rect","fa",{"x":30,"y":97,"width":60,"height":38,"rx":14}],["path","si",{"strokeWidth":3,"d":"M60 22V13"}]];
  var BOT_PARTS = {"zed":[["circle","fa",{"cx":60,"cy":9,"r":5.5}],["rect","fs",{"x":45,"y":103,"width":30,"height":30,"rx":6}],["path","se",{"strokeWidth":3,"d":"M51 113l3 3 6-6M53 125h16"}]],"kai":[["path","fa",{"d":"M60 2l6 7-6 7-6-7z"}],["path","fs",{"d":"M42 104h36a5 5 0 0 1 5 5v11a5 5 0 0 1-5 5H62l-8 7v-7H42a5 5 0 0 1-5-5v-11a5 5 0 0 1 5-5z"}],["circle","fe",{"cx":51,"cy":114.5,"r":2.2}],["circle","fe",{"cx":60,"cy":114.5,"r":2.2}],["circle","fe",{"cx":69,"cy":114.5,"r":2.2}]],"ivy":[["circle","sa",{"cx":60,"cy":9,"r":5,"strokeWidth":3}],["rect","fs",{"x":44,"y":103,"width":32,"height":30,"rx":6}],["rect","fe",{"x":44,"y":103,"width":32,"height":9,"rx":4}],["circle","fe",{"cx":53,"cy":121,"r":2.4}],["circle","fe",{"cx":62,"cy":121,"r":2.4}],["circle","fe",{"cx":71,"cy":121,"r":2.4}],["circle","fe",{"cx":53,"cy":127.5,"r":2.4}]],"dex":[["rect","fa",{"x":55,"y":4,"width":10,"height":10,"rx":2,"transform":"rotate(45 60 9)"}],["circle","fs",{"cx":60,"cy":118,"r":15}],["path","se",{"strokeWidth":2.6,"d":"M66 111.500a8 8 0 1 0 0 13M52 116.500h12M52 120.500h12"}]],"rio":[["path","fa",{"d":"M60 0l2.800 6.700L69.500 9.500l-6.700 2.800L60 19l-2.800-6.700L50.500 9.500l6.700-2.800z"}],["path","fs",{"d":"M44 114h7l15-8v24l-15-8h-7z"}],["path","ss",{"strokeWidth":2.5,"d":"M71 112q5 6 0 12"}]],"lex":[["path","fa",{"d":"M60 3l6 10H54z"}],["path","se",{"strokeWidth":2.8,"d":"M60 105v26M46 110h28M46 110l-6 12h12zM74 110l-6 12h12zM50 131h20"}]],"ari":[["path","sa",{"strokeWidth":3,"d":"M60 3v12M54 9h12"}],["rect","fs",{"x":42,"y":104,"width":36,"height":26,"rx":5}],["circle","fe",{"cx":53,"cy":114,"r":4}],["rect","fe",{"x":61,"y":111,"width":12,"height":3,"rx":1.5}],["rect","fe",{"x":61,"y":117,"width":9,"height":3,"rx":1.5}],["rect","fe",{"x":47,"y":122,"width":26,"height":3,"rx":1.5}]]};

  function botEl(e, i) { return h(e[0], Object.assign({ key: i, className: 'zr-bot-' + e[1] }, e[2])); }
  /* il personaggio: i blocchi del logo, quadrato con gli angoli arrotondati (le persone sono tonde), il colore del suo modulo (309) */
  function AssistantAvatar(p) {
    var a = assistantOf(p.assistant), size = p.size || 32, full = !!p.full;
    var name = p.label || a.name;
    return h('span', {
      className: cx('zr-bot', 'is-' + (p.muted ? 'muted' : a.tone), full && 'is-full', p.className),
      style: full ? { width: size, height: Math.round(size * 140 / 120) } : { width: size, height: size },
      role: p.decorative ? undefined : 'img', 'aria-label': p.decorative ? undefined : name, title: p.decorative ? undefined : name, 'aria-hidden': p.decorative ? 'true' : undefined
    }, h('svg', { viewBox: full ? '0 0 120 140' : '4 0 112 112', 'aria-hidden': 'true', focusable: 'false' },
      BOT_BASE.map(botEl), (BOT_PARTS[p.assistant] || BOT_PARTS.zed).map(function (e, i) { return botEl(e, 'p' + i); })));
  }
  /* «Assistente AI»: chi scrive è un assistente e non una persona (310) */
  function AiLabel(p) {
    var T = useCompLabels(ASSISTANT_TEXTS, p.labels);
    return h('span', { className: cx('zr-ai-label', p.className), title: p.title }, h(Icon, { name: 'sparkle', size: 12 }), p.label || T.aiLabel);
  }
  /* la sezione «Assistenti» del menu (306): nello spazio assistantNav dell'AppShell, sotto i moduli e nel cassetto */
  function AssistantNav(p) {
    var AT = useCompLabels(ASSISTANT_TEXTS, p.labels), sid = useId('asst'), rail = useRail();
    var assistants = p.assistants || [];
    function open(a, e) { if (p.onOpen) p.onOpen(a, e); }
    function row(a) {
      var who = assistantOf(a.assistant), name = a.name || who.name, writing = a.status === 'writing', un = a.unread || 0;
      var unText = un ? (un === 1 ? AT.unreadOne : tpl(AT.unreadMany, { n: un > 99 ? '99+' : un })) : '';
      var sub = writing ? AT.writing : a.role, full = name + (sub ? ' · ' + sub : ''); /* il testo intero della voce, nel suggerimento: nome e riga sotto si accorciano con «…» (richiesta 498) */
      var openName = tpl(AT.openChat, { name: name }) + (a.role ? ', ' + a.role : '') + (writing ? ', ' + AT.writing : '') + (un ? ', ' + unText : '');
      return h('div', { key: a.id, 'data-asst': a.id, className: cx('zr-asst', a.id === p.active && 'is-active', a.alert && 'is-alert'),
        onClick: function (e) { if (e.target.closest && e.target.closest('a, button')) return; open(a, e); } /* il resto della riga (il numero) apre la conversazione col puntatore; dalla tastiera la apre l'avatar */ },
        h('button', { type: 'button', className: 'zr-asst-open', 'aria-label': openName, title: rail ? full : undefined /* nella barra a icone il nome si vede nel suggerimento (richiesta 546) */, 'aria-current': a.id === p.active ? 'true' : undefined, onClick: function (e) { open(a, e); } },
          h(AssistantAvatar, { assistant: a.assistant, size: 28, decorative: true }),
          h('i', { className: cx('zr-asst-dot', writing && 'is-writing'), 'aria-hidden': 'true' })),
        a.href ? h('a', { className: 'zr-asst-label', href: a.href, title: full + ' (' + tpl(AT.openSession, { name: name }) + ')', onClick: function (e) { var l = e.currentTarget, to = p.navigate && !e.defaultPrevented && !e.button && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && l.protocol === location.protocol && l.host === location.host ? l.href : null; if (to) e.preventDefault(); if (p.onSession) p.onSession(a, e); if (to) p.navigate(to); } },
          h('span', { className: 'zr-asst-name' }, name), h('small', null, sub))
          : h('span', { className: 'zr-asst-label', title: full }, h('span', { className: 'zr-asst-name' }, name), h('small', null, sub)),
        un ? h('span', { className: 'zr-asst-count', 'aria-hidden': 'true' }, un > 99 ? '99+' : un) : null);
    }
    return assistants.length ? h('div', { className: 'zr-nav-group is-assistants', role: 'group', 'aria-labelledby': sid },
      h('div', { className: 'zr-nav-title', id: sid }, AT.group),
      assistants.map(row)) : null;
  }
  /* il fumetto di un messaggio nuovo (306): nello spazio assistantBubble dell'AppShell, dentro la sua zona role="status" */
  function AssistantBubble(p) {
    var AT = useCompLabels(ASSISTANT_TEXTS, p.labels), a = p.assistant;
    if (!a) return null;
    var name = a.name || assistantOf(a.assistant).name;
    return h('button', { type: 'button', className: 'zr-asst-bubble', onClick: function (e) { if (p.onOpen) p.onOpen(a, e); }, 'aria-label': tpl(AT.openChat, { name: name }) + ': ' + p.text },
      h(AssistantAvatar, { assistant: a.assistant, size: 32, decorative: true }),
      h('span', { className: 'zr-asst-bubble-text' }, h('b', null, name), ': ', p.text, p.hint ? h('small', null, p.hint) : null));
  }

  /* il campo «Chiedi a <assistente>…» nella barra in alto (richiesta 547, mockup unico E2): nello spazio actions dell'AppShell.
     Sopra i 1099 px il campo; sotto, il pulsante con l'avatar che apre il campo sopra la barra. Ctrl/Cmd+Maiusc+K porta al campo da ogni punto della pagina */
  var ASK_COMPACT = '(max-width: 1099px)';
  function AssistantAsk(p) {
    var T = useCompLabels(ASSISTANT_TEXTS, p.labels), C = useLabels(), name = assistantName(p);
    var label = p.label || tpl(T.ask, { name: name });
    var keys = (IS_MAC ? '⌘' : 'Ctrl') + ' ⇧ K', shortcut = p.shortcut !== false;
    var mq = useRef(undefined); if (mq.current === undefined) mq.current = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(ASK_COMPACT) : null;
    var sSt = useState(false), inSide = sSt[0]; /* nel cassetto dell'AppShell (azioni che non stanno nella barra): il campo sta nel cassetto, senza il campo sopra la barra */
    var cSt = useState(mq.current ? mq.current.matches : false), compact = p.compact !== undefined ? !!p.compact : cSt[0] && !inSide;
    var oSt = useState(false), open = oSt[0];
    var wrap = useRef(null), input = useRef(null);
    /* da largo a compatto col fuoco nel campo (un tablet che ruota): il campo si apre sopra la barra e il fuoco resta lì */
    useEffect(function () { var m = mq.current; if (!m) return; function ch() { if (m.matches && input.current && document.activeElement === input.current) oSt[1](true); cSt[1](m.matches); } if (m.addEventListener) m.addEventListener('change', ch); else m.addListener(ch); return function () { if (m.removeEventListener) m.removeEventListener('change', ch); else m.removeListener(ch); }; }, []);
    var vSt = useState(''), val = vSt[0];
    var popSt = useState(false), pop = popSt[0];
    useEffect(function () { var s = !!(wrap.current && wrap.current.closest && wrap.current.closest('.zr-side')); if (s !== inSide) sSt[1](s); });
    var btn = useRef(null), back = useRef(false), refocus = useRef(false), last = useRef(compact); last.current = compact;
    var r = p.result, sug = p.suggestions || [];
    function target() { return last.current ? btn.current : input.current; }
    function shown(el) { if (!el || !el.getClientRects().length) return false; var q = el.getBoundingClientRect(); return q.right > 0 && q.left < window.innerWidth && q.bottom > 0 && q.top < window.innerHeight; }
    function focusSafe(el) { if (el && el.focus) try { el.focus({ preventScroll: true }); } catch (e) {} }
    /* chiude il campo sopra la barra: il fuoco torna al pulsante (mai al body) */
    function close(toBtn) { popSt[1](false); if (!last.current) return; back.current = !!toBtn; oSt[1](false); }
    useEffect(function () {
      if (open) { focusSafe(input.current); return; }
      if (back.current) { back.current = false; focusSafe(btn.current); }
    }, [open]);
    useEffect(function () { if (!compact) oSt[1](false); }, [compact]);
    /* Ctrl/Cmd+Maiusc+K, da ogni punto: Ctrl+K senza Maiusc resta della ricerca; fermo sotto un dialogo modale */
    useEffect(function () {
      if (!shortcut) return;
      function k(e) {
        if (!(e.ctrlKey || e.metaKey) || !e.shiftKey || e.altKey || e.defaultPrevented || e.repeat || String(e.key).toLowerCase() !== 'k') return;
        if (!shown(target())) return; /* nel cassetto chiuso, o nascosto: la scorciatoia non è sua */
        if (Array.prototype.some.call(document.querySelectorAll('dialog[open], [aria-modal="true"]'), function (d) { return d.getClientRects().length > 0; })) return;
        e.preventDefault();
        if (last.current) oSt[1](true); else { focusSafe(input.current); popSt[1](true); }
      }
      window.addEventListener('keydown', k);
      return function () { window.removeEventListener('keydown', k); };
    }, [shortcut]);
    /* dopo «Annulla», «Chiudi» o una scelta il pulsante sparisce: il fuoco torna al campo o al pulsante */
    useEffect(function () {
      if (!refocus.current) return; refocus.current = false;
      var a = document.activeElement;
      if (!a || a === document.body || !document.contains(a)) focusSafe(target());
    }, [r]);
    var hasPop = pop && !r && (p.context != null || sug.length > 0); /* con una risposta aperta il riquadro non si apre: starebbe sotto la risposta */
    function send(t) {
      var x = String(t != null ? t : val).trim();
      if (!x) return;
      if (p.onAsk) p.onAsk(x);
      vSt[1](''); popSt[1](false);
      if (last.current) close(true);
    }
    function key(e) {
      if ((e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229) return; /* Invio ed Esc dell'IME confermano o annullano la composizione */
      if (e.key === 'Enter') { e.preventDefault(); send(); return; }
      if (e.key === 'Escape' && (hasPop || open)) { e.preventDefault(); e.stopPropagation(); if (e.nativeEvent && e.nativeEvent.stopImmediatePropagation) e.nativeEvent.stopImmediatePropagation(); if (open) close(true); else popSt[1](false); }
    }
    /* il riquadro resta aperto finché il fuoco sta dentro (Tab ai suggerimenti); un clic fuori lo chiude */
    function blur(e) { var to = e.relatedTarget; if (to && wrap.current && wrap.current.contains(to)) return; popSt[1](false); if (last.current && open) oSt[1](false); }
    function act(fn, arg) { return function () { refocus.current = true; if (fn) { if (arg === undefined) fn(); else fn(arg); } }; }
    var who = (p.role ? p.role + ' · ' : '') + tpl(T.sees, { name: name });
    var popEl = hasPop ? h('div', { className: 'zr-ask-pop', role: 'region', 'aria-label': T.askSees, onMouseDown: function (e) { e.preventDefault(); } /* il clic dentro non toglie il fuoco al campo */ },
      p.context != null ? h('p', null, h('b', null, who), ' ', p.context) : null,
      sug.length ? h('div', { className: 'zr-ask-sug' }, sug.map(function (s, i) { return h('button', { key: i, type: 'button', onClick: function () { send(s); } }, s); })) : null) : null;
    var field = h('div', { className: cx('zr-ask-field', compact && 'is-over'), onMouseDown: function (e) { if (e.target !== input.current) e.preventDefault(); } /* un clic su «Chiudi» o sui suggerimenti non toglie il fuoco al campo (Safari non dà il fuoco ai pulsanti) */ },
      h('span', { className: 'zr-ask-av' }, h(AssistantAvatar, { assistant: p.assistant, size: 24, decorative: true })),
      h('input', { ref: input, className: 'zr-ask-in', type: 'text', autoComplete: 'off', value: val, placeholder: label + '…', 'aria-label': label, 'aria-keyshortcuts': shortcut ? (IS_MAC ? 'Meta+Shift+K' : 'Control+Shift+K') : undefined,
        onChange: function (e) { vSt[1](e.target.value); popSt[1](true); }, onFocus: function () { popSt[1](true); }, onKeyDown: key }),
      compact ? h('button', { type: 'button', className: 'zr-ask-x', 'aria-label': C.close, title: C.close, onClick: function () { close(true); } }, h(Icon, { name: 'close', size: 16 }))
        : shortcut ? h('kbd', { className: 'zr-ask-k', 'aria-hidden': 'true' }, keys) : null,
      popEl);
    /* la zona di stato c'è sempre, vuota finché non arriva la risposta: così il lettore di schermo la annuncia */
    var res = h('div', { className: cx('zr-ask-res', !r && 'is-empty', compact && 'is-over'), role: 'status', 'aria-live': 'polite' },
      !r ? null : r.kind === 'choices'
        ? [h('p', { key: 't' }, h('b', null, r.text)),
           h('div', { key: 'a', className: 'zr-ask-row' }, (r.choices || []).map(function (c, i) { return h(Button, { key: i, variant: 'secondary', size: 'sm', onClick: act(p.onChoice, c) }, c); }),
             h(Button, { variant: 'ghost', size: 'sm', onClick: act(p.onClear) }, C.close))]
        : [h('p', { key: 'd', className: 'zr-ask-done' }, h(Icon, { name: 'check', size: 16 }), h('b', null, tpl(T.done, { short: r.short || '' }))),
           r.text ? h('p', { key: 't' }, r.text) : null,
           h('div', { key: 'a', className: 'zr-ask-row' }, p.onUndo ? h(Button, { variant: 'secondary', size: 'sm', onClick: act(p.onUndo) }, T.undo) : null,
             h(Button, { variant: 'ghost', size: 'sm', onClick: act(p.onClear) }, C.close))]);
    return h('div', { ref: wrap, className: cx('zr-ask', compact && 'is-compact', inSide && 'is-inline', p.className), onBlur: blur,
      onClick: inSide ? function (e) { e.stopPropagation(); } : undefined /* nel cassetto un clic nel campo, nei suggerimenti o nella risposta non chiude il cassetto (l'AppShell lo chiude dopo le azioni) */ },
      compact ? h('button', { ref: btn, type: 'button', className: 'zr-ask-btn', 'aria-label': label, title: shortcut ? label + ' (' + keys + ')' : label, 'aria-expanded': open ? 'true' : 'false', tabIndex: open ? -1 : undefined /* coperto dal campo aperto: Maiusc+Tab esce */, onClick: function () { oSt[1](true); } },
        h(AssistantAvatar, { assistant: p.assistant, size: 28, decorative: true })) : null,
      !compact || open ? field : null,
      res);
  }

  /* ---------- AppShell (portale) ---------- */
  /* Menu dei moduli: unico, uguale in ogni schermata e su telefono (decisione del 21 ott 2026).
     «Modulo» = Board, CRM, Bookings, Finanze, Project…; «prodotto» e «servizio» sono solo le voci del Catalogo del CRM. */
  var MODULES_NAV = { group: 'Moduli', products: true, items: [
    { id: 'home', label: 'Dashboard', icon: 'home', home: true },
    { id: 'pm', label: 'Board', icon: 'board' },
    { id: 'crm', label: 'CRM', icon: 'users', tone: 'sky' },
    { id: 'bookings', label: 'Bookings', icon: 'calendar', tone: 'sky' },
    { id: 'flow', label: 'Finanze', icon: 'euro', tone: 'pine' },
    { id: 'project', label: 'Project', icon: 'gantt', tone: 'tang' }, /* Project è online dal 4 dic: senza «Presto» (richiesta 418) */
    { id: 'reports', label: 'Report', icon: 'chart', tone: 'citrus', soon: true },
    { id: 'automations', label: 'Automazioni', icon: 'bolt', tone: 'plum', soon: true },
    { id: 'content', label: 'Contenuti', icon: 'sparkle', tone: 'coral', soon: true }
  ] };
  var DEFAULT_NAV = [MODULES_NAV];

  /* Testi fissi dell'AppShell: tutti sostituibili con la prop labels (it di default) */
  var APPSHELL_LABELS = {
    soon: 'Presto', off: 'Da attivare', inactive: 'Non attivo', settings: 'Impostazioni', planTitle: 'Piano Personale', planText: 'Gratis, senza limiti per i progetti personali',
    nav: 'Navigazione principale', openMenu: 'Apri il menu', closeMenu: 'Chiudi il menu', userFallback: 'Utente Zeiras', create: 'Crea',
    workspaceSwitch: 'Cambia workspace', newWorkspace: 'Nuovo workspace', workspaceSettings: 'Impostazioni del workspace',
    personal: 'Il mio spazio', personalGroup: 'Come cliente', firstWorkspace: 'Crea il tuo workspace',
    search: 'Cerca', searchPlaceholder: 'Cerca progetti, schede, contatti…', searchHint: 'Cerca in tutti i moduli: scrivi almeno 2 caratteri.', searchSubmitHint: 'Cerca in tutti i moduli: scrivi almeno 2 caratteri e premi Invio.', searchPressEnter: 'Premi Invio per cercare',
    searchLoading: 'Sto cercando…', searchEmpty: 'Nessun risultato per', searchEmptyText: 'Prova con un\'altra parola o controlla di essere nel workspace giusto.', searchSources: 'Qui puoi cercare {sources}.',
    searchError: 'La ricerca non ha risposto. Riprova tra poco.', searchResults: 'Risultati della ricerca', searchCount: 'Risultati: {n}',
    notifications: 'Notifiche', unread: 'non lette', unreadOne: 'non letta', unreadNone: 'Nessuna notifica non letta', forMe: 'Per me', all: 'Tutte', markAllRead: 'Segna tutte come lette', seeAll: 'Vedi tutte',
    notificationsEmpty: 'Nessuna notifica', notificationsEmptyText: 'Ti avviseremo qui quando qualcuno ti menziona o ti assegna qualcosa.',
    notificationsError: 'Non riusciamo a caricare le notifiche.', retry: 'Riprova', loading: 'Caricamento',
    account: 'Il tuo account', profile: 'Profilo', accountSettings: 'Impostazioni', plan: 'Piano', company: 'Azienda', logout: 'Esci',
    crumbs: 'Percorso', mainContent: 'Contenuto', skipToContent: 'Salta al contenuto', sideNav: 'Moduli e pagine'
  };
  /* la frase delle fonti a zero risultati nella lingua dell'app, se labels.searchSources non la dà (richiesta 295) */
  var SEARCH_SOURCES_TEXTS = { it: APPSHELL_LABELS.searchSources, en: 'You can search {sources}.', es: 'Aquí puedes buscar {sources}.' };
  function listOf(items, lang) { try { return new Intl.ListFormat(lang, { type: 'conjunction' }).format(items); } catch (e) { return items.join(', '); } }
  var TOP_NARROW = '(max-width: 720px)'; /* la stessa misura di bundle.css: sotto, la barra in alto ha il menu e la ricerca chiusa a icona */
  /* la barra laterale a icone da 64 px (richieste 545 e 546): fra TOP_NARROW e la barra larga da 1280 px, la stessa misura di bundle.css */
  var RAIL = '(min-width: 720.02px) and (max-width: 1279.98px)';
  function useRail() {
    var st = useState(false); /* letto nell'effetto: col disegno sul server e l'idratazione il primo valore è lo stesso (revisione del lotto 0629, R9) */
    useEffect(function () { if (typeof window === 'undefined' || !window.matchMedia) return; var m = window.matchMedia(RAIL), f = function () { st[1](m.matches); }; f(); if (m.addEventListener) m.addEventListener('change', f); else m.addListener(f); return function () { if (m.removeEventListener) m.removeEventListener('change', f); else m.removeListener(f); }; }, []);
    return st[0];
  }
  /* la sigla del workspace nella barra a icone: le iniziali delle prime due parole con la maiuscola («Officina Verde › Sede di Brescia» → «OV»), o della prima parola */
  function grafema(x) { try { return new Intl.Segmenter().segment(x)[Symbol.iterator]().next().value.segment; } catch (e) { return Array.from(x)[0] || ''; } } /* il primo grafema intero: bandiere e sequenze ZWJ non si tagliano (revisione del lotto 0629, R10) */
  function sigla(t) { var w = t.split(/\s+/).filter(Boolean), u = w.filter(function (x) { return /^\p{Lu}/u.test(x); }); return (u.length ? u : w).slice(0, 2).map(function (x) { return grafema(grafema(x).toUpperCase()); }).join(''); } /* «ß» → «S», non «SS» */
  var IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');

  function useOutside(open, refs, onClose) {
    useEffect(function () {
      if (!open) return;
      function down(e) { if (onTip(e)) return; for (var i = 0; i < refs.length; i++) { if (refs[i].current && refs[i].current.contains(e.target)) return; } onClose(); }
      var t = setTimeout(function () { document.addEventListener('mousedown', down); document.addEventListener('touchstart', down); }, 0);
      return function () { clearTimeout(t); document.removeEventListener('mousedown', down); document.removeEventListener('touchstart', down); };
    }, [open]);
  }

  /* Logo: simbolo a tre blocchi (pine, pine-soft, citrus) + nome Zeiras. Colori dai token: cambia da solo nel tema scuro. */
  function Logo(p) {
    p = p || {};
    var size = p.size || 24;
    var mark = h('svg', { className: 'zr-logo-mark', width: Math.round(size * 68 / 64), height: size, viewBox: '0 0 68 64', 'aria-hidden': p.wordmark === false ? undefined : 'true', role: p.wordmark === false ? 'img' : undefined, 'aria-label': p.wordmark === false ? 'Zeiras' : undefined, focusable: 'false' },
      h('rect', { className: 'zr-logo-b1', x: 0, y: 0, width: 34, height: 64, rx: 6 }),
      h('rect', { className: 'zr-logo-b2', x: 38.5, y: 9, width: 29.5, height: 18.5, rx: 5 }),
      h('rect', { className: 'zr-logo-b3', x: 38.5, y: 32, width: 29.5, height: 32, rx: 6 }));
    if (p.wordmark === false) return h('span', { className: cx('zr-logo', p.className) }, mark);
    return h('span', { className: cx('zr-logo', p.className) }, mark, h('span', { className: 'zr-wordmark' }, 'Zeiras'));
  }

  /* La riga di una notifica (P-07): la stessa nel pannello della campanella e in una pagina; con href è un link (richiesta 166) */
  function NotificationItem(p) {
    var C = useLabels(), cls = cx('zr-notif-item', p.unread && 'is-unread', p.className);
    return h(p.href ? 'a' : 'button', p.href ? { href: p.href, className: cls, onClick: p.onClick } : { type: 'button', className: cls, onClick: p.onClick },
      p.actor ? h(Avatar, { name: p.actor, size: 'sm' }) : h('span', { className: cx('zr-iconbox', 'zr-iconbox-sm', 'zr-label-' + (p.tone || 'neutral')) }, h(Icon, { name: p.icon || 'bell', size: 16 })),
      h('span', { className: 'zr-notif-text' },
        h('span', { className: 'zr-notif-title' }, p.title),
        p.text ? h('span', { className: 'zr-notif-sub' }, p.text) : null,
        (p.time || p.product) ? h('span', { className: 'zr-notif-meta' }, [p.product, p.time].filter(Boolean).join(' · ')) : null),
      p.unread ? h('span', { className: 'zr-notif-dot', 'aria-label': p.unreadLabel || C.unread }) : null);
  }

  /* AppointmentItem: la riga di un appuntamento (Bookings, Il mio spazio). Testi già scritti dal modulo nella sua lingua. */
  function AppointmentItem(p) {
    var past = !!p.past, canceled = p.statusTone === 'coral' || p.canceled;
    var titleId = useRef('zr-appt-' + Math.random().toString(36).slice(2, 8)).current;
    var title = p.href ? h('a', { href: p.href, onClick: p.onOpen, className: 'zr-appt-title', id: titleId }, p.title)
      : p.onOpen ? h('button', { type: 'button', onClick: p.onOpen, className: 'zr-appt-title', id: titleId }, p.title)
      : h('span', { className: 'zr-appt-title', id: titleId }, p.title);
    return h('article', { className: cx('zr-appt', past && 'is-past', canceled && 'is-canceled', p.compact && 'is-compact', p.className), 'aria-labelledby': titleId },
      h('div', { className: 'zr-appt-date', 'aria-hidden': p.dateLabel ? 'true' : undefined },
        h('span', { className: 'zr-appt-wd' }, p.weekday),
        h('span', { className: 'zr-appt-day' }, p.day),
        h('span', { className: 'zr-appt-month' }, p.month)),
      p.dateLabel ? h('span', { className: 'zr-visually-hidden' }, p.dateLabel) : null,
      h('div', { className: 'zr-appt-body' },
        h('div', { className: 'zr-appt-head' }, title, p.status ? h(StatusLabel, { status: p.status, tone: p.statusTone || 'pine' }) : null),
        h('div', { className: 'zr-appt-meta' },
          p.time ? h('span', { className: 'zr-appt-m' }, h(Icon, { name: 'clock', size: 14 }), h('span', null, p.time)) : null,
          p.place ? h('span', { className: 'zr-appt-m' }, h(Icon, { name: p.online ? 'link' : 'home', size: 14 }), h('span', null, p.place)) : null,
          p.provider ? h('span', { className: 'zr-appt-m' }, h('span', { className: 'zr-ws-dot', style: { background: 'var(--' + (p.providerTone || 'pine') + ')' }, 'aria-hidden': 'true' }), h('span', null, p.provider)) : null),
        p.note ? h('p', { className: 'zr-appt-note' }, p.note) : null,
        p.actions ? h('div', { className: 'zr-appt-actions' }, p.actions) : null));
  }

  var SHELL_FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]:not([tabindex="-1"])';
  /* ciò che scorre entra nel giro del Tab finché dentro niente prende il fuoco; un tabindex che ha già resta (richieste 30 e 129) */
  function scrollStop(el, ifScrolls, name) { /* ifScrolls: la fermata solo finché il contenuto non ci sta (richiesta 129); name: la fermata è una regione con quel nome, e i 13 px dei margini dell'anello non contano come contenuto (642) */
    var mine = false, min = name ? 13 : 0;
    function fix() { var want = !el.querySelector(SHELL_FOCUSABLE) && (!ifScrolls || el.scrollHeight - el.clientHeight > min); if (!want && mine && el.ownerDocument.activeElement !== el) { el.removeAttribute('tabindex'); if (name) { el.removeAttribute('role'); el.removeAttribute('aria-label'); } mine = false; } else if (want && !mine && !el.hasAttribute('tabindex')) { el.setAttribute('tabindex', '0'); if (name) { el.setAttribute('role', 'region'); el.setAttribute('aria-label', name() || ''); } mine = true; } }
    fix(); var mo = new MutationObserver(fix); mo.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'disabled', 'tabindex', 'contenteditable'] });
    el.addEventListener('blur', fix); /* la fermata non cade sotto il fuoco: si toglie quando il fuoco se ne va */
    var ro = ifScrolls && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fix) : null; if (ro) ro.observe(el);
    return function () { mo.disconnect(); el.removeEventListener('blur', fix); if (ro) ro.disconnect(); if (mine) { el.removeAttribute('tabindex'); if (name) { el.removeAttribute('role'); el.removeAttribute('aria-label'); } } };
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
    var ids = useRef(null); if (!ids.current) { uid += 1; ids.current = 'zr-shell-' + uid; }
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
    var hasCrumbs = !!crumbs, statusBar = p.statusBar || null, hasBody = hasCrumbs || !!statusBar, statusRef = useRef(null), sf0 = useState(false), statusFlow = !!statusBar && !p.flush && sf0[0];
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
    /* nel flusso (richiesta 695) la barra è l'ultima figlia dell'area che scorre: si ricontrolla quando cambia la finestra o la misura del main (il testo ingrandito) */
    useEffect(function () {
      if (!statusBar) return; var f = function () { sf0[1](statusInFlow()); }; f(); window.addEventListener('resize', f);
      var ro = typeof ResizeObserver === 'function' && mainRef.current ? new ResizeObserver(f) : null; if (ro) ro.observe(mainRef.current);
      return function () { window.removeEventListener('resize', f); if (ro) ro.disconnect(); };
    }, [!!statusBar]);
    useEffect(function () {
      var el = statusRef.current; if (!el || statusFlow) return; /* nel flusso non copre niente: i Toast non la scavalcano */
      var root = el.ownerDocument.documentElement, before = root.style.getPropertyValue('--zr-barre-in-basso'), mine = null;
      var put = function () { var cs = getComputedStyle(el); mine = Math.max(0, el.getBoundingClientRect().height - (parseFloat(cs.paddingBottom) || 0)) + 'px'; root.style.setProperty('--zr-barre-in-basso', mine); };
      put(); var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(put) : null; if (ro) ro.observe(el);
      return function () { if (ro) ro.disconnect(); if (root.style.getPropertyValue('--zr-barre-in-basso') !== mine) return; /* un altro l'ha scritta dopo: resta la sua */ if (before) root.style.setProperty('--zr-barre-in-basso', before); else root.style.removeProperty('--zr-barre-in-basso'); };
    }, [!!statusBar, statusFlow]);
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
        hasBody ? [crumbs ? h('div', { key: 'cb', className: 'zr-crumbbar' }, crumbs) : null, h('div', { key: 'body', className: 'zr-main-body' }, kids, statusFlow ? h('div', { key: 'status', ref: statusRef, className: 'zr-main-status is-flow' }, statusBar) : null),
          statusBar && !statusFlow ? h('div', { key: 'status', ref: statusRef, className: 'zr-main-status' }, statusBar) : null] : kids));
  }

  /* ---------- ProductTile ---------- */
  var PRODUCT_TILE_LABELS = { active: 'Attivo', soon: 'In arrivo', soonMeta: 'Ti avviseremo al lancio', open: 'Apri' };
  function ProductTile(p) {
    var L = Object.assign({}, PRODUCT_TILE_LABELS, p.labels || {});
    var soon = p.status === 'soon';
    var tone = p.tone || 'pine';
    var inner = [
      h('div', { key: 'hd', className: 'zr-tile-head' },
        h('span', { className: cx('zr-iconbox', 'zr-label-' + (soon ? 'neutral' : tone)) }, h(Icon, { name: p.icon || 'grid', size: 22 })),
        h(Label, { tone: soon ? 'neutral' : 'pine' }, soon ? L.soon : L.active)),
      h('div', { key: 'bd', className: 'zr-tile-body' },
        h('h3', { className: 'zr-tile-name' }, p.name),
        p.description ? h('p', { className: 'zr-tile-desc' }, p.description) : null),
      h('div', { key: 'ft', className: 'zr-tile-foot' },
        h('span', null, p.meta || (soon ? L.soonMeta : '')),
        soon ? null : h('span', { className: 'zr-tile-go' }, p.cta || L.open, h(Icon, { name: 'arrow', size: 16 })))
    ];
    if (soon) return h('div', { className: 'zr-tile is-soon', 'aria-disabled': 'true' }, inner);
    return h(p.href ? 'a' : 'button', { className: 'zr-tile', href: p.href, type: p.href ? undefined : 'button', onClick: p.onOpen }, inner);
  }

  /* ---------- ProjectFolder ---------- */
  function ProjectFolder(p) {
    var boards = p.boards || [];
    var total = boards.reduce(function (a, b) { return a + (b.cards || 0); }, 0);
    return h('section', { className: 'zr-folder' },
      h('header', { className: 'zr-folder-head' },
        h('span', { className: cx('zr-iconbox', 'zr-iconbox-sm', 'zr-label-' + (p.tone || 'citrus')) }, h(Icon, { name: 'folder', size: 18 })),
        h('div', { className: 'zr-folder-title' },
          h('h3', null, p.name),
          h('span', null, boards.length + (boards.length === 1 ? ' board' : ' board') + ' · ' + total + ' schede' + (p.updated ? ' · ' + p.updated : ''))),
        h(Button, { variant: 'ghost', size: 'sm', icon: 'more', 'aria-label': 'Azioni area' })),
      h('ul', { className: 'zr-folder-boards' },
        boards.map(function (b) {
          return h('li', { key: b.name },
            h('a', { href: b.href || '#', onClick: function (e) { if (!b.href) e.preventDefault(); if (p.onOpenBoard) p.onOpenBoard(b); } },
              h(Icon, { name: 'board', size: 16 }),
              h('span', { className: 'zr-folder-board' }, b.name),
              h('span', { className: 'zr-folder-count' }, b.cards || 0)));
        }),
        h('li', { key: '__new' }, h('button', { type: 'button', className: 'zr-folder-new', onClick: p.onNewBoard }, h(Icon, { name: 'plus', size: 16 }), h('span', null, 'Nuova board')))));
  }

  /* ---------- KanbanCard ---------- */
  /* i testi della board nella lingua del modulo; il default è l'italiano (richiesta 149) */
  var KANBAN_TEXTS = { overdue: 'Scaduta · {date}', checklist: 'Checklist', comments: 'Commenti', wipLimit: 'Limite WIP {n}', overLimit: 'Oltre il limite', listActions: 'Azioni lista {title}', addCard: 'Aggiungi scheda', addList: 'Aggiungi lista', newList: 'Nuova lista', cardTitle: 'Titolo della scheda…', cardTitleLabel: 'Titolo della nuova scheda', add: 'Aggiungi', cancel: 'Annulla', cardActions: 'Azioni rapide', countFiltered: '{n} di {total}', noResults: 'Nessun risultato', cardKeys: 'Frecce su e giù fra le schede, a sinistra e a destra fra le liste', vote: 'Vota', unvote: 'Togli il voto', votes: '{n} voti', oneVote: '1 voto', voted: 'hai votato', crumbs: 'Percorso', board: 'Board', list: 'Lista', calendar: 'Calendario', filter: 'Filtra', share: 'Condividi',
    /* richieste 224-231: il riordino delle liste, i rifiuti, il limite che blocca, la soglia, il menu della lista */
    refused: 'Non consentito qui', refusedSay: 'Non consentito qui: {reason}', onlyTo: 'Da “{from}” la scheda può andare solo in {lists}', nowhere: 'nessuna lista',
    atLimit: '“{list}” è al limite di {n} schede · Sposta o completa una scheda prima', atLimitOne: '“{list}” è al limite di 1 scheda · Sposta o completa una scheda prima',
    full: 'Al limite', wipBlocks: 'Limite WIP {n}, blocca', countOf: '{n} schede su un limite di {limit}', countOfOne: '1 scheda su un limite di {limit}',
    rules: 'Regole della lista', belowThreshold: 'Sotto la soglia: {n} su {threshold}', cardBack: '{card} resta in “{list}”',
    moveList: 'Trascina la lista {title}', listKeys: 'Per prendere la lista premi Spazio. Poi spostala con le frecce destra e sinistra. Premi Spazio per lasciarla, Esc per rimetterla dov’era.',
    listTaken: 'Hai preso la lista {title}.', listAt: 'Lista {title} al posto {n} di {total}.', listDropped: 'Lista {title} lasciata al posto {n} di {total}.',
    listCancelled: 'Spostamento annullato: la lista {title} è tornata dov’era.', listBack: 'Non spostata: la lista {title} è tornata al posto {n} di {total}.',
    listWait: 'La lista {title} aspetta ancora la conferma dello spostamento.',
    moveLeft: 'Sposta a sinistra', moveRight: 'Sposta a destra', rename: 'Rinomina', listName: 'Nome della lista', jumpTo: 'Vai alla lista', lanes: 'Liste della board',
    /* la scheda spostata dalla tastiera (richiesta 466) e l'aggiunta che il modulo rifiuta (richiesta 465) */
    cardMoveKeys: 'Per spostarla premi Spazio, poi le frecce; Spazio o Invio per lasciarla, Esc per rimetterla dov’era.',
    cardTaken: 'Hai preso la scheda {title}, in “{list}” al posto {n} di {total}.', cardAt: 'Scheda {title} in “{list}”, posto {n} di {total}.', cardDropped: 'Scheda {title} lasciata in “{list}”, posto {n} di {total}.',
    cardCancelled: 'Spostamento annullato: la scheda {title} è tornata dov’era.', cardWait: 'La scheda {title} aspetta ancora la conferma dello spostamento.', addFailed: 'Non aggiunta. Riprova.' };
  /* la testata della KanbanBoard nelle tre lingue (lotto 0548, richiesta 384): `texts` del modulo li cambia ancora, `labels` vince */
  var KANBAN_HEAD_LABELS = { crumbs: 'Percorso', board: 'Board', list: 'Lista', calendar: 'Calendario', filter: 'Filtra', filterOne: '1 attivo', filterActive: '{n} attivi', views: 'Viste', share: 'Condividi', more: 'Altre azioni della board', jumpTo: 'Vai alla lista', lanes: 'Liste della board',
    /* ordinare e filtrare le schede (richiesta 651): le date «dalla più vecchia» e «dalla più nuova» come nell'Elenco (regola 7) */
    sort: 'Ordina', sortHand: 'A mano', sortHandX: 'Ordina a mano', sortOld: '{col}, dalla data più vecchia', sortNew: '{col}, dalla data più nuova', sortLow: '{col}, dal valore più basso', sortHigh: '{col}, dal valore più alto',
    sortAZ: '{col}, dalla A alla Z', sortZA: '{col}, dalla Z alla A', sortKept: 'La posizione dipende dall’ordine scelto.', sortNow: 'Ordine: {sort}', tryFilters: 'Prova a cambiare i filtri.', shownOf: '{n} di {total} {list}', noResults: 'Nessun risultato', countFiltered: '{n} di {total}' };
  var KANBAN_HEAD_TEXTS = { it: KANBAN_HEAD_LABELS,
    en: { crumbs: 'Breadcrumb', board: 'Board', list: 'List', calendar: 'Calendar', filter: 'Filter', filterOne: '1 active', filterActive: '{n} active', views: 'Views', share: 'Share', more: 'More board actions', jumpTo: 'Go to list', lanes: 'Board lists',
      sort: 'Sort', sortHand: 'Manual', sortHandX: 'Sort manually', sortOld: '{col}, oldest first', sortNew: '{col}, newest first', sortLow: '{col}, lowest first', sortHigh: '{col}, highest first',
      sortAZ: '{col}, A to Z', sortZA: '{col}, Z to A', sortKept: 'The position depends on the chosen sort order.', sortNow: 'Sort: {sort}', tryFilters: 'Try changing the filters.', shownOf: '{n} of {total} {list}', noResults: 'No results', countFiltered: '{n} of {total}' },
    es: { crumbs: 'Ruta', board: 'Tablero', list: 'Lista', calendar: 'Calendario', filter: 'Filtrar', filterOne: '1 activo', filterActive: '{n} activos', views: 'Vistas', share: 'Compartir', more: 'Más acciones del tablero', jumpTo: 'Ir a la lista', lanes: 'Listas del tablero',
      sort: 'Ordenar', sortHand: 'A mano', sortHandX: 'Ordenar a mano', sortOld: '{col}, de la fecha más antigua', sortNew: '{col}, de la fecha más reciente', sortLow: '{col}, del valor más bajo', sortHigh: '{col}, del valor más alto',
      sortAZ: '{col}, de la A a la Z', sortZA: '{col}, de la Z a la A', sortKept: 'La posición depende del orden elegido.', sortNow: 'Orden: {sort}', tryFilters: 'Prueba a cambiar los filtros.', shownOf: '{n} de {total} {list}', noResults: 'Sin resultados', countFiltered: '{n} de {total}' } };
  function kanbanTexts(t) { var o = Object.assign({}, KANBAN_TEXTS); if (t) Object.keys(t).forEach(function (k) { if (t[k] != null) o[k] = t[k]; }); return o; } /* un testo undefined o null resta quello di default */
  function boardNames(HL) { return [HL.board].concat(Object.keys(KANBAN_HEAD_TEXTS).map(function (l) { return KANBAN_HEAD_TEXTS[l].board; })); } /* senza `product` la prima voce è la Board: è il modulo in alto solo se lì è scritto uno dei suoi nomi, non in un altro modulo */
  function crumbTitle(t) { return typeof t === 'string' ? t : undefined; } /* il nome intero al passaggio del mouse (richiesta 474) */
  function textOf(t, k, v) { return t.replace(k, function () { return v; }); } /* il testo del modulo entra com'è, anche con «$&» */
  function headingTag(n, d) { return n >= 2 && n <= 6 ? 'h' + n : 'h' + d; } /* il livello del titolo dalla pagina; l'aspetto sta sulla classe (richieste 348 e 470) */
  var DUE_ICONS = { later: 'calendar', soon: 'clock', today: 'bell', overdue: 'alert' }; /* ogni stato della scadenza ha la sua icona: mai il solo colore (richiesta 469) */
  function KanbanCard(p) {
    var T = kanbanTexts(p.texts);
    /* il colore che una persona dà alla scheda (richiesta 496): una striscia a sinistra, il fondo resta bianco; il nome del colore per il lettore di schermo, come nella DealCard */
    var cc = cardColorOf(p.color), ccn = useCompLabels(CARD_COLOR_TEXTS, p.colorNames);
    var cl = p.checklist;
    var done = cl && cl.total > 0 && cl.done >= cl.total;
    var ms = useState(false), menu = ms[0], btn = useRef(null), kb = useRef(false);
    var pt = useState(null), point = pt[0], at = useRef(null), keyAt = useRef(0); /* il punto del clic destro, dentro la scheda (richiesta 471) */
    var link = typeof p.href === 'string' && p.href !== ''; /* con href la carta intera è un link: nel link non sta un pulsante, quindi niente «⋯» e il voto solo come numero (richiesta 635) */
    var acts = !link && p.actions && p.actions.length ? p.actions : null;
    var rest = omit(p, ['href', 'detailsBelow', 'compact', 'status', 'owner', 'stale', 'waiting', 'title', 'number', 'labels', 'due', 'overdue', 'dueStatus', 'checklist', 'comments', 'assignees', 'cover', 'dragging', 'className', 'texts', 'actions', 'actionsLabel', 'votes', 'meta', 'headingLevel', 'color', 'colorNames', 'sortNote']);
    var sn = p.sortNote != null && p.sortNote !== false && p.sortNote !== '' ? (typeof p.sortNote === 'object' && !React.isValidElement(p.sortNote) ? p.sortNote : { text: p.sortNote }) : null; /* il dato per cui la lavagna è ordinata, «Creata: 5 gen», «Senza data» (richiesta 651, regola 6) */
    var top = [p.labels && p.labels.length ? h('div', { key: 'l', className: 'zr-card-labels' }, p.labels.map(function (l, i) { return h(Label, { key: i, tone: l.tone }, l.text); })) : null,
      p.meta != null && p.meta !== false ? h('div', { key: 'm', className: 'zr-card-extra' }, p.meta) : null]; /* il contenuto del modulo, coi componenti del design system: sopra il titolo (richiesta 301), sotto con detailsBelow (636) */
    var ds = p.dueStatus && DUE_ICONS[p.dueStatus] ? p.dueStatus : null;
    var own = p.owner ? (typeof p.owner === 'string' ? { name: p.owner } : p.owner) : null, stale = p.stale ? (typeof p.stale === 'string' ? { text: p.stale } : p.stale) : null; /* richiesta 640 */
    /* il voto anonimo della retrospettiva: quanti e «hai votato», il pulsante premuto; senza onToggle solo il numero (richiesta 170) */
    var vt = p.votes, vn = vt ? Math.max(0, vt.count || 0) : 0, vs = vt ? (vn === 1 ? T.oneVote : textOf(T.votes, '{n}', String(vn))) : '';
    var vote = !vt ? null : vt.onToggle && !link ? h('button', { type: 'button', draggable: false, className: 'zr-card-vote', 'aria-pressed': vt.mine ? 'true' : 'false', 'aria-label': T.vote + ': ' + vs, title: vt.mine ? T.unvote : T.vote,
        onKeyDown: function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.stopPropagation(); if (e.repeat) e.preventDefault(); } }, /* Invio e Spazio sono del voto, non della scheda; tenuti premuti non votano a ripetizione. Gli altri tasti passano */
        onClick: function (e) { e.stopPropagation(); vt.onToggle(); } }, h(Icon, { name: vt.mine ? 'check' : 'chevronUp', size: 14 }), h('span', { 'aria-hidden': true }, vn))
      : h('span', { className: cx('zr-meta', vt.mine && 'is-voted'), title: vt.mine ? vs + ', ' + T.voted : vs }, h(Icon, { name: vt.mine ? 'check' : 'chevronUp', size: 14 }), h('span', { 'aria-hidden': true }, vn), h('span', { className: 'zr-visually-hidden' }, vt.mine ? vs + ', ' + T.voted : vs));
    /* il «⋯» delle azioni rapide: fuori dal Tab, si apre anche dalla scheda con «.», Maiusc+F10 o il tasto Menu (richiesta 157) */
    if (acts) rest.onKeyDown = function (e) {
      if (e.target === e.currentTarget && (e.key === '.' || e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey))) { e.preventDefault(); kb.current = true; keyAt.current = Date.now(); pt[1](null); ms[1](true); return; }
      if (p.onKeyDown) p.onKeyDown(e);
    };
    /* il clic destro apre le stesse azioni del «⋯», nel punto del clic, al posto del menu del browser; un link o un campo dentro la scheda tiene il suo (richiesta 471) */
    if (acts) rest.onContextMenu = function (e) {
      if (p.onContextMenu) p.onContextMenu(e);
      if (e.defaultPrevented) return; /* la presa col dito o il modulo l'hanno già fermato */
      var own = e.target.closest && e.target.closest('a[href], input, textarea, select, [contenteditable="true"]');
      if (own && own !== e.currentTarget && e.currentTarget.contains(own)) return;
      e.preventDefault();
      if (Date.now() - keyAt.current < 600) return; /* il tasto Menu l'ha già aperto */
      kb.current = true;
      if (!e.clientX && !e.clientY) { pt[1](null); ms[1](true); return; } /* dalla tastiera, senza un punto: dal «⋯» */
      var b = e.currentTarget.getBoundingClientRect(); pt[1]({ x: e.clientX - b.left, y: e.clientY - b.top }); ms[1](true);
    };
    /* il menu sta accanto alla scheda, non dentro: un clic su una voce non apre la scheda */
    var card = h(link ? 'a' : 'article', Object.assign(link ? { href: p.href } : { tabIndex: 0, 'aria-keyshortcuts': acts ? '. Shift+F10' : undefined }, rest, { className: cx('zr-card', p.compact && 'is-compact', link && 'is-link', cc && 'has-color is-card-' + cc, p.dragging && 'is-dragging', acts && 'has-actions', p.className) }),
      acts ? h('button', { ref: btn, type: 'button', tabIndex: -1, draggable: false, className: 'zr-card-actions', 'aria-label': p.actionsLabel || T.cardActions, 'aria-haspopup': 'menu', 'aria-expanded': menu,
        onMouseDown: function (e) { e.stopPropagation(); }, onClick: function (e) { e.stopPropagation(); kb.current = false; ms[1](!menu); } }, h(Icon, { name: 'more', size: 16 })) : null,
      p.cover ? h('div', { className: cx('zr-card-cover', 'zr-cover-' + p.cover) }) : null,
      acts ? h('span', { ref: at, className: 'zr-card-point', 'aria-hidden': true, style: point ? { left: point.x + 'px', top: point.y + 'px' } : undefined }) : null,
      p.detailsBelow ? null : top,
      h(headingTag(p.headingLevel, 4), { className: 'zr-card-title' }, p.number != null && p.number !== '' ? h('span', { className: 'zr-card-num' }, '#' + p.number + ' ') : null, p.title), /* il numero della scheda davanti al titolo, in grigio: per cercarla e citarla (richiesta 209) */
      p.status || p.owner ? h('div', { className: 'zr-card-state' }, p.status ? h(Label, { tone: p.status.tone }, p.status.icon ? h(Icon, { name: p.status.icon, size: 14 }) : null, h('span', { className: 'zr-card-state-text', title: p.status.text }, p.status.text)) : null,
        own ? h('span', { className: 'zr-card-owner', title: own.name }, h(Avatar, { name: own.name, initials: own.initials, tone: own.tone, size: 'sm', decorative: true }), h('span', null, own.name)) : null) : null, /* sotto il titolo, su una riga, lo stato e chi ne risponde; il nome lungo si taglia con «…» e si legge intero nel title (richiesta 640) */
      stale && stale.text ? h('span', { className: cx('zr-meta', 'zr-card-stale', stale.long && 'is-long') }, h(Icon, { name: 'clock', size: 14 }), stale.text) : null, /* «fermo da N g», solo se il modulo lo dà (640) */
      p.waiting != null && p.waiting !== false ? h('div', { className: 'zr-card-wait' }, p.waiting) : null, /* l'attesa col motivo, in una chip (640) */
      p.detailsBelow ? top : null, /* con detailsBelow etichette e contenuto del modulo sotto il titolo: titolo, stato, chi (richiesta 636) */
      cc ? h('span', { className: 'zr-visually-hidden' }, ccn.color + ': ' + ccn[cc]) : null,
      (sn || p.due || cl || p.comments || vote || (p.assignees && p.assignees.length)) ? h('div', { className: 'zr-card-meta' },
        sn ? h('span', { className: 'zr-meta zr-card-sort' }, h(Icon, { name: sn.icon || 'sort', size: 14 }), sn.text) : null,
        p.due ? ds ? h('span', { className: cx('zr-meta', 'zr-due', 'is-' + ds) }, h(Icon, { name: DUE_ICONS[ds], size: 14 }), p.due) /* con dueStatus il testo è quello del modulo, la fascia la dice lui (richiesta 469) */
          : h('span', { className: cx('zr-meta', p.overdue && 'is-overdue') }, h(Icon, { name: p.overdue ? 'clock' : 'calendar', size: 14 }), p.overdue ? textOf(T.overdue, '{date}', p.due) : p.due) : null,
        cl ? h('span', { className: cx('zr-meta', done && 'is-done'), title: T.checklist }, h(Icon, { name: 'checklist', size: 14 }), cl.done + '/' + cl.total) : null,
        p.comments ? h('span', { className: 'zr-meta', title: T.comments }, h(Icon, { name: 'message', size: 14 }), p.comments) : null,
        vote,
        p.assignees && p.assignees.length ? h('span', { className: 'zr-card-people' }, h(AvatarStack, { people: p.assignees, max: 3 })) : null) : null);
    return acts ? h(React.Fragment, null, card, menu ? h(Menu, { anchor: point && at.current ? at.current : btn.current, align: point ? 'start' : 'end', label: p.actionsLabel || T.cardActions, items: acts, onClose: function () { ms[1](false); pt[1](null); var a = kb.current && btn.current && btn.current.parentNode, b = btn.current; if (a) queueMicrotask(function () { var x = document.activeElement; if (document.contains(a) && (!x || x === document.body || x === b)) a.focus(); }); } }) : null) : card; /* aperto dalla scheda con la tastiera, il fuoco torna alla scheda (dopo quello che il Menu rende al «⋯»), se la voce scelta non l'ha portato altrove */
  }

  /* ---------- KanbanColumn ---------- */
  /* la tastiera fra le schede (richiesta 84): un Tab per lista, sulla scheda dove si era rimasti (la prima la prima volta); ↑ ↓ Home Fine nella lista, ← → la lista accanto */
  function inCol(body, c, all) { var x; return c.closest('.zr-col-body') === body && (all || !(x = c.closest('[hidden], [aria-hidden="true"]')) || !body.contains(x)); } /* conta solo ciò che si nasconde dentro la lista: un dialogo che nasconde il resto della pagina non le toglie */
  function colCards(body, all) { /* le schede della lista; senza all, non quelle nascoste (hidden, aria-hidden) */
    return body ? Array.prototype.filter.call(body.querySelectorAll('.zr-card'), function (c) { return inCol(body, c, all); }) : [];
  }
  function roveTo(c, on) { setAttr(c, 'tabindex', on ? '0' : '-1'); Array.prototype.forEach.call(c.querySelectorAll('.zr-card-vote'), function (v) { setAttr(v, 'tabindex', on ? null : '-1'); }); }
  function setAttr(el, k, v) { if (v == null) { if (el.hasAttribute(k)) el.removeAttribute(k); } else if (el.getAttribute(k) !== v) el.setAttribute(k, v); }
  function roveCards(body, cur, hint) { /* nel giro del Tab una sola scheda della lista, cur o la prima; il voto delle altre fuori; a tutte il suggerimento dei tasti, se il modulo non ne dà uno suo */
    var cs = colCards(body); if (cs.indexOf(cur) < 0) cur = cs[0] || null;
    colCards(body, true).forEach(function (c) { /* una nascosta resta fuori dal Tab */ roveTo(c, c === cur); var d = c.getAttribute('aria-describedby'); if (hint && (!d || d === c.getAttribute('data-zr-keys'))) { setAttr(c, 'aria-describedby', hint); setAttr(c, 'data-zr-keys', hint); } });
    return cur;
  }
  function besideCard(body, i, dir) { /* la scheda nella stessa posizione della lista accanto, o la sua ultima; le liste vuote si saltano */
    var col = body.closest('.zr-col'), box = col && (col.closest('.zr-lanes') || col.parentNode);
    if (box && !box.classList.contains('zr-lanes')) while (box && box.querySelectorAll('.zr-col').length < 2) box = box.parentNode; /* fuori da .zr-lanes, anche con ogni lista dentro un contenitore suo */
    var cols = box ? Array.prototype.slice.call(box.querySelectorAll('.zr-col')) : [];
    for (var k = cols.indexOf(col) + dir; k >= 0 && k < cols.length; k += dir) { var cs = colCards(cols[k].querySelector('.zr-col-body')); if (cs.length) return cs[Math.min(i, cs.length - 1)]; }
    return null;
  }
  /* il trascinamento col dito di DealPipeline e KanbanBoard (richieste 293 e 294): il drag HTML5 col tocco non parte. Una pressione ferma di 250 ms prende la scheda, e una copia segue il dito; sotto il dito la lavagna riceve gli stessi eventi del drag che il mouse le manda (dragstart sulla scheda, dragenter, dragover e dragleave dove passa il dito, drop dove l'ultimo dragover è stato fermato, dragend), così lo spostamento passa dagli stessi onMove e onChange del mouse. Vicino ai bordi la lavagna scorre da sola. Un dito che si muove prima dei 250 ms fa scorrere la pagina come sempre, e un tocco breve resta un clic. La penna come il dito; il mouse, la tastiera e «Sposta in…» come prima */
  var TOUCH_WAIT = 250, TOUCH_SLOP = 8, TOUCH_EDGE = 48, TOUCH_STEP = 16;
  var touchBusy = false, touchHeld = false, touchNow = null; /* una pressione alla volta (touchNow: la sua lavagna e come finirla); presa la scheda, il dito non fa più scorrere la pagina */
  function touchState(busy, held) { touchBusy = busy; touchHeld = held; } /* chi non è la lavagna (il Calendar) cambia lo stato da qui: lo stato resta uno, accanto a touchPress, e chi usa le lavagne non porta il Calendar */
  function touchHold(e) { if (touchHeld) e.preventDefault(); }
  /* un evento del drag come lo manda il browser; false se chi lo riceve l'ha fermato */
  function touchSend(el, type, x, y, rel) {
    var ev;
    try { ev = new DragEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, relatedTarget: rel || null, dataTransfer: new DataTransfer() }); }
    catch (err) { ev = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, relatedTarget: rel || null }); }
    return el.dispatchEvent(ev);
  }
  /* di quanto scorre chi va da a a b col dito in d: 0 lontano dai bordi, al più TOUCH_STEP px a fotogramma, più veloce più il dito è vicino al bordo */
  function touchSpeed(d, a, b) { var pre = a + TOUCH_EDGE - d, post = d - b + TOUCH_EDGE; return pre > 0 ? -Math.min(TOUCH_STEP, TOUCH_STEP * pre / TOUCH_EDGE) : post > 0 ? Math.min(TOUCH_STEP, TOUCH_STEP * post / TOUCH_EDGE) : 0; }
  /* il primo contenitore che scorre in verticale da el in su; la pagina se nessuno */
  function touchScroller(el) {
    for (var u = el; u && u !== document.documentElement; u = u.parentElement) if (u.scrollHeight > u.clientHeight && /auto|scroll/.test(getComputedStyle(u).overflowY)) return u;
    return document.scrollingElement || document.documentElement;
  }
  /* la pressione `down` (pointerdown col dito o con la penna) su una scheda della lavagna `lanes`; key: l'attributo che dice quale scheda (data-deal-id, id); side: la lavagna la scorre di lato questo pezzo (la DealPipeline) e non il componente (la KanbanBoard lo fa da sé col dragover) */
  function touchPress(down, lanes, key, side) {
    var hit = down.target instanceof Element ? down.target : null, card = hit && hit.closest('.zr-card[draggable="true"]');
    /* un comando dentro la scheda (il «⋯», il voto: draggable="false") resta un comando */
    if (touchBusy || !card || !lanes.contains(card) || hit.closest('[draggable]') !== card) return;
    touchBusy = true;
    /* il drag del browser no: Safari su iOS e Chrome su Android, col dito fermo più di mezzo secondo, avviano il loro su una scheda draggable e si prendono il dito (pointercancel) */
    card.style.setProperty('-webkit-user-drag', 'none');
    var pid = down.pointerId, id = card.getAttribute(key) || '', x = down.clientX, y = down.clientY;
    var taken = false, ghost = null, dx = 0, dy = 0, raf = 0, lastLeft = lanes.scrollLeft, here = null;
    /* la scheda com'è adesso: se la lavagna si aggiorna mentre il dito la tiene (il modulo rinnova le fasi), quella toccata può essere uscita dal documento, e la sua al suo posto ha la stessa chiave */
    function alive() { if (card.isConnected) return card; var all = lanes.querySelectorAll('[' + key + ']'); for (var i = 0; i < all.length; i++) if (all[i].getAttribute(key) === id) return all[i]; return card; }
    /* chi sta sotto il dito; nel margine accanto alla lavagna, alla sua altezza, il dito conta come sul bordo, e sul padding della lavagna come sulla colonna accanto */
    function under() {
      var b = lanes.getBoundingClientRect(), cs = getComputedStyle(lanes), inside = y >= b.top && y <= b.bottom;
      var q = document.elementFromPoint(inside ? Math.min(Math.max(x, b.left + 1), b.right - 1) : x, y);
      return inside && q === lanes ? document.elementFromPoint(Math.min(Math.max(x, b.left + parseFloat(cs.paddingLeft) + 1), b.right - parseFloat(cs.paddingRight) - 1), y) : q;
    }
    /* il dragover a chi sta sotto il dito nella lavagna, true se l'ha fermato (lì la scheda si lascia); chi arriva riceve dragenter e chi c'era dragleave, anche quando il dito esce dalla lavagna */
    function over() {
      var q = under(), inLanes = q && lanes.contains(q) ? q : null;
      if (inLanes !== here) { if (inLanes) touchSend(inLanes, 'dragenter', x, y, here); if (here) touchSend(here, 'dragleave', x, y, q); here = inLanes; }
      return !!inLanes && !touchSend(inLanes, 'dragover', x, y);
    }
    function follow() { if (ghost) ghost.style.transform = 'translate(' + (x - dx) + 'px, ' + (y - dy) + 'px)'; }
    /* i bordi che contano sono quelli che si vedono: una colonna o una lavagna che esce dallo schermo scorre quando il dito arriva al bordo dello schermo */
    function scroll() {
      var b = lanes.getBoundingClientRect(), col = touchScroller(under()), page = col === document.scrollingElement || col === document.documentElement;
      var r = page ? { top: 0, bottom: innerHeight } : col.getBoundingClientRect();
      var vx = side ? touchSpeed(x, Math.max(b.left, 0), Math.min(b.right, innerWidth)) : 0, vy = touchSpeed(y, Math.max(r.top, 0), Math.min(r.bottom, innerHeight));
      var moved = lanes.scrollLeft !== lastLeft; /* anche quando a scorrere, dal fotogramma di prima, è stata la board: sotto il dito fermo è arrivata un'altra lista */
      if (vx) lanes.scrollLeft += vx;
      col.scrollTop += vy;
      lastLeft = lanes.scrollLeft;
      if (vx || vy || moved) over();
      raf = requestAnimationFrame(scroll);
    }
    function take() {
      if (!card.isConnected) { end(); return; }
      var r = card.getBoundingClientRect();
      ghost = card.cloneNode(true);
      ghost.removeAttribute(key); ghost.removeAttribute('id'); ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
      ghost.classList.add('zr-card-ghost'); ghost.style.width = r.width + 'px';
      dx = x - r.left; dy = y - r.top; follow();
      document.body.appendChild(ghost);
      taken = touchHeld = true;
      /* i touchmove vanno alla scheda toccata anche quando è uscita dal documento, e da lì non arrivano più alla lavagna: li ascolta anche lei */
      card.addEventListener('touchmove', touchHold, { passive: false });
      touchSend(card, 'dragstart', x, y);
      raf = requestAnimationFrame(scroll);
    }
    function move(e) {
      if (e.pointerId !== pid) return;
      if (!taken && Math.hypot(e.clientX - x, e.clientY - y) > TOUCH_SLOP) { end(); return; }
      if (taken) { x = e.clientX; y = e.clientY; follow(); over(); }
    }
    function up(e) {
      if (e.pointerId !== pid) return;
      if (taken) {
        x = e.clientX; y = e.clientY;
        if (over() && here) touchSend(here, 'drop', x, y); /* come il browser: drop solo dove l'ultimo dragover è stato fermato */
        touchSend(alive(), 'dragend', x, y);
        /* il clic che il browser manda dopo il dito alzato non apre la scheda appena lasciata; se non lo manda, il clic dopo una nuova pressione resta un clic */
        addEventListener('click', stopClick, true);
        addEventListener('pointerdown', unstop, { capture: true, once: true });
        setTimeout(unstop, 400);
      }
      end();
    }
    function cancel(e) { if (e.pointerId !== pid) return; if (taken) touchSend(alive(), 'dragend', x, y); end(); }
    /* presa la scheda, il dito non apre il menu del browser né seleziona il testo; il drag vero del browser non parte */
    function block(e) { if (e.type === 'dragstart' ? e.isTrusted : taken) e.preventDefault(); }
    function unstop() { removeEventListener('click', stopClick, true); }
    function stopClick(e) { e.preventDefault(); e.stopPropagation(); unstop(); }
    var timer = setTimeout(take, TOUCH_WAIT);
    touchNow = { lanes: lanes, end: end };
    var listen = [['pointermove', move], ['pointerup', up], ['pointercancel', cancel], ['contextmenu', block], ['dragstart', block], ['selectstart', block]];
    function end() {
      touchHeld = false;
      card.style.removeProperty('-webkit-user-drag');
      card.removeEventListener('touchmove', touchHold);
      clearTimeout(timer); cancelAnimationFrame(raf);
      if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
      listen.forEach(function (l) { removeEventListener(l[0], l[1], true); });
      touchBusy = false; touchNow = null;
    }
    listen.forEach(function (l) { addEventListener(l[0], l[1], { capture: true, passive: false }); });
  }
  /* la lavagna ascolta il dito dal suo primo disegno: Chromium decide quando il dito si posa se i suoi touchmove si possono fermare, e lo sono solo se chi sta sotto ha già chi li ascolta senza passive */
  function useTouchDrag(ref, key, side) {
    var held = useRef(null);
    /* il touchmove senza passive solo da quando la lavagna ha schede che si trascinano: una board in sola lettura lascia scorrere il dito senza aspettare la pagina (revisione del lotto 0536, R2) */
    useEffect(function () {
      var el = ref.current; if (!el || held.current === el || !el.querySelector('.zr-card[draggable="true"]')) return;
      held.current = el; el.addEventListener('touchmove', touchHold, { passive: false });
    });
    useEffect(function () {
      var el = ref.current; if (!el) return;
      function down(e) { if (/touch|pen/.test(e.pointerType)) touchPress(e, el, key, side); }
      el.addEventListener('pointerdown', down, true);
      return function () {
        el.removeEventListener('pointerdown', down, true); el.removeEventListener('touchmove', touchHold, { passive: false }); held.current = null;
        if (touchNow && touchNow.lanes === el) touchNow.end(); /* smontata mentre il dito tiene una scheda (una navigazione): la copia, gli ascolti e lo scorrimento finiscono con lei (R3) */
      };
    }, []);
  }
  /* il corpo del DetailPanel e la lista di una colonna vuota in una board bassa: se scorrono e dentro niente prende il fuoco entrano nel giro del Tab, col loro nome (richiesta 642, WCAG 2.1.1) */
  function useScrollRegion(ref, label) {
    var lab = useRef(label); lab.current = label;
    React.useEffect(function () { var el = ref.current; return el && typeof MutationObserver !== 'undefined' ? scrollStop(el, true, function () { return lab.current; }) : undefined; }, []);
    React.useEffect(function () { var el = ref.current; if (el && el.getAttribute('role') === 'region') el.setAttribute('aria-label', label || ''); }, [label]);
  }
  function KanbanColumn(p) {
    var count = p.count != null ? p.count : React.Children.toArray(p.children).length;
    var nVis = typeof count === 'number' ? count : parseInt(count, 10) || 0; /* il numero che si vede, mai «1+»: total si confronta con un numero (revisione del lotto 0704, R12) */
    var all = p.total != null ? p.total : count, filt = p.total != null && p.total !== nVis; /* con un filtro della lavagna: count le schede che si vedono, total tutte (richiesta 651, regole 10 e 11) */
    var lim = p.limit, over = lim && all > lim, full = !over && lim && p.blocks && all == lim, stop = lim && p.blocks && all >= lim; /* il limite conta sempre tutte le schede */ /* con blocks, piena al limite: «Al limite», e «Aggiungi scheda» spento (richiesta 227) */
    var T = kanbanTexts(p.texts), CL = useLabels();
    var rest = omit(p, ['title', 'count', 'countBeside', 'limit', 'children', 'empty', 'onAdd', 'isOver', 'composer', 'className', 'texts', 'blocks', 'kind', 'threshold', 'rules', 'actions', 'refused', 'handle', 'action', 'editing', 'onEditingChange', 'onRename', 'menuRef', 'transitions', 'cards', 'headingLevel', 'meta', 'readOnly', 'nameMaxLength', 'fixed', 'onOpen', 'headingHref', 'openLabel', 'total']);
    var body = useRef(null), cur = useRef(null), hint = useId('zr-keys'), fullId = useId('zr-full');
    useScrollRegion(body, textOf(T.content || CL.content || '', '{name}', String(p.title == null ? '' : p.title))); /* 642 */
    var ms = useState(false), menu = ms[0], mb = useRef(null);
    var acts = p.actions && p.actions.length ? p.actions : null;
    var watch = p.kind === 'ready' && p.threshold > 0, below = watch && typeof all === 'number' && all < p.threshold; /* «Pronte» sotto la soglia (richiesta 228); la soglia conta tutte le schede, non solo quelle che il filtro lascia vedere (regola 11, revisione del lotto 0704, R6) */
    function menuRef(el) { mb.current = el; if (typeof p.menuRef === 'function') p.menuRef(el); }
    useEffect(function () { /* le schede che arrivano, se ne vanno o cambiano posto restano fuori dal Tab, tranne quella corrente */
      var el = body.current; if (!el) return;
      function fix() { cur.current = roveCards(el, cur.current, hint); }
      fix(); var mo = new MutationObserver(fix); mo.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'aria-hidden'] }); /* anche una scheda che il filtro del modulo nasconde o rimostra */
      return function () { mo.disconnect(); };
    }, []);
    function onFocus(e) { var c = e.target.closest && e.target.closest('.zr-card'), o = cur.current, b = body.current; if (!c || c === o || !inCol(b, c)) return;
      if (o && inCol(b, o, true)) { roveTo(o, false); roveTo(c, true); cur.current = c; } else cur.current = roveCards(b, c, hint); } /* il fuoco su un'altra scheda della lista cambia solo le due schede: le altre, e il suggerimento dei tasti di una scheda appena arrivata, le mette a posto fix, che ogni cambio della lista richiama (richiesta 665) */
    function onKeyDown(e) { /* dopo l'onKeyDown della scheda: un tasto che il modulo ha già usato non si muove */
      var c = e.target, k = e.key; if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || !c.classList || !c.classList.contains('zr-card')) return;
      var cs = colCards(body.current), i = cs.indexOf(c); if (i < 0) return;
      var to = k === 'ArrowDown' ? cs[i + 1] : k === 'ArrowUp' ? cs[i - 1] : k === 'Home' ? cs[0] : k === 'End' ? cs[cs.length - 1] : k === 'ArrowLeft' || k === 'ArrowRight' ? besideCard(body.current, i, k === 'ArrowRight' ? 1 : -1) : undefined;
      if (to === undefined && !/^(Arrow(Up|Down|Left|Right)|Home|End)$/.test(k)) return;
      e.preventDefault(); /* la pagina non scorre, nemmeno in fondo alla lista */
      if (to) to.focus();
    }
    var name = textOf(T.listActions, '{title}', p.title);
    /* il titolo che apre la lista: un link con headingHref, un pulsante con onOpen; il nome da openLabel col titolo dentro, e si prova su tutta la testa (richiesta 652) */
    var opens = !!(p.headingHref || p.onOpen), opener = useRef(null);
    function open(e) { if (p.headingHref && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button)) return; /* il link in un'altra scheda non apre anche qui */ if (opener.current && e.currentTarget === opener.current) opener.current.focus({ preventScroll: true }); if (p.onOpen) p.onOpen(e); } /* il fuoco sul titolo anche dove il clic non lo dà: il pannello che si chiude ce lo riporta */
    function headClick(e) { /* un comando dentro la testa fa il suo; il testo selezionato col trascinamento non apre; coi modificatori su un link non si apre qui */
      var t = e.target, m = t.closest && t.closest('a,button,input,textarea,select,label,summary,[tabindex],[contenteditable]:not([contenteditable=false]),[role=button],[role=link],[role=menuitem],[role=checkbox],[role=switch],[role=tab]'), s = window.getSelection && window.getSelection();
      if (!opener.current || opener.current.contains(t) || (m && e.currentTarget.contains(m)) || (s && !s.isCollapsed) || (p.headingHref && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey))) return; opener.current.click(); }
    var title = opens ? h(p.headingHref ? 'a' : 'button', { ref: opener, className: 'zr-col-open', href: p.headingHref || undefined, type: p.headingHref ? undefined : 'button', 'aria-label': p.openLabel ? textOf(p.openLabel, '{title}', String(p.title)) : undefined, onClick: open,
      onKeyDown: p.headingHref ? function (e) { if (e.key === ' ' && !e.repeat) { e.preventDefault(); e.currentTarget.click(); } } : undefined }, h('span', { className: 'zr-col-open-text' }, p.title), h(Icon, { name: 'chevron', size: 16 })) : p.title; /* Spazio anche sul link */
    /* il contatore con un limite: «3/5» si vede, il lettore di schermo sente «3 schede su un limite di 5» (richiesta 227) */
    var fText = filt ? textOf(textOf(T.countFiltered, '{n}', String(nVis)), '{total}', String(all)) : ''; /* «1 di 5» (651) */
    var counter = filt ? lim ? [h('span', { key: 'c', className: cx('zr-count', 'is-filtered', (over || full) && 'is-over'), 'aria-hidden': true, title: textOf(p.blocks ? T.wipBlocks : T.wipLimit, '{n}', lim) }, fText),
      h('span', { key: 's', className: 'zr-visually-hidden' }, fText + ', ' + textOf(textOf(all == 1 ? T.countOfOne : T.countOf, '{n}', String(all)), '{limit}', String(lim)))] /* col limite il lettore di schermo sente anche lui, su tutte le schede (revisione del lotto 0704, R11) */
      : h('span', { className: cx('zr-count', 'is-filtered', (over || full) && 'is-over') }, fText)
      : lim ? [h('span', { key: 'c', className: cx('zr-count', (over || full) && 'is-over'), 'aria-hidden': true, title: textOf(p.blocks ? T.wipBlocks : T.wipLimit, '{n}', lim) }, count + '/' + lim),
      h('span', { key: 's', className: 'zr-visually-hidden' }, textOf(textOf(count == 1 ? T.countOfOne : T.countOf, '{n}', String(count)), '{limit}', String(lim)))]
      : p.meta && !p.countBeside ? null : h('span', { className: 'zr-count' }, count); /* con meta e senza limite il numero lo porta la riga sotto il titolo (richiesta 436), con countBeside resta accanto al nome (637) */
    return h('section', Object.assign({}, rest, { className: cx('zr-col', p.isOver && !p.refused && 'is-over', p.refused && 'is-refused', p.className), 'aria-label': p.title, 'data-kind': p.kind || undefined }),
      h('header', { className: cx('zr-col-head', opens && 'is-open'), onClick: opens ? headClick : undefined },
        p.readOnly ? null : p.handle || null,
        h('div', { className: cx('zr-col-name', (over || full) && 'is-limit') }, p.editing && p.onRename && !p.readOnly ? h(InlineEdit, { label: T.listName, value: p.title, editing: true, onEditingChange: p.onEditingChange, onSave: p.onRename, cancelOnEmpty: true, maxLength: p.nameMaxLength > 0 ? p.nameMaxLength : 60, autoFocus: true }) /* la lunghezza dal modulo; il campo svuotato annulla e torna il nome di prima (richiesta 468) */ : h(p.headingLevel === 2 ? 'h2' : p.headingLevel === 4 ? 'h4' : 'h3', { className: 'zr-col-title' }, title), /* il livello del titolo lo dice la pagina: h3 se non lo dice, l'aspetto sta sulla classe (richiesta 348) */
        over || full ? h('div', { className: 'zr-col-limit' }, counter, h('span', { className: 'zr-col-warn' }, over ? T.overLimit : T.full)) : counter), /* oltre il limite numero e avviso stanno sotto il nome (richiesta 596) */
        p.readOnly ? null : acts ? h('button', { ref: menuRef, type: 'button', className: 'zr-btn zr-btn-ghost zr-btn-sm zr-btn-icon zr-col-menu', 'aria-label': name, 'aria-haspopup': 'menu', 'aria-expanded': menu, onClick: function () { ms[1](!menu); } }, h(Icon, { name: 'more', size: 16 }))
          : h(Button, { variant: 'ghost', size: 'sm', icon: 'more', 'aria-label': name })),
      p.meta ? h('div', { className: cx('zr-col-meta', opens && 'is-open'), onClick: opens ? headClick : undefined }, p.meta) : null, /* una riga sotto il titolo, nella testa della colonna: le somme della DealPipeline con sums="head" (richiesta 436) */
      p.rules && p.rules.length ? h('ul', { className: 'zr-col-rules', 'aria-label': T.rules }, p.rules.map(function (r, i) { return h('li', { key: i }, r.icon ? h(Icon, { name: r.icon, size: 14 }) : null, h('span', null, r.label)); })) : null, /* le regole accese della lista, sotto l'intestazione (richiesta 226) */
      watch ? h('p', { className: below ? 'zr-col-threshold' : 'zr-visually-hidden', role: 'status' }, below ? textOf(textOf(T.belowThreshold, '{n}', String(all)), '{threshold}', String(p.threshold)) : '') : null, /* la zona viva resta montata: cambia solo il testo */
      p.action ? h(Button, { variant: 'secondary', size: 'sm', icon: p.action.icon, className: 'zr-col-action', onClick: p.action.onClick }, p.action.label) : null,
      p.refused ? h('div', { className: 'zr-col-refused' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, T.refused)) : null, /* durante il trascinamento: qui la scheda non entra (richieste 225-227) */
      h('div', { ref: body, className: 'zr-col-body', onFocus: onFocus, onKeyDown: onKeyDown }, p.children, (filt || p.empty) && !React.Children.toArray(p.children).length ? h('p', { className: 'zr-list-empty' }, filt ? T.noResults : p.empty) : null), /* la lista senza schede dice cosa ci andrà, solo se il modulo lo scrive (richiesta 616) */
      h('span', { id: hint, hidden: true }, T.cardKeys), /* letto solo come descrizione delle schede */
      p.readOnly ? null : p.composer || h('button', { type: 'button', className: 'zr-col-add', onClick: stop ? undefined : p.onAdd, 'aria-disabled': stop || undefined, 'aria-describedby': stop ? fullId : undefined }, h(Icon, { name: 'plus', size: 16 }), h('span', null, T.addCard)),
      stop && !p.readOnly ? h('span', { id: fullId, hidden: true }, textOf(textOf(lim == 1 ? T.atLimitOne : T.atLimit, '{list}', p.title), '{n}', String(lim))) : null, /* la lista piena che blocca non prende schede nuove, e dice perché */
      menu && acts && !p.readOnly ? h(Menu, { anchor: mb.current, align: 'end', label: name, items: acts, onClose: function () { ms[1](false); } }) : null);
  }

  /* ---------- AddList: «Aggiungi lista» tratteggiato, anche fuori dalla KanbanBoard (richiesta 148) ---------- */
  function AddList(p) {
    var rest = omit(p, ['label', 'className']);
    return h('button', Object.assign({ type: 'button' }, rest, { className: cx('zr-add-list', p.className) }), h(Icon, { name: 'plus', size: 18 }), h('span', null, p.label || KANBAN_TEXTS.addList));
  }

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

  /* ---------- DashboardHome ---------- */
  var SAMPLE_PRODUCTS = [
    { id: 'pm', name: 'Board', icon: 'board', tone: 'pine', description: 'Board Kanban in aree: organizza attività, scadenze e persone.', meta: '2 aree · 5 board' },
    { id: 'crm', name: 'CRM', icon: 'users', tone: 'sky', description: 'Contatti, aziende e trattative in una pipeline semplice.', meta: '248 contatti · 12 trattative' },
    { id: 'reports', name: 'Report', icon: 'chart', tone: 'citrus', description: 'Dashboard di marketing, vendite e attività, sempre aggiornate.', meta: '3 dashboard' },
    { id: 'automations', name: 'Automazioni', icon: 'bolt', tone: 'plum', description: 'Quando succede qualcosa, Zeiras fa il resto: email, attività, avvisi.', meta: '4 attive' },
    { id: 'content', name: 'Contenuti', icon: 'sparkle', tone: 'coral', description: 'Genera post, email e articoli con l’AI, nel tuo tono di voce.', meta: '18 generati questo mese' }
  ];
  var SAMPLE_FOLDERS = [
    { name: 'Corsi 2026', tone: 'citrus', updated: 'aggiornata oggi', boards: [{ name: 'Lancio corso Leadership', cards: 8 }, { name: 'Calendario webinar', cards: 12 }, { name: 'Faculty e docenti', cards: 5 }] },
    { name: 'Personale', tone: 'sky', updated: 'aggiornata ieri', boards: [{ name: 'Ristrutturazione casa', cards: 14 }, { name: 'Viaggi', cards: 3 }] }
  ];
  function DashboardHome(p) {
    var products = p.products || SAMPLE_PRODUCTS;
    var folders = p.folders || SAMPLE_FOLDERS;
    var first = String(p.user || 'Luciano').split(' ')[0];
    return h('div', { className: 'zr-home' },
      h('div', { className: 'zr-home-hero' },
        h('div', null,
          h('h1', { className: 'zr-home-title' }, (p.greeting || 'Buongiorno') + ', ' + first),
          h('p', { className: 'zr-home-sub' }, p.subtitle || 'Tutti i tuoi strumenti Zeiras in un solo posto.')),
        h(Button, { icon: 'plus', onClick: p.onNewBoard }, 'Nuova board')),
      h('section', { className: 'zr-home-section' },
        h('h2', { className: 'zr-home-h2' }, 'I tuoi prodotti'),
        h('div', { className: 'zr-grid-3' }, products.map(function (x) {
          return h(ProductTile, Object.assign({ key: x.id || x.name }, x, { onOpen: p.onOpenProduct ? function () { p.onOpenProduct(x); } : undefined }));
        }))),
      h('section', { className: 'zr-home-section' },
        h('div', { className: 'zr-home-row' },
          h('h2', { className: 'zr-home-h2' }, 'Aree recenti'),
          h(Button, { variant: 'ghost', size: 'sm', icon: 'folder' }, 'Tutte le aree')),
        h('div', { className: 'zr-grid-2' }, folders.map(function (f) { return h(ProjectFolder, Object.assign({ key: f.name }, f)); }))));
  }

  /* =====================  HOMEPAGE (sito pubblico)  ===================== */
  var SITE_NAV = [
    { label: 'Prodotti', href: '#prodotti' },
    { label: 'Settori', href: '#settori' },
    { label: 'Come funziona', href: '#come-funziona' },
    { label: 'Prezzi', href: '#prezzi' },
    { label: 'FAQ', href: '#faq' }
  ];

  var SITE_HEADER_LABELS = { login: 'Accedi', signup: 'Inizia gratis', openMenu: 'Apri menu', closeMenu: 'Chiudi menu', nav: 'Sito', home: 'Zeiras, pagina iniziale', language: 'Lingua' };
  function SiteHeader(p) {
    var nav = p.nav || SITE_NAV;
    var L = Object.assign({}, SITE_HEADER_LABELS, p.labels || {});
    var op = useState(false), open = op[0], setOpen = op[1];
    return h('header', { className: cx('zr-site-head', open && 'is-open') },
      h('div', { className: 'zr-site-wrap zr-site-head-row' },
        h('a', { href: p.homeHref || '#', className: 'zr-site-logo', 'aria-label': L.home }, h(Logo, { size: 26 })),
        h('nav', { className: 'zr-site-nav', 'aria-label': L.nav },
          nav.map(function (n) { return h('a', { key: n.label, href: n.href, onClick: function () { setOpen(false); } }, n.label); })),
        h('div', { className: 'zr-site-cta' },
          p.languages && p.languages.length ? h(LanguageSwitch, { languages: p.languages, variant: 'compact', label: L.language }) : null,
          h('a', { href: p.loginHref || '#', className: 'zr-btn zr-btn-ghost zr-btn-md' }, L.login),
          h('a', { href: p.signupHref || '#', className: 'zr-btn zr-btn-primary zr-btn-md' }, L.signup)),
        h('button', { type: 'button', className: 'zr-btn zr-btn-ghost zr-btn-md zr-btn-icon zr-site-burger', 'aria-label': open ? L.closeMenu : L.openMenu, 'aria-expanded': open, onClick: function () { setOpen(!open); } },
          h(Icon, { name: open ? 'close' : 'menu', size: 20 }))));
  }

  /* ---------- LanguageSwitch: lingue del sito pubblico (link con hreflang) ---------- */
  function LanguageSwitch(p) {
    var langs = p.languages || [
      { code: 'it', label: 'Italiano', href: '/it/', current: true },
      { code: 'es', label: 'Español', href: '/es/' },
      { code: 'en', label: 'English', href: '/en/' }
    ];
    var compact = p.variant === 'compact';
    return h('nav', { className: cx('zr-lang', compact && 'is-compact', p.className), 'aria-label': p.label || 'Lingua' },
      compact ? h(Icon, { name: 'globe', size: 16 }) : null,
      h('ul', null, langs.map(function (l) {
        return h('li', { key: l.code },
          h('a', { href: l.href || '#', hrefLang: l.code, lang: l.code, className: l.current ? 'is-current' : undefined,
            'aria-current': l.current ? 'true' : undefined, 'aria-label': compact ? l.label : undefined, title: compact ? l.label : undefined },
            compact ? l.code.toUpperCase() : l.label));
      })));
  }

  /* ---------- Breadcrumb: percorso delle pagine pubbliche ---------- */
  function Breadcrumb(p) {
    /* senza items non c'è percorso: niente voci d'esempio, che una pagina senza percorso suo mostrerebbe come vere (richiesta 116) */
    var items = p.items || [];
    if (!items.length) return null;
    return h('nav', { className: cx('zr-breadcrumb', p.className), 'aria-label': p.label || 'Percorso' },
      h('ol', null, items.map(function (it, i) {
        var last = i === items.length - 1;
        return h('li', { key: i },
          last || !it.href ? h('span', { 'aria-current': last ? 'page' : undefined }, it.label) : h('a', { href: it.href }, it.label),
          last ? null : h(Icon, { name: 'chevron', size: 14 }));
      })));
  }

  /* ---------- SectionNav: l'indice delle sezioni (Impostazioni), link e non schede (richiesta 432) ---------- */
  function SectionNav(p) {
    var gid = useId('secnav');
    var groups = (p.groups && p.groups.length ? p.groups : p.items && p.items.length ? [{ items: p.items }] : []).filter(function (g) { return g && g.items && g.items.length; });
    /* la voce aperta è una sola: la prima che corrisponde, anche se l'app ripete lo stesso id in due gruppi */
    var cur = null;
    if (p.current != null) groups.some(function (g) { return g.items.some(function (it) { if (String(it.id) === String(p.current)) { cur = it; return true; } return false; }); });
    if (!groups.length) return null;
    function semplice(e) { return !e.button && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey; }
    function spa(e) { var a = e.currentTarget; return !!(p.navigate && !e.defaultPrevented && semplice(e) && a.protocol === location.protocol && a.host === location.host); }
    function go(it, on, e) {
      if (on && !p.subpage && semplice(e)) { e.preventDefault(); return; } /* la pagina già aperta non si rivisita col clic semplice: si perderebbe un modulo non salvato; Ctrl, Maiusc e gli altri restano al browser */
      if (p.onNavigate) p.onNavigate(it, e);
      if (spa(e)) { e.preventDefault(); p.navigate(e.currentTarget.href); } /* l'indirizzo assoluto, come l'AppShell */
    }
    return h('nav', { className: cx('zr-secnav', p.className), 'aria-label': p.label },
      groups.map(function (g, gi) {
        var lid = g.label ? gid + '-' + gi : undefined;
        return h('div', { key: g.id || gi, className: 'zr-secnav-group' },
          g.label ? h('p', { id: lid, className: 'zr-secnav-label' }, g.label) : null,
          h('ul', { className: 'zr-secnav-list', 'aria-labelledby': lid },
            g.items.map(function (it) {
              var on = it === cur;
              return h('li', { key: it.id },
                h('a', { href: it.href, className: cx('zr-secnav-item', on && 'is-current'), 'aria-current': on ? (p.subpage ? 'true' : 'page') : undefined, onClick: function (e) { go(it, on, e); } }, it.label));
            })),
          g.note ? h('div', { className: 'zr-secnav-note' }, g.note) : null); /* un div: la nota può portare un paragrafo o un link */
      }));
  }

  /* ---------- SettingsLayout: la pagina «Impostazioni» di ogni modulo, l'indice a sinistra e le sezioni a destra (richiesta 510) ---------- */
  function SettingsLayout(p) {
    /* nav: le prop di SectionNav, o un elemento già fatto dall'app; children: le sezioni, di norma SectionCard */
    var nav = p.nav ? (React.isValidElement(p.nav) ? p.nav : h(SectionNav, p.nav)) : null;
    return h('div', { className: cx('zr-settings', p.className) },
      h('div', { className: cx('zr-settings-grid', !nav && 'is-solo') },
        nav ? h('div', { className: 'zr-settings-index' }, nav) : null,
        h('div', { className: 'zr-settings-sections' }, p.children)));
  }

  var HERO_PREVIEW = { title: 'Lancio corso · Board', lanes: [
    { title: 'Da fare', cards: [{ title: 'Definire gli obiettivi', labels: [{ text: 'Strategia', tone: 'plum' }], due: '3 ott', assignees: ['Luciano Castro'] }, { title: 'Raccogliere testimonianze', labels: [{ text: 'Marketing', tone: 'sky' }], comments: 2 }] },
    { title: 'In corso', cards: [{ title: 'Scaletta del modulo 2', cover: 'citrus', labels: [{ text: 'Contenuti', tone: 'citrus' }], checklist: { done: 3, total: 5 }, assignees: ['Giulia Bianchi', 'Marco Neri'] }] },
    { title: 'Fatto', cards: [{ title: 'Titolo del corso', checklist: { done: 2, total: 2 } }] }
  ] };
  function HeroPreview(p) {
    var pv = p.preview || HERO_PREVIEW;
    return h('div', { className: 'zr-hero-shot', 'aria-hidden': true },
      h('div', { className: 'zr-hero-shot-bar' }, h('i'), h('i'), h('i'), h('span', null, pv.title)),
      h('div', { className: 'zr-hero-shot-lanes' },
        (pv.lanes || []).map(function (ln, i) {
          return h('div', { key: i, className: 'zr-hero-lane' }, h('div', { className: 'zr-hero-lane-t' }, ln.title),
            (ln.cards || []).map(function (c, j) { return h(KanbanCard, Object.assign({ key: j, tabIndex: -1 }, c)); }));
        })));
  }

  function Hero(p) {
    return h('section', { className: 'zr-hero' },
      h('div', { className: 'zr-site-wrap zr-hero-grid' },
        h('div', { className: 'zr-hero-copy' },
          h('span', { className: 'zr-hero-kicker' }, p.kicker || 'Gratis, senza limiti per i progetti personali'),
          h('h1', { className: 'zr-hero-title' }, p.title || 'Tutto il tuo lavoro, in un posto.'),
          h('p', { className: 'zr-hero-sub' }, p.subtitle || 'Project management, CRM, report, automazioni e contenuti AI in un’unica suite semplice. Inizia con le board Kanban: pronte in un minuto.'),
          h('div', { className: 'zr-hero-actions' },
            h('a', { href: p.signupHref || '#', className: 'zr-btn zr-btn-primary zr-btn-lg' }, p.cta || 'Crea il tuo spazio gratis', h(Icon, { name: 'arrow', size: 18 })),
            h('a', { href: p.secondaryHref || '#come-funziona', className: 'zr-btn zr-btn-secondary zr-btn-lg' }, p.secondaryCta || 'Come funziona')),
          h('p', { className: 'zr-hero-note' }, p.note || 'Nessuna carta di credito · Nessun limite di board')),
        p.visual || h(HeroPreview, { preview: p.preview })));
  }

  function SectionHeading(p) {
    return h('div', { className: cx('zr-sec-head', p.align === 'center' && 'is-center', p.level === 1 && 'is-page') },
      p.overline ? h('span', { className: 'zr-overline' }, p.overline) : null,
      h(p.level === 1 ? 'h1' : 'h2', { className: 'zr-sec-title' }, p.title),
      p.subtitle ? h('p', { className: 'zr-sec-sub' }, p.subtitle) : null);
  }

  function StepList(p) {
    var steps = p.steps || [
      { title: 'Iscriviti', text: 'Email o Google, nessuna carta. Il tuo spazio di lavoro è pronto subito.', icon: 'users' },
      { title: 'Crea un\'area', text: 'Una per progetto o ambito: lavoro, clienti, casa, studio.', icon: 'folder' },
      { title: 'Organizza la board', text: 'Liste, schede, scadenze e persone. Trascina e il lavoro avanza.', icon: 'board' }
    ];
    return h('ol', { className: 'zr-steps' + (p.variant === 'app' ? ' is-app' : '') }, steps.map(function (s, i) {
      return h('li', { key: i, className: 'zr-step' },
        h('span', { className: 'zr-step-n' }, String(i + 1)),
        h('h3', null, s.title),
        h('p', null, s.text));
    }));
  }

  function AudienceGrid(p) {
    var items = p.items || [
      { title: 'Progetti personali', text: 'Casa, viaggi, studio: gratis e senza limiti.' },
      { title: 'Freelance', text: 'Clienti, consegne e scadenze sotto controllo.' },
      { title: 'Formazione', text: 'Corsi, docenti e calendari di lancio.' },
      { title: 'Agenzie', text: 'Una board per cliente, tutte in un\'area.' },
      { title: 'Associazioni', text: 'Volontari ed eventi coordinati senza fatica.' },
      { title: 'Studi professionali', text: 'Pratiche e adempimenti visibili a tutto lo studio.' }
    ];
    return h('ul', { className: 'zr-audience' }, items.map(function (a, i) {
      return h('li', { key: i }, h('h3', null, a.title), h('p', null, a.text));
    }));
  }

  var PRICING_LABELS = { soon: 'In arrivo', soonCta: 'In arrivo', cta: 'Inizia gratis' };
  /* ---------- SectorGrid: le verticalizzazioni, ognuna con la sua pagina ---------- */
  var SAMPLE_SECTORS = [
    { title: 'Palestre e personal trainer', text: 'Dalla prova all’iscrizione, ingressi scalati con un tocco, certificati e rinnovi.', icon: 'target', tone: 'pine', tags: ['Iscritti', 'Abbonamenti', 'Check-in'], href: '#palestre' },
    { title: 'Architetti, geometri e ingegneri', text: 'Richieste, incarichi a fasi legati all’immobile e pratiche con i loro termini.', icon: 'building', tone: 'sky', tags: ['Incarichi', 'Immobili', 'Pratiche'], href: '#tecnici' },
    { title: 'Liberi professionisti', text: 'Primo colloquio, incarichi o percorsi, sedute e ore scalate da pacchetti.', icon: 'user', tone: 'citrus', tags: ['Clienti', 'Sedute', 'Scadenze'], href: '#professionisti' },
    { title: 'Agenzie digitali', text: 'Lead, brief e proposte, contratti con ore a consumo e asset dei clienti.', icon: 'megaphone', tone: 'plum', tags: ['Proposte', 'Contratti', 'Rinnovi'], href: '#agenzie' },
    { title: 'PMI di servizi', text: 'Sopralluoghi, offerte, contratti con canone, interventi e rapportini.', icon: 'settings', tone: 'pine', tags: ['Offerte', 'Interventi', 'Impianti'], href: '#pmi' },
    { title: 'Scuole di formazione', text: 'Candidature, iscrizioni a edizioni con posti e rate, presenze e attestati.', icon: 'checklist', tone: 'sky', tags: ['Corsisti', 'Edizioni', 'Attestati'], href: '#formazione' }
  ];
  function SectorGrid(p) {
    var items = p.items || SAMPLE_SECTORS;
    return h('ul', { className: 'zr-sectors' }, items.map(function (x, i) {
      var inner = [
        h('span', { key: 'i', className: cx('zr-iconbox', 'zr-label-' + (x.tone || 'pine')) }, h(Icon, { name: x.icon || 'grid', size: 22 })),
        h('h3', { key: 't' }, x.title),
        x.text ? h('p', { key: 'x' }, x.text) : null,
        x.tags && x.tags.length ? h('div', { key: 'g', className: 'zr-sector-tags' }, x.tags.map(function (t) { return h(Label, { key: t, tone: 'neutral' }, t); })) : null,
        x.href ? h('span', { key: 'c', className: 'zr-tile-go' }, x.cta || p.cta || 'Scopri', h(Icon, { name: 'arrow', size: 16 })) : null
      ];
      return h('li', { key: x.href || i }, x.href ? h('a', { className: 'zr-sector', href: x.href }, inner) : h('div', { className: 'zr-sector' }, inner));
    }));
  }

  function PricingCard(p) {
    var L = Object.assign({}, PRICING_LABELS, p.labels || {});
    var soon = p.status === 'soon';
    return h('article', { className: cx('zr-price', p.featured && 'is-featured', soon && 'is-soon') },
      h('header', null,
        h('div', { className: 'zr-price-top' }, h('h3', null, p.name), soon ? h(Label, null, L.soon) : (p.badge ? h(Label, { tone: 'pine' }, p.badge) : null)),
        h('p', { className: 'zr-price-desc' }, p.description)),
      h('div', { className: 'zr-price-amount' }, h('strong', null, p.price), p.period ? h('span', null, p.period) : null),
      h('ul', { className: 'zr-price-list' }, (p.features || []).map(function (f, i) {
        return h('li', { key: i }, h(Icon, { name: 'checklist', size: 16 }), h('span', null, f));
      })),
      soon ? h('button', { type: 'button', className: 'zr-btn zr-btn-secondary zr-btn-md', disabled: true }, p.cta || L.soonCta)
        : h('a', { href: p.href || '#', className: cx('zr-btn', 'zr-btn-md', p.featured ? 'zr-btn-primary' : 'zr-btn-secondary') }, p.cta || L.cta));
  }

  function FAQ(p) {
    var items = p.items || [
      { q: 'Qual è il trucco?', a: 'Nessuno. Per i progetti personali Zeiras è gratis per sempre, senza limiti di board, liste o schede.' },
      { q: 'Serve una carta di credito per iscriversi?', a: 'No. Basta un indirizzo email o un account Google.' },
      { q: 'Quali prodotti sono disponibili oggi?', a: 'Board, con board Kanban e Gantt. CRM, Report, Automazioni e Contenuti AI sono in arrivo e si attiveranno nello stesso spazio di lavoro.' },
      { q: 'Posso invitare altre persone?', a: 'Sì, puoi condividere una board con chi vuoi e assegnare le schede ai membri.' },
      { q: 'Posso usarlo per la mia azienda?', a: 'Zeiras nasce per essere adattato a settori diversi. Scrivici per conoscere le versioni dedicate.' }
    ];
    return h('div', { className: 'zr-faq' }, items.map(function (it, i) {
      return h('details', { key: i, className: 'zr-faq-item', open: i === 0 ? true : undefined },
        h('summary', null, h('span', null, it.q), h(Icon, { name: 'plus', size: 18 })),
        h('p', null, it.a));
    }));
  }

  function CtaBand(p) {
    return h('section', { className: 'zr-cta-band' },
      h('div', { className: 'zr-site-wrap zr-cta-inner' },
        h('div', null,
          h('h2', null, p.title || 'Inizia oggi. È gratis.'),
          h('p', null, p.subtitle || 'Crea il tuo spazio in un minuto e porta ordine nei tuoi progetti.')),
        h('a', { href: p.href || '#', className: 'zr-btn zr-btn-lg zr-btn-onpine' }, p.cta || 'Crea il tuo spazio gratis', h(Icon, { name: 'arrow', size: 18 }))));
  }

  var PUBLISHER = {
    name: 'Castro & Partners', legalForm: 'S.r.l.', address: 'Via Margaritone 30, 52100 Arezzo (AR), Italia', vat: '02453920510', taxCode: null, registry: 'Arezzo-Siena',
    capital: '40.000 €', pec: 'castroandpartners@pec.it', email: 'contatti@castroandpartners.com', phone: '+39 0575 146 0000'
  };
  var SITE_FOOTER_LABELS = { tagline: 'La suite semplice e gratuita per organizzare il tuo lavoro.', by: 'Sviluppato da', registeredOffice: 'Sede legale', vat: 'P. IVA', vatTax: 'P. IVA e C.F.', taxCode: 'C.F.', rea: 'REA', registry: 'Registro delle Imprese', registryNo: 'n.', capital: 'Capitale sociale', paidUp: 'i.v.', pec: 'PEC', email: 'Email', phone: 'Tel.', rights: 'Tutti i diritti riservati.', legalNav: 'Informazioni legali', missing: 'Dato da inserire', language: 'Lingua', soon: 'In arrivo' };
  function SiteFooter(p) {
    var L = Object.assign({}, SITE_FOOTER_LABELS, p.labels || {});
    var co = Object.assign({}, PUBLISHER, p.company || {});
    /* l'ufficio del Registro delle Imprese col numero d'iscrizione, che per una società è il C.F. (art. 2250 c.c., richiesta 218): un titolare con la sua P. IVA non eredita l'ufficio di Zeiras */
    var registry = p.company && 'vat' in p.company && p.company.vat !== PUBLISHER.vat && !p.company.registry ? null : co.registry, regNo = co.registryNumber || co.taxCode || co.vat;
    var cols = p.columns || [
      { title: 'Moduli', links: ['Board', 'CRM', 'Bookings', 'Finanze', 'Prezzi'] },
      { title: 'Risorse', links: ['Guida introduttiva', 'Modelli di board', 'Novità', 'Stato del servizio'] },
      { title: 'Azienda', links: ['Chi siamo', 'Contatti', 'Lavora con noi', 'Stampa'] }
    ];
    var legalLinks = p.legalLinks || [
      { label: 'Privacy policy', href: '#privacy' }, { label: 'Cookie policy', href: '#cookie' },
      { label: 'Preferenze cookie', onClick: p.onCookiePreferences }, { label: 'Termini di servizio', href: '#termini' },
      { label: 'Note legali', href: '#note-legali' }, { label: 'Accessibilità', href: '#accessibilita' }
    ];
    function val(v, label) { return v ? v : h('span', { className: 'zr-foot-missing', title: L.missing }, '[' + label + ']'); }
    var fullName = co.legalForm ? co.name + ' ' + co.legalForm : co.name;
    var items = [
      [L.registeredOffice, val(co.address, 'indirizzo sede legale')],
      [co.taxCode ? L.vat : L.vatTax, val(co.vat, 'partita IVA')],
      [L.taxCode, co.taxCode || null],
      [L.rea, co.rea || null], /* il n. REA solo se il titolare lo passa: nei dati di Zeiras non c'è, e non ha segnaposto */
      [L.capital, co.capital ? co.capital + ' ' + L.paidUp : val(null, 'capitale sociale i.v.')],
      [L.registry, registry && regNo ? registry + ' ' + L.registryNo + ' ' + regNo : null], /* senza ufficio o senza numero la riga non c'è */
      [L.pec, co.pec ? h('a', { href: 'mailto:' + co.pec }, co.pec) : val(null, 'indirizzo PEC')],
      [L.email, co.email ? h('a', { href: 'mailto:' + co.email }, co.email) : null],
      [L.phone, co.phone || null]
    ].filter(function (x) { return x[1] != null; });
    return h('footer', { className: 'zr-site-foot' },
      h('div', { className: 'zr-site-wrap zr-foot-grid', style: { '--foot-cols': cols.length } },
        h('div', { className: 'zr-foot-brand' },
          h(Logo, { size: 24 }),
          h('p', null, p.tagline || L.tagline),
          h('p', { className: 'zr-foot-by' }, L.by + ' ', h('strong', null, co.name)),
          p.languages && p.languages.length ? h(LanguageSwitch, { languages: p.languages, label: L.language }) : null),
        cols.map(function (c) {
          return h('nav', { key: c.title, className: 'zr-foot-col', 'aria-label': c.title },
            h('h3', null, c.title),
            c.links.map(function (l) {
              var t = typeof l === 'string' ? l : l.label;
              /* Pagina non ancora pubblicata: testo senza link, con «In arrivo» (labels.soon) */
              if (l && typeof l === 'object' && !l.href) return h('span', { key: t, className: 'zr-foot-nolink' }, t, l.soon ? h('span', { className: 'zr-foot-soon' }, L.soon) : null);
              return h('a', { key: t, href: (l && l.href) || '#' }, t);
            }));
        })),
      h('div', { className: 'zr-site-wrap zr-foot-company' },
        h('p', { className: 'zr-foot-company-line' },
          h('strong', null, fullName),
          items.map(function (x) { return h('span', { key: x[0] }, x[0] + ': ', x[1]); }))),
      h('div', { className: 'zr-site-wrap zr-foot-legal' },
        h('span', null, p.legal || '© ' + new Date().getFullYear() + ' ' + fullName + (/\.$/.test(fullName) ? '' : '.') + ' ' + L.rights),
        h('nav', { className: 'zr-foot-legal-links', 'aria-label': L.legalNav },
          legalLinks.map(function (l) {
            if (l.href) return h('a', { key: l.label, href: l.href }, l.label);
            if (l.onClick) return h('button', { key: l.label, type: 'button', onClick: l.onClick }, l.label);
            return h('span', { key: l.label, className: 'zr-foot-nolink' }, l.label, l.soon ? h('span', { className: 'zr-foot-soon' }, L.soon) : null);
          }))));
  }

  function LandingPage(p) {
    var products = p.products || [
      { id: 'pm', name: 'Board', icon: 'board', tone: 'pine', description: 'Board Kanban e Gantt: ogni attività ha un responsabile e una scadenza.' },
      { id: 'crm', name: 'CRM', icon: 'users', tone: 'sky', description: 'Ogni cliente e ogni trattativa con il passo successivo.' },
      { id: 'bookings', name: 'Bookings', icon: 'calendar', tone: 'sky', description: 'I clienti prenotano da soli: slot, posti, conferme e promemoria.' },
      { id: 'reports', name: 'Report', icon: 'chart', tone: 'citrus', description: 'I numeri che contano, aggiornati da soli.' },
      { id: 'automations', name: 'Automazioni', icon: 'bolt', tone: 'plum', description: 'Promemoria, email e passaggi ripetitivi partono da soli.' },
      { id: 'content', name: 'Contenuti', icon: 'sparkle', tone: 'coral', description: 'Post, email e testi scritti con l’AI nel tuo stile.' },
      { id: 'cashflow', name: 'Flusso di cassa', icon: 'euro', tone: 'citrus', description: 'Entrate, uscite e previsioni di cassa.' },
      { id: 'marketing', name: 'Marketing', icon: 'megaphone', tone: 'plum', description: 'Campagne, liste e risultati in un posto.' },
      { id: 'collaboration', name: 'Area di collaborazione', icon: 'message', tone: 'sky', description: 'File, messaggi e approvazioni con clienti e collaboratori.' },
      { id: 'integrations', name: 'Integrazioni', icon: 'link', tone: 'pine', description: 'Collega Zeiras alle tue app con Zapier e Make.' }
    ];
    var plans = p.plans || [
      { name: 'Personale', badge: 'Per sempre', featured: true, price: '0 €', period: '/ mese', description: 'Per te e i tuoi progetti. Nessuna scadenza.', features: ['Tutti i 10 prodotti', 'Board, liste e schede illimitate', 'Il modello del tuo settore incluso'], cta: 'Crea il tuo spazio gratis' },
      { name: 'Business', badge: 'A pagamento', price: 'Su misura', description: 'Il piano a pagamento per aziende, studi, scuole e palestre che lavorano insieme.', features: ['Le stesse board, modificate insieme', 'Workspace del team, ruoli e permessi', 'Supporto dedicato e avvio guidato'], cta: 'Contattaci', href: '#contatti' }
    ];
    return h('div', { className: 'zr-site' },
      h(SiteHeader, { signupHref: p.signupHref, loginHref: p.loginHref }),
      h('main', null,
        h(Hero, { signupHref: p.signupHref }),
        h('section', { id: 'prodotti', className: 'zr-sec' }, h('div', { className: 'zr-site-wrap' },
          h(SectionHeading, { overline: 'La suite', title: '10 strumenti. Un solo accesso. Zero euro.', subtitle: 'Tutto quello che ti serve per vendere, organizzare e incassare, già collegato.' }),
          h('div', { className: 'zr-grid-3', style: { gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' } }, products.map(function (x) { return h(ProductTile, Object.assign({ key: x.id, cta: 'Prova gratis' }, x, { href: x.status === 'soon' ? undefined : (p.signupHref || '#') })); })))),
        h('section', { id: 'come-funziona', className: 'zr-sec zr-sec-alt' }, h('div', { className: 'zr-site-wrap' },
          h(SectionHeading, { overline: 'Come funziona', title: 'Operativo in tre passi' }),
          h(StepList, null))),
        h('section', { id: 'prezzi', className: 'zr-sec' }, h('div', { className: 'zr-site-wrap' },
          h(SectionHeading, { overline: 'Prezzi', title: '0 €. Per sempre.', subtitle: 'Non è una prova: per i tuoi progetti Zeiras resta gratis. Paghi solo la versione Business, per lavorare in team.', align: 'center' }),
          h('div', { className: 'zr-prices' }, plans.map(function (x) { return h(PricingCard, Object.assign({ key: x.name, href: x.href || p.signupHref }, x)); })))),
        h('section', { id: 'faq', className: 'zr-sec zr-sec-alt' }, h('div', { className: 'zr-site-wrap zr-faq-wrap' },
          h(SectionHeading, { overline: 'Domande frequenti', title: 'Le risposte prima delle domande' }),
          h(FAQ, null))),
        h(CtaBand, { href: p.signupHref })),
      h(SiteFooter, null));
  }

  /* =====================  SAAS KIT  ===================== */
  var useEffect = React.useEffect;
  var NF = new Intl.NumberFormat('it-IT');
  var EUR = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' }); /* il punto delle migliaia anche a quattro cifre, «1.200 €» (richiesta 594) */
  function fmtNum(v) { return NF.format(v); }
  function fmtEur(v) { return EUR.format(v); }
  function fmtIntero(v, lang) { try { return new Intl.NumberFormat(lang || 'it', { useGrouping: 'always' }).format(v); } catch (e) { return fmtNum(v); } } /* il punto delle migliaia anche a quattro cifre, nella lingua dell'app (richiesta 682) */
  var MONEY = {};
  function fmtMoney(v, cur) { if (!cur || cur === 'EUR') return EUR.format(v); try { if (!MONEY[cur]) MONEY[cur] = new Intl.NumberFormat('it-IT', { style: 'currency', currency: cur, maximumFractionDigits: 0, useGrouping: 'always' }); return MONEY[cur].format(v); } catch (e) { return EUR.format(v); } }
  var uid = 0; function useId(prefix) { var r = useRef(null); if (!r.current) { uid += 1; r.current = (prefix || 'zr') + '-' + uid; } return r.current; }

  /* ---------- Form ---------- */
  /* sotto il campo: aiuto o errore e, da `from` in su, il conto dei caratteri (Field e RichTextField) */
  function fieldFoot(cnt, n, cid, msg) {
    return h('div', { className: 'zr-field-foot' }, msg,
        cid ? h('span', { id: cid, className: cx('zr-field-count', n === cnt.max && 'is-full', n > cnt.max && 'is-over') }, cnt.text ? tpl(cnt.text, { n: cnt.format ? cnt.format(n) : n, max: cnt.format ? cnt.format(cnt.max) : cnt.max }) : n + '/' + cnt.max) : null,
        h('span', { className: 'zr-visually-hidden', 'aria-live': 'polite' }, n >= cnt.max ? (cnt.full || 'Limite raggiunto: {max} caratteri').replace('{max}', function () { return cnt.max; }) : ''));
  }
  function Field(p) {
    var gid = useId('fld'), id = p.id || gid; /* l'id di chi lo usa va sul controllo e sull'etichetta insieme */
    var as = p.as || (p.options ? 'select' : 'input');
    var rest = omit(p, ['id', 'label', 'hint', 'error', 'as', 'options', 'className', 'icon', 'children', 'required', 'counter', 'aria-describedby']);
    var desc = p.error || p.hint ? id + '-d' : undefined;
    /* counter: quanti caratteri (per code point, come il server) su quanti, da una soglia in su; al limite lo si annuncia (richiesta 55) */
    var cnt = p.counter && p.counter.max ? p.counter : null;
    var cs = useState(function () { return String(p.value != null ? p.value : p.defaultValue != null ? p.defaultValue : ''); });
    var n = cnt ? Array.from(p.value != null ? String(p.value) : cs[0]).length : 0;
    var cid = cnt && n >= (cnt.from || 0) ? id + '-c' : undefined;
    if (cnt) { rest.onChange = function (e) { cs[1](e.target.value); if (p.onChange) p.onChange(e); }; desc = cx(desc, cid) || undefined; }
    /* non controllato: form.reset() cambia il valore senza onChange, e il contatore lo rilegge dal campo */
    useEffect(function () { var el = cnt && p.value == null && document.getElementById(id), f = el && el.form; if (!f) return; function back() { setTimeout(function () { cs[1](el.value); }, 0); } f.addEventListener('reset', back); return function () { f.removeEventListener('reset', back); }; }, [!!cnt, p.value == null]);
    var control;
    if (p.children) control = p.children;
    else if (as === 'select') control = h('div', { className: 'zr-select' }, h('select', Object.assign({ id: id, 'aria-describedby': describedBy(desc, p), 'aria-invalid': !!p.error || undefined, required: p.required }, rest),
      p.options.map(function (o) { var v = typeof o === 'string' ? o : o.value; return h('option', { key: v, value: v }, typeof o === 'string' ? o : o.label); })), h(Icon, { name: 'chevronDown', size: 16 }));
    else if (as === 'textarea') control = h('textarea', Object.assign({ id: id, rows: 4, 'aria-describedby': describedBy(desc, p), 'aria-invalid': !!p.error || undefined, required: p.required }, rest));
    else control = h('div', { className: cx('zr-input', p.icon && 'has-icon') }, p.icon ? h(Icon, { name: p.icon, size: 16 }) : null,
      h('input', Object.assign({ id: id, type: 'text', 'aria-describedby': describedBy(desc, p), 'aria-invalid': !!p.error || undefined, required: p.required }, rest)));
    var mid = p.error || p.hint ? id + '-d' : undefined;
    var msg = p.error ? h('p', { id: mid, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
      : p.hint ? h('p', { id: mid, className: 'zr-field-msg' }, p.hint) : null;
    return h('div', { className: cx('zr-field', p.error && 'is-error', p.className) },
      p.label ? h('label', { htmlFor: id, className: 'zr-field-label' }, p.label, p.required ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      control,
      cnt ? fieldFoot(cnt, n, cid, msg) : msg);
  }

  /* ---------- MentionField: scegliere un cliente del CRM scrivendo @nome ---------- */
  /* ---------- AddressField: indirizzo con autocompletamento (Google Places) ---------- */
  var ADDRESS_LABELS = { results: 'Suggerimenti', empty: 'Nessun suggerimento: puoi salvare il testo com’è', hint: 'Scrivi una città o un indirizzo completo', attribution: 'Suggerimenti di Google', city: 'Città', address: 'Indirizzo', freeText: 'Testo libero, non verificato', clear: 'Cancella l’indirizzo', placeholder: 'Es. Arezzo oppure Via Roma 4, Arezzo' };
  /* ---------- BotCheck: la verifica anti-bot delle pagine pubbliche (richiesta 499) ---------- */
  /* quattro stati (idle, checking, passed, failed) e un'alternativa in testo; la verifica la fa il modulo, sul suo server: onCheck() e onAnswer(testo) rendono una promessa con true o false.
     Il componente non conosce la risposta giusta e non scrive cookie */
  var BOTCHECK_LABELS = { group: 'Verifica anti-bot', check: 'Non sono un robot', checking: 'Verifica in corso…', passed: 'Verifica completata', failed: 'Verifica non riuscita: riprova',
    note: 'Verifica anti-bot · nessun cookie di tracciamento', alternative: 'Preferisco rispondere a una domanda', verify: 'Verifica', wrong: 'La risposta non è giusta. Riprova.', registered: 'Risposta registrata' };
  var BOTCHECK_TEXTS = { it: BOTCHECK_LABELS,
    en: { group: 'Bot check', check: 'I am not a robot', checking: 'Checking…', passed: 'Check complete', failed: 'Check failed: try again',
      note: 'Bot check · no tracking cookies', alternative: 'I would rather answer a question', verify: 'Check', wrong: 'That answer is not right. Try again.', registered: 'Answer recorded' },
    es: { group: 'Verificación anti-bot', check: 'No soy un robot', checking: 'Verificando…', passed: 'Verificación completada', failed: 'La verificación no se ha completado: inténtalo de nuevo',
      note: 'Verificación anti-bot · sin cookies de seguimiento', alternative: 'Prefiero responder a una pregunta', verify: 'Verificar', wrong: 'La respuesta no es correcta. Inténtalo de nuevo.', registered: 'Respuesta registrada' } };
  function BotCheck(p) {
    var L = useCompLabels(BOTCHECK_TEXTS, p.labels, 'BotCheck');
    var ctrl = p.value !== undefined, own = useState(false), ok = ctrl ? !!p.value : own[0];
    var ps = useState(ok ? 'passed' : 'idle'), phase = ps[0], setPhase = ps[1];
    var vs = useState('check'), via = vs[0];           /* da dove viene l'ultima verifica: il pulsante o la risposta scritta */
    var os = useState(false), open = os[0];             /* l'alternativa in testo aperta */
    var as = useState(''), answer = as[0];
    var rs = useState(false), reg = rs[0];            /* onAnswer ha risposto 'registered': la risposta è presa, la verifica la fa il modulo all'invio (richiesta 503) */
    var ws = useState(false), wrong = ws[0];          /* la risposta scritta è sbagliata: il testo si legge al render, nella lingua di adesso */
    var busy = useRef(false), alive = useRef(true), moved = useRef(false), btn = useRef(null), box = useRef(null), fin = useRef(null), wid = useId('bot');
    var solo = !p.onCheck && !!(p.question && p.onAnswer); /* senza onCheck solo la domanda, aperta, senza il pulsante (richiesta 500) */
    var pv = useState(solo); if (pv[0] !== solo) { pv[1](solo); if (pv[0] && !open && (answer || box.current && box.current.contains(document.activeElement))) os[1](true); } /* onCheck che arriva mentre si scrive: la domanda resta aperta, col testo e col fuoco */
    useEffect(function () { alive.current = true; return function () { alive.current = false; }; }, []);
    useEffect(function () { if (ok) setPhase('passed'); else { setPhase(function (f) { return f === 'passed' ? 'idle' : f; }); as[1](''); ws[1](false); rs[1](false); } }, [ok]); /* il modulo che rimette value a false (un invio rifiutato) ricomincia da capo, senza la risposta di prima */
    useEffect(function () { var i = open && box.current && box.current.querySelector('.zr-botcheck-q input'); if (i) i.focus(); }, [open]); /* il link sparisce: il fuoco va al campo che lo sostituisce */
    function done(v, how) {
      busy.current = false; if (!alive.current) return;
      var inside = box.current && box.current.contains(document.activeElement);
      if (v === true || (v === 'registered' && how === 'answer')) { /* 'registered' solo da onAnswer: onCheck resta true o false */
        moved.current = how === 'answer' && inside && (!!btn.current || solo); /* prima di ogni setState: con una radice di React 18 senza raggruppamento la regione viva non annuncia */
        setPhase(ctrl ? 'idle' : 'passed'); ws[1](false); rs[1](v === 'registered'); if (!ctrl) own[1](true); if (p.onChange) p.onChange(true); /* controllato: superata quando il modulo lo dice con value */
        if (moved.current && btn.current) btn.current.focus(); /* il campo sparisce: il fuoco va al pulsante, che dice «Verifica completata», e la regione viva tace; senza pulsante alla riga che lo dice */
      } else { setPhase('failed'); if (how === 'answer') ws[1](true); }
    }
    function run(fn, arg, how) {
      if (busy.current || passed || !fn) return; /* un secondo clic in corso non chiama il modulo di nuovo */
      busy.current = true; moved.current = false; vs[1](how); setPhase('checking'); ws[1](false);
      var r; try { r = fn(arg); } catch (e) { r = Promise.reject(e); }
      Promise.resolve(r).then(function (v) { done(v, how); }, function () { done(false, how); });
    }
    var passed = ctrl ? ok : phase === 'passed', state = passed ? 'passed' : phase === 'passed' ? 'idle' : phase,
      checking = state === 'checking', failed = state === 'failed', bfail = failed && via === 'check', done_ = reg ? L.registered : L.passed; /* una risposta sbagliata lo dice sotto il campo, non sul pulsante */
    var shown = !passed && !(checking && via === 'check') && p.question && p.onAnswer, eid = wid + '-e';
    useEffect(function () { if (passed && moved.current && fin.current) fin.current.focus(); }, [passed]);
    if (!p.onCheck && !solo) return p.error && !passed ? h('div', { className: cx('zr-botcheck', 'is-error', p.className), role: 'group', 'aria-label': L.group },
      h('p', { className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)) : null; /* né pulsante né domanda: nessun pulsante che non fa niente */
    return h('div', { ref: box, className: cx('zr-botcheck', (p.error && !passed || failed) && 'is-error', p.className), role: 'group', 'aria-label': L.group, 'data-state': state },
      solo ? (passed ? h('p', { ref: fin, tabIndex: -1, className: 'zr-botcheck-done' },
          h('span', { className: 'zr-botcheck-box is-passed', 'aria-hidden': true }, h(Icon, { name: 'check', size: 16 })), h('span', null, done_)) : null) :
      h('button', { ref: btn, type: 'button', className: 'zr-botcheck-btn', 'aria-pressed': passed, 'aria-busy': checking && via === 'check' || undefined, 'aria-disabled': checking || passed || undefined, 'aria-describedby': p.error && !passed ? eid : undefined,
        onClick: function () { if (!checking && !passed) run(p.onCheck, undefined, 'check'); } },
        h('span', { className: cx('zr-botcheck-box', 'is-' + (failed && !bfail ? 'idle' : state)), 'aria-hidden': true }, passed ? h(Icon, { name: 'check', size: 16 }) : bfail ? h(Icon, { name: 'alert', size: 16 }) : null),
        h('span', null, passed ? done_ : checking && via === 'check' ? L.checking : bfail ? L.failed : L.check)),
      solo ? null : h('p', { className: 'zr-botcheck-note' }, L.note),
      shown ? (open || solo
        ? h('div', { className: 'zr-botcheck-q' },
            h(Field, { label: p.question, value: answer, inputMode: p.inputMode || 'text', autoComplete: 'off', 'aria-invalid': !!wrong || undefined, 'aria-describedby': [wrong && wid, solo && p.error && !passed && eid].filter(Boolean).join(' ') || undefined, readOnly: checking || undefined,
              onChange: function (e) { as[1](e.target.value); ws[1](''); },
              onKeyDown: function (e) { if (e.key === 'Enter') { e.preventDefault(); run(p.onAnswer, answer, 'answer'); } } }), /* Invio verifica la risposta e non invia il form che contiene il campo */
            h(Button, { size: 'sm', variant: 'secondary', busy: checking && via === 'answer', onClick: function () { run(p.onAnswer, answer, 'answer'); } }, L.verify),
            wrong ? h('p', { id: wid, className: 'zr-field-msg is-error zr-botcheck-wrong' }, h(Icon, { name: 'alert', size: 14 }), L.wrong) : null) /* lo annuncia la regione viva, polite */ /* sotto la riga: il pulsante «Verifica» resta accanto al campo */
        : h('button', { type: 'button', className: 'zr-botcheck-alt', onClick: function () { os[1](true); } }, L.alternative)) : null,
      solo ? h('p', { className: 'zr-botcheck-note' }, L.note) : null, /* senza pulsante la nota sta sotto la domanda */
      h('span', { className: 'zr-visually-hidden', 'aria-live': 'polite' }, passed ? (moved.current ? '' : done_) : failed ? (via === 'check' ? L.failed : wrong ? L.wrong : '') : ''),
      p.error && !passed ? h('p', { id: eid, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error) : null);
  }

  var ADDRESS_TEXTS = { it: ADDRESS_LABELS, /* nella lingua dell'app, da LabelsProvider o dalla pagina, come InlineEdit (richiesta 263) */
    en: { results: 'Suggestions', empty: 'No suggestions: you can save the text as it is', hint: 'Type a city or a full address', attribution: 'Suggestions from Google', city: 'City', address: 'Address', freeText: 'Free text, not verified', clear: 'Clear the address', placeholder: 'E.g. London or 10 Downing Street, London' },
    es: { results: 'Sugerencias', empty: 'Ninguna sugerencia: puedes guardar el texto tal como está', hint: 'Escribe una ciudad o una dirección completa', attribution: 'Sugerencias de Google', city: 'Ciudad', address: 'Dirección', freeText: 'Texto libre, no verificado', clear: 'Borrar la dirección', placeholder: 'P. ej. Madrid o Calle Mayor 4, Madrid' } };
  function AddressField(p) {
    var id = useId('adr');
    var L = useCompLabels(ADDRESS_TEXTS, p.labels);
    var ctrl = p.value !== undefined;
    var vs = useState(p.defaultValue || ''), text = ctrl ? (p.value || '') : vs[0];
    var ps = useState(p.defaultPlace || null), place = p.place !== undefined ? p.place : ps[0];
    var os = useState(!!p.defaultOpen), open = p.open !== undefined ? p.open : os[0];
    var as = useState(0), active = as[0];
    var q = text.trim().toLowerCase();
    var list = q.length < (p.minChars || 2) || (place && place.label === text) ? [] : (p.suggestions || []).filter(function (s) {
      if (p.onQuery) return true;
      return [s.main, s.secondary].filter(Boolean).join(' ').toLowerCase().indexOf(q) >= 0;
    }).slice(0, p.maxResults || 4);
    var showList = open && q.length >= (p.minChars || 2) && !(place && place.label === text);
    function setText(t) { if (!ctrl) vs[1](t); if (p.onChange) p.onChange(t); if (p.onQuery) p.onQuery(t); if (p.place === undefined) ps[1](null); if (p.onSelect && place) p.onSelect(null); if (p.open === undefined) os[1](true); as[1](0); }
    function pick(s) {
      var label = [s.main, s.secondary].filter(Boolean).join(', ');
      var pl = Object.assign({}, s, { label: label });
      if (!ctrl) vs[1](label); if (p.onChange) p.onChange(label);
      if (p.place === undefined) ps[1](pl); if (p.onSelect) p.onSelect(pl);
      if (p.open === undefined) os[1](false);
    }
    function close() { if (p.open === undefined) os[1](false); }
    var leave = useCloseAfterPress(showList, close, function () { var a = document.activeElement; return !!a && a.id === id; });
    useEffect(function () { var f = document.activeElement, el = showList && f && f.id === id && document.getElementById(id + '-o' + active); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }, [showList, active]); /* con le frecce il suggerimento attivo resta in vista (richiesta 560) */
    function onKey(e) {
      if (e.key === 'Escape' && showList && p.open === undefined) { e.preventDefault(); e.stopPropagation(); close(); return; } /* Esc chiude l'elenco, anche vuoto, non il dialogo intorno (richiesta 560) */
      if (!showList || !list.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); as[1]((active + 1) % list.length); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); as[1]((active - 1 + list.length) % list.length); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(list[active]); }
    }
    var desc = id + '-d';
    var status = place ? (place.kind === 'citta' ? L.city : L.address) + ' · ' + place.label : (text.trim() && !showList ? L.freeText : '');
    return h('div', { className: cx('zr-field', 'zr-address', p.error && 'is-error', p.className) },
      p.label ? h('label', { htmlFor: id, className: 'zr-field-label' }, p.label, p.required ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      h('div', { className: 'zr-mention-anchor' },
        h('label', { className: 'zr-input has-icon zr-address-box' }, h(Icon, { name: place ? 'checkCircle' : 'search', size: 16 }),
          h('input', { id: id, type: 'text', value: text, placeholder: p.placeholder || L.placeholder, autoComplete: 'off', role: 'combobox',
            'aria-expanded': showList, 'aria-controls': showList ? id + '-l' : undefined, 'aria-autocomplete': 'list', 'aria-describedby': describedBy(desc, p), 'aria-invalid': !!p.error || undefined,
            'aria-activedescendant': showList && list.length ? id + '-o' + active : undefined,
            onChange: function (e) { setText(e.target.value); }, onKeyDown: onKey, onFocus: function () { if (p.open === undefined) os[1](true); },
            onBlur: leave }),
          text ? h('button', { type: 'button', className: 'zr-mention-x', 'aria-label': L.clear, onClick: function () { setText(''); } }, h(Icon, { name: 'close', size: 14 })) : null),
        showList ? h('ul', { id: id + '-l', role: 'listbox', tabIndex: -1, className: 'zr-mention-list zr-address-list', 'aria-label': L.results, onMouseDown: function (e) { e.preventDefault(); } },
          list.map(function (s, i) {
            return h('li', { key: s.id, id: id + '-o' + i, role: 'option', 'aria-selected': i === active, className: cx('zr-mention-opt', i === active && 'is-active'),
              onMouseDown: function (e) { e.preventDefault(); pick(s); }, onMouseMove: function () { if (active !== i) as[1](i); } },
              h('span', { className: 'zr-address-ico', 'aria-hidden': true }, h(Icon, { name: s.kind === 'citta' ? 'globe' : 'home', size: 16 })),
              h('span', { className: 'zr-mention-opt-text' }, h('strong', null, s.main), s.secondary ? h('span', null, s.secondary) : null),
              h(Label, { tone: s.kind === 'citta' ? 'sky' : 'neutral' }, s.kind === 'citta' ? L.city : L.address));
          }),
          !list.length ? h('li', { className: 'zr-mention-empty', role: 'option', 'aria-disabled': true }, L.empty) : null,
          p.attribution !== false ? h('li', { className: 'zr-address-attr', role: 'presentation', 'aria-hidden': true }, L.attribution) : null) : null),
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : h('p', { id: desc, className: cx('zr-field-msg', place && 'zr-address-ok') }, status || p.hint || L.hint));
  }

  var MENTION_LABELS = { remove: 'Togli', create: 'Crea «{q}» nel CRM', empty: 'Nessun cliente con questo nome', hint: 'Scrivi @ e il nome per scegliere un cliente del CRM', results: 'Clienti del CRM', placeholder: '@nome', present: 'Già presente' };
  var MENTION_TEXTS = { it: MENTION_LABELS, /* nella lingua dell'app, da LabelsProvider o dalla pagina, come InlineEdit (richiesta 263) */
    en: { remove: 'Remove', create: 'Create “{q}” in the CRM', empty: 'No client with this name', hint: 'Type @ and the name to choose a client from the CRM', results: 'CRM clients', placeholder: '@name', present: 'Already added' },
    es: { remove: 'Quitar', create: 'Crear «{q}» en el CRM', empty: 'Ningún cliente con este nombre', hint: 'Escribe @ y el nombre para elegir un cliente del CRM', results: 'Clientes del CRM', placeholder: '@nombre', present: 'Ya está' } };
  /* stretto l'elenco sta nel flusso: se il campo perde il fuoco perché si preme un pulsante sotto, l'elenco si chiude dopo il clic, se no il pulsante si sposta e il clic va perso (richieste 554 e 557). Torna la funzione da chiamare quando il fuoco esce; held(): il fuoco è ancora nel campo */
  function useCloseAfterPress(open, close, held) {
    var pressed = useRef(false), late = useRef(false), last = useRef(null); last.current = { close: close, held: held };
    useEffect(function () {
      if (!open) return;
      var timer;
      function press() { pressed.current = true; }
      function release() { pressed.current = false; timer = setTimeout(function () { if (late.current && !last.current.held()) last.current.close(); late.current = false; }, 0); }
      document.addEventListener('mousedown', press, true); ['mouseup', 'dragend'].forEach(function (n) { document.addEventListener(n, release, true); });
      return function () { clearTimeout(timer); pressed.current = late.current = false; document.removeEventListener('mousedown', press, true); ['mouseup', 'dragend'].forEach(function (n) { document.removeEventListener(n, release, true); }); };
    }, [open]);
    return function () { if (pressed.current) late.current = true; else close(); };
  }
  /* l'elenco aperto sopra la pagina, dentro un'area che scorre (il corpo di un Dialog, una colonna): non più largo né più alto di lei, e portato in vista, così l'ultima voce non resta sotto il piede; se non ci sta, entra nel flusso come sotto i 720 px e il Dialog cresce finché può (richiesta 557) */
  function usePopInView(open, n, ref) {
    React.useLayoutEffect(function () {
      var pop = open && ref.current; if (!pop) return;
      var list = pop.querySelector('.zr-combo-list') || pop;
      pop.style.minWidth = pop.style.left = pop.style.right = ''; list.style.maxHeight = '';
      var flow = pop.classList.contains('is-in-flow'); /* una volta nel flusso ci resta finché è aperto: scrivendo il Dialog non cambia forma a ogni lettera */
      if (!flow && getComputedStyle(pop).position !== 'absolute') return;
      var sc = pop.parentElement, root = document.documentElement;
      while (sc && sc !== root && sc !== document.body && !/auto|scroll/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
      if (!sc || sc === root || sc === document.body) return;
      var box = pop.parentElement.getBoundingClientRect(), s = sc.getBoundingClientRect(), top = s.top + sc.clientTop;
      var gl = box.left - s.left - sc.clientLeft, gr = sc.clientWidth - gl - box.width, edge = Math.max(4, Math.min(gl, gr, 24)); /* ai bordi dell'area resta il margine che ha il campo */
      if (!flow && pop.offsetWidth > Math.ceil(box.width) && pop.offsetWidth > box.width + gr - edge) { /* al bordo destro si apre verso sinistra, se lì ci sta; dove non ci sta da nessuna parte è largo come il campo, con gli stessi bordi (richiesta 560) */
        if (pop.offsetWidth <= box.width + gl - edge) { pop.style.left = 'auto'; pop.style.right = '0'; }
        else pop.style.minWidth = '0';
      }
      function fit() { return Math.floor(sc.clientHeight - (pop.getBoundingClientRect().top - pop.parentElement.getBoundingClientRect().top) - (pop.offsetHeight - list.offsetHeight)) - 8; }
      if (!flow && list.offsetHeight > fit()) { pop.classList.add('is-in-flow'); pop.style.minWidth = pop.style.left = pop.style.right = ''; } /* nel flusso è largo come il campo */
      if (list.offsetHeight > fit()) list.style.maxHeight = Math.max(72, fit()) + 'px'; /* almeno due voci */
      box = pop.parentElement.getBoundingClientRect(); top = sc.getBoundingClientRect().top + sc.clientTop;
      var over = pop.getBoundingClientRect().bottom + 4 - (top + sc.clientHeight);
      if (over > 0) sc.scrollTop += Math.min(over, Math.max(0, box.top - top - 4)); /* il campo resta in vista */
    }, [open, n]);
  }
  /* l'elenco di un campo nella cella di una tabella: sopra la pagina, agganciato al campo. La tabella scorre e taglia ciò che esce, quindi l'elenco sta nel top layer (popover), sotto il campo o sopra se sotto non ci sta, e non sposta niente (richiesta 558) */
  function usePopOver(open, n, ref) {
    React.useLayoutEffect(function () {
      var pop = open && ref.current, anchor = pop && pop.parentElement; if (!pop) return;
      if (pop.showPopover && !pop.matches(':popover-open')) pop.showPopover();
      var root = document.documentElement, raf, was, areas = [];
      for (var e = anchor.parentElement; e && e !== document.body && e !== root; e = e.parentElement) { var cs = getComputedStyle(e); if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') areas.push(e); if (cs.position === 'fixed') break; } /* le aree che tagliano il campo: oltre un elemento fisso (il Dialog) non contano */
      function look() { /* a ogni fotogramma, ma si riscrive solo se il campo o la finestra si sono mossi: il campo si sposta anche senza uno scorrimento (il percorso dell'AppShell che esce, un avviso che arriva sopra) */
        var v = window.visualViewport, y = v ? v.offsetTop : 0, end = y + (v ? v.height : root.clientHeight), b = anchor.getBoundingClientRect();
        var out = [{ top: y, bottom: end, left: 0, right: root.clientWidth }].concat(areas.map(function (a) { return a.getBoundingClientRect(); })).some(function (a) { return b.bottom <= a.top || b.top >= a.bottom || b.right <= a.left || b.left >= a.right; });
        var now = [b.left, b.top, b.width, b.height, y, end, root.clientWidth, pop.scrollHeight, out].join();
        raf = requestAnimationFrame(look); if (now === was) return; was = now;
        var st = pop.scrollTop; pop.style.minWidth = Math.round(b.width) + 'px'; pop.style.maxHeight = '';
        var under = end - b.bottom - 12, over = b.top - y - 12, up = pop.offsetHeight > under && over > under;
        pop.style.maxHeight = Math.max(72, Math.min(360, up ? over : under)) + 'px';
        pop.style.left = Math.max(8, Math.min(b.left, root.clientWidth - pop.offsetWidth - 8)) + 'px';
        pop.style.top = (up ? b.top - pop.offsetHeight - 4 : b.bottom + 4) + 'px'; pop.scrollTop = st;
        pop.style.visibility = out ? 'hidden' : ''; /* il campo è uscito dall'area che scorre o dalla finestra: l'elenco non resta sopra le altre cose, e torna con lui */
      }
      look();
      return function () { cancelAnimationFrame(raf); };
    }, [open, n]);
  }
  /* le prime n voci, nel loro ordine: dove non ci stanno tutte escono prima quelle già presenti, se no coprirebbero chi si può scegliere (richiesta 579) */
  function fitOptions(l, n) { for (var i = l.length - 1; i >= 0 && l.length > n; i--) if (l[i].disabled) l.splice(i, 1); return l.slice(0, n); }
  function MentionField(p) {
    var id = useId('mnt');
    var L = useCompLabels(MENTION_TEXTS, p.labels);
    var ctrlVal = p.value !== undefined;
    var vs = useState(p.defaultValue || []), values = ctrlVal ? p.value : vs[0];
    var ts = useState(p.defaultQuery != null ? '@' + p.defaultQuery : ''), text = p.query != null ? '@' + p.query : ts[0];
    var os = useState(!!p.defaultOpen), open = p.open !== undefined ? p.open : os[0];
    var as = useState(0), active = as[0];
    var multiple = p.multiple !== false;
    var at = text.lastIndexOf('@');
    var q = at >= 0 ? text.slice(at + 1).trim().toLowerCase() : null;
    var taken = values.map(function (v) { return v.id; });
    var list = q === null ? [] : fitOptions((p.suggestions || []).filter(function (s) {
      if (taken.indexOf(s.id) >= 0) return false;
      if (p.filter === false) return true;
      var hay = [s.name, s.email, s.phone, s.sub].filter(Boolean).join(' ').toLowerCase();
      return !q || hay.indexOf(q) >= 0;
    }), p.maxResults || 8);
    var canCreate = !!(p.onCreate || p.createLabel) && q;
    var count = list.length + (canCreate ? 1 : 0);
    var lk = list.map(function (x) { return x.id; }).join('\n'), pk = useState(lk); /* risultati nuovi (anche dal server, con filter={false}): l'opzione attiva torna la prima */
    if (pk[0] !== lk) { pk[1](lk); if (active) as[1](0); }
    if (active >= count && count) active = 0;
    var showList = open && q !== null;
    function setText(t) { if (p.query == null) ts[1](t); var i = t.lastIndexOf('@'); if (p.onQuery) p.onQuery(i >= 0 ? t.slice(i + 1) : null); if (p.open === undefined) os[1](i >= 0); as[1](0); }
    function setValues(v) { if (!ctrlVal) vs[1](v); if (p.onChange) p.onChange(v); }
    function pick(s) { if (s.disabled) return; /* già presente: si legge e non si sceglie, l'elenco resta (richiesta 579) */ setValues(multiple ? values.concat([s]) : [s]); setText(at >= 0 ? text.slice(0, at) : ''); if (p.open === undefined) os[1](false); }
    function create() { var name = text.slice(at + 1).trim(); if (p.onCreate) p.onCreate(name); setText(text.slice(0, at)); }
    function close() { if (p.open === undefined) os[1](false); }
    var leave = useCloseAfterPress(showList, close, function () { var a = document.activeElement; return !!a && a.id === id; }); /* a 390 px l'elenco sta nel flusso: si chiude dopo il clic, se no il pulsante premuto sotto si sposta (richiesta 560) */
    function remove(v) { setValues(values.filter(function (x) { return x.id !== v.id; })); }
    function onKey(e) {
      if (e.key === 'Backspace' && !text && values.length) { remove(values[values.length - 1]); return; }
      if (e.key === 'Escape' && showList && p.open === undefined) { e.preventDefault(); e.stopPropagation(); close(); return; } /* Esc chiude l'elenco, anche vuoto, non il dialogo intorno (richiesta 560) */
      if (!showList || !count) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); as[1]((active + 1) % count); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); as[1]((active - 1 + count) % count); }
      else if (e.key === 'Enter') { e.preventDefault(); if (active < list.length) pick(list[active]); else create(); }
    }
    /* in riga, per modificare la cella di una tabella (richiesta 558): una persona sola, senza etichetta visibile né suggerimento se il modulo non lo chiede */
    var inline = !!p.inline && !multiple, hint = p.hint === false || (inline && !p.hint) ? null : p.hint || L.hint;
    var popRef = useRef(null); usePopOver(showList && inline, count, popRef);
    useEffect(function () { var f = document.activeElement, el = showList && f && f.id === id && document.getElementById(id + '-o' + active); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }, [showList, active]); /* con le frecce la persona attiva resta in vista: Invio non sceglie chi non si vede (richiesta 560) */
    var desc = p.error || hint ? id + '-d' : undefined;
    return h('div', { className: cx('zr-field', 'zr-mention', inline && 'is-inline', p.error && 'is-error', p.className) },
      p.label && !inline ? h('label', { htmlFor: id, className: 'zr-field-label' }, p.label, p.required ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      h('div', { className: 'zr-mention-anchor' },
      h('div', { className: 'zr-mention-box', onMouseDown: function (e) { /* il tocco o il clic sul riquadro, fuori dal campo e dai «Togli», porta il fuoco nel campo senza toglierlo prima: la lista aperta resta (richiesta 246) */
        if (e.button || e.target.closest('button, input')) return; var i = e.currentTarget.querySelector('input'); if (i) { e.preventDefault(); i.focus(); } } },
        values.map(function (v) {
          return h('span', { key: v.id, className: 'zr-mention-chip' }, h(Avatar, { name: v.name, size: 'sm' }), h('span', { className: 'zr-mention-chip-name', title: inline ? v.name : undefined }, v.name),
            h('button', { type: 'button', className: 'zr-mention-x', 'aria-label': L.remove + ' ' + v.name, onClick: function () { remove(v); } }, h(Icon, { name: 'close', size: 14 })));
        }),
        h('input', { id: id, type: 'text', value: text, placeholder: values.length ? '' : (p.placeholder || L.placeholder), autoComplete: 'off', role: 'combobox', 'aria-label': inline ? p.label : undefined, 'aria-required': (inline && p.required) || undefined,
          'aria-expanded': showList, 'aria-controls': showList ? id + '-l' : undefined, 'aria-autocomplete': 'list', 'aria-describedby': describedBy(desc, p), 'aria-invalid': !!p.error || undefined,
          'aria-activedescendant': showList && count ? id + '-o' + active : undefined,
          onChange: function (e) { setText(e.target.value); }, onKeyDown: onKey,
          onBlur: leave })),
      showList ? h('ul', { ref: popRef, id: id + '-l', role: 'listbox', popover: inline ? 'manual' : undefined, tabIndex: -1, className: 'zr-mention-list', 'aria-label': L.results, onMouseDown: function (e) { e.preventDefault(); } },
        list.map(function (s, i) {
          return h('li', { key: s.id, id: id + '-o' + i, role: 'option', 'aria-selected': i === active, 'aria-disabled': s.disabled ? true : undefined, className: cx('zr-mention-opt', i === active && 'is-active'),
            onMouseDown: function (e) { e.preventDefault(); pick(s); }, onMouseMove: function () { if (active !== i) as[1](i); } },
            h(Avatar, { name: s.name, size: 'md' }),
            h('span', { className: 'zr-mention-opt-text' }, h('strong', null, s.name), h('span', null, [s.email, s.sub].filter(Boolean).join(' · '))),
            s.disabled ? h(Label, { tone: 'neutral' }, s.disabledNote || L.present) : s.tag ? h(Label, { tone: s.tagTone || 'neutral' }, s.tag) : null);
        }),
        canCreate ? h('li', { id: id + '-o' + list.length, role: 'option', 'aria-selected': active === list.length, className: cx('zr-mention-opt', 'is-create', active === list.length && 'is-active'),
          onMouseDown: function (e) { e.preventDefault(); create(); } },
          h('span', { className: 'zr-mention-plus', 'aria-hidden': true }, h(Icon, { name: 'plus', size: 16 })),
          h('span', { className: 'zr-mention-opt-text' }, h('strong', null, (p.createLabel || L.create).replace('{q}', text.slice(at + 1).trim())))) : null,
        !count ? h('li', { className: 'zr-mention-empty', role: 'option', 'aria-disabled': true }, L.empty) : null) : null),
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : hint ? h('p', { id: desc, className: 'zr-field-msg' }, hint) : null);
  }

  /* ---------- Combobox: una voce da un elenco lungo, cercando, con le voci in gruppi (richiesta 412) ---------- */
  var COMBOBOX_LABELS = { results: 'Voci', empty: 'Nessun risultato per «{q}»', countOne: '1 risultato', countMany: '{n} risultati', clear: 'Togli la scelta', placeholder: 'Cerca o scegli', chosen: 'scelta' };
  var COMBOBOX_TEXTS = { it: COMBOBOX_LABELS, /* nella lingua dell'app, da LabelsProvider o dalla pagina, come InlineEdit; labels vince */
    en: { results: 'Options', empty: 'No results for “{q}”', countOne: '1 result', countMany: '{n} results', clear: 'Clear the choice', placeholder: 'Search or choose', chosen: 'selected' },
    es: { results: 'Opciones', empty: 'Ningún resultado para «{q}»', countOne: '1 resultado', countMany: '{n} resultados', clear: 'Quitar la elección', placeholder: 'Busca o elige', chosen: 'elegida' } };
  function comboFold(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); } /* maiuscole e accenti non contano: «perche» trova «Perché» */
  function comboOpt(o) { return typeof o === 'string' ? { value: o, label: o } : o; }
  function Combobox(p) {
    var id = useId('cmb');
    var L = useCompLabels(COMBOBOX_TEXTS, p.labels, 'Combobox');
    /* options: voci { value, label, sub?, keywords? } e gruppi { label, options: [voci] }; le voci senza gruppo stanno dove sono */
    var groups = [], all = [];
    (p.options || []).forEach(function (o) {
      if (o && o.options) { var it = o.options.map(comboOpt); groups.push({ label: o.label, items: it }); all = all.concat(it); }
      else { var g = groups[groups.length - 1]; if (!g || g.label != null) groups.push(g = { label: null, items: [] }); o = comboOpt(o); g.items.push(o); all.push(o); }
    });
    var ctrl = p.value !== undefined;
    var vs = useState(p.defaultValue != null ? p.defaultValue : null), value = ctrl ? p.value : vs[0];
    var last = useRef(null); /* la voce scelta resta col suo nome anche quando le options (dal server, filter={false}) non la contengono più */
    var chosen = null; [].concat(all, p.selectedOption ? [comboOpt(p.selectedOption)] : [], last.current ? [last.current] : []).forEach(function (o) { if (!chosen && value != null && String(o.value) === String(value)) chosen = o; });
    var ts = useState(null), typed = ts[0]; /* null: il campo mostra la voce scelta; una stringa: si sta cercando */
    var os = useState(false), open = os[0] && !p.disabled;
    var as = useState(-1);
    var q = typed != null ? comboFold(typed.trim()) : '';
    var shown = [], flat = [];
    groups.forEach(function (g) {
      var items = p.filter === false || !q ? g.items : g.items.filter(function (o) { return comboFold([o.label].concat(o.keywords || []).join(' ')).indexOf(q) >= 0; });
      if (items.length) { shown.push({ label: g.label, items: items, start: flat.length }); flat = flat.concat(items); }
    });
    var active = flat.length && as[0] >= 0 ? Math.min(as[0], flat.length - 1) : -1;
    var ci = chosen ? flat.indexOf(chosen) : -1;
    useEffect(function () { var el = open && active >= 0 && document.getElementById(id + '-o' + active); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }, [open, active]);
    function show(at) { os[1](true); as[1](at); }
    function query(t) { ts[1](t); if (p.onQuery) p.onQuery(t); } /* onQuery(testo) mentre si scrive, onQuery(null) quando la ricerca finisce: per cercare sul server */
    var popRef = useRef(null); usePopInView(open, flat.length, popRef);
    function close() { if (typed != null) query(null); os[1](false); as[1](-1); } /* una ricerca lasciata a metà non sceglie niente: torna la voce scelta */
    var leave = useCloseAfterPress(open, close, function () { var a = document.activeElement; return !!a && a.id === id; });
    function pick(o) { last.current = o || null; if (!ctrl) vs[1](o ? o.value : null); close(); if (p.onChange) p.onChange(o ? o.value : null, o || null); }
    function onKey(e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); var down = e.key === 'ArrowDown', n = flat.length;
        if (!open) { show(ci >= 0 ? ci : down ? 0 : n - 1); return; }
        if (n) as[1](active < 0 ? (down ? 0 : n - 1) : down ? (active + 1) % n : (active - 1 + n) % n);
      } else if (e.key === 'Enter') { if (open && active >= 0) { e.preventDefault(); pick(flat[active]); } }
      else if (e.key === 'Escape') { if (open || typed != null) { e.preventDefault(); e.stopPropagation(); close(); } } /* Esc chiude l'elenco, non il dialogo intorno */
    }
    var live = open && typed != null ? (flat.length ? (flat.length === 1 ? L.countOne : tpl(L.countMany, { n: flat.length })) : tpl(L.empty, { q: typed.trim() })) : '';
    var desc = p.error || p.hint ? id + '-d' : undefined, lid = p.label ? id + '-lb' : undefined;
    var canClear = chosen && !p.disabled && p.clearable !== false;
    return h('div', { className: cx('zr-field', 'zr-combo', p.error && 'is-error', p.className) },
      p.label ? h('label', { id: lid, htmlFor: id, className: 'zr-field-label' }, p.label, p.required ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      h('div', { className: 'zr-combo-anchor' },
        h('div', { className: cx('zr-input', 'has-icon', 'zr-combo-box', canClear && 'has-clear') },
          h(Icon, { name: 'search', size: 16 }),
          h('input', { id: id, type: 'text', value: typed != null ? typed : chosen ? chosen.label : '', placeholder: p.placeholder || L.placeholder, autoComplete: 'off', role: 'combobox', 'aria-label': lid ? undefined : L.results,
            disabled: p.disabled, required: p.required,
            'aria-expanded': open && flat.length > 0, 'aria-controls': open && flat.length ? id + '-l' : undefined, 'aria-autocomplete': 'list', 'aria-describedby': describedBy(desc, p), 'aria-invalid': !!p.error || undefined,
            'aria-activedescendant': open && active >= 0 ? id + '-o' + active : undefined,
            onChange: function (e) { query(e.target.value); os[1](true); as[1](0); }, onKeyDown: onKey,
            onFocus: function (e) { if (chosen && typed == null) e.target.select(); }, /* con una voce scelta la prima lettera sostituisce il nome, non gli si aggiunge */
            onClick: function (e) { if (!open) { show(ci); if (chosen && typed == null) e.target.select(); } else if (typed == null) close(); }, /* il clic apre senza voce attiva (Invio non sceglie da solo) e, senza ricerca in corso, richiude */
            onBlur: leave }),
          canClear ? h('button', { type: 'button', className: 'zr-combo-x', 'aria-label': L.clear, onClick: function () { pick(null); document.getElementById(id).focus(); } }, h(Icon, { name: 'close', size: 14 })) : null,
          h('span', { className: 'zr-combo-chev', 'aria-hidden': true }, h(Icon, { name: 'chevronDown', size: 16 }))),
        open ? h('div', { ref: popRef, className: 'zr-combo-pop', onMouseDown: function (e) { e.preventDefault(); } }, /* il fuoco resta nel campo anche col clic sulla barra di scorrimento */
          flat.length ? h('div', { id: id + '-l', role: 'listbox', tabIndex: -1, 'aria-labelledby': lid, 'aria-label': lid ? undefined : L.results, className: 'zr-combo-list' },
            shown.map(function (g, gi) {
              var opts = g.items.map(function (o, k) {
                var i = g.start + k;
                return h('div', { key: String(o.value), id: id + '-o' + i, role: 'option', 'aria-selected': i === active, className: cx('zr-combo-opt', i === active && 'is-active', o === chosen && 'is-chosen'),
                  onClick: function () { pick(o); }, onMouseMove: function () { if (active !== i) as[1](i); } },
                  h('span', { className: 'zr-combo-opt-text' }, o.label, o === chosen ? h('span', { className: 'zr-visually-hidden' }, ', ' + L.chosen) : null, o.sub ? h('span', { className: 'zr-combo-opt-sub' }, o.sub) : null),
                  o === chosen ? h(Icon, { name: 'check', size: 16 }) : null);
              });
              return g.label == null ? h(React.Fragment, { key: 'g' + gi }, opts) /* i titoli dei gruppi non si scelgono: role="group" col nome, fuori dalle frecce */
                : h('div', { key: 'g' + gi, role: 'group', 'aria-labelledby': id + '-g' + gi, className: 'zr-combo-group' }, h('div', { id: id + '-g' + gi, role: 'presentation', className: 'zr-combo-head' }, g.label), opts);
            })) : h('p', { className: 'zr-combo-empty' }, tpl(L.empty, { q: (typed || '').trim() }))) : null),
      p.name ? h('input', { type: 'hidden', name: p.name, value: value == null ? '' : value }) : null,
      h('span', { className: 'zr-visually-hidden', 'aria-live': 'polite' }, live),
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null);
  }

  function Checkbox(p) {
    var id = useId('chk');
    var rest = omit(p, ['label', 'className', 'indeterminate', 'hint', 'error', 'ref', 'aria-describedby']);
    var ref = useRef(null), own = Object.prototype.propertyIsEnumerable.call(p, 'ref') ? p.ref : undefined; /* il ref del modulo (React 19: una prop vera; con React 18 non si legge, e non dà un secondo avviso) e quello interno insieme: indeterminate resta (richiesta 251) */
    var setRef = React.useMemo(function () { return function (el) { ref.current = el;
      if (typeof own === 'function') { var c = own(el); if (typeof c === 'function') return function () { ref.current = null; c(); }; } /* la pulizia che il ref del modulo restituisce (React 19) resta sua */
      else if (own) own.current = el; }; }, [own]);
    var parte = useRef(false);
    useEffect(function () { parte.current = !!p.indeterminate; if (ref.current) ref.current.indeterminate = parte.current; });
    var desc = p.error || p.hint ? id + '-d' : undefined; /* aiuto ed errore sotto, come Field (richiesta 144) */
    var wrap = 'hint' in p || 'error' in p; /* dalle props passate, non dal valore: l'errore che sparisce non rimonta la casella */
    var box = h('label', { className: cx('zr-check', p.error && 'is-error', !wrap && p.className) },
      h('input', Object.assign({ type: 'checkbox', 'aria-describedby': describedBy(desc, p), 'aria-invalid': p.error ? true : undefined }, rest, { ref: setRef }, p.indeterminate ? { onChange: function (e) { if (p.onChange) p.onChange(e); setTimeout(function () { if (ref.current) ref.current.indeterminate = parte.current; }, 0); } } /* il clic toglie indeterminate: se la pagina non accetta la scelta, la casella torna in parte (richiesta 571) */ : null)),
      h('span', { className: 'zr-check-box', 'aria-hidden': true }, p.indeterminate ? h('svg', { className: 'zr-icon', width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', focusable: 'false' }, h('path', { d: 'M5 12h14' })) /* selezionata in parte: un trattino, non la × (richiesta 571) */
        : h(Icon, { name: 'check', size: 14 })),
      p.label ? h('span', null, p.label) : null);
    if (!wrap) return box;
    return h('div', { className: cx('zr-check-field', p.className) }, box,
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null);
  }

  function Switch(p) {
    var ctrl = p.checked !== undefined;
    var st = useState(!!p.defaultChecked), on = ctrl ? p.checked : st[0];
    var off = p['aria-disabled'] === true || p['aria-disabled'] === 'true'; /* spento ma raggiungibile: tiene il fuoco */
    var rest = omit(p, ['label', 'checked', 'defaultChecked', 'onChange', 'onClick', 'className', 'children', 'type', 'role']); /* id, ref, name, data-*, aria-describedby e aria-invalid passano al pulsante (richieste 179 e 249) */
    return h('button', Object.assign(rest, { type: 'button', role: 'switch', 'aria-checked': on, 'aria-label': p['aria-label'] || p.label, 'aria-disabled': off ? 'true' : undefined, className: cx('zr-switch', on && 'is-on', p.className),
      onClick: function (e) { if (p.onClick) p.onClick(e); if (off || e.defaultPrevented) return; if (!ctrl) st[1](!on); if (p.onChange) p.onChange(!on); } }),
      h('span', { className: 'zr-switch-track', 'aria-hidden': true }, h('span', { className: 'zr-switch-thumb' })),
      p.label ? h('span', { className: 'zr-switch-label' }, p.label) : null);
  }

  /* le schede non scorrono mai di lato (richiesta 344, Luciano 23/11: sostituisce lo scorrimento della 204): se entrano nella larghezza che hanno restano schede;
     se no la fila diventa un pulsante con la scheda scelta e il suo contatore, che apre l'elenco delle altre come un Menu. Il blocco è largo quanto la fila
     (al più quanto il contenitore, e si stringe in una riga flessibile) e si misura a ogni cambio di larghezza, di voci e di nomi */
  function Tabs(p) {
    var items = p.items || [];
    var ctrl = p.value !== undefined;
    var st = useState(p.defaultValue || (items[0] && (items[0].value || items[0]))), val = ctrl ? p.value : st[0];
    var vals = items.map(function (it) { return typeof it === 'string' ? it : it.value; });
    var stop = vals.indexOf(val) >= 0 ? val : vals[0]; /* una fermata sola del Tab: la linguetta scelta (richieste 151 e 69) */
    function pick(v) { if (!ctrl) st[1](v); if (p.onChange) p.onChange(v); }
    /* con href su ogni voce le linguette sono link di navigazione (richiesta 648): un <nav> di <a>, la voce scelta con aria-current="page", Tab da un link all'altro, niente frecce né pannelli; stesso aspetto */
    var links = items.length > 0 && items.every(function (it) { return typeof it !== 'string' && it.href; });
    function follow(v, e) { if (!ctrl) st[1](v); if (p.onChange) p.onChange(v, e); } /* onChange(value, event): con event.preventDefault() la navigazione resta al modulo */
    var ref = useRef(null), box = useRef(null), btn = useRef(null), back = useRef(false), from = useRef('first');
    var ws = useState(null), wide = ws[0], setWide = ws[1]; /* la larghezza delle voci, in px con le frazioni: col menu il blocco la chiede, così torna schede appena c'è spazio */
    var bid = useId('tabs');
    var fs = useState(true), fits = fs[0], setFits = fs[1];
    var ms = useState(false), open = ms[0], setOpen = ms[1];
    var sig = vals.join('\u0001') + '\u0002' + items.map(function (it) { return typeof it === 'string' ? '' : String(it.label) + (it.count != null ? it.count : ''); }).join('\u0001');
    React.useLayoutEffect(function () {
      var l = ref.current, w = box.current; if (!l || !w) return;
      function fit() {
        var b = l.children, cs = getComputedStyle(l); if (!b.length) return;
        /* la larghezza delle voci, non quella della fila: dove il contenitore allarga i figli la fila è più larga di quanto le serve */
        var r0 = b[0].getBoundingClientRect(), r1 = b[b.length - 1].getBoundingClientRect();
        var t = Math.max(r0.right, r1.right) - Math.min(r0.left, r1.left) + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
        var f = t <= w.getBoundingClientRect().width + 0.5;
        if (!f && w.closest('.zr-filterbar.is-one-row > .zr-filter-views')) return; /* nella riga unica della FilterBar prima del menu viene la seconda riga: la decide la barra, e qui si rimisura (richiesta 598) */
        setWide(t);
        setFits(function (was) { if (was !== f && w.contains(document.activeElement)) back.current = true; return f; }); /* il fuoco che era dentro passa al nuovo comando */
        if (f) setOpen(false);
      }
      fit();
      var ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
      if (ro) { ro.observe(w); ro.observe(l); }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (ref.current) fit(); });
      return function () { if (ro) ro.disconnect(); };
    }, [sig]);
    React.useEffect(function () {
      if (!back.current) return; back.current = false;
      var t = fits ? ref.current && (links ? ref.current.querySelector('a[aria-current="page"]') || ref.current.querySelector('a') : ref.current.querySelector('[role="tab"][tabindex="0"]')) : btn.current; if (t) t.focus();
    }, [fits]);
    React.useEffect(function () { /* il menu apre sulla scheda scelta (o sull'ultima, con ↑), non sulla prima */
      if (!open || !box.current) return;
      var all = box.current.querySelectorAll('.zr-menu [role="menuitemradio"]'), t = from.current === 'last' ? all[all.length - 1] : box.current.querySelector('.zr-menu [aria-checked="true"]');
      if (t) t.focus();
    }, [open]);
    function keys(e) {
      var i = vals.indexOf(e.target.getAttribute('data-value')); if (i < 0 || e.altKey || e.ctrlKey || e.metaKey) return; /* Alt+← resta «indietro» del browser */
      var n = e.key === 'ArrowRight' ? (i + 1) % vals.length : e.key === 'ArrowLeft' ? (i + vals.length - 1) % vals.length : e.key === 'Home' ? 0 : e.key === 'End' ? vals.length - 1 : -1;
      if (n < 0) return;
      e.preventDefault(); if (vals[n] !== val) pick(vals[n]);
      var b = e.currentTarget.querySelectorAll('[role="tab"]')[n]; if (b) b.focus();
    }
    var seg = cx('zr-seg', p.variant === 'underline' && 'is-underline', p.size === 'sm' && 'is-sm');
    /* la fila delle schede c'è sempre: col menu resta nascosta e serve a misurare, e i pannelli tengono il nome dalla loro scheda (aria-labelledby) */
    var list = links ? h('nav', { className: cx(seg, !fits && 'is-measure'), ref: ref, 'aria-label': p['aria-label'], 'aria-labelledby': p['aria-labelledby'], 'aria-hidden': fits ? undefined : 'true' },
      items.map(function (it) {
        var v = it.value;
        return h('a', { key: v, href: it.href, 'data-value': v, 'aria-current': v === val ? 'page' : undefined, tabIndex: fits ? undefined : -1, className: cx('zr-seg-item', v === val && 'is-active'),
          onClick: function (e) { if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; follow(v, e); } }, /* Ctrl/Cmd+clic, Maiusc+clic e il tasto centrale restano del browser e non cambiano la scelta */
          it.icon ? h(Icon, { name: it.icon, size: 16 }) : null, it.label, it.count != null ? countParts(it.count, 'zr-seg-count', it.countLabel) : null);
      }))
      : h('div', { className: cx(seg, !fits && 'is-measure'), ref: ref, role: 'tablist', 'aria-label': p['aria-label'], 'aria-labelledby': p['aria-labelledby'], 'aria-hidden': fits ? undefined : 'true', onKeyDown: keys },
      items.map(function (it) {
        var v = typeof it === 'string' ? it : it.value, l = typeof it === 'string' ? it : it.label;
        return h('button', { key: v, type: 'button', role: 'tab', 'data-value': v, 'aria-selected': v === val, 'aria-controls': it.panelId, id: it.panelId ? it.panelId + '-tab' : undefined, tabIndex: fits && v === stop ? 0 : -1, className: cx('zr-seg-item', v === val && 'is-active'),
          onClick: function () { pick(v); } }, it.icon ? h(Icon, { name: it.icon, size: 16 }) : null, l, it.count != null ? countParts(it.count, 'zr-seg-count', it.countLabel) : null);
      }));
    var root = { className: cx('zr-tabs-fit', !fits && 'is-menu', p.className), ref: box, style: !fits && wide != null ? { width: wide } : undefined };
    if (fits) return h('div', root, list);
    var lby = p['aria-labelledby'], ext = lby && typeof document !== 'undefined' ? lby.split(/\s+/).map(function (i) { var e = document.getElementById(i); return e ? e.textContent : ''; }).join(' ').trim() : '';
    var cur = items[vals.indexOf(val)], none = cur === undefined;
    var one = none ? { label: p['aria-label'] || ext || '' } : typeof cur === 'string' ? { value: cur, label: cur } : cur;
    /* il nome del pulsante: «<elenco>: <scheda>, <contatore>»; quello che si vede è «<scheda> · <contatore> ▾»; senza scelta, il nome dell'elenco e nessuna voce segnata, come le linguette */
    return h('div', root, list,
      h('div', { className: cx(seg, 'zr-seg-menubox') },
        h('button', { ref: btn, id: bid, type: 'button', className: cx('zr-seg-item', !none && 'is-active', 'zr-seg-menu'), 'aria-haspopup': 'menu', 'aria-labelledby': lby ? lby + ' ' + bid : undefined, 'aria-expanded': open, 'aria-controls': open ? undefined : one.panelId,
          onClick: function () { from.current = 'first'; setOpen(!open); },
          onKeyDown: function (e) { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !e.altKey) { e.preventDefault(); from.current = e.key === 'ArrowUp' ? 'last' : 'first'; setOpen(true); } } },
          p['aria-label'] && !none ? h('span', { className: 'zr-visually-hidden' }, p['aria-label'] + ': ') : null,
          one.icon ? h(Icon, { name: one.icon, size: 16 }) : null, h('span', { className: 'zr-seg-menu-label' }, one.label),
          one.count != null ? [h('span', { key: 'cs', className: 'zr-visually-hidden' }, ', ' + (one.countLabel || one.count)), h('span', { key: 'cn', className: 'zr-seg-count', 'aria-hidden': true }, '· ' + one.count)] : null,
          h(Icon, { name: 'chevronDown', size: 16, className: 'zr-seg-chev' }))),
      open ? h(Menu, { anchor: btn.current, label: p['aria-label'] || ext || undefined, onClose: function () { setOpen(false); },
        items: items.map(function (it) {
          var v = typeof it === 'string' ? it : it.value, l = typeof it === 'string' ? it : it.label;
          return { label: it.count != null ? [l, h('span', { key: 'cs', className: 'zr-visually-hidden' }, ', ' + (it.countLabel || it.count)), h('span', { key: 'cn', className: 'zr-seg-count', 'aria-hidden': true }, ' · ' + it.count)] : l, checked: v === val, onClick: links ? function () { var ev = { defaultPrevented: false, preventDefault: function () { this.defaultPrevented = true; } }; follow(v, ev); if (!ev.defaultPrevented) window.location.assign(it.href); } /* coi link la voce del menu va all'indirizzo, anche quella scelta, salvo preventDefault del modulo (richiesta 648) */ : function () { if (v !== val) pick(v); } };
        }) }) : null);
  }

  /* ---------- RadioGroup: una scelta fra poche, tutte in vista (richiesta 89) ---------- */
  function RadioGroup(p) {
    var id = useId('rad');
    var opts = p.options || [];
    var ctrl = p.value !== undefined;
    var st = useState(p.defaultValue !== undefined ? p.defaultValue : null), val = ctrl ? p.value : st[0];
    var desc = p.error || p.hint ? id + '-d' : undefined;
    var card = p.variant === 'card'; /* ogni scelta un riquadro col titolo e la descrizione, anche in griglia (richiesta 177) */
    var dot = !card || !!p.indicator; /* nella card il pallino c'è solo con indicator (richiesta 428): è un disegno, il controllo resta il radio nascosto */
    return h('fieldset', { id: p.id, className: cx('zr-radio-group', p.orientation === 'horizontal' && !card && 'is-horizontal', card && 'is-card', card && p.layout === 'grid' && 'is-grid', p.error && 'is-error', p.className), disabled: p.disabled, 'aria-describedby': describedBy(desc, p), 'aria-label': p.label ? undefined : p['aria-label'] },
      p.label ? h('legend', { className: 'zr-field-label' }, p.label, p.required ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      h('div', { className: 'zr-radio-list' }, opts.map(function (o, i) {
        var obj = typeof o === 'string' ? { value: o, label: o } : o;
        var hid = obj.hint ? id + '-h' + i : undefined, lid = id + '-l' + i; /* il nome è solo l'etichetta: l'aiuto, che sta nella stessa label, è la descrizione */
        return h('label', { key: obj.value, className: cx(card ? 'zr-radio-card' : 'zr-radio', dot && card && 'has-indicator', obj.disabled && 'is-disabled') },
          h('input', { type: 'radio', name: p.name || id, value: obj.value, checked: obj.value === val, disabled: obj.disabled, required: p.required, 'aria-invalid': p.error ? true : undefined, 'aria-labelledby': lid, 'aria-describedby': cx(hid, desc) || undefined,
            onChange: function () { if (!ctrl) st[1](obj.value); if (p.onChange) p.onChange(obj.value); } }),
          dot ? h('span', { className: 'zr-radio-dot', 'aria-hidden': true }) : null,
          card ? h('span', { id: lid, className: 'zr-radio-card-title' }, obj.label) : h('span', { className: 'zr-radio-text' }, h('span', { id: lid }, obj.label), obj.hint ? h('span', { id: hid, className: 'zr-radio-hint' }, obj.hint) : null),
          card && obj.hint ? h('span', { id: hid, className: 'zr-radio-hint' }, obj.hint) : null);
      })),
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null);
  }

  /* ---------- ColorPicker: il colore di un'opzione o di un workspace, fra i toni (richiesta 104) ---------- */
  var COLOR_NAMES = { pine: 'Verde', citrus: 'Giallo', coral: 'Rosso', sky: 'Blu', plum: 'Grigio-azzurro', tang: 'Ocra', neutral: 'Grigio' };
  var COLOR_TEXTS = { it: COLOR_NAMES, /* nella lingua dell'app, come i testi comuni (richiesta 58) */
    en: { pine: 'Green', citrus: 'Yellow', coral: 'Red', sky: 'Blue', plum: 'Blue grey', tang: 'Ochre', neutral: 'Grey' },
    es: { pine: 'Verde', citrus: 'Amarillo', coral: 'Rojo', sky: 'Azul', plum: 'Gris azulado', tang: 'Ocre', neutral: 'Gris' } };
  function ColorPicker(p) {
    var id = useId('clr');
    var tones = (p.tones || ['pine', 'citrus', 'coral', 'sky', 'plum']).filter(function (t) { return TONES.indexOf(t) >= 0; });
    var names = useCompLabels(COLOR_TEXTS, p.names);
    var ctrl = p.value !== undefined;
    var st = useState(p.defaultValue !== undefined ? p.defaultValue : null), val = ctrl ? p.value : st[0];
    var desc = p.error || p.hint ? id + '-d' : undefined;
    var opts = (p.none ? [null] : []).concat(tones); /* null = nessun colore */
    var first = opts.indexOf(val) >= 0 ? val : opts[0]; /* autoFocus: il Dialog dà il fuoco al colore scelto, o al primo (richiesta 261) */
    return h('fieldset', { id: p.id, className: cx('zr-color-picker', p.error && 'is-error', p.className), disabled: p.disabled, 'aria-describedby': describedBy(desc, p), 'aria-label': p.label ? undefined : p['aria-label'] },
      p.label ? h('legend', { className: 'zr-field-label' }, p.label) : null,
      h('div', { className: 'zr-color-list' }, opts.map(function (t) {
        var name = t ? names[t] : p.none;
        return h('label', { key: t || 'none', className: 'zr-color', title: name },
          h('input', { type: 'radio', name: p.name || id, value: t || '', checked: t === val, 'aria-invalid': p.error ? true : undefined, 'data-autofocus': p.autoFocus && !p.disabled && t === first ? '' : undefined,
            onChange: function () { if (!ctrl) st[1](t); if (p.onChange) p.onChange(t); } }),
          h('span', { className: cx('zr-color-dot', t ? 'is-' + t : 'is-none'), 'aria-hidden': true }, t === val ? h(Icon, { name: 'check', size: 14 }) : null), /* la scelta ha la spunta, non solo l'anello (richiesta 266) */
          h('span', { className: 'zr-visually-hidden' }, name));
      })),
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null);
  }

  /* ---------- CardColorPicker: il colore di una carta, da una tavolozza fissa di 12 colori chiari (richiesta 297) ---------- */
  /* i nomi sono il contratto con l'API: il backoffice salva il nome, mai un esadecimale; null = nessun colore */
  var CARD_COLORS = Object.freeze(['rose', 'peach', 'sand', 'lemon', 'lime', 'mint', 'sage', 'aqua', 'azure', 'lavender', 'lilac', 'stone']);
  var CARD_COLOR_TEXTS = {
    it: { rose: 'Rosa', peach: 'Pesca', sand: 'Sabbia', lemon: 'Limone', lime: 'Lime', mint: 'Menta', sage: 'Salvia', aqua: 'Acqua', azure: 'Azzurro', lavender: 'Lavanda', lilac: 'Lilla', stone: 'Pietra', none: 'Nessuno', color: 'Colore' },
    en: { rose: 'Rose', peach: 'Peach', sand: 'Sand', lemon: 'Lemon', lime: 'Lime', mint: 'Mint', sage: 'Sage', aqua: 'Aqua', azure: 'Azure', lavender: 'Lavender', lilac: 'Lilac', stone: 'Stone', none: 'None', color: 'Color' },
    es: { rose: 'Rosa', peach: 'Melocotón', sand: 'Arena', lemon: 'Limón', lime: 'Lima', mint: 'Menta', sage: 'Salvia', aqua: 'Agua', azure: 'Celeste', lavender: 'Lavanda', lilac: 'Lila', stone: 'Piedra', none: 'Ninguno', color: 'Color' } };
  function cardColorOf(c) { return CARD_COLORS.indexOf(c) >= 0 ? c : null; }
  function CardColorPicker(p) {
    var id = useId('ccl');
    var names = useCompLabels(CARD_COLOR_TEXTS, p.names);
    var ctrl = p.value !== undefined;
    /* un valore fuori dalla tavolozza (un colore tolto, o di domani) non segna nessuna scelta: anche «Nessuno» resta da scegliere e dà onChange(null) */
    var st = useState(p.defaultValue !== undefined ? cardColorOf(p.defaultValue) : null), val = ctrl ? (p.value != null && !cardColorOf(p.value) ? undefined : cardColorOf(p.value)) : st[0];
    var desc = p.error || p.hint ? id + '-d' : undefined;
    var opts = [null].concat(CARD_COLORS); /* «Nessuno» per primo */
    function pick(c) { if (!ctrl) st[1](c); if (p.onChange) p.onChange(c); }
    /* le frecce le fanno i radio nativi; Home e Fine portano alla prima e all'ultima scelta e la scelgono, come le frecce */
    function onKey(e) {
      if ((e.key !== 'Home' && e.key !== 'End') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !e.target.matches || !e.target.matches('input[type="radio"]')) return;
      var all = e.currentTarget.querySelectorAll('input[type="radio"]:not(:disabled)'); if (!all.length) return;
      var to = all[e.key === 'Home' ? 0 : all.length - 1]; e.preventDefault(); to.focus(); if (!to.checked) pick(to.value || null);
    }
    return h('fieldset', { id: p.id, className: cx('zr-color-picker zr-card-color-picker', p.error && 'is-error', p.className), disabled: p.disabled, 'aria-describedby': describedBy(desc, p), 'aria-label': p.label ? undefined : p['aria-label'] },
      p.label ? h('legend', { className: 'zr-field-label' }, p.label) : null,
      h('div', { className: 'zr-color-list', onKeyDown: onKey }, opts.map(function (c) {
        var name = names[c || 'none'];
        return h('label', { key: c || 'none', className: 'zr-color', title: name },
          h('input', { type: 'radio', name: p.name || id, value: c || '', checked: c === val, 'aria-invalid': p.error ? true : undefined,
            onChange: function () { pick(c); } }),
          h('span', { className: cx('zr-color-dot', c ? 'is-card-' + c : 'is-none'), 'aria-hidden': true }, c === val ? h(Icon, { name: 'check', size: 14 }) : null), /* come ColorPicker (richiesta 266) */
          h('span', { className: 'zr-visually-hidden' }, name));
      })),
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null);
  }

  /* ---------- ToggleGroup: scelte a pulsanti con lo stato premuto, una o più (richiesta 141) ---------- */
  function ToggleGroup(p) {
    var id = useId('tgl');
    var opts = p.options || [];
    var multi = !!p.multiple;
    var ctrl = p.value !== undefined;
    var st = useState(p.defaultValue !== undefined ? p.defaultValue : (multi ? [] : null)), val = ctrl ? p.value : st[0];
    function isOn(v) { return multi ? (val || []).indexOf(v) >= 0 : val === v; }
    function pick(v) {
      var next;
      if (multi) { var cur = val || []; next = cur.indexOf(v) >= 0 ? cur.filter(function (x) { return x !== v; }) : cur.concat([v]); }
      else if (val === v) { if (!p.allowEmpty) return; next = null; }
      else next = v;
      if (!ctrl) st[1](next);
      if (p.onChange) p.onChange(next);
    }
    var desc = p.error || p.hint ? id + '-d' : undefined;
    return h('div', { id: p.id, className: cx('zr-toggle-field', p.className) },
      p.label ? h('span', { id: id + '-l', className: 'zr-field-label' }, p.label) : null,
      h('div', { role: 'group', className: cx('zr-toggle-group', multi && 'is-multi', p.soft && 'is-soft', p.size === 'sm' && 'is-sm', p.layout === 'grid' && 'is-grid', p.error && 'is-error'),
        'aria-labelledby': p.label ? id + '-l' : undefined, 'aria-label': p.label ? undefined : p['aria-label'], 'aria-describedby': describedBy(desc, p) },
        opts.map(function (o) {
          var obj = typeof o === 'string' ? { value: o, label: o } : o;
          var on = isOn(obj.value);
          return h('button', { key: obj.value, type: 'button', className: cx('zr-toggle', on && 'is-on', (obj.tone === 'danger' || obj.tone === 'warning') && 'is-tone-' + obj.tone), /* tone: solo l'icona (richiesta 507) */ 'aria-pressed': on, disabled: p.disabled || obj.disabled, 'aria-label': obj['aria-label'], 'aria-describedby': desc, onClick: function () { pick(obj.value); } },
            multi && on && !obj.icon ? h(Icon, { name: 'check', size: 16 }) : obj.icon ? h(Icon, { name: obj.icon, size: 16, className: 'zr-toggle-icon' }) : null,
            h('span', null, obj.label),
            obj.count != null ? countParts(obj.count, 'zr-toggle-count', obj.countLabel) : null);
        })),
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null);
  }

  /* ---------- InlineEdit: un valore che si modifica dove sta — clic, campo, «Salvato» o l'errore (richiesta 142) ---------- */
  var INLINE_EDIT_LABELS = { edit: 'Modifica', empty: 'Aggiungi', saving: 'Salvataggio…', saved: 'Salvato', error: 'Non salvato. Riprova.', required: 'Il campo non può restare vuoto', keys: 'Invio salva, Esc annulla', keysMultiline: 'Ctrl+Invio salva, Esc annulla', invalid: 'Il valore non è valido', none: 'valore non indicato' };
  var INLINE_EDIT_TEXTS = { it: INLINE_EDIT_LABELS, /* nella lingua dell'app, da LabelsProvider o dalla pagina (richiesta 205) */
    en: { edit: 'Edit', empty: 'Add', saving: 'Saving…', saved: 'Saved', error: 'Not saved. Try again.', required: 'This field can\'t be empty', keys: 'Enter saves, Esc cancels', keysMultiline: 'Ctrl+Enter saves, Esc cancels', invalid: 'The value isn\'t valid', none: 'value not specified' },
    es: { edit: 'Editar', empty: 'Añadir', saving: 'Guardando…', saved: 'Guardado', error: 'No guardado. Inténtalo de nuevo.', required: 'El campo no puede quedar vacío', keys: 'Intro guarda, Esc cancela', keysMultiline: 'Ctrl+Intro guarda, Esc cancela', invalid: 'El valor no es válido', none: 'valor no indicado' } };
  function InlineEdit(p) {
    var id = useId('ied');
    var L = useCompLabels(INLINE_EDIT_TEXTS, p.labels);
    var value = p.value == null ? '' : String(p.value);
    /* as="select": una scelta fra opzioni, che salva appena scelta; in vista il nome dell'opzione. format: come si vede un valore (una data) (richiesta 184) */
    var sel = p.as === 'select', opts = (p.options || []).map(function (o) { return typeof o === 'string' ? { value: o, label: o } : o; });
    function shown(v) { if (sel) { for (var i = 0; i < opts.length; i++) if (opts[i].value === v) return opts[i].label; } return v && p.format ? p.format(v) : v; }
    var ctrl = p.editing !== undefined; /* editing controllato da chi usa il componente («Rinomina» in un menu), con onEditingChange */
    var es = useState(ctrl ? !!p.editing : !!p.defaultEditing), editing = ctrl ? !!p.editing : es[0];
    var ds = useState(value), draft = ds[0];
    var ss = useState('idle'), stato = ss[0]; /* idle · saving · saved · error */
    var ms = useState(''), msg = ms[0];
    var mode = useRef(editing ? 'edit' : 'view'), mounted = useRef(false), viewRef = useRef(null), fieldRef = useRef(null), timer = useRef(null), alive = useRef(true), back = useRef(false), ptr = useRef(false);
    useEffect(function () { alive.current = true; return function () { alive.current = false; clearTimeout(timer.current); }; }, []);
    /* saveOnUnmount: smontato col campo aperto, la bozza cambiata si salva una volta, se è valida e non è appena stata rifiutata (richiesta 193); nel cleanup del layout il campo c'è ancora */
    var ro = !!p.readOnly, roShut = useRef(false);
    var last = useRef(null); last.current = { p: p, draft: draft, value: value, stato: stato };
    React.useLayoutEffect(function () { return function () {
      var l = last.current, q = l.p, f = fieldRef.current, vd = f && f.validity;
      if (!q.saveOnUnmount || !q.onSave || q.readOnly || mode.current !== 'edit' || l.stato === 'error' || (vd && (vd.badInput || vd.typeMismatch))) return;
      var next = q.trim === false || q.as === 'select' ? l.draft : l.draft.trim();
      if (next === l.value || !next.trim() && (q.cancelOnEmpty || q.required) || (q.validate && q.validate(next))) return;
      try { var r = q.onSave(next); if (r && typeof r.then === 'function') r.then(null, function () {}); } catch (e) {} /* l'errore non ha più dove mostrarsi: lo gestisce chi usa il componente */
    }; }, []);
    /* aperto o chiuso da fuori: si riparte dal valore, e chiuso da fuori non salva */
    var pe = useState(editing);
    if (pe[0] !== editing) {
      pe[1](editing);
      if (editing && mode.current === 'view') { mode.current = 'edit'; ds[1](value); ss[1]('idle'); ms[1](''); }
      else if (!editing && mode.current === 'edit') { mode.current = 'view'; ss[1]('idle'); ms[1](''); }
    }
    /* readOnly che arriva col campo aperto: la modifica si chiude come chiusa da fuori, senza salvare la bozza (richiesta 388) */
    var pr = useState(ro);
    if (pr[0] !== ro) {
      pr[1](ro);
      if (ro && mode.current === 'edit') { mode.current = 'view'; ss[1]('idle'); ms[1](''); roShut.current = true; if (!ctrl) es[1](false); }
      else if (!ro && editing && mode.current === 'view') { mode.current = 'edit'; ds[1](value); ss[1]('idle'); ms[1](''); }
    }
    useEffect(function () { if (roShut.current) { roShut.current = false; if (p.onEditingChange) p.onEditingChange(false); } }, [ro]);
    useEffect(function () {
      var first = !mounted.current; mounted.current = true;
      if (editing && fieldRef.current && (!first || p.autoFocus)) { fieldRef.current.focus(); if (typeof fieldRef.current.select === 'function') fieldRef.current.select(); }
      if (!editing && back.current) { back.current = false; if (viewRef.current) viewRef.current.focus(); }
    }, [editing]);
    function setEditing(v) { if (!ctrl) es[1](v); if (p.onEditingChange) p.onEditingChange(v); }
    function close(focusBack) { mode.current = 'view'; back.current = focusBack; setEditing(false); }
    function start() { if (p.disabled) return; clearTimeout(timer.current); mode.current = 'edit'; ds[1](value); ss[1]('idle'); ms[1](''); setEditing(true); }
    function fail(m) { mode.current = 'edit'; ss[1]('error'); ms[1](m || L.error); }
    function save(focusBack, v) {
      if (mode.current !== 'edit') return;
      var src = v != null ? v : draft, next = p.trim === false || sel ? src : src.trim();
      var vd = fieldRef.current && fieldRef.current.validity; /* un numero, una data o un'email che il browser non accetta: il campo vale "" o il testo com'è, e non si salva; un valore arrivato così e non toccato si lascia */
      if (vd && (vd.badInput || (vd.typeMismatch && next !== value))) { fail(L.invalid); return; }
      if (next === value || (p.cancelOnEmpty && !next.trim())) { ss[1]('idle'); close(focusBack); return; } /* cancelOnEmpty: il vuoto annulla e torna il valore di prima */
      if (p.required && !next) { fail(L.required); return; }
      var bad = p.validate ? p.validate(next) : null;
      if (bad) { fail(bad); return; }
      mode.current = 'saving'; ss[1]('saving'); ms[1]('');
      Promise.resolve().then(function () { return p.onSave ? p.onSave(next) : undefined; }).then(function () {
        if (!alive.current) return;
        close(focusBack && document.activeElement === fieldRef.current); ss[1]('saved'); /* il fuoco torna solo se è ancora nel campo */
        timer.current = setTimeout(function () { if (alive.current) ss[1](function (s) { return s === 'saved' ? 'idle' : s; }); }, 2500);
      }, function (e) { if (alive.current) fail(e && e.message); });
    }
    /* il tetto in caratteri, non in unità UTF-16 (richiesta 182), come maxlength: dell'inserimento entra ciò che ci sta, il resto del testo non si tocca, e un valore già oltre il tetto si può accorciare */
    function cap(v, prev, el) {
      var a = Array.from(v), b = Array.from(prev);
      if (!p.maxLength || a.length <= p.maxLength || a.length <= b.length) return v;
      var i = 0, j = 0, end = el && typeof el.selectionEnd === 'number' ? el.selectionEnd : -1;
      if (end >= 0) j = Math.min(b.length, Array.from(v.slice(end)).length); /* dopo il cursore c'è ciò che c'era dopo l'inserimento */
      else while (j < b.length && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
      while (i < b.length - j && a[i] === b[i]) i++;
      var put = a.slice(i, a.length - j).slice(0, Math.max(0, p.maxLength - i - j)), head = a.slice(0, i).concat(put).join('');
      var out = head + a.slice(a.length - j).join('');
      if (el) { el.value = out; try { el.setSelectionRange(head.length, head.length); } catch (e) {} } /* il cursore resta dopo ciò che è entrato */
      return out;
    }
    var pre = useRef('');
    function onKey(e) {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return; /* Invio ed Esc dell'IME confermano o annullano la composizione (richiesta 181) */
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (mode.current !== 'saving') { ss[1]('idle'); close(true); } }
      else if (e.key === 'Enter' && (!p.multiline || e.ctrlKey || e.metaKey)) { e.preventDefault(); save(true); }
    }
    var size = p.size === 'title' ? 'title' : 'body';
    /* truncate: su una riga con «…», il valore intero nel title per chi passa sopra; il lettore di schermo legge già il nome intero (richiesta 400). Non vale con multiline */
    var trunc = !!p.truncate && !p.multiline, tip = trunc && value ? String(shown(value)) : undefined;
    var errId = id + '-e', keysId = id + '-k';
    var body;
    if (ro) {
      /* readOnly: un valore che in questa pagina non si modifica, con l'aspetto degli altri (richiesta 388): testo, non un pulsante; vuoto e senza placeholder, «—» si vede e il lettore di schermo sente «valore non indicato», come nella DealCard (richiesta 259) */
      body = h('span', { className: cx('zr-inline-edit-value', !value && 'is-empty'), title: tip }, value ? (p.view ? p.view(value) : shown(value)) : p.placeholder ? p.placeholder
        : [h('span', { key: 'd', 'aria-hidden': true }, '—'), h('span', { key: 't', className: 'zr-visually-hidden' }, L.none)]);
      if (p.actions) body = h('div', { className: 'zr-inline-edit-row' }, body, h('span', { className: 'zr-inline-edit-actions' }, p.actions));
    } else if (editing) {
      var attrs = { ref: fieldRef, id: id, value: draft, className: 'zr-inline-edit-field', 'aria-label': p.label, 'aria-invalid': stato === 'error' || undefined, 'aria-busy': stato === 'saving' || undefined,
        'aria-describedby': cx(stato === 'error' && errId, keysId), readOnly: stato === 'saving', placeholder: p.placeholder, inputMode: p.inputMode, /* la tastiera al tocco senza cambiare il tipo: «decimal» per un importo, che non può essere type="number" (richiesta 447) */
        onChange: function (e) { ds[1](e.nativeEvent.isComposing ? e.target.value : cap(e.target.value, draft, e.target)); if (stato === 'error') { ss[1]('idle'); ms[1](''); } },
        onCompositionStart: function () { pre.current = draft; }, onCompositionEnd: function (e) { ds[1](cap(e.target.value, pre.current, e.target)); }, onKeyDown: onKey, onBlur: function () { save(false); } };
      /* la scelta col puntatore salva subito; con la tastiera le frecce la spostano (su Windows e Linux cambiano la select chiusa) e Invio o l'uscita salvano; mentre salva è ferma */
      var busy = stato === 'saving', known = opts.some(function (o) { return o.value === draft; });
      body = sel ? h('span', { className: 'zr-inline-edit-select' }, h('select', Object.assign({}, attrs, { readOnly: undefined, placeholder: undefined, inputMode: undefined, onCompositionStart: undefined, onCompositionEnd: undefined, 'aria-disabled': busy || undefined,
          onPointerDown: function () { ptr.current = true; }, onMouseDown: function (e) { if (busy) e.preventDefault(); },
          onKeyDown: function (e) { ptr.current = false; if (busy && e.key !== 'Tab') { e.preventDefault(); return; } onKey(e); },
          onChange: function (e) { if (mode.current !== 'edit') return; ds[1](e.target.value); if (ptr.current) save(true, e.target.value); } }),
          known ? null : h('option', { value: draft, disabled: true }, draft || p.placeholder || L.empty), /* senza valore, o con uno che non è fra le opzioni, nessuna opzione vera è già scelta */
          opts.map(function (o) { return h('option', { key: o.value, value: o.value, disabled: o.disabled }, o.label); })), h(Icon, { name: 'chevronDown', size: 16 }))
        : p.multiline ? h('textarea', Object.assign({ rows: p.rows || 3 }, attrs)) : h('input', Object.assign({ type: p.type || 'text' }, attrs));
    } else {
      body = h('button', { ref: viewRef, id: p.showLabel ? id + '-v' : undefined, type: 'button', className: cx('zr-inline-edit-view', !value && 'is-empty'), disabled: p.disabled, onClick: start,
        'aria-label': L.edit + ': ' + p.label + ', ' + (value ? shown(value) : p.placeholder || L.empty) }, /* a valore vuoto il nome porta anche il testo che si vede (richiesta 282) */
        h('span', { className: 'zr-inline-edit-text', title: tip }, value && p.view ? p.view(value) : shown(value) || p.placeholder || L.empty), p.disabled ? null : h(Icon, { name: 'edit', size: 14 }));
      /* view: come si vede il valore dentro il pulsante; actions: accanto, fuori dal clic che apre il campo (un link, «Chiama») (richiesta 192) */
      if (p.actions) body = h('div', { className: 'zr-inline-edit-row' }, body, h('span', { className: 'zr-inline-edit-actions' }, p.actions));
    }
    /* showLabel: l'etichetta si vede sopra, come negli altri campi (richiesta 388); in modifica è la label del campo, e il clic la lascia lì; in vista è legata al pulsante, e il clic apre il campo (il nome del pulsante resta il suo) */
    var lab = p.showLabel ? h('label', { id: id + '-l', htmlFor: ro ? undefined : editing ? id : id + '-v', className: 'zr-field-label zr-inline-edit-label',
        onMouseDown: editing && !ro ? function (e) { e.preventDefault(); } : undefined }, p.label)
      : ro ? h('span', { className: 'zr-visually-hidden' }, p.label + ' ') : null; /* sola lettura senza showLabel: il nome lo sente il lettore di schermo */
    if (ro) return h('div', { className: cx('zr-inline-edit', 'is-' + size, 'is-readonly', p.multiline && 'is-multiline', trunc && 'is-truncate', p.className) }, lab, body);
    return h('div', { className: cx('zr-inline-edit', 'is-' + size, editing && 'is-editing', stato === 'error' && 'is-error', p.multiline && 'is-multiline', trunc && 'is-truncate', p.className) },
      lab, body,
      editing && stato === 'error' ? h('p', { id: errId, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), msg) : null,
      editing ? h('p', { id: keysId, className: 'zr-inline-edit-keys' }, p.multiline ? L.keysMultiline : L.keys) : null,
      h('p', { className: cx('zr-inline-edit-status', stato === 'saved' && 'is-saved'), role: 'status' },
        stato === 'saving' ? L.saving : stato === 'saved' ? [h(Icon, { key: 'i', name: 'check', size: 14 }), h('span', { key: 't' }, L.saved)] : null));
  }

  /* ---------- Calendar: scegliere un giorno, il mese con gli eventi, la settimana al telefono (richiesta 140) ---------- */
  var CALENDAR_LABELS = { prevMonth: 'Mese precedente', nextMonth: 'Mese successivo', prevWeek: 'Settimana precedente', nextWeek: 'Settimana successiva', marked: 'disponibile',
    events: function (n) { return n === 1 ? '1 evento' : n + ' eventi'; }, more: function (n) { return '+' + n + ' altri'; } };
  /* lo spostamento di un evento del mese su un altro giorno, col puntatore e con la tastiera (richiesta 524), nella lingua dell'app; labels vince */
  var CALENDAR_MOVE_TEXTS = {
    it: { moveHint: 'Spazio per spostare l’evento: le frecce scelgono il giorno, Invio o Spazio lo lasciano, Esc annulla.', picked: '{event} preso. Le frecce scelgono il giorno, Invio o Spazio lo lasciano, Esc annulla.',
      moved: '{event} spostato a {day}.', refused: '{day} non è disponibile: {event} non si può lasciare qui.', cancelled: 'Spostamento di {event} annullato.', overdue: 'in ritardo', available: 'disponibile', unavailable: 'non disponibile' },
    en: { moveHint: 'Press Space to move the event: the arrow keys choose the day, Enter or Space drops it, Escape cancels.', picked: '{event} picked up. The arrow keys choose the day, Enter or Space drops it, Escape cancels.',
      moved: '{event} moved to {day}.', refused: '{day} is not available: {event} can’t be dropped here.', cancelled: 'Move of {event} cancelled.', overdue: 'overdue', available: 'available', unavailable: 'not available' },
    es: { moveHint: 'Pulsa Espacio para mover el evento: las flechas eligen el día, Intro o Espacio lo sueltan, Esc cancela.', picked: '{event} tomado. Las flechas eligen el día, Intro o Espacio lo sueltan, Esc cancela.',
      moved: '{event} movido a {day}.', refused: '{day} no está disponible: {event} no se puede soltar aquí.', cancelled: 'Movimiento de {event} cancelado.', overdue: 'atrasado', available: 'disponible', unavailable: 'no disponible' }
  };
  var DAY_MS = 86400000;
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function isoOfT(t) { var d = new Date(t); return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate()); }
  function tOfIso(iso) { var a = String(iso).split('-'); return Date.UTC(+a[0], +a[1] - 1, +(a[2] || 1)); }
  function addMonths(iso, n) {
    var a = iso.split('-'), y = +a[0], m = +a[1] - 1 + n, d = +a[2];
    var last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return isoOfT(Date.UTC(y, m, Math.min(d, last)));
  }
  function localTodayIso() { var n = new Date(); return n.getFullYear() + '-' + pad2(n.getMonth() + 1) + '-' + pad2(n.getDate()); }
  function Calendar(p) {
    var id = useId('cal');
    var loc = p.locale || 'it-IT';
    var L = Object.assign({}, CALENDAR_LABELS, p.labels || {});
    var variant = p.variant === 'month' || p.variant === 'week' ? p.variant : 'picker';
    var T = useCompLabels(CALENDAR_MOVE_TEXTS, p.labels, 'Calendar'), canMove = variant === 'month' && !!p.onEventMove;
    var ms = useState(null), mv = ms[0], mvRef = useRef(null), drag = useRef(null), tapWait = useRef(null), dragged = useRef(false), refocus = useRef(null), sd = useState('');
    mvRef.current = mv;
    function setMv(v) { mvRef.current = v; ms[1](v); }
    function say(t, o) { var x = tpl(t, o); sd[1](function (v) { return v === x ? x + '\u00a0' : x; }); } /* lo stesso annuncio due volte di fila si sente due volte (R3 e R1 della revisione del lotto 0620) */
    var today = p.today || localTodayIso();
    var ctrl = p.value !== undefined;
    var vs = useState(p.defaultValue || null), sel = ctrl ? p.value : vs[0];
    var mctrl = variant !== 'week' && p.month != null; /* il mese in vista dato da chi usa il calendario, con onMonthChange (richiesta 487) */
    var inMonth = function () { return sel && sel.slice(0, 7) === p.month ? sel : p.month + '-01'; };
    var cs = useState(mctrl ? inMonth() : sel || (p.defaultMonth ? p.defaultMonth + '-01' : today)), cursor = cs[0];
    var shown = useRef(null); /* in attesa del mese chiesto il cursore resta il giorno mostrato, non l'1 (richiesta 488) */
    if (mctrl && cursor.slice(0, 7) !== p.month) cursor = shown.current && shown.current.slice(0, 7) === p.month ? shown.current : inMonth();
    shown.current = cursor;
    var moveFocus = useRef(null), rootRef = useRef(null), asked = useRef([]), prevMonth = useRef(p.month); /* asked: i mesi chiesti a onMonthChange e non ancora arrivati */
    useEffect(function () { if (ctrl && p.value) cs[1](p.value); }, [p.value]);
    var wk = p.weekStartsOn != null ? p.weekStartsOn : 1;
    var dow = function (t) { return (new Date(t).getUTCDay() - wk + 7) % 7; };
    var ct = tOfIso(cursor);
    var from, n;
    if (variant === 'week') { from = ct - dow(ct) * DAY_MS; n = 7; }
    else {
      var first = tOfIso(cursor.slice(0, 7) + '-01');
      var days = new Date(Date.UTC(new Date(first).getUTCFullYear(), new Date(first).getUTCMonth() + 1, 0)).getUTCDate();
      from = first - dow(first) * DAY_MS;
      n = variant === 'picker' ? 42 : Math.ceil((dow(first) + days) / 7) * 7;
    }
    var fromIso = isoOfT(from), toIso = isoOfT(from + (n - 1) * DAY_MS);
    var month = cursor.slice(0, 7);
    useEffect(function () { if (p.onRangeChange) p.onRangeChange({ from: fromIso, to: toIso }); }, [fromIso, toIso]);
    useEffect(function () {
      /* il giorno che deve prendere il fuoco: col mese controllato arriva al render in cui il mese nuovo c'è; se il genitore dà un altro mese, il giorno del cursore;
         mai a chi ha il fuoco fuori dal calendario (richiesta 488) */
      var changed = mctrl && prevMonth.current !== p.month, q = asked.current, mid = false;
      prevMonth.current = p.month;
      if (changed) {
        var i = q.lastIndexOf(p.month);
        if (i >= 0 && i < q.length - 1) mid = true; /* la risposta a una richiesta di prima: si aspetta ancora l'ultima */
        else { q.length = 0; if (cs[0].slice(0, 7) !== p.month) cs[1](cursor); } /* l'ultimo mese chiesto, o un altro che il genitore ha scelto: il cursore è il suo */
      }
      var m = moveFocus.current, root = rootRef.current;
      if (!m || !root || (m.iso !== cursor && !changed)) return;
      if (!mid && !q.length) moveFocus.current = null; /* con mesi chiesti ancora in viaggio il bersaglio resta per l'ultima risposta */
      var a = document.activeElement;
      if (a && a !== document.body && !(root.contains(a) && a.classList.contains('zr-cal-day'))) { moveFocus.current = null; return; }
      var b = root.querySelector('[data-iso="' + cursor + '"]'); if (b) b.focus();
    }, [cursor, p.month]);
    useEffect(function () { /* Esc durante lo spostamento rende il fuoco all'evento, anche dopo il ritorno al suo mese (richiesta 524) */
      var r = refocus.current, root = rootRef.current; if (!r || !root) return;
      var b = root.querySelector('[data-ev="' + (window.CSS && CSS.escape ? CSS.escape(r) : r) + '"]'); if (b) { refocus.current = null; b.focus(); }
    });
    var fmt = function (o) { return new Intl.DateTimeFormat(loc, Object.assign({ timeZone: 'UTC' }, o)); };
    var fLong = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), fWdS = fmt({ weekday: 'short' }), fWdL = fmt({ weekday: 'long' });
    var titleText = fmt({ month: 'long', year: 'numeric' }).format(ct);
    titleText = titleText.charAt(0).toLocaleUpperCase(loc) + titleText.slice(1);
    var marked = p.marked || [], avail = variant === 'picker' && !!p.availability; /* availability: si sceglie solo un giorno di marked; gli altri grigi senza barra, detti «non disponibile» (richiesta 654) */
    var evs = {}; (p.events || []).forEach(function (e) { (evs[e.date] = evs[e.date] || []).push(e); });
    function shut(iso) { return (p.min && iso < p.min) || (p.max && iso > p.max) || (p.isDisabled ? !!p.isDisabled(iso) : false); }
    function off(iso) { return shut(iso) || (avail && marked.indexOf(iso) < 0); }
    function setCursor(iso, again) { /* anche verso il mese mostrato, se ne era stato chiesto un altro */
      var m = iso.slice(0, 7), q = asked.current, last = mctrl && q.length ? q[q.length - 1] : month;
      cs[1](iso); if (variant !== 'week' && p.onMonthChange && (m !== last || (mctrl && m !== p.month && again !== false))) { if (mctrl) q.push(m); p.onMonthChange(m); } /* un mese chiesto e mai arrivato si chiede di nuovo, non a ogni ripetizione del tasto tenuto premuto */
    }
    function aim(iso) { moveFocus.current = { iso: iso, month: month }; }
    function choose(iso) { if (off(iso)) return; moveFocus.current = null; if (iso !== cursor) aim(iso); setCursor(iso); if (!ctrl) vs[1](iso); if (p.onChange) p.onChange(iso); }
    function go(iso, focus, held) { if (iso === cursor) return; moveFocus.current = null; if (focus) aim(iso); setCursor(iso, !held); }
    /* un mese (o una settimana) tutto prima di min o tutto dopo max: le frecce e la tastiera non ci vanno (richiesta 487) */
    function outside(iso) {
      if (variant === 'week') { var w = tOfIso(iso) - dow(tOfIso(iso)) * DAY_MS; return !!((p.min && isoOfT(w + 6 * DAY_MS) < p.min) || (p.max && isoOfT(w) > p.max)); }
      var m = iso.slice(0, 7); return !!((p.min && m < p.min.slice(0, 7)) || (p.max && m > p.max.slice(0, 7)));
    }
    function step(k) { return variant === 'week' ? isoOfT(ct + k * 7 * DAY_MS) : addMonths(cursor, k); }
    function shift(k) { var t = step(k); if (!outside(t)) go(t, false); }
    var prevOff = outside(step(-1)), nextOff = outside(step(1));
    var evIndex = {}, target = mv ? (mv.ptr ? mv.to : cursor) : null;
    useEffect(function () { if (mv && mv.ptr && !evIndex[mv.key]) { holdEnd(drag.current); drag.current = null; setMv(null); } }); /* l'evento trascinato non c'è più (events cambiati durante il trascinamento): il trascinamento finisce (R6) */
    /* gli eventi che si spostano, e i giorni che li hanno, ascoltano il dito dal loro primo disegno, senza passive: Chromium decide quando il dito si posa se i suoi touchmove si possono fermare. Il giorno sempre, a ogni larghezza (il telefono girato non ridisegna il calendario; touchHold ferma la pagina solo a evento preso): sugli altri giorni la pagina scorre senza aspettare (richiesta 526, R4; terza lettura, R1) */
    useEffect(function () { var el = rootRef.current; if (canMove && el) el.querySelectorAll('.zr-cal-ev[data-ev]').forEach(function (b) { var c = b.closest('.zr-cal-cell'); b.addEventListener('touchmove', touchHold, { passive: false }); if (c) c.addEventListener('touchmove', touchHold, { passive: false }); }); }); /* sotto i 720 px il dito si posa accanto al punto: ascolta anche il giorno che ha i punti (N1) */
    useEffect(function () { return function () { holdEnd(drag.current); clearTimeout(tapWait.current); }; }, []); /* smontato mentre il dito tiene un evento: la copia e gli ascolti finiscono con lui */
    function dayText(iso) { return fLong.format(tOfIso(iso)); }
    function pick(f) { setMv({ ev: f.ev, key: f.key, from: f.from }); if (f.from !== cursor) go(f.from, false); say(T.picked, { event: f.ev.label }); }
    function endMove(m, back) { setMv(null); say(T.cancelled, { event: m.ev.label }); if (back) { if (m.from !== cursor) go(m.from, false); refocus.current = m.key; } }
    function place(m, t, keep) { /* un solo onEventMove per rilascio; mai su un giorno che non si può scegliere */
      if (!t || t === m.from) return endMove(m, keep);
      if (off(t)) { say(T.refused, { day: dayText(t), event: m.ev.label }); if (!keep) setMv(null); return; }
      setMv(null); p.onEventMove(m.ev, t); say(T.moved, { event: m.ev.label, day: dayText(t) });
    }
    function dayAt(x, y) { var el = document.elementFromPoint(x, y), root = rootRef.current, td = el && el.closest ? el.closest('.zr-cal-cell') : null; if (!td || !root || !root.contains(td)) return null; var b = td.querySelector('[data-iso]'); return b ? b.getAttribute('data-iso') : null; }
    function evDown(ev, e, key, iso, el) {
      var near = !!el; el = el || ev.currentTarget;
      if (drag.current || (ev.pointerType !== 'mouse' && touchBusy)) return; /* un puntatore alla volta: un secondo dito, il palmo o il mouse durante una presa non la tolgono al primo (revisione del lotto 0622, R1) */
      dragged.current = false; if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      var d = drag.current = { ev: e, key: key, from: iso, x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, pid: ev.pointerId, on: false, near: near };
      if (ev.pointerType !== 'mouse') { /* col dito e con la penna una pressione ferma di 250 ms prende l'evento, come le schede di DealPipeline e KanbanBoard; prima la pagina scorre (richiesta 526) */
        d.touch = true; touchState(true, false); d.el = el; d.timer = setTimeout(function () { holdTake(d); }, TOUCH_WAIT);
      }
      try { el.setPointerCapture(ev.pointerId); } catch (er) {}
    }
    /* sotto i 720 px l'evento è un punto di 6 px: col dito e con la penna la pressione ferma accanto al punto (entro 12 px dal centro) prende il punto più vicino, e nessuna area più larga copre i punti vicini, il «+N» o il giorno (revisione del lotto 0622, N1) */
    function cellDown(ev) {
      if (ev.pointerType === 'mouse' || drag.current || touchBusy || (ev.target.closest && ev.target.closest('button'))) return;
      var best = null, bd = 12, day = ev.currentTarget.querySelector('[data-iso]'), r0 = day && day.getBoundingClientRect();
      if (r0) bd = Math.min(bd, Math.hypot(Math.max(r0.left - ev.clientX, 0, ev.clientX - r0.right), Math.max(r0.top - ev.clientY, 0, ev.clientY - r0.bottom))); /* il numero del giorno è un candidato, dal suo bordo: il dito che lo manca di poco non prende un punto (terza lettura, R3) */
      ev.currentTarget.querySelectorAll('.zr-cal-ev, .zr-cal-more').forEach(function (b) { var r = b.getBoundingClientRect(), dd = Math.hypot(ev.clientX - r.left - r.width / 2, ev.clientY - r.top - r.height / 2); if (r.width < 48 && dd <= bd) { bd = dd; best = b; } });
      var f = best && evIndex[best.getAttribute('data-ev')]; if (f) evDown(ev, f.ev, f.key, f.from, best); /* il «+N» più vicino: niente presa, il tocco resta suo */
    }
    /* presa col dito: una copia dell'evento segue il dito, la pagina non scorre più (touchHold), e vicino ai bordi di ciò che scorre il dito lo fa scorrere */
    function holdTake(d) {
      if (drag.current !== d || !d.el.isConnected) { holdEnd(d); if (drag.current === d) drag.current = null; return; }
      var r = d.el.getBoundingClientRect(), g = d.el.cloneNode(true);
      ['data-ev', 'aria-describedby', 'id'].forEach(function (a) { g.removeAttribute(a); });
      g.setAttribute('aria-hidden', 'true'); g.setAttribute('tabindex', '-1'); g.inert = true; g.classList.add('zr-cal-ghost'); g.classList.remove('is-moving');
      var dot = r.width < 48; if (!dot) g.style.width = r.width + 'px'; /* sotto i 720 px l'evento è un punto: la copia ha il suo testo */
      d.dx = d.x - r.left; d.dy = d.y - r.top; d.ghost = g; document.body.appendChild(g);
      if (dot) { var gr = g.getBoundingClientRect(); d.dx = gr.width / 2; d.dy = gr.height + 16; } /* sopra il dito, che altrimenti la copre (R3) */
      holdFollow(d);
      d.on = true; touchState(true, true);
      d.block = function (e) { e.preventDefault(); }; addEventListener('contextmenu', d.block, true); addEventListener('selectstart', d.block, true);
      holdAim(d); d.raf = requestAnimationFrame(function roll() {
        var col = touchScroller(rootRef.current || d.el), page = col === document.scrollingElement || col === document.documentElement;
        var b = page ? { top: 0, bottom: innerHeight } : col.getBoundingClientRect(), vy = touchSpeed(d.y, Math.max(b.top, 0), Math.min(b.bottom, innerHeight));
        if (vy && d.moved) { col.scrollTop += vy; holdAim(d); } /* il bordo fa scorrere chi trascina, non chi tiene fermo il dito (terza lettura, R2) */
        d.raf = requestAnimationFrame(roll);
      });
    }
    function holdFollow(d) { if (d.ghost) d.ghost.style.transform = 'translate(' + Math.max(0, Math.min(d.x - d.dx, innerWidth - d.ghost.offsetWidth)) + 'px, ' + Math.max(0, d.y - d.dy) + 'px)'; } /* la copia resta nello schermo */
    function holdAim(d) { var t = dayAt(d.x, d.y), m = mvRef.current; if (!m || !m.ptr || m.to !== t) setMv({ ev: d.ev, key: d.key, from: d.from, to: t, ptr: true }); }
    function holdEnd(d) {
      if (!d || !d.touch || d.ended) return; d.ended = true;
      clearTimeout(d.timer); cancelAnimationFrame(d.raf);
      if (d.ghost && d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
      if (d.block) { removeEventListener('contextmenu', d.block, true); removeEventListener('selectstart', d.block, true); }
      touchState(false, false);
    }
    function evMove(ev) {
      var d = drag.current; if (!d || d.pid !== ev.pointerId || d.dead) return;
      if (d.touch) { /* prima della presa il dito che si muove fa scorrere la pagina: l'evento non si prende */
        if (!d.on) { if (Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > TOUCH_SLOP) { holdEnd(d); drag.current = null; } return; }
        d.x = ev.clientX; d.y = ev.clientY; if (Math.hypot(d.x - d.x0, d.y - d.y0) > TOUCH_SLOP) d.moved = true; holdFollow(d); holdAim(d); return;
      }
      if (!d.on) { if (Math.abs(ev.clientX - d.x) + Math.abs(ev.clientY - d.y) < 6) return; d.on = true; } /* sotto i 6 px è ancora un clic */
      var t = dayAt(ev.clientX, ev.clientY), m = mvRef.current; if (!m || !m.ptr || m.to !== t) setMv({ ev: d.ev, key: d.key, from: d.from, to: t, ptr: true });
    }
    function evUp(ev) {
      var d = drag.current; if (!d || d.pid !== ev.pointerId) return; drag.current = null; holdEnd(d);
      if (!d.on) { if (d.near) { dragged.current = true; setTimeout(function () { dragged.current = false; }, 400); } return; } /* il tocco breve accanto al punto non lo apre, in nessun browser: il clic che segue andrebbe al punto catturato solo in alcuni (terza lettura, R3) */
      var t = d.touch ? dayAt(d.x, d.y) : dayAt(ev.clientX, ev.clientY); /* col dito e con la penna il giorno è quello già segnato dal bordo (terza lettura, R6) */
      if (d.touch && !d.moved && !d.dead && t === d.from) { /* fermo e lasciato sul giorno di partenza (N2: non sul giorno accanto, che il bordo segnava) */ /* tenuto fermo e lasciato lì: è un tocco lento, e il clic è l'alternativa di chi non trascina (WCAG 2.5.7, R2); se il browser non lo manda dopo la pressione lunga, lo fa il calendario */
        setMv(null); clearTimeout(tapWait.current); tapWait.current = setTimeout(function () { tapWait.current = null; if (p.onEventClick) p.onEventClick(d.ev); }, 350); return;
      }
      dragged.current = true; setTimeout(function () { dragged.current = false; }, d.touch ? 400 : 0); /* il clic che segue il rilascio non apre l'evento (col dito il browser lo manda più tardi) */
      if (d.dead) return;
      place(d, t, false);
    }
    function evCancel() { var d = drag.current; drag.current = null; holdEnd(d); if (d && d.on) setMv(null); }
    function onKey(e) {
      var k = e.key, t = null;
      if (canMove) {
        var m = mvRef.current, evk = e.target && e.target.getAttribute ? e.target.getAttribute('data-ev') : null;
        if (m && k === 'Escape') { e.preventDefault(); e.stopPropagation(); if (m.ptr) { if (drag.current) { drag.current.dead = true; holdEnd(drag.current); } endMove(m, false); } else endMove(m, true); return; } /* Esc col puntatore: il rilascio che segue non apre l'evento */
        if (m && !m.ptr && (k === 'Enter' || k === ' ')) { e.preventDefault(); if (!e.repeat) place(m, cursor, true); return; }
        if (!m && evk && evIndex[evk] && (k === ' ' || (k === 'Enter' && !p.onEventClick))) { e.preventDefault(); if (!e.repeat) pick(evIndex[evk]); return; }
      }
      if (k === 'ArrowLeft') t = isoOfT(ct - DAY_MS);
      else if (k === 'ArrowRight') t = isoOfT(ct + DAY_MS);
      else if (k === 'ArrowUp' && variant !== 'week') t = isoOfT(ct - 7 * DAY_MS);
      else if (k === 'ArrowDown' && variant !== 'week') t = isoOfT(ct + 7 * DAY_MS);
      else if (k === 'Home') t = isoOfT(ct - dow(ct) * DAY_MS);
      else if (k === 'End') t = isoOfT(ct + (6 - dow(ct)) * DAY_MS);
      else if (k === 'PageUp') t = variant === 'week' ? isoOfT(ct - 7 * DAY_MS) : addMonths(cursor, e.shiftKey ? -12 : -1);
      else if (k === 'PageDown') t = variant === 'week' ? isoOfT(ct + 7 * DAY_MS) : addMonths(cursor, e.shiftKey ? 12 : 1);
      if (t) {
        e.preventDefault();
        if (!outside(t)) {
          /* Pagina su e giù verso un mese in parte fuori: il giorno sceglibile più vicino (richiesta 488) */
          if (k === 'PageUp' || k === 'PageDown') { if (p.min && t < p.min) t = p.min; if (p.max && t > p.max) t = p.max; }
          go(t, true, e.repeat);
          var mk = canMove ? mvRef.current : null; /* durante lo spostamento con la tastiera il giorno scelto si annuncia a ogni freccia */
          if (mk && !mk.ptr) say(off(t) ? T.refused : '{day}', { day: dayText(t), event: mk.ev.label });
        }
      }
    }
    function dayButton(iso, t, extra) {
      var dis = off(iso), list = evs[iso] || [], isMarked = marked.indexOf(iso) >= 0 && !(avail && dis);
      var name = fLong.format(t) + (avail ? ', ' + (dis ? T.unavailable : T.available) : isMarked ? ', ' + L.marked : '') + (list.length ? ', ' + L.events(list.length) : '');
      return h('button', { type: 'button', 'data-iso': iso, tabIndex: iso === cursor ? 0 : -1, className: cx('zr-cal-day', iso === sel && 'is-selected', iso === today && 'is-today', dis && (avail ? 'is-unavailable' : 'is-disabled'), isMarked && 'is-marked', avail && !dis && 'is-available'),
        'aria-label': name, 'aria-current': iso === today ? 'date' : undefined, 'aria-disabled': dis ? 'true' : undefined, 'aria-pressed': variant === 'week' ? iso === sel : undefined,
        onFocus: function () { if (iso !== cursor && (variant === 'week' || iso.slice(0, 7) === month)) setCursor(iso); }, /* le frecce ripartono dal giorno col fuoco; un giorno di un altro mese cambia mese solo al clic */ onClick: function () { choose(iso); } }, extra, h('span', { className: 'zr-cal-num' }, new Date(t).getUTCDate()), isMarked ? h('span', { className: 'zr-cal-dot', 'aria-hidden': true }) : null);
    }
    var titleId = id + '-t';
    var head = h('div', { className: 'zr-cal-head' },
      h('div', { id: titleId, className: 'zr-cal-title', 'aria-live': 'polite' }, titleText),
      h('div', { className: 'zr-cal-nav' },
        h(Button, { variant: 'ghost', size: 'sm', icon: 'chevronLeft', 'aria-label': variant === 'week' ? L.prevWeek : L.prevMonth, 'aria-disabled': prevOff ? true : undefined, onClick: function () { shift(-1); } }),
        h(Button, { variant: 'ghost', size: 'sm', icon: 'chevron', 'aria-label': variant === 'week' ? L.nextWeek : L.nextMonth, 'aria-disabled': nextOff ? true : undefined, onClick: function () { shift(1); } })));
    var body;
    if (variant === 'week') {
      body = h('div', { role: 'group', 'aria-labelledby': titleId, className: 'zr-cal-week', onKeyDown: onKey },
        Array.from({ length: 7 }, function (_, i) {
          var t = from + i * DAY_MS, iso = isoOfT(t);
          return h('div', { key: iso, className: 'zr-cal-week-cell' }, dayButton(iso, t, h('span', { className: 'zr-cal-wd', 'aria-hidden': true }, fWdS.format(t))));
        }));
    } else {
      var rows = [];
      for (var r = 0; r < n / 7; r++) {
        rows.push(h('tr', { key: r }, Array.from({ length: 7 }, function (_, i) {
          var t = from + (r * 7 + i) * DAY_MS, iso = isoOfT(t), out = iso.slice(0, 7) !== month, list = evs[iso] || [];
          var max = p.maxEvents || 3, shown = list.length > max ? list.slice(0, max - 1) : list;
          return h('td', { key: iso, role: 'gridcell', 'aria-selected': iso === sel, className: cx('zr-cal-cell', out && 'is-outside', target === iso && (off(iso) ? 'is-drop-off' : 'is-drop')), onPointerDown: canMove && list.length ? cellDown : undefined },
            dayButton(iso, t),
            variant === 'month' && list.length ? h('ul', { className: 'zr-cal-evs' },
              shown.map(function (e, k) {
                var tone = TONES.indexOf(e.tone) >= 0 ? e.tone : 'pine';
                var ek = iso + '|' + (e.id != null ? e.id : k), cls = cx('zr-cal-ev', 'zr-cal-ev-' + tone, e.overdue && 'is-overdue', mv && mv.key === ek && 'is-moving');
                var c = p.renderEvent ? p.renderEvent(e) : e.label; /* renderEvent: il contenuto dell'evento lo dà il modulo (richiesta 524) */
                if (e.overdue) c = [h(Icon, { key: 'i', name: 'clock', size: 12 }), h('span', { key: 't' }, c), h('span', { key: 's', className: 'zr-visually-hidden' }, ', ' + T.overdue)]; /* in ritardo: corallo, l'orologio e il testo, mai il solo colore */
                if (canMove) evIndex[ek] = { ev: e, key: ek, from: iso };
                return h('li', { key: e.id || k }, p.onEventClick || canMove
                  ? h('button', Object.assign({ type: 'button', tabIndex: iso === cursor ? 0 : -1, className: cls, onClick: function () { if (tapWait.current) { clearTimeout(tapWait.current); tapWait.current = null; } if (dragged.current) return; if (p.onEventClick) p.onEventClick(e); } },
                      canMove ? { 'data-ev': ek, 'aria-describedby': id + '-mh', onPointerDown: function (ev) { evDown(ev, e, ek, iso); }, onPointerMove: evMove, onPointerUp: evUp, onPointerCancel: evCancel, onLostPointerCapture: function (ev) { var d = drag.current; if (d && d.pid === ev.pointerId) evCancel(); } } : null), c)
                  : h('span', { className: cls }, c));
              }),
              list.length > shown.length ? h('li', { key: 'more' }, h('button', { type: 'button', tabIndex: iso === cursor ? 0 : -1, className: 'zr-cal-more', onClick: function () { if (p.onMore) p.onMore(iso); else choose(iso); } }, L.more(list.length - shown.length))) : null) : null);
        })));
      }
      body = h('table', { role: 'grid', 'aria-labelledby': titleId, className: 'zr-cal-grid', onKeyDown: onKey },
        h('thead', null, h('tr', null, Array.from({ length: 7 }, function (_, i) { var t = from + i * DAY_MS; return h('th', { key: i, scope: 'col', abbr: fWdL.format(t) }, fWdS.format(t)); }))),
        h('tbody', null, rows));
    }
    /* chi porta il fuoco fuori dal calendario non se lo vede riportare dal mese che arriva dopo; un giorno tolto dal cambio di mese non conta (Chromium dà focusout anche lì) */
    function onOut(e) { var t = e.target, r = e.relatedTarget, root = rootRef.current; if (root && r && root.contains(r)) return; Promise.resolve().then(function () { if (t.isConnected && !(rootRef.current && rootRef.current.contains(document.activeElement))) { moveFocus.current = null; var m = mvRef.current; if (m && !m.ptr) endMove(m, false); } }); } /* il fuoco che esce annulla lo spostamento con la tastiera */
    return h('div', { ref: rootRef, className: cx('zr-cal', 'is-' + variant, p.className, mv && mv.ptr && 'is-dragging', mv && mv.ptr && mv.to && off(mv.to) && 'is-no-drop'), onBlur: onOut }, head, body,
      canMove ? h('span', { id: id + '-mh', hidden: true }, T.moveHint) : null,
      canMove ? h('span', { className: 'zr-visually-hidden', role: 'status', 'aria-live': 'polite' }, sd[0]) : null);
  }

  /* ---------- DateField: una data, una data con l'ora o un intervallo, scritti a mano o scelti dal calendario ancorato al campo (richiesta 346) ---------- */
  var DATE_FIELD_LABELS = { open: 'Apri il calendario', choose: 'Scegli la data', today: 'Oggi', clear: 'Togli la data', done: 'Fatto', time: 'Ora', from: 'Dal', to: 'Al',
    placeholder: 'gg/mm/aaaa', placeholderTime: 'gg/mm/aaaa hh:mm', timePlaceholder: 'hh:mm', required: 'Scrivi la data.', invalid: 'Scrivi la data come gg/mm/aaaa.',
    invalidTime: 'Scrivi la data e l’ora come gg/mm/aaaa hh:mm.', timeInvalid: 'Scrivi l’ora come hh:mm.', unavailable: 'Questa data non è disponibile.',
    afterTo: 'Il «Dal» non può venire dopo l’«Al».', beforeFrom: 'L’«Al» non può venire prima del «Dal».', prevMonth: 'Mese precedente', nextMonth: 'Mese successivo', locale: 'it-IT' };
  var DATE_FIELD_TEXTS = { it: DATE_FIELD_LABELS, /* nella lingua dell'app, da LabelsProvider o dalla pagina, come InlineEdit; labels vince */
    en: { open: 'Open the calendar', choose: 'Choose the date', today: 'Today', clear: 'Remove the date', done: 'Done', time: 'Time', from: 'From', to: 'To',
      placeholder: 'dd/mm/yyyy', placeholderTime: 'dd/mm/yyyy hh:mm', timePlaceholder: 'hh:mm', required: 'Enter the date.', invalid: 'Enter the date as dd/mm/yyyy.',
      invalidTime: 'Enter the date and time as dd/mm/yyyy hh:mm.', timeInvalid: 'Enter the time as hh:mm.', unavailable: 'This date isn’t available.',
      afterTo: '“From” can’t be after “To”.', beforeFrom: '“To” can’t be before “From”.', prevMonth: 'Previous month', nextMonth: 'Next month', locale: 'en-GB' },
    es: { open: 'Abrir el calendario', choose: 'Elige la fecha', today: 'Hoy', clear: 'Quitar la fecha', done: 'Hecho', time: 'Hora', from: 'Desde', to: 'Hasta',
      placeholder: 'dd/mm/aaaa', placeholderTime: 'dd/mm/aaaa hh:mm', timePlaceholder: 'hh:mm', required: 'Escribe la fecha.', invalid: 'Escribe la fecha como dd/mm/aaaa.',
      invalidTime: 'Escribe la fecha y la hora como dd/mm/aaaa hh:mm.', timeInvalid: 'Escribe la hora como hh:mm.', unavailable: 'Esta fecha no está disponible.',
      afterTo: '«Desde» no puede ser posterior a «Hasta».', beforeFrom: '«Hasta» no puede ser anterior a «Desde».', prevMonth: 'Mes anterior', nextMonth: 'Mes siguiente', locale: 'es-ES' } };
  var DF_DMY = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/, DF_YMD = /^(\d{4})-(\d{1,2})-(\d{1,2})$/, DF_HM = /^([01]?\d|2[0-3])[:.]([0-5]\d)$/;
  /* gg/mm/aaaa (anche con - o .) o aaaa-mm-gg → aaaa-mm-gg; null se il giorno non esiste (31/02) */
  function dfDay(s) {
    var m = DF_DMY.exec(s), y, mo, d;
    if (m) { d = +m[1]; mo = +m[2]; y = +m[3]; } else if ((m = DF_YMD.exec(s))) { y = +m[1]; mo = +m[2]; d = +m[3]; } else return null;
    var t = new Date(Date.UTC(y, mo - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? y + '-' + pad2(mo) + '-' + pad2(d) : null;
  }
  function dfTime(s) { var m = DF_HM.exec(s); return m ? pad2(+m[1]) + ':' + m[2] : null; }
  /* un valore dei dati, comunque scritto (aaaa-mm-gg, gg/mm/aaaa, con o senza l'ora; secondi e fuso si ignorano) → il valore del campo; '' se non è una data */
  function dfNorm(v, timed) {
    var s = String(v == null ? '' : v).trim(), m = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{1,2}[:.]\d{2}))?/.exec(s) || /^(\S+)(?:\s+(\d{1,2}[:.]\d{2}))?$/.exec(s), d = m && dfDay(m[1]);
    if (!d) return '';
    return timed ? d + 'T' + ((m[2] && dfTime(m[2])) || '00:00') : d;
  }
  function dfShow(v, timed) { return v ? v.slice(8, 10) + '/' + v.slice(5, 7) + '/' + v.slice(0, 4) + (timed && v.length > 10 ? ' ' + v.slice(11, 16) : '') : ''; }
  /* la data come la scrive il DateField: la stessa dfNorm che legge i dati e la stessa dfShow che li mostra nel campo, gg/mm/aaaa in ogni lingua (e con mode 'datetime' l'ora dopo); '' se non è una data (richiesta 478).
     Con mode 'short' la forma corta dei registri, giorno e mese abbreviato nella lingua dell'app (options.locale, altrimenti <html lang>, mai quella del browser), l'anno solo se non è quello di oggi: «7 dic», «Dec 7, 2025» (richiesta 484) */
  function dfShort(d, locale) {
    var l = locale || typeof document !== 'undefined' && document.documentElement.lang || 'it', y = +d.slice(0, 4), o = { day: 'numeric', month: 'short', timeZone: 'UTC', calendar: 'gregory', numberingSystem: 'latn' }; /* il calendario e le cifre di tutti: l'anno che si confronta è gregoriano */
    if (y !== new Date().getFullYear()) o.year = 'numeric';
    var t = new Date(Date.UTC(y, +d.slice(5, 7) - 1, +d.slice(8, 10)));
    try { if (!Intl.DateTimeFormat.supportedLocalesOf([l]).length) l = 'it'; } catch (e) { l = 'it'; } /* una lingua che il browser non conosce, o scritta male: la forma italiana, mai quella del browser */
    return new Intl.DateTimeFormat(l, o).format(t);
  }
  function formatDate(value, options) { var mode = options && options.mode, timed = mode === 'datetime'; if (mode === 'short') { var d = dfNorm(value, false); return d ? dfShort(d, options.locale) : ''; } return dfShow(dfNorm(value, timed), timed); }
  /* il riquadro ancorato al campo: il calendario, l'ora (datetime), «Oggi», «Togli la data», «Fatto»; segue il campo quando la pagina scorre */
  function DateFieldPop(p) {
    var L = p.L, ref = useRef(null), timed = p.timed, last = useRef(p), shown = useRef(null); last.current = p;
    var ds = useState(p.value ? p.value.slice(0, 10) : null), day = ds[0];
    var ts = useState(p.value && p.value.length > 10 ? p.value.slice(11, 16) : '09:00'), time = ts[0];
    var es = useState(''), terr = es[0];
    var follow = useState(0)[1];
    useEffect(function () {
      var root = ref.current, g = root && (root.querySelector('.zr-cal-day[tabindex="0"]') || root.querySelector('.zr-cal-day'));
      if (g) try { g.focus({ preventScroll: true }); } catch (e) { g.focus(); }
      function out(e) { var q = last.current; if (ref.current && !onTip(e) && !ref.current.contains(e.target) && !(q.anchor && q.anchor.contains(e.target))) q.onClose(false); }
      var raf = 0;
      function move(e) { if (e && e.type === 'scroll' && ref.current && e.target instanceof Node && ref.current.contains(e.target)) return; if (!raf) raf = requestAnimationFrame(function () { raf = 0; follow(function (n) { return n + 1; }); }); }
      var t = setTimeout(function () { document.addEventListener('pointerdown', out); }, 0);
      var v = window.visualViewport;
      window.addEventListener('resize', move); document.addEventListener('scroll', move, true); if (v) { v.addEventListener('resize', move); v.addEventListener('scroll', move); }
      return function () { clearTimeout(t); document.removeEventListener('pointerdown', out); window.removeEventListener('resize', move); document.removeEventListener('scroll', move, true); if (v) { v.removeEventListener('resize', move); v.removeEventListener('scroll', move); } if (raf) cancelAnimationFrame(raf); };
    }, []);
    /* il giorno `g` nella parte del calendario che si vede, sotto l'intestazione ferma */
    function see(cal, g) {
      var c = cal.getBoundingClientRect(), b = g.getBoundingClientRect(), top = c.top + (parseFloat(cal.style.scrollPaddingTop) || 0);
      var end = c.bottom - (parseFloat(cal.style.scrollPaddingBottom) || 4); if (b.top < top) cal.scrollTop += b.top - top; else if (b.bottom > end) cal.scrollTop += b.bottom - end;
    }
    /* sotto il campo se ci sta, altrimenti sopra, altrimenti dal lato con più spazio: lì scorrono solo le settimane, e il mese, l'ora e i pulsanti restano in vista (richiesta 611).
       Se nemmeno quel lato basta per due settimane copre il campo; dentro la finestra che si vede (la tastiera del telefono la accorcia) a 8 px dai bordi */
    React.useLayoutEffect(function () {
      var m = ref.current, a = p.anchor; if (!m || !a || !document.contains(a)) return;
      var r = a.getBoundingClientRect(), vw = document.documentElement.clientWidth || window.innerWidth || 1024, vh = window.innerHeight || 768;
      var top0 = 0, bot0 = vh;
      for (var c = a.parentElement; c && c !== document.body; c = c.parentElement) { var cs = getComputedStyle(c); if (cs.overflowY !== 'visible' || cs.overflowX !== 'visible') { var cr = c.getBoundingClientRect(); top0 = Math.max(top0, cr.top); bot0 = Math.min(bot0, cr.bottom); } }
      if (r.bottom < top0 || r.top > bot0) { p.onClose(false); return; } /* il campo è uscito dalla finestra o dal contenitore che scorre: il riquadro non resta sopra la pagina */
      var v = window.visualViewport; if (v && v.scale > 1.05) v = null; /* con la pagina ingrandita dalle dita la finestra che si vede è un pezzo della pagina: non conta */
      var y0 = v ? Math.max(0, v.offsetTop) : 0; if (v) vh = Math.min(vh, y0 + v.height);
      m.style.maxHeight = ''; m.style.overflowY = '';
      var cal = m.firstElementChild, fit = m.classList.contains('is-fit'), rest = m.getBoundingClientRect().height - cal.getBoundingClientRect().height, hgt = rest + (fit ? cal.scrollHeight : cal.getBoundingClientRect().height);
      var lo = Math.max(r.bottom + 6, y0 + 8), hi = Math.min(r.top - 6, vh - 8), below = vh - 8 - lo, above = hi - 8 - y0, top, max = 0; /* il campo può stare sotto la tastiera: lo spazio è solo quello che si vede */
      if (hgt <= below) top = lo;
      else if (hgt <= above) top = hi - hgt;
      else {
        var head = cal.querySelector('.zr-cal-head'), body = cal.querySelector('tbody'), week = body.rows[0].getBoundingClientRect().height, hh = head.getBoundingClientRect().height + (fit ? 0 : 16), fixed = hh + body.parentNode.tHead.getBoundingClientRect().height, dn = below >= above;
        max = dn ? below : above; if (!fit) rest -= 8; /* quando scorre ha 4 px sopra e sotto in più, e rientra di altrettanto: l'anello del giorno non si taglia */
        if (max < rest + fixed + 2.5 * week) { dn = null; max = vh - y0 - 16; } /* copre il campo */
        if (hgt <= max) max = 0;
        else if (max < rest + fixed + 1.5 * week) { m.style.overflowY = 'auto'; m.style.maxHeight = max + 'px'; hgt = max; max = 0; } /* nemmeno così (il telefono in orizzontale con la tastiera): scorre il riquadro intero */
        else hgt = max = Math.floor(rest + fixed + (Math.floor((max - rest - fixed) / week - .5) + .5) * week); /* l'ultima settimana si vede a metà: si capisce che sotto ce ne sono altre */
        top = dn === null ? Math.max(y0 + 8, Math.min(lo, vh - 8 - hgt)) : dn ? lo : hi - hgt;
      }
      if (fit !== !!max) m.classList.toggle('is-fit', !!max);
      if (max) {
        var was = cal.style.height, g = cal.contains(document.activeElement) && document.activeElement.closest('.zr-cal-day') || cal.querySelector('.zr-cal-day[tabindex="0"]');
        cal.style.setProperty('--zr-cal-head', hh + 'px'); cal.style.setProperty('--zr-cal-top', fixed + 'px'); cal.style.scrollPaddingTop = fixed + 'px'; cal.style.scrollPaddingBottom = week / 2 + 'px'; cal.style.height = max - rest + 'px';
        cal.style.paddingRight = ''; cal.style.paddingRight = Math.max(0, parseFloat(getComputedStyle(cal).paddingRight) - (cal.offsetWidth - cal.clientWidth)) + 'px'; /* la barra di scorrimento sta nel margine del riquadro, non sopra la domenica */
        if (g && (was !== cal.style.height || shown.current !== day)) see(cal, g); /* anche il giorno scelto con un clic su una settimana che si vede a metà */
        shown.current = day;
      } else if (fit) cal.style.height = cal.style.scrollPaddingTop = cal.style.scrollPaddingBottom = cal.style.paddingRight = '';
      m.style.top = Math.max(y0 + 8, top) + 'px';
      if (m.style.overflowY) { var ae = document.activeElement; if (ae !== m && m.contains(ae)) { var f = ae.getBoundingClientRect(), b = m.getBoundingClientRect(); if (f.bottom > b.bottom - 4) m.scrollTop += f.bottom - b.bottom + 4; else if (f.top < b.top + 4) m.scrollTop += f.top - b.top - 4; } } /* scorre il riquadro intero: il campo in cui si scrive resta in vista */
      m.style.left = Math.max(8, Math.min(r.left, vw - m.getBoundingClientRect().width - 8)) + 'px';
    });
    function pick(d, t) {
      if (!timed) { p.onPick(d); return; }
      var tt = dfTime(String(t).trim()); if (!tt) { es[1](L.timeInvalid); return; }
      p.onPick(d + 'T' + tt);
    }
    var today = p.today, month = !day && p.min && today < p.min ? p.min.slice(0, 7) : !day && p.max && today > p.max ? p.max.slice(0, 7) : undefined;
    return h('div', { ref: ref, id: p.id, role: 'dialog', 'aria-label': L.choose + (p.label ? ': ' + p.label : ''), className: 'zr-datefield-pop',
      onKeyDown: function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); p.onClose(true); } }, /* Esc chiude il riquadro e non il Dialog che lo contiene */
      onKeyUp: function (e) { var m = ref.current, g = m && m.classList.contains('is-fit') && e.target.closest('.zr-cal-day'); if (g) see(m.firstElementChild, g); }, /* con le frecce e col Tab il giorno col fuoco resta in vista */
      onClick: function (e) { var m = ref.current; if (m && m.classList.contains('is-fit') && e.target.closest('.zr-cal-nav')) m.firstElementChild.scrollTop = 0; }, /* il mese nuovo si legge dalla prima settimana */
      onBlur: function (e) { var n = e.relatedTarget; if (n && ref.current && !ref.current.contains(n) && !(p.anchor && p.anchor.contains(n))) p.onClose(false); } }, /* il Tab che esce chiude */
      h(Calendar, { value: day, today: today, defaultMonth: month, weekStartsOn: 1, locale: L.locale, min: p.min, max: p.max, isDisabled: p.isDisabled, labels: { prevMonth: L.prevMonth, nextMonth: L.nextMonth },
        onChange: function (d) { ds[1](d); if (!timed) pick(d); } }),
      timed ? h(Field, { className: 'zr-datefield-time', label: L.time, value: time, placeholder: L.timePlaceholder, autoComplete: 'off', error: terr || undefined,
        onChange: function (e) { ts[1](e.target.value); if (terr) es[1](''); }, onKeyDown: function (e) { if (e.key === 'Enter') { e.preventDefault(); if (day) pick(day, time); } } }) : null,
      h('div', { className: 'zr-datefield-actions' },
        h(Button, { variant: 'ghost', size: 'sm', disabled: p.off(today), onClick: function () { ds[1](today); pick(today, time); } }, L.today),
        p.clearable ? h(Button, { variant: 'ghost', size: 'sm', onClick: function () { p.onPick(''); } }, L.clear) : null,
        timed ? h(Button, { size: 'sm', className: 'zr-datefield-done', disabled: !day, onClick: function () { pick(day, time); } }, L.done) : null));
  }
  function DateFieldOne(p) {
    var L = p.L, timed = p.mode === 'datetime';
    var own = useId('dtf'), id = p.id || own, popId = id + '-pop';
    var ctrl = p.value !== undefined;
    var is = useState(function () { return dfNorm(p.defaultValue, timed); }), val = ctrl ? dfNorm(p.value, timed) : is[0];
    var ts = useState(function () { return dfShow(val, timed); }), text = ts[0];
    var es = useState(''), err = es[0];
    var os = useState(false), open = os[0];
    var boxRef = useRef(null), inRef = useRef(null);
    React.useLayoutEffect(function () { ts[1](dfShow(val, timed)); es[1](''); }, [val]);
    var today = p.today || localTodayIso();
    function off(iso) { return !!((p.min && iso < p.min) || (p.max && iso > p.max) || (p.isDisabled && p.isDisabled(iso))); }
    function commit(v) { if (!ctrl) is[1](v); ts[1](dfShow(ctrl ? val : v, timed)); /* controllato: il testo segue value, che cambia solo se chi usa il campo lo accetta */ es[1](''); if (p.onChange && v !== val) p.onChange(v); }
    /* il testo scritto: la data (e l'ora) che dice, o l'errore da mostrare sotto il campo */
    function check(s) {
      var t = String(s).trim();
      if (!t) return !val || !p.required ? { v: '' } : { err: L.required };
      var a = /^(\S+)(?:\s+(\S+))?$/.exec(t), d = a && dfDay(a[1]), tm = '';
      if (!d) return { err: timed ? L.invalidTime : L.invalid };
      if (timed) { tm = a[2] ? dfTime(a[2]) : null; if (!tm) return { err: L.invalidTime }; }
      else if (a[2]) return { err: L.invalid };
      if (off(d)) return { err: p.offMessage ? p.offMessage(d) : L.unavailable };
      return { v: timed ? d + 'T' + tm : d };
    }
    React.useLayoutEffect(function () { var i = inRef.current; if (i && i.setCustomValidity) i.setCustomValidity(text !== dfShow(val, timed) && check(text).err || ''); }); /* il form non parte con la data di prima mentre il campo ne mostra un'altra; un valore dei dati non blocca */
    var said = useRef('');
    useEffect(function () { if (said.current !== err) { said.current = err; if (p.onInvalid) p.onInvalid(err); } }, [err]); /* chi salva da un clic sa che il campo ha un errore ('' quando sparisce) */
    function confirm() { var r = check(text); if (r.err) { es[1](r.err); return false; } commit(r.v); return true; }
    /* Invio col calendario chiuso: confermata la data, il form parte con quella, dopo che il valore è arrivato nel campo nascosto e in chi lo controlla (richiesta 383) */
    var sendRef = useRef(false), sends = useState(0);
    function send() { var i = inRef.current, f = i && i.form; if (!f) return; if (f.requestSubmit) f.requestSubmit(); else { var b = f.querySelector('button:not([type]), button[type="submit"], input[type="submit"]'); if (b) b.click(); } }
    useEffect(function () { if (sendRef.current) { sendRef.current = false; send(); } });
    function close(back) { os[1](false); if (back) setTimeout(function () { if (inRef.current) inRef.current.focus(); }, 0); }
    function openPop() { if (p.disabled) return; confirm(); os[1](true); }
    var shown = p.error || err, desc = shown || p.hint ? id + '-d' : undefined, beside = p.calendar === 'beside'; /* calendar="beside": il pulsante fuori dal contorno del campo, accanto, col suo (richiesta 477) */
    var field = h('input', { ref: inRef, id: id, type: 'text', role: 'combobox', 'aria-autocomplete': 'none', 'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': open ? popId : undefined, autoComplete: 'off', value: text, placeholder: p.placeholder || (timed ? L.placeholderTime : L.placeholder),
          disabled: p.disabled, required: p.required, 'aria-label': p.label ? undefined : p['aria-label'], 'aria-describedby': describedBy(cx(desc, p.describedBy), p), 'aria-invalid': !!(shown || p.invalid) || undefined,
          onChange: function (e) { ts[1](e.target.value); if (err) es[1](''); },
          onInvalid: function () { var r = check(text); if (r.err) es[1](r.err); }, /* il browser ha fermato il form: l'errore si vede anche senza essere usciti dal campo */
          onBlur: function () { if (!open) confirm(); }, /* anche verso il pulsante del calendario: la data scritta si controlla appena si esce */
          onKeyDown: function (e) {
            if (e.key === 'Enter') { e.preventDefault(); if (!confirm()) return; if (open) close(false); else if (!e.repeat && !e.nativeEvent.isComposing) { sendRef.current = true; sends[1](function (n) { return n + 1; }); } } /* Invio non manda il form con la data di prima: aperto chiude il riquadro, chiuso conferma e poi manda il form (richiesta 383) */
            else if (e.key === 'ArrowDown' && !open) { e.preventDefault(); openPop(); }
            else if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(false); } } });
    var calBtn = h('button', { type: 'button', className: beside ? 'zr-btn zr-btn-secondary zr-btn-md zr-btn-icon zr-datefield-beside' : 'zr-datefield-open', disabled: p.disabled, 'aria-label': L.open + (p.label || p['aria-label'] ? ': ' + (p.label || p['aria-label']) : ''),
          'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': open ? popId : undefined,
          onKeyDown: function (e) { if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(false); } }, /* come nel campo: chiude il riquadro, non il Dialog */
          onClick: function () { if (open) close(true); else openPop(); } }, h(Icon, { name: 'calendar', size: 18 }));
    return h('div', { className: cx('zr-field', 'zr-datefield', beside && 'is-beside', beside && timed && 'is-timed', shown && 'is-error', p.className) },
      p.label ? h('label', { htmlFor: id, className: 'zr-field-label' }, p.label, p.required ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      beside ? h('div', { ref: boxRef, className: 'zr-datefield-row' }, h('div', { className: 'zr-input' }, field), calBtn) /* il riquadro si àncora alla riga, che contiene anche il pulsante: il clic sul pulsante non lo chiude prima di riaprirlo */
        : h('div', { ref: boxRef, className: 'zr-input zr-datefield-box' }, field, calBtn),
      p.name ? h('input', { type: 'hidden', name: p.name, value: val }) : null, /* in un form che si manda, il valore dei dati */
      shown ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), shown)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null,
      open ? h(DateFieldPop, { id: popId, anchor: boxRef.current, L: L, timed: timed, value: val, label: p.label || p['aria-label'], today: today, min: p.min, max: p.max, isDisabled: p.isDisabled,
        off: off, clearable: !p.required && !!val, onPick: function (v) { commit(v); close(true); }, onClose: function (back) { confirm(); close(back); } }) : null);
  }
  /* l'intervallo: «Dal» e «Al» legati, l'«Al» non viene prima del «Dal»; il valore è { from, to } */
  function DateFieldRange(p) {
    var L = p.L, gid = useId('dtr'), ctrl = p.value !== undefined;
    function norm(o) { o = o || {}; return { from: dfNorm(o.from, false), to: dfNorm(o.to, false) }; }
    var is = useState(function () { return norm(p.defaultValue); }), v = ctrl ? norm(p.value) : is[0];
    var cur = useRef(v); cur.current = v;
    var errs = useRef({ from: '', to: '', said: '' });
    function invalid(k, m) { var e = errs.current; e[k] = m; var g = e.from || e.to; if (g !== e.said) { e.said = g; if (p.onInvalid) p.onInvalid(g); } } /* onInvalid parla del gruppo: '' quando nessuno dei due ha un errore */
    function set(k, x) { var n = Object.assign({}, cur.current); n[k] = x; cur.current = n; if (!ctrl) is[1](n); if (p.onChange) p.onChange(n); }
    var fromMax = v.to && (!p.max || v.to < p.max) ? v.to : p.max, toMin = v.from && (!p.min || v.from > p.min) ? v.from : p.min;
    var desc = p.error || p.hint ? gid + '-d' : undefined;
    function part(k, label, min, max, msg) {
      return h(DateFieldOne, { L: L, mode: 'date', label: label, value: v[k], required: p.required, disabled: p.disabled, min: min, max: max, isDisabled: p.isDisabled, today: p.today, name: p.name && p.name[k], calendar: p.calendar,
        offMessage: msg, onInvalid: function (m) { invalid(k, m); }, invalid: !!p.error, describedBy: p.error ? desc : undefined,
        error: k === 'to' && v.from && v.to && v.to < v.from ? L.beforeFrom : undefined, onChange: function (x) { set(k, x); } }); /* l'errore del gruppo arriva ai due campi; i dati rovesciati si segnalano sotto l'«Al» */
    }
    return h('fieldset', { id: p.id, className: cx('zr-datefield-range', p.error && 'is-error', p.className), 'aria-describedby': describedBy(desc, p) },
      p.label || p['aria-label'] ? h('legend', { className: cx('zr-field-label', !p.label && 'zr-visually-hidden') }, p.label || p['aria-label'], p.required && p.label ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      h('div', { className: 'zr-datefield-pair' },
        part('from', L.from, p.min, fromMax, function (iso) { return v.to && iso > v.to ? L.afterTo : L.unavailable; }),
        part('to', L.to, toMin, p.max, function (iso) { return v.from && iso < v.from ? L.beforeFrom : L.unavailable; })),
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null);
  }
  function DateField(p) {
    var L = useCompLabels(DATE_FIELD_TEXTS, p.labels);
    return p.mode === 'range' ? h(DateFieldRange, Object.assign({}, p, { L: L })) : h(DateFieldOne, Object.assign({}, p, { L: L, mode: p.mode === 'datetime' ? 'datetime' : 'date' }));
  }

  /* ---------- RichTextField: un testo lungo che si scrive vedendo la forma — grassetto, corsivo, titolo, elenchi, link (richiesta 347) ---------- */
  var RICH_TEXT_LABELS = { toolbar: 'Formattazione', bold: 'Grassetto', italic: 'Corsivo', heading: 'Titolo', bulleted: 'Elenco puntato', numbered: 'Elenco numerato',
    link: 'Link', undo: 'Annulla l’ultima modifica', redo: 'Ripeti la modifica', address: 'Indirizzo del link', apply: 'Applica', unlink: 'Togli il link', close: 'Chiudi', invalid: 'Indirizzo non valido: scrivi un indirizzo web (https://…) o un’email.', ctrl: 'Ctrl', shift: 'Maiusc' };
  var RICH_TEXT_TEXTS = { it: RICH_TEXT_LABELS, /* nella lingua dell'app, da LabelsProvider o dalla pagina, come InlineEdit; labels vince */
    en: { toolbar: 'Formatting', bold: 'Bold', italic: 'Italic', heading: 'Heading', bulleted: 'Bulleted list', numbered: 'Numbered list',
      link: 'Link', undo: 'Undo the last change', redo: 'Redo the change', address: 'Link address', apply: 'Apply', unlink: 'Remove the link', close: 'Close', invalid: 'Address not valid: type a web address (https://…) or an email.', ctrl: 'Ctrl', shift: 'Shift' },
    es: { toolbar: 'Formato', bold: 'Negrita', italic: 'Cursiva', heading: 'Título', bulleted: 'Lista con viñetas', numbered: 'Lista numerada',
      link: 'Enlace', undo: 'Deshacer el último cambio', redo: 'Rehacer el cambio', address: 'Dirección del enlace', apply: 'Aplicar', unlink: 'Quitar el enlace', close: 'Cerrar', invalid: 'Dirección no válida: escribe una dirección web (https://…) o un correo.', ctrl: 'Ctrl', shift: 'Mayús' } };
  function rtEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rtHref(v) { var s = String(v || '').trim(); return /^(https?:\/\/|mailto:)/i.test(s) && !/[\u0000-\u0020]/.test(s.replace(/^mailto:/i, '')) ? s : null; }
  var RT_DROP = /^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|NOSCRIPT|SVG|MATH|HEAD|TITLE|META|LINK|BUTTON|INPUT|SELECT|TEXTAREA|IMG|VIDEO|AUDIO|CANVAS)$/;
  var RT_PARA = /^(P|DIV|BLOCKQUOTE|PRE|ADDRESS|DT|DD|LI|FIGCAPTION|H[1-6])$/, RT_WRAP = /^(SECTION|ARTICLE|HEADER|FOOTER|MAIN|NAV|ASIDE|FIGURE|TABLE|THEAD|TBODY|TFOOT|TR|TD|TH|DL|FORM|FIELDSET|DETAILS|SUMMARY|BODY|HTML)$/;
  var RT_BLOCKS = 'p,div,blockquote,pre,address,dt,dd,li,ul,ol,h1,h2,h3,h4,h5,h6,section,article,header,footer,main,nav,aside,figure,table,tr,td,th,dl,form,fieldset,details';
  /* il solo HTML che il campo tiene e manda: paragrafi, a capo, grassetto, corsivo, titolo (h3), elenchi, link http, https e mailto, senza nessun attributo
     oltre a href. Tutto il resto diventa testo con la forma di base (gli stili, le classi, le immagini, gli script spariscono). Un testo senza tag: un paragrafo per riga */
  /* un valore è HTML solo se ha un tag vero: il nome seguito da spazio, «/» o «>» («Anna <a.rossi@x.it>» resta testo, «mc<sup>2</sup>» è HTML) */
  var RT_TAG = /<\/?(p|br|hr|div|span|strong|b|em|i|u|s|del|ins|mark|small|sub|sup|code|kbd|q|cite|abbr|h[1-6]|ul|ol|li|dl|dt|dd|a|blockquote|pre|table|caption|thead|tbody|tfoot|tr|td|th|img|picture|video|audio|canvas|script|style|iframe|font|section|article|header|footer|main|nav|aside|figure|figcaption|details|summary|form|label|input|button|select|textarea|template|noscript|body|html|head|title|meta|link|svg|math|object|embed)(?=[\s\/>])[^>]*>|<!--/i;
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
    /* una voce: l'a capo e gli spazi accanto a un elenco interno non servono, l'elenco va già a capo */
    function item(nodes, deep) {
      var x = inl(nodes, deep);
      if (/<[uo]l>/.test(x)) x = x.split(/(<\/?[uo]l>)/).map(function (t, i, all) {
        if (i % 2) return t;
        if (/^<\/?[uo]l>$/.test(all[i + 1]) && all[i + 1][1] !== '/') t = t.replace(/(?:\s|<br>)+$/, '');
        return all[i - 1] && all[i - 1][1] === '/' ? t.replace(/^(?:\s|<br>)+/, '') : t;
      }).join('');
      return trimBr(x);
    }
    /* le voci di un elenco; un elenco scritto fra le voci è della voce che lo precede, e senza una voce prima (o oltre il terzo livello) le sue voci salgono qui */
    function entries(c, deep) {
      var items = [], loose = [], seen = 0; /* seen: le voci già viste piene, per non rileggerle a ogni elenco sciolto */
      function rest() { if (loose.length) items.push(trimBr(loose.join(''))); loose = []; }
      Array.prototype.forEach.call(c.childNodes, function (li) {
        var t = li.nodeType === 1 ? name(li) : '', x;
        if (t === 'LI') { rest(); items.push(item(li.childNodes, deep)); }
        else if (t === 'UL' || t === 'OL') {
          rest(); while (items.length > seen && !filled(items[items.length - 1])) items.pop(); seen = items.length;
          x = deep < 3 && items.length ? list(li, deep + 1) : '';
          if (x) items[items.length - 1] += x; else items = items.concat(entries(li, deep));
        } else if (li.nodeType === 3 || (t && !RT_DROP.test(t))) loose.push(inl([li]));
      });
      rest(); return items.filter(filled);
    }
    function list(c, deep) { var tag = name(c).toLowerCase(), items = entries(c, deep); return items.length ? '<' + tag + '>' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</' + tag + '>' : ''; }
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
    /* counter come in Field: conta il testo che si legge, non i tag (richiesta 603) */
    var cnt = !p.readOnly && p.counter && p.counter.max ? p.counter : null, chars = cnt ? Array.from(richTextPlain(html)).length : 0, cid = cnt && chars >= (cnt.from || 0) ? id + '-c' : undefined;
    if (cid) desc = cx(desc, cid);
    if (cnt) msg = fieldFoot(cnt, chars, cid, msg);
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
    var bar = h('div', { ref: barRef, className: 'zr-rte-bar', role: 'toolbar', 'aria-label': L.toolbar + (named ? ': ' + named : ''), 'aria-controls': id, onKeyDown: barKey, onMouseDown: function (e) { e.preventDefault(); } }, /* il clic sulla barra, anche nel vuoto, lascia il fuoco nel testo */
      pair(btns.map(function (b, i) {
        if (b.sep) return h('span', { key: 'sep', className: 'zr-rte-sep', 'aria-hidden': true });
        var at = n++;
        return h('button', { key: b.k, type: 'button', className: cx('zr-rte-btn', b.text && 'is-text', b.on && 'is-on'), tabIndex: at === tab ? 0 : -1, disabled: p.disabled,
          'aria-label': b.text ? undefined : b.label, 'aria-pressed': 'on' in b ? !!b.on : undefined, 'aria-expanded': 'expanded' in b ? b.expanded : undefined,
          'aria-controls': 'expanded' in b && b.expanded ? id + '-link' : undefined, 'aria-keyshortcuts': b.aria, title: b.label + (b.keys ? ' (' + b.keys + ')' : ''),
          'aria-disabled': b.off ? true : undefined, onFocus: function () { setTab(at); }, onClick: b.off ? undefined : b.run }, b.text ? b.label : b.kids);
      })));
    var linkRow = link === null || p.disabled ? null : h('div', { id: id + '-link', className: cx('zr-rte-link', bad && 'is-error'), onMouseDown: function (e) { if (e.target.tagName !== 'INPUT') e.preventDefault(); }, onKeyDown: function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeLink(); } } },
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

  /* ---------- AgendaGrid: la griglia di un'agenda con le ore (richiesta 202) ---------- */
  var AGENDA_LABELS = { instructions: 'Frecce su e giù per l\'ora, a sinistra e a destra per il giorno; Invio sceglie un\'ora da lì, Esc toglie il segno.', allDay: 'Tutto il giorno', marker: '{day}, {time}' };
  var AGENDA_TEXTS = { it: AGENDA_LABELS,
    en: { instructions: 'Up and down arrows for the time, left and right for the day; Enter picks an hour from there, Esc clears the marker.', allDay: 'All day', marker: '{day}, {time}' },
    es: { instructions: 'Flechas arriba y abajo para la hora, izquierda y derecha para el día; Intro elige una hora desde ahí, Esc quita la marca.', allDay: 'Todo el día', marker: '{day}, {time}' } };
  var ON_TONE = ['pine', 'citrus', 'coral']; /* i toni che hanno il testo sopra il colore pieno (on-*) */
  function minOf(t) { var a = String(t || '0:0').split(':'); return (+a[0] || 0) * 60 + (+a[1] || 0); }
  function hhmm(m) { return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60); }
  function agendaLanes(list) { /* gli eventi che si sovrappongono si dividono la colonna; quelli passivi stanno sotto, a tutta larghezza */
    var out = [], group = [], end = -1;
    function close() { var n = 0; group.forEach(function (g) { n = Math.max(n, g.lane + 1); }); group.forEach(function (g) { g.of = n; }); group = []; }
    list.slice().sort(function (x, y) { return x.a - y.a || y.b - x.b; }).forEach(function (it) {
      if (it.a >= end) { close(); end = -1; }
      var used = group.filter(function (g) { return g.b > it.a; }).map(function (g) { return g.lane; }), lane = 0;
      while (used.indexOf(lane) >= 0) lane++;
      it.lane = lane; group.push(it); out.push(it); end = Math.max(end, it.b);
    });
    close();
    return out;
  }
  function AgendaGrid(p) {
    var id = useId('agd'), L = useCompLabels(AGENDA_TEXTS, p.labels);
    var loc = p.locale || 'it-IT', days = p.days || [], step = p.step || 15, H = p.hourHeight || 48;
    var today = p.today || localTodayIso(), selectable = !!p.onSelect;
    var dr = useState(null), drag = dr[0], setDrag = dr[1];
    var mk = useState(null), mark = mk[0], setMark = mk[1];
    var colsRef = useRef(null);
    var starts = [p.startHour != null ? p.startHour : 8], ends = [p.endHour != null ? p.endHour : 19];
    days.forEach(function (d) { (d.events || []).forEach(function (e) { if (!e.passive) { starts.push(Math.floor(minOf(e.start) / 60)); ends.push(Math.ceil(minOf(e.end) / 60)); } }); }); /* un evento fuori dalle ore le allarga; uno passivo no, si ritaglia */
    var first = Math.max(0, Math.min.apply(null, starts)), last = Math.min(24, Math.max.apply(null, ends)), lo = first * 60, hi = last * 60;
    var hours = []; for (var x = first; x < last; x++) hours.push(x);
    var fmt = function (o) { return new Intl.DateTimeFormat(loc, Object.assign({ timeZone: 'UTC' }, o)); };
    var fWd = fmt({ weekday: 'short' }), fLong = fmt({ weekday: 'long', day: 'numeric', month: 'long' }), fHour = fmt({ hour: 'numeric', minute: '2-digit' });
    function tOf(iso) { return tOfIso(iso) + 12 * 3600000; }
    function fill(t, k, v) { return t.replace(k, function () { return v; }); }
    function y(m) { return (m - lo) * H / 60; }
    function minuteAt(e, down) { var r = e.currentTarget.getBoundingClientRect(), q = (e.clientY - r.top) / H * 60 / step; return Math.min(hi, Math.max(lo, lo + (down ? Math.floor(q) : Math.round(q)) * step)); } /* si parte dal quarto d'ora toccato, si arriva al più vicino */
    function pick(date, a, b) { setMark(null); p.onSelect({ date: date, start: hhmm(a), end: hhmm(b) }); }
    function nearEvent(e) { /* al tocco un evento cliccabile si prende su 44 px: il più vicino entro (44 − altezza) / 2 sopra o sotto, solo nello spazio libero (il riquadro di un evento è suo) */
      var best = null, dist = Infinity;
      [].forEach.call(e.currentTarget.querySelectorAll('button.zr-agenda-ev'), function (b) {
        var r = b.getBoundingClientRect(), dy = e.clientY < r.top ? r.top - e.clientY : e.clientY > r.bottom ? e.clientY - r.bottom : 0;
        if (e.clientX >= r.left && e.clientX <= r.right && dy <= Math.max(0, (44 - r.height) / 2) && dy < dist) { best = b; dist = dy; }
      });
      if (best) best.click(); return !!best;
    }
    function hourFrom(a) { return Math.min(a + 60, hi); } /* «un'ora da lì», fino alla fine della griglia (revisione 1, R4) */
    function tone(e) { return TONES.indexOf(e.tone) >= 0 ? e.tone : 'pine'; }
    function look(e) { var t = tone(e), v = e.variant === 'solid' && ON_TONE.indexOf(t) >= 0 ? 'solid' : e.variant === 'outline' ? 'outline' : 'soft'; return cx('zr-agenda-ev', 'zr-agenda-' + v, 'zr-agenda-tone-' + t); }
    function item(e, date, cls, style, body, name, key) {
      var click = p.onEventClick && !e.passive && e.clickable !== false;
      return click
        ? h('button', { key: e.id != null ? e.id : key, type: 'button', className: cls, style: style, 'aria-label': e.label || name,
            onPointerDown: function (ev) { ev.stopPropagation(); }, onPointerUp: function (ev) { ev.stopPropagation(); }, onClick: function () { p.onEventClick(e, date); } }, body)
        : h('div', { key: e.id != null ? e.id : key, className: cx(cls, 'is-static'), style: style, 'aria-label': e.label || undefined, role: e.label ? 'img' : undefined }, body); /* senza clic non ferma la scelta: il trascinamento ci passa sotto */
    }
    function keys(e, date, i) {
      if (e.target !== e.currentTarget) return; /* i tasti di un evento dentro la colonna sono suoi */
      var k = e.key, at = mark && mark.date === date ? mark.at : null;
      if (k === 'Enter' || k === ' ') { e.preventDefault(); var a = at != null ? at : lo; pick(date, a, hourFrom(a)); return; }
      if (k === 'ArrowLeft' || k === 'ArrowRight') {
        var cols = colsRef.current ? colsRef.current.querySelectorAll('.zr-agenda-col') : [], j = i + (k === 'ArrowLeft' ? -1 : 1);
        if (j < 0 || j >= cols.length) return;
        e.preventDefault(); cols[j].focus(); if (at != null) setMark({ date: days[j].date, at: at }); return;
      }
      var n = k === 'Escape' ? null : k === 'Home' ? lo : k === 'End' ? hi - step : k === 'ArrowDown' ? (at == null ? lo : Math.min(hi - step, at + step)) : k === 'ArrowUp' ? (at == null ? lo : Math.max(lo, at - step)) : undefined;
      if (n === undefined || (k === 'Escape' && at == null)) return; /* Esc senza segno resta della pagina (un dialogo, un pannello) */
      e.preventDefault(); if (k === 'Escape') e.stopPropagation();
      setMark(n == null ? null : { date: date, at: n });
    }
    var grid = { gridTemplateColumns: 'var(--zr-agenda-hours) repeat(' + Math.max(1, days.length) + ', minmax(var(--zr-agenda-col-min), 1fr))' };
    var hasAllDay = days.some(function (d) { return (d.allDay || []).length; });
    var sel = p.selection;
    var markDay = mark && days.filter(function (d) { return d.date === mark.date; })[0];
    return h('div', { className: cx('zr-agenda', p.className), style: { '--zr-agenda-hour': H + 'px' }, role: 'group', 'aria-label': p['aria-label'] },
      selectable ? h('span', { id: id + '-i', className: 'zr-visually-hidden' }, L.instructions) : null,
      selectable ? h('span', { className: 'zr-visually-hidden', role: 'status', 'aria-live': 'polite' }, markDay ? fill(fill(L.marker, '{day}', fLong.format(tOf(markDay.date))), '{time}', hhmm(mark.at)) : '') : null,
      h('div', { className: 'zr-agenda-scroll' },
        h('div', { ref: colsRef, className: 'zr-agenda-grid', style: grid },
          h('div', { className: 'zr-agenda-corner' }),
          days.map(function (d) {
            var t = tOf(d.date), now = d.date === today;
            return h('div', { key: 'h' + d.date, className: cx('zr-agenda-head', now && 'is-today'), 'aria-current': now ? 'date' : undefined },
              h('span', { className: 'zr-agenda-dow' }, fWd.format(t)), h('strong', { className: 'zr-agenda-num' }, new Date(t).getUTCDate()));
          }),
          hasAllDay ? h('div', { className: 'zr-agenda-corner is-allday' }, h('span', { className: 'zr-visually-hidden' }, L.allDay)) : null,
          hasAllDay ? days.map(function (d) {
            return h('div', { key: 'a' + d.date, className: 'zr-agenda-allday' }, (d.allDay || []).map(function (e, k) {
              return item(e, d.date, look(e), undefined, h('span', { className: 'zr-agenda-ev-line' }, e.title), e.title, 'a' + k);
            }));
          }) : null,
          h('div', { className: 'zr-agenda-hours', style: { height: hours.length * H } }, hours.slice(1).map(function (hr, k) {
            return h('span', { key: hr, style: { top: (k + 1) * H } }, fHour.format(Date.UTC(2000, 0, 1, hr)));
          })),
          days.map(function (d, i) {
            var list = [];
            (d.events || []).forEach(function (e, k) {
              var a = minOf(e.start), b = minOf(e.end);
              if (e.passive) { a = Math.max(a, lo); b = Math.min(b, hi); }
              if (b > a) list.push({ e: e, a: a, b: b, k: k });
            });
            var back = list.filter(function (o) { return o.e.passive; }), front = agendaLanes(list.filter(function (o) { return !o.e.passive; }));
            var live = drag && drag.date === d.date ? drag : null, m = mark && mark.date === d.date ? mark : null, s = sel && sel.date === d.date ? sel : null;
            function box(o) {
              var e = o.e, top = y(o.a), ht = Math.max((o.b - o.a) * H / 60 - 2, 16), n = o.of || 1, ln = o.lane || 0;
              var style = { top: top, height: ht, left: 'calc(' + (ln * 100 / n) + '% + 3px)', width: 'calc(' + (100 / n) + '% - 6px)' };
              var time = e.start + '–' + e.end, name = [e.title, e.subtitle, time].filter(Boolean).join(', ');
              var body = ht < 36
                ? h('span', { className: 'zr-agenda-ev-line' }, h('span', { className: 'zr-agenda-ev-time' }, e.start), ' ', e.title) /* corto: una riga, l'ora davanti */
                : [h('strong', { key: 't' }, e.title), h('span', { key: 's' }, e.subtitle || time)];
              return item(e, d.date, cx(look(e), e.passive && 'is-passive'), style, body, name, 'e' + o.k);
            }
            function band(a, b, text) { a = Math.max(a, lo); b = Math.min(b, hi); if (b <= a) return null; /* una scelta fuori dalle ore mostrate si taglia sulla griglia */ return h('div', { className: 'zr-agenda-sel', 'aria-hidden': true, style: { top: y(a), height: Math.max((b - a) * H / 60, H / 4) } }, text); }
            return h('div', { key: 'c' + d.date, className: 'zr-agenda-col' + (d.date === today ? ' is-today' : ''), style: { height: hours.length * H },
                tabIndex: selectable ? 0 : undefined, role: selectable ? 'application' : 'group', 'aria-label': fLong.format(tOf(d.date)), /* application: NVDA e JAWS passano le frecce alla colonna (revisione 1, R2) */ 'aria-describedby': selectable ? id + '-i' : undefined,
                onPointerDown: selectable ? function (e) { if (e.pointerType === 'mouse' && e.button !== 0) return; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) {} var a = Math.min(minuteAt(e, true), hi - step); setDrag({ date: d.date, a: a, b: a, y0: e.clientY, moved: false }); } : undefined,
                onPointerMove: selectable ? function (e) { if (live && (live.moved || Math.abs(e.clientY - live.y0) >= 6)) setDrag(Object.assign({}, live, { b: minuteAt(e), moved: true })); } : undefined, /* sotto i 6 px è ancora un tocco (revisione 1, R1) */
                onPointerUp: selectable ? function (e) { if (!live) return; var a = Math.min(live.a, live.b), b = Math.max(live.a, live.b); setDrag(null);
                  if (!live.moved && e.pointerType === 'touch' && nearEvent(e)) return; /* un dito vicino a un evento breve lo apre (revisione 2, N1 e N2) */
                  pick(d.date, a, !live.moved ? hourFrom(a) : Math.max(b, a + step)); } : undefined, /* un tocco senza trascinare: un'ora */
                onPointerCancel: selectable ? function () { setDrag(null); } : undefined,
                onKeyDown: selectable ? function (e) { keys(e, d.date, i); } : undefined,
                onBlur: selectable ? function (e) { if (e.target === e.currentTarget) setMark(function (v) { return v && v.date === d.date ? null : v; }); } : undefined },
              back.map(box), s ? band(minOf(s.start), minOf(s.end), s.start + '–' + s.end) : null, front.map(box),
              live ? (function () { var a = Math.min(live.a, live.b), b = live.moved ? Math.max(live.a, live.b, a + step) : hourFrom(a); return band(a, b, hhmm(a) + '–' + hhmm(b)); })() : null, /* la fascia mostra ciò che il rilascio sceglierà: un'ora finché è un tocco (revisione 2, N3) */
              m ? band(m.at, hourFrom(m.at), null) : null);
          }))));
  }

  /* ---------- LabelsProvider ---------- */
  /* i testi comuni dei componenti (Chiudi, Annulla, Indietro, Aggiungi, Togli) nella lingua dell'app (richiesta 186): la lingua la dà
     LabelsProvider, altrimenti <html lang> (letto a ogni disegno); una lingua che non c'è prende quella di sopra, poi <html lang>, poi l'inglese (senza nessuna lingua, l'italiano). La prop del
     componente (closeLabel, backLabel, submitLabel…) vince sempre */
  var COMMON_LABELS = {
    it: { lang: 'it', close: 'Chiudi', cancel: 'Annulla', back: 'Indietro', add: 'Aggiungi', remove: 'Togli', unread: 'non letta', newTab: '(si apre in una nuova scheda)', open: 'Apri', start: 'Per cominciare', content: 'Contenuto di {name}' },
    en: { lang: 'en', close: 'Close', cancel: 'Cancel', back: 'Back', add: 'Add', remove: 'Remove', unread: 'unread', newTab: '(opens in a new tab)', open: 'Open', start: 'Get started', content: 'Content of {name}' },
    es: { lang: 'es', close: 'Cerrar', cancel: 'Cancelar', back: 'Atrás', add: 'Añadir', remove: 'Quitar', unread: 'no leída', newTab: '(se abre en una pestaña nueva)', open: 'Abrir', start: 'Primeros pasos', content: 'Contenido de {name}' }
  };
  var labelsCtx = null; /* creato al primo uso: nessuna chiamata a React mentre il bundle si carica */
  function labelsContext() { return labelsCtx || (labelsCtx = React.createContext(null)); }
  function labelsLang(l) { var k = String(l || '').toLowerCase().split('-')[0]; return Object.prototype.hasOwnProperty.call(COMMON_LABELS, k) ? k : null; }
  function pageLabels(dichiarata) { var l = typeof document !== 'undefined' && document.documentElement.lang; return COMMON_LABELS[labelsLang(l)] || (l || dichiarata ? COMMON_LABELS.en : COMMON_LABELS.it); } /* una lingua dichiarata che non c'è cade sull'inglese, come la cornice; nessuna lingua: l'italiano di sempre */
  function useLabels() { return React.useContext(labelsContext()) || pageLabels(); }
  /* i testi propri di un componente (InlineEdit, DataTable, AgendaGrid) nella stessa lingua dei testi comuni; la prop labels vince sempre (richiesta 205).
     Con name, sopra quelli del componente valgono i testi che l'app dà nel LabelsProvider (texts[name], richiesta 398): un componente che non porta le altre lingue le riceve dall'app */
  function useCompLabels(texts, own, name) { var C = useLabels(), t = name && C.texts && C.texts[name]; return Object.assign({}, texts[C.lang] || texts.it, t || {}, own || {}); }
  function senzaVuoti(o, da) { if (da) Object.keys(da).forEach(function (k) { if (da[k] != null) o[k] = da[k]; }); return o; } /* un testo null o undefined manca: resta quello di sotto (revisione del lotto 0552, R1) */
  function LabelsProvider(p) {
    var up = React.useContext(labelsContext()), l = p.labels || {};
    var base = p.lang ? COMMON_LABELS[labelsLang(p.lang)] || up || pageLabels(true) : up || (p.labels || p.texts ? pageLabels() : null); /* solo testi: la lingua di <html lang>, riletta a ogni disegno */
    var value = React.useMemo(function () {
      if (!base) return null; /* niente lingua e niente testi: i componenti leggono <html lang> */
      var o = Object.assign({}, base), su = up && up.lang === o.lang ? up.texts : null, t = p.texts || {}; /* i testi propri di sopra valgono solo nella stessa lingua */
      Object.keys(l).forEach(function (k) { if (l[k] != null) o[k] = l[k]; });
      if (su || p.texts) { o.texts = Object.assign({}, su); Object.keys(t).forEach(function (k) { o.texts[k] = senzaVuoti(Object.assign({}, su && su[k]), t[k]); }); } /* per componente, testo per testo: quelli di qui vincono */
      return o;
    }, [base, up, p.texts, l.close, l.cancel, l.back, l.add, l.remove, l.unread, l.newTab, l.open, l.start]);
    return h(labelsContext().Provider, { value: value }, p.children);
  }

  /* ---------- Feedback ---------- */
  var TONE_ICON = { info: 'info', success: 'checkCircle', warning: 'alert', danger: 'xCircle' };
  function Alert(p) {
    var tone = p.tone || 'info', C = useLabels();
    return h('div', { className: cx('zr-alert', 'zr-alert-' + tone, p.className), role: tone === 'danger' ? 'alert' : 'status' },
      h(Icon, { name: TONE_ICON[tone], size: 20 }),
      h('div', { className: 'zr-alert-body' }, p.title ? h('strong', null, p.title) : null, p.children ? h('div', null, p.children) : null),
      p.action || null,
      p.onClose ? h(Button, { variant: 'ghost', size: 'sm', icon: 'close', 'aria-label': p.closeLabel || C.close, onClick: p.onClose }) : null);
  }

  /* ToastRegion: la regione aria-live che sta nella pagina prima dei Toast; un Toast che ci entra si annuncia anche coi lettori di schermo
     che leggono solo ciò che cambia in una regione che c'era già, e non ha più role="status" suo, per non essere detto due volte (richiesta 269) */
  /* il nome del modulo che l'AppShell scrive in alto, per chi sta dentro (richiesta 556) */
  var moduleCtx = null;
  function moduleContext() { return moduleCtx || (moduleCtx = React.createContext(null)); }
  var toastRegionCtx = null;
  function toastRegionContext() { if (!toastRegionCtx) toastRegionCtx = React.createContext(false); return toastRegionCtx; }
  function ToastRegion(p) {
    return h('div', { className: cx('zr-toast-region', p.className), 'aria-live': 'polite', 'aria-relevant': 'additions text' }, h(toastRegionContext().Provider, { value: true }, p.children));
  }
  function Toast(p) {
    var tone = p.tone || 'success', C = useLabels(), inRegion = React.useContext(toastRegionContext());
    /* l'azione col suo nome (actionAriaLabel: «Annulla l'archiviazione di …»), il suo ref per portarci il fuoco, e aria-disabled mentre è in corso (actionBusy): non si riattiva */
    /* announce={false}: si vede e non si annuncia, solo quando lo stesso messaggio lo dice già un'altra regione live (richiesta 472) */
    return h('div', { className: cx('zr-toast', 'zr-toast-' + tone), role: inRegion || p.announce === false ? undefined : 'status' },
      h(Icon, { name: TONE_ICON[tone], size: 18 }),
      h('span', { className: 'zr-toast-text' }, p.children),
      /* azione e × in un gruppo solo: quando non ci stanno accanto al testo vanno a capo insieme (richiesta 600) */
      p.actionLabel || p.onClose ? h('span', { className: 'zr-toast-actions' }, p.actionLabel ? h('button', { ref: p.actionRef, type: 'button', className: 'zr-toast-action', 'aria-label': p.actionAriaLabel, 'aria-disabled': p.actionBusy ? true : undefined, onClick: function (e) { if (!p.actionBusy && p.onAction) p.onAction(e); } }, p.actionLabel) : null,
      p.onClose ? h('button', { type: 'button', className: 'zr-toast-close', 'aria-label': p.closeLabel || C.close, onClick: p.onClose }, h(Icon, { name: 'close', size: 16 })) : null) : null);
  }

  /* la scelta del gruppo di radio di el: coi campi collegati con form= (RadioNodeList del modulo), o senza <form> le radio con lo stesso nome nel
     dialogo, fuori dai dialoghi annidati; niente selettori col name, che senza CSS.escape (jsdom) potrebbero lanciare (revisione del lotto 0545, M5) */
  function radioChosen(el, box) {
    var g = el.form ? el.form.elements.namedItem(el.name) : Array.prototype.filter.call(box.querySelectorAll('input[type="radio"]'), function (o) { return o.name === el.name && o.closest('.zr-dialog') === box; });
    return g ? Array.prototype.find.call(g.nodeType ? [g] : g, function (o) { return o.type === 'radio' && o.checked; }) || null : null;
  }

  /* un piede fisso (sticky) non copre il contenuto col testo grande: se i suoi pulsanti vanno su più righe, o l'altezza disponibile è sotto i 500 px,
     il piede prende la classe is-flow e scorre in fondo al contenuto (richiesta 623, WCAG 1.4.10) */
  function piedeInFlusso(foot, alto) {
    var su = Infinity, giu = -Infinity;
    Array.prototype.forEach.call(foot.querySelectorAll('.zr-btn'), function (b) { var r = b.getBoundingClientRect(); if (r.height > 0) { su = Math.min(su, r.bottom); giu = Math.max(giu, r.top); } });
    var flow = giu >= su - 1 || alto < 500;
    foot.classList.toggle('is-flow', flow); return flow;
  }
  function Dialog(p) {
    var id = useId('dlg'), C = useLabels(), ref = useRef(null), last = useRef(p); last.current = p;
    useEffect(function () {
      if (!p.open) return;
      /* un dialogo distruttivo senza description non ha descrizione: in sviluppo lo si dice in console (richiesta 409); process manca fuori da una build */
      if (p.destructive && !p.description) try { if (process.env.NODE_ENV !== 'production') console.warn('Dialog destructive senza description: dai sempre la domanda come description'); } catch (e) {}
      /* un Esc già usato da un elenco, un menu o un calendario dentro il dialogo non lo chiude, come nel DetailPanel; di due dialoghi uno dentro l'altro si chiude solo quello sopra (richiesta 560) */
      function k(e) {
        if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || !last.current.onClose) return; /* tenuto premuto è un Esc solo */
        var me = ref.current && ref.current.parentNode, top = Array.prototype.slice.call(document.querySelectorAll('.zr-scrim:not(.is-inline)')).pop(), nat = null;
        try { nat = Array.prototype.slice.call(document.querySelectorAll('dialog:modal')).pop(); } catch (x) {}
        if ((last.current.inline ? top : me && top !== me) || (nat && !nat.contains(me))) return; /* sopra c'è un altro dialogo, anche nativo; un'anteprima inline non prende l'Esc di quello vero */
        e.preventDefault(); last.current.onClose();
      }
      document.addEventListener('keydown', k); return function () { document.removeEventListener('keydown', k); };
    }, [p.open]);
    /* il fuoco entra all'apertura e torna a chi lo aveva alla chiusura (richiesta 4): a [data-autofocus], o al primo elemento che lo prende
       (la «×» Chiudi), o al dialogo stesso se non ha niente; il fuoco già dentro (autoFocus di React, o il modulo) resta dov'è. L'anteprima (inline) non lo tocca */
    var inline = !!p.inline, from = useRef(null);
    if (!p.open) from.current = null; else if (!from.current) from.current = { el: typeof document !== 'undefined' ? document.activeElement : null }; /* chi aveva il fuoco prima che un autoFocus del contenuto lo prenda */
    useEffect(function () {
      if (!p.open || inline || !ref.current) return;
      var box = ref.current, origin = from.current && from.current.el;
      if (!origin || !document.contains(origin)) origin = box.contains(document.activeElement) ? null : document.activeElement; /* un dialogo che ne sostituisce un altro: il pulsante di quello è uscito, e il fuoco è già tornato alla pagina */
      if (!box.contains(document.activeElement)) {
        var seen = function (el) { return el.getClientRects().length > 0; }, foot = Array.prototype.find.call(box.children, function (c) { return c.classList.contains('zr-dialog-foot'); });
        /* destructive (richiesta 407): la conferma di un'azione distruttiva apre sull'azione che non distrugge, il primo elemento del piede che non è variant="danger" (Annulla, «Non chiudere»); mai sulla «×» né sull'azione distruttiva: senza un'altra azione, il dialogo stesso */
        var t = box.querySelector('[data-autofocus]:not(:disabled)') || (last.current.destructive ? (foot && Array.prototype.find.call(foot.querySelectorAll(FOCUSABLE), function (el) { return seen(el) && !el.classList.contains('zr-btn-danger'); })) || box
          : Array.prototype.find.call(box.querySelectorAll(FOCUSABLE), function (el) { return seen(el) && !el.closest('.zr-toast'); }) || box); /* mai sull'azione di un Toast (richiesta 600) */
        try { t.focus({ preventScroll: true }); } catch (e) {}
      }
      return function () {
        if (document.contains(box)) return; /* il dialogo è ancora nella pagina (il doppio effetto di StrictMode): niente da rendere */
        var rf = last.current.returnFocus, target = rf && rf.current !== undefined ? rf.current : rf, back = target || origin;
        back = drawerBack(back); /* aperto da un'azione nel cassetto, che si è chiuso: torna ad «Apri il menu» (richiesta 283) */
        var a = document.activeElement; /* a chi ha preso il fuoco nel frattempo, fuori dal dialogo, non si toglie */
        if (back && back !== document.body && document.contains(back) && back.focus && (!a || a === document.body || box.contains(a) || !document.contains(a))) try { back.focus({ preventScroll: true }); } catch (e) {}
      };
    }, [p.open, inline]);
    /* dopo un invio rifiutato il fuoco va al primo campo in errore (richiesta 252): un <form> del dialogo manda submit, e il primo elemento
       con aria-invalid="true" che c'è subito dopo, o che compare dopo (la risposta del server, anche lenta), prende il fuoco; lo scrivere in un
       campo o il fuoco che va a un altro elemento chiudono l'attesa, e un campo che diventa invalido mentre si scrive non sposta niente.
       L'anteprima (inline) non lo tocca */
    useEffect(function () {
      if (!p.open || inline || !ref.current || typeof MutationObserver === 'undefined') return;
      var box = ref.current, wait = false, form = null, others = [], t = 0;
      function mine(el) { return el.closest('.zr-dialog') === box && el.getClientRects().length > 0; } /* del dialogo più interno, e che si vede: un campo in una scheda nascosta non ferma la ricerca (revisione del lotto 0545, R4 e R5) */
      function first(root) { return root ? Array.prototype.find.call(root.querySelectorAll('[aria-invalid="true"]'), mine) : null; }
      function go() {
        if (!wait) return;
        var all = box.querySelectorAll('[aria-invalid="true"]'), el = !form ? null : box.contains(form) ? first(form) || Array.prototype.find.call(all, function (x) { return x.form === form && mine(x); })
          : Array.prototype.find.call(all, function (x) { return others.indexOf(x.form || x.closest('form')) < 0 && mine(x); }); if (!el) return; /* nel modulo inviato, o un suo campo fuori dal <form> col suo attributo form=: un errore vecchio di un altro modulo del dialogo non conta (R5); il <form> inviato che il modulo ha sostituito (rimontato, o con un'altra key) non è più nel dialogo, e allora conta ogni campo che non è degli altri moduli che c'erano all'invio (M1) */
        wait = false;
        var f = el.type === 'radio' && el.name ? radioChosen(el, box) || el
          : el.matches(FOCUSABLE) ? el : el.querySelector('input[type="radio"]:checked') || el.querySelector(FOCUSABLE); /* di un gruppo di radio, la scelta (N5) */
        if (f && f !== document.activeElement) try { f.focus(); } catch (e) {}
      }
      function stop(e) { if (!e || e.target !== box) wait = false; } /* il fuoco che torna al dialogo stesso (un tocco sul testo, il Toast chiuso) non chiude l'attesa */
      function press(e) { var c = e.target && e.target.closest && e.target.closest(FOCUSABLE + ', label'); if (c && c !== box) wait = false; } /* il clic su un controllo chiude l'attesa anche dove non sposta il fuoco (Safari); il tocco su un testo no (M3) */
      function sent(e) {
        if (!e.target || !e.target.closest || e.target.closest('.zr-dialog') !== box) return; /* il submit di un dialogo dentro questo è suo */
        wait = true; form = e.target; others = Array.prototype.filter.call(box.querySelectorAll('form'), function (f) { return f !== form; }); clearTimeout(t); t = setTimeout(go, 0);
      }
      var mo = new MutationObserver(go);
      mo.observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-invalid'] });
      box.addEventListener('submit', sent); box.addEventListener('input', stop); box.addEventListener('focusin', stop); box.addEventListener('pointerdown', press); /* il fuoco che si sposta dopo l'invio (il Tab, un clic) chiude l'attesa: il clic sul pulsante d'invio lo sposta prima del submit (R3) */
      return function () { clearTimeout(t); mo.disconnect(); box.removeEventListener('submit', sent); box.removeEventListener('input', stop); box.removeEventListener('focusin', stop); box.removeEventListener('pointerdown', press); };
    }, [p.open, inline]);
    /* tolto il Toast col fuoco dentro (la «×», l'azione, o un Toast che si toglie da sé), il fuoco non resta sul body, da dove il Tab uscirebbe
       dal modale: torna al dialogo, che il lettore di schermo annuncia col titolo, e da lì Tab va al primo elemento e Maiusc+Tab all'ultimo
       (revisione del lotto 0545, R1, N2, N3). Il fuoco che è altrove, dentro o fuori, non si tocca */
    useEffect(function () {
      if (!p.open || inline || !ref.current || typeof MutationObserver === 'undefined') return;
      var box = ref.current, region = Array.prototype.find.call(box.children, function (c) { return c.classList.contains('zr-dialog-toasts'); });
      if (!region) return;
      var mo = new MutationObserver(function () {
        var a = document.activeElement; if (a && a !== document.body && document.contains(a)) return;
        if (Array.prototype.slice.call(document.querySelectorAll('.zr-scrim:not(.is-inline)')).pop() !== box.parentNode) return; /* sopra c'è un altro dialogo aperto (annidato in questo, o accanto): il fuoco non torna sotto la sua velatura (M4) */
        try { box.focus({ preventScroll: true }); } catch (e) {}
      });
      mo.observe(region, { childList: true, subtree: true });
      return function () { mo.disconnect(); };
    }, [p.open, inline]);
    /* il piede che resta in vista (sticky) scorre col contenuto quando i pulsanti vanno su più righe o la finestra è bassa (richiesta 623) */
    React.useLayoutEffect(function () {
      var box = ref.current, win = box && box.ownerDocument.defaultView; if (!p.open || !box || !win || !win.ResizeObserver) return undefined;
      var raf = 0;
      function misura() { var foot = box.querySelector(':scope > .zr-dialog-foot'); if (foot) piedeInFlusso(foot, win.innerHeight); }
      function poi() { win.cancelAnimationFrame(raf); raf = win.requestAnimationFrame(misura); }
      misura();
      var ro = new win.ResizeObserver(poi), piede = box.querySelector(':scope > .zr-dialog-foot'); ro.observe(box); if (piede) ro.observe(piede); win.addEventListener('resize', poi); /* anche il piede: un'etichetta che va a capo senza cambiare il dialogo rimisura (revisione del lotto 0664, R4) */
      return function () { ro.disconnect(); win.removeEventListener('resize', poi); win.cancelAnimationFrame(raf); };
    }, [p.open]);
    /* il Tab resta dentro: dall'ultimo elemento torna al primo, e da Maiusc+Tab sul primo all'ultimo (richiesta 4) */
    function trap(e) {
      if (e.key !== 'Tab' || inline || e.defaultPrevented || !ref.current || !ref.current.contains(e.target)) return;
      var box = ref.current, els = Array.prototype.filter.call(box.querySelectorAll(FOCUSABLE), function (el) {
        if (el.type === 'radio' && el.name && !el.checked && radioChosen(el, box)) return false; /* di un gruppo di radio con una scelta il Tab si ferma solo sulla scelta */
        return el.getClientRects().length > 0; });
      if (!els.length) { e.preventDefault(); box.focus(); return; }
      var first = els[0], lastEl = els[els.length - 1], a = document.activeElement, inLast = a === lastEl || (lastEl.type === 'radio' && a.type === 'radio' && a.name === lastEl.name), inFirst = a === first || (first.type === 'radio' && a.type === 'radio' && a.name === first.name);
      if (e.shiftKey && (inFirst || a === box)) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && inLast) { e.preventDefault(); first.focus(); }
    }
    /* senza size, un dialogo che si apre senza contenuto (una conferma: titolo, domanda e pulsanti) prende al telefono la forma breve di size="sm".
       La forma si decide all'apertura e non cambia finché è aperto: il contenuto che arriva dopo non fa saltare i pulsanti sotto il dito (richiesta 587) */
    var forma = useRef(null);
    if (!p.open) { forma.current = null; return null; }
    if (forma.current === null) forma.current = !React.Children.toArray(p.children).filter(function (c) { return c !== ''; }).length;
    var breve = p.size === 'sm' || (!p.size && forma.current);
    /* size="sm": una domanda sì/no resta piccola anche al telefono, in basso (richieste 53 e 587) */
    return h('div', { className: cx('zr-scrim', p.inline && 'is-inline', breve && 'is-compact'), onMouseDown: function (e) { if (e.target === e.currentTarget && p.onClose) p.onClose(); } },
      /* destructive: alertdialog, con la domanda (description) come descrizione (richiesta 407); description, anche un nodo React (un nome in grassetto), è sempre la descrizione del dialogo (richiesta 473); senza description niente aria-describedby, non il corpo coi suoi campi (richiesta 409) */
      h('div', { ref: ref, tabIndex: -1, className: cx('zr-dialog', p.size === 'lg' && 'is-lg', breve && 'is-sm'), role: p.destructive ? 'alertdialog' : 'dialog', 'aria-modal': true, 'aria-labelledby': id, 'aria-describedby': p.description ? id + '-d' : undefined, onKeyDown: trap },
        h('header', { className: 'zr-dialog-head' }, h('h2', { id: id }, p.title), p.onClose ? h(Button, { variant: 'ghost', size: 'sm', icon: 'close', 'aria-label': p.closeLabel || C.close, onClick: p.onClose }) : null),
        p.description ? h('p', { id: id + '-d', className: 'zr-dialog-desc' }, p.description) : null,
        h('div', { id: id + '-b', className: 'zr-dialog-body' }, p.children),
        p.footer ? h('footer', { className: 'zr-dialog-foot' }, p.footer) : null,
        /* i Toast del dialogo aperto (prop toast) stanno qui: dentro il modale, che il lettore di schermo legge, e nel giro del Tab dopo il piede;
           la regione aria-live c'è sempre, anche vuota, perché un Toast che ci entra si annunci (richieste 356 e 269) */
        h(ToastRegion, { className: 'zr-dialog-toasts' }, p.toast || null)));
  }

  var emptyStepsUid = 0;
  function EmptyState(p) {
    var idRef = useRef(null), steps = p.steps && p.steps.length ? p.steps : null, C = useLabels();
    if (steps && !idRef.current) { emptyStepsUid += 1; idRef.current = 'zr-empty-steps-' + emptyStepsUid; }
    var empty = h('div', { className: cx('zr-empty', p.compact && 'is-compact') },
      h('span', { className: cx('zr-iconbox', 'zr-label-' + (p.tone || 'pine')) }, h(Icon, { name: p.icon || 'folder', size: 22 })),
      h(p.headingLevel === 1 ? 'h1' : p.headingLevel === 2 ? 'h2' : p.headingLevel === 4 ? 'h4' : 'h3', { className: 'zr-empty-title' }, p.title), /* il livello del titolo lo dice la pagina: h3 se non lo dice (richiesta 16); h1 quando l'EmptyState è tutta la pagina, una pagina d'errore, con lo stesso aspetto (richiesta 236) */
      p.text ? h('p', null, p.text) : null,
      p.action || null);
    if (!steps) return empty;
    /* i primi passi sotto lo stato vuoto (richiesta 536, «Per cominciare» del mockup unico): il titolo dalle etichette comuni, un livello sotto quello dello stato vuoto e mai h1;
       una riga per passo, testo a sinistra e pulsante secondario piccolo a destra, righe divise da una linea */
    var lv = Math.min(6, (p.headingLevel || 3) + 1);
    return h('div', { className: 'zr-empty-wrap' }, empty,
      h('div', { className: 'zr-empty-steps' },
        h('h' + lv, { id: idRef.current, className: 'zr-empty-steps-title' }, p.stepsTitle || C.start),
        h('ul', { className: 'zr-empty-steps-list', role: 'list' }, steps.map(function (s, i) {
          var a = s.action || {};
          return h('li', { key: s.id || i, className: 'zr-empty-step' }, h('span', { className: 'zr-empty-step-text' }, s.text),
            a.label ? a.href
              ? h('a', { className: 'zr-btn zr-btn-secondary zr-btn-sm', href: a.href, onClick: a.onClick }, h('span', null, a.label))
              : h(Button, { variant: 'secondary', size: 'sm', onClick: a.onClick }, a.label) : null);
        }))));
  }

  function Progress(p) {
    var pct = Math.max(0, Math.min(100, Math.round((p.value / (p.max || 100)) * 100)));
    var tone = p.tone || (pct >= 90 ? 'danger' : pct >= 75 ? 'warning' : 'pine');
    return h('div', { className: 'zr-progress' },
      p.label ? h('div', { className: 'zr-progress-top' }, h('span', null, p.label), h('span', null, p.valueLabel || pct + '%')) : null,
      h('div', { className: 'zr-progress-track', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100,
        /* senza label la barra prende il nome da aria-labelledby o aria-label: il titolo della sezione non si ripete (richiesta 262) */
        'aria-label': p.label || p['aria-label'], 'aria-labelledby': p.label ? undefined : p['aria-labelledby'] },
        h('div', { className: 'zr-progress-bar zr-bg-' + tone, style: { width: pct + '%' } })));
  }

  function Skeleton(p) {
    var lines = p.lines || 3;
    return h('div', { className: 'zr-skel', 'aria-hidden': true }, Array.from({ length: lines }).map(function (_, i) {
      return h('span', { key: i, style: { width: i === lines - 1 ? '60%' : '100%' } });
    }));
  }

  /* crumbs: il percorso sopra il titolo, al posto del soprattitolo; size: 'object', il titolo della pagina di un oggetto a 28/34 (heading-1) (richiesta 414) */
  var PAGE_HEAD_TEXTS = { it: { crumbs: 'Percorso' }, en: { crumbs: 'Breadcrumb' }, es: { crumbs: 'Ruta' } };
  function PageHeader(p) {
    var L = useCompLabels(PAGE_HEAD_TEXTS, p.labels, 'PageHeader'), ty = typeof p.type === 'string' ? { label: p.type } : p.type, tl = ty && ty.label;
    var lg = useLabels().lang, cn = p.count == null ? null : p.countFull ? fmtIntero(p.count, lg) : p.count > 99 ? '99+' : fmtNum(p.count); /* countFull: il numero intero nella testata, con le migliaia separate nella lingua dell'app; senza, oltre 99 «99+» (richiesta 682) */
    var t1 = h('h1', null, p.title, cn != null ? countParts(cn, 'zr-count zr-page-count', p.countLabel || (p.countFull ? cn : fmtNum(p.count))) : null);
    return h('div', { className: cx('zr-page-head', p.size === 'object' && 'is-object', p.tabs && 'has-tabs') },
      h('div', { className: 'zr-page-head-text' },
        p.crumbs && p.crumbs.length ? h(Breadcrumb, { items: p.crumbs, label: L.crumbs, className: 'zr-page-crumbs' }) : p.overline ? h('span', { className: 'zr-overline' }, p.overline) : null,
        tl || p.status ? h('div', { className: 'zr-page-title' }, t1, /* il tipo e lo stato accanto al titolo, come nel RecordHeader: gli stessi Label e StatusLabel, lo stesso spazio di testo fra loro (richiesta 450) */
          tl ? h(Label, { tone: ty.tone || 'neutral', className: 'zr-record-type' }, ty.icon ? h(Icon, { name: ty.icon, size: 14 }) : null, tl) : null,
          tl && p.status ? h('span', { className: 'zr-record-gap' }, ' ') : null,
          p.status ? h(StatusLabel, { status: p.status, tone: p.statusTone }) : null) : t1,
        p.subtitle ? h('p', null, p.subtitle) : null),
      p.actions ? h('div', { className: 'zr-page-actions' }, p.actions) : null,
      /* tabs: le schede della pagina sotto titolo e azioni, sottolineate, col filo sotto; la ricerca e i filtri vengono dopo (richiesta 698) */
      p.tabs ? h('div', { className: 'zr-page-tabs' }, h(Tabs, Object.assign({}, p.tabs, { variant: 'underline' }))) : null);
  }

  /* ---------- Data ---------- */
  var DATATABLE_LABELS = { selected: 'Selezione: {n}', selectedOne: 'Selezione: {n}', selectedHiddenOne: 'Selezione: {n}, di cui 1 non visibile qui', selectedHidden: 'Selezione: {n}, di cui {m} non visibili qui', deselect: 'Togli la selezione', selectPage: 'Seleziona questa pagina', error: 'Non riusciamo a caricare la pagina richiesta.', errorList: 'Non riusciamo a caricare questo elenco.', retry: 'Riprova', selectAll: 'Seleziona tutti', selectRow: 'Seleziona riga', selectRowName: 'Seleziona {name}', range: '{from}–{to} di {total}', prev: 'Pagina precedente', next: 'Pagina successiva', emptyTitle: 'Nessun risultato', emptyText: 'Prova a cambiare i filtri.', sortBy: 'Ordina per', sortNone: 'Ordine iniziale', ascending: '{col}, crescente', sortOld: '{col}, dalla data più vecchia', sortNew: '{col}, dalla data più nuova', sortLow: '{col}, dal valore più basso', sortHigh: '{col}, dal valore più alto', sortAZ: '{col}, dalla A alla Z', sortZA: '{col}, dalla Z alla A', descending: '{col}, decrescente', more: 'Mostra altri', openRow: 'Invio per aprire',
    columns: 'Colonne', colRequired: 'obbligatoria', colRequiredName: '{col}, obbligatoria', colOnlyName: '{col}, l\'unica visibile', colUp: 'Sposta su: {col}', colDown: 'Sposta giù: {col}', colMoved: '{col}: posizione {n} di {total}', /* le ultime sette: «Colonne», ColumnsMenu (richiesta 421; colOnlyName, il nome dell'unica colonna visibile, richiesta 423) */
    /* il filtro per colonna (richiesta 672, testi della versione 6 di team-ux, 30/12): qui i due del pulsante dell'imbuto; gli altri in DATATABLE_FILTER_LABELS (richiesta 677) */
    filterBy: 'Filtra per {col}', filterByOn: 'Filtra per {col}, filtro attivo' };
  /* i testi del pannello dell'imbuto, delle etichette, della barra e del foglio «Filtra e ordina» e del numero dei risultati: li leggono solo le funzioni del filtro, attraverso testiFiltro,
     sotto quelli che la tabella ha già (della lingua dell'app o di labels), così chi distribuisce il design system li carica col filtro (richiesta 677). «Applica» a tutte le larghezze (richiesta 678) */
  var DATATABLE_FILTER_LABELS = {
    sortFilter: 'Filtra e ordina', panelTitleList: 'Filtra e ordina: {list}', filtersActiveOne: '{button}, 1 filtro attivo', filtersActive: '{button}, {n} filtri attivi', panelClose: 'Chiudi',
    filterTitle: 'Filtra per', filterShow: 'Applica', filterClear: 'Togli il filtro', clear: 'Togli i filtri',
    filterContains: 'Contiene', containsHelp: 'Basta un pezzo, anche in mezzo o alla fine.', numFrom: 'Da', numTo: 'a', dateFrom: 'Dal', dateTo: 'al', filterEmpty: 'Campo vuoto',
    presetToday: 'Oggi', presetLast7: 'Ultimi 7 giorni', presetLast30: 'Ultimi 30 giorni', presetMonth: 'Questo mese', presetNext7: 'Prossimi 7 giorni', presetBefore: 'Prima di oggi',
    tagValue: '{col}: {value}', tagValueMany: '{col}: {n} valori', tagContains: '{col}: contiene «{text}»', tagRange: '{col}: da {from} a {to}', tagFrom: '{col}: da {from} in poi', tagTo: '{col}: fino a {to}',
    errRange: 'Il primo numero è più grande del secondo: cambiane uno.', errRangeDate: 'La prima data viene dopo la seconda: cambiane una.', searchIn: 'Cerca in {col}', noResultsFor: 'Nessun risultato per «{q}»',
    countMany: '{n} risultati', countOne: '1 risultato', countNone: 'Nessun risultato', countAtLeast: 'Oltre {n} risultati' /* il numero delle righe detto al lettore di schermo quando cambiano i filtri o la ricerca (richiesta 675) */ };
  function testiFiltro(L) { return Object.assign({}, DATATABLE_FILTER_LABELS, L); }
  var DATATABLE_TEXTS = { it: DATATABLE_LABELS }; /* le altre lingue le dà l'app: LabelsProvider texts.DataTable o labels (richiesta 398); senza, l'italiano */
  /* il verso dell'ordine detto col tipo del dato, come la KanbanBoard (richiesta 657): «Da quando, dalla data più vecchia»; il tipo è Column.kind o il tipo del filtro
     (date, number, text); senza tipo resta «crescente»/«decrescente», per non dire «dalla A alla Z» di una colonna di numeri. Gli stessi testi della KanbanBoard */
  function versoDellOrdine(c, d, L, n) {
    var t = c.kind || (c.filter && c.filter.type), a = d !== 'desc';
    var k = t === 'date' ? (a ? 'sortOld' : 'sortNew') : t === 'number' ? (a ? 'sortLow' : 'sortHigh') : t === 'text' ? (a ? 'sortAZ' : 'sortZA') : null;
    return ttFill(k ? L[k] : a ? L.ascending : L.descending, { col: n });
  }
  /* i controlli dentro una riga che non la aprono col loro clic, e i menu e i dialoghi che una cella apre accanto a sé (il Menu e il Dialog del design system si disegnano dove li mette chi li usa, quindi dentro la cella; revisione del lotto 0537, R1 e R4) (richiesta 341) */
  var ROW_CONTROLS = 'a[href], area[href], button, input, select, textarea, label, summary, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [role="button"], [role="link"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="option"], [role="combobox"], [role="textbox"], [role="searchbox"], [role="slider"], [role="spinbutton"], [role="treeitem"], dialog, [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], .zr-scrim';
  /* vero quando l'evento nasce da un controllo dentro la riga, o da fuori dalla riga nella pagina (un portale) */
  function fuoriDallaRiga(e) { var t = e.target, tr = e.currentTarget, c = t && t.closest ? t.closest(ROW_CONTROLS) : null; return !t || !tr.contains(t) || !!(c && c !== tr && tr.contains(c)); }
  /* le colonne che la tabella mostra con visibleColumns (richiesta 421): le chiavi date, nell'ordine dato (una chiave che non c'è si salta, una ripetuta conta una volta);
     una colonna required che la pagina omette si mostra lo stesso, al suo posto: prima della prima colonna data che in columns viene dopo di lei. Senza visibleColumns tutte, come sono */
  function colonneMostrate(cols, vis) {
    if (!Array.isArray(vis)) return cols;
    var out = [], at = Object.create(null);
    vis.forEach(function (k) { var c = cols.find(function (x) { return x.key === k; }); if (c && !at[k]) { at[k] = 1; out.push(c); } });
    cols.forEach(function (c, i) {
      if (!c.required || at[c.key]) return; at[c.key] = 1;
      var j = out.findIndex(function (x) { return cols.indexOf(x) > i; }); out.splice(j < 0 ? out.length : j, 0, c);
    });
    return out;
  }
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
  function confrontaDT(get, dir, loc) { return function (a, b) { var x = get(a), y = get(b), vx = vuotoDT(x), vy = vuotoDT(y); if (vx || vy) return vx === vy ? 0 : vx ? 1 : -1; /* i vuoti in fondo nei due versi */ var r = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), loc || 'it'); return dir === 'asc' ? r : -r; }; } /* l'ordine in memoria della DataTable e del TreeTable (richiesta 651) */
  function conData(get) { return function (c) { var v = get(c); return v instanceof Date ? v.getTime() : v; }; } /* una Date nei valori d'ordine vale i suoi millisecondi: confrontaDT ordina numeri e testi, non oggetti (revisione del lotto 0704, R13) */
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
  function formaFiltro(f) { return f && filtroAttivo(f) ? JSON.stringify([(f.values || []).map(String).sort(), !!f.empty, String(f.text || '').trim(), pieno(f.from) ? String(f.from) : '', pieno(f.to) ? String(f.to) : '', DT_PRESETS[f.preset] ? f.preset : '']) : ''; }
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
  function erroreFiltro(c, f, L) {
    var t = c.filter.type; if (!f || f.empty) return null;
    if (t === 'number' && pieno(f.from) && pieno(f.to) && Number(f.from) > Number(f.to)) return L.errRange;
    if (t === 'date' && !f.preset && pieno(f.from) && pieno(f.to) && f.from > f.to) return L.errRangeDate;
    return null;
  }
  /* le scelte di un filtro values: quelle date dal modulo, o i valori delle righe più quelli già scelti, in ordine alfabetico e coi numeri in ordine di numero (revisione del lotto 0696, R2 e R5);
     con filters o onPage le righe sono già filtrate o sono una pagina sola: lì le scelte intere le dà options */
  function opzioniFiltro(c, rows, scelti, loc) {
    if (c.filter.options) return c.filter.options.map(function (o) { return o && typeof o === 'object' ? o : { value: o, label: String(o) }; });
    var seen = Object.create(null), out = [];
    function add(v) { if (!vuotoDT(v) && !seen[v]) { seen[v] = 1; out.push({ value: v, label: String(v) }); } }
    rows.forEach(function (r) { add(valoreFiltro(c, r)); }); (scelti || []).forEach(add);
    return out.sort(function (a, b) { return a.label.localeCompare(b.label, loc || 'it', { numeric: true }); });
  }
  /* i campi di un filtro, uguali nel pannello dell'imbuto e nel foglio del telefono: f è ciò che si sta scegliendo, set(f) lo cambia */
  function FiltroCampi(p) {
    var c = p.c, f = p.f || {}, L = testiFiltro(p.L), t = c.filter.type || 'values', nome = p.nome, qs = useState(''), q = qs[0], err = erroreFiltro(c, f, L);
    function fill(s, k, v) { return s.replace(k, function () { return v; }); }
    function set(x) { p.set(Object.assign({}, f, x)); }
    var vuotoBox = c.filter.empty !== false ? h(Checkbox, { label: L.filterEmpty, checked: !!f.empty, onChange: function (e) { set({ empty: e.target.checked }); } }) : null;
    if (t === 'values') {
      var opts = p.opts || [], ql = q.trim().toLocaleLowerCase(), vis = ql ? opts.filter(function (o) { return String(o.label).toLocaleLowerCase().indexOf(ql) >= 0; }) : opts, vs = f.values || [];
      return h('div', { className: 'zr-colfilter-fields' },
        opts.length > 8 ? h(Field, { label: fill(L.searchIn, '{col}', nome), type: 'search', icon: 'search', value: q, onChange: function (e) { qs[1](e.target.value); } }) : null, /* tante scelte: si cercano */
        h('div', { className: 'zr-colfilter-values', role: 'group', 'aria-label': nome }, vis.length ? vis.map(function (o) {
          var on = vs.some(function (x) { return String(x) === String(o.value); });
          return h(Checkbox, { key: String(o.value), label: o.label, checked: on, onChange: function () { set({ values: on ? vs.filter(function (x) { return String(x) !== String(o.value); }) : vs.concat([o.value]) }); } });
        }) : h('p', { className: 'zr-colfilter-none' }, (q.trim() ? fill(L.noResultsFor, '{q}', q.trim()) : L.emptyTitle))),
        vuotoBox);
    }
    if (t === 'text') return h('div', { className: 'zr-colfilter-fields' },
      h(Field, { label: L.filterContains, hint: L.containsHelp, value: f.text || '', disabled: !!f.empty, onChange: function (e) { set({ text: e.target.value }); } }), vuotoBox);
    var num = t === 'number', ps = num ? [] : (c.filter.presets || ['today', 'last7', 'last30', 'month']).filter(function (k) { return DT_PRESETS[k]; });
    function estremo(k, lab, last) {
      return h(Field, Object.assign({ label: lab, type: num ? 'number' : 'date', inputMode: num ? 'decimal' : undefined, value: pieno(f[k]) ? f[k] : '', disabled: !!f.empty,
        onChange: function (e) { var x = { preset: null }; x[k] = e.target.value; set(x); } }, last && err ? { error: err } : {})); /* l'errore sotto il secondo campo, che è quello da cambiare */
    }
    return h('div', { className: 'zr-colfilter-fields' },
      ps.length ? h(RadioGroup, { 'aria-label': nome, value: f.preset || null, disabled: !!f.empty, options: ps.map(function (k) { return { value: k, label: L[DT_PRESETS[k]] }; }), onChange: function (v) { set({ preset: v, from: '', to: '' }); } }) : null,
      h('div', { className: 'zr-colfilter-range', role: 'group', 'aria-label': nome }, estremo('from', num ? L.numFrom : L.dateFrom), estremo('to', num ? L.numTo : L.dateTo, true)),
      vuotoBox);
  }
  /* l'imbuto accanto al titolo della colonna: il pannello si apre sotto (o sopra, se sotto non ci sta), sempre nella finestra, anche fuori dal riquadro che scorre;
     il fuoco va al primo campo; «Applica» applica e chiude, «Togli il filtro» lo toglie; Esc, un clic fuori o di nuovo l'imbuto chiudono senza applicare */
  function FiltroImbuto(p) {
    var id = useId('cf'), L = testiFiltro(p.L), os = useState(false), open = os[0], setOpen = os[1], ds = useState(null), draft = ds[0], tk = useState(0)[1];
    var wrap = useRef(null), pop = useRef(null), btn = useRef(null), on = filtroAttivo(p.f), err = open ? erroreFiltro(p.c, draft, L) : null;
    function fill(s, k, v) { return s.replace(k, function () { return v; }); }
    function chiudi(back) { setOpen(false); if (back && btn.current) btn.current.focus(); }
    function applica(v) { if (formaFiltro(v) !== formaFiltro(p.f)) p.onApply(v && filtroAttivo(v) ? v : null); chiudi(true); } /* «Applica» senza cambi non chiede di nuovo (R8) */
    function mostra() { /* «Applica» e Invio; con l'intervallo a rovescio il fuoco va al campo da cambiare, che dice l'errore (R7) */
      if (!err) return applica(draft); var xs = pop.current ? pop.current.querySelectorAll('.zr-colfilter-range input') : []; if (xs.length) xs[xs.length - 1].focus();
    }
    useEffect(function () {
      if (!open) return;
      var u = pop.current, t = u && u.querySelector('input:not([disabled]), select:not([disabled]), button:not([disabled])'); if (t) t.focus({ preventScroll: true });
      function down(e) { if (wrap.current && !onTip(e) && !wrap.current.contains(e.target)) setOpen(false); }
      function size(e) { if (e && e.type === 'scroll' && pop.current && pop.current.contains(e.target)) return; tk(function (n) { return n + 1; }); } /* lo scorrere dentro il pannello non lo rimisura (revisione del lotto 0696, R1) */
      document.addEventListener('mousedown', down); window.addEventListener('resize', size); document.addEventListener('scroll', size, true);
      return function () { document.removeEventListener('mousedown', down); window.removeEventListener('resize', size); document.removeEventListener('scroll', size, true); };
    }, [open]);
    React.useLayoutEffect(function () {
      var m = pop.current, b = btn.current; if (!open || !m || !b) return;
      var g = parseFloat(getComputedStyle(m).getPropertyValue('--space-2')) || 8, vw = document.documentElement.clientWidth || window.innerWidth, vh = window.innerHeight, st = m.style;
      var sc = m.scrollTop; st.maxHeight = ''; st.maxWidth = (vw - 2 * g) + 'px';
      var a = b.getBoundingClientRect(), r = m.getBoundingClientRect(), below = vh - g - a.bottom - 4, above = a.top - g - 4;
      st.left = Math.max(g, Math.min(a.left, vw - g - r.width)) + 'px';
      if (r.height <= below || below >= above) { st.top = a.bottom + 4 + 'px'; if (r.height > below) st.maxHeight = Math.max(below, 0) + 'px'; }
      else { st.top = a.top - 4 - Math.min(r.height, above) + 'px'; if (r.height > above) st.maxHeight = Math.max(above, 0) + 'px'; }
      m.scrollTop = sc; /* rimisurato, il pannello resta dove lo si era fatto scorrere (R1) */
    });
    useEffect(function () { if (p.onOpen) p.onOpen(open); }, [open]); /* la tabella alza la colonna dell'imbuto aperto, senza :has (R14) */
    return h('span', { ref: wrap, className: 'zr-colfilter', onKeyDown: function (e) { if (e.key === 'Escape' && open && !e.defaultPrevented) { e.preventDefault(); e.stopPropagation(); chiudi(true); }
        else if (e.key === 'Enter' && open && e.target.tagName === 'INPUT' && !/^(checkbox|radio|search)$/.test(e.target.type)) { e.preventDefault(); mostra(); } } },
      h('button', { ref: btn, type: 'button', className: cx('zr-colfilter-btn', on && 'is-on', open && 'is-open'), 'aria-label': fill(on ? L.filterByOn : L.filterBy, '{col}', p.nome),
        'aria-expanded': open, 'aria-haspopup': 'dialog', 'aria-controls': open ? id : undefined, onClick: function () { if (open) chiudi(false); else { ds[1](Object.assign({}, p.f || {})); setOpen(true); } } },
        h(Icon, { name: 'filter', size: 14 })),
      open ? h('div', { ref: pop, id: id, className: 'zr-colfilter-pop', role: 'dialog', 'aria-labelledby': id + '-t' },
        h('strong', { id: id + '-t', className: 'zr-colfilter-title' }, p.nome),
        h(FiltroCampi, { c: p.c, f: draft, set: ds[1], L: L, nome: p.nome, opts: p.opts() }),
        h('div', { className: 'zr-colfilter-foot' },
          h(Button, { variant: 'secondary', size: 'sm', onClick: function () { applica(null); } }, L.filterClear),
          h(Button, { size: 'sm', onClick: mostra }, L.filterShow))) : null);
  }
  /* «Filtra» sopra i 720 px nelle lavagne (richiesta 651, revisione del lotto 0704, R1): un pannello non modale sotto il pulsante, titolo «Filtra per», i campi a fisarmonica come nel foglio del telefono (il primo aperto),
     «Applica» in fondo e, se ci sono filtri, «Togli i filtri»; niente «Ordina per», che ha il suo pulsante. Si lavora su una bozza: «Applica» applica tutto e chiude; Esc, un clic fuori o di nuovo il pulsante chiudono senza applicare,
     e il fuoco torna al pulsante. Posto, chiusura e fuoco come FiltroImbuto; riceve tutto per prop: cols sono i campi, filters i filtri di adesso, onApply(filters) li cambia tutti insieme */
  function FiltroPannello(p) {
    var id = useId('fp'), L = testiFiltro(p.L), os = useState(false), open = os[0], setOpen = os[1], ds = useState(null), draft = ds[0] || {}, ac = useState(null), aperta = ac[0], tk = useState(0)[1];
    var wrap = useRef(null), pop = useRef(null), btn = useRef(null), x = { L: L, loc: p.loc, num: p.num, opts: p.opts };
    function chiudi(back) { setOpen(false); if (back && btn.current) btn.current.focus(); }
    function applica(v) {
      var n = Object.assign({}, p.filters); p.cols.forEach(function (c) { if (filtroAttivo(v[c.key])) n[c.key] = v[c.key]; else delete n[c.key]; });
      if (p.cols.some(function (c) { return formaFiltro(n[c.key]) !== formaFiltro(p.filters[c.key]); })) p.onApply(n); /* «Applica» senza cambi non chiede di nuovo */
      chiudi(true);
    }
    function mostra() { /* «Applica» e Invio; con un intervallo a rovescio il fuoco va al campo da cambiare, che dice l'errore */
      var bad = p.cols.filter(function (c) { return erroreFiltro(c, draft[c.key], L); })[0]; if (!bad) return applica(draft);
      ac[1](bad.key); setTimeout(function () { var xs = pop.current ? pop.current.querySelectorAll('.zr-colfilter-range input') : []; if (xs.length) xs[xs.length - 1].focus(); }, 0);
    }
    useEffect(function () {
      if (!open) return;
      var u = pop.current, t = u && (u.querySelector('.zr-table-sheet-fields input:not([disabled]), .zr-table-sheet-fields select:not([disabled])') || u.querySelector('button:not([disabled])')); if (t) t.focus({ preventScroll: true });
      function down(e) { if (wrap.current && !onTip(e) && !wrap.current.contains(e.target)) setOpen(false); }
      function size(e) {
        if (e && e.type === 'scroll' && pop.current && pop.current.contains(e.target)) return; /* lo scorrere dentro il pannello non lo rimisura */
        if (btn.current && !btn.current.offsetParent) { setOpen(false); return; } /* il pulsante è sparito (sotto i 720 px c'è «Filtra e ordina»): il pannello non resta aperto senza di lui */
        tk(function (n) { return n + 1; });
      }
      document.addEventListener('mousedown', down); window.addEventListener('resize', size); document.addEventListener('scroll', size, true);
      return function () { document.removeEventListener('mousedown', down); window.removeEventListener('resize', size); document.removeEventListener('scroll', size, true); };
    }, [open]);
    React.useLayoutEffect(function () {
      var m = pop.current, b = btn.current; if (!open || !m || !b) return;
      var g = parseFloat(getComputedStyle(m).getPropertyValue('--space-2')) || 8, vw = document.documentElement.clientWidth || window.innerWidth, vh = window.innerHeight, st = m.style;
      var sc = m.scrollTop; st.maxHeight = ''; st.maxWidth = (vw - 2 * g) + 'px';
      var a = b.getBoundingClientRect(), r = m.getBoundingClientRect(), below = vh - g - a.bottom - 4, above = a.top - g - 4;
      st.left = Math.max(g, Math.min(a.right - r.width, vw - g - r.width)) + 'px'; /* il bordo destro sotto quello del pulsante, che sta a destra della barra */
      if (r.height <= below || below >= above) { st.top = a.bottom + 4 + 'px'; if (r.height > below) st.maxHeight = Math.max(below, 0) + 'px'; }
      else { st.top = a.top - 4 - Math.min(r.height, above) + 'px'; if (r.height > above) st.maxHeight = Math.max(above, 0) + 'px'; }
      m.scrollTop = sc;
    });
    return h('span', { ref: wrap, className: cx('zr-filtro-wrap', p.className), onKeyDown: function (e) { if (e.key === 'Escape' && open && !e.defaultPrevented) { e.preventDefault(); e.stopPropagation(); chiudi(true); }
        else if (e.key === 'Enter' && open && e.target.tagName === 'INPUT' && !/^(checkbox|radio|search)$/.test(e.target.type)) { e.preventDefault(); mostra(); } } },
      h('button', { ref: btn, type: 'button', className: 'zr-btn zr-btn-secondary zr-btn-sm zr-board-filter', 'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': open ? id : undefined, 'aria-label': p.ariaLabel,
        onClick: function () { if (open) chiudi(false); else { ds[1](Object.assign({}, p.filters)); ac[1](p.cols.length ? p.cols[0].key : null); setOpen(true); } } },
        h(Icon, { name: 'filter', size: 16 }), h('span', null, p.label, p.count ? h('span', { key: 'n', className: 'zr-filter-count', 'aria-hidden': true }, p.num(p.count)) : null)),
      open ? h('div', { ref: pop, id: id, className: 'zr-colfilter-pop zr-filtro-pannello', role: 'dialog', 'aria-labelledby': id + '-t' },
        h('strong', { id: id + '-t', className: 'zr-colfilter-title' }, L.filterTitle),
        h('ul', { className: 'zr-table-sheet-cols' }, p.cols.map(function (c, i) {
          var nm = nomeColonna(c), su = aperta === c.key, f = draft[c.key], pid = id + '-f-' + i;
          return h('li', { key: c.key },
            h('button', { type: 'button', className: 'zr-table-sheet-col', 'aria-expanded': su, 'aria-controls': su ? pid : undefined, onClick: function () { ac[1](su ? null : c.key); } },
              h('span', { className: 'zr-table-sheet-name' }, nm, filtroAttivo(f) ? h('span', { className: 'zr-table-sheet-now' }, etichettaFiltro(c, f, x)) : null),
              h(Icon, { name: su ? 'chevronDown' : 'chevron', size: 16 })),
            su ? h('div', { id: pid, className: 'zr-table-sheet-fields' }, h(FiltroCampi, { c: c, f: f, L: L, nome: nm, opts: p.opts(c), set: function (v) { var n = Object.assign({}, draft); n[c.key] = v; ds[1](n); } })) : null);
        })),
        h('div', { className: 'zr-colfilter-foot' },
          p.count ? h(Button, { variant: 'secondary', size: 'sm', onClick: function () { applica({}); } }, L.clear) : null,
          h(Button, { size: 'sm', onClick: mostra }, L.filterShow))) : null);
  }
  /* richiesta 676: il resto del filtro per colonna (il nome della colonna, l'etichetta di un filtro attivo, la fila delle etichette, il foglio «Filtra e ordina»)
     sta in funzioni di primo livello che ricevono tutto per prop, come FiltroImbuto e FiltroCampi: chi distribuisce la tabella le può caricare a parte, quando servono.
     La tabella tiene i filtri, filtra le righe e dice il numero dei risultati; x = { L, loc, num, opts } sono i testi, la lingua, i numeri e le scelte di una colonna */
  function nomeColonna(c) { return typeof c.label === 'string' && c.label ? c.label : c.srLabel || String(c.key); }
  function etichettaFiltro(c, f, x) { /* «Stato: aperta, chiusa», «Telefono: campo vuoto», «Quando: ultimi 7 giorni» */
    var L = x.L, num = x.num, n = nomeColonna(c), t = c.filter.type || 'values';
    function fill(s, k, v) { return s.replace(k, function () { return v; }); }
    function minuscola(s) { return s ? s.charAt(0).toLocaleLowerCase(x.loc || 'it') + s.slice(1) : s; }
    var vu = minuscola(L.filterEmpty);
    function tv(v) { return fill(fill(L.tagValue, '{col}', n), '{value}', v); }
    if (t === 'values') {
      var os = x.opts(c) || [], vs = (f.values || []).map(function (v) { var o = os.find(function (y) { return String(y.value) === String(v); }); return o ? String(o.label) : String(v); });
      if (f.empty) vs.push(vu); /* «Campo vuoto» si somma ai valori */
      return vs.length > 2 ? fill(fill(L.tagValueMany, '{col}', n), '{n}', num(vs.length)) : tv(vs.join(', '));
    }
    if (f.empty) return tv(vu);
    if (t === 'text') return fill(fill(L.tagContains, '{col}', n), '{text}', f.text.trim());
    if (t === 'date' && f.preset) return tv(minuscola(L[DT_PRESETS[f.preset]]));
    var fm = t === 'date' ? function (g) { var z = g.split('-'); return z[2] + '/' + z[1] + '/' + z[0]; } : function (v) { return num(Number(v)); };
    var a = pieno(f.from) ? fm(String(f.from)) : null, b = pieno(f.to) ? fm(String(f.to)) : null; /* estremi compresi, date gg/mm/aaaa */
    return a && b ? fill(fill(fill(L.tagRange, '{col}', n), '{from}', a), '{to}', b) : a ? fill(fill(L.tagFrom, '{col}', n), '{from}', a) : fill(fill(L.tagTo, '{col}', n), '{to}', b);
  }
  /* le etichette dei filtri attivi sopra le righe, ognuna con la ✕, e «Cancella»: cols sono le colonne filtrate, onRemove(chiave, posto) ne toglie una, onClear tutte */
  function FiltriAttivi(p) {
    var L = testiFiltro(p.L), x = { L: L, loc: p.loc, num: p.num, opts: p.opts };
    return h('div', { className: 'zr-table-tags', ref: p.tagsRef }, p.cols.map(function (c, i) {
      return h(Label, { key: c.key, removeLabel: L.filterClear, onRemove: function () { p.onRemove(c.key, i); } }, etichettaFiltro(c, p.filters[c.key], x));
    }), h(Button, { variant: 'ghost', size: 'sm', onClick: p.onClear }, L.clear));
  }
  /* il foglio «Filtra e ordina» sotto i 720 px e nelle schede: «Ordina per» (sort, il campo che dà la tabella), poi «Filtra per» con le colonne (ognuna apre i suoi campi),
     poi i filtri del modulo (more). Le scelte valgono subito con onSet(chiave, filtro); ✕ è «Chiudi», «Applica» chiude (zr-pm-ac 30/12: al telefono un solo pulsante).
     La colonna aperta e ciò che si sta scrivendo li tiene il foglio; annRef è la regione che dice il numero dei risultati a foglio aperto */
  function FiltroFoglio(p) {
    var L = testiFiltro(p.L), ac = useState(null), aperta = ac[0], bz = useState({}), bozze = bz[0], tm = useRef(null), x = { L: L, loc: p.loc, num: p.num, opts: p.opts };
    function scarica(y) { var t = tm.current; if (!t) return; clearTimeout(t.t); tm.current = null; if (y !== false) t.fa(); } /* il filtro scritto che aspetta: subito, o via (false) */
    useEffect(function () { return function () { scarica(false); }; }, []);
    function chiudi() { scarica(); p.onClose(); bz[1]({}); }
    return h(Dialog, { open: p.open, size: 'sm', title: p.listName ? L.panelTitleList.replace('{list}', function () { return p.listName; }) : L.sortFilter, onClose: chiudi, closeLabel: L.panelClose,
      footer: [p.count ? h(Button, { key: 'c', variant: 'ghost', onClick: function () { scarica(false); bz[1]({}); p.onClearAll(); } }, L.clear) : null, h(Button, { key: 's', onClick: chiudi }, L.filterShow)] },
      p.open ? h('div', { className: 'zr-table-sheet' },
        h('span', { className: 'zr-visually-hidden', role: 'status', 'aria-live': 'polite', ref: p.annRef }), /* fuori dal foglio aria-modal la regione può tacere (R3) */
        p.sort || null,
        h('h3', { className: 'zr-table-sheet-head' }, L.filterTitle),
        h('ul', { className: 'zr-table-sheet-cols' }, p.cols.map(function (c, i) {
          var nm = nomeColonna(c), su = aperta === c.key, f = p.filters[c.key], pid = p.tid + '-sf-' + i; /* l'id dal posto, non dalla chiave, che può avere spazi (R17) */
          return h('li', { key: c.key },
            h('button', { type: 'button', className: 'zr-table-sheet-col', 'aria-expanded': su, 'aria-controls': su ? pid : undefined, onClick: function () { ac[1](su ? null : c.key); } },
              h('span', { className: 'zr-table-sheet-name' }, nm, filtroAttivo(f) ? h('span', { className: 'zr-table-sheet-now' }, etichettaFiltro(c, f, x)) : null),
              h(Icon, { name: su ? 'chevronDown' : 'chevron', size: 16 })),
            su ? h('div', { id: pid, className: 'zr-table-sheet-fields' }, h(FiltroCampi, { c: c, f: bozze[c.key] || f, L: L, nome: nm, opts: p.opts(c),
              set: function (v) {
                var n = Object.assign({}, bozze), pr = bozze[c.key] || f || {}; n[c.key] = v; bz[1](n);
                if (tm.current && tm.current.k !== c.key) scarica(); else scarica(false);
                if (erroreFiltro(c, v, L)) return; /* un intervallo a rovescio resta scritto col suo errore, e non filtra */
                var fa = function () { p.onSet(c.key, filtroAttivo(v) ? v : null); };
                /* le caselle, le scelte pronte e «Campo vuoto» valgono subito; ciò che si scrive dopo una pausa, non a ogni carattere (revisione del lotto 0696, R4) */
                if ((c.filter.type || 'values') === 'values' || !!v.empty !== !!pr.empty || (v.preset || null) !== (pr.preset || null)) fa(); else tm.current = { k: c.key, fa: fa, t: setTimeout(function () { scarica(); }, 400) };
              } })) : null);
        })),
        p.more ? h('div', { className: 'zr-table-sheet-more' }, p.more) : null) : null);
  }
  var DATATABLE_ONMORE_DETTO = false; /* l'avviso di onMore deprecato esce una volta sola, non a ogni tabella */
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
    nRef.current = p.srv ? (p.total != null ? conto(p.total) : p.atLeast ? fill(L.countAtLeast, '{n}', num(p.atLeast)) : null)
      : p.atLeast > p.n ? fill(L.countAtLeast, '{n}', num(p.atLeast)) : conto(p.n); /* in memoria con totalAtLeast: «Oltre N» (richiesta 662) */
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
       Il link vale in qualunque cella, non solo nella prima (richiesta 626); non in una colonna fuori dall'elenco di mobile="list" (list: 'none') quando l'elenco
       c'è (sotto i 720 px, o col riquadro sotto cardsBelow), perché lì non si vede; sopra, la colonna si vede e il suo link è la fermata (richiesta 681) */
    /* «l'elenco c'è» si tiene in un ref: con cardsBelow leggerlo è un getComputedStyle, e a ogni disegno o mutazione sarebbe un layout forzato in più;
       lo rileggono solo il change del media e il ResizeObserver, e senza ResizeObserver lo si legge ogni volta (revisione del lotto 0700, R3) */
    var elenco = useRef(null), ultimoFuoco = useRef(null);
    function leggiElenco() { var tb = body.current, w = tb && tb.ownerDocument.defaultView; return fit ? aSchede() : !(w && w.matchMedia) || w.matchMedia('(max-width: 720px)').matches; }
    function elencoAttivo() {
      if (p.mobile !== 'list') return false;
      if (fit && typeof ResizeObserver === 'undefined') return leggiElenco();
      var k = String(fit), e = elenco.current;
      if (!e || e.k !== k) elenco.current = e = { k: k, v: leggiElenco() };
      return e.v;
    }
    var syncRowStops = function () {
      if (!body.current || !p.onRowClick) return;
      var cerca = elencoAttivo() ? ':scope > td:not(.zr-td-nolist) a[href]:not([tabindex="-1"])' : ':scope > td a[href]:not([tabindex="-1"])';
      Array.prototype.forEach.call(body.current.rows, function (tr) {
        if (!tr.classList.contains('is-clickable')) return;
        var link = tr.querySelector(cerca);
        /* la riga che ha il fuoco e smette di essere una fermata lo passa al suo link: mai al body, che rimanderebbe in cima alla pagina (richiesta 408) */
        if (link) { var conFuoco = tr === tr.ownerDocument.activeElement; tr.removeAttribute('tabindex'); if (conFuoco) link.focus(); }
        else {
          if (!tr.hasAttribute('tabindex')) tr.setAttribute('tabindex', '0');
          /* il verso opposto: il link che aveva il fuoco esce dal giro (la colonna list: 'none' si nasconde sotto i 720 px) e il fuoco va alla riga, non al body.
             Se il browser l'ha già portato sul body, l'ultimo elemento col fuoco nella riga dice dov'era, se intanto non si vede più (revisione del lotto 0700, R1) */
          var d = tr.ownerDocument, ae = d.activeElement, u = ultimoFuoco.current;
          if (ae !== tr && (tr.contains(ae) || ((!ae || ae === d.body) && u && u !== tr && tr.contains(u) && !u.getClientRects().length))) { ultimoFuoco.current = null; tr.focus(); }
        }
      });
    };
    React.useLayoutEffect(syncRowStops);
    React.useEffect(function () {
      if (!body.current || !p.onRowClick || typeof MutationObserver === 'undefined') return;
      var mo = new MutationObserver(syncRowStops);
      mo.observe(body.current, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'tabindex'] });
      return function () { mo.disconnect(); };
    }, [!!p.onRowClick, p.mobile, fit]); /* syncRowStops legge mobile e cardsBelow: l'osservatore non tiene la chiusura di prima (revisione del lotto 0700, R2) */
    /* l'elenco di mobile="list" che va e viene (la finestra passa i 720 px, il riquadro cardsBelow): le fermate si rifanno, perché la colonna list: 'none' si mostra o si nasconde (richiesta 681) */
    React.useEffect(function () {
      var tb = body.current, w = tb && tb.ownerDocument.defaultView;
      if (!tb || !w || !p.onRowClick || p.mobile !== 'list') return;
      elenco.current = null; /* senza osservatore (mobile non list) il valore tenuto può essere vecchio */
      /* le fermate si rifanno solo quando l'elenco cambia davvero, non a ogni variazione d'altezza del tbody (R3) */
      function cambio() { var v = leggiElenco(), e = elenco.current, k = String(fit); if (e && e.k === k && e.v === v) return; elenco.current = { k: k, v: v }; syncRowStops(); }
      function fuoco(ev) { ultimoFuoco.current = ev.target; }
      var m = !fit && w.matchMedia ? w.matchMedia('(max-width: 720px)') : null, ro = fit && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(cambio) : null;
      if (m) { if (m.addEventListener) m.addEventListener('change', cambio); else m.addListener(cambio); }
      if (ro) ro.observe(tb);
      tb.addEventListener('focusin', fuoco);
      return function () { if (m) { if (m.removeEventListener) m.removeEventListener('change', cambio); else m.removeListener(cambio); } if (ro) ro.disconnect(); tb.removeEventListener('focusin', fuoco); };
    }, [!!p.onRowClick, p.mobile, fit]); /* il clic che il browser manda alla riga quando ciò che ha preso il mousedown (lo sfondo di un Dialog che si chiude al mousedown) è uscito dalla pagina: lo si riconosce dal mousedown (revisione del lotto 0537, R5) */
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
    var fRef = useRef(filters), fx = useState(null), fOpen = fx[0]; fRef.current = filters; /* fRef: due cambi nello stesso giro non si perdono l'uno con l'altro (R4) */
    function setFilters(v) { dopoTag.current = -1; fRef.current = v; /* un filtro cambiato da altrove disarma il fuoco in attesa di un'etichetta (richiesta 675, R11) */ if (!filtersOwn) fo[1](v); if (p.onFilter) p.onFilter(v); if (!p.onPage) pg[1](1); }
    function unFiltro(k, v) { var n = Object.assign({}, fRef.current); if (v) n[k] = v; else delete n[k]; setFilters(n); }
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
      sorted.sort(confrontaDT(get, sort.dir, loc)); /* «non sappiamo» (null, undefined, '' o NaN) in fondo nei due versi (richiesta 659) */
    }
    var pages = more || srv ? 1 : Math.max(1, Math.ceil(sorted.length / size));
    if (page > pages && !srv) page = pages; /* meno righe di prima: l'ultima pagina che c'è */
    var from = more ? 0 : (page - 1) * size;
    var shown = more || srv ? sorted : sorted.slice(from, from + size), total = p.total != null ? p.total : rows.length;
    var almeno = srv ? (p.total != null ? undefined : p.totalAtLeast) : more || (!filtersOwn && fAct.length) ? undefined : p.totalAtLeast; /* in memoria (richiesta 662) vale per le righe date; un filtro della tabella lo toglie, la ricerca e i filtri della pagina li segue la pagina; dal server col total come prima; non con onMore */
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
      var n = c.label || c.srLabel || ''; return [{ value: c.key + ':asc', label: versoDellOrdine(c, 'asc', L, n) }, { value: c.key + ':desc', label: versoDellOrdine(c, 'desc', L, n) }];
    })));
    function testa(c, active) { return !ordina(c) ? (c.label || (c.srLabel ? h('span', { className: 'zr-visually-hidden' }, c.srLabel) : null)) : h('button', { type: 'button', className: cx('zr-th-sort', active && 'is-active'), onClick: function () { setSort({ key: c.key, dir: active && sort.dir === 'desc' ? 'asc' : 'desc' }); } }, c.label || (c.srLabel ? h('span', { className: 'zr-visually-hidden' }, c.srLabel) : null), h(Icon, { name: active ? (sort.dir === 'asc' ? 'chevronUp' : 'chevronDown') : 'sort', size: 14 })); } /* il titolo della colonna, col pulsante che ordina */
    /* il filtro per colonna (richiesta 672): le etichette sopra le righe, il pulsante «Filtra e ordina» e il suo foglio sotto i 720 px e nelle schede */
    function opzioniDi(c) { return (c.filter.type || 'values') === 'values' ? opzioniFiltro(c, rows, filters[c.key] && filters[c.key].values, loc) : null; }
    /* tolta un'etichetta il fuoco va alla seguente (o alla precedente, se era l'ultima), e senza etichette alla tabella: mai al body */
    var tagsRef = useRef(null), dopoTag = useRef(-1), fSig = fAct.map(function (c) { return c.key; }).join('\u0001');
    useEffect(function () {
      var i = dopoTag.current; if (i < 0) return; dopoTag.current = -1;
      var d = tbl.current ? tbl.current.ownerDocument : document, a = d.activeElement; /* il fuoco si sposta solo se è ancora sulle etichette o è caduto sul body (richiesta 675, R11) */
      if (a && a !== d.body && !(tagsRef.current && tagsRef.current.contains(a))) return;
      var xs = tagsRef.current ? tagsRef.current.querySelectorAll('.zr-label-x') : [], t = xs[Math.min(i, xs.length - 1)] || tbl.current; if (t) t.focus();
    }, [fSig]);
    var fs = useState(false), sheet = fs[0], nAtt = fAct.length + (p.moreFiltersCount || 0);
    /* il numero dei risultati lo dice AnnunciDT quando cambiano i filtri o la ricerca della pagina (query) (richiesta 675; dalla 677 fuori dalla tabella); annIn è la sua regione dentro il foglio */
    var annIn = useRef(null), sigNum = JSON.stringify(filters) + '|' + (p.query == null ? '' : String(p.query));
    function campoOrdine(cls) { return h(Field, { className: cls, label: L.sortBy, options: sortOpts, value: sort ? sort.key + ':' + sort.dir : '',
      onChange: function (e) { var v = e.target.value.split(':'); setSort(v[0] ? { key: v[0], dir: v[1] } : null); if (!srv) pg[1](1); } }); }
    /* il foglio «Filtra e ordina» (richiesta 672; dalla 676 in FiltroFoglio) */
    var foglio = fCols.length ? h(FiltroFoglio, { open: sheet, listName: p.listName, L: L, loc: loc, num: num, opts: opzioniDi, tid: tid,
      cols: fCols.filter(function (c) { return cols.indexOf(c) >= 0 || filtroAttivo(filters[c.key]); }), filters: filters, sort: sheet && sortCols.length ? campoOrdine() : null, more: p.moreFilters, count: nAtt, annRef: annIn,
      onSet: unFiltro, onClose: function () { fs[1](false); }, onClearAll: function () { setFilters({}); if (p.onClearMore) p.onClearMore(); } }) : null;
    var conLato = p.mobile === 'list' && cols.some(function (c, k) { return k && c.list === 'end'; }); /* il nome con una colonna a destra: una classe, non :has (richiesta 645) */
    var tabella = h('div', { className: cx('zr-table-wrap', p.flush && 'is-flush', p.mobile === 'list' && 'is-mobile-list', p.fillHeight && 'is-fill', busy && 'is-busy', slow && 'is-slow') }, /* mobile="list": sotto i 720 px l'elenco compatto, senza etichette sopra le celle (richiesta 434), con «Ordina per» (richiesta 627) */ /* flush: a tutta larghezza senza scheda, l'intestazione grigia a filo, righe da 33 px (44 al tocco), la freccia solo sulla colonna ordinata (richiesta 416) */
      p.onRowClick && shown.length ? h('span', { id: tid + '-o', hidden: true }, L.openRow) : null, /* nascosto: si legge solo dalla riga col fuoco, non come una riga a sé, e senza righe non c'è (revisione del lotto 0534, N3) */
      p.selectable && sel.length ? h('div', { className: 'zr-bulk' }, h('strong', null, fill(fill(selText, '{n}', num(sel.length)), '{m}', num(altrove))), p.bulkActions || null,
        h(Button, { variant: 'ghost', size: 'sm', disabled: off, onClick: function () { setSel([], 'tutte'); } }, L.deselect)) : null,
      fCols.length ? h(BarraFiltri, { L: L, num: num, n: nAtt, open: sheet, onOpen: function () { fs[1](true); } }) : /* il numero conta le colonne filtrate, non i valori */
      sortCols.length && rows.length > 1 && p.sortBar !== false ? campoOrdine('zr-table-sortbar') : null, /* sortBar false: niente «Ordina per» sopra le schede, l'ordine lo dà la pagina (richiesta 684) */
      foglio,
      h(AnnunciDT, { L: L, num: num, sig: sigNum, rows: rows, srv: srv, own: filtersOwn, n: filtersOwn ? total : sorted.length, total: p.total, atLeast: almeno, loading: p.loading, error: p.error, sheet: sheet, annIn: annIn }),
      fAct.length && p.filterTags !== false ? h(FiltriAttivi, { cols: fAct, filters: filters, L: L, loc: loc, num: num, opts: opzioniDi, tagsRef: tagsRef, /* le etichette dei filtri attivi (dalla 676 in FiltriAttivi); filterTags false: niente etichette né «Togli i filtri», li mostra la pagina (richiesta 683) */
        onRemove: function (k, i) { unFiltro(k, null); dopoTag.current = i; }, onClear: function () { setFilters({}); dopoTag.current = 0; } }) : null,
      p.selectable && shown.length ? h('div', { className: 'zr-table-selectall' }, h(Checkbox, { label: selPage, checked: allOn, indeterminate: someOn, disabled: off || !pick.length, onChange: all })) : null, /* sotto 720 px l'intestazione è nascosta: «Seleziona tutti» sta qui */
      h('div', { className: cx('zr-table-scroll', under && 'is-wide', under === 2 && 'is-under'), ref: scr },
        h('table', { className: cx('zr-table', p.stickyFirst && 'is-sticky-first'), ref: tbl, tabIndex: more ? undefined : -1, 'aria-label': p.label, 'aria-busy': p.loading ? 'true' : undefined }, /* tabindex -1: il fuoco dopo un cambio di pagina (richiesta 655) */ /* stickyFirst: la prima colonna (con la casella) resta ferma quando la tabella scorre di lato */
          h('thead', null, h('tr', null,
            p.selectable ? h('th', { className: 'zr-td-check' }, h(Checkbox, { 'aria-label': selPage, checked: allOn, indeterminate: someOn, disabled: off || !pick.length, onChange: all })) : null,
            cols.map(function (c, k) {
              var active = sort && sort.key === c.key;
              return h('th', { key: c.key, className: cx(c.align === 'right' && 'is-right', !k && 'zr-td-first', k === actK && 'zr-td-act', c.filter && fOpen === c.key && 'is-filtering'), style: c.width || c.minWidth ? { width: c.width, minWidth: c.minWidth } : undefined, 'aria-sort': active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined, 'aria-label': c.filter ? nomeColonna(c) : undefined /* il nome dell'intestazione è la colonna, non «Filtra per» né il pannello aperto (richiesta 675, R9a) */ },
                c.filter ? h('span', { className: 'zr-th-in' }, testa(c, active), h(FiltroImbuto, { c: c, f: filters[c.key], L: L, nome: nomeColonna(c), opts: function () { return opzioniDi(c); }, onOpen: function (o) { fx[1](function (k) { return o ? c.key : k === c.key ? null : k; }); }, onApply: function (v) { unFiltro(c.key, v); } })) : testa(c, active));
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
          }) : p.loading ? h('tr', null, h('td', { colSpan: cols.length + (p.selectable ? 1 : 0) }, h(Skeleton, { lines: 5 }))) : p.error ? null : h('tr', null, h('td', { colSpan: cols.length + (p.selectable ? 1 : 0) }, (fAct.length ? p.emptyFiltered : p.empty) || h(EmptyState, { compact: true, icon: 'search', title: L.emptyTitle, text: L.emptyText })))))), /* la prima lettura: lo scheletro; con l'errore mai lo stato vuoto; con un filtro per colonna attivo il vuoto del modulo per i filtri, se lo scrive, altrimenti il generico (richiesta 680) */
      p.error ? h(Alert, { tone: 'danger', className: 'zr-table-error', action: p.onRetry ? h(Button, { variant: 'secondary', size: 'sm', onClick: p.onRetry }, L.retry) : null }, rows.length ? L.error : L.errorList) : null, /* l'errore: restano righe e selezione, sopra il piè; senza righe niente piè */
      more && rows.length && (showRange || rows.length < total) ? h('div', { className: cx('zr-table-more', !showRange && 'is-norange') }, /* le righe a blocchi: quante sono arrivate sul totale vero, detto quando cambia, e «Mostra altri» finché ne mancano */
        showRange ? h('span', { 'aria-live': 'polite' }, fill(fill(fill(L.range, '{from}', num(1)), '{to}', num(rows.length)), '{total}', num(Math.max(total, rows.length)))) : null, /* showRange={false}: il conto e il suo annuncio li dà la StatusBar della pagina (count), il piè ha solo «Mostra altri», e senza quello non c'è (richiesta 403) */
        rows.length < total ? h(Button, { variant: 'secondary', size: 'sm', busy: p.loadingMore, onClick: p.onMore }, L.more) : null) :
      !more && rows.length ? h(Pager, { className: 'zr-table-pager', page: page, pageSize: size, pageSizes: sizes, total: srv ? p.total : sorted.length, totalAtLeast: almeno,
        onPage: vaiA, onPageSize: dimensione, label: p.label, href: srv ? p.pageHref : undefined }) : null);
    /* cardsBelow: due elementi attorno, solo con la prop. Il primo è largo il riquadro, il secondo fa da misura al CSS (bundle.css, «cardsBelow») */
    return fit ? h('div', { className: cx('zr-table-fit', p.fillHeight && 'is-fill') }, h('div', { className: 'zr-table-fit-in', style: { '--zr-fit': Math.min(Math.max(p.cardsBelow, 240), 2400) / 240 } }, tabella)) : tabella;
  }

  /* ---------- ColumnsMenu: «Colonne», quali colonne della DataTable si vedono e in che ordine (richiesta 421) ---------- */
  /* controllato: lo stato lo tiene la pagina (visibleColumns, le chiavi nell'ordine), il menu chiede con onChange(chiavi) e non salva niente da sé.
     Le colonne che si vedono in alto, nel loro ordine, con «Sposta su» e «Sposta giù»; sotto, separate, quelle nascoste, nell'ordine di columns.
     Una colonna required è spuntata e spenta, e il lettore di schermo la sente «Nome, obbligatoria». Lo spostamento si annuncia quando la pagina lo ha fatto,
     e il fuoco segue la colonna (anche la casella appena spuntata o tolta, che cambia gruppo). Esc chiude e rende il fuoco a «Colonne»; i testi sono quelli della DataTable */
  function ColumnsMenu(p) {
    var id = useId('colm'), L = useCompLabels(DATATABLE_TEXTS, p.labels, 'DataTable'), cols = p.columns || [];
    var os = useState(false), open = os[0], setOpen = os[1], ms = useState(''), said = ms[0], say = ms[1], tk = useState(0)[1];
    var wrap = useRef(null), pop = useRef(null), want = useRef(null);
    var shown = colonneMostrate(cols, Array.isArray(p.visibleColumns) ? p.visibleColumns : cols.map(function (c) { return c.key; }));
    var keys = shown.map(function (c) { return c.key; }), sig = keys.join('\u0001');
    var hidden = cols.filter(function (c) { return keys.indexOf(c.key) < 0; });
    function fill(t, k, v) { return t.replace(k, function () { return v; }); }
    function nameOf(c) { return typeof c.label === 'string' && c.label ? c.label : c.srLabel || String(c.key); }
    function btn() { return document.getElementById(id + '-b'); } /* per id: Button non passa ref con React 18 */
    function ask(next, w) { want.current = Object.assign({ from: sig, to: next.join('\u0001') }, w); if (p.onChange) p.onChange(next); }
    function toggle(c) { if (c.required || (keys.length === 1 && keys[0] === c.key)) return; ask(keys.indexOf(c.key) >= 0 ? keys.filter(function (k) { return k !== c.key; }) : keys.concat([c.key]), { key: c.key, how: 'check' }); }
    function move(k, to, how) { if (to < 0 || to >= keys.length) return; var n = keys.slice(), x = n.splice(k, 1)[0]; n.splice(to, 0, x); ask(n, { key: x, how: how, text: fill(fill(fill(L.colMoved, '{col}', nameOf(shown[k])), '{n}', String(to + 1)), '{total}', String(n.length)) }); }
    /* finché la pagina non ridà visibleColumns non cambia niente; quando arriva l'ordine chiesto, l'annuncio e il fuoco; un altro ordine fa scordare la richiesta */
    useEffect(function () {
      var w = want.current, u = pop.current; if (!w || w.from === sig) return; want.current = null;
      if (w.to !== sig || !u) return;
      var li = [].filter.call(u.querySelectorAll('[data-col]'), function (x) { return x.getAttribute('data-col') === w.key; })[0], t = null;
      if (li && w.how === 'check') t = li.querySelector('input');
      else if (li) { var k = keys.indexOf(w.key); t = li.querySelector('[data-move="' + (w.how === 'up' ? (k === 0 ? 'down' : 'up') : (k === keys.length - 1 ? 'up' : 'down')) + '"]'); say(w.text); } /* all'estremo il fuoco passa all'altro pulsante, come ReorderList */
      if (t && open) t.focus();
    });
    /* fuori dal pannello: il clic chiude; il fuoco che va altrove chiude (una riga che cambia gruppo perde il fuoco per un attimo: quello non chiude) */
    useEffect(function () {
      if (!open) return;
      function down(e) { if (wrap.current && !onTip(e) && !wrap.current.contains(e.target)) setOpen(false); }
      function size() { tk(function (n) { return n + 1; }); }
      document.addEventListener('mousedown', down); window.addEventListener('resize', size);
      return function () { document.removeEventListener('mousedown', down); window.removeEventListener('resize', size); };
    }, [open]);
    /* il pannello sta nella finestra, anche a 390 px e col testo al 200%: allineato a destra di «Colonne» e spostato quanto serve, sotto se ci sta, altrimenti sopra, con lo scorrimento se non ci sta da nessuna parte */
    React.useLayoutEffect(function () {
      var m = pop.current, b = btn(); if (!open || !m || !b) return;
      var g = parseFloat(getComputedStyle(m).getPropertyValue('--space-2')) || 8, vw = document.documentElement.clientWidth || window.innerWidth; /* il margine dai bordi è --space-2, come nel CSS, e la larghezza è quella senza la barra di scorrimento (revisione del lotto 0559, R5) */
      var st = m.style; st.right = ''; st.top = ''; st.bottom = ''; st.maxHeight = ''; st.maxWidth = (vw - 2 * g) + 'px';
      var vh = window.innerHeight, r = m.getBoundingClientRect(), a = b.getBoundingClientRect(), dx = 0;
      if (r.right > vw - g) dx = vw - g - r.right; if (r.left + dx < g) dx = g - r.left;
      if (dx) st.right = -dx + 'px';
      var below = vh - g - r.top, above = a.top - g - (r.top - a.bottom);
      if (r.height > below && above > below) { st.top = 'auto'; st.bottom = '100%'; if (r.height > above) st.maxHeight = Math.max(above, 0) + 'px'; }
      else if (r.height > below) st.maxHeight = Math.max(below, 0) + 'px';
    });
    function shut(e) { if (e.key === 'Escape' && open && !e.defaultPrevented) { e.preventDefault(); e.stopPropagation(); setOpen(false); var b = btn(); if (b) b.focus(); } } /* Esc chiude il pannello, non il Dialog intorno */
    function row(c, k, on) {
      var nm = nameOf(c), req = !!c.required, sola = on && keys.length === 1; /* l'ultima colonna che si vede non si toglie (revisione del lotto 0559, R2) */
      function mv(dir) {
        var to = dir === 'up' ? k - 1 : k + 1, off = to < 0 || to >= keys.length;
        return h(Button, { variant: 'ghost', size: 'sm', icon: dir === 'up' ? 'chevronUp' : 'chevronDown', 'data-move': dir, 'aria-label': fill(dir === 'up' ? L.colUp : L.colDown, '{col}', nm),
          'aria-disabled': off ? true : undefined, onClick: function () { if (!off) move(k, to, dir); } });
      }
      return h('li', { key: c.key, 'data-col': c.key, className: cx('zr-colmenu-item', !on && 'is-off') },
        h(Checkbox, { label: h('span', null, nm, req ? h('span', { className: 'zr-colmenu-req', 'aria-hidden': true }, L.colRequired) : null),
          'aria-label': req ? fill(L.colRequiredName, '{col}', nm) : sola ? fill(L.colOnlyName, '{col}', nm) : undefined, checked: on, /* l'unica visibile dice perché non si spegne (richiesta 423) */ 'aria-disabled': req || sola ? true : undefined, onChange: function () { toggle(c); } }), /* aria-disabled e non disabled: la casella resta nel giro del Tab e il lettore di schermo sente «obbligatoria» (R4); il clic non la cambia, perché checked è della pagina */
        on && keys.length > 1 ? h('div', { className: 'zr-colmenu-moves' }, mv('up'), mv('down')) : null);
    }
    return h('div', { ref: wrap, className: cx('zr-colmenu', p.className), onKeyDown: shut,
      onBlur: function (e) { var t = e.relatedTarget; if (open && t && wrap.current && !wrap.current.contains(t)) setOpen(false); } },
      h(Button, { id: id + '-b', size: p.size, variant: 'secondary', icon: 'list', 'aria-expanded': open, 'aria-controls': id + '-p', className: 'zr-colmenu-toggle', onClick: function () { setOpen(!open); } },
        h(React.Fragment, null, L.columns, h(Icon, { name: 'chevronDown', size: 14 }))), /* un figlio solo: Button lo mette in uno span */
      h('div', { ref: pop, id: id + '-p', className: 'zr-colmenu-pop', role: 'group', 'aria-labelledby': id + '-b', hidden: !open },
        h('ul', { className: 'zr-colmenu-list' }, shown.map(function (c, k) { return row(c, k, true); }).concat(hidden.map(function (c) { return row(c, -1, false); }))),
        h('p', { className: 'zr-visually-hidden', 'aria-live': 'polite' }, said)));
  }

  /* ---------- SavedViewsMenu: «Viste salvate» degli elenchi (richiesta 420) ---------- */
  /* controllato: le viste ({ id, name, own, shared, owner, editable }), la vista attiva e le funzioni le dà la pagina; il menu chiede e non salva niente da sé.
     Nel Menu: «Le mie viste», «Condivise» (quelle che altri hanno condiviso, col nome di chi l'ha fatta), un filo e le azioni: «Salva vista con questi filtri…»,
     e sulla vista attiva che la pagina dice modificabile (editable) «Rinomina…», «Condividi nel workspace» o «Non condividere più» (solo sulle mie), «Elimina…».
     Salva e Rinomina in un dialogo piccolo col campo Nome; Elimina in una conferma col fuoco su Annulla (richiesta 407) */
  var SAVEDVIEWS_TEXTS = {
    it: { button: 'Viste salvate', mine: 'Le mie viste', shared: 'Condivise', none: 'Nessuna vista salvata', sharedMark: 'condivisa', ownShared: '{view}, condivisa', byOwner: '{view}, di {owner}',
      save: 'Salva vista con questi filtri…', rename: 'Rinomina…', share: 'Condividi nel workspace', unshare: 'Non condividere più', remove: 'Elimina…',
      saveTitle: 'Salva vista', renameTitle: 'Rinomina vista', name: 'Nome', submit: 'Salva', cancel: 'Annulla', empty: 'Scrivi un nome.', taken: 'C’è già una vista con questo nome.',
      failed: 'Non è stato possibile salvare. Riprova.', removeTitle: 'Eliminare la vista «{view}»?', removeText: 'Si elimina solo la vista: i dati dell’elenco restano.', removeConfirm: 'Elimina', removeFailed: 'Non è stato possibile eliminare. Riprova.' },
    en: { button: 'Saved views', mine: 'My views', shared: 'Shared', none: 'No saved views', sharedMark: 'shared', ownShared: '{view}, shared', byOwner: '{view}, by {owner}',
      save: 'Save view with these filters…', rename: 'Rename…', share: 'Share with workspace', unshare: 'Stop sharing', remove: 'Delete…',
      saveTitle: 'Save view', renameTitle: 'Rename view', name: 'Name', submit: 'Save', cancel: 'Cancel', empty: 'Enter a name.', taken: 'A view with this name already exists.',
      failed: 'Couldn’t save. Try again.', removeTitle: 'Delete the view “{view}”?', removeText: 'Only the view is deleted: the list data stays.', removeConfirm: 'Delete', removeFailed: 'Couldn’t delete. Try again.' },
    es: { button: 'Vistas guardadas', mine: 'Mis vistas', shared: 'Compartidas', none: 'No hay vistas guardadas', sharedMark: 'compartida', ownShared: '{view}, compartida', byOwner: '{view}, de {owner}',
      save: 'Guardar vista con estos filtros…', rename: 'Cambiar nombre…', share: 'Compartir en el workspace', unshare: 'Dejar de compartir', remove: 'Eliminar…',
      saveTitle: 'Guardar vista', renameTitle: 'Cambiar nombre de la vista', name: 'Nombre', submit: 'Guardar', cancel: 'Cancelar', empty: 'Escribe un nombre.', taken: 'Ya hay una vista con este nombre.',
      failed: 'No se ha podido guardar. Inténtalo de nuevo.', removeTitle: '¿Eliminar la vista «{view}»?', removeText: 'Solo se elimina la vista: los datos de la lista se quedan.', removeConfirm: 'Eliminar', removeFailed: 'No se ha podido eliminar. Inténtalo de nuevo.' } };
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

  /* «Filtra» col numero dei filtri attivi e i filtri attivi come Label sky che si tolgono (richiesta 401, linea guida 50) */
  var FILTER_TEXTS = { it: { filter: 'Filtra', active: '{n} attivi', one: '1 attivo', filters: 'Filtri', current: 'Filtri attivi', show: 'Mostra', clear: 'Azzera' },
    en: { filter: 'Filter', active: '{n} active', one: '1 active', filters: 'Filters', current: 'Active filters', show: 'Show', clear: 'Reset' },
    es: { filter: 'Filtrar', active: '{n} activos', one: '1 activo', filters: 'Filtros', current: 'Filtros activos', show: 'Mostrar', clear: 'Restablecer' } };
  /* richiesta 660: i campi che scorrono finiscono a metà di un campo, mai fra due, così si vede che sotto ce ne sono altri. H è l'altezza in vista dell'area el (dall'alto, senza scorrere);
     torna di quanto accorciarla perché il bordo cada a metà dell'ultimo campo che ci arriva, sempre con almeno un campo intero sopra. Un solo figlio che ne contiene altri: contano quelli */
  function filterCut(el, H) {
    var xs = el.children, d = 0; while (xs.length === 1 && xs[0].children.length > 1) xs = xs[0].children;
    var er = el.getBoundingClientRect(), k = el.offsetHeight ? er.height / el.offsetHeight : 1, top = er.top + el.clientTop * k - el.scrollTop * k; /* k: il foglio che entra è ancora rimpicciolito dall'animazione */
    for (var i = 1; i < xs.length; i++) { var r = xs[i].getBoundingClientRect(); if (!r.height) continue; var mid = (r.top - top + r.height / 2) / k; if (mid > H) break; d = H - mid; }
    return d > 1 ? d : 0;
  }
  function FilterBar(p) {
    var id = useId('flt'), L = useCompLabels(FILTER_TEXTS, p.labels, 'FilterBar'), act = Array.isArray(p.activeFilters) ? p.activeFilters : null;
    /* sotto i 720 px il pannello è un foglio che sale dal basso, il Dialog size="sm": titolo, ✕, i campi e «Mostra» largo in fondo (richiesta 660) */
    var nq = useState(function () { return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(max-width: 720px)').matches; }), narrow = nq[0];
    React.useEffect(function () {
      if (typeof window === 'undefined' || !window.matchMedia) return undefined;
      var m = window.matchMedia('(max-width: 720px)'), f = function () { nq[1](m.matches); }; f();
      if (m.addEventListener) m.addEventListener('change', f); else m.addListener(f);
      return function () { if (m.removeEventListener) m.removeEventListener('change', f); else m.removeListener(f); };
    }, []);
    var os = useState(false), open = os[0], setOpen = os[1], chips = useRef(null), next = useRef(null), into = useRef(false), anc = useRef(null);
    function fk(f, i) { return f.id != null ? String(f.id) : '#' + i; }
    var sig = act ? act.map(fk).join('\u0001') : '';
    /* tolto un filtro il fuoco va al seguente, o a «Filtra» se era l'ultimo: solo quando il modulo ha tolto davvero quel filtro (anche dopo una chiamata);
       se l'elenco cambia e quel filtro c'è ancora (la chiamata non è andata) l'intenzione si scorda e il fuoco resta dov'è */
    React.useEffect(function () {
      var w = next.current; if (!w || !act || w.sig === sig) return; next.current = null;
      if (act.some(function (f, i) { return fk(f, i) === w.k; })) return;
      var xs = chips.current ? chips.current.querySelectorAll('.zr-label-x') : [];
      var t = xs[w.i] || fbtn(); if (t) t.focus();
    }, [sig]);
    /* aperto «Filtra» dalla tastiera il fuoco va al primo controllo del pannello: il pannello sta dopo la barra, e il Tab passerebbe prima dalle azioni (WCAG 2.4.3) */
    React.useEffect(function () {
      if (!open || !into.current) return; into.current = false;
      var pn = document.getElementById(id + '-p'), t = pn && pn.querySelector('input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
      if (t) t.focus();
    }, [open]);
    function fbtn() { return document.getElementById(id + '-b'); } /* per id: Button non passa ref con React 18 */
    function close() { setOpen(false); var b = fbtn(); if (b) b.focus(); }
    function shut(e) { if (e.key === 'Escape' && open && !e.defaultPrevented) { e.preventDefault(); e.stopPropagation(); close(); } } /* Esc chiude il pannello, non il Dialog intorno (richiesta 560) */
    /* il pannello (richiesta 453) sta sotto «Filtra», non modale: un clic fuori lo chiude, e il fuoco che resterebbe a nessuno (o nel pannello chiuso) torna a «Filtra»;
       un clic su un comando fuori lascia il fuoco a quel comando. Si ascolta il clic, non il pointerdown: al tocco il fuoco si sposta dopo */
    React.useEffect(function () {
      if (!open) return;
      function out(e) {
        var a = anc.current; if (!a || onTip(e) || a.contains(e.target)) return;
        setOpen(false); var ae = document.activeElement;
        if (!ae || ae === document.body || a.contains(ae)) { var b = fbtn(); if (b) b.focus(); }
      }
      document.addEventListener('click', out, true);
      return function () { document.removeEventListener('click', out, true); };
    }, [open]);
    /* aperto, il pannello resta nella finestra. Di lato: se a sinistra del pulsante esce a destra, si sposta a sinistra quanto serve (al più fino al margine); dentro un'area che taglia,
       come il corpo di un Dialog, conta quell'area, e se è più stretta del pannello il pannello si stringe (richiesta 607).
       In altezza (richiesta 606): se sotto «Filtra» non ci sta, si apre sopra; se non ci sta nemmeno lì prende il lato con più spazio, i campi scorrono e «Azzera» e «Mostra» restano in vista;
       se nessun lato basta per un campo e i due pulsanti (la tastiera del telefono aperta, il testo grande) copre «Filtra». Lo spazio è la finestra visibile meno le aree che tagliano (il contenuto
       dell'AppShell finisce sopra la barra di stato). Dove ci sta non scrive niente: un'area che scorre cambierebbe come si aprono gli elenchi dei campi */
    var side = useRef(''), shown = useRef(null), tall = useRef(0);
    function place() {
      var a = anc.current, pn = document.getElementById(id + '-p'), f = pn && pn.firstElementChild; if (!a || !f) return;
      var st = pn.style, cs = getComputedStyle(pn), root = document.documentElement, m = parseFloat(cs.getPropertyValue('--space-4')) || 16, g = parseFloat(cs.getPropertyValue('--space-2')) || 8, vw = root.clientWidth, xl = m, xr = vw - m, end = xr;
      st.maxWidth = ''; st.left = 'auto'; st.right = '0'; if (!side.current) { st.top = 'auto'; st.bottom = '0'; } /* mentre si misura sta a filo destro di «Filtra», e appena aperto verso l'alto: se sporgesse, le aree avrebbero per un momento barre di scorrimento che non restano */
      var v = window.visualViewport; if (v && v.scale > 1.05) v = null; /* con la pagina ingrandita dalle dita la finestra visibile è un pezzo della pagina: non conta */
      var y0 = v ? v.offsetTop : 0, y1 = Math.min(y0 + (v ? v.height : root.clientHeight), root.clientHeight - (parseFloat(cs.getPropertyValue('--zr-barre-in-basso')) || 0)), b = a.getBoundingClientRect();
      for (var e = a.parentElement; e && e !== document.body && e !== root; e = e.parentElement) {
        var es = getComputedStyle(e); if (/auto|scroll|hidden|clip/.test(es.overflowY)) { var t = e.getBoundingClientRect().top + e.clientTop; y0 = Math.max(y0, t); y1 = Math.min(y1, t + e.clientHeight); }
        if (/auto|scroll|hidden|clip/.test(es.overflowX)) { var o = e.getBoundingClientRect(), l = o.left + e.clientLeft, w = l + e.clientWidth; if (b.right > l && b.left < w) { xl = Math.max(xl, o.left >= m ? l + g : l); xr = Math.min(xr, o.right <= vw - m ? w - g : w); end = Math.min(end, w); } } /* un'area che arriva al bordo della finestra, o alla sua barra di scorrimento, ha già il margine della finestra */
        if (es.position === 'fixed') break;
      }
      var pw = pn.getBoundingClientRect().width, sx = '';
      if (b.left + pw > end) {
        if ((xr < vw - m || xl > m) && pw > xr - xl) { pw = xr - xl; st.maxWidth = pw + 'px'; }
        sx = Math.max(xl - b.left, xr - b.left - pw) + 'px';
      }
      st.left = sx; st.right = ''; if (!side.current) st.top = st.bottom = '';
      if (b.bottom < y0 || b.top > y1) return; /* «Filtra» è uscito scorrendo: il pannello se ne va con lui */
      var fit = pn.classList.contains('is-fit'), fh = fit ? f.scrollHeight : f.offsetHeight, nat = pn.offsetHeight - (fit ? f.clientHeight : fh) + fh, min = nat - Math.max(0, fh - 120);
      var room = { below: y1 - b.bottom - g, above: b.top - y0 - g }, s = side.current;
      if (!s || s === 'over' || room[s] - g < min) { /* scorrendo resta dal suo lato finché lì ci sta almeno un campo */
        s = nat <= room.below ? 'below' : nat <= room.above ? 'above' : room.below >= room.above ? 'below' : 'above';
        if (nat > room[s] && room[s] - g < min) s = 'over';
      }
      side.current = s; var max = s === 'over' ? y1 - y0 - 2 * g : nat > room[s] ? room[s] - g : nat; max = Math.max(max, nat - Math.max(0, fh - 76)); fit = nat > max; /* almeno un campo: dove non basta nemmeno lì (il telefono in orizzontale con la tastiera) scorre il contenitore */
      st.top = s === 'over' ? Math.max(y0 + g, Math.min(b.bottom + g, y1 - g - Math.min(nat, max))) - b.top + 'px' : s === 'above' ? 'auto' : '';
      st.bottom = s === 'above' ? 'calc(100% + ' + g + 'px)' : ''; st.maxHeight = fit ? Math.floor(max) + 'px' : ''; pn.classList.toggle('is-fit', fit);
      if (fit) { var cut = filterCut(f, f.clientHeight); if (cut) st.maxHeight = Math.floor(max - cut) + 'px'; } /* il bordo a metà di un campo (richiesta 660) */
      /* l'area è cambiata (la tastiera che si apre): il campo in cui si scrive resta in vista */
      var ae = document.activeElement, was = tall.current, fr = f.getBoundingClientRect(); tall.current = fit ? f.clientHeight : 0;
      if (fit && was !== f.clientHeight && ae !== f && f.contains(ae)) { var ar = ae.getBoundingClientRect(); if (ar.bottom > fr.bottom - 4) f.scrollTop += ar.bottom - fr.bottom + 4; else if (ar.top < fr.top + 4) f.scrollTop += ar.top - fr.top - 4; }
      /* un elenco che si apre fra i campi che scorrono si porta in vista, una volta sola: al telefono sta nel flusso e, se è più alto dell'area, scorre lui */
      var li = fit ? [].filter.call(f.querySelectorAll('[role="listbox"]:not([popover])'), function (x) { return x.offsetHeight; })[0] : null, pop = li && (li.closest('[class*="-pop"]') || li), seen = shown.current; shown.current = pop || null;
      if (!pop) return;
      var h0 = pop.parentElement.getBoundingClientRect().top, q = pop.getBoundingClientRect(), most = f.clientHeight - (q.bottom - h0) - 8;
      if (most < 0 && (li === pop || getComputedStyle(pop).position === 'static')) li.style.maxHeight = Math.max(72, parseFloat(getComputedStyle(li).height) + most) + 'px';
      if (pop === seen) return;
      h0 = pop.parentElement.getBoundingClientRect().top; var down = pop.getBoundingClientRect().bottom + 4 - fr.bottom; if (down > 0) f.scrollTop += Math.min(down, Math.max(0, h0 - fr.top - 4));
    }
    React.useLayoutEffect(function () { if (open && !narrow) place(); else side.current = ''; });
    /* nel foglio scorre il Dialog, sotto il piede che resta fermo: anche lì il bordo cade a metà di un campo (richiesta 660) */
    React.useLayoutEffect(function () {
      var f = open && narrow && document.getElementById(id + '-f'), box = f && f.closest('.zr-dialog'); if (!box) return undefined;
      function fit() {
        box.style.maxHeight = ''; if (box.scrollHeight <= box.clientHeight + 1) return;
        var foot = box.querySelector(':scope > .zr-dialog-foot'), br = box.getBoundingClientRect(), k = box.offsetHeight ? br.height / box.offsetHeight : 1,
          cut = filterCut(f, box.clientHeight - (foot ? foot.offsetHeight : 0) - ((f.getBoundingClientRect().top - br.top) / k - box.clientTop + box.scrollTop));
        if (cut) box.style.maxHeight = Math.floor(box.clientHeight - cut) + 'px';
      }
      var ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(function () { fit(); }); if (ro) ro.observe(f); /* i campi che cambiano altezza (il font che arriva, un errore sotto un campo) */
      fit(); window.addEventListener('resize', fit);
      return function () { if (ro) ro.disconnect(); window.removeEventListener('resize', fit); box.style.maxHeight = ''; };
    }, [open, narrow]);
    React.useEffect(function () {
      var pn = open && document.getElementById(id + '-p'), f = pn && pn.firstElementChild; if (!f) return;
      var raf = 0, v = window.visualViewport, ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(later);
      function later(e) { if (e && e.type === 'scroll' && e.target instanceof Node && pn.contains(e.target)) return; if (!raf) raf = requestAnimationFrame(function () { raf = 0; place(); }); }
      if (ro) [f, pn.lastElementChild].concat([].slice.call(f.children)).forEach(function (x) { ro.observe(x); }); /* un campo che cresce da sé */
      var mo = typeof MutationObserver === 'undefined' ? null : new MutationObserver(later); if (mo) mo.observe(f, { childList: true, subtree: true }); /* un campo o un elenco che compare: l'area che scorre non cambia misura */
      window.addEventListener('resize', later); document.addEventListener('scroll', later, true); if (v) { v.addEventListener('resize', later); v.addEventListener('scroll', later); }
      return function () { cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (mo) mo.disconnect(); window.removeEventListener('resize', later); document.removeEventListener('scroll', later, true); if (v) { v.removeEventListener('resize', later); v.removeEventListener('scroll', later); } };
    }, [open]);
    var n = act ? (p.filterCount != null ? p.filterCount : act.length) : 0;
    /* «Filtra» e sotto il suo pannello (richiesta 453, come «Filtra» aperto del design dei Contatti): i controlli del modulo (children), «Azzera» (con onClear) e «Mostra»
       (showLabel, per esempio «Mostra 12 contatti»), che chiude il pannello e rende il fuoco a «Filtra». Il pannello sta subito dopo il pulsante: il Tab ci entra da lì */
    /* filtersInTable: sotto i 720 px «Filtra» non c'è, i campi (children) li mostra il foglio «Filtra e ordina» della DataTable, che li riceve in moreFilters (richiesta 672, zr-pm-ac 30/12); la ricerca resta fuori */
    var fb = act && !(narrow && p.filtersInTable) ? h('span', { ref: anc, className: 'zr-filter-anchor', onKeyDown: shut },
      h(Button, { id: id + '-b', variant: 'secondary', icon: 'filter', 'aria-expanded': open, 'aria-controls': narrow ? undefined : id + '-p', 'aria-haspopup': 'dialog', 'aria-label': n > 0 || p.listName ? L.filter + (p.listName ? ': ' + p.listName : '') + (n > 0 ? ', ' + (n === 1 ? L.one : L.active.replace('{n}', n)) : '') : undefined, onClick: function (e) { into.current = !open && e.detail === 0; setOpen(!open); }, className: 'zr-filter-toggle' },
        L.filter, n > 0 ? h('span', { key: 'n', className: 'zr-filter-count', 'aria-hidden': true }, n) : null, h(Icon, { key: 'c', name: open ? 'chevronUp' : 'chevronDown', size: 14 })), /* la freccia dice se il pannello è aperto: giù chiuso, su aperto (richiesta 462) */ /* listName: con due liste nella pagina «Filtra» e il suo pannello dicono quale, «Filtra: Da incassare» (richiesta 658) */
      narrow ? h(Dialog, { open: open, size: 'sm', title: L.filters + (p.listName ? ': ' + p.listName : ''), onClose: close,
        footer: [p.onClear ? h(Button, { key: 'c', variant: 'ghost', onClick: p.onClear }, L.clear) : null, h(Button, { key: 's', onClick: close }, p.showLabel || L.show)] },
        h('div', { id: id + '-f', className: 'zr-filter-fields' }, p.children)) : /* aperto, i campi del foglio si montano; il modulo tiene ciò che c'è scritto nel suo stato */
      h('div', { id: id + '-p', className: 'zr-filter-panel', role: open ? 'dialog' : undefined, 'aria-label': open ? L.filters + (p.listName ? ': ' + p.listName : '') : undefined, hidden: !open }, /* chiuso resta montato (i campi del modulo tengono ciò che c'è scritto) ma non è un dialogo: il primo [role=dialog] della pagina è quello aperto (richiesta 491) */
        h('div', { className: 'zr-filter-fields', onKeyUp: function (e) { if (e.key === 'Tab' && e.currentTarget.parentElement.classList.contains('is-fit')) e.target.scrollIntoView({ block: 'nearest' }); } }, p.children), /* Safari lascia tagliato un campo che col Tab si vedeva già in parte */
        h('div', { className: 'zr-filter-foot' },
          p.onClear ? h(Button, { variant: 'ghost', size: 'sm', onClick: p.onClear }, L.clear) : h('span'),
          h(Button, { size: 'sm', onClick: close }, p.showLabel || L.show)))) : null;
    /* il nome del campo e la frase d'aiuto legata li dà il modulo, nella sua lingua (richieste 173 e 19) */
    var search = p.search !== false ? h('label', { className: 'zr-input has-icon zr-filter-search' }, h(Icon, { name: 'search', size: 16 }),
      h('input', { type: 'search', placeholder: p.searchPlaceholder || 'Cerca…', 'aria-label': p.searchLabel || 'Cerca', 'aria-describedby': p.searchHint ? id + '-h' : undefined, value: p.query, onChange: p.onQuery ? function (e) { p.onQuery(e.target.value); } : undefined })) : null;
    /* views (richiesta 345): le schede dell'elenco (o le sottoviste di un oggetto) nella barra. Schede, ricerca, filtri e azioni stanno su una riga sola quando ci stanno interi (richiesta 575; prima solo dai 1192 px della barra):
       la fila intera delle schede più ricerca, filtri e azioni alla loro larghezza; se no, e sotto oneRowFrom se la pagina lo dà, le schede sopra e il resto sotto. Si misura la barra, non la finestra */
    var bar = useRef(null), or = useState(false), oneRow = or[0], setOneRow = or[1], flips = useRef(0), cur = useRef(false), from = p.oneRowFrom || 0, hasViews = p.views != null && p.views !== false;
    /* la larghezza di ciò che sta in una fila: un Tabs con la sua fila intera di linguette (anche quando è un menu), il resto alla sua larghezza */
    function row(box, list) {
      var t = 0, n = 0;
      (function add(b) { for (var c = b.firstElementChild; c; c = c.nextElementSibling) {
        if (getComputedStyle(c).display === 'contents') { add(c); continue; }
        var tl = c.classList.contains('zr-tabs-fit') ? c.querySelector('[role="tablist"], nav.zr-seg') : null; /* anche le linguette coi link (richiesta 648) */
        t += (tl || c).getBoundingClientRect().width; n++; if (list) list.push(tl || c);
      } })(box);
      if (list) list.push(box); /* anche la fila: un pezzo nuovo che un filtro aggiunge da sé allarga gli strumenti e stringe le schede */
      return t + (parseFloat(getComputedStyle(box).columnGap) || 0) * Math.max(0, n - 1);
    }
    function decide(list) {
      var el = bar.current; if (!el || !el.firstElementChild) return null;
      var cs = getComputedStyle(el), w = el.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
      var need = row(el.firstElementChild, list) + row(el.lastElementChild, list) + (parseFloat(cs.getPropertyValue('--space-4')) || 16);
      /* per entrare nella riga unica servono 8 px in più: una scheda che passa al grassetto o un contatore che cresce non la fanno cambiare sotto il puntatore; per restarci basta che ci stia */
      /* con la ricerca, sotto i 720 px della finestra sempre due righe: lì il campo è largo il 100% della sua fila e la misura non vale (revisione del lotto 0640, R1) */
      if (p.search !== false && window.matchMedia && window.matchMedia('(max-width: 720px)').matches) return false;
      return w >= from && need <= w - (cur.current ? 0 : 8);
    }
    function fit() {
      var f = decide(); if (f == null || f === cur.current || ++flips.current > 4) return; /* niente va e vieni: al più quattro cambi in un fotogramma */
      if (flips.current === 1) requestAnimationFrame(function () { flips.current = 0; });
      cur.current = f; bar.current.classList.toggle('is-one-row', f); setOneRow(f); /* anche qui la classe sul DOM: l'observer può averla cambiata prima che React lo sappia */
    }
    React.useLayoutEffect(function () { if (hasViews) fit(); }); /* a ogni disegno: filtri, azioni o schede cambiate */
    var ros = useRef(null);
    React.useEffect(function () {
      var el = bar.current; if (!hasViews || !el || typeof ResizeObserver === 'undefined') return;
      /* si osservano la barra e ognuna delle cose che stanno nelle due file (un filtro che si allunga da sé, la fila delle schede):
         la classe cambia subito, nello stesso fotogramma (così Tabs non passa al menu per un attimo), e lo stato di React nel fotogramma dopo
         (con ReactDOM.render un setState dentro il ResizeObserver dava «ResizeObserver loop») */
      var raf = 0, ro = new ResizeObserver(function (en) {
        var f = decide(); if (f == null || f === cur.current) return;
        /* se la barra è larga come prima e cambia solo ciò che c'è dentro (il font che arriva, un contatore), la forma cambia nel fotogramma dopo:
           cambiarla qui ridimensiona le linguette dopo che il browser le ha già misurate, ed è un «ResizeObserver loop» (richiesta 598) */
        if (!en.some(function (x) { return x.target === el; })) { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { if (!bar.current) return; fit(); setOneRow(cur.current); watch(); }); return; }
        if (++flips.current > 4) return; if (flips.current === 1) requestAnimationFrame(function () { flips.current = 0; });
        /* la barra cambia forma qui, e le cose osservate cambiano misura: si smette di osservarle fino al fotogramma dopo, o il browser segnala «ResizeObserver loop» */
        cur.current = f; el.classList.toggle('is-one-row', f); ro.disconnect();
        cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { setOneRow(cur.current); watch(); });
      });
      function watch() { if (ros.current !== ro) return; ro.observe(el); var l = []; decide(l); l.forEach(function (x) { ro.observe(x); }); }
      ros.current = ro; ro.observe(el);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (bar.current) fit(); });
      return function () { cancelAnimationFrame(raf); ro.disconnect(); ros.current = null; };
    }, [hasViews, from]);
    React.useEffect(function () { var ro = ros.current; if (!ro) return; var l = []; decide(l); l.forEach(function (x) { ro.observe(x); }); }); /* le cose nuove si osservano a ogni disegno (observe due volte non fa niente) */
    /* compact: al telefono i filtri stanno sotto la ricerca, uno accanto all'altro, e vanno a capo (richiesta 51; la riga che scorreva l'ha tolta la 344) */
    var lead = search && p.searchHint ? h('div', { className: 'zr-filter-search-wrap' }, search, h('p', { id: id + '-h', className: 'zr-filter-hint' }, p.searchHint)) : search,
      items = act ? fb : p.compact ? h('div', { className: 'zr-filter-items' }, p.children) : p.children,
      acts = p.actions ? h('div', { className: 'zr-filter-actions' }, p.actions) : null;
    var barEl = hasViews
      ? h('div', { ref: bar, className: cx('zr-filterbar', 'has-views', oneRow && 'is-one-row', p.compact && 'is-compact') },
        h('div', { className: 'zr-filter-views' }, p.views), h('div', { className: 'zr-filter-tools' }, lead, items, acts))
      : h('div', { className: cx('zr-filterbar', p.compact && 'is-compact') }, lead, items, acts);
    if (!act) return barEl;
    /* con activeFilters: sotto la barra i filtri attivi; i controlli del modulo stanno nel pannello di «Filtra» */
    return h('div', { className: 'zr-filter-group' }, barEl,
      act.length ? h('ul', { ref: chips, className: 'zr-filter-active', 'aria-label': L.current }, act.map(function (f, i) {
        return h('li', { key: f.id != null ? f.id : i }, h(Label, { tone: 'sky', wrap: true, onRemove: function () { next.current = { i: i, k: fk(f, i), sig: sig }; if (f.onRemove) f.onRemove(); } }, f.label));
      })) : null);
  }

  /* ---------- ShareDialog: il dialogo comune «Condividi» (richiesta 426) ---------- */
  /* controllato: cosa si può condividere (things), i link che ci sono (links) e le funzioni li dà la pagina; il dialogo chiede e non salva niente da sé.
     Sezioni: «Cosa si condivide» (cosa vede chi apre il link, e le scelte della cosa), «Link» (chi può aprirlo: i membri, chiunque, una persona; scadenza, codice,
     le opzioni), «Link attivi · N» (copia, apri a chiunque o solo ai membri, come lo vede l'esterno, revoca annullabile nel Toast, la versione più recente), «Esporta» */
  var SHARE_TEXTS = {
    it: { title: 'Condividi', description: 'Scegli cosa condividere e chi può aprirlo: chi ha il link vede solo ciò che scegli, in sola lettura.', rule: 'Regola di partenza: {rule}.',
      what: 'Cosa si condivide', sees: 'Cosa vede chi apre il link', link: 'Link', active: 'Link attivi · {n}', exportTitle: 'Esporta', who: 'Chi può aprirlo',
      members: 'Solo i membri del workspace', membersHint: 'Si apre dentro Zeiras, ognuno vede ciò che il suo ruolo permette.', anyone: 'Chiunque abbia il link', anyoneHint: 'Pagina in sola lettura fuori da Zeiras.',
      person: 'Solo una persona', personHint: 'Link personale: lo apre solo chi ha questa email, con una scadenza sua.', onlyMembers: 'Questo oggetto non può avere un link aperto a tutti.',
      membersNote: 'Scadenza e codice non servono: chi apre il link ha già un ruolo.', expiry: 'Scadenza', d7: '7 giorni', d30: '30 giorni', d90: '90 giorni', never: 'Nessuna scadenza', pickDate: 'Una data…',
      expiresOn: 'Scade il', dateEmpty: 'Scegli il giorno della scadenza.', code: 'Chiedi un codice a chi apre il link', anyoneTitle: 'Chiunque riceva questo link può vedere «{what}»', anyoneText: 'In sola lettura, fuori da Zeiras.',
      email: 'Email della persona', emailError: 'Scrivi l’email della persona, come nome@esempio.it.', personExpiry: 'Scadenza del link personale', personTitle: 'Solo {email} può aprire questo link', somebody: 'la persona indicata',
      personText: 'In sola lettura, e solo fino alla scadenza.', create: 'Crea il link', cancel: 'Annulla', done: 'Fatto', created: 'Link creato e copiato.', createdNoCopy: 'Link creato: «Copia» lo copia.', createdMore: ' Eccolo qui sotto: «Copia» lo ricopia, «Fatto» chiude.',
      failed: 'Non è stato possibile creare il link. Riprova.', forAnyone: 'Per chiunque', forMembers: 'Per i membri', forPerson: 'Per {email}', expires: 'Scade il {date}', noExpiry: 'Non scade', codeIs: 'Codice {code}',
      withCode: 'Con codice', version: 'Versione {n} condivisa', createdBy: 'Creato il {date} da {who}', createdOn: 'Creato il {date}', statusActive: 'Attivo', statusExpired: 'Scaduto', statusRevoked: 'Revocato',
      copy: 'Copia', copyOf: 'Copia il link {title}', toAnyone: 'Apri a chiunque', toMembers: 'Solo membri', external: 'Apri come lo vede l’esterno', revoke: 'Revoca', revokeOf: 'Revoca {title}', toMembersOf: 'Solo membri: {title}', toAnyoneOf: 'Apri a chiunque: {title}', externalOf: 'Apri come lo vede l’esterno: {title}', updateOf: 'Aggiorna il link: {title}',
      revoked: 'Link revocato: chi lo apre ora vede che non è più valido.', undo: 'Annulla', undoOf: 'Annulla la revoca di {title}', sep: ' · ', newer: 'C’è una versione più recente (versione {n})', newerText: 'Chi apre il link vede ancora la versione {v}.', update: 'Aggiorna il link',
      none: 'Nessun link ancora: ne crei uno qui sopra.', noneRead: 'Nessun link ancora.', exportText: 'Un file per te, senza link: «{what}», com’è oggi.', pdf: 'PDF', csv: 'Foglio di calcolo (CSV)', cannot: 'Solo chi gestisce può creare un link.',
      address: 'Indirizzo', copyAddress: 'Copia l’indirizzo', addressCopied: 'Indirizzo copiato.', copyDenied: 'Il browser non ha permesso di copiare: seleziona l’indirizzo e copialo a mano.' },
    en: { title: 'Share', description: 'Choose what to share and who can open it: people with the link see only what you choose, read-only.', rule: 'Default rule: {rule}.',
      what: 'What is shared', sees: 'What people with the link see', link: 'Link', active: 'Active links · {n}', exportTitle: 'Export', who: 'Who can open it',
      members: 'Workspace members only', membersHint: 'Opens inside Zeiras; everyone sees what their role allows.', anyone: 'Anyone with the link', anyoneHint: 'Read-only page outside Zeiras.',
      person: 'One person only', personHint: 'Personal link: only the owner of this email can open it, with its own expiry.', onlyMembers: 'This item can’t have a link open to everyone.',
      membersNote: 'No expiry or code needed: people who open the link already have a role.', expiry: 'Expiry', d7: '7 days', d30: '30 days', d90: '90 days', never: 'No expiry', pickDate: 'A date…',
      expiresOn: 'Expires on', dateEmpty: 'Choose the expiry date.', code: 'Ask for a code to open the link', anyoneTitle: 'Anyone who gets this link can see “{what}”', anyoneText: 'Read-only, outside Zeiras.',
      email: 'Email of the person', emailError: 'Enter the person’s email, like name@example.com.', personExpiry: 'Personal link expiry', personTitle: 'Only {email} can open this link', somebody: 'the person you named',
      personText: 'Read-only, and only until it expires.', create: 'Create link', cancel: 'Cancel', done: 'Done', created: 'Link created and copied.', createdNoCopy: 'Link created: “Copy” copies it.', createdMore: ' It’s below: “Copy” copies it again, “Done” closes.',
      failed: 'Couldn’t create the link. Try again.', forAnyone: 'For anyone', forMembers: 'For members', forPerson: 'For {email}', expires: 'Expires {date}', noExpiry: 'No expiry', codeIs: 'Code {code}',
      withCode: 'With code', version: 'Version {n} shared', createdBy: 'Created {date} by {who}', createdOn: 'Created {date}', statusActive: 'Active', statusExpired: 'Expired', statusRevoked: 'Revoked',
      copy: 'Copy', copyOf: 'Copy the link {title}', toAnyone: 'Open to anyone', toMembers: 'Members only', external: 'Open as outsiders see it', revoke: 'Revoke', revokeOf: 'Revoke {title}', toMembersOf: 'Members only: {title}', toAnyoneOf: 'Open to anyone: {title}', externalOf: 'Open as outsiders see it: {title}', updateOf: 'Update link: {title}',
      revoked: 'Link revoked: anyone who opens it now sees it’s no longer valid.', undo: 'Undo', undoOf: 'Undo revoking {title}', sep: ' · ', newer: 'There’s a newer version (version {n})', newerText: 'People with the link still see version {v}.', update: 'Update link',
      none: 'No links yet: create one above.', noneRead: 'No links yet.', exportText: 'A file for you, no link: “{what}”, as it is today.', pdf: 'PDF', csv: 'Spreadsheet (CSV)', cannot: 'Only managers can create a link.',
      address: 'Address', copyAddress: 'Copy the address', addressCopied: 'Address copied.', copyDenied: 'Your browser didn’t allow copying: select the address and copy it by hand.' },
    es: { title: 'Compartir', description: 'Elige qué compartir y quién puede abrirlo: quien tiene el enlace ve solo lo que eliges, en solo lectura.', rule: 'Regla de partida: {rule}.',
      what: 'Qué se comparte', sees: 'Qué ve quien abre el enlace', link: 'Enlace', active: 'Enlaces activos · {n}', exportTitle: 'Exportar', who: 'Quién puede abrirlo',
      members: 'Solo los miembros del workspace', membersHint: 'Se abre dentro de Zeiras; cada uno ve lo que su rol permite.', anyone: 'Cualquiera con el enlace', anyoneHint: 'Página de solo lectura fuera de Zeiras.',
      person: 'Solo una persona', personHint: 'Enlace personal: solo lo abre quien tiene este email, con su propia caducidad.', onlyMembers: 'Este elemento no puede tener un enlace abierto a todos.',
      membersNote: 'No hacen falta caducidad ni código: quien abre el enlace ya tiene un rol.', expiry: 'Caducidad', d7: '7 días', d30: '30 días', d90: '90 días', never: 'Sin caducidad', pickDate: 'Una fecha…',
      expiresOn: 'Caduca el', dateEmpty: 'Elige el día de caducidad.', code: 'Pedir un código a quien abre el enlace', anyoneTitle: 'Cualquiera que reciba este enlace puede ver «{what}»', anyoneText: 'En solo lectura, fuera de Zeiras.',
      email: 'Email de la persona', emailError: 'Escribe el email de la persona, como nombre@ejemplo.es.', personExpiry: 'Caducidad del enlace personal', personTitle: 'Solo {email} puede abrir este enlace', somebody: 'la persona indicada',
      personText: 'En solo lectura, y solo hasta que caduque.', create: 'Crear el enlace', cancel: 'Cancelar', done: 'Hecho', created: 'Enlace creado y copiado.', createdNoCopy: 'Enlace creado: «Copiar» lo copia.', createdMore: ' Está aquí debajo: «Copiar» lo vuelve a copiar, «Hecho» cierra.',
      failed: 'No se ha podido crear el enlace. Inténtalo de nuevo.', forAnyone: 'Para cualquiera', forMembers: 'Para los miembros', forPerson: 'Para {email}', expires: 'Caduca el {date}', noExpiry: 'No caduca', codeIs: 'Código {code}',
      withCode: 'Con código', version: 'Versión {n} compartida', createdBy: 'Creado el {date} por {who}', createdOn: 'Creado el {date}', statusActive: 'Activo', statusExpired: 'Caducado', statusRevoked: 'Revocado',
      copy: 'Copiar', copyOf: 'Copiar el enlace {title}', toAnyone: 'Abrir a cualquiera', toMembers: 'Solo miembros', external: 'Abrir como lo ve alguien de fuera', revoke: 'Revocar', revokeOf: 'Revocar {title}', toMembersOf: 'Solo miembros: {title}', toAnyoneOf: 'Abrir a cualquiera: {title}', externalOf: 'Abrir como lo ve alguien de fuera: {title}', updateOf: 'Actualizar el enlace: {title}',
      revoked: 'Enlace revocado: quien lo abre ahora ve que ya no es válido.', undo: 'Deshacer', undoOf: 'Deshacer la revocación de {title}', sep: ' · ', newer: 'Hay una versión más reciente (versión {n})', newerText: 'Quien abre el enlace sigue viendo la versión {v}.', update: 'Actualizar el enlace',
      none: 'Aún no hay enlaces: crea uno aquí arriba.', noneRead: 'Aún no hay enlaces.', exportText: 'Un archivo para ti, sin enlace: «{what}», tal como está hoy.', pdf: 'PDF', csv: 'Hoja de cálculo (CSV)', cannot: 'Solo quien gestiona puede crear un enlace.',
      address: 'Dirección', copyAddress: 'Copiar la dirección', addressCopied: 'Dirección copiada.', copyDenied: 'El navegador no permitió copiar: selecciona la dirección y cópiala a mano.' } };
  /* con `address` il dialogo mostra solo l'indirizzo della pagina e «Copia»: niente link da creare, né scadenza, codice o link attivi (richiesta 605) */
  function ShareDialog(p) { return h(p.address ? ShareAddress : ShareLinks, p); }
  function ShareAddress(p) {
    var id = useId('shr'), L = useCompLabels(SHARE_TEXTS, p.labels, 'ShareDialog'), a = p.address, act = a.action;
    var things = Array.isArray(p.things) ? p.things : [], thing = things.filter(function (x) { return x.id === p.defaultThing; })[0] || things[0];
    var ms = useState(''), msg = ms[0], setMsg = ms[1], ks = useState(0), denied = ks[0], setDenied = ks[1], turn = useRef(0), box = useRef(null);
    /* a ogni apertura, e a ogni indirizzo nuovo, si riparte senza messaggi; una copia partita prima non scrive più niente */
    useEffect(function () { setMsg(''); setDenied(0); return function () { turn.current++; }; }, [p.open, a.url]);
    /* l'esito si porta in vista dove il contenuto scorre (320 px col testo al 200%, il telefono in orizzontale): al centro, perché la barra in fondo copre il bordo */
    useEffect(function () { var el = box.current && (denied ? box.current.nextElementSibling : msg ? box.current : null); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }, [msg, denied]);
    function copy() {
      var t = ++turn.current; setMsg(''); setDenied(0);
      /* il messaggio si svuota e si riscrive dopo: così si annuncia anche la seconda copia, e il secondo rifiuto */
      function say(fn) { return function () { setTimeout(function () { if (turn.current === t) fn(); }, 60); }; }
      copyText(a.url).then(say(function () { setMsg(L.addressCopied); }), say(function () { setDenied(t); }));
    }
    return h(Dialog, { open: p.open, size: 'sm', title: L.title, onClose: p.onClose,
      footer: act ? act.href ? h('a', { className: 'zr-btn zr-btn-secondary zr-btn-md', href: act.href, onClick: act.onClick }, act.icon ? h(Icon, { name: act.icon, size: 18 }) : null, h('span', null, act.label))
        : h(Button, { variant: 'secondary', icon: act.icon, onClick: act.onClick }, act.label) : undefined },
      thing ? h('p', { className: 'zr-share-line' }, h('strong', null, L.what), L.sep, thing.title) : null,
      thing && thing.description ? h('p', { className: 'zr-share-muted' }, thing.description) : null,
      h('div', { className: 'zr-share-addr' },
        h(Field, { label: L.address, value: a.url || '', readOnly: true, dir: 'ltr', 'aria-describedby': a.note ? id + '-n' : undefined,
          onClick: function (e) { var el = e.target; if (el.selectionStart === el.selectionEnd) el.select(); } }), /* un clic lo seleziona tutto; chi ne ha scelto un pezzo lo tiene */
        h(Button, { icon: 'link', busy: !a.url || undefined, 'aria-label': L.copyAddress, 'data-autofocus': true, onClick: copy }, L.copy)),
      a.note ? h('p', { id: id + '-n', className: 'zr-share-muted' }, a.note) : null,
      h('p', { ref: box, className: 'zr-share-done', role: 'status' }, msg),
      denied ? h(Alert, { key: denied, tone: 'danger' }, L.copyDenied) : null);
  }
  function ShareLinks(p) {
    var id = useId('shr'), C = useLabels(), L = useCompLabels(SHARE_TEXTS, p.labels, 'ShareDialog');
    var things = Array.isArray(p.things) ? p.things : [], links = Array.isArray(p.links) ? p.links : [], opts = Array.isArray(p.options) ? p.options : [];
    var D = Object.assign({ who: 'members', expiry: '30', code: true, personExpiry: '7' }, p.defaults), canCreate = p.canCreate !== false;
    var whos = ['members'].concat(p.allowPublic !== false ? ['anyone'] : [], p.allowPerson === true ? ['person'] : []);
    function fill(t, o) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
    function iso(d) { return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
    var now = new Date(), today = p.today || iso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
    function plus(n) { var d = new Date(today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
    function day(s) { if (!s) return ''; var d = /^\d{4}-\d\d-\d\d$/.test(s) ? new Date(s + 'T00:00:00Z') : new Date(s); /* i giorni dei dati sono in UTC, come le date della DataTable */
      try { return new Intl.DateTimeFormat(C.lang || 'it', { day: 'numeric', month: 'long', year: 'numeric', timeZone: /^\d{4}-\d\d-\d\d$/.test(s) ? 'UTC' : undefined }).format(d); } catch (e) { return String(s); } }
    function initial() { var t = things.filter(function (x) { return x.id === p.defaultThing; })[0] || things[0], ch = {};
      ((t && t.choices) || []).forEach(function (c) { var o = c.options || []; ch[c.id] = c.defaultValue != null ? c.defaultValue : o[0] ? (typeof o[0] === 'string' ? o[0] : o[0].value) : ''; });
      var on = {}; opts.forEach(function (o) { on[o.id] = !!o.defaultChecked; });
      return { thing: t ? t.id : null, choices: ch, who: whos.indexOf(D.who) >= 0 ? D.who : 'members', expiry: D.expiry, date: '', code: !!D.code, email: '', personExpiry: D.personExpiry, personDate: '', on: on }; }
    var ss = useState(initial), f = ss[0], setF = ss[1], es = useState({}), err = es[0], setErr = es[1], bs = useState(false), busy = bs[0], setBusy = bs[1];
    var fs = useState(''), fail = fs[0], setFail = fs[1], ns = useState(null), fresh = ns[0], setFresh = ns[1], ts = useState(null), toast = ts[0], setToast = ts[1];
    var copied = useRef(null), open = useRef(false), tries = useState(0), want = useRef(null), ms = useState(''), msg = ms[0], setMsg = ms[1], em = useState(''), shownEmail = em[0], setShownEmail = em[1];
    /* la chiusura passa sempre di qui: il Dialog tiene la funzione della sua apertura, e durante l'attesa Esc e la «×» non chiudono (revisione del lotto 0561, B2) */
    var live = useRef({}); live.current = { busy: busy, onClose: p.onClose, open: p.open };
    var close = useRef(function () { if (!live.current.busy && live.current.onClose) live.current.onClose(); }).current;
    /* a ogni apertura si riparte dalla regola di partenza */
    useEffect(function () { if (p.open && !open.current) { setF(initial()); setErr({}); setFail(''); setFresh(null); setToast(null); setBusy(false); setMsg(''); setShownEmail(''); copied.current = null; want.current = null; } open.current = !!p.open; }, [p.open]);
    function set(k, v) { setF(function (o) { var n = Object.assign({}, o); n[k] = v; return n; }); if (err[k]) setErr(function (o) { var n = Object.assign({}, o); delete n[k]; return n; }); }
    var thing = things.filter(function (x) { return x.id === f.thing; })[0] || things[0] || { title: '' };
    function pickThing(v) { var t = things.filter(function (x) { return x.id === v; })[0], ch = {};
      ((t && t.choices) || []).forEach(function (c) { var o = c.options || []; ch[c.id] = c.defaultValue != null ? c.defaultValue : o[0] ? (typeof o[0] === 'string' ? o[0] : o[0].value) : ''; });
      setF(function (o) { return Object.assign({}, o, { thing: v, choices: ch }); }); }
    function linkOf(lid) { return links.filter(function (l) { return l.id != null && String(l.id) === String(lid); })[0]; }
    function copy(l) { var r; try { r = p.onCopy ? p.onCopy(l) : l.url ? copyText(l.url) : Promise.reject(); } catch (x) { r = Promise.reject(x); }
      return r && typeof r.then === 'function' ? r : r === false ? Promise.reject() : Promise.resolve(); }
    /* il messaggio della creazione: «copiato» solo dopo la copia riuscita; si svuota e si riscrive al giro dopo, così anche la seconda creazione si annuncia (B3, B4) */
    function say(t) { setMsg(''); setTimeout(function () { if (live.current.open) setMsg(t); }, 60); }
    /* il link nuovo si copia appena la pagina lo ridà in links, col suo url */
    useEffect(function () { var l = fresh != null && copied.current !== fresh && linkOf(fresh); if (!l || !p.open) return; copied.current = fresh;
      copy(l).then(function () { say(L.created + L.createdMore); }, function () { say(L.createdNoCopy); }); }, [fresh, links]);
    /* un campo che non va: il fuoco al primo */
    useEffect(function () { var k = ['email', 'date', 'personDate'].filter(function (x) { return err[x]; })[0], el = k && document.getElementById(id + '-' + k);
      if (el) { el = el.matches('input,button') ? el : el.querySelector('input,button'); if (el) el.focus(); } }, [err, tries[0]]);
    function days(v, d) { return v === 'never' ? null : v === 'date' ? d || null : plus(parseInt(v, 10) || 30); }
    function submit(e) {
      if (e) e.preventDefault(); if (busy || !canCreate || !p.onCreate) return;
      var bad = {};
      if (f.who === 'person' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) bad.email = L.emailError;
      if (f.who === 'anyone' && f.expiry === 'date' && !f.date) bad.date = L.dateEmpty;
      if (f.who === 'person' && f.personExpiry === 'date' && !f.personDate) bad.personDate = L.dateEmpty;
      if (Object.keys(bad).length) { setErr(bad); tries[1](function (n) { return n + 1; }); return; }
      var req = { thing: f.thing, choices: Object.assign({}, f.choices), who: f.who,
        expires: f.who === 'anyone' ? days(f.expiry, f.date) : f.who === 'person' ? days(f.personExpiry, f.personDate) : null,
        code: f.who !== 'members' ? f.code : false, email: f.who === 'person' ? f.email.trim() : undefined,
        options: opts.filter(function (o) { return shown(o) && f.on[o.id]; }).map(function (o) { return o.id; }) };
      var r; try { r = p.onCreate(req); } catch (x) { r = Promise.reject(x); } /* anche un errore lanciato subito dà il messaggio */
      setFail(''); setShownEmail(f.email.trim());
      if (!(r && typeof r.then === 'function')) { if (r != null) setFresh(r); return; }
      setBusy(true);
      r.then(function (v) { setBusy(false); if (v != null && live.current.open) setFresh(v); }, function () { setBusy(false); setFail(L.failed); });
    }
    function shown(o) { return (!o.only || o.only === f.who) && (!o.things || o.things.indexOf(f.thing) >= 0); }
    var exp = [{ value: '7', label: L.d7 }, { value: '30', label: L.d30 }, { value: '90', label: L.d90 }];
    function section(key, title, body) { return h('section', { className: 'zr-share-sec', 'aria-labelledby': id + '-' + key }, h('h3', { id: id + '-' + key, className: 'zr-share-h', tabIndex: key === 'links' ? -1 : undefined }, title), body); }
    function line(key, k, v) { return h('p', { key: key, className: 'zr-share-line' }, h('strong', null, k), L.sep, v); }
    /* Cosa si condivide */
    var what = [things.length > 1 ? h(RadioGroup, { key: 't', label: L.sees, value: f.thing, onChange: pickThing, name: id + '-t',
        options: things.map(function (t) { return { value: t.id, label: t.title, hint: t.description }; }) }) : line('t', L.sees, thing.title)]
      .concat((thing.choices || []).map(function (c) { return h(Field, { key: 'c' + c.id, label: c.label, options: c.options || [], value: f.choices[c.id] != null ? f.choices[c.id] : '',
        onChange: function (e) { var v = e.target.value; setF(function (o) { var ch = Object.assign({}, o.choices); ch[c.id] = v; return Object.assign({}, o, { choices: ch }); }); } }); }));
    if (thing.description && things.length < 2) what.push(h('p', { key: 'd', className: 'zr-share-muted' }, thing.description));
    /* Link */
    var whoNames = { members: [L.members, L.membersHint], anyone: [L.anyone, L.anyoneHint], person: [L.person, L.personHint] };
    var form = [whos.length > 1 ? h(RadioGroup, { key: 'w', variant: 'card', label: L.who, value: f.who, onChange: function (v) { set('who', v); }, name: id + '-w',
        options: whos.map(function (w) { return { value: w, label: whoNames[w][0], hint: whoNames[w][1] }; }) })
      : line('w', L.who, L.members)];
    if (whos.length < 2) form.push(h('p', { key: 'wh', className: 'zr-share-muted' }, L.membersHint));
    if (p.allowPublic === false) form.push(h('p', { key: 'wo', className: 'zr-share-muted' }, L.onlyMembers)); /* anche con la persona ammessa (B9) */
    if (f.who === 'members') form.push(h('p', { key: 'm', className: 'zr-share-muted' }, L.membersNote));
    if (f.who === 'anyone') form.push(
      h(Field, { key: 'e', label: L.expiry, value: f.expiry, options: exp.concat([{ value: 'never', label: L.never }, { value: 'date', label: L.pickDate }]), onChange: function (e) { set('expiry', e.target.value); } }),
      f.expiry === 'date' ? h(DateField, { key: 'ed', id: id + '-date', label: L.expiresOn, min: today, today: today, required: true, value: f.date, error: err.date, onChange: function (v) { set('date', v); } }) : null,
      h(Switch, { key: 's', label: L.code, checked: f.code, onChange: function (v) { set('code', v); } }));
    if (f.who === 'person') form.push(
      h(Field, { key: 'pe', id: id + '-email', type: 'email', autoComplete: 'off', label: L.email, value: f.email, error: err.email, required: true, onChange: function (e) { set('email', e.target.value); }, onBlur: function (e) { setShownEmail(e.target.value.trim()); } }),
      h(Field, { key: 'px', label: L.personExpiry, value: f.personExpiry, options: exp.concat([{ value: 'date', label: L.pickDate }]), onChange: function (e) { set('personExpiry', e.target.value); } }),
      f.personExpiry === 'date' ? h(DateField, { key: 'pd', id: id + '-personDate', label: L.expiresOn, min: today, today: today, required: true, value: f.personDate, error: err.personDate, onChange: function (v) { set('personDate', v); } }) : null,
      h(Switch, { key: 'ps', label: L.code, checked: f.code, onChange: function (v) { set('code', v); } }));
    opts.forEach(function (o) { if (shown(o)) form.push(h(Checkbox, { key: 'o' + o.id, label: o.label, checked: !!f.on[o.id], onChange: function (e) { var c = e.target.checked; setF(function (x) { var on = Object.assign({}, x.on); on[o.id] = c; return Object.assign({}, x, { on: on }); }); } })); });
    if (f.who === 'anyone') form.push(h(Alert, { key: 'aa', tone: 'warning', title: fill(L.anyoneTitle, { what: thing.title }) }, L.anyoneText));
    if (f.who === 'person') form.push(h(Alert, { key: 'ap', tone: 'info', title: fill(L.personTitle, { email: shownEmail || L.somebody }) }, L.personText));
    if (fail) form.push(h(Alert, { key: 'ko', tone: 'danger' }, fail));
    /* Link attivi */
    function stateOf(l) { return l.status || (l.revoked ? 'revoked' : l.expires && String(l.expires).slice(0, 10) < today ? 'expired' : 'active'); }
    var nActive = links.filter(function (l) { return stateOf(l) === 'active'; }).length;
    function chip(o) { var x = opts.filter(function (y) { return y.id === o; })[0]; return x ? x.chip || x.label : o; }
    function whoText(l) { return l.who === 'anyone' ? L.forAnyone : l.who === 'person' ? fill(L.forPerson, { email: l.email || L.somebody }) : L.forMembers; }
    /* il nome di un link nelle sue azioni: il titolo, e se un altro link ha lo stesso titolo anche per chi è, poi il giorno, poi il posto (revisione del lotto 0561, R1) */
    var names = {}, steps = [function (l) { return String(l.title); }, function (l) { return l.title + L.sep + whoText(l); }, function (l) { return l.title + L.sep + whoText(l) + (l.createdAt ? L.sep + day(l.createdAt) : ''); }];
    links.forEach(function (l, i) { var n, k = 0;
      for (; k < steps.length; k++) { n = steps[k](l); if (!links.some(function (m) { return m !== l && steps[k](m) === n; })) break; }
      names[String(l.id)] = k === steps.length ? n + L.sep + (i + 1) : n; });
    links.forEach(function (l, i) { var n = names[String(l.id)]; /* un nome uguale a quello di un altro passo (B12): si aggiunge il posto */
      if (links.some(function (m) { return m !== l && names[String(m.id)] === n; })) names[String(l.id)] = n + L.sep + (i + 1); });
    function mark(l, a) { return id + ':' + l.id + ':' + a; }
    function after(l, a) { want.current = { row: mark(l, 'row'), to: a ? mark(l, a) : null, from: document.activeElement }; }
    /* il fuoco che va a un altro elemento (non al dialogo stesso, dove lo rimette chi toglie il pulsante) chiude l'attesa (B7) */
    useEffect(function () { function fi(e) { var w = want.current, t = e.target; if (w && t !== w.from && !(t.classList && t.classList.contains('zr-dialog'))) want.current = null; }
      document.addEventListener('focusin', fi); return function () { document.removeEventListener('focusin', fi); }; }, []);
    /* dopo un'azione che toglie il suo pulsante il fuoco va al gemello, o al titolo della riga, o a «Link attivi» (R3) */
    useEffect(function () { var w = want.current; if (!w) return;
      function find(v) { return v && [].filter.call(document.querySelectorAll('[data-share]'), function (x) { return x.getAttribute('data-share') === v; })[0]; }
      var el = find(w.to), ae = document.activeElement;
      if (!el && ae && ae !== document.body && document.contains(ae) && !(ae.classList && ae.classList.contains('zr-dialog'))) return;
      want.current = null; el = el || find(w.row) || document.getElementById(id + '-links'); if (el) el.focus(); });
    var rows = links.map(function (l) {
      var st = stateOf(l), on = st === 'active', isNew = fresh != null && String(fresh) === String(l.id), tags = [];
      tags.push(h(Label, { key: 'w', wrap: true, tone: l.who === 'anyone' ? 'citrus' : l.who === 'person' ? 'sky' : 'pine' }, whoText(l)));
      if (l.expires) tags.push(h(Label, { wrap: true, key: 'x' }, fill(L.expires, { date: day(l.expires) }))); else if (l.who === 'anyone') tags.push(h(Label, { wrap: true, key: 'x' }, L.noExpiry));
      if (l.code != null && l.code !== false) tags.push(h(Label, { wrap: true, key: 'c' }, l.code === true ? L.withCode : fill(L.codeIs, { code: l.code })));
      if (l.version != null) tags.push(h(Label, { wrap: true, key: 'v', tone: 'sky' }, fill(L.version, { n: l.version })));
      (l.options || []).forEach(function (o) { tags.push(h(Label, { wrap: true, key: 'o' + o }, chip(o))); });
      var acts = [], nm = names[String(l.id)];
      if (on) {
        acts.push(h(Button, { key: 'cp', size: 'sm', variant: isNew ? 'primary' : 'ghost', icon: 'link', 'aria-label': fill(L.copyOf, { title: nm }), 'data-share': mark(l, 'cp'), onClick: function () { copy(l).catch(function () {}); } }, L.copy));
        if (canCreate && p.onChangeWho && l.who === 'anyone') acts.push(h(Button, { key: 'tm', size: 'sm', variant: 'ghost', icon: 'users', 'aria-label': fill(L.toMembersOf, { title: nm }), 'data-share': mark(l, 'tm'), onClick: function () { after(l, 'ta'); p.onChangeWho(l.id, 'members'); } }, L.toMembers));
        if (canCreate && p.onChangeWho && l.who === 'members' && p.allowPublic !== false) acts.push(h(Button, { key: 'ta', size: 'sm', variant: 'ghost', icon: 'globe', 'aria-label': fill(L.toAnyoneOf, { title: nm }), 'data-share': mark(l, 'ta'), onClick: function () { after(l, 'tm'); p.onChangeWho(l.id, 'anyone'); } }, L.toAnyone));
        if (p.onOpenExternal && l.who !== 'members') acts.push(h(Button, { key: 'ex', size: 'sm', variant: 'ghost', icon: 'eye', 'aria-label': fill(L.externalOf, { title: nm }), onClick: function () { p.onOpenExternal(l); } }, L.external));
        if (canCreate && p.onRevoke) acts.push(h(Button, { key: 'rv', size: 'sm', variant: 'ghost', icon: 'trash', 'aria-label': fill(L.revokeOf, { title: nm }), 'data-share': mark(l, 'rv'),
          onClick: function () { after(l, null); p.onRevoke(l.id); setToast({ id: l.id, k: Date.now(), name: nm }); } }, L.revoke));
      }
      var newer = on && l.version != null && l.latestVersion != null && l.latestVersion > l.version;
      return h('li', { key: l.id, className: cx('zr-share-item', isNew && 'is-new', !on && 'is-off') },
        h('div', { className: 'zr-share-item-head' }, h('strong', { className: 'zr-share-item-title', tabIndex: -1, 'data-share': mark(l, 'row') }, l.title),
          h(Label, { tone: on ? 'pine' : 'neutral' }, st === 'revoked' ? L.statusRevoked : st === 'expired' ? L.statusExpired : L.statusActive)),
        h('div', { className: 'zr-share-tags' }, tags),
        l.createdAt ? h('p', { className: 'zr-share-muted' }, l.createdBy ? fill(L.createdBy, { date: day(l.createdAt), who: l.createdBy }) : fill(L.createdOn, { date: day(l.createdAt) })) : null,
        newer ? h(Alert, { tone: 'warning', title: fill(L.newer, { n: l.latestVersion }), action: canCreate && p.onUpdateVersion ? h(Button, { size: 'sm', variant: 'secondary', 'aria-label': fill(L.updateOf, { title: nm }), onClick: function () { after(l, 'cp'); p.onUpdateVersion(l.id); } }, L.update) : null },
          fill(L.newerText, { v: l.version })) : null,
        acts.length ? h('div', { className: 'zr-share-acts' }, acts) : null);
    });
    /* Esporta */
    var fmts = (p.onExport && Array.isArray(p.exportFormats) ? p.exportFormats : []).map(function (x) { return typeof x === 'string' ? { id: x, label: L[x] || x } : x; });
    var toastEl = toast ? h(Toast, { key: toast.k, tone: 'success', actionLabel: p.onRestore ? L.undo : undefined, onAction: function () { if (p.onRestore) { after({ id: toast.id }, 'rv'); p.onRestore(toast.id); } setToast(null); },
      actionAriaLabel: p.onRestore ? fill(L.undoOf, { title: toast.name }) : undefined, onClose: function () { setToast(null); } }, L.revoked) : null;
    return h(Dialog, { open: p.open, size: 'lg', title: L.title, description: L.description + (p.rule ? ' ' + fill(L.rule, { rule: p.rule }) : ''), onClose: p.onClose ? close : undefined, toast: toastEl,
      footer: [h(Button, { key: 'x', variant: 'ghost', onClick: close }, fresh != null ? L.done : L.cancel),
        canCreate && p.onCreate ? h(Button, { key: 'ok', type: 'submit', form: id + '-f', busy: busy || undefined }, L.create) : null] },
      section('what', L.what, h('div', { className: 'zr-share-stack' }, what)),
      canCreate && !p.onCreate ? null : section('link', L.link, canCreate ? h('form', { id: id + '-f', className: 'zr-share-stack', noValidate: true, onSubmit: submit }, form)
        : h('p', { className: 'zr-share-muted' }, p.cannotCreate || L.cannot)),
      h('p', { className: 'zr-share-done', role: 'status' }, msg), /* la region c'è da subito, vuota: un messaggio che nasce col suo contenitore molti lettori non lo dicono (R2) */
      section('links', fill(L.active, { n: nActive }), links.length ? h('ul', { className: 'zr-share-list' }, rows) : h('p', { className: 'zr-share-muted' }, canCreate ? L.none : L.noneRead)),
      fmts.length ? section('exp', L.exportTitle, h('div', { className: 'zr-share-stack' }, h('p', { className: 'zr-share-muted' }, fill(L.exportText, { what: thing.title })),
        h('div', { className: 'zr-share-acts' }, fmts.map(function (x) { return h(Button, { key: x.id, size: 'sm', variant: 'secondary', icon: 'download', onClick: function () { p.onExport(x.id, { thing: f.thing, choices: Object.assign({}, f.choices) }); } }, x.label); })))) : null);
  }

  /* ---------- TreeTable: la tabella ad albero — rientri per livello, rami che si aprono, celle che si scrivono, righe che si spostano (richiesta 390) ---------- */
  /* controllata dalla pagina: righe piatte con `id` e `parentId` (l'ordine dell'elenco è l'ordine fra sorelle), rami aperti (`expanded`), scritture (`onEdit`) e spostamenti (`onMove`)
     le decide e le salva la pagina; il componente tiene solo lo stato dell'interfaccia (dove sta il fuoco, quale cella si scrive, un trascinamento in corso).
     role="treegrid": una fermata sola del Tab (la riga, o la cella, dove il fuoco è stato per ultimo), frecce per muoversi, aprire e chiudere; Invio o F2 scrive la cella; Alt+Maiusc+frecce o il pulsante «Sposta» spostano la riga */
  var TREETABLE_LABELS = { expand: 'Apri il ramo {name}', collapse: 'Chiudi il ramo {name}', handle: 'Sposta {name}', up: 'Sposta su', down: 'Sposta giù', indent: 'Rientra', outdent: 'Porta fuori',
    moved: '{name}: livello {level}, posizione {n} di {total}', cantMove: 'Non si può spostare qui.', isFirst: 'È già la prima.', isLast: 'È già l\'ultima.', noPrev: 'Non c\'è una riga sopra a cui rientrare.', isTop: 'È già al primo livello.', tooDeep: 'Qui non si va oltre il livello {max}.', inClosed: ' Sta nel ramo chiuso {name}.',
    moveCol: 'Sposta', moveOff: 'Togli l\'ordine e i filtri per spostare la riga.', empty: 'Nessuna riga.', hint: 'Frecce su e giù per muoversi fra le righe, destra e sinistra per aprire e chiudere i rami, Invio per scrivere nella cella.', hintMove: ' Alt+Maiusc+frecce sposta la riga.' };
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
    var sortOpts = [{ value: '', label: LD.sortNone }].concat([].concat.apply([], sortCols.map(function (c) { var n = c.label || c.srLabel || ''; return [{ value: c.key + ':asc', label: versoDellOrdine(c, 'asc', LD, n) }, { value: c.key + ':desc', label: versoDellOrdine(c, 'desc', LD, n) }]; })));
    function campoOrdine(cls) { return h(Field, { className: cls, label: LD.sortBy, options: sortOpts, value: sort ? sort.key + ':' + sort.dir : '', onChange: function (e) { var v = e.target.value.split(':'); setSort(v[0] ? { key: v[0], dir: v[1] } : null); } }); }
    function testa(c) {
      var active = !!sort && sort.key === c.key, tit = c.label || (c.srLabel ? h('span', { className: 'zr-visually-hidden' }, c.srLabel) : null);
      if (!ordina(c)) return tit;
      return h('button', { type: 'button', className: cx('zr-th-sort', active && 'is-active'), onClick: function () { if (active && sort.dir === 'asc') { setSort(null); say(LD.sortNone); return; } var d = active ? 'asc' : 'desc'; setSort({ key: c.key, dir: d }); say(versoDellOrdine(c, d, LD, nomeColonna(c))); } }, /* desc, asc, poi nessun ordine: con un ordine le righe non si spostano, e si deve poter tornare */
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

  /* ---------- ReorderList: un elenco che si riordina trascinando, o coi pulsanti «Sposta su» e «Sposta giù» (richiesta 25) ---------- */
  var REORDER_LABELS = { up: 'Sposta su', down: 'Sposta giù', moved: '{item}: posizione {n} di {total}' };
  var REORDER_TEXTS = { it: REORDER_LABELS,
    en: { up: 'Move up', down: 'Move down', moved: '{item}: position {n} of {total}' },
    es: { up: 'Subir', down: 'Bajar', moved: '{item}: posición {n} de {total}' } };
  function ReorderList(p) {
    var L = useCompLabels(REORDER_TEXTS, p.labels), items = p.items || [];
    var ms = useState(''), said = ms[0], say = ms[1];
    var dg = useState(null), drag = dg[0], setDrag = dg[1];
    var listRef = useRef(null), want = useRef(null), dragRef = useRef(null);
    function fill(t, k, v) { return t.replace(k, function () { return v; }); }
    function nameOf(it) { return typeof it.label === 'string' || typeof it.label === 'number' ? String(it.label) : String(it.id); }
    /* un gesto scartato non si annuncia e non sposta il fuoco: con disabled la lista non si muove, e onChange che risponde false dice «scartato» (richiesta 289) */
    function move(from, to, how) {
      if (p.disabled || from === to || to < 0 || to >= items.length) return;
      var n = items.slice(), it = n.splice(from, 1)[0]; n.splice(to, 0, it);
      if (p.onChange && p.onChange(n) === false) return;
      say(fill(fill(fill(L.moved, '{item}', nameOf(it)), '{n}', String(to + 1)), '{total}', String(n.length)));
      want.current = how ? { id: String(it.id), how: how } : null;
    }
    useEffect(function () { /* la riga spostata coi pulsanti si porta dietro il fuoco; all'estremo passa all'altro pulsante */
      var w = want.current, u = listRef.current; if (!w || !u) return; want.current = null;
      var li = [].filter.call(u.children, function (x) { return x.getAttribute('data-id') === w.id; })[0], b = li && li.querySelector('[data-move="' + w.how + '"]');
      var k = [].indexOf.call(u.children, li); /* all'estremo, non con aria-disabled: anche disabled lo mette (revisione del lotto 0534, R1) */
      if (b && (w.how === 'up' ? k === 0 : k === u.children.length - 1)) b = li.querySelector('[data-move="' + (w.how === 'up' ? 'down' : 'up') + '"]');
      if (b) b.focus();
    });
    function grab(e, i) {
      if (e.button > 0 || items.length < 2 || p.disabled) return;
      e.preventDefault();
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* senza cattura si segue lo stesso */ }
      var rows = [].map.call(listRef.current.children, function (x) { var r = x.getBoundingClientRect(); return { top: r.top, h: r.height }; });
      dragRef.current = { i: i, to: i, y0: e.clientY, dy: 0, rows: rows, pid: e.pointerId }; setDrag(dragRef.current);
    }
    function follow(e) {
      var d = dragRef.current; if (!d || e.pointerId !== d.pid) return;
      var dy = e.clientY - d.y0, r = d.rows[d.i], mid = r.top + r.h / 2 + dy, to = 0;
      d.rows.forEach(function (x, k) { if (k !== d.i && mid > x.top + x.h / 2) to++; });
      dragRef.current = Object.assign({}, d, { dy: dy, to: to }); setDrag(dragRef.current);
    }
    function drop() { var d = dragRef.current; if (!d) return; dragRef.current = null; setDrag(null); move(d.i, d.to, null); }
    function cancel() { dragRef.current = null; setDrag(null); }
    useEffect(function () { /* Esc mentre si trascina lascia tutto com'era, e resta suo */
      if (!drag) return;
      function k(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); } }
      document.addEventListener('keydown', k, true); return function () { document.removeEventListener('keydown', k, true); };
    }, [!!drag]);
    function shift(k) {
      if (!drag) return 0;
      if (k === drag.i) return drag.dy;
      var hd = drag.rows[drag.i].h;
      return drag.i < k && k <= drag.to ? -hd : drag.to <= k && k < drag.i ? hd : 0;
    }
    return h('div', { className: cx('zr-reorder-wrap', p.className) },
      h('ul', { ref: listRef, className: cx('zr-reorder', drag && 'is-dragging', p.disabled && 'is-disabled'), 'aria-label': p['aria-label'] },
        items.map(function (it, k) {
          var y = shift(k), last = k === items.length - 1;
          function mv(dir, off, to) {
            return h(Button, { variant: 'ghost', size: 'sm', icon: dir === 'up' ? 'chevronUp' : 'chevronDown', 'data-move': dir, 'aria-label': (dir === 'up' ? L.up : L.down) + ': ' + nameOf(it),
              'aria-disabled': off || p.disabled ? true : undefined, onClick: function () { if (!off) move(k, to, dir); } });
          }
          return h('li', { key: it.id, 'data-id': it.id, className: cx('zr-reorder-item', drag && drag.i === k && 'is-dragging'), style: y ? { transform: 'translateY(' + y + 'px)' } : undefined },
            h('span', { className: 'zr-reorder-handle', 'aria-hidden': true, onPointerDown: function (e) { grab(e, k); }, onPointerMove: follow, onPointerUp: drop, onPointerCancel: cancel }, h(Icon, { name: 'menu', size: 18 })),
            h('div', { className: 'zr-reorder-body' }, p.render ? p.render(it) : [h('div', { key: 'l', className: 'zr-reorder-label' }, it.label), it.description ? h('div', { key: 'd', className: 'zr-reorder-desc' }, it.description) : null]),
            h('div', { className: 'zr-reorder-moves' }, mv('up', k === 0, k - 1), mv('down', last, k + 1)));
        })),
      h('p', { className: 'zr-visually-hidden zr-reorder-live', 'aria-live': 'polite' }, said));
  }

  /* ---------- Charts ---------- */
  function niceMax(v) { if (v <= 0) return 1; var e = Math.pow(10, Math.floor(Math.log10(v))), n = v / e; var st = [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10]; for (var i = 0; i < st.length; i++) if (n <= st[i]) return st[i] * e; return 10 * e; }
  /* il passo delle tacche quando l'asse scende sotto zero (richiesta 335): 1, 2, 2,5, 5 per una potenza di 10 */
  function niceStep(v) { if (!(v > 0)) return 1; var e = Math.pow(10, Math.floor(Math.log10(v))), n = v / e; var st = [1, 2, 2.5, 5, 10]; for (var i = 0; i < st.length; i++) if (n <= st[i] + 1e-9) return st[i] * e; return 10 * e; }
  /* le tacche a soli interi (richiesta 664): un conteggio non ha «1,5 prenotazioni». Il passo più piccolo fra 1, 2, 5, 10, 20, 50… che sta in m intervalli */
  function intStep(v, m) { var st = 1; for (var k = 1; Math.ceil(v / st - 1e-9) > m; k++) st = [1, 2, 5][k % 3] * Math.pow(10, Math.floor(k / 3)); return st; }
  function allInt(vals) { return vals.every(function (v) { return v === Math.floor(v); }); }
  /* da 0 al massimo in quarti; con int, se un quarto non è intero, a passo intero fino al primo multiplo sopra il massimo (richiesta 664) */
  function posScale(hi, m, int) {
    var max = niceMax(hi), q = [0, .25, .5, .75, 1].map(function (t) { return max * t; });
    if (int && !allInt(q)) { var st = intStep(hi, m || 4), n = Math.max(1, Math.ceil(hi / st - 1e-9)); q = []; for (var j = 0; j <= n; j++) q.push(j * st); max = n * st; }
    return { lo: 0, hi: max, ticks: q };
  }
  /* le tacche dell'asse Y: da 0 al massimo in quarti, come sempre; con un valore sotto zero (richiesta 335) da un valore tondo
     sotto il minimo a uno sopra il massimo, a passo tondo, con lo 0 fra le tacche */
  function yScale(vals, m, int) {
    var hi = Math.max.apply(null, vals.concat([1])), lo = Math.min.apply(null, vals.concat([0]));
    if (lo >= 0) return posScale(hi, m, int);
    var top = Math.max.apply(null, vals.concat([0])), span = top - lo;
    var giri = function (st) { return Math.ceil(top / st - 1e-9) - Math.floor(lo / st + 1e-9); };
    m = m || 6; var step = niceStep(span / m); while (giri(step) > m) step = niceStep(step * 1.01); if (int) while (step !== Math.floor(step)) step = niceStep(step * 1.01); /* a soli interi niente passo 0,5 né 2,5 (richiesta 664) */ /* il passo tondo più fitto che sta in m intervalli: un millesimo sotto zero non prende un terzo del grafico */
    var a = Math.floor(lo / step + 1e-9), b = Math.max(Math.ceil(top / step - 1e-9), a + 1), ticks = [];
    for (var i = a; i <= b; i++) ticks.push(+(i * step).toPrecision(12) || 0);
    return { lo: ticks[0], hi: ticks[ticks.length - 1], ticks: ticks };
  }
  function compact(v) { return Math.abs(v) >= 1000 ? NF.format(Math.sign(v) * Math.round(Math.abs(v) / 100) / 10) + 'k' : NF.format(v); } /* −1.650 come 1.650: «−1,7k», non «−1,6k» (richiesta 335) */
  function useWidth(min) {
    var ref = useRef(null), st = useState(560);
    useEffect(function () {
      if (!ref.current || !window.ResizeObserver) return;
      var ro = new ResizeObserver(function (en) { st[1](Math.max(min || 200, Math.floor(en[0].contentRect.width))); });
      ro.observe(ref.current); return function () { ro.disconnect(); };
    }, [min]); /* il minimo segue mini (revisione del lotto 0566, R4) */
    return [ref, st[0]];
  }
  function Legend(p) {
    return h('ul', { className: 'zr-legend' }, p.items.map(function (it, i) {
      return h('li', { key: it.name }, h('span', { className: 'zr-swatch zr-bg-chart-' + (it.color || i + 1) }), it.name, it.value != null ? h('strong', null, it.value) : null);
    }));
  }
  function ChartTooltip(p) {
    var el = useRef(null), d = p.data;
    /* con data.fit il suggerimento sta dentro il grafico e dentro la finestra: a destra del punto, a sinistra se non ci sta,
       sotto il grafico e sopra se esce in fondo; poi spostato quanto basta per non uscire dai bordi della finestra (richiesta 430) */
    React.useLayoutEffect(function () {
      var t = el.current; if (!t || !d || !d.fit) return;
      t.style.left = '0px'; /* la misura senza il bordo destro che lo stringe (revisione del lotto 0566, R3) */
      var w = t.offsetWidth, hh = t.offsetHeight, L = d.ax + 12 + w <= d.w ? d.ax + 12 : d.ax - 12 - w;
      t.style.left = L + 'px'; t.style.top = d.y + 'px';
      var r = t.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight, M = 8, dx = 0;
      if (r.right > vw - M) dx = vw - M - r.right;
      if (r.left + dx < M) dx = M - r.left;
      t.style.left = (L + dx) + 'px';
      if (r.bottom > vh - M && r.top - d.y + d.top - hh - 4 >= M) t.style.top = (d.top - hh - 4) + 'px';
    });
    if (!d) return null;
    return h('div', { ref: el, className: 'zr-tip', style: { left: d.x, top: d.y } },
      h('div', { className: 'zr-tip-title' }, p.data.title),
      p.data.rows.map(function (r) { return h('div', { key: r.name, className: 'zr-tip-row' }, h('span', { className: 'zr-swatch zr-bg-chart-' + r.color }), h('span', null, r.name), h('strong', null, r.value)); }));
  }

  var PAD = { l: 44, r: 12, t: 12, b: 28 };
  var GAP = 8; /* lo spazio minimo fra due etichette dell'asse X, = --space-2 (un SVG misurato in JS non legge il token senza getComputedStyle; richiesta 395) */
  /* Le etichette dell'asse X che si vedono, dalla loro larghezza vera: tutte se ci stanno, altrimenti una ogni k, sempre la prima e
     l'ultima (le penultime lasciano il posto all'ultima), mai due che si toccano; se nemmeno la prima e l'ultima ci stanno insieme, resta
     l'ultima, il periodo più vicino (richiesta 395) */
  function fitLabels(xs, ws) {
    var n = xs.length, ok = function (a, b) { return xs[b] - xs[a] >= (ws[a] + ws[b]) / 2 + GAP; };
    if (n < 3) return n === 2 && !ok(0, 1) ? [1] : xs.map(function (x, i) { return i; });
    for (var k = 1; k < n; k++) {
      var on = [];
      for (var i = 0; i < n - 1; i += k) on.push(i);
      while (on.length > 1 && !ok(on[on.length - 1], n - 1)) on.pop();
      on.push(n - 1);
      if (on.every(function (a, j) { return !j || ok(on[j - 1], a); })) return on;
    }
    return [n - 1];
  }
  var ELL = '\u2026';
  function Axes(p) {
    var T = p.t != null ? p.t : PAD.t, sc = p.scale, yAt = function (v) { return T + p.ih * (1 - (v - sc.lo) / (sc.hi - sc.lo)); };
    var L = p.l != null ? p.l : PAD.l; /* il margine sinistro: quello del LineChart, largo quanto la tacca più larga (richiesta 448) */
    var gr = useRef(null), ws = useState(null), wd = ws[0], setWd = ws[1], key = p.labels.join('\n'), Wt = L + p.iw + PAD.r, max = Wt - 2;
    var gy = useRef(null), onY = p.onY, ykey = sc.ticks.map(function (v) { return p.fmt(v); }).join('\n');
    React.useLayoutEffect(function () { /* la larghezza vera della tacca più larga dell'asse Y, per il margine sinistro (richiesta 448); di nuovo quando arriva
      il font e quando il grafico si apre da un contenitore nascosto, dove misura 0 e vale la stima */
      if (!onY || !gy.current) return;
      var g = gy.current, alive = true;
      var mis = function () {
        if (!alive) return;
        var w = 0;
        [].forEach.call(g.querySelectorAll('text'), function (t) { w = Math.max(w, (t.getComputedTextLength && t.getComputedTextLength()) || t.textContent.length * 7); });
        onY(function (o) { return o && o.key === ykey && o.w === w ? o : { key: ykey, w: w }; });
      };
      mis();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(mis);
      var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(mis) : null;
      if (ro) ro.observe(g);
      return function () { alive = false; if (ro) ro.disconnect(); };
    }, [ykey]);
    React.useLayoutEffect(function () { /* si misurano tutte, a testo intero, in un gruppo nascosto; di nuovo quando arriva il font e quando cambia la larghezza
      (un grafico montato in un contenitore nascosto misura 0: lì vale la stima, e si rimisura quando si apre, col ResizeObserver) */
      if (!p.fit || !gr.current) return;
      var g = gr.current, alive = true;
      var mis = function () {
        if (!alive) return;
        var ts = [].slice.call(g.querySelectorAll('text')), len = function (t) { return (t.getComputedTextLength && t.getComputedTextLength()) || t.textContent.length * 7; };
        var w = ts.map(len), e = w.pop();
        /* un'etichetta più larga del grafico si accorcia: quanti caratteri entrano con «…», dalla larghezza vera dei primi k (richiesta 405) */
        var cut = w.map(function (x, i) {
          if (x <= max) return null;
          var t = ts[i], n = t.textContent.length, sub = function (k) { try { return t.getSubStringLength(0, k); } catch (er) { return x * k / n; } };
          var lo = 0, hi = n - 1;
          while (lo < hi) { var m = (lo + hi + 1) >> 1; if (sub(m) + e <= max) lo = m; else hi = m - 1; }
          var c = lo > 0 ? t.textContent.charCodeAt(lo - 1) : 0;
          return c >= 0xD800 && c <= 0xDBFF ? lo - 1 : lo; /* il taglio non divide un carattere fuori dal piano base (un'emoji) */
        });
        setWd(function (o) { return o && o.key === key && o.at === max && o.w.join() === w.join() && o.cut.join() === cut.join() ? o : { key: key, at: max, w: w, cut: cut }; });
      };
      mis();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(mis);
      var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(mis) : null; /* si apre il contenitore nascosto: si rimisura */
      if (ro) ro.observe(g);
      return function () { alive = false; if (ro) ro.disconnect(); };
    }, [p.fit, key, p.iw]);
    var tw = wd && wd.key === key ? wd.w : p.labels.map(function (l) { return String(l).length * 7; });
    /* prima della misura alla larghezza di adesso, il taglio si stima in proporzione */
    var cut = wd && wd.key === key && wd.at === max ? wd.cut : tw.map(function (x, i) { var n = String(p.labels[i]).length; return x > max ? Math.max(0, Math.floor(n * max / x) - 1) : null; });
    var lw = tw.map(function (x) { return Math.min(x, max); });
    /* il centro di un'etichetta resta dentro il grafico: la prima e l'ultima, se larghe, si spostano verso l'interno e non si tagliano;
       una più larga del grafico intero si accorcia con «…» e sta al centro, col testo intero in <title> (richiesta 405) */
    var cx = p.fit ? p.labels.map(function (l, i) { return Math.min(Math.max(p.xAt(i), lw[i] / 2 + 1), Wt - lw[i] / 2 - 1); }) : null;
    var on = p.fit ? fitLabels(cx, lw) : null;
    /* le etichette accorciate che si vedono, intere, per il lettore di schermo: il LineChart le mette nella descrizione del grafico (R8 della richiesta 405) */
    var lunghe = on ? on.filter(function (i) { return cut[i] != null; }).map(function (i) { return String(p.labels[i]); }).join(', ') : '', onCut = p.onCut;
    useEffect(function () { if (onCut) onCut(lunghe); }, [lunghe]);
    var y = T + p.ih + 18;
    return h('g', null,
      h('g', { ref: gy }, sc.ticks.map(function (v, k, all) { var y = T + p.ih * (1 - k / (all.length - 1)); return h('g', { key: k }, h('line', { x1: L, x2: L + p.iw, y1: y, y2: y, className: 'zr-grid' }), h('text', { x: L - 8, y: y + 4, textAnchor: 'end', className: 'zr-axis' }, p.fmt(v))); })),
      sc.lo < 0 ? h('line', { x1: L, x2: L + p.iw, y1: yAt(0), y2: yAt(0), className: 'zr-zero' }) : null, /* la linea dello zero, sopra la griglia (richiesta 335) */
      p.fit ? h('g', { ref: gr, visibility: 'hidden', 'aria-hidden': 'true', 'data-misura': '' }, p.labels.map(function (l, i) { return h('text', { key: i, x: 0, y: y, className: 'zr-axis' }, l); }), h('text', { x: 0, y: y, className: 'zr-axis' }, ELL)) : null,
      h('g', null, p.labels.map(function (l, i) {
        if (!on) return (p.every && i % p.every) ? null : h('text', { key: i, x: p.xAt(i), y: y, textAnchor: 'middle', className: 'zr-axis' }, l);
        var c = cut[i];
        return h('text', { key: i, x: cx[i], y: y, textAnchor: 'middle', className: 'zr-axis', visibility: on.indexOf(i) < 0 ? 'hidden' : undefined },
          c == null ? l : [h('title', { key: 't' }, l), String(l).slice(0, c).replace(/\s+$/, '') + ELL]);
      })));
  }

  var PADM = { l: 6, r: 6, t: 6, b: 6 }; /* il margine del LineChart mini: quanto basta al tratto e al punto di oggi (r 4,5 + bordo), richiesta 430 */
  function LineChart(p) {
    var mini = !!p.mini, P = mini ? PADM : PAD;
    var wr = useWidth(mini ? 24 : 0), ref = wr[0], W = wr[1], H = p.height || (mini ? 60 : 240);
    var tt = useState(null), tip = tt[0], setTip = tt[1];
    var ds = useState(''), desc = ds[0], did = useId('zr-chart-desc'), gid = useId('zr-grad'); /* l'id della sfumatura dell'area: uno per grafico, due grafici nella stessa pagina non si prendono i colori (richiesta 543) */
    var series = p.series || [], labels = p.labels || [];
    var fmt = p.format || compact;
    var ih = H - P.t - P.b;
    var vals = series.reduce(function (a, s) { return a.concat(s.data.filter(function (v) { return v != null; })); }, []);
    /* mini: da zero (o dal minimo, se sotto zero) al massimo vero, senza tacche da arrotondare: il riquadro è tutto per la linea (richiesta 430) */
    var sc = mini ? (function () { var lo = Math.min.apply(null, vals.concat([0])), hi = Math.max.apply(null, vals.concat([0])); /* lo zero sempre dentro: l'area si chiude lì (revisione del lotto 0566, R1) */ return { lo: lo, hi: hi > lo ? hi : lo + 1 }; })()
      : yScale(vals, Math.max(2, Math.min(6, Math.floor(ih / 28))), p.integer != null ? !!p.integer : allInt(vals)); /* al più 6 intervalli, e almeno 28 px fra due tacche; a soli interi se tutti i valori lo sono (richiesta 664) */
    /* il margine sinistro è largo quanto la tacca più larga dell'asse Y più gli 8 px fra la tacca e il grafico (e 1 px d'aria), mai meno di 44:
       «2.000,00 €» si legge intera (richiesta 448). Prima della misura, che Axes fa sul testo vero, vale la stima di 7 px a carattere */
    var yk = mini ? '' : sc.ticks.map(function (v) { return fmt(v); }).join('\n'), yws = useState(null);
    var yw = mini ? 0 : yws[0] && yws[0].key === yk ? yws[0].w : Math.max.apply(null, sc.ticks.map(function (v) { return String(fmt(v)).length * 7; })); /* mini non ha tacche */
    var L = mini ? P.l : Math.max(PAD.l, Math.ceil(yw) + 8);
    var iw = W - L - P.r;
    var xAt = function (i) { return L + (labels.length > 1 ? iw * i / (labels.length - 1) : iw / 2); };
    var yAt = function (v) { return P.t + ih * (1 - (v - sc.lo) / (sc.hi - sc.lo)); };
    var base = yAt(Math.max(sc.lo, 0)); /* l'area si chiude sullo zero, o sul fondo se l'asse parte da zero */
    /* mark: l'indice di labels del punto da segnare (oggi); fuori dai limiti o non intero non segna niente (richiesta 430) */
    var mk = p.mark != null && p.mark === Math.floor(p.mark) && p.mark >= 0 && p.mark < labels.length ? p.mark : null;
    var name = p.ariaLabel || 'Grafico a linee';
    if (mini && mk != null) { /* il nome dice i numeri del punto segnato, se ariaLabel non li dice già (zr-pm-70, richiesta 430) */
      var nums = series.filter(function (s) { return s.data[mk] != null; }).map(function (s) { return { n: s.name, v: fmt(s.data[mk]) }; });
      /* il numero intero, non un pezzo di un altro («Sprint 12» non contiene 1 né 2); «; » fra i valori, che hanno la virgola decimale (revisione del lotto 0566, R2 R5) */
      if (nums.length && !nums.every(function (x) { return new RegExp('(^|[^0-9.,])' + x.v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![0-9]|[.,][0-9])').test(name); })) name += ' \u2014 ' + labels[mk] + ': ' + nums.map(function (x) { return x.n + ' ' + x.v; }).join('; ');
    }
    /* markValue: il valore della prima serie al punto mark, sopra il punto, col format del grafico; vicino al bordo si sposta e resta intero nel riquadro (richiesta 457) */
    var mv = p.markValue && mk != null && series.length && series[0].data[mk] != null ? String(fmt(series[0].data[mk])) : null;
    var mvr = useRef(null), mws = useState(null), mvw = mv == null ? 0 : mws[0] && mws[0].t === mv ? mws[0].w : mv.length * 7.5;
    React.useLayoutEffect(function () { var t = mvr.current; if (t && mv != null) { var w = 0; try { w = t.getBBox().width; } catch (e) { /* jsdom non ha getBBox, Firefox lo nega a un svg nascosto: resta la stima */ } if (w && (!mws[0] || mws[0].t !== mv || Math.abs(mws[0].w - w) > .5)) mws[1]({ t: mv, w: w }); } });
    var fr = useState(0); /* i font arrivati dopo la prima misura: si rimisura (revisione del lotto 0588, R2) */
    useEffect(function () { var on = true; if (p.markValue && document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (on) fr[1](1); }); return function () { on = false; }; }, []);
    var mlo = mini ? 1 : L, mhi = mini ? W - 1 : L + iw, mvx = 0, mvy = 0; /* fuori dal mini l'etichetta resta nell'area del grafico, lontana dalle tacche (R3) */
    if (mv != null) {
      var mpx = xAt(mk), mpy = yAt(series[0].data[mk]);
      mvx = mpx; mvy = mpy - 9; /* sopra il punto (r 4,5 + bordo) */
      if (mvy - 9 < 1) mvy = mpy + 18; /* in cima al riquadro non ci sta: sotto il punto */
      if (mvy > H - 1) { mvy = Math.min(Math.max(mpy + 4, 10), H - 1); mvx = mpx + 9 + mvw <= mhi ? mpx + 9 + mvw / 2 : mpx - 9 - mvw / 2; } /* né sopra né sotto (height piccolo): accanto al punto (R4) */
      mvx = Math.min(Math.max(mvx, mlo + mvw / 2), mhi - mvw / 2);
    }
    function move(e) {
      var r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left;
      var i = Math.max(0, Math.min(labels.length - 1, Math.round((x - L) / iw * (labels.length - 1))));
      var rows = series.map(function (s, k) { return { name: s.name, color: s.color || k + 1, value: s.data[i] == null ? '\u2014' : fmt(s.data[i]) }; });
      setTip(mini ? { i: i, x: xAt(i) + 12, y: H + 4, top: 0, ax: xAt(i), w: W, fit: true, title: labels[i], rows: rows }
        : { i: i, x: Math.min(xAt(i) + 12, W - 170), y: 8, title: labels[i], rows: rows });
    }
    return h('div', { className: cx('zr-chart', mini && 'is-mini'), ref: ref },
      series.length > 1 && !mini ? h(Legend, { items: series }) : null,
      h('div', { className: 'zr-chart-plot' },
        h('svg', { width: W, height: H, role: 'img', 'aria-label': name, 'aria-describedby': desc && !mini ? did : undefined, onMouseMove: move, onMouseLeave: function () { setTip(null); } },
          p.area && series[0] && (series[0].color || 1) === 1 ? h('defs', null, h('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, h('stop', { offset: 0, className: 'zr-grad-area-top' }), h('stop', { offset: 1, className: 'zr-grad-area-bottom' }))) : null, /* l'area della serie 1 sfuma da chart-1 a .30 in alto a 0 in basso (richiesta 543) */
          mini ? null : h(Axes, { iw: iw, ih: ih, scale: sc, fmt: fmt, labels: labels, xAt: xAt, fit: true, onCut: ds[1], l: L, onY: yws[1] }),
          tip ? h('line', { x1: xAt(tip.i), x2: xAt(tip.i), y1: P.t, y2: P.t + ih, className: 'zr-crosshair' }) : null,
          series.map(function (s, k) {
            var c = s.color || k + 1;
            var step = s.step !== undefined ? s.step : p.step; /* a gradino: orizzontale fino al punto dopo, poi il salto */
            /* un valore null (o che manca) interrompe la linea: il tratto dopo riparte con M, non scende a zero (richiesta 335) */
            var tratti = [], cur = null;
            s.data.forEach(function (v, i) { if (v == null) { cur = null; return; } if (!cur) tratti.push(cur = []); cur.push(i); });
            var dOf = function (t) { return t.map(function (i, j) { var v = s.data[i]; return !j ? 'M' + xAt(i).toFixed(1) + ' ' + yAt(v).toFixed(1) : step ? 'H' + xAt(i).toFixed(1) + ' V' + yAt(v).toFixed(1) : 'L' + xAt(i).toFixed(1) + ' ' + yAt(v).toFixed(1); }).join(' '); };
            var d = tratti.map(dOf).join(' ');
            var tv = tip ? s.data[tip.i] : null;
            return h('g', { key: s.name },
              p.area && k === 0 && tratti.length ? h('path', { d: tratti.map(function (t) { return dOf(t) + ' L' + xAt(t[t.length - 1]) + ' ' + base + ' L' + xAt(t[0]) + ' ' + base + 'Z'; }).join(' '), className: cx('zr-area', 'zr-fill-chart-' + c, c === 1 && 'is-grad'), style: c === 1 ? { fill: 'url(#' + gid + ')' } : undefined }) : null,
              h('path', { d: d, className: cx('zr-line', 'zr-stroke-chart-' + c, s.dashed && 'is-dashed') }),
              tratti.map(function (t) { var i = t[0]; return t.length === 1 && (i > 0 && s.data[i - 1] == null || i < labels.length - 1 && s.data[i + 1] == null) ? h('circle', { key: i, cx: xAt(i).toFixed(1), cy: yAt(s.data[i]).toFixed(1), r: 2.5, className: 'zr-fill-chart-' + c }) : null; }), /* un punto fra due dati che mancano: senza un tratto non si vedrebbe */
              mk != null && s.data[mk] != null && !(tip && tip.i === mk) ? h('circle', { cx: xAt(mk).toFixed(1), cy: yAt(s.data[mk]).toFixed(1), r: 4.5, className: 'zr-dot zr-mark zr-fill-chart-' + c }) : null, /* il punto di oggi (richiesta 430) */
              tip && tv != null ? h('circle', { cx: xAt(tip.i), cy: yAt(tv), r: 4.5, className: 'zr-dot zr-fill-chart-' + c }) : null);
          }),
          mv != null ? h('text', { ref: mvr, x: mvx.toFixed(1), y: mvy.toFixed(1), textAnchor: 'middle', className: 'zr-chart-mark-value', 'aria-hidden': 'true' }, mv) : null), /* il valore di oggi: lo dice già il nome del grafico (richiesta 457) */
        desc && !mini ? h('span', { id: did, hidden: true }, desc) : null,
        h(ChartTooltip, { data: tip })));
  }

  function barPath(x, y, w, hgt) { var r = Math.min(4, w / 2, hgt); return 'M' + x + ' ' + (y + hgt) + 'V' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + r) + 'V' + (y + hgt) + 'Z'; }

  function BarChart(p) {
    var wr = useWidth(), ref = wr[0], W = wr[1], H = p.height || 240, gid = useId('zr-grad'); /* l'id della sfumatura delle barre, uno per grafico (richiesta 543) */
    var tt = useState(null), tip = tt[0], setTip = tt[1];
    var series = p.series || [], labels = p.labels || [];
    var fmt = p.format || compact;
    var vals = series.reduce(function (a, s) { return a.concat(s.data.filter(function (v) { return v != null; })); }, []);
    var sv = !!p.showValues, T = PAD.t + (sv ? 14 : 0), ih = H - T - PAD.b; /* con i valori sopra le barre, 14 px in alto per la barra più alta (richiesta 664) */
    var sc = posScale(Math.max.apply(null, vals.concat([1])), Math.max(2, Math.min(6, Math.floor(ih / 28))), p.integer != null ? !!p.integer : allInt(vals)), max = sc.hi; /* a soli interi se tutti i valori lo sono (richiesta 664) */
    var ticks = sc.ticks, yk = ticks.map(function (v) { return fmt(v); }).join('\n'), yws = useState(null);
    var yw = yws[0] && yws[0].key === yk ? yws[0].w : Math.max.apply(null, ticks.map(function (v) { return String(fmt(v)).length * 7; })), L = Math.max(PAD.l, Math.ceil(yw) + 8); /* il margine sinistro largo quanto la tacca più larga, come nel LineChart: un importo si legge intero (richiesta 590) */
    var iw = Math.max(24, W - L - PAD.r);
    var band = iw / labels.length, gw = Math.min(band * 0.7, series.length * 28), bw = (gw - (series.length - 1) * 2) / series.length;
    var xAt = function (i) { return L + band * i + band / 2; };
    var every = Math.ceil(labels.length / Math.max(2, Math.floor(iw / 56)));
    /* showValues: il valore sopra ogni barra, col format del grafico (richiesta 664). Si vedono se il più largo sta nello spazio della sua barra
       (il passo fra due barre vicine meno 4 px di respiro; con una serie sola la fascia della categoria meno 4 px): se no nessuno, e i valori vanno in una tabella accanto */
    var vr = useRef(null), vws = useState(null), vkey = sv ? labels.length + '|' + series.map(function (s) { return s.data.map(function (v) { return v == null ? '' : fmt(v); }).join(','); }).join(';') : '';
    var vw = !sv ? 0 : vws[0] && vws[0].k === vkey ? vws[0].w : Math.max.apply(null, [0].concat(vals.map(function (v) { return String(fmt(v)).length * 6.5; })));
    var vroom = (series.length > 1 ? bw + 2 : band) - 4, vfit = vw <= vroom;
    React.useLayoutEffect(function () { var g = vr.current; if (!g) return; var w = 0; try { [].forEach.call(g.querySelectorAll('text'), function (t) { w = Math.max(w, t.getBBox().width); }); } catch (e) { return; /* jsdom non ha getBBox: resta la stima */ } if (w && (!vws[0] || vws[0].k !== vkey || Math.abs(vws[0].w - w) > .5)) vws[1]({ k: vkey, w: w }); });
    var vfr = useState(0); /* i font arrivati dopo la prima misura, anche dopo che fonts.ready è risolto: si rimisura (revisione del lotto 0690, R2) */
    useEffect(function () { var on = true, ff = document.fonts; if (!sv || !ff) return undefined; var su = function () { if (on) vfr[1](function (n) { return n + 1; }); }; if (ff.ready) ff.ready.then(su); if (ff.addEventListener) ff.addEventListener('loadingdone', su); return function () { on = false; if (ff.removeEventListener) ff.removeEventListener('loadingdone', su); }; }, [sv]);
    return h('div', { className: 'zr-chart', ref: ref },
      series.length > 1 ? h(Legend, { items: series }) : null,
      h('div', { className: 'zr-chart-plot' },
        h('svg', { width: W, height: H, role: 'img', 'aria-label': p.ariaLabel || 'Grafico a barre', onMouseLeave: function () { setTip(null); } },
          series.some(function (s, k) { return (s.color || k + 1) === 1; }) ? h('defs', null, h('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, h('stop', { offset: 0, className: 'zr-grad-bar-top' }), h('stop', { offset: 1, className: 'zr-grad-bar-bottom' }))) : null, /* le barre della serie 1 sfumano da chart-1 a chart-bar-bottom (richiesta 543) */
          h(Axes, { iw: iw, ih: ih, scale: sc, fmt: fmt, labels: labels, xAt: xAt, every: every, l: L, t: T, onY: yws[1] }),
          labels.map(function (l, i) {
            var x0 = xAt(i) - gw / 2;
            return h('g', { key: i, className: cx('zr-bar-group', tip && tip.i !== i && 'is-dim'),
              onMouseEnter: function () { setTip({ i: i, x: Math.min(xAt(i) + gw / 2 + 8, W - 170), y: 8, title: l, rows: series.map(function (s, k) { return { name: s.name, color: s.color || k + 1, value: s.data[i] == null ? '—' : fmt(s.data[i]) }; }) }); } },
              h('rect', { x: xAt(i) - band / 2, y: PAD.t, width: band, height: ih + T - PAD.t, fill: 'transparent' }), /* anche sopra la barra più alta, dove sta il suo valore (revisione del lotto 0690, R4) */
              series.map(function (s, k) { var v = s.data[i], bh = Math.max(1, ih * v / max); return v == null ? null : h('path', { key: k, d: barPath(x0 + k * (bw + 2), T + ih - bh, bw, bh), className: 'zr-fill-chart-' + (s.color || k + 1), style: (s.color || k + 1) === 1 ? { fill: 'url(#' + gid + ')' } : undefined }); }));
          }),
          sv ? h('g', { ref: vr, className: 'zr-bar-values', visibility: vfit ? undefined : 'hidden', 'aria-hidden': 'true' }, labels.map(function (l, i) { /* i valori: il nome del grafico non li dice, li dà il tooltip o una tabella */
            var x0 = xAt(i) - gw / 2;
            return series.map(function (s, k) { var v = s.data[i]; return v == null ? null : h('text', { key: i + '-' + k, x: (x0 + k * (bw + 2) + bw / 2).toFixed(1), y: (T + ih - Math.max(1, ih * v / max) - 4).toFixed(1), textAnchor: 'middle', className: cx('zr-chart-bar-value', tip && tip.i !== i && 'is-dim') }, fmt(v)); });
          })) : null),
        h(ChartTooltip, { data: tip })));
  }

  function DonutChart(p) {
    var data = p.data || [], fmt = p.format || fmtNum;
    var total = data.reduce(function (a, d) { return a + d.value; }, 0) || 1;
    var ho = useState(null), hover = ho[0], setHover = ho[1];
    var R = 70, r = 48, C = 80, a0 = -Math.PI / 2, gap = 0.025;
    function arc(s, e) {
      var p1 = [C + R * Math.cos(s), C + R * Math.sin(s)], p2 = [C + R * Math.cos(e), C + R * Math.sin(e)], p3 = [C + r * Math.cos(e), C + r * Math.sin(e)], p4 = [C + r * Math.cos(s), C + r * Math.sin(s)], lg = e - s > Math.PI ? 1 : 0;
      return 'M' + p1 + 'A' + R + ' ' + R + ' 0 ' + lg + ' 1 ' + p2 + 'L' + p3 + 'A' + r + ' ' + r + ' 0 ' + lg + ' 0 ' + p4 + 'Z';
    }
    var cur = a0;
    var focus = hover != null ? data[hover] : null;
    /* la cifra al centro sta nel buco (richiesta 590): su una riga finché basta rimpicciolirla fino al corpo del testo, poi numero e valuta su due righe */
    var mid = String(focus ? Math.round(focus.value / total * 100) + '%' : (p.centerValue || fmt(total))), tx = useRef(null), fs = useState(null), fit = fs[0] && fs[0].t === mid ? fs[0] : null, q2 = fit && fit.two ? amountParts(mid) : null;
    React.useLayoutEffect(function () {
      var el = tx.current, alive = true; if (!el || !el.getComputedTextLength) return;
      /* si misura sempre la cifra intera a grandezza piena, su una copia: una misura presa prima del font non decide per quelle dopo */
      var mis = function () {
        if (!alive || !el.parentNode) return; var q = amountParts(mid), c = el.cloneNode(false); c.removeAttribute('style'); c.setAttribute('visibility', 'hidden'); el.parentNode.appendChild(c);
        var lar = function (t) { c.textContent = t; return c.getComputedTextLength(); }, full = parseFloat(getComputedStyle(c).fontSize) || 20, w = lar(mid), size = Math.max(/\d/.test(mid) ? 0 : 14, Math.floor(full * 880 / w) / 10), two = false;
        if (w && full * 88 / w < 14 && q) { two = true; size = Math.min(14, Math.floor(full * 880 / Math.max(lar(q[0] || q[1]), lar(q[0] ? q[1] + (q[2] ? ' ' + q[2] : '') : q[2]))) / 10); } /* due righe a 14 px, sopra la scritta; solo un numero che da solo non sta nel buco scende ancora */
        el.parentNode.removeChild(c); if (!w) return; var o2 = w <= 88 ? null : { t: mid, two: two, size: Math.min(full, size) };
        fs[1](function (o) { return !o2 || !o ? o2 : o.t === mid && o.two === two && o.size === o2.size ? o : o2; });
      };
      mis(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(mis);
      var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(function () { requestAnimationFrame(mis); }) : null; if (ro) ro.observe(el);
      return function () { alive = false; if (ro) ro.disconnect(); };
    }, [mid]);
    return h('div', { className: 'zr-donut' },
      h('svg', { width: 160, height: 160, viewBox: '0 0 160 160', role: 'img', 'aria-label': p.ariaLabel || 'Grafico ad anello' },
        data.map(function (d, i) {
          var ang = d.value / total * Math.PI * 2, s = cur + gap / 2, e = cur + ang - gap / 2; cur += ang;
          return h('path', { key: d.label, d: arc(s, Math.max(s + 0.001, e)), className: cx('zr-fill-chart-' + (d.color || (i < 5 ? i + 1 : 'other')), hover != null && hover !== i && 'is-dim'), onMouseEnter: function () { setHover(i); }, onMouseLeave: function () { setHover(null); } });
        }),
        h('text', { ref: tx, x: C, y: q2 ? C - 13 : C - 2, textAnchor: 'middle', className: 'zr-donut-value', style: fit ? { fontSize: fit.size + 'px' } : undefined }, !q2 ? mid : [h('tspan', { key: 'a', x: C }, q2[0] || q2[1]), ' ', h('tspan', { key: 'b', x: C, dy: '1em' }, q2[0] ? q2[1] + (q2[2] ? ' ' + q2[2] : '') : q2[2])]),
        h('text', { x: C, y: C + 16, textAnchor: 'middle', className: 'zr-axis' }, focus ? focus.label : (p.centerLabel || 'Totale'))),
      h('ul', { className: 'zr-legend is-list' }, data.map(function (d, i) {
        return h('li', { key: d.label, onMouseEnter: function () { setHover(i); }, onMouseLeave: function () { setHover(null); } },
          h('span', { className: 'zr-swatch zr-bg-chart-' + (d.color || (i < 5 ? i + 1 : 'other')) }), h('span', { className: 'zr-legend-name' }, d.label),
          h('strong', null, breakMoney(fmt(d.value))), h('span', { className: 'zr-legend-pct' }, Math.round(d.value / total * 100) + '%'));
      })));
  }

  function Sparkline(p) {
    var d = p.data || [], W = p.width || 96, H = p.height || 32;
    var mn = Math.min.apply(null, d), mx = Math.max.apply(null, d), rg = mx - mn || 1;
    var pts = d.map(function (v, i) { return (i * W / (d.length - 1)).toFixed(1) + ',' + (H - 3 - (v - mn) / rg * (H - 6)).toFixed(1); }).join(' ');
    return h('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'none', className: 'zr-spark', 'aria-hidden': true }, h('polyline', { points: pts, className: 'zr-line zr-stroke-chart-' + (p.color || 1) }));
  }

  /* StatGrid (richiesta 534): le StatCard dentro sono coppie dt/dd di un elenco di definizioni, senza riquadro */
  var statGridCtx = null; /* creato al primo uso, come labelsCtx */
  function statGridContext() { return statGridCtx || (statGridCtx = React.createContext(false)); }
  var statCardUid = 0;
  /* un importo non si taglia mai (richiesta 590): un numero solo, con la valuta o l'unità prima o dopo. I tre pezzi: prima, numero, dopo */
  function amountParts(v) {
    var m = /^([^\d]*?)([-−+]?\d(?:[\d.,'’\s]*\d)?)([^\d]*)$/.exec(v);
    return m && [m[1].trim(), m[2], m[3].trim()];
  }
  /* la larghezza, sullo schermo, dei caratteri da a a b del testo di un elemento */
  function charsWidth(el, a, b) {
    var r = document.createRange(), w = document.createTreeWalker(el, 4), n, at = 0, on = false;
    while ((n = w.nextNode())) { var l = n.data.length; if (!on && a < at + l) { r.setStart(n, a - at); on = true; } if (on && b <= at + l) { r.setEnd(n, b - at); break; } at += l; }
    return on && r.getBoundingClientRect ? r.getBoundingClientRect().width : 0;
  }
  function statMin(grid) { /* la colonna della griglia non scende sotto il numero più lungo scritto al corpo del testo */
    var m = 0; [].forEach.call(grid.querySelectorAll('.zr-stat-value.is-amount'), function (e) { m = Math.max(m, parseFloat(e.style.getPropertyValue('--zr-stat-need')) || 0); });
    if (m) grid.style.setProperty('--zr-stat-min', m + 'px'); else grid.style.removeProperty('--zr-stat-min');
  }
  /* la cifra si rimpicciolisce fino al corpo del testo (--zr-stat-fit); se non basta, va a capo fra numero e valuta: torna true */
  function fitAmount(el) {
    var t = el.textContent, q = amountParts(t); if (!q) return false;
    var i = t.indexOf(q[1]), k = 1, full, room, g = el.closest('.zr-stat-grid'), st = el.style, need;
    el.classList.add('is-measuring');
    st.setProperty('--zr-stat-fit', 0); need = Math.ceil(Math.max(charsWidth(el, i, i + q[1].length), q[0] ? charsWidth(el, 0, t.indexOf(q[0]) + q[0].length) : 0)) + 1;
    st.setProperty('--zr-stat-need', need + 'px'); if (g) statMin(g); else el.closest('.zr-stat').style.setProperty('--zr-stat-min', need + 'px');
    st.removeProperty('--zr-stat-fit');
    full = charsWidth(el, 0, t.length); room = el.getBoundingClientRect().width;
    for (var n = 0; n < 6 && full > room + .5; n++) { k = Math.floor(k * Math.min(room / full, .995) * 1000) / 1000; st.setProperty('--zr-stat-fit', k); full = charsWidth(el, 0, t.length); room = el.getBoundingClientRect().width; }
    el.classList.remove('is-measuring');
    return full > room + .5;
  }
  function StatCard(p) {
    var up = p.delta > 0, good = p.invert ? !up : up, inGrid = React.useContext(statGridContext());
    var idRef = useRef(null), act = p.href != null || !!p.onClick;
    if (act && !idRef.current) { statCardUid += 1; idRef.current = 'zr-stat-' + statCardUid; }
    var lid = idRef.current && idRef.current + '-l', vid = idRef.current && idRef.current + '-v';
    /* con href o onClick tutta la tessera è il comando (richiesta 533): il comando è l'etichetta, il suo ::after copre la tessera; il nome letto è etichetta e valore */
    var label = act ? h(p.href != null ? 'a' : 'button', { key: 'l', id: lid, className: 'zr-stat-label zr-stat-cmd', type: p.href != null ? undefined : 'button', href: p.href, onClick: p.onClick, 'aria-labelledby': lid + ' ' + vid }, p.label)
      : h('span', { key: 'l', className: 'zr-stat-label' }, p.label);
    var top = [label, p.icon ? h('span', { key: 'i', className: 'zr-stat-icon' }, h(Icon, { name: p.icon, size: 16 })) : null];
    var txt = typeof p.value === 'string' || typeof p.value === 'number' ? String(p.value) : null, parts = txt != null && amountParts(txt);
    var tv = inGrid && txt != null && !parts ? txt : undefined; /* nella griglia un valore che non è un importo sta su una riga: il testo intero nel title */
    var val = useRef(null), ws = useState(false), wrap = ws[0] && !!parts;
    React.useLayoutEffect(function () {
      var el = val.current; if (!parts || !el) return;
      var alive = true, raf = 0, w = '', row = el.parentNode, lab = el.closest('.zr-stat').querySelector('.zr-stat-label');
      function mis() { return row.clientWidth + 'x' + lab.offsetHeight; } /* l'etichetta dice che il testo si è ingrandito */
      function fit() { if (!alive) return; w = mis(); if (row.clientWidth) ws[1](fitAmount(el)); }
      fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(function () { if (mis() !== w) { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); } }) : null;
      if (ro) { ro.observe(row); ro.observe(lab); }
      return function () { alive = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); };
    }, [txt, wrap, inGrid, !!p.compact, !!p.trend]);
    var rest = [
      h('div', { key: 'r', className: 'zr-stat-row' },
        h('strong', { ref: val, id: vid || undefined, className: cx('zr-stat-value', parts && 'is-amount', wrap && 'is-wrap'), title: tv }, !wrap ? p.value : [ /* a capo solo fra numero e valuta, anche se il modulo li ha uniti con lo spazio di Intl */
          parts[0] ? h('span', { key: 'a' }, parts[0]) : null, parts[0] ? ' ' : null, h('span', { key: 'n' }, parts[1]), parts[2] ? ' ' : null, parts[2] ? h('span', { key: 'b' }, parts[2]) : null]),
        p.trend ? h(Sparkline, { data: p.trend }) : null),
      p.subtitle ? h('div', { key: 's', className: 'zr-stat-sub' }, p.subtitle) : null,
      /* il piede c'è sempre, alto almeno 16 px anche vuoto: in una fila le tessere sono alte uguali e le cifre alla stessa altezza (richiesta 533) */
      h('div', { key: 'f', className: 'zr-stat-foot' }, p.delta != null ? [
        h('span', { key: 'd', className: cx('zr-delta', p.delta === 0 ? 'is-flat' : good ? 'is-good' : 'is-bad') }, h(Icon, { name: up ? 'trendUp' : 'trendDown', size: 14 }), (up ? '+' : '') + String(p.delta).replace('.', ',') + '%'),
        h('span', { key: 't' }, p.deltaLabel || 'vs periodo precedente')] : null)];
    var cls = cx('zr-stat', parts && 'has-amount', p.compact && 'is-compact', act && 'is-action', p.className);
    if (inGrid) return h('div', { className: cls }, h('dt', { className: 'zr-stat-top' }, top), h('dd', { className: 'zr-stat-dd' }, rest));
    return h('div', { className: cls }, h('div', { className: 'zr-stat-top' }, top), rest);
  }
  /* Fila di numeri (richiesta 534, GrigliaMetriche del mockup unico): un elenco di definizioni col nome `label`, colonne uguali che vanno a capo, tre dentro una SectionCard; `framed` (697) tiene il riquadro delle tessere */
  function StatGrid(p) {
    var ref = useRef(null); React.useLayoutEffect(function () { if (ref.current) statMin(ref.current); }); /* una tessera tolta non tiene larghe le colonne */
    return h(statGridContext().Provider, { value: true }, h('dl', { ref: ref, className: cx('zr-stat-grid', p.framed && 'is-framed', p.className), 'aria-label': p.label }, p.children));
  }

  /* Riquadro di sezione: titolo, azioni a destra, contenuto qualsiasi (dati di una scheda, un elenco, un modulo d'ingresso) */
  var sectionCardUid = 0;
  function SectionCard(p) {
    var idRef = useRef(null); if (!idRef.current) { sectionCardUid += 1; idRef.current = 'zr-section-card-' + sectionCardUid; }
    /* headingId è l'id del titolo (richiesta 568); con numbers il nome della sezione resta il solo titolo, senza «Apri» */
    var C = useLabels(), num = p.variant === 'numbers', tid = !num && p.headingId || idRef.current + '-t', data = {};
    Object.keys(p).forEach(function (k) { if (k.indexOf('data-') === 0) data[k] = p[k]; });
    var tag = p.headingLevel === 3 ? 'h3' : 'h2', title = p.title;
    if (num && p.title) {
      /* la testata della carta coi numeri (richiesta 535): icona, titolo che apre (nome letto «Apri <titolo>») e freccia; il nome della sezione resta il titolo */
      var nome = [p.icon ? h(Icon, { key: 'i', name: p.icon, size: 18, className: 'zr-section-card-icon' }) : null, h('span', { key: 't', id: tid }, p.title)];
      var open = p.href != null || p.onOpen;
      title = open ? h(p.href != null ? 'a' : 'button', { className: 'zr-section-card-open', href: p.href, type: p.href != null ? undefined : 'button', onClick: p.onOpen,
        'aria-label': typeof p.title === 'string' || typeof p.title === 'number' ? C.open + ' ' + p.title : undefined },
        nome, h(Icon, { name: 'arrow', size: 14, className: 'zr-section-card-arrow' })) : h('span', { className: 'zr-section-card-name' }, nome);
    }
    var head = p.title || p.actions ? h('header', { className: 'zr-section-card-head' },
      p.title ? h('div', { className: 'zr-section-card-heading' }, h(tag, { id: num ? p.headingId || undefined : tid, className: 'zr-section-card-title' }, title), p.subtitle ? h('p', { className: 'zr-section-card-sub' }, p.subtitle) : null) : h('span'),
      p.actions ? h('div', { className: 'zr-section-card-actions' }, p.actions) : null) : null;
    var att = num && p.attention && p.attention.text ? p.attention : null;
    /* la riga d'attenzione nel piede (richiesta 535): con attention o reserveAttention il piede c'è sempre, alto uguale */
    var attn = num && (att || p.reserveAttention) ? h('p', { className: cx('zr-section-card-attn', att && 'is-' + (att.tone === 'coral' ? 'coral' : 'citrus')) },
      att ? [h(Icon, { key: 'i', name: 'alert', size: 16, className: 'zr-section-card-attn-icon' }), h('span', { key: 't' }, att.text)] : null) : null;
    return h('section', Object.assign(data, { id: p.id, className: cx('zr-section-card', p.variant === 'standalone' && 'is-standalone', num && 'is-numbers', p.variant === 'overview' && 'is-overview', p.className), 'aria-labelledby': p.title ? tid : undefined, 'aria-label': p.title ? undefined : p['aria-label'] }),
      head,
      h('div', { className: 'zr-section-card-body' }, p.children,
        p.more ? h('div', { className: 'zr-section-card-more' }, p.more.href
          ? h('a', { className: 'zr-btn zr-btn-ghost zr-btn-sm', href: p.more.href, onClick: p.more.onClick }, h('span', null, p.more.label))
          : h(Button, { variant: 'ghost', size: 'sm', onClick: p.more.onClick }, p.more.label)) : null),
      attn,
      p.footer ? h('footer', { className: 'zr-section-card-foot' }, p.footer) : null);
  }

  function ChartCard(p) {
    return h('section', { className: cx('zr-panel', p.className) },
      h('header', { className: 'zr-panel-head' }, h('div', null, h(p.headingLevel === 3 ? 'h3' : p.headingLevel === 4 ? 'h4' : 'h2', null, p.title), p.subtitle ? h('p', null, p.subtitle) : null), p.actions ? h('div', { className: 'zr-panel-actions' }, p.actions) : null),
      h('div', { className: 'zr-panel-body' }, p.children));
  }

  /* ---------- CRM ---------- */
  var STATUS_TONE = { Lead: 'sky', Qualificato: 'plum', Cliente: 'pine', Perso: 'neutral', Attiva: 'pine', 'In pausa': 'citrus', Bozza: 'neutral', Errore: 'coral' };
  function StatusLabel(p) { return h(Label, { tone: p.tone || STATUS_TONE[p.status] || 'neutral' }, p.status); }

  /* il tipo dell'Oggetto di lavoro e «Copia link» nel «⋯» della testata (richiesta 402, linea guida 50): testi nelle tre lingue, la prop labels vince */
  var RECORD_HEADER_TEXTS = {
    it: { more: 'Altre azioni', copyLink: 'Copia link', copied: 'Link copiato', copyFailed: 'Link non copiato: copialo dalla barra degli indirizzi' },
    en: { more: 'More actions', copyLink: 'Copy link', copied: 'Link copied', copyFailed: 'Link not copied: copy it from the address bar' },
    es: { more: 'Más acciones', copyLink: 'Copiar enlace', copied: 'Enlace copiado', copyFailed: 'Enlace no copiado: cópialo de la barra de direcciones' }
  };
  function copyText(text) { /* gli appunti del browser; dove mancano (pagina non sicura), la copia di una selezione */
    function old() { var t = document.createElement('textarea'), ok = false, a = document.activeElement; t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { ok = document.execCommand('copy'); } catch (e) {} t.remove(); if (a && a.focus) a.focus(); return ok ? Promise.resolve() : Promise.reject(); }
    try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(old); } catch (e) {}
    return old();
  }
  function RecordHeader(p) {
    var L = useCompLabels(RECORD_HEADER_TEXTS, p.labels), btn = useRef(null), mo = useState(false), open = mo[0], ts = useState(null), toast = ts[0], timer = useRef(0);
    useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
    var ty = typeof p.type === 'string' ? { label: p.type } : p.type;
    var acts = (p.copyLink ? [{ icon: 'link', label: L.copyLink, onClick: function () {
      var url = typeof p.copyLink === 'string' ? p.copyLink : window.location.href;
      copyText(url).then(function () { return 'success'; }, function () { return 'danger'; }).then(function (tone) {
        clearTimeout(timer.current); ts[1]({ tone: tone, n: Date.now() }); timer.current = setTimeout(function () { ts[1](null); }, 4000);
        if (tone === 'success' && p.onCopyLink) p.onCopyLink(url);
      });
    } }] : []).concat(p.menuActions || []);
    return h('header', { className: 'zr-record' },
      h(Avatar, { name: p.name, size: 'lg' }),
      h('div', { className: 'zr-record-main' },
        h('div', { className: 'zr-record-title' }, h('h1', null, p.name),
          ty && ty.label ? h(Label, { tone: ty.tone || 'neutral', className: 'zr-record-type' }, ty.icon ? h(Icon, { name: ty.icon, size: 14 }) : null, ty.label) : null, /* il tipo prima dello stato (richiesta 402) */
          ty && ty.label && p.status ? h('span', { className: 'zr-record-gap' }, ' ') : null, /* uno spazio di testo, non un margine: a capo lo stato non rientra */
          p.status ? h(StatusLabel, { status: p.status, tone: p.statusTone }) : null), /* statusTone come tone nelle liste (richiesta 174) */
        p.subtitle ? h('p', null, breakMoney(p.subtitle)) : null,
        p.meta ? h('ul', { className: 'zr-record-meta' }, p.meta.map(function (m) { return h('li', { key: m.text }, h(Icon, { name: m.icon, size: 14 }), m.href ? h('a', { className: 'zr-link', href: m.href }, m.text) : breakMoney(m.text)); })) : null),
      p.actions || acts.length ? h('div', { className: 'zr-page-actions' }, p.actions,
        acts.length ? h('button', { ref: btn, type: 'button', className: 'zr-btn zr-btn-ghost zr-btn-sm zr-btn-icon', 'aria-label': L.more, 'aria-haspopup': 'menu', 'aria-expanded': open, onClick: function () { mo[1](!open); } }, h(Icon, { name: 'more', size: 16 })) : null) : null,
      open ? h(Menu, { anchor: btn.current, align: 'end', label: L.more, items: acts, onClose: function () { mo[1](false); } }) : null,
      p.copyLink ? h(ToastRegion, { className: 'zr-record-toast' }, toast ? h(Toast, { key: toast.n, tone: toast.tone, onClose: function () { clearTimeout(timer.current); ts[1](null); } }, toast.tone === 'success' ? L.copied : L.copyFailed) : null) : null); /* la regione c'è prima della conferma: il lettore di schermo la dice */
  }

  var ACT_ICON = { email: ['mail', 'sky'], call: ['phone', 'pine'], meeting: ['users', 'pine'], message: ['message', 'sky'], note: ['edit', 'citrus'], deal: ['euro', 'plum'], task: ['checklist', 'neutral'], automation: ['bolt', 'plum'] };
  function ActivityTimeline(p) {
    return h('ol', { className: 'zr-timeline' }, (p.items || []).map(function (it, i) {
      var ic = ACT_ICON[it.type] || ['info', 'neutral'];
      return h('li', { key: it.id != null ? it.id : i },
        h('span', { className: cx('zr-iconbox', 'zr-iconbox-xs', 'zr-label-' + ic[1]) }, h(Icon, { name: ic[0], size: 14 })),
        h('div', { className: 'zr-tl-body' },
          h('div', { className: 'zr-tl-head' }, h('strong', null, it.title), h('time', null, it.time)),
          it.outcome ? h('div', { className: 'zr-tl-outcome' }, h(Label, { tone: it.outcomeTone || 'neutral' }, it.outcome)) : null,
          it.edit ? h('div', { className: 'zr-tl-edit' }, it.edit) : it.text ? h('p', null, it.text) : null,
          it.by ? h('span', { className: 'zr-tl-by' }, it.by) : null,
          it.actions && it.actions.length && !it.edit ? h('div', { className: 'zr-tl-actions' }, it.actions.map(function (a, j) {
            return h(Button, { key: j, variant: a.tone === 'danger' ? 'danger' : 'ghost', size: 'sm', icon: a.icon, disabled: a.disabled, 'aria-label': a.label + ': ' + it.title, onClick: a.onClick }, a.label);
          })) : null));
    }));
  }

  function DescriptionList(p) {
    return h('dl', { className: 'zr-dl' }, (p.items || []).map(function (it) { return h('div', { key: it.label }, h('dt', null, it.label), h('dd', null, breakMoney(it.value))); }));
  }

  function dealMoney(p) { if (p.formatAmount) try { return p.formatAmount(p.amount, p.currency); } catch (e) {} return fmtMoney(p.amount, p.currency); }
  /* un importo che non sta nella riga va a capo fra cifra e valuta, anche se Intl le ha unite con uno spazio che non si spezza; mai dentro il numero (richiesta 592) */
  function breakMoney(t) {
    if (typeof t !== 'string') return t;
    var out = [], at = 0, re = /(\d[\u00a0\u202f](?=[^\d\s])|[^\d\s][\u00a0\u202f](?=[-−+]?\d))/g, m;
    while ((m = re.exec(t))) { out.push(t.slice(at, re.lastIndex), h('wbr', { key: re.lastIndex })); at = re.lastIndex; }
    return at ? out.concat(t.slice(at)) : t;
  }
  var DEAL_CARD_TEXTS = { it: { noAmount: 'valore non indicato', stale: 'Ferma', noDate: 'Senza data' }, en: { noAmount: 'value not specified', stale: 'Stalled', noDate: 'No date' }, es: { noAmount: 'valor no indicado', stale: 'Estancada', noDate: 'Sin fecha' } };
  function DealCard(p) {
    var rest = omit(p, ['title', 'company', 'companyIcon', 'amount', 'amountText', 'amountMissingLabel', 'formatAmount', 'currency', 'owner', 'probability', 'age', 'ageLabel', 'ageTitle', 'dragging', 'className', 'actions', 'actionsLabel', 'busy', 'color', 'colorNames', 'headingLevel', 'stale', 'staleLabel', 'date', 'dateLabel', 'noDateLabel', 'sortNote']);
    var cIcon = p.companyIcon === undefined ? 'building' : p.companyIcon;
    var ms = useState(false), menu = ms[0], btn = useRef(null), kb = useRef(false);
    var acts = p.actions && p.actions.length && !p.busy ? p.actions : null, name = p.actionsLabel || KANBAN_TEXTS.cardActions;
    /* il colore della carta (richiesta 297): lo sfondo di tutta la carta, e il suo nome per il lettore di schermo */
    var cc = cardColorOf(p.color), ccn = useCompLabels(CARD_COLOR_TEXTS, p.colorNames);
    /* l'opportunità senza importo (amount assente, o amountText «—»): si vede «—» e il lettore di schermo sente «valore non indicato», nella lingua dell'app (richiesta 259) */
    var amt = p.amountText != null ? p.amountText : p.amount == null || !isFinite(p.amount) ? '—' : dealMoney(p); /* anche NaN (un parseFloat di niente): non «NaN €» (revisione del lotto 0534, N6) */
    if (/^\s*[—–-]?\s*$/.test(amt)) amt = '—'; /* anche «», « — », «–» e «-»: un importo vuoto o un trattino non restano muti (revisione del lotto 0534, R6) */
    var dct = useCompLabels(DEAL_CARD_TEXTS, Object.assign({}, p.amountMissingLabel ? { noAmount: p.amountMissingLabel } : null, p.staleLabel ? { stale: p.staleLabel } : null)), noAmt = dct.noAmount;
    /* la data della trattativa, «Chiusura: 20 gen» o «Senza data», e il dato per cui la lavagna è ordinata (richiesta 651, regola 6): il testo lo scrive il modulo */
    var dt = p.date != null && p.date !== '' ? p.date : p.dateLabel ? p.noDateLabel || dct.noDate : null, dtx = dt != null ? (p.dateLabel && (p.date != null && p.date !== '') ? p.dateLabel + ': ' + dt : dt) : null;
    var sn = p.sortNote != null && p.sortNote !== false && p.sortNote !== '' ? (typeof p.sortNote === 'object' && !React.isValidElement(p.sortNote) ? p.sortNote : { text: p.sortNote }) : null;
    /* il «⋯» delle azioni, come in KanbanCard (richiesta 157): fuori dal Tab, dalla scheda con «.», Maiusc+F10 o il tasto Menu; al tocco su 44 px (richiesta 1) */
    if (acts) rest.onKeyDown = function (e) {
      if (e.target === e.currentTarget && (e.key === '.' || e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey))) { e.preventDefault(); kb.current = true; ms[1](true); return; }
      if (p.onKeyDown) p.onKeyDown(e);
    };
    /* busy: lo spostamento aspetta il modulo; la scheda si vede occupata e non si trascina */
    if (p.busy) rest = Object.assign(rest, { 'aria-busy': true, draggable: false });
    var card = h('article', Object.assign({ tabIndex: 0, 'aria-keyshortcuts': acts ? '. Shift+F10' : undefined }, rest, { className: cx('zr-card zr-deal', cc && 'has-color is-card-' + cc, p.dragging && 'is-dragging', acts && 'has-actions', acts && !p.owner && 'is-ownerless', p.busy && 'is-busy', p.stale && 'is-stale', p.className) }),
      acts ? h('button', { ref: btn, type: 'button', tabIndex: -1, draggable: false, className: 'zr-card-actions', 'aria-label': name, 'aria-haspopup': 'menu', 'aria-expanded': menu,
        onMouseDown: function (e) { e.stopPropagation(); }, onClick: function (e) { e.stopPropagation(); kb.current = false; ms[1](!menu); } }, h(Icon, { name: 'more', size: 16 })) : null,
      h('div', { className: 'zr-deal-top' }, p.company ? h('span', { className: 'zr-deal-company' }, cIcon ? h(Icon, { name: cIcon, size: 14 }) : null, p.company) : h('span', null),
        p.busy ? h('span', { className: 'zr-btn-spin zr-deal-spin', 'aria-hidden': true }) : p.owner ? h(Avatar, { name: p.owner, size: 'sm' }) : null),
      h(headingTag(p.headingLevel, 4), { className: 'zr-card-title' }, p.title), /* richiesta 470 */
      cc ? h('span', { className: 'zr-visually-hidden' }, ccn.color + ': ' + ccn[cc]) : null,
      p.stale ? h(Label, { tone: 'coral', className: 'zr-deal-stale' }, dct.stale) : null, /* la trattativa ferma: un'etichetta che si vede sotto il titolo, non il solo filo --coral della DealPipeline, e il lettore di schermo la sente una volta (richieste 511 e 517) */
      sn || dtx != null ? h('div', { className: 'zr-card-meta zr-deal-when' }, sn ? h('span', { className: 'zr-meta zr-card-sort' }, h(Icon, { name: sn.icon || 'sort', size: 14 }), sn.text) : null,
        dtx != null ? h('span', { className: cx('zr-meta zr-deal-date', dt === (p.noDateLabel || dct.noDate) && p.date == null && 'is-empty') }, h(Icon, { name: 'calendar', size: 14 }), dtx) : null) : null,
      h('div', { className: 'zr-deal-foot' },
        h('strong', { className: 'zr-deal-amount' }, amt === '—' ? [h('span', { key: 'v', 'aria-hidden': true }, '—'), h('span', { key: 'n', className: 'zr-visually-hidden' }, noAmt)] : breakMoney(amt)), /* l'importo già scritto dal modulo, nella sua valuta e lingua (richiesta 68) */
        h('span', { className: 'zr-card-meta' }, p.probability != null ? h('span', { className: 'zr-meta' }, h(Icon, { name: 'target', size: 14 }), p.probability + '%') : null,
          p.age ? h('span', { className: cx('zr-meta', p.age > 14 && 'is-overdue'), title: p.ageTitle || 'Giorni in questa fase' }, h(Icon, { name: 'clock', size: 14 }), p.age + ' ' + (p.ageLabel || 'gg')) : null)));
    return acts ? h(React.Fragment, null, card, menu ? h(Menu, { anchor: btn.current, align: 'end', label: name, items: acts, onClose: function () { ms[1](false); var a = kb.current && btn.current && btn.current.parentNode, b = btn.current; if (a) queueMicrotask(function () { var x = document.activeElement; if (document.contains(a) && (!x || x === document.body || x === b)) a.focus(); }); } }) : null) : card;
  }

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

  var SAMPLE_CONTACTS = [
    ['Anna Ferri', 'anna.ferri@rossilogistica.it', 'Rossi Logistica', 'Lead', 'Luciano Castro', 7200, 'oggi'],
    ['Paolo Greco', 'p.greco@nexa.it', 'Nexa Srl', 'Qualificato', 'Marco Neri', 9800, 'ieri'],
    ['Sara Conti', 'sara@alfacostruzioni.it', 'Alfa Costruzioni', 'Cliente', 'Luciano Castro', 18500, '2 gg fa'],
    ['Luca Moretti', 'luca.moretti@orion.it', 'Orion Spa', 'Qualificato', 'Marco Neri', 26000, '3 gg fa'],
    ['Elena Ricci', 'elena@bludigital.it', 'Blu Digital', 'Cliente', 'Giulia Bianchi', 2900, '5 gg fa'],
    ['Davide Galli', 'd.galli@verdiefigli.it', 'Verdi & Figli', 'Lead', 'Giulia Bianchi', 4200, '1 sett fa'],
    ['Chiara Lombardi', 'chiara@studiobianchi.it', 'Studio Bianchi', 'Lead', 'Luciano Castro', 3400, '2 sett fa'],
    ['Marco Fontana', 'm.fontana@kappa.it', 'Kappa Group', 'Perso', 'Marco Neri', 0, '1 mese fa'],
    ['Giorgia Serra', 'giorgia@lumen.it', 'Lumen', 'Cliente', 'Giulia Bianchi', 5600, '1 mese fa']
  ].map(function (r, i) { return { id: 'ct' + i, name: r[0], email: r[1], company: r[2], status: r[3], owner: r[4], value: r[5], last: r[6] }; });

  function CrmContacts(p) {
    var rows = p.contacts || SAMPLE_CONTACTS;
    var q = useState(''), query = q[0], setQuery = q[1];
    var f = useState('Tutti'), filter = f[0], setFilter = f[1];
    var shown = rows.filter(function (r) { return (filter === 'Tutti' || r.status === filter) && (!query || (r.name + r.company + r.email).toLowerCase().indexOf(query.toLowerCase()) >= 0); });
    var count = function (s) { return rows.filter(function (r) { return r.status === s; }).length; };
    return h('div', { className: 'zr-stack' },
      h(PageHeader, { overline: 'CRM', title: 'Contatti', count: rows.length, actions: [h(Button, { key: 'i', variant: 'secondary', icon: 'upload' }, 'Importa CSV'), h(Button, { key: 'n', icon: 'plus' }, 'Nuovo contatto')] }),
      h(FilterBar, { query: query, onQuery: setQuery, searchPlaceholder: 'Cerca per nome, azienda, email…', actions: h(Button, { variant: 'ghost', size: 'sm', icon: 'download' }, 'Esporta') },
        h(Tabs, { size: 'sm', value: filter, onChange: setFilter, 'aria-label': 'Stato', items: [{ value: 'Tutti', label: 'Tutti', count: rows.length }, { value: 'Lead', label: 'Lead', count: count('Lead') }, { value: 'Qualificato', label: 'Qualificati', count: count('Qualificato') }, { value: 'Cliente', label: 'Clienti', count: count('Cliente') }] })),
      h(DataTable, { selectable: true, rows: shown, onRowClick: p.onOpen, pageSize: p.pageSize,
        bulkActions: [h(Button, { key: 'e', variant: 'secondary', size: 'sm', icon: 'mail' }, 'Invia email'), h(Button, { key: 't', variant: 'secondary', size: 'sm', icon: 'tag' }, 'Etichetta')],
        columns: [
          { key: 'name', label: 'Nome', render: function (r) { return h('span', { className: 'zr-cell-person' }, h(Avatar, { name: r.name, size: 'md' }), h('span', null, h('strong', null, r.name), h('small', null, r.email))); } },
          { key: 'company', label: 'Azienda' },
          { key: 'status', label: 'Stato', render: function (r) { return h(StatusLabel, { status: r.status }); } },
          { key: 'owner', label: 'Responsabile', render: function (r) { return h('span', { className: 'zr-cell-owner' }, h(Avatar, { name: r.owner, size: 'sm' }), r.owner.split(' ')[0]); } },
          { key: 'value', label: 'Valore', align: 'right', render: function (r) { return r.value ? fmtEur(r.value) : '—'; } },
          { key: 'last', label: 'Ultima attività', sortable: false }
        ] }));
  }

  function ContactDetail(p) {
    var c = p.contact || { name: 'Sara Conti', role: 'Responsabile HR', company: 'Alfa Costruzioni', status: 'Cliente', email: 'sara@alfacostruzioni.it', phone: '+39 055 123 4567', owner: 'Luciano Castro' };
    var tb = useState('note'), tab = tb[0], setTab = tb[1];
    return h('div', { className: 'zr-stack' },
      h(RecordHeader, { name: c.name, status: c.status, subtitle: c.role + ' · ' + c.company,
        meta: [{ icon: 'mail', text: c.email, href: 'mailto:' + c.email }, { icon: 'phone', text: c.phone }, { icon: 'user', text: 'Responsabile: ' + c.owner }],
        actions: [h(Button, { key: 'm', variant: 'secondary', icon: 'mail' }, 'Email'), h(Button, { key: 'c', variant: 'secondary', icon: 'phone' }, 'Chiama'), h(Button, { key: 'd', icon: 'plus' }, 'Trattativa')] }),
      h('div', { className: 'zr-split' },
        h('section', { className: 'zr-panel' },
          h('div', { className: 'zr-panel-head' }, h(Tabs, { variant: 'underline', value: tab, onChange: setTab, items: [{ value: 'note', label: 'Nota', icon: 'edit' }, { value: 'email', label: 'Email', icon: 'mail' }, { value: 'call', label: 'Chiamata', icon: 'phone' }, { value: 'task', label: 'Attività', icon: 'checklist' }] })),
          h('div', { className: 'zr-panel-body zr-stack' },
            h('div', { className: 'zr-composer' }, h('textarea', { rows: 3, placeholder: tab === 'email' ? 'Scrivi un’email a ' + c.name.split(' ')[0] + '…' : tab === 'call' ? 'Esito della chiamata…' : tab === 'task' ? 'Cosa c’è da fare?' : 'Scrivi una nota…', 'aria-label': 'Nuova attività' }),
              h('div', { className: 'zr-composer-row' }, h(Button, { size: 'sm' }, 'Salva'))),
            h(ActivityTimeline, { items: p.activities || [
              { type: 'deal', title: 'Trattativa vinta: Percorso manager 2027', time: 'oggi, 10:24', text: '18.500 € · chiusa da Luciano' },
              { type: 'email', title: 'Email inviata: Proposta aggiornata', time: 'ieri', text: 'Aperta 3 volte · 1 clic sul PDF', by: 'Luciano Castro' },
              { type: 'automation', title: 'Automazione "Benvenuto clienti" avviata', time: 'ieri' },
              { type: 'call', title: 'Chiamata · 12 min', time: '24 set', text: 'Interessati a 2 edizioni nel 2027. Richiamare dopo il budget.', by: 'Luciano Castro' },
              { type: 'note', title: 'Nota', time: '20 set', text: 'Referente decisionale: direttore generale.', by: 'Giulia Bianchi' }
            ] }))),
        h('aside', { className: 'zr-stack' },
          h('section', { className: 'zr-panel' }, h('div', { className: 'zr-panel-head' }, h('h2', null, 'Dettagli')), h('div', { className: 'zr-panel-body' },
            h(DescriptionList, { items: [{ label: 'Azienda', value: c.company }, { label: 'Ruolo', value: c.role }, { label: 'Fonte', value: 'Webinar' }, { label: 'Creato', value: '12 mar 2026' }, { label: 'Etichette', value: h('span', { className: 'zr-card-labels' }, h(Label, { tone: 'sky' }, 'Formazione'), h(Label, { tone: 'plum' }, 'Enterprise')) }] }))),
          h('section', { className: 'zr-panel' }, h('div', { className: 'zr-panel-head' }, h('h2', null, 'Trattative'), h(Button, { variant: 'ghost', size: 'sm', icon: 'plus', 'aria-label': 'Nuova trattativa' })), h('div', { className: 'zr-panel-body zr-stack-sm' },
            h(DealCard, { title: 'Percorso manager 2027', company: c.company, amount: 18500, probability: 100 }),
            h(DealCard, { title: 'Workshop comunicazione', company: c.company, amount: 3200, probability: 40, age: 6 }))))));
  }

  /* ---------- Report ---------- */
  function ReportDashboard(p) {
    var r = useState('30g'), range = r[0], setRange = r[1];
    var weeks = ['4 ago', '11 ago', '18 ago', '25 ago', '1 set', '8 set', '15 set', '22 set'];
    return h('div', { className: 'zr-stack' },
      h(PageHeader, { overline: 'Report', title: p.title || 'Marketing', subtitle: 'Aggiornato 5 minuti fa', actions: [h(Button, { key: 's', variant: 'secondary', icon: 'share' }, 'Condividi'), h(Button, { key: 'e', variant: 'secondary', icon: 'download' }, 'Esporta PDF')] }),
      h(FilterBar, { search: false, actions: h(Button, { variant: 'ghost', size: 'sm', icon: 'plus' }, 'Aggiungi widget') },
        h(Tabs, { size: 'sm', value: range, onChange: setRange, 'aria-label': 'Periodo', items: [{ value: '7g', label: '7 giorni' }, { value: '30g', label: '30 giorni' }, { value: '90g', label: '90 giorni' }, { value: '12m', label: '12 mesi' }] }),
        h(Field, { 'aria-label': 'Canale', options: ['Tutti i canali', 'Organico', 'Ads', 'Email', 'Social'], className: 'zr-field-inline' })),
      h('div', { className: 'zr-grid-4' },
        h(StatCard, { label: 'Visite al sito', icon: 'eye', value: '24.310', delta: 12.4, trend: [12, 14, 13, 17, 16, 19, 21, 24] }),
        h(StatCard, { label: 'Lead generati', icon: 'users', value: '612', delta: 8.1, trend: [40, 52, 49, 61, 58, 70, 74, 82] }),
        h(StatCard, { label: 'Tasso di conversione', icon: 'target', value: '2,5%', delta: -0.4, trend: [2.9, 2.8, 2.7, 2.8, 2.6, 2.6, 2.5, 2.5] }),
        h(StatCard, { label: 'Costo per lead', icon: 'euro', value: '14 €', delta: -6.2, invert: true, trend: [18, 17, 17, 16, 15, 15, 14, 14] })),
      h('div', { className: 'zr-grid-report' },
        h(ChartCard, { title: 'Lead per canale', subtitle: 'Ultime 8 settimane', actions: h(Button, { variant: 'ghost', size: 'sm', icon: 'more', 'aria-label': 'Opzioni grafico' }) },
          h(LineChart, { labels: weeks, series: [{ name: 'Organico', data: [32, 38, 35, 44, 41, 48, 52, 57] }, { name: 'Ads', data: [20, 26, 24, 22, 29, 33, 31, 36] }, { name: 'Email', data: [12, 14, 18, 15, 17, 19, 23, 21] }] })),
        h(ChartCard, { title: 'Fonti di traffico', subtitle: 'Visite, 30 giorni' },
          h(DonutChart, { data: [{ label: 'Ricerca organica', value: 9820 }, { label: 'Social', value: 5410 }, { label: 'Ads', value: 4630 }, { label: 'Email', value: 2870 }, { label: 'Diretto', value: 1580 }] }))),
      h(ChartCard, { title: 'Lead e lead qualificati per mese' },
        h(BarChart, { height: 220, labels: ['apr', 'mag', 'giu', 'lug', 'ago', 'set'], series: [{ name: 'Lead', data: [420, 480, 455, 390, 360, 612] }, { name: 'Lead qualificati', data: [168, 202, 178, 150, 139, 257] }] })),
      h(ChartCard, { title: 'Campagne' },
        h(DataTable, { defaultSort: { key: 'leads', dir: 'desc' }, rows: [
          { id: 1, name: 'Webinar Leadership', ch: 'Email', spend: 0, leads: 184, conv: 4.1 },
          { id: 2, name: 'Google Ads · PMP', ch: 'Ads', spend: 2400, leads: 156, conv: 2.3 },
          { id: 3, name: 'LinkedIn · Team Leader', ch: 'Social', spend: 1800, leads: 98, conv: 1.9 },
          { id: 4, name: 'Guida gratuita Agile', ch: 'Organico', spend: 0, leads: 174, conv: 3.6 }],
          columns: [{ key: 'name', label: 'Campagna', render: function (r) { return h('strong', null, r.name); } }, { key: 'ch', label: 'Canale' },
            { key: 'spend', label: 'Spesa', align: 'right', render: function (r) { return r.spend ? fmtEur(r.spend) : '—'; } },
            { key: 'leads', label: 'Lead', align: 'right', render: function (r) { return fmtNum(r.leads); } },
            { key: 'cpl', label: 'Costo/lead', align: 'right', sortValue: function (r) { return r.spend / r.leads; }, render: function (r) { return r.spend ? fmtEur(Math.round(r.spend / r.leads)) : '—'; } },
            { key: 'conv', label: 'Conversione', align: 'right', render: function (r) { return String(r.conv).replace('.', ',') + '%'; } }] })));
  }

  /* ---------- Automazioni ---------- */
  var STEP_META = { trigger: ['Quando', 'bolt', 'pine'], condition: ['Se', 'split', 'citrus'], action: ['Allora', 'play', 'sky'], delay: ['Attendi', 'clock', 'neutral'] };
  function AutomationStep(p) {
    var m = STEP_META[p.type] || STEP_META.action;
    return h('div', { className: cx('zr-step-node', 'is-' + p.type, p.selected && 'is-selected'), tabIndex: 0, role: 'button', onClick: p.onClick },
      h('span', { className: cx('zr-iconbox', 'zr-iconbox-sm', 'zr-label-' + m[2]) }, h(Icon, { name: p.icon || m[1], size: 18 })),
      h('div', { className: 'zr-step-text' }, h('span', { className: 'zr-overline zr-overline-muted' }, m[0]), h('strong', null, p.title), p.detail ? h('span', null, p.detail) : null),
      p.stats ? h('span', { className: 'zr-step-stats' }, p.stats) : null);
  }

  var SAMPLE_FLOW = [
    { id: 's1', type: 'trigger', title: 'Nuovo contatto da modulo', detail: 'Modulo "Scarica la guida Agile"', icon: 'form', stats: '312 esecuzioni' },
    { id: 's2', type: 'action', title: 'Invia email di benvenuto', detail: 'Modello: Benvenuto + guida PDF', icon: 'mail' },
    { id: 's3', type: 'delay', title: '3 giorni' },
    { id: 's4', type: 'condition', title: 'Ha aperto l’email?', detail: 'Sì → continua · No → reinvia con nuovo oggetto' },
    { id: 's5', type: 'action', title: 'Crea attività per il commerciale', detail: 'Assegna a: responsabile del contatto', icon: 'checklist' },
    { id: 's6', type: 'action', title: 'Sposta in pipeline: Qualificato', icon: 'euro' }
  ];
  function WorkflowBuilder(p) {
    var C = useLabels();
    var st = useState(function () { return (p.steps || SAMPLE_FLOW).slice(); }), steps = st[0], setSteps = st[1];
    var se = useState(p.defaultSelected || null), sel = se[0], setSel = se[1];
    var on = useState(p.active !== false), active = on[0], setActive = on[1];
    var seq = useRef(0);
    function insert(i) { seq.current += 1; var n = steps.slice(); n.splice(i + 1, 0, { id: 'x' + seq.current, type: 'action', title: 'Nuova azione', detail: 'Scegli cosa deve succedere' }); setSteps(n); setSel('x' + seq.current); if (p.onChange) p.onChange(n); }
    var current = steps.find(function (s) { return s.id === sel; });
    return h('div', { className: 'zr-flow-wrap' },
      h('div', { className: 'zr-flow-head' },
        h('div', null, h('span', { className: 'zr-overline' }, 'Automazione'), h('h1', { className: 'zr-flow-title' }, p.name || 'Benvenuto nuovi lead')),
        h('div', { className: 'zr-page-actions' },
          h(Switch, { label: active ? 'Attiva' : 'In pausa', checked: active, onChange: setActive }),
          h(Button, { variant: 'secondary', size: 'sm', icon: 'play' }, 'Prova'),
          h(Button, { size: 'sm' }, 'Salva'))),
      h('div', { className: 'zr-flow-body' },
        h('div', { className: 'zr-flow-canvas' },
          h('ol', { className: 'zr-flow' }, steps.map(function (s, i) {
            return h('li', { key: s.id },
              h(AutomationStep, Object.assign({}, s, { selected: sel === s.id, onClick: function () { setSel(s.id); } })),
              h('div', { className: 'zr-flow-link' }, h('button', { type: 'button', className: 'zr-flow-add', 'aria-label': 'Aggiungi passo dopo ' + s.title, onClick: function () { insert(i); } }, h(Icon, { name: 'plus', size: 14 }))));
          }), h('li', { className: 'zr-flow-end' }, h('span', null, 'Fine')))),
        current ? h('aside', { className: 'zr-flow-panel' },
          h('header', { className: 'zr-panel-head' }, h('h2', null, 'Configura passo'), h(Button, { variant: 'ghost', size: 'sm', icon: 'close', 'aria-label': p.closeLabel || C.close, onClick: function () { setSel(null); } })),
          h('div', { className: 'zr-panel-body zr-stack' },
            h(Field, { label: 'Tipo di passo', options: [{ value: 'action', label: 'Azione' }, { value: 'condition', label: 'Condizione' }, { value: 'delay', label: 'Attesa' }], value: current.type, onChange: function (e) { setSteps(steps.map(function (x) { return x.id === current.id ? Object.assign({}, x, { type: e.target.value }) : x; })); } }),
            h(Field, { label: 'Titolo', value: current.title, onChange: function (e) { setSteps(steps.map(function (x) { return x.id === current.id ? Object.assign({}, x, { title: e.target.value }) : x; })); } }),
            h(Field, { label: 'Dettagli', as: 'textarea', rows: 3, value: current.detail || '', onChange: function (e) { setSteps(steps.map(function (x) { return x.id === current.id ? Object.assign({}, x, { detail: e.target.value }) : x; })); } }),
            current.type !== 'trigger' ? h(Button, { variant: 'ghost', icon: 'trash', className: 'zr-danger-text', onClick: function () { setSteps(steps.filter(function (x) { return x.id !== current.id; })); setSel(null); } }, 'Elimina passo') : null)) : null));
  }

  function AutomationList(p) {
    var rows = p.automations || [
      { id: 1, name: 'Benvenuto nuovi lead', trigger: 'Nuovo contatto da modulo', runs: 312, last: '12 min fa', status: 'Attiva' },
      { id: 2, name: 'Promemoria scadenze board', trigger: 'Scheda in scadenza domani', runs: 1204, last: '1 h fa', status: 'Attiva' },
      { id: 3, name: 'Trattativa ferma da 14 giorni', trigger: 'Trattativa senza attività', runs: 48, last: 'ieri', status: 'Attiva' },
      { id: 4, name: 'Newsletter mensile', trigger: 'Ogni primo lunedì del mese', runs: 9, last: '1 set', status: 'In pausa' },
      { id: 5, name: 'Sincronizza fatture', trigger: 'Trattativa vinta', runs: 3, last: '2 gg fa', status: 'Errore' }
    ];
    var st = useState(function () { var o = {}; rows.forEach(function (r) { o[r.id] = r.status === 'Attiva'; }); return o; }), on = st[0], setOn = st[1];
    return h('div', { className: 'zr-stack' },
      h(PageHeader, { overline: 'Automazioni', title: 'Le tue automazioni', count: rows.length, actions: [h(Button, { key: 't', variant: 'secondary', icon: 'copy' }, 'Da modello'), h(Button, { key: 'n', icon: 'plus' }, 'Nuova automazione')] }),
      rows.some(function (r) { return r.status === 'Errore'; }) ? h(Alert, { tone: 'danger', title: '1 automazione si è fermata per un errore', action: h(Button, { variant: 'secondary', size: 'sm' }, 'Vedi dettagli') }, '"Sincronizza fatture" non riesce a collegarsi al servizio esterno.') : null,
      h(DataTable, { rows: rows, onRowClick: p.onOpen, columns: [
        { key: 'name', label: 'Nome', render: function (r) { return h('span', { className: 'zr-cell-person' }, h('span', { className: 'zr-iconbox zr-iconbox-xs zr-label-plum' }, h(Icon, { name: 'bolt', size: 14 })), h('span', null, h('strong', null, r.name), h('small', null, 'Quando: ' + r.trigger))); } },
        { key: 'status', label: 'Stato', render: function (r) { var s = r.status === 'Errore' ? 'Errore' : on[r.id] ? 'Attiva' : 'In pausa'; return h(StatusLabel, { status: s }); } },
        { key: 'runs', label: 'Esecuzioni', align: 'right', render: function (r) { return fmtNum(r.runs); } },
        { key: 'last', label: 'Ultima', sortable: false },
        { key: 'toggle', label: '', sortable: false, align: 'right', render: function (r) { return h('span', { onClick: function (e) { e.stopPropagation(); } }, h(Switch, { 'aria-label': 'Attiva ' + r.name, checked: !!on[r.id], disabled: r.status === 'Errore', onChange: function (v) { var n = Object.assign({}, on); n[r.id] = v; setOn(n); } })); } }
      ] }));
  }

  /* ---------- Contenuti (AI) ---------- */
  var CONTENT_TYPES = [{ value: 'linkedin', label: 'Post LinkedIn' }, { value: 'email', label: 'Email newsletter' }, { value: 'blog', label: 'Articolo blog' }, { value: 'ads', label: 'Annuncio pubblicitario' }, { value: 'product', label: 'Descrizione prodotto' }];
  function demoGenerate(o) {
    var t = o.topic || 'il nostro nuovo corso';
    var open = { Professionale: 'Parliamo di ', Amichevole: 'Ti è mai capitato di pensare a ', Ispirazionale: 'Ogni grande risultato comincia da ', Diretto: 'In breve: ' }[o.tone] || '';
    var base = [
      open + t + '. Abbiamo raccolto quello che serve per partire con il piede giusto, senza giri di parole.',
      open + t + '? Tre idee pratiche che puoi applicare già da domani, anche se hai poco tempo.',
      open + t + ': cosa abbiamo imparato lavorando con decine di team, e cosa rifaremmo diversamente.'
    ];
    var extra = o.length === 'Lunga' ? ' Nei prossimi paragrafi vediamo esempi concreti, gli errori più comuni e una checklist da usare subito. Alla fine trovi le risorse per approfondire.' : o.length === 'Media' ? ' Ecco da dove cominciare, passo dopo passo.' : '';
    return base.map(function (b, i) { return { id: Date.now() + i, text: b + extra }; });
  }
  function ContentStudio(p) {
    var f = useState({ type: 'linkedin', topic: 'come organizzare un team con la board Kanban', audience: 'Manager di PMI', tone: 'Professionale', length: 'Media' }), form = f[0], setForm = f[1];
    var o = useState(null), out = o[0], setOut = o[1];
    var l = useState(false), loading = l[0], setLoading = l[1];
    var c = useState(null), copied = c[0], setCopied = c[1];
    function set(k, v) { var n = Object.assign({}, form); n[k] = v; setForm(n); }
    function run() {
      setLoading(true); setOut(null);
      var res = p.onGenerate ? p.onGenerate(form) : new Promise(function (r) { setTimeout(function () { r(demoGenerate(form)); }, 900); });
      Promise.resolve(res).then(function (v) { setOut(v); setLoading(false); });
    }
    useEffect(function () { if (p.autoGenerate) run(); }, []);
    function copy(it) { try { navigator.clipboard.writeText(it.text); } catch (e) {} setCopied(it.id); setTimeout(function () { setCopied(null); }, 1600); }
    var used = p.used != null ? p.used : 18, limit = p.limit || 100;
    return h('div', { className: 'zr-studio' },
      h('section', { className: 'zr-panel zr-studio-form' },
        h('header', { className: 'zr-panel-head' }, h('div', null, h('span', { className: 'zr-overline' }, 'Contenuti'), h('h2', null, 'Nuovo contenuto'))),
        h('div', { className: 'zr-panel-body zr-stack' },
          h(Field, { label: 'Tipo di contenuto', options: CONTENT_TYPES, value: form.type, onChange: function (e) { set('type', e.target.value); } }),
          h(Field, { label: 'Di cosa vuoi parlare?', as: 'textarea', rows: 3, value: form.topic, onChange: function (e) { set('topic', e.target.value); }, hint: 'Una frase basta. Più dettagli dai, più il testo è preciso.' }),
          h(Field, { label: 'A chi ti rivolgi', icon: 'users', value: form.audience, onChange: function (e) { set('audience', e.target.value); } }),
          h('div', { className: 'zr-field' }, h('span', { className: 'zr-field-label' }, 'Tono'), h(Tabs, { size: 'sm', value: form.tone, onChange: function (v) { set('tone', v); }, 'aria-label': 'Tono', items: ['Professionale', 'Amichevole', 'Ispirazionale', 'Diretto'] })),
          h('div', { className: 'zr-field' }, h('span', { className: 'zr-field-label' }, 'Lunghezza'), h(Tabs, { size: 'sm', value: form.length, onChange: function (v) { set('length', v); }, 'aria-label': 'Lunghezza', items: ['Breve', 'Media', 'Lunga'] })),
          h(Button, { icon: 'sparkle', onClick: run, disabled: loading || !form.topic.trim(), className: 'zr-btn-block' }, loading ? 'Sto scrivendo…' : 'Genera 3 varianti'),
          h(Progress, { label: 'Generazioni questo mese', value: used, max: limit, valueLabel: used + ' di ' + limit }))),
      h('section', { className: 'zr-studio-out', 'aria-live': 'polite' },
        loading ? [0, 1, 2].map(function (i) { return h('div', { key: i, className: 'zr-panel zr-variant' }, h(Skeleton, { lines: 4 })); })
          : out ? out.map(function (it, i) {
            return h('article', { key: it.id, className: 'zr-panel zr-variant' },
              h('header', { className: 'zr-variant-head' }, h(Label, { tone: 'coral' }, 'Variante ' + (i + 1)), h('span', null, it.text.split(/\s+/).length + ' parole')),
              h('p', { className: 'zr-variant-text' }, it.text),
              h('footer', { className: 'zr-variant-actions' },
                h(Button, { variant: 'secondary', size: 'sm', icon: copied === it.id ? 'check' : 'copy', onClick: function () { copy(it); } }, copied === it.id ? 'Copiato' : 'Copia'),
                h(Button, { variant: 'ghost', size: 'sm', icon: 'refresh', onClick: run }, 'Rigenera'),
                h(Button, { variant: 'ghost', size: 'sm', icon: 'star', onClick: p.onSave ? function () { p.onSave(it); } : undefined }, 'Salva')));
          })
          : h(EmptyState, { icon: 'sparkle', tone: 'coral', title: 'Il tuo testo apparirà qui', text: 'Scegli tipo, argomento e tono, poi premi "Genera". Riceverai tre varianti da copiare o salvare.' })));
  }


  /* ---------- Menu (P-15: menu contestuali e «+») ---------- */
  function Menu(p) {
    var ref = useRef(null), mid = useId('mnu'), last = useRef(p); last.current = p; /* Esc legge le props di adesso (returnFocus arrivato dopo l'apertura) */
    React.useEffect(function () {
      function close(e) { var q = last.current, an = q.anchor; if (ref.current && !onTip(e) && !ref.current.contains(e.target) && e.target !== an && !(an && an.contains && an.contains(e.target))) q.onClose(); } /* le props di adesso: un menu multiple resta aperto per molti disegni (revisione del lotto 0590, R3) */
      function key(e) { if (e.key === 'Escape') { e.stopPropagation(); last.current.onClose(); back(); } }
      var t = setTimeout(function () { document.addEventListener('mousedown', close); }, 0);
      document.addEventListener('keydown', key, true);
      var first = ref.current && (ref.current.querySelector('[role^="menuitem"]:not(:disabled):not([aria-disabled="true"])') || ref.current.querySelector('[role^="menuitem"]:not(:disabled)')); if (first) try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); }
      return function () { clearTimeout(t); document.removeEventListener('mousedown', close); document.removeEventListener('keydown', key, true); };
    }, []);
    /* aperto, segue il pulsante quando la pagina (o un contenitore) scorre e quando la finestra cambia misura: si rimisura a ogni fotogramma che ne ha uno (richiesta 219) */
    var follow = useState(0)[1];
    React.useEffect(function () {
      if (p.inline) return;
      var raf = 0;
      function f(e) { if (e && e.type === 'scroll' && ref.current && e.target instanceof Node && ref.current.contains(e.target)) return; if (!raf) raf = requestAnimationFrame(function () { raf = 0; follow(function (n) { return n + 1; }); }); }
      window.addEventListener('resize', f); document.addEventListener('scroll', f, true);
      return function () { window.removeEventListener('resize', f); document.removeEventListener('scroll', f, true); if (raf) cancelAnimationFrame(raf); };
    }, [p.inline]);
    var items = p.items || [];
    function anchorRect() { return p.anchor && p.anchor.getBoundingClientRect ? p.anchor.getBoundingClientRect() : { left: 0, right: 0, top: 0, bottom: 0 }; }
    var r = anchorRect();
    var W = 240, vw = window.innerWidth || 1024, vh = window.innerHeight || 768;
    var bs = p.align === 'beside'; /* accanto al pulsante, a destra e alla sua altezza (la barra a icone dell'AppShell) */
    function besideX() { var s = p.anchor && p.anchor.closest ? p.anchor.closest('.zr-side') : null; return (s ? s.getBoundingClientRect().right : r.right) + 8; } /* dentro la barra laterale dal suo bordo destro + 8, come il menu Moduli e quello dei workspace (seconda lettura del lotto 0629, R4) */
    var left = Math.max(8, Math.min(bs ? besideX() : p.align === 'end' ? r.right - W : r.left, vw - W - 8));
    var top = bs ? r.top : r.bottom + 6;
    /* il fuoco torna a returnFocus se è nella pagina (richiesta 217, come DetailPanel), altrimenti al pulsante che ha aperto il menu */
    function back() { var q = last.current, rf = q.returnFocus, t = rf && rf.current !== undefined ? rf.current : rf; if (!(t && t.focus && document.contains(t))) t = q.anchor; if (t && t.focus && document.contains(t)) t.focus(); }
    /* misurato (le righe del perché, richiesta 83; la testa): sotto se ci sta, altrimenti sopra se ci sta, altrimenti dal lato con più spazio, alto quanto quel lato e con lo scroll; dentro la finestra a 8 px dai bordi, anche col pulsante fuori vista o una voce lunga (richiesta 216) */
    React.useLayoutEffect(function () { var m = ref.current; if (p.inline || !m || (p.anchor && !document.contains(p.anchor))) return; r = anchorRect(); /* un pulsante uscito dalla pagina non sposta il menu */ vw = window.innerWidth || 1024; vh = window.innerHeight || 768; /* misurato dopo il commit: un pulsante spostato nello stesso disegno porta il menu con sé (richiesta 219) */ var st = m.scrollTop, cs = getComputedStyle(m); m.style.maxHeight = ''; m.style.overflowY = ''; m.style.maxWidth = ''; m.style.left = '0px'; /* misurato a sinistra: la larghezza non dipende da dov'era */
      var box = function () { return { width: m.offsetWidth, height: m.offsetHeight }; }; /* la scatola senza la scala dell'animazione d'apertura: getBoundingClientRect la misura rimpicciolita */
      var b = box(); if (b.width > vw - 16) { m.style.maxWidth = Math.max(vw - 16 - (b.width - parseFloat(cs.width)), 0) + 'px'; b = box(); } /* il max-width del CSS non conta padding e bordo */
      var hgt = b.height, lo = Math.max(8, bs ? r.top : r.bottom + 6), hi = Math.min(vh - 8, bs ? r.bottom : r.top - 6), below = vh - 8 - lo, above = hi - 8;
      if (hgt <= below) m.style.top = lo + 'px';
      else if (hgt <= above) m.style.top = hi - hgt + 'px';
      else { var dn = below >= above, room = Math.max(dn ? below : above, 0); m.style.maxHeight = Math.max(room - (hgt - parseFloat(cs.height)), 0) + 'px'; m.style.overflowY = 'auto'; m.style.top = (dn ? lo : 8) + 'px'; m.scrollTop = st; }
      var bw = box().width; /* dopo lo scroll: la barra classica allarga il menu */
      m.style.left = Math.max(8, Math.min(bs ? besideX() : p.align === 'end' ? r.right - bw : r.left, vw - bw - 8)) + 'px';
    });
    function move(e) {
      if (e.key === 'Tab') { if (p.anchor && p.anchor.focus && document.contains(p.anchor)) { e.preventDefault(); if (p.onClose) p.onClose(); p.anchor.focus(); } return; } /* richiesta 93: col pulsante che l'ha aperto il fuoco torna lì; senza, il Tab resta del browser o di chi contiene il menu (un Dialog) */
      if (['ArrowDown', 'ArrowUp', 'Home', 'End'].indexOf(e.key) < 0) return; /* Home e Fine: la prima e l'ultima voce (richiesta 132) */
      e.preventDefault();
      var list = Array.prototype.slice.call(ref.current.querySelectorAll('[role^="menuitem"]:not(:disabled)'));
      var i = list.indexOf(document.activeElement);
      var n = e.key === 'Home' ? list[0] : e.key === 'End' ? list[list.length - 1] : list[(i + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length]; if (n) n.focus();
    }
    return h('div', { ref: ref, className: cx('zr-menu', p.className), role: 'menu', 'aria-label': p.label, 'aria-describedby': p.help ? mid + '-h' : undefined, style: p.inline ? null : { top: top, left: left }, onKeyDown: move },
      p.head ? h('div', { className: 'zr-menu-head', role: 'presentation', onMouseDown: function (e) { if (!e.target.closest('input,textarea,select,button,a,[tabindex]')) e.preventDefault(); } }, p.head) : null,
      grouped(items.map(function (it, i) {
        if (it.heading) return { head: it.heading, i: i };
        if (it.sep) return h('div', { key: 'sep' + i, className: 'zr-menu-sep', role: 'separator' });
        /* una riga che informa (note: «Nessuna vista salvata»): raggiungibile con le frecce, non si sceglie (richiesta 420) */
        if (it.note) return h('div', { key: i, role: 'menuitem', tabIndex: -1, 'aria-disabled': true, className: 'zr-menu-item is-note' }, h('span', { className: 'zr-menu-label' }, it.label));
        /* spenta col perché: resta raggiungibile con le frecce e dice perché non si può, a vista e al lettore (richiesta 83) */
        var why = it.disabled && it.reason, wid = why ? mid + '-r' + i : undefined;
        var pick = typeof it.checked === 'boolean'; /* una scelta fra più (la pipeline, la vista): menuitemradio con aria-checked e il segno (richiesta 1); con multiple più scelte insieme (le colonne): menuitemcheckbox, lo stesso segno (richiesta 452) */
        var item = h('button', { key: i, type: 'button', role: pick ? (p.multiple ? 'menuitemcheckbox' : 'menuitemradio') : 'menuitem', 'aria-checked': pick ? it.checked : undefined, className: cx('zr-menu-item', it.danger && 'is-danger', why && 'is-disabled', it.clip && 'is-clip'), disabled: it.disabled && !why, 'aria-disabled': why ? true : undefined, 'aria-describedby': wid,
          'aria-label': it.ariaLabel, title: it.clip ? it.label : undefined, /* clip: una riga sola con «…», il testo intero nel title e nel nome (richiesta 420) */
          onClick: function (e) { if (why) return; if (pick && p.multiple) { e.currentTarget.focus(); if (it.onClick) it.onClick(); return; } /* Safari e Firefox su macOS non danno il fuoco a un pulsante cliccato: lo diamo noi, e le frecce restano nel menu (R2) */ /* con multiple una voce da spuntare lascia il menu aperto e il fuoco sulla voce: si spuntano più voci di fila; Esc e il clic fuori chiudono (richiesta 461) */ p.onClose && p.onClose(); back(); if (it.onClick) it.onClick(); } },
          it.icon ? h(Icon, { name: it.icon, size: 16 }) : pick ? (it.checked ? h(Icon, { name: 'check', size: 16 }) : h('span', { className: 'zr-menu-check', 'aria-hidden': true })) : null, h('span', { className: 'zr-menu-label' }, it.label), it.meta ? h('span', { className: 'zr-menu-meta' }, it.meta) : null, it.hint ? h('kbd', { className: 'zr-kbd' }, it.hint) : null);
        return why ? [item, h('p', { key: 'r' + i, id: wid, className: 'zr-menu-reason', 'aria-hidden': true, onMouseDown: noBlur }, it.reason)] : item;
      })),
      /* help: una riga d'aiuto in fondo, sopra un filo; non è una voce (le frecce non ci arrivano, il clic non chiude), il menu la nomina in aria-describedby (richiesta 508) */
      p.help ? [h('div', { key: 'hs', className: 'zr-menu-sep', 'aria-hidden': true }), h('p', { key: 'h', id: mid + '-h', className: 'zr-menu-help', 'aria-hidden': true, onMouseDown: noBlur }, p.help)] : null);
    /* un clic sul testo che non è una voce (la riga d'aiuto, il perché) lascia il fuoco sulla voce: frecce, Home, Fine e Tab restano nel menu (R3 del lotto 0614) */
    function noBlur(e) { e.preventDefault(); }
    /* heading: l'intestazione di un gruppo, fino al filo o all'intestazione dopo; il gruppo ha il suo nome (role="group"), le frecce la saltano (richiesta 420) */
    function grouped(list) {
      var out = [], g = null;
      list.forEach(function (x) {
        if (x && x.head !== undefined) { g = { i: x.i, head: x.head, kids: [] }; out.push(g); return; }
        if (x && x.props && x.props.role === 'separator') g = null;
        if (g) g.kids.push(x); else out.push(x);
      });
      return out.map(function (x) { return x && x.kids ? h('div', { key: 'g' + x.i, role: 'group', 'aria-labelledby': mid + '-g' + x.i, className: 'zr-menu-group' },
        h('div', { id: mid + '-g' + x.i, role: 'presentation', className: 'zr-menu-heading' }, x.head), x.kids) : x; });
    }
  }

  /* ---------- Composer (P-15: creazione in linea) ---------- */
  function Composer(p) {
    var id = useId('cmp'), C = useLabels();
    var st = useState(p.defaultValue || ''), v = st[0], set = st[1];
    var bs = useState(false), busy = bs[0];
    /* il testo resta finché la creazione non riesce: onCreate che torna false, o una Promise rifiutata o risolta a false, lo lascia nel campo (richiesta 156) */
    function submit() {
      var t = v.trim(); if (!t) { if (p.onCancel) p.onCancel(); return; }
      if (busy) return;
      var r = p.onCreate ? p.onCreate(t) : undefined; /* riuscita, si svuota solo se nel frattempo non si è scritto altro */
      if (r === false) return;
      if (r && typeof r.then === 'function') { bs[1](true); r.then(function (ok) { bs[1](false); if (ok !== false) set(function (cur) { return cur.trim() === t ? '' : cur; }); }, function () { bs[1](false); }); return; }
      set('');
    }
    var eid = p.error ? id + '-e' : undefined;
    return h('div', { className: cx('zr-composer', p.error && 'is-error', p.className) },
      h('textarea', { autoFocus: p.autoFocus !== false, rows: p.rows || (p.multiline ? 2 : 1), value: v, placeholder: p.placeholder, maxLength: p.maxLength, 'aria-label': p.label || p.placeholder, 'aria-invalid': p.error ? true : undefined, 'aria-describedby': eid,
        onChange: function (e) { set(p.multiline ? e.target.value : e.target.value.replace(/\n/g, '')); },
        onKeyDown: function (e) { if (e.key === 'Enter' && !(p.multiline && e.shiftKey)) { e.preventDefault(); submit(); } if (e.key === 'Escape' && (v || p.onCancel)) { e.stopPropagation(); set(''); if (p.onCancel) p.onCancel(); } } }), /* vuoto e senza onCancel l'Esc è del Dialog o del pannello intorno (richiesta 560) */
      p.error ? h('p', { id: eid, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error) : null,
      h('div', { className: 'zr-composer-row' },
        h(Button, { size: 'sm', busy: busy, onClick: submit }, p.submitLabel || C.add),
        h(Button, { size: 'sm', variant: 'ghost', icon: 'close', 'aria-label': p.closeLabel || C.cancel, onClick: function () { set(''); if (p.onCancel) p.onCancel(); } })));
  }

  /* ---------- AddField: il campo «aggiungi una riga», sempre aperto (richiesta 549, mockup unico CampoAggiungi) ---------- */
  /* si salva con Invio, con «Aggiungi» o uscendo dal campo: il testo scritto e lasciato non si perde. Non è Composer: niente ✕ né Esc che annulla.
     onAdd che torna false, o una Promise rifiutata o risolta a false, lascia il testo nel campo (come Composer); controllato (value), il testo lo tiene chi lo usa */
  /* con suggestions (richiesta 554) mentre si scrive si apre l'elenco di ciò che corrisponde, senza «@». Si collega solo ciò che la persona sceglie, col clic o con Invio su una voce evidenziata
     dalle frecce: il mouse fermo dove l'elenco si apre non evidenzia. Invio senza una voce evidenziata, «Aggiungi «testo»» in fondo all'elenco e il pulsante aggiungono il testo, anche uguale a un
     suggerimento. Uscendo dal campo non si aggiunge niente, perché il testo può essere una ricerca a metà: resta scritto */
  var ADDFIELD_LABELS = { results: 'Suggerimenti', create: 'Aggiungi «{q}»', countOne: '1 suggerimento', countMany: '{n} suggerimenti', none: 'Nessun suggerimento', present: 'Già presente' };
  var ADDFIELD_TEXTS = { it: ADDFIELD_LABELS, /* nella lingua dell'app, da LabelsProvider o dalla pagina, come Combobox; labels vince */
    en: { results: 'Suggestions', create: 'Add “{q}”', countOne: '1 suggestion', countMany: '{n} suggestions', none: 'No suggestions', present: 'Already added' },
    es: { results: 'Sugerencias', create: 'Añadir «{q}»', countOne: '1 sugerencia', countMany: '{n} sugerencias', none: 'Ninguna sugerencia', present: 'Ya está' } };
  function AddField(p) {
    var C = useLabels(), L = useCompLabels(ADDFIELD_TEXTS, p.labels, 'AddField'), id = useId('add'), box = useRef(null), inp = useRef(null), tried = useRef(null), queued = useRef(false), refocus = useRef(false), popRef = useRef(null);
    var ctl = p.value !== undefined && p.value !== null;
    var st = useState(p.defaultValue || ''), own = st[0], setOwn = st[1];
    var bs = useState(false), busy = bs[0];
    var v = ctl ? String(p.value) : own, t = v.trim();
    var sug = !!p.suggestions, create = sug && p.onCreate || p.onAdd;
    var os = useState(false), as = useState(-1), q = comboFold(t);
    var list = sug && t ? fitOptions(p.suggestions.filter(function (s) { return p.filter === false || comboFold([s.name, s.email, s.phone, s.sub].filter(Boolean).join(' ')).indexOf(q) >= 0; }), p.maxResults || 8) : [];
    var count = list.length + (create ? 1 : 0), asked = sug && os[0] && !!t && !p.disabled && !busy, open = asked && count > 0; /* durante un salvataggio l'elenco aspetta: una voce non si potrebbe scegliere */
    var lk = list.map(function (s) { return s.id; }).join('\n'), pk = useState(lk); /* risultati nuovi, anche dal server con filter={false}: niente resta evidenziato, Invio non collega una voce che non si è scelta */
    if (pk[0] !== lk) { pk[1](lk); if (as[0] !== -1) as[1](-1); }
    var active = open && pk[0] === lk && as[0] < count ? as[0] : -1;
    useEffect(function () { var el = active >= 0 && document.getElementById(id + '-o' + active); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }, [active]);
    function close() { os[1](false); as[1](-1); }
    var leaveList = useCloseAfterPress(open, close, function () { return document.activeElement === inp.current; });
    usePopInView(open, count, popRef);
    function change(e) { tried.current = null; refocus.current = false; if (!ctl) setOwn(e.target.value); if (p.onChange) p.onChange(e.target.value); if (sug) { os[1](true); as[1](-1); if (p.onQuery) p.onQuery(e.target.value.trim() || null); } }
    function run(call) {
      if (sug) close();
      var r = call();
      function ok() { if (!ctl) setOwn(function (cur) { return cur.trim() === t ? '' : cur; }); var now = inp.current ? inp.current.value.trim() : ''; if (sug && p.onQuery && (!now || now === t)) p.onQuery(null); } /* non se intanto c'è già un testo nuovo */
      if (r === false) return;
      if (r && typeof r.then === 'function') {
        bs[1](true);
        r.then(function (res) { bs[1](false); if (res !== false) ok(); }, function () { bs[1](false); });
        return;
      }
      ok();
    }
    function add(fromBlur) {
      if (busy && fromBlur) queued.current = true; /* uscendo mentre il salvataggio di prima aspetta: il testo nuovo si salva quando ha finito */
      if (!t || busy || p.disabled || !create) return;
      if (fromBlur && tried.current === t) return; /* uscendo non si ripete il testo appena aggiunto (controllato, chi lo usa non l'ha tolto) o rifiutato */
      tried.current = t;
      run(function () { return create(t); });
    }
    function pick(s) { if (busy || p.disabled || s.disabled) return; /* s.disabled, già presente: si legge e non si sceglie, l'elenco resta (richiesta 579) */ run(function () { return p.onSelect ? p.onSelect(s) : false; }); }
    function choose(i) { if (inp.current) inp.current.focus(); if (i < list.length) pick(list[i]); else add(false); }
    useEffect(function () { if (!busy && queued.current) { queued.current = false; if (!(box.current && box.current.contains(document.activeElement))) add(true); } }, [busy]);
    /* salvato da «Aggiungi», il pulsante si spegne col campo vuoto: il fuoco torna al campo, non alla pagina */
    useEffect(function () { if (refocus.current && !t) { refocus.current = false; var a = document.activeElement; if (inp.current && (!a || a === document.body || (box.current && box.current.contains(a)))) inp.current.focus(); } }, [t]); /* non quando la persona è già altrove, con un salvataggio lento */
    /* uscendo dal campo, o da «Aggiungi» senza premerlo (Tab, Tab), verso fuori: si salva; non quando è la finestra a perdere il fuoco (scheda o app) */
    function leave(e) {
      if (sug) { if (document.activeElement === e.target) return; leaveList(); return; } /* coi suggerimenti uscire chiude l'elenco, anche andando su «Aggiungi» */
      var to = e.relatedTarget; if (to && box.current && box.current.contains(to)) return; if (document.activeElement === e.target) return; add(true);
    }
    function key(e) {
      if ((e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229) return;
      if (e.key === 'Enter') { e.preventDefault(); if (e.repeat) return; if (active >= 0) choose(active); else add(false); return; }
      if (!sug || !t) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!count || busy) return;
        e.preventDefault(); var down = e.key === 'ArrowDown'; os[1](true);
        as[1](active < 0 ? (down ? 0 : count - 1) : down ? (active + 1) % count : (active - 1 + count) % count);
      } else if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(); } /* Esc chiude l'elenco, non il dialogo intorno; il testo resta */
    }
    function opt(i, kids, cls, k, off) { return h('div', { key: k, id: id + '-o' + i, role: 'option', 'aria-selected': i === active, 'aria-disabled': off ? true : undefined, className: cx('zr-combo-opt', i === active && 'is-active', cls), onClick: function () { choose(i); } }, kids); }
    var name = p.label || p.placeholder, verb = p.addLabel || C.add, shown = p.showLabel && p.label; /* showLabel: l'etichetta si vede sopra, va a capo ed è la label del campo (richiesta 646); 'narrow': si vede solo col campo sotto i 30em, sopra resta la label ma nascosta (richiesta 685) */
    return h('div', { ref: box, className: cx('zr-addfield', sug && 'has-suggestions', shown && 'has-label', shown && p.showLabel === 'narrow' && 'is-label-narrow', p.className) },
      shown ? h('label', { htmlFor: id + '-i', className: 'zr-field-label zr-addfield-label' }, p.label) : null,
      h('input', Object.assign({ ref: inp, id: shown ? id + '-i' : undefined, type: 'text', className: 'zr-addfield-input', value: v, placeholder: p.placeholder, 'aria-label': shown ? undefined : name, 'aria-describedby': describedBy('', p), maxLength: p.maxLength, disabled: p.disabled, autoFocus: p.autoFocus,
        onChange: change,
        onKeyDown: key,
        onBlur: leave }, /* il fuoco che va su «Aggiungi» non salva: salva il suo clic, una volta sola */
        sug ? { autoComplete: 'off', role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': open, 'aria-controls': open ? id + '-l' : undefined, 'aria-activedescendant': active >= 0 ? id + '-o' + active : undefined } : null)),
      h(Button, { size: 'sm', variant: 'secondary', icon: 'plus', className: 'zr-addfield-btn', busy: busy, disabled: !t || p.disabled || (sug && !create),
        'aria-label': name ? verb + ': ' + name : verb, onMouseDown: function (e) { e.preventDefault(); }, /* il clic non toglie il fuoco al campo (Safari e Firefox non lo danno al pulsante): niente salvataggio dall'uscita prima del clic */
        onClick: function () { refocus.current = true; add(false); }, onBlur: leave }, verb),
      open ? h('div', { ref: popRef, className: 'zr-combo-pop', onMouseDown: function (e) { e.preventDefault(); } }, /* il clic sull'elenco lascia il fuoco nel campo */
        h('div', { id: id + '-l', role: 'listbox', tabIndex: -1, 'aria-label': L.results, className: 'zr-combo-list' },
          list.map(function (s, i) {
            var sub = [s.email, s.sub].filter(Boolean).join(' · ');
            return opt(i, [p.avatars === false ? null : h(Avatar, { key: 'a', name: s.name, src: s.src, size: 'sm', decorative: true }),
              h('span', { key: 't', className: 'zr-combo-opt-text' }, s.name, sub ? h('span', { className: 'zr-combo-opt-sub' }, sub) : null),
              s.disabled ? h(Label, { key: 'g', tone: 'neutral' }, s.disabledNote || L.present) : s.tag ? h(Label, { key: 'g', tone: s.tagTone || 'neutral' }, s.tag) : null], null, s.id, s.disabled);
          }),
          create ? opt(list.length, [h(Icon, { key: 'i', name: 'plus', size: 16 }), h('span', { key: 't', className: 'zr-combo-opt-text' }, textOf(L.create, '{q}', t))], cx('zr-addfield-new', list.length > 0 && 'is-after'), '+new') : null)) : null,
      sug ? h('span', { className: 'zr-visually-hidden', role: 'status' }, asked ? (!list.length ? L.none : list.length === 1 ? L.countOne : tpl(L.countMany, { n: list.length })) : '') : null);
  }

  /* ---------- DetailPanel (P-15: dettaglio nel pannello a destra) ---------- */
  var PANEL_FULL = '(max-width: 720px)'; /* la stessa misura di bundle.css: sotto, il pannello copre la pagina */
  var FOCUSABLE = ['a[href]', 'button:not([disabled])', 'input:not([disabled]):not([type="hidden"])', 'select:not([disabled])', 'textarea:not([disabled])', '[tabindex]'].map(function (s) { return s + ':not([tabindex="-1"])'; }).join(', ');
  /* ---------- Assistenti: la conversazione (307) e la sessione a schermo intero (308) ---------- */
  function assistantName(p) { return p.name || assistantOf(p.assistant).name; }
  /* i messaggi di una conversazione: dell'assistente a sinistra con l'avatar, miei a destra, i passaggi fra assistenti al centro */
  function AssistantMessages(p) {
    var T = p.T, name = assistantName(p), ref = useRef(null), n = (p.messages || []).length;
    useEffect(function () { var el = ref.current; if (el) el.scrollTop = el.scrollHeight; }, [n, !!p.typing]); /* il messaggio nuovo in vista */
    useEffect(function () { var el = ref.current; if (el) return scrollStop(el, true); }, []); /* la lista che scorre è nel giro del Tab finché dentro niente prende il fuoco */
    function msg(m, i) {
      if (m.from === 'handoff') return h('div', { key: m.id || i, className: 'zr-amsg is-handoff' },
        h(AssistantAvatar, { assistant: m.assistant || p.assistant, size: 22, decorative: true }), h(Icon, { name: 'arrow', size: 14 }),
        h(AssistantAvatar, { assistant: m.to, size: 22, decorative: true }), h('span', null, m.text));
      if (m.from === 'me') return h('div', { key: m.id || i, className: 'zr-amsg is-me' },
        h('div', { className: 'zr-amsg-wrap' }, m.attachments || null, h('div', { className: 'zr-amsg-bubble' }, m.text)));
      var who = m.assistant || p.assistant, whoName = m.name || (m.assistant ? assistantOf(m.assistant).name : name);
      return h('div', { key: m.id || i, className: 'zr-amsg' },
        h(AssistantAvatar, { assistant: who, size: 28, decorative: true }),
        h('div', { className: 'zr-amsg-wrap' },
          h('div', { className: 'zr-amsg-meta' }, [whoName, m.time].filter(Boolean).join(' · ')),
          m.text != null ? h('div', { className: 'zr-amsg-bubble' }, m.text) : null,
          m.content || null,
          m.actions ? h('div', { className: 'zr-amsg-actions' }, m.actions) : null));
    }
    return h('div', { ref: ref, className: 'zr-amsgs', role: 'log', 'aria-live': 'polite', 'aria-label': p.label || T.messages },
      p.empty && !n ? p.empty : null,
      (p.messages || []).map(msg),
      p.typing ? h('div', { className: 'zr-amsg is-typing' },
        h(AssistantAvatar, { assistant: p.assistant, size: 28, decorative: true }),
        h('div', { className: 'zr-amsg-wrap' },
          h('div', { className: 'zr-amsg-bubble' }, h('span', { className: 'zr-typing', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'))),
          h('div', { className: 'zr-amsg-meta' }, tpl(T.writingDoc, { name: name })))) : null);
  }
  /* il campo per scrivere: Invio manda, il testo resta se onSend dice di no (torna false) */
  function AssistantComposer(p) {
    var T = p.T, st = useState(''), v = p.value !== undefined ? p.value : st[0];
    function set(x) { if (p.onChange) p.onChange(x); if (p.value === undefined) st[1](x); }
    function send(e) { e.preventDefault(); var t = String(v).trim(); if (!t || p.disabled) return; var r = p.onSend ? p.onSend(t) : undefined; if (r !== false) set(''); }
    return h('form', { className: 'zr-acomp', onSubmit: send },
      p.before || null,
      h('input', { className: 'zr-acomp-input', type: 'text', value: v, autoComplete: 'off', 'data-autofocus': p.autoFocus ? '' : undefined, placeholder: p.placeholder || tpl(T.placeholder, { name: p.name }), 'aria-label': p.placeholder || tpl(T.placeholder, { name: p.name }), disabled: p.disabled, onChange: function (e) { set(e.target.value); } }),
      h(Button, { type: 'submit', variant: 'primary', size: 'sm', icon: 'arrow', 'aria-label': T.send, className: 'zr-acomp-send' }));
  }
  /* la conversazione con un assistente: il pannello a destra sopra la pagina, sul modello del DetailPanel (307) */
  function AssistantPanel(p) {
    var T = useCompLabels(ASSISTANT_TEXTS, p.labels), C = useLabels(), name = assistantName(p);
    var ref = useRef(null), last = useRef(p); last.current = p;
    var mqRef = useRef(undefined); if (mqRef.current === undefined) mqRef.current = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(PANEL_FULL) : null;
    var fullSt = useState(mqRef.current ? mqRef.current.matches : false), full = fullSt[0];
    useEffect(function () { var mq = mqRef.current; if (!mq) return; function ch() { fullSt[1](mq.matches); } if (mq.addEventListener) mq.addEventListener('change', ch); else mq.addListener(ch); return function () { if (mq.removeEventListener) mq.removeEventListener('change', ch); else mq.removeListener(ch); }; }, []);
    var modal = p.modal !== undefined ? !!p.modal : (!p.inline && full); /* sotto i 720 px copre la pagina: modale, come il DetailPanel */
    useEffect(function () {
      var origin = document.activeElement;
      var t = ref.current && (ref.current.querySelector('[data-autofocus]') || ref.current);
      if (t && t.focus && !p.inline) try { t.focus({ preventScroll: true }); } catch (e) {}
      function key(e) { if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || !last.current.onClose) return; if (Array.prototype.some.call(document.querySelectorAll('.zr-scrim, .zr-menu, dialog[open], [role="menu"]'), function (el) { return el.getClientRects().length > 0; })) return; last.current.onClose(); }
      if (!p.inline) document.addEventListener('keydown', key);
      return function () {
        document.removeEventListener('keydown', key);
        var rf = last.current.returnFocus, target = rf && rf.current !== undefined ? rf.current : rf;
        function vis(el) { return el && document.contains(el) && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'; }
        var back = vis(target) ? target : vis(origin) ? origin : document.querySelector('.zr-top-menu'); /* aperto dal cassetto, che si è chiuso: torna ad «Apri il menu» */
        if (!last.current.inline && vis(back) && back.focus) try { back.focus({ preventScroll: true }); } catch (e) {}
      };
    }, []);
    function trap(e) {
      if (!modal || e.key !== 'Tab' || e.defaultPrevented || !ref.current || document.querySelector('.zr-scrim, dialog[open]')) return;
      var els = Array.prototype.filter.call(ref.current.querySelectorAll(FOCUSABLE), function (el) { return el.getClientRects().length > 0; });
      if (!els.length) { e.preventDefault(); ref.current.focus(); return; }
      var first = els[0], lastEl = els[els.length - 1], a = document.activeElement;
      if (e.shiftKey && (a === first || a === ref.current)) { e.preventDefault(); lastEl.focus(); } else if (!e.shiftKey && a === lastEl) { e.preventDefault(); first.focus(); }
    }
    var writing = p.status === 'writing', ctxMoved = useRef(false);
    /* togliere o rimettere il contesto cambia il pulsante sotto il fuoco: il fuoco passa al pulsante nuovo, non al body */
    useEffect(function () { if (!ctxMoved.current) return; ctxMoved.current = false; var b = ref.current && (ref.current.querySelector('.zr-actx button') || ref.current.querySelector('.zr-acomp-input') || ref.current); if (b) b.focus(); }, [!!p.contextOff]);
    var ctx = p.context == null ? null : p.contextOff
      ? h('div', { className: 'zr-actx is-off' }, h('span', null, tpl(T.noContext, { name: name })), p.onContextRestore ? h(Button, { variant: 'ghost', size: 'sm', onClick: function (e) { ctxMoved.current = true; p.onContextRestore(e); } }, T.restoreContext) : null)
      : h('div', { className: 'zr-actx' }, h(Icon, { name: 'eye', size: 16 }), h('span', { className: 'zr-actx-text', title: typeof p.context === 'string' ? tpl(T.sees, { name: name }) + ' ' + p.context : undefined }, h('b', null, tpl(T.sees, { name: name })), ' ', p.context), /* una riga sola con «…»: il testo intero resta nel DOM e, se è una stringa, nel title (521) */
        p.onContextRemove ? h('button', { type: 'button', className: 'zr-actx-x', 'aria-label': T.removeContext, title: T.removeContext, onClick: function (e) { ctxMoved.current = true; p.onContextRemove(e); } }, h(Icon, { name: 'close', size: 16 })) : null);
    /* la testata è una riga sola (520): i comandi sono a icona, ghost, col nome accessibile e il title dal loro testo — schermo intero, impostazioni, chiudi */
    var full_ = p.fullScreenHref ? h('a', { className: 'zr-btn zr-btn-ghost zr-btn-sm zr-btn-icon zr-apanel-full', href: p.fullScreenHref, onClick: p.onFullScreen, 'aria-label': T.fullScreen, title: T.fullScreen }, h(Icon, { name: 'arrow', size: 16 }))
      : p.onFullScreen ? h(Button, { variant: 'ghost', size: 'sm', icon: 'arrow', className: 'zr-apanel-full', 'aria-label': T.fullScreen, title: T.fullScreen, onClick: p.onFullScreen }) : null;
    var settings_ = p.onSettings ? h(Button, { variant: 'ghost', size: 'sm', icon: 'settings', className: 'zr-apanel-settings', 'aria-label': T.settings, title: T.settings, onClick: p.onSettings }) : null;
    var closeText = p.closeLabel || T.closeChat || C.close;
    return h('div', { ref: ref, tabIndex: -1, className: cx('zr-apanel', p.inline && 'is-inline', p.className), role: 'dialog', 'aria-modal': modal ? 'true' : 'false', 'aria-label': tpl(T.conversation, { name: name }), onKeyDown: trap },
      h('header', { className: 'zr-apanel-head' },
        h(AssistantAvatar, { assistant: p.assistant, size: 32, decorative: true }),
        h('div', { className: 'zr-apanel-who' },
          h('div', { className: 'zr-apanel-name' }, h('b', { title: name }, name), h(AiLabel, { labels: p.labels, title: (p.labels && p.labels.aiLabel) || T.aiLabel })), /* l'etichetta accorciata con «…» resta intera nel title (richiesta 523) */
          h('div', { className: 'zr-apanel-status' }, h('i', { className: cx('zr-asst-dot', 'is-inline', writing && 'is-writing'), 'aria-hidden': 'true' }), [writing ? T.writing : T.online, p.role].filter(Boolean).join(' · '))),
        full_, settings_,
        h(Button, { variant: 'ghost', size: 'sm', icon: 'close', className: 'zr-apanel-close', 'aria-label': closeText, title: closeText, onClick: p.onClose })),
      ctx,
      p.notice ? h('div', { className: 'zr-apanel-notice' }, p.notice) : null,
      h(AssistantMessages, { T: T, assistant: p.assistant, name: name, messages: p.messages, typing: p.typing }),
      h('div', { className: 'zr-apanel-foot' },
        p.suggestions && p.suggestions.length ? h('div', { className: 'zr-asugg' }, p.suggestions.map(function (s, i) { return h(Button, { key: i, variant: 'secondary', size: 'sm', className: 'zr-asugg-item', title: typeof s === 'string' ? s : undefined, onClick: function () { if (p.onSuggestion) p.onSuggestion(s); } }, s); })) : null,
        h(AssistantComposer, { T: T, name: name, autoFocus: true, onSend: p.onSend, value: p.draft, onChange: p.onDraftChange, disabled: p.disabled })));
  }
  /* la sessione con un assistente a tutta pagina: sessioni, chat, documento (308); sotto i 1180 px una colonna con le linguette Chat e Documento */
  var SESSION_NARROW = '(max-width: 1179px)';
  function AssistantSession(p) {
    var T = useCompLabels(ASSISTANT_TEXTS, p.labels), name = assistantName(p), sid = useId('ases');
    var mq = useRef(undefined); if (mq.current === undefined) mq.current = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(SESSION_NARROW) : null;
    var nSt = useState(mq.current ? mq.current.matches : false), narrow = nSt[0];
    useEffect(function () { var m = mq.current; if (!m) return; function ch() { nSt[1](m.matches); } if (m.addEventListener) m.addEventListener('change', ch); else m.addListener(ch); return function () { if (m.removeEventListener) m.removeEventListener('change', ch); else m.removeListener(ch); }; }, []);
    var tabSt = useState('chat'), tab = p.tab || tabSt[0];
    function setTab(t) { if (p.onTabChange) p.onTabChange(t); if (!p.tab) tabSt[1](t); }
    var sessions = p.sessions || [], doc = p.document, docOpen = p.documentOpen !== false;
    var list = h('aside', { className: 'zr-ases-list', 'aria-label': T.sessions },
      h(Button, { variant: 'primary', size: 'sm', icon: 'plus', className: 'zr-ases-new', onClick: p.onNewSession }, T.newSession),
      h('div', { className: 'zr-ases-over', id: sid + '-l' }, tpl(T.sessionsOf, { name: name })),
      h('ul', { className: 'zr-ases-items', 'aria-labelledby': sid + '-l' }, sessions.map(function (x) {
        var on = x.id === p.activeSession;
        return h('li', { key: x.id }, h('button', { type: 'button', className: cx('zr-ases-item', on && 'is-active'), 'aria-current': on ? 'true' : undefined, onClick: function () { if (p.onSessionSelect) p.onSessionSelect(x.id); } },
          h('b', null, x.title), x.meta ? h('small', null, x.meta) : null));
      })));
    var picker = h('div', { className: 'zr-ases-pick' },
      h('select', { className: 'zr-ases-select', 'aria-label': T.sessions, value: p.activeSession || '', onChange: function (e) { if (p.onSessionSelect) p.onSessionSelect(e.target.value); } },
        sessions.map(function (x) { return h('option', { key: x.id, value: x.id }, x.title); })),
      h(Button, { variant: 'secondary', size: 'sm', onClick: p.onNewSession }, T.newShort));
    var empty = h('div', { className: 'zr-ases-empty' }, h(AssistantAvatar, { assistant: p.assistant, size: 64, decorative: true }),
      h('h3', null, p.emptyTitle || tpl(T.emptyTitle, { name: name })), h('p', null, p.emptyText || tpl(T.emptyText, { name: name })), p.emptyActions ? h('div', { className: 'zr-ases-empty-acts' }, p.emptyActions) : null);
    var work = !docOpen ? null : h('section', { className: 'zr-ases-doc', 'aria-label': T.workArea, id: sid + '-doc', role: narrow ? 'tabpanel' : undefined, 'aria-labelledby': narrow ? sid + '-tdoc' : undefined, hidden: narrow && tab !== 'doc' ? true : undefined },
      doc ? [
        h('div', { key: 'h', className: 'zr-ases-doc-head' }, h('div', { className: 'zr-ases-doc-title' }, doc.kind ? h('div', { className: 'zr-ases-over' }, doc.kind) : null, h('h2', null, doc.title)),
          p.onDocumentClose ? h(Button, { variant: 'ghost', size: 'sm', icon: 'close', 'aria-label': T.closeDocument, onClick: p.onDocumentClose }) : null),
        doc.tools || doc.writing ? h('div', { key: 't', className: 'zr-ases-doc-tools' }, doc.writing ? h('span', { className: 'zr-ai-label zr-ases-writing' }, h('span', { className: 'zr-typing', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), tpl(T.writingDoc, { name: name })) : doc.tools) : null,
        h('div', { key: 'b', className: 'zr-ases-doc-body', 'aria-busy': doc.writing ? 'true' : undefined }, doc.before || null, (doc.sections || []).map(function (sec, i) {
          return h('section', { key: sec.id || i, className: cx('zr-ases-sec', sec.fresh && 'is-fresh') },
            h('div', { className: 'zr-ases-sec-head' }, h('h3', null, sec.title), sec.editedBy ? h(Label, null, tpl(T.editedBy, { name: sec.editedBy })) : null,
              p.onRedoSection && !doc.writing ? h(Button, { variant: 'ghost', size: 'sm', icon: 'refresh', 'aria-label': tpl(T.redoSection, { title: sec.title }), onClick: function () { p.onRedoSection(sec, i); } }, T.redo) : null),
            sec.body);
        }), doc.writing ? h('div', { className: 'zr-ases-sec' }, h('span', { className: 'zr-typing', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'))) : null),
        doc.foot ? h('div', { key: 'f', className: 'zr-ases-doc-foot' }, doc.foot) : null
      ] : empty);
    var chat = h('section', { className: 'zr-ases-chat', 'aria-label': T.chat, id: sid + '-chat', role: narrow ? 'tabpanel' : undefined, 'aria-labelledby': narrow ? sid + '-tchat' : undefined, hidden: narrow && docOpen && tab !== 'chat' ? true : undefined },
      narrow ? picker : null,
      h(AssistantMessages, { T: T, assistant: p.assistant, name: name, messages: p.messages, typing: p.typing, label: T.chat,
        empty: h('div', { className: 'zr-ases-empty is-chat' }, h(AssistantAvatar, { assistant: p.assistant, size: 72, decorative: true }), h('h3', null, p.newTitle || tpl(T.newSessionWith, { name: name })), p.newText ? h('p', null, p.newText) : null) }),
      h('div', { className: 'zr-ases-foot' }, p.commands || null,
        h(AssistantComposer, { T: T, name: name, onSend: p.onSend, value: p.draft, onChange: p.onDraftChange, disabled: p.disabled, before: p.attachments, placeholder: p.placeholder })));
    function tabBtn(id, label) { var on = tab === id; return h('button', { type: 'button', role: 'tab', id: sid + '-t' + id, 'aria-selected': on ? 'true' : 'false', 'aria-controls': sid + '-' + id, tabIndex: on ? 0 : -1, className: cx('zr-seg-item', on && 'is-active'), onClick: function () { setTab(id); },
      onKeyDown: function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') { e.preventDefault(); var to = id === 'chat' ? 'doc' : 'chat'; if (e.key === 'Home') to = 'chat'; if (e.key === 'End') to = 'doc'; setTab(to); var el = document.getElementById(sid + '-t' + to); if (el) el.focus(); } } }, label); }
    return h('div', { className: cx('zr-ases', !docOpen && 'is-doc-off', narrow && 'is-narrow', p.className) },
      h('header', { className: 'zr-ases-head' },
        p.back || null,
        h(AssistantAvatar, { assistant: p.assistant, size: 40, decorative: true }),
        h('div', { className: 'zr-ases-who' }, h('div', { className: 'zr-apanel-name' }, h('h1', null, name), h(AiLabel, { labels: p.labels })), p.subtitle ? h('div', { className: 'zr-ases-sub' }, p.subtitle) : null),
        narrow && docOpen ? h('div', { className: 'zr-seg zr-ases-tabs', role: 'tablist', 'aria-label': T.view }, tabBtn('chat', T.chat), tabBtn('doc', T.document)) : null,
        p.actions || null),
      h('div', { className: 'zr-ases-body' }, narrow ? null : list, chat, work));
  }
  function DetailPanel(p) {
    var ref = useRef(null), last = useRef(p), C = useLabels(), bodyRef = useRef(null); last.current = p;
    useScrollRegion(bodyRef, textOf(C.content || '', '{name}', String(p.label == null ? '' : p.label))); /* 642 */
    var mqRef = useRef(undefined); if (mqRef.current === undefined) mqRef.current = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(PANEL_FULL) : null;
    var mq = mqRef.current;
    var fullSt = useState(mq ? mq.matches : false), full = fullSt[0], setFull = fullSt[1];
    React.useEffect(function () {
      if (!mq) return;
      function ch() { setFull(mq.matches); }
      if (mq.addEventListener) mq.addEventListener('change', ch); else mq.addListener(ch);
      return function () { if (mq.removeEventListener) mq.removeEventListener('change', ch); else mq.removeListener(ch); };
    }, []);
    /* modale: con modal={true}, o da solo quando copre la pagina (sotto 720 px, non inline) */
    var modal = p.modal !== undefined ? !!p.modal : (!p.inline && full);
    React.useEffect(function () {
      var origin = document.activeElement;
      var t = ref.current && (ref.current.querySelector('[data-autofocus]') || ref.current);
      if (t && t.focus) try { t.focus({ preventScroll: true }); } catch (e) {}
      function key(e) {
        /* un Esc già usato da altro, o con sopra un dialogo o un menu, non chiude il pannello */
        if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || !last.current.onClose) return;
        if (document.querySelector('.zr-scrim, .zr-menu, dialog[open], [role="menu"]')) return;
        last.current.onClose();
      }
      document.addEventListener('keydown', key);
      return function () {
        document.removeEventListener('keydown', key);
        var rf = last.current.returnFocus, target = rf && rf.current !== undefined ? rf.current : rf;
        var id = origin && origin.getAttribute && origin.getAttribute('data-id');
        var back = drawerBack(target && document.contains(target) ? target : id ? document.querySelector('[data-id="' + id + '"]') : origin); /* aperto dal cassetto, che si è chiuso: torna ad «Apri il menu» (richiesta 283) */
        if (back && document.contains(back) && back.focus && !document.querySelector('.zr-detail')) try { back.focus({ preventScroll: true }); } catch (e) {}
      };
    }, []);
    /* il Tab resta dentro quando il pannello è modale */
    function trap(e) {
      if (!modal || e.key !== 'Tab' || e.defaultPrevented || !ref.current || document.querySelector('.zr-scrim, dialog[open]')) return; /* un dialogo aperto sopra tiene lui il Tab */
      var els = Array.prototype.filter.call(ref.current.querySelectorAll(FOCUSABLE), function (el) { return el.getClientRects().length > 0; });
      if (!els.length) { e.preventDefault(); ref.current.focus(); return; }
      var first = els[0], lastEl = els[els.length - 1], a = document.activeElement;
      if (e.shiftKey && (a === first || a === ref.current)) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && a === lastEl) { e.preventDefault(); first.focus(); }
    }
    var hasActs = p.actions != null && p.actions !== false && !(Array.isArray(p.actions) && !p.actions.some(Boolean));
    var closeBtn = h(Button, { variant: 'ghost', size: 'sm', icon: 'close', className: 'zr-detail-close', 'aria-label': p.closeLabel || C.close, onClick: p.onClose });
    return h('div', { ref: ref, tabIndex: -1, className: cx('zr-detail', p.inline && 'is-inline', p.className), /* un div: il ruolo dialog su un aside ARIA non lo ammette (richiesta 303) */ role: 'dialog', 'aria-modal': modal ? 'true' : 'false', 'aria-label': p.label, onKeyDown: trap },
      h('header', { className: 'zr-detail-head' },
        h(Button, { variant: 'ghost', size: 'sm', icon: 'chevronLeft', className: 'zr-detail-back', onClick: p.onBack || p.onClose }, p.backLabel || C.back),
        h('div', { className: 'zr-detail-ctx' }, p.head),
        hasActs ? h('div', { className: 'zr-detail-actions' }, p.actions) : null, /* le azioni del pannello a destra, con la chiusura (richiesta 191): la ✕ resta al suo posto, non si rimonta */
        closeBtn),
      h('div', { ref: bodyRef, className: 'zr-detail-body' }, p.children),
      p.foot ? h('footer', { className: 'zr-detail-foot' }, p.foot) : null);
  }

  /* la barra di stato nel flusso (richiesta 695): a finestra stretta (≤ 720 px) e testo grande (radice ≥ 24 px, il 150 %) la barra non resta fissa, è l'ultima riga della pagina */
  function statusInFlow() { if (typeof window === 'undefined') return false; var fs = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; return window.innerWidth <= 720 && fs >= 24; }
  /* ---- la barra di stato di una pagina di lavoro (lotto 0546, richiesta 372) ----
     In fondo a un oggetto di lavoro (una board, un elenco), fissa: le note sullo stato della pagina (i conti, l'ultima modifica, il filtro attivo),
     `end` a destra. Sotto i 560 px della barra (telefono, pannello aperto), o quando le note non ci stanno, si piega: la prima nota (che va a capo se serve) e «Altro», che apre le altre
     (`details`: si apre anche da tastiera, Esc lo chiude e rende il fuoco ad «Altro»); il nome di «Altro» dice quante note apre. */
  var STATUS_BAR_LABELS = { more: 'Altro', moreName: 'Altro: {n} note', moreNameOne: 'Altro: 1 nota' };
  var STATUS_BAR_TEXTS = { it: STATUS_BAR_LABELS,
    en: { more: 'More', moreName: 'More: {n} notes', moreNameOne: 'More: 1 note' },
    es: { more: 'Más', moreName: 'Más: {n} notas', moreNameOne: 'Más: 1 nota' } };
  function StatusBar(p) {
    var L = useCompLabels(STATUS_BAR_TEXTS, p.labels), ref = useRef(null), fw = useState(false), ns = useState(false), narrow = ns[0], at = p.foldAt || 560, need = useRef(0), txt = useRef(null);
    /* si piega sotto `foldAt` e quando le note non ci stanno (testo al 200%, note lunghe): `need` è la larghezza che le note chiedono, misurata
       a barra distesa; piegata non si misura, e si distende quando la barra torna larga quanto basta (niente altalena). Quando il testo
       delle note cambia (anche dentro un elemento) la barra piegata si distende, si rimisura e se serve si ripiega, prima di disegnare */
    function notesText(el) { return Array.prototype.map.call(el.querySelectorAll('.zr-statusbar-note'), function (n) { return n.textContent; }).join('|'); }
    function measure() {
      var el = ref.current; if (!el) return;
      var t = notesText(el), folded = el.classList.contains('is-folded');
      if (t !== txt.current) { txt.current = t; if (folded) { need.current = 0; ns[1](false); return; } }
      fw[1](statusInFlow());
      var w = el.clientWidth; if (!folded) need.current = el.scrollWidth;
      ns[1](w > 0 && (w <= at || need.current > w + 1)); /* un pixel di arrotondamento non piega */
    }
    var kids = React.Children.toArray(p.children);
    /* a ogni disegno si legge solo il testo delle note (textContent non chiede il layout) e si misura solo se cambiano il testo, la piega o
       `foldAt`: clientWidth e scrollWidth a ogni disegno ricalcolavano il layout di tutta la pagina (richiesta 647, una board con 1.000 schede:
       548 ms su 1.300). Il resto, la barra che cambia misura, lo dice il ResizeObserver */
    var seen = useRef(null);
    React.useLayoutEffect(function () {
      var el = ref.current; if (!el) return;
      var k = notesText(el) + '\u0000' + el.classList.contains('is-folded') + '\u0000' + at;
      if (k === seen.current) return; seen.current = k; measure();
    });
    React.useLayoutEffect(function () {
      var el = ref.current; if (!el) return;
      var f = measure;
      if (typeof ResizeObserver === 'undefined') return;
      var raf = 0, ro = new ResizeObserver(function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(f); }); /* lo stato nel fotogramma dopo: niente «ResizeObserver loop» */
      ro.observe(el);
      return function () { ro.disconnect(); cancelAnimationFrame(raf); };
    }, [at]);
    var notes = kids.filter(function (x) { return x != null && x !== false && x !== ''; })
      .map(function (x, i) { return h('span', { key: 'n' + i, className: 'zr-statusbar-note' }, x); });
    var count = p.count != null && p.count !== false && p.count !== ''; /* il conto della pagina (richiesta 403): la prima nota, che non si piega in «Altro»; letto intero quando cambia, e da solo (aria-atomic sulla nota, non sulla barra) */
    if (count) notes.unshift(h('span', { key: 'count', className: 'zr-statusbar-note zr-statusbar-count', 'aria-atomic': 'true' }, p.count));
    if (p.end != null && p.end !== false && p.end !== '') notes.push(h('span', { key: 'end', className: 'zr-statusbar-note zr-statusbar-end' }, p.end));
    var fold = narrow && notes.length > 1, n = notes.length - 1, more = useRef(null);
    function key(e) { if (e.key === 'Escape' && more.current && more.current.open) { e.preventDefault(); e.stopPropagation(); more.current.open = false; var s = more.current.querySelector('summary'); if (s) s.focus(); } }
    useEffect(function () {
      if (!fold) return;
      function out(e) { var d = more.current; if (d && d.open && !onTip(e) && !d.contains(e.target)) d.open = false; }
      document.addEventListener('pointerdown', out);
      return function () { document.removeEventListener('pointerdown', out); };
    }, [fold]);
    return h('div', { ref: ref, role: 'status', 'aria-atomic': count ? 'false' : undefined, 'aria-label': p['aria-label'], className: cx('zr-statusbar', narrow && notes.length > 0 && 'is-folded', fw[0] && 'is-flow', p.className) },
      fold ? [notes[0], h('details', { key: 'more', ref: more, className: 'zr-statusbar-more', onKeyDown: key },
        h('summary', { 'aria-label': n === 1 ? L.moreNameOne : L.moreName.replace('{n}', n) }, L.more),
        h('div', { className: 'zr-statusbar-pop' }, notes.slice(1)))] : notes);
  }

  /* ---- il selettore dell'ora (lotto 0546, richiesta 373; complemento della 346, DateField) ----
     La sola ora `hh:mm`, scrivibile («9.30», «9,30», «930» e «9» valgono anche); ↑ e ↓ di `step` minuti (15), PagSu e PagGiù di un'ora; `min` e `max`;
     Invio conferma e manda il form come negli altri campi (come DateField, richiesta 383); il modo `range`: «Dalle» e «Alle», l'«Alle» dopo le «Dalle». */
  var TIME_FIELD_LABELS = { placeholder: 'hh:mm', required: 'Scrivi l’ora.', invalid: 'Scrivi l’ora come hh:mm.', unavailable: 'Quest’ora non è disponibile.',
    from: 'Dalle', to: 'Alle', afterTo: 'Scegli un’ora prima di quella di fine.', beforeFrom: 'Scegli un’ora dopo quella di inizio.' };
  var TIME_FIELD_TEXTS = { it: TIME_FIELD_LABELS,
    en: { placeholder: 'hh:mm', required: 'Enter the time.', invalid: 'Enter the time as hh:mm.', unavailable: 'This time isn’t available.',
      from: 'From', to: 'Until', afterTo: 'Choose a time before the end time.', beforeFrom: 'Choose a time after the start time.' },
    es: { placeholder: 'hh:mm', required: 'Escribe la hora.', invalid: 'Escribe la hora como hh:mm.', unavailable: 'Esta hora no está disponible.',
      from: 'Desde', to: 'Hasta', afterTo: 'Elige una hora anterior a la de fin.', beforeFrom: 'Elige una hora posterior a la de inicio.' } };
  var TF_RE = /^([01]?\d|2[0-3])(?:[:.,h]?([0-5]\d))?$/;
  function tfNorm(v) { var s = String(v == null ? '' : v).trim(), m = TF_RE.exec(s); if (!m || (!m[2] && s.length > 2)) return ''; return pad2(+m[1]) + ':' + (m[2] || '00'); }
  function tfMin(hm) { var m = /^(\d\d):(\d\d)$/.exec(hm || ''); return m ? +m[1] * 60 + +m[2] : null; }
  function tfHm(n) { return pad2(Math.floor(n / 60)) + ':' + pad2(n % 60); }
  function TimeFieldOne(p) {
    var L = p.L, own = useId('tmf'), id = p.id || own, ctrl = p.value !== undefined, step = p.step > 0 ? p.step : 15;
    var is = useState(function () { return tfNorm(p.defaultValue); }), val = ctrl ? tfNorm(p.value) : is[0];
    var ts = useState(val), text = ts[0], es = useState(''), err = es[0], inRef = useRef(null);
    React.useLayoutEffect(function () { ts[1](val); es[1](''); }, [val]);
    var lo = tfMin(tfNorm(p.min)), hi = tfMin(tfNorm(p.max));
    function off(hm) { var n = tfMin(hm); return (lo != null && n < lo) || (hi != null && n > hi); }
    function commit(v) { if (!ctrl) is[1](v); ts[1](ctrl ? val : v); es[1](''); if (p.onChange && v !== val) p.onChange(v); }
    function check(s) {
      var t = String(s).trim();
      if (!t) return !p.required ? { v: '' } : { err: L.required };
      var v = tfNorm(t); if (!v) return { err: L.invalid };
      if (off(v)) return { err: (typeof p.offMessage === 'function' ? p.offMessage(v) : p.offMessage) || L.unavailable };
      return { v: v };
    }
    React.useLayoutEffect(function () { var i = inRef.current; if (i && i.setCustomValidity) i.setCustomValidity(text !== val && check(text).err || ''); }); /* il form non parte con l'ora di prima mentre il campo ne mostra un'altra */
    var said = useRef('');
    useEffect(function () { if (said.current !== err) { said.current = err; if (p.onInvalid) p.onInvalid(err); } }, [err]);
    function confirm() { var r = check(text); if (r.err) { es[1](r.err); return false; } commit(r.v); return true; }
    var sendRef = useRef(false), sends = useState(0);
    useEffect(function () { if (!sendRef.current) return; sendRef.current = false; var f = inRef.current && inRef.current.form; if (!f) return; if (f.requestSubmit) f.requestSubmit(); else { var b = f.querySelector('button:not([type]), button[type="submit"], input[type="submit"]'); if (b) b.click(); } });
    function move(d) {
      var r = check(text), n0 = r.v ? tfMin(r.v) : null;
      var n = n0 != null ? n0 + d : lo != null ? lo : 9 * 60; /* vuoto: dal minimo, o dalle 9 */
      n = Math.max(0, Math.min(23 * 60 + 59, n)); if (lo != null && n < lo) n = lo; if (hi != null && n > hi) n = hi;
      commit(tfHm(n));
    }
    var shown = p.error || err, desc = shown || p.hint ? id + '-d' : undefined;
    return h('div', { className: cx('zr-field', 'zr-timefield', shown && 'is-error', p.className) },
      p.label ? h('label', { htmlFor: id, className: 'zr-field-label' }, p.label, p.required ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      h('div', { className: 'zr-input has-icon zr-timefield-box' }, h(Icon, { name: 'clock', size: 16 }),
        h('input', { ref: inRef, id: id, type: 'text', inputMode: 'decimal', autoComplete: 'off', value: text, placeholder: p.placeholder || L.placeholder, disabled: p.disabled, required: p.required,
          'aria-label': p.label ? undefined : p['aria-label'], 'aria-describedby': describedBy(cx(desc, p.describedBy), p), 'aria-invalid': !!(shown || p.invalid) || undefined, 'aria-keyshortcuts': 'ArrowUp ArrowDown PageUp PageDown',
          onChange: function (e) { ts[1](e.target.value); if (err) es[1](''); },
          onInvalid: function () { var r = check(text); if (r.err) es[1](r.err); },
          onBlur: function () { confirm(); },
          onKeyDown: function (e) {
            var k = e.key, d = k === 'ArrowUp' ? step : k === 'ArrowDown' ? -step : k === 'PageUp' ? 60 : k === 'PageDown' ? -60 : 0;
            if (d && !e.altKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); move(d); }
            else if (k === 'Enter') { e.preventDefault(); if (confirm() && !e.repeat && !e.nativeEvent.isComposing) { sendRef.current = true; sends[1](function (n) { return n + 1; }); } } } })),
      p.name ? h('input', { type: 'hidden', name: p.name, value: val }) : null,
      shown ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), shown)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null);
  }
  function TimeFieldRange(p) {
    var L = p.L, gid = useId('tmr'), ctrl = p.value !== undefined;
    function norm(o) { o = o || {}; return { from: tfNorm(o.from), to: tfNorm(o.to) }; }
    var is = useState(function () { return norm(p.defaultValue); }), v = ctrl ? norm(p.value) : is[0];
    var cur = useRef(v); cur.current = v;
    var errs = useRef({ from: '', to: '', said: '' });
    function invalid(k, m) { var e = errs.current; e[k] = m; var g = e.from || e.to; if (g !== e.said) { e.said = g; if (p.onInvalid) p.onInvalid(g); } }
    function set(k, x) { var n = Object.assign({}, cur.current); n[k] = x; cur.current = n; if (!ctrl) is[1](n); if (p.onChange) p.onChange(n); }
    var a = tfMin(v.from), b = tfMin(v.to), mn = tfMin(tfNorm(p.min)), mx = tfMin(tfNorm(p.max));
    var fromMax = b != null ? tfHm(Math.max(0, b - 1)) : p.max, toMin = a != null ? tfHm(Math.min(23 * 60 + 59, a + 1)) : p.min; /* l'«Alle» dopo le «Dalle», almeno un minuto */
    if (b != null && mx != null && b - 1 > mx) fromMax = p.max; if (a != null && mn != null && a + 1 < mn) toMin = p.min;
    var desc = p.error || p.hint ? gid + '-d' : undefined;
    function part(k, label, min, max, msg) {
      return h(TimeFieldOne, { L: L, label: label, value: v[k], step: p.step, required: p.required, disabled: p.disabled, min: min, max: max, name: p.name && p.name[k], offMessage: msg,
        onInvalid: function (m) { invalid(k, m); }, invalid: !!p.error, describedBy: p.error ? desc : undefined,
        error: k === 'to' && a != null && b != null && b <= a ? L.beforeFrom : undefined, onChange: function (x) { set(k, x); } });
    }
    return h('fieldset', { id: p.id, className: cx('zr-timefield-range', p.error && 'is-error', p.className), 'aria-describedby': describedBy(desc, p) },
      p.label || p['aria-label'] ? h('legend', { className: cx('zr-field-label', !p.label && 'zr-visually-hidden') }, p.label || p['aria-label'], p.required && p.label ? h('span', { className: 'zr-req', 'aria-hidden': true }, ' *') : null) : null,
      h('div', { className: 'zr-timefield-pair' },
        part('from', L.from, p.min, fromMax, function (hm) { return b != null && tfMin(hm) >= b ? L.afterTo : L.unavailable; }),
        part('to', L.to, toMin, p.max, function (hm) { return a != null && tfMin(hm) <= a ? L.beforeFrom : L.unavailable; })),
      p.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), p.error)
        : p.hint ? h('p', { id: desc, className: 'zr-field-msg' }, p.hint) : null);
  }
  function TimeField(p) {
    var L = useCompLabels(TIME_FIELD_TEXTS, p.labels);
    return p.mode === 'range' ? h(TimeFieldRange, Object.assign({}, p, { L: L })) : h(TimeFieldOne, Object.assign({}, p, { L: L }));
  }

  /* ---- la ripetizione di una data (lotto 0631, richiesta 548; mockup unico, SerieDate) ----
     Il valore: { repeat: 'none' | 'day' | 'week' | 'month', every: 1-52, days: [0..6] (0 = lunedì; solo 'week'), end: 'never' | 'date' | 'count', until: 'AAAA-MM-GG', count, except: ['AAAA-MM-GG'], time: 'hh:mm' }.
     expandRecurrence dà le date, describeRecurrence la frase, checkRecurrence quali date entrano e il motivo di quelle che non entrano: funzioni pure, per chi usa le date
     fuori dal campo (Bookings, le landing del Web, le scadenze, le spese ricorrenti). I testi nella lingua dell'app (LabelsProvider o <html lang>); labels vince */
  var RECURRENCE_LABELS = { legend: 'Ripetizione', repeat: 'Si ripete', none: 'Non si ripete', day: 'Ogni giorno', week: 'Ogni settimana', month: 'Ogni mese',
    everyDays: 'Ogni {n} giorni', everyWeeks: 'Ogni {n} settimane', everyMonths: 'Ogni {n} mesi', howManyDays: 'Ogni quanti giorni', howManyWeeks: 'Ogni quante settimane', howManyMonths: 'Ogni quanti mesi',
    whichDays: 'Quali giorni', dayShort: ['L', 'M', 'M', 'G', 'V', 'S', 'D'], dayNames: ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'],
    daysOn: ['il lunedì', 'il martedì', 'il mercoledì', 'il giovedì', 'il venerdì', 'il sabato', 'la domenica'], onDays: ', {list}', and: ' e ', onMonthDay: ', il giorno {d}',
    untilDate: ', fino al {date}', times: ', per {n} volte', once: ', per 1 volta', exceptMany: ', tranne {n} date', exceptOne: ', tranne 1 data',
    ends: 'Finisce', never: 'Mai (le prime {max} date)', onDate: 'Il giorno', after: 'Dopo un numero di volte', until: 'Fino al', count: 'Quante volte',
    skip: 'Salta una data', skipHint: 'Una data in cui non si ripete.', skipped: 'Date saltate', remove: 'Togli', time: 'Ora d’inizio', at: ' alle {time}',
    datesMany: ' · {n} date: ', datesOne: ' · 1 data: ', outMany: ' · {n} non entrano', outOne: ' · 1 non entra', excluded: 'Date che non entrano', unavailable: 'Non è disponibile' };
  var RECURRENCE_TEXTS = { it: RECURRENCE_LABELS,
    en: { legend: 'Repeat', repeat: 'Repeats', none: 'Doesn’t repeat', day: 'Every day', week: 'Every week', month: 'Every month',
      everyDays: 'Every {n} days', everyWeeks: 'Every {n} weeks', everyMonths: 'Every {n} months', howManyDays: 'Repeat every (days)', howManyWeeks: 'Repeat every (weeks)', howManyMonths: 'Repeat every (months)',
      whichDays: 'Which days', dayShort: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], dayNames: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      daysOn: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], onDays: ', on {list}', and: ' and ', onMonthDay: ', on day {d}',
      untilDate: ', until {date}', times: ', {n} times', once: ', once', exceptMany: ', except {n} dates', exceptOne: ', except 1 date',
      ends: 'Ends', never: 'Never (the first {max} dates)', onDate: 'On a date', after: 'After a number of times', until: 'Until', count: 'How many times',
      skip: 'Skip a date', skipHint: 'A date when it doesn’t repeat.', skipped: 'Skipped dates', remove: 'Remove', time: 'Start time', at: ' at {time}',
      datesMany: ' · {n} dates: ', datesOne: ' · 1 date: ', outMany: ' · {n} don’t fit', outOne: ' · 1 doesn’t fit', excluded: 'Dates that don’t fit', unavailable: 'Not available' },
    es: { legend: 'Repetición', repeat: 'Se repite', none: 'No se repite', day: 'Cada día', week: 'Cada semana', month: 'Cada mes',
      everyDays: 'Cada {n} días', everyWeeks: 'Cada {n} semanas', everyMonths: 'Cada {n} meses', howManyDays: 'Cada cuántos días', howManyWeeks: 'Cada cuántas semanas', howManyMonths: 'Cada cuántos meses',
      whichDays: 'Qué días', dayShort: ['L', 'M', 'X', 'J', 'V', 'S', 'D'], dayNames: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'],
      daysOn: ['el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado', 'el domingo'], onDays: ', {list}', and: ' y ', onMonthDay: ', el día {d}',
      untilDate: ', hasta el {date}', times: ', {n} veces', once: ', 1 vez', exceptMany: ', excepto {n} fechas', exceptOne: ', excepto 1 fecha',
      ends: 'Termina', never: 'Nunca (las primeras {max} fechas)', onDate: 'El día', after: 'Tras un número de veces', until: 'Hasta el', count: 'Cuántas veces',
      skip: 'Omitir una fecha', skipHint: 'Una fecha en la que no se repite.', skipped: 'Fechas omitidas', remove: 'Quitar', time: 'Hora de inicio', at: ' a las {time}',
      datesMany: ' · {n} fechas: ', datesOne: ' · 1 fecha: ', outMany: ' · {n} no entran', outOne: ' · 1 no entra', excluded: 'Fechas que no entran', unavailable: 'No está disponible' } };
  var REC0 = { repeat: 'none', every: 1, days: [], end: 'never', until: '', count: 10, except: [] };
  function recLabels(o) { var C = pageLabels(); return Object.assign({}, RECURRENCE_TEXTS[o && o.lang] || RECURRENCE_TEXTS[C.lang] || RECURRENCE_LABELS, (o && o.labels) || {}); } /* fuori da React: la lingua di <html lang> */
  function recOf(v) { return Object.assign({}, REC0, v || {}); }
  function recT(iso) { return Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)); }
  function recIso(t) { return new Date(t).toISOString().slice(0, 10); }
  function recOk(iso) { return typeof iso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(iso) && recIso(recT(iso)) === iso; }
  function recPlus(iso, n) { return recIso(recT(iso) + n * 86400000); }
  function recWeekday(iso) { return (new Date(recT(iso)).getUTCDay() + 6) % 7; } /* 0 = lunedì */
  function recMonths(iso, n) { var y = +iso.slice(0, 4), m = +iso.slice(5, 7) - 1, d = +iso.slice(8, 10), last = new Date(Date.UTC(y, m + n + 1, 0)).getUTCDate(); return recIso(Date.UTC(y, m + n, Math.min(d, last))); } /* il 31 di un mese corto cade sull'ultimo giorno */
  function recEvery(v) { return Math.min(52, Math.max(1, Math.floor(+v.every) || 1)); } /* da 1 a 52 */
  function recCount(v, max) { return Math.min(max, Math.max(1, Math.floor(+v.count) || 1)); } /* da 1 a max */
  function recMax(o) { return Math.max(1, Math.floor(+(o && o.max)) || 60); }
  function recDays(v, start) { var d = (v.days || []).filter(function (x, i, a) { return Number.isInteger(x) && x >= 0 && x <= 6 && a.indexOf(x) === i; }); /* interi da 0 a 6, una volta sola */ return (d.length ? d.slice() : recOk(start) ? [recWeekday(start)] : []).sort(function (a, b) { return a - b; }); }
  /* le date della serie e quante date saltate cadono nella serie: con «Dopo N volte» una data saltata conta fra le N, con «Mai» e «Il giorno» no (le prime max date restano max) */
  function recRun(start, v, max) {
    var out = [], skipped = 0, ex = v.except || [];
    if (!recOk(start)) return { dates: out, skipped: 0 };
    var every = recEvery(v), counted = v.end === 'count', limit = counted ? recCount(v, max) : max;
    var until = v.end === 'date' && recOk(v.until) ? v.until : null;
    function inside(d) { return !until || d <= until; }
    function full() { return out.length + (counted ? skipped : 0) >= limit; }
    function add(d) { if (ex.indexOf(d) >= 0) skipped++; else out.push(d); }
    if (v.repeat === 'day') { for (var d = start, n = 0; !full() && inside(d) && n < 20000; d = recPlus(d, every), n++) add(d); }
    else if (v.repeat === 'week') {
      var days = recDays(v, start), mon = recPlus(start, -recWeekday(start));
      for (var w = 0, n2 = 0; !full() && n2 < 2000; w += every, n2++) {
        if (!inside(recPlus(mon, w * 7))) break;
        for (var i = 0; i < days.length && !full(); i++) { var x = recPlus(mon, w * 7 + days[i]); if (x >= start && inside(x)) add(x); } /* mai prima dell'inizio */
      }
    } else if (v.repeat === 'month') { for (var k = 0, n3 = 0; !full() && n3 < 2000; k += every, n3++) { var y = recMonths(start, k); if (!inside(y)) break; add(y); } }
    else add(start);
    return { dates: out, skipped: skipped };
  }
  function expandRecurrence(start, value, options) { return recRun(start, recOf(value), recMax(options)).dates; }
  function describeRecurrence(value, start, options) {
    var v = recOf(value), L = options && options.L || recLabels(options), every = recEvery(v);
    if (v.repeat !== 'day' && v.repeat !== 'week' && v.repeat !== 'month') return L.none;
    var t = v.repeat === 'day' ? (every === 1 ? L.day : tpl(L.everyDays, { n: every })) : v.repeat === 'week' ? (every === 1 ? L.week : tpl(L.everyWeeks, { n: every })) : (every === 1 ? L.month : tpl(L.everyMonths, { n: every }));
    if (v.repeat === 'week') { var g = recDays(v, start).map(function (d) { return L.daysOn[d]; }); if (g.length) t += tpl(L.onDays, { list: g.length > 1 ? g.slice(0, -1).join(', ') + L.and + g[g.length - 1] : g[0] }); }
    if (v.repeat === 'month' && recOk(start)) t += tpl(L.onMonthDay, { d: +start.slice(8, 10) });
    if (v.end === 'date' && recOk(v.until)) t += tpl(L.untilDate, { date: dfShow(v.until) });
    else if (v.end === 'count') { var n = recCount(v, recMax(options)); t += n === 1 ? L.once : tpl(L.times, { n: n }); }
    var e = recOk(start) ? recRun(start, v, recMax(options)).skipped : (v.except || []).length; /* le date saltate che cadono nella serie */ if (e) t += e === 1 ? L.exceptOne : tpl(L.exceptMany, { n: e });
    return t;
  }
  /* check(data): null, undefined o true se la data entra; false se non entra («Non è disponibile»); una frase, il motivo */
  function checkRecurrence(dates, check, options) {
    var L = options && options.L || recLabels(options), included = [], excluded = [];
    (dates || []).forEach(function (d) { var r = check ? check(d) : null; if (r == null || r === true) included.push(d); else excluded.push({ date: d, reason: typeof r === 'string' && r.trim() ? r : L.unavailable }); /* senza una frase, «Non è disponibile» */ });
    return { included: included, excluded: excluded };
  }
  /* un intero da min a max scritto a cifre: il campo tiene le sole cifre, fino a max; il valore cambia solo con un numero da min in su, e lasciando il campo torna quello del valore */
  function RecNumber(p) {
    var dSt = useState(null), draft = dSt[0];
    return h(Field, { label: p.label, inputMode: 'numeric', autoComplete: 'off', value: draft != null ? draft : String(p.value),
      onChange: function (e) { var s = e.target.value.replace(/\D/g, '').slice(0, 4), n = +s; if (s && n > p.max) { s = String(p.max); n = p.max; } dSt[1](s); if (s && n >= 1) p.onChange(n); },
      onBlur: function () { dSt[1](null); } });
  }
  function RecurrenceField(p) {
    var L = useCompLabels(RECURRENCE_TEXTS, p.labels, 'RecurrenceField'), max = recMax(p), skipRef = useRef(null);
    var ctrl = p.value !== undefined, iSt = useState(function () { return recOf(p.defaultValue); });
    var v = ctrl ? recOf(p.value) : iSt[0], start = p.start, id = useId('rec');
    var mSt = useState(false); useEffect(function () { var t = setTimeout(function () { mSt[1](true); }, 100); return function () { clearTimeout(t); }; }, []); /* la sintesi si monta vuota e si riempie in un altro momento: il primo testo è un cambiamento, e si annuncia (con React 18 l'effetto cade nello stesso compito della resa) */
    function change(o) { var n = Object.assign({}, v, o); if (!ctrl) iSt[1](n); if (p.onChange) p.onChange(n); } /* onChange riceve la serie intera */
    var all = expandRecurrence(start, v, { max: max }), res = checkRecurrence(all, p.check, { L: L }), dates = res.included, out = res.excluded;
    var rep = v.repeat === 'day' || v.repeat === 'week' || v.repeat === 'month' ? v.repeat : 'none', on = rep !== 'none';
    var days = recDays(v, start), except = v.except || [];
    var sum = describeRecurrence(v, start, { L: L, max: max }) + (p.time && /^\d{2}:\d{2}$/.test(v.time || '') ? tpl(L.at, { time: v.time }) : '')
      + (on && dates.length ? (dates.length === 1 ? L.datesOne : tpl(L.datesMany, { n: dates.length })) + dates.slice(0, 4).map(function (d) { return dfShow(d); }).join(', ') + (dates.length > 4 ? '…' : '') : '')
      + (out.length ? (out.length === 1 ? L.outOne : tpl(L.outMany, { n: out.length })) : '');
    return h('fieldset', { className: cx('zr-recurrence', p.className) },
      h('legend', { className: 'zr-recurrence-legend' }, p.label || L.legend),
      h('div', { className: 'zr-recurrence-row' },
        h(Field, { as: 'select', label: L.repeat, value: rep, options: [{ value: 'none', label: L.none }, { value: 'day', label: L.day }, { value: 'week', label: L.week }, { value: 'month', label: L.month }],
          onChange: function (e) { change({ repeat: e.target.value }); } }),
        on ? h(RecNumber, { key: rep, label: rep === 'day' ? L.howManyDays : rep === 'week' ? L.howManyWeeks : L.howManyMonths, value: recEvery(v), max: 52, onChange: function (n) { change({ every: n }); } }) : null),
      rep === 'week' ? h('div', { className: 'zr-recurrence-days', role: 'group', 'aria-labelledby': id + '-days' },
        h('span', { className: 'zr-field-label zr-recurrence-days-label', id: id + '-days' }, L.whichDays),
        h('div', { className: 'zr-recurrence-days-row' }, L.dayShort.map(function (s, j) {
          var lit = days.indexOf(j) >= 0;
          return h('button', { key: j, type: 'button', className: cx('zr-recurrence-day', lit && 'is-on'), 'aria-pressed': lit, 'aria-label': L.dayNames[j],
            onClick: function () { var n = lit ? days.filter(function (x) { return x !== j; }) : days.concat([j]).sort(function (a, b) { return a - b; }); if (n.length) change({ days: n }); } }, s); /* l'ultimo giorno acceso non si spegne */
        }))) : null,
      on ? h(RadioGroup, { label: L.ends, value: v.end === 'date' || v.end === 'count' ? v.end : 'never', onChange: function (x) { change({ end: x }); },
        options: [{ value: 'never', label: tpl(L.never, { max: max }) }, { value: 'date', label: L.onDate }, { value: 'count', label: L.after }] }) : null,
      on && v.end === 'date' ? h(DateField, { label: L.until, value: v.until || '', min: recOk(start) ? start : undefined, onChange: function (x) { change({ until: x }); } }) : null,
      on && v.end === 'count' ? h(RecNumber, { label: L.count, value: recCount(v, max), max: max, onChange: function (n) { change({ count: n }); } }) : null,
      on ? h('div', { className: 'zr-recurrence-skip', ref: skipRef },
        h(DateField, { label: L.skip, hint: L.skipHint, value: '', min: recOk(start) ? start : undefined, isDisabled: function (x) { return all.indexOf(x) < 0 && except.indexOf(x) < 0; }, onChange: function (x) { if (x && except.indexOf(x) < 0 && all.indexOf(x) >= 0) change({ except: except.concat([x]).sort() }); } }),
        except.length ? h('ul', { className: 'zr-recurrence-chips', 'aria-label': L.skipped }, except.map(function (d) {
          return h('li', { key: d }, h(Label, { onRemove: function () { change({ except: except.filter(function (x) { return x !== d; }) }); var f = skipRef.current && skipRef.current.querySelector('input'); if (f) f.focus(); }, removeLabel: L.remove }, dfShow(d)));
        })) : null) : null,
      p.time ? h(TimeField, { label: L.time, value: v.time || '', onChange: function (x) { change({ time: x }); } }) : null,
      h('p', { className: 'zr-field-msg zr-recurrence-summary', 'aria-live': 'polite' }, mSt[0] ? sum : ''),
      out.length ? h('ul', { className: 'zr-recurrence-out', 'aria-label': L.excluded }, out.map(function (x) { return h('li', { key: x.date }, h('b', null, dfShow(x.date)), ' · ' + x.reason); })) : null,
      p.hint ? h('p', { className: 'zr-field-msg' }, p.hint) : null);
  }

  /* ---- il segno e lo stato «Plus» (lotto 0546, richiesta 374; sostituisce la forma della 368) ----
     Il segno: l'icona `gem` (una gemma, coi token plus e plus-soft), senza testo visibile, col nome «Plus» per chi legge con un lettore di schermo e nel suggerimento,
     accanto al nome di una funzione o di un modulo a pagamento (Project). Lo stato: per chi non ha Plus, cosa fa la funzione e l'azione, che dice chi usa il componente
     (`canUpgrade`: «Passa a Plus» per il proprietario e gli amministratori, «Chiedilo al proprietario» per gli altri). */
  var PLUS_LABELS = { plus: 'Plus', region: '{title}: serve il piano Plus', upgrade: 'Passa a Plus', ask: 'Chiedilo al proprietario' };
  var PLUS_TEXTS = { it: PLUS_LABELS,
    en: { plus: 'Plus', region: '{title}: needs the Plus plan', upgrade: 'Upgrade to Plus', ask: 'Ask the owner' },
    es: { plus: 'Plus', region: '{title}: requiere el plan Plus', upgrade: 'Pasar a Plus', ask: 'Pídeselo al propietario' } };
  /* il segno ha un dizionario suo, la sola parola: chi lo usa (la voce di un modulo nell'AppShell) non porta i testi dello stato (revisione del lotto 0556, R4) */
  var PLUS_MARK = { plus: 'Plus' }, PLUS_MARK_TEXTS = { it: PLUS_MARK, en: PLUS_MARK, es: PLUS_MARK };
  function PlusMark(p) {
    var L = useCompLabels(PLUS_MARK_TEXTS, p.labels);
    return h('span', { className: cx('zr-plus', p.className), title: L.plus }, h(Icon, { name: 'gem', size: p.size || 16 }), h('span', { className: 'zr-visually-hidden' }, L.plus));
  }
  function PlusState(p) {
    var L = useCompLabels(PLUS_TEXTS, p.labels), lvl = p.headingLevel >= 2 && p.headingLevel <= 4 ? p.headingLevel : 3;
    return h('section', { className: cx('zr-plus-state', p.className), role: 'region', 'aria-label': L.region.replace('{title}', p.title) },
      h('span', { className: 'zr-plus-state-icon' }, h(Icon, { name: 'lock', size: 20 })),
      h('div', { className: 'zr-plus-state-text' }, h('h' + lvl, null, p.title, ' ', h(PlusMark, { labels: p.labels })), p.children ? h('p', null, p.children) : null),
      p.onAction ? h(Button, { variant: p.canUpgrade ? 'primary' : 'secondary', onClick: p.onAction }, p.canUpgrade ? L.upgrade : L.ask) : null);
  }

  /* ---- la procedura d'avvio e la sua carta (lotto 0548, richiesta 379; C9 · Procedura a passi) ----
     Regola di Luciano (27/11): un contenitore che parte vuoto (una board, un progetto) si apre la prima volta su una procedura a passi che chiede
     le informazioni di partenza; chi la salta entra nella parte centrale. `SetupFlow` è la procedura, controllata: il passo, i dati e cosa salvare
     li tiene chi la usa; il componente disegna i passi, i campi, il riepilogo, «Salvato» e il fuoco. `SetupCard` è la carta della vista centrale
     che la riapre al primo passo che manca. Nessun campo è obbligatorio e ogni modifica si salva da sola (al blur, alla scelta). */
  var SETUP_LABELS = { skip: 'Salta', skipName: 'Salta la procedura', stepOf: 'Passo {n} di {total}', progress: '{done} su {total} passi compilati', stepDone: ', compilato',
    summary: 'Riepilogo', summaryTitle: 'Controlla e crea', summaryText: 'Ecco cosa hai scritto. Qualsiasi dato lo cambi dopo.', create: 'Crea', back: 'Indietro', next: 'Avanti',
    autosave: 'Si salva da solo', saved: 'Salvato', empty: 'Da compilare', fill: 'Compila', fillName: 'Compila: {label}', change: 'Cambia', changeName: 'Cambia: {label}',
    missingOne: 'Manca un passo: {steps}. Non è obbligatorio: lo completi dopo.', missingMany: 'Mancano {n} passi: {steps}. Non sono obbligatori: li completi dopo.', allDone: 'Hai compilato tutti i passi.',
    choose: 'Scegli…', person: 'Scegli una persona…', anotherPerson: 'Aggiungi un’altra persona…', addTo: 'Aggiungi a «{label}»', chosen: '{label}: scelte', removeFrom: 'Togli {name} da «{label}»',
    add: 'Aggiungi', remove: 'Togli', removeRow: 'Togli: {name}', removeEmpty: 'Togli la riga vuota',
    cardTitle: 'Completa le informazioni di partenza', cardCount: '{done} di {total}', cardNext: 'Il prossimo passo: {step}.', cardThenOne: 'Poi ne resta uno.', cardThenMany: 'Poi ne restano {n}.', start: 'Comincia', resume: 'Continua',
    preview: 'Anteprima', locked: ', disponibile dopo «{step}»', skipStep: 'Salta questo passo', nextBlocked: 'Completa questo passo per andare avanti.', nextWait: 'Avanti si attiva quando l’operazione è riuscita, anche con errori.',
    running: 'Operazione in corso…', opOk: 'Operazione completata.', opPartial: 'Completata con errori: li trovi qui sotto.', opFailed: 'Operazione non riuscita.', opFailedRetry: 'Operazione non riuscita. Riprova.',
    counter: '{n} di {max} caratteri', counterFull: 'Limite raggiunto: {max} caratteri',
    retry: 'Riprova', cancel: 'Annulla', done: 'Fatto', runningLocked: ', non disponibile durante l’operazione', reportLocked: ', la procedura è conclusa' };
  var SETUP_TEXTS = { it: SETUP_LABELS,
    en: { skip: 'Skip', skipName: 'Skip the setup', stepOf: 'Step {n} of {total}', progress: '{done} of {total} steps filled in', stepDone: ', filled in',
      summary: 'Summary', summaryTitle: 'Check and create', summaryText: 'Here is what you wrote. You can change any of it later.', create: 'Create', back: 'Back', next: 'Next',
      autosave: 'Saves automatically', saved: 'Saved', empty: 'To fill in', fill: 'Fill in', fillName: 'Fill in: {label}', change: 'Change', changeName: 'Change: {label}',
      missingOne: 'One step is missing: {steps}. It isn’t required: you can complete it later.', missingMany: '{n} steps are missing: {steps}. They aren’t required: you can complete them later.', allDone: 'You have filled in all the steps.',
      choose: 'Choose…', person: 'Choose a person…', anotherPerson: 'Add another person…', addTo: 'Add to “{label}”', chosen: '{label}: chosen', removeFrom: 'Remove {name} from “{label}”',
      add: 'Add', remove: 'Remove', removeRow: 'Remove: {name}', removeEmpty: 'Remove the empty row',
      cardTitle: 'Complete the starting information', cardCount: '{done} of {total}', cardNext: 'Next step: {step}.', cardThenOne: 'Then one more.', cardThenMany: 'Then {n} more.', start: 'Start', resume: 'Continue',
      preview: 'Preview', locked: ', available after “{step}”', skipStep: 'Skip this step', nextBlocked: 'Complete this step to continue.', nextWait: 'Next turns on once the operation has succeeded, even with errors.',
      running: 'Operation in progress…', opOk: 'Operation completed.', opPartial: 'Completed with errors: see them below.', opFailed: 'The operation failed.', opFailedRetry: 'The operation failed. Try again.',
      counter: '{n} of {max} characters', counterFull: 'Limit reached: {max} characters',
      retry: 'Try again', cancel: 'Cancel', done: 'Done', runningLocked: ', not available during the operation', reportLocked: ', the setup is finished' },
    es: { skip: 'Saltar', skipName: 'Saltar el procedimiento', stepOf: 'Paso {n} de {total}', progress: '{done} de {total} pasos completados', stepDone: ', completado',
      summary: 'Resumen', summaryTitle: 'Revisa y crea', summaryText: 'Esto es lo que has escrito. Puedes cambiar cualquier dato después.', create: 'Crear', back: 'Atrás', next: 'Siguiente',
      autosave: 'Se guarda solo', saved: 'Guardado', empty: 'Por completar', fill: 'Completar', fillName: 'Completar: {label}', change: 'Cambiar', changeName: 'Cambiar: {label}',
      missingOne: 'Falta un paso: {steps}. No es obligatorio: lo completas después.', missingMany: 'Faltan {n} pasos: {steps}. No son obligatorios: los completas después.', allDone: 'Has completado todos los pasos.',
      choose: 'Elige…', person: 'Elige una persona…', anotherPerson: 'Añade otra persona…', addTo: 'Añadir a «{label}»', chosen: '{label}: elegidas', removeFrom: 'Quitar a {name} de «{label}»',
      add: 'Añadir', remove: 'Quitar', removeRow: 'Quitar: {name}', removeEmpty: 'Quitar la fila vacía',
      cardTitle: 'Completa la información inicial', cardCount: '{done} de {total}', cardNext: 'El próximo paso: {step}.', cardThenOne: 'Después queda uno.', cardThenMany: 'Después quedan {n}.', start: 'Empezar', resume: 'Continuar',
      preview: 'Vista previa', locked: ', disponible después de «{step}»', skipStep: 'Saltar este paso', nextBlocked: 'Completa este paso para continuar.', nextWait: 'Siguiente se activa cuando la operación se haya completado, aunque sea con errores.',
      running: 'Operación en curso…', opOk: 'Operación completada.', opPartial: 'Completada con errores: los tienes abajo.', opFailed: 'La operación no se ha completado.', opFailedRetry: 'La operación no se ha completado. Vuelve a intentarlo.',
      counter: '{n} de {max} caracteres', counterFull: 'Límite alcanzado: {max} caracteres',
      retry: 'Reintentar', cancel: 'Cancelar', done: 'Hecho', runningLocked: ', no disponible durante la operación', reportLocked: ', el procedimiento ha terminado' } };
  function isThen(r) { return !!r && typeof r.then === 'function'; }
  /* «Salvato» solo quando i salvataggi partiti sono tutti arrivati e nessuno è stato rifiutato; al cambio di passo si riparte da «Si salva da solo» */
  function useSetupSave(step) {
    var ss = useState(false), gen = useRef(0), pend = useRef(0), bad = useRef(false), live = useRef(true);
    useEffect(function () { live.current = true; return function () { live.current = false; }; }, []);
    React.useLayoutEffect(function () { gen.current += 1; pend.current = 0; bad.current = false; ss[1](false); }, [step]);
    function track(r) {
      var g = gen.current;
      if (!isThen(r)) { if (!pend.current) ss[1](true); return r; }
      if (!pend.current) bad.current = false;
      pend.current += 1; ss[1](false);
      function end(ok) { if (!live.current || g !== gen.current) return; pend.current -= 1; if (!ok) bad.current = true; if (!pend.current) ss[1](!bad.current); }
      r.then(function () { end(true); }, function () { end(false); });
      return r;
    }
    return [ss[0], track];
  }
  /* maxLength: il contatore «9.951 di 10.000 caratteri» da nove decimi del tetto in su; il campo non taglia niente, il rifiuto lo dice il modulo con `error` (richiesta 551) */
  function setupCount(p) {
    var max = p.f.maxLength > 0 ? p.f.maxLength : 0, lang = useLabels().lang, fmt = function (n) { return new Intl.NumberFormat(lang, { useGrouping: 'always' }).format(n); };
    return max ? { max: max, from: Math.ceil(max * 0.9), text: p.L.counter, format: fmt, full: tpl(p.L.counterFull, { max: fmt(max) }) } : undefined;
  }
  /* testo, testo lungo, importo: si salva al blur se è cambiato; il valore di fuori entra solo a campo senza fuoco, e dopo un rifiuto resta il testo scritto
     finché value non cambia: anche entrando e uscendo senza scrivere */
  function SetupText(p) {
    var f = p.f, own = String(f.value == null ? '' : f.value), ts = useState(own), focus = useRef(null), at = useRef(own), long = f.kind === 'longtext', count = setupCount(p);
    useEffect(function () { if (focus.current == null) ts[1](own); }, [own]);
    return h(Field, { className: p.cls, as: long ? 'textarea' : undefined, rows: long ? 3 : undefined, label: f.label, hint: f.hint, error: f.error || undefined, placeholder: f.placeholder,
      counter: count,
      inputMode: f.kind === 'amount' ? 'numeric' : undefined, autoComplete: 'off', value: ts[0],
      onFocus: function (e) { focus.current = e.target.value; at.current = own; },
      onChange: function (e) { ts[1](e.target.value); },
      onBlur: function (e) {
        var typed = e.target.value !== focus.current, x = e.target.value.trim(); focus.current = null;
        if (!typed && own !== at.current) { ts[1](own); return; } /* niente scritto: il valore di fuori solo se è cambiato mentre il campo aveva il fuoco */
        if (x !== own) p.track(f.onSave(x)); /* anche senza scrivere, dopo un rifiuto: si riprova passando dal campo */
      } });
  }
  /* testo formattato (richiesta 603): si salva quando il fuoco esce dal campo intero, non passando dal testo alla barra o alla riga del link;
     il resto come SetupText */
  function SetupRich(p) {
    var f = p.f, own = richTextClean(f.value), ts = useState(own), cur = useRef(own), from = useRef(null), at = useRef(own), ks = useState(0);
    /* un valore di fuori diverso da ciò che si vede rimonta il campo: RichTextField lo prenderebbe per l'eco di ciò che si è scritto negli ultimi 2 secondi */
    function take() { if (own !== cur.current) ks[1](function (n) { return n + 1; }); ts[1](own); cur.current = own; }
    useEffect(function () { if (from.current == null) take(); }, [own]);
    return h('div', { className: p.cls,
      onFocus: function () { if (from.current == null) { from.current = cur.current; at.current = own; } },
      onBlur: function (e) {
        if (e.relatedTarget && e.currentTarget.contains(e.relatedTarget)) return;
        var x = cur.current, typed = x !== from.current; from.current = null;
        if (!typed && own !== at.current) { take(); return; }
        if (x !== own) p.track(f.onSave(x));
      } },
      h(RichTextField, { key: ks[0], label: f.label, hint: f.hint, error: f.error || undefined, placeholder: f.placeholder, minRows: 3, value: ts[0], counter: setupCount(p),
        onChange: function (x) { cur.current = x; ts[1](x); } }));
  }
  function SetupPeople(p) {
    var f = p.f, L = p.L, sel = f.values || [], opts = f.options || [], box = useRef(null);
    function name(v) { for (var k = 0; k < opts.length; k++) if (opts[k].value === v) return opts[k].label; return v; }
    var free = opts.filter(function (o) { return sel.indexOf(o.value) < 0; });
    return h('fieldset', { ref: box, className: cx('zr-setup-group', p.cls) },
      h('legend', { className: 'zr-field-label' }, f.label),
      sel.length ? h('ul', { className: 'zr-setup-chips', 'aria-label': tpl(L.chosen, { label: f.label }) }, sel.map(function (v) {
        return h('li', { key: v, className: 'zr-setup-chip' }, h('span', null, name(v)),
          h('button', { type: 'button', className: 'zr-setup-chip-x', 'aria-label': tpl(L.removeFrom, { name: name(v), label: f.label }),
            onClick: function () { var s = box.current && box.current.querySelector('select'); if (s) s.focus(); p.track(f.onSave(sel.filter(function (x) { return x !== v; }))); } },
            h(Icon, { name: 'close', size: 12 })));
      })) : null,
      h(Field, { as: 'select', 'aria-label': tpl(L.addTo, { label: f.label }), options: [{ value: '', label: sel.length ? L.anotherPerson : L.person }].concat(free), value: '',
        hint: f.hint, error: f.error || undefined, onChange: function (e) { var v = e.target.value; if (v) p.track(f.onSave(sel.concat([v]))); } }));
  }
  /* una lista di righe (persone coinvolte, rischi, voci): la riga nuova è una bozza finché non si scrive la prima colonna, poi parte `onAdd`, una volta sola;
     ciò che si scrive mentre si aspetta l'id parte con `onChange` quando l'id arriva; la bozza sparisce quando la riga con quell'id è fra le `rows` */
  function SetupList(p) {
    var f = p.f, L = p.L, cols = f.columns || [], k0 = cols.length ? cols[0].key : '', rows = f.rows || [], gid = useId('stl');
    var dr = useRef([]), virt = useRef(null), seq = useRef(0), tk = useState(0), box = useRef(null), want = useRef(null), live = useRef(true), tmpOf = useRef({}), seen = useRef({}), seed = useRef({}), going = useRef({}), fa = useRef(null);
    useEffect(function () { live.current = true; return function () { live.current = false; }; }, []);
    function redraw() { if (live.current) tk[1](function (n) { return n + 1; }); }
    function draft() { seq.current += 1; return { tmp: gid + '-n' + seq.current, values: {}, sent: null, pending: false, id: null }; }
    var ids = {}; rows.forEach(function (r) { ids[r.id] = true; });
    dr.current = dr.current.filter(function (d) { return !(d.id != null && ids[d.id]); });
    var drafts = dr.current, shown = drafts.slice();
    if (!rows.length && !drafts.length) shown.push(virt.current || (virt.current = Object.assign(draft(), { virtual: true }))); /* una riga vuota di partenza: il primo campo è già lì */
    var full = f.max > 0 && rows.length + drafts.length >= f.max;
    function filled(d) { return Object.keys(d.values).some(function (k) { return d.values[k]; }); }
    var canAdd = !full && (rows.length || drafts.length) && !drafts.some(function (d) { return !d.id && !d.pending && !filled(d); });
    function send(d) {
      if (d.pending || d.id != null || !String(d.values[k0] || '').trim()) return;
      d.pending = true; d.sent = Object.assign({}, d.values);
      function got(id) {
        d.pending = false; d.id = id; tmpOf.current[id] = d.tmp; seed.current[id] = d.sent; /* la riga che arriva con quest'id resta il nodo della bozza: fuoco e testo non si perdono; ciò che è partito con onAdd è il punto da cui si confronta il valore di fuori (ciò che è partito dopo con onChange, se rifiutato, resta) */
        Object.keys(d.values).forEach(function (k) { if (d.values[k] !== d.sent[k]) p.track(f.onChange(id, k, d.values[k])); });
        redraw();
      }
      var r = f.onAdd(Object.assign({}, d.values)); p.track(r);
      if (isThen(r)) r.then(got, function () { d.pending = false; redraw(); }); else got(r);
    }
    function draftBlur(d, k, x) {
      if ((d.values[k] || '') === x) return;
      d.values[k] = x;
      if (d.virtual) { d.virtual = false; virt.current = null; dr.current.push(d); }
      if (d.id != null) p.track(f.onChange(d.id, k, x));
      else if (!d.pending) send(d);
      redraw();
    }
    function rowBlur(r, k, e) {
      var x = e.target.value.trim(), was = (r.values && r.values[k]) || '', q = fa.current; fa.current = null;
      if (q && q.el === e.target && e.target.value === q.at && was !== q.was) { e.target.value = was; return; } /* niente scritto, e il valore di fuori è cambiato col fuoco dentro: vale quello */
      if (k === k0 && !x) { e.target.value = was; return; } /* la prima colonna non si svuota: la riga si toglie con «Togli» */
      if (x !== was) p.track(f.onChange(r.id, k, x));
    }
    /* il valore di fuori di una riga salvata entra nella cella solo se la cella non ha il fuoco; non al passaggio da bozza a riga, che tiene ciò che è scritto */
    React.useLayoutEffect(function () {
      var b = box.current, now = {}; if (!b) return;
      rows.forEach(function (r) {
        var rk = tmpOf.current[r.id] || r.id, sd = seed.current[r.id]; delete seed.current[r.id];
        cols.forEach(function (c) {
          var v = (r.values && r.values[c.key]) || '', id = rk + '|' + c.key, was = seen.current[id], i;
          now[id] = v;
          if (was === undefined && sd) was = sd[c.key] || '';
          if (was === undefined || was === v) return;
          i = b.querySelector('[data-setup-row="' + esc(rk) + '"] [data-setup-cell="' + esc(c.key) + '"]');
          if (i && i !== document.activeElement && i.value !== v) i.value = v;
        });
      });
      seen.current = now;
    });
    /* il fuoco non si perde: dopo «Togli» va alla riga che prende il posto di quella tolta; se era l'ultima, ad «Aggiungi», e senza «Aggiungi» alla riga
       che ora è l'ultima; dopo «Aggiungi» al primo campo della riga nuova */
    React.useLayoutEffect(function () {
      var b = box.current, w = want.current, a = document.activeElement; if (!b || !w) return;
      if (w.tmp) { var i = b.querySelector('[data-setup-row="' + esc(w.tmp) + '"] input'); want.current = null; if (i) i.focus(); return; }
      if (a && a !== document.body && b.contains(a) && !a.closest('[data-setup-row="' + esc(w.gone) + '"]')) { want.current = null; return; }
      if (!a || a === document.body) {
        var li = b.querySelectorAll('.zr-setup-rows > li'), r = li[w.at], t = (r && r.querySelector('input')) || b.querySelector('.zr-setup-add button');
        if (!t && li.length) t = li[li.length - 1].querySelector('input'); want.current = null; if (t) t.focus();
      }
    });
    var lists = cols.filter(function (c) { return c.suggestions && c.suggestions.length; });
    function cell(c, val, blur, focus) {
      return h(Field, { key: c.key, className: 'zr-setup-cell', label: c.label, placeholder: c.placeholder, defaultValue: val || '', autoComplete: 'off',
        'data-setup-cell': c.key, list: c.suggestions && c.suggestions.length ? gid + '-' + c.key : undefined, onBlur: blur, onFocus: focus });
    }
    function at(r, k) { return function (e) { fa.current = { el: e.target, at: e.target.value, was: (r.values && r.values[k]) || '' }; }; }
    function esc(v) { v = String(v); return window.CSS && CSS.escape ? CSS.escape(v) : v.replace(/["\\]/g, '\\$&'); }
    var desc = f.error || f.hint ? gid + '-d' : undefined, mx = full && f.maxHint ? gid + '-m' : undefined; /* al tetto, la frase del modulo al posto di «Aggiungi», e descrive il campo (richiesta 532) */
    return h('fieldset', { ref: box, className: cx('zr-setup-group', 'zr-setup-list', f.error && 'is-error', p.cls), 'aria-describedby': [desc, mx].filter(Boolean).join(' ') || undefined },
      h('legend', { className: 'zr-field-label' }, f.label),
      f.hint && !f.error ? h('p', { id: desc, className: 'zr-field-msg' }, f.hint) : null,
      lists.map(function (c) { return h('datalist', { key: c.key, id: gid + '-' + c.key }, c.suggestions.map(function (s) { return h('option', { key: s, value: s }); })); }),
      /* righe e bozze in un elenco solo, così la bozza che diventa riga resta lo stesso nodo (la chiave della riga è quella della bozza) */
      h('ul', { className: 'zr-setup-rows', style: { '--zr-setup-cols': cols.length } },
        rows.map(function (r, n) {
          var nm = (r.values && r.values[k0]) || '', rk = tmpOf.current[r.id] || r.id;
          return h('li', { key: rk, className: 'zr-setup-row', 'data-setup-row': rk },
            cols.map(function (c) { return cell(c, (r.values && r.values[c.key]) || '', function (e) { rowBlur(r, c.key, e); }, at(r, c.key)); }),
            h(Button, { variant: 'ghost', size: 'sm', icon: 'trash', 'aria-label': tpl(L.removeRow, { name: nm }), onClick: function () {
              if (going.current[r.id]) return; /* una volta sola mentre si aspetta */
              var w = want.current = { gone: rk, at: n }, x = p.track(f.onRemove(r.id));
              if (isThen(x)) { going.current[r.id] = true; x.then(function () { delete going.current[r.id]; }, function () { delete going.current[r.id]; if (want.current === w) want.current = null; }); }
            } }, L.remove),
            r.error ? h('p', { className: 'zr-field-msg is-error zr-setup-row-msg', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), r.error) : null);
        }).concat(shown.map(function (d, n) {
          return h('li', { key: d.tmp, className: 'zr-setup-row is-new', 'data-setup-row': d.tmp },
            cols.map(function (c) { return cell(c, d.values[c.key], function (e) { draftBlur(d, c.key, e.target.value.trim()); }); }),
            d.virtual || d.pending || d.id != null ? h('span', { className: 'zr-setup-row-gap', 'aria-hidden': true }) : h(Button, { variant: 'ghost', size: 'sm', icon: 'close', 'aria-label': L.removeEmpty,
              onClick: function () { want.current = { gone: d.tmp, at: rows.length + n }; dr.current = dr.current.filter(function (x) { return x !== d; }); redraw(); } }, L.remove));
        }))),
      canAdd ? h('div', { className: 'zr-setup-add' }, h(Button, { variant: 'secondary', size: 'sm', icon: 'plus',
        onClick: function () { var d = draft(); dr.current.push(d); want.current = { tmp: d.tmp }; redraw(); } }, f.addLabel || L.add)) : null,
      mx ? h('p', { id: mx, className: 'zr-field-msg zr-setup-max' }, f.maxHint) : null,
      f.error ? h('p', { id: desc, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), f.error) : null);
  }
  /* un campo che disegna chi usa la procedura: etichetta, aiuto ed errore li mette il componente, il controllo col fuoco porta `id` */
  function SetupCustom(p) {
    var f = p.f, id = useId('stc'), d = f.error || f.hint ? id + '-d' : undefined;
    return h('div', { className: cx('zr-field', f.error && 'is-error', p.cls) },
      h('label', { id: id + '-l', htmlFor: id, className: 'zr-field-label' }, f.label),
      f.render({ id: id, labelId: id + '-l', describedBy: d, invalid: !!f.error, save: function (r) { return p.track(r); } }),
      f.error ? h('p', { id: d, className: 'zr-field-msg is-error', role: 'alert' }, h(Icon, { name: 'alert', size: 14 }), f.error)
        : f.hint ? h('p', { id: d, className: 'zr-field-msg' }, f.hint) : null);
  }
  /* la data: il campo mostra la data scritta, che segue value quando cambia e resta se il salvataggio è rifiutato */
  function SetupDate(p) {
    var f = p.f, own = f.value || '', ds = useState(own), cur = useRef(own), sent = useRef(null);
    useEffect(function () { ds[1](own); cur.current = own; sent.current = null; }, [own]);
    function save(d) {
      sent.current = d; var r = p.track(f.onSave(d));
      if (isThen(r)) r.then(null, function () { if (sent.current === d) sent.current = null; });
    }
    /* dopo un rifiuto la data scritta resta, e uscendo dal campo si riprova (il DateField avvisa solo quando la data cambia) */
    return h('div', { className: cx('zr-setup-date', p.cls), onBlur: function (e) {
        if (e.target.tagName !== 'INPUT' && e.relatedTarget && e.currentTarget.contains(e.relatedTarget)) return; /* dal campo di testo sempre, dal calendario quando il fuoco esce */
        if (cur.current !== own && sent.current !== cur.current) save(cur.current);
      } },
      h(DateField, { label: f.label, hint: f.hint, error: f.error || undefined, value: ds[0], min: f.min, max: f.max, onChange: function (d) { d = d || ''; ds[1](d); cur.current = d; save(d); } }));
  }
  function SetupFieldView(p) {
    var f = p.f, q = Object.assign({}, p, { cls: cx('zr-setup-f', f.half && 'is-half') });
    if (f.kind === 'date') return h(SetupDate, q);
    if (f.kind === 'choice') return h(Field, { className: q.cls, as: 'select', label: f.label, hint: f.hint, error: f.error || undefined,
      options: [{ value: '', label: f.emptyLabel || p.L.choose }].concat(f.options || []), value: f.value || '', onChange: function (e) { p.track(f.onSave(e.target.value)); } });
    if (f.kind === 'richtext') return h(SetupRich, q);
    if (f.kind === 'people') return h(SetupPeople, q);
    if (f.kind === 'list') return h(SetupList, q);
    if (f.kind === 'custom') return h(SetupCustom, q);
    return h(SetupText, q);
  }
  /* l'area accanto al passo (aside) resta in vista quando il componente è largo più di 820 px, la stessa soglia del CSS (@container 820px);
     sotto si apre da «Anteprima» (richiesta 404). Si misura il componente e non la finestra: col menu dell'app aperto, fra 1024 e ~1130 px di
     finestra, il CSS mette già l'area sotto il passo (R5 della revisione del lotto 0554). Prima della misura, e senza ResizeObserver, la finestra da 1024 px */
  var SETUP_WIDE = '(min-width: 1024px)', SETUP_WIDE_PX = 820, SETUP_NARROW = '(max-width: 559.98px)';
  /* richiesta 625: sotto i 560 px la frase che dice perché Avanti aspetta esce dal piede e sta nel passo, sopra la barra */
  function useSetupNarrow() {
    var ns = useState(function () { return typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(SETUP_NARROW).matches : false; });
    useEffect(function () {
      var m = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(SETUP_NARROW) : null; if (!m) return undefined;
      function f() { ns[1](m.matches); } f();
      if (m.addEventListener) m.addEventListener('change', f); else m.addListener(f);
      return function () { if (m.removeEventListener) m.removeEventListener('change', f); else m.removeListener(f); };
    }, []);
    return ns[0];
  }
  function useSetupWide(root) {
    var ws = useState(function () { return typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(SETUP_WIDE).matches : true; });
    useEffect(function () {
      var el = root.current, raf = 0;
      if (el && typeof ResizeObserver !== 'undefined') {
        /* lo stato nel fotogramma dopo: un setState dentro il ResizeObserver dà «ResizeObserver loop» con ReactDOM.render */
        var ro = new ResizeObserver(function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { ws[1](el.getBoundingClientRect().width > SETUP_WIDE_PX); }); });
        ws[1](el.getBoundingClientRect().width > SETUP_WIDE_PX); ro.observe(el);
        return function () { cancelAnimationFrame(raf); ro.disconnect(); };
      }
      var m = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(SETUP_WIDE) : null; if (!m) return;
      function f() { ws[1](m.matches); } f();
      if (m.addEventListener) m.addEventListener('change', f); else m.addListener(f);
      return function () { if (m.removeEventListener) m.removeEventListener('change', f); else m.removeListener(f); };
    }, []);
    return ws[0];
  }
  /* il primo campo in errore del passo: dopo un onNext che rifiuta il fuoco va lì */
  var SETUP_BAD = '[aria-invalid="true"], .is-error input, .is-error select, .is-error textarea, .is-error [tabindex]:not(.zr-rte-btn)';
  function SetupFlow(p) {
    var L = useCompLabels(SETUP_TEXTS, p.labels), steps = p.steps || [], noSum = !!p.noSummary && steps.length > 0, N = steps.length + (noSum ? 0 : 1);
    var i = Math.max(0, Math.min(N - 1, p.step | 0)), last = !noSum && i === N - 1, st = last ? null : steps[i];
    var sv = useSetupSave(i), track = sv[1], tid = useId('setup'), title = useRef(null), form = useRef(null), first = useRef(true), root = useRef(null), aside = useRef(null);
    var wide = useSetupWide(root), narrow = useSetupNarrow(), pv = useState(false), nb = useState(false), tk = useState(0), wantBad = useRef(false), wantGo = useRef(false), wantAside = useRef(false), live = useRef(true), cur = useRef(i);
    cur.current = i;
    useEffect(function () { live.current = true; return function () { live.current = false; }; }, []);
    /* richiesta 673: con autoFocus il fuoco va al titolo del passo anche al montaggio (la procedura che prende il posto della SetupCard dopo un clic) */
    useEffect(function () { if (first.current) { first.current = false; if (!p.autoFocus) return; } wantBad.current = false; if (title.current) title.current.focus(); }, [i]);
    /* richiesta 411: un passo che esegue un'operazione (operation.state) e il Rapporto finale (report) */
    var op = st && st.operation ? st.operation : null, ost = op ? op.state || 'idle' : null, running = ost === 'running', report = !!(st && st.report);
    var seq = !!p.sequential, hasAside = p.aside != null && p.aside !== false;
    /* la barra fissa dipende dalla procedura, non dal passo aperto (R13); la regione dell'esito c'è se un passo ha un'operazione */
    var anyOp = steps.some(function (s) { return !!(s && (s.operation || s.report)); }), hasOp = steps.some(function (s) { return !!(s && s.operation); });
    /* un passo è superato se è compilato; uno con un'operazione solo se l'operazione è riuscita, o riuscita con errori (R4; R1 della v5.44.0) */
    function passed(s) { var o = s.operation; return o ? o.state === 'ok' || o.state === 'partial' : !!s.done; }
    function nameOf(j) { return tpl(L.locked, { step: steps[j].short || steps[j].title }); }
    /* con sequential un passo si apre se quelli prima sono superati o saltabili: rende l'indice del primo che ferma, o -1. Un passo con
       un'operazione non riuscita (o non fatta) ferma i successivi anche senza sequential, e anche se saltabile (R1 della v5.44.0) */
    function stopAt(k) { for (var j = 0; j < k && j < steps.length; j++) { var t = steps[j]; if (t.operation ? !passed(t) : seq && !passed(t) && !t.skippable) return j; } return -1; }
    function lockOf(k) {
      if (k === i) return null;
      /* durante l'operazione, e mentre onNext non ha risposto (R8), gli altri passi sono chiusi */
      if (running || nb[0]) return L.runningLocked;
      if (report) return L.reportLocked;
      /* il Rapporto si apre solo dopo il passo che lo precede, anche senza sequential (R10) */
      if (steps[k] && steps[k].report && k > 0 && !passed(steps[k - 1])) return nameOf(k - 1);
      var j = stopAt(k); return j < 0 ? null : nameOf(j);
    }
    /* «Avanti»: un passo con un'operazione solo dopo l'esito (riuscito, o riuscito con errori); con sequential solo se compilato o saltabile; il Rapporto mai */
    var block = op ? (ost === 'ok' || ost === 'partial' ? null : L.nextWait) : seq && st && !report && !st.done && !st.skippable ? L.nextBlocked : null;
    /* chiudere la pagina durante l'operazione chiede conferma */
    useEffect(function () {
      if (!running || typeof window === 'undefined') return;
      function bu(e) { e.preventDefault(); e.returnValue = ''; return ''; }
      window.addEventListener('beforeunload', bu); return function () { window.removeEventListener('beforeunload', bu); };
    }, [running]);
    useEffect(function () { if (wide && pv[0]) { wantAside.current = true; pv[1](false); } }, [wide]);
    /* allargando con «Anteprima» aperta il dialogo si chiude e il fuoco va all'area, che ora sta accanto al passo (R12) */
    useEffect(function () { if (wantAside.current && !pv[0] && aside.current) { wantAside.current = false; aside.current.focus(); } });
    React.useLayoutEffect(function () {
      var fm = form.current; if (!fm) return;
      if (wantBad.current) { var b = fm.querySelector(SETUP_BAD); if (b) { wantBad.current = false; b.focus(); } }
      /* dopo «Riprova» il comando sparisce: il fuoco va ad «Avanti», che resta (R15) */
      if (wantGo.current) { wantGo.current = false; var a = document.activeElement; if (!a || a === document.body || !fm.contains(a)) { var g = fm.querySelector('button[type="submit"]'); if (g) g.focus(); } }
    });
    /* il campo che ha il fuoco si salva prima di cambiare passo (Invio non passa dal blur); DateField e TimeField confermano da sé con Invio,
       e un blur dopo il loro invio rileggerebbe il testo di prima */
    var SETUP_FIELD = 'input, select, textarea, [contenteditable="true"]';
    function fieldIn() { var a = document.activeElement, fm = form.current; return a && fm && fm.contains(a) && a.matches && a.matches(SETUP_FIELD) && !a.closest('.zr-datefield, .zr-timefield') ? a : null; }
    /* solo un campo: «Avanti» e gli altri comandi tengono il fuoco (R7) */
    function blurIn() { var a = fieldIn(); if (a) a.blur(); }
    /* Invio in un campo con «Avanti» spento (il submit implicito passa dal clic di «Avanti», che lo ferma): il campo si salva lo stesso, blur e il
       fuoco torna, così il passo può diventare compilato (R3) */
    function saveField() { var a = fieldIn(); if (a) { a.blur(); a.focus(); } }
    function go(n) { n = Math.max(0, Math.min(N - 1, n)); if (lockOf(n)) return; blurIn(); if (p.onStepChange) p.onStepChange(n); }
    function finish() { blurIn(); if (report) { if (p.onDone) p.onDone(); else if (p.onCreate) p.onCreate(); return; } if (p.onCreate) p.onCreate(); }
    function bad() { wantBad.current = true; tk[1](function (n) { return n + 1; }); }
    function next() {
      if (block) { saveField(); return; }
      if (nb[0]) return;
      var end = last || i === N - 1 || report;
      function on() { if (end) finish(); else go(i + 1); }
      if (last || report || !p.onNext) { on(); return; }
      /* il campo si salva e riprende il fuoco: se onNext rifiuta senza un campo in errore il fuoco resta lì, non sul body (R3 della v5.44.0) */
      saveField();
      var r = p.onNext(i);
      if (!isThen(r)) { if (r === false) bad(); else on(); return; }
      nb[1](true); var at = i;
      /* un esito che arriva quando il passo è già cambiato non sposta niente (R8) */
      r.then(function (ok) { if (!live.current) return; nb[1](false); if (cur.current !== at) return; if (ok === false) bad(); else on(); },
        function () { if (!live.current) return; nb[1](false); if (cur.current !== at) return; bad(); });
    }
    /* sotto i 560 px, con la barra fissa, il riquadro del passo arriva al fondo della finestra anche con un campo solo: la barra sta sempre lì, non a metà
       pagina (richiesta 586). Il margine sotto il riquadro si toglie solo se dopo la procedura la pagina non ha altro */
    var scritto = useState(-1); /* il passo in cui c'è del testo scritto e non ancora salvato: il pulsante dice già «Avanti» */
    var bar = seq || hasAside || noSum || anyOp, inStep = !!block && bar && narrow;
    /* richiesta 634: sotto i 560 px anche lo stato («✓ Salvato», la frase dell'autosalvataggio) sta nel passo, sopra la barra: la barra resta su una riga */
    var stStep = bar && narrow && !op && !report, status = sv[0] ? [h(Icon, { key: 'i', name: 'check', size: 14 }), L.saved] : L.autosave;
    React.useLayoutEffect(function () {
      var fm = form.current, box = root.current, win = fm && fm.ownerDocument.defaultView; if (!bar || !box || !win || !win.ResizeObserver) return undefined;
      var doc = fm.ownerDocument, raf = 0, sc = fm.parentElement;
      while (sc && sc !== doc.body && sc !== doc.documentElement && !/auto|scroll/.test(win.getComputedStyle(sc).overflowY)) sc = sc.parentElement;
      var page = !sc || sc === doc.body || sc === doc.documentElement;
      function via() { fm.style.removeProperty('min-height'); fm.style.removeProperty('margin-bottom'); var f = fm.querySelector('.zr-setup-foot'); if (f) f.style.removeProperty('bottom'); }
      function misura() {
        var foot = fm.querySelector('.zr-setup-foot'); if (!foot) return;
        piedeInFlusso(foot, page ? win.innerHeight : sc.clientHeight); /* pulsanti su più righe o meno di 500 px: il piede scorre col passo (richiesta 623) */
        if (win.getComputedStyle(foot).position !== 'sticky') { via(); return; }
        var alto = fm.getBoundingClientRect().top + (page ? win.scrollY : sc.scrollTop - sc.getBoundingClientRect().top - sc.clientTop), sotto = 0;
        for (var e = fm; e && e !== sc && e !== doc.documentElement; e = e.parentElement) {
          for (var n = e.nextElementSibling; n; n = n.nextElementSibling) { var r = n.getBoundingClientRect(); if (r.height > 1 && !/absolute|fixed/.test(win.getComputedStyle(n).position)) { sotto = 0; e = null; break; } }
          if (!e) break;
          var cs = win.getComputedStyle(e); if (e !== fm) sotto += (parseFloat(cs.paddingBottom) || 0) + (parseFloat(cs.borderBottomWidth) || 0) + (parseFloat(cs.marginBottom) || 0);
          if (e === doc.body) break;
        }
        /* richiesta 634: il riquadro arriva fino al fondo del contenitore che scorre, dentro il suo padding; la barra fissa si ferma al bordo del contenuto,
           cioè sopra il padding: con bottom = −padding sta a filo del fondo, come il riquadro, e non copre la fine del passo (voce #5678) */
        var pb = !page && e ? parseFloat(win.getComputedStyle(sc).paddingBottom) || 0 : 0; sotto += pb;
        if (pb) foot.style.bottom = -pb + 'px'; else foot.style.removeProperty('bottom');
        fm.style.minHeight = 'calc(' + (page ? '100dvh' : sc.clientHeight + 'px') + ' - ' + Math.round(alto * 100) / 100 + 'px)';
        fm.style.marginBottom = sotto ? -sotto + 'px' : '';
      }
      misura();
      function poi() { win.cancelAnimationFrame(raf); raf = win.requestAnimationFrame(misura); }
      var ro = new win.ResizeObserver(poi); win.addEventListener('resize', poi);
      ro.observe(box); if (box.firstElementChild) ro.observe(box.firstElementChild); if (!page) ro.observe(sc); if (page) ro.observe(doc.documentElement);
      var piede = fm.querySelector('.zr-setup-foot'); if (piede) ro.observe(piede); /* un'etichetta del piede che va a capo rimisura anche se il passo non cambia (revisione del lotto 0664, R4) */
      return function () { ro.disconnect(); win.removeEventListener('resize', poi); win.cancelAnimationFrame(raf); via(); };
    }, [bar, i]);
    /* Firefox non conta scroll-margin per un campo che si vede già in parte: se il campo col fuoco resta sotto la barra fissa, scorre sopra (richiesta 586) */
    function scopri(el) {
      var fm = form.current, foot = fm && fm.querySelector('.zr-setup-foot'), win = fm && fm.ownerDocument.defaultView;
      if (!bar || !foot || !win || foot.contains(el) || win.getComputedStyle(foot).position !== 'sticky') return;
      win.requestAnimationFrame(function () {
        if (fm.ownerDocument.activeElement !== el) return;
        var d = el.getBoundingClientRect().bottom + 8 - foot.getBoundingClientRect().top; if (d <= 8) return;
        for (var s = fm.parentElement; s && s !== fm.ownerDocument.body; s = s.parentElement) if (/auto|scroll/.test(win.getComputedStyle(s).overflowY)) { s.scrollTop += d; return; }
        win.scrollBy(0, d);
      });
    }
    var missing = []; steps.forEach(function (s, k) { if (!s.done) missing.push(k); });
    var done = steps.length - missing.length, prog = tpl(L.progress, { done: done, total: steps.length });
    function stepButton(k, label, isDone) {
      var lk = lockOf(k);
      return h('button', { type: 'button', 'aria-current': k === i ? 'step' : undefined, 'aria-disabled': lk ? true : undefined, className: lk ? 'is-locked' : undefined,
          onClick: function () { go(k); } },
        h('span', { className: 'zr-setup-num', 'aria-hidden': true }, isDone ? h(Icon, { name: 'check', size: 14 }) : k + 1),
        h('span', { className: 'zr-setup-name' }, label), isDone ? h('span', { className: 'zr-visually-hidden' }, L.stepDone) : null,
        lk ? h('span', { className: 'zr-visually-hidden' }, lk) : null);
    }
    var why = last ? (p.summaryText || L.summaryText) : st.why, bid = tid + '-b', asideName = p.asideLabel || L.preview;
    var opNote = null;
    if (op && ost !== 'idle') {
      var tone = running ? '' : ost === 'ok' ? 'is-ok' : ost === 'partial' ? 'is-warn' : 'is-error';
      var ico = running ? 'clock' : ost === 'ok' ? 'checkCircle' : ost === 'partial' ? 'warning' : 'alert';
      var msg = op.message || (running ? L.running : ost === 'ok' ? L.opOk : ost === 'partial' ? L.opPartial : op.onRetry ? L.opFailedRetry : L.opFailed);
      opNote = h('p', { className: cx('zr-setup-note', 'zr-setup-op-note', tone) }, h(Icon, { name: ico, size: 16 }), h('span', null, msg));
    }
    var skipBtn = running || report ? null : h(Button, { variant: 'secondary', 'aria-label': L.skipName, disabled: nb[0] || undefined, onClick: function () { blurIn(); if (p.onSkip) p.onSkip(); } }, L.skip);
    var retry = ost === 'failed' && op.onRetry ? h(Button, { variant: 'secondary', icon: 'refresh', onClick: function () { wantGo.current = true; op.onRetry(); } }, L.retry) : null;
    var primary = report ? L.done : last || (noSum && i === N - 1) ? (p.createLabel || L.create) : seq && st.skippable && !st.done && !op && scritto[0] !== i ? L.skipStep : L.next; /* con sequential, un passo saltabile ancora vuoto: il pulsante dice cosa fa (richiesta 586) */
    var goBtn = h(Button, { type: 'submit', busy: nb[0] || undefined, 'aria-disabled': block ? true : undefined, 'aria-describedby': block ? bid : undefined,
      className: block ? 'is-blocked' : undefined, onClick: block ? function (e) { e.preventDefault(); saveField(); } : undefined }, primary);
    return h('div', { ref: root, className: cx('zr-setup', bar && 'has-bar', p.className) },
      h('div', { className: 'zr-setup-head' }, h('div', { className: 'zr-setup-head-l' }, p.head),
        hasAside && !wide ? h('div', { className: 'zr-setup-head-r' }, h(Button, { variant: 'secondary', icon: 'eye', 'aria-haspopup': 'dialog', onClick: function () { pv[1](true); } }, asideName), skipBtn) : skipBtn),
      h('div', { className: cx('zr-setup-wrap', hasAside && wide && 'has-aside') },
        h('nav', { className: 'zr-setup-rail', 'aria-label': p.title },
          h('p', { className: 'zr-setup-rail-t' }, p.title),
          h(Progress, { value: done, max: steps.length || 1, tone: 'pine', 'aria-label': prog }),
          p.noProgressText ? null : h('p', { className: 'zr-setup-rail-n', 'aria-hidden': true }, prog), /* il nome della barra resta (richiesta 567) */
          h('ol', { className: 'zr-setup-steps' },
            steps.map(function (s, k) { return h('li', { key: s.id, className: cx(k === i && 'is-current', s.done && 'is-done') }, stepButton(k, s.short || s.title, s.done)); })
              .concat(noSum ? [] : [h('li', { key: '_summary', className: cx(last && 'is-current') }, stepButton(N - 1, L.summary, false))]))),
        /* niente aria-busy: tratterrebbe l'annuncio dell'esito (R1). Il fuoco o una lettera dopo un onNext che rifiuta tolgono la richiesta di portare il fuoco all'errore (R7) */
        h('form', { ref: form, className: cx('zr-setup-form', inStep && 'has-step-block', stStep && 'has-step-status'), noValidate: true, 'aria-labelledby': tid,
          onFocus: function (e) { wantBad.current = false; scopri(e.target); }, onInput: function (e) { wantBad.current = false; scritto[1]((e.target.isContentEditable ? e.target.textContent.trim() : e.target.value) ? i : -1); },
          onSubmit: function (e) { e.preventDefault(); next(); } },
          h('div', { className: 'zr-setup-form-h' },
            h('p', { className: 'zr-setup-n' }, tpl(L.stepOf, { n: i + 1, total: N })),
            h('h2', { id: tid, tabIndex: -1, ref: title }, last ? (p.summaryTitle || L.summaryTitle) : st.title),
            why ? h('p', { className: 'zr-setup-why' }, why) : null),
          /* l'esito dell'operazione si annuncia (role=status, aria-live polite): la regione c'è dall'apertura della procedura, senza key, e il testo
             cambia dentro; vuota è nascosta alla vista ma resta nell'albero (R1). Sta sotto il titolo: gli errori sono «qui sotto», nei campi (R11) */
          hasOp ? h('div', { className: 'zr-setup-op', role: 'status' }, opNote) : null,
          last ? h('div', { key: 'sum', className: 'zr-setup-fields is-summary' },
            h('dl', { className: 'zr-setup-sum' }, (p.summary || []).map(function (r, k) {
              var lk = lockOf(r.step);
              return h('div', { key: r.step + '-' + k, className: cx(r.empty && 'is-empty') }, h('dt', null, r.label),
                h('dd', null, r.empty ? h('span', { className: 'zr-setup-empty' }, h(Icon, { name: 'clock', size: 14 }), L.empty) : h('span', { className: 'zr-setup-val' }, r.value),
                  h(Button, { variant: 'ghost', size: 'sm', 'aria-disabled': lk ? true : undefined, className: lk ? 'is-locked' : undefined,
                    'aria-label': tpl(r.empty ? L.fillName : L.changeName, { label: r.label }) + (lk || ''), onClick: function () { go(r.step); } }, r.empty ? L.fill : L.change)));
            })),
            missing.length ? h('p', { className: 'zr-setup-note' }, h(Icon, { name: 'info', size: 16 }),
              h('span', null, tpl(missing.length === 1 ? L.missingOne : L.missingMany, { n: missing.length, steps: missing.map(function (k) { return steps[k].short || steps[k].title; }).join(', ') })))
              : h('p', { className: 'zr-setup-note is-ok' }, h(Icon, { name: 'checkCircle', size: 16 }), h('span', null, L.allDone)))
            : h('div', { key: 'f' + i, className: 'zr-setup-fields' }, (st.fields || []).map(function (f) { return h(SetupFieldView, { key: f.key, f: f, L: L, track: track }); })),
          /* richiesta 625: stesso id, stesso testo; Avanti la cita con aria-describedby come nel piede */
          inStep ? h('p', { id: bid, className: 'zr-setup-block is-step' }, block) : null,
          stStep ? h('p', { className: 'zr-setup-status is-step', role: 'status' }, status) : null,
          h('div', { className: 'zr-setup-foot' },
            running ? (op.onCancel ? h(Button, { variant: 'secondary', onClick: function () { op.onCancel(); } }, L.cancel) : h('span', { className: 'zr-setup-gap', 'aria-hidden': true }))
              : report ? h('span', { className: 'zr-setup-gap', 'aria-hidden': true })
              : h(Button, { variant: 'ghost', icon: 'chevronLeft', disabled: i === 0 || nb[0], onClick: function () { go(i - 1); } }, L.back),
            op || report || stStep ? h('span', { className: 'zr-setup-gap', 'aria-hidden': true }) : h('span', { className: 'zr-setup-status', role: 'status' }, status),
            /* con la barra «Avanti» sta sempre nello stesso contenitore: quando si spegne o si accende non viene ricreato e non perde il fuoco (R2) */
            block || retry || bar ? h('div', { className: 'zr-setup-go' }, block && !inStep ? h('span', { id: bid, className: 'zr-setup-block' }, block) : null, retry, goBtn) : goBtn)),
        hasAside && wide ? h('aside', { ref: aside, tabIndex: -1, className: 'zr-setup-aside', 'aria-label': asideName }, p.aside) : null),
      hasAside && !wide ? h(Dialog, { open: pv[0], title: asideName, size: 'lg', onClose: function () { pv[1](false); } }, p.aside) : null);
  }
  function SetupCard(p) {
    var L = useCompLabels(SETUP_TEXTS, p.labels), id = useId('stcard'), steps = p.steps || [], miss = [], box = useRef(null);
    /* richiesta 673: con autoFocus al montaggio il fuoco va al pulsante (la carta che torna al posto della SetupFlow chiusa o saltata).
       Il pulsante si cerca nella sezione: con React 18 il Button non riceve il ref */
    useEffect(function () { var b = p.autoFocus && box.current && box.current.querySelector(':scope > .zr-btn'); if (b) b.focus(); }, []);
    steps.forEach(function (s, k) { if (!s.done) miss.push(k); });
    if (!miss.length) return null; /* tutto compilato: la carta sparisce */
    var done = steps.length - miss.length, s0 = steps[miss[0]], more = miss.length - 1, lvl = p.headingLevel >= 2 && p.headingLevel <= 4 ? p.headingLevel : 3;
    var next = L.cardNext.split('{step}');
    return h('section', { ref: box, className: cx('zr-setupcard', p.className), 'aria-labelledby': id },
      h('span', { className: 'zr-setupcard-icon', 'aria-hidden': true }, h(Icon, { name: 'target', size: 20 })),
      h('div', { className: 'zr-setupcard-text' },
        h('h' + lvl, { id: id }, p.title || L.cardTitle, ' · ', h('span', { className: 'zr-setupcard-n' }, tpl(L.cardCount, { done: done, total: steps.length }))),
        h('p', null, next[0], h('b', null, s0.short || s0.title), next[1] || '', more ? ' ' + (more === 1 ? L.cardThenOne : tpl(L.cardThenMany, { n: more })) : ''),
        h(Progress, { value: done, max: steps.length, tone: 'pine', 'aria-label': tpl(L.progress, { done: done, total: steps.length }) })),
      /* richiesta 632: con href il pulsante è un link vero alla pagina del passo (si apre anche in un'altra scheda); onOpen, se c'è, riceve anche l'evento */
      p.href ? h('a', { className: 'zr-btn zr-btn-primary zr-btn-md', href: typeof p.href === 'function' ? p.href(miss[0]) : p.href,
        onClick: p.onOpen ? function (e) { p.onOpen(miss[0], e); } : undefined }, h('span', null, done ? L.resume : L.start))
        : h(Button, { onClick: function () { if (p.onOpen) p.onOpen(miss[0]); } }, done ? L.resume : L.start));
  }

  /* richiesta 631 (voce #5745 di zr-core): i passi di un percorso con una pagina per tappa, dalle tappe del mockup di AI Board (v74-v76).
     Ogni passo con href è un link; quello di adesso ha aria-current="step"; lo stato (fatto, adesso, dopo) è scritto, non solo il colore.
     Sotto i 720 px si vede una riga «Passo N di M · nome» e l'elenco resta per chi legge con lo schermo; col fuoco dentro torna visibile. */
  var STEPNAV_LABELS = { label: 'Passi', stepOf: 'Passo {n} di {total}', allDone: 'Tutti i passi sono fatti', done: ' (fatto)', current: ' (il passo di adesso)', next: ' (dopo)' };
  var STEPNAV_TEXTS = { it: STEPNAV_LABELS,
    en: { label: 'Steps', stepOf: 'Step {n} of {total}', allDone: 'All the steps are done', done: ' (done)', current: ' (current step)', next: ' (to do)' },
    es: { label: 'Pasos', stepOf: 'Paso {n} de {total}', allDone: 'Todos los pasos están hechos', done: ' (hecho)', current: ' (el paso actual)', next: ' (después)' } };
  function StepNav(p) {
    var L = useCompLabels(STEPNAV_TEXTS, p.labels, 'StepNav'), steps = p.steps || [], cur = typeof p.current === 'number' && p.current >= 0 && p.current < steps.length ? p.current : -1;
    var st = steps.map(function (s, k) { return k === cur ? 'current' : (s.done != null ? s.done : cur >= 0 ? k < cur : false) ? 'done' : 'next'; });
    var all = steps.length > 0 && st.every(function (x) { return x === 'done'; });
    return h('nav', { className: cx('zr-stepnav', p.className), 'aria-label': p.label || L.label },
      h('p', { className: 'zr-stepnav-sum', 'aria-hidden': true }, all ? h('b', null, L.allDone)
        : cur >= 0 ? [h('b', { key: 'n' }, tpl(L.stepOf, { n: cur + 1, total: steps.length })), ' · ' + (steps[cur].short || steps[cur].title)] : null),
      h('ol', { className: 'zr-stepnav-list' }, steps.map(function (s, k) {
        var x = st[k], inner = [
          h('span', { key: 'n', className: 'zr-stepnav-n', 'aria-hidden': true }, x === 'done' ? h(Icon, { name: 'check', size: 14 }) : k + 1),
          h('span', { key: 't', className: 'zr-stepnav-t' }, h('b', null, s.title), s.text ? h('small', null, s.text) : null),
          h('span', { key: 's', className: 'zr-visually-hidden' }, L[x])];
        return h('li', { key: s.id != null ? s.id : k, className: 'zr-stepnav-item is-' + x },
          s.href ? h('a', { className: 'zr-stepnav-link', href: s.href, 'aria-current': x === 'current' ? 'step' : undefined,
            onClick: p.onNavigate ? function (e) { p.onNavigate(k, e); } : undefined }, inner)
            : h('span', { className: 'zr-stepnav-link', 'aria-current': x === 'current' ? 'step' : undefined }, inner));
      })));
  }

  /* richiesta 655 (voce #5973 di zr-core, paginazione unica di Luciano del 29/12): il Pager, il piè unico sotto una lista. Pagine dal server (total)
     o oltre il tetto (totalAtLeast): si sfogliano le prime 10.000. Totale fino a 25: niente piè, se non c'è un totalAtLeast più grande (richiesta 662); fino alla dimensione scelta: intervallo e selettore;
     oltre: «‹ Precedente 1 … 5 [6] 7 … 12 Successiva ›», al più 7 posizioni, «…» è testo. Sotto i 720 px «Pagina n di N» al posto dei numeri, sotto
     i 640 le sole frecce (696). Spenti con aria-disabled, mai disabled: il fuoco non si perde. La regione viva c'è da prima e parla solo dopo un cambio */
  var PAGER_CAP = 10000;
  var PAGER_LABELS = { range: '{from}–{to} di {total}', rangeCap: '{from}–{to} di 10.000+', rangeSpoken: 'Da {from} a {to}, {total} in tutto', rangeCapSpoken: 'Da {from} a {to}, oltre 10.000 in tutto',
    nav: 'Pagine: {list}', prev: 'Precedente', next: 'Successiva', prevLabel: 'Pagina precedente', nextLabel: 'Pagina successiva', pageLabel: 'Pagina {n}', pageOnly: 'Pagina {n}', pageOf: 'Pagina {n} di {tot}',
    pageSize: 'Righe per pagina', pageSizeCards: 'Elementi per pagina', pageSizeColumn: 'Schede per colonna',
    announce: 'Pagina {n} di {tot}: da {from} a {to}, {total} in tutto', announceCap: 'Pagina {n}: da {from} a {to}, oltre 10.000 in tutto',
    cap: 'Puoi sfogliare i primi 10.000 elementi. Per trovare gli altri, usa la ricerca o i filtri.',
    rangeAtLeast: '{from}–{to} di {total}+', rangeAtLeastSpoken: 'Da {from} a {to}, almeno {total} in tutto', announceAtLeast: 'Pagina {n}: da {from} a {to}, almeno {total} in tutto',
    capAtLeast: 'Puoi sfogliare i primi {max} elementi. Per trovare gli altri, usa la ricerca o i filtri.' };
  var PAGER_TEXTS = { it: PAGER_LABELS,
    en: { range: '{from}–{to} of {total}', rangeCap: '{from}–{to} of 10,000+', rangeSpoken: '{from} to {to} of {total}', rangeCapSpoken: '{from} to {to} of more than 10,000',
      nav: 'Pages: {list}', prev: 'Previous', next: 'Next', prevLabel: 'Previous page', nextLabel: 'Next page', pageLabel: 'Page {n}', pageOnly: 'Page {n}', pageOf: 'Page {n} of {tot}',
      pageSize: 'Rows per page', pageSizeCards: 'Items per page', pageSizeColumn: 'Cards per column',
      announce: 'Page {n} of {tot}: {from} to {to} of {total}', announceCap: 'Page {n}: {from} to {to} of more than 10,000',
      cap: 'You can browse the first 10,000 items. To find the others, use search or filters.',
      rangeAtLeast: '{from}–{to} of {total}+', rangeAtLeastSpoken: '{from} to {to} of at least {total}', announceAtLeast: 'Page {n}: {from} to {to} of at least {total}',
      capAtLeast: 'You can browse the first {max} items. To find the others, use search or filters.' },
    es: { range: '{from}–{to} de {total}', rangeCap: '{from}–{to} de 10.000+', rangeSpoken: 'De {from} a {to}, {total} en total', rangeCapSpoken: 'De {from} a {to}, más de 10.000 en total',
      nav: 'Páginas: {list}', prev: 'Anterior', next: 'Siguiente', prevLabel: 'Página anterior', nextLabel: 'Página siguiente', pageLabel: 'Página {n}', pageOnly: 'Página {n}', pageOf: 'Página {n} de {tot}',
      pageSize: 'Filas por página', pageSizeCards: 'Elementos por página', pageSizeColumn: 'Tarjetas por columna',
      announce: 'Página {n} de {tot}: de {from} a {to}, {total} en total', announceCap: 'Página {n}: de {from} a {to}, más de 10.000 en total',
      cap: 'Puedes recorrer los primeros 10.000 elementos. Para encontrar los demás, usa la búsqueda o los filtros.',
      rangeAtLeast: '{from}–{to} de {total}+', rangeAtLeastSpoken: 'De {from} a {to}, al menos {total} en total', announceAtLeast: 'Página {n}: de {from} a {to}, al menos {total} en total',
      capAtLeast: 'Puedes recorrer los primeros {max} elementos. Para encontrar los demás, usa la búsqueda o los filtros.' } };
  /* le posizioni: prima, ultima (non oltre il tetto), la corrente e le vicine; un buco di una pagina mostra la pagina, di più «…» */
  function pagerItems(page, pages, capped) {
    var set = [1, page - 1, page, page + 1].concat(capped ? [] : [pages]).filter(function (n, i, a) { return n >= 1 && n <= pages && a.indexOf(n) === i; }).sort(function (a, b) { return a - b; }), out = [];
    set.forEach(function (n, i) { var prev = set[i - 1]; if (prev != null && n - prev === 2) out.push(prev + 1); else if (prev != null && n - prev > 2) out.push('…'); out.push(n); });
    if (capped && set[set.length - 1] < pages) out.push('…');
    return out;
  }
  function Pager(p) {
    var C = useLabels(), L = useCompLabels(PAGER_TEXTS, p.labels, 'Pager'), id = useId('pgs');
    var sizes = p.pageSizes || [25, 50, 100], size = p.pageSize || sizes[0];
    var n = p.total != null ? p.total : p.totalAtLeast || 0, capped = n > PAGER_CAP;
    /* richiesta 662: total e totalAtLeast insieme (una lista letta in parte, paginata in memoria): si sfogliano i total, ce ne sono almeno totalAtLeast.
       Come oltre il tetto: nessun numero dell'ultima pagina, «1–25 di 500+», all'ultima la riga della ricerca e dei filtri */
    var atl = !capped && p.total > 0 && p.totalAtLeast > p.total ? p.totalAtLeast : 0, open = capped || !!atl;
    var pages = Math.max(1, capped ? Math.floor(PAGER_CAP / size) : Math.ceil(n / size)), page = Math.min(Math.max(1, p.page || 1), pages);
    var nf = new Intl.NumberFormat(C.lang || 'it', { useGrouping: 'always' }), f = function (x) { return nf.format(x); };
    var from = (page - 1) * size + 1, to = capped ? page * size : Math.min(page * size, n), v = { from: f(from), to: f(to), total: f(atl || n), n: f(page), tot: f(pages), max: f(n) };
    var said = capped ? tpl(L.announceCap, v) : atl ? tpl(L.announceAtLeast, v) : tpl(L.announce, v);
    var ps = useState(page + '/' + size), ms = useState('');
    if (ps[0] !== page + '/' + size) { ps[1](page + '/' + size); ms[1](said); } /* l'annuncio solo dopo un cambio: al primo disegno la regione è vuota */
    if (n <= sizes[0] && !atl) return null;
    var full = n > size;
    var go = function (k) { return function (e) { if (k < 1 || k > pages || k === page) { if (e && k !== page) e.preventDefault(); return; }
      if (p.onPage) { if (p.href && e && (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return; if (e) e.preventDefault(); p.onPage(k); } }; };
    var cmd = function (k, cls, props, kids) { var off = k < 1 || k > pages, a = Object.assign({ className: cls, onClick: off ? function (e) { e.preventDefault(); } : go(k) }, props);
      return p.href && !off ? h('a', Object.assign({ href: p.href(k) }, a), kids) : h('button', Object.assign({ type: 'button', 'aria-disabled': off ? true : undefined }, a), kids); };
    var lastOff = page >= pages;
    return h('nav', { className: cx('zr-pager', p.className), 'aria-label': tpl(L.nav, { list: p.label || '' }) },
      h('p', { className: 'zr-pager-range' }, h('span', { 'aria-hidden': true }, tpl(capped ? L.rangeCap : atl ? L.rangeAtLeast : L.range, v)), h('span', { className: 'zr-visually-hidden' }, tpl(capped ? L.rangeCapSpoken : atl ? L.rangeAtLeastSpoken : L.rangeSpoken, v))),
      full ? h('div', { className: 'zr-pager-ctl' },
        cmd(page > 1 ? page - 1 : 0, 'zr-pager-prev', { 'aria-label': L.prevLabel }, [h(Icon, { key: 'i', name: 'chevronLeft', size: 16 }), h('span', { key: 'w', className: 'zr-pager-word' }, L.prev)]),
        h('ol', { className: 'zr-pager-pages' }, pagerItems(page, pages, open).map(function (k, i) {
          return h('li', { key: k === '…' ? 'e' + i : k }, k === '…' ? h('span', { className: 'zr-pager-gap', 'aria-hidden': true }, '…')
            : cmd(k, cx('zr-pager-page', k === page && 'is-current'), { 'aria-current': k === page ? 'page' : undefined, 'aria-label': tpl(L.pageLabel, { n: f(k) }) }, f(k)));
        })),
        h('span', { className: 'zr-pager-of' }, open ? tpl(L.pageOnly, v) : tpl(L.pageOf, v)),
        cmd(lastOff ? 0 : page + 1, 'zr-pager-next', { 'aria-label': L.nextLabel }, [h('span', { key: 'w', className: 'zr-pager-word' }, L.next), h(Icon, { key: 'i', name: 'chevron', size: 16 })])) : null,
      sizes.length > 1 ? h('div', { className: 'zr-pager-size' }, h('label', { htmlFor: id }, p.column ? L.pageSizeColumn : p.cards ? L.pageSizeCards : L.pageSize),
        h('div', { className: 'zr-select' }, h('select', { id: id, value: size, onChange: function (e) { if (p.onPageSize) p.onPageSize(Number(e.target.value)); } },
          sizes.map(function (s) { return h('option', { key: s, value: s }, f(s)); })), h(Icon, { name: 'chevronDown', size: 16 }))) : null, /* con una sola dimensione non c'è niente da scegliere: niente selettore (richiesta 690) */
      open && lastOff ? h('p', { className: 'zr-pager-cap' }, capped ? L.cap : tpl(L.capAtLeast, v)) : null,
      h('div', { className: 'zr-visually-hidden', 'aria-live': 'polite' }, ms[0]));
  }

  /* richiesta 663 (lotto 0687, voce #6103 di zr-core): il suggerimento, Tooltip. Il nome di un pulsante a sola icona, o il testo intero di un nome tagliato
     con «…» (whenTruncated); mai un'informazione che non stia anche altrove. Mouse: dopo 300 ms; resta finché il mouse è sul pulsante, sul suggerimento
     o fra i due; subito se un altro è aperto o si è chiuso da meno di 300 ms; un pulsante che arriva sotto il mouse fermo non conta. Tastiera: subito, ma solo
     col fuoco spostato da Tab, frecce, Home o Fine, mai col fuoco dato dal programma (un dialogo che si apre o si chiude). Dito o penna: tenuti 500 ms; resta
     dopo aver alzato il dito e l'azione non parte; il tocco breve è l'azione; sui link resta il menu del telefono. Esc chiude solo lui, e solo se si vede.
     Sopra a 8 px, sotto se sopra non c'è posto; «side» a sinistra del gruppo di icone. Accanto al pulsante con popover="manual" (sopra dialoghi e avvisi, e
     dentro i pannelli che si chiudono col clic fuori); senza popover in fondo alla pagina o nel <dialog> aperto, a z-index 81. Spento, o col suo menu aperto
     (aria-expanded="true"), niente. Gli ascolti sulla pagina sono uno per tutti i suggerimenti, tolti quando esce l'ultimo */
  var TIP = { wait: 300, out: 150, near: 300, press: 500, slop: 8, gap: 8, edge: 8 };
  var TIP_NAV = ['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
  var tipG = { pend: null, open: null, closedAt: -1e9, nav: false, mx: null, my: null, moved: false, skip: null, n: 0, uses: 0 };
  /* il fuoco conta solo se lo sposta la persona: un tasto di spostamento, nello stesso istante, e solo il primo fuoco che ne segue (quello dato dopo dal programma no) */
  function tipKey(e) { tipG.nav = TIP_NAV.indexOf(e.key) >= 0; if (tipG.nav) setTimeout(function () { tipG.nav = false; }, 0); }
  /* il mouse conta solo se si muove: un dialogo che si chiude o una riga che scorre sotto il mouse fermo non bastano */
  function tipMove(e) { if (e.pointerType === 'mouse') { tipG.moved = e.clientX !== tipG.mx || e.clientY !== tipG.my; tipG.mx = e.clientX; tipG.my = e.clientY; } }
  /* aperto col dito: il tocco fuori lo chiude e fa la sua azione; il fuoco che va altrove (D5) e la pagina che scorre lo chiudono. Il clic da scartare vale fino al tocco dopo */
  function tipDown(e) { tipG.skip = null; var a = tipG.open; if (a && a.touched() && !a.owns(e.target)) a.untouch(); }
  function tipFocus(e) { tipG.nav = false; var a = tipG.open; if (a && a.touched() && !a.el.contains(e.target)) a.untouch(); }
  function tipScroll() { var a = tipG.open; if (a && a.touched() && !a.held()) a.untouch(); }
  /* Esc: si ascolta solo mentre un suggerimento è aperto, prima di dialoghi, pannelli e menu; nascosto dallo scorrimento, Esc è di chi sta sotto (D2) */
  function tipEsc(e) { var a = tipG.open; if (e.key === 'Escape' && a && a.seen()) { e.preventDefault(); e.stopImmediatePropagation(); a.drop(); } }
  function tipListen(on) { var f = on ? 'addEventListener' : 'removeEventListener'; document[f]('keydown', tipKey, true); document[f]('pointermove', tipMove, true); document[f]('pointerdown', tipDown, true); document[f]('focusin', tipFocus, true); window[f]('scroll', tipScroll, true); }
  /* un bersaglio dentro un suggerimento: per chi chiude «col clic fuori» non è fuori (D1, anche nel ripiego senza popover) */
  function onTip(e) { var t = e && e.target; return !!(t && t.closest && t.closest('.zr-tooltip')); }

  /* il suggerimento su un elemento qualsiasi: lo usa Tooltip, e chi non disegna il pulsante con React. Torna { update(props), detach() } */
  function attachTooltip(el, o) {
    var s = {}, cutEl = null, inside = false, hover = false, focus = false, touch = false, off = false, gesture = false, byOther = false;
    var tE = 0, tU = 0, tP = 0, p0 = null, pop = null, raf = 0, areas = [], trail = null, desc = null, own = el.getAttribute('aria-describedby');
    function set(q) { q = q || {}; el.classList.add('zr-has-tooltip'); /* React riscrive class quando cambia className: la si rimette a ogni disegno */ s = { text: q.text == null ? '' : String(q.text), side: q.placement === 'side', group: q.group, cut: q.whenTruncated }; cutEl = null; if (pop) pop.textContent = s.text; if (desc) desc.textContent = s.text; }
    set(o);
    function grp() { var g = s.group; if (g && !g.nodeType && typeof g === 'object' && 'current' in g) g = g.current; if (typeof g === 'string') g = el.closest(g); return g && g.getBoundingClientRect ? g : el; }
    /* il testo tagliato: l'elemento dato, o il primo coi puntini (text-overflow: ellipsis), il pulsante stesso o un figlio */
    function cut() {
      if (!s.cut) return null; if (s.cut.nodeType === 1) return s.cut;
      if (!cutEl || !el.contains(cutEl)) { cutEl = el; if (getComputedStyle(el).textOverflow !== 'ellipsis') { var all = el.querySelectorAll('*'); for (var i = 0; i < all.length; i++) if (getComputedStyle(all[i]).textOverflow === 'ellipsis') { cutEl = all[i]; break; } } }
      return cutEl;
    }
    function serve() { var c = cut(); return el.isConnected && !el.disabled && el.getAttribute('aria-disabled') !== 'true' && el.getAttribute('aria-expanded') !== 'true' && (!c || over(c)); }
    function over(c) { /* scrollWidth è intero: 120,4 px in 120 non lo vede, la larghezza vera del testo sì */
      if (c.scrollWidth > c.clientWidth) return true;
      var r = document.createRange(), k = getComputedStyle(c); r.selectNodeContents(c);
      return r.getBoundingClientRect().width > c.getBoundingClientRect().width - parseFloat(k.paddingLeft) - parseFloat(k.paddingRight) - parseFloat(k.borderLeftWidth) - parseFloat(k.borderRightWidth) + 0.05;
    }
    if (o && o.describe) { /* la descrizione sta sempre nella pagina, anche a suggerimento chiuso, dopo quelle che c'erano (il Tooltip con describe la disegna da sé) */
      desc = document.createElement('span'); desc.className = 'zr-visually-hidden'; desc.id = 'zr-tip-' + (++tipG.n); desc.textContent = s.text; el.after(desc);
      el.setAttribute('aria-describedby', cx(own, desc.id));
    }

    function place() { /* a ogni fotogramma: finestra, testo, carattere, menu aperto, lista che scorre */
      if (!pop) return;
      if (!serve()) { io.drop(); return; }
      var b = el.getBoundingClientRect(), g = grp().getBoundingClientRect(), q = pop.getBoundingClientRect(), w = Math.ceil(q.width), a = Math.ceil(q.height);
      var W = document.documentElement.clientWidth, H = window.innerHeight, D = TIP.gap, B = TIP.edge;
      function keep(v, max) { return Math.max(B, Math.min(v, max - B)); }
      var gone = [{ top: 0, left: 0, right: W, bottom: H }].concat(areas.map(function (x) { return x.getBoundingClientRect(); })).some(function (x) { return b.bottom <= x.top || b.top >= x.bottom || b.right <= x.left || b.left >= x.right; });
      pop.style.visibility = gone ? 'hidden' : ''; /* il pulsante è uscito dalla finestra o dalla lista che scorre: torna con lui */
      var at = s.side && g.left - D - w >= B ? 'side' : b.top - D - a >= B ? 'top' : b.bottom + D + a <= H - B || H - b.bottom >= b.top ? 'bottom' : 'top';
      pop.setAttribute('data-place', at);
      pop.style.left = (at === 'side' ? g.left - D - w : keep(b.left + b.width / 2 - w / 2, W - w)) + 'px';
      pop.style.top = (at === 'side' ? keep(b.top + b.height / 2 - a / 2, H - a) : keep(at === 'top' ? b.top - D - a : b.bottom + D, H - a)) + 'px';
      raf = requestAnimationFrame(place);
    }
    function open() {
      if (pop) return;
      areas = []; for (var x = el.parentElement; x && x !== document.body; x = x.parentElement) if (getComputedStyle(x).overflowY !== 'visible') areas.push(x);
      if (tipG.pend && tipG.pend !== io) tipG.pend.hold(); tipG.pend = null; /* il mouse che aspettava altrove perde: vince l'ultimo gesto */
      if (tipG.open) tipG.open.drop(true); /* uno alla volta: vince l'ultimo gesto */
      pop = document.createElement('div'); pop.className = 'zr-tooltip'; pop.textContent = s.text; pop.setAttribute('aria-hidden', 'true'); pop.setAttribute('draggable', 'false'); /* dentro una scheda il dito sul suggerimento non la prende */
      pop.addEventListener('mousedown', function (e) { e.preventDefault(); }); /* il clic sul suggerimento non sposta il fuoco */
      pop.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { clearTimeout(tU); hover = true; } });
      pop.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') leave(); });
      pop.addEventListener('click', function (e) { e.stopPropagation(); if (touch) io.drop(); }); /* il tocco sul suggerimento chiude e basta; col mouse niente */
      if (pop.showPopover) { pop.setAttribute('popover', 'manual'); el.after(pop); pop.showPopover(); } /* accanto al pulsante: chi si chiude «col clic fuori» lo trova dentro (D1) */
      else { /* senza popover (D3): in fondo alla pagina o nel <dialog> aperto, col solo z-index; il clic non arriva a chi si chiude «col clic fuori» */
        (el.closest('dialog[open]') || document.body).appendChild(pop);
        ['mousedown', 'touchstart', 'pointerdown'].forEach(function (n) { pop.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); });
      }
      tipG.open = io; window.addEventListener('keydown', tipEsc, true); place();
    }
    function close() {
      if (!pop) return;
      cancelAnimationFrame(raf); pop.remove(); pop = null; tipG.closedAt = performance.now();
      if (tipG.open === io) { tipG.open = null; window.removeEventListener('keydown', tipEsc, true); }
    }
    function show() { cutEl = null; if ((hover || focus || touch) && !off && serve()) open(); else close(); if (!hover && !focus && !touch) off = false; }
    var io = { el: el, group: grp, pop: function () { return pop; }, seen: function () { return !!pop && pop.style.visibility !== 'hidden'; },
      hold: function () { clearTimeout(tE); },
      touched: function () { return touch; }, held: function () { return gesture; }, owns: function (t) { return el.contains(t) || !!(pop && pop.contains(t)); },
      untouch: function () { touch = false; show(); },
      /* tolto con Esc o col clic non torna finché non si va via; tolto da un altro suggerimento torna col mouse che rientra (D4) */
      drop: function (other) { if (!inside) hover = false; off = hover || focus; byOther = !!other; touch = false; clearTimeout(tE); close(); } };

    /* mouse; di lato, sulla strada verso il suggerimento del vicino, l'icona accanto conta solo se ci si ferma */
    function lane() { var a = tipG.open; return !!a && a !== io && !!a.pop() && a.group() === grp() && a.pop().getAttribute('data-place') === 'side'; }
    function wait() {
      clearTimeout(tE);
      var now = !lane() && ((tipG.open && tipG.open !== io && tipG.open.seen()) || performance.now() - tipG.closedAt < TIP.near);
      function go() { if (byOther) { off = false; byOther = false; } hover = true; show(); }
      if (now) go(); else { tipG.pend = io; tE = setTimeout(function () { if (tipG.pend === io) tipG.pend = null; go(); }, TIP.wait); }
    }
    function enter(e) { if (e.pointerType !== 'mouse') return; clearTimeout(tU); if (pop) { inside = hover = true; return; } if (e.type === 'pointerenter' ? e.clientX === tipG.mx && e.clientY === tipG.my : !tipG.moved) return; inside = true; wait(); }
    function leave() { clearTimeout(tU); tU = setTimeout(function () { hover = false; show(); }, TIP.out); }
    function pMove(e) {
      if (e.pointerType === 'mouse') { if (!inside) enter(e); else if (!pop && lane()) wait(); return; }
      if (gesture && !touch && Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) > TIP.slop) { clearTimeout(tP); gesture = false; }
    }
    function pLeave(e) {
      if (e.pointerType !== 'mouse') return;
      inside = false; clearTimeout(tE);
      if (!pop || pop.getAttribute('data-place') !== 'side') { leave(); return; }
      if (trail) window.removeEventListener('pointermove', trail, true);
      trail = function (m) { /* di lato: fra il pulsante e il suggerimento c'è l'icona accanto, passarci sopra non lo toglie */
        if (!pop || inside) { window.removeEventListener('pointermove', trail, true); trail = null; return; }
        var b = el.getBoundingClientRect(), q = pop.getBoundingClientRect();
        if (m.clientX >= q.left && m.clientX <= b.right && m.clientY >= Math.min(b.top, q.top) && m.clientY <= Math.max(b.bottom, q.bottom)) { clearTimeout(tU); return; }
        window.removeEventListener('pointermove', trail, true); trail = null; leave();
      };
      window.addEventListener('pointermove', trail, true); trail(e);
    }
    /* tastiera */
    function fIn() { if (!tipG.nav || !el.matches(':focus-visible')) return; focus = true; off = false; show(); }
    function fOut() { focus = false; show(); }
    /* dito e penna: prima dei 500 ms uno spostamento oltre 8 px o pointercancel annullano, dopo la comparsa no */
    function held() { clearTimeout(tP); if (touch || !serve()) return; touch = true; off = false; tipG.skip = io; show(); }
    function pDown(e) { if (e.pointerType === 'mouse' || el.matches('a[href]')) return; gesture = true; p0 = [e.clientX, e.clientY]; tP = setTimeout(held, TIP.press); }
    function pUp() { clearTimeout(tP); gesture = false; }
    function menu(e) { if (!gesture) return; e.preventDefault(); e.stopPropagation(); held(); } /* il telefono può riconoscere la pressione prima di noi; il tasto destro resta */
    function sel(e) { if (gesture) e.preventDefault(); }
    /* l'azione del pulsante toglie il suggerimento; il clic dopo il dito tenuto si scarta, una volta sola */
    function click(e) { if (tipG.skip === io && e.detail !== 0) { tipG.skip = null; e.preventDefault(); e.stopImmediatePropagation(); return; } if (inside) hover = true; io.drop(); }
    var on = [['pointerenter', enter], ['pointermove', pMove], ['pointerleave', pLeave], ['focus', fIn], ['blur', fOut], ['pointerdown', pDown], ['pointerup', pUp], ['pointercancel', pUp], ['contextmenu', menu], ['selectstart', sel]];
    on.forEach(function (x) { el.addEventListener(x[0], x[1]); }); el.addEventListener('click', click, true);
    el.classList.add('zr-has-tooltip');
    if (++tipG.uses === 1) tipListen(true);
    var done = false;
    return { el: el, update: set, detach: function () {
      if (done) return; done = true; if (tipG.pend === io) tipG.pend = null;
      clearTimeout(tE); clearTimeout(tU); clearTimeout(tP); if (trail) window.removeEventListener('pointermove', trail, true); trail = null;
      close(); if (tipG.skip === io) tipG.skip = null;
      on.forEach(function (x) { el.removeEventListener(x[0], x[1]); }); el.removeEventListener('click', click, true); el.classList.remove('zr-has-tooltip');
      if (desc) { desc.remove(); desc = null; if (own) el.setAttribute('aria-describedby', own); else el.removeAttribute('aria-describedby'); }
      if (--tipG.uses === 0) tipListen(false);
    } };
  }

  /* <Tooltip> attorno a un solo pulsante o link: il figlio resta com'è, dentro uno span con display: contents. Il nome lo dà aria-label, non il suggerimento */
  function Tooltip(p) {
    var wrap = useRef(null), api = useRef(null), id = useId('tip'), desc = !!p.describe;
    var child = React.Children.only(p.children);
    if (desc) child = React.cloneElement(child, { 'aria-describedby': cx(child.props['aria-describedby'], id) }); /* aggiunta a quelle che ci sono; mai sul pulsante del menu (prenderebbe il posto di «Apri il menu») */
    var o = { text: p.text, placement: p.placement, group: p.group, whenTruncated: p.whenTruncated };
    React.useLayoutEffect(function () {
      var w = wrap.current, el = w && w.firstElementChild, a = api.current;
      while (el && el.classList.contains('zr-tooltip')) el = el.nextElementSibling; /* React mette il figlio nuovo dopo il suggerimento aperto */
      if (a && a.el !== el) { a.detach(); a = api.current = null; }
      if (!el) return;
      if (a) { a.update(o); return; }
      api.current = attachTooltip(el, o);
      try { if (process.env.NODE_ENV !== 'production') {
        if (!desc && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !(el.textContent || '').trim()) console.warn('Tooltip: il pulsante a sola icona vuole aria-label, il suggerimento non gli dà il nome (richiesta 663)');
        if (el.hasAttribute('title')) console.warn('Tooltip: togli il title dal pulsante, se no i suggerimenti sono due (richiesta 663)');
      } } catch (e) {}
    });
    React.useLayoutEffect(function () { return function () { if (api.current) { api.current.detach(); api.current = null; } }; }, []);
    return h('span', { ref: wrap, className: 'zr-tooltip-wrap' }, child, desc ? h('span', { id: id, className: 'zr-visually-hidden' }, p.text) : null);
  }

  window.Zeiras = Object.assign(window.Zeiras || {}, {
    Logo: Logo, Button: Button, Disclosure: Disclosure, Label: Label, Avatar: Avatar, AvatarStack: AvatarStack, Icon: Icon,
    AppShell: AppShell, DashboardHome: DashboardHome, ProductTile: ProductTile, ProjectFolder: ProjectFolder,
    KanbanCard: KanbanCard, KanbanColumn: KanbanColumn, KanbanBoard: KanbanBoard, AddList: AddList, KANBAN_TEXTS: KANBAN_TEXTS, KANBAN_HEAD_LABELS: KANBAN_HEAD_LABELS,
    SiteHeader: SiteHeader, Hero: Hero, SectionHeading: SectionHeading, StepList: StepList, AudienceGrid: AudienceGrid,
    PricingCard: PricingCard, FAQ: FAQ, CtaBand: CtaBand, SiteFooter: SiteFooter, LandingPage: LandingPage, LanguageSwitch: LanguageSwitch, SectorGrid: SectorGrid, Breadcrumb: Breadcrumb, SectionNav: SectionNav, SettingsLayout: SettingsLayout,
    ICON_NAMES: ICON_NAMES, BrandIcon: BrandIcon, BRAND_ICON_NAMES: BRAND_ICON_NAMES, Field: Field, BotCheck: BotCheck, BOTCHECK_LABELS: BOTCHECK_LABELS, MentionField: MentionField, MENTION_LABELS: MENTION_LABELS, Combobox: Combobox, COMBOBOX_LABELS: COMBOBOX_LABELS, AddressField: AddressField, ADDRESS_LABELS: ADDRESS_LABELS, Checkbox: Checkbox, RadioGroup: RadioGroup, ColorPicker: ColorPicker, COLOR_NAMES: COLOR_NAMES, CardColorPicker: CardColorPicker, CARD_COLORS: CARD_COLORS, ToggleGroup: ToggleGroup, InlineEdit: InlineEdit, INLINE_EDIT_LABELS: INLINE_EDIT_LABELS, Calendar: Calendar, CALENDAR_LABELS: CALENDAR_LABELS, DateField: DateField, DATE_FIELD_LABELS: DATE_FIELD_LABELS, formatDate: formatDate, RichTextField: RichTextField, RICH_TEXT_LABELS: RICH_TEXT_LABELS, richTextClean: richTextClean, AgendaGrid: AgendaGrid, AGENDA_LABELS: AGENDA_LABELS, Switch: Switch, Tabs: Tabs, Alert: Alert, Toast: Toast, ToastRegion: ToastRegion, Dialog: Dialog, EmptyState: EmptyState, Progress: Progress, Skeleton: Skeleton, PageHeader: PageHeader,
    DataTable: DataTable, DATATABLE_LABELS: DATATABLE_LABELS, DATATABLE_FILTER_LABELS: DATATABLE_FILTER_LABELS, ColumnsMenu: ColumnsMenu, SavedViewsMenu: SavedViewsMenu, SAVEDVIEWS_TEXTS: SAVEDVIEWS_TEXTS, ShareDialog: ShareDialog, SHARE_TEXTS: SHARE_TEXTS, TreeTable: TreeTable, TREETABLE_LABELS: TREETABLE_LABELS, ReorderList: ReorderList, REORDER_LABELS: REORDER_LABELS, FilterBar: FilterBar, StatCard: StatCard, StatGrid: StatGrid, ChartCard: ChartCard, SectionCard: SectionCard, LineChart: LineChart, BarChart: BarChart, DonutChart: DonutChart, Sparkline: Sparkline,
    PlusMark: PlusMark, PlusState: PlusState, PLUS_LABELS: PLUS_LABELS, SetupFlow: SetupFlow, SetupCard: SetupCard, SETUP_LABELS: SETUP_LABELS, StepNav: StepNav, STEPNAV_LABELS: STEPNAV_LABELS, Pager: Pager, PAGER_LABELS: PAGER_LABELS, Tooltip: Tooltip, attachTooltip: attachTooltip, TimeField: TimeField, TIME_FIELD_LABELS: TIME_FIELD_LABELS, RecurrenceField: RecurrenceField, RECURRENCE_LABELS: RECURRENCE_LABELS, expandRecurrence: expandRecurrence, describeRecurrence: describeRecurrence, checkRecurrence: checkRecurrence, StatusBar: StatusBar, STATUS_BAR_LABELS: STATUS_BAR_LABELS, StatusLabel: StatusLabel, RecordHeader: RecordHeader, ActivityTimeline: ActivityTimeline, DescriptionList: DescriptionList, DealCard: DealCard, DealPipeline: DealPipeline, CrmContacts: CrmContacts, ContactDetail: ContactDetail,
    ReportDashboard: ReportDashboard, AutomationStep: AutomationStep, WorkflowBuilder: WorkflowBuilder, AutomationList: AutomationList, ContentStudio: ContentStudio, DetailPanel: DetailPanel, AssistantAvatar: AssistantAvatar, AiLabel: AiLabel, AssistantNav: AssistantNav, AssistantBubble: AssistantBubble, AssistantAsk: AssistantAsk, AssistantPanel: AssistantPanel, AssistantSession: AssistantSession, ASSISTANTS: ASSISTANTS, ASSISTANT_LABELS: ASSISTANT_LABELS, Composer: Composer, AddField: AddField, Menu: Menu, NotificationItem: NotificationItem, AppointmentItem: AppointmentItem, LabelsProvider: LabelsProvider, useLabels: useLabels, COMMON_LABELS: COMMON_LABELS, APPSHELL_LABELS: APPSHELL_LABELS, MODULES_NAV: MODULES_NAV, PUBLISHER: PUBLISHER
  });
})();
