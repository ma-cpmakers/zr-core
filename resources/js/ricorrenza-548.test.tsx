import { readFileSync } from 'node:fs';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { checkRecurrence, describeRecurrence, expandRecurrence, LabelsProvider, RecurrenceField } from './zeiras/componenti';

// v5.144.0 (voce 5206, richiesta 548; lotto 0631 del design system, tag ds-1797648096-f37d): il RecurrenceField, la ripetizione
// di una data come la SerieDate del mockup unico, preso dal modulo generato come lo prende un modulo, e le tre funzioni pure
// che danno le date, la frase e le date che non entrano (T1.1-T1.6 della voce). I suoi stili stanno in
// resources/css/zeiras/RecurrenceField.css, fuori da zeiras.css (T2.1).

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;

beforeEach(() => {
    vi.useFakeTimers();
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
    vi.useRealTimers();
});

const LUNEDI = '2026-12-21';
const monta = (elemento: React.ReactElement) => {
    act(() => radice.render(elemento));
    act(() => vi.advanceTimersByTime(150));
};
const etichetta = (testo: string) => [...contenitore.querySelectorAll('label')].find((l) => l.textContent?.trim() === testo);
const campo = (testo: string) => {
    const l = etichetta(testo);
    return ((l?.htmlFor ? document.getElementById(l.htmlFor) : l?.querySelector('input, select')) ?? null) as HTMLInputElement | HTMLSelectElement | null;
};
const scegli = (testo: string, valore: string) => {
    const s = campo(testo) as HTMLSelectElement;
    const imposta = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')!.set!;
    act(() => { imposta.call(s, valore); s.dispatchEvent(new Event('change', { bubbles: true })); });
};
const scrivi = (testo: string, valore: string) => {
    const i = campo(testo) as HTMLInputElement;
    const imposta = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    act(() => { imposta.call(i, valore); i.dispatchEvent(new Event('input', { bubbles: true })); });
};
const scriviEdEsci = (testo: string, valore: string) => {
    act(() => (campo(testo) as HTMLInputElement).focus());
    scrivi(testo, valore);
    act(() => (campo(testo) as HTMLInputElement).blur());
};
const giorni = () => [...contenitore.querySelectorAll<HTMLButtonElement>('.zr-recurrence-day')];
const sintesi = () => contenitore.querySelector('.zr-recurrence-summary') as HTMLElement;

