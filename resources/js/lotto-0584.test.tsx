import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FilterBar } from './zeiras/componenti';

// v5.79.0 (richiesta 453, voce 4969; lotto 0584 del design system, tag ds-1796750774-ddf6; «Filtra» di zr-bookings-37
// e del design dei Contatti): con activeFilters i controlli del modulo stanno in un pannello non modale sotto «Filtra»,
// con «Azzera» (onClear) e «Mostra» (showLabel); Esc e «Mostra» lo chiudono e rendono il fuoco a «Filtra», un clic
// fuori lo chiude. Senza activeFilters la barra non cambia.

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

const filtra = () => contenitore.querySelector<HTMLButtonElement>('.zr-filter-toggle')!;
const pannello = () => contenitore.querySelector<HTMLElement>('.zr-filter-panel')!;
const piede = () => [...pannello().querySelectorAll<HTMLButtonElement>('.zr-filter-foot button')];
const barra = (props: Partial<Parameters<typeof FilterBar>[0]> = {}) => (
    <FilterBar activeFilters={[{ id: 1, label: 'Stato: attivi', onRemove: vi.fn() }]} {...props}>
        <input aria-label="Attivi" type="checkbox" />
    </FilterBar>
);

describe('lotto 0584: il pannello di «Filtra» (richiesta 453)', () => {
    it('T1.1 il pannello sta subito dopo «Filtra», è un dialogo non modale «Filtri», chiuso finché non si apre', () => {
        act(() => radice.render(barra()));
        // deve fallire se: il pannello resta un gruppo sotto la barra, o è modale
        expect(filtra().nextElementSibling).toBe(pannello());
        expect(filtra().getAttribute('aria-haspopup')).toBe('dialog');
        expect(pannello().hidden).toBe(true);
        act(() => filtra().click());
        expect(pannello().hidden).toBe(false);
        expect(filtra().getAttribute('aria-expanded')).toBe('true');
        // dal lotto 0605 (richiesta 491) il pannello è un dialogo solo da aperto: chiuso non ha role né nome
        expect(pannello().getAttribute('role')).toBe('dialog');
        expect(pannello().getAttribute('aria-label')).toBe('Filtri');
        expect(pannello().hasAttribute('aria-modal')).toBe(false);
    });

    it('T1.2 «Azzera» chiama onClear e lascia il pannello aperto; senza onClear c’è solo «Mostra»', () => {
        const azzera = vi.fn();
        act(() => radice.render(barra({ onClear: azzera, showLabel: 'Mostra 12 contatti' })));
        act(() => filtra().click());
        expect(piede().map((b) => b.textContent)).toEqual(['Azzera', 'Mostra 12 contatti']);
        act(() => piede()[0]!.click());
        // deve fallire se: «Azzera» chiude il pannello o non chiama onClear
        expect(azzera).toHaveBeenCalledTimes(1);
        expect(pannello().hidden).toBe(false);
        act(() => radice.render(barra()));
        expect(piede().map((b) => b.textContent)).toEqual(['Mostra']);
    });

    it('T1.3 «Mostra» chiude e rende il fuoco a «Filtra»', () => {
        act(() => radice.render(barra({ showLabel: 'Mostra 3 prenotazioni' })));
        act(() => filtra().click());
        act(() => piede()[0]!.click());
        expect(pannello().hidden).toBe(true);
        expect(document.activeElement).toBe(filtra());
    });

    it('T1.4 Esc nel pannello chiude e rende il fuoco a «Filtra»', () => {
        act(() => radice.render(barra()));
        act(() => filtra().click());
        const campo = pannello().querySelector('input')!;
        campo.focus();
        act(() => {
            campo.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        });
        expect(pannello().hidden).toBe(true);
        expect(document.activeElement).toBe(filtra());
    });

    it('T1.5 un clic fuori chiude; il fuoco rimasto a nessuno torna a «Filtra», quello su un comando fuori resta lì', () => {
        const fuori = document.body.appendChild(document.createElement('button'));
        act(() => radice.render(barra()));
        act(() => filtra().click());
        act(() => pannello().querySelector('input')!.click());
        // deve fallire se: un clic dentro il pannello lo chiude
        expect(pannello().hidden).toBe(false);
        act(() => {
            (document.activeElement as HTMLElement | null)?.blur();
            document.body.click();
        });
        expect(pannello().hidden).toBe(true);
        expect(document.activeElement).toBe(filtra());
        act(() => filtra().click());
        act(() => {
            fuori.focus();
            fuori.click();
        });
        expect(pannello().hidden).toBe(true);
        expect(document.activeElement).toBe(fuori);
        fuori.remove();
    });

    it('T1.7 senza activeFilters niente «Filtra» né pannello: i filtri stanno nella barra', () => {
        act(() =>
            radice.render(
                <FilterBar>
                    <input aria-label="Attivi" type="checkbox" />
                </FilterBar>,
            ),
        );
        expect(contenitore.querySelector('.zr-filter-toggle, .zr-filter-panel')).toBeNull();
        expect(contenitore.querySelector('.zr-filterbar input[type="checkbox"]')).not.toBeNull();
    });
});
