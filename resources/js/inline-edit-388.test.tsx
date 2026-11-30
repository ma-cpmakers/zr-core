import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { InlineEdit } from './zeiras/componenti';

// v5.33.0 (richiesta 388, voce 4601; lotto 0549 del design system, tag ds-1796037354-fbcf): InlineEdit con showLabel mostra il
// label sopra il valore; con readOnly il valore è testo, non un pulsante, e vuoto si sente «valore non indicato» nella lingua
// della pagina. Senza le due prop la vista è quella di prima: un pulsante «Modifica: <label>, <valore>».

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
    document.documentElement.lang = '';
});

it('T1.2 con showLabel il label si vede sopra il valore, e il pulsante della vista tiene il suo nome', () => {
    act(() => radice.render(<InlineEdit label="Responsabile" value="Giulia Bianchi" showLabel onSave={vi.fn()} />));
    const etichetta = contenitore.querySelector('label.zr-field-label');
    expect(etichetta?.textContent).toBe('Responsabile');
    const pulsante = contenitore.querySelector('button');
    expect(etichetta?.compareDocumentPosition(pulsante as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(pulsante?.getAttribute('aria-label')).toBe('Modifica: Responsabile, Giulia Bianchi');
});

it('T1.2 con readOnly il valore è testo e non un pulsante «Modifica»', () => {
    act(() => radice.render(<InlineEdit label="Creato il" value="12/11/2026" showLabel readOnly onSave={vi.fn()} />));
    expect(contenitore.querySelector('button')).toBeNull();
    expect(contenitore.querySelector('input, select, textarea')).toBeNull();
    expect(contenitore.textContent).toBe('Creato il12/11/2026');
});

it('T1.2 readOnly vuoto mostra «—» e il lettore di schermo sente «valore non indicato», nella lingua della pagina', () => {
    act(() => radice.render(<InlineEdit label="Chiuso il" value="" showLabel readOnly onSave={vi.fn()} />));
    expect(contenitore.querySelector('[aria-hidden="true"]')?.textContent).toBe('—');
    expect(contenitore.querySelector('.zr-visually-hidden')?.textContent).toBe('valore non indicato');
    act(() => radice.unmount());
    document.documentElement.lang = 'es';
    radice = createRoot(contenitore);
    act(() => radice.render(<InlineEdit label="Cerrado el" value="" showLabel readOnly onSave={vi.fn()} />));
    expect(contenitore.querySelector('.zr-visually-hidden')?.textContent).toBe('valor no indicado');
});

it('T1.3 senza showLabel e readOnly la vista è il pulsante di prima, senza etichetta che si vede', () => {
    act(() => radice.render(<InlineEdit label="Nome della lista" value="Da fare" onSave={vi.fn()} />));
    expect(contenitore.querySelector('label')).toBeNull();
    const pulsante = contenitore.querySelector('button');
    expect(pulsante?.getAttribute('aria-label')).toBe('Modifica: Nome della lista, Da fare');
    expect(pulsante?.hasAttribute('id')).toBe(false);
});
