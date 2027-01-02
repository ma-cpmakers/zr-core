// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { gzipSync } from 'node:zlib';
import { bundleIntero, classiInsieme, coiCssDelPacchetto, coiFontDelPacchetto, dividiIlCss, dividiPerClassi, leggi, moduli, ORDINE_DEGLI_STRATI, PER_CLASSI, STILI_A_PARTE } from '../../../scripts/componenti-genera.mjs';

// Sprint 75 · T1 (voce 2570). Dalla `v3.3.0` `npm run componenti` divide anche resources/zeiras/bundle.css (copia derivata del
// design system, che resta com'è): resources/css/zeiras.css è il bundle senza gli stili dei componenti di `STILI_A_PARTE`, e
// ognuno di loro ha i suoi in resources/css/zeiras/<Nome>.css, che il modulo che ne usa le classi importa. Così un'app che li prende dai loro moduli a
// richiesta non porta quegli stili nel CSS del primo carico. Il caso gira in node: legge i file del repo.

const delRepo = (percorso: string) => fileURLToPath(new URL(`../../../${percorso}`, import.meta.url));
const bundleCss = readFileSync(delRepo('resources/zeiras/bundle.css'), 'utf8');
const bundleJs = readFileSync(delRepo('resources/zeiras/bundle.js'), 'utf8');
// Il bundle diviso una volta sola, quando il file si carica, fuori dal tempo dei casi: una divisione costa 2,6 s in locale e
// in CI fino a 5,5, e ogni caso che la rifaceva andava oltre i 5 s del runner (v5.204.0, v5.206.0, v5.209.0). Nessun caso
// la cambia; i casi che dividono un bundle ritoccato la rifanno, col loro tetto.
const DIVISO = dividiIlCss(bundleCss);
// Dalla `v4.8.1` (#3055) l'Alert ha un modulo suo ma non un CSS suo: i suoi stili restano in zeiras.css, dove servono anche al Toast.
const NOMI = STILI_A_PARTE;
/**
 * Un CSS generato senza ciò che il generatore aggiunge intorno alle righe del bundle: la riga dell'ordine degli strati, il commento
 * che lo dice generato e, dalla `v5.0.0` (voce #3538), l'apertura e la chiusura di `@layer zeiras`.
 */
const corpo = (css: string) => css
    .replace(`${ORDINE_DEGLI_STRATI}\n`, '')
    .replace(/^\/\* Generato da scripts\/componenti\.mjs[\s\S]*?\*\/\n/, '')
    .replace(/^@layer zeiras \{\n/m, '')
    .replace(/\}\n$/, '');
const piene = (css: string) => css.split('\n').filter((riga) => riga.trim() !== '');
/** Le prime righe di bundle.css e zeiras.css, sotto il commento: i file del pacchetto scritti a mano (voci #3534, #3535 e #3887). */
const IMPORT_DEL_PACCHETTO = ["@import './font.css';", "@import './movimento.css';", "@import './avanzamento.css';", "@import './rimedi.css' layer(zeiras);"] as const;

