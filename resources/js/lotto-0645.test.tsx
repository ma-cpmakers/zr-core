import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DealPipeline } from './zeiras/componenti';

/** Lotto 0645, voce 5425 (richiesta 592): un totale e un ponderato per valuta, mai sommate fra loro. */
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Prop = Parameters<typeof DealPipeline>[0];
type Fase = NonNullable<Prop['stages']>[number];

let radice: Root;
let container: HTMLElement;

beforeEach(() => {
    document.documentElement.lang = 'it';
    container = document.body.appendChild(document.createElement('div'));
    radice = createRoot(container);
});

afterEach(() => {
    act(() => radice.unmount());
    container.remove();
});

const carta = (id: string, amount: number, currency?: string) => ({ id, title: `T${id}`, company: 'Acme', amount, probability: 50, ...(currency ? { currency } : {}) });
const somma = (...x: [string, number][]) => x.map(([currency, amount]) => ({ currency, amount }));
const fase = (id: string, resto: Partial<Fase>): Fase => ({ id, title: id.toUpperCase(), deals: [], ...resto });

const mostra = (stages: Fase[], p: Partial<Prop> = {}) => act(() => radice.render(<DealPipeline sums="head" stages={stages} {...p} />));
const pulito = (t: string | null | undefined) => (t ?? '').replace(/\u00a0/g, ' ').replace(/\.(?=\d{3})/g, '');
const righe = (id: string) => [...container.querySelectorAll(`[data-stage="${id}"] .zr-col-meta-tot`)].map((e) => pulito(e.textContent));
const piede = (id: string) => [...container.querySelectorAll(`[data-stage="${id}"] .zr-col-sum`)].map((e) => pulito(e.textContent));
const testa = () => pulito(container.querySelector('.zr-board-head')?.textContent);
const sposta = async (id: string, dove: string) => {
    await act(async () => (container.querySelector(`[data-deal-id="${id}"] .zr-card-actions`) as HTMLElement).click());
    const voce = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((e) => e.textContent === `Sposta in ${dove}`)!;
    await act(async () => voce.click());
};

