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

    // T1.5 · deve fallire se: un modulo che le usa oggi non compila. Le firme sono quelle della v5.54.0.
    it('le quattro funzioni hanno le firme di prima (T1.5)', async () => {
        const frasi = await import('./frasi');
        const titolo: (tipo: unknown, lingua: string, esito?: unknown) => string = frasi.titoloDellaNotifica;
        const riga: (notifica: { tipo?: unknown }, lingua: string) => { titolo: string; sotto?: string } = frasi.rigaDellaNotifica;

        expect([typeof titolo, typeof riga, typeof frasi.risorsaDellaNotifica, typeof frasi.destinazioneDellaNotifica]).toStrictEqual(['function', 'function', 'function', 'function']);
    });
});
