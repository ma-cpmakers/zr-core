import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Cornice, type DatiDellaCornice } from './index';

// Voce 5285 (richiesta di zr-home e di zr-pm-ac): in fondo al selettore «Azienda › workspace» il link «Impostazioni del workspace»,
// che porta alle impostazioni del workspace dei dati in zr-home. Lo vedono solo proprietario e amministratore: il ruolo non arriva
// al browser, lo dice la chiave `moduli` dei dati, che la parte server dà a loro due (`CorniceDatiTest.php`, un caso per ruolo).

vi.mock('./assistenti', () => ({ sezioneDellAssistente: async () => null }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const inHome = (slug: string) => `https://app.zeiras.com/w/${slug}/impostazioni`;
const aziende = [{ id: '1', nome: 'Acme', workspace: [{ nome: 'Marketing', slug: 'acme-marketing' }, { nome: 'Vendite', slug: 'acme-vendite' }] }];
const delMembro: DatiDellaCornice = {
    lingua: 'it',
    persona: { nome: 'Ada Lovelace', email: 'ada@example.com' },
    workspace: { nome: 'Marketing', slug: 'acme-marketing' },
    prodotti: { pm: 'attivo', crm: 'attivo' },
    aziende,
    non_lette: 0,
};
const diChiAmministra: DatiDellaCornice = { ...delMembro, moduli: `${inHome('acme-marketing')}/moduli` };

let contenitore: HTMLDivElement;
let radice: Root;
const naviga = vi.fn();

beforeEach(() => {
    contenitore = document.createElement('div');
    document.body.append(contenitore);
    radice = createRoot(contenitore);
    naviga.mockReset();
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ data: [] }) }) as unknown as Response));
});

afterEach(async () => {
    await act(async () => radice.unmount());
    contenitore.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

const mostra = (dati: DatiDellaCornice, product?: 'pm' | 'home') =>
    act(async () => radice.render(<Cornice dati={dati} product={product} onLogout={() => {}} naviga={naviga} />));
const apri = () => act(async () => contenitore.querySelector<HTMLElement>('.zr-ws > button')!.click());
const voce = () => [...contenitore.querySelectorAll<HTMLAnchorElement>('.zr-ws-menu a.zr-ws-new')];

/** Il clic sul link come lo fa il browser: torna `false` se la cornice lo ha fermato (`preventDefault`). Il browser finto non naviga. */
async function clic(tasti: MouseEventInit = {}): Promise<boolean> {
    let passa = true;
    const ferma = (evento: Event) => {
        passa = !evento.defaultPrevented;
        evento.preventDefault();
    };
    window.addEventListener('click', ferma);
    await act(async () => void voce()[0]!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...tasti })));
    window.removeEventListener('click', ferma);

    return passa;
}

