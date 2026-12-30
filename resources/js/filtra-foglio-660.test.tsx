import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FilterBar } from './zeiras/componenti';

// Richiesta 660 del design system (zr-pm-ac 30/12, da UX): sotto i 720 px il pannello di «Filtra» è un foglio che sale dal
// basso, il Dialog size="sm" (titolo, ✕, i campi, «Azzera» e «Mostra» larghi in fondo); sopra resta il pannello sotto «Filtra».

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;

function finestra(stretta: boolean): void {
    vi.stubGlobal('matchMedia', (q: string) => ({
        matches: stretta && q === '(max-width: 720px)', media: q,
        addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {},
    }));
}

beforeEach(() => {
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
    vi.unstubAllGlobals();
});

function pulsante(): HTMLButtonElement {
    return contenitore.querySelector('.zr-filter-toggle') as HTMLButtonElement;
}

function barra(chiudi = () => {}) {
    return (
        <FilterBar activeFilters={[]} listName="Da incassare" onClear={chiudi} showLabel="Mostra 12">
            <label>Stato <input name="stato" /></label>
        </FilterBar>
    );
}

describe('FilterBar sotto i 720 px (richiesta 660)', () => {
    it('aperto è un Dialog size="sm" col titolo, la ✕, i campi e i due pulsanti in fondo', () => {
        finestra(true);
        act(() => radice.render(barra()));
        expect(contenitore.querySelector('.zr-filter-panel')).toBeNull();
        expect(pulsante().hasAttribute('aria-controls')).toBe(false);
        act(() => pulsante().click());
        const d = contenitore.querySelector('.zr-dialog') as HTMLElement;
        expect(d.classList.contains('is-sm')).toBe(true);
        expect(d.getAttribute('aria-modal')).toBe('true');
        expect(d.querySelector('h2')?.textContent).toBe('Filtri: Da incassare');
        expect(d.querySelector('.zr-dialog-body input[name="stato"]')).not.toBeNull();
        const piede = [...d.querySelectorAll('.zr-dialog-foot button')].map((b) => b.textContent);
        expect(piede).toEqual(['Azzera', 'Mostra 12']);
    });

    it('«Mostra» e la ✕ chiudono il foglio e rendono il fuoco a «Filtra»', () => {
        finestra(true);
        act(() => radice.render(barra()));
        act(() => pulsante().click());
        act(() => (contenitore.querySelector('.zr-dialog-foot button:last-child') as HTMLButtonElement).click());
        expect(contenitore.querySelector('.zr-dialog')).toBeNull();
        expect(document.activeElement).toBe(pulsante());
        act(() => pulsante().click());
        act(() => (contenitore.querySelector('.zr-dialog-head button') as HTMLButtonElement).click());
        expect(contenitore.querySelector('.zr-dialog')).toBeNull();
        expect(pulsante().getAttribute('aria-expanded')).toBe('false');
    });

    it('senza onClear in fondo c’è solo «Mostra»', () => {
        finestra(true);
        act(() => radice.render(<FilterBar activeFilters={[]}><input /></FilterBar>));
        act(() => pulsante().click());
        expect([...contenitore.querySelectorAll('.zr-dialog-foot button')].map((b) => b.textContent)).toEqual(['Mostra']);
    });

    it('sopra i 720 px resta il pannello sotto «Filtra», senza Dialog', () => {
        finestra(false);
        act(() => radice.render(barra()));
        act(() => pulsante().click());
        expect(contenitore.querySelector('.zr-dialog')).toBeNull();
        expect(contenitore.querySelector('.zr-filter-panel[role="dialog"]')).not.toBeNull();
        expect(pulsante().getAttribute('aria-controls')).toBe(contenitore.querySelector('.zr-filter-panel')?.id);
    });
});
