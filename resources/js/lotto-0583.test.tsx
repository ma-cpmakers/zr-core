import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Menu } from './zeiras/componenti';

// v5.78.0 (richiesta 452, voce 4968; lotto 0583 del design system, tag ds-1796749899-b92b; menu «Colonne» di
// zr-crm-31): un Menu con `multiple` dà alle voci con `checked` il ruolo menuitemcheckbox, e il lettore di schermo
// le dice caselle da spuntare. Senza la prop le voci restano menuitemradio, una scelta fra più.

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

const voci = [
    { label: 'Nome', checked: true },
    { label: 'Azienda', checked: false },
    { label: 'Ripristina' },
];
const ruoli = () =>
    [...contenitore.querySelectorAll('[role^="menuitem"]')].map((e) => [e.getAttribute('role'), e.getAttribute('aria-checked')]);

describe('lotto 0583: il Menu a scelta multipla (richiesta 452)', () => {
    it('T1.1 con multiple le voci con checked sono menuitemcheckbox con aria-checked', () => {
        act(() => radice.render(<Menu anchor={null} inline multiple label="Colonne" items={voci} onClose={vi.fn()} />));
        // deve fallire se: la voce resta menuitemradio, o aria-checked manca sulla voce non spuntata
        expect(ruoli()).toEqual([
            ['menuitemcheckbox', 'true'],
            ['menuitemcheckbox', 'false'],
            ['menuitem', null],
        ]);
    });

    it('T1.3 senza multiple le voci con checked restano menuitemradio', () => {
        act(() => radice.render(<Menu anchor={null} inline label="Pipeline" items={voci} onClose={vi.fn()} />));
        // deve fallire se: il menu della pipeline o delle viste diventa menuitemcheckbox
        expect(ruoli()).toEqual([
            ['menuitemradio', 'true'],
            ['menuitemradio', 'false'],
            ['menuitem', null],
        ]);
    });

    it('T1.4 il clic su una voce a scelta multipla chiama onClick e lascia aperto il menu (dalla richiesta 461, lotto 0590)', () => {
        const scelta = vi.fn();
        const chiudi = vi.fn();
        act(() =>
            radice.render(
                <Menu anchor={null} inline multiple items={[{ label: 'Azienda', checked: false, onClick: scelta }]} onClose={chiudi} />,
            ),
        );
        act(() => contenitore.querySelector<HTMLElement>('[role="menuitemcheckbox"]')!.click());
        expect(scelta).toHaveBeenCalledTimes(1);
        expect(chiudi).not.toHaveBeenCalled();
    });
});
