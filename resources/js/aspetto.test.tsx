import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import casi from '../../tests/aspetto/casi.json';
import { color } from '../zeiras/tokens.json';
import { aspettoPubblico, PaginaPubblica, rapportoDiContrasto, siLeggeBene, type AspettoPubblico } from './aspetto';

// Voce #4225 (richiesta 342). I colori dei casi stanno in tests/aspetto/casi.json, la tabella che legge anche Pest
// (tests/Feature/AspettoTest.php): qui non si scrive un colore a mano (TokenCssTest, T3.2).

const aspetti = casi.aspetti as AspettoPubblico[];
const delTema = (nome: string, tema: 'light' | 'dark') => color.tokens.find((token) => token.name === nome)?.value[tema] ?? '';

describe('rapportoDiContrasto: il calcolo di WCAG 2.x sui colori #rrggbb (A1)', () => {
    it.each(casi.rapporti)('$a su $b → $rapporto, nei due versi', ({ a, b, rapporto }) => {
        expect(Math.round(rapportoDiContrasto(a, b) * 100) / 100).toBe(rapporto);
        expect(Math.round(rapportoDiContrasto(b, a) * 100) / 100).toBe(rapporto);
    });

    it.each(casi.non_validi)('«%s» non è un colore #rrggbb: lo dice con un errore', (colore) => {
        expect(() => rapportoDiContrasto(colore, casi.rapporti[0]?.a ?? '')).toThrow(RangeError);
    });
});

/** Il valore di una variabile, coi rimandi (`var(--coral)`) seguiti fino al colore. */
const risolto = (variabili: Record<string, string>, nome: string): string => {
    const valore = variabili[`--${nome}`] ?? '';
    const rimando = /^var\(--([a-z0-9-]+)\)$/.exec(valore);

    return rimando ? risolto(variabili, rimando[1] ?? '') : valore;
};

