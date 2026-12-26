import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppShell } from './zeiras/componenti';

// Voce 5733 (lotto 0666 del design system, richiesta 629; da zr-aiboard #5721). La barra laterale di AI Board ha un gruppo di
// voci senza titolo (i passi della preparazione) e su ogni passo lo stato: «✓» fatto, «·» da fare, un numero. Il nav dell'AppShell
// non disegna il titolo vuoto, regge due gruppi senza titolo, e il numero di una voce può essere un testo con la sua frase.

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
    vi.restoreAllMocks();
});

const PASSI = [
    { id: 'p1', label: 'Obiettivo', icon: 'target', count: '✓', countLabel: 'passo 1, fatto' },
    { id: 'p2', label: 'Dati', icon: 'folder', count: '·', countLabel: 'passo 2, da fare' },
    { id: 'p3', label: 'Domande', icon: 'list', count: 1, countLabel: '1 da rivedere' },
] as const;

const NAV = [
    { group: '', items: [...PASSI] },
    { group: '', items: [{ id: 'g1', label: 'Riepilogo', icon: 'home' as const }] },
    { group: 'Impostazioni', items: [{ id: 'g2', label: 'Persone', icon: 'users' as const }] },
];

const disegna = () => act(() => radice.render(<AppShell product="aiboard" nav={NAV} />));
const nav = () => contenitore.querySelector('nav.zr-nav')!;

describe('lotto 0666: gruppi senza titolo e stato del passo nella barra laterale', () => {
    it('T1.1 un gruppo col titolo vuoto non disegna il titolo; quello con titolo sì (deve fallire se resta un .zr-nav-title vuoto)', () => {
        disegna();
        expect(nav().querySelectorAll('.zr-nav-group')).toHaveLength(3);
        const titoli = [...nav().querySelectorAll('.zr-nav-title')].map((t) => t.textContent);
        expect(titoli).toEqual(['Impostazioni']);
    });

    it('T1.2 due gruppi senza titolo non danno chiavi doppie (deve fallire se la chiave è il titolo)', () => {
        const errori = vi.spyOn(console, 'error').mockImplementation(() => {});
        disegna();
        const chiavi = errori.mock.calls.filter((c) => c.some((a) => typeof a === 'string' && /same key|unique "key"/.test(a)));
        expect(chiavi).toEqual([]);
        expect([...nav().querySelectorAll('.zr-nav-group')].map((g) => g.querySelectorAll('a, button').length)).toEqual([3, 1, 1]);
    });

    it('T1.3 lo stato del passo è un testo: si vede «✓», il lettore di schermo sente la frase (deve fallire se count accetta solo numeri)', () => {
        disegna();
        const voci = [...nav().querySelectorAll('.zr-nav-group')][0].querySelectorAll('a, button');
        const stato = (i: number) => voci[i].querySelector('.zr-count')!;
        expect(stato(0).textContent).toBe('✓');
        expect(stato(0).getAttribute('aria-hidden')).toBe('true');
        expect(voci[0].textContent).toContain(', passo 1, fatto');
        expect(stato(1).textContent).toBe('·');
        expect(voci[1].textContent).toContain(', passo 2, da fare');
        expect(stato(2).textContent).toBe('1');
        expect(voci[2].textContent).toContain(', 1 da rivedere');
    });
});
