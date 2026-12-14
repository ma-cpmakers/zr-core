import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// v5.104.0 (voce #5099; lotto 0599 del design system, richiesta 485 di zr-cashflow). Il banco del lotto sta in
// ~/.local/share/zr-core/revisioni/banco-0599 (32 px d'altezza come il solo testo): qui la regola che i moduli prendono dal
// pacchetto, nel bundle intero, nel CSS dei moduli e in quello diviso che l'ingresso importa.

const bundle = readFileSync(resolve(__dirname, '../zeiras/bundle.css'), 'utf8');
const deiModuli = readFileSync(resolve(__dirname, '../css/bundle.css'), 'utf8');
const diviso = readFileSync(resolve(__dirname, '../css/zeiras.css'), 'utf8');
const regola = '.zr-btn > span:has(> .zr-icon) { display: inline-flex; align-items: center; gap: var(--space-2); }';

describe('lotto 0599', () => {
    it("T1.1 un'icona fra i figli dell'etichetta del Button sta sulla stessa riga del testo, in ogni contenitore", () => {
        for (const css of [bundle, deiModuli, diviso]) {
            // deve fallire se: la regola manca, o resta solo dentro .zr-bulk, e la freccia va sotto il testo (.zr-icon è un blocco)
            expect(css).toContain(regola);
            expect(css).toContain('.zr-icon { display: block; flex: none; }');
            // deve fallire se: la regola arriva prima del .zr-icon di sempre, che la coprirebbe
            expect(css.indexOf(regola)).toBeGreaterThan(css.indexOf('.zr-icon { display: block;'));
        }
    });

    it("T1.2 gli altri pulsanti non cambiano: la regola tocca solo un'etichetta con un'icona figlia", () => {
        for (const css of [bundle, deiModuli, diviso]) {
            // deve fallire se: la regola prende ogni span del Button, o .zr-icon diventa inline per tutti
            const righe = css.split('\n').filter((riga) => riga.includes('span:has(> .zr-icon)'));
            expect(righe).toHaveLength(1);
            expect(righe[0].startsWith(regola)).toBe(true);
            expect(css).not.toMatch(/\.zr-btn\s+span\s*\{/);
            expect(css).toContain('.zr-btn { text-decoration: none; box-sizing: border-box; }');
        }
    });
});
