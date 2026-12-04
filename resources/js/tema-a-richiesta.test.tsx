import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import casi from '../../tests/aspetto/casi.json';
import { Cornice } from './cornice';
import type { DatiDellaCornice } from './index';

// Voce #4701 (v5.35.0): con un tema del workspace nei dati (`tema`, da `Cornice::dati()`) la cornice chiede il pezzo del tema e
// lo applica a <html>; senza, non lo chiede e non cambia niente (T1.4). Che il pezzo non stia nel JS d'ingresso lo prova
// `peso.test.ts`; le regole del tema, `tema.test.ts`. I colori stanno in tests/aspetto/casi.json.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// Il pezzo è quello vero, trattenuto da un cancello finché il caso della cornice smontata non l'ha smontata: un modulo si carica
// una volta per file, e i casi vanno in quest'ordine.
const chiesto = vi.hoisted(() => {
    let apri = () => {};
    const cancello = new Promise<void>((fatto) => (apri = fatto));

    return { volte: 0, cancello, apri: () => apri() };
});
vi.mock('./tema', async (originale) => {
    chiesto.volte += 1;
    await chiesto.cancello;

    return originale();
});

const { principale } = casi.tema_del_workspace;
const acme = { id: 'az-1', nome: 'Acme', workspace: [{ id: 'ws-1', nome: 'Marketing', slug: 'acme-marketing' }, { id: 'ws-2', nome: 'Vendite', slug: 'acme-vendite' }] };
const dati: DatiDellaCornice = {
    lingua: 'it',
    persona: { nome: 'Ada Lovelace', email: 'ada@example.com' },
    workspace: { nome: 'Marketing', slug: 'acme-marketing' },
    prodotti: { pm: 'attivo' },
    aziende: [acme],
    aggiornati_il: '2026-12-04T10:00:00.000000Z',
};
const html = document.documentElement;

let contenitore: HTMLDivElement;
let radice: Root;

beforeEach(() => {
    contenitore = document.createElement('div');
    document.body.append(contenitore);
    radice = createRoot(contenitore);
    vi.spyOn(console, 'error');
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ data: [] }) }) as Response));
});

afterEach(async () => {
    await act(async () => radice.unmount());
    contenitore.remove();
    expect(console.error).not.toHaveBeenCalled();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

const mostra = async (deiDati: DatiDellaCornice) => {
    await act(async () => radice.render(<Cornice dati={deiDati} product="pm" onLogout={() => {}}><p>La pagina</p></Cornice>));
    await act(async () => {
        await vi.dynamicImportSettled();
    });
};

describe('il tema del workspace nella cornice (voce #4701)', () => {
    it('T1.4 senza il tema nei dati la cornice non chiede il pezzo e <html> resta com\'è; deve fallire se un workspace senza tema cambia aspetto', async () => {
        await mostra(dati);

        expect(chiesto.volte).toBe(0);
        expect(html.style.length).toBe(0);
        expect(html.hasAttribute('data-tema-del-workspace')).toBe(false);
    });

    it('il pezzo che arriva a cornice già smontata non mette il tema', async () => {
        await act(async () => radice.render(<Cornice dati={{ ...dati, tema: { sfondo: null, principale } }} product="pm" onLogout={() => {}} />));
        await act(async () => radice.unmount());
        radice = createRoot(contenitore);
        chiesto.apri();
        await act(async () => {
            await vi.dynamicImportSettled();
        });

        expect(chiesto.volte).toBe(1);
        expect(html.style.length).toBe(0);
        expect(html.hasAttribute('data-tema-del-workspace')).toBe(false);
    });

    it('T1.1 col tema nei dati la cornice chiede il pezzo e mette il principale sui token di <html>', async () => {
        await mostra({ ...dati, tema: { sfondo: null, principale } });

        expect(chiesto.volte).toBe(1);
        expect(html.style.getPropertyValue('--pine')).toBe(principale);
        expect(html.getAttribute('data-tema-del-workspace')).toBe('applicato');
    });

    it('nel workspace senza tema, o a cornice smontata, il tema si toglie', async () => {
        await mostra({ ...dati, tema: { sfondo: null, principale } });
        await mostra({ ...dati, workspace: { nome: 'Vendite', slug: 'acme-vendite' }, aggiornati_il: '2026-12-04T10:01:00.000000Z' });

        expect(html.style.length).toBe(0);
        expect(html.hasAttribute('data-tema-del-workspace')).toBe(false);

        await mostra({ ...dati, tema: { sfondo: null, principale }, aggiornati_il: '2026-12-04T10:02:00.000000Z' });
        expect(html.style.getPropertyValue('--pine')).toBe(principale);
        await act(async () => radice.unmount());
        radice = createRoot(contenitore);

        expect(html.style.length).toBe(0);
        expect(html.hasAttribute('data-tema-del-workspace')).toBe(false);
    });

});
