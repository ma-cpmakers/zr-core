import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import casi from '../../tests/aspetto/casi.json';
import { color } from '../zeiras/tokens.json';
import { aspettoPubblico, PaginaPubblica, rapportoDiContrasto, type AspettoPubblico } from './aspetto';

// Voce #4225 (richiesta 342). I colori dei casi stanno in tests/aspetto/casi.json, la tabella che legge anche Pest
// (tests/Feature/AspettoTest.php): qui non si scrive un colore a mano (TokenCssTest, T3.2).

const aspetti = casi.aspetti as AspettoPubblico[];
const delTema = (nome: string, tema: 'light' | 'dark') => color.tokens.find((token) => token.name === nome)?.value[tema] ?? '';
const daVariabile = (variabili: Record<string, string>, nome: string) => variabili[`--${nome}`] ?? '';

describe('rapportoDiContrasto: il calcolo di WCAG 2.x sui colori #rrggbb (A1)', () => {
    it.each(casi.rapporti)('$a su $b → $rapporto, nei due versi', ({ a, b, rapporto }) => {
        expect(Math.round(rapportoDiContrasto(a, b) * 100) / 100).toBe(rapporto);
        expect(Math.round(rapportoDiContrasto(b, a) * 100) / 100).toBe(rapporto);
    });

    it.each(casi.non_validi)('«%s» non è un colore #rrggbb: lo dice con un errore', (colore) => {
        expect(() => rapportoDiContrasto(colore, casi.rapporti[0]?.a ?? '')).toThrow(RangeError);
    });
});

describe('aspettoPubblico: le variabili dei token per il contenitore (A3)', () => {
    it.each(aspetti)('$tema, sfondo $sfondo, principale $principale: i testi a 4,5:1, il fuoco e il bordo dei campi a 3:1', (aspetto) => {
        const { variabili, leggibile } = aspettoPubblico(aspetto);
        const fondo = daVariabile(variabili, 'surface');
        const pine = daVariabile(variabili, 'pine');

        expect(fondo).toBe(aspetto.sfondo ?? delTema('surface', aspetto.tema === 'scuro' ? 'dark' : 'light'));
        expect(pine).toBe(aspetto.principale ?? delTema('pine', aspetto.tema === 'scuro' ? 'dark' : 'light'));
        const testi = ['ink', 'ink-muted'].flatMap((testo) => ['surface', 'surface-raised', 'surface-sunken']
            .map((fondoDelTesto) => rapportoDiContrasto(daVariabile(variabili, testo), daVariabile(variabili, fondoDelTesto))));
        const colPrincipale = [
            rapportoDiContrasto(pine, fondo),
            rapportoDiContrasto(pine, daVariabile(variabili, 'pine-soft')),
            rapportoDiContrasto(daVariabile(variabili, 'on-pine'), pine),
        ];

        // Leggibile vuol dire: ogni testo a 4,5:1, sullo sfondo, sulle superfici rialzate, sul principale e col principale.
        expect(leggibile).toBe([...testi, ...colPrincipale].every((rapporto) => rapporto >= 4.5));
        for (const segno of ['focus', 'line-strong']) {
            expect(rapportoDiContrasto(daVariabile(variabili, segno), fondo)).toBeGreaterThanOrEqual(3);
        }
        // Il chiaro e lo scuro sono valori dei token, non colori nuovi, e fra i due c'è quello col rapporto più alto.
        for (const [nome, sopraA] of [['ink', fondo], ['on-pine', pine]] as const) {
            const iDue = [delTema(nome, 'light'), delTema(nome, 'dark')];
            expect(iDue).toContain(daVariabile(variabili, nome));
            expect(rapportoDiContrasto(daVariabile(variabili, nome), sopraA)).toBe(Math.max(...iDue.map((uno) => rapportoDiContrasto(uno, sopraA))));
        }
    });

    it('il principale sotto 4,5:1 sullo sfondo dà leggibile falso; gli altri casi con un principale scelto lo danno vero', () => {
        const illeggibile = casi.illeggibile as AspettoPubblico;
        expect(rapportoDiContrasto(illeggibile.principale ?? '', illeggibile.sfondo ?? '')).toBeLessThan(4.5);
        expect(aspettoPubblico(illeggibile).leggibile).toBe(false);
        expect(aspetti.filter((aspetto) => aspettoPubblico(aspetto).leggibile).length).toBeGreaterThanOrEqual(6);
    });

    it.each([['chiaro', 'light'], ['scuro', 'dark']] as const)('senza sfondo né principale, %s: i token del tema, come zeiras-token.css', (tema, deiToken) => {
        const { dataTheme, variabili, leggibile } = aspettoPubblico({ tema, sfondo: null, principale: null });

        expect(dataTheme).toBe(deiToken);
        expect(leggibile).toBe(true);
        for (const token of color.tokens) {
            expect(variabili[`--${token.name}`]).toBe(token.value[deiToken].replace(/^\{([a-z0-9-]+)\}$/, 'var(--$1)'));
        }
    });

    it('uno sfondo o un principale che non è #rrggbb è un errore detto', () => {
        for (const colore of casi.non_validi) {
            expect(() => aspettoPubblico({ tema: 'chiaro', sfondo: colore, principale: null })).toThrow(RangeError);
            expect(() => aspettoPubblico({ tema: 'chiaro', sfondo: null, principale: colore })).toThrow(RangeError);
        }
    });
});

describe('PaginaPubblica: data-theme e le variabili sul contenitore soltanto (A4)', () => {
    let radice: ReturnType<typeof createRoot> | null = null;

    afterEach(() => {
        act(() => radice?.unmount());
        radice = null;
        document.body.innerHTML = '';
    });

    it('dentro lo sfondo e il principale del workspace; fuori, su :root e su body, niente; nessun foglio di stile in più', () => {
        const aspetto = aspetti[4] as AspettoPubblico;
        const fogli = document.styleSheets.length;
        const stili = document.querySelectorAll('style').length;
        document.body.innerHTML = '<p id="fuori">fuori</p><main id="pagina"></main>';
        radice = createRoot(document.getElementById('pagina') as HTMLElement);
        act(() => radice?.render(<PaginaPubblica aspetto={aspetto}><a href="#prenota" id="dentro">Prenota</a></PaginaPubblica>));

        const contenitore = document.querySelector('[data-theme]') as HTMLElement;
        expect(contenitore.getAttribute('data-theme')).toBe('dark');
        expect(contenitore.contains(document.getElementById('dentro'))).toBe(true);
        expect(contenitore.style.getPropertyValue('--surface')).toBe(aspetto.sfondo);
        expect(contenitore.style.getPropertyValue('--pine')).toBe(aspetto.principale);
        expect(contenitore.style.getPropertyValue('background')).toBe('var(--surface)');
        expect(document.getElementById('fuori')?.closest('[style]')).toBeNull();
        expect(document.documentElement.getAttribute('style')).toBeNull();
        expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
        expect(document.body.getAttribute('style')).toBeNull();
        expect([document.styleSheets.length, document.querySelectorAll('style').length]).toStrictEqual([fogli, stili]);
    });
});
