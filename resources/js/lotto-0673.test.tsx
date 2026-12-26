import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import * as Componenti from './zeiras/componenti';

// Voce 5774 (lotto 0673 del design system, richieste 638-640; da zr-aiboard PR #69, sì di zr-pm-ac 26/12). Le carte di una colonna
// piena non si restringono; la DataTable con fillHeight riempie il contenitore con l'intestazione ferma e un solo riquadro che
// scorre; la KanbanCard compatta del mockup v78. Altezze e scorrimenti veri li prova il banco del lotto in Chromium (React 18 e 19,
// 1280 e 390 px); qui markup, CSS e tipi.
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C = Componenti as Record<string, any>;
const dom = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d; };
const compatta = (extra: Record<string, unknown> = {}) => ({
    compact: true, title: 'Preparare il contratto', status: { text: 'Aspetta te', tone: 'citrus', icon: 'clock' },
    owner: { name: 'Analista dei contratti' }, stale: { text: 'fermo da 3 g', long: true }, waiting: 'Manca: la firma del cliente', ...extra,
});
const colonne = [{ key: 'n', label: 'Nome' }, { key: 's', label: 'Stato' }];
const righe = [{ id: 1, n: 'Uno', s: 'Aperto' }, { id: 2, n: 'Due', s: 'Fermo' }];

