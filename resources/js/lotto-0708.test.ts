import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Voce 0708 (lotto 0708 del design system, richieste 688 e 689; da zr-cashflow, spagnolo a 320 px col testo al 200% e
// spaziatura del testo, sì di zr-pm-ac 01/01). Campi e select di Field con altezze minime che crescono col testo; azioni del
// DetailPanel che vanno a capo. L'aspetto lo prova il banco del lotto in Chromium (zero tagli e zero fuori a 320/390/1280 px);
// qui le copie derivate e i CSS generati. Deve fallire se restano quelli del tag di prima.
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
const CSS = ['zeiras/bundle.css', 'css/bundle.css', 'css/zeiras.css'];
const regola = (css: string, selettore: string) => {
    const i = css.indexOf(selettore + ' {');
    return i < 0 ? '' : css.slice(i, css.indexOf('}', i) + 1);
};

describe('lotto 0708 · Field con altezze minime (richiesta 688)', () => {
    it.each(CSS)('688.1 in %s campo e select hanno min-height 40, non height fissa', (f) => {
        const r = regola(leggi(f), '.zr-input input, .zr-select select');
        expect(r).toContain('min-height: 40px');
        expect(r).toContain('height: auto');
        expect(r).not.toMatch(/[^-]height: 40px/);
    });
    it.each(CSS)('688.2 in %s al tocco min-height 44, non height', (f) => {
        const css = leggi(f);
        expect(css).toContain('@media (pointer: coarse) { .zr-input input, .zr-select select { min-height: 44px; padding-block: 11px; } }');
        expect(css).not.toContain('.zr-select select { height: 44px; }');
    });
    it.each([...CSS, 'css/zeiras/Pager.css'])('688.3 in %s il select del Pager ha min-height 36', (f) => {
        const css = leggi(f);
        if (!css.includes('.zr-pager-size select')) return;
        const r = regola(css, '.zr-pager-size select');
        expect(r).toContain('min-height: 36px');
        expect(r).not.toMatch(/[^-]height: 36px/);
    });
});

describe('lotto 0708 · azioni del DetailPanel a capo (richiesta 689)', () => {
    it.each(CSS)('689.1 in %s .zr-detail-actions va a capo e si stringe', (f) => {
        const r = regola(leggi(f), '.zr-detail-actions');
        expect(r).toContain('flex-wrap: wrap');
        expect(r).toContain('min-width: 0');
        expect(r).not.toContain('flex: none');
    });
});
