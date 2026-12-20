import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// v5.105.0 (voce #5097; lotto 0600 del design system, richiesta 486 di zr-project). Il banco del lotto sta in
// ~/.local/share/zr-core/revisioni/banco-0600 (a 390 px bordo 0, raggio 0, fondo trasparente; a 1280 la cornice di sempre) e nelle
// righe AT.13 e AT.14 di uat-cornice: qui la regola che i moduli prendono dal pacchetto, nel bundle intero, nel CSS dei moduli e in
// quello diviso che l'ingresso importa.

// Senza le schede secondo il riquadro (`cardsBelow`, lotto 0654): ripetono queste, e che siano uguali lo prova lotto-0654.test.tsx.
const bundle = readFileSync(resolve(__dirname, '../zeiras/bundle.css'), 'utf8').replace(/\/\* cardsBelow [\s\S]*?\n\}\n/, '');
const deiModuli = readFileSync(resolve(__dirname, '../css/bundle.css'), 'utf8').replace(/\/\* cardsBelow [\s\S]*?\n\}\n/, '');
const diviso = readFileSync(resolve(__dirname, '../css/zeiras.css'), 'utf8').replace(/\/\* cardsBelow [\s\S]*?\n\}\n/, '');
const regola = '.zr-table-wrap { background: transparent; border: 0; border-radius: 0; box-shadow: none; }';
const cornice = '.zr-table-wrap { background: var(--surface-raised); border: 1px solid var(--line); border-radius: var(--radius-lg); overflow: hidden; }';
const linea = '.zr-table > :where(thead,tbody,tfoot) > tr { padding: var(--space-3) var(--space-4); border-bottom: 1px solid var(--line); }';

// Il blocco @media su più righe che contiene la posizione data: dall'ultimo «@media» prima di lei alla prima riga «}» dopo.
const blocco = (css: string, dove: number) => {
    const inizio = css.lastIndexOf('\n@media', dove) + 1;
    return { testa: css.slice(inizio, css.indexOf('{', inizio)).trim(), corpo: css.slice(inizio, css.indexOf('\n}', inizio)) };
};
// Ogni regola del foglio, senza i commenti, come «selettore { dichiarazioni }», ovunque stia (dentro o fuori da un @media).
const regole = (css: string) =>
    [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]*)\{([^{}]*)\}/g)].map(([, sel, dic]) => ({
        selettori: sel.trim().replace(/\s+/g, ' ').split(/,(?![^(]*\))/).map((x) => x.trim()),
        testo: `${sel.trim().replace(/\s+/g, ' ')} { ${dic.trim()} }`,
        dic,
    }));
// Le regole che danno un bordo, un fondo, un raggio o un'ombra al contenitore stesso (anche discendente, con una classe o un :not).
const delContenitore = (css: string) =>
    regole(css)
        .filter((r) => r.selettori.some((x) => /\.zr-table-wrap(?:[.:][^\s>+~]*)?$/.test(x)) && /(^|;)\s*(border|background|box-shadow)[\w-]*\s*:/.test(r.dic))
        .map((r) => r.testo);
// Le regole che toccano il bordo di una riga della tabella.
const delleRighe = (css: string) =>
    regole(css)
        .filter((r) => r.selettori.some((x) => /\.zr-table\b/.test(x) && /(^|[\s>])(:where\()?tr[^\s>]*\)?$/.test(x)) && /(^|;)\s*border(-bottom)?\s*:/.test(r.dic))
        .map((r) => r.testo);
const panel = '.zr-panel .zr-table-wrap { border: 0; border-radius: 0; margin: calc(-1 * var(--space-4)) calc(-1 * var(--space-5)) calc(-1 * var(--space-5)); }';
const flush = '.zr-table-wrap.is-flush { background: transparent; border: 0; border-radius: 0; box-shadow: none; }';

describe('lotto 0600', () => {
    it('T1.1 sotto i 720 px le schede della DataTable non hanno la cornice del riquadro, e la linea fra le schede resta', () => {
        for (const css of [bundle, deiModuli, diviso]) {
            const dove = css.indexOf(regola);
            // deve fallire se: la regola manca, o le manca uno fra bordo, raggio, fondo e ombra
            expect(dove).toBeGreaterThan(-1);
            const { testa, corpo } = blocco(css, dove);
            // deve fallire se: la regola esce dal blocco dei 720 px (cambierebbe anche sopra) o arriva prima della cornice di sempre
            expect(testa).toBe('@media (max-width: 720px)');
            expect(dove).toBeGreaterThan(css.indexOf(cornice));
            // deve fallire se: un'altra regola, ovunque e con qualunque selettore che finisce sul contenitore, gli rimette o gli
            // toglie un bordo o un fondo (anche .zr-table-wrap:not(.is-flush) prima, o un altro @media dopo)
            expect(delContenitore(css)).toEqual([cornice, panel, regola, flush]);
            // deve fallire se: sparisce la linea da 1 px sotto ogni scheda col padding 12/16, o un'altra regola sulle righe la toglie
            expect(corpo).toContain(linea);
            expect(delleRighe(css)).toEqual([linea]);
        }
    });

    it('T1.2 sopra i 720 px niente cambia: la cornice di sempre, fuori da ogni @media', () => {
        for (const css of [bundle, deiModuli, diviso]) {
            // deve fallire se: la cornice di sempre cambia, o si sposta dentro un @media (nei due CSS dei moduli tutto sta in @layer zeiras)
            expect(css.split(cornice)).toHaveLength(2);
            const prima = css.slice(0, css.indexOf(cornice)).replace(/\/\*[\s\S]*?\*\//g, '');
            expect((prima.match(/\{/g) ?? []).length - (prima.match(/\}/g) ?? []).length).toBe(css.includes('\n@layer zeiras {') ? 1 : 0);
            // deve fallire se: una regola fuori dai 720 px, anche discendente (.zr-main .zr-table-wrap), toglie la cornice a una
            // DataTable senza flush; restano solo il pannello e flush, com'erano
            const sopra = delContenitore(css).filter((r) => r !== regola);
            expect(sopra).toEqual([cornice, panel, flush]);
            expect(blocco(css, css.indexOf(flush)).testa).not.toBe('@media (max-width: 720px)');
        }
    });
});
