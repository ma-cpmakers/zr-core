import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as Componenti from './zeiras/componenti';

// Voce 0705 (lotto 0705 del design system, richieste 682 e 683; da zr-superadmin, sì di zr-pm-ac 01/01). PageHeader con
// countFull: il numero intero nella testata, con le migliaia nella lingua dell'app; senza, oltre 99 «99+» come prima.
// DataTable con filterTags={false}: niente etichette dei filtri attivi né «Togli i filtri», l'imbuto resta. L'aspetto lo
// prova il banco del lotto in Chromium (it, en, es); qui markup e tipi.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C = Componenti as Record<string, any>;

let contenitore: HTMLDivElement;
let radice: Root;
beforeEach(() => { contenitore = document.createElement('div'); document.body.appendChild(contenitore); radice = createRoot(contenitore); });
afterEach(() => { act(() => radice.unmount()); contenitore.remove(); });
const numero = () => contenitore.querySelector('.zr-page-count')?.textContent ?? '';
const testata = (extra: Record<string, unknown>, lang?: string) => {
    const el = createElement(C.PageHeader, { title: 'Persone', count: 1284, ...extra });
    act(() => radice.render(lang ? createElement(C.LabelsProvider, { lang }, el) : el));
};

describe('lotto 0705 · PageHeader countFull (richiesta 682)', () => {
    it('682.1 con countFull il numero è intero, col punto delle migliaia in italiano', () => {
        testata({ countFull: true });
        expect(numero()).toContain('1.284');
        expect(numero()).not.toContain('99+');
    });
    it('682.2 in inglese la virgola delle migliaia', () => {
        testata({ countFull: true }, 'en');
        expect(numero()).toContain('1,284');
    });
    it('682.3 senza countFull oltre 99 resta «99+»', () => {
        testata({});
        expect(numero()).toContain('99+');
    });
    it('682.4 il tipo ha countFull', () => {
        expect(leggi('zeiras/index.d.ts')).toMatch(/function PageHeader\([^]*?countFull\?: boolean/);
    });
});

describe('lotto 0705 · DataTable filterTags (richiesta 683)', () => {
    const colonne = [{ key: 'stato', label: 'Stato', filter: { type: 'values' as const } }];
    const righe = [{ id: 1, stato: 'Aperta' }, { id: 2, stato: 'Chiusa' }];
    const tabella = (extra: Record<string, unknown> = {}) => act(() => radice.render(createElement(C.DataTable, {
        columns: colonne, rows: righe, label: 'Richieste', defaultFilters: { stato: { values: ['Aperta'] } }, ...extra,
    })));
    // le etichette arrivano col pezzo del filtro, a richiesta: si aspetta che ci siano
    const etichette = () => vi.waitFor(() => { act(() => {}); expect(contenitore.querySelector('.zr-table-tags')).not.toBeNull(); });
    it('683.1 col filtro attivo le etichette ci sono, come prima', async () => {
        tabella();
        await etichette();
        expect(contenitore.querySelector('.zr-table-tags')?.textContent).toContain('Aperta');
    });
    it('683.2 con filterTags={false} niente etichette né «Togli i filtri», e le righe restano filtrate', async () => {
        tabella();
        await etichette();
        tabella({ filterTags: false });
        expect(contenitore.querySelector('.zr-table-tags')).toBeNull();
        expect(contenitore.textContent).not.toContain('Chiusa');
    });
    it('683.3 il tipo ha filterTags', () => {
        expect(leggi('zeiras/index.d.ts')).toMatch(/function DataTable<[^]*?filterTags\?: boolean/);
    });
});
