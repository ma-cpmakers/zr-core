import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { StatusBar } from './zeiras/componenti';

// Voce 5891 (lotto 0678 del design system, richiesta 647; da zr-board #4484, sì di zr-pm 28/12). La StatusBar non legge più
// clientWidth e scrollWidth a ogni disegno: con 1.000 schede quel layout sincrono pesava 548 ms su 1.300 all'apertura del
// pannello. A ogni disegno legge solo il testo delle note e misura se cambiano il testo, la piega o foldAt; il resto lo fa il
// ResizeObserver (che jsdom non ha: qui si provano i disegni).

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;
const misure = { larga: 1000, chiede: 400, letture: 0 };
const originali = {
    clientWidth: Object.getOwnPropertyDescriptor(Element.prototype, 'clientWidth'),
    scrollWidth: Object.getOwnPropertyDescriptor(Element.prototype, 'scrollWidth'),
};

beforeEach(() => {
    misure.larga = 1000; misure.chiede = 400; misure.letture = 0;
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get() { misure.letture++; return misure.larga; } });
    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', { configurable: true, get() { misure.letture++; return misure.chiede; } });
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
    delete (HTMLElement.prototype as { clientWidth?: number }).clientWidth;
    delete (HTMLElement.prototype as { scrollWidth?: number }).scrollWidth;
    expect(Object.getOwnPropertyDescriptor(Element.prototype, 'clientWidth')).toEqual(originali.clientWidth);
});

const barra = (note: string[], extra: Record<string, unknown> = {}) =>
    act(() => radice.render(createElement(StatusBar, extra, ...note)));
const piegata = () => contenitore.querySelector('.zr-statusbar')?.classList.contains('is-folded') === true;

describe('lotto 0678 · StatusBar senza layout a ogni disegno (richiesta 647)', () => {
    it('647.1 dieci disegni con lo stesso testo non leggono clientWidth né scrollWidth', () => {
        barra(['Uno', 'Due']);
        expect(misure.letture).toBeGreaterThan(0);
        const dopo = misure.letture;
        for (let i = 0; i < 10; i++) barra(['Uno', 'Due'], { 'aria-label': 'Stato ' + (i % 2) });
        expect(misure.letture).toBe(dopo);
        expect(piegata()).toBe(false);
    });
    it('647.2 il testo di una nota che cambia, anche dentro un elemento, si rimisura e piega se non ci sta', () => {
        barra(['Uno', 'Due']);
        const dopo = misure.letture;
        misure.chiede = 1500;
        act(() => radice.render(createElement(StatusBar, null, 'Uno', createElement('b', null, 'Due, ma più lunga'))));
        expect(misure.letture).toBeGreaterThan(dopo);
        expect(piegata()).toBe(true);
    });
    it('647.3 sotto foldAt si piega, e piegata col testo nuovo si distende, si rimisura e si ripiega senza altalena', () => {
        misure.larga = 500;
        barra(['Uno', 'Due', 'Tre']);
        expect(piegata()).toBe(true);
        expect(contenitore.querySelector('details.zr-statusbar-more')).not.toBeNull();
        barra(['Uno', 'Due', 'Quattro']);
        expect(piegata()).toBe(true);
        const ferma = misure.letture;
        barra(['Uno', 'Due', 'Quattro'], { 'aria-label': 'altro' });
        expect(misure.letture).toBe(ferma);
    });
    it('647.4 foldAt che cambia si rimisura: la barra larga 700 si piega con foldAt 800 e si distende con 600', () => {
        misure.larga = 700;
        barra(['Uno', 'Due'], { foldAt: 600 });
        expect(piegata()).toBe(false);
        barra(['Uno', 'Due'], { foldAt: 800 });
        expect(piegata()).toBe(true);
        barra(['Uno', 'Due'], { foldAt: 600 });
        expect(piegata()).toBe(false);
    });
    it('647.5 count ed end contano nel testo delle note: cambiarli rimisura', () => {
        barra(['Uno'], { count: '3 schede', end: 'Salvato' });
        const dopo = misure.letture;
        barra(['Uno'], { count: '4 schede', end: 'Salvato' });
        expect(misure.letture).toBeGreaterThan(dopo);
        const ancora = misure.letture;
        barra(['Uno'], { count: '4 schede', end: 'Salvato alle 10:00' });
        expect(misure.letture).toBeGreaterThan(ancora);
    });
});
