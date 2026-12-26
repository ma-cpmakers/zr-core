import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SetupCard } from './zeiras/componenti';

// Voce 5744 (lotto 0667 del design system, richiesta 630; da zr-aiboard #5728). Al tocco il pulsante della SetupCard è alto
// almeno 44 px sul pulsante, non solo nell'area invisibile del tocco; col mouse resta il Button md di prima. Le misure vere col
// dito e col mouse le prova il banco del lotto in Chromium; qui la regola, nel bundle e nel CSS diviso che le pagine caricano.
const fogli = {
    bundle: readFileSync(resolve(__dirname, '..', 'zeiras/bundle.css'), 'utf8'),
    zeiras: readFileSync(resolve(__dirname, '..', 'css/zeiras.css'), 'utf8'),
    'bundle diviso': readFileSync(resolve(__dirname, '..', 'css/bundle.css'), 'utf8'),
};

// dal lotto 0670 (richiesta 634) la stessa regola vale anche per i pulsanti del piede del SetupFlow
const REGOLA = '.zr-setupcard > .zr-btn, .zr-setup-foot .zr-btn { min-height: 44px; }';

// I blocchi @media, con le graffe bilanciate: quelli che nominano il pulsante della carta, e il CSS che resta fuori da tutti.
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
        if (tutti || corpo.includes('.zr-setupcard')) trovati.push({ condizione: m[1].trim(), corpo, da: m.index!, a: i });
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

describe.each(Object.entries(fogli))('lotto 0667: il pulsante della SetupCard al tocco (%s)', (_nome, css) => {
    it('T1.1 col dito il pulsante della carta è alto almeno 44 px sul pulsante (deve fallire se i 44 li dà solo l\'area del tocco)', () => {
        const alTocco = blocchi(css).filter((b) => b.condizione === '(pointer: coarse)' && b.corpo.includes(REGOLA));
        expect(alTocco).toHaveLength(1);
        // e non dentro un altro @media, che lo limiterebbe a certe larghezze
        const tutti = blocchi(css, true);
        expect(tutti.filter((b) => b.da < alTocco[0].da && b.a > alTocco[0].a)).toEqual([]);
        // due classi contro una del Button md, e dopo di lei: vince comunque, a ogni larghezza
        const medio = /\.zr-btn-md \{ min-height: (\d+)px;/.exec(css);
        expect(medio).not.toBeNull();
        expect(Number(medio![1])).toBeLessThan(44);
        expect(medio!.index).toBeLessThan(css.indexOf(REGOLA));
    });

    it('T1.2 col mouse niente cambia: fuori dal blocco del tocco il pulsante della carta non ha un\'altezza sua', () => {
        for (const b of blocchi(css).filter((x) => !/pointer: coarse/.test(x.condizione))) {
            expect(b.corpo).not.toMatch(/\.zr-setupcard[^{]*\.zr-btn[^{]*\{[^}]*height/);
        }
        expect(fuoriDaiMedia(css)).not.toMatch(/\.zr-setupcard[^{]*\.zr-btn[^{]*\{[^}]*height/);
    });
});

describe('lotto 0667: la regola prende il pulsante della carta', () => {
    it('T1.1 il Button è figlio diretto della section .zr-setupcard (deve fallire se un involucro lo toglie dal selettore)', () => {
        const html = renderToStaticMarkup(
            createElement(SetupCard, { steps: [{ id: 'a', title: 'Le date', done: true }, { id: 'b', title: 'Il luogo', done: false }], onOpen: () => {} }),
        );
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const pulsanti = doc.querySelectorAll('.zr-setupcard > .zr-btn');
        expect(pulsanti).toHaveLength(1);
        expect(pulsanti[0].tagName).toBe('BUTTON');
    });
});
