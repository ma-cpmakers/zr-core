import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { assistentiCambiati, Cornice } from './cornice';
import type { DatiDellaCornice } from './index';

// v5.57.0 (voce 4797, Decisioni di zr-pm-70 del 06/12): nella barra di un modulo la sezione «Assistenti» col suo assistente,
// quello che il registro gli dà, e lo stato letto da GET /cornice/assistenti nel pezzo degli assistenti. Attivo: nome e mestiere,
// senza clic finché il registro non ha l'indirizzo della scheda, e senza il pulsante della conversazione. Non attivo: niente,
// finché il registro non ha l'indirizzo di «Attiva». Finché il pezzo non risponde, uno scheletro tiene lo spazio. Lo stato lo
// ricorda la pagina, per workspace, finché assistentiCambiati() non lo dimentica (voce 5050); qui ogni caso usa un workspace suo, anche per lo scheletro, che la pagina ricorda per workspace.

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
let slugMostrato = '';
const rispondeCon = (data: unknown, workspace?: string) => async () => ({ ok: true, status: 200, json: async () => ({ data, workspace: workspace ?? slugMostrato }) }) as Response;
const chiamate = () => vi.mocked(fetch).mock.calls.filter(([indirizzo]) => indirizzo === '/cornice/assistenti').length;

beforeEach(() => {
    contenitore = document.createElement('div');
    document.body.append(contenitore);
    radice = createRoot(contenitore);
    vi.spyOn(console, 'error');
    risposta = rispondeCon([{ agente: 'ivy', stato: 'attivo' }]);
    vi.stubGlobal('fetch', vi.fn(async () => risposta()));
});

