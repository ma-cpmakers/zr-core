import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import inglesi from '../lingue/notifiche/en.json';
import italiane from '../lingue/notifiche/it.json';
import spagnole from '../lingue/notifiche/es.json';

// Voce 4833 (zr-pm-70, 06/12): `resources/js/frasi` non porta più le frasi di tutte le lingue nel JS della pagina. Ogni lingua è
// un pezzo a sé, e quella della pagina (`<html lang>`) si chiede appena il modulo si carica; dalla voce 5063 la pagina aspetta
// `frasiDellaPagina` prima del primo disegno (il modulo non ha più un `await` in cima).
// Ogni caso riparte dai moduli appena caricati, senza le frasi che il file di preparazione mette in memoria nella cornice.

type Frasi = Record<string, string>;
const TIPO = 'com.zeiras.board.scheda.creata';
const CHIAVE = `notificationTitle.${TIPO}`;
const di = (frasi: Frasi) => frasi[CHIAVE] ?? '';

beforeEach(() => {
    vi.resetModules();
});

afterEach(() => {
    vi.doUnmock('../lingue/notifiche/es.json');
    vi.unstubAllGlobals();
    document.documentElement.lang = '';
});

describe('le frasi della lingua della pagina, e solo quelle, prima del primo disegno (voce 4833; dalla voce 5063 dopo `frasiDellaPagina`)', () => {
    it('il tipo scelto ha tre titoli diversi nelle tre lingue: i casi sotto distinguono la lingua dal titolo', () => {
        expect(new Set([di(italiane), di(inglesi), di(spagnole)]).size).toBe(3);
    });

    // T1.2 · deve fallire se: il primo disegno mostra un titolo vuoto o il tipo grezzo.
    it.each([['es', spagnole], ['it', italiane], ['en', inglesi], ['es-MX', spagnole]])('con `<html lang="%s">` il primo disegno di una pagina che usa titoloDellaNotifica e rigaDellaNotifica ha già i titoli della lingua, senza chiedere le frasi con `fetch` (T1.2)', async (lingua, frasi) => {
        document.documentElement.lang = lingua;
        // I testi della cornice nella lingua del documento li chiede `./lingue` con `fetch`, come in ogni pagina con la cornice:
        // qui non arrivano. Le frasi delle notifiche non si chiedono con `fetch`.
        const fetchFinto = vi.fn((_indirizzo: unknown) => Promise.reject(new Error('non arriva')));
        vi.stubGlobal('fetch', fetchFinto);
        const { frasiDellaPagina, rigaDellaNotifica, titoloDellaNotifica } = await import('./frasi');
        await frasiDellaPagina;

        const Pagina = () => createElement('ul', null, createElement('li', null, titoloDellaNotifica(TIPO, lingua)), createElement('li', null, rigaDellaNotifica({ tipo: TIPO }, lingua).titolo));
        const disegno = renderToStaticMarkup(createElement(Pagina));

        expect(disegno).toBe(`<ul><li>${di(frasi)}</li><li>${di(frasi)}</li></ul>`);
        expect(disegno).not.toContain(TIPO);
        expect(fetchFinto.mock.calls.map(([indirizzo]) => String(indirizzo)).filter((indirizzo) => indirizzo.includes('notifiche'))).toStrictEqual([]);
    });

    // T1.3 · deve fallire se: un titolo resta vuoto durante il caricamento, o compare l'inglese al posto della lingua della pagina.
    it('al cambio di lingua, finché la nuova non arriva, i titoli restano nella lingua della pagina; arrivata, sono nella nuova (T1.3)', async () => {
        document.documentElement.lang = 'it';
        const { caricaFrasiDellaLingua, frasiDellaPagina, titoloDellaNotifica } = await import('./frasi');
        await frasiDellaPagina;

        expect(titoloDellaNotifica(TIPO, 'es')).toBe(di(italiane));
        await caricaFrasiDellaLingua('es');
        expect(titoloDellaNotifica(TIPO, 'es')).toBe(di(spagnole));
        expect(titoloDellaNotifica(TIPO, 'it')).toBe(di(italiane));
    });

    it('se la lingua nuova non arriva, i titoli restano nella lingua della pagina, e la promessa si compie lo stesso (T1.3)', async () => {
        document.documentElement.lang = 'it';
        vi.doMock('../lingue/notifiche/es.json', () => {
            throw new Error('non arriva');
        });
        const { caricaFrasiDellaLingua, titoloDellaNotifica } = await import('./frasi');

        await expect(caricaFrasiDellaLingua('es')).resolves.toBeUndefined();
        expect(titoloDellaNotifica(TIPO, 'es')).toBe(di(italiane));
    });

    it('un tipo che le lingue non hanno ha il titolo di ripiego, mai vuoto e mai il tipo, anche mentre la lingua nuova si carica (T1.3)', async () => {
        document.documentElement.lang = 'it';
        const { titoloDellaNotifica } = await import('./frasi');
        const ripiego = titoloDellaNotifica('com.zeiras.uat.sconosciuto', 'it');

        expect(ripiego).not.toBe('');
        expect(ripiego).not.toContain('sconosciuto');
        expect(titoloDellaNotifica('com.zeiras.uat.sconosciuto', 'es')).not.toBe('');
    });

    // R7 della revisione della v5.55.0 · deve fallire se: mentre la lingua nuova si carica la frase è della lingua della pagina e la
    // data è già nella lingua nuova («Nuova prenotazione, mié 4 dic…»).
    it('mentre la lingua nuova si carica, la data nella frase è nella lingua della pagina, come la frase (R7)', async () => {
        document.documentElement.lang = 'it';
        const { caricaFrasiDellaLingua, frasiDellaPagina, rigaDellaNotifica } = await import('./frasi');
        await frasiDellaPagina;
        const notifica = { tipo: 'bookings.prenotazione.creata', quando: { il: '2026-12-02T10:00:00Z', fuso: 'Europe/Rome' } };
        const inItaliano = rigaDellaNotifica(notifica, 'it').titolo;

        expect(inItaliano).toContain('mer');
        expect(rigaDellaNotifica(notifica, 'es').titolo).toBe(inItaliano);
        await caricaFrasiDellaLingua('es');
        expect(rigaDellaNotifica(notifica, 'es').titolo).toContain('mié');
    });


    // T1.5 · deve fallire se: un modulo che le usa oggi non compila. Le firme sono quelle della v5.54.0, tutte intere: `tsc` le
    // confronta nei due versi (R9 della revisione della v5.55.0); le altre due sono le funzioni stesse del pezzo della campanella.
    it('le quattro funzioni hanno le firme di prima (T1.5)', async () => {
        type Uguali<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
        type TitoloDellaV554 = (tipo: unknown, lingua: string, esito?: unknown) => string;
        type RigaDellaV554 = (notifica: { tipo?: unknown; autore_nome?: unknown; risorsa_nome?: unknown; azioni?: unknown; board_nome?: unknown; quando?: unknown; esito?: unknown; dati?: unknown }, lingua: string) => { titolo: string; sotto?: string };
        const frasi = await import('./frasi');
        const campanella = await import('./campanella');
        const stesseFirme: [Uguali<typeof frasi.titoloDellaNotifica, TitoloDellaV554>, Uguali<typeof frasi.rigaDellaNotifica, RigaDellaV554>] = [true, true];

        expect(stesseFirme).toStrictEqual([true, true]);
        expect([frasi.risorsaDellaNotifica, frasi.destinazioneDellaNotifica]).toStrictEqual([campanella.risorsaDellaNotifica, campanella.destinazioneDellaNotifica]);
    });});

