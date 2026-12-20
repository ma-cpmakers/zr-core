// Lotto 0655 (voce 5473, richiesta 609): le schede secondo il riquadro (`cardsBelow`) solo dove un dialogo aperto da una cella copre la finestra.
// Nei browser di prima (Chrome 128) un contenitore tiene dentro di sé ciò che è fisso alla finestra: lo prova il banco, con Chrome 113, 128 e 129.
import { readFileSync } from 'node:fs';
import { transform } from 'lightningcss';
import { describe, expect, it } from 'vitest';

const css = readFileSync('resources/css/zeiras/DataTable.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const CONDIZIONE = /@supports \(interpolate-size: ?allow-keywords\) or selector\(:has-slotted\) or \(font-width: ?normal\) ?\{/;
/** Il CSS senza il blocco della condizione: ciò che vede un browser di prima. */
const senzaCondizione = (testo: string) => {
    const inizio = testo.search(CONDIZIONE);
    let aperte = 0;
    for (let i = testo.indexOf('{', inizio); i < testo.length; i++) {
        if (testo[i] === '{') aperte++;
        if (testo[i] === '}' && --aperte === 0) return testo.slice(0, inizio) + testo.slice(i + 1);
    }
    throw new Error('la condizione non si chiude');
};

describe('DataTable con cardsBelow nei browser di prima (voce 5473)', () => {
    it.each([
        ['nei sorgenti', css],
        [
            'dopo il minificatore della build',
            transform({ filename: 'a.css', code: Buffer.from(css), minify: true, targets: { chrome: 111 << 16, firefox: 114 << 16, safari: (16 << 16) | (4 << 8) } }).code.toString(),
        ],
    ])('T1.3 %s il contenitore e le larghezze che gli servono stanno solo dentro la condizione', (_, testo) => {
        expect(testo).toMatch(CONDIZIONE);
        const diPrima = senzaCondizione(testo);
        expect(testo).toMatch(/container: ?zr-table-fit ?\/ ?inline-size/);
        expect(diPrima).not.toMatch(/container(-type|-name)?:/);
        expect(diPrima).not.toContain('--zr-fit');
        // In una griglia `1fr 200px` Firefox 133 la allargava oltre il contenitore (revisione, R1).
        expect(diPrima).not.toMatch(/\.zr-table-fit ?\{[^}]*(inline-size|[^-]width):/);
        expect(diPrima).toContain('.zr-table-fit-in');
    });
});