describe('aspettoPubblico: le variabili dei token per il contenitore (A3)', () => {
    /** Ogni testo che i componenti scrivono sullo sfondo, gli stati compresi, e quelli sopra il principale e la sua tinta. */
    const testi = (variabili: Record<string, string>) => [
        ...['ink', 'ink-muted', 'danger', 'warning', 'info', 'success', 'coral', 'sky', 'citrus-ink', 'tang-text', 'plum', 'indigo', 'rose', 'pine']
            .map((testo) => [testo, 'surface']),
        ...['surface-raised', 'surface-sunken', 'pine-soft'].map((fondo) => ['ink', fondo]),
        ['pine', 'pine-soft'],
        ['on-pine', 'pine'],
        ['on-pine', 'pine-hover'],
    ].map(([testo, fondo]) => rapportoDiContrasto(risolto(variabili, testo ?? ''), risolto(variabili, fondo ?? '')));

    it.each(aspetti)('$tema, sfondo $sfondo, principale $principale: leggibile solo coi testi a 4,5:1; il fuoco e il bordo dei campi sempre a 3:1', (aspetto) => {
        const { variabili, leggibile, sotto, dataTheme } = aspettoPubblico(aspetto);
        const fondo = risolto(variabili, 'surface');
        const pine = risolto(variabili, 'pine');

        expect(fondo).toBe(aspetto.sfondo ?? delTema('surface', dataTheme));
        expect(pine).toBe(aspetto.principale ?? delTema('pine', dataTheme));
        expect(leggibile).toBe(testi(variabili).every((rapporto) => rapporto >= 4.5));
        expect(leggibile).toBe(sotto.length === 0);
        for (const segno of ['focus', 'line-strong']) {
            expect(rapportoDiContrasto(risolto(variabili, segno), fondo)).toBeGreaterThanOrEqual(3);
        }
        // La famiglia dei token è quella il cui testo si legge meglio sullo sfondo; senza sfondo, quella del tema.
        const famiglie = (['light', 'dark'] as const).map((tema) => rapportoDiContrasto(delTema('ink', tema), fondo));
        expect(dataTheme).toBe(aspetto.sfondo === null ? (aspetto.tema === 'scuro' ? 'dark' : 'light') : (famiglie[0] ?? 0) >= (famiglie[1] ?? 0) ? 'light' : 'dark');
        expect(risolto(variabili, 'ink')).toBe(delTema('ink', dataTheme));
        // Il testo sul principale è uno dei due dei token, quello col rapporto più alto.
        const iDue = [delTema('on-pine', 'light'), delTema('on-pine', 'dark')];
        expect(iDue).toContain(risolto(variabili, 'on-pine'));
        expect(rapportoDiContrasto(risolto(variabili, 'on-pine'), pine)).toBe(Math.max(...iDue.map((uno) => rapportoDiContrasto(uno, pine))));
    });

    it('il principale sotto 4,5:1 sullo sfondo dà leggibile falso, e `sotto` dice perché; gli aspetti leggibili della tabella lo sono', () => {
        const illeggibile = casi.illeggibile as AspettoPubblico;
        expect(rapportoDiContrasto(illeggibile.principale ?? '', illeggibile.sfondo ?? '')).toBeLessThan(4.5);
        expect(aspettoPubblico(illeggibile).leggibile).toBe(false);
        expect(aspettoPubblico(illeggibile).sotto).toContain('--pine su --surface');
        expect((casi.leggibili as AspettoPubblico[]).filter((aspetto) => !aspettoPubblico(aspetto).leggibile)).toStrictEqual([]);
    });

    it('`sotto` nomina gli stati coi loro nomi: un errore che non si legge è «--danger su --surface»', () => {
        const rosa = casi.aspetti.find((aspetto) => aspetto.principale !== null && aspetto.sfondo !== null && !aspettoPubblico(aspetto as AspettoPubblico).sotto.every((coppia) => !coppia.startsWith('--danger ')));
        expect(rosa).toBeDefined();
        expect(aspettoPubblico(rosa as AspettoPubblico).sotto).toContain('--danger su --surface');
    });

    // Revisione (N2): ogni token che aspettoPubblico confronta arriva a un colore #rrggbb in tutti e due i temi, coi rimandi seguiti.
    // Un riallineamento del design system che ne fa un'altra forma fa rosso qui, e non sulle pagine pubbliche.
    it.each(['light', 'dark'] as const)('i token che si confrontano sono colori #rrggbb nel tema %s', (tema) => {
        const variabili = aspettoPubblico({ tema: tema === 'dark' ? 'scuro' : 'chiaro', sfondo: null, principale: null }).variabili;
        const confrontati = ['surface', 'surface-raised', 'surface-sunken', 'pine', 'pine-soft', 'pine-hover', 'on-pine', 'focus', 'line-strong',
            'ink', 'ink-muted', 'danger', 'warning', 'info', 'success', 'coral', 'sky', 'citrus-ink', 'tang-text', 'plum', 'indigo', 'rose'];
        const deiToken = (nome: string) => delTema(nome, tema);

        expect(confrontati.filter((nome) => !/^#[0-9a-f]{6}$/i.test(risolto(variabili, nome)))).toStrictEqual([]);
        expect(confrontati.filter((nome) => deiToken(nome) === '')).toStrictEqual([]);
    });

    it.each([['chiaro', 'light'], ['scuro', 'dark']] as const)('senza sfondo né principale, %s: i token del tema, come zeiras-token.css', (tema, deiToken) => {
        const { dataTheme, variabili, leggibile } = aspettoPubblico({ tema, sfondo: null, principale: null });

        expect(dataTheme).toBe(deiToken);
        expect(leggibile).toBe(true);
        for (const token of color.tokens) {
            expect(variabili[`--${token.name}`]).toBe(token.value[deiToken].replace(/^\{([a-z0-9-]+)\}$/, 'var(--$1)'));
        }
    });

    it('`aspetto_pubblico` null (il workspace non ha scelto: contratto della voce 4211) vale l\'aspetto di partenza, il tema chiaro senza colori', () => {
        const partenza = aspettoPubblico({ tema: 'chiaro', sfondo: null, principale: null });

        expect(aspettoPubblico(null)).toEqual(partenza);
        expect(partenza.dataTheme).toBe('light');
        expect(partenza.leggibile).toBe(true);
    });

    it('uno sfondo o un principale che non è #rrggbb vale come non scelto, senza errore: la pagina si disegna, e non è leggibile', () => {
        for (const colore of casi.non_validi) {
            const conSfondo = aspettoPubblico({ tema: 'chiaro', sfondo: colore, principale: null });
            const conPrincipale = aspettoPubblico({ tema: 'scuro', sfondo: null, principale: colore });
            expect([conSfondo.leggibile, conSfondo.sotto, conSfondo.variabili['--surface']]).toStrictEqual([false, ['sfondo'], delTema('surface', 'light')]);
            expect([conPrincipale.leggibile, conPrincipale.sotto, conPrincipale.variabili['--pine']]).toStrictEqual([false, ['principale'], delTema('pine', 'dark')]);
        }
    });

    // Voce 4702 (zr-pm-70 04/12): nel design system `--success` rimanda a `--pine`; col principale del workspace «Fatto» prendeva il
    // suo colore (in un tema ambra, lo stesso di «In attesa»). Gli stati restano quelli del design system.
    it.each(aspetti.filter((aspetto) => aspetto.principale !== null))('$tema, principale $principale: «Fatto» resta il verde del design system, non il principale', (aspetto) => {
        const { dataTheme, variabili } = aspettoPubblico(aspetto);

        expect(risolto(variabili, 'pine')).toBe(aspetto.principale);
        expect(risolto(variabili, 'success')).toBe(delTema('pine', dataTheme));
        expect(risolto(variabili, 'success-soft')).toBe(delTema('pine-soft', dataTheme));
    });
});

// Voce #4700 (#4627 di zr-home): la funzione del sì o no. La tabella `esiti` di casi.json la legge anche Pest
// (tests/Feature/AspettoTest.php, `Contrasto::sotto` e `Contrasto::siLeggeBene`): una regola sola nel browser e sul server.
describe('siLeggeBene: sì o no per una coppia sfondo/principale, la regola di `leggibile` (voce 4700)', () => {
    const esiti = casi.esiti as (AspettoPubblico & { sotto: string[] })[];

    it.each(esiti)('$tema, sfondo $sfondo, principale $principale: è `leggibile` di aspettoPubblico, e `sotto` è quello della tabella (T1.1, T1.2)', ({ sotto, ...aspetto }) => {
        expect(siLeggeBene(aspetto.sfondo, aspetto.principale, aspetto.tema)).toBe(aspettoPubblico(aspetto).leggibile);
        expect(aspettoPubblico(aspetto).sotto).toStrictEqual(sotto);
        expect(siLeggeBene(aspetto.sfondo, aspetto.principale, aspetto.tema)).toBe(sotto.length === 0);
    });

    it('la tabella ha sì e no, e un no per ogni ragione: un testo, il principale, un colore che non è #rrggbb (T1.1)', () => {
        expect(new Set(esiti.map(({ sotto }) => sotto.length === 0))).toStrictEqual(new Set([true, false]));
        for (const ragione of ['--pine su --surface', '--danger su --surface', '--on-pine su --pine', 'sfondo', 'principale']) {
            expect(esiti.some(({ sotto }) => sotto.includes(ragione))).toBe(true);
        }
    });

    it('senza il tema vale il chiaro, come `aspetto_pubblico` null', () => {
        const senzaSfondo = esiti.find(({ sfondo, principale }) => sfondo === null && principale !== null);
        expect(senzaSfondo).toBeDefined();
        const { principale } = senzaSfondo as AspettoPubblico;
        expect(siLeggeBene(null, principale)).toBe(aspettoPubblico({ tema: 'chiaro', sfondo: null, principale }).leggibile);
        expect(siLeggeBene(null, null)).toBe(true);
    });
});

describe('PaginaPubblica: data-theme e le variabili sul contenitore soltanto (A4)', () => {
    let radice: ReturnType<typeof createRoot> | null = null;

    afterEach(() => {
        act(() => radice?.unmount());
        radice = null;
        document.body.innerHTML = '';
    });

    it('con `aspetto_pubblico` null si disegna col tema chiaro, senza errore', () => {
        document.body.innerHTML = '<main id="pagina"></main>';
        radice = createRoot(document.getElementById('pagina') as HTMLElement);
        act(() => radice?.render(<PaginaPubblica aspetto={null}><p>dentro</p></PaginaPubblica>));

        expect(document.querySelector('[data-theme]')?.getAttribute('data-theme')).toBe('light');
        expect(document.body.textContent).toContain('dentro');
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
