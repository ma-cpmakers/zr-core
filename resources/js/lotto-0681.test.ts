import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Lotto 0681 del design system (voce 6074, richiesta 653 di zr-home). Il banco del lotto sta in
// ~/.local/share/zr-core/revisioni/banco-0681 (React 18 e 19, 390 e 1280 di larghezza, una parola di 105 caratteri senza spazi):
// qui la regola che i moduli prendono dal pacchetto, nel bundle intero, nel CSS dei moduli e in quello diviso che l'ingresso importa.

const fogli = {
    bundle: readFileSync(resolve(__dirname, '../zeiras/bundle.css'), 'utf8'),
    deiModuli: readFileSync(resolve(__dirname, '../css/bundle.css'), 'utf8'),
    diviso: readFileSync(resolve(__dirname, '../css/zeiras.css'), 'utf8'),
};
const delSottotitolo = (css: string) => css.split('\n').filter((riga) => /^\s*\.zr-dialog-desc\s*\{/.test(riga));

describe('lotto 0681', () => {
    it('T1.1 il sottotitolo del Dialog va a capo anche dentro una parola più larga della riga, in ogni foglio', () => {
        for (const [nome, css] of Object.entries(fogli)) {
            const righe = delSottotitolo(css);
            expect(righe, nome).toHaveLength(1);
            expect(righe[0], nome).toMatch(/overflow-wrap:\s*anywhere/);
        }
    });

    it('T1.2 il resto della regola del sottotitolo è quello di prima: margini, colore e carattere', () => {
        for (const [nome, css] of Object.entries(fogli)) {
            expect(delSottotitolo(css)[0], nome).toMatch(/margin: var\(--space-1\) var\(--space-5\) 0; color: var\(--ink-muted\); font-size: 0\.875rem;/);
            expect(delSottotitolo(css)[0], nome).not.toMatch(/word-break|white-space|hyphens/);
        }
    });
});
