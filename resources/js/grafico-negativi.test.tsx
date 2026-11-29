import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { BarChart, LineChart } from './zeiras/componenti';

// v5.13.0 (richiesta 335, voce 4150; zr-pm-a0 22/11, per il saldo mese per mese di Finanze): il LineChart coi valori sotto
// zero e coi mesi senza dato. Il grafico è largo 560 e alto 240 (il ResizeObserver qui non c'è): l'area va da y 12 a y 212.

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

const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago'];
const SALDO = [1200, 350, -640, -1650, -300, null, 900, 1480];

const tacche = () => [...contenitore.querySelectorAll('text.zr-axis')].filter((t) => t.getAttribute('text-anchor') === 'end').map((t) => t.textContent);
const linea = () => contenitore.querySelector('path.zr-line')!.getAttribute('d')!;
const ordinate = (d: string) => [...d.matchAll(/[ML][\d.]+ ([\d.]+)/g)].map((m) => Number(m[1]));
const ascisse = (d: string) => [...d.matchAll(/[ML]([\d.]+) [\d.]+/g)].map((m) => Number(m[1]));

it('con un saldo sotto zero l\'asse scende sotto il minimo e ha lo 0 fra le tacche; la linea resta nel grafico (G1)', async () => {
    await act(async () => radice.render(<LineChart labels={MESI} series={[{ name: 'Saldo', data: SALDO }]} />));
    expect(tacche()).toEqual(['-2k', '-1k', '0', '1k', '2k']);
    const y = ordinate(linea());
    expect(Math.min(...y)).toBeGreaterThanOrEqual(12);
    expect(Math.max(...y)).toBeLessThanOrEqual(212);
});

it('la linea dello zero c\'è coi valori sotto zero, e non nei grafici senza (G2)', async () => {
    await act(async () => radice.render(<LineChart labels={MESI} series={[{ name: 'Saldo', data: SALDO }]} />));
    const zero = contenitore.querySelectorAll('line.zr-zero');
    expect(zero).toHaveLength(1);
    expect(Number(zero[0]!.getAttribute('y1'))).toBe(112);
    await act(async () => radice.render(<LineChart labels={MESI} series={[{ name: 'Entrate', data: [32, 38, 35, 44, 41, 48, 52, 57] }]} />));
    expect(contenitore.querySelectorAll('line.zr-zero')).toHaveLength(0);
});

it('un mese senza dato interrompe la linea: due tratti, giugno saltato, mai a zero (G3)', async () => {
    await act(async () => radice.render(<LineChart labels={MESI} series={[{ name: 'Saldo', data: SALDO }]} area />));
    const d = linea();
    expect(d.match(/M/g)).toHaveLength(2);
    const giugno = 44 + (560 - 56) * 5 / 7;
    expect(ascisse(d)).not.toContain(giugno);
    expect(contenitore.innerHTML).not.toContain('NaN');
});

it('senza valori sotto zero l\'asse resta da 0 al massimo in quarti, come prima (G4)', async () => {
    await act(async () => radice.render(<LineChart labels={MESI} series={[{ name: 'Entrate', data: [32, 38, 35, 44, 41, 48, 52, 57] }]} />));
    expect(tacche()).toEqual(['0', '15', '30', '45', '60']);
    await act(async () => radice.render(<BarChart labels={['gen', 'feb', 'mar']} series={[{ name: 'Entrate', data: [100, null, 300] }]} />));
    expect(contenitore.querySelectorAll('.zr-bar-group path')).toHaveLength(2);
});
