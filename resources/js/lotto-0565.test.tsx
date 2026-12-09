import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// v5.59.0 (lotto 0565 del design system, tag ds-1796608168-383a). Richiesta 429 (voce 4843, sì di zr-pm-70 07/12): la casella
// del Checkbox col raggio radius-xs (3 px) al posto di radius-sm (7 px), quadrata come nel mockup di Project.

const regola = (file: string): string => {
    const css = readFileSync(resolve(__dirname, file), 'utf8');
    const riga = css.split('\n').find((r) => r.startsWith('.zr-check-box {'));
    expect(riga, `${file}: la regola .zr-check-box`).toBeDefined();
    return riga!;
};

describe('lotto 0565 · la casella del Checkbox a 3 px (richiesta 429)', () => {
    for (const file of ['../css/zeiras.css', '../css/bundle.css']) {
        it(`T1.1 in ${file.slice(7)} la casella ha border-radius var(--radius-xs), non radius-sm`, () => {
            const r = regola(file);
            expect(r).toContain('border-radius: var(--radius-xs);');
            expect(r).not.toContain('radius-sm');
        });
    }

    it('T1.2 radius-xs è più stretto di radius-sm, e i token lo dicono della casella', () => {
        const json = JSON.parse(readFileSync(resolve(__dirname, '../zeiras/tokens.json'), 'utf8')) as {
            radius: { tokens: { name: string; value: string; usage?: string }[] };
        };
        const raggio = (nome: string) => json.radius.tokens.find((t) => t.name === nome);
        const xs = raggio('radius-xs'), sm = raggio('radius-sm');
        expect(parseFloat(xs?.value ?? '')).toBeLessThan(parseFloat(sm?.value ?? ''));
        expect(xs?.usage).toContain('Checkbox');
    });
});
