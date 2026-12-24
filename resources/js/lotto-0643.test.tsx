import { act, type ComponentType, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { AddField, Checkbox, ColorPicker, DateField, Field, MentionField, TimeField } from './zeiras/componenti';

/** Lotto 0643, voce 5409 (richiesta 584): la descrizione del modulo si unisce a quella del campo. */
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let container: HTMLElement;

beforeEach(() => {
    container = document.body.appendChild(document.createElement('div'));
    radice = createRoot(container);
});

afterEach(() => {
    act(() => radice.unmount());
    container.remove();
});

const render = (nodo: ReactNode) => act(() => radice.render(nodo));

const testi = (el: Element) => (el.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent);

describe('voce 5409: aria-describedby del modulo', () => {
    const del = { label: 'Campo', 'aria-describedby': 'm1 m1' };

    it('AddField lo porta sul campo, una volta sola, con e senza suggerimenti', () => {
        render(
            <>
                <p id="m1">Del modulo</p>
                <AddField {...del} onAdd={() => {}} />
                <AddField {...del} suggestions={[]} onSelect={() => {}} />
            </>,
        );
        const campi = [...container.querySelectorAll('input')];
        expect(campi.map((c) => c.getAttribute('aria-describedby'))).toEqual(['m1', 'm1']);
    });

    it.each([
        ['Field', Field, 'input'],
        ['Checkbox', Checkbox, 'input'],
        ['DateField', DateField, 'input'],
        ['TimeField', TimeField, 'input'],
        ['MentionField', MentionField, 'input'],
        ['ColorPicker', ColorPicker, 'fieldset'],
    ])('%s legge prima il suo errore, poi il testo del modulo', (_nome, Campo, dove) => {
        const C = Campo as ComponentType<Record<string, unknown>>;
        render(
            <>
                <p id="m1">Del modulo</p>
                <C {...del} error="Errore suo" />
            </>,
        );
        expect(testi(container.querySelector(dove)!)).toEqual(['Errore suo', 'Del modulo']);
        expect(container.querySelector('[role="alert"]')!.textContent).toBe('Errore suo');
    });

    it('senza l’attributo AddField non ha descrizione', () => {
        render(<AddField label="Campo" onAdd={() => {}} />);
        expect(container.querySelector('input')!.hasAttribute('aria-describedby')).toBe(false);
    });
});

it.each(['css/bundle.css', 'css/zeiras.css'])('%s: col testo ingrandito la parola lunga del menu Moduli si divide in sillabe (voce 5392, richiesta 580); quella della barra dalla richiesta 619 va a capo fra le parole', (file) => {
    const css = readFileSync(`resources/${file}`, 'utf8');
    expect(css.match(/\.zr-nav-label \{[^}]*hyphens: auto/g)).toHaveLength(1);
});
