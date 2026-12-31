import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DataTable } from './zeiras/componenti';

// Lotto 0700 del design system, richiesta 680 (zr-board, voce del vuoto filtrato): con un filtro per colonna attivo e nessuna
// riga la DataTable mostra `emptyFiltered`, il vuoto della lista filtrata che scrive il modulo; senza, il generico. La 681 sta in
// lotto-0664-626.test.tsx, la 649 (aree al tocco) nelle righe di uat-cornice: happy-dom non disegna.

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

type Riga = { id: number; stato: string };
const colonne = [{ key: 'stato', label: 'Stato', filter: { type: 'values' as const, values: ['Aperta', 'Chiusa'] } }];
const vuoto = <p id="vuoto">Nessuna carta</p>;
const filtrato = <p id="filtrato">Nessuna carta con questi filtri</p>;

describe('richiesta 680: DataTable emptyFiltered', () => {
    it('filtrata per colonna e senza righe: il vuoto della lista filtrata, non quello generico né `empty`', async () => {
        await act(async () => radice.render(<DataTable<Riga> columns={colonne} rows={[]} filters={{ stato: { values: ['Chiusa'] } }} onFilter={() => {}} empty={vuoto} emptyFiltered={filtrato} />));
        expect(contenitore.querySelector('#filtrato')).not.toBeNull();
        expect(contenitore.querySelector('#vuoto')).toBeNull();
    });

    it('senza filtri: `empty`', async () => {
        await act(async () => radice.render(<DataTable<Riga> columns={colonne} rows={[]} filters={{}} onFilter={() => {}} empty={vuoto} emptyFiltered={filtrato} />));
        expect(contenitore.querySelector('#vuoto')).not.toBeNull();
        expect(contenitore.querySelector('#filtrato')).toBeNull();
    });

    it('filtrata senza `emptyFiltered`: il generico, non `empty`', async () => {
        await act(async () => radice.render(<DataTable<Riga> columns={colonne} rows={[]} filters={{ stato: { values: ['Chiusa'] } }} onFilter={() => {}} empty={vuoto} />));
        expect(contenitore.querySelector('#vuoto')).toBeNull();
        expect(contenitore.querySelector('tbody')!.textContent).not.toBe('');
    });
});
