// La cornice in due dati (#5405): il nome del modulo, il percorso e il fuoco non cambiano quando arriva `dopo`.

import { act, useEffect, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LayoutDellaCornice, useCornice, type DatiDellaCornice, type DatiDopo, type DatiSubito, type GruppoDiVoci, type LayoutDellaCorniceProps } from './index';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const subito: DatiSubito = { lingua: 'it', persona: { nome: 'Ada Lovelace', email: 'ada@example.com' }, workspace: { nome: 'Marketing', slug: 'acme-marketing' }, sessione_il: '2026-12-20T08:00:00.000000Z' };
const aziende: DatiDellaCornice['aziende'] = [{ id: 'uat-az', nome: 'Acme', workspace: [{ id: 'uat-ws', nome: 'Marketing', slug: 'acme-marketing' }] }] as DatiDellaCornice['aziende'];
const dopo: DatiDopo = { ...subito, prodotti: { pm: 'attivo', crm: 'attivo' }, aziende, non_lette: 7, aggiornati_il: '2026-12-20T08:00:03.000000Z', sessione_il: '2026-12-20T08:00:03.000000Z' };
const voci: GruppoDiVoci[] = [{ group: 'UAT gruppo', items: [{ id: 'uat-a', label: 'UAT A', icon: 'board', href: '/uat-a' }] }];

let contenitore: HTMLDivElement;
let radice: Root;
const conta = { montaggi: 0 };

function Pagina() {
    useEffect(() => {
        conta.montaggi += 1;
    }, []);
    useCornice({ nav: voci, active: 'uat-a' });

    return <><h1>Q4 launch</h1><input id="uat-campo" /></>;
}

beforeEach(() => {
    conta.montaggi = 0;
    contenitore = document.createElement('div');
    document.body.append(contenitore);
    radice = createRoot(contenitore);
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{"data":[]}')));
});
afterEach(async () => {
    await act(async () => radice.unmount());
    contenitore.remove();
    vi.unstubAllGlobals();
});

const mostra = (props: Partial<LayoutDellaCorniceProps>): Promise<void> => act(async () => radice.render(<LayoutDellaCornice onLogout={() => {}} {...props}><Pagina /></LayoutDellaCornice> as ReactElement));

const crumbs = [{ label: 'Board', href: '/' }, { label: 'Q4 launch' }];
const testata = () => {
    const percorso = contenitore.querySelector('.zr-crumbbar nav');

    return { nome: contenitore.querySelector('.zr-top-product')?.textContent, menu: contenitore.querySelector('.zr-product-switch .zr-product-name')?.textContent, percorso: percorso?.textContent, senzaRadice: percorso?.classList.contains('is-in-module') };
};
const fuocabili = () => [...contenitore.querySelectorAll<HTMLElement>('a[href],button,input,[tabindex="0"]')];

