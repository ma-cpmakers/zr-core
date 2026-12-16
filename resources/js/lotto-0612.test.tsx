import { readFileSync } from 'node:fs';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BotCheck, LabelsProvider } from './zeiras/componenti';

// v5.120.0 (richiesta 500, voce 5216; lotto 0612 del design system, tag ds-1797437183-2298): il BotCheck senza onCheck,
// per un modulo che verifica solo con una domanda sua. Il campo si vede subito, senza il pulsante «Non sono un robot» e
// senza il link; con onCheck resta tutto come nel lotto 0611 (lotto-0611.test.tsx).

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
const scrivi = (valore: string) => {
    const imposta = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    act(() => { imposta.call(campo(), valore); campo()!.dispatchEvent(new Event('input', { bubbles: true })); });
};
const verifica = () => [...contenitore.querySelectorAll('button')].find((b) => b.textContent?.includes('Verifica')) as HTMLButtonElement;

describe('BotCheck senza onCheck (lotto 0612, richiesta 500)', () => {
    it('T1.1: con question e onAnswer il campo si vede subito, con «Verifica», senza «Non sono un robot» e senza il link', () => {
        act(() => radice.render(<BotCheck question="Quanto fa 3 + 4?" onAnswer={() => Promise.resolve(false)} inputMode="numeric" />));
        expect(campo()).not.toBeNull();
        expect(campo()!.labels?.[0]?.textContent).toContain('Quanto fa 3 + 4?');
        expect(contenitore.querySelector('.zr-botcheck-btn')).toBeNull();
        expect(contenitore.querySelector('.zr-botcheck-alt')).toBeNull();
        expect(contenitore.textContent).not.toContain('Non sono un robot');
        expect(contenitore.textContent).not.toContain('Preferisco rispondere a una domanda');
        const pulsanti = [...contenitore.querySelectorAll('button')];
        expect(pulsanti).toHaveLength(1);
        expect(pulsanti[0].textContent).toContain('Verifica');
    });

    it('T1.2: la risposta sbagliata lo dice sotto il campo, aperto; la giusta dà «Verifica completata» col fuoco nel gruppo', async () => {
        const onAnswer = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
        const onChange = vi.fn();
        act(() => radice.render(<BotCheck question="Quanto fa 3 + 4?" onAnswer={onAnswer} onChange={onChange} />));
        campo()!.focus();
        scrivi('8');
        await act(async () => { verifica().click(); });
        expect(onAnswer).toHaveBeenLastCalledWith('8');
        expect(contenitore.querySelector('.zr-botcheck-wrong')?.textContent).toContain('La risposta non è giusta. Riprova.');
        expect(campo()).not.toBeNull();

        campo()!.focus();
        scrivi('7');
        await act(async () => { verifica().click(); });
        expect(onAnswer).toHaveBeenLastCalledWith('7');
        expect(gruppo().dataset.state).toBe('passed');
        expect(onChange).toHaveBeenCalledWith(true);
        expect(campo()).toBeNull();
        const fatto = contenitore.querySelector('.zr-botcheck-done') as HTMLElement;
        expect(fatto.textContent).toContain('Verifica completata');
        expect(document.activeElement).not.toBe(document.body);
        expect(gruppo().contains(document.activeElement)).toBe(true);
        expect(document.activeElement?.textContent).toContain('Verifica completata');
    });

    it('T1.4: né onCheck né question/onAnswer: nessun pulsante; con error solo il gruppo con il messaggio', () => {
        act(() => radice.render(<BotCheck />));
        expect(contenitore.querySelector('button')).toBeNull();
        expect(contenitore.querySelector('.zr-botcheck')).toBeNull();

        act(() => radice.render(<BotCheck error="Fai la verifica anti-bot" />));
        expect(contenitore.querySelector('button')).toBeNull();
        expect(gruppo().getAttribute('role')).toBe('group');
        expect(gruppo().textContent).toContain('Fai la verifica anti-bot');
    });

    it('T1.5: i testi seguono la lingua dell’app, senza testi nuovi; al tocco «Verifica» alto 44 px', async () => {
        act(() => radice.render(<LabelsProvider lang="en"><BotCheck question="3 + 4?" onAnswer={() => Promise.resolve(true)} /></LabelsProvider>));
        expect(contenitore.querySelector('.zr-botcheck-q button')?.textContent).toBe('Check');
        campo()!.focus();
        scrivi('7');
        await act(async () => { (contenitore.querySelector('.zr-botcheck-q button') as HTMLButtonElement).click(); });
        expect(contenitore.querySelector('.zr-botcheck-done')?.textContent).toContain('Check complete');

        const css = readFileSync('resources/css/zeiras/BotCheck.css', 'utf8');
        expect(css).toMatch(/@media \(pointer: coarse\) \{[^@]*\.zr-botcheck-q > \.zr-btn \{ min-height: 44px; \}/);
    });
});
