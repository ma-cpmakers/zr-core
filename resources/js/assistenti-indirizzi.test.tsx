import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Cornice } from './cornice';

// v5.57.0 (voce 4797, R5 della revisione): i rami della sezione «Assistenti» coi due indirizzi del registro compilati, che nel
// registro vero sono ancora vuoti. Attivo: la riga è un link alla scheda dell'assistente. Spento: nome, mestiere e «Attiva», un
// link verso la pagina dove si attiva, col nome nel testo per il lettore di schermo. Sospeso: niente. Un clic passa da `naviga`.

vi.mock('../registro/assistenti.json', () => ({ default: { attiva: '/azienda/agenti', scheda: '/azienda/agenti/ivy' } }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let contenitore: HTMLDivElement;
let radice: Root;
let stato = 'attivo';
const naviga = vi.fn();

beforeEach(() => {
    contenitore = document.createElement('div');
    document.body.append(contenitore);
    radice = createRoot(contenitore);
    naviga.mockReset();
});

afterEach(async () => {
    await act(async () => radice.unmount());
    contenitore.remove();
    vi.unstubAllGlobals();
});

const mostra = async (slug: string, lingua = 'it') => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ data: [{ agente: 'ivy', stato }], workspace: slug }) }) as Response));
    await act(async () =>
        radice.render(
            <Cornice dati={{ lingua, persona: { nome: 'Ada Lovelace', email: 'ada@example.com' }, workspace: { nome: 'Marketing', slug }, prodotti: { bookings: 'attivo' } }} product="bookings" naviga={naviga} onLogout={() => {}}>
                <p>La pagina</p>
            </Cornice>,
        ),
    );
    await vi.waitFor(() => expect(vi.mocked(fetch)).toHaveBeenCalled(), { timeout: 2000 });
    await act(async () => new Promise((fatto) => setTimeout(fatto, 30)));
};
const sezione = () => contenitore.querySelector('.zr-nav-group.is-assistants:not([aria-hidden])');
const clic = (elemento: Element) => act(async () => void elemento.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 })));

describe('la sezione «Assistenti» coi due indirizzi del registro (voce 4797, R5)', () => {
    it('attivo: nome e mestiere sono un link alla scheda dell\'assistente, il clic passa da naviga e la riga chiude il cassetto (T1.1, R6)', async () => {
        stato = 'attivo';
        await mostra('uat-ind-1');
        const link = sezione()?.querySelector('a.zr-asst-label');

        expect(link?.getAttribute('href')).toBe('/azienda/agenti/ivy');
        expect(link?.textContent).toBe('IvySegreteria');
        expect(link?.getAttribute('title')).toBe('Ivy · Segreteria'); // voce 5198, T1.5: il testo intero nel suggerimento, la riga si accorcia con «…»
        expect(sezione()?.querySelector('.zr-asst')?.getAttribute('data-asst')).toBe('ivy');
        await clic(link!);
        expect(naviga).toHaveBeenCalledWith(`${location.origin}/azienda/agenti/ivy`);
    });

    it('spento: nome e mestiere restano, e accanto «Attiva», col nome dell\'assistente per il lettore di schermo, verso la pagina dove si attiva (T1.2, R4)', async () => {
        stato = 'spento';
        await mostra('uat-ind-2');
        const attiva = sezione()?.querySelector('a.zr-btn');

        expect(sezione()?.querySelector('.zr-asst-label small')?.textContent).toBe('Segreteria');
        expect(sezione()?.querySelector('a.zr-asst-label')).toBeNull();
        expect(sezione()?.querySelector('.zr-asst-label')?.getAttribute('title')).toBe('Ivy · Segreteria');
        expect(attiva?.textContent).toBe('Attiva');
        expect(attiva?.getAttribute('aria-label')).toBe('Attiva Ivy');
        expect(attiva?.getAttribute('href')).toBe('/azienda/agenti');
        await clic(attiva!);
        expect(naviga).toHaveBeenCalledWith(`${location.origin}/azienda/agenti`);
    });

    it('spento, in spagnolo e in inglese: «Activar a Ivy» e «Activate Ivy» (T1.2)', async () => {
        stato = 'spento';
        await mostra('uat-ind-3', 'es');
        expect(sezione()?.querySelector('a.zr-btn')?.getAttribute('aria-label')).toBe('Activar a Ivy');
        await act(async () => radice.unmount());
        radice = createRoot(contenitore);
        await mostra('uat-ind-4', 'en');
        expect(sezione()?.querySelector('a.zr-btn')?.getAttribute('aria-label')).toBe('Activate Ivy');
    });

    it('sospeso dallo staff: niente sezione, nemmeno «Attiva» (R3)', async () => {
        stato = 'sospeso';
        await mostra('uat-ind-5');

        expect(contenitore.querySelector('.is-assistants')).toBeNull();
    });
});
