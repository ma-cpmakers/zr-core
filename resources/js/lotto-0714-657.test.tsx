import { act } from 'react';
import en from '../lingue/en.json';
import es from '../lingue/es.json';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DataTable, LabelsProvider, TreeTable } from './zeiras/componenti';

// Lotto 0714 del design system, richiesta 657 (rilievo di Copy su AI Board, zr-pm-ac): «Ordina per» diceva «Da quando, crescente».
// Ora il verso si dice col tipo del dato, coi testi della KanbanBoard: il tipo è `kind` della colonna o quello del suo filtro;
// senza tipo resta «crescente», per non dire «dalla A alla Z» di una colonna di numeri.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;

beforeEach(() => {
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
});

type Riga = { id: number; da: string; importo: number; nome: string; stato: string };
const righe: Riga[] = [{ id: 1, da: '2026-01-02', importo: 3, nome: 'Beta', stato: 'x' }, { id: 2, da: '2026-01-01', importo: 1, nome: 'Alfa', stato: 'y' }];
const colonne = [
    { key: 'da', label: 'Da quando', kind: 'date' as const },
    { key: 'importo', label: 'Importo', kind: 'number' as const },
    { key: 'nome', label: 'Nome', kind: 'text' as const },
    { key: 'pezzi', label: 'Pezzi' },
];
const voci = () => [...contenitore.querySelector<HTMLSelectElement>('.zr-table-sortbar select')!.options].filter((o) => o.value).map((o) => o.textContent);

describe('richiesta 657: il verso dell\'ordine col tipo del dato', () => {
    it('T1: in italiano, date, numeri e testi col loro verso; la colonna senza tipo resta «crescente»', async () => {
        await act(async () => radice.render(<DataTable columns={colonne} rows={righe} mobile="list" />));
        expect(voci()).toEqual([
            'Da quando, dalla data più vecchia', 'Da quando, dalla data più nuova',
            'Importo, dal valore più basso', 'Importo, dal valore più alto',
            'Nome, dalla A alla Z', 'Nome, dalla Z alla A',
            'Pezzi, crescente', 'Pezzi, decrescente',
        ]);
    });

    it('T2: in inglese e spagnolo i testi dei file delle lingue di zr-core, come gli altri della DataTable', async () => {
        await act(async () => radice.render(<LabelsProvider lang="en" texts={{ DataTable: en.DataTable }}><DataTable columns={colonne.slice(0, 3)} rows={righe} mobile="list" /></LabelsProvider>));
        expect(voci()).toEqual(['Da quando, oldest first', 'Da quando, newest first', 'Importo, lowest first', 'Importo, highest first', 'Nome, A to Z', 'Nome, Z to A']);
        await act(async () => radice.render(<LabelsProvider lang="es" texts={{ DataTable: es.DataTable }}><DataTable columns={colonne.slice(0, 1)} rows={righe} mobile="list" /></LabelsProvider>));
        expect(voci()).toEqual(['Da quando, de la fecha más antigua', 'Da quando, de la fecha más reciente']);
    });

    it('T3: i testi della pagina vincono', async () => {
        await act(async () => radice.render(<DataTable columns={colonne.slice(0, 1)} rows={righe} mobile="list" labels={{ sortOld: '{col}: prima', sortNew: '{col}: dopo' }} />));
        expect(voci()).toEqual(['Da quando: prima', 'Da quando: dopo']);
    });

    it('T4: il TreeTable dice il verso col tipo anche nell\'annuncio del clic sull\'intestazione', async () => {
        const albero = [{ id: 1, da: '2026-01-02' }, { id: 2, da: '2026-01-01' }];
        await act(async () => radice.render(<TreeTable columns={[{ key: 'da', label: 'Da quando', kind: 'date', sortable: true }]} rows={albero} />));
        await act(async () => contenitore.querySelector<HTMLButtonElement>('.zr-th-sort')!.click());
        expect(contenitore.textContent).toContain('Da quando, dalla data più nuova');
    });

    it('T5: senza kind conta il tipo del filtro (date, number, text); il filtro a valori resta «decrescente»', async () => {
        const albero = [{ id: 1, a: 'x', b: 2 }, { id: 2, a: 'y', b: 1 }];
        const clic = async (i: number) => act(async () => { contenitore.querySelectorAll<HTMLButtonElement>('.zr-th-sort')[i]!.click(); await new Promise((r) => setTimeout(r, 200)); });
        for (const [tipo, atteso] of [['date', 'A, dalla data più nuova'], ['number', 'A, dal valore più alto'], ['text', 'A, dalla Z alla A'], ['values', 'A, decrescente']] as const) {
            await act(async () => radice.render(<TreeTable key={tipo} columns={[{ key: 'a', label: 'A', sortable: true, filter: { type: tipo } }]} rows={albero} />));
            await clic(0);
            expect(contenitore.textContent).toContain(atteso);
        }
    });
});
