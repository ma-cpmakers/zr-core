import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// v5.89.0 (richiesta 460, voce 5072; lotto 0589 del design system; i Registri del progetto di zr-project a 390 px): ripiegato
// nel menu, il segmentato di Tabs non ha più la fascia incassata né l'ombra della scheda scelta: il pulsante ha il solo filo
// --line-strong, anche senza una scheda scelta; il sottolineato resta com'è. Qui la regola nei due CSS che i moduli importano.

const css = (file: string) => readFileSync(resolve(__dirname, '../css', file), 'utf8');
const regola = (testo: string, selettore: string) => {
    const i = testo.indexOf(`${selettore} {`);
    return i < 0 ? null : testo.slice(i + selettore.length + 2, testo.indexOf('}', i)).trim();
};

describe('lotto 0589: il segmentato ripiegato senza fascia (richiesta 460)', () => {
    for (const file of ['zeiras.css', 'bundle.css']) {
        it(`T1.1 ${file}: il riquadro del menu senza fascia né margine, fuori dal sottolineato`, () => {
            expect(regola(css(file), '.zr-seg-menubox:not(.is-underline)')).toBe('padding: 0; background: none;');
        });

        it(`T1.2 ${file}: il pulsante ha il solo filo --line-strong sul fondo rialzato, senza l'ombra della scheda`, () => {
            const r = regola(css(file), '.zr-seg-menubox:not(.is-underline) > .zr-seg-menu');
            expect(r).toBe('background: var(--surface-raised); box-shadow: inset 0 0 0 1px var(--line-strong);');
            expect(r).not.toContain('shadow-card');
        });

        it(`T1.3 ${file}: la regola viene dopo quella della scheda scelta, che altrimenti le rimetterebbe l'ombra`, () => {
            const t = css(file);
            expect(t.indexOf('.zr-seg-menubox:not(.is-underline) > .zr-seg-menu {')).toBeGreaterThan(t.indexOf('.zr-seg-item.is-active {'));
        });
    }
});
