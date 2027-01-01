import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DataTable } from './zeiras/componenti';

// Lotto 0701 del design system, richiesta 662 (zr-aiboard, voce 6105): una lista letta in parte e paginata in memoria. La
// DataTable con `totalAtLeast` e senza `onPage` sfoglia le righe che ha e il piè dice «di 500+», senza il numero dell'ultima
// pagina; un filtro della tabella lo toglie (il numero è delle righe filtrate), i filtri della pagina no; dal server resta
// com'era: col `total` vale il total.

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
const righe = (n: number): Riga[] => Array.from({ length: n }, (_, i) => ({ id: i + 1, stato: i % 2 ? 'Chiusa' : 'Aperta' }));

const intervallo = () => contenitore.querySelector('.zr-pager-range [aria-hidden="true"]')?.textContent;
const detto = () => contenitore.querySelector('.zr-pager-range .zr-visually-hidden')?.textContent;

describe('richiesta 662: DataTable totalAtLeast in memoria', () => {
    it('A · 30 righe in memoria e almeno 500: «1–25 di 500+», detto «almeno», «Pagina 1» senza «di»', async () => {
        await act(async () => radice.render(<DataTable<Riga> columns={colonne} rows={righe(30)} totalAtLeast={500} />));
        expect(intervallo()).toBe('1–25 di 500+');
        expect(detto()).toBe('Da 1 a 25, almeno 500 in tutto');
        expect(contenitore.querySelector('.zr-pager-of')?.textContent).toBe('Pagina 1');
    });

    it('A · 10 righe e almeno 500: il piè c’è lo stesso, «1–10 di 500+» (prima niente piè sotto le 25)', async () => {
        await act(async () => radice.render(<DataTable<Riga> columns={colonne} rows={righe(10)} totalAtLeast={500} />));
        expect(intervallo()).toBe('1–10 di 500+');
    });

    it('A · i filtri della pagina (`filters` dato) tengono il «+»: le righe le sceglie la pagina', async () => {
        await act(async () => radice.render(<DataTable<Riga> columns={colonne} rows={righe(30)} totalAtLeast={500} filters={{ stato: { values: ['Aperta'] } }} onFilter={() => {}} />));
        expect(intervallo()).toBe('1–25 di 500+');
    });

    it('G · un filtro della tabella attivo lo toglie: il numero è delle righe filtrate', async () => {
        await act(async () => radice.render(<DataTable<Riga> columns={colonne} rows={righe(60)} totalAtLeast={500} defaultFilters={{ stato: { values: ['Aperta'] } }} />));
        expect(intervallo()).toBe('1–25 di 30');
    });

    it('I · dal server col `total`: vale il total, come prima', async () => {
        await act(async () => radice.render(<DataTable<Riga> columns={colonne} rows={righe(25)} page={1} onPage={() => {}} total={1000} totalAtLeast={5000} />));
        expect(intervallo()).toBe('1–25 di 1.000');
    });

    it('I · dal server senza `total`: oltre il tetto, come prima', async () => {
        await act(async () => radice.render(<DataTable<Riga> columns={colonne} rows={righe(25)} page={1} onPage={() => {}} totalAtLeast={20000} />));
        expect(intervallo()).toBe('1–25 di 10.000+');
    });
});