describe('voce 5425: la DealPipeline con più valute', () => {
    it('una lista dà una riga per valuta, nel suo ordine; un numero resta una riga', () => {
        mostra([fase('a', { total: somma(['EUR', 3000], ['MXN', 5000], ['COP', 1234567890]) }), fase('b', { total: 500 })]);
        expect(righe('a')).toEqual(['Totale 3000 €', '5000 MXN', '1234567890 COP']);
        expect(righe('b')).toEqual(['Totale 500 €']);
        expect(pulito(container.querySelector('[data-stage="a"] .zr-col-meta .zr-visually-hidden')!.textContent)).toBe('0 trattative, Totale 3000 €, 5000 MXN, 1234567890 COP');
    });

    it.each(['head', 'foot'] as const)('con sums="%s" carte di valute diverse non danno mai una somma, nemmeno con un numero del modulo', (sums) => {
        const miste = [carta('1', 1000, 'EUR'), carta('2', 5000, 'MXN')];
        mostra([fase('a', { deals: miste }), fase('b', { deals: miste.map((d) => ({ ...d, id: `b${d.id}` })), total: 6000, weighted: 3000 })], { sums, totals: { open: 12000, weighted: 6000 } });
        expect(container.querySelectorAll('.zr-col-meta-tot, .zr-col-sum')).toHaveLength(0);
        expect(testa()).not.toMatch(/Aperte|Ponderate/);
    });

    it('null è «non disponibile»: non si mostra e non si calcola', () => {
        mostra([fase('a', { deals: [carta('1', 1000)], total: null, weighted: null })], { sums: 'foot' });
        expect(piede('a')).toEqual([]);
        expect(testa()).not.toMatch(/Aperte|Ponderate/);
    });

    it('la somma delle carte è nella loro valuta', () => {
        mostra([fase('a', { deals: [carta('1', 1000, 'MXN'), carta('2', 500, 'MXN')] })], { sums: 'foot' });
        expect(piede('a')).toEqual(['Totale1500 MXN', 'Ponderato750 MXN']);
        expect(testa()).toContain('Aperte 1500 MXN · Ponderate 750 MXN');
    });

    it('uno spostamento cambia solo la riga della valuta, e torna com’era se il modulo lo ferma', async () => {
        let rifiuta: (v: boolean) => void = () => {};
        const onMove = vi.fn(() => new Promise<boolean>((r) => (rifiuta = r)));
        mostra([fase('a', { total: somma(['EUR', 3000], ['MXN', 5000]), deals: [carta('1', 1000, 'EUR'), carta('2', 5000, 'MXN'), carta('3', 9)] }), fase('b', { total: 500 })], { onMove } as Partial<Prop>);
        await sposta('2', 'B');
        expect(righe('a')).toEqual(['Totale 3000 €', '0 MXN']);
        expect(righe('b')).toEqual(['Totale 500 €', '5000 MXN']);
        await act(async () => rifiuta(false));
        expect(righe('a')).toEqual(['Totale 3000 €', '5000 MXN']);
        expect(righe('b')).toEqual(['Totale 500 €']);
    });

    it('una carta senza valuta fra più valute non cambia nessun totale', async () => {
        const due = somma(['EUR', 3000], ['MXN', 5000]);
        mostra([fase('a', { total: due, deals: [carta('3', 9)] }), fase('b', { total: due })]);
        await sposta('3', 'B');
        expect([righe('a'), righe('b')]).toEqual([['Totale 3000 €', '5000 MXN'], ['Totale 3000 €', '5000 MXN']]);
    });

    it('la testata segue lo spostamento, ognuna nella sua valuta', async () => {
        mostra([fase('a', { deals: [carta('1', 1000, 'EUR'), carta('2', 5000, 'MXN')], total: null }), fase('won', {})], { totals: { open: somma(['EUR', 4000], ['MXN', 5000]), weighted: null } });
        expect(testa()).toContain('Aperte 4000 €, 5000 MXN');
        await sposta('1', 'WON');
        expect(testa()).toContain('Aperte 3000 €, 5000 MXN');
    });

    it('una valuta che la lista della testata non ha non entra col segno meno', async () => {
        mostra([fase('a', { deals: [carta('1', 1000, 'EUR'), carta('2', 500, 'MXN')] }), fase('won', {})], { totals: { open: somma(['EUR', 1000]) } });
        await sposta('2', 'WON');
        expect(testa()).toContain('Aperte 1000 €');
        expect(testa()).not.toContain('MXN');
    });

    it.each([
        ['it', '+ altre 2', '+ altre 2 valute: Totale, A', 'Mostra meno'],
        ['en', '+ 2 more', '+ 2 more currencies: Total, A', 'Show less'],
        ['es', '+ 2 más', '+ 2 más monedas: Total, A', 'Mostrar menos'],
    ])('oltre tre valute se ne vedono due e un pulsante (%s)', (lingua, testo, nome, meno) => {
        document.documentElement.lang = lingua;
        mostra([fase('a', { total: somma(['EUR', 1], ['MXN', 2], ['COP', 3], ['USD', 4]) }), fase('b', { total: somma(['EUR', 1], ['MXN', 2], ['COP', 3]) })]);
        const b = container.querySelector<HTMLButtonElement>('[data-stage="a"] .zr-cur-more')!;
        expect([righe('a').length, b.textContent, b.getAttribute('aria-label'), b.getAttribute('aria-expanded')]).toEqual([2, testo, nome, 'false']);
        expect(righe('b')).toHaveLength(3);
        expect(container.querySelector('[data-stage="b"] .zr-cur-more')).toBeNull();
        act(() => b.click());
        expect([righe('a').length, b.textContent, b.getAttribute('aria-expanded')]).toEqual([4, meno, 'true']);
    });

    it('formatAmount riceve la valuta; se prende solo il valore non scrive importi di un’altra valuta', () => {
        const stages = [fase('a', { total: somma(['EUR', 1], ['MXN', 2]), deals: [carta('1', 7, 'MXN')] })];
        mostra(stages, { formatAmount: (v, c) => `${c} ${v}` });
        expect(righe('a')).toEqual(['Totale EUR 1', 'MXN 2']);
        expect(container.querySelector('.zr-deal-amount')!.textContent).toBe('MXN 7');
        mostra(stages, { formatAmount: (v) => `€${v}` });
        expect(righe('a')).toEqual(['Totale €1', '2 MXN']);
        expect(pulito(container.querySelector('.zr-deal-amount')!.textContent)).toBe('7 MXN');
    });
});
