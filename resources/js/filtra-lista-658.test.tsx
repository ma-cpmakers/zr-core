import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FilterBar } from './zeiras/componenti';

// Richiesta 658 del design system (zr-pm-ac 30/12, da UX): con due liste nella stessa pagina «Filtra» e il suo pannello
// hanno nel nome quello della lista (listName); il testo che si vede non cambia, e senza listName niente cambia.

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

function pulsante(): HTMLButtonElement {
    return contenitore.querySelector('.zr-filter-toggle') as HTMLButtonElement;
}

describe('FilterBar listName (richiesta 658)', () => {
    it('il nome di «Filtra» dice la lista, il testo che si vede no', () => {
        act(() => radice.render(<FilterBar activeFilters={[]} listName="Da incassare" labels={{ filter: 'Filtra e ordina' }} />));
        expect(pulsante().getAttribute('aria-label')).toBe('Filtra e ordina: Da incassare');
        expect(pulsante().textContent).toContain('Filtra e ordina');
        expect(pulsante().textContent).not.toContain('Da incassare');
    });

    it('coi filtri attivi il numero viene dopo la lista', () => {
        const f = [{ id: 1, label: 'Scaduti', onRemove: () => {} }, { id: 2, label: 'Euro', onRemove: () => {} }];
        act(() => radice.render(<FilterBar activeFilters={f} listName="Da incassare" />));
        expect(pulsante().getAttribute('aria-label')).toBe('Filtra: Da incassare, 2 attivi');
    });

    it('il pannello aperto ha la lista nel nome', () => {
        act(() => radice.render(<FilterBar activeFilters={[]} listName="Da pagare" />));
        act(() => pulsante().click());
        expect(contenitore.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe('Filtri: Da pagare');
    });

    it('senza listName come prima', () => {
        act(() => radice.render(<FilterBar activeFilters={[]} />));
        expect(pulsante().hasAttribute('aria-label')).toBe(false);
        act(() => pulsante().click());
        expect(contenitore.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe('Filtri');
    });
});
