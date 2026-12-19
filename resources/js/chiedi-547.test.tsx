import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Cornice, type Chiedi, type CorniceProps } from './cornice';
import type { DatiDellaCornice } from './index';

// Voce 5205 (lotto 0630, richiesta 547): il campo «Chiedi al <mestiere>» dell'AssistantAsk nella barra in alto, con la prop
// `chiedi`, solo quando l'assistente del modulo è attivo nel workspace. Ogni caso usa un workspace suo: la pagina ricorda lo
// stato degli assistenti per workspace (voce 5050).

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let contenitore: HTMLDivElement;
let radice: Root;
let stato = 'attivo';
let slug = '';
let quanti = 0;

beforeEach(() => {
    contenitore = document.createElement('div');
    document.body.append(contenitore);
    radice = createRoot(contenitore);
    stato = 'attivo';
    slug = `uat-ws-chiedi-${++quanti}`;
    vi.spyOn(console, 'error');
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ data: [{ agente: 'ivy', stato }], workspace: slug }) }) as Response));
});

afterEach(async () => {
    await act(async () => radice.unmount());
    contenitore.remove();
    expect(console.error).not.toHaveBeenCalled();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

const dati = (piu: Partial<DatiDellaCornice> = {}): DatiDellaCornice => ({
    lingua: 'it',
    persona: { nome: 'Ada Lovelace', email: 'ada@example.com' },
    workspace: { nome: 'Marketing', slug },
    prodotti: { bookings: 'attivo' },
    ...piu,
});
const mostra = async (props: Partial<CorniceProps>, piu: Partial<DatiDellaCornice> = {}) => {
    await act(async () => radice.render(<Cornice dati={dati(piu)} product="bookings" onLogout={() => {}} {...props}><p>La pagina</p></Cornice>));
    // Il pezzo degli assistenti e lo stato (dove la cornice li chiede): il campo c'è quando hanno risposto tutti e due.
    for (let giri = 0; giri < 30; giri++) await act(async () => new Promise((fatto) => setTimeout(fatto, 10)));
};
const campo = () => contenitore.querySelector('.zr-top-actions .zr-ask');
const conChiedi = (piu: Partial<Chiedi> = {}): Chiedi => ({ onAsk: vi.fn(), ...piu });

describe('il campo «Chiedi al <mestiere>» nella barra in alto (voce 5205)', () => {
    it.each([
        ['it', 'Chiedi alla segreteria'],
        ['es', 'Pregunta a la secretaría'],
        ['en', 'Ask the front office'],
    ])('T2.1 con `chiedi` e Ivy attiva il campo sta fra le azioni della barra (%s: «%s»)', async (lingua, nome) => {
        await mostra({ chiedi: conChiedi() }, { lingua });

        expect(campo()?.querySelector(`[aria-label="${nome}"]`)).not.toBeNull();
    });

    it.each(['spento', 'sospeso'])('T2.1 con Ivy %s nessun campo, anche con `chiedi`', async (comè) => {
        stato = comè;
        await mostra({ chiedi: conChiedi() });

        expect(contenitore.querySelector('.zr-ask')).toBeNull();
    });

    it('T2.1 senza `chiedi` nessun campo, e le azioni della pagina restano le sue', async () => {
        await mostra({ actions: <button type="button">Azione della pagina</button> });

        expect(contenitore.querySelector('.zr-ask')).toBeNull();
        expect(contenitore.querySelector('.zr-top-actions')?.textContent).toContain('Azione della pagina');
    });

    it('T2.1 nella vetrina nessun campo; con `chiedi` le azioni della pagina vengono dopo il campo', async () => {
        await mostra({ chiedi: conChiedi(), vetrina: true });
        expect(contenitore.querySelector('.zr-ask')).toBeNull();

        await act(async () => radice.unmount());
        radice = createRoot(contenitore);
        await mostra({ chiedi: conChiedi(), actions: <button type="button" id="sua">Azione della pagina</button> });
        const azioni = [...contenitore.querySelectorAll('.zr-top-actions > *')];
        expect(azioni.indexOf(campo()!)).toBeLessThan(azioni.indexOf(contenitore.querySelector('#sua')!));
    });

    it('T2.1 nella cornice ridotta e per l\'ospite nessun campo', async () => {
        await mostra({ chiedi: conChiedi() }, { accettazione_richiesta: true } as Partial<DatiDellaCornice>);
        expect(contenitore.querySelector('.zr-ask')).toBeNull();
        // Né lo stato degli assistenti: senza assistente il campo non si chiede (R4 della revisione della PR #361).
        expect(vi.mocked(fetch).mock.calls.filter(([indirizzo]) => indirizzo === '/cornice/assistenti')).toHaveLength(0);

        await act(async () => radice.unmount());
        radice = createRoot(contenitore);
        await mostra({ chiedi: conChiedi() }, { ospite: true } as Partial<DatiDellaCornice>);
        expect(contenitore.querySelector('.zr-ask')).toBeNull();
        expect(vi.mocked(fetch).mock.calls.filter(([indirizzo]) => indirizzo === '/cornice/assistenti')).toHaveLength(0);
    });

    it('T2.2 Invio nel campo chiama `onAsk` col testo; la risposta si vede, «Annulla» e «Chiudi» chiamano le funzioni della pagina', async () => {
        const chiedi = conChiedi({ risposta: { kind: 'done', short: 'Promemoria spostato', text: 'Domani alle 9.' }, onAnnulla: vi.fn(), onChiudi: vi.fn() });
        await mostra({ chiedi });

        // Compatto (jsdom ha la finestra stretta): il pulsante apre il campo sopra la barra.
        const pulsante = campo()?.querySelector<HTMLButtonElement>('.zr-ask-btn');
        pulsante && (await act(async () => pulsante.click()));
        const testo = campo()!.querySelector('input')!;
        await act(async () => {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(testo, '  sposta il promemoria  ');
            testo.dispatchEvent(new Event('input', { bubbles: true }));
        });
        await act(async () => testo.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })));
        expect(chiedi.onAsk).toHaveBeenCalledWith('sposta il promemoria');

        const zona = campo()!.querySelector('[role="status"]')!;
        expect(zona.textContent).toContain('Promemoria spostato');
        expect(zona.textContent).toContain('Domani alle 9.');
        const pulsanti = [...zona.querySelectorAll('button')];
        await act(async () => pulsanti.find((b) => b.textContent === 'Annulla')!.click());
        await act(async () => pulsanti.find((b) => b.textContent === 'Chiudi')!.click());
        expect(chiedi.onAnnulla).toHaveBeenCalledTimes(1);
        expect(chiedi.onChiudi).toHaveBeenCalledTimes(1);
    });

    it('T2.2 una risposta con le scelte: il clic su una chiama `onScelta` con quella scelta', async () => {
        const chiedi = conChiedi({ risposta: { kind: 'choices', text: 'Quale?', choices: ['UAT oggi', 'UAT domani'] }, onScelta: vi.fn() });
        await mostra({ chiedi });

        const scelta = [...campo()!.querySelectorAll<HTMLButtonElement>('[role="status"] button')].find((b) => b.textContent === 'UAT domani')!;
        await act(async () => scelta.click());
        expect(chiedi.onScelta).toHaveBeenCalledWith('UAT domani');
    });

    it('T2.2 i testi del campo sono nella lingua della cornice anche se il documento ne dice un\'altra (R2)', async () => {
        document.documentElement.lang = 'it';
        await mostra({ chiedi: conChiedi({ risposta: { kind: 'done', short: 'ok', text: 'ok' }, onChiudi: vi.fn() }) }, { lingua: 'en' });

        const pulsanti = [...campo()!.querySelectorAll('[role="status"] button')].map((b) => b.textContent);
        expect(pulsanti).toContain('Close');
        expect(pulsanti).not.toContain('Chiudi');
    });

    it('T2.2 Ctrl+Maiusc+K non apre la ricerca della cornice (è del campo); Ctrl+K sì', async () => {
        await mostra({ chiedi: conChiedi() });
        const ricercaAperta = () => !!contenitore.querySelector('.zr-search-panel');

        const tasto = (shiftKey: boolean) => document.dispatchEvent(new KeyboardEvent('keydown', { key: shiftKey ? 'K' : 'k', ctrlKey: true, shiftKey, bubbles: true, cancelable: true }));

        expect(campo()).not.toBeNull();
        await act(async () => tasto(true));
        expect(ricercaAperta()).toBe(false);
        await act(async () => tasto(false));
        expect(ricercaAperta()).toBe(true);
    });
});
