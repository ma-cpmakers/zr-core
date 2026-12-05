import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { LineChart } from './zeiras/componenti';

// v5.39.0 (richiesta 395, voce 4720; lotto 0550 del design system, tag ds-1796466028-cc29; zr-cashflow #4719): le etichette
// dell'asse X del LineChart dalla loro larghezza. Il grafico è largo 560 (il ResizeObserver qui non c'è) e jsdom non misura il
// testo: vale la stima del design system, 7 px per carattere. Fra due etichette che si vedono restano almeno 8 px (--space-2).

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

const asseX = () => [...contenitore.querySelectorAll('text.zr-axis')].filter((t) => t.getAttribute('text-anchor') === 'middle');
const visibili = () => asseX().filter((t) => t.getAttribute('visibility') !== 'hidden');
const largo = (t: Element) => (t.textContent ?? '').length * 7;
const centro = (t: Element) => Number(t.getAttribute('x'));

const disegna = (labels: string[]) => act(async () => radice.render(<LineChart labels={labels} series={[{ name: 'Saldo', data: labels.map((_, i) => 100 + i) }]} />));

it('T1.1 le etichette che ci stanno si vedono tutte', async () => {
    const mesi = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
    await disegna(mesi);
    expect(visibili().map((t) => t.textContent)).toEqual(mesi);
});

it('T1.2 quelle che non ci stanno: si vedono sempre la prima e l\'ultima, e due vicine non si toccano', async () => {
    const settimane = Array.from({ length: 30 }, (_, i) => `Settimana ${i + 1}`);
    await disegna(settimane);
    const v = visibili();
    expect(asseX()).toHaveLength(30);
    expect(v.length).toBeGreaterThan(2);
    expect(v.length).toBeLessThan(30);
    expect(v[0]!.textContent).toBe('Settimana 1');
    expect(v.at(-1)!.textContent).toBe('Settimana 30');
    v.slice(1).forEach((t, j) => {
        const prima = v[j]!;
        expect(centro(t) - centro(prima)).toBeGreaterThanOrEqual((largo(prima) + largo(t)) / 2 + 8);
    });
});

it('T1.3 la prima e l\'ultima larghe restano dentro il grafico', async () => {
    await disegna(['Gennaio 2026 (stima)', 'Febbraio', 'Marzo', 'Aprile', 'Dicembre 2026 (stima)']);
    const v = visibili();
    expect(centro(v[0]!) - largo(v[0]!) / 2).toBeGreaterThanOrEqual(0);
    expect(centro(v.at(-1)!) + largo(v.at(-1)!) / 2).toBeLessThanOrEqual(560);
});

it('T1.4 se nemmeno la prima e l\'ultima ci stanno insieme resta l\'ultima, il periodo più vicino', async () => {
    const lunghe = ['Un periodo dal nome molto lungo che non entra', 'Un altro periodo dal nome molto lungo che non entra'];
    await disegna(lunghe);
    expect(visibili().map((t) => t.textContent)).toEqual([lunghe[1]]);
});
