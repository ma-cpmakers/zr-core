import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// v5.117.0 (voce #5195; lotto 0609 del design system, richiesta 497, sì di zr-pm-ac 16/12). La striscia a sinistra di una
// carta colorata (496) aveva la tinta del fondo, pastello: 1,2-1,6:1 sulla carta bianca. Dal lotto 0609 ha un token suo per
// tinta, `--card-<tinta>-filo`, almeno 3,2:1 su `--surface-raised` e su `--surface` nel suo tema; fondi e campioni invariati.

const leggi = (p: string) => readFileSync(resolve(__dirname, p), 'utf8');
const TINTE = ['rose', 'peach', 'sand', 'lemon', 'lime', 'mint', 'sage', 'aqua', 'azure', 'lavender', 'lilac', 'stone'];
type Token = { name: string; value: { light: string; dark: string } };
const token = (JSON.parse(leggi('../zeiras/tokens.json')).color.tokens as Token[]).reduce<Record<string, Token['value']>>(
    (tutti, t) => ({ ...tutti, [t.name]: t.value }),
    {},
);

// Il rapporto di contrasto di WCAG 2.2 fra due colori «#rrggbb».
const luce = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrasto = (a: string, b: string) => {
    const [x, y] = [luce(a), luce(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
};

// L'impronta dei 24 fondi al tag ds-1797410943-522c (lotto 0608), nell'ordine di TINTE: T1.3 li vuole uguali. È un'impronta e
// non i colori, perché un valore dei token non si scrive a mano nel codice (TokenCssTest).
const FONDI_DEL_0608 = '682e159637520018ac3039cfccfa8cfd500ad62d47308dc04f6c71a604f5bb6c';

describe('lotto 0609: la striscia delle carte colorate si vede (richiesta 497)', () => {
    it('T1.1 dodici token --card-<tinta>-filo, ognuno almeno 3,2:1 su surface-raised e su surface nel suo tema', () => {
        const sotto: string[] = [];
        for (const t of TINTE) {
            const filo = token[`card-${t}-filo`];
            expect(filo, `card-${t}-filo`).toBeDefined();
            for (const tema of ['light', 'dark'] as const)
                for (const fondo of ['surface-raised', 'surface'])
                    if (contrasto(filo[tema], token[fondo][tema]) < 3.2) sotto.push(`${t} ${tema} su ${fondo}`);
        }
        expect(sotto).toEqual([]);
    });

    it('T1.2 la striscia della carta colorata usa il filo della sua tinta, nel bundle, nel CSS dei moduli e in quello diviso', () => {
        for (const css of [leggi('../zeiras/bundle.css'), leggi('../css/bundle.css'), leggi('../css/zeiras.css')]) {
            for (const t of TINTE) {
                expect(css).toContain(`.zr-card.is-card-${t} { --zr-card-tint: var(--card-${t}-filo); }`);
                expect(css).not.toContain(`--zr-card-tint: var(--card-${t});`);
            }
            expect(css).toContain('box-shadow: inset calc(var(--border-rule) * 1.5) 0 0 var(--zr-card-tint, var(--ink-muted))');
        }
    });

    it('T1.3 i fondi --card-<tinta> restano quelli del lotto 0608, e i campioni del selettore restano pastello', () => {
        const fondi = JSON.stringify(TINTE.map((t) => [token[`card-${t}`].light, token[`card-${t}`].dark]));
        expect(createHash('sha256').update(fondi).digest('hex')).toBe(FONDI_DEL_0608);
        for (const campioni of [leggi('../css/zeiras/ColorPicker.css'), leggi('../css/bundle.css'), leggi('../zeiras/bundle.css')]) for (const t of TINTE) {
            expect(campioni).toContain(`.zr-color-dot.is-card-${t} { background: var(--card-${t}); }`);
            expect(campioni).not.toMatch(new RegExp(`\\.zr-color-dot\\.is-card-${t} \\{[^}]*--card-${t}-filo`));
        }
    });

    it('T1.4 le 24 variabili nel CSS dei token che la build installa, nei due temi, e nel tema di Tailwind', () => {
        const variabili = leggi('../css/zeiras-token.css');
        const chiaro = variabili.slice(0, variabili.indexOf(':root[data-theme="dark"]'));
        const scuro = variabili.slice(variabili.indexOf(':root[data-theme="dark"]'), variabili.indexOf('@media (prefers-color-scheme: dark)'));
        const sistema = variabili.slice(variabili.indexOf('@media (prefers-color-scheme: dark)'));
        const tailwind = leggi('../css/zeiras-tailwind.css');
        for (const t of TINTE) {
            const { light, dark } = token[`card-${t}-filo`] ?? { light: '-', dark: '-' };
            expect(chiaro).toContain(`--card-${t}-filo: ${light};`);
            expect(scuro).toContain(`--card-${t}-filo: ${dark};`);
            expect(sistema).toContain(`--card-${t}-filo: ${dark};`);
            expect(tailwind).toContain(`--color-card-${t}-filo: var(--card-${t}-filo);`);
        }
    });
});