describe('RecurrenceField (lotto 0631, richiesta 548)', () => {
    it('T1.1 un fieldset «Ripetizione» che parte da «Non si ripete»; «Ogni quante settimane» tiene un intero da 1 a 52, le cifre sole', () => {
        const onChange = vi.fn();
        monta(<RecurrenceField start={LUNEDI} onChange={onChange} />);
        expect(contenitore.querySelector('fieldset.zr-recurrence > legend')?.textContent).toBe('Ripetizione');
        expect((campo('Si ripete') as HTMLSelectElement).value).toBe('none');
        expect([...(campo('Si ripete') as HTMLSelectElement).options].map((o) => o.textContent)).toEqual(['Non si ripete', 'Ogni giorno', 'Ogni settimana', 'Ogni mese']);
        expect(campo('Ogni quante settimane')).toBeNull();

        scegli('Si ripete', 'week');
        expect(campo('Ogni quante settimane')).not.toBeNull();
        onChange.mockClear();
        scrivi('Ogni quante settimane', '0');
        expect(onChange).not.toHaveBeenCalled();
        scrivi('Ogni quante settimane', '53');
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ every: 52 }));
        expect((campo('Ogni quante settimane') as HTMLInputElement).value).toBe('52');
        scrivi('Ogni quante settimane', '3a');
        expect((campo('Ogni quante settimane') as HTMLInputElement).value).toBe('3');
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ every: 3 }));
    });

    it('T1.2 «Quali giorni»: sette pulsanti col nome intero, acceso il giorno di start; l\'ultimo acceso non si spegne', () => {
        const onChange = vi.fn();
        monta(<RecurrenceField start={LUNEDI} defaultValue={{ repeat: 'week' }} onChange={onChange} />);
        expect(giorni().map((b) => b.getAttribute('aria-label'))).toEqual(['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica']);
        expect(giorni().map((b) => b.textContent).join('')).toBe('LMMGVSD');
        expect(giorni().map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false', 'false', 'false', 'false', 'false']);

        act(() => giorni()[0]!.click());
        expect(onChange).not.toHaveBeenCalled();
        expect(giorni()[0]!.getAttribute('aria-pressed')).toBe('true');
        act(() => giorni()[3]!.click());
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ days: [0, 3] }));
        act(() => giorni()[0]!.click());
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ days: [3] }));
        expect(giorni().filter((b) => b.getAttribute('aria-pressed') === 'true')).toHaveLength(1);
    });

    it('T1.2 il giorno acceso è quello di start: con start giovedì è acceso il quarto pulsante (revisione R2)', () => {
        const onChange = vi.fn();
        monta(<RecurrenceField start="2026-12-24" defaultValue={{ repeat: 'week' }} onChange={onChange} />);
        expect(giorni().map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'false', 'true', 'false', 'false', 'false']);
        act(() => giorni()[0]!.click());
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ days: [0, 3] }));
    });

    it('«Ogni quanti giorni» con «Ogni giorno», «Ogni quanti mesi» con «Ogni mese»; i giorni a 36 px, 44 al tocco (revisione R6)', () => {
        monta(<RecurrenceField start={LUNEDI} />);
        scegli('Si ripete', 'day');
        expect(campo('Ogni quanti giorni')).not.toBeNull();
        scegli('Si ripete', 'month');
        expect(campo('Ogni quanti mesi')).not.toBeNull();
        expect(campo('Ogni quanti giorni')).toBeNull();
        const css = readFileSync('resources/css/zeiras/RecurrenceField.css', 'utf8');
        expect(css).toMatch(/\.zr-recurrence-day \{[^}]*min-width: 36p[x]; min-height: 36p[x]/);
        expect(css).toMatch(/@media \(pointer: coarse\) \{ \.zr-recurrence-day \{ min-width: 44p[x]; min-height: 44p[x]; \} \}/);
    });

    it('T1.3 «Finisce»: «Quante volte» non supera max; le date saltate sono etichette con «Togli <data>» in «Date saltate»', () => {
        const onChange = vi.fn();
        monta(<RecurrenceField start={LUNEDI} max={12} defaultValue={{ repeat: 'day', end: 'count', count: 5, except: ['2026-12-22', '2026-12-23'] }} onChange={onChange} />);
        expect([...contenitore.querySelectorAll('input[type="radio"]')].map((r) => r.closest('label')?.textContent?.trim())).toEqual(['Mai (le prime 12 date)', 'Il giorno', 'Dopo un numero di volte']);
        scrivi('Quante volte', '40');
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ count: 12 }));
        expect((campo('Quante volte') as HTMLInputElement).value).toBe('12');

        const saltate = contenitore.querySelector('ul.zr-recurrence-chips') as HTMLElement;
        expect(saltate.getAttribute('aria-label')).toBe('Date saltate');
        expect([...saltate.querySelectorAll('li')].map((li) => li.textContent?.replace(/\s+/g, ' ').trim())).toEqual([expect.stringContaining('22/12/2026'), expect.stringContaining('23/12/2026')]);
        const togli = saltate.querySelector('button') as HTMLButtonElement;
        expect(togli.getAttribute('aria-label') ?? togli.textContent).toContain('Togli');
        act(() => togli.click());
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ except: ['2026-12-23'] }));

        act(() => (contenitore.querySelectorAll<HTMLInputElement>('input[type="radio"]')[1]!).click());
        expect(campo('Fino al')).not.toBeNull();
        expect(campo('Quante volte')).toBeNull();
    });

    it('T1.3 «Salta una data»: una data della serie entra in ordine e il campo si svuota; una già saltata o fuori serie no; «Fino al» e «Salta una data» non prima di start (revisione R3)', () => {
        const onChange = vi.fn();
        monta(<RecurrenceField start={LUNEDI} defaultValue={{ repeat: 'day', end: 'date', until: '2026-12-25' }} onChange={onChange} />);
        scriviEdEsci('Salta una data', '23/12/2026');
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ except: ['2026-12-23'] }));
        expect((campo('Salta una data') as HTMLInputElement).value).toBe('');
        scriviEdEsci('Salta una data', '22/12/2026');
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ except: ['2026-12-22', '2026-12-23'] }));
        onChange.mockClear();
        scriviEdEsci('Salta una data', '23/12/2026');
        scriviEdEsci('Salta una data', '27/12/2026');
        scriviEdEsci('Salta una data', '20/12/2026');
        scriviEdEsci('Fino al', '20/12/2026');
        expect(onChange).not.toHaveBeenCalled();
        scriviEdEsci('Fino al', '24/12/2026');
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ until: '2026-12-24', except: ['2026-12-22', '2026-12-23'] }));
    });

    it('T1.5 la sintesi aria-live si monta vuota, poi dice la frase, l\'ora, le prime quattro date e quante non entrano, col motivo sotto', () => {
        act(() => radice.render(<RecurrenceField start={LUNEDI} time defaultValue={{ repeat: 'day', end: 'count', count: 6, time: '09:30' }}
            check={(d) => (d === '2026-12-25' ? 'UAT Chiuso per festa' : d === '2026-12-26' ? false : null)} />));
        expect(sintesi().getAttribute('aria-live')).toBe('polite');
        expect(sintesi().textContent).toBe('');
        act(() => vi.advanceTimersByTime(150));
        expect(sintesi().textContent).toBe('Ogni giorno, per 6 volte alle 09:30 · 4 date: 21/12/2026, 22/12/2026, 23/12/2026, 24/12/2026 · 2 non entrano');
        const fuori = contenitore.querySelector('ul.zr-recurrence-out') as HTMLElement;
        expect(fuori.getAttribute('aria-label')).toBe('Date che non entrano');
        expect([...fuori.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['25/12/2026 · UAT Chiuso per festa', '26/12/2026 · Non è disponibile']);
        expect(campo('Ora d’inizio')).not.toBeNull();
    });

    it('T1.5 oltre quattro date la sintesi chiude con «…»; l\'ora scritta arriva a onChange (revisione R6)', () => {
        const onChange = vi.fn();
        monta(<RecurrenceField start={LUNEDI} time defaultValue={{ repeat: 'day', end: 'count', count: 6 }} onChange={onChange} />);
        expect(sintesi().textContent).toBe('Ogni giorno, per 6 volte · 6 date: 21/12/2026, 22/12/2026, 23/12/2026, 24/12/2026…');
        scriviEdEsci('Ora d’inizio', '10:15');
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ time: '10:15' }));
    });

    it('T1.5 onChange riceve sempre la serie intera; T1.6 controllato, il valore resta quello del genitore', () => {
        const onChange = vi.fn();
        monta(<RecurrenceField start={LUNEDI} value={{ repeat: 'week', days: [1] }} onChange={onChange} />);
        act(() => giorni()[4]!.click());
        expect(onChange).toHaveBeenLastCalledWith({ repeat: 'week', every: 1, days: [1, 4], end: 'never', until: '', count: 10, except: [] });
        expect(giorni().map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false', 'false', 'false', 'false', 'false']);
    });

    it('T1.6 con lang="en" nessun testo italiano; labels cambia un testo', () => {
        monta(<LabelsProvider lang="en"><RecurrenceField start={LUNEDI} time defaultValue={{ repeat: 'week', days: [0, 3], end: 'count', count: 3, except: ['2026-12-24'] }} /></LabelsProvider>);
        const testo = contenitore.textContent ?? '';
        expect(testo).toContain('Repeat');
        expect(testo).toContain('Every week, on Monday and Thursday, 3 times');
        for (const it of ['Ripetizione', 'Si ripete', 'Ogni', 'Quali giorni', 'Finisce', 'Mai', 'Quante volte', 'Salta una data', 'Date saltate', 'Ora d’inizio', 'volte', 'date:', 'Togli']) {
            expect(testo, it).not.toContain(it);
        }
        expect(giorni().map((b) => b.getAttribute('aria-label'))).toEqual(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
        const attributi = [...contenitore.querySelectorAll('[aria-label], [title], [placeholder]')]
            .flatMap((el) => ['aria-label', 'title', 'placeholder'].map((nome) => el.getAttribute(nome) ?? '')).join(' | ');
        for (const it of ['Apri', 'calendario', 'Togli', 'Date saltate', 'Date che non entrano', 'lunedì', 'gg/mm', 'Ripetizione']) {
            expect(attributi, it).not.toContain(it);
        }

        act(() => radice.render(<LabelsProvider lang="es"><RecurrenceField label="UAT Turno" start={LUNEDI} labels={{ repeat: 'UAT Cadencia' }} /></LabelsProvider>));
        expect(contenitore.querySelector('legend')?.textContent).toBe('UAT Turno');
        expect(etichetta('UAT Cadencia')).toBeTruthy();
        expect((campo('UAT Cadencia') as HTMLSelectElement).options[0]!.textContent).toBe('No se repite');
    });
});

