// Lotto 0656 (voce 5475, richiesta 610): un dialogo aperto da dentro un riquadro con `@container` copre la finestra anche prima di Chrome 129, Firefox 136 e Safari 18.4.
// Lì un contenitore tiene dentro di sé ciò che è fisso alla finestra: lo prova il banco, con Chrome 113, 128 e 129. Qui, che nessun contenitore resti fuori dalla condizione.
import { readFileSync, readdirSync } from 'node:fs';
import { transform } from 'lightningcss';
import { describe, expect, it } from 'vitest';

const bundle = readFileSync('resources/css/bundle.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const CONDIZIONE = /@supports \(interpolate-size: ?allow-keywords\) or selector\(:has-slotted\) or \(font-width: ?normal\) ?\{/g;
/** I contenitori senza la condizione, ognuno col suo motivo. */
const SENZA_CONDIZIONE = [
    // Dentro hanno solo voci di navigazione, che non aprono niente da sé.
    '.zr-nav-group:not(.is-products)',
    ':is(.zr-nav-group.is-products, .zr-product-menu)',
    // Solo dove c'è `popover`: il suo elenco sta sopra tutto, e non apre dialoghi.
    '.zr-mention.is-inline',
    // La cornice in assistenza: difetto noto, voce 5481.
    '.zr-assist > :not(.zr-assist-bar)',
];

/** Il CSS senza i blocchi della condizione: ciò che vede un browser di prima. */
function diPrima(css: string): string {
    let resto = css;
    for (let trovata = resto.match(CONDIZIONE); trovata; trovata = resto.match(CONDIZIONE)) {
        const inizio = resto.indexOf(trovata[0]);
        let fine = inizio + trovata[0].length;
        for (let aperte = 1; aperte > 0; fine++) {
            if (fine >= resto.length) throw new Error('la condizione non si chiude');
            aperte += resto[fine] === '{' ? 1 : resto[fine] === '}' ? -1 : 0;
        }
        resto = resto.slice(0, inizio) + resto.slice(fine);
    }
    return resto;
}
/** I selettori delle regole che fanno un contenitore, o che con `contain` chiudono dentro di sé ciò che è fisso; anche in una regola annidata. */
function contenitori(css: string): string[] {
    return [...css.matchAll(/(?<![\w-])(?:container(?:-type|-name)?\s*:|contain\s*:[^;}]*\b(?:strict|content|layout|paint)\b)/g)].map((trovata) => {
        let graffa = trovata.index;
        for (let chiuse = 0; graffa >= 0; graffa--) {
            if (css[graffa] === '}') chiuse++;
            if (css[graffa] === '{' && chiuse-- === 0) break;
        }
        return css.slice(0, graffa).split(/[{};]/).at(-1)!.trim();
    });
}
const fuoriPosto = (css: string) => contenitori(diPrima(css)).filter((selettore) => !SENZA_CONDIZIONE.includes(selettore));
const senzaCommenti = (file: string) => readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const tutti = readdirSync('resources/css', { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.css'));

describe('i riquadri con @container nei browser di prima (voce 5475)', () => {
    it('T1.3 nessun contenitore nuovo resta fuori dalla condizione', () => {
        expect(tutti.length).toBeGreaterThan(40);
        expect(tutti.flatMap((file) => fuoriPosto(senzaCommenti(`resources/css/${file}`)).map((selettore) => `${file}: ${selettore}`))).toStrictEqual([]);
        expect([...new Set(tutti.flatMap((file) => contenitori(diPrima(senzaCommenti(`resources/css/${file}`)))))].sort()).toStrictEqual([...SENZA_CONDIZIONE].sort());
        expect(bundle).toContain('@supports selector(:popover-open) { .zr-mention.is-inline { container-type: inline-size; } }');
        // La guardia vede un riquadro aggiunto senza protezione, anche con la forma breve o dentro un @media.
        expect(fuoriPosto(`${bundle}\n.zr-nuovo { min-width: 0; container-type: inline-size; }`)).toStrictEqual(['.zr-nuovo']);
        expect(fuoriPosto(`${bundle}\n@media (min-width: 1px) { .zr-nuovo { container: zr-n / inline-size; } }`)).toStrictEqual(['.zr-nuovo']);
        expect(fuoriPosto('.zr-nuovo { .dentro { color: red; } container-type: inline-size; }')).toStrictEqual(['.zr-nuovo']);
        expect(fuoriPosto('.zr-nuovo { contain: layout paint; }')).toStrictEqual(['.zr-nuovo']);
        expect(fuoriPosto('.zr-nuovo { contain: inline-size; }')).toStrictEqual([]);
    });

    it.each([
        ['SettingsLayout', '.zr-settings', '.zr-settings-grid{'],
        ['SetupFlow', '.zr-setup', '.zr-setup-steps{display:none'],
        ['StatCard', '.zr-stat-grid', '.zr-stat-value{font-size:var(--text-heading-2)'],
        ['RadioGroup', '.zr-radio-group.is-card.is-grid', '.zr-radio-list{grid-template-columns:repeat(auto-fit,'],
    ])('T1.1 %s: il contenitore nella condizione, e senza di lei la forma la decide la finestra', (nome, riquadro, dentro) => {
        const suo = readFileSync(`resources/css/zeiras/${nome}.css`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
        for (const css of [suo, transform({ filename: 'a.css', code: Buffer.from(suo), minify: true, targets: { chrome: 111 << 16, firefox: 114 << 16, safari: (16 << 16) | (4 << 8) } }).code.toString()]) {
            const stretto = css.replace(/\s+/g, '');
            expect(stretto).toContain(`orselector(:has-slotted)or(font-width:normal){${riquadro}{container-type:inline-size`);
            expect(diPrima(css).replace(/\s+/g, '')).not.toContain(`${riquadro}{container-type`);
            // Solo il corpo dei blocchi `@supports not (…)`, fino alla loro graffa.
            const ripiego = stretto.split(/@supportsnot\(\(?interpolate-size:allow-keywords\)[^{]*\{/).slice(1).map((pezzo) => {
                let fine = 0;
                for (let aperte = 1; aperte > 0 && fine < pezzo.length; fine++) aperte += pezzo[fine] === '{' ? 1 : pezzo[fine] === '}' ? -1 : 0;
                return pezzo.slice(0, fine);
            }).join('');
            expect(ripiego).toContain(dentro);
        }
        // Le misure restano quelle del contenitore: la larghezza non la dà il contenuto.
        expect(bundle.split('\n').some((riga) => riga.startsWith(`${riquadro} {`) && riga.includes(' contain: inline-size;'))).toBe(true);
    });
});
