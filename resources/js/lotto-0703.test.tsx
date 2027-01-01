import { act, createElement as h } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import inglese from '../lingue/en.json';
import spagnolo from '../lingue/es.json';
import { LabelsProvider, TreeTable } from './zeiras/componenti';

// Lotto 0703 del design system, richiesta 651 (voce #6013): il `TreeTable` si ordina e si filtra per colonna come la
// `DataTable`, l'ordine sta dentro ogni ramo (i figli sotto il padre) e un ramo resta se lui o un discendente passa il
// filtro; con un ordine o un filtro attivo gli spostamenti sono spenti e dicono `moveOff`, in italiano, inglese e spagnolo.
// Senza le prop nuove la tabella non cambia. Deve fallire se le copie derivate restano quelle del tag di prima.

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
    document.body.innerHTML = '';
});

type Riga = { id: number; nome: string; n: number | null; parentId?: number };
const righe: Riga[] = [
    { id: 1, nome: 'Beta', n: 3 },
    { id: 2, nome: 'Alfa', n: 1, parentId: 1 },
    { id: 3, nome: 'Gamma', n: 2, parentId: 1 },
    { id: 4, nome: 'Delta', n: null },
    { id: 5, nome: 'Zeta', n: 5, parentId: 4 },
];
const colonne = [
    { key: 'nome', label: 'Nome', sortable: true, filter: { type: 'text' as const } },
    { key: 'n', label: 'N', sortable: true },
];

function disegna(props: Record<string, unknown>, lingua = 'it') {
    const testi = lingua === 'en' ? inglese : lingua === 'es' ? spagnolo : null;
    const albero = h(TreeTable<Riga>, { label: 'Piano', rows: righe, columns: colonne, ...props });
    act(() => {
        radice.render(testi ? h(LabelsProvider, { lang: lingua, texts: { DataTable: testi.DataTable, TreeTable: testi.TreeTable } }, albero) : albero);
    });
}
const nomi = () => [...contenitore.querySelectorAll('tbody tr')].map((r) => `${r.getAttribute('aria-level')}${(r.querySelector('td, th')?.textContent ?? '').trim()}`).join(' ');
const ordina = (i: number) => act(() => contenitore.querySelectorAll<HTMLButtonElement>('thead .zr-th-sort')[i].click());

describe('lotto 0703 del design system (richiesta 651): TreeTable ordinabile e filtrabile', () => {
    it('A · dall\'intestazione: decrescente, crescente, nessun ordine; l\'ordine sta dentro ogni ramo e lo dice aria-sort', () => {
        const onSort = vi.fn();
        disegna({ onSort });
        const prima = nomi();
        ordina(0);
        expect(nomi()).toBe('1Delta 2Zeta 1Beta 2Gamma 2Alfa');
        expect(contenitore.querySelector('thead th[aria-sort]')?.getAttribute('aria-sort')).toBe('descending');
        ordina(0);
        expect(nomi()).toBe('1Beta 2Alfa 2Gamma 1Delta 2Zeta');
        ordina(0);
        expect(nomi()).toBe(prima);
        expect(onSort.mock.calls.map((c) => c[0])).toStrictEqual([{ key: 'nome', dir: 'desc' }, { key: 'nome', dir: 'asc' }, null]);
    });

    it('A · un valore vuoto sta in fondo nei due versi', () => {
        disegna({ defaultSort: { key: 'n', dir: 'asc' } });
        expect(nomi().startsWith('1Beta')).toBe(true);
        disegna({ defaultSort: { key: 'n', dir: 'desc' } });
        expect(nomi().startsWith('1Beta')).toBe(true);
    });

    it('B · il filtro tiene il ramo che ha un discendente che passa, aperto; con filters della pagina non filtra da sé', () => {
        disegna({ defaultFilters: { nome: { text: 'alf' } } });
        expect(nomi()).toBe('1Beta 2Alfa');
        act(() => radice.unmount());
        radice = createRoot(contenitore);
        const onFilter = vi.fn();
        disegna({ filters: { nome: { text: 'alf' } }, onFilter });
        expect(nomi()).toBe('1Beta 2Alfa 2Gamma 1Delta 2Zeta');
    });

    it('C · con un ordine attivo gli spostamenti sono spenti e dicono moveOff, nelle tre lingue', () => {
        for (const [lingua, testo] of [['it', 'Togli l\'ordine e i filtri per spostare la riga.'], ['en', inglese.TreeTable.moveOff], ['es', spagnolo.TreeTable.moveOff]] as const) {
            act(() => radice.unmount());
            document.body.innerHTML = '';
            contenitore = document.body.appendChild(document.createElement('div'));
            radice = createRoot(contenitore);
            disegna({ defaultSort: { key: 'nome', dir: 'asc' }, onMove: () => undefined }, lingua);
            act(() => contenitore.querySelector<HTMLElement>('.zr-tt-handle')!.click());
            const voci = [...document.querySelectorAll('[role=menuitem]')];
            expect(voci.length).toBeGreaterThan(0);
            expect(voci.every((v) => v.getAttribute('aria-disabled') === 'true' || (v as HTMLButtonElement).disabled)).toBe(true);
            expect(document.body.textContent).toContain(testo);
        }
        expect(inglese.TreeTable.moveOff).toBe('Remove the sort and filters to move the row.');
        expect(spagnolo.TreeTable.moveOff).toBe('Quita el orden y los filtros para mover la fila.');
    });

    it('D · senza sortable né filter l\'intestazione non ha comandi e l\'ordine è quello dei dati', () => {
        disegna({ columns: [{ key: 'nome', label: 'Nome' }, { key: 'n', label: 'N' }] });
        expect(contenitore.querySelectorAll('thead button')).toHaveLength(0);
        expect(nomi()).toBe('1Beta 2Alfa 2Gamma 1Delta 2Zeta');
    });
});
