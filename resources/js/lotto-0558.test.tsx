import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppShell } from './zeiras/componenti';

// v5.48.0 (lotto 0558 del design system, tag ds-1796536214-a4ab). Richiesta 422 (voce 4796): il selettore «Azienda ›
// workspace» sta in fondo alla barra laterale, fra le voci e il piede con «Impostazioni», e non sotto il logo.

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

const aziende = [{ id: 'a1', name: 'Rossi Srl', workspaces: [{ slug: 'vendite', name: 'Vendite' }] }];

function monta(): void {
    act(() => radice.render(
        <AppShell
            nav={[{ group: 'Lavoro', items: [{ id: 'oggi', label: 'Oggi', icon: 'board' }, { id: 'clienti', label: 'Clienti', icon: 'board' }] }]}
            active="oggi"
            companies={aziende}
            workspaceSlug="vendite"
        >
            <p>contenuto</p>
        </AppShell>,
    ));
}

const prima = (a: Element, b: Element): boolean => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

describe('lotto 0558 del design system nel pacchetto (voce 4796)', () => {
    it('T1.1 il selettore del workspace sta nella barra laterale sopra il piede con «Impostazioni», fuori dal piede (richiesta 422)', () => {
        monta();
        const selettore = contenitore.querySelector('.zr-ws')!;
        const piede = contenitore.querySelector('.zr-side-foot')!;
        expect(selettore).not.toBeNull();
        expect(piede).not.toBeNull();
        // deve fallire se: il selettore sta dentro il piede (che diventa inert quando il selettore si apre)
        expect(piede.contains(selettore)).toBe(false);
        // deve fallire se: il selettore viene dopo il piede, come nel lotto 0556
        expect(selettore.nextElementSibling).toBe(piede);
        // deve fallire se: il selettore è sotto il logo, prima delle voci
        const ultimaVoce = [...contenitore.querySelectorAll('.zr-nav-item')].find((v) => v.textContent?.includes('Clienti'))!;
        expect(prima(ultimaVoce, selettore)).toBe(true);
    });

    it('T1.2 col Tab: le voci, poi il selettore, poi «Impostazioni» (richiesta 422)', () => {
        monta();
        const lato = contenitore.querySelector('.zr-ws')!.parentElement!;
        const ordine = [...lato.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')]
            .filter((el) => el.tabIndex >= 0 && !el.closest('[inert], .zr-ws-menu'))
            .map((el) => (el.closest('.zr-ws') ? 'selettore' : el.closest('.zr-side-foot') ? 'piede' : 'voce'));
        const compatto = ordine.filter((v, i) => v !== ordine[i - 1]);
        // deve fallire se: «Impostazioni» viene prima del selettore
        expect(compatto).toEqual(['voce', 'selettore', 'piede']);
    });
});
