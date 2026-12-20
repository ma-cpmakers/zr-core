import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FilterBar } from './zeiras/componenti';

// Voce #5468 (lotto 0652 del design system, richiesta 606 di zr-superadmin, 20/12): il pannello di «Filtra» resta nella
// finestra. Le misure vere le prova il banco, in Chromium e WebKit; qui le misure sono finte e si prova la scelta del lato.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;
/** Dove sta «Filtra», quanto è alto il pannello coi suoi campi, quanto la finestra. */
let sopra = 100;
let campi = 468;
const RESTO = 95;

beforeEach(() => {
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800);
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(390);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
        return this.classList.contains('zr-filter-panel') ? campi + RESTO : this.classList.contains('zr-filter-fields') ? campi : 0;
    });
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        return this.classList.contains('zr-filter-anchor') ? new DOMRect(16, sopra, 120, 44) : new DOMRect(16, 0, 340, 0);
    });
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
    vi.restoreAllMocks();
});

const apri = (y: number, altezza: number) => {
    [sopra, campi] = [y, altezza];
    act(() => radice.render(
        <FilterBar activeFilters={[]}>
            <input aria-label="UAT Nome" type="text" />
        </FilterBar>,
    ));
    act(() => contenitore.querySelector<HTMLButtonElement>('.zr-filter-toggle')!.click());
    return contenitore.querySelector<HTMLElement>('.zr-filter-panel')!;
};

describe('lotto 0652: il pannello di «Filtra» resta nella finestra (richiesta 606)', () => {
    it('T1.4 dove ci sta non scrive niente', () => {
        const p = apri(100, 468);
        // deve fallire se: un pannello che ci stava prende un'altezza massima, un altro lato o campi che scorrono
        expect([p.style.top, p.style.bottom, p.style.maxHeight, p.classList.contains('is-fit')]).toEqual(['', '', '', false]);
    });

    it('T1.1 dove sotto non ci sta per intero si ferma prima del bordo, coi campi che scorrono', () => {
        const p = apri(300, 468);
        expect(p.classList.contains('is-fit')).toBe(true);
        // deve fallire se: il pannello finisce oltre la finestra (800 px)
        expect(300 + 44 + 8 + Number.parseInt(p.style.maxHeight, 10)).toBeLessThanOrEqual(800);
        expect(p.style.bottom).toBe('');
    });

    it('T1.8 a fondo pagina si apre sopra', () => {
        const p = apri(700, 300);
        expect([p.style.top, p.style.maxHeight]).toEqual(['auto', '']);
        expect(p.style.bottom).toContain('100%');
    });

    it('T1.2 i campi scorrono solo quando il pannello non ci sta', () => {
        const css = readFileSync(resolve(__dirname, '../css/zeiras.css'), 'utf8');
        const regole = css.split('\n').filter((r) => r.includes('.zr-filter-fields {') && r.includes('overflow'));
        expect(regole).toHaveLength(1);
        expect(regole[0]).toContain('.zr-filter-panel.is-fit > .zr-filter-fields');
        expect(regole[0]).toContain('overscroll-behavior: contain');
    });
});
