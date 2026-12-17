import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Lotto 0619 del design system (tag ds-1797530187-6fc4, richiesta 516): le carte della KanbanBoard senza colore hanno il filo
// di 3 px del tipo «attività» in ogni stato. Le quattro regole della lavagna arrivano una volta sola nel CSS che KanbanBoard e
// DealPipeline importano; quella del fantasma del tocco, appeso al body e fuori dalla lavagna, resta nel CSS d'ingresso, dove lo
// script la trattiene perché la classe la mette il codice (`classList.add`) e può stare con tutte. Deve fallire se le copie
// derivate restano quelle del tag di prima, o se le regole della lavagna finiscono nell'ingresso.

const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const una = (testo: string, regola: string) => testo.split(regola).length - 1;
const filo = 'inset var(--border-rule) 0 0 var(--type-task)';

describe('lotto 0619 del design system (richiesta 516)', () => {
    it('516 le carte della KanbanBoard senza colore: filo ferme, al passaggio, prese e trascinate, nel CSS della lavagna', () => {
        expect(leggi('js/zeiras/KanbanBoard.js')).toContain("import '../../css/zeiras/KanbanBoard.css';");
        const css = leggi('css/zeiras/KanbanBoard.css');
        const ingresso = leggi('css/zeiras.css');
        const regole = [
            `:root .zr-lanes .zr-card:not(.zr-deal, .has-color) { border-color: transparent; box-shadow: ${filo}, var(--shadow-card-ring); }`,
            `:root .zr-lanes .zr-card:not(.zr-deal, .has-color):hover { box-shadow: ${filo}, 0 0 0 1px var(--line-strong), var(--shadow-card-ring); }`,
            `:root .zr-lanes .zr-card:not(.zr-deal, .has-color).is-lifted { box-shadow: ${filo}, 0 0 0 1px var(--line-strong), var(--shadow-lift); }`,
            `:root .zr-lanes .zr-card:not(.zr-deal, .has-color).is-dragging { box-shadow: ${filo}, var(--shadow-drag); }`,
        ];
        for (const regola of regole) {
            expect(una(css, regola)).toBe(1);
            expect(una(ingresso, regola)).toBe(0);
        }
        // Nell'ordine del bundle, dopo il filo della DealCard (511).
        const posti = regole.map((regola) => css.indexOf(regola));
        expect(posti).toEqual([...posti].sort((a, b) => a - b));
        expect(css.indexOf(':root .zr-lanes .zr-deal:not(.has-color, .is-dragging, .is-lifted):hover')).toBeLessThan(posti[0]);
    });

    it('516 il fantasma del tocco senza colore ha il filo, una volta sola, nel CSS d\'ingresso dopo la sua regola di base', () => {
        const fantasma = `:root .zr-card-ghost:not(.zr-deal, .has-color) { border-color: transparent; box-shadow: ${filo}, 0 0 0 1px var(--line-strong), var(--shadow-lift); }`;
        const ingresso = leggi('css/zeiras.css');
        expect(una(ingresso, fantasma)).toBe(1);
        expect(una(leggi('css/zeiras/KanbanBoard.css'), fantasma)).toBe(0);
        expect(ingresso.indexOf('.zr-card.zr-card-ghost {')).toBeLessThan(ingresso.indexOf(fantasma));
    });
});
