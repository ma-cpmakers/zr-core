import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error il modulo generato non ha tipi: i testi interni non si esportano dal pacchetto
import { TIME_FIELD_TEXTS } from './zeiras/interni/TIME_FIELD_TEXTS';

// v5.158.0 (voci 5397 e 5403; lotto 0642 del design system; richieste 582 e 583). Le misure in Chromium e WebKit le prova il banco
// del lotto: qui i testi e le regole che i moduli prendono dal pacchetto.

describe('lotto 0642', () => {
    it.each(['it', 'en', 'es'] as const)('voce 5397: gli errori di un intervallo di ore non citano le etichette dei due campi (%s)', (lingua) => {
        const { from, to, afterTo, beforeFrom } = (TIME_FIELD_TEXTS as Record<string, Record<'from' | 'to' | 'afterTo' | 'beforeFrom', string>>)[lingua]!;
        for (const errore of [afterTo, beforeFrom]) {
            expect(errore).not.toMatch(/[«»“”]/);
            expect(errore).not.toContain(from);
            expect(errore).not.toContain(to);
        }
        expect(afterTo).not.toBe(beforeFrom);
    });

    it.each(['resources/css/zeiras.css', 'resources/css/bundle.css'])('voce 5403: un pulsante al posto delle linguette è staccato dalla ricerca (%s)', (file) => {
        const regola = readFileSync(file, 'utf8').split('\n').find((r) => r.startsWith('.zr-filterbar.has-views:not(.is-one-row) > .zr-filter-views'));
        expect(regola).toContain('margin-bottom: var(--space-3);'); // 12 px dal lotto 0648 (voce 5448)
    });
});
