import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, createElement as h } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Calendar, LabelsProvider } from './zeiras/componenti';

// Lotto 0702 del design system, richiesta 654 (voce #6079, kit di Bookings): il `Calendar` `picker` con `availability`
// prenota solo un giorno di `marked` che non è spento (fondo pine-soft e punto); gli altri sono grigi, senza barra, si
// raggiungono e non si scelgono, né col clic né con la tastiera; il nome di ogni giorno dice «disponibile» o «non
// disponibile» in italiano, inglese e spagnolo. Senza la prop, e fuori dal `picker`, il calendario non cambia. Deve fallire
// se le copie derivate restano quelle del tag di prima o se gli stili finiscono nel CSS d'ingresso.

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

const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const una = (testo: string, regola: string) => testo.split(regola).length - 1;

const liberi = ['2026-11-10', '2026-11-12', '2026-11-02'];

function disegna(props: Record<string, unknown>, lingua = 'it') {
    act(() => {
        radice.render(h(LabelsProvider, { lang: lingua }, h(Calendar, { today: '2026-11-04', defaultMonth: '2026-11', min: '2026-11-04', marked: liberi, ...props })));
    });
}
const giorno = (iso: string) => contenitore.querySelector<HTMLButtonElement>(`.zr-cal-day[data-iso="${iso}"]`)!;
const tasto = (key: string) => {
    act(() => {
        (document.activeElement as HTMLElement).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    });
};

describe('lotto 0702 del design system (richiesta 654): Calendar con availability', () => {
    it('A · si prenota solo un giorno di marked dopo min: fondo e punto, detto «disponibile»', () => {
        disegna({ availability: true });
        const libero = giorno('2026-11-10');
        expect(libero.classList.contains('is-available')).toBe(true);
        expect(libero.querySelector('.zr-cal-dot')).not.toBeNull();
        expect(libero.getAttribute('aria-disabled')).toBeNull();
        expect(libero.getAttribute('aria-label')).toMatch(/, disponibile$/);
    });

    it('A · gli altri, anche un giorno di marked prima di min, sono grigi senza barra e «non disponibile», senza punto', () => {
        disegna({ availability: true });
        for (const iso of ['2026-11-11', '2026-11-02', '2026-11-03']) {
            const b = giorno(iso);
            expect(b.classList.contains('is-unavailable')).toBe(true);
            expect(b.classList.contains('is-disabled')).toBe(false);
            expect(b.classList.contains('is-available')).toBe(false);
            expect(b.querySelector('.zr-cal-dot')).toBeNull();
            expect(b.getAttribute('aria-disabled')).toBe('true');
            expect(b.getAttribute('aria-label')).toMatch(/, non disponibile$/);
        }
    });

    it('B · col clic si sceglie solo il giorno disponibile', () => {
        const onChange = vi.fn();
        disegna({ availability: true, onChange });
        act(() => giorno('2026-11-11').click());
        expect(onChange).not.toHaveBeenCalled();
        act(() => giorno('2026-11-12').click());
        expect(onChange).toHaveBeenCalledWith('2026-11-12');
    });

    it('B · con la tastiera il giorno non disponibile si raggiunge e Invio e Spazio non lo scelgono', () => {
        const onChange = vi.fn();
        disegna({ availability: true, onChange, defaultValue: '2026-11-10' });
        act(() => giorno('2026-11-10').focus());
        tasto('ArrowRight');
        expect((document.activeElement as HTMLElement).dataset.iso).toBe('2026-11-11');
        tasto('Enter');
        tasto(' ');
        act(() => (document.activeElement as HTMLButtonElement).click());
        expect(onChange).not.toHaveBeenCalled();
        expect(giorno('2026-11-10').classList.contains('is-selected')).toBe(true);
    });

    it('C · il nome dice lo stato anche in inglese e in spagnolo', () => {
        disegna({ availability: true }, 'en');
        expect(giorno('2026-11-10').getAttribute('aria-label')).toMatch(/, available$/);
        expect(giorno('2026-11-11').getAttribute('aria-label')).toMatch(/, not available$/);
        disegna({ availability: true }, 'es');
        expect(giorno('2026-11-10').getAttribute('aria-label')).toMatch(/, disponible$/);
        expect(giorno('2026-11-11').getAttribute('aria-label')).toMatch(/, no disponible$/);
    });

    it('D · senza la prop, e nel mese, il calendario resta com\'era: barra per lo spento, marked col suo testo, gli altri senza stato', () => {
        const onChange = vi.fn();
        disegna({ onChange });
        expect(contenitore.querySelector('.is-available, .is-unavailable')).toBeNull();
        expect(giorno('2026-11-03').classList.contains('is-disabled')).toBe(true);
        expect(giorno('2026-11-10').getAttribute('aria-label')).toMatch(/, disponibile$/); // il testo `marked` di sempre
        expect(giorno('2026-11-11').getAttribute('aria-label')).not.toMatch(/disponibile/);
        act(() => giorno('2026-11-11').click());
        expect(onChange).toHaveBeenCalledWith('2026-11-11');
        disegna({ availability: true, variant: 'month' });
        expect(contenitore.querySelector('.is-available, .is-unavailable')).toBeNull();
    });

    it('E · gli stili stanno nel CSS del Calendar, una volta, e non nell\'ingresso', () => {
        const css = leggi('css/zeiras/Calendar.css');
        const ingresso = leggi('css/zeiras.css');
        for (const regola of ['.zr-cal-day.is-unavailable:not(.is-selected) {', '.zr-cal-day.is-available:not(.is-selected) {', '.zr-cal.is-picker:has(.is-available, .is-unavailable) .zr-cal-day {']) {
            expect(una(css, regola)).toBeGreaterThanOrEqual(1);
            expect(una(ingresso, regola)).toBe(0);
        }
    });
});
