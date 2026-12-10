import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppShell } from './zeiras/componenti';

// v5.74.0 (richiesta 440, voce 4928; lotto 0579 del design system, tag ds-1796743796-64f7; zr-project #4915): il segno Plus
// sta dopo il nome anche nel pulsante del modulo aperto e in quello della barra in alto, letto dopo una virgola come nel
// menu Moduli. Senza plus i due pulsanti restano com'erano.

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

function guscio(product: string): void {
    act(() => radice.render(
        <AppShell nav={[{ group: 'Moduli', products: true, items: [{ id: 'project', label: 'Project', icon: 'gantt', plus: true }, { id: 'board', label: 'Board', icon: 'board' }] }]} product={product}>
            <p>contenuto</p>
        </AppShell>,
    ));
}

function pulsanti(): HTMLElement[] {
    const b = [contenitore.querySelector<HTMLElement>('.zr-product-switch'), contenitore.querySelector<HTMLElement>('.zr-top-menu')];
    expect(b[0]).not.toBeNull();
    expect(b[1]).not.toBeNull();
    return b as HTMLElement[];
}

describe('lotto 0579: il segno Plus nel pulsante del modulo (richiesta 440)', () => {
    it('T1.1 e T1.2 con Project aperto i due pulsanti hanno la gemma dopo il nome, letta «Project, Plus»', () => {
        guscio('project');
        for (const b of pulsanti()) {
            // deve fallire se: la gemma c'è solo nel menu Moduli
            expect(b.querySelector('.zr-nav-plus .zr-plus')).not.toBeNull();
            // deve fallire se: la gemma è muta o il nome si legge attaccato
            expect((b.textContent ?? '').replace(/\s+/g, ' ')).toMatch(/Project, Plus/);
        }
    });

    it('T1.4 con Board aperta (senza plus) i due pulsanti non hanno la gemma', () => {
        guscio('board');
        for (const b of pulsanti()) {
            expect(b.querySelector('.zr-plus')).toBeNull();
            expect(b.textContent ?? '').not.toMatch(/Plus/);
        }
    });
});
