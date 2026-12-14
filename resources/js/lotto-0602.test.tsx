import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Calendar } from './zeiras/componenti';

// v5.108.0 (voce #5107; lotto 0602 del design system, richiesta 488 di zr-home, #5105): Pagina su e Pagina giù nel
// Calendar portano il fuoco allo stesso giorno del mese prima o dopo e non lo perdono, nemmeno quando chi usa il
// calendario rimanda il mese (`month`) in un secondo momento, come una pagina che lo prende dal server.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;

beforeEach(() => {
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
});

const giorno = (iso: string) => contenitore.querySelector<HTMLButtonElement>(`.zr-cal-day[data-iso="${iso}"]`);
const fuoco = () => (document.activeElement as HTMLElement | null)?.dataset?.iso ?? document.activeElement?.tagName;
const tasto = (key: string, shiftKey = false, repeat = false) =>
    act(() => {
        document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, repeat, bubbles: true, cancelable: true }));
    });
const metti = (iso: string) => act(() => giorno(iso)?.focus());

// Il mese controllato e rimandato: onMonthChange lo scrive dopo, fuori dall'evento (come una risposta del server).
let rimanda: () => Promise<void> = async () => {};
function Rimandato(p: { iniziale: string; min?: string; max?: string; variant?: 'month'; dirotta?: string }) {
    const [mese, setMese] = useState(p.iniziale);
    const [mesi, setMesi] = useState<string[]>([]);
    rimanda = async () => {
        await act(async () => {
            await Promise.resolve();
            if (mesi.length) setMese(p.dirotta ?? mesi[mesi.length - 1]!);
        });
    };
    return (
        <Calendar
            month={mese}
            onMonthChange={(m) => setMesi((x) => [...x, m])}
            min={p.min}
            max={p.max}
            variant={p.variant}
            today="2026-12-14"
        />
    );
}

// Il genitore che applica ogni risposta in ordine, una alla volta (una fetch per mese chiesto).
let rispondi: () => Promise<void> = async () => {};
let chiesti: string[] = [];
function InOrdine(p: { iniziale: string; valore?: string }) {
    const [mese, setMese] = useState(p.iniziale);
    const [coda, setCoda] = useState<string[]>([]);
    rispondi = async () => {
        await act(async () => {
            await Promise.resolve();
            if (coda.length) {
                setMese(coda[0]!);
                setCoda(coda.slice(1));
            }
        });
    };
    return (
        <Calendar
            month={mese}
            value={p.valore}
            onMonthChange={(m) => {
                chiesti.push(m);
                setCoda((x) => [...x, m]);
            }}
            today="2026-12-14"
        />
    );
}

function Controllato(p: { iniziale: string }) {
    const [mese, setMese] = useState(p.iniziale);
    return <Calendar month={mese} onMonthChange={setMese} today="2026-12-14" />;
}

