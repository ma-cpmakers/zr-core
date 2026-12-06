import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Cornice } from './cornice';
import type { DatiDellaCornice } from './index';

// v5.57.0 (voce voce 4797, Decisioni di zr-pm-70 del 06/12): nella barra di un modulo la sezione «Assistenti» col suo assistente,
// quello che il registro gli dà, e lo stato letto da GET /cornice/assistenti nel pezzo degli assistenti. Attivo: nome e mestiere,
// senza clic finché il registro non ha l'indirizzo della scheda, e senza il pulsante della conversazione. Non attivo: niente,
// finché il registro non ha l'indirizzo di «Attiva». Finché il pezzo non risponde, uno scheletro tiene lo spazio. Lo stato si
// tiene 60 secondi per workspace: ogni caso usa un workspace suo.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const datiIn = (slug: string): DatiDellaCornice => ({
    lingua: 'it',
    persona: { nome: 'Ada Lovelace', email: 'ada@example.com' },
    workspace: { nome: 'Marketing', slug },
    prodotti: { pm: 'attivo', bookings: 'attivo', project: 'attivo' },
});

let contenitore: HTMLDivElement;
let radice: Root;
let risposta: () => Promise<Response>;
const chiamate = () => vi.mocked(fetch).mock.calls.filter(([indirizzo]) => indirizzo === '/cornice/assistenti').length;

beforeEach(() => {
    contenitore = document.createElement('div');
    document.body.append(contenitore);
    radice = createRoot(contenitore);
    vi.spyOn(console, 'error');
    risposta = async () => ({ ok: true, status: 200, json: async () => ({ data: [{ agente: 'ivy', stato: 'attivo' }] }) }) as Response;
    vi.stubGlobal('fetch', vi.fn(async () => risposta()));
});

afterEach(async () => {
    await act(async () => radice.unmount());
    contenitore.remove();
    expect(console.error).not.toHaveBeenCalled();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

const mostra = async (slug: string, product: string, lingua = 'it') =>
    act(async () => radice.render(<Cornice dati={{ ...datiIn(slug), lingua }} product={product} onLogout={() => {}}><p>La pagina</p></Cornice>));
/** Finché la sezione non è quella del pezzo (non lo scheletro), al più per due secondi. */
const finoAllaRisposta = async () => {
    for (let giri = 0; giri < 200 && contenitore.querySelector('.is-assistants[aria-hidden]'); giri++) {
        await act(async () => new Promise((fatto) => setTimeout(fatto, 10)));
    }
};
const sezione = () => contenitore.querySelector('.zr-nav-group.is-assistants');

describe('la sezione «Assistenti» della cornice (voce 4797)', () => {
    it('in Bookings, con Ivy attiva, la sezione dice «Assistenti», Ivy e «Segreteria», senza clic e senza il pulsante della conversazione (T2.1)', async () => {
        await mostra('uat-ws-1', 'bookings');
        await finoAllaRisposta();

        expect(sezione()?.getAttribute('role')).toBe('group');
        expect(sezione()?.querySelector('.zr-nav-title')?.textContent).toBe('Assistenti');
        expect(sezione()?.querySelector('.zr-asst-name')?.textContent).toBe('Ivy');
        expect(sezione()?.querySelector('.zr-asst-label small')?.textContent).toBe('Segreteria');
        expect(sezione()?.querySelectorAll('a, button')).toHaveLength(0);
        expect(chiamate()).toBe(1);
    });

    it('in inglese il mestiere è «Front office» e il titolo «Assistants» (T2.1)', async () => {
        await mostra('uat-ws-2', 'bookings', 'en');
        await finoAllaRisposta();

        expect(sezione()?.querySelector('.zr-nav-title')?.textContent).toBe('Assistants');
        expect(sezione()?.querySelector('.zr-asst-label small')?.textContent).toBe('Front office');
    });

    it('prima della risposta c\'è lo scheletro, nascosto al lettore di schermo, che tiene lo spazio della riga (T2.2)', async () => {
        let rispondi = () => {};
        risposta = () => new Promise((fatto) => (rispondi = () => fatto({ ok: true, status: 200, json: async () => ({ data: [{ agente: 'ivy', stato: 'attivo' }] }) } as Response)));
        await mostra('uat-ws-3', 'bookings');

        expect(sezione()?.getAttribute('aria-hidden')).toBe('true');
        expect(sezione()?.childElementCount).toBe(0);

        rispondi();
        await finoAllaRisposta();
        expect(sezione()?.querySelector('.zr-asst-name')?.textContent).toBe('Ivy');
    });

    it('con l\'assistente spento, sospeso o che il backoffice non dice, e con un errore, niente sezione: l\'indirizzo di «Attiva» è vuoto (T2.3)', async () => {
        for (const [slug, corpo, stato] of [
            ['uat-ws-4', { data: [{ agente: 'ivy', stato: 'spento' }] }, 200],
            ['uat-ws-5', { data: [{ agente: 'ivy', stato: 'sospeso' }] }, 200],
            ['uat-ws-6', { data: [{ agente: 'zed', stato: 'attivo' }] }, 200],
            ['uat-ws-7', { errore: 'backoffice_non_risponde' }, 503],
        ] as const) {
            risposta = async () => ({ ok: stato === 200, status: stato, json: async () => corpo }) as Response;
            await mostra(slug, 'bookings');
            await finoAllaRisposta();

            expect(sezione()).toBeNull();
            expect(contenitore.textContent).toContain('La pagina');
        }
    });

    it('in un modulo senza assistente (Project) niente sezione e nessuna chiamata (T2.4)', async () => {
        await mostra('uat-ws-8', 'project');
        await act(async () => new Promise((fatto) => setTimeout(fatto, 20)));

        expect(sezione()).toBeNull();
        expect(chiamate()).toBe(0);
    });

    it('nello stesso workspace, entro 60 secondi, un\'altra pagina non richiama la rotta; in Board è Zed, con lo stesso stato letto (T2.5)', async () => {
        risposta = async () => ({ ok: true, status: 200, json: async () => ({ data: [{ agente: 'ivy', stato: 'attivo' }, { agente: 'zed', stato: 'attivo' }] }) }) as Response;
        await mostra('uat-ws-9', 'bookings');
        await finoAllaRisposta();
        await act(async () => radice.unmount());
        radice = createRoot(contenitore);
        await mostra('uat-ws-9', 'pm');
        await finoAllaRisposta();

        expect(sezione()?.querySelector('.zr-asst-name')?.textContent).toBe('Zed');
        expect(sezione()?.querySelector('.zr-asst-label small')?.textContent).toBe('Project manager');
        expect(chiamate()).toBe(1);
    });
});
