import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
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

    it('T1.2 · sotto i 720 px «Pagina n di N» al posto dei numeri; sotto 360 le sole frecce; 44 px al tocco', () => {
        const d = pager({ page: 2, pageSize: 25, total: 287 });
        expect(d.querySelector('.zr-pager-of')?.textContent).toBe('Pagina 2 di 12');
        // Dalla T1 il CSS del Pager sta in css/zeiras/Pager.css, che il modulo importa; ciò che l'ordine trattiene resta in zeiras.css.
        const css = leggi('css/zeiras.css') + leggi('css/zeiras/Pager.css');
        expect(css).toMatch(/@media \(max-width: 719px\) \{[^}]*\.zr-pager-pages \{ display: none; \}/);
        expect(css).toMatch(/\.zr-pager-of \{ display: none;/);
        expect(css).toMatch(/@media \(max-width: 359px\) \{[^}]*\.zr-pager-word \{[^}]*clip/);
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
