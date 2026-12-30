import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { CorniceDelCliente } from './cliente';
import { Cornice } from './cornice';
import { LayoutDellaCornice } from './layout';
import { togliLeRighe } from './righe';
import { CorniceDelloStaff } from './staff';

// Voce #5973, T2.5 (zr-pm-ac 29/12 22:54 UTC): la DataTable ricorda le righe per pagina di ogni lista nel cookie funzionale
// `zr_rows` (solo il nome della lista e il numero), e il cookie si toglie all'uscita: «Esci» di ognuna delle cornici e della barra
// di ripiego lo cancella prima di chiamare `onLogout`.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const persona = { nome: 'Ada Lovelace', email: 'ada@example.com' };
let smonta: (() => Promise<void>) | undefined;

afterEach(async () => {
    await smonta?.();
    smonta = undefined;
    document.cookie = 'zr_rows=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    vi.unstubAllGlobals();
});

async function mostra(elemento: ReactElement): Promise<HTMLDivElement> {
    const contenitore = document.createElement('div');
    document.body.append(contenitore);
    const radice = createRoot(contenitore);
    await act(async () => radice.render(elemento));
    smonta = async () => {
        await act(async () => radice.unmount());
        contenitore.remove();
    };

    return contenitore;
}

async function clic(elemento: Element | null | undefined): Promise<void> {
    expect(elemento).toBeTruthy();
    await act(async () => (elemento as HTMLElement).click());
}

const righe = () => /(?:^|;\s*)zr_rows=/.test(document.cookie);

it('togliLeRighe cancella il cookie zr_rows e lascia gli altri', () => {
    document.cookie = 'zr_rows=crm.contatti%3A50; path=/';
    document.cookie = 'altro=1; path=/';
    expect(righe()).toBe(true);
    togliLeRighe();
    expect(righe()).toBe(false);
    expect(document.cookie).toContain('altro=1');
    document.cookie = 'altro=; path=/; max-age=0';
});

const cornici: [string, (onLogout: () => void) => ReactElement, (c: HTMLElement) => Element | null | undefined][] = [
    [
        'Cornice',
        (onLogout) => <Cornice dati={{ lingua: 'it', persona, workspace: { nome: 'Marketing', slug: 'uat-ws-righe' }, prodotti: {}, aziende: [], non_lette: 0 }} product="crm" onLogout={onLogout}><p>La pagina</p></Cornice>,
        (c) => [...c.querySelectorAll('.zr-profile-menu [role="menuitem"]')].at(-1),
    ],
    [
        'CorniceDelloStaff',
        (onLogout) => <CorniceDelloStaff lingua="it" persona={persona} nav={[]} onLogout={onLogout}><p>La pagina</p></CorniceDelloStaff>,
        (c) => [...c.querySelectorAll('.zr-profile-menu [role="menuitem"]')].at(-1),
    ],
    [
        'CorniceDelCliente',
        (onLogout) => <CorniceDelCliente dati={{ lingua: 'it', persona, aziende: [], aggiornati_il: '2026-12-29T09:00:00+00:00' }} onLogout={onLogout}><p>La pagina</p></CorniceDelCliente>,
        (c) => [...c.querySelectorAll('.zr-profile-menu [role="menuitem"]')].at(-1),
    ],
];

it.each(cornici)('%s: «Esci» toglie zr_rows prima di onLogout (T2.5)', async (_nome, cornice, esci) => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ data: [] }) }) as Response));
    const onLogout = vi.fn(() => expect(righe()).toBe(false));
    const c = await mostra(cornice(onLogout));
    document.cookie = 'zr_rows=crm.contatti%3A50; path=/';

    await clic(c.querySelector('.zr-avatar-btn'));
    expect(onLogout).not.toHaveBeenCalled();
    expect(esci(c)?.textContent).toMatch(/Esci/);
    await clic(esci(c));

    expect(onLogout).toHaveBeenCalledOnce();
    expect(righe()).toBe(false);
});

it('la barra di ripiego: «Esci» toglie zr_rows prima di onLogout (T2.5); lo fa il layout, perché il pezzo della barra non importi niente', async () => {
    const onLogout = vi.fn(() => expect(righe()).toBe(false));
    const c = await mostra(<LayoutDellaCornice cornice={null} onLogout={onLogout}><p>La pagina</p></LayoutDellaCornice>);
    await vi.waitFor(() => expect(c.querySelector('header button')).toBeTruthy());
    document.cookie = 'zr_rows=crm.contatti%3A50; path=/';

    await clic([...c.querySelectorAll('header button')].at(-1));

    expect(onLogout).toHaveBeenCalledOnce();
    expect(righe()).toBe(false);
});
