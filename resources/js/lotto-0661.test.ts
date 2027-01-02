import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Voce 5603 (lotto 0661 del design system, richiesta 619): col testo ingrandito le righe della barra laterale non si
// sovrappongono e i nomi vanno a capo fra le parole, mai a metà. Le misure vere (testo raddoppiato a 1280 e 390 px, e a testo
// normale nessuna differenza a 1280, 1024 e 390) le prova il banco ~/.local/share/zr-core/revisioni/banco-0661.

const css = readFileSync(resolve(__dirname, '..', 'zeiras/bundle.css'), 'utf8');
const regola = (selettore: string) => {
    const inizio = css.indexOf(`${selettore} {`);
    expect(inizio, selettore).toBeGreaterThanOrEqual(0);
    return css.slice(inizio, css.indexOf('}', inizio));
};
const cresce = /line-height: max\(.+?, [\d.]+em\)/;

describe('lotto 0661: la barra laterale col testo ingrandito', () => {
    it('T1.1 titoli, voci, «Presto», numero e riquadro hanno un\'interlinea che cresce col carattere', () => {
        for (const s of ['.zr-nav-title', '.zr-nav-item', '.zr-nav-soon', '.zr-plan']) {
            expect(regola(s), s).toMatch(cresce);
        }
        expect(css).toMatch(/\.zr-nav-item > \.zr-count \{ line-height: max\(.+?, [\d.]+em\); min-height: \d+px; height: auto; \}/);
    });

    it('T1.3 nella barra a icone il numero resta un tondo di 18 px: la min-height della voce non lo allunga', () => {
        const tondo = 18; // il lato del tondo nella barra a icone (richiesta 618)
        expect(regola(':root :is(.zr-nav-group, .zr-side-foot) > .zr-nav-item > .zr-count')).toContain(`min-height: ${tondo / 16}rem;`); // dal lotto 0716 (richiesta 700) in rem: a 100 % resta di 18, col testo grande cresce
    });

    it('T1.2 i nomi delle voci non si spezzano a metà: niente sillabazione né taglio in mezzo alla parola', () => {
        const stretta = css.slice(css.indexOf('@container zr-voci'), css.indexOf('/* testo ingrandito: il nome intero'));
        expect(stretta).toContain('white-space: normal; overflow-wrap: normal;');
        expect(stretta).not.toMatch(/hyphens: auto|overflow-wrap: anywhere/);
        expect(regola('.zr-side-foot > .zr-nav-item > .zr-nav-label')).toMatch(/overflow-wrap: normal; overflow: hidden; text-overflow: ellipsis;/);
    });
});
