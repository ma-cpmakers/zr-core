import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LineChart } from './zeiras/componenti';

// v5.85.0 (richiesta 457, voce 5024; lotto 0588 del design system, tag ds-1796956935-e96b; il mini-burndown della fascia dello
// Sprint di zr-project): con `mark` e `markValue` il LineChart scrive sopra il punto di oggi il valore della prima serie, col
// `format` del grafico; con il valore null nessuna etichetta; il nome per il lettore di schermo non cambia, e senza `markValue`
// niente cambia. Le misure vere (sopra il punto, intera nel riquadro a 390 e 1280 px, chiaro e scuro, uguale al tag senza
// `markValue`) le ha fatte il banco del lotto in Chromium: qui il valore, la serie, il giorno e il nome.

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

const giorni = ['lun', 'mar', 'mer', 'gio', 'ven', 'lun2'];
const serie = (rimasti: (number | null)[]) => [
    { name: 'Rimasti', data: rimasti },
    { name: 'Ideale', data: [34, 27, 20, 14, 7, 0], dashed: true, color: 'other' as const },
];

const disegna = (props: Record<string, unknown>) => {
    act(() => radice.render(<LineChart mini area step ariaLabel="Burndown dello sprint" labels={giorni} {...props} series={(props.series as never) ?? serie([34, 30, 30, 25, 19, 17])} />));
    const svg = contenitore.querySelector('svg')!;
    return { svg, etichette: [...svg.querySelectorAll('.zr-chart-mark-value')].map((t) => t.textContent) };
};

describe('lotto 0588: il valore di oggi sopra il punto del LineChart (richiesta 457)', () => {
    it('T1.1 con mark e markValue scrive il valore della prima serie in quel giorno, e nessun altro', () => {
        const { etichette } = disegna({ mark: 4, markValue: true });
        expect(etichette).toEqual(['19']);
    });

    it('T1.1 il valore è formattato col format del grafico', () => {
        const { etichette } = disegna({ mark: 4, markValue: true, format: (v: number) => `${v} pt` });
        expect(etichette).toEqual(['19 pt']);
    });

    it('T1.3 con la prima serie null al mark nessuna etichetta, nemmeno vuota', () => {
        const { svg, etichette } = disegna({ mark: 4, markValue: true, series: serie([34, 30, 30, 25, null, null]) });
        expect(etichette).toEqual([]);
        expect(svg.querySelectorAll('text')).toHaveLength(0);
    });

    it('T1.4 senza markValue nessuna etichetta, e il nome per il lettore di schermo è lo stesso con o senza', () => {
        const senza = disegna({ mark: 4 });
        expect(senza.etichette).toEqual([]);
        const nome = senza.svg.getAttribute('aria-label');
        expect(nome).toBe('Burndown dello sprint — ven: Rimasti 19; Ideale 7');
        const con = disegna({ mark: 4, markValue: true });
        expect(con.svg.getAttribute('aria-label')).toBe(nome);
        expect(con.svg.querySelector('.zr-chart-mark-value')!.getAttribute('aria-hidden')).toBe('true');
    });

    it('senza mark, markValue non scrive niente', () => {
        expect(disegna({ markValue: true }).etichette).toEqual([]);
    });
});
