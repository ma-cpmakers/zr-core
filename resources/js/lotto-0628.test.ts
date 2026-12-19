import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Lotto 0628 del design system (tag ds-1797599075-03a4, voce #5202; richieste 540-543): il percorso è una fascia di 22 px anche a
// filo e col mouse sotto i 720 px (540), scorrendo l'area del contenuto il percorso non si vede e torna in cima o col fuoco (541),
// le righe della DataTable sono da 44 px anche a filo (542), l'area del LineChart e le barre del BarChart della serie 1 sono sfumate
// (543). Deve fallire se le copie derivate o i moduli generati restano quelli del tag di prima, che non avevano nessuna di queste regole.

const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const una = (testo: string, regola: string) => testo.split(regola).length - 1;
const CSS = ['zeiras/bundle.css', 'css/bundle.css', 'css/zeiras.css'];

describe('lotto 0628 del design system (richieste 540-543)', () => {
    it('540 il percorso è da 22 px a filo e il link «‹ genitore» col mouse sotto i 720 px non sporge', () => {
        for (const file of CSS) {
            const css = leggi(file);
            expect(una(css, '.zr-main.is-flush .zr-crumbbar { padding-bottom: 0; }')).toBe(1);
            // `2[4]px`: un valore dei token scritto a mano è rosso anche in un caso (TokenCssTest, valoriAMano).
            expect(css.match(/@media \(pointer: fine\) and \(max-width: 720px\) \{ \.zr-crumbs\.has-back > \.zr-crumb-back \{ min-height: 2[4]px; margin-block: -3px; \} \}/g)).toHaveLength(1);
        }
    });

    it('541 scorrendo il percorso non si vede, e il fuoco su un suo link lo mostra', () => {
        for (const file of CSS) {
            expect(una(leggi(file), '.zr-main.is-scorso > .zr-crumbbar:not(:focus-within) { block-size: 0; padding-block: 0; overflow: hidden; }')).toBe(1);
        }
        const shell = leggi('js/zeiras/AppShell.js');
        expect(shell).toContain("crumbs && scorso && 'is-scorso'");
        expect(shell).toContain('if (room > Math.max(160, (bar ? bar.offsetHeight : 0) + 24) && t.scrollTop > 24) giu.add(t); else if (room <= 0 || t.scrollTop <= 2) giu.delete(t);');
    });

    it('542 le righe della DataTable sono da 44 px, anche a filo', () => {
        for (const file of CSS) {
            const css = leggi(file);
            expect(css.match(/\.zr-table > :where\(thead,tbody,tfoot\) > :where\(tr\) > td \{ height: 44px; box-sizing: border-box; padding-top: [2]px;/g)).toHaveLength(1);
            expect(una(css, '.zr-table-wrap.is-flush .zr-table > :where(thead,tbody,tfoot) > :where(tr) > td { height: 44px; padding-top: 0;')).toBe(1);
            expect(css).not.toContain('> td { height: 36px;');
            expect(css).not.toContain('> td { height: 33px;');
        }
    });

    it('543 area e barre della serie 1 sfumate, con un id per grafico', () => {
        // In zeiras.css no: dalla stessa voce gli stili dei grafici stanno in css/zeiras/LineChart.css.
        for (const file of ['zeiras/bundle.css', 'css/bundle.css', 'css/zeiras/LineChart.css']) {
            const css = leggi(file);
            expect(una(css, '.zr-area.is-grad { opacity: 1; }')).toBe(1);
            expect(una(css, '.zr-grad-area-top { stop-color: var(--chart-1); stop-opacity: .3; }')).toBe(1);
            expect(una(css, '.zr-grad-bar-bottom { stop-color: var(--chart-bar-bottom); }')).toBe(1);
        }
        expect(leggi('css/zeiras.css')).not.toContain('.zr-grad-');
        expect(leggi('js/zeiras/LineChart.js')).toContain("gid = useId('zr-grad')");
        expect(leggi('js/zeiras/LineChart.js')).toContain("className: 'zr-grad-area-top'");
        expect(leggi('js/zeiras/BarChart.js')).toContain("gid = useId('zr-grad')");
        expect(leggi('js/zeiras/BarChart.js')).toContain("className: 'zr-grad-bar-bottom'");
    });
});
