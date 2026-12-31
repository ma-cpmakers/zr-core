// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execPath } from 'node:process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

// Sprint 25 · T6 (lettura della PR #56, R3). Il comando che genera il modulo dei componenti, `node scripts/componenti.mjs`
// (`npm run componenti`, e con `-- --controlla` il passo della CI), fa sempre il suo lavoro, da qualunque cartella: prima
// decideva da sé se era stato lanciato da riga di comando, confrontando il proprio indirizzo con quello dell'argomento, e in
// una cartella col `#` nel percorso i due testi erano diversi: non faceva niente e usciva 0, col file ritoccato. Qui il
// comando gira davvero, con node, in una copia fuori dal repo il cui percorso ha uno spazio, un `#`, un `?` e un `%`: della
// copia fanno parte gli script, il bundle e il file generato. Il caso gira in node: lancia un processo e scrive file.

const FILE_DEL_BUNDLE = 'resources/zeiras/bundle.js';
const FILE_DEL_MODULO = 'resources/js/zeiras/componenti.js';
// Dalla `v3.1.0` (sprint 71 · T1.3) il comando scrive e controlla anche il modulo di MentionField, e dalla `v4.30.0` (voce #3511)
// quello di ogni nome che il bundle registra, con le righe private comuni in interni/.
const FILE_A_PARTE = 'resources/js/zeiras/MentionField.js';
const FILE_INTERNO = 'resources/js/zeiras/interni/h.js';
// Dalla `v3.3.0` (sprint 75 · T1.1) divide anche bundle.css: il CSS senza gli stili dei due componenti, e quelli di ognuno.
const FILE_DEL_CSS = 'resources/zeiras/bundle.css';
// Dalla `v3.15.0` (sprint 92 · T2) anche il bundle intero coi font del pacchetto.
// Dalla `v5.6.0` (voce 4088) anche i quattro degli assistenti: AssistantAvatar (con AiLabel), AssistantNav (con AssistantBubble), AssistantPanel, AssistantSession.
const CSS_GENERATI = ['resources/css/zeiras.css', 'resources/css/bundle.css', 'resources/css/zeiras/MentionField.css', 'resources/css/zeiras/AddressField.css', 'resources/css/zeiras/AssistantAvatar.css', 'resources/css/zeiras/AssistantNav.css', 'resources/css/zeiras/AssistantPanel.css', 'resources/css/zeiras/AssistantSession.css', 'resources/css/zeiras/DateField.css', 'resources/css/zeiras/RichTextField.css', 'resources/css/zeiras/Calendar.css', 'resources/css/zeiras/AgendaGrid.css', 'resources/css/zeiras/ReorderList.css', 'resources/css/zeiras/AppointmentItem.css', 'resources/css/zeiras/ColorPicker.css', 'resources/css/zeiras/InlineEdit.css', 'resources/css/zeiras/Combobox.css', 'resources/css/zeiras/ColumnsMenu.css', 'resources/css/zeiras/SavedViewsMenu.css', 'resources/css/zeiras/ShareDialog.css', 'resources/css/zeiras/TreeTable.css', 'resources/css/zeiras/SectionNav.css', 'resources/css/zeiras/Disclosure.css', 'resources/css/zeiras/BotCheck.css', 'resources/css/zeiras/SettingsLayout.css', 'resources/css/zeiras/AssistantAsk.css', 'resources/css/zeiras/RecurrenceField.css', 'resources/css/zeiras/AddField.css', 'resources/css/zeiras/StepNav.css', 'resources/css/zeiras/DataTable.css', 'resources/css/zeiras/Pager.css', 'resources/css/zeiras/KanbanBoard.css', 'resources/css/zeiras/StatCard.css', 'resources/css/zeiras/StepList.css', 'resources/css/zeiras/RadioGroup.css', 'resources/css/zeiras/ToggleGroup.css', 'resources/css/zeiras/SetupFlow.css', 'resources/css/zeiras/SectionCard.css', 'resources/css/zeiras/EmptyState.css', 'resources/css/zeiras/Hero.css', 'resources/css/zeiras/WorkflowBuilder.css', 'resources/css/zeiras/LineChart.css', 'resources/css/zeiras/SiteHeader.css', 'resources/css/zeiras/ProjectFolder.css'];
const delRepo = (percorso: string) => fileURLToPath(new URL(`../../../${percorso}`, import.meta.url));
const radice = mkdtempSync(join(tmpdir(), 'zr-core-componenti-'));
const copia = join(radice, 'una copia #1 100% ?sì');
const nellaCopia = (percorso: string) => join(copia, percorso);
// I moduli che il bundle genera, come stanno nel repo: in resources/js/zeiras e in interni/, i soli `.js`.
const MODULI = ['resources/js/zeiras', 'resources/js/zeiras/interni'].flatMap((cartella) => readdirSync(delRepo(cartella)).filter((nome) => nome.endsWith('.js')).map((nome) => `${cartella}/${nome}`));
const moduli = new Map(MODULI.map((percorso) => [percorso, readFileSync(delRepo(percorso), 'utf8')]));
const generato = moduli.get(FILE_DEL_MODULO)!;
const RITOCCATO = `${generato}// ritoccato a mano\n`;
const generatoAParte = moduli.get(FILE_A_PARTE)!;
const cssGenerati = CSS_GENERATI.map((percorso) => readFileSync(delRepo(percorso), 'utf8'));
// Dalla `v5.34.0` (voce #4562) sedici, dalla `v5.49.0` diciotto, dalla `v5.51.0` diciannove, dalla `v5.54.0` venti e dalla
// `v5.127.0` trentadue, dalla `v5.138.0` trentasei e dalla `v5.140.0` trentasette: zeiras.css, bundle.css e i trentacinque dei componenti a parte.
const scrittiTutti = /^scritti (\d+) moduli in resources\/js\/zeiras \(\d+ nomi esportati da componenti\.js\) e 44 CSS\n$/;