// Voce 5063 (Decisione 38786 di zr-pm-ac, 12/12): con un `await` in cima a `frasi` il bundler spezzava l'ingresso dell'app in più
// pezzi con inizializzazioni asincrone (+2,8 kB con gzip al primo carico). Le frasi della lingua della pagina adesso sono una
// promessa, `frasiDellaPagina`, che la pagina aspetta prima del primo disegno: il modulo si carica subito.
describe('le frasi della pagina come promessa, senza await in cima al modulo (voce 5063)', () => {
    // T1.1 · deve fallire se: resta l'`await Promise.race` in cima, o un altro await di modulo.
    it('frasi.ts non ha un await fuori da una funzione (T1.1)', () => {
        const sorgente = Object.values(import.meta.glob<string>('./frasi.ts', { query: '?raw', import: 'default', eager: true }))[0] ?? '';

        // Il codice al livello del modulo comincia a capo, senza rientro; i commenti si saltano.
        expect(sorgente.split('\n').filter((riga) => /^(?![\s/*]).*\bawait\b/.test(riga))).toStrictEqual([]);
    });

    it('il modulo si carica subito anche se il pezzo della lingua della pagina non arriva: nessun await lo ferma (T1.1)', async () => {
        document.documentElement.lang = 'es';
        vi.doMock('../lingue/notifiche/es.json', () => new Promise(() => undefined));
        const esito = await Promise.race([
            import('./frasi').then(() => 'caricato'),
            new Promise((fermo) => {
                setTimeout(() => fermo('fermo'), 2_000);
            }),
        ]);

        expect(esito).toBe('caricato');
    });

    // T1.2 · deve fallire se: la promessa si compie prima che le frasi siano arrivate (lo sfarfallio del titolo).
    it('frasiDellaPagina si compie quando le frasi di `<html lang>` sono arrivate, non prima, e allora il titolo è della lingua (T1.2)', async () => {
        document.documentElement.lang = 'es';
        let arriva: (() => void) | undefined;
        vi.doMock('../lingue/notifiche/es.json', () => new Promise((fatto) => {
            arriva = () => fatto({ default: spagnole });
        }));
        const { frasiDellaPagina, titoloDellaNotifica } = await import('./frasi');
        let compiuta = false;
        void frasiDellaPagina.then(() => {
            compiuta = true;
        });
        const fino = Date.now() + 5_000;
        while (arriva === undefined && Date.now() < fino) {
            await new Promise((giro) => setTimeout(giro, 10));
        }
        await new Promise((giro) => setTimeout(giro, 50));

        expect(compiuta).toBe(false);
        expect(arriva).toBeTypeOf('function');
        arriva?.();
        await frasiDellaPagina;
        expect(titoloDellaNotifica(TIPO, 'es')).toBe(di(spagnole));
    });

    // T1.3 · deve fallire se: la promessa si rompe, o resta in sospeso oltre i 10 s.
    it('un pezzo della lingua della pagina che non risponde: frasiDellaPagina si compie a 10 s, coi titoli di ripiego (T1.3)', async () => {
        document.documentElement.lang = 'es';
        vi.doMock('../lingue/notifiche/es.json', () => new Promise(() => undefined));
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
        try {
            const { frasiDellaPagina, titoloDellaNotifica } = await import('./frasi');
            let esito = 'in sospeso';
            frasiDellaPagina.then(
                () => {
                    esito = 'compiuta';
                },
                () => {
                    esito = 'rotta';
                },
            );
            await vi.advanceTimersByTimeAsync(9_900);
            expect(esito).toBe('in sospeso');
            await vi.advanceTimersByTimeAsync(100);
            expect(esito).toBe('compiuta');
            expect(titoloDellaNotifica(TIPO, 'es')).not.toBe('');
            expect(titoloDellaNotifica(TIPO, 'es')).not.toContain(TIPO);
        } finally {
            vi.useRealTimers();
        }
    });

    it('un pezzo della lingua della pagina che fallisce: frasiDellaPagina si compie, non si rompe, coi titoli di ripiego (T1.3)', async () => {
        document.documentElement.lang = 'es';
        vi.doMock('../lingue/notifiche/es.json', () => {
            throw new Error('non arriva');
        });
        const { frasiDellaPagina, titoloDellaNotifica } = await import('./frasi');

        await expect(frasiDellaPagina).resolves.toBeUndefined();
        expect(titoloDellaNotifica(TIPO, 'es')).not.toBe('');
        expect(titoloDellaNotifica(TIPO, 'es')).not.toContain(TIPO);
    });
});
