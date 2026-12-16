import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BotCheck, LabelsProvider } from './zeiras/componenti';

// v5.123.0 (richieste 503 e 501, voce 5226; lotto 0613 del design system, tag ds-1797463395-e644): onAnswer può rendere
// 'registered', la risposta è presa e la verifica la fa il modulo all'invio: la riga dice «Risposta registrata». Senza
// onCheck, a risposta giusta il fuoco va sulla riga dell'esito e la regione viva tace: l'esito si legge una volta sola.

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

const gruppo = () => contenitore.querySelector('.zr-botcheck') as HTMLElement;
const campo = () => contenitore.querySelector('.zr-botcheck-q input') as HTMLInputElement | null;
const viva = () => contenitore.querySelector('[aria-live]') as HTMLElement;
const scrivi = (valore: string) => {
    const imposta = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    act(() => { imposta.call(campo(), valore); campo()!.dispatchEvent(new Event('input', { bubbles: true })); });
};
const rispondi = async (valore: string) => {
    campo()!.focus();
    scrivi(valore);
    await act(async () => { (contenitore.querySelector('.zr-botcheck-q button') as HTMLButtonElement).click(); });
};

describe('BotCheck, lotto 0613 (richieste 503 e 501)', () => {
    it('T1.1: onAnswer che rende «registered» dà «Risposta registrata», in en ed es i loro testi; con true resta «Verifica completata»', async () => {
        const onChange = vi.fn();
        act(() => radice.render(<BotCheck question="Quanto fa 3 + 4?" onAnswer={() => Promise.resolve('registered' as never)} onChange={onChange} />));
        await rispondi('7');
        expect(gruppo().dataset.state).toBe('passed');
        expect(onChange).toHaveBeenCalledWith(true);
        expect(contenitore.querySelector('.zr-botcheck-done')?.textContent).toContain('Risposta registrata');
        expect(contenitore.textContent).not.toContain('Verifica completata');

        for (const [lang, testo] of [['en', 'Answer recorded'], ['es', 'Respuesta registrada']] as const) {
            act(() => radice.render(<LabelsProvider lang={lang} key={lang}><BotCheck question="3 + 4?" onAnswer={() => Promise.resolve('registered' as never)} /></LabelsProvider>));
            await rispondi('7');
            expect(contenitore.querySelector('.zr-botcheck-done')?.textContent).toContain(testo);
        }

        act(() => radice.render(<BotCheck key="vero" question="Quanto fa 3 + 4?" onAnswer={() => Promise.resolve(true)} />));
        await rispondi('7');
        expect(contenitore.querySelector('.zr-botcheck-done')?.textContent).toContain('Verifica completata');
        expect(contenitore.textContent).not.toContain('Risposta registrata');
    });

    it('T1.2: senza onCheck, a risposta giusta il fuoco va sulla riga dell’esito e la regione viva tace', async () => {
        act(() => radice.render(<BotCheck question="Quanto fa 3 + 4?" onAnswer={() => Promise.resolve(true)} />));
        await rispondi('7');
        expect(document.activeElement?.textContent).toContain('Verifica completata');
        expect(gruppo().contains(document.activeElement)).toBe(true);
        expect(viva().textContent).toBe('');
    });

    it('T1.3: con onCheck resta quello della v5.120.0: «registered» da onCheck non supera, la risposta giusta porta il fuoco al pulsante', async () => {
        const onChange = vi.fn();
        act(() => radice.render(<BotCheck onCheck={() => Promise.resolve('registered' as never)} onChange={onChange} />));
        await act(async () => { (contenitore.querySelector('.zr-botcheck-btn') as HTMLButtonElement).click(); });
        expect(gruppo().dataset.state).not.toBe('passed');
        expect(onChange).not.toHaveBeenCalledWith(true);

        act(() => radice.render(<BotCheck key="domanda" onCheck={() => Promise.resolve(false)} question="Quanto fa 3 + 4?" onAnswer={() => Promise.resolve(true)} />));
        await act(async () => { (contenitore.querySelector('.zr-botcheck-alt') as HTMLElement).click(); });
        await rispondi('7');
        expect(document.activeElement).toBe(contenitore.querySelector('.zr-botcheck-btn'));
        expect(document.activeElement?.textContent).toContain('Verifica completata');
        expect(viva().textContent).toBe('');
    });
});
