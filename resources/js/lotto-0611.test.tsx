import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BotCheck } from './zeiras/componenti';

// v5.119.0 (richiesta 499, voce 5204; lotto 0611 del design system, tag ds-1797428203-5164): il BotCheck, la verifica
// anti-bot delle pagine pubbliche. La verifica la fa il modulo: il componente passa a «superata» solo quando onCheck o
// onAnswer rendono true, non conosce la risposta giusta e non scrive cookie.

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
const pulsante = () => contenitore.querySelector('.zr-botcheck-btn') as HTMLButtonElement;

describe('BotCheck (lotto 0611, richiesta 499)', () => {
    it('T1.1-T1.2: un clic chiama onCheck una volta, resta «in corso» finché il modulo non risponde, e true lo fa superata', async () => {
        let rispondi: (esito: boolean) => void = () => {};
        const onCheck = vi.fn(() => new Promise<boolean>((risolvi) => { rispondi = risolvi; }));
        const onChange = vi.fn();
        act(() => radice.render(<BotCheck onCheck={onCheck} onChange={onChange} />));
        expect(gruppo().getAttribute('role')).toBe('group');
        expect(gruppo().dataset.state).toBe('idle');
        expect(pulsante().textContent).toContain('Non sono un robot');

        act(() => { pulsante().click(); });
        act(() => { pulsante().click(); });
        expect(onCheck).toHaveBeenCalledTimes(1);
        expect(gruppo().dataset.state).toBe('checking');
        expect(pulsante().getAttribute('aria-busy')).toBe('true');

        await act(async () => { rispondi(true); });
        expect(gruppo().dataset.state).toBe('passed');
        expect(pulsante().getAttribute('aria-pressed')).toBe('true');
        expect(onChange).toHaveBeenCalledWith(true);
    });

    it('T1.2: false o una promessa rifiutata danno «non riuscita», col pulsante di nuovo attivo, e onChange non riceve true', async () => {
        const onChange = vi.fn();
        const onCheck = vi.fn().mockResolvedValueOnce(false).mockRejectedValueOnce(new Error('rete'));
        act(() => radice.render(<BotCheck onCheck={onCheck} onChange={onChange} />));
        await act(async () => { pulsante().click(); });
        expect(gruppo().dataset.state).toBe('failed');
        await act(async () => { pulsante().click(); });
        expect(gruppo().dataset.state).toBe('failed');
        expect(onCheck).toHaveBeenCalledTimes(2);
        expect(onChange).not.toHaveBeenCalledWith(true);
    });

    it('T1.3: senza question l’alternativa in testo non c’è; con question Invio chiama onAnswer col testo e non invia il form', async () => {
        act(() => radice.render(<BotCheck onCheck={() => false} />));
        expect(contenitore.querySelector('.zr-botcheck-alt')).toBeNull();

        const onSubmit = vi.fn((evento: Event) => evento.preventDefault());
        const onAnswer = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
        act(() => radice.render(<form onSubmit={(e) => onSubmit(e.nativeEvent)}><BotCheck onCheck={() => false} question="Quanto fa 3 + 4?" onAnswer={onAnswer} inputMode="numeric" /></form>));
        act(() => { (contenitore.querySelector('.zr-botcheck-alt') as HTMLElement).click(); });
        const campo = contenitore.querySelector('.zr-botcheck-q input') as HTMLInputElement;
        expect(campo.labels?.[0]?.textContent).toContain('Quanto fa 3 + 4?');
        expect(campo.getAttribute('inputmode')).toBe('numeric');

        const scrivi = (valore: string) => {
            const imposta = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
            act(() => { imposta.call(campo, valore); campo.dispatchEvent(new Event('input', { bubbles: true })); });
        };
        const invio = () => campo.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        scrivi('8');
        await act(async () => { invio(); });
        expect(onAnswer).toHaveBeenLastCalledWith('8');
        expect(contenitore.textContent).toContain('La risposta non è giusta. Riprova.');
        scrivi('7');
        await act(async () => { invio(); });
        expect(onAnswer).toHaveBeenLastCalledWith('7');
        expect(gruppo().dataset.state).toBe('passed');
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it('T1.4-T1.5: la nota senza cookie, nessun cookie scritto; error si vede finché la verifica non è superata', async () => {
        const prima = document.cookie;
        act(() => radice.render(<BotCheck onCheck={() => Promise.resolve(true)} error="Fai la verifica anti-bot" />));
        expect(contenitore.textContent).toContain('nessun cookie di tracciamento');
        expect(gruppo().classList.contains('is-error')).toBe(true);
        expect(contenitore.textContent).toContain('Fai la verifica anti-bot');
        await act(async () => { pulsante().click(); });
        expect(gruppo().dataset.state).toBe('passed');
        expect(contenitore.textContent).not.toContain('Fai la verifica anti-bot');
        expect(document.cookie).toBe(prima);
    });

    it('T1.6: i testi seguono labels', () => {
        act(() => radice.render(<BotCheck onCheck={() => false} labels={{ check: "I'm not a robot" }} />));
        expect(pulsante().textContent).toContain("I'm not a robot");
    });
});
