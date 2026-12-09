import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import inglesi from '../lingue/notifiche/en.json';
import italiane from '../lingue/notifiche/it.json';
import spagnole from '../lingue/notifiche/es.json';

// Voce 4833 (zr-pm-70, 06/12): `resources/js/frasi` non porta più le frasi di tutte le lingue nel JS della pagina. Ogni lingua è
// un pezzo a sé, e quella della pagina (`<html lang>`) arriva prima che il modulo finisca: chi importa le funzioni le trova pronte.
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

describe('le frasi della lingua della pagina, e solo quelle, prima del primo disegno (voce 4833)', () => {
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
        const { rigaDellaNotifica, titoloDellaNotifica } = await import('./frasi');

        const Pagina = () => createElement('ul', null, createElement('li', null, titoloDellaNotifica(TIPO, lingua)), createElement('li', null, rigaDellaNotifica({ tipo: TIPO }, lingua).titolo));
        const disegno = renderToStaticMarkup(createElement(Pagina));

        expect(disegno).toBe(`<ul><li>${di(frasi)}</li><li>${di(frasi)}</li></ul>`);
        expect(disegno).not.toContain(TIPO);
        expect(fetchFinto.mock.calls.map(([indirizzo]) => String(indirizzo)).filter((indirizzo) => indirizzo.includes('notifiche'))).toStrictEqual([]);
    });

    // T1.3 · deve fallire se: un titolo resta vuoto durante il caricamento, o compare l'inglese al posto della lingua della pagina.
    it('al cambio di lingua, finché la nuova non arriva, i titoli restano nella lingua della pagina; arrivata, sono nella nuova (T1.3)', async () => {
        document.documentElement.lang = 'it';
        const { caricaFrasiDellaLingua, titoloDellaNotifica } = await import('./frasi');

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
        const { caricaFrasiDellaLingua, rigaDellaNotifica } = await import('./frasi');
        const notifica = { tipo: 'bookings.prenotazione.creata', quando: { il: '2026-12-02T10:00:00Z', fuso: 'Europe/Rome' } };
        const inItaliano = rigaDellaNotifica(notifica, 'it').titolo;

        expect(inItaliano).toContain('mer');
        expect(rigaDellaNotifica(notifica, 'es').titolo).toBe(inItaliano);
        await caricaFrasiDellaLingua('es');
        expect(rigaDellaNotifica(notifica, 'es').titolo).toContain('mié');
    });

    // R2 della revisione della v5.55.0 · deve fallire se: un pezzo della lingua che non risponde ferma il modulo, e la pagina.
    it('un pezzo della lingua della pagina che non risponde non ferma il modulo: dopo 10 secondi le funzioni ci sono, coi titoli di ripiego (R2)', async () => {
        document.documentElement.lang = 'es';
        vi.doMock('../lingue/notifiche/es.json', () => new Promise(() => undefined));
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
        try {
            let finito = false;
            const modulo = import('./frasi').then((caricato) => {
                finito = true;

                return caricato;
            });
            // Il modulo si carica con letture vere (non coi timer finti): si aspetta, a giri veri del ciclo degli eventi, che arrivi
            // all'`await` in cima e metta il suo timer; poi si fanno passare i 10 secondi.
            const fino = Date.now() + 20_000;
            while (vi.getTimerCount() === 0 && !finito && Date.now() < fino) {
                await new Promise((giro) => setImmediate(giro));
            }
            await vi.advanceTimersByTimeAsync(10_000);
            const { titoloDellaNotifica } = await modulo;

            expect(titoloDellaNotifica(TIPO, 'es')).not.toBe('');
            expect(titoloDellaNotifica(TIPO, 'es')).not.toContain(TIPO);
        } finally {
            vi.useRealTimers();
        }
    }, 30_000);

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
    });
});
