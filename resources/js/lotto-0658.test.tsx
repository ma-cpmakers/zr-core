// Lotto 0658 (voce 5474, richiesta 613): nelle schede della DataTable una cella vuota non si mostra, e con lei la sua etichetta.
// Le schede le fanno le regole dentro @media (max-width: 720px) e @container zr-table-fit: la regola nuova sta in tutti e due, e solo lì.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const REGOLA = '.zr-table > tbody > tr > td:not([colspan]):is(:empty, [data-empty]):not(#_) { display: none; }';

/** Per ogni volta che la regola compare, l'intestazione del blocco che la contiene (senza i commenti, che possono avere graffe). */
const blocchi = (file: string): string[] => {
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const pila: string[] = [];
    const trovati: string[] = [];
    let inizio = 0;
    for (let i = 0; i < css.length; i++) {
        if (css.startsWith(REGOLA, i)) trovati.push(pila.at(-1) ?? '');
        if (css[i] === '{') { pila.push(css.slice(inizio, i).trim()); inizio = i + 1; }
        else if (css[i] === '}') { pila.pop(); inizio = i + 1; }
        else if (css[i] === ';') inizio = i + 1;
    }
    return trovati;
};

describe('voce 5474: la cella vuota nelle schede della DataTable', () => {
    it('T1.1 e T1.3 la regola sta nelle schede da finestra e in quelle da riquadro, nei CSS che si installano', () => {
        const FINESTRA = '@media (max-width: 720px)';
        const RIQUADRO = '@container zr-table-fit (max-width: 239.9px)';
        for (const file of ['resources/css/bundle.css', 'resources/zeiras/bundle.css']) expect(blocchi(file), file).toStrictEqual([FINESTRA, RIQUADRO]);
        // Divisi: le schede da finestra nel CSS di tutti, quelle da riquadro nel CSS della DataTable.
        expect(blocchi('resources/css/zeiras.css')).toStrictEqual([FINESTRA]);
        expect(blocchi('resources/css/zeiras/DataTable.css')).toStrictEqual([RIQUADRO]);
    });

    it('T1.2 fuori dalle schede non c’è: la tabella larga resta com’è', () => {
        for (const file of ['resources/css/bundle.css', 'resources/css/zeiras.css', 'resources/css/zeiras/DataTable.css']) {
            const volte = readFileSync(file, 'utf8').split(REGOLA).length - 1;
            expect(volte, file).toBe(blocchi(file).length);
        }
    });

    it('T1.3 nell’elenco la DataTable segna ancora data-empty la cella senza niente dentro', () => {
        expect(readFileSync('resources/js/zeiras/DataTable.js', 'utf8')).toContain("td.toggleAttribute('data-empty', vuota)");
    });
});
