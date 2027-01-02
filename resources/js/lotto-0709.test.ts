import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Voce 0709 (lotto 0709 del design system, richieste 690 e 691; da zr-aiboard). Il Pager con una sola dimensione di pagina non
// mostra il selettore (690); Precedente, Successiva e i numeri sono 44×44 a ogni larghezza, anche col mouse (691). L'aspetto lo
// prova il banco del lotto in Chromium (44×44 a 320/390/1280 px, testo al 100 e al 200%); qui le copie derivate e i CSS generati.
// Deve fallire se restano quelli del tag di prima.
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
const CSS = ['zeiras/bundle.css', 'css/zeiras/Pager.css'];
const COMANDI = '.zr-pager-prev, .zr-pager-next, .zr-pager-page {';

describe('lotto 0709 · Pager (richieste 690 e 691)', () => {
    it.each(['zeiras/bundle.js', 'js/zeiras/Pager.js'])('690 in %s il selettore della dimensione c\'è solo con più di una scelta', (f) => {
        expect(leggi(f)).toContain("sizes.length > 1 ? h('div', { className: 'zr-pager-size' }");
    });
    it.each(CSS)('691 in %s i comandi sono 44×44 a ogni larghezza, non 36 fissi', (f) => {
        const css = leggi(f);
        const i = css.indexOf(COMANDI);
        const regola = css.slice(i, css.indexOf('}', i));
        expect(i).toBeGreaterThanOrEqual(0);
        expect(regola).toContain('min-width: 44px; min-height: 44px;');
        expect(regola).not.toContain('height: 36px');
        expect(css).toContain('@media (pointer: coarse) { .zr-pager-size select { min-height: 44px; min-width: 44px; } }');
    });
    it('il Pager.css porta ancora il grigio dei comandi spenti al passaggio (non trattenuto in zeiras.css)', () => {
        expect(leggi('css/zeiras/Pager.css')).toContain('.zr-pager [aria-disabled="true"]:hover { background: none; }');
        expect(leggi('css/zeiras.css')).not.toContain('.zr-pager [aria-disabled="true"]:hover');
    });
});
