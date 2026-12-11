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

// come nel browser: un'animazione che finisce passa a «finished» (e una annullata a «idle»)
function pagina(font: { status: string; ready: Promise<unknown> }, animazioni: Finta[]): void {
    Object.defineProperty(document, 'fonts', { configurable: true, get: () => font });
    for (const a of animazioni) a.finished.then(() => (a.playState = 'finished'), () => (a.playState = 'idle'));
    (document as unknown as { getAnimations: () => unknown[] }).getAnimations = () =>
        animazioni.map((a) => ({ playState: a.playState, finished: a.finished, effect: { getComputedTiming: () => ({ iterations: a.iterations }) } }));
}

const dopo = <T,>(ms: number, valore: T) => new Promise<T>((fatto) => setTimeout(() => fatto(valore), ms));

afterEach(() => {
    Reflect.deleteProperty(document, 'fonts');
    Reflect.deleteProperty(document, 'getAnimations');
    Reflect.deleteProperty(document.body, 'offsetHeight');
});

describe('uat-cornice: la pagina è pronta quando font e animazioni hanno finito (#5032)', () => {
    it('T1.1: ogni goto e ogni reload passano dalla funzione che aspetta, e anche l ingresso di UAT_PAGE', () => {
        expect(TESTO).toContain('const PAGINA_PRONTA');
        const fuori = SORGENTE.replace(/async function (vai|ricarica)\([^)]*\) \{[^\n]*\n/g, '');
        expect(fuori.match(/\.goto\(|\.reload\(/g) ?? []).toEqual([]);
        expect(SORGENTE).toMatch(/await entra\(page, dove\);\n\s*await pronta\(page\);/);
        // e vai e ricarica aspettano davvero, con la funzione e il tetto di 3 s
        expect(SORGENTE).toMatch(/async function vai\(p, dove, opzioni\) \{ const risposta = await p\.goto\(dove, opzioni\); await pronta\(p\);/);
        expect(SORGENTE).toMatch(/async function ricarica\(p, opzioni\) \{ const risposta = await p\.reload\(opzioni\); await pronta\(p\);/);
        expect(SORGENTE).toMatch(/async function pronta\(p\) \{\n[^\n]*p\.evaluate\(PAGINA_PRONTA, 3000\)/);
    });

    it('T1.1: aspetta il font che arriva, anche senza animazioni', async () => {
        const font = { status: 'loading', ready: dopo(300, null) };
        void font.ready.then(() => (font.status = 'loaded'));
        pagina(font, []);
        const inizio = Date.now();
        expect(await PAGINA_PRONTA(2000)).toBe('pronta');
        expect(Date.now() - inizio).toBeGreaterThanOrEqual(290);
    });

    it('T1.1: aspetta il font che la pagina chiede dopo l ingresso (React monta dopo load)', async () => {
        // il browser chiede il font al primo layout del testo che lo usa: qui il layout è la lettura di offsetHeight
        const font = { status: 'loaded', ready: Promise.resolve() as Promise<unknown> };
        let chiesto = false;
        Object.defineProperty(document.body, 'offsetHeight', { configurable: true, get: () => {
            if (!chiesto) {
                chiesto = true;
                font.status = 'loading';
                font.ready = dopo(200, null).then(() => (font.status = 'loaded'));
            }
            return 0;
        } });
        pagina(font, []);
        const inizio = Date.now();
        expect(await PAGINA_PRONTA(2000)).toBe('pronta');
        expect(Date.now() - inizio).toBeGreaterThanOrEqual(195);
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

    it('T1.2: un animazione finita ma in pausa non ferma l attesa', async () => {
        pagina({ status: 'loaded', ready: Promise.resolve() }, [{ iterations: 1, playState: 'paused', finished: new Promise(() => {}) }]);
        expect(await PAGINA_PRONTA(2000)).toBe('pronta');
    });

    it('T1.2: al tetto conta le animazioni che aspettava, non gli spinner', async () => {
        pagina({ status: 'loaded', ready: Promise.resolve() }, [
            { iterations: Infinity, playState: 'running', finished: new Promise(() => {}) },
            { iterations: 1, playState: 'running', finished: new Promise(() => {}) },
        ]);
        expect(await PAGINA_PRONTA(200)).toMatch(/font loaded, 1 animazioni finite in corso/);
    });

    it('T1.2: un animazione annullata non ferma l attesa', async () => {
        const annullata = Promise.reject(new Error('AbortError'));
        annullata.catch(() => null);
        pagina({ status: 'loaded', ready: Promise.resolve() }, [{ iterations: 1, playState: 'idle', finished: annullata }]);
        expect(await PAGINA_PRONTA(2000)).toBe('pronta');
    });
});
