// I moduli ES di resources/js/zeiras dal testo di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata): gli
// stessi componenti, un modulo per ogni nome che il bundle registra, e `componenti.js` che li esporta per nome. Il bundle è una
// funzione che legge `window.React` e scrive tutto in `window.Zeiras`: chi lo importa li porta tutti nella build. I moduli
// importano React da sé, e la build di un frontend tiene solo quelli che l'app usa, ognuno nel pezzo che lo usa. Il corpo non si
// riscrive: è quello del bundle riga per riga (tranne tre righe segnate pure, sotto), senza le prime tre (il commento del formato,
// l'apertura della funzione, `var React = window.React;`) e senza la registrazione in `window.Zeiras` in fondo, al cui posto vanno
// gli `export`; come si divide fra i moduli lo dice `moduli`. Qui si conosce una forma sola del bundle, e la si controlla prima di
// comporre: se una cosa non torna un errore dice quale. Questo file lavora solo su testi, senza `node:fs`: lo importano il comando
// (scripts/componenti.mjs, che legge e scrive i file) e i casi di vitest, che i file li prendono come testo (`?raw`).

import { parseAst } from 'vite';
import { readFileSync } from 'node:fs';

const FORMATO = 4;
const SPAZIO_DEI_NOMI = 'Zeiras';
const INIZIO_DEL_COMMENTO = '/* @ds-bundle: ';
const COMMENTO_DEL_FORMATO = /^\/\* @ds-bundle: (\{.*\}) \*\/$/;
const APERTURA = '(function () {';
const REACT_DALLA_FINESTRA = '  var React = window.React;';
const INIZIO_DELLA_REGISTRAZIONE = `  window.${SPAZIO_DEI_NOMI} = Object.assign(window.${SPAZIO_DEI_NOMI} || {}, {`;
const FINE_DELLA_REGISTRAZIONE = '  });';
const CHIUSURA = '})();';
const COPPIA = /^([A-Za-z_$][\w$]*)\s*:\s*([A-Za-z_$][\w$]*)$/;
// Le righe che il modulo segna pure (dalla `v2.11.5`): i dati di esempio di `CrmContacts` e i due formattatori dei numeri, che il
// bundle calcola appena caricato e che usano solo componenti che la cornice non usa. Senza il segno la build di un'app li tiene
// anche dove nessuno li usa, perché una chiamata può fare altro; col segno li toglie solo lì. Il segno va dopo l'uguale, davanti
// alla chiamata. Se una riga non c'è, o c'è due volte, lo script si ferma: un design system nuovo si riprenderebbe quei byte in
// silenzio.
// Le dichiarazioni che il modulo segna pure, con la forma intera che lo script conosce: l'inizio (il segno va dopo l'uguale) e,
// riga per riga, ciò che deve esserci. Una riga di testo è da avere com'è; `FILA` è una o più righe di una tabella di soli
// testi e numeri. Una riga diversa anche dopo l'uguale — una chiamata, un'altra funzione — ferma lo script: segnato puro, un
// valore con effetti perderebbe gli effetti dove non serve.
const FILA = /^ {4}\[(?:'[^'\\]*'|\d+)(?:, (?:'[^'\\]*'|\d+))*\],?$/;
const DA_SEGNARE = [
    ['  var NF = ', ["  var NF = new Intl.NumberFormat('it-IT');"]],
    ['  var EUR = ', ["  var EUR = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' }); /* il punto delle migliaia anche a quattro cifre, «1.200 €» (richiesta 594) */"]],
    ['  var SAMPLE_CONTACTS = ', [
        '  var SAMPLE_CONTACTS = [',
        FILA,
        "  ].map(function (r, i) { return { id: 'ct' + i, name: r[0], email: r[1], company: r[2], status: r[3], owner: r[4], value: r[5], last: r[6] }; });",
    ]],
];

/** Se dalla riga `da` di `righe` c'è la dichiarazione nella forma `forma`. */
function haLaForma(righe, da, forma) {
    let qui = da;
    for (const attesa of forma) {
        if (typeof attesa === 'string') {
            if (righe[qui++] !== attesa) return false;
            continue;
        }
        const prima = qui;
        while (qui < righe.length && attesa.test(righe[qui])) qui++;
        if (qui === prima) return false;
    }

    return true;
}
const PURO = '/* @__PURE__ */ ';
// Ciò che il modulo non può più leggere: `window.React` non è detto che ci sia, e `window.Zeiras` lo scrive chi importa il modulo.
const DALLA_FINESTRA = [/\bwindow\.React\b/, new RegExp(`\\bwindow\\.${SPAZIO_DEI_NOMI}\\b`)];

/** Si ferma dicendo che cosa, nel bundle, non è come lo script lo conosce. */
function vuole(condizione, cheCosa) {
    if (!condizione) throw new Error(`forma inattesa del bundle: ${cheCosa}`);
}

/**
 * Perché un testo non è un bundle intero: è vuoto, o si ferma a metà. `null` se non è né l'uno né l'altro, e allora che forma
 * ha lo dice `leggi`. Un bundle vuoto o troncato non è un bundle di un'altra forma: il rimedio è rimetterlo al suo posto, non
 * riallineare lo script. Si ferma a metà un testo che comincia come il bundle che lo script conosce — la riga 1 dichiara il
 * suo formato, o il testo è un pezzo di quella riga — e a cui manca la riga «})();». Un testo che quella riga la ha è intero:
 * se dopo ha un'altra coda (non finisce con l'a capo, ha una riga in più) è un bundle di un'altra forma, e rimetterlo al suo
 * posto lo ridarebbe uguale. Lo stesso per un altro formato dichiarato, intero o no, anche in un file di una riga sola.
 */
export function nonIntero(bundle) {
    if (bundle.trim() === '') return 'è vuoto';

    const righe = bundle.split('\n');
    const commento = COMMENTO_DEL_FORMATO.exec(righe[0]);
    // Un pezzo della riga 1: il commento del formato non è intero, e il testo ne è l'inizio.
    const dentroLaRigaUno = righe.length === 1 && commento === null && (righe[0].startsWith(INIZIO_DEL_COMMENTO) || INIZIO_DEL_COMMENTO.startsWith(righe[0]));
    let delFormato = false;
    try {
        delFormato = JSON.parse(commento?.[1] ?? 'null')?.format === FORMATO;
    } catch {
        // La riga 1 non porta un JSON: che cosa non torna lo dice `leggi`.
    }

    return (dentroLaRigaUno || delFormato) && !righe.includes(CHIUSURA) ? `si ferma a metà: manca la riga «${CHIUSURA}»` : null;
}

/**
 * Il corpo del bundle, riga per riga, coi segni «puri» di `DA_SEGNARE`, e i nomi che registra: solo se il bundle ha la forma che lo
 * script conosce.
 */
export function leggi(bundle) {
    const righe = bundle.split('\n');

    const formato = COMMENTO_DEL_FORMATO.exec(righe[0] ?? '');
    vuole(formato !== null, 'la riga 1 non è il commento «/* @ds-bundle: {…} */»');
    let dichiarato;
    try {
        dichiarato = JSON.parse(formato[1]);
    } catch {
        vuole(false, 'la riga 1 non porta un JSON dopo «@ds-bundle:»');
    }
    vuole(dichiarato.format === FORMATO, `la riga 1 dichiara il formato ${dichiarato.format}, lo script conosce il ${FORMATO}`);
    vuole(dichiarato.namespace === SPAZIO_DEI_NOMI, `la riga 1 dichiara lo spazio dei nomi «${dichiarato.namespace}», lo script conosce «${SPAZIO_DEI_NOMI}»`);
    vuole(righe[1] === APERTURA, `la riga 2 non è «${APERTURA}»`);
    vuole(righe[2] === REACT_DALLA_FINESTRA, `la riga 3 non è «${REACT_DALLA_FINESTRA}»`);

    const inizi = righe.flatMap((riga, indice) => (riga === INIZIO_DELLA_REGISTRAZIONE ? [indice] : []));
    vuole(inizi.length > 0, `la registrazione «${INIZIO_DELLA_REGISTRAZIONE.trim()}» non c'è`);
    vuole(inizi.length === 1, `la registrazione «${INIZIO_DELLA_REGISTRAZIONE.trim()}» c'è ${inizi.length} volte`);
    const inizio = inizi[0];
    const fine = righe.indexOf(FINE_DELLA_REGISTRAZIONE, inizio);
    vuole(fine > inizio, `la registrazione non si chiude con «${FINE_DELLA_REGISTRAZIONE.trim()}»`);
    const coda = righe.slice(fine + 1);
    vuole(coda.length === 2 && coda[0] === CHIUSURA && coda[1] === '', `dopo la registrazione non c'è la sola riga «${CHIUSURA}»`);

    const nomi = [];
    for (const coppia of righe.slice(inizio + 1, fine).join(' ').split(',').map((pezzo) => pezzo.trim()).filter((pezzo) => pezzo !== '')) {
        const trovata = COPPIA.exec(coppia);
        vuole(trovata !== null && trovata[1] === trovata[2], `nella registrazione «${coppia}» non è una coppia «Nome: Nome»`);
        nomi.push(trovata[1]);
    }
    vuole(nomi.length > 0, 'la registrazione è vuota');
    const doppio = nomi.find((nome, indice) => nomi.indexOf(nome) !== indice);
    vuole(doppio === undefined, `nella registrazione «${doppio}» c'è ${nomi.filter((nome) => nome === doppio).length} volte`);

    const corpo = righe.slice(3, inizio);
    corpo.forEach((riga, indice) => {
        const letta = DALLA_FINESTRA.map((regola) => regola.exec(riga)).find((trovata) => trovata !== null);
        vuole(letta === undefined, `la riga ${indice + 4} nomina «${letta?.[0]}», che un modulo non può leggere dalla finestra`);
    });

    for (const [inizio, forma] of DA_SEGNARE) {
        const dove = corpo.flatMap((riga, indice) => (riga.startsWith(inizio) ? [indice] : []));
        vuole(dove.length === 1, `la riga «${inizio.trim()} …», da segnare pura, c'è ${dove.length} volte`);
        vuole(haLaForma(corpo, dove[0], forma), `la riga «${inizio.trim()} …», da segnare pura, non è nella forma che lo script conosce (riga ${dove[0] + 4}): segnato puro, un valore che lo script non conosce può perdere i suoi effetti`);
        corpo[dove[0]] = inizio + PURO + corpo[dove[0]].slice(inizio.length);
    }

    return { corpo, nomi };
}

// I componenti coi loro stili in resources/css/zeiras/<Nome>.css (dalla `v3.3.0`, sprint 75, voce 2570): il modulo che usa le loro
// classi li importa, e un'app che li prende solo in una pagina a richiesta non li porta nel CSS del primo carico. Gli stili degli
// altri restano in resources/css/zeiras.css (quelli dell'Alert anche: servono al Toast della cornice, #3055).
// Dalla `v5.34.0` (voce #4562, Decisione 30799 di zr-pm-a6) anche otto componenti che un modulo usa solo in alcune pagine: il CSS
// del primo carico scende di circa 5 KB con gzip. I loro blocchi si dividono regola per regola (`REGOLA_PER_REGOLA`): sotto i loro
// commenti il bundle ha anche regole d'altri. Quelli di prima restano interi, com'erano: i blocchi degli assistenti nominano più
// componenti, e le loro regole stanno insieme. Dalla `v5.45.0` (voce #4769) anche il Combobox, nuovo, per la stessa Decisione;
// dalla `v5.49.0` il ColumnsMenu (voce #4800), dalla `v5.51.0` lo ShareDialog (voce #4613), dalla `v5.54.0` il SavedViewsMenu
// (voce #4819, richiesta 425: le sue regole in un blocco loro del bundle), dalla `v5.56.0` il TreeTable (voce #4614, richiesta 390),
// dalla `v5.63.0` il SectionNav (voce #4849, richiesta 432), dalla `v5.119.0` il BotCheck (voce #5204, richiesta 499) e dalla
// `v5.127.0` il SettingsLayout (lotto 0616, richiesta 510): le sue regole nominano anche `.zr-secnav`, e in zeiras.css
// tratterrebbero quelle del SectionNav. Dalla `v5.144.0` il RecurrenceField (voce #5206, lotto 0631, richiesta 548), dalla
// `v5.145.0` l'AddField (voce #5207, lotto 0632, richiesta 549), dalla `v5.183.0` lo StepNav (voce #5745, lotto 0668, richiesta 631).
const REGOLA_PER_REGOLA = ['DateField', 'RichTextField', 'Calendar', 'AgendaGrid', 'ReorderList', 'AppointmentItem', 'ColorPicker', 'InlineEdit', 'Combobox', 'ColumnsMenu', 'SavedViewsMenu', 'ShareDialog', 'TreeTable', 'SectionNav', 'Disclosure', 'BotCheck', 'SettingsLayout', 'AssistantAsk', 'RecurrenceField', 'AddField', 'StepNav'];
const PER_COMMENTO = ['MentionField', 'AddressField', 'AssistantAvatar', 'AssistantNav', 'AssistantPanel', 'AssistantSession', ...REGOLA_PER_REGOLA];

const INIZIO_DEL_BLOCCO = (nome) => `  /* ---------- ${nome}: `;

// Dalla `v3.3.0` (sprint 75, voce 2570): gli stili di ogni componente di `STILI_A_PARTE` escono anche da resources/zeiras/bundle.css,
// così un'app che li prende dai loro moduli a richiesta non li porta nel CSS del primo carico. Nel bundle gli stili di un
// componente cominciano con una riga «/* <Nome>» (seguita da uno spazio, dai due punti, da una virgola o dalla chiusura del commento) e finiscono
// prima della riga che comincia il commento seguente, o a fine file. Dalla `v5.63.0` (voce #4849) la riga può avere i trattini
// davanti al nome, «/* ---------- SectionNav (…) ---------- */», come la forma del blocco del SectionNav (lotto 0568).
const INIZIO_DEGLI_STILI = (nome) => new RegExp(`^/\\* (?:-+ )?${nome}(?:[ :,]|\\*/)`);
const CLASSE = /\.(zr-[\w-]+)/g;
const classiIn = (righe) => [...new Set([...righe.join('\n').matchAll(CLASSE)].map((trovata) => trovata[1]))];
const GENERATO_DAL_CSS = (cheCosa) => `/* Generato da scripts/componenti.mjs: non si ritocca a mano. ${cheCosa} A un riallineamento si rigenera con \`npm run componenti\`. */`;

// Dalla `v3.15.0` (sprint 92, voce #2945, Decisione 19881 di zr-pm): i due font del design system arrivano dal pacchetto
// (resources/fonts, con le regole in resources/css/font.css) e non da Google Fonts, che riceverebbe l'IP di ogni visita. Nei CSS
// generati la riga dell'`@import` di Google diventa quella di font.css, che sta nella stessa cartella. Il bundle che chiede a
// Google altri font (un'altra famiglia, un altro peso, un secondo `@import`, un file da fonts.gstatic.com) ferma lo script:
// resources/fonts e font.css vanno riallineati prima. Un bundle senza Google prende i font del pacchetto in testa.
const IMPORT_DEI_FONT = "@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,500..800&family=Instrument+Sans:wght@400..700&display=swap');";
const FONT_DEL_PACCHETTO = "@import './font.css';";

