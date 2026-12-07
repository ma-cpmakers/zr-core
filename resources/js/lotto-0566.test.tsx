import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LineChart } from './zeiras/componenti';

// v5.61.0 (lotto 0566 del design system, tag ds-1796618641-7ee5). Richiesta 430 (voce 4846, sì di zr-pm-70 07/12): il LineChart
// piccolo (`mini`, il burndown della fascia dello Sprint di Project) e il punto di oggi (`mark`); senza le due prop non cambia.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;
const originale = globalThis.ResizeObserver;

class OsservatoreFinto {
    constructor(private readonly richiamo: ResizeObserverCallback) {}
    observe() {
        this.richiamo([{ contentRect: { width: 240 } } as ResizeObserverEntry], this as unknown as ResizeObserver);
    }
    unobserve() {}
    disconnect() {}
}

beforeEach(() => {
    globalThis.ResizeObserver = OsservatoreFinto as unknown as typeof ResizeObserver;
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
    globalThis.ResizeObserver = originale;
});

const labels = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven'];
const series = [
    { name: 'Ideale', data: [20, 15, 10, 5, 0], dashed: true },
    { name: 'Restanti', data: [20, 18, 12, null, null] },
];
const disegna = (props: { mini?: boolean; mark?: number; ariaLabel?: string }, dati = series) =>
    act(async () => radice.render(<LineChart labels={labels} series={dati} {...props} />));
const svg = () => contenitore.querySelector('svg')!;
const punti = () => contenitore.querySelectorAll('circle').length;

describe('lotto 0566 · il LineChart mini e il punto di oggi (richiesta 430)', () => {
    it('T1.1 con mini niente assi né etichette, alto 60; senza mini gli assi ci sono', async () => {
        await disegna({});
        expect(contenitore.querySelectorAll('text').length).toBeGreaterThan(0);
        await disegna({ mini: true });
        expect(contenitore.querySelectorAll('text').length).toBe(0);
        expect(Number(svg().getAttribute('height'))).toBe(60);
    });

    it('T1.2 mark segna un punto per ogni serie che ha un valore lì; fuori dai limiti nessuno', async () => {
        await disegna({ mini: true });
        const senza = punti();
        await disegna({ mini: true, mark: 2 });
        expect(punti() - senza).toBe(2);
        await disegna({ mini: true, mark: 3 });
        expect(punti() - senza).toBe(1);
        await disegna({ mini: true, mark: 9 });
        expect(punti()).toBe(senza);
    });

    it('T1.3 con mini e mark il nome dice i valori del punto, dopo ariaLabel', async () => {
        await disegna({ mini: true, mark: 2, ariaLabel: 'Burndown' });
        const nome = svg().getAttribute('aria-label')!;
        expect(nome.startsWith('Burndown')).toBe(true);
        expect(nome).toContain('Mer');
        expect(nome).toContain('Ideale 10');
        expect(nome).toContain('Restanti 12');
    });

    it('T1.4 con mini la scala parte da zero anche se i valori sono tutti alti: il punto di 50 su 70 sta nella metà alta', async () => {
        await disegna({ mini: true, mark: 0 }, [{ name: 'Restanti', data: [50, 60, 70, 70, 70] }]);
        const punto = [...contenitore.querySelectorAll('circle')].find((c) => c.closest('.zr-mark') ?? c.classList.contains('zr-mark'));
        expect(punto).toBeDefined();
        expect(Number(punto!.getAttribute('cy'))).toBeLessThan(30);
    });
});
