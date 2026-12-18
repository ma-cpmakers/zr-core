import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Lotto 0623 del design system (tag ds-1797563376-425a, voce #5263; richieste 530 e 531, zr-crm #5233): le sezioni di
// SettingsLayout accanto all'indice sono larghe al più 720 px, mentre senza indice (`is-solo`) restano larghe quanto la pagina; il
// filo di 3 px delle carte senza colore della lavagna è neutro, `--ink-muted`, e non più il colore del tipo «attività». Deve fallire se
// le copie derivate restano quelle del tag di prima, o se `--type-task` resta nel filo di una carta.

const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const una = (testo: string, regola: string) => testo.split(regola).length - 1;

describe('lotto 0623 del design system (richieste 530 e 531)', () => {
    it('530 le sezioni di SettingsLayout al più 720 px accanto all\'indice, larghe quanto la pagina senza indice', () => {
        const css = leggi('css/zeiras/SettingsLayout.css');
        expect(una(css, '.zr-settings-grid { display: grid; grid-template-columns: 240px minmax(0, 720px);')).toBe(1);
        expect(una(css, '.zr-settings-grid.is-solo { grid-template-columns: minmax(0, 1fr); }')).toBe(1);
        expect(css).not.toContain('240px minmax(0, 1fr)');
    });

    it('531 il filo delle carte senza colore è ink-muted, e il tipo «attività» non c\'è più nel filo', () => {
        const css = leggi('css/zeiras/KanbanBoard.css');
        expect(una(css, '.zr-deal { --zr-deal-filo: var(--ink-muted); }')).toBe(1);
        expect(una(css, 'var(--zr-deal-filo, var(--ink-muted))')).toBe(5);
        for (const testo of [css, leggi('css/zeiras.css'), leggi('css/bundle.css')]) {
            expect(testo).not.toContain('--zr-deal-filo: var(--type-task)');
            expect(testo).not.toContain('var(--zr-deal-filo, var(--type-task))');
        }
        // Le carte colorate e gli stati della DealCard restano quelli di prima.
        expect(una(css, '.zr-deal.is-stage-won { --zr-deal-filo: var(--pine); }')).toBe(1);
    });
});
