import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// v5.104.0 (voce #5099; lotto 0599 del design system, richiesta 485 di zr-cashflow). Il banco del lotto sta in
// ~/.local/share/zr-core/revisioni/banco-0599 (32 px d'altezza come il solo testo): qui la regola che i moduli prendono dal
// pacchetto, nel bundle intero, nel CSS dei moduli e in quello diviso che l'ingresso importa.

const bundle = readFileSync(resolve(__dirname, '../zeiras/bundle.css'), 'utf8');
const deiModuli = readFileSync(resolve(__dirname, '../css/bundle.css'), 'utf8');
const diviso = readFileSync(resolve(__dirname, '../css/zeiras.css'), 'utf8');
// Dal lotto 0676 (richiesta 645, voce #5875) senza :has: la classe zr-btn-iconspan la mette il Button sull'etichetta con un'icona figlia.
const regola = '.zr-btn > span.zr-btn-iconspan { display: inline-flex; align-items: center; gap: var(--space-2); }';

// Ogni riga che prende uno span figlio di .zr-btn, e ogni .zr-icon senza contenitore: in questo lotto una sola per gruppo.
const delButton = (css: string) => css.split('\n').filter((riga) => /\.zr-btn\s*>?\s*span/.test(riga));
const iconeNude = (css: string) => css.split('\n').filter((riga) => /(^|[{},;]\s*)\.zr-icon\s*\{/.test(riga));

describe('lotto 0599', () => {
    it("T1.1 un'icona fra i figli dell'etichetta del Button sta sulla stessa riga del testo, in ogni contenitore", () => {
        for (const css of [bundle, deiModuli, diviso]) {
            // deve fallire se: la regola manca, o resta solo dentro .zr-bulk (la riga non comincia con .zr-btn), e la freccia va sotto il testo
            const righe = delButton(css);
            expect(righe).toHaveLength(1);
            expect(righe[0].startsWith(regola)).toBe(true);
            // deve fallire se: un'altra regola sullo span del Button (anche dopo, a pari specificità) gli rimette display: block
            expect(css.split(regola)).toHaveLength(2);
            // deve fallire se: la regola arriva prima del .zr-icon di sempre
            expect(css.indexOf(regola)).toBeGreaterThan(css.indexOf('.zr-icon { display: block; flex: none; }'));
        }
    });

    it("T1.2 gli altri pulsanti non cambiano: la regola tocca solo un'etichetta con un'icona figlia", () => {
        for (const css of [bundle, deiModuli, diviso]) {
            // deve fallire se: una regola prende ogni span del Button (.zr-btn > span, .zr-btn span)
            expect(delButton(css).filter((riga) => !riga.startsWith(regola))).toEqual([]);
            // deve fallire se: .zr-icon diventa inline per tutti (un secondo .zr-icon senza contenitore)
            expect(iconeNude(css)).toEqual(['.zr-icon { display: block; flex: none; }']);
            expect(css).toContain('.zr-btn { text-decoration: none; box-sizing: border-box; }');
        }
    });
});
