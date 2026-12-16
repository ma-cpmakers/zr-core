import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DealPipeline } from './zeiras/componenti';

// Voce #5064 (v5.92.0): con zeiras.css gli stili di KanbanBoard arrivano dal suo CSS a parte, che il modulo importa accanto.
const conIlSuo = (file: string, testo: string) => (file.endsWith('/css/zeiras.css') ? `${testo}\n${readFileSync(resolve(__dirname, '../css/zeiras/KanbanBoard.css'), 'utf8')}` : testo);

// v5.67.0 (lotto 0574 del design system, tag ds-1796645043-b586). Richiesta 436 (voce 4862, zr-crm-31, sì di zr-pm-70 07/12):
// DealPipeline sums="head", sotto il titolo della colonna «n · %» (DealStage.percent) e il totale della fase, in fondo solo
// il ponderato; il lettore di schermo sente una frase sola. Senza la prop la lavagna resta com'era.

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

const fasi = () => [
    { id: 'new', title: 'UAT Nuovo', percent: 29.6, deals: [{ id: 'd1', title: 'UAT A', company: 'UAT', amount: 1000 }, { id: 'd2', title: 'UAT B', company: 'UAT', amount: 2000 }] },
    { id: 'won', title: 'UAT Vinto', deals: [{ id: 'd3', title: 'UAT C', company: 'UAT', amount: 500 }] },
];
const colonna = (id: string) => contenitore.querySelector(`section.zr-col[data-stage="${id}"]`)!;

describe('lotto 0574: DealPipeline sums="head" (richiesta 436)', () => {
    it('T1.1 con sums="head" la testa della colonna porta «n · %» e il totale, e il numero non sta più di fianco al titolo', async () => {
        await act(async () => radice.render(<DealPipeline stages={fasi()} sums="head" onMove={vi.fn()} />));
        const testa = colonna('new').querySelector('header.zr-col-head')!;
        const meta = colonna('new').querySelector('.zr-col-meta')!;
        expect(meta).not.toBeNull();
        expect(meta.querySelector('.zr-col-meta-n')!.textContent).toBe('2 · 30%');
        expect(meta.querySelector('.zr-col-meta-tot')!.textContent).toMatch(/3\D?000\s€/); // dalla v5.113.0 (lotto 0606, richiesta 492) «Totale 3000 €» in una riga sua, non più uno strong
        expect(testa.querySelector('.zr-count')).toBeNull();
        expect(colonna('won').querySelector('.zr-col-meta-n')!.textContent).toBe('1');
    });

    it('T1.2 con sums="head" in fondo alla colonna non c è il totale, il lettore di schermo sente una frase sola', async () => {
        await act(async () => radice.render(<DealPipeline stages={fasi()} sums="head" onMove={vi.fn()} />));
        const fondo = colonna('new').querySelector('.zr-col-sums')!;
        expect(fondo.textContent).not.toContain('Totale');
        const frase = colonna('new').querySelector('.zr-col-meta .zr-visually-hidden')!.textContent!;
        expect(frase).toMatch(/^2 trattative, probabilità 30%, Totale 3\D?000\s€$/);
        expect(colonna('won').querySelector('.zr-col-meta .zr-visually-hidden')!.textContent).toMatch(/^1 trattativa, Totale /);
    });

    it('T1.3 senza la prop la lavagna resta com era: numero di fianco al titolo, totale in fondo, nessuna riga sotto il titolo', async () => {
        await act(async () => radice.render(<DealPipeline stages={fasi()} onMove={vi.fn()} />));
        expect(contenitore.querySelector('.zr-col-meta')).toBeNull();
        expect(colonna('new').querySelector('header.zr-col-head .zr-count')!.textContent).toBe('2');
        expect(colonna('new').querySelector('.zr-col-sums')!.textContent).toContain('Totale');
    });

    for (const file of ['../css/zeiras.css', '../css/bundle.css']) {
        it(`T1.4 in ${file.slice(7)} la riga sotto il titolo ha il testo della didascalia e le cifre in colonna`, () => {
            const css = conIlSuo(file, readFileSync(resolve(__dirname, file), 'utf8'));
            const i = css.indexOf('.zr-col-meta {');
            expect(i).toBeGreaterThan(-1);
            const regola = css.slice(i, css.indexOf('}', i));
            expect(regola).toContain('font-size: var(--text-caption);');
            expect(regola).toContain('font-variant-numeric: tabular-nums;');
        });
    }
});
