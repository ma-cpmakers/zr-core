import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

// Voce #5032 (zr-project-2d e zr-pm-70, 09/12): ogni navigazione di uat-cornice aspetta i font e le animazioni finite prima di
// misurare. La funzione gira nella pagina e sta in uat-cornice.mjs (chi lo copia da solo non ha altri file): il caso la legge
// fra le due righe che la segnano.
const SORGENTE = readFileSync(resolve(process.cwd(), 'scripts/uat-cornice.mjs'), 'utf8');
const TESTO = SORGENTE.match(/\/\/ inizio di PAGINA_PRONTA\n([\s\S]*?)\/\/ fine di PAGINA_PRONTA/)?.[1] ?? '';
const PAGINA_PRONTA = new Function(`${TESTO}\nreturn PAGINA_PRONTA;`)() as (tetto: number) => Promise<string>;

type Finta = { iterations: number; finished: Promise<unknown>; playState: string };

function pagina(font: { status: string; ready: Promise<unknown> }, animazioni: Finta[]): void {
    Object.defineProperty(document, 'fonts', { configurable: true, get: () => font });
    (document as unknown as { getAnimations: () => unknown[] }).getAnimations = () =>
        animazioni.map((a) => ({ playState: a.playState, finished: a.finished, effect: { getComputedTiming: () => ({ iterations: a.iterations }) } }));
}

const dopo = <T,>(ms: number, valore: T) => new Promise<T>((fatto) => setTimeout(() => fatto(valore), ms));

afterEach(() => {
    Reflect.deleteProperty(document, 'fonts');
    Reflect.deleteProperty(document, 'getAnimations');
});

describe('uat-cornice: la pagina è pronta quando font e animazioni hanno finito (#5032)', () => {
    it('T1.1: ogni goto e ogni reload passano dalla funzione che aspetta, e anche l ingresso di UAT_PAGE', () => {
        expect(TESTO).toContain('const PAGINA_PRONTA');
        const fuori = SORGENTE.replace(/async function (vai|ricarica)\([^)]*\) \{[^\n]*\n/g, '');
        expect(fuori.match(/\.goto\(|\.reload\(/g) ?? []).toEqual([]);
        expect(SORGENTE).toMatch(/await entra\(page, dove\);\n\s*await pronta\(page\);/);
    });

    it('T1.1: aspetta il font che sta arrivando, poi l animazione finita', async () => {
        const font = { status: 'loading', ready: Promise.resolve() };
        setTimeout(() => (font.status = 'loaded'), 120);
        let finita = false;
        pagina(font, [{ iterations: 1, playState: 'running', finished: dopo(250, null).then(() => (finita = true)) }]);
        const inizio = Date.now();
        expect(await PAGINA_PRONTA(2000)).toBe('pronta');
        expect(finita).toBe(true);
        expect(Date.now() - inizio).toBeGreaterThanOrEqual(240);
    });

    it('T1.2: un animazione infinita non entra nell attesa', async () => {
        pagina({ status: 'loaded', ready: Promise.resolve() }, [{ iterations: Infinity, playState: 'running', finished: new Promise(() => {}) }]);
        expect(await PAGINA_PRONTA(2000)).toBe('pronta');
    });

    it('T1.2: un font che non arriva si ferma al tetto e lo dice', async () => {
        pagina({ status: 'loading', ready: Promise.resolve() }, []);
        const esito = await PAGINA_PRONTA(200);
        expect(esito).toMatch(/tetto di 200 ms/);
        expect(esito).toMatch(/font loading/);
    });

    it('T1.2: un animazione annullata non ferma l attesa', async () => {
        const annullata = Promise.reject(new Error('AbortError'));
        annullata.catch(() => null);
        pagina({ status: 'loaded', ready: Promise.resolve() }, [{ iterations: 1, playState: 'idle', finished: annullata }]);
        expect(await PAGINA_PRONTA(2000)).toBe('pronta');
    });
});
