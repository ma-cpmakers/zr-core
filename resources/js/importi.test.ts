import { describe, expect, it } from 'vitest';
import { centesimi, daScrivere, leggiNumero } from './importi';

// Voce #4954 (v5.69.0, Decisione di zr-pm-70 dell'08/12): un importo scritto in un campo si legge con la lingua della pagina, in
// centesimi. Da zr-project #4947: «1.500» in italiano diventava 1,50. Deve fallire se: «1.500» in italiano dà 150, «1,500» in
// inglese dà 150, o un testo che non è un importo da zero in su con al più due decimali passa.

describe('centesimi: un importo scritto, letto con la lingua (voce 4954)', () => {
    it('A1: vuoto, o di soli spazi, è null', () => {
        expect(centesimi('', 'it')).toBeNull();
        expect(centesimi('   ', 'en')).toBeNull();
    });

    it.each([
        ['1.500', 'it', 150000],
        ['1.500,50', 'it', 150050],
        ['1.500 €', 'it', 150000],
        ['1.500 €', 'it', 150000],
        ['€ 1.500', 'it', 150000],
        ['€1.500', 'it', 150000],
        ['1500', 'it', 150000],
        ['1.234.567', 'it', 123456700],
        ['10,5', 'it', 1050],
        ['0,29', 'it', 29],
        ['0', 'it', 0],
        ['1.500', 'es', 150000],
        ['1.500,50', 'es', 150050],
        ['1.500 €', 'es', 150000],
    ])('A2: «%s» in %s → %i centesimi', (scritto, lingua, attesi) => {
        expect(centesimi(scritto, lingua)).toBe(attesi);
    });

    it.each([
        ['1,500', 'en', 150000],
        ['1,500.50', 'en', 150050],
        ['$1,500', 'en', 150000],
        ['1,234,567.89', 'en', 123456789],
        ['84533960516214.99', 'en', 8453396051621499],
        ['10.5', 'en', 1050],
    ])('A3: «%s» in %s → %i centesimi', (scritto, lingua, attesi) => {
        expect(centesimi(scritto, lingua)).toBe(attesi);
    });

    it.each([
        ['1,500', 'it'],
        ['1,500', 'es'],
        ['1.500', 'en'],
        ['10,555', 'it'],
        ['10.555', 'en'],
        ['1.500,500', 'it'],
        ['1 500', 'it'],
        ['1 50', 'it'],
        ['1€500', 'it'],
        ['1.50.0', 'it'],
        ['1.500.50', 'it'],
        ['-5', 'it'],
        ['- 5 €', 'it'],
        ['abc', 'it'],
        ['€', 'it'],
        ['12abc', 'en'],
        ['1e3', 'en'],
        ['0x10', 'en'],
        ['99999999999999999999', 'it'],
        // Revisione: le migliaia coi decimali devono essere quelle della lingua, tre decimali a zero sono tre decimali, il primo
        // gruppo non comincia con lo zero, e il simbolo della valuta è uno solo.
        ['1,500.50', 'it'],
        ['1,500.00', 'it'],
        ['1,234,567', 'it'],
        ['1.500,00', 'en'],
        ['0,000', 'it'],
        ['0.000', 'en'],
        ['000.000', 'it'],
        ['0.500,50', 'it'],
        ['€1.500€', 'it'],
    ])('A4: «%s» in %s è un errore (NaN)', (scritto, lingua) => {
        expect(centesimi(scritto, lingua)).toBeNaN();
    });

    it('A4: una lingua che Intl non accetta è un errore, e la funzione non lancia', () => {
        expect(centesimi('1.500', '')).toBeNaN();
        expect(centesimi('1.500', 'not a language')).toBeNaN();
        expect(centesimi('10', 'xx')).toBeNaN();
    });
});

describe('leggiNumero e daScrivere: un numero del server rimesso nel campo si rilegge uguale (voce 4954)', () => {
    it.each(['it', 'en', 'es'])('in %s', (lingua) => {
        const numeri = [0, 1.5, 1.125, 1500, 1234567.89];
        expect(numeri.map((n) => leggiNumero(daScrivere(n, lingua), lingua))).toStrictEqual(numeri);
    });

    it('un numero con la virgola o col punto per i decimali si legge in ogni lingua, e le migliaia solo con quelle della lingua', () => {
        expect([leggiNumero('7,5', 'it'), leggiNumero('7.5', 'it'), leggiNumero('7,5', 'en'), leggiNumero('7.5', 'en')]).toStrictEqual([7.5, 7.5, 7.5, 7.5]);
        expect([leggiNumero('1.000', 'it'), leggiNumero('1,000', 'en'), leggiNumero('1.000', 'en'), leggiNumero('1,000', 'it')]).toStrictEqual([1000, 1000, 1, 1]);
    });
});
