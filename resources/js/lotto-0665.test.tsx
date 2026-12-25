import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Voce 5732 (lotto 0665 del design system, richiesta 628; da zr-aiboard). A 390 px col dito «Indietro» del DetailPanel è alto 44 px
// sul pulsante, non solo sull'area invisibile del tocco. Le misure vere col dito e col mouse le prova il banco del lotto in Chromium;
// qui la regola, nel bundle e nel CSS diviso che le pagine caricano.
const fogli = {
    bundle: readFileSync(resolve(__dirname, '..', 'zeiras/bundle.css'), 'utf8'),
    zeiras: readFileSync(resolve(__dirname, '..', 'css/zeiras.css'), 'utf8'),
};

// I blocchi @media su una riga, o aperti su più righe fino alla graffa a inizio riga, che nominano «Indietro».
function blocchi(css: string): { condizione: string; corpo: string }[] {
    const trovati: { condizione: string; corpo: string }[] = [];
    for (const m of css.matchAll(/@media ([^{]+)\{/g)) {
        const inizio = m.index! + m[0].length;
        let profondita = 1;
        let i = inizio;
        while (profondita > 0 && i < css.length) {
            if (css[i] === '{') profondita++;
            else if (css[i] === '}') profondita--;
            i++;
        }
        const corpo = css.slice(inizio, i - 1);
        if (corpo.includes('.zr-detail-back')) trovati.push({ condizione: m[1].trim(), corpo });
    }
    return trovati;
}

describe.each(Object.entries(fogli))('lotto 0665: «Indietro» del DetailPanel al tocco (%s)', (_nome, css) => {
    it('T1.1 sotto i 720 px col dito «Indietro» è alto almeno 44 px sul pulsante (deve fallire se i 44 li dà solo l\'::after)', () => {
        const alTocco = blocchi(css).filter((b) => /pointer: coarse/.test(b.condizione) && /max-width: 720px/.test(b.condizione));
        expect(alTocco).toHaveLength(1);
        expect(alTocco[0].corpo).toMatch(/\.zr-detail-head \.zr-detail-back \{ min-height: 44px; \}/);
    });

    it('T1.2 col mouse niente cambia: fuori dal blocco del tocco «Indietro» non ha un\'altezza sua', () => {
        const fuori = blocchi(css).filter((b) => !/pointer: coarse/.test(b.condizione));
        for (const b of fuori) expect(b.corpo).not.toMatch(/\.zr-detail-back[^{]*\{[^}]*(min-)?height/);
        expect(css.replace(/@media[^{]+\{[^]*?\n\}|@media[^{]+\{[^\n]*\}\s*\}/g, '')).not.toMatch(/\.zr-detail-back[^{]*\{[^}]*height/);
    });

    it('T1.3 sopra i 720 px «Indietro» resta nascosto: il blocco del tocco non lo mostra', () => {
        expect(css).toContain('.zr-detail-back { display: none; }');
        for (const b of blocchi(css).filter((x) => /pointer: coarse/.test(x.condizione))) {
            expect(b.condizione).toMatch(/max-width: 720px/);
            expect(b.corpo).not.toMatch(/\.zr-detail-back[^{]*\{[^}]*display/);
        }
    });
});
