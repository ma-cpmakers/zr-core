import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Voce 0715 (lotto 0715 del design system, richiesta 699; zr-aiboard, /projects/{id}): l'etichetta accanto al titolo della
// PageHeader e della RecordHeader cresce col suo testo, alta almeno 22 px: a 22 px fissi, col testo al 200 %, «Draft» usciva
// dalla pillola e toccava la riga del titolo. L'aspetto lo prova il banco del lotto in Chromium e WebKit, con React 18 e 19;
// qui la copia derivata e i CSS generati. Deve fallire col tag di prima.

const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', '..', percorso), 'utf8');
const SELETTORE = '.zr-page-title > .zr-label, .zr-record-title > .zr-label {';

describe('lotto 0715 · etichetta accanto al titolo che cresce col testo (richiesta 699)', () => {
    it.each(['resources/zeiras/bundle.css', 'resources/css/bundle.css', 'resources/css/zeiras.css'])('T1.1 %s ha la regola, senza altezza fissa', (file) => {
        const css = leggi(file);
        const i = css.indexOf(SELETTORE);
        expect(i).toBeGreaterThanOrEqual(0);
        const regola = css.slice(i, css.indexOf('}', i));
        expect(regola).toContain('height: auto');
        expect(regola).toContain('min-height: 22px');
        expect(regola).toContain('box-sizing: border-box');
    });

    it('T1.2 la regola viene dopo quella di .zr-label, che resta a 22 px per ogni altra etichetta', () => {
        const css = leggi('resources/css/zeiras.css');
        const base = css.search(/\.zr-label\s*\{[^}]*height:\s*22px/);
        expect(base).toBeGreaterThanOrEqual(0);
        expect(css.indexOf(SELETTORE)).toBeGreaterThan(base);
    });
});
