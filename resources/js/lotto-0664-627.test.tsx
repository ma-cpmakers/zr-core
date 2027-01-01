import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataTable } from './zeiras/componenti';

// Lotto 0664 del design system, richiesta 627 (voce 5681, giro di accessibilità di AI Board, Decisione di zr-pm del 25/12): con
// mobile="list" sotto i 720 px «Ordina per» c'è, come nelle schede (richiesta 163). Prima lo nascondeva una regola del CSS (richiesta
// 434). happy-dom non disegna: che a 390 px si veda, e sopra i 720 px no, lo provano le righe OL di uat-cornice.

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
    vi.restoreAllMocks();
});

type Riga = { id: number; nome: string; quando: number };
const righe: Riga[] = [{ id: 1, nome: 'Beta', quando: 2 }, { id: 2, nome: 'Alfa', quando: 1 }, { id: 3, nome: 'Gamma', quando: 3 }];
const colonne = (ordinabili = true) => [
    { key: 'nome', label: 'Nome', sortable: ordinabili },
    { key: 'quando', label: 'Quando', sortable: ordinabili },
    { key: 'azione', label: '', render: () => <a href="#">Apri</a> },
];
const scelta = () => contenitore.querySelector<HTMLSelectElement>('.zr-table-sortbar select');
const nomi = () => [...contenitore.querySelectorAll('tbody tr')].map((tr) => tr.querySelector('td')!.textContent);
const scegli = async (valore: string) => {
    const s = scelta()!;
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')!.set!.call(s, valore);
    await act(async () => { s.dispatchEvent(new Event('change', { bubbles: true })); });
};

describe('richiesta 627: DataTable mobile="list", «Ordina per» sopra l\'elenco', () => {
    for (const file of ['../css/zeiras/DataTable.css', '../css/bundle.css']) {
        it(`T1.1/T1.3 in ${file.slice(7)} nessuna regola nasconde «Ordina per» nell'elenco compatto`, () => {
            const css = readFileSync(resolve(__dirname, file), 'utf8');
            expect(css).not.toContain('is-mobile-list > .zr-table-sortbar');
        });
    }

    // dalla voce 0697 (lotto 0696) la regola sta nel CSS della DataTable, prima delle due che sotto i 720 px lo mostrano
    for (const file of ['../css/zeiras/DataTable.css', '../css/bundle.css']) {
        it(`T1.3 in ${file.slice(7)} sopra i 720 px «Ordina per» resta nascosto`, () => {
            expect(readFileSync(resolve(__dirname, file), 'utf8')).toContain('.zr-table-sortbar, .zr-table-selectall { display: none; }');
        });
    }

    it('T1.1/T1.4: c\'è, con un nome, e ogni colonna ordinabile crescente e decrescente; la colonna senza titolo no', async () => {
        await act(async () => radice.render(<DataTable columns={colonne()} rows={righe} mobile="list" />));
        const s = scelta()!;
        expect(s).not.toBeNull();
        expect(contenitore.querySelector(`label[for="${s.id}"]`)?.textContent).toBe('Ordina per');
        const valori = [...s.options].map((o) => o.value).filter(Boolean);
        expect(valori).toEqual(['nome:asc', 'nome:desc', 'quando:asc', 'quando:desc']);
    });

    it('T1.2: la scelta riordina l\'elenco e il valore è quello scelto', async () => {
        await act(async () => radice.render(<DataTable columns={colonne()} rows={righe} mobile="list" />));
        await scegli('quando:desc');
        expect(nomi()).toEqual(['Gamma', 'Beta', 'Alfa']);
        expect(scelta()!.value).toBe('quando:desc');
        await scegli('nome:asc');
        expect(nomi()).toEqual(['Alfa', 'Beta', 'Gamma']);
    });

    it('T1.2: con sort e onSort la scelta chiama onSort e il valore dice sort', async () => {
        const onSort = vi.fn();
        await act(async () => radice.render(<DataTable columns={colonne()} rows={righe} mobile="list" sort={{ key: 'quando', dir: 'asc' }} onSort={onSort} />));
        expect(scelta()!.value).toBe('quando:asc');
        await scegli('nome:desc');
        expect(onSort).toHaveBeenLastCalledWith({ key: 'nome', dir: 'desc' });
        expect(nomi()).toEqual(['Beta', 'Alfa', 'Gamma']);
    });

    it('T1.3: senza colonne ordinabili «Ordina per» non c\'è', async () => {
        await act(async () => radice.render(<DataTable columns={colonne(false).slice(0, 2)} rows={righe} mobile="list" />));
        expect(scelta()).toBeNull();
    });
});