/** Il CSS del bundle coi font del pacchetto: la riga dell'`@import` di Google sostituita da quella di font.css. */
export function coiFontDelPacchetto(css) {
    const righe = css.split('\n');
    const diGoogle = righe.flatMap((riga, indice) => (/fonts\.(googleapis|gstatic)\.com/.test(riga) ? [indice] : []));
    if (diGoogle.length === 0) return [FONT_DEL_PACCHETTO, ...righe].join('\n');
    vuole(diGoogle.length === 1 && righe[diGoogle[0]] === IMPORT_DEI_FONT && righe.slice(0, diGoogle[0]).every((riga) => riga.trim() === ''), `bundle.css nomina Google Fonts in una forma che il pacchetto non sostituisce: «${righe[diGoogle.at(-1)].slice(0, 120)}»; se i font sono cambiati si riallineano resources/fonts e resources/css/font.css, se è cambiata solo la forma (un'altra riga, un commento prima, CRLF) lo script`);
    righe[diGoogle[0]] = FONT_DEL_PACCHETTO;

    return righe.join('\n');
}

// Voce #3534 (Decisione 23090 di zr-pm-07): sotto i font, gli `@import` dei file del pacchetto scritti a mano, nell'ordine:
// movimento.css, la regola che spegne le transizioni per chi chiede meno movimento, e dalla voce #3535 avanzamento.css, la barra
// d'avanzamento di Inertia coi token, e dalla voce #3887 rimedi.css, i rimedi provvisori al CSS del design system. Nei CSS generati c'è solo la riga che importa ognuno. La fascia di assistenza
// (resources/css/assistenza.css, voce #3723) non sta qui: la importa il pezzo degli avvisi, e arriva solo in assistenza (zr-pm-74, 14/11).
const CSS_DEL_PACCHETTO = ["@import './movimento.css';", "@import './avanzamento.css';", "@import './rimedi.css' layer(zeiras);"];

/** Il CSS del bundle coi file del pacchetto: i font al posto di Google e, nelle righe sotto, movimento.css, avanzamento.css e rimedi.css. */
export function coiCssDelPacchetto(css) {
    const righe = coiFontDelPacchetto(css).split('\n');
    righe.splice(righe.indexOf(FONT_DEL_PACCHETTO) + 1, 0, ...CSS_DEL_PACCHETTO);

    return righe.join('\n');
}

// Dalla `v5.0.0` (voce #3538, Decisione 23101 di zr-pm-07): le regole del design system stanno in `@layer zeiras`, fra il preflight
// di Tailwind 4 (`base`) e le sue classi di utilità (`utilities`), così una classe messa su un componente vale senza `!`. Ogni CSS
// generato comincia con la riga che dichiara l'ordine degli strati: l'ordine lo fissa la prima volta che la pagina nomina uno strato,
// e senza la riga `zeiras`, importato prima di `tailwindcss`, starebbe sotto `base`, e il preflight cancellerebbe i componenti
// (pulsanti senza sfondo, bordo né padding). Gli `@import` del pacchetto restano fuori dallo strato, com'erano, tranne quello dei
// rimedi provvisori (voce #3887), che entra in `zeiras` con `layer(zeiras)`: un rimedio vale come la regola del design system che
// corregge, e una classe di utilità del modulo lo supera allo stesso modo.
export const ORDINE_DEGLI_STRATI = '@layer theme, base, zeiras, components, utilities;';
const STRATO = '@layer zeiras {';

/** Un CSS generato: la riga dell'ordine degli strati, il commento, gli `@import` in testa alle righe, e il resto in `@layer zeiras`. */
function nelloStrato(commento, righe) {
    const primaRegola = righe.findIndex((riga) => !riga.startsWith('@import '));
    const importati = primaRegola === -1 ? righe.length : primaRegola;
    const dentro = righe.slice(importati);
    // L'a capo in fondo al file resta in fondo, dopo la graffa che chiude lo strato.
    const alCapo = dentro.at(-1) === '' ? [''] : [];

    return [ORDINE_DEGLI_STRATI, commento, ...righe.slice(0, importati), STRATO, ...dentro.slice(0, dentro.length - alCapo.length), '}', ...alCapo].join('\n');
}

/** resources/css/bundle.css: il bundle intero, con gli stili di tutti i componenti, i font del pacchetto, movimento.css, avanzamento.css e rimedi.css. */
export function bundleIntero(css) {
    return nelloStrato(GENERATO_DAL_CSS('È resources/zeiras/bundle.css (il design system di Zeiras, copia derivata) coi font del pacchetto (resources/css/font.css) al posto di Google Fonts, la regola del pacchetto per chi chiede meno movimento (resources/css/movimento.css), la barra d\'avanzamento di Inertia (resources/css/avanzamento.css) e i rimedi provvisori al design system (resources/css/rimedi.css), con le regole del design system e i rimedi in `@layer zeiras`.'), coiCssDelPacchetto(css).split('\n'));
}

// Dalla `v5.92.0` (voce #5064, Decisione 38786 di zr-pm-ac): gli stili di DataTable, della lavagna (KanbanBoard, KanbanColumn,
// KanbanCard, DealPipeline, DealCard), di StatCard, StepList e RadioGroup escono dal CSS del primo carico. Non hanno un commento
// loro nel bundle (le regole della DataTable stanno sotto nove commenti, quelle della lavagna sotto quattro): li segna l'elenco
// delle loro classi proprie, quelle che nessun altro componente usa e nessun modulo di Zeiras scrive a mano (`zr-col-add` sì:
// la scrive zr-board, e resta in zeiras.css). Una riga di zeiras.css — una regola, o una riga dentro un `@media` su più righe,
// che nel CSS a parte si rifà col suo `@media` — va nel CSS del gruppo se ogni selettore di ogni sua regola nomina una di quelle
// classi. Resta al suo posto se nel CSS a parte vincerebbe su una regola che nel bundle la segue o che sta in un altro CSS a
// parte (stessa specificità, una proprietà in comune, lo stesso elemento possibile): l'ordine del bundle non cambia mai chi vince.
// Il CSS a parte lo importano i moduli che usano una di quelle classi.
export const PER_CLASSI = {
    // `zr-table-fit` e `zr-table-fit-in` dalla voce #5471 (lotto 0654, richiesta 608): le schede secondo il riquadro, `cardsBelow`.
    DataTable: ['zr-table-fit', 'zr-table-fit-in', 'zr-td-first', 'zr-bulk', 'zr-table-sortbar', 'zr-table-selectall', 'zr-td-check', 'zr-td-act', 'zr-th-sort', 'zr-td-end', 'zr-td-side', 'zr-td-nolist', 'zr-td-num', 'is-mobile-list',
        // dalla voce 0697 (lotto 0696, richiesta 672): il filtro per colonna, il suo foglio sotto i 720 px e i filtri attivi
        'zr-colfilter', 'zr-colfilter-btn', 'zr-colfilter-fields', 'zr-colfilter-foot', 'zr-colfilter-none', 'zr-colfilter-pop', 'zr-colfilter-range',
        'zr-colfilter-title', 'zr-colfilter-values', 'zr-table-filterbar', 'zr-table-sheet', 'zr-table-sheet-col', 'zr-table-sheet-cols',
        'zr-table-sheet-fields', 'zr-table-sheet-head', 'zr-table-sheet-more', 'zr-table-sheet-name', 'zr-table-sheet-now', 'zr-table-tags', 'zr-th-in', 'is-filtering'],
    // Dalla voce #5973 (lotto 0685, richiesta 655): il Pager, il piè unico sotto una lista, ha un CSS suo; `zr-pager` era della
    // DataTable, che lo usa ancora e ne importa gli stili.
    Pager: ['zr-pager', 'zr-pager-range', 'zr-pager-ctl', 'zr-pager-pages', 'zr-pager-prev', 'zr-pager-next', 'zr-pager-page', 'zr-pager-gap', 'zr-pager-of', 'zr-pager-size', 'zr-pager-cap', 'zr-pager-word'],
    // `zr-card-ghost` dalla voce #5260 (lotto 0621, Decisione 42443 di zr-pm-ac): il fantasma del tocco, che la lavagna appende al body.
    KanbanBoard: ['zr-col-menu', 'zr-col-handle', 'zr-board', 'zr-board-head', 'zr-board-titlebar', 'zr-board-title', 'zr-board-actions', 'zr-board-cmdbar', 'zr-board-cmds', 'zr-col-head', 'zr-col-title', 'zr-col-name', 'zr-col-limit', 'zr-col-warn', 'zr-col-meta', 'zr-col-rules', 'zr-col-threshold', 'zr-col-action', 'zr-col-refused', 'zr-card-actions', 'zr-card-cover', 'zr-card-title', 'zr-card-num', 'zr-card-meta', 'zr-card-people', 'zr-deal-pipeline', 'zr-board-head-acts', 'zr-board-head-plain', 'zr-col-meta-n', 'zr-col-meta-tot', 'zr-cur', 'zr-cur-list', 'zr-cur-more', 'zr-col-more', 'zr-col-sums', 'zr-col-sum', 'zr-col-see', 'zr-col-empty', 'zr-list-empty', 'zr-deal', 'zr-deal-top', 'zr-deal-company', 'zr-deal-spin', 'zr-deal-foot', 'zr-deal-amount', 'zr-card-point', 'zr-card-extra', 'zr-lanes', 'zr-composer-error', 'zr-due', 'zr-card-ghost',
        // lotto 0704 (richiesta 651): ordinare e filtrare le carte; chi le usa (le due lavagne, le carte, il filtro a richiesta) importa già questo CSS
        'zr-board-sort', 'zr-board-sort-text', 'zr-board-notice', 'zr-board-search', 'zr-board-filtered', 'zr-board-shown', 'zr-board-sorttag', 'zr-board-empty', 'zr-board-wide', 'zr-card-sort', 'zr-deal-when', 'zr-deal-date', 'zr-filtro-wrap', 'zr-filtro-pannello'],
    // `zr-stat-cmd`, `zr-stat-grid` e `zr-stat-dd` dalla voce #5201 (lotto 0626): la tessera che è un comando e lo StatGrid (533, 534).
    StatCard: ['zr-stat', 'zr-stat-top', 'zr-stat-label', 'zr-stat-icon', 'zr-stat-row', 'zr-stat-value', 'zr-stat-sub', 'zr-stat-foot', 'zr-delta', 'zr-stat-cmd', 'zr-stat-grid', 'zr-stat-dd'],
    StepList: ['zr-steps', 'zr-step', 'zr-step-n'],
    RadioGroup: ['zr-radio-group', 'zr-radio-list', 'zr-radio-card', 'zr-radio', 'zr-radio-dot', 'zr-radio-card-title', 'zr-radio-text', 'zr-radio-hint'],
    // Dalla voce #5230 (contropartita del lotto 0614, Decisione di zr-pm-ac del 17/12): il ToggleGroup, che col tone e la variante
    // soft del lotto 0614 pesava 470 B sul CSS del primo carico. Chi scrive a mano le classi .zr-toggle senza il componente importa
    // resources/css/zeiras/ToggleGroup.css.
    ToggleGroup: ['zr-toggle-field', 'zr-toggle-group', 'zr-toggle', 'zr-toggle-icon', 'zr-toggle-count'],
    // Dalla voce #5234 (Decisione di zr-pm-ac del 17/12): il SetupFlow, la procedura guidata a passi, perché zeiras.css scenda sotto
    // i 34.100 B. Non `zr-setupcard`, che è della SetupCard e resta in zeiras.css. Chi scrive a mano le classi .zr-setup senza il
    // componente importa resources/css/zeiras/SetupFlow.css.
    SetupFlow: [
        'zr-setup', 'zr-setup-head', 'zr-setup-head-l', 'zr-setup-head-r', 'zr-setup-wrap', 'zr-setup-rail', 'zr-setup-rail-t',
        'zr-setup-rail-n', 'zr-setup-steps', 'zr-setup-num', 'zr-setup-name', 'zr-setup-form', 'zr-setup-form-h', 'zr-setup-n',
        'zr-setup-why', 'zr-setup-fields', 'zr-setup-group', 'zr-setup-chips', 'zr-setup-chip', 'zr-setup-chip-x', 'zr-setup-rows',
        'zr-setup-row', 'zr-setup-row-gap', 'zr-setup-row-msg', 'zr-setup-sum', 'zr-setup-val', 'zr-setup-empty', 'zr-setup-note',
        'zr-setup-foot', 'zr-setup-status', 'zr-setup-go', 'zr-setup-block', 'zr-setup-gap', 'zr-setup-aside', 'zr-setup-op',
    ],
    // Dalla voce #5201 (lotto 0626, sì di zr-pm-ac del 18/12): SectionCard ed EmptyState, che con le varianti numbers e overview
    // e coi primi passi (richieste 535-537) portavano zeiras.css oltre i 34.100 B. Chi scrive a mano le loro classi senza il
    // componente importa resources/css/zeiras/SectionCard.css o EmptyState.css.
    SectionCard: [
        'zr-section-card', 'zr-section-card-actions', 'zr-section-card-arrow', 'zr-section-card-attn', 'zr-section-card-attn-icon',
        'zr-section-card-body', 'zr-section-card-foot', 'zr-section-card-head', 'zr-section-card-heading', 'zr-section-card-icon',
        'zr-section-card-more', 'zr-section-card-name', 'zr-section-card-open', 'zr-section-card-sub', 'zr-section-card-title',
    ],
    EmptyState: ['zr-empty', 'zr-empty-title', 'zr-empty-steps', 'zr-empty-steps-title', 'zr-empty-steps-list', 'zr-empty-step', 'zr-empty-step-text'],
    // Hero e WorkflowBuilder dalla stessa voce: con SectionCard ed EmptyState a parte zeiras.css scendeva solo a 34.328 B (le regole che
    // la divisione trattiene); i due componenti di una pagina sola lo portano sotto i 34.100 della Decisione di zr-pm-ac del 18/12.
    Hero: ['zr-hero', 'zr-hero-actions', 'zr-hero-copy', 'zr-hero-grid', 'zr-hero-kicker', 'zr-hero-lane', 'zr-hero-lane-t', 'zr-hero-note', 'zr-hero-shot', 'zr-hero-shot-bar', 'zr-hero-shot-lanes', 'zr-hero-sub', 'zr-hero-title'],
    WorkflowBuilder: ['zr-flow', 'zr-flow-add', 'zr-flow-body', 'zr-flow-canvas', 'zr-flow-end', 'zr-flow-head', 'zr-flow-link', 'zr-flow-panel', 'zr-flow-title', 'zr-flow-wrap'],
    // Dalla voce #5202 (lotto 0628): i grafici, LineChart, BarChart, DonutChart e Sparkline, col riquadro, gli assi, la legenda e il
    // suggerimento che hanno in comune. Le sfumature della richiesta 543 portavano zeiras.css oltre i 34.100 B della Decisione di
    // zr-pm-ac del 17/12. Chi scrive a mano le classi .zr-chart senza un grafico importa resources/css/zeiras/LineChart.css.
    LineChart: [
        'zr-chart', 'zr-chart-plot', 'zr-grid', 'zr-axis', 'zr-line', 'zr-area', 'zr-dot', 'zr-chart-mark-value', 'zr-crosshair', 'zr-zero',
        'zr-bar-group', 'zr-donut', 'zr-donut-value', 'zr-legend', 'zr-legend-name', 'zr-legend-pct', 'zr-swatch', 'zr-tip', 'zr-tip-title',
        'zr-tip-row', 'zr-spark', 'zr-grad-area-top', 'zr-grad-area-bottom', 'zr-grad-bar-top', 'zr-grad-bar-bottom',
    ],
    // Dalla voce #5283 (contropartita del lotto 0629, Decisione 43203 di zr-pm-ac): il sito pubblico e la cartella di Project, che
    // la cornice non usa, perché zeiras.css torni sotto i 34.100 B. Le classi del sito (.zr-site, .zr-foot e quelle delle sezioni
    // della LandingPage) vanno insieme con la SiteHeader: le loro regole si contendono l'una con l'altra, e divise in più gruppi la
    // divisione le tratterrebbe quasi tutte (con le sole .zr-site, .zr-foot e .zr-folder zeiras.css scendeva a 34.142). Chi scrive a
    // mano queste classi senza il componente importa resources/css/zeiras/SiteHeader.css o ProjectFolder.css.
    SiteHeader: [
        'zr-site', 'zr-site-burger', 'zr-site-cta', 'zr-site-foot', 'zr-site-head', 'zr-site-head-row', 'zr-site-logo', 'zr-site-nav',
        'zr-site-wrap', 'zr-foot-brand', 'zr-foot-by', 'zr-foot-col', 'zr-foot-company', 'zr-foot-company-line', 'zr-foot-grid',
        'zr-foot-legal', 'zr-foot-legal-links', 'zr-foot-missing', 'zr-foot-nolink', 'zr-foot-soon',
        'zr-lang', 'zr-sector', 'zr-sectors', 'zr-sector-tags', 'zr-faq', 'zr-faq-item', 'zr-faq-wrap', 'zr-price', 'zr-price-amount',
        'zr-price-desc', 'zr-price-list', 'zr-price-top', 'zr-prices', 'zr-audience', 'zr-sec', 'zr-sec-alt', 'zr-sec-head', 'zr-sec-sub',
        'zr-sec-title', 'zr-cta-band', 'zr-cta-inner',
    ],
    ProjectFolder: ['zr-folder', 'zr-folder-board', 'zr-folder-boards', 'zr-folder-count', 'zr-folder-head', 'zr-folder-new', 'zr-folder-title'],
};

