import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, createElement, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import * as Componenti from './zeiras/componenti';

// Voce 6057 (lotto 0680 del design system, richiesta 652; da zr-aiboard, precedenza di zr-pm-ac 29/12). Il titolo della lista
// della KanbanBoard e della KanbanColumn apre la lista: un pulsante con onOpenList/onOpen, un link con headingHref, anche in
// sola lettura, col nome da openLabel; il clic su tutta la testa lo preme; il DetailPanel che si chiude riporta il fuoco lì.
// L'altezza della testa e i 44 px li misura il banco del lotto in Chromium; qui markup, tasti, fuoco e CSS.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C = Componenti as Record<string, any>;
const liste = (extra: Record<string, unknown> = {}) => [
    { id: 'testi', title: 'Testi', cards: [], ...extra },
    { id: 'grafica', title: 'Grafica', meta: createElement('span', null, 'Agente previsto: Ada ', createElement('a', { href: '#scegli', className: 'scegli' }, 'Scegli l’agente')), cards: [{ id: 'c1', title: 'Test d’ingresso' }] },
];

let contenitore: HTMLDivElement;
let radice: Root;
beforeEach(() => { contenitore = document.createElement('div'); document.body.appendChild(contenitore); radice = createRoot(contenitore); });
afterEach(() => { act(() => radice.unmount()); contenitore.remove(); });
const disegna = (el: React.ReactElement) => act(() => radice.render(el));
const titolo = (nome: string) => [...contenitore.querySelectorAll<HTMLElement>('.zr-col-open')].find((b) => b.textContent === nome)!;
const tasto = (el: HTMLElement, key: string) => { const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }); act(() => { el.dispatchEvent(e); }); return e; };

