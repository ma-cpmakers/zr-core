import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Dialog, SetupFlow } from './zeiras/componenti';
import type { SetupStep } from '../zeiras/index';

// Voce 5647, revisione della PR #410 (R1): Dialog e SetupFlow montati chiamano davvero la regola del piede (richiesta 623).
// Con la chiamata tolta da uno dei due il suo caso è rosso. jsdom non impagina: i pulsanti non hanno altezza e decide l'altezza
// disponibile, sotto i 500 px il piede scorre col contenuto (is-flow), da 500 in su resta fisso.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;
const prima = { ro: window.ResizeObserver, alto: window.innerHeight };

function finestraAlta(px: number) {
    Object.defineProperty(window, 'innerHeight', { value: px, configurable: true, writable: true });
}

beforeEach(() => {
    window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
    window.ResizeObserver = prima.ro;
    finestraAlta(prima.alto);
});

const passi: SetupStep[] = [
    { id: 'a', title: 'Il nome', short: 'Nome', done: false, fields: [{ key: 'n', label: 'Nome', kind: 'text', value: '', onSave: () => {} }] },
    { id: 'b', title: 'Le date', short: 'Date', done: false, fields: [{ key: 'd', label: 'Date', kind: 'text', value: '', onSave: () => {} }] },
];

describe('lotto 0664, R1: il piede montato prende is-flow dalla regola (richiesta 623)', () => {
    it.each([[400, true], [844, false]])('Dialog, finestra alta %i px: is-flow %s', async (alto, atteso) => {
        finestraAlta(alto);
        await act(async () => radice.render(<Dialog open title="Eliminare il progetto?" onClose={() => {}} footer={<button className="zr-btn">Elimina</button>} />));
        const piede = document.querySelector('.zr-dialog > .zr-dialog-foot');
        expect(piede).not.toBeNull();
        expect(piede!.classList.contains('is-flow')).toBe(atteso);
    });

    it.each([[400, true], [844, false]])('SetupFlow, finestra alta %i px: is-flow %s', async (alto, atteso) => {
        finestraAlta(alto);
        await act(async () => radice.render(<SetupFlow title="Prepara il progetto" steps={passi} step={0} sequential onStepChange={() => {}} onSkip={() => {}} onCreate={() => {}} />));
        const piede = contenitore.querySelector('.zr-setup-foot');
        expect(piede).not.toBeNull();
        expect(piede!.classList.contains('is-flow')).toBe(atteso);
    });
});
