import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import * as Componenti from './zeiras/componenti';

// Voce 5752 (lotto 0671 del design system, richiesta 635; da zr-aiboard #5748, scelta di zr-pm-ac 26/12). Con href la KanbanCard intera
// è un link: un elemento a con le stesse classi, una sola fermata del Tab, Invio e Ctrl/Cmd+clic come ogni link; nel link non sta un
// pulsante, quindi niente «⋯» e il voto solo come numero. Senza href la carta resta un article come prima. Le misure e i tasti veri li
// prova il banco del lotto in Chromium (anello del fuoco, una fermata, Ctrl+clic in una scheda nuova); qui il markup, la board e la regola.
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C = Componenti as Record<string, any>;
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const dom = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d; };
const carta = (extra: Record<string, unknown>) => ({
    title: 'Lavoro', number: 7, labels: [{ text: 'Ricerca', tone: 'blue' }], comments: 2,
    votes: { count: 3, mine: false, onToggle: () => {} }, actions: [{ label: 'Apri', onClick: () => {} }], ...extra,
});
let radice: Root | null = null;

afterEach(() => {
    if (radice) { const r = radice; act(() => { r.unmount(); }); radice = null; }
    document.body.innerHTML = '';
});

describe('lotto 0671 · KanbanCard con href, la carta intera è un link (richiesta 635)', () => {
    it('635.1 con href la carta è un solo a col suo indirizzo e le classi della carta, senza article e senza pulsanti dentro', () => {
        const d = dom(renderToStaticMarkup(createElement(C.KanbanCard, carta({ href: '/lavori/7' }))));
        const a = d.firstElementChild as HTMLElement;
        expect(a.tagName).toBe('A');
        expect(a.getAttribute('href')).toBe('/lavori/7');
        expect(a.className).toContain('zr-card');
        expect(a.className).toContain('is-link');
        expect(a.className).not.toContain('has-actions');
        expect(d.querySelector('article')).toBeNull();
        expect(a.querySelectorAll('button, a, [tabindex]')).toHaveLength(0);
        expect(a.hasAttribute('tabindex')).toBe(false);
        expect(a.textContent).toContain('Lavoro');
        expect(a.textContent).toContain('3');
    });

    it('635.2 senza href, o con href vuoto, la carta resta un article nel Tab col «⋯» e il voto come pulsante', () => {
        for (const extra of [{}, { href: '' }]) {
            const d = dom(renderToStaticMarkup(createElement(C.KanbanCard, carta(extra))));
            const art = d.firstElementChild as HTMLElement;
            expect(art.tagName).toBe('ARTICLE');
            expect(art.getAttribute('tabindex')).toBe('0');
            expect(art.hasAttribute('href')).toBe(false);
            expect(art.className).not.toContain('is-link');
            expect(art.querySelector('.zr-card-actions')).not.toBeNull();
            expect(art.querySelector('button.zr-card-vote')).not.toBeNull();
        }
    });

    it('635.3 nella KanbanBoard la carta col link è la fermata della lista: Invio e il clic restano del link', () => {
        const host = document.createElement('div');
        document.body.appendChild(host);
        radice = createRoot(host);
        const r = radice;
        act(() => { r.render(createElement(C.KanbanBoard, { header: false, lists: [
            { id: 'a', title: 'Da fare', cards: [{ id: 'c1', ...carta({ href: '#l1' }) }, { id: 'c2', ...carta({ href: '#l2' }) }] },
        ] })); });
        const link = Array.from(host.querySelectorAll<HTMLAnchorElement>('a.zr-card'));
        expect(link.map((a) => a.getAttribute('href'))).toEqual(['#l1', '#l2']);
        expect(link.map((a) => a.getAttribute('tabindex'))).toEqual(['0', '-1']);
        expect(host.querySelectorAll('a.zr-card button')).toHaveLength(0);
        const invio = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
        act(() => { link[0].dispatchEvent(invio); });
        expect(invio.defaultPrevented).toBe(false);
        let fermato: boolean | null = null;
        const ascolta = (e: Event) => { fermato = e.defaultPrevented; e.preventDefault(); };
        document.addEventListener('click', ascolta);
        act(() => { link[0].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true })); });
        document.removeEventListener('click', ascolta);
        expect(fermato).toBe(false);
        // Spazio prende la carta col link per spostarla, come le altre; a carta presa Invio la lascia e non apre il link
        const spazio = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
        act(() => { link[0].dispatchEvent(spazio); });
        expect(spazio.defaultPrevented).toBe(true);
        expect(host.querySelector('a.zr-card.is-lifted')?.getAttribute('href')).toBe('#l1');
        const lascia = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
        act(() => { (host.querySelector('a.zr-card.is-lifted') as HTMLElement).dispatchEvent(lascia); });
        expect(lascia.defaultPrevented).toBe(true);
        expect(host.querySelector('.zr-card.is-lifted')).toBeNull();
    });

    it('635.4 la regola della carta che è un link nei due CSS: il testo e i colori della carta, non quelli del link', () => {
        const regola = '.zr-card.is-link { color: inherit; text-decoration: none; } .zr-card.is-link:not([draggable="true"]) { cursor: pointer; }';
        expect(leggi('zeiras/bundle.css')).toContain(regola);
        expect(leggi('css/zeiras.css')).toContain(regola);
        expect(leggi('zeiras/index.d.ts')).toMatch(/KanbanCardProps[^\n]*href\?: string;/);
    });
});
