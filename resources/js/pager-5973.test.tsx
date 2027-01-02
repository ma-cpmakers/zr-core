import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, createElement, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Componenti from './zeiras/componenti';

// Voce 5973, T1 (richiesta 655 del design system): il Pager, il paginatore unico sotto una lista. Le misure vere (una riga a
// 1280 px, tre righe a 390, frecce sotto 360, 44 px al tocco) le prova il banco del lotto in Chromium e uat-cornice; qui il
// markup, le soglie, i testi e le regole del CSS che le pagine caricano.
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C = Componenti as Record<string, any>;
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const dom = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d; };
const pager = (props: Record<string, unknown>, lang?: string) => {
    const el = createElement(C.Pager, { label: 'Contatti', onPage: () => {}, onPageSize: () => {}, ...props });
    return dom(renderToStaticMarkup(lang ? createElement(C.LabelsProvider, { lang }, el) : el));
};
const posizioni = (d: HTMLElement) => [...d.querySelectorAll('.zr-pager-pages > li')].map((li) => li.textContent);

describe('voce 5973 · T1 · Pager (richiesta 655)', () => {
    it('è un nome del modulo dei componenti, coi suoi testi', () => {
        expect(typeof C.Pager).toBe('function');
        expect(C.PAGER_LABELS.range).toBe('{from}–{to} di {total}');
        expect(C.PAGER_LABELS.nav).toBe('Pagine: {list}');
    });

    it('T1.1 · intervallo, al più 7 posizioni con «…» testo, selettore 25/50/100', () => {
        const d = pager({ page: 2, pageSize: 25, total: 287 });
        expect(d.querySelector('.zr-pager-range')?.textContent).toContain('26–50 di 287');
        expect(posizioni(d)).toEqual(['1', '2', '3', '…', '12']);
        const p7 = pager({ page: 6, pageSize: 25, total: 287 });
        expect(posizioni(p7)).toEqual(['1', '…', '5', '6', '7', '…', '12']);
        for (let n = 1; n <= 12; n++) expect(posizioni(pager({ page: n, pageSize: 25, total: 287 })).length).toBeLessThanOrEqual(7);
        const punti = [...p7.querySelectorAll('.zr-pager-pages > li')].filter((li) => li.textContent === '…');
        for (const li of punti) expect(li.querySelector('a, button')).toBeNull();
        expect(p7.querySelector('.zr-pager-prev')?.textContent).toContain('Precedente');
        expect(p7.querySelector('.zr-pager-next')?.textContent).toContain('Successiva');
        expect([...p7.querySelectorAll('select option')].map((o) => o.textContent)).toEqual(['25', '50', '100']);
        expect(p7.querySelector('.zr-pager-size')?.textContent).toContain('Righe per pagina');
    });

    it('T1.2 · sotto i 720 px «Pagina n di N» al posto dei numeri; sotto 640 le sole frecce, 44×44 (lotto 0712, richiesta 696); 44 px al tocco', () => {
        const d = pager({ page: 2, pageSize: 25, total: 287 });
        expect(d.querySelector('.zr-pager-of')?.textContent).toBe('Pagina 2 di 12');
        // Dalla T1 il CSS del Pager sta in css/zeiras/Pager.css, che il modulo importa; ciò che l'ordine trattiene resta in zeiras.css.
        const css = leggi('css/zeiras.css') + leggi('css/zeiras/Pager.css');
        expect(css).toMatch(/@media \(max-width: 719px\) \{[^}]*\.zr-pager-pages \{ display: none; \}/);
        expect(css).toMatch(/\.zr-pager-of \{ display: none;/);
        expect(css).toMatch(/@media \(max-width: 639px\) \{[^}]*\.zr-pager-word \{[^}]*clip/);
        expect(css).not.toMatch(/@media \(max-width: 359px\)[^{]*\{[^}]*\.zr-pager-word/);
        expect(css).toMatch(/\.zr-pager-prev, \.zr-pager-next, \.zr-pager-page \{[^}]*min-width: 44px; min-height: 44px/);
        expect(css).toMatch(/\.zr-pager[^{]*\{[^}]*min-height: 44px/);
        expect(d.querySelector('.zr-pager-prev')?.getAttribute('aria-label')).toBe('Pagina precedente');
        expect(d.querySelector('.zr-pager-next')?.getAttribute('aria-label')).toBe('Pagina successiva');
    });

    it('T1.3 · soglie: ≤ 25 niente piè; fino alla dimensione scelta solo intervallo e selettore; oltre il piè intero', () => {
        expect(renderToStaticMarkup(createElement(C.Pager, { page: 1, pageSize: 25, total: 25, label: 'Contatti' }))).toBe('');
        const d = pager({ page: 1, pageSize: 100, total: 60 });
        expect(d.querySelector('.zr-pager-range')?.textContent).toContain('1–60 di 60');
        expect(d.querySelector('select')).not.toBeNull();
        expect(d.querySelector('.zr-pager-pages, .zr-pager-prev, .zr-pager-next, .zr-pager-of')).toBeNull();
        const pieno = pager({ page: 1, pageSize: 25, total: 26 });
        expect(posizioni(pieno)).toEqual(['1', '2']);
    });

    it('T1.4 · nav col nome, link con href, aria-current, spenti con aria-disabled e non disabled, regione viva da prima', async () => {
        const d = pager({ page: 1, pageSize: 25, total: 287, href: (n: number) => `/contatti?page=${n}` });
        expect(d.firstElementChild?.tagName).toBe('NAV');
        expect(d.firstElementChild?.getAttribute('aria-label')).toBe('Pagine: Contatti');
        const correnti = d.querySelectorAll('[aria-current="page"]');
        expect(correnti).toHaveLength(1);
        expect(correnti[0].tagName).toBe('A');
        expect(correnti[0].className).toContain('is-current');
        expect(d.querySelector('.zr-pager-pages a[href="/contatti?page=2"]')).not.toBeNull();
        const prev = d.querySelector('.zr-pager-prev') as HTMLElement;
        expect(prev.getAttribute('aria-disabled')).toBe('true');
        expect(prev.hasAttribute('disabled')).toBe(false);
        expect(prev.hasAttribute('hidden')).toBe(false);
        expect(prev.hasAttribute('href')).toBe(false);
        const ultima = pager({ page: 12, pageSize: 25, total: 287 });
        const next = ultima.querySelector('.zr-pager-next') as HTMLElement;
        expect(next.tagName).toBe('BUTTON');
        expect(next.getAttribute('aria-disabled')).toBe('true');
        expect(next.hasAttribute('disabled')).toBe(false);
        expect(ultima.querySelector('[aria-current="page"]')?.tagName).toBe('BUTTON');
        expect(pager({ page: 1, pageSize: 25, total: 287, cards: true }).querySelector('.zr-pager-size')?.textContent).toContain('Elementi per pagina');
        const select = d.querySelector('select') as HTMLSelectElement;
        expect(d.querySelector(`label[for="${select.id}"]`)?.textContent).toBe('Righe per pagina');

        const host = document.createElement('div'); document.body.append(host);
        const root = createRoot(host);
        const viste: number[] = [];
        const rendi = (page: number) => createElement(C.Pager, { page, pageSize: 25, total: 287, label: 'Contatti', onPage: (n: number) => viste.push(n) });
        await act(async () => { root.render(rendi(1)); });
        const viva = host.querySelector('[aria-live="polite"]') as HTMLElement;
        expect(viva).not.toBeNull();
        expect(viva.textContent).toBe('');
        (host.querySelector('.zr-pager-prev') as HTMLElement).click();
        expect(viste).toEqual([]);
        (host.querySelector('.zr-pager-next') as HTMLElement).click();
        expect(viste).toEqual([2]);
        await act(async () => { root.render(rendi(2)); });
        expect(host.querySelector('[aria-live="polite"]')).toBe(viva);
        expect(viva.textContent).toBe('Pagina 2 di 12: da 26 a 50, 287 in tutto');
        await act(async () => { root.unmount(); });
        host.remove();
    });

    it('T1.5 · oltre 10.000: «10.000+», solo le posizioni 1-10.000, nessuna ultima pagina, «Pagina n» e avviso all\'ultima raggiungibile', () => {
        const d = pager({ page: 1, pageSize: 25, totalAtLeast: 10001 });
        expect(d.querySelector('.zr-pager-range')?.textContent).toContain('1–25 di 10.000+');
        expect(d.textContent).not.toContain('10.001');
        expect(d.querySelector('.zr-pager-range .zr-visually-hidden')?.textContent).toBe('Da 1 a 25, oltre 10.000 in tutto');
        expect(posizioni(d)).toEqual(['1', '2', '…']);
        expect(d.querySelector('.zr-pager-of')?.textContent).toBe('Pagina 1');
        const medio = pager({ page: 50, pageSize: 25, totalAtLeast: 10001 });
        expect(posizioni(medio)).toEqual(['1', '…', '49', '50', '51', '…']);
        for (const [size, ultima] of [[25, 400], [50, 200], [100, 100]]) {
            const u = pager({ page: ultima, pageSize: size, totalAtLeast: 99999 });
            expect(u.querySelector('.zr-pager-next')?.getAttribute('aria-disabled')).toBe('true');
            expect(u.querySelector('.zr-pager-cap')?.textContent).toBe('Puoi sfogliare i primi 10.000 elementi. Per trovare gli altri, usa la ricerca o i filtri.');
            expect(posizioni(u)).not.toContain(String(ultima + 1));
        }
        const chiesto: number[] = [];
        const host = document.createElement('div'); document.body.append(host);
        const root = createRoot(host);
        act(() => { root.render(createElement(C.Pager, { page: 400, pageSize: 25, totalAtLeast: 10001, label: 'X', onPage: (n: number) => chiesto.push(n) })); });
        (host.querySelector('.zr-pager-next') as HTMLElement).click();
        expect(chiesto).toEqual([]);
        act(() => { root.unmount(); }); host.remove();
        const esatto = pager({ page: 400, pageSize: 25, total: 10000 });
        expect(esatto.querySelector('.zr-pager-range')?.textContent).toContain('9.976–10.000 di 10.000');
        expect(posizioni(esatto)).toContain('400');
        expect(esatto.querySelector('.zr-pager-cap')).toBeNull();
        expect(esatto.querySelector('.zr-pager-of')?.textContent).toBe('Pagina 400 di 400');
    });

    it('T1.6 · i numeri nella lingua della pagina', () => {
        expect(pager({ page: 1, pageSize: 25, totalAtLeast: 10001 }, 'en').querySelector('.zr-pager-range')?.textContent).toContain('1–25 of 10,000+');
        expect(pager({ page: 1, pageSize: 25, totalAtLeast: 10001 }, 'es').querySelector('.zr-pager-range')?.textContent).toContain('1–25 de 10.000+');
        const en = pager({ page: 400, pageSize: 25, total: 10000 }, 'en');
        expect(en.querySelector('.zr-pager-range')?.textContent).toContain('9,976–10,000 of 10,000');
        expect(en.textContent).not.toContain('10.000');
        expect(en.firstElementChild?.getAttribute('aria-label')).toBe('Pages: Contatti');
        expect(pager({ page: 2, pageSize: 25, total: 287 }, 'es').querySelector('.zr-pager-of')?.textContent).toBe('Página 2 de 12');
    });
});

// Voce 5973, T2 (richiesta 655): la DataTable col Pager. Montata in jsdom: le pagine dal server o in memoria, l'attesa, gli errori,
// la selezione fra le pagine, la dimensione ricordata per lista nel cookie `zr_rows` (zr-pm-ac 29/12 22:54 UTC), onMore deprecato.
const colonne = [{ key: 'nome', label: 'Nome' }];
const righe = (n: number, da = 1) => Array.from({ length: n }, (_, i) => ({ id: da + i, nome: `Riga ${String(da + i).padStart(3, '0')}` }));
let smonta: (() => void) | undefined;
afterEach(() => {
    if (smonta) act(() => smonta?.());
    smonta = undefined;
    document.body.innerHTML = '';
    document.cookie = 'zr_rows=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
});
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const monta = (el: any) => {
    const d = document.createElement('div');
    document.body.append(d);
    const r = createRoot(d);
    act(() => r.render(el));
    smonta = () => r.unmount();
    return { d, ridisegna: (n: unknown) => act(() => r.render(n as never)) };
};
const tabella = (props: Record<string, unknown>) => createElement(C.DataTable, { label: 'Contatti', columns: colonne, ...props });
const nomi = (d: HTMLElement) => [...d.querySelectorAll('tbody tr')].map((tr) => tr.textContent);
const clic = (el: Element | null | undefined) => { expect(el).toBeTruthy(); act(() => (el as HTMLElement).click()); };
const numero = (d: HTMLElement, n: string) => [...d.querySelectorAll<HTMLElement>('.zr-pager-page')].find((b) => b.textContent === n);
const scegli = (sel: HTMLSelectElement, v: string) => act(() => {
    sel.value = v;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
});

describe('voce 5973 · T2 · DataTable col Pager (richiesta 655)', () => {
    it('T2.1 · in memoria 25 righe e un piè solo; dal server le righe come arrivano, senza riordinarle né tagliarle', () => {
        const { d } = monta(tabella({ rows: righe(60) }));
        expect(d.querySelectorAll('tbody tr')).toHaveLength(25);
        expect(d.querySelectorAll('.zr-pager')).toHaveLength(1);
        expect(d.querySelector('.zr-table-more')).toBeNull();
        act(() => smonta?.());
        const arrivate = righe(30).reverse();
        const s = monta(tabella({ rows: arrivate, page: 2, pageSize: 25, total: 300, onPage: () => {}, defaultSort: { key: 'nome', dir: 'asc' } }));
        expect(nomi(s.d)).toEqual(arrivate.map((r) => r.nome));
        expect(s.d.querySelector('.zr-pager-page[aria-current="page"]')?.textContent).toBe('2');
    });

    it('T2.2 · in attesa righe attenuate, aria-busy, inerti, pagina chiesta evidenziata, scheletro solo oltre 1 s', () => {
        vi.useFakeTimers();
        const { d } = monta(tabella({ rows: righe(25), page: 3, pageSize: 25, total: 100, onPage: () => {}, loading: true }));
        expect(d.querySelector('table')?.getAttribute('aria-busy')).toBe('true');
        expect(d.querySelector('tbody')?.hasAttribute('inert')).toBe(true);
        expect(d.querySelector('.zr-table-wrap')?.classList.contains('is-busy')).toBe(true);
        expect(d.querySelector('.zr-pager-page[aria-current="page"]')?.textContent).toBe('3');
        act(() => vi.advanceTimersByTime(999));
        expect(d.querySelector('.zr-table-wrap')?.classList.contains('is-slow')).toBe(false);
        act(() => vi.advanceTimersByTime(1));
        expect(d.querySelector('.zr-table-wrap')?.classList.contains('is-slow')).toBe(true);
    });

    it('T2.2 · dopo il cambio di pagina il fuoco va alla lista, senza animazione con prefers-reduced-motion; «Righe per pagina» lo tiene', () => {
        const vista = vi.fn();
        Element.prototype.scrollIntoView = vista;
        vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
        let carica: (v: boolean) => void = () => {};
        function Lista() {
            const [pagina, setPagina] = useState(1), [attesa, setAttesa] = useState(false);
            carica = setAttesa;
            return tabella({ rows: righe(25, (pagina - 1) * 25 + 1), page: pagina, pageSize: 25, total: 100, loading: attesa, onPage: (k: number) => { setPagina(k); setAttesa(true); } });
        }
        const { d } = monta(createElement(Lista));
        const due = numero(d, '2');
        due?.focus();
        clic(due);
        expect(document.activeElement).toBe(due);
        act(() => carica(false));
        expect(document.activeElement).toBe(d.querySelector('table'));
        expect(d.querySelector('table')?.getAttribute('tabindex')).toBe('-1');
        expect(vista).toHaveBeenLastCalledWith({ block: 'start', behavior: 'auto' });
        const sel = d.querySelector<HTMLSelectElement>('.zr-pager select');
        sel?.focus();
        scegli(sel as HTMLSelectElement, '50');
        expect(document.activeElement).toBe(sel);
    });

    it('T2.3 · errore al cambio di pagina: restano righe e selezione, avviso sopra il piè con Riprova; alla prima lettura niente piè e mai lo stato vuoto', () => {
        const riprova = vi.fn();
        const { d } = monta(tabella({ rows: righe(25), page: 2, pageSize: 25, total: 100, onPage: () => {}, error: true, onRetry: riprova, selectable: true, selected: [3] }));
        expect(d.querySelectorAll('tbody tr')).toHaveLength(25);
        expect(d.querySelector('.zr-bulk strong')?.textContent).toBe('Selezione: 1');
        const avviso = d.querySelector('.zr-table-error');
        expect(avviso?.textContent).toContain(C.DATATABLE_LABELS.error);
        expect(avviso && d.querySelector('.zr-pager') && avviso.compareDocumentPosition(d.querySelector('.zr-pager') as Node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        clic([...(avviso?.querySelectorAll('button') ?? [])].find((b) => b.textContent === C.DATATABLE_LABELS.retry));
        expect(riprova).toHaveBeenCalledTimes(1);
        act(() => smonta?.());
        const p = monta(tabella({ rows: [], page: 1, pageSize: 25, onPage: () => {}, error: true, onRetry: riprova }));
        expect(p.d.querySelector('.zr-table-error')?.textContent).toContain(C.DATATABLE_LABELS.errorList);
        expect(p.d.querySelector('.zr-pager')).toBeNull();
        expect(p.d.textContent).not.toContain(C.DATATABLE_LABELS.emptyTitle);
    });

    it('T2.4 · la selezione resta cambiando pagina e conta anche le righe nascoste; «Seleziona questa pagina» e «Togli la selezione»', () => {
        const { d } = monta(tabella({ rows: righe(60), selectable: true }));
        const caselle = () => [...d.querySelectorAll<HTMLInputElement>('tbody input[type="checkbox"]')];
        clic(caselle()[0]);
        clic(numero(d, '2'));
        expect(d.querySelector('.zr-bulk strong')?.textContent).toBe('Selezione: 1, di cui 1 non visibile qui');
        clic(numero(d, '1'));
        clic(caselle()[1]);
        clic(numero(d, '3'));
        expect(d.querySelector('.zr-bulk strong')?.textContent).toBe('Selezione: 2, di cui 2 non visibili qui');
        const testa = d.querySelector<HTMLInputElement>('thead input[type="checkbox"]');
        expect(testa?.getAttribute('aria-label')).toBe('Seleziona questa pagina');
        clic(testa);
        expect(d.querySelector('.zr-bulk strong')?.textContent).toBe('Selezione: 12, di cui 2 non visibili qui');
        clic([...d.querySelectorAll('.zr-bulk button')].find((b) => b.textContent === 'Togli la selezione'));
        expect(d.querySelector('.zr-bulk')).toBeNull();
    });

    it('T2.5 · la dimensione si ricorda per lista nel cookie zr_rows, con la chiave del modulo; senza chiave no', () => {
        const a = monta(tabella({ rows: righe(120), pageSizeKey: 'crm.contatti' }));
        scegli(a.d.querySelector('.zr-pager select') as HTMLSelectElement, '50');
        expect(a.d.querySelectorAll('tbody tr')).toHaveLength(50);
        act(() => smonta?.());
        expect(decodeURIComponent(document.cookie)).toContain('zr_rows=crm.contatti:50');
        const b = monta(tabella({ rows: righe(120), pageSizeKey: 'crm.aziende' }));
        expect(b.d.querySelectorAll('tbody tr')).toHaveLength(25);
        act(() => smonta?.());
        const a2 = monta(tabella({ rows: righe(120), pageSizeKey: 'crm.contatti' }));
        expect(a2.d.querySelectorAll('tbody tr')).toHaveLength(50);
        act(() => smonta?.());
        document.cookie = 'zr_rows=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        const n = monta(tabella({ rows: righe(120) }));
        scegli(n.d.querySelector('.zr-pager select') as HTMLSelectElement, '100');
        act(() => smonta?.());
        expect(document.cookie).not.toContain('zr_rows');
        expect(monta(tabella({ rows: righe(120) })).d.querySelectorAll('tbody tr')).toHaveLength(25);
    });

    it('T2.6 · onMore funziona come oggi; un solo avviso in sviluppo, nessuno in produzione', async () => {
        const avvisi = vi.spyOn(console, 'warn').mockImplementation(() => {});
        vi.stubEnv('NODE_ENV', 'production');
        vi.resetModules();
        const prod = ((await import('./zeiras/componenti')) as typeof C).DataTable;
        const altri = vi.fn();
        const { d } = monta(createElement(prod, { label: 'Contatti', columns: colonne, rows: righe(8), total: 40, onMore: altri }));
        expect(d.querySelectorAll('tbody tr')).toHaveLength(8);
        expect(d.querySelector('.zr-pager')).toBeNull();
        clic([...d.querySelectorAll('.zr-table-more button')].find((b) => b.textContent === 'Mostra altri'));
        expect(altri).toHaveBeenCalledTimes(1);
        expect(avvisi).not.toHaveBeenCalled();
        act(() => smonta?.());
        vi.stubEnv('NODE_ENV', 'development');
        vi.resetModules();
        const svil = ((await import('./zeiras/componenti')) as typeof C).DataTable;
        monta(createElement(svil, { label: 'Contatti', columns: colonne, rows: righe(8), total: 40, onMore: altri }));
        act(() => smonta?.());
        monta(createElement(svil, { label: 'Contatti', columns: colonne, rows: righe(8), total: 40, onMore: altri }));
        expect(avvisi.mock.calls.filter((c) => String(c[0]).includes('onMore'))).toHaveLength(1);
    });
});
