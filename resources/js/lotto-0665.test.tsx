import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Voce 5732 (lotto 0665 del design system, richiesta 628; da zr-aiboard). A 390 px col dito «Indietro» del DetailPanel è alto 44 px
// sul pulsante, non solo sull'area invisibile del tocco. Le misure vere col dito e col mouse le prova il banco del lotto in Chromium;
// qui la regola, nel bundle e nel CSS diviso che le pagine caricano.
const fogli = {
    bundle: readFileSync(resolve(__dirname, '..', 'zeiras/bundle.css'), 'utf8'),
    zeiras: readFileSync(resolve(__dirname, '..', 'css/zeiras.css'), 'utf8'),
    'bundle diviso': readFileSync(resolve(__dirname, '..', 'css/bundle.css'), 'utf8'),
};

// I blocchi @media, con le graffe bilanciate: quelli che nominano «Indietro», e il CSS che resta fuori da tutti.
function blocchi(css: string, tutti = false): { condizione: string; corpo: string; da: number; a: number }[] {
    const trovati: { condizione: string; corpo: string; da: number; a: number }[] = [];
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
        if (tutti || corpo.includes('.zr-detail-back')) trovati.push({ condizione: m[1].trim(), corpo, da: m.index!, a: i });
    }
    return trovati;
}

function fuoriDaiMedia(css: string): string {
    let resto = '';
    let da = 0;
    for (const b of blocchi(css, true)) {
        if (b.da < da) continue; // un @media dentro un altro è già tolto col suo
        resto += css.slice(da, b.da);
        da = b.a;
    }
    return resto + css.slice(da);
}

describe.each(Object.entries(fogli))('lotto 0665: «Indietro» del DetailPanel al tocco (%s)', (_nome, css) => {
    it('T1.1 sotto i 720 px col dito «Indietro» è alto almeno 44 px sul pulsante (deve fallire se i 44 li dà solo l\'::after)', () => {
        const alTocco = blocchi(css).filter((b) => /pointer: coarse/.test(b.condizione) && /max-width: 720px/.test(b.condizione));
        expect(alTocco).toHaveLength(1);
        expect(alTocco[0].corpo).toMatch(/\.zr-detail-head \.zr-detail-back \{ min-height: 44px; \}/);
        // due classi contro una della regola del pulsante piccolo, e dopo di lei: vince comunque
        const piccolo = /\.zr-btn-sm \{ min-height: (\d+)px;/.exec(css);
        expect(piccolo).not.toBeNull();
        expect(Number(piccolo![1])).toBeLessThan(44);
        expect(piccolo!.index).toBeLessThan(css.indexOf('.zr-detail-head .zr-detail-back { min-height: 44px; }'));
    });

    it('T1.2 col mouse niente cambia: fuori dal blocco del tocco «Indietro» non ha un\'altezza sua', () => {
        const fuori = blocchi(css).filter((b) => !/pointer: coarse/.test(b.condizione));
        for (const b of fuori) expect(b.corpo).not.toMatch(/\.zr-detail-back[^{]*\{[^}]*(min-)?height/);
        expect(fuoriDaiMedia(css)).not.toMatch(/\.zr-detail-back[^{]*\{[^}]*height/);
    });

    it('T1.3 sopra i 720 px «Indietro» resta nascosto: il blocco del tocco non lo mostra', () => {
        // fuori da ogni @media nascosto; lo mostra solo il blocco dei 720 px
        expect(fuoriDaiMedia(css)).toContain('.zr-detail-back { display: none; }');
        const mostrano = blocchi(css).filter((b) => /\.zr-detail-back \{ display: (?!none)/.test(b.corpo));
        expect(mostrano.map((b) => b.condizione)).toEqual(['(max-width: 720px)']);
        for (const b of blocchi(css).filter((x) => /pointer: coarse/.test(x.condizione))) {
            expect(b.condizione).toMatch(/max-width: 720px/);
            expect(b.corpo).not.toMatch(/\.zr-detail-back[^{]*\{[^}]*display/);
        }
    });
});
