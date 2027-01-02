import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Voce 0712 (lotto 0712 del design system, richieste 694-697; da zr-pm-ac). 694: il nome del modulo nella barra in alto sotto
// i 720 px va a capo fra le parole, mai col trattino, e se non ci sta scende su una seconda riga della barra; 695: la barra di
// stato a finestra stretta e testo grande è l'ultima riga dell'area che scorre (is-flow), e piegata non accavalla «Altro»;
// 696: il Pager sotto i 640 px con le sole frecce e «Pagina n di N» mai a capo; 697: StatGrid con `framed`.
// L'aspetto lo prova il banco del lotto in Chromium; qui le copie derivate e i CSS generati, uguali alla regola del design
// system. Deve fallire se restano quelli del tag di prima.
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
const regola = (css: string, selettore: string) => {
    const i = css.indexOf(selettore);
    expect(i).toBeGreaterThanOrEqual(0);
    return css.slice(i, css.indexOf('}', i));
};
// L'ultima regola col selettore: la 694 sta nella barra stretta, dopo quella di sempre.
const ultima = (css: string, selettore: string) => {
    const i = css.lastIndexOf(selettore);
    expect(i).toBeGreaterThanOrEqual(0);
    return css.slice(i, css.indexOf('}', i));
};

describe('lotto 0712 · barra in alto, barra di stato, Pager e StatGrid (richieste 694-697)', () => {
    const selettori = [
        '.zr-top-product {',
        '.zr-statusbar.is-folded {',
        '.zr-main-body > .zr-main-status.is-flow {',
        '.zr-stat-grid.is-framed {',
        '.zr-stat-grid:not(.is-framed) > .zr-stat {',
    ];
    it.each(['zeiras/bundle.css', 'css/bundle.css', 'css/zeiras.css'])('694-697 in %s come nel design system', (f) => {
        // In zeiras.css le regole della StatGrid e del Pager stanno nei CSS divisi, che il modulo di ognuno importa.
        const css = f === 'css/zeiras.css' ? [f, 'css/zeiras/StatCard.css', 'css/zeiras/Pager.css'].map(leggi).join('\n') : leggi(f);
        const ds = leggi('zeiras/bundle.css');
        for (const s of selettori) expect(regola(css, s)).toBe(regola(ds, s));
        // 694: nella barra stretta il nome va a capo intero, mai spezzato col trattino
        expect(ultima(css, '.zr-top-product {')).toBe(ultima(ds, '.zr-top-product {'));
        expect(ultima(css, '.zr-top-product {')).toContain('hyphens: none;');
        expect(ultima(css, '.zr-top-product {')).toContain('white-space: normal;');
        // 695: piegata, «Altro» va sotto
        expect(regola(css, '.zr-statusbar.is-folded {')).toContain('flex-wrap: wrap;');
        // 696: sotto i 640 px «Pagina n di N» resta su una riga
        expect(css).toContain('@media (max-width: 639px)');
        expect(css).not.toContain('.zr-pager-size label, .zr-pager-of { white-space: normal; }');
    });

    it('697 StatGrid accetta `framed` nei tipi e lo mette nella classe', () => {
        expect(leggi('zeiras/index.d.ts')).toContain('StatGrid(props: { label: string; children?: React.ReactNode; framed?: boolean;');
        expect(leggi('js/zeiras/StatGrid.js')).toContain("p.framed && 'is-framed'");
    });

    it('695 la barra di stato sa quando stare nel flusso', () => {
        expect(leggi('js/zeiras/interni/statusInFlow.js')).toContain('window.innerWidth <= 720');
    });
});
