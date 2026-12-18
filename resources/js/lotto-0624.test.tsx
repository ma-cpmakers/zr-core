import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DealCard } from './zeiras/componenti';

// Lotto 0624 del design system (tag ds-1797570631-a1c0, voce #5268; richiesta 517, R6 della revisione del lotto 0616): la
// trattativa ferma si vede, un'etichetta coral «Ferma» sotto il titolo della DealCard, e non più il solo filo --coral con un testo
// nascosto; coi colori forzati, dove il filo (un'ombra) sparisce, la carta ferma o persa della DealPipeline ha un contorno
// tratteggiato. Deve fallire se le copie derivate restano quelle del tag di prima: «ferma» solo per il lettore di schermo, nessun
// contorno coi colori forzati.

const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const una = (testo: string, regola: string) => testo.split(regola).length - 1;

describe('lotto 0624 del design system (richiesta 517)', () => {
    it('517 «Ferma» si vede sotto il titolo, una volta, e non è un testo nascosto', () => {
        const html = renderToStaticMarkup(createElement(DealCard, { title: 'Rinnovo', amount: 1200, stale: true }));
        expect(una(html, 'zr-deal-stale')).toBe(1);
        expect(html).toMatch(/class="[^"]*zr-deal-stale[^"]*"[^>]*>Ferma</);
        expect(html).not.toMatch(/zr-visually-hidden[^>]*>ferma</i);
        const senza = renderToStaticMarkup(createElement(DealCard, { title: 'Rinnovo', amount: 1200 }));
        expect(senza).not.toContain('zr-deal-stale');
        expect(senza).not.toContain('Ferma');
        // `staleLabel` è il testo che si vede.
        const altro = renderToStaticMarkup(createElement(DealCard, { title: 'Rinnovo', amount: 1200, stale: true, staleLabel: 'Stalled' }));
        expect(altro).toMatch(/zr-deal-stale[^"]*"[^>]*>Stalled</);
    });

    it('517 l\'etichetta sta nel CSS d\'ingresso, il contorno coi colori forzati in quello della DealPipeline', () => {
        expect(una(leggi('css/zeiras.css'), '.zr-deal-stale { align-self: flex-start; }')).toBe(1);
        const css = leggi('css/zeiras/KanbanBoard.css');
        expect(una(css, '@media (forced-colors: active) { :root .zr-lanes .zr-deal:is(.is-stale, .is-stage-lost):not(:focus-visible), :root .zr-card-ghost.zr-deal:is(.is-stale, .is-stage-lost) { border-color: Canvas; outline: var(--border-ring) dashed CanvasText; outline-offset: calc(-1 * var(--border-ring)); } }')).toBe(1);
        expect(leggi('css/zeiras.css')).not.toContain('dashed CanvasText');
    });
});
