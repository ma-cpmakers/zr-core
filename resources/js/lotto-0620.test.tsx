import { createHash } from 'node:crypto';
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
const px = (n: number) => `${n}px`; // le misure scritte così: la guardia dei valori a mano legge anche i casi
const rem = (n: number) => `${n / 16}rem`; // dal lotto 0662 (voce 5604) testo e interlinea in rem: le misure restano quelle in px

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
function normalizza(html: string): string {
    const visti = new Map<string, string>();
    return html.replace(/\b(id|for|aria-labelledby|aria-describedby|aria-controls|aria-activedescendant|aria-owns)="([^"]*)"/g, (_t, nome: string, valore: string) =>
        `${nome}="${valore.split(' ').map((v) => { if (!visti.has(v)) visti.set(v, `i${visti.size}`); return visti.get(v); }).join(' ')}"`);
}
const annuncio = () => contenitore.querySelector('.zr-cal [role="status"]')?.textContent ?? '';

describe('lotto 0620 del design system (richieste 523 e 524)', () => {
    it('523 l\'etichetta IA dell\'AssistantPanel su una riga con «…», l\'icona davanti, nel CSS del pannello e non nell\'ingresso', () => {
        const regola = `.zr-apanel-head .zr-apanel-name > .zr-ai-label { display: block; flex: 0 1 auto; min-width: ${px(40)}; overflow: hidden; text-overflow: ellipsis; line-height: ${rem(20)}; }`;
        expect(una(leggi('css/zeiras/AssistantPanel.css'), regola)).toBe(1);
        expect(una(leggi('css/zeiras.css'), regola)).toBe(0);
        expect(leggi('css/zeiras/AssistantPanel.css')).toContain('.zr-apanel-head .zr-apanel-name > .zr-ai-label .zr-icon { display: inline-block;');
        // su una riga: la regola base dell'etichetta, che il pannello non sovrascrive
        const base = leggi('css/zeiras/AssistantAvatar.css').split('\n').find((r) => r.startsWith('.zr-ai-label {')) ?? '';
        expect(base).toContain('white-space: nowrap');
        expect(leggi('css/zeiras/AssistantPanel.css')).not.toMatch(/\.zr-ai-label[^{]*\{[^}]*white-space: (normal|pre-wrap|break-spaces)/);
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
        for (let i = 0; i < 4; i++) tasto('ArrowDown'); // al 6 dicembre: l'evento non è più nella griglia
        expect(contenitore.querySelector('[data-ev="2026-11-05|3"]')).toBeNull();
        tasto('Escape');
        expect(sposta).not.toHaveBeenCalled();
        expect(annuncio()).toContain('cancelled');
        expect((document.activeElement as HTMLElement).getAttribute('data-ev')).toBe('2026-11-05|3');
    });

    it('524 in spagnolo: Spazio prende e Spazio lascia, una volta sola', () => {
        const sposta = vi.fn();
        mese('es', { onEventMove: sposta });
        act(() => (contenitore.querySelector('[data-ev="2026-11-05|3"]') as HTMLButtonElement).focus());
        tasto(' ');
        expect(annuncio()).toContain('Call con Marco tomado');
        tasto('ArrowLeft');
        tasto(' ');
        expect(sposta).toHaveBeenCalledTimes(1);
        expect(sposta.mock.calls[0][1]).toBe('2026-11-04');
        expect(annuncio()).toContain('movido a');
    });

    it('524 i testi dello spostamento li dà il modulo con labels, che vince sulla lingua', () => {
        mese('it', { onEventMove: () => {}, labels: { picked: '{event}: preso dal modulo' } });
        act(() => (contenitore.querySelector('[data-ev="2026-11-05|3"]') as HTMLButtonElement).focus());
        tasto(' ');
        expect(annuncio()).toBe('Call con Marco: preso dal modulo');
    });

    describe('524 col puntatore', () => {
        const cella = (iso: string) => contenitore.querySelector(`button[data-iso="${iso}"]`) as HTMLElement;
        const puntatore = (tipo: string, x: number) => {
            act(() => {
                // col mouse: dal lotto 0622 (richiesta 526) il dito e la penna prendono l'evento solo dopo una pressione ferma
                const evento = new MouseEvent(tipo, { bubbles: true, cancelable: true, clientX: x, clientY: 0, button: 0 });
                Object.defineProperty(evento, 'pointerType', { value: 'mouse' });
                (contenitore.querySelector('[data-ev="2026-11-05|3"]') as HTMLElement).dispatchEvent(evento);
            });
        };
        let sotto: string;
        beforeEach(() => {
            (document as { elementFromPoint?: unknown }).elementFromPoint = () => cella(sotto);
        });
        afterEach(() => {
            delete (document as { elementFromPoint?: unknown }).elementFromPoint;
        });

        it('trascinato su un giorno libero: onEventMove una volta, con quel giorno', () => {
            const sposta = vi.fn();
            mese('it', { onEventMove: sposta });
            sotto = '2026-11-06';
            puntatore('pointerdown', 0);
            puntatore('pointermove', 30);
            expect(contenitore.querySelector('td.is-drop button[data-iso="2026-11-06"]')).not.toBeNull();
            puntatore('pointerup', 30);
            expect(sposta).toHaveBeenCalledTimes(1);
            expect(sposta.mock.calls[0][1]).toBe('2026-11-06');
        });

        it('trascinato su un giorno spento: si vede, e il rilascio non sposta', () => {
            const sposta = vi.fn();
            mese('it', { onEventMove: sposta });
            sotto = '2026-11-08';
            puntatore('pointerdown', 0);
            puntatore('pointermove', 30);
            expect(contenitore.querySelector('td.is-drop-off button[data-iso="2026-11-08"]')).not.toBeNull();
            puntatore('pointerup', 30);
            expect(sposta).not.toHaveBeenCalled();
            expect(annuncio()).toContain('non è disponibile');
        });
    });

    it('524 senza onEventMove il mese è quello del tag di prima, con e senza onEventClick (stesso DOM)', () => {
        // gli id (useId) dipendono dall'ordine dei casi: si numerano nell'ordine in cui compaiono
        // impronte dell'innerHTML misurate il 17/12 col Calendar di v5.130.0 (ds-1797530187-6fc4) e uguali col lotto 0620
        const impronte: [Record<string, unknown>, string][] = [
            [{}, 'a88a93362ce6bdf1d6973cf6244b18072ffa629b264604e66025c63202ccb238'],
            [{ onEventClick: () => {} }, '5bf1390ed8c470ae0da05f4b7924e42a14b2c025351f0aa0f4d6437b7c9a1b78'],
        ];
        for (const [props, impronta] of impronte) {
            mese('it', props);
            expect(contenitore.querySelector('[data-ev]')).toBeNull();
            expect(createHash('sha256').update(normalizza(contenitore.innerHTML)).digest('hex')).toBe(impronta);
        }
    });

    it('524 gli stili dello spostamento nel CSS del Calendar, non nell\'ingresso, e senza selettore universale', () => {
        const css = leggi('css/zeiras/Calendar.css');
        const ingresso = leggi('css/zeiras.css');
        for (const regola of ['.zr-cal-ev[data-ev] { cursor: grab; touch-action: manipulation; -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }', '.zr-cal.is-dragging, .zr-cal.is-dragging :is(.zr-cal-day, .zr-cal-ev, .zr-cal-more) { cursor: grabbing; user-select: none; }']) {
            expect(una(css, regola)).toBe(1);
            expect(una(ingresso, regola)).toBe(0);
        }
        expect(css).toContain(`.zr-cal.is-month .zr-cal-cell.is-drop { background: var(--pine-soft); box-shadow: inset 0 0 0 ${px(2)} var(--pine); }`);
        for (const foglio of [css, ingresso, leggi('css/bundle.css')]) {
            expect(foglio).not.toContain('.zr-cal.is-dragging *');
            expect(foglio).not.toContain('.zr-cal.is-no-drop *');
        }
    });
});
