import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataTable } from './zeiras/componenti';

// Richieste 659 e 661 del design system (zr-pm-ac 30/12): ordinando, le righe senza valore stanno in fondo nei due versi
// (lo zero è un valore); isRowSelectable toglie la casella dalle righe che non si scelgono e «Seleziona tutti» le salta.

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

type Riga = { id: number; nome: string; importo: number | null; pagata?: boolean };
const righe: Riga[] = [
    { id: 1, nome: 'Uno', importo: 30 },
    { id: 2, nome: 'Due', importo: null },
    { id: 3, nome: 'Tre', importo: 0 },
    { id: 4, nome: 'Quattro', importo: 10, pagata: true },
];
const colonne = [
    { key: 'nome', label: 'Nome' },
    { key: 'importo', label: 'Importo' },
];

function nomi(): string[] {
    return Array.from(contenitore.querySelectorAll('tbody tr')).map((tr) => (tr.querySelectorAll('td')[0]?.textContent ?? ''));
}

describe('DataTable, i vuoti in fondo (richiesta 659)', () => {
    it('crescente: lo zero è il primo valore, il vuoto in fondo', () => {
        act(() => radice.render(<DataTable columns={colonne} rows={righe} defaultSort={{ key: 'importo', dir: 'asc' }} />));
        expect(nomi()).toEqual(['Tre', 'Quattro', 'Uno', 'Due']);
    });

    it('decrescente: il vuoto resta in fondo', () => {
        act(() => radice.render(<DataTable columns={colonne} rows={righe} defaultSort={{ key: 'importo', dir: 'desc' }} />));
        expect(nomi()).toEqual(['Uno', 'Quattro', 'Tre', 'Due']);
    });
});

describe('DataTable isRowSelectable (richiesta 661)', () => {
    function caselleDiRiga(): NodeListOf<HTMLInputElement> {
        return contenitore.querySelectorAll('tbody td.zr-td-check input[type="checkbox"]');
    }
    function testa(): HTMLInputElement {
        return contenitore.querySelector('thead th.zr-td-check input[type="checkbox"]') as HTMLInputElement;
    }

    it('la riga che non si sceglie non ha la casella, la cella resta', () => {
        act(() => radice.render(<DataTable selectable columns={colonne} rows={righe} isRowSelectable={(r: Riga) => !r.pagata} />));
        expect(caselleDiRiga()).toHaveLength(3);
        expect(contenitore.querySelectorAll('tbody td.zr-td-check')).toHaveLength(4);
    });

    it('«Seleziona tutti» sceglie solo le sceglibili ed è pieno con quelle', () => {
        const onSelect = vi.fn();
        act(() => radice.render(<DataTable selectable columns={colonne} rows={righe} isRowSelectable={(r: Riga) => !r.pagata} onSelect={onSelect} />));
        act(() => testa().click());
        expect(onSelect.mock.calls[0][0]).toEqual([1, 2, 3]);
        expect(testa().checked).toBe(true);
        expect(testa().indeterminate).toBe(false);
    });

    it('senza righe sceglibili «Seleziona tutti» è spento', () => {
        act(() => radice.render(<DataTable selectable columns={colonne} rows={righe} isRowSelectable={() => false} />));
        expect(caselleDiRiga()).toHaveLength(0);
        expect(testa().disabled).toBe(true);
    });

    it('senza isRowSelectable si scelgono tutte, come prima', () => {
        act(() => radice.render(<DataTable selectable columns={colonne} rows={righe} />));
        expect(caselleDiRiga()).toHaveLength(4);
        expect(testa().disabled).toBe(false);
    });
});
