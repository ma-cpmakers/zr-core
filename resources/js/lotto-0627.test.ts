import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Lotto 0627 del design system (tag ds-1797588636-e394, voce #5273; richiesta 539): lo StatGrid è largo quanto il suo contenitore
// anche dentro un genitore flex o grid che non lo stira (`align-items: flex-start`, `justify-items: start`), con `inline-size: 100%`
// per chi non conosce `stretch`, poi i due prefissi e `stretch`, che tiene conto dei margini. Deve fallire se le copie derivate restano
// quelle del tag di prima, dove la regola non dava nessuna larghezza e la griglia si stringeva alla sua tessera più stretta.

const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const una = (testo: string, regola: string) => testo.split(regola).length - 1;

const LARGHEZZA =
    '.zr-stat-grid { box-sizing: border-box; inline-size: 100%; inline-size: -moz-available; inline-size: -webkit-fill-available; inline-size: stretch; display: grid;';

describe('lotto 0627 del design system (richiesta 539)', () => {
    it('539 lo StatGrid è largo quanto il contenitore, con stretch dopo 100% e i due prefissi', () => {
        for (const file of ['zeiras/bundle.css', 'css/bundle.css', 'css/zeiras.css']) {
            expect(una(leggi(file), LARGHEZZA)).toBe(1);
        }
        // Le colonne della griglia restano quelle del lotto 0626, nel CSS che porta la StatCard.
        expect(una(leggi('css/zeiras/StatCard.css'), '.zr-stat-grid { grid-template-columns: repeat(auto-fit,')).toBe(1);
    });
});