describe('lotto 0602 · voce 5107 (488): Pagina su e Pagina giù nel Calendar', () => {
    it('T1.1 mese libero: PageDown e PageUp portano il fuoco allo stesso giorno, l’ultimo se non c’è', () => {
        act(() => radice.render(<Calendar defaultMonth="2026-01" today="2026-12-14" />));
        metti('2026-01-31');
        tasto('PageDown');
        // deve fallire se: il fuoco è su BODY o fuori dal calendario
        expect(fuoco()).toBe('2026-02-28');
        tasto('PageUp');
        expect(fuoco()).toBe('2026-01-28');
    });

    it('T1.1 mese controllato nello stesso evento: il fuoco resta su un giorno', () => {
        act(() => radice.render(<Controllato iniziale="2026-03" />));
        metti('2026-03-15');
        tasto('PageDown');
        expect(fuoco()).toBe('2026-04-15');
        tasto('PageUp');
        expect(fuoco()).toBe('2026-03-15');
    });

    it('T1.1 mese controllato e rimandato: dopo il mese nuovo il fuoco è sul giorno, non su BODY', async () => {
        act(() => radice.render(<Rimandato iniziale="2026-03" />));
        metti('2026-03-15');
        tasto('PageDown');
        await rimanda();
        // deve fallire se: il fuoco è andato all'1 del mese di prima e poi, col mese nuovo, su BODY
        expect(fuoco()).toBe('2026-04-15');
        tasto('PageUp');
        await rimanda();
        expect(fuoco()).toBe('2026-03-15');
    });

    it('T1.2 verso un mese tutto fuori da min/max non cambia mese e il fuoco resta', async () => {
        act(() => radice.render(<Rimandato iniziale="2026-03" min="2026-03-05" max="2026-03-25" />));
        metti('2026-03-15');
        tasto('PageDown');
        await rimanda();
        expect(fuoco()).toBe('2026-03-15');
        tasto('PageUp');
        await rimanda();
        expect(fuoco()).toBe('2026-03-15');
    });

    it('T1.2 verso un mese in parte fuori il fuoco va al giorno sceglibile più vicino', async () => {
        act(() => radice.render(<Rimandato iniziale="2026-03" min="2026-02-20" max="2026-04-10" />));
        metti('2026-03-15');
        tasto('PageUp');
        await rimanda();
        // deve fallire se: il fuoco va al 15 febbraio, prima di min
        expect(fuoco()).toBe('2026-02-20');
        metti('2026-02-28');
        tasto('PageDown');
        await rimanda();
        tasto('PageDown');
        await rimanda();
        // 28 aprile è dopo max: il fuoco va al 10
        expect(fuoco()).toBe('2026-04-10');
    });

    it('T1.3 Shift+PageDown cambia anno; nella settimana PageDown sposta di sette giorni', () => {
        act(() => radice.render(<Controllato iniziale="2026-03" />));
        metti('2026-03-15');
        tasto('PageDown', true);
        expect(fuoco()).toBe('2027-03-15');
        act(() => radice.render(<Calendar variant="week" defaultValue="2026-03-11" today="2026-12-14" />));
        metti('2026-03-11');
        tasto('PageDown');
        expect(fuoco()).toBe('2026-03-18');
        tasto('PageUp');
        expect(fuoco()).toBe('2026-03-11');
    });

    it('R1 in attesa del mese le frecce ripartono dal giorno col fuoco, non dall’1', async () => {
        act(() => radice.render(<Rimandato iniziale="2026-03" />));
        metti('2026-03-15');
        tasto('PageDown');
        tasto('ArrowRight');
        // deve fallire se: il cursore in attesa è l'1 del mese e la freccia porta al 2
        expect(fuoco()).toBe('2026-03-16');
        await rimanda();
        expect(fuoco()).toBe('2026-03-16');
    });

    it('R2 il mese che arriva dopo non toglie il fuoco a chi lo ha fuori dal calendario', async () => {
        act(() => radice.render(<Rimandato iniziale="2026-03" />));
        const fuori = contenitore.appendChild(document.createElement('button'));
        metti('2026-03-15');
        tasto('PageDown');
        act(() => fuori.focus());
        await rimanda();
        // deve fallire se: il giorno di aprile strappa il fuoco al pulsante fuori
        expect(document.activeElement).toBe(fuori);
        expect(giorno('2026-04-15')?.tabIndex).toBe(0);
    });

    it('R3 il genitore rimanda un altro mese: il fuoco va al giorno del mese nuovo, non su BODY', async () => {
        act(() => radice.render(<Rimandato iniziale="2026-03" dirotta="2026-05" />));
        metti('2026-03-15');
        tasto('PageDown');
        await rimanda();
        expect(fuoco()).toBe('2026-05-01');
        tasto('ArrowRight');
        expect(fuoco()).toBe('2026-05-02');
    });

    it('R4 un clic su un giorno durante l’attesa tiene il mese del clic', async () => {
        act(() => radice.render(<Rimandato iniziale="2026-03" />));
        metti('2026-03-15');
        tasto('PageDown');
        // nel browser il pulsante prende il fuoco al mousedown, prima del clic
        metti('2026-03-20');
        act(() => giorno('2026-03-20')?.click());
        await rimanda();
        // deve fallire se: la vista salta ad aprile, il mese lasciato
        expect(giorno('2026-03-20')?.closest('td')?.className).not.toContain('is-outside');
        expect(fuoco()).toBe('2026-03-20');
    });

    it('variant month: PageDown e PageUp col mese controllato e rimandato', async () => {
        act(() => radice.render(<Rimandato iniziale="2026-03" variant="month" />));
        metti('2026-03-31');
        tasto('PageDown');
        await rimanda();
        expect(fuoco()).toBe('2026-04-30');
        tasto('PageUp');
        await rimanda();
        expect(fuoco()).toBe('2026-03-30');
    });

    it('N2 risposte in ordine: PageDown e poi una freccia nel mese mostrato, il fuoco arriva al giorno della freccia', async () => {
        chiesti = [];
        act(() => radice.render(<InOrdine iniziale="2026-03" />));
        metti('2026-03-15');
        tasto('PageDown');
        tasto('ArrowRight');
        await rispondi();
        // deve fallire se: col mese di passaggio il fuoco cade su BODY
        expect(fuoco()).not.toBe('BODY');
        await rispondi();
        expect(fuoco()).toBe('2026-03-16');
    });

    it('N3 risposte in ordine: PageDown e PageUp, il fuoco arriva al 15 febbraio', async () => {
        chiesti = [];
        act(() => radice.render(<InOrdine iniziale="2026-03" />));
        metti('2026-03-15');
        tasto('PageDown');
        tasto('PageUp');
        await rispondi();
        await rispondi();
        // deve fallire se: aprile è preso per un altro mese, il bersaglio si consuma e con febbraio il fuoco è su BODY
        expect(fuoco()).toBe('2026-02-15');
    });

    it('N4 il fuoco sulla freccia del mese resta lì quando arriva il mese', async () => {
        act(() => radice.render(<Rimandato iniziale="2026-03" />));
        metti('2026-03-15');
        tasto('PageDown');
        const freccia = contenitore.querySelector<HTMLButtonElement>('.zr-cal-nav button');
        act(() => freccia?.focus());
        await rimanda();
        expect(document.activeElement).toBe(freccia);
    });

    it('N5 col valore in un altro mese una freccia nel mese mostrato non chiede il mese', () => {
        chiesti = [];
        act(() => radice.render(<InOrdine iniziale="2026-03" valore="2026-05-10" />));
        metti('2026-03-15');
        tasto('ArrowRight');
        expect(fuoco()).toBe('2026-03-16');
        // deve fallire se: onMonthChange('2026-03') per il mese già mostrato
        expect(chiesti).toEqual([]);
    });

    it('D1 la richiesta del mese che non arriva si ripete: «Mese successivo» e PageDown chiedono di nuovo aprile', () => {
        const chiesti1: string[] = [];
        // il genitore non cambia mai il mese (la lettura del mese nuovo è fallita)
        act(() => radice.render(<Calendar month="2026-03" onMonthChange={(m) => { chiesti1.push(m); }} today="2026-12-14" />));
        const successivo = contenitore.querySelectorAll<HTMLButtonElement>('.zr-cal-nav button')[1];
        act(() => successivo?.click());
        act(() => successivo?.click());
        metti('2026-03-10');
        tasto('PageDown');
        tasto('PageDown');
        // deve fallire se: dopo la prima richiesta il mese già chiesto non si chiede più (il fuoco sul 10 chiede marzo, che c'è)
        expect(chiesti1).toEqual(['2026-04', '2026-04', '2026-03', '2026-04', '2026-04']);
    });

    it('D2 coi mesi chiesti e il genitore fermo, chi porta il fuoco fuori non se lo vede riportare al cambio di mese', async () => {
        let vai: () => void = () => {};
        function Fermo() {
            const [mese, setMese] = useState('2026-03');
            vai = () => setMese('2026-04');
            // il genitore tiene l'ultimo mese chiesto: marzo c'è già, aprile non lo applica
            return <Calendar month={mese} onMonthChange={() => {}} today="2026-12-14" />;
        }
        act(() => radice.render(<Fermo />));
        metti('2026-03-15');
        tasto('PageDown');
        tasto('ArrowRight');
        expect(fuoco()).toBe('2026-03-16');
        act(() => (document.activeElement as HTMLElement).blur());
        await act(async () => { await Promise.resolve(); });
        act(() => vai());
        // deve fallire se: aprile dal genitore riporta il fuoco nel calendario
        expect(fuoco()).toBe('BODY');
    });

    it('R1 col tasto tenuto premuto il mese che non arriva si chiede una volta sola, e di nuovo alla pressione dopo', () => {
        const chiesti1: string[] = [];
        // il genitore non cambia mai il mese (la lettura del mese nuovo è in viaggio, o fallita)
        act(() => radice.render(<Calendar month="2026-03" onMonthChange={(m) => { chiesti1.push(m); }} today="2026-12-14" />));
        metti('2026-03-10');
        chiesti1.length = 0;
        tasto('PageDown');
        for (let i = 0; i < 4; i++) tasto('PageDown', false, true);
        // deve fallire se: ogni ripetizione del tasto (30 al secondo) chiede di nuovo aprile
        expect(chiesti1).toEqual(['2026-04']);
        tasto('PageDown');
        // deve fallire se: dopo le ripetizioni la pressione nuova non chiede più il mese che non è arrivato (D1)
        expect(chiesti1).toEqual(['2026-04', '2026-04']);
    });

    it('R4 un focusout verso un altro giorno del calendario non toglie il fuoco che aspetta il mese', async () => {
        act(() => radice.render(<Rimandato iniziale="2026-03" />));
        metti('2026-03-15');
        act(() => (document.activeElement as HTMLElement).blur());
        await act(async () => { await Promise.resolve(); });
        expect(fuoco()).toBe('BODY');
        // Pagina giù sul 15 e poi un focusout sintetico verso il 16 (dentro la radice), col fuoco della pagina altrove
        act(() => {
            giorno('2026-03-15')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true, cancelable: true }));
        });
        act(() => {
            giorno('2026-03-15')?.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: giorno('2026-03-16') }));
        });
        await act(async () => { await Promise.resolve(); });
        await rimanda();
        // deve fallire se: il focusout verso un giorno del calendario conta come fuoco portato fuori e aprile non lo prende
        expect(fuoco()).toBe('2026-04-15');
    });
});
