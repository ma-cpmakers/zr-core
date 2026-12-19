import { act, useEffect, useState, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CorniceDelloStaff, useCornice, type CorniceDellaPagina, type CorniceDelloStaffProps } from './index';

// Voce 5286 (richiesta di zr-superadmin): anche sotto `CorniceDelloStaff` la pagina dà la barra di stato con `useCornice`, con le
// regole della voce 5253: vince la pagina, `null` o `false` la toglie, e vale solo dove la cornice ha il percorso.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const percorso = [{ label: 'Backoffice', href: '/' }, { label: 'UAT Utenti' }];
const barraDellaPagina = <p id="uat-barra-pagina">UAT 3 utenti</p>;
const barraDellaCornice = <p id="uat-barra-cornice">UAT barra della cornice</p>;

function PaginaConLaBarra({ conta, cose }: { conta: { montaggi: number }; cose: CorniceDellaPagina }) {
    const [stato] = useState(() => `stato ${conta.montaggi + 1}`);
    useEffect(() => {
        conta.montaggi += 1;
    }, [conta]);
    useCornice(cose);

    return <p id="uat-pagina">{stato}</p>;
}

let contenitore: HTMLDivElement;
let radice: Root;

beforeEach(() => {
    contenitore = document.createElement('div');
    document.body.append(contenitore);
    radice = createRoot(contenitore);
    vi.spyOn(console, 'error');
});

afterEach(async () => {
    await act(async () => radice.unmount());
    contenitore.remove();
    const errori = [...vi.mocked(console.error).mock.calls];
    vi.restoreAllMocks();
    expect(errori).toStrictEqual([]);
});

const visita = (pagina: ReactElement, props: Partial<CorniceDelloStaffProps> = {}) =>
    act(async () =>
        radice.render(
            <CorniceDelloStaff lingua="it" persona={{ nome: 'Ada Lovelace', email: 'ada@example.com' }} onLogout={() => {}} {...props}>
                {pagina}
            </CorniceDelloStaff>,
        ),
    );
const uno = (selettore: string) => contenitore.querySelector<HTMLElement>(selettore);

describe('la barra di stato nella cornice dello staff (voce 5286)', () => {
    it('col percorso la barra data dalla pagina sta in .zr-main-status, la pagina si monta una volta sola, e quando se ne va la barra sparisce (T1.1)', async () => {
        const conta = { montaggi: 0 };
        await visita(<PaginaConLaBarra key="1" conta={conta} cose={{ statusBar: barraDellaPagina }} />, { crumbs: percorso });
        expect(uno('.zr-shell > main.zr-main.has-status > div.zr-main-status > #uat-barra-pagina')?.textContent).toBe('UAT 3 utenti');
        expect(uno('#uat-pagina')?.parentElement).toBe(uno('.zr-shell > main.zr-main > div.zr-main-body'));
        expect(conta.montaggi).toBe(1);

        await visita(<p key="2" id="uat-pagina-dopo">UAT pagina dopo</p>, { crumbs: percorso });
        expect(uno('#uat-pagina-dopo')).not.toBeNull();
        expect(uno('.zr-main-status')).toBeNull();
    });

    it('`statusBar` come prop della cornice si vede; quella della pagina vince, e quando la pagina se ne va torna quella della cornice (T1.2)', async () => {
        await visita(<p id="uat-pagina">UAT</p>, { crumbs: percorso, statusBar: barraDellaCornice });
        expect(uno('.zr-main-status > #uat-barra-cornice')).not.toBeNull();

        await visita(<PaginaConLaBarra key="1" conta={{ montaggi: 0 }} cose={{ statusBar: barraDellaPagina }} />, { crumbs: percorso, statusBar: barraDellaCornice });
        expect(uno('.zr-main-status > #uat-barra-pagina')).not.toBeNull();
        expect(uno('#uat-barra-cornice')).toBeNull();

        await visita(<p key="2">UAT dopo</p>, { crumbs: percorso, statusBar: barraDellaCornice });
        expect(uno('.zr-main-status > #uat-barra-cornice')).not.toBeNull();
    });

    it.each([[null], [false]])('con %s dalla pagina non c\'è nessuna barra, nemmeno quella della cornice (T1.2)', async (niente) => {
        await visita(<PaginaConLaBarra conta={{ montaggi: 0 }} cose={{ statusBar: niente }} />, { crumbs: percorso, statusBar: barraDellaCornice });
        expect(uno('.zr-main-status')).toBeNull();
    });

    it.each<[string, Partial<CorniceDelloStaffProps>]>([
        ['senza percorso', {}],
        ['con un percorso vuoto', { crumbs: [] }],
    ])('%s la barra della pagina non si mostra e la pagina si monta una volta sola (T1.3)', async (_caso, props) => {
        const conta = { montaggi: 0 };
        await visita(<PaginaConLaBarra conta={conta} cose={{ statusBar: barraDellaPagina }} />, props);
        expect(uno('#uat-barra-pagina')).toBeNull();
        expect(uno('#uat-pagina')?.parentElement).toBe(uno('.zr-shell > main.zr-main'));
        expect(uno('#uat-pagina')?.textContent).toBe('stato 1');
        expect(conta.montaggi).toBe(1);
    });

    it('senza `statusBar` non c\'è niente di nuovo nella cornice, e le altre cose di `useCornice` qui non valgono (T1.4)', async () => {
        await visita(<p id="uat-pagina">UAT</p>, { crumbs: percorso });
        const prima = contenitore.innerHTML;
        expect(uno('.zr-main-status')).toBeNull();

        await visita(<PaginaConLaBarra conta={{ montaggi: 0 }} cose={{ nav: [{ group: 'UAT', items: [{ id: 'uat', label: 'UAT voce', icon: 'users' }] }], flush: true }} />, { crumbs: percorso });
        expect(contenitore.innerHTML.replace('stato 1', 'UAT')).toBe(prima);
    });
});