describe('«Impostazioni del workspace» nel selettore (voce 5285)', () => {
    it.each(['pm', 'home'] as const)('in %s è l\'ultima voce del selettore aperto e porta alle impostazioni del workspace dei dati; dopo un cambio, a quelle del nuovo (T1.1)', async (modulo) => {
        await mostra(diChiAmministra, modulo);
        await apri();
        expect(voce().map((link) => [link.textContent, link.getAttribute('href')])).toStrictEqual([['Impostazioni del workspace', inHome('acme-marketing')]]);
        expect([...contenitore.querySelectorAll('.zr-ws-menu .zr-ws-item')].at(-1)).toBe(voce()[0]);

        await mostra({ ...diChiAmministra, workspace: { nome: 'Vendite', slug: 'acme-vendite' }, moduli: `${inHome('acme-vendite')}/moduli` }, modulo);
        expect(voce().map((link) => link.getAttribute('href'))).toStrictEqual([inHome('acme-vendite')]);
    });

    it('con «Nuovo workspace» le due voci stanno insieme sotto una riga sola, e ognuna fa il suo (T1.1)', async () => {
        await mostra({ ...diChiAmministra, aziende: aziende.map((azienda) => ({ ...azienda, nuovo_workspace: true })) }, 'pm');
        await apri();
        expect([...contenitore.querySelectorAll('.zr-ws-menu > .zr-ws-new')].map((nodo) => [nodo.tagName, nodo.textContent])).toStrictEqual([['A', 'Impostazioni del workspace'], ['BUTTON', 'Nuovo workspace']]);
        expect(contenitore.querySelectorAll('.zr-ws-menu > [role="separator"]')).toHaveLength(1);
    });

    it.each([
        ['en', 'Workspace settings'],
        ['es', 'Configuración del workspace'],
    ])('in %s dice «%s» (T1.2)', async (lingua, testo) => {
        await mostra({ ...diChiAmministra, lingua }, 'pm');
        await vi.waitFor(() => expect(contenitore.querySelector('.zr-ws > button')).not.toBeNull());
        await apri();
        expect(voce().map((link) => link.textContent)).toStrictEqual([testo]);
    });

    it.each<[string, Partial<DatiDellaCornice>]>([
        ['a un membro (i dati senza `moduli`)', {}],
        ['a un ospite', { ospite: true }],
    ])('%s non c\'è (T1.3)', async (_chi, altri) => {
        await mostra({ ...delMembro, ...altri }, 'pm');
        await apri();
        expect(contenitore.querySelector('.zr-ws-menu')).not.toBeNull();
        expect(voce()).toStrictEqual([]);
    });

    it.each<[string, Partial<DatiDellaCornice>]>([
        ['nella cornice ridotta', { accettazione_richiesta: true }],
        ['coi dati che il backoffice non ha dato', { non_letti: true }],
        ['in attesa dei dati', { in_attesa: true }],
    ])('%s non c\'è, nemmeno a chi amministra (T1.3)', async (_caso, altri) => {
        await mostra({ ...diChiAmministra, ...altri }, 'pm');
        await apri();
        expect(contenitore.querySelector('.zr-ws-menu')).not.toBeNull();
        expect(voce()).toStrictEqual([]);
    });

    it('se ne va quando una rotta della cornice risponde 403 `accettazione_richiesta` a pagina aperta (T1.3, R1 della revisione)', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 403, json: async () => ({ errore: 'accettazione_richiesta' }) }) as unknown as Response));
        await mostra(diChiAmministra, 'pm');
        await apri();
        expect(voce()).toHaveLength(1);
        await act(async () => contenitore.querySelector<HTMLElement>('.zr-bell')!.click());
        await vi.waitFor(async () => {
            await act(async () => {});
            expect(contenitore.querySelector('.zr-alert')).not.toBeNull();
        });
        await apri();
        expect(contenitore.querySelector('.zr-ws-menu')).not.toBeNull();
        expect(voce()).toStrictEqual([]);
    });

    it('un clic semplice su un indirizzo di questa origine (da Home) passa da `naviga`, una volta sola; con Ctrl, Cmd, Maiusc o Alt fa il browser (T1.4)', async () => {
        vi.stubGlobal('location', new URL('https://app.zeiras.com/w/acme-marketing'));
        await mostra(diChiAmministra, 'home');
        for (const tasto of ['ctrlKey', 'metaKey', 'shiftKey', 'altKey']) {
            await apri();
            expect(await clic({ [tasto]: true })).toBe(true);
        }
        expect(naviga).not.toHaveBeenCalled();

        await apri();
        expect(await clic()).toBe(false);
        expect(naviga.mock.calls).toStrictEqual([[inHome('acme-marketing')]]);
    });

    it('da un altro modulo il clic semplice lo segue il browser: l\'indirizzo è di un\'altra origine (T1.4)', async () => {
        await mostra(diChiAmministra, 'pm');
        await apri();
        expect(await clic()).toBe(true);
        expect(naviga).not.toHaveBeenCalled();
    });
});