const senzaCommenti = (testo) => testo.replace(/\/\*[\s\S]*?\*\//g, '');

/** Le parti di `testo` divise da `separa` fuori da parentesi tonde e quadre. */
function aLivelloZero(testo, separa) {
    const parti = [];
    let profondita = 0;
    let inizio = 0;
    for (let indice = 0; indice < testo.length; indice += 1) {
        const carattere = testo[indice];
        if (carattere === '(' || carattere === '[') profondita += 1;
        else if (carattere === ')' || carattere === ']') profondita -= 1;
        else if (profondita === 0 && separa.test(carattere)) {
            parti.push(testo.slice(inizio, indice));
            inizio = indice + 1;
        }
    }
    parti.push(testo.slice(inizio));

    return parti.map((parte) => parte.trim()).filter((parte) => parte !== '');
}

/**
 * Il selettore senza `:is`, `:where`, `:not` e `:has`: una classe del gruppo lì dentro non lega la regola al gruppo
 * (`:where(.zr-seg-item, .zr-th-sort):focus-visible` è anche dei Tabs; revisione della PR #303, R1).
 */
export const fuoriDalleScelte = (selettore) => selettore.replace(/:(?:is|where|not|has|matches)\((?:[^()]|\([^()]*\))*\)/g, '');

/** Se un selettore nomina una classe del gruppo fuori dalle scelte, o in un `:is` dove ogni alternativa ne nomina una. */
const nominaIlGruppo = (selettore, classi) => classi.some((classe) => classe.test(fuoriDalleScelte(selettore)))
    || [...selettore.matchAll(/:(?:is|matches)\(((?:[^()]|\([^()]*\))*)\)/g)].some((scelta) => aLivelloZero(scelta[1], /,/).every((alternativa) => nominaIlGruppo(alternativa, classi)));

/** Le regole di un testo CSS: `{ selettori, proprieta }`, anche dentro `@media`, `@supports` e `@container`; `null` se ha altro. */
function regoleDel(testo) {
    const regole = [];
    const css = senzaCommenti(testo);
    let indice = 0;
    const leggi = (fino) => {
        while (indice < fino) {
            const graffa = css.indexOf('{', indice);
            const chiusa = css.indexOf('}', indice);
            if (graffa === -1 || graffa > fino || (chiusa !== -1 && chiusa < graffa)) {
                if (css.slice(indice, chiusa === -1 || chiusa > fino ? fino : chiusa).trim() !== '') return false;
                indice = chiusa === -1 || chiusa > fino ? fino : chiusa + 1;
                continue;
            }
            const prima = css.slice(indice, graffa).trim();
            let profondita = 1;
            let fine = graffa + 1;
            for (; fine < css.length && profondita > 0; fine += 1) profondita += css[fine] === '{' ? 1 : css[fine] === '}' ? -1 : 0;
            if (profondita > 0) return false;
            if (/^@(media|supports|container)\b/.test(prima)) {
                indice = graffa + 1;
                if (!leggi(fine - 1)) return false;
            } else if (prima.startsWith('@')) {
                return false;
            } else {
                const corpo = css.slice(graffa + 1, fine - 1);
                const dichiarazioni = aLivelloZero(corpo, /;/).filter((dichiarazione) => dichiarazione.trim() !== '');
                const nomeDi = (dichiarazione) => dichiarazione.split(':')[0].trim().toLowerCase();
                // Voce #5205 (lotto 0630): i valori di ogni proprietà, in ordine (una proprietà scritta due volte è un ripiego),
                // letti una volta sola: lo script li confronta per ogni coppia di regole.
                const perNome = new Map();
                for (const dichiarazione of dichiarazioni) {
                    const nome = nomeDi(dichiarazione);
                    perNome.set(nome, [...(perNome.get(nome) ?? []), dichiarazione.slice(dichiarazione.indexOf(':') + 1).trim().replace(/\s+/g, ' ')]);
                }
                const valori = new Map([...perNome].map(([nome, suoi]) => [nome, suoi.join(';')]));
                regole.push({
                    selettori: aLivelloZero(prima, /,/),
                    proprieta: dichiarazioni.map(nomeDi).filter(Boolean),
                    valori: (nome) => valori.get(nome) ?? '',
                });
            }
            indice = fine;
        }

        return true;
    };

    return leggi(css.length) && regole.length > 0 ? regole : null;
}

/** La specificità di un selettore, `[id, classi, tipi]`: `:is`, `:not` e `:has` quella del più specifico, `:where` niente. */
const SPECIFICITA = new Map();
function specificita(selettore) {
    if (SPECIFICITA.has(selettore)) return SPECIFICITA.get(selettore);
    const somma = [0, 0, 0];
    let resto = selettore;
    resto = resto.replace(/:where\((?:[^()]|\([^()]*\))*\)/g, '');
    resto = resto.replace(/:(is|not|has|matches)\(((?:[^()]|\([^()]*\))*)\)/g, (_tutto, _nome, dentro) => {
        const piu = aLivelloZero(dentro, /,/).map(specificita).sort((a, b) => b[0] - a[0] || b[1] - a[1] || b[2] - a[2])[0] ?? [0, 0, 0];
        piu.forEach((valore, posto) => { somma[posto] += valore; });

        return ' ';
    });
    resto = resto.replace(/\[[^\]]*\]/g, () => { somma[1] += 1; return ' '; });
    resto = resto.replace(/::[a-z-]+(\([^)]*\))?/gi, () => { somma[2] += 1; return ' '; });
    resto = resto.replace(/:(before|after|first-line|first-letter)\b/gi, () => { somma[2] += 1; return ' '; });
    resto = resto.replace(/:[a-z-]+(\((?:[^()]|\([^()]*\))*\))?/gi, () => { somma[1] += 1; return ' '; });
    resto = resto.replace(/#[\w-]+/g, () => { somma[0] += 1; return ' '; });
    resto = resto.replace(/\.[\w-]+/g, () => { somma[1] += 1; return ' '; });
    resto.replace(/(^|[\s>+~(])([a-z][a-z0-9-]*)/gi, () => { somma[2] += 1; return ' '; });
    SPECIFICITA.set(selettore, somma);

    return somma;
}

/**
 * Gli elementi a cui un selettore dà lo stile: per ognuno le classi `zr-`, il nome del tipo (o `''`) e lo pseudo-elemento (o `''`).
 * Un `:is` o un `:where` nell'ultimo composto vuol dire «uno di questi»: un elemento per alternativa (revisione della PR #303, R2).
 */
function soggetti(selettore) {
    const composti = aLivelloZero(selettore.replace(/\s*([>+~])\s*/g, ' '), /\s/);
    const ultimo = composti[composti.length - 1] ?? '';
    const scelta = /:(?:is|where|matches)\(((?:[^()]|\([^()]*\))*)\)/.exec(ultimo);
    if (scelta !== null) {
        const resto = ultimo.slice(0, scelta.index) + ultimo.slice(scelta.index + scelta[0].length);

        return aLivelloZero(scelta[1], /,/).flatMap((alternativa) => {
            const suoi = aLivelloZero(alternativa.replace(/\s*([>+~])\s*/g, ' '), /\s/);
            const suo = suoi[suoi.length - 1] ?? '';
            const tipo = /^[a-z][a-z0-9-]*|^\*/i.exec(suo)?.[0] ?? '';

            return soggetti(`${tipo}${resto.replace(/^[a-z][a-z0-9-]*|^\*/i, '')}${suo.slice(tipo.length)}`);
        });
    }

    const classiDi = (composto) => [...composto.replace(/:(?:not|has)\((?:[^()]|\([^()]*\))*\)/g, '').matchAll(/\.(zr-[\w-]+)/g)].map((trovata) => trovata[1]);
    // Voce #5973: per un soggetto senza classi (`.zr-pager [aria-disabled="true"]`), la prima classe del composto più vicino che ne ha.
    const antenato = composti.slice(0, -1).reverse().map(classiDi).find((classi) => classi.length > 0)?.[0] ?? '';

    return [{
        classi: classiDi(ultimo),
        antenato,
        tipo: /^[a-z][a-z0-9-]*/i.exec(ultimo)?.[0].toLowerCase() ?? '',
        pseudo: /::?(before|after|placeholder|marker|selection|backdrop|first-line|first-letter|-webkit-[a-z-]+|-moz-[a-z-]+)/i.exec(ultimo)?.[1].toLowerCase() ?? '',
    }];
}

/** La proprietà ridotta al nome senza lato né verso (`border-top-color` → `border-color`, `left` → `inset`). */
const radice = (proprieta) => (/^(top|right|bottom|left)$/.test(proprieta) ? 'inset'
    : proprieta.replace(/-(start|end)-(start|end)-radius$/, '-radius').replace(/-(inline|block)(-(start|end))?|-(top|right|bottom|left)/g, ''));
const GRUPPI_DI_PROPRIETA = [['gap', 'row-gap', 'column-gap', 'grid-gap', 'grid-row-gap', 'grid-column-gap'], ['flex-flow', 'flex-direction', 'flex-wrap'],
    ['place-items', 'align-items', 'justify-items'], ['place-content', 'align-content', 'justify-content'], ['place-self', 'align-self', 'justify-self'],
    ['white-space', 'white-space-collapse', 'text-wrap', 'text-wrap-mode', 'text-wrap-style'], ['container', 'container-type', 'container-name'], ['line-clamp', '-webkit-line-clamp']];
// Le abbreviazioni e ciò che scrivono: `flex` non tocca `flex-direction`, `outline` non tocca `outline-offset`, `border` non tocca
// `border-radius`, `overflow` non tocca `overflow-wrap`.
const ABBREVIAZIONI = {
    flex: ['flex-grow', 'flex-shrink', 'flex-basis'],
    border: ['border-width', 'border-style', 'border-color', 'border-image'],
    outline: ['outline-width', 'outline-style', 'outline-color'],
    overflow: ['overflow-x', 'overflow-y'],
    'grid-area': ['grid-row', 'grid-column', 'grid-row-start', 'grid-row-end', 'grid-column-start', 'grid-column-end'],
    'grid-row': ['grid-row-start', 'grid-row-end'],
    'grid-column': ['grid-column-start', 'grid-column-end'],
    'text-decoration': ['text-decoration-line', 'text-decoration-color', 'text-decoration-style', 'text-decoration-thickness'],
};
const PER_PREFISSO = ['font', 'background', 'transition', 'animation', 'list-style', 'grid-template', 'mask', 'columns', 'border-image'];
const copre = (breve, lunga) => (ABBREVIAZIONI[breve] ?? []).includes(lunga) || (PER_PREFISSO.includes(breve) && lunga.startsWith(`${breve}-`))
    || (breve === 'font' && lunga === 'line-height') || (breve === 'grid' && /^grid-(template|auto)-/.test(lunga));

/** Due proprietà che possono darsi valore a vicenda: la stessa (anche su un altro lato), o una abbreviazione che scrive l'altra. */
function toccanoLoStesso(una, altra) {
    if (una === 'all' || altra === 'all') return !una.startsWith('--') && !altra.startsWith('--');
    const [a, b] = [radice(una), radice(altra)];
    if (a === b || copre(a, b) || copre(b, a)) return true;

    return GRUPPI_DI_PROPRIETA.some((gruppo) => gruppo.includes(una) && gruppo.includes(altra));
}

/** L'indice della parentesi che chiude quella aperta in `aperta`, saltando le stringhe. */
function chiusaDi(js, aperta) {
    const coppia = { '(': ')', '{': '}' }[js[aperta]];
    let profondita = 0;
    for (let posto = aperta, virgolette = null; posto < js.length; posto += 1) {
        const carattere = js[posto];
        if (virgolette !== null) {
            if (carattere === '\\') posto += 1;
            else if (carattere === virgolette) virgolette = null;
            continue;
        }
        // Lotto 0709: un commento (`/* … non c'è niente … */` nel Pager, richiesta 690) si salta: il suo apostrofo non apre una stringa.
        if (carattere === '/' && js[posto + 1] === '*') { const chiude = js.indexOf('*/', posto + 2); posto = chiude === -1 ? js.length : chiude + 1; continue; }
        if (carattere === '\'' || carattere === '"' || carattere === '`') virgolette = carattere;
        else if (carattere === js[aperta]) profondita += 1;
        else if (carattere === coppia && --profondita === 0) return posto;
    }

    return js.length;
}

/**
 * Voce #5973: per ogni classe di un elemento della pagina, le classi che possono stare dentro di lui: quelle scritte nella sua
 * chiamata `h(…)` e quelle dei componenti che vi compaiono (`h(Button, …)`), di componente in componente, coi prefissi che si
 * compongono (`'zr-btn-' + variante`). `null` se l'elemento rende i `children`, cioè può contenere ogni cosa.
 */
export function classiDentro(js) {
    const corpi = new Map();
    for (const trovata of js.matchAll(/\bfunction ([A-Z]\w*)\s*\(/g)) {
        const graffa = js.indexOf('{', chiusaDi(js, trovata.index + trovata[0].length - 1));
        if (graffa >= 0 && !corpi.has(trovata[1])) corpi.set(trovata[1], js.slice(graffa, chiusaDi(js, graffa) + 1));
    }
    const delTesto = (testo, visti = new Set()) => {
        const classi = new Set(testo.match(/zr-[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? []);
        const prefissi = [...new Set(testo.match(/zr-[a-z0-9-]*-(?=['"`])/g) ?? [])];
        for (const usato of testo.matchAll(/\bh\(\s*([A-Z]\w*)/g)) {
            if (visti.has(usato[1]) || !corpi.has(usato[1])) continue;
            visti.add(usato[1]);
            const suo = delTesto(corpi.get(usato[1]), visti);
            suo.classi.forEach((classe) => classi.add(classe));
            prefissi.push(...suo.prefissi);
        }

        return { classi, prefissi };
    };
    const dentro = new Map();
    for (const trovata of js.matchAll(/\bh\(\s*(['"])[a-z][a-z0-9]*\1\s*,\s*(?:Object\.assign\((?:\{[^{}]*\}|[\w.]+|\s|,)*)?\{/g)) {
        const fine = chiusaDi(js, trovata.index + 1);
        const graffa = trovata.index + trovata[0].length - 1;
        const props = js.slice(graffa, chiusaDi(js, graffa) + 1);
        const suo = /\bclassName:\s*([^,}]*(?:\([^()]*\))?)/.exec(props);
        if (suo === null) continue;
        const chiamata = js.slice(graffa, fine);
        const contenuto = /\bchildren\b/.test(chiamata.slice(props.length)) ? null : delTesto(chiamata.slice(props.length));
        for (const classe of suo[1].match(/zr-[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? []) {
            const prima = dentro.get(classe);
            if (prima === null) continue;
            if (contenuto === null) { dentro.set(classe, null); continue; }
            if (prima === undefined) { dentro.set(classe, { classi: new Set(contenuto.classi), prefissi: [...contenuto.prefissi] }); continue; }
            contenuto.classi.forEach((una) => prima.classi.add(una));
            prima.prefissi.push(...contenuto.prefissi);
        }
    }

    return dentro;
}

/**
 * Le classi che possono stare insieme sullo stesso elemento, dal `className` degli elementi del bundle JS: quelle di un elemento
 * della pagina (`h('div', { className: cx('zr-card zr-deal', …) })`) stanno insieme fra loro; quelle date a un componente
 * (`h(Button, { className: 'zr-col-see' })`) possono stare con quelle di ogni elemento che aggiunge alle sue il `className` che
 * riceve (`cx('zr-btn', p.className)`). Una classe che un modulo passa a un componente con `className` non la conosce nessuno:
 * non conta.
 */
export function classiInsieme(js) {
    const insieme = new Map();
    const conTutte = new Set();
    const ovunque = new Set();
    const aperteATutte = new Set();
    const prefissi = [];
    const aggiungi = (una, altra) => {
        if (!insieme.has(una)) insieme.set(una, new Set());
        insieme.get(una).add(altra);
    };
    // Le classi messe dal codice (`ghost.classList.add('zr-card-ghost')`) possono stare con tutte (revisione della PR #303, R5).
    for (const trovata of js.matchAll(/\.classList\.(?:add|toggle|replace)\(([^)]*)\)/g)) (trovata[1].match(/zr-[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? []).forEach((classe) => ovunque.add(classe));
    for (const trovata of js.matchAll(/\bclassName:\s*/g)) {
        // L'espressione, fino alla virgola o alla graffa che la chiudono.
        let fine = trovata.index + trovata[0].length;
        for (let profondita = 0, virgolette = null; fine < js.length; fine += 1) {
            const carattere = js[fine];
            if (virgolette !== null) {
                if (carattere === '\\') fine += 1;
                else if (carattere === virgolette) virgolette = null;
                continue;
            }
            if (carattere === '\'' || carattere === '"' || carattere === '`') virgolette = carattere;
            else if ('([{'.includes(carattere)) profondita += 1;
            else if (')]}'.includes(carattere)) { if (profondita === 0) break; profondita -= 1; }
            else if (carattere === ',' && profondita === 0) break;
        }
        const espressione = js.slice(trovata.index + trovata[0].length, fine);
        const classi = [...new Set(espressione.match(/zr-[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? [])];
        const aperte = [...new Set(espressione.match(/zr-[a-z0-9-]*-(?=['"`])/g) ?? [])];
        // L'oggetto delle proprietà: la graffa aperta prima di `className`, e ciò che la precede.
        let inizio = trovata.index - 1;
        for (let profondita = 0; inizio >= 0; inizio -= 1) {
            if (js[inizio] === '}') profondita += 1;
            else if (js[inizio] === '{') { if (profondita === 0) break; profondita -= 1; }
        }
        const prima = js.slice(Math.max(0, inizio - 160), inizio);
        const dellaPagina = /\bh\(\s*(['"])[a-z][a-z0-9]*\1\s*,\s*(?:Object\.assign\((?:\{[^{}]*\}|[\w.]+|\s|,)*)?$/.test(prima);
        if (!dellaPagina) {
            classi.forEach((classe) => conTutte.add(classe));
            continue;
        }
        for (const una of classi) for (const altra of classi) aggiungi(una, altra);
        if (/\bclassName\b/.test(espressione)) classi.forEach((classe) => aperteATutte.add(classe));
        for (const prefisso of aperte) prefissi.push([prefisso, classi]);
    }

    const data = (una, altra) => conTutte.has(una) && (aperteATutte.has(altra) || conTutte.has(altra));
    const dentro = classiDentro(js);

    return Object.assign((una, altra) => una === altra || ovunque.has(una) || ovunque.has(altra) || data(una, altra) || data(altra, una) || insieme.get(una)?.has(altra) === true
        || prefissi.some(([prefisso, classi]) => (altra.startsWith(prefisso) && classi.includes(una)) || (una.startsWith(prefisso) && classi.includes(altra))), {
        dentro: (antenato) => {
            const suo = dentro.get(antenato);
            if (suo === undefined || suo === null) return null;

            return (classe) => ovunque.has(classe) || suo.classi.has(classe) || suo.prefissi.some((prefisso) => classe.startsWith(prefisso));
        },
    });
}

/** Una funzione di una stringa che ricorda le risposte: il punto fisso di `dividiPerClassi` rifà gli stessi confronti a ogni giro. */
const ricordata = (funzione) => {
    const memoria = new Map();

    return (chiave) => {
        if (!memoria.has(chiave)) memoria.set(chiave, funzione(chiave));

        return memoria.get(chiave);
    };
};
const soggettiDi = ricordata(soggetti);
const coppieDiProprieta = new Map();
const toccano = (una, altra) => {
    let sue = coppieDiProprieta.get(una);
    if (sue === undefined) coppieDiProprieta.set(una, (sue = new Map()));
    let risposta = sue.get(altra);
    if (risposta === undefined) sue.set(altra, (risposta = toccanoLoStesso(una, altra)));

    return risposta;
};

/** Se una regola messa dopo l'altra può cambiare chi vince: una proprietà in comune, e un selettore per parte con la stessa specificità sullo stesso elemento. */
function siContendono(una, altra, insieme) {
    // Voce #5205 (lotto 0630): la stessa proprietà con lo stesso valore non cambia niente, chiunque vinca (`flex: none` e
    // `color: var(--pine)` delle icone del SetupFlow e della risposta dell'AssistantAsk).
    const uguale = (proprieta) => una.valori(proprieta) === altra.valori(proprieta);
    if (!una.proprieta.some((proprieta) => altra.proprieta.some((sua) => toccano(proprieta, sua) && !(proprieta === sua && uguale(proprieta))))) return false;

    return una.selettori.some((selettore) => altra.selettori.some((suo) => {
        const [a, b] = [specificita(selettore), specificita(suo)];
        if (a.some((valore, posto) => valore !== b[posto])) return false;
        return soggettiDi(selettore).some((x) => soggettiDi(suo).some((y) => x.pseudo === y.pseudo && (x.tipo === '' || y.tipo === '' || x.tipo === y.tipo)
            && x.classi.every((classe) => y.classi.every((sua) => insieme(classe, sua))) && puoStareDentro(x, y, insieme) && puoStareDentro(y, x, insieme)));
    }));
}

/**
 * Voce #5973: un soggetto senza classi sotto una classe (`.zr-pager [aria-disabled="true"]`) è un elemento dentro un elemento di
 * quella classe: si contende solo con un soggetto che può starci. Senza antenato, o con un antenato che rende i `children` o che il
 * bundle non ha, può essere ogni elemento.
 */
function puoStareDentro(x, y, insieme) {
    if (x.classi.length > 0 || x.antenato === '' || y.classi.length === 0 || insieme.dentro === undefined) return true;
    const dentro = insieme.dentro(x.antenato);

    return dentro === null || y.classi.some(dentro);
}

/**
 * La seconda divisione (voce #5064): dalle righe di zeiras.css (`resto`) escono quelle dei gruppi di `PER_CLASSI`. `altri` sono le
 * righe dei CSS a parte già divisi. Torna le righe che restano, quelle di ogni gruppo e le regole trattenute dall'ordine.
 */
export function dividiPerClassi(resto, altri, insieme, perClassi = PER_CLASSI) {
    const gruppi = Object.keys(perClassi);
    const delGruppo = Object.fromEntries(gruppi.map((nome) => [nome, perClassi[nome].map((classe) => new RegExp(`\\.${classe}(?![\\w-])`))]));
    // Le unità: una riga in cima, o una riga dentro un blocco `@media` su più righe (con l'indice della riga che lo apre).
    const unita = [];
    for (let indice = 0; indice < resto.length;) {
        const riga = resto[indice];
        const conta = (testo) => (senzaCommenti(testo).match(/\{/g) ?? []).length - (senzaCommenti(testo).match(/\}/g) ?? []).length;
        let ultima = indice;
        let profondita = conta(riga);
        while (profondita > 0 && ultima + 1 < resto.length) {
            ultima += 1;
            profondita += conta(resto[ultima]);
        }
        // Voce #5475 (lotto 0656): il blocco può essere aperto da due condizioni sulla stessa riga, `@supports … { @media … {`, e chiuso da `} }`.
        if (ultima > indice && /^@(media|supports|container)\b[^{]*\{(\s*@(media|container)\b[^{]*\{)?\s*$/.test(senzaCommenti(riga).trim()) && /^\}(\s*\})?$/.test(senzaCommenti(resto[ultima]).trim())
            && conta(riga) === -conta(resto[ultima])
            && resto.slice(indice + 1, ultima).every((dentro) => conta(dentro) === 0)) {
            for (let dentro = indice + 1; dentro < ultima; dentro += 1) unita.push({ righe: [dentro], apre: indice, chiude: ultima });
        } else {
            unita.push({ righe: Array.from({ length: ultima - indice + 1 }, (_vuoto, passo) => indice + passo), apre: null, chiude: null });
        }
        indice = ultima + 1;
    }
    for (const una of unita) {
        const testo = una.righe.map((indice) => resto[indice]).join('\n');
        una.regole = una.apre === null ? regoleDel(testo) : regoleDel(`${resto[una.apre]}\n${testo}\n${resto[una.chiude]}`);
        una.gruppo = una.regole === null ? undefined
            : gruppi.find((nome) => una.regole.every((regola) => regola.selettori.every((selettore) => nominaIlGruppo(selettore, delGruppo[nome]))));
    }
    const degliAltri = altri.join('\n').replace(/^\s*@(import|keyframes|font-face)[^\n]*$/gm, '');
    const altrove = senzaCommenti(degliAltri).includes('{') ? regoleDel(degliAltri) : [];
    vuole(altrove !== null, 'nei CSS a parte c\'è una regola che lo script non sa leggere (un `@keyframes` o un `@layer` su più righe): non può dire se un CSS diviso per classi le scavalca');
    vuole(unita.every((una) => una.regole !== null || !/\{[^{}]*:[^{}]*\}/.test(senzaCommenti(una.righe.map((indice) => resto[indice]).join('\n'))) || /^\s*@(keyframes|font-face|import)/.test(resto[una.righe[0]])),
        'in zeiras.css c\'è una regola che lo script non sa leggere: non può dire se una regola spostata la scavalca');
    // Al punto fisso: una regola che resta può trattenere quelle prima di lei.
    const trattenute = [];
    for (let cambiato = true; cambiato;) {
        cambiato = false;
        unita.forEach((una, posto) => {
            if (una.gruppo === undefined) return;
            const dopo = unita.slice(posto + 1).filter((seguente) => seguente.gruppo !== una.gruppo && seguente.regole !== null).flatMap((seguente) => seguente.regole);
            const fuori = unita.filter((altra) => altra.gruppo !== undefined && altra.gruppo !== una.gruppo).flatMap((altra) => altra.regole);
            const contro = una.regole.find((regola) => [...dopo, ...fuori, ...altrove].some((altra) => siContendono(regola, altra, insieme)));
            if (contro === undefined) return;
            trattenute.push(una.righe.map((indice) => resto[indice]).join('\n'));
            una.gruppo = undefined;
            cambiato = true;
        });
    }
    const tolte = new Set();
    const blocchi = Object.fromEntries(gruppi.map((nome) => [nome, []]));
    for (const nome of gruppi) {
        let aperto = null;
        let chiusura = '}';
        for (const una of unita.filter((altra) => altra.gruppo === nome)) {
            if (aperto !== null && aperto !== una.apre) blocchi[nome].push(chiusura);
            if (una.apre !== null && aperto !== una.apre) blocchi[nome].push(resto[una.apre]);
            aperto = una.apre;
            if (una.chiude !== null) chiusura = resto[una.chiude];
            blocchi[nome].push(...una.righe.map((indice) => resto[indice]));
            una.righe.forEach((indice) => tolte.add(indice));
        }
        if (aperto !== null) blocchi[nome].push(chiusura);
    }
    // Un blocco `@media` che resta vuoto va via intero.
    for (const una of unita) {
        if (una.apre !== null && unita.filter((altra) => altra.apre === una.apre).every((altra) => altra.righe.every((indice) => tolte.has(indice)))) {
            tolte.add(una.apre);
            tolte.add(una.chiude);
        }
    }

    return { resto: resto.filter((_riga, indice) => !tolte.has(indice)), blocchi, trattenute: [...new Set(trattenute)] };
}

/** I componenti coi loro stili in resources/css/zeiras/<Nome>.css: quelli segnati da un commento del bundle, poi i gruppi di `PER_CLASSI`. */
export const STILI_A_PARTE = [...PER_COMMENTO, ...Object.keys(PER_CLASSI)];

/**
 * Il bundle CSS diviso: `zeiras` (resources/css/zeiras.css) è il bundle senza gli stili dei componenti di `STILI_A_PARTE`, le altre
 * righe com'erano e nel loro ordine; `stili[nome]` (resources/css/zeiras/<Nome>.css) sono quelli di un componente; `proprie[nome]`
 * le classi che solo i suoi stili definiscono (una classe che sta negli stili di due componenti è del primo dei due). Se gli stili
 * di un componente non ci sono, ci sono due volte o non hanno una classe loro, lancia un errore.
 */
/** resources/zeiras/bundle.js accanto allo script, o nella cartella da cui si lancia (dove l'indirizzo del modulo non è un file: vitest). */
function ilBundleJs() {
    const qui = new URL('../resources/zeiras/bundle.js', import.meta.url);

    return readFileSync(qui.protocol === 'file:' ? qui : `${process.cwd()}/resources/zeiras/bundle.js`, 'utf8');
}

export function dividiIlCss(css, js = ilBundleJs()) {
    const righe = coiCssDelPacchetto(css).split('\n');
    // Voce #5471 (lotto 0654, richiesta 608): le schede secondo il riquadro (`cardsBelow`) sono un blocco solo, dal suo commento alla
    // chiusura del suo `@container`. Esce intero e va in fondo al CSS della DataTable: ripete le schede sotto i 720 px, che restano in
    // zeiras.css dove le usa anche il TreeTable, e diviso regola per regola peserebbe su ogni pagina. In fondo vince su ciò che annulla.
    const daSchede = righe.findIndex((riga) => riga.startsWith('/* cardsBelow '));
    const schede = daSchede === -1 ? [] : righe.splice(daSchede, righe.indexOf('}', daSchede) - daSchede + 1);
    const tolte = new Set();
    // Le righe di ogni componente, per indice: quelle sotto il suo commento e quelle che vi stanno sotto un altro (voce #4562).
    const indici = Object.fromEntries(PER_COMMENTO.map((nome) => [nome, []]));
    const regioni = {};
    // I prefissi delle classi della prima regola di ogni componente, letti una volta sola (voce #5205: lo script raddoppiava i tempi).
    const giaLetti = new Map();
    const primiPrefissi = (altro) => {
        if (!giaLetti.has(altro)) {
            const inizio = INIZIO_DEGLI_STILI(altro);
            const da = righe.findIndex((riga) => inizio.test(riga));
            vuole(da >= 0, `il commento «/* ${altro} …», che segna gli stili di ${altro} in bundle.css, c'è 0 volte`);
            const prima = righe.slice(da + 1).find((riga) => /\.zr-[a-z]/.test(riga)) ?? '';
            giaLetti.set(altro, [...prima.matchAll(CLASSE)].map((trovata) => /^zr-[a-z]+/.exec(trovata[1])?.[0]).filter(Boolean));
        }

        return giaLetti.get(altro);
    };
    for (const nome of PER_COMMENTO) {
        const inizi = righe.flatMap((riga, indice) => (INIZIO_DEGLI_STILI(nome).test(riga) ? [indice] : []));
        vuole(inizi.length === 1, `il commento «/* ${nome} …», che segna gli stili di ${nome} in bundle.css, c'è ${inizi.length} volte`);
        const [inizio] = inizi;
        const commentoDopo = (da) => righe.findIndex((riga, indice) => indice > da && riga.startsWith('/* '));
        let seguente = commentoDopo(inizio);
        const prefissiAltrui = new Set(PER_COMMENTO.filter((altro) => altro !== nome).flatMap((altro) => primiPrefissi(altro)));
        // Voce #5087 (lotto 0595): un commento in mezzo agli stili del componente (sotto DateField `/* calendar="beside" …`)
        // non li chiude quando ogni regola che lo segue, fino al commento dopo, nomina una classe coi prefissi della prima
        // regola del componente che nessuna regola sopra il suo commento usa (`zr-datefield`, non `zr-input`, che è comune:
        // revisione della PR #313, R1): sono ancora i suoi stili.
        const primaRegola = righe.slice(inizio + 1, seguente === -1 ? righe.length : seguente).find((riga) => /\.zr-[a-z]/.test(riga)) ?? '';
        const prefissiSopra = new Set(righe.slice(0, inizio).flatMap((riga) => [...riga.matchAll(CLASSE)].map((trovata) => /^zr-[a-z]+/.exec(trovata[1])?.[0])));
        const suoiPrefissi = new Set([...primaRegola.matchAll(CLASSE)].map((trovata) => /^zr-[a-z]+/.exec(trovata[1])?.[0]).filter((prefisso) => prefisso && !prefissiSopra.has(prefisso)));
        while (seguente !== -1 && !PER_COMMENTO.some((altro) => INIZIO_DEGLI_STILI(altro).test(righe[seguente]))) {
            const dopo = commentoDopo(seguente);
            const regole = righe.slice(seguente + 1, dopo === -1 ? righe.length : dopo).filter((riga) => /\.zr-[a-z]/.test(riga));
            const delComponente = (riga) => [...riga.matchAll(CLASSE)].some((trovata) => suoiPrefissi.has(/^zr-[a-z]+/.exec(trovata[1])?.[0]));
            // Voce #5205 (lotto 0630): dopo il commento in mezzo agli stili dell'AssistantAsk, che il bundle ha messo dentro quelli
            // dell'AssistantNav, ci sono le ultime regole dell'AssistantNav: per un componente diviso regola per regola sono ancora
            // nella sua zona, e la divisione le manda nel CSS del componente a parte di cui hanno i prefissi.
            const dAltri = (riga) => REGOLA_PER_REGOLA.includes(nome) && [...riga.matchAll(CLASSE)].every((trovata) => prefissiAltrui.has(/^zr-[a-z]+/.exec(trovata[1])?.[0]));
            const sue = regole.length > 0 && regole.some(delComponente) && regole.every((riga) => delComponente(riga) || dAltri(riga));
            if (!sue) break;
            seguente = dopo;
        }
        let fine = seguente === -1 ? righe.length : seguente;
        while (fine > inizio + 1 && righe[fine - 1].trim() === '') fine -= 1;
        regioni[nome] = [inizio, fine];
    }
    // Voce #4562: sotto il commento di un componente il bundle mette a volte le regole d'altri (sotto ReorderList quelle della
    // FilterBar e della DataTable, sotto RichTextField il Calendar a 720 px, sotto AgendaGrid il RadioGroup per chi chiede meno
    // movimento). Una regola — una riga, o un `@media` su più righe — è del componente del commento se nomina una classe coi suoi
    // prefissi (quelli della prima regola sotto il commento: `zr-reorder`, `zr-input` e `zr-datefield`…); se no è di un altro
    // componente a parte di cui nomina i prefissi, e va nel suo CSS; se no resta in zeiras.css, al suo posto. Fino alla `v5.50.0`
    // restava in zeiras.css solo se tutti i suoi prefissi li usavano anche regole fuori dai componenti a parte, e se no andava nel
    // componente del commento: dal lotto 0561 (voce #4613) sotto il commento dello ShareDialog c'è `.zr-kbd`, che il `Menu` usa e
    // che nessun'altra regola nomina, e il `Menu` avrebbe importato il CSS dello ShareDialog. In zeiras.css una regola c'è sempre.
    // Una regola senza classi (`@keyframes`) resta nel componente del commento.
    const prefissiDi = (testo) => new Set(classiIn([testo]).map((classe) => /^zr-[a-z]+/.exec(classe)?.[0]).filter(Boolean));
    const prefissi = Object.fromEntries(PER_COMMENTO.map((nome) => {
        const [inizio, fine] = regioni[nome];
        const prima = righe.slice(inizio + 1, fine).find((riga) => classiIn([riga]).length > 0);

        return [nome, prefissiDi(prima ?? '')];
    }));
    // Le righe sotto il commento di un componente a parte, e quelle fuori con le loro classi.
    const dentro = new Set(PER_COMMENTO.flatMap((nome) => Array.from({ length: regioni[nome][1] - regioni[nome][0] }, (_vuoto, passo) => regioni[nome][0] + passo)));
    const fuori = righe.flatMap((riga, indice) => (dentro.has(indice) ? [] : [[indice, new Set(classiIn([riga]))]]));
    for (const nome of PER_COMMENTO) {
        const [inizio, fine] = regioni[nome];
        indici[nome].push(inizio);
        if (!REGOLA_PER_REGOLA.includes(nome)) {
            for (let indice = inizio + 1; indice < fine; indice += 1) indici[nome].push(indice);
            continue;
        }
        for (let indice = inizio + 1; indice < fine;) {
            let ultima = indice;
            let profondita = (righe[indice].match(/\{/g) ?? []).length - (righe[indice].match(/\}/g) ?? []).length;
            while (profondita > 0 && ultima + 1 < fine) {
                ultima += 1;
                profondita += (righe[ultima].match(/\{/g) ?? []).length - (righe[ultima].match(/\}/g) ?? []).length;
            }
            const regola = righe.slice(indice, ultima + 1);
            // Voce #5205 (lotto 0630): un `@keyframes` non ha classi, ma il suo nome ha il prefisso del componente che lo usa
            // (`zr-asst-pop`, dell'AssistantNav, sotto il commento dell'AssistantAsk): va nel suo CSS, non in quello del commento.
            const animazione = /^@keyframes (zr-[a-z]+)/.exec(regola[0])?.[1];
            const suoi = animazione !== undefined ? new Set([animazione]) : prefissiDi(regola.join('\n'));
            // Una classe della regola che una regola di zeiras.css nomina più avanti, e mai prima del commento (le azioni di
            // AppointmentItem nel `row-gap` al tocco della densità): nel CSS a parte, che arriva dopo, la regola vincerebbe su
            // quella che nel bundle la segue. Resta in zeiras.css, al suo posto.
            // Voce #5205 (lotto 0630): le ultime regole dell'AssistantNav, che il bundle mette sotto il commento dell'AssistantAsk,
            // sono la coda del componente interrotto dal commento, che non si divide regola per regola: vanno nel suo CSS come le
            // altre sue, dov'erano fino alla `v5.142.0`, anche se una regola di zeiras.css più avanti nomina le loro classi.
            const interrotto = PER_COMMENTO.find((altro) => !REGOLA_PER_REGOLA.includes(altro) && regioni[altro][1] === inizio);
            const coda = suoi.size > 0 && ![...suoi].some((prefisso) => prefissi[nome].has(prefisso))
                && interrotto !== undefined && [...suoi].some((prefisso) => prefissi[interrotto].has(prefisso));
            // Voce #5206 (lotto 0631): sotto il commento del RecurrenceField il bundle ha lasciato l'ultima regola del TimeField
            // (`.zr-timefield-range.is-error .zr-input`), che coi prefissi di `.zr-input` sarebbe andata nel CSS del DateField. Una
            // regola d'altri va nel CSS di un componente a parte solo se nomina un suo prefisso proprio: uno della sua prima regola
            // che nessuna regola di zeiras.css usa prima del commento (`zr-input`, `zr-btn`, `zr-field` sono di tutti). Se non ne
            // nomina, è la coda delle regole di zeiras.css che la precedono: resta in zeiras.css, al suo posto (revisione, R1).
            // Voce #5218 (lotto 0633, residuo R1 della #5206): il componente di una regola si sceglie dai suoi prefissi propri, quelli
            // che nessuna regola di zeiras.css usa prima del commento. Coi prefissi di tutti (`zr-input`), una regola d'altri
            // (`.zr-savedviews .zr-input`) andava nel componente del commento, o nel primo dell'elenco che li ha.
            // Resta scoperta la regola di un componente di zeiras.css sotto il commento di uno a parte con cui ha un prefisso di
            // tutti: va in quello del commento. Nel bundle di oggi non c'è.
            const diZeirasPrima = (prefisso) => fuori.some(([dove, classi]) => dove < inizio && [...classi].some((classe) => classe.startsWith(`${prefisso}-`) || classe === prefisso));
            const haUnoSuo = (altro) => [...suoi].some((prefisso) => prefissi[altro].has(prefisso) && !diZeirasPrima(prefisso));
            const di = coda ? interrotto : suoi.size === 0 || haUnoSuo(nome)
                ? nome
                : PER_COMMENTO.find(haUnoSuo)
                    ?? ([...suoi].some((prefisso) => prefissi[nome].has(prefisso)) ? nome : undefined);
            const scavalca = !coda && classiIn(regola).some((classe) => fuori.some(([dove, classi]) => dove > ultima && classi.has(classe))
                && !fuori.some(([dove, classi]) => dove < inizio && classi.has(classe)));
            if (scavalca) {
                indice = ultima + 1;
                continue;
            }
            if (di !== undefined) for (let questa = indice; questa <= ultima; questa += 1) indici[di].push(questa);
            indice = ultima + 1;
        }
    }
    const blocchi = {};
    for (const nome of PER_COMMENTO) {
        const [inizio] = regioni[nome];
        const suoi = [...new Set(indici[nome])].sort((a, b) => a - b);
        for (const indice of suoi) tolte.add(indice);
        // La riga vuota che separa gli stili da ciò che sta sopra va via con loro.
        if (inizio > 0 && righe[inizio - 1].trim() === '') tolte.add(inizio - 1);
        blocchi[nome] = suoi.map((indice) => righe[indice]);
    }
    const resto = righe.filter((_riga, indice) => !tolte.has(indice));
    const restoFuori = righe.flatMap((riga, indice) => (!tolte.has(indice) && !dentro.has(indice) ? [[indice, riga]] : []));
    // Voce #5203 (lotto 0629): un `@media` su più righe fuori dai componenti a parte che nomina le classi di più componenti (la
    // barra a icone dell'AppShell, con le righe dell'assistente `.zr-asst` accanto a quelle di `.zr-side` e `.zr-nav`) è dell'AppShell
    // e resta in zeiras.css, intero: le sue righe coi prefissi di un componente a parte non sono un blocco spezzato.
    const prefissiDelBlocco = new Map();
    for (let indice = 0; indice < righe.length; indice += 1) {
        if (!righe[indice].startsWith('@') || dentro.has(indice)) continue;
        let ultima = indice;
        let profondita = (righe[indice].match(/\{/g) ?? []).length - (righe[indice].match(/\}/g) ?? []).length;
        while (profondita > 0 && ultima + 1 < righe.length) {
            ultima += 1;
            profondita += (righe[ultima].match(/\{/g) ?? []).length - (righe[ultima].match(/\}/g) ?? []).length;
        }
        const suoi = prefissiDi(righe.slice(indice, ultima + 1).join('\n'));
        // Solo i blocchi della barra laterale dell'AppShell (`.zr-side`): un altro `@media` misto resta sotto il controllo
        // del blocco spezzato (revisione della PR #359).
        if (!suoi.has('zr-side')) { indice = ultima; continue; }
        for (let questa = indice + 1; questa < ultima; questa += 1) prefissiDelBlocco.set(questa, suoi);
        indice = ultima;
    }
    // Il prefisso delle classi di un blocco (`zr-mention` da `.zr-mention-anchor`) fuori dal blocco vuol dire un blocco spezzato:
    // un commento in mezzo agli stili del componente, e il resto dei suoi stili lasciato in zeiras.css.
    // Il prefisso viene dalla prima classe del blocco che il resto non ha (revisione della PR #134, seconda lettura).
    const delResto = new Set(classiIn(resto));
    for (const nome of PER_COMMENTO) {
        const sua = classiIn(blocchi[nome]).find((classe) => !delResto.has(classe) && /^zr-[a-z]+/.test(classe));
        vuole(sua !== undefined, `gli stili di ${nome} in bundle.css non hanno una classe loro`);
        const [prefisso] = /^zr-[a-z]+/.exec(sua);
        // Voce #4562: una regola che nomina insieme le classi di più componenti (le azioni al tocco di AppointmentItem accanto a
        // quelle del `PageHeader`, nel blocco della densità) non è un blocco spezzato: ha una classe che il resto usa anche in
        // altre righe, e resta in zeiras.css, che arriva sempre prima del CSS a parte.
        const delPrefisso = new RegExp(`\\.${prefisso}(?![a-z])`);
        const altrove = new Set(classiIn(resto.filter((riga) => !delPrefisso.test(riga))));
        // Le righe lasciate apposta in zeiras.css da sotto il commento di un componente (voce #4562) non sono un blocco spezzato.
        const fuori = restoFuori
            .filter(([indice, riga]) => delPrefisso.test(riga) && !classiIn([riga]).some((classe) => !classe.startsWith(prefisso) && altrove.has(classe))
                && ![...(prefissiDelBlocco.get(indice) ?? [])].some((altro) => altro !== prefisso))
            .map(([, riga]) => riga);
        vuole(fuori.length === 0, `in bundle.css ${fuori.length} righe con le classi .${prefisso} stanno fuori dagli stili di ${nome}, dopo un commento: «${fuori[0]?.slice(0, 60)}»`);
    }
    const prese = new Set(classiIn(resto));
    const proprie = {};
    for (const nome of [...PER_COMMENTO].sort((a, b) => righe.indexOf(blocchi[a][0]) - righe.indexOf(blocchi[b][0]))) {
        proprie[nome] = classiIn(blocchi[nome]).filter((classe) => !prese.has(classe));
        vuole(proprie[nome].length > 0, `gli stili di ${nome} in bundle.css non hanno una classe loro`);
        proprie[nome].forEach((classe) => prese.add(classe));
    }
    const nomi = STILI_A_PARTE;
    const perClassi = dividiPerClassi(resto, PER_COMMENTO.flatMap((nome) => blocchi[nome]), classiInsieme(js));
    for (const nome of Object.keys(PER_CLASSI)) {
        vuole(perClassi.blocchi[nome].length > 0, `in bundle.css nessuna regola di ${nome} esce da zeiras.css: le sue classi (PER_CLASSI) non sono più quelle del bundle`);
        blocchi[nome] = perClassi.blocchi[nome];
        proprie[nome] = PER_CLASSI[nome];
        if (nome === 'DataTable') blocchi[nome] = [...blocchi[nome], ...schede];
    }

    return {
        zeiras: nelloStrato(GENERATO_DAL_CSS(`È resources/zeiras/bundle.css (il design system di Zeiras, copia derivata) senza gli stili di ${nomi.join(' e di ')}, che stanno in resources/css/zeiras/ e arrivano col loro modulo, coi font del pacchetto (resources/css/font.css) al posto di Google Fonts, la regola del pacchetto per chi chiede meno movimento (resources/css/movimento.css), la barra d'avanzamento di Inertia (resources/css/avanzamento.css) e i rimedi provvisori al design system (resources/css/rimedi.css), con le regole del design system e i rimedi in \`@layer zeiras\`.`), perClassi.resto),
        stili: Object.fromEntries(nomi.map((nome) => [nome, nelloStrato(GENERATO_DAL_CSS(`Sono gli stili di ${nome} di resources/zeiras/bundle.css (il design system di Zeiras, copia derivata), in \`@layer zeiras\`: ${nome in PER_CLASSI ? 'li importano i moduli di resources/js/zeiras/ che usano le sue classi' : `li importa il modulo resources/js/zeiras/${nome}.js`}.`), [...blocchi[nome], ''])])),
        proprie,
        trattenute: perClassi.trattenute,
    };
}

/** I componenti di `STILI_A_PARTE` di cui queste righe usano una classe propria (come nome intero), nell'ordine dell'elenco. */
function stiliUsati(righe, { proprie }) {
    const testo = righe.join('\n');

    return STILI_A_PARTE.filter((altro) => proprie[altro].some((classe) => new RegExp(`(?<![\\w-])${classe}(?![\\w-])`).test(testo)));
}

// Dalla `v4.30.0` (voce #3511): un modulo per ogni nome che il bundle registra, resources/js/zeiras/<Nome>.js, e `componenti.js`
// che li ri-esporta soltanto. Prima `componenti.js` era un modulo solo: una pagina a richiesta che ne prendeva un componente
// lasciava nel pezzo dell'ingresso, che importa lo stesso modulo, il codice di quel componente. Con un modulo per nome la build
// di un frontend mette ogni componente nel pezzo che lo usa. Il corpo del bundle si divide in istruzioni (quelle che stanno su
// una riga in comune vanno insieme: «var uid = 0; function useId…»), ognuna col testo che le sta sopra, commenti compresi, e va
// in un posto solo: un'istruzione non si copia mai, così uno stato (il contatore degli id, un contesto, una cache) c'è una volta.
// Il posto lo dice chi la usa: la dichiarazione di un nome registrato sta nel suo modulo; una riga privata che serve a un nome
// registrato solo (anche attraverso altre righe) sta nel suo modulo; una che serve a più nomi sta in resources/js/zeiras/interni/,
// insieme alle altre che servono agli stessi nomi, in un modulo che prende il nome della prima. `Avatar.Stack = AvatarStack;` sta
// da sola nel modulo pubblico del nome a cui dà la proprietà (Avatar.js, che ri-esporta Avatar), e il nome sta in interni/ (lotto
// 0531): gli altri moduli lo importano da lì, così chi usa Avatar dentro un componente (la cornice) non porta anche AvatarStack, e
// chi prende Avatar per nome lo riceve con Stack. Ogni altra istruzione senza dichiarazione ferma lo script. Un modulo importa da un altro i nomi
// che usa; se un modulo legge appena caricato un nome di un altro che a sua volta lo importa (un giro), lo script si ferma: in un
// giro il nome letto subito può non esserci ancora. Le righe le legge il parser della build (`parseAst` di Vite).
const COMMENTO_GENERATO = (...cheCosa) => ['// Generato da scripts/componenti.mjs: non si ritocca a mano.', ...cheCosa.map((riga) => `// ${riga}`), '// A un riallineamento si rigenera con `npm run componenti`.'];

/** I nomi che un'istruzione dichiara, o `null` se non ne dichiara. Una dichiarazione che non è di nomi semplici ferma lo script. */
function dichiaratiDa(istruzione, numero) {
    if (istruzione.type === 'FunctionDeclaration' || istruzione.type === 'ClassDeclaration') return [istruzione.id.name];
    if (istruzione.type !== 'VariableDeclaration') return null;

    return istruzione.declarations.map((dichiarazione) => {
        vuole(dichiarazione.id.type === 'Identifier', `la riga ${numero} dichiara i nomi in una forma che lo script non legge (${dichiarazione.id.type})`);

        return dichiarazione.id.name;
    });
}

/** I nomi che un modello di assegnazione lega (`a`, `{ a, b: c }`, `[a, ...b]`, `a = 1`). */
function legatiDa(modello, nomi = []) {
    if (modello === null) return nomi;
    if (modello.type === 'Identifier') nomi.push(modello.name);
    else if (modello.type === 'AssignmentPattern') legatiDa(modello.left, nomi);
    else if (modello.type === 'RestElement') legatiDa(modello.argument, nomi);
    else if (modello.type === 'ArrayPattern') modello.elements.forEach((elemento) => legatiDa(elemento, nomi));
    else if (modello.type === 'ObjectPattern') modello.properties.forEach((proprieta) => legatiDa(proprieta.type === 'RestElement' ? proprieta : proprieta.value, nomi));

    return nomi;
}

/** I nomi che una funzione ha suoi: il suo nome, i parametri, e ciò che dichiara dentro (fuori dalle funzioni che ha dentro). */
function localiDi(funzione) {
    const nomi = [...(funzione.id ? [funzione.id.name] : []), ...funzione.params.flatMap((parametro) => legatiDa(parametro))];
    const cerca = (nodo) => {
        if (nodo === null || typeof nodo !== 'object') return;
        if (Array.isArray(nodo)) {
            nodo.forEach(cerca);

            return;
        }
        if (nodo.type === 'VariableDeclarator') legatiDa(nodo.id, nomi);
        if ((nodo.type === 'FunctionDeclaration' || nodo.type === 'ClassDeclaration') && nodo.id) nomi.push(nodo.id.name);
        if (/Function/.test(nodo.type)) return;
        for (const chiave of Object.keys(nodo)) if (!['type', 'start', 'end', 'range', 'loc'].includes(chiave)) cerca(nodo[chiave]);
    };
    cerca(funzione.body);

    return new Set(nomi);
}

/**
 * I nomi che un nodo usa (`usati`), quelli che legge appena il modulo si carica (`subito`: fuori da una funzione, o in una
 * funzione passata a una chiamata fatta lì, come il `.map` dei dati di esempio), fra questi quelli che chiama (`chiamati`), e
 * quelli a cui dà un valore (`assegnati`: `uid += 1` di AppShell), fuori dai nomi che una funzione ha suoi. Una proprietà
 * (`a.b`, `{ b: … }`) non è un nome.
 */
function nomiIn(nodo, letti, inFunzione = false, funzioniSubito = false, locali = new Set()) {
    if (nodo === null || typeof nodo !== 'object') return;
    if (Array.isArray(nodo)) {
        nodo.forEach((uno) => nomiIn(uno, letti, inFunzione, funzioniSubito, locali));

        return;
    }
    if (nodo.type === 'Identifier') {
        letti.usati.add(nodo.name);
        if (!inFunzione) letti.subito.add(nodo.name);

        return;
    }
    if (nodo.type === 'MemberExpression' && !nodo.computed) {
        nomiIn(nodo.object, letti, inFunzione, false, locali);

        return;
    }
    if (['Property', 'MethodDefinition', 'PropertyDefinition'].includes(nodo.type) && !nodo.computed && !nodo.shorthand) {
        nomiIn(nodo.value, letti, inFunzione, funzioniSubito, locali);

        return;
    }
    const assegnato = nodo.type === 'AssignmentExpression' ? nodo.left : nodo.type === 'UpdateExpression' ? nodo.argument : null;
    if (assegnato?.type === 'Identifier' && !locali.has(assegnato.name)) letti.assegnati.add(assegnato.name);
    if ((nodo.type === 'CallExpression' || nodo.type === 'NewExpression') && !inFunzione) {
        if (nodo.callee.type === 'Identifier') letti.chiamati.add(nodo.callee.name);
        nomiIn(nodo.callee, letti, false, true, locali);
        nomiIn(nodo.arguments, letti, false, true, locali);

        return;
    }
    const funzione = /Function/.test(nodo.type);
    const dentro = funzione ? new Set([...locali, ...localiDi(nodo)]) : locali;
    for (const chiave of Object.keys(nodo)) {
        if (!['type', 'start', 'end', 'range', 'loc'].includes(chiave)) nomiIn(nodo[chiave], letti, inFunzione || (funzione && !funzioniSubito), false, dentro);
    }
}

/**
 * Le istruzioni del corpo, quelle su una riga in comune insieme: per ognuna il testo (con ciò che le sta sopra), il numero della
 * riga del bundle, i nomi che dichiara, quelli che usa, legge subito e chiama, e il nome a cui dà una proprietà (`Avatar.Stack`).
 */
function istruzioni(corpo) {
    const testo = corpo.join('\n');
    let albero;
    try {
        albero = parseAst(testo);
    } catch (errore) {
        vuole(false, `il corpo non si legge come JavaScript (${errore.message.split('\n')[0]})`);
    }
    const rigaDi = (posto) => testo.slice(0, posto).split('\n').length - 1;
    const unita = [];
    for (const istruzione of albero.body) {
        const prima = rigaDi(istruzione.start), ultima = rigaDi(istruzione.end);
        const numero = prima + 4;
        const dichiarati = dichiaratiDa(istruzione, numero);
        let proprietaDi = null;
        if (dichiarati === null) {
            const assegnazione = istruzione.type === 'ExpressionStatement' ? istruzione.expression : null;
            proprietaDi = assegnazione?.type === 'AssignmentExpression' && assegnazione.left.type === 'MemberExpression' && !assegnazione.left.computed && assegnazione.left.object.type === 'Identifier' ? assegnazione.left.object.name : null;
            vuole(proprietaDi !== null, `la riga ${numero} («${testo.slice(istruzione.start, Math.min(istruzione.end, istruzione.start + 60)).split('\n')[0]}») non dichiara un nome né dà una proprietà a un nome: lo script non sa in quale modulo metterla`);
        }
        const letti = { usati: new Set(), subito: new Set(), chiamati: new Set(), assegnati: new Set() };
        nomiIn(istruzione, letti);
        const sullaStessaRiga = unita.at(-1)?.ultima === prima ? unita.at(-1) : null;
        if (sullaStessaRiga !== null) {
            sullaStessaRiga.ultima = ultima;
            sullaStessaRiga.dichiarati.push(...(dichiarati ?? []));
            vuole(proprietaDi === null && sullaStessaRiga.proprietaDi === null, `la riga ${numero} dà una proprietà a un nome sulla riga di un'altra istruzione: lo script non sa in quale modulo metterla`);
            for (const chiave of ['usati', 'subito', 'chiamati', 'assegnati']) letti[chiave].forEach((nome) => sullaStessaRiga[chiave].add(nome));
            continue;
        }
        unita.push({ prima, ultima, numero, dichiarati: dichiarati ?? [], proprietaDi, dichiarazione: istruzione.type, ...letti });
    }
    // Il testo di un'istruzione va dalla riga dopo quella che chiude la precedente alla riga che la chiude: i commenti sopra sono suoi.
    unita.forEach((una, indice) => {
        una.testo = corpo.slice(indice === 0 ? 0 : unita[indice - 1].ultima + 1, una.ultima + 1);
        while (una.testo.length > 1 && una.testo[0].trim() === '') una.testo = una.testo.slice(1);
    });

    return unita;
}

/** Il nome del file di un modulo, da resources/js/zeiras. */
const fileDi = (modulo) => (modulo.interno ? `interni/${modulo.nome}.js` : `${modulo.nome}.js`);
/** Il percorso con cui il modulo `da` importa il modulo `a`. */
function percorso(da, a) {
    if (da.interno === a.interno) return `./${a.nome}`;

    return da.interno ? `../${a.nome}` : `./interni/${a.nome}`;
}

/**
 * I moduli dei componenti: per ogni file, da resources/js/zeiras (`componenti.js`, `<Nome>.js`, `interni/<nome>.js`), il suo testo.
 * Con `divisi` (da `dividiIlCss`) un modulo che usa le classi proprie di un componente di `STILI_A_PARTE` ne importa gli stili.
 * Se una cosa non è come lo script la conosce lancia un errore che dice quale.
 */
export function moduli({ corpo, nomi }, divisi = undefined) {
    const unita = istruzioni(corpo);
    const dove = new Map();
    unita.forEach((una, indice) => una.dichiarati.forEach((nome) => {
        vuole(!dove.has(nome), `«${nome}» è dichiarato due volte (righe ${unita[dove.get(nome) ?? 0]?.numero} e ${una.numero})`);
        dove.set(nome, indice);
    }));
    // Certe istruzioni stanno nello stesso modulo di un'altra, e chi usa l'una usa anche l'altra: quella che dà una proprietà a un
    // nome sta con lui, e quella che dà un valore a un nome dichiarato altrove (`uid += 1` di AppShell) sta con la sua dichiarazione,
    // perché in un modulo ES un nome importato non si assegna. Il gruppo ha il modulo del nome registrato che contiene.
    const capo = unita.map((_una, indice) => indice);
    const radice = (indice) => (capo[indice] === indice ? indice : (capo[indice] = radice(capo[indice])));
    const unisci = (a, b) => {
        capo[radice(a)] = radice(b);
    };
    // Le istruzioni che danno una proprietà a un nome registrato: ognuna nel modulo pubblico di quel nome, da sola (vedi sopra).
    const proprietaDi = new Map();
    unita.forEach((una, indice) => {
        if (una.proprietaDi !== null) {
            vuole(dove.has(una.proprietaDi), `la riga ${una.numero} dà una proprietà a «${una.proprietaDi}», che il corpo del bundle non dichiara`);
            if (nomi.includes(una.proprietaDi)) {
                vuole(!proprietaDi.has(una.proprietaDi), `due righe danno una proprietà a «${una.proprietaDi}»: lo script ne mette una sola nel suo modulo pubblico`);
                proprietaDi.set(una.proprietaDi, indice);
            } else unisci(indice, dove.get(una.proprietaDi));
        }
        for (const nome of una.assegnati) if (dove.has(nome) && dove.get(nome) !== indice) unisci(indice, dove.get(nome));
    });
    const registratiIn = (indice) => unita[indice].dichiarati.filter((nome) => nomi.includes(nome));
    const perGruppo = new Map();
    unita.forEach((_una, indice) => {
        const gruppo = radice(indice);
        const scelto = perGruppo.get(gruppo);
        if (scelto === undefined || (registratiIn(scelto).length === 0 && registratiIn(indice).length > 0)) perGruppo.set(gruppo, indice);
        else vuole(registratiIn(indice).length === 0 || registratiIn(scelto).length === 0, `le righe ${unita[scelto].numero} e ${unita[indice].numero} dichiarano due nomi registrati e devono stare nello stesso modulo (una dà un valore o una proprietà a un nome dell'altra): lo script dà un modulo a ognuno`);
    });
    const conChi = unita.map((_una, indice) => perGruppo.get(radice(indice)));
    const dipende = unita.map(() => new Set());
    unita.forEach((una, indice) => {
        for (const nome of una.usati) if (dove.has(nome) && conChi[dove.get(nome)] !== conChi[indice]) dipende[conChi[indice]].add(conChi[dove.get(nome)]);
    });

    // Per ogni istruzione, i nomi registrati che la raggiungono.
    const diChi = unita.map(() => new Set());
    for (const nome of nomi) {
        vuole(dove.has(nome), `il bundle registra «${nome}», che il corpo non dichiara`);
        const visti = new Set();
        const daVedere = [dove.get(nome)];
        while (daVedere.length > 0) {
            const indice = daVedere.pop();
            if (visti.has(indice)) continue;
            visti.add(indice);
            diChi[indice].add(nome);
            daVedere.push(...dipende[indice]);
        }
    }
    // Il modulo di ogni istruzione.
    const perNome = new Map();
    const interni = new Map();
    const modulo = unita.map((una, indice) => {
        if (una.proprietaDi !== null && proprietaDi.get(una.proprietaDi) === indice) return null;
        const registrati = una.dichiarati.filter((nome) => nomi.includes(nome));
        vuole(registrati.length <= 1, `la riga ${una.numero} dichiara più nomi registrati (${registrati.join(', ')}): lo script dà un modulo a ognuno`);
        if (conChi[indice] !== indice) return null;
        if (registrati.length === 1) {
            const suo = { nome: registrati[0], interno: false, unita: [] };
            perNome.set(registrati[0], suo);

            return suo;
        }
        if (diChi[indice].size === 1) return [...diChi[indice]][0];
        const chiave = [...diChi[indice]].sort().join(',');
        const primo = unita.flatMap((altra, quale) => (conChi[quale] === indice ? altra.dichiarati : []))[0];
        if (!interni.has(chiave)) interni.set(chiave, { nome: primo, interno: true, unita: [] });

        return interni.get(chiave);
    });
    const moduloDi = (indice) => {
        const suo = modulo[conChi[indice]];

        return typeof suo === 'string' ? perNome.get(suo) : suo;
    };
    // Il nome che riceve una proprietà va in interni/ (gli altri moduli lo importano da lì), e il suo modulo pubblico ha la proprietà.
    const pubblici = new Map();
    for (const [nome, indice] of proprietaDi) {
        const casa = perNome.get(nome);
        casa.interno = true;
        casa.conProprieta = true;
        pubblici.set(indice, { nome, interno: false, unita: [], pubblico: true });
    }
    const moduloDiPrima = moduloDi;
    const moduloDiOra = (indice) => pubblici.get(indice) ?? moduloDiPrima(indice);
    unita.forEach((_una, indice) => moduloDiOra(indice).unita.push(indice));
    const tutti = [...perNome.values(), ...interni.values(), ...pubblici.values()];
    const nomiDeiFile = new Map();
    for (const uno of tutti) {
        const chiave = fileDi(uno).toLowerCase();
        vuole(!nomiDeiFile.has(chiave) && !['componenti.js', 'index.js'].includes(chiave), `due moduli avrebbero lo stesso file, ${fileDi(uno)}`);
        nomiDeiFile.set(chiave, uno);
    }

    // Gli import: per ogni modulo, i nomi che usa e che stanno in un altro.
    const importa = new Map(tutti.map((uno) => [uno, new Map()]));
    const esporta = new Map(tutti.map((uno) => [uno, new Set(uno.interno ? [] : [uno.nome])]));
    for (const uno of tutti) {
        for (const indice of uno.unita) {
            for (const nome of unita[indice].usati) {
                if (!dove.has(nome)) continue;
                const altro = moduloDi(dove.get(nome));
                if (altro === uno) continue;
                if (!importa.get(uno).has(altro)) importa.get(uno).set(altro, new Set());
                importa.get(uno).get(altro).add(nome);
                esporta.get(altro).add(nome);
            }
        }
    }
    // Un nome letto subito da un altro modulo (una `var`, o una funzione chiamata lì per lì) non può stare in un giro.
    const raggiunge = (da, a, visti = new Set()) => {
        if (da === a) return true;
        if (visti.has(da)) return false;
        visti.add(da);

        return [...importa.get(da).keys()].some((altro) => raggiunge(altro, a, visti));
    };
    for (const uno of tutti) {
        for (const indice of uno.unita) {
            for (const nome of unita[indice].subito) {
                if (!dove.has(nome) || moduloDi(dove.get(nome)) === uno) continue;
                const altro = moduloDi(dove.get(nome));
                const funzione = unita[dove.get(nome)].dichiarazione === 'FunctionDeclaration';
                vuole((funzione && !unita[indice].chiamati.has(nome)) || !raggiunge(altro, uno), `la riga ${unita[indice].numero} legge subito «${nome}» di ${fileDi(altro)}, che importa ${fileDi(uno)}: in un giro il nome può non esserci ancora`);
            }
        }
    }

    const file = {};
    file['componenti.js'] = [
        ...COMMENTO_GENERATO(
            'Sono i nomi che resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) registra, ognuno dal suo modulo',
            '(resources/js/zeiras/<Nome>.js): la build di un frontend mette ogni componente nel pezzo che lo usa.',
        ),
        // Nell'ordine in cui il bundle li dichiara, non in quello della registrazione: la build mette i moduli nell'ordine in cui li
        // incontra, e un'app che li prende tutti (l'ingresso di sempre) resta, con gzip, quasi quanto il bundle (+96 byte, non +993).
        ...[...nomi].sort((a, b) => dove.get(a) - dove.get(b)).map((nome) => `export { ${nome} } from './${nome}';`),
        '',
    ].join('\n');
    // Gli stili di ogni modulo: quelli di cui le sue righe usano una classe. In un modulo di interni/ una classe che usano solo
    // alcune righe non arriva a chi ne importa soltanto le altre (lotto 0622, voce #5261: in interni/TOUCH_WAIT.js touchPress fa il
    // fantasma delle lavagne con `zr-card-ghost`, e il Calendar, che importa di lì solo lo stato del tocco, portava i 10 kB del CSS
    // della lavagna). Se un modulo che lo importa non prende nessun nome che arriva a quelle righe, il CSS lo importa chi li prende,
    // al posto suo; quello che un modulo riceve così non si divide di nuovo.
    const stiliDi = new Map(tutti.map((uno) => [uno, divisi === undefined ? [] : stiliUsati(uno.unita.flatMap((indice) => unita[indice].testo), divisi)]));
    const ricevuti = new Set();
    for (const uno of divisi === undefined ? [] : tutti.filter((suo) => suo.interno && !suo.conProprieta)) {
        for (const altro of stiliDi.get(uno).filter((stile) => !ricevuti.has(`${fileDi(uno)} ${stile}`))) {
            const usano = new Set(uno.unita.filter((indice) => stiliUsati(unita[indice].testo, divisi).includes(altro)));
            for (let prima = -1; prima !== usano.size;) {
                prima = usano.size;
                for (const indice of uno.unita) if ([...unita[indice].usati].some((nome) => dove.has(nome) && usano.has(dove.get(nome)))) usano.add(indice);
            }
            const portano = (nomi) => [...nomi].some((nome) => usano.has(dove.get(nome)));
            const chi = tutti.filter((suo) => importa.get(suo).has(uno));
            if (chi.every((suo) => portano(importa.get(suo).get(uno)))) continue;
            stiliDi.set(uno, stiliDi.get(uno).filter((stile) => stile !== altro));
            for (const suo of chi.filter((suo) => portano(importa.get(suo).get(uno)) && !stiliDi.get(suo).includes(altro))) {
                ricevuti.add(`${fileDi(suo)} ${altro}`);
                stiliDi.set(suo, STILI_A_PARTE.filter((stile) => stile === altro || stiliDi.get(suo).includes(stile)));
            }
        }
    }
    for (const uno of tutti) {
        const righe = uno.unita.sort((a, b) => a - b).flatMap((indice) => unita[indice].testo);
        const usaReact = uno.unita.some((indice) => unita[indice].usati.has('React') && !dove.has('React'));
        const stili = stiliDi.get(uno);
        const quanti = new Set(uno.unita.flatMap((indice) => [...diChi[conChi[indice]]])).size;
        file[fileDi(uno)] = [
            ...(uno.conProprieta
                ? COMMENTO_GENERATO(
                    `È ${uno.nome} di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) senza la proprietà che il bundle gli dà:`,
                    `i moduli lo importano da qui, e ../${uno.nome}.js gliela dà per chi lo prende per nome.`,
                )
                : uno.pubblico
                ? COMMENTO_GENERATO(
                    `È ${uno.nome} di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) con la proprietà che il bundle gli dà:`,
                    `il nome sta in interni/${uno.nome}.js, che i moduli importano senza portare anche ciò che la proprietà vuole.`,
                )
                : uno.interno
                ? COMMENTO_GENERATO(
                    'Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono',
                    `a ${quanti === 0 ? 'nessun nome registrato' : `${quanti} nomi registrati`}: stanno qui una volta sola e chi le usa le importa.`,
                )
                : COMMENTO_GENERATO(
                    `È ${uno.nome} di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue`,
                    'righe del bundle e quelle private che usa lui solo; il resto lo importa.',
                    ...(esporta.get(uno).size > 1
                        ? [`Qui stanno anche ${[...esporta.get(uno)].filter((nome) => nome !== uno.nome).sort().join(', ')}, che altri moduli importano da qui: ${uno.nome}`, 'dà un valore a un nome delle loro righe, e in un modulo ES un nome importato non si assegna.']
                        : []),
                )),
            ...(usaReact ? ["import * as React from 'react';"] : []),
            // Gli import nell'ordine del bundle (dalla prima riga di ogni modulo): la build mette i moduli nell'ordine in cui li
            // incontra, e il codice resta vicino a quello che nel bundle gli sta accanto, che con gzip pesa meno.
            ...[...importa.get(uno)].sort(([a], [b]) => Math.min(...a.unita) - Math.min(...b.unita)).map(([altro, usati]) => `import { ${[...usati].sort().join(', ')} } from '${percorso(uno, altro)}';`),
            ...stili.map((altro) => `import '${uno.interno ? '../' : ''}../../css/zeiras/${altro}.css';`),
            '',
            ...righe,
            ...(esporta.get(uno).size > 0 ? ['', `export { ${[...esporta.get(uno)].sort().join(', ')} };`] : []),
            '',
        ].join('\n');
    }

    return aRichiesta(file);
}

// Voce 0698 (richiesta 676, zr-pm-ac 31/12): il pannello dell'imbuto (FiltroCampi), le etichette dei filtri attivi (FiltriAttivi) e il
// foglio «Filtra e ordina» (FiltroFoglio) della DataTable non stanno nel JS d'ingresso di chi usa la tabella: le loro funzioni, con quelle
// che servono a loro soli, escono dal modulo che le ha in interni/filtroARichiesta.js, e lì restano tre involucri coi nomi di prima che lo
// chiedono con `import()` al primo montaggio (il foglio è montato con la tabella, chiuso: il modulo arriva prima del primo clic). Finché non
// è arrivato un involucro non mostra niente; il pannello arrivato tardi riprende il fuoco che l'imbuto gli avrebbe dato.
// Voce 0699 (richiesta 677): anche la barra «Filtra e ordina» (BarraFiltri) e gli annunci del numero dei risultati (AnnunciDT), che il lotto 0699 porta
// fuori dalla DataTable, coi testi del filtro (DATATABLE_FILTER_LABELS; testiFiltro resta fuori dal pezzo dal lotto 0703, lo legge anche il TreeTable). Finché il pezzo non è
// arrivato la barra non c'è e degli annunci resta la regione vuota; prima che arrivi i filtri cambiano solo con la ricerca della pagina (query).
export const A_RICHIESTA = { file: 'interni/filtroARichiesta.js', mostrati: ['FiltroCampi', 'FiltroImbuto', 'FiltriAttivi', 'FiltroFoglio', 'BarraFiltri', 'AnnunciDT', 'FiltroPannello'], soloLoro: ['etichettaFiltro', 'erroreFiltro', 'formaFiltro'], delegati: ['opzioniFiltro'], aParte: { file: 'interni/testiDelFiltro.js', nomi: ['testiFiltro'] } };
// Lotto 0703 (richiesta 651): testiFiltro lo legge anche il TreeTable, subito. Sta in un modulo suo (aParte), che il TreeTable e il pezzo
// a richiesta importano: chi usa la sola DataTable non porta i testi del filtro (DATATABLE_FILTER_LABELS) nell'ingresso.

// Le righe che lo script scrive al posto di quelle tolte: le sole, nei moduli, che non vengono dal bundle oltre alle tre segnate pure.
const INVOLUCRI = [
    "  /* zr-core (voci 0698 e 0699, richieste 676 e 677): il pannello dell'imbuto, le etichette dei filtri attivi, il foglio e la barra «Filtra e ordina» e gli annunci",
    "     dei risultati stanno in ./filtroARichiesta.js, chiesto al primo montaggio di uno di loro; qui gli involucri coi nomi di prima, che finché non è arrivato",
    "     non mostrano niente (degli annunci la sola regione vuota) */",
    '  var filtroDi = null, filtroIn = null;',
    "  function caricaFiltro() { return filtroIn || (filtroIn = import('./filtroARichiesta').then(function (m) { filtroDi = m; return m; }, function (e) { filtroIn = null; throw e; })); }",
    '  function useFiltroARichiesta() { var s = useState(!!filtroDi); useEffect(function () { if (!filtroDi) caricaFiltro().then(function () { s[1](true); }, function () {}); }, []); return filtroDi; }',
];
const CORPO_DEGLI_INVOLUCRI = {
    FiltroCampi: [
        '  function FiltroCampi(p) { /* arrivato dopo l\'apertura: il fuoco, che l\'imbuto ha dato al primo pulsante, va al primo campo */',
        '    var m = useFiltroARichiesta(), tardi = useRef(!m);',
        "    useEffect(function () { if (!m || !tardi.current) return; tardi.current = false; var a = document.activeElement, d = a && a.closest ? a.closest('.zr-colfilter-pop') : null, t = d && d.querySelector('input:not([disabled]), select:not([disabled]), button:not([disabled])'); if (t) t.focus({ preventScroll: true }); }, [m]);",
        '    return m ? h(m.FiltroCampi, p) : null;',
        '  }',
    ],
    FiltroImbuto: [
        '  function FiltroImbuto(p) { /* finché il modulo non è arrivato, il pulsante dell\'imbuto senza il pannello; se ha il fuoco, lo passa a quello vero, e se è stato premuto lo preme (31/12) */',
        '    var m = useFiltroARichiesta(), fz = useRef(false), cl = useRef(false), su = useRef(null), on = filtroAttivo(p.f);',
        "    useEffect(function () { var b = m && (fz.current || cl.current) && su.current ? su.current.querySelector('.zr-colfilter-btn') : null, k = cl.current; fz.current = cl.current = false; if (b) { b.focus({ preventScroll: true }); if (k) b.click(); } }, [m]);",
        '    if (m) return h(m.FiltroImbuto, p);',
        "    return h('span', { className: 'zr-colfilter', ref: function (e) { if (e) su.current = e.parentNode; } }, h('button', { type: 'button', className: cx('zr-colfilter-btn', on && 'is-on'), 'aria-label': p.L[on ? 'filterByOn' : 'filterBy'].replace('{col}', function () { return p.nome; }),",
        "      'aria-expanded': false, 'aria-haspopup': 'dialog', onClick: function () { cl.current = true; }, onFocus: function () { fz.current = true; }, onBlur: function () { fz.current = false; } }, h(Icon, { name: 'filter', size: 14 })));",
        '  }',
    ],
    // le scelte di una colonna le chiedono solo il pannello, il foglio e le etichette, che arrivano col modulo: prima non servono
    opzioniFiltro: ['  function opzioniFiltro(c, rows, scelti, loc) { return filtroDi ? filtroDi.opzioniFiltro(c, rows, scelti, loc) : []; }'],
    FiltriAttivi: ['  function FiltriAttivi(p) { var m = useFiltroARichiesta(); return m ? h(m.FiltriAttivi, p) : null; }'],
    FiltroFoglio: ['  function FiltroFoglio(p) { var m = useFiltroARichiesta(); return m ? h(m.FiltroFoglio, p) : null; }'],
    BarraFiltri: ['  function BarraFiltri(p) { var m = useFiltroARichiesta(); return m ? h(m.BarraFiltri, p) : null; }'],
    // la regione degli annunci c'è da subito, vuota, così quella vera arriva in una pagina che ne ha già una
    // lotto 0704 (richiesta 651): «Filtra» delle lavagne sopra i 720 px; finché il pezzo non è arrivato il pulsante chiuso, come l'imbuto
    FiltroPannello: [
        '  function FiltroPannello(p) { /* finché il modulo non è arrivato, il pulsante «Filtra» senza il pannello; se ha il fuoco, lo passa a quello vero, e se è stato premuto lo preme (lotto 0704) */',
        '    var m = useFiltroARichiesta(), fz = useRef(false), cl = useRef(false), su = useRef(null);',
        "    useEffect(function () { var b = m && (fz.current || cl.current) && su.current ? su.current.querySelector('.zr-board-filter') : null, k = cl.current; fz.current = cl.current = false; if (b) { b.focus({ preventScroll: true }); if (k) b.click(); } }, [m]);",
        '    if (m) return h(m.FiltroPannello, p);',
        "    return h('span', { className: cx('zr-filtro-wrap', p.className), ref: function (e) { if (e) su.current = e.parentNode; } }, h('button', { type: 'button', className: 'zr-btn zr-btn-secondary zr-btn-sm zr-board-filter', 'aria-haspopup': 'dialog', 'aria-expanded': false, 'aria-label': p.ariaLabel,",
        "      onClick: function () { cl.current = true; }, onFocus: function () { fz.current = true; }, onBlur: function () { fz.current = false; } }, h(Icon, { name: 'filter', size: 16 }), h('span', null, p.label, p.count ? h('span', { key: 'n', className: 'zr-filter-count', 'aria-hidden': true }, p.num(p.count)) : null)));",
        '  }',
    ],
    AnnunciDT: ["  function AnnunciDT(p) { var m = useFiltroARichiesta(); return m ? h(m.AnnunciDT, p) : h('span', { className: 'zr-visually-hidden', role: 'status', 'aria-live': 'polite' }); }"],
};
export const RIGHE_DEGLI_INVOLUCRI = [...INVOLUCRI, ...Object.values(CORPO_DEGLI_INVOLUCRI).flat()];

/** Le righe di primo livello (due spazi) di una funzione, dalla dichiarazione alla graffa che la chiude. */
function righeDellaFunzione(righe, nome) {
    const inizio = righe.findIndex((riga) => riga.startsWith(`  function ${nome}(`));
    vuole(inizio >= 0, `il filtro a richiesta: nessun modulo dichiara «${nome}» (il bundle ha un'altra forma: si riallinea A_RICHIESTA)`);
    const fine = righe[inizio].endsWith('}') ? inizio : righe.findIndex((riga, quale) => quale > inizio && riga === '  }');
    vuole(fine >= inizio, `il filtro a richiesta: «${nome}» non si chiude con «  }» al primo livello`);

    return [inizio, fine];
}

function aRichiesta(file) {
    const { mostrati, soloLoro, delegati } = A_RICHIESTA;
    const dichiara = (testo, nome) => testo.includes(`\n  function ${nome}(`);
    const tutti = [...mostrati, ...delegati, ...soloLoro];
    // un corpo senza il filtro della DataTable (i corpi finti dei casi) non ha niente da dividere; il bundle vero lo ha (lo provano i casi del peso)
    if (!Object.values(file).some((testo) => tutti.some((nome) => dichiara(testo, nome)))) return file;
    // lotto 0704 (richiesta 651): le funzioni del filtro non stanno più in un modulo solo — il raggruppamento le mette dove stanno i loro
    // utenti (FiltroImbuto con la DataTable e il TreeTable, FiltroPannello con le lavagne): ognuna si toglie dal suo, e lo stato del
    // caricamento (INVOLUCRI) resta uno, nel modulo di FiltroCampi, da cui gli altri lo importano
    const dove = {};
    for (const nome of tutti) {
        const chi = Object.keys(file).filter((k) => dichiara(file[k], nome));
        vuole(chi.length === 1 && chi[0].startsWith('interni/'), `il filtro a richiesta: ${nome} sta in ${chi.length} moduli (${chi.join(', ')}), non in uno di interni/`);
        dove[nome] = chi[0];
    }
    const da = dove[mostrati[0]];
    const partenze = [...new Set([da, ...tutti.map((nome) => dove[nome])])];
    const base = (k) => k.slice('interni/'.length, -3);
    const righeDi = Object.fromEntries(partenze.map((k) => [k, file[k].split('\n')]));
    const spostate = [];
    for (const nome of tutti) {
        const righe = righeDi[dove[nome]];
        const [inizio, fine] = righeDellaFunzione(righe, nome);
        spostate.push(...righe.slice(inizio, fine + 1));
        righeDi[dove[nome]] = [...righe.slice(0, inizio), ...(soloLoro.includes(nome) ? [] : [`@@${nome}@@`]), ...righe.slice(fine + 1)];
    }
    const usa = (testo, nome) => new RegExp(`(?<![\\w$.])${nome.replace('$', '\\$')}(?![\\w$])`).test(testo);
    const testoSpostato = spostate.join('\n');
    const corpoDi = (righe) => righe.filter((riga) => !riga.startsWith('import ') && !riga.startsWith('export ')).join('\n');
    // ciò che serve a loro soli non serve a nessun altro: né ai moduli di partenza né agli altri (lotto 0703: il TreeTable legge testiFiltro, che resta fuori)
    for (const [altro, testo] of Object.entries(file)) {
        const corpo = corpoDi(righeDi[altro] || testo.split('\n'));
        for (const nome of soloLoro) vuole(!usa(corpo, nome), `il filtro a richiesta: «${nome}» serve anche fuori dal filtro (${altro})`);
    }
    const nomiAParte = A_RICHIESTA.aParte.nomi;
    const aParte = [];
    for (const nome of nomiAParte) {
        const [inizio, fine] = righeDellaFunzione(righeDi[da], nome);
        aParte.push(...righeDi[da].slice(inizio, fine + 1));
        righeDi[da] = [...righeDi[da].slice(0, inizio), ...righeDi[da].slice(fine + 1)];
    }
    const testoAParte = aParte.join('\n');
    const importsDi = {}, localiDi = {};
    for (const k of partenze) {
        importsDi[k] = righeDi[k].filter((riga) => riga.startsWith('import { ')).map((riga) => {
            const trovato = /^import \{ ([^}]+) \} from '([^']+)';$/.exec(riga);
            vuole(trovato !== null, `il filtro a richiesta: un import di ${k} ha un'altra forma (${riga})`);

            return { riga, nomi: trovato[1].split(', '), da: trovato[2] };
        });
        localiDi[k] = [...corpoDi(righeDi[k]).matchAll(/^ {2}(?:function|var) ([\w$]+)/gm)].map((trovato) => trovato[1]).filter((nome) => usa(testoSpostato, nome));
    }
    for (const k of partenze) {
        let primo = k === da;
        righeDi[k] = righeDi[k].flatMap((riga) => {
            const trovato = /^@@(\w+)@@$/.exec(riga);
            if (!trovato) return [riga];
            const sue = [...(primo ? INVOLUCRI : []), ...CORPO_DEGLI_INVOLUCRI[trovato[1]]];
            primo = false;

            return sue;
        });
        // senza i commenti: un nome citato in un commento non tiene un import (lotto 0703: «il Dialog del design system» sopra ROW_CONTROLS teneva Dialog nell'ingresso)
        const dopo = senzaCommenti(corpoDi(righeDi[k]));
        const dalPrimo = `./${base(da)}`;
        const chiede = k !== da && usa(dopo, 'useFiltroARichiesta');
        righeDi[k] = righeDi[k].flatMap((riga) => {
            const suo = importsDi[k].find((uno) => uno.riga === riga);
            if (!suo) return [riga];
            const restano = suo.nomi.filter((nome) => usa(dopo, nome) && !(chiede && suo.da === dalPrimo && nome === 'useFiltroARichiesta'));
            if (chiede && suo.da === dalPrimo) restano.push('useFiltroARichiesta');

            return restano.length ? [`import { ${restano.join(', ')} } from '${suo.da}';`] : [];
        }).map((riga) => {
            if (!riga.startsWith('export { ')) return riga;
            const esportati = new Set([...riga.slice(9, -3).split(', '), ...localiDi[k], ...mostrati.filter((nome) => dove[nome] === k)]);
            if (k === da && partenze.length > 1) esportati.add('useFiltroARichiesta');
            soloLoro.forEach((nome) => esportati.delete(nome));
            if (k === da) nomiAParte.forEach((nome) => esportati.delete(nome));

            return `export { ${[...esportati].sort().join(', ')} };`;
        });
        if (chiede && !importsDi[k].some((uno) => uno.da === dalPrimo)) {
            const ultimo = righeDi[k].findLastIndex((riga) => riga.startsWith('import '));
            righeDi[k].splice(ultimo + 1, 0, `import { useFiltroARichiesta } from '${dalPrimo}';`);
        }
        vuole(righeDi[k].some((riga) => riga.startsWith('export { ')), `il filtro a richiesta: ${k} non ha la riga degli export`);
        file[k] = righeDi[k].join('\n');
    }
    // gli import del pezzo a richiesta: ciò che le righe spostate usano dai moduli di partenza e da ciò che questi importano, un percorso una volta
    const perPercorso = new Map();
    const aggiungi = (percorso, nomi) => {
        const giaDentro = perPercorso.get(percorso) || [];
        perPercorso.set(percorso, [...giaDentro, ...nomi.filter((nome) => !giaDentro.includes(nome))]);
    };
    for (const k of partenze) {
        for (const uno of importsDi[k]) aggiungi(uno.da, uno.nomi.filter((nome) => usa(testoSpostato, nome) && !tutti.includes(nome) && !nomiAParte.includes(nome)));
        aggiungi(`./${base(k)}`, [...localiDi[k]].sort());
    }
    const stiliDi = [...new Set(partenze.flatMap((k) => righeDi[k].filter((riga) => /^import '[^']+\.css';$/.test(riga))))];
    const basi = partenze.map((k) => `${base(k)}.js`);
    file[A_RICHIESTA.file] = [
        ...COMMENTO_GENERATO(
            `Sono righe di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) tolte da ${partenze.join(', ')}: ${mostrati.join(', ')}`,
            `con ${delegati.join(', ')}, che chiamano solo loro, e ciò che serve a loro soli (${soloLoro.join(', ')}). ${basi.join(', ')} le chiedono con import() (voci 0698 e 0699, richieste 676 e 677; lotto 0704).`,
        ),
        ...(usa(testoSpostato, 'React') ? ["import * as React from 'react';"] : []),
        ...[...perPercorso].filter(([, nomi]) => nomi.length).map(([percorso, nomi]) => `import { ${nomi.join(', ')} } from '${percorso}';`),
        ...(nomiAParte.some((nome) => usa(testoSpostato, nome)) ? [`import { ${nomiAParte.filter((nome) => usa(testoSpostato, nome)).join(', ')} } from './${base(A_RICHIESTA.aParte.file)}';`] : []),
        // gli stili dei componenti a parte che i moduli di partenza importano: le classi spostate (.zr-colfilter…) sono le loro
        ...stiliDi,
        '',
        ...spostate,
        '',
        `export { ${[...mostrati, ...delegati].join(', ')} };`,
        '',
    ].join('\n');
    // il modulo a parte: le sue righe e ciò che importano dal modulo di partenza
    const nuovo = base(A_RICHIESTA.aParte.file);
    file[A_RICHIESTA.aParte.file] = [
        ...COMMENTO_GENERATO(
            `Sono righe di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) tolte da ${da}: ${nomiAParte.join(', ')}, che il TreeTable`,
            `legge subito e il pezzo a richiesta del filtro della DataTable (lotto 0703, richiesta 651): chi usa la sola DataTable non le porta nell'ingresso.`,
        ),
        ...importsDi[da].map((uno) => uno.nomi.filter((nome) => usa(testoAParte, nome))).flatMap((nomi, quale) => (nomi.length ? [`import { ${nomi.join(', ')} } from '${importsDi[da][quale].da}';`] : [])),
        '',
        ...aParte,
        '',
        `export { ${nomiAParte.join(', ')} };`,
        '',
    ].join('\n');
    // chi le importava dal modulo di partenza le importa da quello a parte
    for (const [altro, testo] of Object.entries(file)) {
        if (altro === da || altro === A_RICHIESTA.file || altro === A_RICHIESTA.aParte.file) continue;
        const dove = altro.startsWith('interni/') ? './' : './interni/';
        file[altro] = testo.split('\n').flatMap((riga) => {
            const trovato = /^import \{ ([^}]+) \} from '([^']+)';$/.exec(riga);
            if (!trovato || trovato[2] !== `${dove}${base(da)}`) return [riga];
            const nomi = trovato[1].split(', ');
            const sue = nomi.filter((nome) => nomiAParte.includes(nome));
            if (!sue.length) return [riga];
            const restano = nomi.filter((nome) => !nomiAParte.includes(nome));

            return [...(restano.length ? [`import { ${restano.join(', ')} } from '${trovato[2]}';`] : []), `import { ${sue.join(', ')} } from '${dove}${nuovo}';`];
        }).join('\n');
    }

    return file;
}

/** I file dei moduli dei componenti per questo bundle (vedi `moduli`), senza gli import degli stili. */
export function genera(bundle) {
    return moduli(leggi(bundle));
}
