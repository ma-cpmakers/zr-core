import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// v5.89.0 (richiesta 460, voce 5072; lotto 0589 del design system; i Registri del progetto di zr-project a 390 px): ripiegato
// nel menu, il segmentato di Tabs non ha più la fascia incassata né l'ombra della scheda scelta: il pulsante ha il solo filo
// --line-strong, anche senza una scheda scelta; il sottolineato resta com'è. Qui la regola nei due CSS che i moduli importano.

const css = (file: string) => readFileSync(resolve(__dirname, '../css', file), 'utf8');
// la regola il cui selettore è proprio questo, non una che lo contiene in coda (lotto 0608: «.zr-board-subviews .zr-seg {»)
const inizio = (css: string, selettore: string) => {
    for (let i = css.indexOf(`${selettore} {`); i >= 0; i = css.indexOf(`${selettore} {`, i + 1)) {
        const prima = css.slice(0, i).trimEnd();
        if (prima === '' || /(\}|\*\/|\{)$/.test(prima)) return i;
    }
    return -1;
};
const regola = (testo: string, selettore: string) => {
    const i = inizio(testo, selettore);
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

        it(`T1.1 ${file}: la regola del riquadro viene dopo quella di size="sm", che ha lo stesso peso e gli darebbe 2 px di margine`, () => {
            const t = css(file);
            expect(t.indexOf('.zr-seg-menubox:not(.is-underline) {')).toBeGreaterThan(t.indexOf('.zr-seg.is-sm {'));
        });

        it(`T1.3 ${file}: la fila che entra e il sottolineato restano come prima`, () => {
            const t = css(file);
            expect(regola(t, '.zr-seg')).toContain('background: var(--surface-sunken)');
            expect(regola(t, '.zr-seg-item.is-active')).toContain('var(--shadow-card)');
            expect(regola(t, '.zr-seg.is-underline')).toBe('background: none; padding: 0; gap: var(--space-4); border-radius: 0;');
            expect(regola(t, '.zr-seg.is-underline .zr-seg-item.is-active')).toBe('background: none; box-shadow: none; border-bottom-color: var(--pine);');
        });
    }
});
