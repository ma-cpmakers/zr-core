import { act, useEffect, useState, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { LayoutDellaCornice, useCornice, type CorniceDellaPagina, type DatiDellaCornice, type LayoutDellaCorniceProps } from './index';
import { chiediLaRicerca } from './servizi';

// Voce 5253 (richiesta di zr-project #5252): la pagina dà la barra di stato (`statusBar`) con `useCornice`, come `actions` e
// `flush`. Vale solo col percorso dato dal layout: lì la pagina sta già in `.zr-main-body` e la barra le si mette accanto senza
// spostarla; senza percorso la sposterebbe dentro un altro elemento e la pagina si monterebbe due volte, e quindi non si mostra.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const dati: DatiDellaCornice = {
    lingua: 'it',
    persona: { nome: 'Ada Lovelace', email: 'ada@example.com' },
    workspace: { nome: 'Marketing', slug: 'acme-marketing' },
    prodotti: { pm: 'attivo' },
    non_lette: 0,
};
const percorso = [{ label: 'Project', href: '/w/acme-marketing/project' }, { label: 'UAT progetto' }];
const barraDellaPagina = <p id="uat-barra-pagina">UAT 3 note · WBS 1.2</p>;
const barraDelLayout = <p id="uat-barra-layout">UAT barra del layout</p>;

/** Una pagina che conta i suoi montaggi, tiene uno stato suo e dà alla cornice ciò che riceve. */
function PaginaConLaBarra({ conta, cose }: { conta: { montaggi: number }; cose: CorniceDellaPagina }) {
    const [stato] = useState(() => `stato ${conta.montaggi + 1}`);
    useEffect(() => {
        conta.montaggi += 1;
    }, [conta]);
    useCornice(cose);

    return <p id="uat-pagina">{stato}</p>;
}

function PaginaSenzaBarra() {
    return <p id="uat-pagina-dopo">UAT pagina dopo</p>;
}

let contenitore: HTMLDivElement;
let radice: Root;

beforeAll(async () => {
    await chiediLaRicerca();
});

beforeEach(() => {
    contenitore = document.createElement('div');
    document.body.append(contenitore);
    radice = createRoot(contenitore);
    vi.spyOn(console, 'error');
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ data: [] }) }) as unknown as Response));
});

afterEach(async () => {
    await act(async () => radice.unmount());
    contenitore.remove();
    const errori = [...vi.mocked(console.error).mock.calls];
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    expect(errori).toStrictEqual([]);
});

async function visita(pagina: ReactElement, delLayout: Partial<LayoutDellaCorniceProps> = {}): Promise<void> {
    await act(async () =>
        radice.render(
            <LayoutDellaCornice cornice={dati} onLogout={() => {}} {...delLayout}>
                {pagina}
            </LayoutDellaCornice>,
        ),
    );
}

const uno = (selettore: string) => contenitore.querySelector<HTMLElement>(selettore);

describe('la barra di stato data dalla pagina (voce 5253)', () => {
    it('col percorso del layout la barra della pagina sta in .zr-main-status, accanto a .zr-main-body, e la pagina si monta una volta sola (T1.1, T1.2)', async () => {
        const conta = { montaggi: 0 };
        await visita(<PaginaConLaBarra key="1" conta={conta} cose={{ statusBar: barraDellaPagina }} />, { crumbs: percorso });

        expect(uno('.zr-shell > main.zr-main.has-status > div.zr-main-status > #uat-barra-pagina')?.textContent).toBe('UAT 3 note · WBS 1.2');
        expect(uno('#uat-pagina')?.parentElement).toBe(uno('.zr-shell > main.zr-main > div.zr-main-body'));
        expect(uno('#uat-pagina')?.textContent).toBe('stato 1');
        expect(conta.montaggi).toBe(1);
    });

    it('la barra della pagina vince su quella del layout; quando la pagina se ne va torna quella del layout (T1.3)', async () => {
        const conta = { montaggi: 0 };
        await visita(<PaginaConLaBarra key="1" conta={conta} cose={{ statusBar: barraDellaPagina }} />, { crumbs: percorso, statusBar: barraDelLayout });
        expect(uno('#uat-barra-pagina')).not.toBeNull();
        expect(uno('#uat-barra-layout')).toBeNull();

        await visita(<PaginaSenzaBarra key="2" />, { crumbs: percorso, statusBar: barraDelLayout });
        expect(uno('#uat-barra-pagina')).toBeNull();
        expect(uno('.zr-main-status > #uat-barra-layout')).not.toBeNull();
        expect(conta.montaggi).toBe(1);
    });

    it('quando la pagina se ne va la sua barra sparisce, e senza barra del layout non ne resta nessuna (T1.3)', async () => {
        const conta = { montaggi: 0 };
        await visita(<PaginaConLaBarra key="1" conta={conta} cose={{ statusBar: barraDellaPagina }} />, { crumbs: percorso });
        await visita(<PaginaSenzaBarra key="2" />, { crumbs: percorso });

        expect(uno('.zr-main-status')).toBeNull();
        expect(uno('main.zr-main.has-status')).toBeNull();
        expect(uno('#uat-pagina-dopo')?.parentElement).toBe(uno('.zr-shell > main.zr-main > div.zr-main-body'));
    });

    it('con un percorso vuoto (crumbs: []) è come senza percorso: la barra della pagina non si mostra e la pagina non si rimonta (T1.4)', async () => {
        const conta = { montaggi: 0 };
        await visita(<PaginaConLaBarra key="1" conta={conta} cose={{ statusBar: barraDellaPagina }} />, { crumbs: [] });

        expect(uno('#uat-barra-pagina')).toBeNull();
        expect(uno('#uat-pagina')?.parentElement).toBe(uno('.zr-shell > main.zr-main'));
        expect(conta.montaggi).toBe(1);
    });

    it('col percorso, null dalla pagina toglie anche la barra del layout (T1.3)', async () => {
        const conta = { montaggi: 0 };
        await visita(<PaginaConLaBarra key="1" conta={conta} cose={{ statusBar: null }} />, { crumbs: percorso, statusBar: barraDelLayout });

        expect(uno('.zr-main-status')).toBeNull();
        expect(conta.montaggi).toBe(1);
    });

    it('senza percorso dal layout la barra della pagina non si mostra e la pagina non si rimonta (T1.4)', async () => {
        const conta = { montaggi: 0 };
        await visita(<PaginaConLaBarra key="1" conta={conta} cose={{ statusBar: barraDellaPagina }} />);

        expect(uno('#uat-barra-pagina')).toBeNull();
        expect(uno('.zr-main-status')).toBeNull();
        expect(uno('#uat-pagina')?.parentElement).toBe(uno('.zr-shell > main.zr-main'));
        expect(uno('#uat-pagina')?.textContent).toBe('stato 1');
        expect(conta.montaggi).toBe(1);
    });
});