describe('lotto 0680 · il titolo della lista che la apre (richiesta 652)', () => {
    it('T1.1 con onOpenList il titolo è un pulsante dentro il titolo della lista, e il clic dà l’id', () => {
        const aperte: string[] = [];
        disegna(createElement(C.KanbanBoard, { lists: liste(), onOpenList: (id: string) => aperte.push(id) }));
        const b = titolo('Grafica');
        expect(b.tagName).toBe('BUTTON');
        expect(b.getAttribute('type')).toBe('button');
        expect(b.closest('.zr-col-title')).not.toBeNull();
        expect(b.querySelector('.zr-icon')).not.toBeNull(); // il chevron
        act(() => b.click());
        expect(aperte).toEqual(['grafica']);
    });

    it('T1.2 con headingHref il titolo è un link, e Spazio lo preme come Invio senza far scorrere la pagina', () => {
        const aperte: string[] = [];
        disegna(createElement(C.KanbanColumn, { title: 'Grafica', headingHref: '#fase-grafica', onOpen: (e: MouseEvent) => { e.preventDefault(); aperte.push('grafica'); } }));
        const a = titolo('Grafica');
        expect(a.tagName).toBe('A');
        expect(a.getAttribute('href')).toBe('#fase-grafica');
        const e = tasto(a, ' ');
        expect(e.defaultPrevented).toBe(true);
        expect(aperte).toEqual(['grafica']);
    });

    it('T1.2 con lists[].headingHref la KanbanBoard dà il link della lista', () => {
        disegna(createElement(C.KanbanBoard, { lists: liste({ headingHref: '/fasi/testi' }) }));
        expect(titolo('Testi').getAttribute('href')).toBe('/fasi/testi');
        expect(contenitore.querySelectorAll('.zr-col-open')).toHaveLength(1);
    });

    it('T1.3 anche in sola lettura il titolo apre, senza maniglia né «⋯»', () => {
        const aperte: string[] = [];
        disegna(createElement(C.KanbanBoard, { lists: liste(), readOnly: true, onOpenList: (id: string) => aperte.push(id) }));
        expect(contenitore.querySelector('.zr-col-handle, .zr-col-menu')).toBeNull();
        act(() => titolo('Testi').click());
        expect(aperte).toEqual(['testi']);
    });

    it('T1.4 il nome viene da openLabel col titolo dentro; la lista vince sulla board; senza, il titolo', () => {
        disegna(createElement(C.KanbanBoard, { lists: liste({ openLabel: 'Modifica la fase: {title}' }), openLabel: 'Vedi la fase: {title}', onOpenList: () => {} }));
        expect(titolo('Testi').getAttribute('aria-label')).toBe('Modifica la fase: Testi');
        expect(titolo('Grafica').getAttribute('aria-label')).toBe('Vedi la fase: Grafica');
        disegna(createElement(C.KanbanBoard, { lists: liste(), onOpenList: () => {} }));
        expect(titolo('Grafica').hasAttribute('aria-label')).toBe(false);
    });

    it('T1.5 il clic sul resto della testa e sulla riga meta apre; il link dentro meta fa il suo', () => {
        const aperte: string[] = [];
        disegna(createElement(C.KanbanBoard, { lists: liste(), onOpenList: (id: string) => aperte.push(id) }));
        const col = titolo('Grafica').closest('.zr-col')!;
        act(() => (col.querySelector('.zr-col-head .zr-count') as HTMLElement).click());
        act(() => (col.querySelector('.zr-col-meta') as HTMLElement).click());
        expect(aperte).toEqual(['grafica', 'grafica']);
        act(() => (col.querySelector('.scegli') as HTMLElement).click());
        act(() => (col.querySelector('.zr-col-handle') as HTMLElement).click());
        expect(aperte).toEqual(['grafica', 'grafica']);
    });

    it('T1.5 i 44 px da premere e l’anello del fuoco sono nel CSS del pacchetto, senza cambiare l’altezza della testa', () => {
        for (const f of ['zeiras/bundle.css', 'css/zeiras.css']) {
            const css = leggi(f);
            // Dal lotto 0697 (richiesta 674) i 44 px sono nel padding, compensato dal margine negativo, e l'anello sta in ::after
            // attorno al solo testo: la testa resta alta com'era.
            expect(css).toMatch(/\.zr-col-open \{[^}]*margin: calc\(-1 \* var\(--space-3\)\) 0; padding: var\(--space-3\) 0; min-width: 44px; border: 0;/);
            expect(css).toContain('.zr-col-open:focus-visible { outline: none; }');
            expect(css).toMatch(/\.zr-col-open:focus-visible::after \{ content: ''; position: absolute; inset: var\(--space-3\) 0;[^}]*outline: \d+px solid var\(--focus\);/);
        }
    });

    it('T1.6 il fuoco va sul titolo col clic, e il DetailPanel che si chiude lo riporta lì', () => {
        function Pagina() {
            const [aperta, apri] = useState<string | null>(null);
            return createElement('div', null,
                createElement(C.KanbanBoard, { lists: liste(), onOpenList: (id: string) => apri(id) }),
                aperta ? createElement(C.DetailPanel, { title: 'Fase', open: true, onClose: () => apri(null) }, createElement('button', { type: 'button' }, 'Salva')) : null);
        }
        disegna(createElement(Pagina));
        const b = titolo('Grafica');
        (document.body as HTMLElement).focus();
        act(() => b.click());
        expect(contenitore.querySelector('.zr-detail, [role="dialog"]')).not.toBeNull();
        const chiudi = contenitore.querySelector<HTMLElement>('.zr-detail [aria-label], [role="dialog"] button[aria-label]');
        act(() => chiudi!.click());
        expect(document.activeElement).toBe(titolo('Grafica'));
    });

    it('T1.2 con un modificatore il link si apre altrove e non apre anche qui; dalla testa, coi modificatori, niente', () => {
        const aperte: string[] = [];
        disegna(createElement(C.KanbanColumn, { title: 'Grafica', headingHref: '#fase', meta: 'Agente previsto: Ada', onOpen: (e: MouseEvent) => { e.preventDefault(); aperte.push('grafica'); } }));
        act(() => { titolo('Grafica').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true })); });
        act(() => { contenitore.querySelector('.zr-col-meta')!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true })); });
        expect(aperte).toEqual([]);
        act(() => (contenitore.querySelector('.zr-col-meta') as HTMLElement).click());
        expect(aperte).toEqual(['grafica']);
    });

    it('T1.5 un summary o un role="link" nella riga meta fa il suo, e la riga sta sopra l’area del titolo', () => {
        const aperte: string[] = [];
        const meta = createElement('span', null, createElement('details', null, createElement('summary', null, 'Altro')), createElement('span', { role: 'link', tabIndex: 0, className: 'rl' }, 'Agente'));
        disegna(createElement(C.KanbanColumn, { title: 'Grafica', meta, onOpen: () => aperte.push('grafica') }));
        act(() => (contenitore.querySelector('summary') as HTMLElement).click());
        act(() => (contenitore.querySelector('.rl') as HTMLElement).click());
        expect(aperte).toEqual([]);
        for (const f of ['zeiras/bundle.css', 'css/zeiras/KanbanBoard.css']) expect(leggi(f)).toContain('.zr-col-meta.is-open { position: relative; z-index: 1; }'); // con zeiras.css la regola va col CSS della KanbanColumn
    });

    it('T1.7 senza onOpenList né headingHref la testa è quella di prima: titolo di testo, niente chevron né clic', () => {
        disegna(createElement(C.KanbanBoard, { lists: liste() }));
        expect(contenitore.querySelector('.zr-col-open, .zr-col-head.is-open, .zr-col-meta.is-open')).toBeNull();
        expect(contenitore.querySelector('.zr-col-title')!.textContent).toBe('Testi');
    });

    it('i tipi: onOpenList, openLabel, lists[].headingHref e openLabel, KanbanColumn onOpen e headingHref', () => {
        const d = leggi('zeiras/index.d.ts');
        expect(d).toContain('onOpenList?: (id: string, e: React.MouseEvent<HTMLElement>) => void;');
        expect(d).toContain('onOpen?: (e: React.MouseEvent<HTMLElement>) => void;');
        expect(d.match(/headingHref\?: string;/g)).toHaveLength(2);
    });
});
