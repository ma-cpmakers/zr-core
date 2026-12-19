import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { Cornice } from './cornice';

// Voce 5205 (R4 della revisione della PR #361): il pezzo del campo «Chiedi» si chiede solo quando la pagina dà `chiedi`. Un file
// suo: il modulo si carica una volta per file, e il contatore direbbe niente dopo un caso che l'ha già caricato.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let caricato = 0;
vi.mock('./chiedi', async (originale) => {
    caricato++;
    return originale();
});

it('senza `chiedi` la cornice di un modulo con l\'assistente attivo non chiede il pezzo del campo', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ data: [{ agente: 'ivy', stato: 'attivo' }], workspace: 'uat-ws-pezzo' }) }) as Response));
    const contenitore = document.createElement('div');
    document.body.append(contenitore);
    const radice = createRoot(contenitore);
    await act(async () =>
        radice.render(
            <Cornice dati={{ lingua: 'it', persona: { nome: 'Ada Lovelace', email: 'ada@example.com' }, workspace: { nome: 'Marketing', slug: 'uat-ws-pezzo' }, prodotti: { bookings: 'attivo' } }} product="bookings" onLogout={() => {}}>
                <p>La pagina</p>
            </Cornice>,
        ),
    );
    for (let giri = 0; giri < 30; giri++) await act(async () => new Promise((fatto) => setTimeout(fatto, 10)));

    expect(contenitore.querySelector('.zr-nav-group.is-assistants:not([aria-hidden])')).not.toBeNull();
    expect(caricato).toBe(0);
    await act(async () => radice.unmount());
    contenitore.remove();
    vi.unstubAllGlobals();
});
