import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Voce 5604 (lotto 0662 del design system): testo e interlinea in rem, perché crescano col carattere scelto nel browser
// (WCAG 1.4.4). Le misure vere (16 px identico al byte, 0 testi fermi a 20 px, nessun taglio nuovo, sulle pagine dei moduli a
// 1280, 1024 e 390 px) le prova il banco ~/.local/share/zr-core/revisioni/banco-0662.

const css = resolve(__dirname, '..', 'css');
const fogli: Record<string, string> = {
    'zeiras/bundle.css': readFileSync(resolve(__dirname, '..', 'zeiras/bundle.css'), 'utf8'),
    // anche i fogli scritti a mano (rimedi, movimento, assistenza…) e la pagina d'errore: revisione della PR #410, R3
    'errori/pagina.css': readFileSync(resolve(__dirname, '..', 'errori/pagina.css'), 'utf8'),
};
for (const f of readdirSync(css)) {
    if (f.endsWith('.css')) fogli[`css/${f}`] = readFileSync(resolve(css, f), 'utf8');
}
for (const f of readdirSync(resolve(css, 'zeiras'))) {
    if (f.endsWith('.css')) fogli[`css/zeiras/${f}`] = readFileSync(resolve(css, 'zeiras', f), 'utf8');
}

// Le misure scritte così: la guardia dei valori a mano (TokenCssTest) legge anche i casi.
const px = (n: number) => `${n}px`;
const rem = (n: number) => `${n / 16}rem`;

// I px che restano, ognuno col suo motivo: valgono solo come minimo accanto a una misura che cresce col carattere.
const ammessi: [RegExp, string][] = [
    [new RegExp(`^max\\(${px(16)}, [\\d.]+em\\)$`), 'interlinea che cresce col carattere, almeno 16 px (lotto 0661, richiesta 619)'],
    [new RegExp(`^max\\(var\\(--text-body--line-height, ${px(20)}\\), [\\d.]+em\\)$`), 'come sopra, col token del corpo'],
    [new RegExp(`^max\\(1em, ${px(16)}\\)$`), 'al tocco un campo almeno a 16 px, che iOS non ingrandisce (richiesta 247)'],
];

const inPx = (testo: string) => {
    const fuori: string[] = [];
    for (const m of testo.matchAll(/(?<![\w-])(font-size|line-height|font)\s*:\s*([^;}]+)/g)) {
        const valore = m[2].replace(/\s*!important$/, '').trim();
        if (!/\d+(\.\d+)?px/.test(valore)) continue;
        if (ammessi.some(([forma]) => forma.test(valore))) continue;
        fuori.push(`${m[1]}: ${valore}`);
    }
    return fuori;
};

describe('lotto 0662: testo e interlinea in rem', () => {
    it('T1.2 nessun font-size, line-height o font in px fuori dall\'elenco dei minimi col motivo', () => {
        for (const [nome, testo] of Object.entries(fogli)) {
            expect(inPx(testo), nome).toEqual([]);
        }
    });

    it('T1.2 la guardia vede una regola in px rimessa, anche nella forma breve', () => {
        expect(inPx(`.a { font-size: ${px(13)}; }`)).toEqual([`font-size: ${px(13)}`]);
        expect(inPx(`.a { line-height: ${px(18)}; }`)).toEqual([`line-height: ${px(18)}`]);
        expect(inPx(`.a { font: 600 ${px(12)}/${px(16)} var(--font-sans); }`)).toHaveLength(1);
        expect(inPx(`.a { line-height: max(${px(16)}, 1.33em); font-size: ${rem(12)}; }`)).toEqual([]);
    });

    it('T1.2 i token dei testi sono in rem', () => {
        const token = readFileSync(resolve(css, 'zeiras-token.css'), 'utf8');
        const testi = [...token.matchAll(/--text-[\w-]+:\s*([^;]+);/g)].map((m) => m[1]);
        expect(testi.length).toBeGreaterThan(0);
        expect(testi.filter((v) => /\d+(\.\d+)?px/.test(v))).toEqual([]);
    });
});