describe('la cornice in due dati, prima e dopo l\'arrivo di `dopo` (voce 5405)', () => {
    it.each<[string, string, boolean]>([['pm', 'Board', true], ['home', 'Home', false]])('con `product: %s` il nome del modulo è nella testata e nella barra dal primo disegno, e il percorso è già quello di dopo (T1.1)', async (product, nome, senzaRadice) => {
        await mostra({ product, crumbs, subito });
        const prima = testata();
        expect(prima).toStrictEqual({ nome, menu: nome, percorso: 'BoardQ4 launch', senzaRadice });
        expect(contenitore.querySelectorAll('.zr-nav-soon')).toHaveLength(0);

        await mostra({ product, crumbs, subito, dopo });
        expect(testata()).toStrictEqual(prima);
    });

    it('in «Home › Azienda» le classi che fino a 720 px tolgono la prima voce del percorso ci sono dal primo disegno: il fuoco non resta su un link che poi sparisce (misura di zr-home, T1.2)', async () => {
        const classi = () => [contenitore.querySelector('.zr-crumbbar nav')?.classList.contains('is-in-module'), contenitore.querySelector('main')?.classList.contains('is-crumb-solo')];
        const azienda = { product: 'home', crumbs: [{ label: 'Home', href: '/' }, { label: 'Azienda' }], subito };
        await mostra(azienda);
        expect(classi()).toStrictEqual([true, true]);
        await mostra({ ...azienda, dopo });
        expect(classi()).toStrictEqual([true, true]);
    });

    it('quando il backoffice non risponde (`non_letti`) il nome del modulo e il percorso restano', async () => {
        await mostra({ product: 'pm', crumbs, subito });
        const prima = testata();
        await mostra({ product: 'pm', crumbs, subito, dopo: { ...subito, non_letti: true, aggiornati_il: dopo.aggiornati_il, sessione_il: dopo.sessione_il } });
        expect([testata(), conta.montaggi]).toStrictEqual([prima, 1]);
    });

    it.each(['home', 'pm'])('all\'ospite con `product: %s` la testata è quella di dopo già in attesa, senza la Dashboard, e se il backoffice non risponde resta (revisione, R1)', async (product) => {
        const ospite = { ...subito, ospite: true } as const;
        await mostra({ product, crumbs, subito: ospite });
        const prima = testata();
        expect(prima.nome).toBe(product === 'pm' ? 'Board' : undefined);
        expect(contenitore.textContent).not.toMatch(/Dashboard|Home/);

        await mostra({ product, crumbs, subito: ospite, dopo: { ...dopo, ospite: true } });
        expect([testata().nome, testata().percorso, testata().senzaRadice]).toStrictEqual([prima.nome, prima.percorso, prima.senzaRadice]);
        await mostra({ product, crumbs, subito: ospite, dopo: { ...ospite, non_letti: true, aggiornati_il: dopo.aggiornati_il } });
        expect(testata().nome).toBe(prima.nome);
    });

    it('un `dopo` che non dice più ospite vale su `subito`', async () => {
        await mostra({ product: 'home', crumbs, subito: { ...subito, ospite: true }, dopo });
        expect(testata().nome).toBe('Home');
    });

    it('chi deve accettare i documenti vede il nome del modulo finché `dopo` non lo dice, poi no (revisione, R2)', async () => {
        await mostra({ product: 'pm', crumbs, subito });
        expect(testata().nome).toBe('Board');
        await mostra({ product: 'pm', crumbs, subito, dopo: { ...subito, accettazione_richiesta: true, aggiornati_il: dopo.aggiornati_il } });
        expect(testata().nome).toBeUndefined();
        expect(contenitore.textContent).toContain('Dashboard');
    });

    it('in attesa il menu Moduli, aperto, ha la Dashboard e il modulo aperto, senza «Presto»; quando `dopo` arriva resta aperto con gli altri moduli', async () => {
        await mostra({ product: 'pm', crumbs, subito });
        await act(async () => contenitore.querySelector<HTMLElement>('.zr-product-switch')?.click());
        const moduli = () => [...contenitore.querySelectorAll('.zr-nav-label')].map((voce) => voce.textContent);
        expect(moduli()).toEqual(expect.arrayContaining(['Dashboard', 'Board']));
        expect(moduli()).not.toContain('CRM');
        expect(contenitore.querySelector('.zr-nav-soon')).toBeNull();

        await mostra({ product: 'pm', crumbs, subito, dopo });
        expect(moduli()).toEqual(expect.arrayContaining(['Dashboard', 'Board', 'CRM']));
    });

    it.each(['pm', 'home', undefined])('con `product: %s` ogni controllo, della cornice e della pagina, tiene il fuoco quando `dopo` arriva, e la pagina col testo scritto si monta una volta sola (T1.2, T1.3, T1.4)', async (product) => {
        await mostra({ product, crumbs, subito });
        const quanti = fuocabili().length;
        expect(quanti).toBeGreaterThan(6);

        for (let quale = 0; quale < quanti; quale++) {
            await act(async () => radice.unmount());
            radice = createRoot(contenitore);
            conta.montaggi = 0;
            await mostra({ product, crumbs, subito });
            contenitore.querySelector<HTMLInputElement>('#uat-campo')!.value = 'UAT scritto';
            const controllo = fuocabili()[quale]!;
            await act(async () => controllo.focus());
            await mostra({ product, crumbs, subito, dopo });

            expect([controllo.outerHTML.slice(0, 80), document.activeElement === controllo, contenitore.querySelector<HTMLInputElement>('#uat-campo')?.value, conta.montaggi]).toStrictEqual([controllo.outerHTML.slice(0, 80), true, 'UAT scritto', 1]);
        }
    });

    it('anche senza percorso la pagina si monta una volta sola (T1.4)', async () => {
        await mostra({ product: 'pm', subito });
        await mostra({ product: 'pm', subito, dopo });
        expect(conta.montaggi).toBe(1);
    });
});
