import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataTable } from './zeiras/componenti';

// Lotto 0664 del design system, richiesta 626 (voce 5680, giro di accessibilità di AI Board, Decisione di zr-pm del 25/12): una
// DataTable con le righe che si aprono ha un solo punto di Tab per riga anche quando il link sta in una cella che non è la prima.
// La richiesta 406 lo faceva solo col link nella prima cella. happy-dom non disegna: l'anello (T1.2) lo provano le righe FD di uat-cornice.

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

type Riga = { id: number; nome: string; cliente: string };
const righe: Riga[] = [{ id: 1, nome: 'Alfa', cliente: 'Rossi' }, { id: 2, nome: 'Beta', cliente: 'Bianchi' }];
const linkNellaSeconda = (list?: 'none') => [
    { key: 'nome', label: 'Nome' },
    { key: 'cliente', label: 'Cliente', list, render: (r: Riga) => <a href={`/clienti/${r.id}`}>{r.cliente}</a> },
];
const righeDelCorpo = () => [...contenitore.querySelectorAll<HTMLElement>('tbody tr.is-clickable')];

describe('richiesta 626: DataTable, il link in una cella qualunque è la sola fermata della riga', () => {
    it('T1.1: col link nella seconda cella la riga non è una fermata, il link sì', async () => {
        await act(async () => radice.render(<DataTable columns={linkNellaSeconda()} rows={righe} onRowClick={() => {}} />));
        expect(righeDelCorpo()).toHaveLength(2);
        righeDelCorpo().forEach((tr) => {
            expect(tr.hasAttribute('tabindex')).toBe(false);
            expect(tr.querySelector('a[href]')!.hasAttribute('tabindex')).toBe(false);
        });
    });

    // Richiesta 681 (lotto 0700, voce 5974): la colonna list: 'none' si nasconde solo sotto i 720 px. Sotto, un link solo lì lascia la
    // fermata alla riga; sopra si vede, e il link è la fermata. La finestra la dice matchMedia, qui finto.
    const finestra = (stretta: boolean) => vi.spyOn(window, 'matchMedia').mockImplementation((q: string) => ({
        matches: stretta && q.includes('max-width: 720px'), media: q, onchange: null,
        addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
    }) as MediaQueryList);

    it('T1.1: anche con mobile="list"; un link solo in una colonna fuori dall\'elenco (list: none) lascia la fermata alla riga sotto i 720 px', async () => {
        finestra(true);
        await act(async () => radice.render(<DataTable columns={linkNellaSeconda()} rows={righe} mobile="list" onRowClick={() => {}} />));
        righeDelCorpo().forEach((tr) => expect(tr.hasAttribute('tabindex')).toBe(false));
        await act(async () => radice.render(<DataTable columns={linkNellaSeconda('none')} rows={righe} mobile="list" onRowClick={() => {}} />));
        righeDelCorpo().forEach((tr) => expect(tr.getAttribute('tabindex')).toBe('0'));
    });

    it('681: sopra i 720 px la colonna list: none si vede, e il suo link è la sola fermata della riga', async () => {
        finestra(false);
        await act(async () => radice.render(<DataTable columns={linkNellaSeconda('none')} rows={righe} mobile="list" onRowClick={() => {}} />));
        righeDelCorpo().forEach((tr) => expect(tr.hasAttribute('tabindex')).toBe(false));
    });

    it('T1.1: il link che compare in un\'altra cella mentre la riga ha il fuoco prende il fuoco', async () => {
        let mostra: () => void = () => {};
        const Cella = ({ r }: { r: Riga }) => {
            const [pronto, setPronto] = useState(false);
            if (r.id === 1) mostra = () => setPronto(true);
            return pronto ? <a href={`/clienti/${r.id}`}>{r.cliente}</a> : <span>{r.cliente}</span>;
        };
        const colonne = [{ key: 'nome', label: 'Nome' }, { key: 'cliente', label: 'Cliente', render: (r: Riga) => <Cella r={r} /> }];
        await act(async () => radice.render(<DataTable columns={colonne} rows={righe} onRowClick={() => {}} />));
        const tr = righeDelCorpo()[0]!;
        expect(tr.getAttribute('tabindex')).toBe('0');
        tr.focus();
        await act(async () => mostra());
        await act(async () => {});
        expect(tr.hasAttribute('tabindex')).toBe(false);
        expect(document.activeElement).toBe(tr.querySelector('a[href]'));
        expect(righeDelCorpo()[1]!.getAttribute('tabindex')).toBe('0');
    });

    it('T1.3: senza link la riga resta la fermata e Invio la apre', async () => {
        const apri = vi.fn();
        await act(async () => radice.render(<DataTable columns={[{ key: 'nome', label: 'Nome' }, { key: 'cliente', label: 'Cliente' }]} rows={righe} onRowClick={apri} />));
        const tr = righeDelCorpo()[0]!;
        expect(tr.getAttribute('tabindex')).toBe('0');
        tr.focus();
        await act(async () => { tr.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); });
        expect(apri).toHaveBeenCalledWith(righe[0]);
    });

    it('T1.4: il clic fuori dal link apre la riga, quello sul link no', async () => {
        const apri = vi.fn();
        await act(async () => radice.render(<DataTable columns={linkNellaSeconda()} rows={righe} onRowClick={apri} />));
        const tr = righeDelCorpo()[1]!;
        await act(async () => { tr.querySelector('td.zr-td-first')!.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })); });
        expect(apri).toHaveBeenCalledWith(righe[1]);
        apri.mockClear();
        const link = tr.querySelector('a[href]')!;
        link.addEventListener('click', (e) => e.preventDefault());
        await act(async () => { link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })); });
        expect(apri).not.toHaveBeenCalled();
    });
});
