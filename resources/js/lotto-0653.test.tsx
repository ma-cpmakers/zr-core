import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FilterBar } from './zeiras/componenti';

// Voce #5469 (lotto 0653 del design system, richiesta 607, dalla revisione del lotto 0652, 20/12): dentro un'area che taglia, come il
// corpo di un Dialog, il pannello di «Filtra» resta nell'area anche di lato. Le misure vere le prova il banco, in Chromium e WebKit;
// qui le misure sono finte e si prova di quanto si sposta e quando si stringe.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;
/** L'area che taglia (da sinistra, quanto è larga), dove comincia «Filtra», quanto è larga la finestra. */
let area = { da: 0, largo: 1280 };
let filtra = 16;
const PANNELLO = 340;

const larga = (p: HTMLElement) => Math.min(PANNELLO, Number.parseFloat(p.style.maxWidth) || PANNELLO);

beforeEach(() => {
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800);
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1280);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (this: HTMLElement) {
        return this.id === 'area' ? area.largo : 0;
    });
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(800);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        if (this.id === 'area') return new DOMRect(area.da, 0, area.largo, 800);
        if (this.classList.contains('zr-filter-anchor')) return new DOMRect(filtra, 100, 120, 44);
        return new DOMRect(filtra, 152, larga(this), 300);
    });
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
    vi.restoreAllMocks();
});

const apri = (da: number, largo: number, x: number) => {
    [area, filtra] = [{ da, largo }, x];
    act(() => radice.render(
        <div id="area" style={{ overflowX: 'auto', overflowY: 'auto' }}>
            <FilterBar activeFilters={[]}>
                <input aria-label="UAT Nome" type="text" />
            </FilterBar>
        </div>,
    ));
    act(() => contenitore.querySelector<HTMLButtonElement>('.zr-filter-toggle')!.click());
    const p = contenitore.querySelector<HTMLElement>('.zr-filter-panel')!;
    const spostato = Number.parseFloat(p.style.left) || 0;
    return { p, da: x + spostato, a: x + spostato + larga(p) };
};

describe('lotto 0653: il pannello di «Filtra» resta nel Dialog anche di lato (richiesta 607)', () => {
    it('T1.1 a destra si ferma prima del bordo del dialogo, non della finestra', () => {
        const { da, a } = apri(380, 520, 700);
        // deve fallire se: il pannello finisce oltre il dialogo (900), anche se sta nella finestra (1280)
        expect(a).toBeLessThanOrEqual(900);
        expect(da).toBeGreaterThanOrEqual(380);
    });

    it('T1.1 in un dialogo più stretto del pannello il pannello si stringe', () => {
        const { da, a } = apri(400, 300, 420);
        expect([da >= 400, a <= 700]).toEqual([true, true]);
    });

    it.each([
        ['nel dialogo', 380, 520, 420],
        ['nella pagina', 0, 1280, 300],
        ['in un\'area larga quanto il pannello', 264, 340, 264],
        ['accanto alla barra di scorrimento della pagina', 0, 1265, 300],
    ])('T1.2 dove ci sta non scrive niente: %s', (_, da, largo, x) => {
        const { p } = apri(da, largo, x);
        // deve fallire se: un pannello che ci stava cambia posto o larghezza
        // e se, finita la misura, resta scritto il lato con cui si misura
        expect([p.style.left, p.style.right, p.style.top, p.style.bottom, p.style.maxWidth]).toEqual(['', '', '', '', '']);
    });

    it('T1.2 nella pagina il margine a destra resta quello di prima, con la barra di scorrimento e senza', () => {
        expect(apri(0, 1280, 1100).a).toBe(1264);
        act(() => radice.render(null));
        expect(apri(0, 1265, 1100).a).toBe(1264);
    });
});
