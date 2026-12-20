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

function montaTabella(sede: string, mobile: Modo, selezione = false) {
    const contenitore = document.body.appendChild(document.createElement('div'));
    const radice = createRoot(contenitore);
    const disegna = (s: string, m: Modo) => <DataTable columns={colonne} rows={[{ id: 1, nome: 'UAT Rossi', sede: s }]} mobile={m} selectable={selezione} />;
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

    it('la cella accanto alla casella non si nasconde: il rientro col dito resta su quella che c’è', () => {
        expect(REGOLA).toContain(':not(.zr-td-check + td)');
        const tabella = montaTabella('', 'cards', true);
        expect(tabella.cella(1).hasAttribute('data-empty')).toBe(true);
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
