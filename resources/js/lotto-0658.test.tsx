// Lotto 0658 (voce 5474, richiesta 613): nelle schede della DataTable una cella vuota non si mostra, e con lei la sua etichetta.
// La DataTable segna `data-empty` ogni cella senza niente dentro, in ogni modo, e lo toglie quando si riempie; le schede (dentro
// @media (max-width: 720px) e @container zr-table-fit) nascondono solo le celle segnate. La TreeTable non le segna: le sue celle
// sono fermate della griglia e restano tutte. Le misure vere a 320, 390, 720 e 1280 px le prova il banco del lotto
// (~/.local/share/zr-core/revisioni/banco-0658).
import { readFileSync } from 'node:fs';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, onTestFinished } from 'vitest';
import { DataTable, TreeTable } from './zeiras/componenti';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const REGOLA = '.zr-table > tbody > tr > td:not([colspan])[data-empty]:not(.zr-td-check + td):not(#_) { display: none; }';
const FINESTRA = '@media (max-width: 720px)';
const TRATTINO = '.zr-table > tbody > tr > td.zr-td-check + td:not([colspan])[data-empty]::after { content: "—" / ""; color: var(--ink-muted); }';
/** Nasconde la regola questa cella? Si legge dal testo della regola (che il CSS porta, lo prova il caso dei blocchi): jsdom non sa un
 * :not() con un combinatore dentro, quindi la cella deve prendere la parte di prima e non l'eccezione. */
