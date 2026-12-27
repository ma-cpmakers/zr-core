import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import * as Componenti from './zeiras/componenti';

// Voce 5771 (lotto 0672 del design system, richieste 636 e 637; da zr-aiboard #5763, sì di zr-pm-ac 26/12). Con detailsBelow la
// KanbanCard mostra etichette e contenuto del modulo sotto il titolo; la KanbanBoard passa lists[].meta alla colonna, col numero
// accanto al nome. La DealPipeline con sums="head" resta com'era: il numero lo porta la riga sotto il titolo. Le posizioni vere le
// prova il banco del lotto in Chromium (React 18 e 19, 1280 e 390 px); qui il markup.
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C = Componenti as Record<string, any>;
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const dom = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d; };
const ordine = (el: Element) => Array.from(el.querySelectorAll('.zr-card-title, .zr-card-labels, .zr-card-extra')).map((x) => x.classList[0]);
const carta = (extra: Record<string, unknown>) => ({
    title: 'Scrivere il piano', labels: [{ text: 'Urgente', tone: 'danger' }], meta: createElement('span', null, 'In corso · Anna'), ...extra,
});
let radice: Root | null = null;
const monta = (el: ReturnType<typeof createElement>) => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    radice = createRoot(host);
    const r = radice;
    act(() => { r.render(el); });
    return host;
};

afterEach(() => {
    if (radice) { const r = radice; act(() => { r.unmount(); }); radice = null; }
    document.body.innerHTML = '';
});

describe('lotto 0672 · KanbanCard detailsBelow e KanbanBoard lists[].meta (richieste 636 e 637)', () => {
    it('636.1 con detailsBelow il titolo viene prima di etichette e meta; senza, etichette e meta restano sopra il titolo', () => {
        const sotto = dom(renderToStaticMarkup(createElement(C.KanbanCard, carta({ detailsBelow: true })))).firstElementChild as Element;
        expect(ordine(sotto)).toEqual(['zr-card-title', 'zr-card-labels', 'zr-card-extra']);
        const sopra = dom(renderToStaticMarkup(createElement(C.KanbanCard, carta({})))).firstElementChild as Element;
        expect(ordine(sopra)).toEqual(['zr-card-labels', 'zr-card-extra', 'zr-card-title']);
        expect(sopra.outerHTML).not.toContain('detailsBelow');
        expect(sotto.outerHTML).not.toContain('detailsbelow');
    });

    it('636.2 con detailsBelow e href la carta resta un solo a, senza elementi interattivi dentro', () => {
        const d = dom(renderToStaticMarkup(createElement(C.KanbanCard, carta({ detailsBelow: true, href: '/lavori/1' }))));
        const a = d.firstElementChild as HTMLElement;
        expect(a.tagName).toBe('A');
        expect(d.querySelectorAll('a')).toHaveLength(1);
        expect(a.querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0);
        expect(ordine(a)).toEqual(['zr-card-title', 'zr-card-labels', 'zr-card-extra']);
    });

    it('637.1 nella KanbanBoard una lista con meta mostra la riga nella testa e il numero accanto al nome; senza meta niente riga', () => {
        const host = monta(createElement(C.KanbanBoard, { header: false, lists: [
            { id: 'a', title: 'Analista', meta: createElement('span', null, 'Agente: Analista'), cards: [{ id: 'c1', ...carta({}) }, { id: 'c2', ...carta({}) }] },
            { id: 'b', title: 'Revisore', cards: [] },
        ] }));
        const a = host.querySelector('[data-list-id="a"]') as Element;
        expect(a.querySelector('.zr-col-meta')?.textContent).toBe('Agente: Analista');
        expect(a.querySelector('.zr-count')?.textContent).toBe('2');
        expect(a.querySelector('.zr-col-meta .zr-count')).toBeNull();
        const b = host.querySelector('[data-list-id="b"]') as Element;
        expect(b.querySelector('.zr-col-meta')).toBeNull();
        expect(b.querySelector('.zr-count')?.textContent).toBe('0');
    });

    it('637.2 la DealPipeline con sums="head" non mostra il numero accanto al nome: lo porta la riga sotto il titolo', () => {
        const host = monta(createElement(C.DealPipeline, { sums: 'head' }));
        const colonne = Array.from(host.querySelectorAll('.zr-col'));
        expect(colonne.length).toBeGreaterThan(2);
        for (const col of colonne) {
            expect(col.querySelector('.zr-col-meta')).not.toBeNull();
            expect(col.querySelector('.zr-count')).toBeNull();
        }
    });

    it('637.2 la colonna con meta e senza countBeside resta come prima; con countBeside il numero torna accanto al nome', () => {
        const senza = dom(renderToStaticMarkup(createElement(C.KanbanColumn, { title: 'Fase', count: 3, meta: 'riga' })));
        expect(senza.querySelector('.zr-count')).toBeNull();
        expect(senza.innerHTML).not.toContain('countBeside');
        const con = dom(renderToStaticMarkup(createElement(C.KanbanColumn, { title: 'Fase', count: 3, meta: 'riga', countBeside: true })));
        expect(con.querySelector('.zr-count')?.textContent).toBe('3');
        expect(con.innerHTML).not.toMatch(/countbeside/i);
    });

    it('637.3 index.d.ts: detailsBelow sulla carta, countBeside sulla colonna, meta sulla lista', () => {
        const dts = leggi('zeiras/index.d.ts');
        expect(dts).toMatch(/interface KanbanCardProps[^\n]*detailsBelow\?: boolean/);
        expect(dts).toMatch(/interface KanbanColumnProps[^\n]*countBeside\?: boolean/);
        expect(dts).toMatch(/interface KanbanList \{[^\n]*meta\?: React\.ReactNode/);
        expect(dts).toMatch(/interface KanbanCardProps[^\n]*title: string;/);
    });
});
