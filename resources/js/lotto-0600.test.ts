import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// v5.105.0 (voce #5097; lotto 0600 del design system, richiesta 486 di zr-project). Il banco del lotto sta in
// ~/.local/share/zr-core/revisioni/banco-0600 (a 390 px bordo 0, raggio 0, fondo trasparente; a 1280 la cornice di sempre) e nelle
// righe AT.13 e AT.14 di uat-cornice: qui la regola che i moduli prendono dal pacchetto, nel bundle intero, nel CSS dei moduli e in
// quello diviso che l'ingresso importa.

const bundle = readFileSync(resolve(__dirname, '../zeiras/bundle.css'), 'utf8');
const deiModuli = readFileSync(resolve(__dirname, '../css/bundle.css'), 'utf8');
const diviso = readFileSync(resolve(__dirname, '../css/zeiras.css'), 'utf8');
const regola = '.zr-table-wrap { background: transparent; border: 0; border-radius: 0; box-shadow: none; }';
const cornice = '.zr-table-wrap { background: var(--surface-raised); border: 1px solid var(--line); border-radius: var(--radius-lg); overflow: hidden; }';
const linea = '.zr-table > :where(thead,tbody,tfoot) > tr { padding: var(--space-3) var(--space-4); border-bottom: 1px solid var(--line); }';

// Il blocco @media su più righe che contiene la posizione data: dall'ultimo «@media» prima di lei alla prima riga «}» dopo.
const blocco = (css: string, dove: number) => {
    const inizio = css.lastIndexOf('\n@media', dove) + 1;
    return { testa: css.slice(inizio, css.indexOf('{', inizio)).trim(), corpo: css.slice(inizio, css.indexOf('\n}', inizio)) };
};
// Ogni riga che dà al contenitore della tabella un bordo, un fondo, un raggio o un'ombra.
const delContenitore = (css: string) =>
    css.split('\n').filter((riga) => /(^\s*|[{},;]\s*)\.zr-table-wrap\s*\{[^}]*(border|background|radius|shadow)/.test(riga));

describe('lotto 0600', () => {
    it('T1.1 sotto i 720 px le schede della DataTable non hanno la cornice del riquadro, e la linea fra le schede resta', () => {
        for (const css of [bundle, deiModuli, diviso]) {
            // deve fallire se: la regola manca, o le manca uno fra bordo, raggio, fondo e ombra
            const righe = delContenitore(css).filter((riga) => riga.trimStart().startsWith('.zr-table-wrap { background: transparent'));
            expect(righe).toHaveLength(1);
            expect(righe[0].trimStart().startsWith(regola)).toBe(true);
            const dove = css.indexOf(regola);
            const { testa, corpo } = blocco(css, dove);
            // deve fallire se: la regola esce dal blocco dei 720 px (cambierebbe anche sopra) o arriva prima della cornice di sempre
            expect(testa).toBe('@media (max-width: 720px)');
            expect(dove).toBeGreaterThan(css.indexOf(cornice));
            // deve fallire se: sparisce la linea da 1 px sotto ogni scheda, col padding 12/16
            expect(corpo).toContain(linea);
            // deve fallire se: un'altra regola dopo, nello stesso blocco, rimette al contenitore un bordo o un fondo
            expect(delContenitore(corpo.slice(corpo.indexOf(regola) + regola.length))).toEqual([]);
        }
    });

    it('T1.2 sopra i 720 px niente cambia: la cornice di sempre, fuori da ogni @media', () => {
        for (const css of [bundle, deiModuli, diviso]) {
            // deve fallire se: la cornice di sempre cambia, o si sposta dentro un @media (nei due CSS dei moduli tutto sta in @layer zeiras)
            expect(css.split(cornice)).toHaveLength(2);
            const prima = css.slice(0, css.indexOf(cornice)).replace(/\/\*[\s\S]*?\*\//g, '');
            expect((prima.match(/\{/g) ?? []).length - (prima.match(/\}/g) ?? []).length).toBe(css.includes('\n@layer zeiras {') ? 1 : 0);
            // deve fallire se: un'altra regola senza contenitore toglie la cornice anche sopra i 720 px
            const fuori = delContenitore(css).filter((riga) => !riga.startsWith('  '));
            expect(fuori).toEqual([cornice]);
        }
    });
});
