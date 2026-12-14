import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// v5.102.0 (voce #5092; lotto 0597 del design system, richiesta 482). La misura a 390 px nel browser sta nella riga TC.12 di
// uat-cornice (la testata della DealPipeline a 16 px dal bordo con l'area senza margine, come nella Lavagna del CRM): qui la regola
// che i moduli prendono dal pacchetto, nel bundle intero e nel CSS della KanbanBoard, che la DealPipeline importa.

const bundle = readFileSync(resolve(__dirname, '../zeiras/bundle.css'), 'utf8');
const deiModuli = readFileSync(resolve(__dirname, '../css/bundle.css'), 'utf8');
const kanban = readFileSync(resolve(__dirname, '../css/zeiras/KanbanBoard.css'), 'utf8');
const regola = '@media (max-width: 720px) { .zr-board-head-plain { padding-left: var(--space-4); padding-right: var(--space-4); } }';

describe('lotto 0597', () => {
    it('T1.1 sotto i 720 px la testata della DealPipeline ha 16 px a sinistra e a destra anche fuori dalla cornice a filo', () => {
        for (const css of [bundle, deiModuli, kanban]) {
            // deve fallire se: la regola resta solo dentro .zr-main.is-flush e nel CRM (area senza margine) il titolo sta a 32 px
            expect(css).toContain(regola);
            // deve fallire se: la regola arriva prima della testata di sempre (32 px), che a pari specificità la coprirebbe
            expect(css.indexOf(regola)).toBeGreaterThan(css.indexOf('.zr-board-head { display: flex;'));
        }
        // deve fallire se: la DealPipeline non importa il CSS dove sta la regola
        expect(readFileSync(resolve(__dirname, 'zeiras/DealPipeline.js'), 'utf8')).toContain("import '../../css/zeiras/KanbanBoard.css';");
    });

    it('T1.2 sopra i 720 px la testata resta a 32 px: la regola nuova sta solo sotto i 720 px', () => {
        for (const css of [bundle, deiModuli, kanban]) {
            // deve fallire se: il margine di 16 px esce dal blocco dei 720 px e sposta il titolo anche a 1280
            const righe = css.split('\n').filter((riga) => riga.includes('.zr-board-head-plain { padding-left'));
            expect(righe).toHaveLength(1);
            expect(righe[0].startsWith('@media (max-width: 720px) {')).toBe(true);
            expect(css).toContain('.zr-board-head { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-5) var(--space-6) 0;');
        }
    });
});
