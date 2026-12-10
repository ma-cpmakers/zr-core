import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LineChart } from './zeiras/componenti';

// v5.70.0 (richiesta 448, voce 4962; lotto 0577 del design system, tag ds-1796732480-bb63; Finanze #4961): il margine sinistro
// del LineChart è largo quanto la tacca più larga dell'asse Y più 8 px, mai meno di 44 (il margine di prima). jsdom non misura il
// testo: vale la stima del design system, 7 px per carattere. La griglia parte dal margine (x1 delle linee) e le tacche, allineate a
// destra, finiscono 8 px prima.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;
const originale = globalThis.ResizeObserver;

class OsservatoreFinto {
    constructor(private readonly richiamo: ResizeObserverCallback) {}
    observe() {
        this.richiamo([{ contentRect: { width: 560 } } as ResizeObserverEntry], this as unknown as ResizeObserver);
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

const euro = (v: number) => v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';
const corto = (v: number) => String(v);
const mesi = ['Set', 'Ott', 'Nov', 'Dic'];

const disegna = (format: (v: number) => string, data: number[]) =>
    act(async () => radice.render(<LineChart labels={mesi} format={format} series={[{ name: 'Saldo', data }]} />));

const tacche = () => [...contenitore.querySelectorAll('text.zr-axis')].filter((t) => t.getAttribute('text-anchor') === 'end');
const margine = () => Number(contenitore.querySelector('line.zr-grid')!.getAttribute('x1'));
const piuLarga = () => Math.max(...tacche().map((t) => (t.textContent ?? '').length * 7));

describe('richiesta 448: il margine dell asse Y dalla tacca più larga', () => {
    it('con «2.000,00 €» il margine supera 44 e ogni tacca si legge intera, dentro il grafico', async () => {
        await disegna(euro, [0, 500, 1500, 2000]);
        expect(tacche().map((t) => t.textContent)).toContain(euro(2000));
        expect(margine()).toBeGreaterThan(44);
        expect(margine()).toBe(Math.max(44, Math.ceil(piuLarga()) + 8));
        tacche().forEach((t) => {
            expect(Number(t.getAttribute('x'))).toBe(margine() - 8);
            expect(Number(t.getAttribute('x')) - (t.textContent ?? '').length * 7).toBeGreaterThanOrEqual(0);
        });
    });

    it('con tacche corte il margine resta 44, come prima', async () => {
        await disegna(corto, [0, 5, 15, 20]);
        expect(piuLarga() + 8).toBeLessThan(44);
        expect(margine()).toBe(44);
    });

    it('cambiato il formato, il margine segue le tacche nuove', async () => {
        await disegna(euro, [0, 500, 1500, 2000]);
        const largo = margine();
        await disegna(corto, [0, 500, 1500, 2000]);
        expect(margine()).toBe(Math.max(44, piuLarga() + 8));
        expect(margine()).toBeLessThan(largo);
    });
});