describe('lotto 0673 · colonna piena, DataTable fillHeight, KanbanCard compatta (richieste 638-640)', () => {
    it('638.1 le carte del corpo della colonna non si restringono: la regola è nel CSS del pacchetto', () => {
        for (const f of ['zeiras/bundle.css', 'css/zeiras.css']) expect(leggi(f)).toContain('.zr-col-body > * { flex-shrink: 0; }');
    });
    it('639.1 con fillHeight il riquadro ha is-fill, e il CSS lo fa alto quanto il contenitore con un solo riquadro che scorre', () => {
        const d = dom(renderToStaticMarkup(createElement(C.DataTable, { columns: colonne, rows: righe, fillHeight: true })));
        expect(d.querySelector('.zr-table-wrap')?.classList.contains('is-fill')).toBe(true);
        const css = leggi('css/zeiras.css');
        expect(css).toContain('.zr-table-wrap.is-fill { display: flex; flex-direction: column; box-sizing: border-box; height: 100%; min-height: 0; }');
        expect(css).toContain('.zr-table-wrap.is-fill > .zr-table-scroll { flex: 1 1 auto; min-height: 0; overflow: auto; }');
    });
    it('639.1 con cardsBelow anche i due contenitori delle schede prendono l\'altezza, e la regola arriva col CSS della DataTable', () => {
        const d = dom(renderToStaticMarkup(createElement(C.DataTable, { columns: colonne, rows: righe, fillHeight: true, cardsBelow: 600 })));
        expect(d.querySelector('.zr-table-fit')?.classList.contains('is-fill')).toBe(true);
        expect(d.querySelector('.zr-table-fit-in > .zr-table-wrap.is-fill')).not.toBeNull();
        expect(leggi('css/zeiras/DataTable.css')).toContain('.zr-table-fit.is-fill, .zr-table-fit.is-fill > .zr-table-fit-in { height: 100%; min-height: 0; }');
        const senza = dom(renderToStaticMarkup(createElement(C.DataTable, { columns: colonne, rows: righe, cardsBelow: 600 })));
        expect(senza.querySelector('.zr-table-fit')?.className).toBe('zr-table-fit');
    });
    it('639.2 sotto i 720 px il riquadro con fillHeight non scorre: scorre solo il corpo', () => {
        // una nel blocco sotto i 720 px (zeiras.css), una nella sua copia per cardsBelow (il CSS della DataTable)
        const conta = (t: string) => t.split('.zr-table-wrap.is-fill { overflow: hidden; }').length - 1;
        expect(conta(leggi('css/zeiras.css'))).toBe(1);
        expect(conta(leggi('css/zeiras/DataTable.css'))).toBe(1);
        expect(conta(leggi('zeiras/bundle.css'))).toBe(2);
    });
    it('639.3 senza fillHeight il markup è quello di sempre, senza is-fill', () => {
        const senzaId = (html: string) => html.replace(/ (id|for|aria-[a-z]+)="[^"]*"/g, '');
        const a = senzaId(renderToStaticMarkup(createElement(C.DataTable, { columns: colonne, rows: righe })));
        const b = senzaId(renderToStaticMarkup(createElement(C.DataTable, { columns: colonne, rows: righe, fillHeight: false })));
        expect(a).toBe(b);
        expect(a).not.toContain('is-fill');
    });
    it('640.1 la carta compatta: titolo, poi stato e responsabile su una riga, «fermo da», l\'attesa', () => {
        const c = dom(renderToStaticMarkup(createElement(C.KanbanCard, compatta()))).firstElementChild as HTMLElement;
        expect(c.classList.contains('is-compact')).toBe(true);
        const figli = Array.from(c.children).map((x) => ['zr-card-title', 'zr-card-state', 'zr-card-stale', 'zr-card-wait'].find((k) => x.classList.contains(k)));
        expect(figli.filter(Boolean)).toEqual(['zr-card-title', 'zr-card-state', 'zr-card-stale', 'zr-card-wait']);
        const riga = c.querySelector('.zr-card-state') as HTMLElement;
        expect(riga.querySelector('.zr-label')?.textContent).toBe('Aspetta te');
        expect(riga.querySelector('.zr-card-owner')?.getAttribute('title')).toBe('Analista dei contratti');
        expect(c.querySelector('.zr-card-stale')?.classList.contains('is-long')).toBe(true);
        expect(c.querySelector('.zr-card-wait')?.textContent).toBe('Manca: la firma del cliente');
        const css = leggi('css/zeiras.css');
        expect(css).toContain('.zr-card-stale { color: var(--ink-muted); font-variant-numeric: tabular-nums; }');
        expect(css).toContain('.zr-card-owner, .zr-card-stale { font-weight: 500; }');
        expect(css).toContain('.zr-card-wait > .zr-avatar, .zr-card-wait > svg { flex: none; }');
    });
    it('640.1 «fermo da» solo se il modulo lo dà', () => {
        const c = dom(renderToStaticMarkup(createElement(C.KanbanCard, compatta({ stale: undefined }))));
        expect(c.querySelector('.zr-card-stale')).toBeNull();
        expect(c.querySelector('.zr-card-state')).not.toBeNull();
    });
    it('640.2 senza la variante la carta non cambia e le prop nuove non finiscono nel DOM', () => {
        const base = { title: 'Scrivere il piano', labels: [{ text: 'Urgente', tone: 'danger' }], assignees: ['Anna Rossi'], due: '3 gen' };
        const a = renderToStaticMarkup(createElement(C.KanbanCard, base));
        expect(renderToStaticMarkup(createElement(C.KanbanCard, { ...base, compact: false, status: undefined, owner: undefined, stale: undefined, waiting: undefined }))).toBe(a);
        expect(a).not.toMatch(/is-compact|zr-card-state|zr-card-stale|zr-card-wait/);
        expect(renderToStaticMarkup(createElement(C.KanbanCard, compatta()))).not.toMatch(/ (compact|status|owner|stale|waiting)=/);
    });
    it('640.3 con href la carta compatta è un solo a, senza elementi interattivi dentro', () => {
        const c = dom(renderToStaticMarkup(createElement(C.KanbanCard, compatta({ href: '/lavori/7' })))).firstElementChild as HTMLElement;
        expect(c.tagName).toBe('A');
        expect(c.querySelectorAll('a, button, input, select, textarea, [tabindex]').length).toBe(0);
    });
    it('638-640.4 index.d.ts dichiara le prop nuove, tutte opzionali', () => {
        const dts = leggi('zeiras/index.d.ts');
        for (const p of ['fillHeight?: boolean', 'compact?: boolean', 'status?: { text: string; tone?: Tone; icon?: IconName }', 'owner?: string | AvatarPerson', 'stale?: string | { text: string; long?: boolean }', 'waiting?: React.ReactNode']) expect(dts).toContain(p);
    });
});
