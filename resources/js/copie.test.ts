import { beforeEach, describe, expect, it, vi } from 'vitest';
import { contaCopie, leggiCopia, passaANonPartita, SETTE_GIORNI, salvaCopia, togliCopia } from './copie';

// Voce #5955, T1.1: il pezzo `copie` è l'unico modo in cui un modulo salva, legge e toglie la copia di un testo che non si sa se
// è arrivato (`esito_da_controllare`, riga A della conferma) o che è certamente non partito (`non_partita`, riga B). Ogni copia
// porta il tipo, l'ora del gesto (i 7 giorni partono da lì e non ripartono, anche al passaggio da A a B) e l'impronta della
// persona. Una copia di un'altra impronta, o scaduta, non si mostra e non si conta (K.8, K.10b, B15). Deve fallire se: una copia
// di un'altra persona compare nel conto, o il passaggio A→B rinnova la scadenza o la conta due volte (K.9).

const ANNA = 'impronta-anna';
const BRUNO = 'impronta-bruno';
const ORA = Date.UTC(2026, 11, 28, 18, 0, 0);

beforeEach(() => {
    localStorage.clear();
});

describe('copie: salvare, leggere, togliere (voce 5955, T1.1)', () => {
    it('C1: una copia salvata si rilegge col suo testo, il tipo, l\u2019ora del gesto e l\u2019impronta', () => {
        salvaCopia(ANNA, { id: 'aiboard:nota:7', tipo: 'esito_da_controllare', testo: 'La nota' }, ORA);

        expect(leggiCopia(ANNA, 'aiboard:nota:7', ORA + 1000)).toEqual({
            id: 'aiboard:nota:7',
            tipo: 'esito_da_controllare',
            testo: 'La nota',
            gesto: ORA,
            persona: ANNA,
        });
    });

    it('C2: la copia di un\u2019altra persona non si mostra e non si conta (K.8)', () => {
        salvaCopia(ANNA, { id: 'n1', tipo: 'esito_da_controllare', testo: 'di Anna' }, ORA);
        salvaCopia(ANNA, { id: 'n2', tipo: 'non_partita', testo: 'di Anna' }, ORA);
        salvaCopia(BRUNO, { id: 'n3', tipo: 'non_partita', testo: 'di Bruno' }, ORA);

        expect(leggiCopia(BRUNO, 'n1', ORA)).toBeNull();
        expect(contaCopie(BRUNO, ORA)).toEqual({ esito_da_controllare: 0, non_partita: 1 });
        expect(contaCopie(ANNA, ORA)).toEqual({ esito_da_controllare: 1, non_partita: 1 });
    });

    it('C3: una copia scaduta (7 giorni dal gesto) non si mostra e non si conta; il giorno prima sì (K.10b, B15)', () => {
        salvaCopia(ANNA, { id: 'n1', tipo: 'non_partita', testo: 'x' }, ORA);

        expect(leggiCopia(ANNA, 'n1', ORA + SETTE_GIORNI - 1)).not.toBeNull();
        expect(contaCopie(ANNA, ORA + SETTE_GIORNI - 1)).toEqual({ esito_da_controllare: 0, non_partita: 1 });
        expect(leggiCopia(ANNA, 'n1', ORA + SETTE_GIORNI)).toBeNull();
        expect(contaCopie(ANNA, ORA + SETTE_GIORNI)).toEqual({ esito_da_controllare: 0, non_partita: 0 });
    });

    it('C4: da A a B la copia si conta una volta, in B, e i 7 giorni non ripartono (K.9)', () => {
        salvaCopia(ANNA, { id: 'n1', tipo: 'esito_da_controllare', testo: 'x' }, ORA);
        passaANonPartita(ANNA, 'n1', ORA + 3 * 24 * 3600 * 1000);

        expect(contaCopie(ANNA, ORA + 3 * 24 * 3600 * 1000)).toEqual({ esito_da_controllare: 0, non_partita: 1 });
        expect(leggiCopia(ANNA, 'n1', ORA + SETTE_GIORNI - 1)?.gesto).toBe(ORA);
        expect(contaCopie(ANNA, ORA + SETTE_GIORNI)).toEqual({ esito_da_controllare: 0, non_partita: 0 });
    });

    it('C5: il passaggio da A a B di un\u2019altra persona non tocca la copia', () => {
        salvaCopia(ANNA, { id: 'n1', tipo: 'esito_da_controllare', testo: 'x' }, ORA);
        passaANonPartita(BRUNO, 'n1', ORA);

        expect(contaCopie(ANNA, ORA)).toEqual({ esito_da_controllare: 1, non_partita: 0 });
    });

    it('C6: la copia tolta non si conta più (K.10b); togliere quella di un\u2019altra persona non la toglie', () => {
        salvaCopia(ANNA, { id: 'n1', tipo: 'non_partita', testo: 'x' }, ORA);
        togliCopia(BRUNO, 'n1');
        expect(contaCopie(ANNA, ORA)).toEqual({ esito_da_controllare: 0, non_partita: 1 });

        togliCopia(ANNA, 'n1');
        expect(leggiCopia(ANNA, 'n1', ORA)).toBeNull();
        expect(contaCopie(ANNA, ORA)).toEqual({ esito_da_controllare: 0, non_partita: 0 });
    });

    it('C7: risalvare la stessa copia non la conta due volte', () => {
        salvaCopia(ANNA, { id: 'n1', tipo: 'esito_da_controllare', testo: 'prima' }, ORA);
        salvaCopia(ANNA, { id: 'n1', tipo: 'esito_da_controllare', testo: 'dopo' }, ORA + 1000);

        expect(contaCopie(ANNA, ORA + 1000)).toEqual({ esito_da_controllare: 1, non_partita: 0 });
        expect(leggiCopia(ANNA, 'n1', ORA + 1000)?.testo).toBe('dopo');
    });

    it('C8: una copia che non si legge rende il conto non noto (null), mai zero (2.4.1)', () => {
        salvaCopia(ANNA, { id: 'n1', tipo: 'non_partita', testo: 'x' }, ORA);
        localStorage.setItem('zr-copia:rotta', '{non è json');

        expect(contaCopie(ANNA, ORA)).toBeNull();
    });

    it('C9: senza memoria del browser (localStorage che lancia) il conto è non noto e salvare non lancia', () => {
        salvaCopia(ANNA, { id: 'n1', tipo: 'non_partita', testo: 'x' }, ORA);
        const spia = vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
            throw new Error('negato');
        });
        try {
            expect(contaCopie(ANNA, ORA)).toBeNull();
            expect(leggiCopia(ANNA, 'n1', ORA)).toBeNull();
        } finally {
            spia.mockRestore();
        }
        const negata = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
            throw new Error('negata');
        });
        try {
            expect(contaCopie(ANNA, ORA)).toBeNull();
            expect(() => salvaCopia(ANNA, { id: 'n2', tipo: 'non_partita', testo: 'x' }, ORA)).not.toThrow();
        } finally {
            negata.mockRestore();
        }
    });
});
