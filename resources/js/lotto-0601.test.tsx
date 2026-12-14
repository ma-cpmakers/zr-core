import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Calendar } from './zeiras/componenti';

// v5.107.0 (voce #5106; lotto 0601 del design system, richiesta 487 di zr-home, #5088). Il banco del lotto sta in
// ~/.local/share/zr-core/revisioni/banco-0601 (21 controlli con React 19 e 18): qui ciò che i moduli prendono dal pacchetto.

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

const frecce = () => [...contenitore.querySelectorAll<HTMLButtonElement>('.zr-cal-nav button')];
const giorni = () => [...contenitore.querySelectorAll<HTMLButtonElement>('.zr-cal-day')].map((b) => b.dataset.iso ?? '');
// Il mese in vista: quello che ha più giorni nella griglia (le celle prima e dopo sono di altri mesi).
const meseInVista = () => {
    const conta = new Map<string, number>();
    for (const iso of giorni()) conta.set(iso.slice(0, 7), (conta.get(iso.slice(0, 7)) ?? 0) + 1);
    return [...conta].sort((a, b) => b[1] - a[1])[0]?.[0];
};

describe('lotto 0601 · voce 5106 (487): il mese del Calendar controllato', () => {
    it('T1.1 con month il calendario mostra quel mese anche col giorno scelto in un altro', () => {
        act(() => radice.render(<Calendar value="2026-03-10" month="2026-07" today="2026-12-14" />));
        // deve fallire se: il mese segue il giorno scelto (marzo) invece di month
        expect(meseInVista()).toBe('2026-07');
    });

    it('T1.1 le frecce chiamano onMonthChange; se chi lo usa non rimanda month il mese resta', () => {
        const chiesti: string[] = [];
        act(() => radice.render(<Calendar month="2026-07" onMonthChange={(m: string) => chiesti.push(m)} today="2026-12-14" />));
        act(() => frecce()[1]!.click());
        act(() => frecce()[0]!.click());
        expect(chiesti).toStrictEqual(['2026-08', '2026-06']);
        expect(meseInVista()).toBe('2026-07');
    });

    it('T1.1 anche Pagina giù chiama onMonthChange, e senza month rimandato il mese resta', () => {
        const chiesti: string[] = [];
        act(() => radice.render(<Calendar month="2026-07" onMonthChange={(m: string) => chiesti.push(m)} today="2026-12-14" />));
        const giorno = contenitore.querySelector<HTMLButtonElement>('.zr-cal-day[tabindex="0"]')!;
        act(() => giorno.focus());
        act(() => giorno.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true })));
        expect([chiesti, meseInVista()]).toStrictEqual([['2026-08'], '2026-07']);
    });

    it('T1.1 con month rimandato da chi lo usa il mese cambia', () => {
        function Controllato() {
            const [mese, setMese] = useState('2026-07');
            return <Calendar month={mese} onMonthChange={setMese} today="2026-12-14" />;
        }
        act(() => radice.render(<Controllato />));
        act(() => frecce()[1]!.click());
        expect(meseInVista()).toBe('2026-08');
    });
});

