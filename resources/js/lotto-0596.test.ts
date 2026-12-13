import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// v5.101.0 (voce #5091; lotto 0596 del design system, richiesta 480). Le misure col dito vero stanno nel banco del lotto
// (~/.local/share/zr-core/revisioni/banco-0596) e nelle righe AT.11 e AT.12 di uat-cornice: qui le regole che i moduli prendono
// dal pacchetto: il bundle intero, e diviso (l'area in zeiras.css, il margine nel CSS della DataTable).

const bundle = readFileSync(resolve(__dirname, '../zeiras/bundle.css'), 'utf8');
const zeiras = readFileSync(resolve(__dirname, '../css/zeiras.css'), 'utf8');
const dataTable = readFileSync(resolve(__dirname, '../css/zeiras/DataTable.css'), 'utf8');
const alTocco = '@media (pointer: coarse) and (max-width: 720px)';

describe('lotto 0596', () => {
    it('T1.1 al tocco sotto i 720 px l\'area della casella di riga finisce 13 px oltre la casella: 22 px per parte dal centro', () => {
        for (const css of [bundle, zeiras]) {
            // deve fallire se: l'area resta a 1 px dal bordo del margine (finiva a +20 dal centro, un tocco a +21 cadeva sul nome)
            expect(css).toContain(`${alTocco} { .zr-table td.zr-td-check .zr-check::after { left: auto; right: calc(-1 * var(--space-3) - 1px);`);
            expect(css).not.toContain('right: calc(1px - var(--space-3))');
        }
    });

    it('T1.2 al tocco sotto i 720 px fra la casella e il nome ci sono 2 px in più del margine, perché l\'area finisca 1 px prima del nome', () => {
        for (const css of [bundle, dataTable]) {
            // deve fallire se: il margine resta quello di sempre e l'area allargata copre il primo carattere del nome
            expect(css).toContain(`${alTocco} { .zr-table tbody td.zr-td-check { margin-right: calc(var(--space-3) + 2px); } }`);
        }
    });

    it('T1.3 col mouse, o sopra i 720 px, le due regole non valgono: stanno solo nel blocco col tocco', () => {
        for (const css of [bundle, dataTable]) {
            // deve fallire se: il margine in più esce dal blocco col tocco e sposta il nome anche a 1280 px o col mouse
            const regole = css.split('\n').filter((riga) => riga.includes('margin-right: calc(var(--space-3) + 2px)'));
            expect(regole.length).toBe(1);
            expect(regole[0].startsWith(alTocco)).toBe(true);
        }
    });
    it('R3 della revisione: l\'intestazione alta 46 px al tocco (rimedi.css, R5 della v5.5.0) è solo quella della tabella, non quella del calendario aperto in una riga', () => {
        const rimedi = readFileSync(resolve(__dirname, '../css/rimedi.css'), 'utf8');
        const sel = rimedi.match(/@media \(pointer: coarse\) \{ ([^{]*\bth) \{ height: 46px; \} \}/)?.[1] ?? '';
        document.body.innerHTML = '<table class="zr-table"><thead><tr><th id="a">Nome</th></tr></thead><tbody><tr><td>'
            + '<table class="zr-cal-grid"><thead><tr><th id="b">L</th></tr></thead></table></td></tr></tbody></table>';
        expect(document.getElementById('a')?.matches(sel)).toBe(true);
        expect(document.getElementById('b')?.matches(sel)).toBe(false);
    });
});
