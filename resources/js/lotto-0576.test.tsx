import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { InlineEdit } from './zeiras/componenti';

// v5.72.0 (richiesta 447, voce 4955; lotto 0576 del design system, tag ds-1796738297-7ecb; zr-project-2d): InlineEdit prende
// inputMode e lo passa al campo in modifica come inputmode, senza cambiare il tipo: un importo, che non può essere type="number",
// con inputMode="decimal" dà sul telefono la tastiera dei numeri con la virgola. Senza la prop il campo resta com'era; con
// as="select" non arriva alla select.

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

function apri(props: Record<string, unknown>): HTMLElement {
    act(() => radice.render(<InlineEdit label="Importo" value="1.250,00" onSave={() => undefined} {...props} />));
    const vista = contenitore.querySelector('button');
    expect(vista).not.toBeNull();
    act(() => vista!.click());
    const campo = contenitore.querySelector<HTMLElement>('input, select, textarea');
    expect(campo).not.toBeNull();
    return campo!;
}

describe('InlineEdit con inputMode (richiesta 447)', () => {
    it('A1 · inputMode="decimal" arriva al campo in modifica, e il tipo resta text', () => {
        const campo = apri({ inputMode: 'decimal' });
        expect(campo.tagName).toBe('INPUT');
        expect(campo.getAttribute('inputmode')).toBe('decimal');
        expect((campo as HTMLInputElement).type).toBe('text');
    });

    it('A2 · senza la prop il campo non ha inputmode', () => {
        const campo = apri({});
        expect(campo.hasAttribute('inputmode')).toBe(false);
    });

    it('A3 · con as="select" inputmode non arriva alla select', () => {
        const campo = apri({ inputMode: 'decimal', as: 'select', value: 'a', options: ['a', 'b'] });
        expect(campo.tagName).toBe('SELECT');
        expect(campo.hasAttribute('inputmode')).toBe(false);
    });
});
