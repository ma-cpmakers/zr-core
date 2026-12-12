import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DealPipeline } from './zeiras/componenti';

// Voce #5064 (v5.92.0): con zeiras.css gli stili di KanbanBoard arrivano dal suo CSS a parte, che il modulo importa accanto.
const conIlSuo = (file: string, testo: string) => (file.endsWith('/css/zeiras.css') ? `${testo}\n${readFileSync(resolve(__dirname, '../css/zeiras/KanbanBoard.css'), 'utf8')}` : testo);

// v5.62.0 (lotto 0567 del design system, tag ds-1796627619-e5dd). Richiesta 431 (voce 4848, sì di zr-pm-70 07/12): la
// DealPipeline `compact`, la testata della lavagna su una riga da 1280 px; senza la prop la testata non cambia.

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

const fasi = [{ id: 'new', title: 'UAT Nuovo', deals: [{ id: 'd1', title: 'UAT A', company: 'UAT', amount: 1 }] }];
const pipelines = [{ id: 'a', name: 'UAT Vendite' }, { id: 'b', name: 'UAT Rinnovi' }];
const disegna = (compact?: boolean) =>
    act(async () => radice.render(<DealPipeline stages={fasi} pipelines={pipelines} pipelineId="a" compact={compact} onMove={vi.fn()} onFilter={vi.fn()} onNew={vi.fn()} />));
const testata = () => contenitore.querySelector('.zr-board-head')!;

describe('lotto 0567 · la DealPipeline compact (richiesta 431)', () => {
    it('T1.1 con compact la testata è is-compact, il titolo resta h1, «Filtra» e «Nuova» stanno insieme nel loro contenitore', async () => {
        await disegna(true);
        expect(testata().classList.contains('is-compact')).toBe(true);
        expect(testata().querySelector('h1')).not.toBeNull();
        const azioni = testata().querySelector('.zr-board-head-acts');
        expect(azioni?.querySelectorAll('button').length).toBe(2);
        expect(azioni?.querySelector('.zr-deal-pipeline')).toBeNull();
        expect(testata().querySelector('.zr-deal-pipeline')).not.toBeNull();
    });

    it('T1.2 senza compact la testata è quella di prima: niente is-compact e niente contenitore delle azioni', async () => {
        await disegna();
        expect(testata().classList.contains('is-compact')).toBe(false);
        expect(testata().querySelector('.zr-board-head-acts')).toBeNull();
        expect(testata().querySelectorAll('button').length).toBe(3);
    });

    for (const file of ['../css/zeiras.css', '../css/bundle.css']) {
        it(`T1.3 in ${file.slice(7)} il contenitore delle azioni si scioglie sotto 1280, e sopra la testata compatta sta su una riga e si stacca al tocco`, () => {
            const css = conIlSuo(file, readFileSync(resolve(__dirname, file), 'utf8'));
            expect(css).toContain('.zr-board-head-acts { display: contents; }');
            // Voce #5064: con zeiras.css le righe della lavagna di quel blocco stanno nel blocco uguale di KanbanBoard.css.
            const blocco = css.split('@media (min-width: 1280').slice(1).map((parte) => parte.split('\n}')[0]).join('\n');
            expect(blocco).toContain('.zr-board-head.is-compact .zr-board-head-acts { order: 5; margin-left: auto; display: flex;');
            expect(blocco).toMatch(/@media \(pointer: coarse\) \{ \.zr-board-head\.is-compact \.zr-page-head \{ row-gap: var\(--space-3\); \} \}/);
        });
    }
});