const [, BASE, ECCEZIONE] = /^(.*?):not\((\.zr-td-check \+ td)\):not\(#_\)/.exec(REGOLA)!;
const nascosta = (td: Element) => td.matches(BASE!) && !td.matches(ECCEZIONE!);
const RIQUADRO = '@container zr-table-fit (max-width: 239.9px)';

/** Per ogni volta che la regola compare, l'intestazione del blocco che la contiene ('' fuori da ogni blocco). */
const blocchi = (file: string, regola = REGOLA): string[] => {
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const pila: string[] = [];
    const trovati: string[] = [];
    let inizio = 0;
    for (let i = 0; i < css.length; i++) {
        if (css.startsWith(regola, i)) trovati.push(pila.at(-1) ?? '');
        if (css[i] === '{') { pila.push(css.slice(inizio, i).trim()); inizio = i + 1; }
        else if (css[i] === '}') { pila.pop(); inizio = i + 1; }
        else if (css[i] === ';') inizio = i + 1;
    }
    return trovati;
};

type Modo = 'list' | 'cards' | undefined;

const colonne = [
    { key: 'nome', label: 'Nome' },
    { key: 'sede', label: 'Sede' },
    { key: 'vuoto', label: 'Vuoto', render: () => <span /> },
    { key: 'spazi', label: 'Spazi', render: () => <span>{'  '}</span> },
    { key: 'segno', label: 'Segno', render: () => <svg aria-hidden="true" /> },
];

function montaTabella(sede: string, mobile: Modo, selezione = false, nome = 'UAT Rossi') {
    const contenitore = document.body.appendChild(document.createElement('div'));
    const radice = createRoot(contenitore);
    const disegna = (s: string, m: Modo) => <DataTable columns={colonne} rows={[{ id: 1, nome, sede: s }]} mobile={m} selectable={selezione} />;
    act(() => radice.render(disegna(sede, mobile)));
    onTestFinished(() => { act(() => radice.unmount()); contenitore.remove(); });

    return {
        cella: (n: number) => contenitore.querySelectorAll('tbody > tr > td:not(.zr-td-check)')[n]!,
        rifai: (s: string, m: Modo) => act(() => radice.render(disegna(s, m))),
    };
}

function monta(elemento: ReactElement): HTMLElement {
    const contenitore = document.body.appendChild(document.createElement('div'));
    const radice = createRoot(contenitore);
    act(() => radice.render(elemento));
    onTestFinished(() => { act(() => radice.unmount()); contenitore.remove(); });

    return contenitore;
}

const segnate = (t: ReturnType<typeof montaTabella>) => [0, 1, 2, 3, 4].map((n) => t.cella(n).hasAttribute('data-empty'));

describe('voce 5474: la cella vuota nelle schede della DataTable', () => {
    for (const modo of [undefined, 'cards', 'list'] as const) {
        it(`T1.1 e T1.3 con mobile=${modo ?? 'predefinito'} è segnata la cella vuota, quella con un elemento vuoto e quella con soli spazi`, () => {
            // deve fallire se: con `Sede` vuota (o resa con un elemento vuoto) si legge «Sede» e sotto niente
            expect(segnate(montaTabella('', modo))).toStrictEqual([false, true, true, true, false]);
        });
    }

    it('T1.1 la cella che si riempie torna visibile, anche quando cambia il modo', async () => {
        const tabella = montaTabella('', 'list');
        expect(tabella.cella(1).hasAttribute('data-empty')).toBe(true);
        tabella.rifai('Milano', undefined);
        await act(async () => { await Promise.resolve(); });
        expect(tabella.cella(1).hasAttribute('data-empty')).toBe(false);
        tabella.rifai('', 'cards');
        await act(async () => { await Promise.resolve(); });
        expect(tabella.cella(1).hasAttribute('data-empty')).toBe(true);
    });

    it('T1.1 la cella vuota accanto alla casella resta, per il rientro col dito, e mostra «—» al posto del niente', () => {
        // deve fallire se: con la prima colonna vuota e la casella si legge «Nome» e sotto niente
        const tabella = montaTabella('', 'cards', true, '');
        const accanto = tabella.cella(0);
        expect(accanto.matches('.zr-td-check + td')).toBe(true);
        expect(accanto.hasAttribute('data-empty')).toBe(true);
        expect(nascosta(accanto)).toBe(false);
        expect(nascosta(tabella.cella(1))).toBe(true);
        for (const file of ['resources/css/bundle.css', 'resources/zeiras/bundle.css']) expect(blocchi(file, TRATTINO), file).toStrictEqual([FINESTRA, RIQUADRO]);
        expect(blocchi('resources/css/zeiras.css', TRATTINO)).toStrictEqual([FINESTRA]);
        expect(blocchi('resources/css/zeiras/DataTable.css', TRATTINO)).toStrictEqual([RIQUADRO]);
    });

    it('T1.1 un link, un nome o un title senza testo fanno la cella piena: si vede, con la sua etichetta', () => {
        const contenitore = monta(<DataTable columns={[
            { key: 'nome', label: 'Nome' },
            { key: 'link', label: 'Link', render: () => <a href="/scheda/1" className="icona" /> },
            { key: 'nominata', label: 'Stato', render: () => <span aria-label="Attivo" /> },
            { key: 'colore', label: 'Colore', render: () => <span title="Rosso" className="pallino" /> },
        ]} rows={[{ id: 1, nome: 'UAT Rossi' }]} />);
        const celle = [...contenitore.querySelectorAll('tbody > tr > td')];
        expect(celle.map((td) => td.hasAttribute('data-empty'))).toStrictEqual([false, false, false, false]);
    });

    it('la TreeTable non segna le sue celle: sono fermate della griglia, e una vuota resta raggiungibile', () => {
        const albero = monta(<TreeTable label="Piano" columns={[{ key: 'nome', label: 'Nome' }, { key: 'stato', label: 'Stato' }]} rows={[{ id: 1, nome: 'Fase 1', stato: '' }]} />);
        expect(albero.querySelectorAll('td').length).toBeGreaterThan(1);
        expect(albero.querySelectorAll('td[data-empty]').length).toBe(0);
    });

    it('T1.1 e T1.3 la regola sta nelle schede da finestra e in quelle da riquadro, nei CSS che si installano', () => {
        for (const file of ['resources/css/bundle.css', 'resources/zeiras/bundle.css']) expect(blocchi(file), file).toStrictEqual([FINESTRA, RIQUADRO]);
        // Divisi: le schede da finestra nel CSS di tutti, quelle da riquadro nel CSS della DataTable.
        expect(blocchi('resources/css/zeiras.css')).toStrictEqual([FINESTRA]);
        expect(blocchi('resources/css/zeiras/DataTable.css')).toStrictEqual([RIQUADRO]);
    });

    it('T1.2 nessuna regola nasconde una cella solo perché :empty: la tabella larga e la TreeTable restano come sono', () => {
        for (const file of ['resources/css/bundle.css', 'resources/css/zeiras.css', 'resources/css/zeiras/DataTable.css']) {
            expect(readFileSync(file, 'utf8'), file).not.toMatch(/td:not\(\[colspan\]\):is\(:empty/);
        }
    });
});
