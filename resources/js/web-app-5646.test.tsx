import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CorniceDelCliente, type DatiDelCliente } from './cliente';
import { Cornice, type DatiDellaCornice } from './index';
import { CorniceDelloStaff } from './staff';

// Voce 5646, T1.6 (decisione di zr-pm-ac del 24/12): la cornice registra il service worker comune del pacchetto, `/sw.js`, che la
// parte server serve sull'origine del modulo. L'indirizzo è un percorso, mai un'origine: il browser lo prende solo dall'origine
// della pagina. Dove il browser non ha `serviceWorker` (un'origine senza HTTPS che non è localhost, un browser vecchio) non succede
// niente; una registrazione rifiutata non lascia errori.

vi.mock('./assistenti', () => ({ sezioneDellAssistente: async () => null }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const dati: DatiDellaCornice = {
    lingua: 'it',
    persona: { nome: 'Ada Lovelace', email: 'ada@example.com' },
    workspace: { nome: 'Marketing', slug: 'acme-marketing' },
    prodotti: { pm: 'attivo' },
    non_lette: 0,
};

let contenitore: HTMLDivElement;
let radice: Root;

beforeEach(() => {
    contenitore = document.createElement('div');
    document.body.append(contenitore);
    radice = createRoot(contenitore);
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ data: [] }) }) as unknown as Response));
});

afterEach(async () => {
    await act(async () => radice.unmount());
    contenitore.remove();
    Reflect.deleteProperty(navigator, 'serviceWorker');
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

const mostra = (altri: Partial<DatiDellaCornice> = {}) =>
    act(async () => radice.render(<Cornice dati={{ ...dati, ...altri }} product="pm" onLogout={() => {}} naviga={() => {}} />));

/** Il `serviceWorker` del browser, finto: la registrazione risponde come le si dice. */
function conServiceWorker(risposta: () => Promise<unknown>) {
    const register = vi.fn(risposta);
    Object.defineProperty(navigator, 'serviceWorker', { value: { register }, configurable: true });

    return register;
}

describe('la cornice registra il service worker comune (voce 5646, T1.6)', () => {
    it('registra /sw.js una volta, col percorso e senza origine, anche quando la cornice si ridisegna coi dati nuovi', async () => {
        const register = conServiceWorker(async () => ({}));

        await mostra();
        await mostra({ non_lette: 3 });

        expect(register.mock.calls).toStrictEqual([['/sw.js']]);
    });

    it('dove il browser non ha serviceWorker la cornice si mostra e non scrive errori', async () => {
        const errori = vi.spyOn(console, 'error').mockImplementation(() => {});

        expect('serviceWorker' in navigator).toBe(false);
        await mostra();

        expect(contenitore.querySelector('.zr-avatar')).not.toBeNull();
        expect(errori).not.toHaveBeenCalled();
    });

    it('una registrazione rifiutata non lascia un errore né una promessa rifiutata senza gestione', async () => {
        const errori = vi.spyOn(console, 'error').mockImplementation(() => {});
        const senzaGestione = vi.fn();
        process.on('unhandledRejection', senzaGestione);
        const register = conServiceWorker(() => Promise.reject(new DOMException('insicura', 'SecurityError')));

        await mostra();
        await new Promise((fatto) => setTimeout(fatto, 10));
        process.off('unhandledRejection', senzaGestione);

        expect(register).toHaveBeenCalledOnce();
        expect(senzaGestione).not.toHaveBeenCalled();
        expect(errori).not.toHaveBeenCalled();
    });
});

// M2 (zr-pm-ac, 26/12): anche «Il mio spazio» di chi è solo cliente si installa sul telefono, quindi la cornice del cliente registra
// lo stesso service worker; quella dello staff no (il backoffice non è una web app da installare).
describe('il service worker nelle altre due cornici (voce 5646, M2)', () => {
    const delCliente: DatiDelCliente = { lingua: 'it', persona: { nome: 'Marta Rossi', email: 'marta.rossi@example.com' }, aziende: [], aggiornati_il: '2026-12-26T09:00:00.000000Z', non_lette: 0 };

    it('la cornice del cliente registra /sw.js una volta, col percorso', async () => {
        const register = conServiceWorker(async () => ({}));

        await act(async () => radice.render(<CorniceDelCliente dati={delCliente} onLogout={() => {}} />));
        await act(async () => radice.render(<CorniceDelCliente dati={{ ...delCliente, non_lette: 2 }} onLogout={() => {}} />));

        expect(register.mock.calls).toStrictEqual([['/sw.js']]);
    });

    it('la cornice del cliente, con la registrazione rifiutata, non lascia errori né promesse senza gestione', async () => {
        const errori = vi.spyOn(console, 'error').mockImplementation(() => {});
        const senzaGestione = vi.fn();
        process.on('unhandledRejection', senzaGestione);
        const register = conServiceWorker(() => Promise.reject(new DOMException('insicura', 'SecurityError')));

        await act(async () => radice.render(<CorniceDelCliente dati={delCliente} onLogout={() => {}} />));
        await new Promise((fatto) => setTimeout(fatto, 10));
        process.off('unhandledRejection', senzaGestione);

        expect(register).toHaveBeenCalledOnce();
        expect(senzaGestione).not.toHaveBeenCalled();
        expect(errori).not.toHaveBeenCalled();
    });

    it('la cornice dello staff non registra niente', async () => {
        const register = conServiceWorker(async () => ({}));

        await act(async () => radice.render(<CorniceDelloStaff lingua="it" persona={{ nome: 'Martina Bianchi', email: 'martina@example.com' }} onLogout={() => {}} />));

        expect(contenitore.querySelector('.zr-avatar')).not.toBeNull();
        expect(register).not.toHaveBeenCalled();
    });
});
