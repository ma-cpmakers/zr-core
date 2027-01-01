import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DealPipeline, KanbanBoard, LabelsProvider } from './zeiras/componenti';

// Lotto 0704 del design system, richiesta 651 (voce #6013): le lavagne si ordinano («Ordina», con «A mano» in cima) e si
// filtrano («Filtra» col pannello dei campi, che in zr-core arriva a richiesta come l'imbuto della DataTable: prima c'è il
// pulsante, e un clic dato prima che arrivi il pezzo apre il pannello quando arriva). Con un filtro «{n} di {total} {list}»,
// «1 di 2» nella lista e «Nessun risultato» nella lista vuota. Deve fallire se le copie derivate restano quelle del tag di prima.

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

const monta = (cosa: ReactNode) => act(() => radice.render(cosa));
const liste = [
    { id: 'a', title: 'Da fare', cards: [{ id: '1', title: 'Beta' }, { id: '2', title: 'Alfa' }] },
    { id: 'b', title: 'Fatto', cards: [{ id: '3', title: 'Gamma' }] },
];
const sorts = [{ key: 'title', label: 'Titolo', kind: 'text' as const }];
const campi = [{ key: 'title', label: 'Titolo', filter: { type: 'text' as const } }];
const titoli = () => [...contenitore.querySelectorAll('.zr-card-title')].map((t) => t.textContent).join(' ');

describe('lotto 0704 del design system (richiesta 651): lavagne ordinabili e filtrabili', () => {
    it('il pannello del filtro arriva a richiesta: un clic su «Filtra» prima del pezzo lo apre quando arriva', async () => {
        monta(<KanbanBoard title="Lancio" lists={liste} filterFields={campi} listName="schede" />);
        const attesa = contenitore.querySelector<HTMLButtonElement>('.zr-board-filter');
        expect(attesa?.getAttribute('aria-expanded')).toBe('false');
        attesa?.click();
        await vi.waitFor(() => expect(contenitore.querySelector('.zr-board-filter')?.getAttribute('aria-expanded')).toBe('true'));
    });

    it('«Ordina» col suo menu, «A mano» in cima; un ordine vale per tutte le liste e si dice sul pulsante', () => {
        const onSort = vi.fn();
        monta(<KanbanBoard title="Lancio" lists={liste} sorts={sorts} onSort={onSort} />);
        expect(titoli()).toBe('Beta Alfa Gamma');
        const ordina = contenitore.querySelector<HTMLButtonElement>('.zr-board-sort')!;
        expect(ordina.textContent).toBe('Ordina');
        act(() => ordina.click());
        const voci = [...document.querySelectorAll('[role="menuitemradio"], [role="menuitemcheckbox"], [role="menuitem"]')];
        expect(voci.map((v) => v.textContent?.trim())).toStrictEqual(['A mano', 'Titolo, dalla A alla Z', 'Titolo, dalla Z alla A']);
        act(() => (voci[1] as HTMLElement).click());
        expect(titoli()).toBe('Alfa Beta Gamma');
        expect(contenitore.querySelector('.zr-board-sort')?.textContent).toBe('Ordine: Titolo, dalla A alla Z');
        expect(onSort).toHaveBeenCalledWith({ key: 'title', dir: 'asc' });
    });

    it('con un filtro: «1 di 3 schede», «1 di 2» nella lista e «Nessun risultato» in quella vuota', () => {
        monta(<KanbanBoard title="Lancio" lists={liste} filterFields={campi} defaultFilters={{ title: { text: 'alf' } }} listName="schede" />);
        expect(titoli()).toBe('Alfa');
        expect(contenitore.querySelector('.zr-board-shown')?.textContent).toBe('1 di 3 schede');
        const colonne = [...contenitore.querySelectorAll('.zr-col')];
        expect(colonne[0].textContent).toContain('1 di 2');
        expect(colonne[1].querySelector('.zr-list-empty')?.textContent).toBe('Nessun risultato');
    });

    it('in inglese i testi dell\'ordine e del filtro sono quelli del design system', () => {
        monta(<LabelsProvider lang="en"><KanbanBoard title="Launch" lists={liste} sorts={sorts} filterFields={campi} defaultFilters={{ title: { text: 'alf' } }} listName="cards" /></LabelsProvider>);
        expect(contenitore.querySelector('.zr-board-sort')?.textContent).toBe('Sort');
        expect(contenitore.querySelector('.zr-board-shown')?.textContent).toBe('1 of 3 cards');
    });

    it('DealPipeline: l\'ordine iniziale in cima al menu e le trattative ordinate nella fase', () => {
        const fasi = [{ id: 's1', title: 'Nuove', deals: [
            { id: 'd1', title: 'Piccola', company: 'Acme', amount: 100 },
            { id: 'd2', title: 'Grande', company: 'Beta', amount: 900 },
        ] }];
        monta(<DealPipeline stages={fasi} sorts={[{ key: 'amount', label: 'Valore', kind: 'number' }]} defaultSort={{ key: 'amount', dir: 'desc' }} />);
        expect(contenitore.textContent?.indexOf('Grande')).toBeLessThan(contenitore.textContent?.indexOf('Piccola') ?? 0);
        act(() => contenitore.querySelector<HTMLButtonElement>('.zr-board-sort')!.click());
        expect(document.querySelector('[role^="menuitem"]')?.textContent?.trim()).toBe('Ordine iniziale');
    });
});
