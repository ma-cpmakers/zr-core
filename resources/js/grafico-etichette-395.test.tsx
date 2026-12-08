import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LineChart } from './zeiras/componenti';

// v5.39.0 (richiesta 395, voce 4720; lotto 0550 del design system, tag ds-1796466028-cc29; zr-cashflow #4719): le etichette
// dell'asse X del LineChart dalla loro larghezza. La larghezza del grafico la dà un ResizeObserver finto: 342 px per una finestra
// di 390 (24 px di margine per lato), 1232 per una di 1280. jsdom non misura il testo: vale la stima del design system, 7 px per
// carattere. Fra due etichette che si vedono restano almeno 8 px (--space-2).

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;
let larghezza = 560;
const originale = globalThis.ResizeObserver;

class OsservatoreFinto {
    constructor(private readonly richiamo: ResizeObserverCallback) {}
    observe() {
        this.richiamo([{ contentRect: { width: larghezza } } as ResizeObserverEntry], this as unknown as ResizeObserver);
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

const asseX = () => [...contenitore.querySelectorAll('text.zr-axis')].filter((t) => t.getAttribute('text-anchor') === 'middle');
const visibili = () => asseX().filter((t) => t.getAttribute('visibility') !== 'hidden');
const testi = () => visibili().map((t) => t.textContent);
const largo = (t: Element) => (t.textContent ?? '').length * 7;
const centro = (t: Element) => Number(t.getAttribute('x'));
const larghezzaDelGrafico = () => Number(contenitore.querySelector('svg')!.getAttribute('width'));

const disegna = (labels: string[], w: number) => {
    larghezza = w;
    return act(async () => radice.render(<LineChart labels={labels} series={[{ name: 'Saldo', data: labels.map((_, i) => 100 + i) }]} />));
};

// due etichette vicine fra quelle che si vedono non si toccano, e ognuna sta dentro il grafico
const nessunaSiTocca = () => {
    const v = visibili();
    v.slice(1).forEach((t, j) => {
        const prima = v[j]!;
        expect(centro(t) - centro(prima)).toBeGreaterThanOrEqual((largo(prima) + largo(t)) / 2 + 8);
    });
    v.forEach((t) => {
        expect(centro(t) - largo(t) / 2).toBeGreaterThanOrEqual(0);
        expect(centro(t) + largo(t) / 2).toBeLessThanOrEqual(larghezzaDelGrafico());
    });
};

const quattro = ['Set', 'Ott', 'Nov', 'Dic'];
const dodici = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];

describe('a 390 px (grafico largo 342)', () => {
    it('il grafico prende la larghezza del contenitore', async () => {
        await disegna(quattro, 342);
        expect(larghezzaDelGrafico()).toBe(342);
    });

    it('T1.1 con 4 mesi di tre lettere si vedono tutte e quattro le etichette', async () => {
        await disegna(quattro, 342);
        expect(testi()).toEqual(quattro);
    });

    it('T1.2 con 12 mesi si vedono la prima e l\'ultima, e due etichette non si toccano', async () => {
        await disegna(dodici, 342);
        expect(asseX()).toHaveLength(12);
        expect(testi()[0]).toBe('Gen');
        expect(testi().at(-1)).toBe('Dic');
        nessunaSiTocca();
    });

    it('T1.2 con 30 settimane: la prima, l\'ultima e fra le due quelle che non toccano le vicine', async () => {
        const settimane = Array.from({ length: 30 }, (_, i) => `Sett. ${i + 1}`);
        await disegna(settimane, 342);
        expect(testi().length).toBeGreaterThan(2);
        expect(testi().length).toBeLessThan(30);
        expect(testi()[0]).toBe('Sett. 1');
        expect(testi().at(-1)).toBe('Sett. 30');
        nessunaSiTocca();
    });
});

describe('a 1280 px (grafico largo 1232)', () => {
    it('T1.3 con 4 mesi si vedono tutte e quattro le etichette', async () => {
        await disegna(quattro, 1232);
        expect(testi()).toEqual(quattro);
        nessunaSiTocca();
    });

    it('T1.3 con 12 mesi, che ci stanno tutti, si vedono tutti', async () => {
        await disegna(dodici, 1232);
        expect(testi()).toEqual(dodici);
        nessunaSiTocca();
    });

    it('T1.3 con 30 settimane: la prima, l\'ultima, nessuna che si tocca', async () => {
        const settimane = Array.from({ length: 30 }, (_, i) => `Settimana ${i + 1}`);
        await disegna(settimane, 1232);
        expect(testi()[0]).toBe('Settimana 1');
        expect(testi().at(-1)).toBe('Settimana 30');
        nessunaSiTocca();
    });
});

it('la prima e l\'ultima larghe si spostano verso l\'interno e restano dentro il grafico', async () => {
    const etichette = ['Gennaio 2026 (stima)', 'Febbraio', 'Marzo', 'Aprile', 'Dicembre 2026 (stima)'];
    await disegna(etichette, 560);
    expect(testi()[0]).toBe(etichette[0]);
    expect(testi().at(-1)).toBe(etichette[4]);
    nessunaSiTocca();
});

it('se nemmeno la prima e l\'ultima ci stanno insieme resta l\'ultima, il periodo più vicino', async () => {
    const lunghe = ['Un periodo dal nome molto lungo che non entra', 'Un altro periodo dal nome molto lungo che non entra'];
    await disegna(lunghe, 560);
    expect(testi()).toEqual([lunghe[1]]);
});