/** Lancia il comando nella copia, da una cartella che non è la sua: uscita, ciò che scrive e ciò che dice. */
function comando(argomenti: string[] = [], script = nellaCopia('scripts/componenti.mjs')) {
    const esito = spawnSync(execPath, [script, ...argomenti], { cwd: radice, encoding: 'utf8' });

    return { uscita: esito.status, detto: esito.stdout, errore: esito.stderr, file: readFileSync(nellaCopia(FILE_DEL_MODULO), 'utf8') };
}

beforeEach(() => {
    rmSync(copia, { recursive: true, force: true });
    mkdirSync(nellaCopia('resources/zeiras'), { recursive: true });
    mkdirSync(nellaCopia('resources/js/zeiras/interni'), { recursive: true });
    mkdirSync(nellaCopia('resources/css/zeiras'), { recursive: true });
    cpSync(delRepo(FILE_DEL_CSS), nellaCopia(FILE_DEL_CSS));
    CSS_GENERATI.forEach((percorso, indice) => writeFileSync(nellaCopia(percorso), cssGenerati[indice]!));
    cpSync(delRepo('scripts'), nellaCopia('scripts'), { recursive: true });
    // Dalla `v4.30.0` (voce #3511) lo script legge il bundle col parser di Vite: la copia prende i pacchetti del repo.
    symlinkSync(delRepo('node_modules'), nellaCopia('node_modules'));
    cpSync(delRepo(FILE_DEL_BUNDLE), nellaCopia(FILE_DEL_BUNDLE));
    moduli.forEach((testo, percorso) => writeFileSync(nellaCopia(percorso), testo));
});

afterAll(() => {
    rmSync(radice, { recursive: true, force: true });
});

