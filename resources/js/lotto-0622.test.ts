import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Lotto 0622 del design system (richiesta 526, voce #5261): il Calendar del mese sposta un evento anche col dito e con la penna,
// con le righe del tocco delle lavagne (TOUCH_WAIT, touchState). Lo stato del tocco resta uno, in interni/TOUCH_WAIT.js, accanto
// a touchPress, che prende le schede delle lavagne e ne fa il fantasma con la classe `zr-card-ghost`, propria della lavagna.
// Il CSS della lavagna (resources/css/zeiras/KanbanBoard.css) lo importa chi usa touchPress, non il modulo dello stato: il Calendar,
// che usa lo stato ma non touchPress, non porta i 10 kB della lavagna. Deve fallire se interni/TOUCH_WAIT.js importa il CSS della
// lavagna (quarta lettura del lotto, N5), o se una lavagna non lo riceve più.

const zeiras = resolve(__dirname, 'zeiras');
const leggi = (file: string) => readFileSync(file, 'utf8');

/** I file che un modulo di resources/js/zeiras raggiunge con i suoi import statici, lui compreso. */
function raggiunti(modulo: string, visti = new Set<string>()): Set<string> {
    if (visti.has(modulo)) return visti;
    visti.add(modulo);
    if (!modulo.endsWith('.js')) return visti;
    for (const [, da] of leggi(modulo).matchAll(/^import (?:[^'"]+ from )?'([^']+)';$/gm)) {
        if (da === 'react') continue;
        const file = resolve(dirname(modulo), da);
        raggiunti(da.endsWith('.css') ? file : `${file}.js`, visti);
    }

    return visti;
}

const lavagna = resolve(__dirname, '..', 'css/zeiras/KanbanBoard.css');

describe('lotto 0622 del design system (richiesta 526)', () => {
    it('526 il Calendar usa lo stato del tocco delle lavagne', () => {
        expect(leggi(resolve(zeiras, 'Calendar.js'))).toMatch(/import \{[^}]*touchState[^}]*\} from '\.\/interni\/TOUCH_WAIT';/);
    });

    it('526 il CSS della lavagna arriva a chi usa touchPress e non al Calendar (N5)', () => {
        expect(leggi(resolve(zeiras, 'interni/TOUCH_WAIT.js'))).not.toContain('KanbanBoard.css');
        expect(raggiunti(resolve(zeiras, 'Calendar.js'))).not.toContain(lavagna);
        for (const nome of ['KanbanBoard', 'DealPipeline', 'interni/useTouchDrag']) {
            expect(raggiunti(resolve(zeiras, `${nome}.js`)), nome).toContain(lavagna);
        }
    });
});