describe('lotto 0601 · voce 5106 (487): le frecce spente ai limiti', () => {
    it('T1.2 freccia spenta quando il mese dopo è tutto oltre max: aria-disabled, nessun cambio, il fuoco resta', () => {
        const chiesti: string[] = [];
        act(() => radice.render(<Calendar defaultMonth="2026-07" min="2026-07-05" max="2026-07-20" onMonthChange={(m: string) => chiesti.push(m)} today="2026-12-14" />));
        const [prima, dopo] = frecce();
        expect([prima!.getAttribute('aria-disabled'), dopo!.getAttribute('aria-disabled')]).toStrictEqual(['true', 'true']);
        act(() => dopo!.focus());
        act(() => dopo!.click());
        act(() => prima!.click());
        // deve fallire se: un clic porta a un mese senza giorni sceglibili
        expect([meseInVista(), chiesti.length, document.activeElement === dopo]).toStrictEqual(['2026-07', 0, true]);
    });

    it.each(['PageDown', 'PageUp'])('T1.2 %s non porta a un mese tutto fuori da min/max', (key) => {
        act(() => radice.render(<Calendar defaultMonth="2026-07" min="2026-07-05" max="2026-07-20" today="2026-12-14" />));
        const giorno = contenitore.querySelector<HTMLButtonElement>('.zr-cal-day[tabindex="0"]')!;
        act(() => giorno.focus());
        act(() => giorno.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })));
        expect(meseInVista()).toBe('2026-07');
    });

    // deve fallire se: si confronta il giorno intero e non il mese (il cursore al 25 o al 1° spegnerebbe un mese con giorni sceglibili)
    it('T1.2 col cursore al 25 e max al 20 del mese dopo la freccia dopo resta viva', () => {
        act(() => radice.render(<Calendar defaultValue="2026-07-25" max="2026-08-20" today="2026-12-14" />));
        expect(frecce()[1]!.hasAttribute('aria-disabled')).toBe(false);
        act(() => frecce()[1]!.click());
        expect(meseInVista()).toBe('2026-08');
    });

    it('T1.2 col cursore al 1° e min al 15 del mese prima la freccia prima resta viva', () => {
        act(() => radice.render(<Calendar defaultMonth="2026-07" min="2026-06-15" today="2026-12-14" />));
        expect(frecce()[0]!.hasAttribute('aria-disabled')).toBe(false);
        act(() => frecce()[0]!.click());
        expect(meseInVista()).toBe('2026-06');
    });

    it('T1.2 settimana: frecce spente quando la settimana prima e dopo è tutta fuori, viva quando un giorno è dentro', () => {
        act(() => radice.render(<Calendar variant="week" defaultValue="2026-07-15" min="2026-07-13" max="2026-07-19" today="2026-12-14" />));
        const prima = giorni();
        expect(frecce().map((f) => f.getAttribute('aria-disabled'))).toStrictEqual(['true', 'true']);
        act(() => frecce()[1]!.click());
        act(() => frecce()[0]!.click());
        expect(giorni()).toStrictEqual(prima);
        // deve fallire se: si guarda il primo giorno della settimana prima invece dell'ultimo (07-10 sta nella settimana del 6)
        act(() => radice.render(<Calendar variant="week" defaultValue="2026-07-15" min="2026-07-10" max="2026-07-20" today="2026-12-14" />));
        expect(frecce().map((f) => f.hasAttribute('aria-disabled'))).toStrictEqual([false, false]);
        act(() => frecce()[1]!.click());
        expect(giorni()).toContain('2026-07-20');
    });

    it('T1.2 dentro i limiti la freccia è viva e cambia mese', () => {
        act(() => radice.render(<Calendar defaultMonth="2026-07" min="2026-07-05" max="2026-08-20" today="2026-12-14" />));
        const [prima, dopo] = frecce();
        expect([prima!.getAttribute('aria-disabled'), dopo!.hasAttribute('aria-disabled')]).toStrictEqual(['true', false]);
        act(() => dopo!.click());
        expect(meseInVista()).toBe('2026-08');
    });
});

describe('lotto 0601 · voce 5106 (487): le regole delle frecce nel CSS che i moduli prendono', () => {
    const fogli = {
        bundle: readFileSync(resolve(__dirname, '../zeiras/bundle.css'), 'utf8'),
        moduli: readFileSync(resolve(__dirname, '../css/bundle.css'), 'utf8'),
        calendar: readFileSync(resolve(__dirname, '../css/zeiras/Calendar.css'), 'utf8'),
    };
    const spenta = '.zr-cal-nav .zr-btn[aria-disabled="true"] { opacity: .5; cursor: not-allowed; }';
    const stretta = '@media (max-width: 719.98px) { .zr-cal-nav .zr-btn-icon { width: 44px; height: 44px; } }';

    it.each(Object.entries(fogli))('T1.2 e T1.3 %s: freccia spenta a .5 e da 44 px sotto i 720', (_, css) => {
        const senzaCommenti = css.replace(/\/\*[\s\S]*?\*\//g, '');
        // deve fallire se: a 390 px le frecce restano da 32 (la regola manca, o vale da 720 in su)
        expect([senzaCommenti.includes(spenta), senzaCommenti.includes(stretta)]).toStrictEqual([true, true]);
    });
});
