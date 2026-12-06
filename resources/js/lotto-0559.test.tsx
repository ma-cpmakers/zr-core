import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import inglese from '../lingue/en.json';
import spagnolo from '../lingue/es.json';
import { ColumnsMenu, DataTable, LabelsProvider } from './zeiras/componenti';
import type { Column } from '../zeiras/index';

// v5.49.0 (lotto 0559 del design system, tag ds-1796542560-585f). Richiesta 421 (voce 4800, il pulsante «Colonne» del mockup
// unico del CRM): la pagina tiene lo stato (visibleColumns, le chiavi nell'ordine), ColumnsMenu chiede con onChange e non
// salva niente; una colonna obbligatoria non si nasconde; caselle e «Sposta su»/«Sposta giù» con l'annuncio; Esc rende il
// fuoco a «Colonne»; inglese e spagnolo dal file della lingua della cornice (chiave DataTable).

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;

beforeEach(() => {
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
    vi.restoreAllMocks();
    localStorage.clear();
});

type Riga = { id: number; nome: string; email: string; citta: string };
const colonne: Column<Riga>[] = [
    { key: 'nome', label: 'Nome', required: true },
    { key: 'email', label: 'Email' },
    { key: 'citta', label: 'Città' },
];
const righe: Riga[] = [{ id: 1, nome: 'Ada', email: 'ada@example.com', citta: 'Roma' }];

function Pagina({ log, iniziali, ridà = true }: { log: string[][]; iniziali?: string[]; ridà?: boolean }) {
    const [vis, setVis] = useState<string[] | undefined>(iniziali);
    return (
        <div>
            <ColumnsMenu columns={colonne} visibleColumns={vis} onChange={(k) => { log.push(k); if (ridà) setVis(k); }} />
            <DataTable columns={colonne} rows={righe} visibleColumns={vis} />
        </div>
    );
}

const pulsante = () => contenitore.querySelector<HTMLButtonElement>('.zr-colmenu-toggle')!;
const pannello = () => contenitore.querySelector<HTMLElement>('.zr-colmenu-pop')!;
const casella = (chiave: string) => contenitore.querySelector<HTMLInputElement>(`[data-col="${chiave}"] input`)!;
const sposta = (chiave: string, verso: 'up' | 'down') => contenitore.querySelector<HTMLButtonElement>(`[data-col="${chiave}"] [data-move="${verso}"]`)!;
const intestazioni = () => [...contenitore.querySelectorAll('.zr-table th')].map((th) => th.textContent?.trim()).filter(Boolean);
const vivo = () => pannello().querySelector('[aria-live]')?.textContent ?? '';
const apri = () => act(() => pulsante().click());