// Ogni caso lancia il comando fino a tre volte, poco meno di un secondo l'una: col lotto 0514 (bundle più grande) un runner lento
// ha passato i 5 secondi di vitest (PR 176, giro «ultima»: 37 s per il file, contro i 21 del giro «minima»). Il tetto è per caso.
// Dal lotto 0654 il comando divide anche per classi: 11 s a caso in locale il 31/12, e in CI quattro casi oltre i 20 s (v5.204.0,
// v5.206.0, v5.209.0). Il tetto è cinque volte la misura in locale.
describe('il comando dei componenti fa sempre il suo lavoro, anche in una cartella col `#` nel percorso (sprint 25 · T6, R3)', { timeout: 60_000 }, () => {
    it('`--controlla` coi file che il bundle genera: esce 0, dice quanti nomi esporta e che i moduli sono tutti e soli quelli generati', () => {
        const esito = comando(['--controlla']);

        expect([esito.uscita, esito.errore, esito.file === generato]).toStrictEqual([0, '', true]);
        expect(esito.detto).toBe([
            `resources/js/zeiras/componenti.js: è quello che resources/zeiras/bundle.js genera (${(generato.match(/^export \{/gm) ?? []).length} nomi esportati)`,
            'resources/css/zeiras.css: è quello che resources/zeiras/bundle.css genera (senza gli stili di MentionField e di AddressField e di AssistantAvatar e di AssistantNav e di AssistantPanel e di AssistantSession e di DateField e di RichTextField e di Calendar e di AgendaGrid e di ReorderList e di AppointmentItem e di ColorPicker e di InlineEdit e di Combobox e di ColumnsMenu e di SavedViewsMenu e di ShareDialog e di TreeTable e di SectionNav e di Disclosure e di BotCheck e di SettingsLayout e di AssistantAsk e di RecurrenceField e di AddField e di StepNav e di DataTable e di Pager e di KanbanBoard e di StatCard e di StepList e di RadioGroup e di ToggleGroup e di SetupFlow e di SectionCard e di EmptyState e di Hero e di WorkflowBuilder e di LineChart e di SiteHeader e di ProjectFolder)',
            'resources/css/bundle.css: è quello che resources/zeiras/bundle.css genera (il bundle intero coi font del pacchetto, movimento.css, avanzamento.css e rimedi.css)',
            'resources/css/zeiras/MentionField.css: è quello che resources/zeiras/bundle.css genera (gli stili di MentionField)',
            'resources/css/zeiras/AddressField.css: è quello che resources/zeiras/bundle.css genera (gli stili di AddressField)',
            ...['AssistantAvatar', 'AssistantNav', 'AssistantPanel', 'AssistantSession', 'DateField', 'RichTextField', 'Calendar', 'AgendaGrid', 'ReorderList', 'AppointmentItem', 'ColorPicker', 'InlineEdit', 'Combobox', 'ColumnsMenu', 'SavedViewsMenu', 'ShareDialog', 'TreeTable', 'SectionNav', 'Disclosure', 'BotCheck', 'SettingsLayout', 'AssistantAsk', 'RecurrenceField', 'AddField', 'StepNav', 'DataTable', 'Pager', 'KanbanBoard', 'StatCard', 'StepList', 'RadioGroup', 'ToggleGroup', 'SetupFlow', 'SectionCard', 'EmptyState', 'Hero', 'WorkflowBuilder', 'LineChart', 'SiteHeader', 'ProjectFolder'].map((nome) => `resources/css/zeiras/${nome}.css: è quello che resources/zeiras/bundle.css genera (gli stili di ${nome})`),
            `resources/js/zeiras: ${MODULI.length} moduli, tutti quelli che resources/zeiras/bundle.js genera e nessun altro`,
            '',
        ].join('\n'));
    });

    it('`--controlla` col file ritoccato a mano: esce 1, dice che non è quello che il bundle genera, e non lo riscrive', () => {
        writeFileSync(nellaCopia(FILE_DEL_MODULO), RITOCCATO);
        const esito = comando(['--controlla']);

        expect([esito.uscita, esito.detto, esito.file === RITOCCATO]).toStrictEqual([1, '', true]);
        expect(esito.errore).toContain('resources/js/zeiras/componenti.js non è quello che resources/zeiras/bundle.js genera.');
    });

    it('`--controlla` senza il file: esce 1 e dice che il file non c\'è', () => {
        rmSync(nellaCopia(FILE_DEL_MODULO));
        const esito = spawnSync(execPath, [nellaCopia('scripts/componenti.mjs'), '--controlla'], { cwd: radice, encoding: 'utf8' });

        expect([esito.status, esito.stdout]).toStrictEqual([1, '']);
        expect(esito.stderr).toContain('non è quello che resources/zeiras/bundle.js genera (il file non c\'è).');
    });

    it('senza `--controlla` riscrive il file ritoccato: esce 0, e il file torna quello che il bundle genera', () => {
        writeFileSync(nellaCopia(FILE_DEL_MODULO), RITOCCATO);
        const esito = comando();

        expect([esito.uscita, esito.errore, esito.file === generato]).toStrictEqual([0, '', true]);
        expect(esito.detto).toMatch(scrittiTutti);
        expect(scrittiTutti.exec(esito.detto)?.[1]).toBe(String(MODULI.length));
    });

    it.each([FILE_A_PARTE, FILE_INTERNO])('`--controlla` col modulo %s ritoccato a mano, o senza: esce 1, dice quale file non è quello che il bundle genera, e non scrive niente; senza `--controlla` lo riscrive (sprint 71 · T1.3; voce 3511)', (percorso) => {
        const suo = moduli.get(percorso)!;
        writeFileSync(nellaCopia(percorso), `${suo}// ritoccato a mano\n`);
        const ritoccato = comando(['--controlla']);

        expect([ritoccato.uscita, ritoccato.detto, ritoccato.file === generato, readFileSync(nellaCopia(percorso), 'utf8') === `${suo}// ritoccato a mano\n`]).toStrictEqual([1, '', true, true]);
        expect(ritoccato.errore).toContain(`${percorso} non è quello che resources/zeiras/bundle.js genera.`);
        expect(ritoccato.errore).not.toContain('componenti.js non è');

        rmSync(nellaCopia(percorso));
        const senza = comando(['--controlla']);

        expect([senza.uscita, senza.detto]).toStrictEqual([1, '']);
        expect(senza.errore).toContain(`${percorso} non è quello che resources/zeiras/bundle.js genera (il file non c'è).`);
        expect(comando().uscita).toBe(0);
        expect(readFileSync(nellaCopia(percorso), 'utf8')).toBe(suo);
    });

    // Voce #3511 · AC 4: un modulo che il bundle non genera — scritto a mano, o rimasto da un bundle di prima — non passa il controllo.
    it.each(['resources/js/zeiras/Scritto.js', 'resources/js/zeiras/interni/rimasto.js'])('`--controlla` con un modulo in più, %s: esce 1 e lo nomina; senza `--controlla` lo toglie (voce 3511)', (percorso) => {
        writeFileSync(nellaCopia(percorso), "export const Scritto = 'a mano';\n");
        const inPiu = comando(['--controlla']);

        expect([inPiu.uscita, inPiu.detto]).toStrictEqual([1, '']);
        expect(inPiu.errore).toContain(`${percorso} non è un modulo che resources/zeiras/bundle.js genera: scritto a mano, o rimasto da un bundle di prima.`);

        const scritto = comando();

        expect([scritto.uscita, scritto.errore]).toStrictEqual([0, '']);
        expect(scritto.detto).toContain(`tolto ${percorso} (il bundle non lo genera più)`);
        expect(existsSync(nellaCopia(percorso))).toBe(false);
        expect(comando(['--controlla']).uscita).toBe(0);
    });

    // Lettura della PR #126 (rilievo 8): un bundle che `leggi` accetta e la divisione in moduli no.
    it.each([[['--controlla']], [[]]])('con un bundle che `leggi` accetta e che lo script non sa dividere in moduli (argomenti: %j) esce 1, dice che cosa non torna e non scrive nessun file (sprint 71 · T1.3; voce 3511)', (argomenti) => {
        writeFileSync(nellaCopia(FILE_DEL_BUNDLE), readFileSync(delRepo(FILE_DEL_BUNDLE), 'utf8').replace('\n  function Logo(', '\n  console.log(1);\n  function Logo('));
        writeFileSync(nellaCopia(FILE_DEL_MODULO), RITOCCATO);
        writeFileSync(nellaCopia(FILE_A_PARTE), `${generatoAParte}// ritoccato a mano\n`);
        const esito = comando(argomenti);

        expect([esito.uscita, esito.detto, esito.file === RITOCCATO, readFileSync(nellaCopia(FILE_A_PARTE), 'utf8') === `${generatoAParte}// ritoccato a mano\n`]).toStrictEqual([1, '', true, true]);
        expect(esito.errore).toMatch(/resources\/zeiras\/bundle\.js: forma inattesa del bundle: la riga \d+ \(«console\.log\(1\);»\) non dichiara un nome né dà una proprietà a un nome/);
        expect(esito.errore).toContain('Nessun file è stato scritto: né resources/js/zeiras/componenti.js né gli altri moduli di resources/js/zeiras: lo script va riallineato alla forma nuova del bundle.');
    });

    it.each(CSS_GENERATI)('`--controlla` con %s ritoccato a mano, o senza: esce 1 e dice che non è quello che bundle.css genera; senza `--controlla` lo riscrive (sprint 75 · T1.1)', (percorso) => {
        const generatoQui = cssGenerati[CSS_GENERATI.indexOf(percorso)]!;
        writeFileSync(nellaCopia(percorso), `${generatoQui}.zr-mention { color: var(--ink); }\n`);
        const ritoccato = comando(['--controlla']);

        expect([ritoccato.uscita, ritoccato.detto]).toStrictEqual([1, '']);
        expect(ritoccato.errore).toContain(`${percorso} non è quello che resources/zeiras/bundle.css genera.`);
        rmSync(nellaCopia(percorso));
        expect(comando(['--controlla']).errore).toContain(`${percorso} non è quello che resources/zeiras/bundle.css genera (il file non c'è).`);
        expect(comando().uscita).toBe(0);
        expect(readFileSync(nellaCopia(percorso), 'utf8')).toBe(generatoQui);
    });

    it('senza bundle.css esce 1, dice che non si legge e non scrive niente (sprint 75 · T1.1)', () => {
        rmSync(nellaCopia(FILE_DEL_CSS));
        writeFileSync(nellaCopia(FILE_A_PARTE), `${generatoAParte}// ritoccato a mano\n`);
        const esito = comando();

        expect(esito.uscita).toBe(1);
        expect(esito.errore).toContain('resources/zeiras/bundle.css: non si legge');
        expect(readFileSync(nellaCopia(FILE_A_PARTE), 'utf8')).toBe(`${generatoAParte}// ritoccato a mano\n`);
    });

    it.each([[['--controlla']], [[]]])('con un bundle di un\'altra forma (argomenti: %j) esce 1, dice che cosa non torna e non scrive niente', (argomenti) => {
        writeFileSync(nellaCopia(FILE_DEL_BUNDLE), readFileSync(delRepo(FILE_DEL_BUNDLE), 'utf8').replace('"format":4', '"format":5'));
        writeFileSync(nellaCopia(FILE_DEL_MODULO), RITOCCATO);
        const esito = comando(argomenti);

        expect([esito.uscita, esito.detto, esito.file === RITOCCATO]).toStrictEqual([1, '', true]);
        expect(esito.errore).toContain('resources/zeiras/bundle.js: forma inattesa del bundle: la riga 1 dichiara il formato 5, lo script conosce il 4');
        // Il rimedio di un bundle di un'altra forma è lo script (letture della PR #56, N7): resta detto qui, e solo qui.
        expect(esito.errore).toContain('resources/js/zeiras/componenti.js non è stato scritto: lo script va riallineato alla forma nuova del bundle.');
    });

    // Letture della PR #56, N7. Un bundle che manca non è un bundle di un'altra forma: il comando dice che il file non si legge
    // e perché, e non manda a riallineare lo script. Esce 1 e non scrive niente, come per ogni altro errore.
    it.each([[['--controlla']], [[]]])('senza il bundle (argomenti: %j) esce 1, dice che il bundle non si legge e perché, non scrive niente e non dice di riallineare lo script (sprint 26 · T2.5)', (argomenti) => {
        rmSync(nellaCopia(FILE_DEL_BUNDLE));
        writeFileSync(nellaCopia(FILE_DEL_MODULO), RITOCCATO);
        const esito = comando(argomenti);

        expect([esito.uscita, esito.detto, esito.file === RITOCCATO]).toStrictEqual([1, '', true]);
        expect(esito.errore).toContain('resources/zeiras/bundle.js: non si legge (ENOENT');
        expect(esito.errore).toContain('resources/js/zeiras/componenti.js non è stato scritto');
        expect(esito.errore).not.toContain('riallineato');
    });

    // Lettura della PR #59, R8. Nemmeno un bundle vuoto, o uno che si ferma a metà, è un bundle di un'altra forma: il file c'è
    // e si apre, ma il rimedio è quello di quando manca, rimetterlo al suo posto. Prima lo trovava `leggi`, «la riga 1 non è il
    // commento…», e il comando mandava a riallineare lo script. Ogni guasto è fatto dal bundle vero.
    const GUASTI: [string, (bundle: string) => string, string][] = [
        ['di 0 byte', () => '', 'è vuoto'],
        ['di soli a capo', () => '\n\n\n', 'è vuoto'],
        ['fermo ai primi 5 caratteri', (bundle) => bundle.slice(0, 5), 'si ferma a metà'],
        ['fermo ai primi 100 caratteri, dentro la riga 1', (bundle) => bundle.slice(0, 100), 'si ferma a metà'],
        ['fermo ai primi 60.000 caratteri', (bundle) => bundle.slice(0, 60_000), 'si ferma a metà'],
        ['fermo alle prime 800 righe', (bundle) => `${bundle.split('\n').slice(0, 800).join('\n')}\n`, 'si ferma a metà'],
    ];

    it.each(GUASTI.flatMap(([quale, guasta, perche]) => [['--controlla'], []].map((argomenti): [string, string[], string, (bundle: string) => string] => [quale, argomenti, perche, guasta])))(
        'con un bundle %s (argomenti: %j) esce 1 e dice che non si legge (%s), non scrive niente e non dice di riallineare lo script (sprint 27 · T5.3)',
        (_quale, argomenti, perche, guasta) => {
            const intero = readFileSync(delRepo(FILE_DEL_BUNDLE), 'utf8');
            const guastato = guasta(intero);
            writeFileSync(nellaCopia(FILE_DEL_BUNDLE), guastato);
            writeFileSync(nellaCopia(FILE_DEL_MODULO), RITOCCATO);
            const esito = comando(argomenti);

            // Un guasto rimasto uguale al bundle vero direbbe «sano» qui sotto.
            expect(guastato === intero).toBe(false);
            expect([esito.uscita, esito.detto, esito.file === RITOCCATO]).toStrictEqual([1, '', true]);
            expect(esito.errore).toContain(`resources/zeiras/bundle.js: non si legge (${perche}`);
            expect(esito.errore).toContain('resources/js/zeiras/componenti.js non è stato scritto');
            expect(esito.errore).not.toContain('riallineato');
        },
    );

    // Lettura della PR #60, R6. Un bundle intero con un'altra coda non «si ferma a metà»: la riga «})();» c'è. È un bundle di
    // un'altra forma: che cosa non torna lo dice `leggi`, e il rimedio è riallineare lo script, non rimettere al suo posto un
    // bundle che tornerebbe uguale. Lo stesso per un file di una riga col commento intero di un altro formato.
    const ALTRE_FORME: [string, (bundle: string) => string, string][] = [
        ['intero, senza l\'ultimo a capo', (bundle) => bundle.slice(0, -1), 'dopo la registrazione non c\'è la sola riga «})();»'],
        ['intero, con una riga in più in fondo', (bundle) => `${bundle}//# sourceMappingURL=bundle.js.map\n`, 'dopo la registrazione non c\'è la sola riga «})();»'],
        ['di una riga sola, col commento intero di un altro formato', () => '/* @ds-bundle: {"format":5,"namespace":"Zeiras"} */', 'la riga 1 dichiara il formato 5, lo script conosce il 4'],
    ];

    it.each(ALTRE_FORME.flatMap(([quale, cambia, cheCosa]) => [['--controlla'], []].map((argomenti): [string, string[], string, (bundle: string) => string] => [quale, argomenti, cheCosa, cambia])))(
        'con un bundle %s (argomenti: %j) esce 1 e dice che cosa non torna nella sua forma (%s), non che non si legge: rimesso al suo posto tornerebbe uguale; non scrive niente (sprint 27 · lettura della PR #60, R6)',
        (_quale, argomenti, cheCosa, cambia) => {
            const intero = readFileSync(delRepo(FILE_DEL_BUNDLE), 'utf8');
            const cambiato = cambia(intero);
            writeFileSync(nellaCopia(FILE_DEL_BUNDLE), cambiato);
            writeFileSync(nellaCopia(FILE_DEL_MODULO), RITOCCATO);
            const esito = comando(argomenti);

            expect(cambiato === intero).toBe(false);
            expect([esito.uscita, esito.detto, esito.file === RITOCCATO]).toStrictEqual([1, '', true]);
            expect(esito.errore).toContain(`resources/zeiras/bundle.js: forma inattesa del bundle: ${cheCosa}`);
            expect(esito.errore).toContain('lo script va riallineato alla forma nuova del bundle');
            expect(esito.errore).not.toContain('non si legge');
        },
    );

    it('lanciato da un collegamento simbolico alla cartella fa lo stesso lavoro: col file ritoccato `--controlla` esce 1', () => {
        const collegamento = join(radice, 'collegamento');
        rmSync(collegamento, { force: true });
        symlinkSync(copia, collegamento, 'dir');
        writeFileSync(nellaCopia(FILE_DEL_MODULO), RITOCCATO);

        expect(comando(['--controlla'], join(collegamento, 'scripts/componenti.mjs')).uscita).toBe(1);
        writeFileSync(nellaCopia(FILE_DEL_MODULO), generato);
        expect(comando(['--controlla'], join(collegamento, 'scripts/componenti.mjs')).uscita).toBe(0);
    });
});
