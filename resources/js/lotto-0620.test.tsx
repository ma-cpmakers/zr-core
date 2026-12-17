import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, createElement as h } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AssistantPanel, Calendar, LabelsProvider } from './zeiras/componenti';

// Lotto 0620 del design system (voce 5257, richieste 523 e 524): l'etichetta IA dell'AssistantPanel su una riga con «…» e
// intera nel title; lo spostamento di un evento nel Calendar del mese, col puntatore e con la tastiera. Il banco del lotto
// (React 19 e 18, it/en/es, puntatore e tastiera, rilievi R1 e R2) sta in ~/.local/share/zr-core/revisioni/banco-0620:
// qui ciò che i moduli prendono dal pacchetto. Deve fallire se le copie derivate restano quelle del tag di prima (nessun
// `onEventMove`, etichetta senza title), se gli stili del Calendar finiscono nel CSS d'ingresso o se torna il selettore universale.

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

const eventi = [
    { id: 1, date: '2026-11-03', label: 'Revisione sprint' },
    { id: 3, date: '2026-11-05', label: 'Call con Marco' },
];
const spenta = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay() === 0;

function mese(lingua: string, props: Record<string, unknown>) {
    act(() => {
        radice.render(h(LabelsProvider, { lang: lingua }, h(Calendar, { variant: 'month', today: '2026-11-04', defaultMonth: '2026-11', events: eventi, isDisabled: spenta, ...props })));
    });
}

const tasto = (key: string) => {
    act(() => {
        (document.activeElement as HTMLElement).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    });
};
const annuncio = () => contenitore.querySelector('.zr-cal [role="status"]')?.textContent ?? '';

describe('lotto 0620 del design system (richieste 523 e 524)', () => {
    it('523 l\'etichetta IA dell\'AssistantPanel su una riga con «…», l\'icona davanti, nel CSS del pannello e non nell\'ingresso', () => {
        const regola = '.zr-apanel-head .zr-apanel-name > .zr-ai-label { display: block; flex: 0 1 auto; min-width: 40px; overflow: hidden; text-overflow: ellipsis; line-height: 20px; }';
        expect(una(leggi('css/zeiras/AssistantPanel.css'), regola)).toBe(1);
        expect(una(leggi('css/zeiras.css'), regola)).toBe(0);
        expect(leggi('css/zeiras/AssistantPanel.css')).toContain('.zr-apanel-head .zr-apanel-name > .zr-ai-label .zr-icon { display: inline-block;');
    });

    it('523 l\'etichetta accorciata resta intera nel title, nella lingua della pagina', () => {
        act(() => {
            radice.render(h(LabelsProvider, { lang: 'en' }, h(AssistantPanel, { inline: true, assistant: 'zed', role: 'Project manager', messages: [], onSend: () => {}, onClose: () => {} })));
        });
        const etichetta = contenitore.querySelector('.zr-apanel-head .zr-ai-label') as HTMLElement;
        expect(etichetta.title.length).toBeGreaterThan(1);
        expect(etichetta.title).toBe(etichetta.textContent);
    });

    it('524 con la tastiera: Spazio prende, ogni freccia annuncia il giorno, Invio lascia una volta sola', () => {
        const sposta = vi.fn();
        mese('it', { onEventMove: sposta });
        const evento = contenitore.querySelector('[data-ev="2026-11-05|3"]') as HTMLButtonElement;
        expect(evento).not.toBeNull();
        act(() => evento.focus());
        tasto(' ');
        expect(annuncio()).toContain('Call con Marco preso');
        tasto('ArrowRight');
        expect(contenitore.querySelector('td.is-drop button[data-iso]')?.getAttribute('data-iso')).toBe('2026-11-06');
        expect(annuncio()).toContain('6 novembre 2026');
        tasto('Enter');
        expect(sposta).toHaveBeenCalledTimes(1);
        expect(sposta.mock.calls[0][0]).toMatchObject({ id: 3 });
        expect(sposta.mock.calls[0][1]).toBe('2026-11-06');
        expect(annuncio()).toContain('spostato a');
    });

    it('524 un giorno spento non si sceglie, ed Esc annulla senza spostare (in inglese)', () => {
        const sposta = vi.fn();
        mese('en', { onEventMove: sposta });
        act(() => (contenitore.querySelector('[data-ev="2026-11-05|3"]') as HTMLButtonElement).focus());
        tasto(' ');
        expect(annuncio()).toContain('picked up');
        tasto('ArrowRight');
        tasto('ArrowRight');
        tasto('ArrowRight');
        expect(contenitore.querySelector('td.is-drop-off button[data-iso="2026-11-08"]')).not.toBeNull();
        expect(annuncio()).toContain('is not available');
        tasto('Enter');
        tasto('Escape');
        expect(sposta).not.toHaveBeenCalled();
        expect(annuncio()).toContain('cancelled');
    });

    it('524 senza onEventMove gli eventi non si spostano', () => {
        mese('it', {});
        expect(contenitore.querySelector('[data-ev]')).toBeNull();
        expect(contenitore.querySelector('.zr-cal [role="status"]')).toBeNull();
    });

    it('524 gli stili dello spostamento nel CSS del Calendar, non nell\'ingresso, e senza selettore universale', () => {
        const css = leggi('css/zeiras/Calendar.css');
        const ingresso = leggi('css/zeiras.css');
        for (const regola of ['.zr-cal-ev[data-ev] { cursor: grab; }', '.zr-cal.is-dragging, .zr-cal.is-dragging :is(.zr-cal-day, .zr-cal-ev, .zr-cal-more) { cursor: grabbing; user-select: none; }']) {
            expect(una(css, regola)).toBe(1);
            expect(una(ingresso, regola)).toBe(0);
        }
        expect(css).toContain('.zr-cal.is-month .zr-cal-cell.is-drop { background: var(--pine-soft); box-shadow: inset 0 0 0 2px var(--pine); }');
        for (const foglio of [css, ingresso, leggi('css/bundle.css')]) {
            expect(foglio).not.toContain('.zr-cal.is-dragging *');
            expect(foglio).not.toContain('.zr-cal.is-no-drop *');
        }
    });
});
