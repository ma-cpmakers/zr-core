// Voce 4716: il CSS in linea della pagina d'errore minima (resources/errori/pagina.css) esce da `npm run errori`, dai token del
// design system: qui si prova che il file è quello che i token generano, che sta sotto gli 8 KB, e che prende i valori dai token
// (con un token cambiato cambia il file), in chiaro e in scuro.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { cssDellaPaginaDErrore } from '../../scripts/errori-genera.mjs';

const delRepo = (percorso: string) => resolve(dirname(fileURLToPath(import.meta.url)), '../..', percorso);
const token = JSON.parse(readFileSync(delRepo('resources/zeiras/tokens.json'), 'utf8'));

type Colore = { name: string; value: { light: string; dark?: string } };
const colore = (nome: string): Colore['value'] => (token.color.tokens as Colore[]).find((t) => t.name === nome)!.value;

describe('il CSS della pagina d\'errore minima (voce 4716)', () => {
    it('resources/errori/pagina.css è quello che npm run errori genera dai token, sotto gli 8 KB', () => {
        const scritto = readFileSync(delRepo('resources/errori/pagina.css'), 'utf8');

        expect(scritto).toBe(cssDellaPaginaDErrore(token));
        expect(Buffer.byteLength(scritto)).toBeLessThan(8 * 1024);
    });

    it('ha i colori dei token in chiaro e, dentro prefers-color-scheme: dark, in scuro; niente var() di token che la pagina non definisce', () => {
        const css = cssDellaPaginaDErrore(token);
        const [chiaro, scuro] = css.split('@media (prefers-color-scheme: dark)');

        for (const nome of ['surface', 'ink', 'ink-muted', 'pine', 'pine-hover', 'on-pine', 'focus']) {
            expect(chiaro).toContain(`--${nome}: ${colore(nome).light};`);
            expect(scuro).toContain(`--${nome}: ${colore(nome).dark};`);
        }
        const definite = new Set([...css.matchAll(/(--[a-z0-9-]+):/g)].map((m) => m[1]));
        const usate = [...css.matchAll(/var\((--[a-z0-9-]+)\)/g)].map((m) => m[1]);
        expect(usate.filter((v) => !definite.has(v))).toStrictEqual([]);
    });

    it('niente @font-face, url() o @import: la pagina non chiede file; la famiglia è quella dei token, coi caratteri di sistema', () => {
        const css = cssDellaPaginaDErrore(token);

        expect(css).not.toMatch(/@font-face|url\(|@import/);
        expect(css).toContain(`font-family: ${token.type.families.sans};`);
    });

    it('il pulsante ha l\'anello del fuoco del design system e il colore pine; un token cambiato cambia il file', () => {
        const css = cssDellaPaginaDErrore(token);
        expect(css).toMatch(/\.zr-errore-azione:focus-visible \{ outline: \d+px solid var\(--focus\); outline-offset: \d+px; \}/);
        expect(css).toMatch(/\.zr-errore-azione \{[^}]*background: var\(--pine\);[^}]*color: var\(--on-pine\);/);

        const altro = structuredClone(token);
        (altro.color.tokens as Colore[]).find((t) => t.name === 'pine')!.value.light = 'valore-di-prova';
        expect(cssDellaPaginaDErrore(altro)).toContain('--pine: valore-di-prova;');
    });
});
