import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Lotti 0619 e 0621 del design system (richieste 516 e 525; voce #5260, Decisione 42443 di zr-pm-ac): le carte senza colore della
// KanbanBoard e della DealPipeline hanno il filo di 3 px in ogni stato, ferme, al passaggio, prese, trascinate e nel fantasma del
// tocco; la KanbanCard del tipo «attività», la DealCard del colore del suo stato (`--zr-deal-filo`, che dalla carta passa anche al
// fantasma, appeso al body). Le regole arrivano una volta sola nel CSS che KanbanBoard e DealPipeline importano, anche quella del
// fantasma: dalla voce #5260 `zr-card-ghost` è fra le classi proprie della lavagna e la regola ha la specificità delle altre, così
// nessuna regola d'altri a pari specificità la trattiene in zeiras.css. Deve fallire se le copie derivate restano quelle del tag di
// prima, se la DealCard perde il filo presa o trascinata, o se la regola del fantasma resta nel CSS d'ingresso.

const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const una = (testo: string, regola: string) => testo.split(regola).length - 1;
const filo = 'inset var(--border-rule) 0 0 var(--zr-deal-filo, var(--ink-muted))'; // dal lotto 0623 (richiesta 531) il filo neutro è ink-muted

describe('lotti 0619 e 0621 del design system (richieste 516 e 525)', () => {
    it('516 e 525 le carte senza colore della lavagna: filo ferme, al passaggio, prese, trascinate e nel fantasma, nel CSS della lavagna', () => {
        expect(leggi('js/zeiras/KanbanBoard.js')).toContain("import '../../css/zeiras/KanbanBoard.css';");
        expect(leggi('js/zeiras/DealPipeline.js')).toContain("import '../../css/zeiras/KanbanBoard.css';");
        const css = leggi('css/zeiras/KanbanBoard.css');
        const ingresso = leggi('css/zeiras.css');
        const regole = [
            '.zr-deal { --zr-deal-filo: var(--ink-muted); } .zr-deal.is-stale, .zr-deal.is-stage-lost { --zr-deal-filo: var(--coral); } .zr-deal.is-stage-won { --zr-deal-filo: var(--pine); }',
            `:root .zr-lanes .zr-card:not(.has-color) { border-color: transparent; box-shadow: ${filo}, var(--shadow-card-ring); }`,
            `:root .zr-lanes .zr-card:not(.has-color):hover { box-shadow: ${filo}, 0 0 0 1px var(--line-strong), var(--shadow-card-ring); }`,
            `:root .zr-lanes .zr-card:not(.has-color).is-lifted { box-shadow: ${filo}, 0 0 0 1px var(--line-strong), var(--shadow-lift); }`,
            `:root .zr-lanes .zr-card:not(.has-color).is-dragging { box-shadow: ${filo}, var(--shadow-drag); }`,
            `:root .zr-card.zr-card-ghost:not(.has-color) { border-color: transparent; box-shadow: ${filo}, 0 0 0 1px var(--line-strong), var(--shadow-lift); }`,
        ];
        for (const regola of regole) {
            expect(una(css, regola), regola).toBe(1);
            expect(una(ingresso, regola), regola).toBe(0);
        }
        const posti = regole.map((regola) => css.indexOf(regola));
        expect(posti).toEqual([...posti].sort((a, b) => a - b));
        // Le regole della DealCard che escludevano presa e trascinata (lotto 0616) non ci sono più, in nessun CSS.
        for (const testo of [css, ingresso, leggi('css/bundle.css')]) {
            expect(testo).not.toContain('.zr-deal:not(.has-color, .is-dragging, .is-lifted)');
            expect(testo).not.toContain(':not(.zr-deal, .has-color)');
        }
    });

    it('525 il fantasma del tocco: la sua regola di base resta in zeiras.css, quella del filo ha più specificità e sta nel CSS della lavagna', () => {
        const ingresso = leggi('css/zeiras.css');
        expect(una(ingresso, '.zr-card.zr-card-ghost { position: fixed;')).toBe(1);
        expect(ingresso).not.toContain(':root .zr-card.zr-card-ghost:not(.has-color)');
    });
});
