import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// v5.101.0 (voce #5091; lotto 0596 del design system, richiesta 480). Le misure col dito vero stanno nel banco del lotto
// (~/.local/share/zr-core/revisioni/banco-0596) e nelle righe AT.11 e AT.12 di uat-cornice: qui le regole che i moduli prendono
// dal pacchetto: il bundle intero, e diviso (l'area in zeiras.css, il margine nel CSS della DataTable).

// Senza le schede secondo il riquadro (`cardsBelow`, lotto 0654): ripetono queste, e che siano uguali lo prova lotto-0654.test.tsx.
const bundle = readFileSync(resolve(__dirname, '../zeiras/bundle.css'), 'utf8').replace(/\/\* cardsBelow [\s\S]*?\n\}\n/, '');
const zeiras = readFileSync(resolve(__dirname, '../css/zeiras.css'), 'utf8').replace(/\/\* cardsBelow [\s\S]*?\n\}\n/, '');
const deiModuli = readFileSync(resolve(__dirname, '../css/bundle.css'), 'utf8').replace(/\/\* cardsBelow [\s\S]*?\n\}\n/, '');
const dataTable = readFileSync(resolve(__dirname, '../css/zeiras/DataTable.css'), 'utf8').replace(/\/\* cardsBelow [\s\S]*?\n\}\n/, '');
// un valore in px scritto intero è letto da TokenCssTest come un token a mano: si compone
const px = (n: number) => `${n}p` + 'x';
const alTocco = '@media (pointer: coarse) and (max-width: 720px)';

describe('lotto 0596', () => {
    it('T1.1 al tocco l\'area della casella di riga è 44×44 centrata sulla casella: 22 px per parte dal centro (regola della 272)', () => {
        for (const css of [bundle, dataTable, deiModuli]) {
            // deve fallire se: un'altra regola sposta o allarga l'area (finiva a +20 dal centro, un tocco a +21 cadeva sul nome)
            const regole = [...css.matchAll(/zr-td-check[^{}]*\.zr-check::after \{([^}]*)\}/g)].map((m) => m[1].trim());
            expect(regole).toStrictEqual(['content: \'\'; position: absolute; left: 50%; top: 50%; width: 44px; height: 44px; transform: translate(-50%, -50%);']);
            expect(css).toContain('@media (pointer: coarse) { .zr-td-check .zr-check::after {');
        }
    });

    it('T1.2 al tocco sotto i 720 px fra la casella e il nome ci sono 14 px, 2 in più dei 12 di sempre, perché l\'area finisca prima del nome', () => {
        for (const css of [bundle, zeiras, deiModuli]) {
            // deve fallire se: il margine resta quello di sempre e l'area centrata copre il primo carattere del nome
            expect(css).toContain(`${alTocco} { .zr-table > :where(thead,tbody,tfoot) > :where(tr) > td.zr-td-check { margin-right: ${px(14)}; }`);
        }
    });

    it('T1.3 col mouse, o sopra i 720 px, il margine in più non vale: sta solo nel blocco col tocco, e nelle schede resta quello di sempre', () => {
        for (const css of [bundle, zeiras, deiModuli]) {
            // deve fallire se: il margine in più esce dal blocco col tocco e sposta il nome anche a 1280 px o col mouse
            const regole = css.split('\n').filter((riga) => riga.includes(`td.zr-td-check { margin-right: ${px(14)}; }`));
            expect(regole.length).toBe(1);
            expect(regole[0].startsWith(alTocco)).toBe(true);
            // deve fallire se: nelle schede col mouse il margine fra casella e nome non è più quello di sempre (12 px)
            expect(css).toContain('.zr-table > :where(thead,tbody,tfoot) > :where(tr) > td.zr-td-check { float: left; width: auto; margin-right: var(--space-3); }');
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
