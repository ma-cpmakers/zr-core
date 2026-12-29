import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DataTable, formatDate } from './zeiras/componenti';

// v5.103.0 (voci 5096 e 5098; lotto 0598 del design system; richieste 483 e 484). Il banco del lotto sta in
// ~/.local/share/zr-core/revisioni/banco-0598: qui ciò che i moduli prendono dal pacchetto.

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
    document.documentElement.lang = '';
});

const quest = new Date().getFullYear();
const corta = (lingua: string, opzioni: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(lingua, { day: 'numeric', month: 'short', timeZone: 'UTC', ...opzioni }).format(new Date(Date.UTC(2026, 11, 7)));

describe('lotto 0598 · voce 5096 (483): onSelect dice da dove viene il cambio', () => {
    const righe = Array.from({ length: 3 }, (_, i) => ({ id: i + 1, nome: `Riga ${i + 1}` }));

    it('T1.1 «Seleziona questa pagina» (era «Seleziona tutti», voce #5973) → { via: "tutte" }, la casella di una riga → { via: "riga" }; la lista resta il primo argomento', () => {
        const chiamate: unknown[][] = [];
        act(() =>
            radice.render(
                <DataTable columns={[{ key: 'nome', label: 'Nome' }]} rows={righe} selectable onSelect={(...a: unknown[]) => chiamate.push(a)} />,
            ),
        );
        const tutti = contenitore.querySelector<HTMLInputElement>('input[type="checkbox"][aria-label="Seleziona questa pagina"]');
        const caselle = [...contenitore.querySelectorAll<HTMLInputElement>('tbody input[type="checkbox"]')];
        expect([tutti === null, caselle.length]).toStrictEqual([false, 3]);
        act(() => caselle[0]!.click());
        act(() => tutti!.click());
        // deve fallire se: i due clic danno lo stesso secondo argomento, o cambia la lista del primo (T1.2)
        expect(chiamate).toStrictEqual([
            [[1], { via: 'riga' }],
            [[1, 2, 3], { via: 'tutte' }],
        ]);
    });
});

describe('lotto 0598 · voce 5098 (484): formatDate in forma corta', () => {
    it('T1.1 giorno e mese abbreviato nella lingua dell\'app, senza anno nell\'anno in corso', () => {
        const d = `${quest}-12-07`;
        const attese = ['it', 'es', 'en'].map((l) => new Intl.DateTimeFormat(l, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(quest, 11, 7))));
        document.documentElement.lang = 'es';
        const daHtml = formatDate(d, { mode: 'short' });
        // deve fallire se: c'è l'anno, il mese è intero, o la lingua non è quella dell'app
        expect([formatDate(d, { mode: 'short', locale: 'it' }), daHtml, formatDate(d, { mode: 'short', locale: 'en' })]).toStrictEqual(attese);
        expect(attese[2]).toBe('Dec 7');
        expect(attese.some((x) => x.includes(String(quest)) || /dicembre|diciembre|December/.test(x))).toBe(false);
    });

    it('T1.2 vuoto, null, undefined, non valido → \'\'; con l\'ora la sola data corta', () => {
        const vuote = ['', null, undefined, '2026-13-40', 'abc'].map((v) => formatDate(v, { mode: 'short', locale: 'it' }));
        expect(vuote).toStrictEqual(['', '', '', '', '']);
        expect(formatDate(`${quest}-12-07T18:45`, { mode: 'short', locale: 'it' })).toBe(formatDate(`${quest}-12-07`, { mode: 'short', locale: 'it' }));
    });

    it('T1.3 i modi di prima non cambiano', () => {
        // deve fallire se: cambia anche una sola uscita di mode assente, 'date' e 'datetime' (gg/mm/aaaa, v5.102.0)
        expect([formatDate('2026-12-07'), formatDate('2026-12-07', { mode: 'date' }), formatDate('2026-12-07T18:45', { mode: 'datetime' }), formatDate('abc')]).toStrictEqual([
            '07/12/2026',
            '07/12/2026',
            '07/12/2026 18:45',
            '',
        ]);
    });

    it('T1.4 un anno che non è quello di oggi porta l\'anno', () => {
        const passato = quest === 2025 ? '2024-12-07' : '2025-12-07';
        const anno = passato.slice(0, 4);
        const conAnno = (l: string) => new Intl.DateTimeFormat(l, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(+anno, 11, 7)));
        expect(['it', 'es', 'en'].map((l) => formatDate(passato, { mode: 'short', locale: l }))).toStrictEqual(['it', 'es', 'en'].map(conAnno));
        expect(formatDate(`${quest + 1}-12-07`, { mode: 'short', locale: 'en' })).toContain(String(quest + 1));
        expect(corta('en', { year: 'numeric' })).toBe('Dec 7, 2026');
    });
});
