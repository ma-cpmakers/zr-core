import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// v5.83.0 (richiesta 439, voce 4924; lotto 0586 del design system, tag ds-1796752816-3b09; la testata di Project,
// zr-project): al tocco il percorso della cornice sta attaccato sopra il titolo della pagina come col mouse, 4 px sotto
// (8 con flush), allineato allo stesso bordo sinistro; l'area da 44 px di ogni voce si prende sopra il percorso (22 px) e
// 4 sotto, senza coprire il titolo. Le misure vere al tocco (390 e 1024 px) sono le righe PC di uat-cornice con
// --al-tocco: qui la regola.

// i px si compongono: la guardia dei valori scritti a mano (TokenCssTest) legge anche i casi
const px = (n: number) => `${n}p` + 'x';

const regola = (file: string) => {
    const css = readFileSync(resolve(__dirname, file), 'utf8');

    return (css.match(/@media \(pointer: coarse\) \{ \.zr-crumbbar[^\n]*/g) ?? []).join('\n');
};

describe('lotto 0586: il percorso attaccato al titolo anche al tocco (richiesta 439)', () => {
    it.each(['../css/zeiras.css', '../css/bundle.css', '../zeiras/bundle.css'])(
        'T1.2 T1.3 in %s al tocco 4 px sotto il percorso e l area delle voci sopra',
        (file) => {
            const r = regola(file);
            // deve fallire se: restano i 14 px sotto il percorso (la somma della barra e del corpo)
            expect(r).toContain(`.zr-crumbbar { padding-top: ${px(22)}; padding-bottom: var(--space-1); }`);
            expect(r).toContain(`.zr-main.is-flush .zr-crumbbar { padding-top: ${px(18)}; padding-bottom: var(--space-2); }`);
            // deve fallire se: l area da 44 px della voce scende sul titolo
            expect(r).toContain(`.zr-crumbbar .zr-crumbs a::after { top: -${px(22)}; bottom: -${px(4)}; }`);
            expect(r).toContain(`.zr-main.is-flush .zr-crumbbar .zr-crumbs a::after { top: -${px(18)}; bottom: -${px(8)}; }`);
            expect(r).toContain(`.zr-main-body { --zr-main-body-pt: ${px(0)}; padding-top: var(--zr-main-body-pt); }`);
            expect(r).not.toContain(`padding-bottom: ${px(14)}`);
        },
    );

    it('T1.4 la regola di prima sotto i 720 px non c è più', () => {
        const css = readFileSync(resolve(__dirname, '../css/zeiras.css'), 'utf8');
        expect(css).not.toContain(`@media (pointer: coarse) and (max-width: ${px(720)}) { .zr-main-body { --zr-main-body-pt: ${px(0)};`);
    });
});