afterEach(async () => {
    await act(async () => radice.unmount());
    contenitore.remove();
    expect(console.error).not.toHaveBeenCalled();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

const mostra = async (slug: string, product: string | undefined, lingua = 'it') => {
    slugMostrato = slug;
    await act(async () => radice.render(<Cornice dati={{ ...datiIn(slug), lingua }} product={product} onLogout={() => {}}><p>La pagina</p></Cornice>));
};
const unAltraPagina = async () => {
    await act(async () => radice.unmount());
    radice = createRoot(contenitore);
};
/** Finché la sezione non è quella del pezzo (né lo scheletro né niente), al più per due secondi. */
const finoAllaRisposta = async () => {
    for (let giri = 0; giri < 200 && !contenitore.querySelector('.is-assistants:not([aria-hidden])'); giri++) {
        await act(async () => new Promise((fatto) => setTimeout(fatto, 10)));
    }
};
/** Finché la rotta non è stata chiamata `volte` volte, poi un giro per la risposta: per i casi senza sezione. */
const finoAlNiente = async (volte: number) => {
    await vi.waitFor(() => expect(chiamate()).toBe(volte), { timeout: 2000 });
    await act(async () => new Promise((fatto) => setTimeout(fatto, 20)));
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
        // Senza link la riga non chiude il cassetto al clic (R6).
        expect(sezione()?.querySelector('[data-asst]')).toBeNull();
        expect(chiamate()).toBe(1);
    });

    it('in inglese il mestiere è «Front office» e il titolo «Assistants» (T2.1)', async () => {
        await mostra('uat-ws-2', 'bookings', 'en');
        await finoAllaRisposta();

        expect(sezione()?.querySelector('.zr-nav-title')?.textContent).toBe('Assistants');
        expect(sezione()?.querySelector('.zr-asst-label small')?.textContent).toBe('Front office');
    });

    it('alla prima pagina di un workspace niente scheletro; la seconda e la terza pagina mostrano subito la sezione ricordata, senza scheletro né richiesta (T2.2, voce 5050 · C.1)', async () => {
        let rispondi = () => {};
        risposta = () => new Promise((fatto) => (rispondi = () => void rispondeCon([{ agente: 'ivy', stato: 'attivo' }])().then(fatto)));
        await mostra('uat-ws-3', 'bookings');
        expect(sezione()).toBeNull();
        rispondi();
        await finoAllaRisposta();
        expect(sezione()?.querySelector('.zr-asst-name')?.textContent).toBe('Ivy');

        for (const _ of [2, 3]) {
            await unAltraPagina();
            await mostra('uat-ws-3', 'bookings');
            expect(sezione()?.getAttribute('aria-hidden')).toBeNull();
            expect(sezione()?.querySelector('.zr-asst-name')?.textContent).toBe('Ivy');
            await act(async () => new Promise((fatto) => setTimeout(fatto, 20)));
        }
        expect(chiamate()).toBe(1);
    });

    it('dopo assistentiCambiati() la pagina dopo ha lo scheletro, richiede e mostra lo stato nuovo (voce 5050 · C.3)', async () => {
        risposta = rispondeCon([{ agente: 'ivy', stato: 'attivo' }]);
        await mostra('uat-ws-16', 'bookings');
        await finoAllaRisposta();
        assistentiCambiati();
        let rispondi = () => {};
        risposta = () => new Promise((fatto) => (rispondi = () => void rispondeCon([{ agente: 'ivy', stato: 'sospeso' }])().then(fatto)));
        await unAltraPagina();
        await mostra('uat-ws-16', 'bookings');
        expect(sezione()?.getAttribute('aria-hidden')).toBe('true');
        expect(chiamate()).toBe(2);

        rispondi();
        await act(async () => new Promise((fatto) => setTimeout(fatto, 20)));
        expect(sezione()).toBeNull();
    });

    it('la risposta arrivata dopo assistentiCambiati() per una richiesta di prima non diventa la sezione delle pagine dopo (R2 della revisione di 5050)', async () => {
        const rispondi: Array<(stato: string) => void> = [];
        risposta = () => new Promise((fatto) => rispondi.push((stato) => void rispondeCon([{ agente: 'ivy', stato }])().then(fatto)));
        await mostra('uat-ws-40', 'bookings');
        assistentiCambiati();
        await unAltraPagina();
        await mostra('uat-ws-40', 'bookings');
        await vi.waitFor(() => expect(chiamate()).toBe(2), { timeout: 2000 });

        rispondi[0]('attivo');
        await act(async () => new Promise((fatto) => setTimeout(fatto, 20)));
        await unAltraPagina();
        await mostra('uat-ws-40', 'bookings');
        expect(contenitore.querySelector('.is-assistants:not([aria-hidden])')).toBeNull();
        expect(chiamate()).toBe(2);

        rispondi[1]('sospeso');
        await act(async () => new Promise((fatto) => setTimeout(fatto, 20)));
        expect(sezione()).toBeNull();
    });

    it('cambiando workspace la sezione è quella del workspace nuovo, con una richiesta sua; tornando al primo, niente richiesta (voce 5050 · C.4)', async () => {
        risposta = rispondeCon([{ agente: 'ivy', stato: 'attivo' }]);
        await mostra('uat-ws-17', 'bookings');
        await finoAllaRisposta();
        risposta = rispondeCon([{ agente: 'ivy', stato: 'sospeso' }]);
        await unAltraPagina();
        await mostra('uat-ws-18', 'bookings');
        await finoAlNiente(2);
        expect(sezione()).toBeNull();

        await unAltraPagina();
        await mostra('uat-ws-17', 'bookings');
        expect(sezione()?.querySelector('.zr-asst-name')?.textContent).toBe('Ivy');
        await act(async () => new Promise((fatto) => setTimeout(fatto, 20)));
        expect(chiamate()).toBe(2);
    });

    it('dopo un errore la pagina dopo richiede di nuovo (voce 5050)', async () => {
        risposta = async () => ({ ok: false, status: 503, json: async () => ({ errore: 'backoffice_non_risponde' }) }) as Response;
        await mostra('uat-ws-19', 'bookings');
        await finoAlNiente(1);
        risposta = rispondeCon([{ agente: 'ivy', stato: 'attivo' }]);
        await unAltraPagina();
        await mostra('uat-ws-19', 'bookings');
        await finoAllaRisposta();

        expect(sezione()?.querySelector('.zr-asst-name')?.textContent).toBe('Ivy');
        expect(chiamate()).toBe(2);
    });

    it('dopo una risposta senza sezione la pagina dopo non ha lo scheletro: la barra non si accorcia a ogni pagina (R2)', async () => {
        risposta = rispondeCon([{ agente: 'ivy', stato: 'spento' }]);
        await mostra('uat-ws-10', 'bookings');
        await finoAlNiente(1);
        await unAltraPagina();
        risposta = () => new Promise(() => {});
        await mostra('uat-ws-10', 'bookings');

        expect(sezione()).toBeNull();
    });

    it('con l\'assistente spento, sospeso o che il backoffice non dice, e con un errore, niente sezione: l\'indirizzo di «Attiva» è vuoto; e con una risposta che non è una lista o che è di un altro workspace (T2.3, R1, R5)', async () => {
        for (const [slug, corpo, stato] of [
            ['uat-ws-4', { data: [{ agente: 'ivy', stato: 'spento' }], workspace: 'uat-ws-4' }, 200],
            ['uat-ws-5', { data: [{ agente: 'ivy', stato: 'sospeso' }], workspace: 'uat-ws-5' }, 200],
            ['uat-ws-6', { data: [{ agente: 'zed', stato: 'attivo' }], workspace: 'uat-ws-6' }, 200],
            ['uat-ws-7', { errore: 'backoffice_non_risponde' }, 503],
            // R5: una risposta 200 senza lista; R1: la risposta di un altro workspace (la sessione è passata altrove).
            ['uat-ws-11', { data: { agente: 'ivy', stato: 'attivo' }, workspace: 'uat-ws-11' }, 200],
            ['uat-ws-12', { data: [{ agente: 'ivy', stato: 'attivo' }], workspace: 'uat-altro' }, 200],
        ] as const) {
            risposta = async () => ({ ok: stato === 200, status: stato, json: async () => corpo }) as Response;
            const prima = chiamate();
            await mostra(slug, 'bookings');
            await finoAlNiente(prima + 1);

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

    it('con la rete giù niente sezione e la pagina resta (R5)', async () => {
        risposta = async () => {
            throw new TypeError('Failed to fetch');
        };
        await mostra('uat-ws-13', 'bookings');
        await finoAlNiente(1);

        expect(sezione()).toBeNull();
        expect(contenitore.textContent).toContain('La pagina');
    });

    it('nella Dashboard (`home`) e senza `product` niente sezione e nessuna chiamata (D4, R5)', async () => {
        for (const [slug, product] of [['uat-ws-14', 'home'], ['uat-ws-15', undefined]] as const) {
            await mostra(slug, product);
            await act(async () => new Promise((fatto) => setTimeout(fatto, 20)));

            expect(sezione()).toBeNull();
            await unAltraPagina();
        }
        expect(chiamate()).toBe(0);
    });

    it('un\'altra pagina dello stesso workspace non richiede lo stato (voce 5050 · C.1); in Board è Zed (T2.5)', async () => {
        risposta = rispondeCon([{ agente: 'ivy', stato: 'attivo' }, { agente: 'zed', stato: 'attivo' }]);
        await mostra('uat-ws-9', 'bookings');
        await finoAllaRisposta();
        await unAltraPagina();
        await mostra('uat-ws-9', 'pm');
        await finoAllaRisposta();

        expect(sezione()?.querySelector('.zr-asst-name')?.textContent).toBe('Zed');
        expect(sezione()?.querySelector('.zr-asst-label small')?.textContent).toBe('Project manager');
        expect(chiamate()).toBe(1);
    });
});