describe('expandRecurrence, describeRecurrence, checkRecurrence (lotto 0631, richiesta 548)', () => {
    it('T1.4 le date AAAA-MM-GG: il 31 di ogni mese cade sull\'ultimo giorno di febbraio, «mai» si ferma a max, start non valido dà []', () => {
        expect(expandRecurrence('2027-01-31', { repeat: 'month', end: 'count', count: 3 })).toEqual(['2027-01-31', '2027-02-28', '2027-03-31']);
        expect(expandRecurrence('2028-01-31', { repeat: 'month', end: 'count', count: 2 })).toEqual(['2028-01-31', '2028-02-29']);
        expect(expandRecurrence(LUNEDI, { repeat: 'day' })).toHaveLength(60);
        expect(expandRecurrence(LUNEDI, { repeat: 'day' }, { max: 5 })).toHaveLength(5);
        expect(expandRecurrence('2026-02-30', { repeat: 'day' })).toEqual([]);
        expect(expandRecurrence('ieri', { repeat: 'day' })).toEqual([]);
        expect(expandRecurrence('2026-12-24', { repeat: 'week', days: [0, 3], end: 'count', count: 3 })).toEqual(['2026-12-24', '2026-12-28', '2026-12-31']);
        expect(expandRecurrence(LUNEDI, { repeat: 'day', end: 'date', until: '2026-12-25', except: ['2026-12-23'] })).toEqual(['2026-12-21', '2026-12-22', '2026-12-24', '2026-12-25']);
        expect(expandRecurrence(LUNEDI, { repeat: 'none' })).toEqual([LUNEDI]);
    });

    it('T1.4 la frase nella lingua dell\'app', () => {
        expect(describeRecurrence({ repeat: 'week', days: [0, 3], end: 'date', until: '2026-12-31' }, LUNEDI)).toBe('Ogni settimana, il lunedì e il giovedì, fino al 31/12/2026');
        expect(describeRecurrence({ repeat: 'day', every: 2, end: 'count', count: 4, except: ['2026-12-23', '2026-12-25'] }, LUNEDI)).toBe('Ogni 2 giorni, per 4 volte, tranne 2 date');
        expect(describeRecurrence({ repeat: 'week', days: [0, 3], end: 'date', until: '2026-12-31' }, LUNEDI, { lang: 'en' })).toMatch(/^Every week, on Monday and Thursday, until /);
        expect(describeRecurrence({ repeat: 'month' }, LUNEDI, { lang: 'es' })).toMatch(/^Cada mes/);
        document.documentElement.lang = 'es';
        try {
            expect(describeRecurrence({ repeat: 'month' }, LUNEDI)).toMatch(/^Cada mes/);
        } finally {
            document.documentElement.lang = '';
        }
        expect(describeRecurrence({ repeat: 'month' }, LUNEDI)).toMatch(/^Ogni mese/);
    });

    it('T1.5 checkRecurrence: null e true entrano, false «Non è disponibile», una stringa è il motivo', () => {
        expect(checkRecurrence(['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24'], (d) => ({ '2026-12-21': null, '2026-12-22': true, '2026-12-23': false, '2026-12-24': 'UAT Pieno' } as Record<string, boolean | string | null>)[d]))
            .toEqual({ included: ['2026-12-21', '2026-12-22'], excluded: [{ date: '2026-12-23', reason: 'Non è disponibile' }, { date: '2026-12-24', reason: 'UAT Pieno' }] });
        expect(checkRecurrence(['2026-12-21'], () => false, { lang: 'en' }).excluded[0]!.reason).toBe('Not available');
        expect(checkRecurrence(['2026-12-21'])).toEqual({ included: ['2026-12-21'], excluded: [] });
    });
});

describe('T2.1 gli stili del RecurrenceField stanno a parte', () => {
    it('zeiras.css non porta .zr-recurrence; RecurrenceField.css sì, e il modulo lo importa', () => {
        expect(readFileSync('resources/css/zeiras.css', 'utf8')).not.toContain('.zr-recurrence');
        expect(readFileSync('resources/css/zeiras/RecurrenceField.css', 'utf8')).toContain('.zr-recurrence');
        expect(readFileSync('resources/js/zeiras/RecurrenceField.js', 'utf8')).toContain("import '../../css/zeiras/RecurrenceField.css';");
    });
});
