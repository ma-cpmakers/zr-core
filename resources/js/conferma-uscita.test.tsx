import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConfermaDiUscita, testiDellaConferma } from './conferma-uscita';
import italiano from '../lingue/uscita/it.json';
import spagnolo from '../lingue/uscita/es.json';
import inglese from '../lingue/uscita/en.json';

// Voce #5955, T1.5: la conferma prima di «Esci», coi soli pezzi del design system (Dialog, due Button), testi del team UX
// (seguito 2 vince sui documenti di prima).

const LINGUE = { it: italiano, es: spagnolo, en: inglese };

describe('#5955 T1.5 · i testi della conferma', () => {
    it('K.2: una copia dall’esito non noto → riga A e chiusura al singolare', () => {
        const t = testiDellaConferma({ esito_da_controllare: 1, non_partita: 0 }, 'it');
        expect(t.titolo).toBe('Uscire dall\'account?');
        expect(t.capoversi).toEqual([italiano.rigaA1]);
        expect(t.chiusura).toEqual([italiano.chiusura1, italiano.chiusura1Dopo]);
    });

    it('K.3: tre copie dall’esito non noto → riga A col 3, chiusura al plurale', () => {
        const t = testiDellaConferma({ esito_da_controllare: 3, non_partita: 0 }, 'it');
        expect(t.capoversi).toEqual(['Hai 3 testi con l\'esito da controllare: non sappiamo ancora se sono arrivati.']);
        expect(t.chiusura).toEqual([italiano.chiusura, italiano.chiusuraDopo]);
    });

    it('K.4: una copia non partita → riga B e chiusura al singolare, nessun «non sappiamo»', () => {
        const t = testiDellaConferma({ esito_da_controllare: 0, non_partita: 1 }, 'it');
        expect(t.capoversi).toEqual([italiano.rigaB1]);
        expect(t.chiusura).toEqual([italiano.chiusura1, italiano.chiusura1Dopo]);
        expect([...t.capoversi, ...t.chiusura].join(' ')).not.toContain('non sappiamo');
    });

    it('K.5: una e una → riga A e riga B al singolare, in due capoversi, chiusura al plurale', () => {
        const t = testiDellaConferma({ esito_da_controllare: 1, non_partita: 1 }, 'it');
        expect(t.capoversi).toEqual([italiano.rigaA1, italiano.rigaB1]);
        expect(t.chiusura).toEqual([italiano.chiusura, italiano.chiusuraDopo]);
    });

    it('riga B al plurale col suo numero', () => {
        expect(testiDellaConferma({ esito_da_controllare: 0, non_partita: 4 }, 'it').capoversi).toEqual(['Hai 4 testi che non sono partiti.']);
    });

    it('conto non noto → la forma senza numeri, nessuna cifra', () => {
        const t = testiDellaConferma(null, 'it');
        expect(t.capoversi).toEqual([italiano.senzaNumeri]);
        expect(t.chiusura).toEqual([italiano.senzaNumeriChiusura, italiano.senzaNumeriChiusuraDopo]);
        expect([t.titolo, ...t.capoversi, ...t.chiusura].join(' ')).not.toMatch(/\d/);
    });

    it('la lingua della pagina, l’inglese per una lingua che non c’è', () => {
        expect(testiDellaConferma(null, 'es-ES').titolo).toBe(spagnolo.titolo);
        expect(testiDellaConferma(null, 'en').resta).toBe('Stay in Zeiras');
        expect(testiDellaConferma(null, 'de').titolo).toBe(inglese.titolo);
    });

    it('K.18: nessun testo dice che la copia si cancella o che la perdi, in nessuna lingua', () => {
        const vietati = /cancell|perd|borr|pierd|elimin|delet|eras|lose|lost|wip/i;
        for (const [lingua, testi] of Object.entries(LINGUE)) {
            for (const [chiave, testo] of Object.entries(testi)) {
                expect(`${lingua}.${chiave}: ${testo}`).not.toMatch(vietati);
            }
        }
    });

    it('le tre lingue hanno le stesse chiavi, e {n} dove serve', () => {
        for (const testi of [spagnolo, inglese]) {
            expect(Object.keys(testi).sort()).toEqual(Object.keys(italiano).sort());
            expect(testi.rigaA).toContain('{n}');
            expect(testi.rigaB).toContain('{n}');
        }
    });
});

