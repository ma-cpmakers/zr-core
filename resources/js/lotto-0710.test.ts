import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Voce 0710 (lotto 0710 del design system, richiesta 692; da zr-cashflow). Il numero della campanella dell'AppShell cresce col
// testo: la pillola è alta e larga almeno 1rem, interlinea 1, centrata in flex, e a 320 px col testo al 200% il numero resta
// dentro. L'aspetto lo prova il banco del lotto in Chromium; qui le copie derivate e i CSS generati, uguali alla regola del
// design system. Deve fallire se restano quelli del tag di prima (misure fisse, senza flex e senza interlinea 1).
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');

describe('lotto 0710 · numero della campanella (richiesta 692)', () => {
    it.each(['zeiras/bundle.css', 'css/bundle.css', 'css/zeiras.css'])('692 in %s la pillola cresce col testo', (f) => {
        const css = leggi(f);
        const i = css.indexOf('.zr-bell-count {');
        const regola = css.slice(i, css.indexOf('}', i));
        expect(i).toBeGreaterThanOrEqual(0);
        expect(regola).toContain('display: flex; align-items: center; justify-content: center; min-width:');
        expect(regola).toContain('line-height: 1;');
        const ds = leggi('zeiras/bundle.css');
        const j = ds.indexOf('.zr-bell-count {');
        expect(regola).toBe(ds.slice(j, ds.indexOf('}', j)));
    });
});
