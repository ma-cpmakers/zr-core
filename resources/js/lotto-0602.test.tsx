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
const tasto = (key: string, shiftKey = false) =>
    act(() => {
        document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true }));
    });
const metti = (iso: string) => act(() => giorno(iso)?.focus());

// Il mese controllato e rimandato: onMonthChange lo scrive dopo, fuori dall'evento (come una risposta del server).
let rimanda: () => Promise<void> = async () => {};
function Rimandato(p: { iniziale: string; min?: string; max?: string }) {
    const [mese, setMese] = useState(p.iniziale);
    const [mesi, setMesi] = useState<string[]>([]);
    rimanda = async () => {
        await act(async () => {
            await Promise.resolve();
            if (mesi.length) setMese(mesi[mesi.length - 1]!);
        });
    };
    return (
        <Calendar month={mese} onMonthChange={(m) => setMesi((x) => [...x, m])} min={p.min} max={p.max} today="2026-12-14" />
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
});
