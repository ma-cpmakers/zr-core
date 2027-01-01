// Le pagine d'errore (voce #4716, v5.38.0): i testi stanno in resources/lingue/errori, un file per lingua. Ogni lingua li ha tutti,
// come le frasi delle notifiche: la pagina minima li legge in PHP e `PaginaDErrore` li riceve già nella lingua, senza ripiego.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const lingue = join(__dirname, '../lingue');
const leggi = (file: string): Record<string, unknown> => JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
const codici = (cartella: string) => readdirSync(cartella).filter((nome) => nome.endsWith('.json')).map((nome) => nome.slice(0, -5)).sort();

const registro = JSON.parse(readFileSync(join(__dirname, '../registro/prodotti.json'), 'utf8')) as { prodotti: { id: string; presto: boolean }[] };

const STATI = ['404', '403', '419', '429', '500', '503'];
const CHIAVI = [...STATI.flatMap((stato) => [`${stato}.title`, `${stato}.text`]), 'backToDashboard', 'retry',
    // Le pagine d'errore comuni (zr-pm, 31/12, E.2-E.10): il 403 con «Vedi a chi chiedere», il 429 coi minuti, il 500 e il 503 dopo un invio, l'azione rifiutata.
    'whoToAsk', '429.textMinute', '429.textMinutes', 'afterSubmit', 'backToPrevious', 'refused.title', 'refused.text', 'newTab',
    // Voce 5646 (T1.5): la pagina «senza rete» del service worker.
    'offline.title', 'offline.text',
    // Voce 5632 (A4, A5): il ritorno di 403 e 404 porta alla home del modulo e ne dice il nome; una chiave per ogni modulo del registro che non è «Presto».
    ...registro.prodotti.filter((voce) => !voce.presto).map((voce) => `backTo.${voce.id}`)].sort();

describe('i testi delle pagine d\'errore (voce 4716)', () => {
    it('ci sono nelle stesse lingue della cornice, e almeno in italiano, inglese e spagnolo', () => {
        expect(codici(join(lingue, 'errori'))).toStrictEqual(codici(lingue));
        expect(codici(join(lingue, 'errori'))).toEqual(expect.arrayContaining(['it', 'en', 'es']));
    });

    it.each(codici(join(lingue, 'errori')))('%s ha un titolo e una frase per ognuno dei sei stati e i due pulsanti, non vuoti, e niente altro', (codice) => {
        const testi = leggi(join(lingue, 'errori', `${codice}.json`));

        expect(Object.keys(testi).sort()).toStrictEqual(CHIAVI);
        expect(Object.values(testi).filter((testo) => typeof testo !== 'string' || testo.trim() === '')).toStrictEqual([]);
    });

    it.each(codici(join(lingue, 'errori')))('%s: «Riprova» ha le stesse parole del `retry` della cornice, e il titolo di uno stato non è quello di un altro', (codice) => {
        const testi = leggi(join(lingue, 'errori', `${codice}.json`));

        expect(testi.retry).toBe(leggi(join(lingue, `${codice}.json`)).retry);
        expect(new Set(STATI.map((stato) => testi[`${stato}.title`])).size).toBe(STATI.length);
    });

    it('in italiano i testi sono quelli approvati da zr-pm-70 (Decisione 33521): il 503 è «Servizio non disponibile»', () => {
        const testi = leggi(join(lingue, 'errori', 'it.json'));

        expect(STATI.map((stato) => testi[`${stato}.title`])).toStrictEqual([
            'Pagina non trovata', 'Non hai accesso a questa pagina', 'La pagina è scaduta', 'Troppe richieste', 'Qualcosa non ha funzionato', 'Servizio non disponibile',
        ]);
        expect([testi.backToDashboard, testi.retry]).toStrictEqual(['Torna alla Dashboard', 'Riprova']);
    });

    it('i ritorni ai moduli sono quelli della voce 5632 (A4), e quello di zr-home dice come backToDashboard in ogni lingua', () => {
        const it = leggi(join(lingue, 'errori', 'it.json'));

        expect(['home', 'pm', 'crm', 'bookings', 'flow', 'project', 'aiboard', 'business'].map((id) => it[`backTo.${id}`])).toStrictEqual([
            'Torna alla Dashboard', 'Torna alle board', 'Torna al CRM', 'Torna a Bookings', 'Torna a Finanze', 'Torna a Project', 'Torna ai progetti', 'Torna ad Amministrazione',
        ]);
        for (const codice of codici(join(lingue, 'errori'))) {
            const testi = leggi(join(lingue, 'errori', `${codice}.json`));
            expect(testi['backTo.home']).toBe(testi.backToDashboard);
        }
    });
});
