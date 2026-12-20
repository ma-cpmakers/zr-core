import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FasciaDiAssistenza } from './avvisi';

// Voce #5481 (R9 della revisione della #5475): prima di Chrome 129, Firefox 136 e Safari 18.4 un contenitore delle query tiene dentro
// di sé ciò che è fisso alla finestra. Lì il corpo sotto la barra di assistenza non è un contenitore (assistenza.css, casi in
// stili.test.ts e lotto-0656.test.ts), e l'altezza della barra, che conta da dove partono notifiche, ricerca e profilo sotto i
// 721 px, la scrive la fascia sul suo contenitore. jsdom non misura: l'altezza la dà un `getBoundingClientRect` finto, e il ResizeObserver
// finto richiama quando osserva e quando il caso lo chiede.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const osservatori: OsservatoreFinto[] = [];
let altezza = 115.6;
class OsservatoreFinto {
    osservati: Element[] = [];
    staccato = false;
    constructor(readonly richiamo: ResizeObserverCallback) {
        osservatori.push(this);
    }
    observe(elemento: Element) {
        this.osservati.push(elemento);
        this.richiamo([], this as unknown as ResizeObserver);
    }
    unobserve() {}
    disconnect() {
        this.staccato = true;
    }
}
const originale = globalThis.ResizeObserver;
const misuraOriginale = HTMLElement.prototype.getBoundingClientRect;
let contenitore: HTMLDivElement;
let radice: Root;
const assistenza = { persona: { nome: 'Anna', cognome: 'Bianchi', email: 'anna@example.com' }, sola_lettura: false };

beforeEach(() => {
    osservatori.length = 0;
    altezza = 115.6;
    globalThis.ResizeObserver = OsservatoreFinto as unknown as typeof ResizeObserver;
    HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
        return { height: this.classList.contains('zr-assist-bar') ? altezza : 0 } as DOMRect;
    };
    contenitore = document.body.appendChild(document.createElement('div'));
    contenitore.className = 'zr-assist';
    radice = createRoot(contenitore);
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
    globalThis.ResizeObserver = originale;
    HTMLElement.prototype.getBoundingClientRect = misuraOriginale;
});

describe('la fascia scrive la sua altezza sul contenitore (voce 5481)', () => {
    it('T1.1 `--zr-assist-barra` sul contenitore è l\'altezza della barra, e segue la barra quando va a capo', async () => {
        await act(async () => radice.render(createElement(FasciaDiAssistenza, { lingua: 'it', assistenza, onLogout: () => {} })));

        const barra = contenitore.querySelector('.zr-assist-bar');
        expect(osservatori).toHaveLength(1);
        expect(osservatori[0].osservati).toStrictEqual([barra]);
        expect(contenitore.style.getPropertyValue('--zr-assist-barra')).toBe(`${altezza}px`);
        // Sulla barra no: assistenza.css la legge dal contenitore, dove sta `--zr-assist-sopra`.
        expect((barra as HTMLElement).style.getPropertyValue('--zr-assist-barra')).toBe('');

        altezza = 53;
        act(() => osservatori[0].richiamo([], osservatori[0] as unknown as ResizeObserver));
        expect(contenitore.style.getPropertyValue('--zr-assist-barra')).toBe(`${53}px`);
    });

    it('T1.1 quando la fascia esce, l\'osservatore si stacca', async () => {
        await act(async () => radice.render(createElement(FasciaDiAssistenza, { lingua: 'it', assistenza, onLogout: () => {} })));
        expect(osservatori[0].staccato).toBe(false);

        await act(async () => radice.render(createElement('div')));
        expect(osservatori[0].staccato).toBe(true);
    });

    it('T1.1 l\'altezza non arrotondata, come la conta `100cqh`, e un osservatore solo anche quando la cornice si ridisegna (revisione, R2 e R3)', async () => {
        const mostra = () => act(async () => radice.render(createElement(FasciaDiAssistenza, { lingua: 'it', assistenza, onLogout: () => {} })));
        await mostra();
        await mostra();
        await mostra();

        expect(contenitore.style.getPropertyValue('--zr-assist-barra')).toBe(`${115.6}px`);
        expect(osservatori.filter((osservatore) => !osservatore.staccato)).toHaveLength(1);
    });
});
