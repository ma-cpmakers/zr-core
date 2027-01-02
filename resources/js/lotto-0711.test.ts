import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Voce 0711 (lotto 0711 del design system, richiesta 693; da zr-pm-ac). Le iniziali dell'Avatar restano dentro il tondo col
// testo ingrandito: il tondo cresce quanto serve, max della misura e 2.125em, anche per --zr-tondo. Al 100% resta 24/32/40.
// L'aspetto lo prova il banco del lotto in Chromium; qui le copie derivate e i CSS generati, uguali alla regola del design
// system. Deve fallire se restano quelli del tag di prima (misure fisse in px).
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
const regola = (css: string, selettore: string) => {
    const i = css.indexOf(selettore);
    expect(i).toBeGreaterThanOrEqual(0);
    return css.slice(i, css.indexOf('}', i));
};

describe('lotto 0711 · iniziali dell’Avatar dentro il tondo (richiesta 693)', () => {
    // Le misure del tondo non si scrivono qui: stanno nel design system. Si controlla che ogni lato sia un max con 2.125em.
    const selettori = ['.zr-avatar-sm {', '.zr-avatar-md {', '.zr-avatar-lg {', '.zr-notif-item .zr-avatar {', ':root .zr-avatar-lg {'];
    const cresce = /(?:width|height|--zr-tondo): max\([^;]+, 2\.125em\);/g;
    it.each(['zeiras/bundle.css', 'css/bundle.css', 'css/zeiras.css'])('693 in %s il tondo cresce col testo', (f) => {
        const css = leggi(f);
        const ds = leggi('zeiras/bundle.css');
        for (const s of selettori) {
            expect(regola(css, s).match(cresce)?.length).toBe(s.startsWith(':root') ? 1 : 2);
            expect(regola(css, s)).toBe(regola(ds, s));
        }
    });
});