describe('#5955 T1.5 · il dialogo', () => {
    let radice: HTMLDivElement;
    let root: Root;
    let comando: HTMLButtonElement;

    beforeEach(() => {
        document.documentElement.lang = 'it';
        comando = document.createElement('button');
        comando.textContent = 'Esci';
        document.body.append(comando);
        comando.focus();
        radice = document.createElement('div');
        document.body.append(radice);
        root = createRoot(radice);
    });

    afterEach(() => {
        act(() => root.unmount());
        radice.remove();
        comando.remove();
    });

    function apri(conto: Parameters<typeof testiDellaConferma>[0], lingua = 'it') {
        const onResta = vi.fn();
        const onEsci = vi.fn();
        const mostra = (aperto: boolean) =>
            act(() => root.render(<ConfermaDiUscita aperto={aperto} conto={conto} lingua={lingua} onResta={onResta} onEsci={onEsci} ritorno={comando} />));
        mostra(true);

        return { onResta, onEsci, mostra, dialogo: () => document.querySelector<HTMLElement>('[role="dialog"]') };
    }

    function pulsante(testo: string) {
        return [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find((b) => b.textContent?.trim() === testo);
    }

    it('titolo, righe, chiusura e due pulsanti; il fuoco su «Resta in Zeiras»', () => {
        const { dialogo } = apri({ esito_da_controllare: 1, non_partita: 1 });
        const d = dialogo()!;
        expect(d).not.toBeNull();
        expect(d.textContent).toContain('Uscire dall\'account?');
        expect(d.textContent).toContain(italiano.rigaA1);
        expect(d.textContent).toContain(italiano.rigaB1);
        expect(pulsante('Resta in Zeiras')).toBeDefined();
        expect(pulsante('Esci dall\'account')).toBeDefined();
        expect(document.activeElement).toBe(pulsante('Resta in Zeiras'));
    });

    it('le due frasi della chiusura stanno nello stesso capoverso, mai separate', () => {
        const { dialogo } = apri({ esito_da_controllare: 2, non_partita: 0 });
        const capoversi = [...dialogo()!.querySelectorAll('p')].map((p) => p.textContent ?? '');
        const chiusura = capoversi.filter((p) => p.includes(italiano.chiusura) || p.includes(italiano.chiusuraDopo));
        expect(chiusura).toHaveLength(1);
        expect(chiusura[0]).toContain(italiano.chiusura);
        expect(chiusura[0]).toContain(italiano.chiusuraDopo);
    });

    it('forma senza numeri: le due frasi finali insieme, nessuna cifra a schermo', () => {
        const { dialogo } = apri(null);
        const d = dialogo()!;
        expect(d.textContent).not.toMatch(/\d/);
        const insieme = [...d.querySelectorAll('p')].filter((p) => p.textContent?.includes(italiano.senzaNumeriChiusura));
        expect(insieme).toHaveLength(1);
        expect(insieme[0]!.textContent).toContain(italiano.senzaNumeriChiusuraDopo);
    });

    it('«Esci dall’account» esce; «Resta in Zeiras» resta', () => {
        const { onResta, onEsci } = apri({ esito_da_controllare: 1, non_partita: 0 });
        act(() => pulsante('Resta in Zeiras')!.click());
        expect(onResta).toHaveBeenCalledTimes(1);
        expect(onEsci).not.toHaveBeenCalled();
        act(() => pulsante('Esci dall\'account')!.click());
        expect(onEsci).toHaveBeenCalledTimes(1);
    });

    it('K.6: Esc vuol dire restare, mai uscire', () => {
        const { onResta, onEsci } = apri({ esito_da_controllare: 1, non_partita: 0 });
        act(() => {
            document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        });
        expect(onEsci).not.toHaveBeenCalled();
        expect(onResta).toHaveBeenCalledTimes(1);
    });

    it('K.12: chiuso, il fuoco torna al comando di partenza', () => {
        const { mostra } = apri({ esito_da_controllare: 1, non_partita: 0 });
        mostra(false);
        expect(document.activeElement).toBe(comando);
    });

    it('in spagnolo e in inglese i pulsanti nella lingua della pagina', () => {
        apri(null, 'es');
        expect(pulsante(spagnolo.resta)).toBeDefined();
        expect(pulsante(spagnolo.esci)).toBeDefined();
        act(() => root.render(<ConfermaDiUscita aperto conto={null} lingua="en" onResta={() => {}} onEsci={() => {}} ritorno={comando} />));
        expect(pulsante('Stay in Zeiras')).toBeDefined();
        expect(pulsante('Log out of your account')).toBeDefined();
    });
});
