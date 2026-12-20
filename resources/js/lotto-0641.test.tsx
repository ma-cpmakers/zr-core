import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MentionOption } from '../zeiras/index';
import { AddField, MentionField } from './zeiras/componenti';

// v5.156.0 (voce 5383; lotto 0641 del design system; richiesta 579). Contrasto, tocco e testo al 200% li prova il banco del lotto
// (~/.local/share/zr-core/revisioni/banco-0641): qui il comportamento che i moduli prendono dal pacchetto.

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

const GIULIA = { id: 'a', name: 'Giulia Ferri', tag: 'Contatto', disabled: true };
const GIULIO = { id: 'b', name: 'Giulio Neri', tag: 'Workspace' };
const campo = () => contenitore.querySelector('input')!;
const voci = () => [...contenitore.querySelectorAll('[role="option"]')] as HTMLElement[];
const tasto = (key: string) => act(() => { campo().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); });
const scrivi = (testo: string) => act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(campo(), testo);
    campo().dispatchEvent(new Event('input', { bubbles: true }));
});
const premi = (el: HTMLElement) => act(() => {
    for (const tipo of ['mousedown', 'mouseup', 'click']) el.dispatchEvent(new MouseEvent(tipo, { bubbles: true, cancelable: true }));
});

describe.each(['AddField', 'MentionField'] as const)('lotto 0641: %s con una voce già presente (richiesta 579)', (quale) => {
    const scelta = vi.fn();
    const nuovo = vi.fn();
    const at = quale === 'AddField' ? '' : '@';

    function apri(suggestions: MentionOption[], testo = 'giuli') {
        scelta.mockClear();
        nuovo.mockClear();
        act(() => radice.render(quale === 'AddField'
            ? <AddField label="Nuovo stakeholder" suggestions={suggestions} onSelect={scelta} onCreate={nuovo} />
            : <MentionField label="Persona" suggestions={suggestions} onChange={scelta} onCreate={nuovo} />));
        act(() => campo().focus());
        scrivi(at + testo);
        // AddField non evidenzia niente da sé, MentionField la prima voce.
        if (quale === 'AddField') tasto('ArrowDown');
    }

    it.each([['it', 'Già presente'], ['en', 'Already added'], ['es', 'Ya está']])('in %s si vede con «%s» al posto dell\'etichetta', (lingua, nota) => {
        document.documentElement.lang = lingua;
        apri([GIULIA, GIULIO]);

        expect(voci()[0].textContent).toContain(nota);
        expect(voci()[0].textContent).not.toContain('Contatto');
        expect(voci()[0].getAttribute('aria-disabled')).toBe('true');
        // Le altre voci restano com'erano.
        expect(voci()[1].textContent).toContain('Workspace');
        expect(voci()[1].hasAttribute('aria-disabled')).toBe(false);
    });

    it('disabledNote cambia la nota', () => {
        apri([{ ...GIULIA, disabledNote: 'Cliente del progetto' }]);

        expect(voci()[0].textContent).toContain('Cliente del progetto');
        expect(voci()[0].textContent).not.toContain('Già presente');
    });

    it('le frecce ci passano; Invio e clic non la scelgono e l\'elenco e il testo restano', () => {
        apri([GIULIA, GIULIO]);
        expect(campo().getAttribute('aria-activedescendant')).toBe(voci()[0].id);

        tasto('Enter');
        premi(voci()[0]);
        expect(scelta).not.toHaveBeenCalled();
        expect(nuovo).not.toHaveBeenCalled();
        expect(voci()).toHaveLength(3);
        expect(campo().value).toBe(`${at}giuli`);

        tasto('ArrowDown');
        tasto('Enter');
        expect(scelta).toHaveBeenCalledTimes(1);
    });

    it('dove le voci non ci stanno tutte escono prima le spente: chi si può scegliere resta', () => {
        apri([...Array.from({ length: 8 }, (_, i) => ({ id: `k${i}`, name: `Anna ${i}`, disabled: true })), { id: 'l', name: 'Anna Libera' }], 'anna');

        expect(voci()).toHaveLength(9);
        expect(voci()[7].textContent).toContain('Anna Libera');
        expect(voci()[7].hasAttribute('aria-disabled')).toBe(false);
    });

    it('con le voci tutte spente, o con un omonimo già presente, «Aggiungi» si raggiunge coi tasti', () => {
        apri([GIULIA, { ...GIULIO, disabled: true }]);
        tasto('ArrowUp');
        tasto('Enter');
        expect(nuovo).toHaveBeenCalledWith('giuli');

        apri([GIULIA], 'Giulia Ferri');
        tasto('ArrowDown');
        tasto('Enter');
        expect(nuovo).toHaveBeenLastCalledWith('Giulia Ferri');
        expect(scelta).not.toHaveBeenCalled();
    });
});
