import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Cornice } from './cornice';
import type { DatiDellaCornice } from './index';
import * as delleLingue from './lingue';
import * as deiServizi from './servizi';

// v5.68.0 (lotto 0575 del design system, voce #4865). Richiesta 437 (zr-project-2d #4858, sì di zr-pm-70 07/12): la vetrina di
// un modulo spento ha la cornice senza ricerca né campanella. `vetrina` dà all'`AppShell` `search={false}` e `bell={false}`, e
// la cornice non chiede né notifiche né frasi né il pezzo della ricerca. Senza la prop la cornice resta quella di sempre.

vi.mock('./assistenti', () => ({ sezioneDellAssistente: async () => null }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const dati: DatiDellaCornice = {
    lingua: 'it',
    persona: { nome: 'Ada Lovelace', email: 'ada@example.com' },
    workspace: { nome: 'Marketing', slug: 'acme-marketing' },
    prodotti: { pm: 'attivo', project: 'disponibile' },
    non_lette: 3,
};

let contenitore: HTMLDivElement;
let radice: Root;
let chiamate: string[];

beforeEach(() => {
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
    chiamate = [];
    vi.stubGlobal('fetch', vi.fn(async (indirizzo: string) => {
        chiamate.push(String(indirizzo));
        return { ok: true, status: 200, json: async () => ({ data: [] }) } as Response;
    }));
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

const rendi = async (vetrina?: boolean) => {
    await act(async () => radice.render(<Cornice dati={dati} product="project" onLogout={() => {}} {...(vetrina === undefined ? {} : { vetrina })}>pagina</Cornice>));
};
const ctrlK = async (tasto: 'ctrlKey' | 'metaKey' = 'ctrlKey') => {
    await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', [tasto]: true, bubbles: true, cancelable: true }));
    });
};

describe('richiesta 437: la cornice della vetrina, senza ricerca né campanella', () => {
    it('T1.1 con vetrina: nessun campo di ricerca, Ctrl/Cmd+K non apre niente, nessuna campanella né numero', async () => {
        await rendi(true);
        expect(contenitore.querySelector('input[type="search"]')).toBeNull();
        expect(contenitore.querySelector('.zr-bell')).toBeNull();
        expect(contenitore.querySelector('.zr-bell-count')).toBeNull();
        await ctrlK();
        await ctrlK('metaKey');
        expect(contenitore.querySelector('.zr-search-panel')).toBeNull();
        expect(contenitore.querySelector('.zr-notif')).toBeNull();
        expect(document.activeElement?.matches('input')).not.toBe(true);
        // Il resto della barra c'è: il profilo e la pagina.
        expect(contenitore.querySelector('.zr-avatar-btn')).not.toBeNull();
        expect(contenitore.textContent).toContain('pagina');
    });

    it('T1.2 senza la prop (e con vetrina={false}) la cornice ha la ricerca, Ctrl/Cmd+K e la campanella col numero, come prima', async () => {
        for (const vetrina of [undefined, false]) {
            await rendi(vetrina);
            expect(contenitore.querySelector('input[type="search"]')).not.toBeNull();
            expect(contenitore.querySelector('.zr-bell')).not.toBeNull();
            expect(contenitore.querySelector('.zr-bell-count')!.textContent).toBe('3');
            await ctrlK();
            expect(document.activeElement).toBe(contenitore.querySelector('input[type="search"]'));
            await act(async () => radice.render(<></>));
        }
    });

    it('T1.3 con vetrina la cornice non chiama le rotte delle notifiche, non chiede le frasi né i pezzi della campanella e della ricerca', async () => {
        const campanella = vi.spyOn(delleLingue, 'chiediLaCampanella');
        const ricerca = vi.spyOn(deiServizi, 'chiediLaRicerca');
        await rendi(true);
        await ctrlK();
        // Se ci fosse, la campanella si aprirebbe: la cornice chiederebbe l'elenco e le frasi.
        await act(async () => contenitore.querySelector<HTMLButtonElement>('.zr-bell')?.click());
        await act(async () => {
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            await new Promise((fatto) => setTimeout(fatto, 20));
        });
        expect(chiamate.filter((indirizzo) => /notifiche|frasi|ricerca/.test(indirizzo))).toEqual([]);
        expect(campanella).not.toHaveBeenCalled();
        expect(ricerca).not.toHaveBeenCalled();
    });
});