describe('richiesta 421: ColumnsMenu e visibleColumns della DataTable (voce 4800)', () => {
    it('T1.1: una colonna obbligatoria è spuntata e spenta, si sente «Nome, obbligatoria», e si vede anche se la pagina la omette', () => {
        const log: string[][] = [];
        act(() => radice.render(<Pagina log={log} iniziali={['citta']} />));
        apri();
        expect(pannello().hidden).toBe(false);
        expect(casella('nome').checked).toBe(true);
        expect(casella('nome').getAttribute('aria-disabled')).toBe('true');
        // aria-disabled e non disabled: la casella resta nel giro del Tab (R3 della revisione).
        expect(casella('nome').hasAttribute('disabled')).toBe(false);
        expect(casella('nome').getAttribute('aria-label')).toBe('Nome, obbligatoria');
        expect(intestazioni()).toStrictEqual(['Nome', 'Città']);
        act(() => casella('nome').click());
        // Il clic sulla casella obbligatoria non chiede niente alla pagina (R1 della revisione: la DataTable la rimetterebbe da sé).
        expect(log).toStrictEqual([]);
        expect(intestazioni()).toContain('Nome');
    });

    it('T1.2: anche «Sposta» non cambia l\'ordine finché la pagina non ridà le chiavi (R2 della revisione)', () => {
        const log: string[][] = [];
        act(() => radice.render(<Pagina log={log} ridà={false} />));
        apri();
        act(() => sposta('email', 'down').click());
        expect(log).toStrictEqual([['nome', 'citta', 'email']]);
        expect(intestazioni()).toStrictEqual(['Nome', 'Email', 'Città']);
        expect([...pannello().querySelectorAll('[data-col]')].map((li) => li.getAttribute('data-col'))).toStrictEqual(['nome', 'email', 'citta']);
        expect(vivo()).toBe('');
    });

    it('T1.2: lo stato lo tiene la pagina: onChange dà le chiavi nuove, niente cambia finché la pagina non le ridà, niente si salva', () => {
        const log: string[][] = [];
        const salva = vi.spyOn(Storage.prototype, 'setItem');
        act(() => radice.render(<Pagina log={log} ridà={false} />));
        apri();
        act(() => casella('email').click());
        expect(log).toStrictEqual([['nome', 'citta']]);
        expect(intestazioni()).toStrictEqual(['Nome', 'Email', 'Città']);
        expect(casella('email').checked).toBe(true);
        expect(salva).not.toHaveBeenCalled();
        expect(document.cookie).toBe('');
    });

    it('T1.2: la DataTable mostra le colonne date nell\'ordine dato', () => {
        act(() => radice.render(<Pagina log={[]} iniziali={['citta', 'nome', 'email']} />));
        expect(intestazioni()).toStrictEqual(['Città', 'Nome', 'Email']);
    });

    it('T1.3: «Sposta giù» cambia l\'ordine con l\'annuncio, e Esc chiude e rende il fuoco a «Colonne»', () => {
        const log: string[][] = [];
        act(() => radice.render(<Pagina log={log} />));
        apri();
        act(() => sposta('email', 'down').click());
        expect(log).toStrictEqual([['nome', 'citta', 'email']]);
        expect(intestazioni()).toStrictEqual(['Nome', 'Città', 'Email']);
        expect(vivo()).toBe('Email: posizione 3 di 3');
        // In fondo il fuoco passa a «Sposta su» della stessa colonna (R3 della revisione).
        expect(document.activeElement).toBe(sposta('email', 'up'));
        expect(sposta('nome', 'up').getAttribute('aria-disabled')).toBe('true');
        expect(sposta('nome', 'up').hasAttribute('disabled')).toBe(false);
        casella('email').focus();
        act(() => { casella('email').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
        expect(pannello().hidden).toBe(true);
        expect(document.activeElement).toBe(pulsante());
    });

    it.each([
        ['en', inglese.DataTable, 'Columns', 'Name, required', 'Move down: Email', 'Email: position 3 of 3'],
        ['es', spagnolo.DataTable, 'Columnas', 'Name, obligatoria', 'Bajar: Email', 'Email: posición 3 de 3'],
    ])('T1.3: i testi in %s dal file della lingua', (_l, testi, colonneTesto, obbligatoria, giu, annuncio) => {
        const tradotte = colonne.map((c) => (c.key === 'nome' ? { ...c, label: 'Name' } : c));
        function Tradotta() {
            const [vis, setVis] = useState<string[] | undefined>();
            return <LabelsProvider texts={{ DataTable: testi }}><ColumnsMenu columns={tradotte} visibleColumns={vis} onChange={setVis} /></LabelsProvider>;
        }
        act(() => radice.render(<Tradotta />));
        expect(pulsante().textContent).toBe(colonneTesto);
        apri();
        expect(casella('nome').getAttribute('aria-label')).toBe(obbligatoria);
        expect(sposta('email', 'down').getAttribute('aria-label')).toBe(giu);
        act(() => sposta('email', 'down').click());
        expect(vivo()).toBe(annuncio);
    });

    it('T1.4: senza visibleColumns la DataTable è quella di prima: tutte le colonne, nell\'ordine di columns', () => {
        act(() => radice.render(<DataTable columns={colonne} rows={righe} />));
        expect(intestazioni()).toStrictEqual(['Nome', 'Email', 'Città']);
        expect(contenitore.querySelector('.zr-colmenu')).toBeNull();
    });
});