describe('gli stili dei componenti a parte escono dal CSS del primo carico (sprint 75 · T1.1, T1.2)', () => {
    it('i tre CSS sui file sono quelli che il bundle genera, e il bundle è quello del design system', () => {
        const divisi = DIVISO;

        expect(NOMI).toStrictEqual(['MentionField', 'AddressField', 'AssistantAvatar', 'AssistantNav', 'AssistantPanel', 'AssistantSession', 'DateField', 'RichTextField', 'Calendar', 'AgendaGrid', 'ReorderList', 'AppointmentItem', 'ColorPicker', 'InlineEdit', 'Combobox', 'ColumnsMenu', 'SavedViewsMenu', 'ShareDialog', 'TreeTable', 'SectionNav', 'Disclosure', 'BotCheck', 'SettingsLayout', 'AssistantAsk', 'RecurrenceField', 'AddField', 'StepNav', 'DataTable', 'Pager', 'KanbanBoard', 'StatCard', 'StepList', 'RadioGroup', 'ToggleGroup', 'SetupFlow', 'SectionCard', 'EmptyState', 'Hero', 'WorkflowBuilder', 'LineChart', 'SiteHeader', 'ProjectFolder']);
        expect(divisi.zeiras).toContain('.zr-alert {');
        expect(readFileSync(delRepo('resources/css/zeiras.css'), 'utf8')).toBe(divisi.zeiras);
        for (const nome of NOMI) {
            expect(readFileSync(delRepo(`resources/css/zeiras/${nome}.css`), 'utf8')).toBe(divisi.stili[nome]);
        }
    });

    it('la coda del TimeField sotto il commento del RecurrenceField resta in zeiras.css, non va nel CSS del DateField (voce 5206)', () => {
        // Lotto 0631: il bundle mette il blocco del RecurrenceField prima dell'ultima regola del TimeField, che nomina `.zr-input` come
        // il DateField. È la coda delle regole del TimeField che stanno in zeiras.css: ci resta, e il TimeField senza DateField la porta.
        const divisi = DIVISO;
        const errore = '.zr-timefield-range.is-error .zr-input input { border-color: var(--danger); }';

        expect(bundleCss.indexOf('/* RecurrenceField')).toBeLessThan(bundleCss.indexOf(errore));
        expect(divisi.zeiras).toContain(errore);
        expect(divisi.stili.DateField).not.toContain('zr-timefield');
        expect(divisi.stili.RecurrenceField).not.toContain('zr-timefield');
        expect(divisi.zeiras).not.toMatch(/\.zr-recurrence/); // `.zr-rec` dell'AC è anche `.zr-record` del RecordHeader
        }, 30_000); // divide il bundle: in CI, nel giro con zr-auth minima, 5.056 ms il 30/12 (PR #417)

    it('una regola d\'altri sotto un commento va nel CSS del componente di cui nomina un prefisso proprio, anche se nomina `.zr-input` come zeiras.css (voce 5206, revisione R1)', () => {
        // La coda del TimeField resta in zeiras.css perché i suoi prefissi o non sono del DateField (`zr-timefield`) o sono di tutti
        // (`zr-input`). Una regola del MentionField nello stesso punto nomina `zr-mention`, che zeiras.css non usa: va nel suo CSS.
        const errore = '.zr-timefield-range.is-error .zr-input input { border-color: var(--danger); }';
        const mention = '.zr-mention-list .zr-input input { border-color: var(--danger); }';
        const divisi = dividiIlCss(bundleCss.replace(errore, `${errore}\n${mention}`));

        expect(bundleCss.split(errore)).toHaveLength(2);
        expect(divisi.zeiras).toContain(errore);
        expect(divisi.zeiras).not.toContain(mention);
        expect(divisi.stili.MentionField).toContain(mention);
    }, 30_000); // divide un bundle ritoccato: 2,9 s in locale il 31/12

    it('un prefisso di tutti non sceglie il componente: la regola va in quello di cui nomina un prefisso proprio, prima del componente del commento e del primo dell\'elenco (voce 5218, residuo R1 della 5206)', () => {
        // `.zr-input` è anche nella prima regola del DateField: fino alla `v5.147.0` bastava a scegliere il DateField, sotto il suo
        // commento e sotto quello di un altro; la regola finiva nel suo CSS, o restava in zeiras.css.
        const sua = '.zr-address-list .zr-input input { border-color: var(--danger); }';
        const errore = '.zr-timefield-range.is-error .zr-input input { border-color: var(--danger); }';
        const data = '.zr-datefield-open:disabled { cursor: not-allowed; opacity: .5; }';

        for (const dopo of [errore, data]) {
            expect(bundleCss.split(dopo)).toHaveLength(2);
            const divisi = dividiIlCss(bundleCss.replace(dopo, () => `${dopo}\n${sua}`));
            expect(divisi.stili.AddressField).toContain(sua);
            expect(divisi.stili.DateField).not.toContain(sua);
            expect(divisi.zeiras).not.toContain(sua);
        }
    }, 30_000); // divide il bundle due volte: in CI, coi file in parallelo, supera i 5 s

    it('ogni riga del bundle sta in uno solo dei tre CSS: in zeiras.css nessuna regola dei due componenti, nei loro CSS nessuna d\'altri', () => {
        const divisi = DIVISO;
        const delCss = corpo(divisi.zeiras);

        // Voce #5064: una riga dentro un `@media` su più righe che va in un CSS a parte ci va col suo `@media`, che resta anche in
        // zeiras.css se vi restano altre righe: quelle due righe (l'apertura e la graffa) possono esserci due volte.
        // Dal lotto 0663 (voce #5635) anche l'involucro a due condizioni del lotto 0656, `@supports … { @media … {` e `} }`, come lo legge lo script.
        const involucro = (riga: string) => /^@(media|supports|container)\b[^{]*\{(\s*@(media|container)\b[^{]*\{)?\s*(\/\*.*\*\/)?\s*$/.test(riga) || /^\}(\s*\})?$/.test(riga);
        expect([...piene(delCss), ...NOMI.flatMap((nome) => piene(corpo(divisi.stili[nome])))].filter((riga) => !involucro(riga)).sort()).toStrictEqual(piene(coiCssDelPacchetto(bundleCss)).filter((riga) => !involucro(riga)).sort());
        expect(delCss).not.toMatch(/\.zr-(mention|address)/);
        // Dalla `v5.6.0` (voce 4088): degli assistenti nel CSS del primo carico c'è solo la zona del fumetto, che è dell'AppShell.
        // Dal lotto 0629 (voce #5203) anche le tre righe dell'assistente nella barra a icone dell'AppShell, fra 720,02 e 1279 px, che
        // restano col loro `@media` (`:root .zr-asst…`); nessun'altra.
        const barra = delCss.slice(delCss.indexOf('@media (min-width: 720.02px) and (max-width: 1279.98px) {'));
        const dellaBarra = barra.slice(0, barra.indexOf('\n}') + 2);
        expect(dellaBarra.match(/^ {2}:root \.zr-asst/gm)).toHaveLength(3);
        expect(delCss.replace(dellaBarra, '')).not.toMatch(/\.zr-(asst|bot|amsg|ases)\b/);
        expect(delCss).toContain('.zr-bubble-zone');
        expect(piene(corpo(divisi.stili.MentionField!)).every((riga) => /^\/\* MentionField[: ]|zr-mention/.test(riga))).toBe(true);
        expect(piene(corpo(divisi.stili.AddressField!)).every((riga) => /^\/\* AddressField[: ]|zr-address/.test(riga))).toBe(true);
        expect(divisi.proprie).toStrictEqual({
            DataTable: expect.arrayContaining(['zr-td-first']),
            // Voce #5973: la `.zr-pager` sta col Pager, che la DataTable importa.
            Pager: expect.arrayContaining(['zr-pager', 'zr-pager-page']),
            KanbanBoard: expect.arrayContaining(['zr-board', 'zr-deal']),
            StatCard: expect.arrayContaining(['zr-stat']),
            StepList: expect.arrayContaining(['zr-steps']),
            RadioGroup: expect.arrayContaining(['zr-radio-card']),
            // Dalla voce #5230.
            ToggleGroup: expect.arrayContaining(['zr-toggle', 'zr-toggle-group']),
            SetupFlow: expect.arrayContaining(['zr-setup', 'zr-setup-head-r']),
            // Dalla voce #5201 (lotto 0626).
            SectionCard: expect.arrayContaining(['zr-section-card', 'zr-section-card-head']),
            EmptyState: expect.arrayContaining(['zr-empty', 'zr-empty-steps']),
            Hero: expect.arrayContaining(['zr-hero', 'zr-hero-title']),
            WorkflowBuilder: expect.arrayContaining(['zr-flow', 'zr-flow-canvas']),
            // Dalla voce #5202 (lotto 0628): i grafici.
            LineChart: expect.arrayContaining(['zr-chart', 'zr-legend', 'zr-spark', 'zr-grad-bar-top']),
            // Dalla voce #5283: il sito pubblico e la cartella di Project.
            SiteHeader: expect.arrayContaining(['zr-site', 'zr-foot-grid', 'zr-lang', 'zr-faq-item']),
            ProjectFolder: expect.arrayContaining(['zr-folder', 'zr-folder-title']),
            MentionField: expect.arrayContaining(['zr-mention', 'zr-mention-x', 'zr-mention-list', 'zr-mention-opt']),
            AddressField: expect.arrayContaining(['zr-address-box', 'zr-address-list', 'zr-address-ok']),
            AssistantAvatar: expect.arrayContaining(['zr-bot']),
            // Dalla voce #5203 (lotto 0629) `zr-asst` non è più sua: la barra a icone la nomina in zeiras.css.
            AssistantNav: expect.arrayContaining(['zr-asst-open', 'zr-asst-dot', 'zr-asst-bubble']),
            AssistantPanel: expect.arrayContaining(['zr-amsg', 'zr-typing']),
            AssistantSession: expect.arrayContaining(['zr-ases']),
            // Dalla `v5.34.0` (voce #4562).
            DateField: expect.arrayContaining(['zr-datefield-box', 'zr-datefield-pop']),
            RichTextField: expect.arrayContaining(['zr-rte', 'zr-rte-bar']),
            Calendar: expect.arrayContaining(['zr-cal', 'zr-cal-grid']),
            AgendaGrid: expect.arrayContaining(['zr-agenda', 'zr-agenda-grid']),
            ReorderList: expect.arrayContaining(['zr-reorder', 'zr-reorder-item']),
            AppointmentItem: expect.arrayContaining(['zr-appt', 'zr-appt-date']),
            ColorPicker: expect.arrayContaining(['zr-color-picker', 'zr-card-color-picker']),
            InlineEdit: expect.arrayContaining(['zr-inline-edit-view', 'zr-inline-edit-row']),
            // `zr-combo-pop` è anche in AddField.css dal lotto 0634 (richiesta 554): l'elenco dei suggerimenti
            Combobox: expect.arrayContaining(['zr-combo-anchor', 'zr-combo-box']),
            // Dalla `v5.49.0` (voce #4800, Decisione 30799).
            ColumnsMenu: expect.arrayContaining(['zr-colmenu', 'zr-colmenu-pop']),
            // Dalla `v5.54.0` (voce #4819, richiesta 425) quelli del SavedViewsMenu.
            SavedViewsMenu: expect.arrayContaining(['zr-svm', 'zr-svm-menu', 'zr-svm-toggle']),
            // Dalla `v5.56.0` (voce #4614, richiesta 390) quelli del TreeTable.
            TreeTable: expect.arrayContaining(['zr-tt', 'zr-tt-toggle', 'zr-tt-handle']),
            // Dalla `v5.51.0` (voce #4613, Decisione 30799).
            ShareDialog: expect.arrayContaining(['zr-share-sec', 'zr-share-h']),
            // Dalla `v5.63.0` (voce #4849, richiesta 432, Decisione 30799) quelli del SectionNav.
            SectionNav: expect.arrayContaining(['zr-secnav', 'zr-secnav-item', 'zr-secnav-list']),
            // Dalla `v5.77.0` (voce #4966, richiesta 451, Decisione 30799) quelli del Disclosure.
            Disclosure: expect.arrayContaining(['zr-disclosure', 'zr-disclosure-chev', 'zr-disclosure-body']),
            // Dalla `v5.119.0` (voce #5204, richiesta 499) quelli del BotCheck.
            BotCheck: expect.arrayContaining(['zr-botcheck', 'zr-botcheck-btn', 'zr-botcheck-alt']),
            // Dalla `v5.127.0` (lotto 0616, richiesta 510) quelli del SettingsLayout.
            SettingsLayout: expect.arrayContaining(['zr-settings', 'zr-settings-grid', 'zr-settings-index', 'zr-settings-sections']),
            // Dalla `v5.143.0` (lotto 0630, richiesta 547) quelli dell'AssistantAsk, che il bundle mette dentro gli stili dell'AssistantNav.
            AssistantAsk: expect.arrayContaining(['zr-ask-field', 'zr-ask-pop', 'zr-ask-res', 'zr-ask-done']),
            // Dalla `v5.144.0` (lotto 0631, richiesta 548) quelli del RecurrenceField.
            RecurrenceField: expect.arrayContaining(['zr-recurrence', 'zr-recurrence-day', 'zr-recurrence-summary', 'zr-recurrence-out']),
            // Dalla `v5.145.0` (lotto 0632, richiesta 549) quelli dell'AddField.
            AddField: expect.arrayContaining(['zr-addfield', 'zr-addfield-input', 'zr-addfield-btn']),
            // Dalla `v5.183.0` (lotto 0668, richiesta 631) quelli dello StepNav.
            StepNav: expect.arrayContaining(['zr-stepnav', 'zr-stepnav-list', 'zr-stepnav-link', 'zr-stepnav-n']),
        });
        expect(divisi.proprie.AddressField).not.toContain('zr-mention-x');
        expect(divisi.proprie.MentionField).not.toContain('zr-avatar');
    });

    it('in zeiras.css la prima regola è l\'`@import` dei font del pacchetto, dove il bundle ha quello di Google, sotto la riga dell\'ordine degli strati (sprint 92 · T2.1; voce 3538)', () => {
        const regole = DIVISO.zeiras.replace(/\/\*[\s\S]*?\*\//g, '').trimStart();

        expect(regole.startsWith(`${ORDINE_DEGLI_STRATI}\n\n@import './font.css';\n`)).toBe(true);
        expect(bundleCss.trimStart().startsWith("@import url('https://fonts.googleapis.com/")).toBe(true);
    });

    it('un blocco che il bundle non ha, o che ha due volte, ferma lo script e dice di chi è', () => {
        expect(() => dividiIlCss(bundleCss.replace('/* AddressField */', '/* Indirizzo */'))).toThrow('il commento «/* AddressField …», che segna gli stili di AddressField in bundle.css, c\'è 0 volte');
        expect(() => dividiIlCss(`${bundleCss}/* MentionField: di nuovo */\n.zr-mention { color: var(--ink); }\n`)).toThrow('il commento «/* MentionField …», che segna gli stili di MentionField in bundle.css, c\'è 2 volte');
        expect(() => dividiIlCss(bundleCss.replace('/* AddressField */', '/* AddressField */\n.zr-mention-x { color: var(--ink); }').replace(/^\.zr-address.*\n/gm, '').replace(/^@media.*\.zr-address.*\n/gm, '').replace(/^\.zr-field-msg\.zr-address-ok.*\n/m, ''))).toThrow('gli stili di AddressField in bundle.css non hanno una classe loro');
        expect(() => dividiIlCss(bundleCss.replace(/^(\/\* AddressField \*\/\n)[^]*?(?=^\/\* |(?![^]))/m, '$1'))).toThrow('gli stili di AddressField in bundle.css non hanno una classe loro');
        // Revisione della PR #134, rilievo 2: un commento in mezzo agli stili di un componente non lascia il resto in zeiras.css.
        // Dal lotto 0595 (voce #5087) un commento seguito solo da regole coi prefissi del componente (sotto DateField
        // `/* calendar="beside" …`) non chiude i suoi stili: restano nel suo CSS, col commento.
        const conCommento = dividiIlCss(bundleCss.replace(/^(\.zr-address-list )/m, '/* le voci della lista */\n$1'));
        expect(conCommento.stili.AddressField).toBe(DIVISO.stili.AddressField.replace(/^(\.zr-address-list )/m, '/* le voci della lista */\n$1'));
        expect(conCommento.zeiras).toBe(DIVISO.zeiras);
        // deve fallire se: sotto il commento c'è una regola d'altri, e il resto degli stili resterebbe in zeiras.css
        expect(() => dividiIlCss(bundleCss.replace(/^(\.zr-address-list )/m, '/* le voci della lista */\n.zr-nessuno { color: var(--ink); }\n$1'))).toThrow(/righe con le classi \.zr-(?:mention|address) stanno fuori dagli stili di (?:MentionField|AddressField), dopo un commento/);
        // Revisione della PR #359: fuori dai componenti a parte, un `@media` misto è dell'AppShell solo se nomina la barra
        // laterale (`.zr-side`, la barra a icone del lotto 0629); un altro `@media` misto con le classi di un componente a parte
        // resta un blocco spezzato. deve fallire se: l'esenzione vale per ogni `@media` che nomina più prefissi
        const misto = (lato: string) => `@media print {\n  .${lato} { color: var(--ink); }\n  .zr-address-list { color: var(--ink); }\n}\n`;
        expect(() => dividiIlCss(`${bundleCss}\n${misto('zr-top')}`)).toThrow(/righe con le classi \.zr-address stanno fuori dagli stili di AddressField/);
        expect(() => dividiIlCss(`${bundleCss}\n${misto('zr-side')}`)).not.toThrow();
        // Revisione della PR #313, R1: conta solo i prefissi che le regole sopra il commento del componente non usano. `zr-input`
        // è della prima regola del DateField ma è comune: un blocco d'altri dopo il DateField coi soli `.zr-input…` non è suo.
        // deve fallire se: il blocco `/* Field: … */` finisce in DateField.css e sparisce da zeiras.css
        const conField = dividiIlCss(bundleCss.replace(/^(\/\* RichTextField)/m, '/* Field: un blocco d\'altri */\n.zr-input-affix { color: var(--ink); }\n\n$1'));
        expect(conField.stili.DateField).toBe(DIVISO.stili.DateField);
        expect(conField.zeiras).toContain('/* Field: un blocco d\'altri */\n.zr-input-affix { color: var(--ink); }');
    }, 60_000); // divide il bundle sette volte: in CI, coi file in parallelo, supera i 5 s

    it('un modulo importa il CSS di ogni componente di cui usa le classi: AddressField anche quello di MentionField', () => {
        const letto = leggi(bundleJs);
        const divisi = DIVISO;
        const importati = (nome: string) => (moduli(letto, divisi)[`${nome}.js`] ?? '').split('\n').filter((riga) => riga.endsWith(".css';"));

        expect(importati('MentionField')).toStrictEqual(["import '../../css/zeiras/MentionField.css';"]);
        expect(importati('AddressField')).toStrictEqual(["import '../../css/zeiras/MentionField.css';", "import '../../css/zeiras/AddressField.css';"]);
        expect(importati('Alert')).toStrictEqual([]);
        // Dalla `v4.30.0` (voce #3511) ogni modulo: solo quei due importano un CSS. Dalla `v5.6.0` (voce 4088) anche gli assistenti, ognuno
        // coi blocchi di cui usa le classi; l'AppShell nessuno: riconosce la riga di una voce da `data-asst`, non dalla classe.
        const conIlCss = Object.entries(moduli(letto, divisi)).filter(([, testo]) => /^import '.*\.css';$/m.test(testo)).map(([nome]) => nome);
        // Dalla `v5.34.0` (voce #4562) gli otto componenti a parte e CardColorPicker (le classi di ColorPicker); DateField sta in
        // `interni/DATE_FIELD_TEXTS.js`, che importa anche gli stili del Calendar che apre. La FilterBar no: le sue regole stavano
        // sotto il commento di ReorderList, e restano in zeiras.css.
        // Dal lotto 0595 (voce #5087) anche SetupFlow: cerca il DateField con `closest('.zr-datefield, …')`, e `.zr-datefield` è ora
        // una classe del CSS del DateField (`is-beside`, `is-timed`); il CSS che porta in più non cambia niente senza un DateField.
        // Dal lotto 0592 (voce #5080) anche `interni/colCards.js` (dal lotto 0691, richiesta 665, `interni/inCol.js`): le liste della lavagna, con le classi `zr-lanes` del suo CSS.
        // Dal lotto 0621 (voce #5260) anche `interni/TOUCH_WAIT.js`: il trascinamento col dito, che dà al fantasma `zr-card-ghost`, classe del CSS della lavagna.
        // Dal lotto 0622 (voce #5261) quel CSS lo importa `interni/useTouchDrag.js`, che prende touchPress, e non `interni/TOUCH_WAIT.js`, dove
        // sta anche lo stato del dito che il Calendar usa: il Calendar non porta il CSS della lavagna.
        // Dal lotto 0628 (voce #5202) anche i quattro grafici, coi loro stili in LineChart.css; non `interni/niceMax.js`, dove sta anche il passo degli assi.
        // Dalla voce #5283 anche il sito pubblico (SiteHeader.css) e la cartella di Project (ProjectFolder.css).
        // Dal lotto 0635 (voce #5321) anche ciò che Combobox e AddField fanno del loro elenco, con `zr-combo-list`: l'AddField ne ha
        // bisogno, perché la regola dell'elenco nel flusso sta in Combobox.css. Dal lotto 0636 (voce #5332) sta in
        // `interni/usePopInView.js`: il clic sotto l'elenco (`useCloseAfterPress`) serve anche a MentionField e AddressField, senza CSS.
        // Dalla voce 0698 (richiesta 676) anche `interni/filtroARichiesta.js`, il filtro della DataTable a richiesta, con le classi `zr-colfilter` e `zr-table-sheet` del suo CSS.
        // Dal lotto 0704 (richiesta 651) anche `interni/ROW_CONTROLS.js` (dal lotto 0714, richiesta 657, `interni/versoDellOrdine.js`: la riga nuova sta in testa), dove sta il FiltroImbuto, con le classi `zr-colfilter` del CSS della DataTable:
        // lo importano solo DataTable, TreeTable e il filtro a richiesta, che quel CSS lo importano già.
        expect(conIlCss.sort()).toStrictEqual(['AddField.js', 'AddressField.js', 'AgendaGrid.js', 'AiLabel.js', 'AppointmentItem.js', 'AssistantAsk.js', 'AssistantAvatar.js', 'AssistantBubble.js', 'AssistantNav.js', 'AssistantPanel.js', 'AssistantSession.js', 'AudienceGrid.js', 'BarChart.js', 'BotCheck.js', 'Calendar.js', 'CardColorPicker.js', 'ColorPicker.js', 'ColumnsMenu.js', 'Combobox.js', 'CtaBand.js', 'DataTable.js', 'DealCard.js', 'DealPipeline.js', 'Disclosure.js', 'DonutChart.js', 'EmptyState.js', 'FAQ.js', 'Hero.js', 'InlineEdit.js', 'KanbanBoard.js', 'KanbanCard.js', 'KanbanColumn.js', 'LandingPage.js', 'LanguageSwitch.js', 'LineChart.js', 'MentionField.js', 'Pager.js', 'PricingCard.js', 'ProjectFolder.js', 'RadioGroup.js', 'RecurrenceField.js', 'ReorderList.js', 'RichTextField.js', 'SavedViewsMenu.js', 'SectionCard.js', 'SectionHeading.js', 'SectionNav.js', 'SectorGrid.js', 'SettingsLayout.js', 'SetupFlow.js', 'ShareDialog.js', 'SiteFooter.js', 'SiteHeader.js', 'Sparkline.js', 'StatCard.js', 'StatGrid.js', 'StepList.js', 'StepNav.js', 'ToggleGroup.js', 'TreeTable.js', 'WorkflowBuilder.js', 'interni/AssistantMessages.js', 'interni/DATE_FIELD_TEXTS.js', 'interni/HERO_PREVIEW.js', 'interni/charsWidth.js', 'interni/filtroARichiesta.js', 'interni/inCol.js', 'interni/testiFiltro.js', 'interni/usePopInView.js', 'interni/useTouchDrag.js', 'interni/versoDellOrdine.js']);
        expect(importati('interni/DATE_FIELD_TEXTS')).toStrictEqual(["import '../../../css/zeiras/DateField.css';", "import '../../../css/zeiras/Calendar.css';"]);
        expect(importati('FilterBar')).toStrictEqual([]);
        expect(importati('AppShell')).toStrictEqual([]);
        // Senza le classi di MentionField nel suo codice, AddressField non importa i suoi stili.
        const senzaMention = moduli(leggi(bundleJs.replaceAll('zr-mention-', 'zr-nessuno-')), divisi)['AddressField.js'];
        expect(senzaMention).not.toContain('MentionField.css');
        // Il bundle si legge due volte: col lotto 0526 (bundle.js da 301 KB) sulla CI ci vogliono più dei 5 secondi di partenza.
    }, 30_000);
});

describe('i font del pacchetto al posto di Google Fonts nel CSS generato (sprint 92 · T2, voce 2945)', () => {
    const generati = ['resources/css/zeiras.css', 'resources/css/bundle.css', ...NOMI.map((nome) => `resources/css/zeiras/${nome}.css`)];

    it('nessun CSS di resources/css nomina fonts.googleapis.com o fonts.gstatic.com (T2.1)', () => {
        for (const percorso of [...generati, 'resources/css/font.css', 'resources/css/zeiras-token.css']) {
            expect(readFileSync(delRepo(percorso), 'utf8')).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
        }
    });

    it('resources/css/bundle.css è quello che il bundle genera: il commento che lo dice generato, poi il bundle con la sola riga dei font cambiata (T2.2)', () => {
        const intero = readFileSync(delRepo('resources/css/bundle.css'), 'utf8');
        const righe = corpo(intero).split('\n');
        const delBundle = bundleCss.split('\n');

        expect(intero).toBe(bundleIntero(bundleCss));
        // Dalla voce #3534 sotto la riga dei font c'è quella di movimento.css, dalla #3535 quella di avanzamento.css e dalla #3887 quella di rimedi.css
        // (assistenza.css no: arriva col pezzo degli avvisi): le altre sono le righe del bundle, nel loro ordine.
        expect(righe).toHaveLength(delBundle.length + 3);
        expect(righe.slice(0, 4)).toStrictEqual([...IMPORT_DEL_PACCHETTO]);
        expect(righe.slice(4)).toStrictEqual(delBundle.slice(1));
    });

    it('un bundle che chiede a Google altri font, o in un\'altra forma, ferma lo script; uno senza `@import` di Google prende i font del pacchetto in testa (T2.3)', () => {
        const altro = bundleCss.replace('Instrument+Sans:wght@400..700', 'Instrument+Sans:wght@400..800');
        const dueVolte = `${bundleCss}\n@import url('https://fonts.googleapis.com/css2?family=Inter&display=swap');\n`;
        const daGstatic = bundleCss.replace(/^.*\n/, "@font-face { font-family: 'X'; src: url(https://fonts.gstatic.com/s/x.woff2); }\n");
        const conCrlf = bundleCss.replace(/\n/g, '\r\n');
        const colCommento = `/* il design system */\n${bundleCss}`;

        for (const css of [altro, dueVolte, daGstatic, conCrlf, colCommento]) {
            expect(() => coiFontDelPacchetto(css)).toThrow('bundle.css nomina Google Fonts in una forma che il pacchetto non sostituisce');
            expect(() => dividiIlCss(css)).toThrow('bundle.css nomina Google Fonts in una forma che il pacchetto non sostituisce');
            expect(() => bundleIntero(css)).toThrow('bundle.css nomina Google Fonts in una forma che il pacchetto non sostituisce');
        }
        const senza = bundleCss.replace(/^.*\n/, '');
        expect(coiFontDelPacchetto(senza)).toBe(`@import './font.css';\n${senza}`);
    });
});

// v4.31.0 (zr-pm-07, 10/11). Al tocco ogni Button del design system si prende su 44 px senza cambiare aspetto: il pulsante
// piccolo è alto 32 px, e con `pointer: coarse` il suo `::after` gli dà 44 px intorno (6 sopra e 6 sotto per «Deselect» della
// barra della selezione del DataTable, misurato in Chromium a 390 px col tocco emulato). Il caso legge zeiras.css come lo
// leggerebbe un telefono largo 390 px: le regole fuori da ogni `@media` e quelle dei `@media` che a quel telefono valgono,
// nell'ordine del file; l'ultima dichiarazione vince. Diventa rosso se un riallineamento toglie l'area o la stringe.
const LARGHEZZA_DEL_TELEFONO = 390;
// Dalla v5.31.0 (voce 4385, R8 della revisione della v5.5.0) lo stesso CSS si legge anche come un computer largo 1280 px col mouse.
const vale = (condizione: string, larghezza: number, dito: boolean) => condizione.split(',').some((alternativa) => alternativa.trim().split(/\s+and\s+/).every((parte) => {
    const misura = parte.match(/^\((max|min)-width:\s*(\d+)px\)$/);
    if (misura) return misura[1] === 'max' ? Number(misura[2]) >= larghezza : Number(misura[2]) <= larghezza;
    return dito && (/^\(pointer:\s*coarse\)$/.test(parte) || /^\(any-pointer:\s*coarse\)$/.test(parte));
}));
/** Le dichiarazioni che un telefono largo 390 px dà a un selettore (`:where()` tolto), nell'ordine del CSS; col mouse, un computer largo 1280. */
function alTocco(css: string, selettore: string, dito = true): Record<string, string> {
    const larghezza = dito ? LARGHEZZA_DEL_TELEFONO : 1280;
    const dichiarazioni: Record<string, string> = {};
    const leggiBlocco = (testo: string) => {
        let i = 0;
        while (i < testo.length) {
            const graffa = testo.indexOf('{', i);
            const puntoEVirgola = testo.indexOf(';', i);
            if (graffa < 0) break;
            if (puntoEVirgola >= 0 && puntoEVirgola < graffa) { i = puntoEVirgola + 1; continue; }
            const preludio = testo.slice(i, graffa).trim();
            let profondita = 1, fine = graffa + 1;
            while (profondita > 0 && fine < testo.length) { if (testo[fine] === '{') profondita++; else if (testo[fine] === '}') profondita--; fine++; }
            const dentro = testo.slice(graffa + 1, fine - 1);
            if (preludio.startsWith('@media')) { if (vale(preludio.slice(6).trim(), larghezza, dito)) leggiBlocco(dentro); }
            // Dalla v5.0.0 (voce #3538) le regole del design system stanno in `@layer zeiras`: si leggono come il telefono le legge.
            else if (preludio.startsWith('@layer')) leggiBlocco(dentro);
            else if (!preludio.startsWith('@')) {
                const selettori = preludio.split(/,(?![^(]*\))/).map((s) => s.replace(/:where\(([^)]*)\)/g, '$1').trim());
                if (selettori.includes(selettore)) {
                    for (const riga of dentro.split(';')) {
                        const due = riga.indexOf(':');
                        if (due > 0) dichiarazioni[riga.slice(0, due).trim()] = riga.slice(due + 1).trim();
                    }
                }
            }
            i = fine;
        }
    };
    leggiBlocco(css.replace(/\/\*[\s\S]*?\*\//g, ''));
    return dichiarazioni;
}
/** Quanti px misura al più poco un lato dell'area: `max(100%, 44px)` o `44px`; ogni altra forma è 0. */
const almeno = (valore: string | undefined) => Number(valore?.match(/^(?:max\(100%,\s*(\d+)px\)|(\d+)px)$/)?.slice(1).find(Boolean) ?? 0);
/** I lati dell'area al tocco del Button: 0 se manca l'area. */
function areaDelButton(css: string) {
    const dopo = alTocco(css, '.zr-btn::after');
    const button = alTocco(css, '.zr-btn');
    const ce = dopo.content !== undefined && dopo.content !== 'none' && dopo.position === 'absolute' && dopo.display !== 'none'
        && ['relative', 'absolute', 'fixed', 'sticky'].includes(button.position ?? '');
    return ce ? { alta: almeno(dopo.height), larga: almeno(dopo.width) } : { alta: 0, larga: 0 };
}

describe('al tocco il Button si prende su 44 px (v4.31.0, zr-pm-07 10/11)', () => {
    const zeirasCss = readFileSync(delRepo('resources/css/zeiras.css'), 'utf8');

    it('a 390 px con `pointer: coarse` l\'area del Button è alta e larga almeno 44 px, anche quella del pulsante piccolo da 32', () => {
        expect(areaDelButton(zeirasCss)).toStrictEqual({ alta: 44, larga: 44 });
        expect(almeno(alTocco(zeirasCss, '.zr-btn-sm')['min-height'])).toBeLessThan(44);
    });

    it('senza l\'area, o con un\'area più stretta, o spenta da una regola dopo, il caso è rosso', () => {
        const riga = zeirasCss.split('\n').find((r) => r.includes('.zr-btn::after'))!;
        const senza = zeirasCss.replace(riga, '');
        const stretta = zeirasCss.replace(riga, riga.replace('height: max(100%, 44px)', 'height: max(100%, 43px)'));
        const spenta = `${zeirasCss}\n.zr-btn::after { content: none; }\n`;
        const soloSulMouse = zeirasCss.replace(riga, riga.replace('(pointer: coarse)', '(pointer: fine)'));
        const soloLarga = zeirasCss.replace(riga, riga.replace('(pointer: coarse)', '(pointer: coarse) and (min-width: 1024px)'));
        const senzaPosizione = zeirasCss.replace(riga, riga.replace(':where(.zr-btn) { position: relative; }', ''));

        for (const css of [senza, stretta, spenta, soloSulMouse, soloLarga, senzaPosizione]) {
            expect(css).not.toBe(zeirasCss);
            expect(Math.min(areaDelButton(css).alta, areaDelButton(css).larga)).toBeLessThan(44);
        }
    });
});

// Voce #3534 (Decisione 23090 di zr-pm-07). Chi chiede al sistema meno movimento non ha transizioni in nessuna pagina che carica il
// CSS del pacchetto: la regola sta in resources/css/movimento.css, scritto a mano, e bundle.css e zeiras.css la importano subito
// dopo i font. Non è nella parte copiata dal bundle, che la CI confronta riga per riga col design system.
describe('meno movimento dal CSS del pacchetto (voce 3534)', () => {
    const movimento = readFileSync(delRepo('resources/css/movimento.css'), 'utf8');
    const regole = movimento.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim();

    it('bundle.css e zeiras.css importano movimento.css subito dopo i font, prima di ogni regola del bundle (T4)', () => {
        for (const percorso of ['resources/css/bundle.css', 'resources/css/zeiras.css']) {
            const prime = corpo(readFileSync(delRepo(percorso), 'utf8')).split('\n').slice(0, 4);

            expect(prime).toStrictEqual([...IMPORT_DEL_PACCHETTO]);
        }
        expect(bundleIntero(bundleCss).split('\n').filter((riga) => riga === "@import './movimento.css';")).toHaveLength(1);
        expect(DIVISO.zeiras.split('\n').filter((riga) => riga === "@import './movimento.css';")).toHaveLength(1);
        // La regola non sta nella parte copiata dal bundle: senza la riga dell'import, bundle.css è il bundle coi soli font cambiati.
        expect(bundleIntero(bundleCss)).not.toContain('prefers-reduced-motion: reduce) { *');
        // Un bundle senza Google prende in testa i font e, sotto, movimento.css.
        const senza = bundleCss.replace(/^.*\n/, '');
        expect(coiCssDelPacchetto(senza)).toBe(`${IMPORT_DEL_PACCHETTO.join('\n')}\n${senza}`);
    });

    it('con prefers-reduced-motion: reduce nessuna transizione, su ogni elemento e sui suoi ::before e ::after (T1)', () => {
        expect(regole).toBe('@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; } }');
    });

    it('senza la preferenza niente cambia, e le animazioni restano del design system: lo spinner del Button gira a 2,4 s (T2, T3)', () => {
        expect(regole.replace(/@media \(prefers-reduced-motion: reduce\) \{[^{}]*\{[^{}]*\} \}/, '').trim()).toBe('');
        expect(regole).not.toMatch(/animation/);
        expect(bundleCss).toContain('@media (prefers-reduced-motion: reduce) { .zr-btn-spin { animation-duration: 2.4s; } }');
    });
});

// Voce #3535 (Decisione 23090 di zr-pm-07). La barra d'avanzamento di Inertia senza il `<style>` che Inertia aggiunge da sé e la
// CSP di tutti ferma: un modulo chiede `progress: { includeCSS: false }` e gli stili arrivano da resources/css/avanzamento.css,
// scritto a mano, che bundle.css e zeiras.css importano sotto movimento.css. Colore e z-index dai token, per nome.
describe('la barra d\'avanzamento di Inertia dal CSS del pacchetto (voce 3535)', () => {
    const avanzamento = readFileSync(delRepo('resources/css/avanzamento.css'), 'utf8');
    const regole = avanzamento.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim();
    const blocco = (selettore: string) => new RegExp(`(?:^|\\} )${selettore.replace(/[.*()]/g, '\\$&')} \\{([^}]*)\\}`).exec(regole)?.[1]?.trim() ?? '';

    it('bundle.css e zeiras.css importano avanzamento.css sotto movimento.css, una volta sola (AC 5)', () => {
        for (const css of [bundleIntero(bundleCss), DIVISO.zeiras]) {
            expect(css.split('\n').filter((riga) => riga === "@import './avanzamento.css';")).toHaveLength(1);
        }
        expect(bundleIntero(bundleCss)).not.toContain('#nprogress');
    });

    it('la barra: in alto, a tutta larghezza, alta 2 px, nel colore --pine, a --z-toast; il contenitore non prende i clic (AC 1, 4)', () => {
        expect(blocco('#nprogress .bar')).toBe('position: fixed; z-index: var(--z-toast); top: 0; left: 0; width: 100%; height: 2px; background: var(--pine);');
        expect(blocco('#nprogress')).toContain('pointer-events: none;');
        // Il popover del browser ha `inset: 0`: si toglie prima di mettere il contenitore in alto, non dopo.
        expect(blocco('#nprogress').indexOf('inset: unset;')).toBeLessThan(blocco('#nprogress').indexOf('top: 0;'));
        expect(blocco('#nprogress::backdrop')).toBe('display: none;');
    });

    it('nessun colore e nessuno z-index scritti: l\'unico numero è lo spessore della barra (AC 3)', () => {
        expect(regole).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\(/i);
        expect(regole).not.toMatch(/z-index: *\d/);
        expect(regole.match(/\b\d+(?:\.\d+)?(?:px|rem|em|ms|s|deg)\b/g)).toStrictEqual(['2px']);
    });
});

// Voce #3887 (Decisione 25420 di zr-pm-74, da zr-cashflow). I rimedi provvisori al CSS del design system, finché il design system
// non porta la richiesta che li toglie: stanno in resources/css/rimedi.css, scritto a mano, che bundle.css e zeiras.css importano
// sotto avanzamento.css. Il primo: il titolo della SectionCard con una parola senza spazi va a capo (richiesta 290).
describe('i rimedi provvisori al CSS del design system (voce 3887)', () => {
    const rimedi = readFileSync(delRepo('resources/css/rimedi.css'), 'utf8');
    const regole = rimedi.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim();

    it('bundle.css e zeiras.css importano rimedi.css sotto avanzamento.css, una volta sola, e la regola non sta nella parte copiata dal bundle (AC 2)', () => {
        for (const css of [bundleIntero(bundleCss), DIVISO.zeiras]) {
            const righe = css.split('\n');
            expect(righe.filter((riga) => riga === "@import './rimedi.css' layer(zeiras);")).toHaveLength(1);
            expect(righe.indexOf("@import './rimedi.css' layer(zeiras);")).toBe(righe.indexOf("@import './avanzamento.css';") + 1);
        }
    });

    it('rimedi.css porta solo il rimedio della 247, i campi a 16 px col dito che il design system non porta (v5.12.0), e i quattro della voce 4385 (richiesta 364, v5.31.0): dalla v5.7.0 (voce 4089) tredici li porta il design system, dalla v5.8.0 (voce 4095) anche la 283, e dalla v5.14.0 (voce 4164, lotto 0536) le 293, 294 e 299; dalla v5.32.4 (voce 4693, richiesta 392) i campi spenti, e dalla v5.33.0 (voci 4710 e 4709, richieste 393 e 394) i campi in sola lettura e il corpo vuoto del Dialog; dalla v5.44.0 (voce 4624, richiesta 391) il pulsante dell\'InlineEdit e (voce 4743, richiesta 399) la prima colonna della DataTable; dalla v5.192.2 (R19, zr-bookings) il nome del modulo nella barra stretta', () => {
        expect(regole).toBe([
            '@media (pointer: coarse) { :root :is(.zr-composer textarea, .zr-acomp-input, .zr-ases-select, .zr-search input) { font-size: 1rem; } }',
            '@media (min-width: 45.0625em) { .zr-detail-head > .zr-detail-ctx { white-space: nowrap; text-overflow: ellipsis; } }',
            '@media (max-width: 720px) { .zr-detail-head { flex-wrap: wrap; } .zr-detail-head > .zr-detail-ctx { flex: 1 1 12em; } .zr-detail-head > .zr-detail-actions { margin-left: auto; } }',
            '@media (pointer: coarse) { .zr-table > thead > :where(tr) > th { height: 46px; } }',
            '@media (pointer: coarse) { div.zr-pop-head { gap: var(--space-3) var(--space-2); } }',
            ':is(.zr-input input, .zr-select select, .zr-field textarea):disabled { opacity: .5; cursor: not-allowed; background: var(--surface-sunken); }',
            ':is(.zr-input, .zr-select):has(> :disabled) > .zr-icon { opacity: .5; }',
            '.zr-toggle:disabled:not(.is-on) { background: var(--surface-sunken); }',
            'fieldset:disabled input:is(:not([type]), [type="text"], [type="email"], [type="search"], [type="tel"], [type="url"], [type="number"], [type="password"], [type="date"], [type="time"], [type="datetime-local"]):not(.zr-input input, .zr-search input) { opacity: .5; cursor: not-allowed; }',
            ':is(.zr-input input, .zr-field textarea):read-only:not(:disabled) { background: var(--surface-sunken); cursor: auto; }',
            '@media (hover: hover) { .zr-deal.has-actions .zr-deal-top { padding-right: var(--space-6); } .zr-deal.has-actions:is(:hover, :focus-within) .zr-deal-top > .zr-avatar.zr-avatar { opacity: 1; } }',
            '.zr-inline-edit .zr-inline-edit-view { max-width: calc(100% + 2 * var(--space-1-5)); }',
            '.zr-table td.zr-td-first { overflow-wrap: anywhere; }',
            '.zr-nav-group.is-assistants:empty { min-height: calc(var(--space-4) + var(--space-1) + 46px); }',
            '.zr-asst:not(:has(a.zr-asst-label)) { cursor: default; }',
            '.zr-asst:not(:has(a.zr-asst-label)):hover { background: none; }',
            '.zr-nav-group:not(.is-products) .zr-nav-item:has(> .zr-nav-soon) { flex-wrap: wrap; row-gap: 0; }',
            '.zr-nav-group:not(.is-products) .zr-nav-item:has(> .zr-nav-soon) > .zr-nav-label:not(:has(+ .zr-nav-plus)) { flex: 1 1 auto; max-width: calc(100% - var(--space-4-5) - var(--space-2-5)); overflow-wrap: break-word; }',
            '.zr-nav-group:not(.is-products) .zr-nav-item > .zr-nav-soon { flex: none; white-space: nowrap; margin-inline-start: auto; }',
            '@media (max-width: 720px) { .zr-shell:is(:has(.zr-side-actions), :not(:has(.zr-top-actions > :not(.zr-bell, .zr-avatar-btn, .zr-pop, .zr-profile-menu, .zr-visually-hidden)))) .zr-top-menu { min-width: 44px; flex-shrink: 1; } .zr-shell:is(:has(.zr-side-actions), :not(:has(.zr-top-actions > :not(.zr-bell, .zr-avatar-btn, .zr-pop, .zr-profile-menu, .zr-visually-hidden)))) .zr-top-menu > .zr-top-product { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; } }',
        ].join(' '));
    });

    // Voce 4693 (decisione 674136c8 di zr-pm-a6, richiesta 392): i campi spenti come i pulsanti spenti del design system. La prova
    // del colpo d'occhio è in Chromium (righe CS di uat-cornice: un campo con disabled, uno dentro un fieldset con disabled, uno
    // acceso); qui il trattamento è lo stesso del Button spento del bundle, e il selettore batte il pointer della select.
    it('un campo spento ha lo stesso trattamento del Button spento del bundle, e il suo selettore è più forte di quello che dà il pointer alla select (voce 4693 · T1.1, T1.3)', () => {
        expect(bundleCss).toContain('.zr-btn:disabled { opacity: .5; cursor: not-allowed; }');
        expect(bundleCss).toMatch(/\.zr-select select \{[^}]*cursor: pointer;/);
        expect(regole).toContain(':is(.zr-input input, .zr-select select, .zr-field textarea):disabled { opacity: .5; cursor: not-allowed; background: var(--surface-sunken); }');
    });

    // zr-pm-70 04/12 (zr-board: Lista, Inizio e Scadenza senza il grigio della sua regola locale): il campo spento ha il fondo incassato
    // del chip spento (R8) e del campo in sola lettura (R10); il campo acceso del bundle tiene surface-raised. Lo sfondo in Chromium: SL.3.
    it('un campo spento ha lo stesso fondo incassato del chip spento e del campo in sola lettura, il campo acceso no (v5.33.0, R7)', () => {
        const fondo = (pezzo: string) => /background: var\((--[a-z-]+)\)/.exec(regole.split('} ').find((r) => r.startsWith(pezzo)) ?? '')?.[1];
        expect(fondo(':is(.zr-input input, .zr-select select, .zr-field textarea):disabled')).toBe('--surface-sunken');
        expect(fondo('.zr-toggle:disabled:not(.is-on)')).toBe('--surface-sunken');
        expect(fondo(':is(.zr-input input, .zr-field textarea):read-only:not(:disabled)')).toBe('--surface-sunken');
        expect(bundleCss).toMatch(/\.zr-input input, \.zr-select select, \.zr-field textarea \{[^}]*background: var\(--surface-raised\);/);
    });

    // Voce 4703 (zr-pm-a6 04/12, casi di zr-board): la v5.32.4 non copriva i chip del ToggleGroup spenti, che restavano sullo sfondo
    // dei chip accesi, né un input di testo senza .zr-input in un fieldset spento. La prova del colpo d'occhio è in Chromium (righe CS.4-CS.6).
    it('un chip del ToggleGroup spento e non scelto prende lo sfondo dei campi spenti, uno scelto tiene il suo (voce 4703 · T1.1, T1.3)', () => {
        expect(bundleCss).toContain('.zr-toggle:disabled { opacity: .5; cursor: not-allowed; }');
        expect(bundleCss).toContain('.zr-toggle { display: inline-flex;');
        expect(bundleCss).toMatch(/\.zr-toggle \{[^}]*background: var\(--surface-raised\);/);
        expect(regole).toContain('.zr-toggle:disabled:not(.is-on) { background: var(--surface-sunken); }');
        expect(regole).not.toMatch(/\.zr-toggle(?::disabled)?\.is-on[^{]*\{[^}]*background/);
    });

    it('un input di testo senza .zr-input dentro un fieldset spento si vede spento; fuori dal fieldset spento, o una casella, no (voce 4703 · T1.2, T1.3)', () => {
        const regola = regole.split('} ').find((r) => r.includes('fieldset:disabled')) ?? '';
        expect(regola).toMatch(/^fieldset:disabled input:is\(/);
        expect(regola).toContain('{ opacity: .5; cursor: not-allowed;');
        expect(regola).not.toMatch(/checkbox|radio|hidden|file|range|color/);
        expect(regola).toContain(':not(.zr-input input, .zr-search input)');
        expect(regole).not.toMatch(/(^|[ ,(])input:disabled/);
    });

    // Voce 4710 (richiesta 393, zr-crm, zr-pm-70 04/12): un campo in sola lettura si vedeva acceso. La prova del colpo d'occhio, del
    // fuoco col Tab e dell'altezza è in Chromium (righe SL di uat-cornice); qui il selettore, la forza e il contrasto dai token.
    it('un campo in sola lettura ha il fondo dei campi spenti e il bordo del design system, cursore normale e testo pieno; accesi e spenti non cambiano (voce 4710 · T1.1, T1.4)', () => {
        const sola = regole.split('} ').filter((r) => r.includes(':read-only'));
        expect(sola).toHaveLength(1);
        for (const regola of sola) {
            expect(regola).toMatch(/^:is\(\.zr-input input, \.zr-field textarea\):read-only:not\(:disabled/);
            expect(regola).not.toMatch(/opacity|not-allowed/);
        }
        expect(sola[0]).toContain('background: var(--surface-sunken); cursor: auto;');
        expect(regole).not.toMatch(/:read-only[^{]*\{[^}]*border/);
        // Il campo acceso del bundle: fondo surface-raised e bordo line-strong, con un selettore più debole del rimedio.
        expect(bundleCss).toMatch(/\.zr-input input, \.zr-select select, \.zr-field textarea \{[^}]*background: var\(--surface-raised\); border: 1px solid var\(--line-strong\);/);
    });

    it('il campo in sola lettura tiene il bordo del fuoco del design system, e il suo testo è AA sul fondo in chiaro e in scuro (voce 4710 · T1.2, T1.3)', () => {
        expect(bundleCss).toContain('.zr-input input:focus-visible, .zr-select select:focus-visible, .zr-field textarea:focus-visible { outline: 2px solid var(--focus); outline-offset: 1px; border-color: var(--focus); }');
        expect(regole).not.toMatch(/:read-only:not\(:disabled\) \{[^}]*(outline|border)/);
        const token = readFileSync(delRepo('resources/css/zeiras-token.css'), 'utf8');
        const temi = [token.slice(0, token.indexOf(':root[data-theme="dark"]')), token.slice(token.indexOf(':root[data-theme="dark"]'))];
        const luce = (esa: string) => [1, 3, 5].map((i) => parseInt(esa.slice(i, i + 2), 16) / 255)
            .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
            .reduce((somma, c, i) => somma + c * [0.2126, 0.7152, 0.0722][i]!, 0);
        for (const tema of temi) {
            const colore = (nome: string) => new RegExp(`--${nome}: (#[0-9a-f]{6});`).exec(tema)?.[1] ?? '';
            expect(colore('ink')).toMatch(/^#/);
            expect(colore('surface-sunken')).toMatch(/^#/);
            const [scuro, chiaro] = [luce(colore('ink')), luce(colore('surface-sunken'))].sort((a, b) => a - b);
            expect((chiaro! + 0.05) / (scuro! + 0.05)).toBeGreaterThanOrEqual(4.5);
        }
    });

    // v5.33.1 (zr-bookings, decisione di zr-pm-70 05/12): con R10 della v5.33.0 il bordo del campo in sola lettura era --line, 1,21:1
    // contro la superficie, sotto il 3:1 di WCAG 1.4.11. Il bordo è quello del bundle per il campo acceso, che nessun rimedio cambia, e
    // si misura sulle tre superfici su cui un campo sta, in chiaro e in scuro. Coi colori forzati lo misura in Chromium la riga SL.4.
    it('il bordo del campo in sola lettura è almeno a 3:1 su surface, surface-raised e surface-sunken, in chiaro e in scuro (v5.33.1)', () => {
        const bordo = /\.zr-input input, \.zr-select select, \.zr-field textarea \{[^}]*border: 1px solid var\((--[a-z-]+)\);/.exec(bundleCss)?.[1];
        expect(bordo).toBe('--line-strong');
        expect(regole).not.toMatch(/(:read-only|\.zr-input input|\.zr-field textarea)[^{]*\{[^}]*border/);
        const token = readFileSync(delRepo('resources/css/zeiras-token.css'), 'utf8');
        const buio = token.indexOf(':root[data-theme="dark"]');
        const luce = (esa: string) => [1, 3, 5].map((i) => parseInt(esa.slice(i, i + 2), 16) / 255)
            .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
            .reduce((somma, c, i) => somma + c * [0.2126, 0.7152, 0.0722][i]!, 0);
        const rapporto = (a: string, b: string) => { const [x, y] = [luce(a), luce(b)].sort((p, q) => p - q); return (y! + 0.05) / (x! + 0.05); };
        for (const tema of [token.slice(0, buio), token.slice(buio)]) {
            const colore = (nome: string) => new RegExp(`--${nome}: (#[0-9a-f]{6});`).exec(tema)?.[1] ?? '';
            expect(colore('line-strong')).toMatch(/^#/);
            for (const superficie of ['surface', 'surface-raised', 'surface-sunken']) {
                expect(colore(superficie)).toMatch(/^#/);
                expect(rapporto(colore('line-strong'), colore(superficie))).toBeGreaterThanOrEqual(3);
            }
        }
    });

    // Voce 4709 (richiesta 394, zr-project, zr-pm-70 04/12): un Dialog senza children rendeva un corpo vuoto di circa 75 px a 390 px.
    // Dalla v5.160.0 (lotto 0644, richiesta 587) lo toglie il design system, e il rimedio R11 è uscito.
    // L'altezza a 390 e a 1280 px si misura in Chromium (righe DV di uat-cornice).
    it('il corpo vuoto di un Dialog non si mostra; quello con contenuto tiene il padding del design system (voce 4709 · T1.1, T1.2)', () => {
        // dalla v5.40.0 (lotto 0551, richiesta 407) il corpo ha l'id che aria-describedby del Dialog destructive nomina: c'è ancora sempre
        expect(bundleJs).toContain("h('div', { id: id + '-b', className: 'zr-dialog-body' }, p.children)");
        expect(bundleCss).toContain('.zr-dialog-body { padding: var(--space-5);');
        expect(bundleCss).toContain('\n.zr-dialog-body:empty { display: none; }');
        expect(regole).not.toMatch(/\.zr-dialog-body/);
    });

    // Voce 3952 (richiesta 396): il rimedio dell'area al tocco nel meta di RecordHeader è uscito con la `v5.152.0`, perché il design system
    // dà .zr-link a quel collegamento (lotto 0637, richiesta 561, voce 5340). I link del Breadcrumb l'area l'hanno dal bundle.
    it('al tocco il link del meta di RecordHeader ha l\'area di .zr-link dal bundle, quelli del Breadcrumb la loro; nessuna regola del rimedio (voce 3952; dalla v5.152.0, voce 5340)', () => {
        expect(bundleJs).toContain("m.href ? h('a', { className: 'zr-link', href: m.href }, m.text) : breakMoney(m.text)");
        const area = alTocco(bundleCss, '.zr-link::after');
        expect([area.content, area.position, almeno(area.height), almeno(area.width)]).toStrictEqual(["''", 'absolute', 44, 44]);
        expect(alTocco(bundleCss, '.zr-link').position).toBe('relative');
        const briciola = alTocco(bundleCss, '.zr-breadcrumb a::after');
        expect([briciola.content, briciola.position, briciola.top, briciola.bottom, briciola.width]).toStrictEqual(["''", 'absolute', '-12px', '-14px', 'max(100%, 44px)']);
        for (const link of ['.zr-record-meta a', '.zr-record-meta a::after', '.zr-breadcrumb a::after']) expect(alTocco(regole, link)).toStrictEqual({});
    });

    // Voce 4724 (richiesta 397, disposizione A, zr-pm-70 05/12): col mouse il bundle nasconde il responsabile della DealCard sotto il «⋯»
    // (r. 983) e al tocco gli fa posto (r. 982). Il rimedio dà al mouse la disposizione del tocco, con un selettore più forte di quello che
    // nasconde: le regole del rimedio arrivano prima del bundle nello strato zeiras. Il passaggio e il fuoco veri a 1280 px sono nelle righe
    // DC di uat-cornice. Quando il design system porta la 397 il primo controllo diventa rosso e il rimedio si toglie.
    it('col mouse il responsabile della DealCard resta in vista accanto al «⋯», al passaggio e col fuoco (voce 4724 · A)', () => {
        const nasconde = '@media (hover: hover) { .zr-deal.has-actions:is(:hover, :focus-within) .zr-deal-top > .zr-avatar { opacity: 0; } }';
        const fa = '@media (hover: none) { .zr-deal.has-actions .zr-deal-top { padding-right: var(--space-6); } }';
        const pulito = bundleCss.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ');
        expect([pulito.includes(nasconde), pulito.includes(fa)]).toStrictEqual([true, true]);
        const peso = (selettore: string) => [(selettore.match(/#/g) ?? []).length, (selettore.match(/\.[\w-]+|:(?!is\()[\w-]+/g) ?? []).length];
        const mostra = '.zr-deal.has-actions:is(:hover, :focus-within) .zr-deal-top > .zr-avatar.zr-avatar';
        expect(regole).toContain(`@media (hover: hover) { .zr-deal.has-actions .zr-deal-top { padding-right: var(--space-6); } ${mostra} { opacity: 1; } }`);
        const [, forte] = peso(mostra);
        const [, debole] = peso('.zr-deal.has-actions:is(:hover, :focus-within) .zr-deal-top > .zr-avatar');
        expect(forte).toBeGreaterThan(debole);
    });

    // Voce 4624 (richiesta 391, zr-pm-a6 01/12, da zr-project): il bundle dà al pulsante dell'InlineEdit margini negativi di --space-1-5
    // a destra e a sinistra ma `max-width: 100%`, e in un contenitore largo quanto il contenuto (una cella allineata a destra) il pulsante
    // resta corto dei due margini: «5000,00 €» va a capo dentro il numero. Il rimedio lo lascia largo quanto il contenitore più i due
    // margini, col mouse e al tocco, con un selettore più forte di quello del bundle, che arriva dopo nello strato zeiras. Le misure vere a
    // 1280 e 390 px sono nelle righe IE di uat-cornice. Quando il design system porta la 391 il primo controllo diventa rosso e il rimedio si toglie.
    it('il pulsante dell\'InlineEdit può essere largo quanto il contenitore più i due margini negativi, col mouse e al tocco (voce 4624 · T1.1, T1.3)', () => {
        for (const dito of [false, true]) {
            const delBundle = alTocco(bundleCss, '.zr-inline-edit-view', dito);
            expect([delBundle['max-width'], delBundle.margin]).toStrictEqual(['100%', 'calc(-1 * var(--space-1)) calc(-1 * var(--space-1-5))']);
            expect(alTocco(regole, '.zr-inline-edit .zr-inline-edit-view', dito)).toStrictEqual({ 'max-width': 'calc(100% + 2 * var(--space-1-5))' });
        }
        expect(regole).toContain('.zr-inline-edit .zr-inline-edit-view { max-width: calc(100% + 2 * var(--space-1-5)); }');
        expect(rimedi).toMatch(/R14 \(voce .4624, richiesta 391/); // «.» al posto del cancelletto: TokenCssTest legge il numero col cancelletto come un colore
    });

    // Voce 4743 (richiesta 399, zr-pm-70 05/12, da zr-project): sopra i 720 px la cella della DataTable non ha overflow-wrap, e un nome
    // lungo senza spazi nella prima colonna allarga la tabella oltre il suo riquadro (in Project 1707 px in 950). Il rimedio dà alla
    // prima colonna overflow-wrap: anywhere, che abbassa la larghezza minima della cella; sotto i 720 px il bundle lo dà già a ogni
    // cella. Le misure vere a 1280 e 390 px sono nelle righe DT di uat-cornice. Quando il design system porta la 399 il primo controllo
    // diventa rosso e il rimedio si toglie.
    it('la prima colonna della DataTable va a capo anche sopra i 720 px, col mouse e al tocco (voce 4743 · T1.1, T1.3)', () => {
        // dal lotto 0596 (richiesta 481) le celle sono figlie dirette della tabella: `:where(thead,tbody,tfoot)` letto senza :where
        const cella = '.zr-table > thead,tbody,tfoot > tr > td';
        expect(alTocco(bundleCss, cella, false)['overflow-wrap']).toBeUndefined();
        expect(alTocco(bundleCss, cella, true)['overflow-wrap']).toBe('anywhere');
        for (const dito of [false, true]) expect(alTocco(regole, '.zr-table td.zr-td-first', dito)).toStrictEqual({ 'overflow-wrap': 'anywhere' });
        expect(regole).toContain('.zr-table td.zr-td-first { overflow-wrap: anywhere; }');
        // Richiesta 668 (zr-superadmin, sì di zr-pm-ac 30/12): solo le celle del corpo; il titolo della prima colonna non si spezza.
        expect(regole).not.toMatch(/(?:^|[\s,}])\.zr-table (?:th)?\.zr-td-first \{/);
        expect(rimedi).toMatch(/R15 \(voce .4743, richiesta 399/);
    });

    it('al tocco l\'intestazione della DataTable è più alta di 2 px dell\'area dell\'ordinamento, e la testa delle notifiche ha 12 px fra le righe; col mouse nessuna delle due cambia (R5 e R6 della v5.5.0, voce 4385)', () => {
        const area = almeno(alTocco(bundleCss, '.zr-th-sort::after').height);
        expect(area).toBe(44);
        expect(almeno(alTocco(regole, '.zr-table > thead > tr > th').height) - area).toBe(2);
        expect(alTocco(regole, 'div.zr-pop-head').gap).toBe('var(--space-3) var(--space-2)');
        expect(alTocco(regole, '.zr-table > thead > tr > th', false)).toStrictEqual({});
        expect(alTocco(regole, 'div.zr-pop-head', false)).toStrictEqual({});
    });

    // Voce 4089 (lotto 0529 del design system, Decisione di zr-pm-a0 del 21/11): le tredici richieste dei rimedi stanno nel bundle.
    // La prova in Chromium (banco a sette modi, 0 differenze fra «tag più rimedi» e «lotto 0529 senza rimedi») è nella voce. Se
    // un riallineamento perde una delle regole, il suo caso diventa rosso: il rimedio torna in rimedi.css finché il design system
    // non la riporta.
    const righeAlTocco = () => bundleCss.split('\n').filter((riga) => riga.startsWith('@media (pointer: coarse) {')).join(' ');

    it('al tocco il design system porta da sé 44 px per lo Switch, la casella di riga, l\'ordinamento e la ricerca, e 12 px fra le righe dei gruppi e fra le azioni del pannello (richieste 242, 272, 273, 298, 304, 305)', () => {
        const tocco = righeAlTocco();
        expect(tocco).toContain('.zr-switch { min-height: 44px; }');
        expect(tocco).toMatch(/\.zr-td-check \.zr-check::after \{[^}]*width: 44px; height: 44px;/);
        expect(tocco).toContain(`.zr-table > :where(thead,tbody,tfoot) > :where(tr) > th { height: ${44 / 16}rem; }`); // dal lotto 0716 (richiesta 700) le altezze con testo in rem
        expect(tocco).toMatch(/\.zr-th-sort::after \{[^}]*width: max\(100%, 44px\); height: 44px;/);
        expect(tocco).toContain(`.zr-top .zr-search { min-height: ${44 / 16}rem; }`);
        expect(bundleCss).toContain('@media (pointer: coarse) and (max-width: 720px) { .zr-top .zr-search.is-open { top: var(--space-2); } }');
        expect(tocco).toContain('.zr-detail-actions { gap: var(--space-3); } .zr-detail-actions + .zr-detail-close { margin-left: 0; }');
    });

    // 273, in due casi (R8 della revisione della v5.5.0, voce 4385): al tocco 12 px fra le righe dei gruppi, col mouse niente.
    const gruppiDella273 = ['.zr-page-actions', '.zr-section-card-actions', '.zr-detail-foot', '.zr-dialog-foot', '.zr-tl-actions'];

    // Dalla v5.32.0 (lotto 0546, richiesta 371) in fondo al file c'è il blocco di Segnale: la regola della 273 non è più l'ultima
    // riga, ma nessuna riga dopo di lei nomina quei gruppi, e quindi resta sopra tutti i loro gap di prima. Dalla v5.62.0 (lotto 0567,
    // richiesta 431) la DealPipeline compact scioglie .zr-page-actions con display: contents da 1280 px: dopo la regola una riga può
    // nominare quei gruppi, ma nessuna con un gap (i commenti non contano).
    it('al tocco i gruppi di azioni che vanno a capo hanno 12 px fra le righe, e dopo la regola nessuna riga del file nomina quei gruppi (richiesta 273)', () => {
        const righe = bundleCss.trimEnd().split('\n');
        const regola = righe.findIndex((riga) => /^@media \(pointer: coarse\) \{ [^{]*\.zr-page-actions, [^{]*\.zr-detail-foot, [^{]*\.zr-dialog-foot[^{]*\{ row-gap: var\(--space-3\); \}/.test(riga));
        expect(regola).toBeGreaterThan(0);
        for (const gruppo of gruppiDella273) {
            expect(righe.slice(regola + 1).map((riga) => riga.replace(/\/\*.*?\*\//g, '')).filter((riga) => riga.includes(gruppo) && /gap/.test(riga)), gruppo).toStrictEqual([]);
        }
        for (const gruppo of gruppiDella273) {
            expect(alTocco(bundleCss, gruppo)['row-gap'], gruppo).toBe('var(--space-3)');
        }
    });

    it('col mouse quei gruppi restano coi loro gap: nessuna regola fuori dal tocco dà loro 12 px fra le righe (richiesta 273)', () => {
        for (const gruppo of gruppiDella273) {
            expect(alTocco(bundleCss, gruppo, false)['row-gap'], gruppo).toBeUndefined();
        }
    });

    it('il design system porta a capo il titolo della SectionCard e il contesto del pannello (richieste 290 e 302)', () => {
        expect(bundleCss).toMatch(/\.zr-section-card-title \{[^}]*overflow-wrap: anywhere;/);
        expect(bundleCss).toMatch(/\.zr-detail-ctx \{[^}]*overflow-wrap: anywhere;/);
        expect(bundleCss).not.toMatch(/\.zr-detail-ctx \{[^}]*(?:text-overflow: ellipsis|white-space: nowrap)/);
    });

    it('il design system lascia 4 px all\'anello del fuoco nei contenitori che scorrono: scroll-padding var(--space-1), un token (richiesta 278)', () => {
        expect(readFileSync(delRepo('resources/css/zeiras-token.css'), 'utf8')).toContain('--space-1:');
        expect(bundleCss).toContain('.zr-detail-body, .zr-table-scroll, .zr-seg, .zr-main, .zr-main-body { scroll-padding: var(--space-1); }');
    });

    it('coi colori forzati la voce attiva del menu e il segmento scelto hanno un contorno nel design system (richiesta 288)', () => {
        const forzati = [...bundleCss.matchAll(/@media \(forced-colors: active\) \{([^\n]*)\}/g)].map((m) => m[1]).join(' ');
        expect(forzati).toMatch(/\.zr-nav-item\.is-active:not\(:focus-visible\), \.zr-seg-item\.is-active:not\(:focus-visible\)[^{]*\{ outline: var\(--border-ring\) solid Highlight;/);
        expect(forzati).toContain('.zr-toggle.is-on:not(:focus-visible)');
    });

    it('il campo Cerca chiuso ha nel design system il contorno del campo aperto, line-strong ad almeno 3:1 sulla barra (richiesta 279; dal lotto 0556 anche sotto i 720 px)', () => {
        expect(bundleCss).toContain('.zr-search.is-open { box-shadow: inset 0 0 0 1px var(--line-strong); }');
        expect(bundleCss).toContain('.zr-search { box-shadow: inset 0 0 0 1px var(--line-strong); }');
        expect(bundleCss).toContain('@media (forced-colors: active) { .zr-search { outline: 1px solid CanvasText; outline-offset: -1px; } }');
        expect(bundleCss).toMatch(/\.zr-top \{[^}]*background: var\(--surface-raised\)/);
        // Il contrasto si calcola dai token del pacchetto, non da colori scritti qui: almeno 3:1 (WCAG 1.4.11).
        // Nel tema chiaro (il primo :root) e nello scuro (data-theme="dark", dalla #3757).
        const token = readFileSync(delRepo('resources/css/zeiras-token.css'), 'utf8');
        const temi = [token.slice(0, token.indexOf(':root[data-theme="dark"]')), token.slice(token.indexOf(':root[data-theme="dark"]'))];
        const luce = (esa: string) => [1, 3, 5].map((i) => parseInt(esa.slice(i, i + 2), 16) / 255)
            .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
            .reduce((somma, c, i) => somma + c * [0.2126, 0.7152, 0.0722][i]!, 0);
        for (const tema of temi) {
            const colore = (nome: string) => new RegExp(`--${nome}: (#[0-9a-f]{6});`).exec(tema)?.[1] ?? '';
            expect(colore('line-strong')).toMatch(/^#/);
            const [scuro, chiaro] = [luce(colore('line-strong')), luce(colore('surface-raised'))].sort((a, b) => a - b);
            expect((chiaro! + 0.05) / (scuro! + 0.05)).toBeGreaterThanOrEqual(3);
        }
    });

    it('il padding sopra dell\'area che scorre è una variabile del design system, --zr-main-body-pt, anche senza percorso (richiesta 292)', () => {
        expect(bundleCss).toMatch(/\.zr-main-body \{ --zr-main-body-pt: var\(--space-4\);[^}]*padding: var\(--zr-main-body-pt\)/);
        expect(bundleCss).toMatch(/\.zr-main \{ --zr-main-body-pt: var\(--space-6\);[^}]*padding-top: var\(--zr-main-body-pt\)/);
        expect(bundleCss).toContain('.zr-main.is-flush .zr-main-body { --zr-main-body-pt: 0px;');
    });

    // Richieste 293 e 294 (v4.35.2 e v4.36.0, rimedio provvisorio di zr-core): dalla v5.14.0 (voce 4164, lotto 0536) le carte della
    // DealPipeline e le schede della KanbanBoard si trascinano col dito dal design system, e resources/js/tocco.ts è uscito. Sulla
    // carta il dito scorre e ingrandisce come sempre (`manipulation`, non `none`: lo zoom resta); la copia che segue il dito sta
    // sopra tutto coi token. Il comportamento lo provano tocco.test.tsx e tocco-kanban.test.tsx, e in Chromium le righe TC e TK
    // di uat-cornice (--tocco).
    it('le carte e le schede si trascinano col dito dal design system: la lavagna ascolta il dito, il dito scorre come sempre, la copia usa i token (richieste 293 e 294, voce 4164)', () => {
        const token = readFileSync(delRepo('resources/css/zeiras-token.css'), 'utf8');

        expect(token).toContain('--z-toast:');
        expect(token).toContain('--shadow-lift:');
        expect(bundleCss).toContain('.zr-lanes .zr-card[draggable="true"] { touch-action: manipulation;');
        expect(bundleCss).toMatch(/\.zr-card\.zr-card-ghost \{ position: fixed;[^}]*z-index: var\(--z-toast\);[^}]*box-shadow: var\(--shadow-lift\); \}/);
        for (const nome of ['DealPipeline', 'KanbanBoard']) {
            expect(readFileSync(delRepo(`resources/js/zeiras/${nome}.js`), 'utf8')).toMatch(/useTouchDrag\(lanes, /);
        }
        expect(existsSync(delRepo('resources/js/tocco.ts'))).toBe(false);
        expect(readFileSync(delRepo('resources/css/rimedi.css'), 'utf8')).not.toMatch(/zr-tocco-ombra|touch-action/);
    });

    // Voce #3890 (richiesta 283; zr-pm-74 15/11) e, dalla v5.8.0, voce #4095 (lotto 0530 del design system, Decisione di zr-pm-a0
    // del 21/11). Sotto i 720 px, quando le azioni del modulo non stanno nella barra in alto (320 px col testo al 200%: 415 px di
    // pagina col tag di prima), l'AppShell le mette in cima al cassetto, e campanella e profilo restano nella finestra; il rimedio
    // che le stringeva sotto la ricerca aperta è uscito da rimedi.css. La prova in Chromium (banco tag contro lotto, righe di
    // uat-cornice a 320 px al 200%) è nella voce.
    it('sotto i 720 px le azioni del modulo che non stanno nella barra vanno nel cassetto, dal design system, e rimedi.css non le stringe più (richiesta 283, voce 4095)', () => {
        expect(bundleCss).toMatch(/\.zr-side-actions \{ display: flex; flex-wrap: wrap;[^}]*\}/);
        const shell = readFileSync(delRepo('resources/js/zeiras/AppShell.js'), 'utf8');
        expect(shell).toContain("className: 'zr-side-actions'");
        expect(shell).toContain('new ResizeObserver(fit)');
        expect(shell).toContain('matchMedia(TOP_NARROW)');
        // Dalla v5.192.2 (R19) rimedi.css nomina le azioni solo per sapere se il modulo ne ha nella barra: non le stringe.
        expect(readFileSync(delRepo('resources/css/rimedi.css'), 'utf8').replaceAll(':has(.zr-top-actions > :not(.zr-bell, .zr-avatar-btn, .zr-pop, .zr-profile-menu, .zr-visually-hidden))', '')).not.toContain('zr-top-actions');
    });

    // Voce #3891 (richiesta 291; zr-pm-74 15/11, Decisione 25442). Il Toast ha lo sfondo var(--ink) e l'anello del fuoco del design
    // system su «Annulla» e sulla ✕ è var(--focus): sotto 3:1 in tutti e due i temi (WCAG 1.4.11). Dalla v5.7.0 (voce 4089, lotto
    // 0529) il design system gli dà da sé il colore del testo del Toast, var(--surface). In Chromium, la riga TT.5 di uat-cornice (--staff).
    // Dalla v5.32.0 (lotto 0546, i colori di Segnale) var(--focus) su var(--ink) arriva a 3:1 in un tema: il caso non lo chiede più sotto.
    it('l\'anello del fuoco su «Annulla» e sulla ✕ del Toast ha nel design system il colore del testo del Toast, almeno 3:1 sullo sfondo (richiesta 291)', () => {
        expect(bundleCss).toMatch(/:where\([^)]*\.zr-toast-action, \.zr-toast-close[^)]*\):focus-visible \{ outline: \d+px solid var\(--focus\);/);
        expect(bundleCss).toMatch(/\.zr-toast \{[^}]*background: var\(--ink\);[^}]*color: var\(--surface\);/);
        expect(bundleCss).toContain('.zr-toast :is(.zr-toast-action, .zr-toast-close):focus-visible { outline-color: var(--surface); }');
        const token = readFileSync(delRepo('resources/css/zeiras-token.css'), 'utf8');
        const temi = [token.slice(0, token.indexOf(':root[data-theme="dark"]')), token.slice(token.indexOf(':root[data-theme="dark"]'))];
        const luce = (esa: string) => [1, 3, 5].map((i) => parseInt(esa.slice(i, i + 2), 16) / 255)
            .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
            .reduce((somma, c, i) => somma + c * [0.2126, 0.7152, 0.0722][i]!, 0);
        const rapporto = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        for (const tema of temi) {
            const colore = (nome: string) => new RegExp(`--${nome}: (#[0-9a-f]{6});`).exec(tema)?.[1] ?? '';
            for (const nome of ['ink', 'focus', 'surface']) expect(colore(nome)).toMatch(/^#/);
            expect(rapporto(luce(colore('surface')), luce(colore('ink')))).toBeGreaterThanOrEqual(3);
        }
    });
});

// Richiesta 299 (zr-crm-35, regola di zr-pm-74 del 18/11; rimedio provvisorio dalla v5.0.1). Dalla v5.14.0 (voce 4164, lotto 0536)
// la DealPipeline spegne da sé la colonna segnata quando il puntatore ne esce, con `onDragLeave` come la KanbanBoard, e il segno
// `data-zr-fuori` con le sue regole è uscito. I casi sono in tocco.test.tsx; in Chromium, TC.10 di uat-cornice (--tocco).
describe('fuori dalla lavagna nessuna colonna segnata (richiesta 299)', () => {
    it('la DealPipeline ascolta dragleave dal design system, e rimedi.css non ha più il segno della lavagna', () => {
        expect(readFileSync(delRepo('resources/js/zeiras/DealPipeline.js'), 'utf8')).toMatch(/onDragLeave: function \(e\) \{ if \(!e\.currentTarget\.contains\(e\.relatedTarget\)\)/);
        expect(readFileSync(delRepo('resources/css/rimedi.css'), 'utf8')).not.toContain('data-zr-fuori');
    });
});

// Voce #3723 (sì di zr-pm-97, 13/11). La fascia di assistenza come nel design di admin (`sa-imp`): una barra citrus a tutta
// larghezza sopra l'AppShell. Gli stili stanno in resources/css/assistenza.css, scritto a mano, che importa il pezzo degli avvisi
// (resources/js/avvisi.ts) e non il CSS di ogni pagina (zr-pm-74, 14/11); ogni misura dai token, per nome.
describe('la fascia di assistenza dal CSS del pacchetto (voce 3723)', () => {
    const assistenza = readFileSync(delRepo('resources/css/assistenza.css'), 'utf8');
    const regole = assistenza.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim();
    const blocco = (selettore: string) => new RegExp(`(?:^|\\} )${selettore.replace(/[.*()]/g, '\\$&')} \\{([^}]*)\\}`).exec(regole)?.[1]?.trim() ?? '';

    it('assistenza.css lo importa il pezzo degli avvisi, una volta sola, e non il CSS di ogni pagina: bundle.css e zeiras.css non lo nominano (AC 1, zr-pm-74 14/11)', () => {
        for (const css of [bundleIntero(bundleCss), DIVISO.zeiras, readFileSync(delRepo('resources/css/bundle.css'), 'utf8'), readFileSync(delRepo('resources/css/zeiras.css'), 'utf8')]) {
            expect(css).not.toContain('assistenza.css');
            expect(css).not.toContain('.zr-assist');
        }
        const avvisi = readFileSync(delRepo('resources/js/avvisi.ts'), 'utf8');

        expect(avvisi.match(/^import '\.\.\/css\/assistenza\.css';$/gm)).toHaveLength(1);
        for (const ingresso of ['resources/js/index.ts', 'resources/js/app.ts', 'resources/js/cornice.tsx', 'resources/js/layout.tsx']) {
            expect(readFileSync(delRepo(ingresso), 'utf8')).not.toMatch(/^import .*assistenza\.css/m);
        }
    });

    it('la barra: citrus, a tutta larghezza, che va a capo; sopra anche ai dialoghi; con l\'AppShell sotto che prende il resto dell\'altezza (AC 1)', () => {
        expect(blocco('.zr-assist')).toBe('display: flex; flex-direction: column; height: 100vh; height: 100dvh;');
        expect(blocco('.zr-assist-bar')).toContain('flex: none; display: flex; flex-wrap: wrap; align-items: center;');
        expect(blocco('.zr-assist-bar')).toContain('background: var(--citrus); color: var(--on-citrus);');
        expect(blocco('.zr-assist-bar')).toContain('position: relative; z-index: calc(var(--z-dialog) + 3);');
        expect(blocco('.zr-assist-bar')).toContain('padding-left: max(var(--space-4), env(safe-area-inset-left, 0px)); padding-right: max(var(--space-4), env(safe-area-inset-right, 0px));');
        expect(blocco('.zr-assist > :not(.zr-assist-bar)')).toBe('flex: 1; min-height: 0; position: relative;');
        expect(blocco('.zr-assist > :not(.zr-assist-bar) .zr-shell')).toBe('height: 100%; min-height: 0;');
    });

    it('il nome in grassetto, la riga piccola (l\'ultimo figlio del testo), il pulsante chiaro col bordo scuro (AC 2)', () => {
        expect(blocco('.zr-assist-bar strong')).toBe('font-weight: var(--text-heading-1--font-weight);');
        expect(blocco('.zr-assist-bar > span > :last-child')).toBe('font-size: var(--text-caption); line-height: var(--text-caption--line-height); font-weight: var(--text-caption--font-weight);');
        expect(blocco('.zr-assist-bar .zr-btn')).toBe('background: var(--surface-raised); color: var(--ink); border-color: var(--on-citrus);');
    });

    it('nessun colore e nessuna misura scritti: tutto dai token (AC 1)', () => {
        expect(regole).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\(/i);
        expect(regole).not.toMatch(/z-index: *\d/);
        // Anche lo spessore del testo viene da un token (revisione della v4.34.0, R4).
        expect(regole).not.toMatch(/font-weight: *\d/);
        expect(regole.match(/\b\d+(?:\.\d+)?(?:px|rem|em|ms|s|deg)\b/g)).toStrictEqual(['0px', '0px', '320px', '720px', '0px', '720px', '0px']);
        // Il `0px` dopo il primo `720px`: l'altezza della barra prima che la fascia la scriva (voce #5481).
    });

    it('il pannello di dettaglio e, sotto i 721 px, ricerca, notifiche e profilo cominciano sotto la barra in alto: contati dal corpo, con `100cqh`, senza spostare i `fixed` (voce 3723, UAT del 14/11)', () => {
        const delDesignSystem = bundleCss.replace(/\s+/g, ' ');

        // Ciò che le regole del pacchetto spostano: nel design system si contano dalla cima della finestra.
        expect(delDesignSystem).toContain('.zr-detail { position: fixed; z-index: calc(var(--z-dropdown) - 1); top: var(--topbar-height);');
        expect(delDesignSystem).toContain('.zr-search-panel { position: fixed; top: calc(var(--topbar-height) +');
        expect(delDesignSystem).toContain('.zr-pop, .zr-top-actions .zr-profile-menu { position: fixed; left: var(--space-2); right: var(--space-2); width: auto; top: calc(var(--topbar-height) +');
        expect(blocco('.zr-assist .zr-detail:not(.is-inline)')).toBe('position: absolute;');
        expect(regole).toContain('@media (max-width: 720px) { .zr-assist :is(.zr-search-panel, .zr-pop, .zr-top-actions .zr-profile-menu) { top: calc(var(--zr-assist-sopra) + var(--topbar-height) + var(--space-1)); }');
        expect(regole).toContain('.zr-assist .zr-search-panel { max-height: calc(100dvh - var(--zr-assist-sopra) - var(--topbar-height) - var(--space-4)); }');
        expect(regole).toContain('.zr-assist :is(.zr-pop, .zr-top-actions .zr-profile-menu) { max-height: calc(100dvh - var(--zr-assist-sopra) - var(--topbar-height) - var(--space-4) - env(safe-area-inset-bottom, 0px)); }');
        // Voce #5481: l'altezza della barra è `100dvh - 100cqh` solo dove il corpo può essere un contenitore senza tenere dentro di sé
        // i `fixed` (la condizione del lotto 0656); prima, il corpo non è un contenitore e l'altezza la scrive la fascia.
        expect(regole).toContain('.zr-assist { --zr-assist-sopra: var(--zr-assist-barra, 0px); } @supports (interpolate-size: allow-keywords) or selector(:has-slotted) or (font-width: normal) { .zr-assist { --zr-assist-sopra: calc(100dvh - 100cqh); } .zr-assist > :not(.zr-assist-bar) { container-type: size; } }');
        expect(regole.match(/cqh|container/g)).toStrictEqual(['cqh', 'container']);
    });

    it('un dialogo sta sopra la barra a ogni larghezza: il velo del dialogo ha uno strato più alto di quello della barra, che sopra i 720 px il design system mette sotto (revisione della v4.34.0, R1)', () => {
        const delDesignSystem = bundleCss.replace(/\s+/g, ' ');
        const strato = (dichiarazioni: string) => Number(/z-index: calc\(var\(--z-dialog\) \+ (\d)\)/.exec(dichiarazioni)?.[1]);

        // Nel design system il velo ha `--z-dialog`, e solo sotto i 721 px uno strato in più.
        expect(delDesignSystem).toContain('.zr-scrim { position: fixed; inset: 0; z-index: var(--z-dialog);');
        // Con `!important`: il pezzo dei rimedi scrive sul velo di un dialogo aperto `--z-dialog` + 2 nello stile dell'elemento.
        expect(blocco('.zr-assist .zr-scrim:not(.is-inline)')).toBe('z-index: calc(var(--z-dialog) + 4) !important;');
        expect(readFileSync(delRepo('resources/js/rimedi.ts'), 'utf8')).toContain("dialogo.parentElement?.style.setProperty('z-index', 'calc(var(--z-dialog) + 2)');");
        expect(strato(blocco('.zr-assist .zr-scrim:not(.is-inline)'))).toBeGreaterThan(strato(blocco('.zr-assist-bar')));
        expect(regole).not.toMatch(/@media[^{]*\{ *\.zr-assist \.zr-scrim/);
    });

    it('sotto i 721 px (fino al lotto 0628 sotto i 1024) il cassetto e il suo velo si ancorano al corpo, sotto la barra: `absolute` solo in assistenza, allo stesso punto di rottura dell\'AppShell, senza `contain` che sposti menu e dialoghi (scostamento dal design di admin, decisione di zr-pm-97 del 13/11)', () => {
        const delDesignSystem = bundleCss.replace(/\s+/g, ' ');

        // L'AppShell mette cassetto e velo in `fixed` da `top: 0` a questo punto di rottura: è ciò che la regola del pacchetto sposta.
        // Dal lotto 0629 (voce #5203, richiesta 545) il cassetto c'è fino a 720 px: fra 721 e 1279 la barra a icone sta nella griglia.
        expect(delDesignSystem.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ')).toContain('@media (max-width: 720px) { .zr-shell { grid-template-columns: minmax(0, 1fr); min-height: 0; } .zr-side { position: fixed; top: 0;');
        expect(delDesignSystem).toContain('.zr-side-scrim { display: block; position: fixed; inset: 0;');
        expect(delDesignSystem).not.toMatch(/@media \(max-width: 1023px\) \{[^}]*\.zr-shell \{/);
        expect(regole).toContain('@media (max-width: 720px) { .zr-assist .zr-side, .zr-assist .zr-side-scrim { position: absolute; } }');
        // Il corpo è il riferimento della posizione, e non crea un contesto che sposti i `fixed` di menu e dialoghi.
        expect(blocco('.zr-assist > :not(.zr-assist-bar)')).toContain('position: relative;');
        expect(regole).not.toMatch(/\bcontain\s*:|\btransform\s*:|\bfilter\s*:|will-change/);
        // La barra resta sopra il cassetto: il suo strato è più alto di quello del cassetto (`--z-dialog` + 2).
        expect(blocco('.zr-assist-bar')).toContain('z-index: calc(var(--z-dialog) + 3);');
        expect(delDesignSystem).toContain('z-index: calc(var(--z-dialog) + 2); width: min(320px, 86vw);');
    });
});

// Voce #4562 (v5.34.0, Decisione 30799 di zr-pm-a6): otto componenti che un modulo usa solo in alcune pagine escono dal CSS del
// primo carico. Sotto i loro commenti il bundle ha anche regole d'altri: restano in zeiras.css, o vanno nel CSS del componente
// di cui sono; e una regola che zeiras.css scavalca più avanti resta in zeiras.css, perché l'ordine del bundle non cambi.
describe('gli stili di otto componenti a pagina escono da zeiras.css (voce 4562)', () => {
    const OTTO = ['DateField', 'RichTextField', 'Calendar', 'AgendaGrid', 'ReorderList', 'AppointmentItem', 'ColorPicker', 'InlineEdit'] as const;
    const divisi = DIVISO;
    const zeiras = corpo(divisi.zeiras);
    const usa = (testo: string, classe: string) => new RegExp(`(?<![\\w-])${classe}(?![\\w-])`).test(testo);

    it('T1.1 in zeiras.css nessuna classe propria degli otto, e ognuno ha il suo CSS', () => {
        for (const nome of OTTO) {
            expect(divisi.proprie[nome]!.filter((classe) => usa(zeiras, `\\.${classe}`)), nome).toStrictEqual([]);
            expect(readFileSync(delRepo(`resources/css/zeiras/${nome}.css`), 'utf8')).toBe(divisi.stili[nome]);
        }
    });

    // Dal lotto 0622 (voce #5261): in `interni/TOUCH_WAIT.js` la classe del fantasma della lavagna la usa solo touchPress, e il CSS lo
    // importa chi prende touchPress, non chi prende lo stato del dito (il Calendar).
    // Dal lotto 0628 (voce #5202) lo stesso per `interni/niceMax.js`: il riquadro dei grafici lo prendono LineChart e BarChart, che
    // importano LineChart.css; niceStep ne prende solo il conto del massimo.
    const A_CHI_LE_USA: Record<string, string> = { 'resources/js/zeiras/interni/TOUCH_WAIT.js': 'KanbanBoard', 'resources/js/zeiras/interni/niceMax.js': 'LineChart', 'resources/js/zeiras/interni/statGridCtx.js': 'StatCard' };

    it('T1.1 ogni modulo che usa una classe propria di un componente a parte ne importa il CSS', () => {
        const mancano = [];
        for (const percorso of ['resources/js/zeiras', 'resources/js/zeiras/interni'].flatMap((cartella) => readdirSync(delRepo(cartella)).filter((file) => file.endsWith('.js')).map((file) => `${cartella}/${file}`))) {
            const testo = readFileSync(delRepo(percorso), 'utf8');
            const codice = testo.split('\n').filter((riga) => !riga.startsWith('import ') && !riga.startsWith('//')).join('\n');
            for (const nome of NOMI) {
                if (divisi.proprie[nome]!.some((classe) => usa(codice, classe)) && !testo.includes(`/css/zeiras/${nome}.css';`) && A_CHI_LE_USA[percorso] !== nome) mancano.push(`${percorso} → ${nome}`);
            }
        }

        expect(mancano).toStrictEqual([]);
        const prendono = ['resources/js/zeiras', 'resources/js/zeiras/interni'].flatMap((cartella) => readdirSync(delRepo(cartella)).filter((file) => file.endsWith('.js')).map((file) => `${cartella}/${file}`))
            .filter((percorso) => /^import \{[^}]*\btouchPress\b[^}]*\} from '[^']*TOUCH_WAIT';$/m.test(readFileSync(delRepo(percorso), 'utf8')));
        expect(prendono).toStrictEqual(['resources/js/zeiras/interni/useTouchDrag.js']);
        for (const percorso of prendono) expect(readFileSync(delRepo(percorso), 'utf8'), percorso).toContain("/css/zeiras/KanbanBoard.css';");
    });

    it('le regole d\'altri sotto i commenti degli otto restano in zeiras.css, o vanno nel CSS del loro componente', () => {
        // Sotto ReorderList: la DataTable e la FilterBar. Sotto AgendaGrid: il RadioGroup per chi chiede meno movimento.
        // «Ordina per» nascosto sopra i 720 px va, dalla voce 0697 (lotto 0696), nel CSS della DataTable, prima delle due regole che lo mostrano.
        const tabella = corpo(divisi.stili.DataTable!);
        expect(tabella.indexOf('.zr-table-sortbar, .zr-table-selectall { display: none; }')).toBeGreaterThan(-1);
        expect(tabella.indexOf('.zr-table-sortbar, .zr-table-selectall { display: flex;')).toBeGreaterThan(tabella.indexOf('.zr-table-sortbar, .zr-table-selectall { display: none; }'));
        for (const regola of ['.zr-cell-person {', '.zr-filterbar {', '.zr-filter-items {', '@media (prefers-reduced-motion: reduce) { .zr-radio-dot::after']) {
            expect(zeiras, regola).toContain(regola);
        }
        // Sotto RichTextField: il Calendar a 720 px, che va nel CSS del Calendar, dopo le sue regole.
        const calendar = corpo(divisi.stili.Calendar!);
        expect(calendar).toContain('  .zr-cal.is-month .zr-cal-cell { height: ');
        expect(calendar.indexOf('.zr-cal.is-month .zr-cal-cell { height: ')).toBeGreaterThan(calendar.indexOf('.zr-cal {'));
        expect(corpo(divisi.stili.RichTextField!)).not.toMatch(/\.zr-cal\b/);
        expect(corpo(divisi.stili.ReorderList!)).not.toMatch(/\.zr-(?:filter|cell|table)/);
        expect(corpo(divisi.stili.AgendaGrid!)).not.toMatch(/\.zr-radio/);
    });

    it('una regola che zeiras.css scavalca più avanti resta in zeiras.css, prima di chi la scavalca: le azioni di AppointmentItem', () => {
        const azioni = zeiras.indexOf('.zr-appt-actions { display: flex;');
        const alTocco = zeiras.indexOf('.zr-variant-actions, .zr-appt-actions, ');

        expect([azioni > -1, alTocco > azioni]).toStrictEqual([true, true]);
        expect(corpo(divisi.stili.AppointmentItem!)).not.toContain('.zr-appt-actions {');
    });
});

// Voce #5064 (v5.92.0, Decisione 38786 di zr-pm-ac): gli stili di DataTable, della lavagna, di StatCard, StepList e RadioGroup escono
// da zeiras.css per le loro classi proprie (`PER_CLASSI`), non per un commento del bundle; una regola resta al suo posto se nel CSS a
// parte vincerebbe su una che nel bundle la segue.
describe('gli stili di quattordici gruppi escono da zeiras.css per le loro classi (voci 5064, 5230, 5234, 5201, 5202 e 5283)', () => {
    const divisi = DIVISO;
    const zeiras = corpo(divisi.zeiras);
    const GRUPPI = ['DataTable', 'KanbanBoard', 'StatCard', 'StepList', 'RadioGroup', 'ToggleGroup', 'SetupFlow', 'SectionCard', 'EmptyState', 'Hero', 'WorkflowBuilder', 'LineChart', 'SiteHeader', 'ProjectFolder'] as const;
    const selettori = (prima: string) => {
        const parti: string[] = [];
        let profondita = 0;
        let parte = '';
        for (const carattere of prima) {
            if (carattere === '(') profondita += 1;
            if (carattere === ')') profondita -= 1;
            if (carattere === ',' && profondita === 0) {
                parti.push(parte.trim());
                parte = '';
            } else parte += carattere;
        }

        return [...parti, parte.trim()];
    };
    const delGruppo = (selettore: string, nome: (typeof GRUPPI)[number]) => PER_CLASSI[nome].some((classe: string) => new RegExp(`\\.${classe}(?![\\w-])`).test(selettore));

    const fuori = (selettore: string) => selettore.replace(/:(?:is|where|not|has)\((?:[^()]|\([^()]*\))*\)/g, '');
    const nomina = (selettore: string, nome: (typeof GRUPPI)[number]): boolean => delGruppo(fuori(selettore), nome)
        || [...selettore.matchAll(/:is\(((?:[^()]|\([^()]*\))*)\)/g)].some((scelta) => selettori(scelta[1]!).every((alternativa) => nomina(alternativa, nome)));

    it('T1.1 zeiras.css pesa con gzip -9 almeno 1.248 byte meno della v5.91.0 (35.903), e ogni gruppo ha il suo CSS', () => {
        // 3.000 fino alla v5.95.0; il lotto 0592 (voce #5080) aggiunge 213 B (32.883 → 33.096): le regole nuove della lavagna che nel CSS a parte
        // vincerebbero su una regola che nel bundle le segue (lo stato della scadenza, il titolo, il contenuto del modulo nella
        // scheda), e il corpo della colonna, che zr-board scrive a mano. La misura + 20, entro i 300 B che un lotto porta senza
        // chiedere prima a zr-pm (zr-pm-74 16/11), detto nell'annuncio.
        // Il lotto 0593 (voce #5083) ne aggiunge 48 (33.096 → 33.144): la regola del percorso su una riga sotto i 720 px vale anche per
        // quello della lavagna (.zr-board-crumbs, richiesta 474). La misura + 20.
        // Il lotto 0594 (voce #5085) ne aggiunge 297 (33.144 → 33.441): il percorso «‹ genitore» sotto i 720 px, coi suoi 44 px
        // allineati al titolo, e tre regole di RadioGroup.css e StepList.css (is-horizontal, is-card .zr-radio-list, is-app .zr-step-n)
        // che la divisione riporta in zeiras.css: i due CSS a parte scendono altrettanto. La misura + 20, entro i 300 B.
        // Il lotto 0596 (voce #5091) ne aggiunge 150 (33.441 → 33.591): le regole di righe e celle di DataTable e TreeTable a figlio
        // diretto della loro tabella (richiesta 481), perché il calendario del DateField aperto in una riga tenga le sue. La misura + 20.
        // Il lotto 0599 (voce #5099) ne aggiunge 105 (33.591 → 33.696): l'icona fra i figli dell'etichetta del Button sulla stessa riga
        // del testo (richiesta 485), col suo commento. Il lotto 0600 (voce #5097) altri 137 (33.696 → 33.833): le schede della DataTable
        // senza la cornice del riquadro sotto i 720 px (richiesta 486), col suo commento. La misura + 20.
        // Il lotto 0606 (voce #5172) ne aggiunge 79 (33.853 → 33.932): «Totale» della fase su una riga sua, in inchiostro su vinta e persa
        // (richiesta 492), due regole che la divisione trattiene in zeiras.css. La misura + 20, entro i 300 B.
        // Il lotto 0608 (voce #5189) ne aggiunge 147 (33.932 → 34.079): la fascia delle sottoviste della KanbanBoard (richiesta 494),
        // la destra della barra dei comandi (495) e la striscia del colore di KanbanCard e DealCard (496). La misura + 20, entro i 300 B.
        // Il lotto 0614 (voce #5199) ne aggiunge 470 (34.097 → 34.567): i pesi 500, il passaggio del secondario, la riga d'aiuto del
        // Menu e, per il grosso, il tone e la variante soft del ToggleGroup (richieste 504-508). La misura + 20, oltre i 300 B col sì di
        // zr-pm-ac del 17/12 (nota 41848), e la contropartita subito dopo, voce #5230: il CSS del ToggleGroup a parte, e il tetto riscende.
        // La voce #5230 ne toglie 198 (34.567 → 34.369): le regole del ToggleGroup in ToggleGroup.css, meno sei che la divisione
        // trattiene (il campo e la griglia, che prendono il className di chi li usa; la scelta, che la regola per chi chiede meno movimento
        // segue; i due toni e il fuoco). La misura + 20.
        // La voce #5234 ne toglie 1.026 (34.369 → 33.343): le regole del SetupFlow in SetupFlow.css, meno quelle che la divisione
        // trattiene, e il lotto 0615 (richiesta 509, la testata a 390 px con «Salta» sulla riga dei chip), che con la sua regola
        // riporta in zeiras.css anche quella della testata. Sotto i 34.100 della Decisione di zr-pm-ac del 17/12. La misura + 20.
        // Il lotto 0616 (voce #5247, v5.127.0) ne aggiunge 330 (33.343 → 33.673): il SettingsLayout in SettingsLayout.css, ma le
        // regole d'ingresso delle richieste 512 e 515 (`has-status` e `data-line-end`) restano qui. Sempre sotto i 34.100. La misura + 20.
        // Il lotto 0618 (voce #5200, v5.129.0) ne aggiunge 49 (33.673 → 33.722): l'andamento della StatCard torna qui, perché in
        // StatCard.css vincerebbe sui figli del nome nella testata dell'AssistantPanel (richiesta 520), in AssistantPanel.css. La misura + 20.
        // Il lotto 0619 (voce #5254, v5.130.0) ne aggiunge 255 (33.722 → 33.977): le quattro regole del filo delle carte senza colore
        // (richiesta 516) vanno in KanbanBoard.css, ma quella del fantasma del tocco resta qui (`zr-card-ghost` non è fra le classi
        // proprie della lavagna, e la mette il codice con `classList.add`: può stare con tutte), e trattiene qui anche lo stato d'errore del RadioGroup e la variante dei moduli della StepList, che nei
        // loro CSS vincerebbero su di lei. Sempre sotto i 34.100. La misura + 20.
        // Il lotto 0621 (voce #5260) ne toglie 143 (33.977 → 33.834): la DealCard tiene il filo presa, trascinata e nel fantasma
        // (richiesta 525) con le regole della KanbanCard, e quella del fantasma va in KanbanBoard.css, con `zr-card-ghost` fra le
        // classi della lavagna e la specificità delle altre sue regole (Decisione 42443 di zr-pm-ac, punto 2); con lei escono lo stato
        // d'errore del RadioGroup e la variante dei moduli della StepList, che non trattiene più. La misura + 20.
        // Il lotto 0624 (voce #5268) ne aggiunge 35 (33.831 → 33.866): «Ferma» della DealCard si vede, un'etichetta allineata in alto
        // (.zr-deal-stale, richiesta 517), col suo commento. La misura + 20, entro i 300 B.
        // Il lotto 0626 (voce #5201) ne aggiunge 61 netti (33.866 → 33.927): le varianti numbers e overview della SectionCard, i primi
        // passi dell'EmptyState e lo StatGrid (richieste 533-537) ne portavano 949; SectionCard ed EmptyState (sì di zr-pm-ac del 18/12),
        // Hero e WorkflowBuilder escono nei loro CSS, e le classi dello StatGrid vanno con la StatCard. Sotto i 34.100. La misura + 20.
        // Il lotto 0627 (voce #5273) ne aggiunge 32 (33.927 → 33.959): lo StatGrid largo quanto il contenitore, `inline-size: 100%`, i due
        // prefissi e `stretch` (richiesta 539), nella regola che resta qui. Sotto i 34.100. La misura + 20.
        // Il lotto 0628 (voce #5202) ne toglie 204 netti (33.959 → 33.755): il percorso da 22 px e la testata che si riduce scorrendo
        // (540, 541), le righe da 44 della DataTable (542) e le sfumature dei grafici (543) ne portavano 352, oltre i 34.100; i grafici
        // escono in LineChart.css (592 B), meno le regole che la divisione trattiene. La misura + 20.
        // Il lotto 0629 (voce #5203, v5.141.0) ne aggiunge 880 (33.755 → 34.635): la barra laterale a icone da 64 px fra 720 e 1279 px,
        // il cassetto e la fascia di assistenza a 720 px; il @media misto della barra a icone resta qui. Oltre i 34.100 col sì di zr-pm-ac
        // (Decisione 43203), e la contropartita come prima voce dopo la v5.141.0, voce #5283: Site, Footer e Folder nei loro CSS, sotto i
        // 34.100, e il tetto riscende. La misura + 20.
        // La voce #5283 ne toglie 643 (34.635 → 33.992): il sito pubblico (SiteHeader, SiteFooter e le sezioni della LandingPage) in
        // SiteHeader.css e la cartella di Project in ProjectFolder.css, meno le regole che la divisione trattiene. La misura + 20.
        // Il lotto 0639 (voci #5368-#5371, v5.154.0) ne aggiunge 92 (33.935 → 34.027): la casella vuota coi colori forzati (571), la
        // voce lunga della barra intera (572) e il rientro del nome accanto alla casella (573), che nel CSS della DataTable vincerebbe
        // su una regola che nel bundle lo segue. Sotto i 34.100. La misura + 20.
        // Il lotto 0640 (voci #5374 e #5379-#5382, v5.155.0) ne aggiunge 12 (34.027 → 34.039): «Presto» e il numero sotto il nome
        // nella barra col testo ingrandito (577), meno i commenti accorciati. Sotto i 34.100. La misura + 20.
        // I lotti 0647 e 0648 (voci #5445-#5448 e #5451, v5.162.0) ne aggiungono 58 (34.039 → 34.097): numero e avviso della lista sotto il
        // nome (596), la ✕ accanto alla prima riga (597), i 12 px sopra la ricerca (599), azione e ✕ del Toast insieme e mai oltre lo
        // schermo (600). Sotto i 34.100. La misura + 20.
        // Il lotto 0652 (voce #5468, v5.166.0) ne aggiunge 59 (34.093 → 34.152): i campi del pannello di «Filtra» che scorrono quando non ci
        // sta nella finestra (606). Sotto i 100 B, detto nell'annuncio. La misura + 20.
        // Il lotto 0658 (voce #5474) ne aggiunge 81 (34.150 → 34.231): la cella vuota che nelle schede non si mostra, e «—» in quella
        // accanto alla casella (613). Sotto i 100 B, detto nell'annuncio. La misura + 20.
        // Il lotto 0660 (voce #5588) ne aggiunge 204 (34.182 → 34.386): al tocco la «×» della Label 44×44 e le file dei filtri attivi a 44 px
        // (617), il «99+» della barra a icone che cresce verso destra (618), coi loro commenti. La misura + 20, entro i 300 B.
        // Il lotto 0661 (voce #5603) ne aggiunge 103 (34.386 → 34.489): col testo ingrandito le interlinee della barra laterale crescono col
        // carattere e i nomi vanno a capo fra le parole (619). La misura + 20, entro i 300 B.
        // Il lotto 0663 (voce #5635) ne aggiunge 269 (34.489 → 34.758): a 390 px la barra di SetupFlow su una riga (621), regole che l'ordine
        // trattiene in zeiras.css, con la copia per i browser di prima. La misura + 20, entro i 300 B.
        // Il lotto 0665 (voce #5732) ne aggiunge 39 (34.758 → 34.797): col dito «Indietro» del DetailPanel alto 44 px sul pulsante (628).
        // La misura + 20, entro i 100 B.
        // Il lotto 0667 (voce #5744) ne aggiunge 66 (34.797 → 34.863): col dito il pulsante della SetupCard alto 44 px (630).
        // La misura + 20, entro i 100 B.
        // Il lotto 0670 (voce #5678) ne aggiunge 43 (34.863 → 34.906): col dito anche i pulsanti del piede del SetupFlow alti 44 px,
        // nella regola della SetupCard (634). La misura + 20, entro i 100 B.
        // Il lotto 0671 (voce #5752) ne aggiunge 74 (34.906 → 34.980): la KanbanCard che è un link tiene il testo e i colori della carta,
        // e la mano senza trascinamento (635). La misura + 20, entro i 100 B.
        // Il lotto 0673 (voce #5774) ne aggiunge 297 (34.980 → 35.277): le carte di una colonna piena che non si restringono (638), la
        // DataTable con fillHeight (639) e la KanbanCard compatta (640). La misura + 20, entro i 300 B.
        // Il lotto 0674 (voci #5604, #5647, #5680 e #5681) ne aggiunge 209 (35.277 → 35.486): col testo grande il piede di SetupFlow
        // smette di essere fisso e la frase d'aiuto sta sopra i pulsanti (623), «Ordina per» sopra l'elenco della DataTable (627), testo e
        // interlinea in rem, che crescono col carattere scelto nel browser (620, WCAG 1.4.4). La misura + 20, entro i 300 B.
        // Il lotto 0675 (voce #5840) ne aggiunge 51 (35.486 → 35.537): l'anello dell'area che scorre presa col Tab, anche coi colori
        // forzati (642). La misura + 20, entro i 300 B.
        // Il lotto 0676 (voce #5875) ne aggiunge 30 (35.537 → 35.567): `.zr-btn > span.zr-btn-iconspan` al posto di `:has(> .zr-icon)`,
        // che a ogni cambio della pagina si ricalcolava (645), col commento che lo dice. La misura + 20, entro i 100 B.
        // Il lotto 0680 (voce #6057) ne aggiunge 137 (35.567 → 35.704): il titolo della lista che
        // la apre, coi 44 px da premere, l'anello e il chevron (richiesta 652, AI Board). La misura + 20.
        // Il lotto 0681 (voce #6074) ne aggiunge 38 (35.704 → 35.742): il sottotitolo del Dialog con una parola più larga della riga del
        // dialogo che va a capo dentro (richiesta 653, zr-home). La misura + 20, entro i 100 B.
        // Il lotto 0687 (voce #6103) ne aggiunge 309 (35.762 di tetto → 36.071 misurati): il suggerimento del Tooltip anche col fuoco
        // e col dito tenuto fermo, sotto o sopra il suo elemento, dentro la finestra (richiesta 663). La misura + 20.
        // Il lotto 0690 ne aggiunge 82 (36.071 → 36.153): il valore sopra la barra del BarChart (.zr-chart-bar-value, richiesta 664).
        // La misura + 20, entro i 300 B.
        // Il lotto 0693 ne aggiunge 192 (36.153 → 36.345): il pulsante del menu di Tabs che va a capo e cresce, col mouse e al tocco
        // (richiesta 667). La misura + 20, entro i 300 B.
        // Il lotto 0695 ne aggiunge 154 (36.345 → 36.499): la lavagna che disegna solo le carte vicine allo schermo
        // (content-visibility, richiesta 671, zr-crm). La misura + 20, entro i 300 B.
        // I lotti 0696 e 0697 (voce 0697) ne aggiungono 390 (36.499 → 36.889): le regole del filtro per colonna della DataTable che
        // la divisione trattiene, perché nel CSS a parte potrebbero vincere su una regola che nel bundle le segue (richiesta 672, 283),
        // e il titolo della colonna Kanban coi 44 px nel padding e l'anello in ::after (674). La misura + 20, entro i 300 B per lotto.
        // Il lotto 0700 ne aggiunge 61 (36.889 → 36.950): l'area di «Seleziona tutti» dell'elenco al tocco che non sporge sulla
        // casella della prima riga, nelle due copie della regola (richiesta 649, zr-bookings). La misura + 20, entro i 300 B.
        // Il lotto 0704 ne aggiunge 326 (36.950 → 37.276): ordinare e filtrare le carte delle lavagne (richiesta 651); le sue classi stanno
        // nel CSS della lavagna, e qui restano le regole che l'ordine trattiene (il pannello «Filtra», l'ordine sotto i 720 px). La misura + 20.
        // Il lotto 0679 (voce #5944) ne aggiunge 94 (37.276 → 37.370): `a.zr-seg-item` senza sottolineatura e col bordo nella misura,
        // le linguette coi link del Tabs (648). La misura + 20, entro i 300 B.
        // Il lotto 0706 (voce 0706) ne aggiunge 133 (37.370 → 37.503): la ricerca della FilterBar con min-width 0 (richiesta 687) e il
        // Pager a capo (686), la cui regola del white-space sotto i 720 px e i due nowrap che la precedono la divisione tiene in
        // zeiras.css, nell'ordine del bundle. La misura + 20, entro i 300 B.
        // Il lotto 0708 (voce 0708) ne aggiunge 152 (37.464 → 37.616): campo e select di Field con altezze minime (richiesta 688) e le
        // azioni del DetailPanel a capo (689), coi loro commenti. La misura + 20, entro i 300 B.
        // Il lotto 0711 (voce 0711) ne aggiunge 91 (37.616 → 37.707): i lati dell'Avatar e --zr-tondo
        // come max(misura, 2.125em), col commento (richiesta 693). La misura + 20, entro i 300 B.
        // Il lotto 0712 (voce 0712) ne aggiunge 414 (37.707 → 38.121): la barra in alto su due righe sotto i 720 px col nome del modulo
        // che va a capo intero (richiesta 694), la barra di stato nel flusso a finestra stretta e col testo grande (695), il Pager
        // (696) e la StatGrid framed (697): correzioni di accessibilità della cornice. La misura + 20, oltre i 300 B col sì di zr-pm-ac
        // del 02/01.
        // Il lotto 0713 (voce 0713) ne aggiunge 122 (38.121 → 38.243): le schede della PageHeader sotto titolo e azioni col filo
        // sotto (richiesta 698), col commento. La misura + 20, entro i 300 B.
        // Il lotto 0715 (voce 0715) ne aggiunge 104 (38.243 → 38.347): l'etichetta accanto al titolo della PageHeader e della
        // RecordHeader che cresce col testo, alta almeno 22 px (richiesta 699, zr-aiboard), col commento. La misura + 20, entro i 300 B.
        // Il lotto 0716 (voce 0716) ne aggiunge 57 (38.347 → 38.404): le altezze in px dei componenti con testo in rem, quasi
        // tutte come min-height, che cresce col testo (richiesta 700, zr-pm-ac). La misura + 20, entro i 300 B.
        expect(gzipSync(readFileSync(delRepo('resources/css/zeiras.css')), { level: 9 }).length).toBeLessThanOrEqual(38_424);
        for (const nome of GRUPPI) expect(readFileSync(delRepo(`resources/css/zeiras/${nome}.css`), 'utf8'), nome).toBe(divisi.stili[nome]);
    });

    it('T1.1 in zeiras.css una regola che in ogni selettore nomina una classe di un gruppo c\'è solo se l\'ordine la trattiene', () => {
        const trattenute = new Set(divisi.trattenute.flatMap((testo: string) => testo.split('\n').map((riga) => riga.trim())));
        const restate = zeiras.split('\n').map((riga) => riga.replace(/\/\*.*?\*\//g, '').trim())
            .filter((riga) => /^[^@{}][^{}]*\{[^{}]*\}$/.test(riga) || /^@[^{}]+\{(\s*[^@{}][^{}]*\{[^{}]*\})+\s*\}$/.test(riga))
            .filter((riga) => {
                // Una regola @container o @media su una riga conta se tutte le regole che ha dentro nominano una classe dello stesso gruppo
                // (revisione della PR 342, R3: il @container del lotto 0615 resta in zeiras.css, e solo l'ordine lo deve trattenere).
                const interne = riga.startsWith('@') ? [...riga.slice(riga.indexOf('{') + 1, riga.lastIndexOf('}')).matchAll(/([^{}]+)\{[^{}]*\}/g)].map((r) => r[1]!.trim()) : [riga.slice(0, riga.indexOf('{'))];
                return GRUPPI.some((nome) => interne.every((prima) => selettori(prima).every((selettore) => nomina(selettore, nome))));
            });
        const originali = zeiras.split('\n').map((riga) => riga.trim());

        expect(restate.length).toBeGreaterThan(0);
        expect(restate.filter((riga) => ![...trattenute].some((trattenuta) => trattenuta.replace(/\/\*.*?\*\//g, '').trim() === riga)), 'restate senza motivo').toStrictEqual([]);
        expect(originali.length).toBeGreaterThan(0);
    });

    it('T1.1 ogni regola dei cinque CSS nomina una classe del gruppo fuori da :is, :where, :not e :has (o in un :is dove la nomina ogni alternativa), e le graffe tornano (revisione della PR 303, R1 e R7)', () => {
        const estranee = [];
        for (const nome of GRUPPI) {
            // Voce #5471 (lotto 0654): le schede secondo il riquadro (`cardsBelow`) stanno in fondo al CSS della DataTable, un blocco solo che
            // vale dentro `.zr-table-fit`: le sue regole sono quelle delle schede, e le prova lotto-0654.test.tsx.
            const testo = corpo(divisi.stili[nome]!).replace(/\/\* cardsBelow [\s\S]*?\n\}\n/, '').replace(/\/\*[\s\S]*?\*\//g, '');
            expect((testo.match(/\{/g) ?? []).length, nome).toBe((testo.match(/\}/g) ?? []).length);
            for (const regola of testo.matchAll(/([^{}]+)\{[^{}]*\}/g)) {
                for (const selettore of selettori(regola[1]!.trim())) if (!nomina(selettore, nome)) estranee.push(`${nome}: ${selettore}`);
            }
        }

        expect(estranee).toStrictEqual([]);
        // Le tre che la prima stesura spostava: l'anello del fuoco di Tabs, Switch e Toast, i titoli e le cifre della cornice.
        expect(zeiras).toContain(':where(.zr-seg-item, .zr-switch, .zr-th-sort,');
        expect(zeiras).toContain(':root :is(h1, h2, h3, .zr-wordmark,');
        expect(zeiras).toMatch(/:root :is\(\.zr-count, \.zr-bell-count,/);
    });

    it('T1.2 i moduli importano il CSS del loro gruppo, e le sezioni del sito anche SiteHeader.css; zr-col-add, che zr-board scrive a mano, resta in zeiras.css', () => {
        const gruppoDi = { DataTable: 'DataTable', KanbanBoard: 'KanbanBoard', KanbanColumn: 'KanbanBoard', KanbanCard: 'KanbanBoard', DealPipeline: 'KanbanBoard', DealCard: 'KanbanBoard', StatCard: 'StatCard', StepList: 'StepList', RadioGroup: 'RadioGroup', ToggleGroup: 'ToggleGroup', SetupFlow: 'SetupFlow', StatGrid: 'StatCard', SectionCard: 'SectionCard', EmptyState: 'EmptyState', Hero: 'Hero', WorkflowBuilder: 'WorkflowBuilder', LineChart: 'LineChart', BarChart: 'LineChart', DonutChart: 'LineChart', Sparkline: 'LineChart', SiteHeader: 'SiteHeader', SiteFooter: 'SiteHeader', LandingPage: 'SiteHeader', ProjectFolder: 'ProjectFolder' };
        for (const [modulo, gruppo] of Object.entries(gruppoDi)) {
            expect(readFileSync(delRepo(`resources/js/zeiras/${modulo}.js`), 'utf8'), modulo).toContain(`import '../../css/zeiras/${gruppo}.css';`);
        }
        // Voce #5283: Hero e le sezioni della LandingPage usano anche le classi del sito (`.zr-site-wrap`), in SiteHeader.css.
        for (const modulo of ['Hero', 'CtaBand', 'FAQ', 'PricingCard', 'AudienceGrid', 'SectorGrid', 'SectionHeading', 'LanguageSwitch']) {
            expect(readFileSync(delRepo(`resources/js/zeiras/${modulo}.js`), 'utf8'), modulo).toContain(`import '../../css/zeiras/SiteHeader.css';`);
        }
        expect(PER_CLASSI.KanbanBoard).not.toContain('zr-col-add');
        expect(zeiras).toMatch(/^\.zr-col-add \{/m);
    });

    it('T1.3 una regola resta in zeiras.css se nel CSS a parte vincerebbe su una che la segue (stessa specificità, proprietà, elemento)', () => {
        const sempre = () => true;
        const mai = (una: string, altra: string) => una === altra;
        const solo = { A: ['zr-a'] };
        const dividi = (resto: string[], insieme: (una: string, altra: string) => boolean, altri: string[] = []) => dividiPerClassi(resto, altri, insieme, solo);

        // Voce 5475: un blocco aperto da due condizioni sulla stessa riga si divide riga per riga, e si richiude com'era.
        const due = ['@supports not (a: b) { @media (max-width: 1px) {', '  .zr-a { color: red; }', '  .zr-b { top: 0; }', '} }'];
        expect(dividi(due, mai)).toMatchObject({ resto: [due[0], due[2], due[3]], blocchi: { A: [due[0], due[1], due[3]] } });
        // Stesso elemento possibile, stessa specificità, stessa proprietà: resta.
        expect(dividi(['.zr-a { color: red; }', '.zr-b { color: blue; }'], sempre).resto).toStrictEqual(['.zr-a { color: red; }', '.zr-b { color: blue; }']);
        // Due classi che non stanno mai sullo stesso elemento: va.
        expect(dividi(['.zr-a { color: red; }', '.zr-b { color: blue; }'], mai).blocchi.A).toStrictEqual(['.zr-a { color: red; }']);
        // `flex` non scrive `flex-direction`; `flex-flow` sì.
        expect(dividi(['.zr-a { flex-direction: row; }', '.zr-b > * { flex: 1; }'], sempre).blocchi.A).toHaveLength(1);
        expect(dividi(['.zr-a { flex-direction: row; }', '.zr-b > * { flex-flow: row; }'], sempre).blocchi.A).toHaveLength(0);
        // `border` scrive il colore del lato; un selettore più specifico dopo non cambia chi vince.
        expect(dividi(['.zr-a { border-left-color: red; }', '.zr-b { border: 0; }'], sempre).blocchi.A).toHaveLength(0);
        expect(dividi(['.zr-a { color: red; }', '.zr-b .zr-c { color: blue; }'], sempre).blocchi.A).toHaveLength(1);
        // Una regola prima non conta; una di un altro CSS a parte sì, dovunque stia.
        expect(dividi(['.zr-b { color: blue; }', '.zr-a { color: red; }'], sempre).blocchi.A).toHaveLength(1);
        expect(dividi(['.zr-a { color: red; }'], sempre, ['.zr-b { color: blue; }']).blocchi.A).toHaveLength(0);
        // La regola che resta trattiene anche quelle del gruppo prima di lei che vincerebbero su di lei.
        expect(dividi(['.zr-a.is-on { color: red; }', '.zr-a:hover { color: green; }', '.zr-b:hover { color: blue; }'], sempre).blocchi.A).toHaveLength(0);
        expect(dividi(['.zr-a { color: red; }', '.zr-a:hover { color: green; }', '.zr-b:hover { color: blue; }'], sempre).blocchi.A).toStrictEqual(['.zr-a { color: red; }']);
        // La stessa proprietà con lo stesso valore non si contende, nemmeno con un altro CSS a parte; con un altro valore sì (voce #5205).
        expect(dividi(['.zr-a > svg { flex: none; color: var(--pine); }'], sempre, ['.zr-b svg { flex: none; color: var(--pine); }']).blocchi.A).toHaveLength(1);
        expect(dividi(['.zr-a > svg { flex: none; color: var(--pine); }'], sempre, ['.zr-b svg { flex: none; color: red; }']).blocchi.A).toHaveLength(0);
        expect(dividi(['.zr-a { width: 100%; }'], sempre, ['.zr-b { width: 100%; width: stretch; }']).blocchi.A).toHaveLength(0);
        // `:is` nel soggetto vuol dire «una delle due»: basta un'alternativa sullo stesso elemento (revisione della PR 303, R2).
        expect(dividi(['.zr-a :is(.zr-g, .zr-x) { color: red; }', '.zr-b .zr-x { color: blue; }'], mai).blocchi.A).toHaveLength(0);
        // Una classe del gruppo dentro `:where` non porta la regola nel gruppo (R1); `white-space` scrive `text-wrap` (R3).
        expect(dividi([':where(.zr-a, .zr-x):focus-visible { outline: 0; }'], mai).blocchi.A).toHaveLength(0);
        expect(dividi(['.zr-a { text-wrap: balance; }', '.zr-b { white-space: nowrap; }'], sempre).blocchi.A).toHaveLength(0);
        // Una riga dentro un `@media` su più righe va col suo `@media`, che resta se vi resta altro.
        const media = dividi(['@media (x) {', '  .zr-a { color: red; }', '  .zr-b { margin: 0; }', '}'], mai);
        expect([media.resto, media.blocchi.A]).toStrictEqual([['@media (x) {', '  .zr-b { margin: 0; }', '}'], ['@media (x) {', '  .zr-a { color: red; }', '}']]);
    });

    it('T1.3 le classi stanno insieme se un elemento della pagina le ha insieme, o se una data a un componente arriva al suo elemento', () => {
        const insieme = classiInsieme([
            "h('div', { className: cx('zr-card zr-deal', p.on && 'is-on') }, h(Button, { variant: 'ghost', className: 'zr-col-see' }));",
            "h('button', Object.assign({ type: 'button' }, rest, { className: cx('zr-btn', p.className) }));",
            "h('div', { className: 'zr-stat' });",
            "ghost.classList.add('zr-card-ghost');",
        ].join('\n'));

        expect([insieme('zr-card', 'zr-deal'), insieme('zr-deal', 'zr-stat'), insieme('zr-col-see', 'zr-btn'), insieme('zr-col-see', 'zr-deal'), insieme('zr-btn', 'zr-stat'), insieme('zr-card-ghost', 'zr-deal')])
            .toStrictEqual([true, false, true, false, false, true]);
    });

    it('voce 5973: un soggetto senza classi sotto una classe si contende solo con ciò che può stare dentro un elemento di quella classe', () => {
        const insieme = classiInsieme([
            "h('nav', { className: 'zr-p' }, h('span', { className: 'zr-p-x' }), h(Button, { variant: v }, 'x'));",
            "function Button(p) { return h('button', { className: cx('zr-btn', 'zr-btn-' + p.variant, p.className) }, p.children); }",
            "h('div', { className: 'zr-q' }, p.children);",
            "h('div', { className: cx('zr-k', on && 'is-on') });",
        ].join('\n'));
        const dividi = (resto: string[]) => dividiPerClassi(resto, [], insieme, { A: ['zr-k', 'zr-btn'] }).blocchi.A;
        const grigio = (dentro: string) => `${dentro} [aria-disabled="true"] { color: gray; }`;

        // `.zr-k` non sta dentro la `nav` della `.zr-p`: la regola va nel gruppo.
        expect(dividi(['.zr-k.is-on { color: red; }', grigio('.zr-p')])).toHaveLength(1);
        // Il Button sì, dentro la `.zr-p`, con le classi che compone (`zr-btn-` + variante): resta.
        expect(dividi(['.zr-btn.is-on { color: red; }', grigio('.zr-p')])).toHaveLength(0);
        expect(dividi(['.zr-btn-ghost.is-on { color: red; }', grigio('.zr-p')])).toHaveLength(0);
        // Dentro un elemento che rende i `children` può stare tutto, e senza una classe davanti anche: resta.
        expect(dividi(['.zr-k.is-on { color: red; }', grigio('.zr-q')])).toHaveLength(0);
        expect(dividi(['.zr-k.is-on { color: red; }', '[aria-disabled="true"].x { color: gray; }'])).toHaveLength(0);
        // Una classe che nessun elemento ha: non si sa cosa contiene, resta.
        expect(dividi(['.zr-k.is-on { color: red; }', grigio('.zr-ignota')])).toHaveLength(0);
    });

    it('lotto 0709: un commento con un apostrofo fra gli argomenti di h(…) non apre una stringa', () => {
        // Il Pager della richiesta 690 ha `/* … non c'è niente da scegliere … */` dopo un figlio: senza saltare i commenti
        // l'apostrofo apriva una stringa, la `.zr-pager` non si chiudeva più e poteva contenere tutto (23 regole trattenute).
        const insieme = classiInsieme([
            "h('nav', { className: 'zr-p' }, h('span', { className: 'zr-p-x' }), null /* non c'è */, h('i', { className: 'zr-p-y' }));",
            "h('div', { className: cx('zr-k', on && 'is-on') });",
        ].join('\n'));
        const dividi = (resto: string[]) => dividiPerClassi(resto, [], insieme, { A: ['zr-k'] }).blocchi.A;

        expect(dividi(['.zr-k.is-on { color: red; }', '.zr-p [aria-disabled="true"] { color: gray; }'])).toHaveLength(1);
    });
});
