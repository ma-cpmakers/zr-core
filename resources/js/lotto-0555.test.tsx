import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Combobox } from './zeiras/componenti';
import type { ComboboxGroup, ComboboxOption } from '../zeiras/index';

// v5.45.0 (lotto 0555 del design system, tag ds-1796516334-0f07). Richiesta 412 (voce 4769, il filtro «Tipo» del Registro
// attività di Home): una voce da un elenco lungo, cercando senza badare a maiuscole e accenti, con le voci in gruppi; il fuoco
// resta nel campo, le frecce saltano i titoli dei gruppi, Invio sceglie, Esc chiude senza scegliere, il numero dei risultati
// in una regione aria-live, la × toglie la scelta e riporta il fuoco nel campo, i testi nella lingua della pagina.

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
    document.documentElement.removeAttribute('lang');
    vi.restoreAllMocks();
});

const voci: (ComboboxOption | ComboboxGroup)[] = [
    { label: 'Board', options: [{ value: 'b1', label: 'Scheda creata' }, { value: 'b2', label: 'Perché spostata' }] },
    { label: 'CRM', options: [{ value: 'c1', label: 'Contatto aggiunto', keywords: ['cliente'] }, { value: 'c2', label: 'Trattativa vinta' }] },
];

type Scelte = { log: [string | number | null, ComboboxOption | null][] };
function Campo({ scelte, iniziale = null }: { scelte: Scelte; iniziale?: string | null }) {
    const [v, setV] = useState<string | number | null>(iniziale);
    return <Combobox label="Tipo" options={voci} value={v} onChange={(x, o) => { scelte.log.push([x, o]); setV(x); }} />;
}

const campo = () => contenitore.querySelector<HTMLInputElement>('input[role="combobox"]')!;
const opzioni = () => [...contenitore.querySelectorAll<HTMLElement>('[role="option"]')];
const vivo = () => contenitore.querySelector('[aria-live]')?.textContent ?? '';
async function scrivi(testo: string) {
    const el = campo();
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    await act(async () => { el.focus(); setter.call(el, testo); el.dispatchEvent(new Event('input', { bubbles: true })); });
}
const tasto = (key: string) => act(async () => { campo().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); });

describe('richiesta 412: Combobox', () => {
    it('C1: la ricerca ignora maiuscole e accenti, e la regione dice quanti risultati', async () => {
        await act(async () => radice.render(<Campo scelte={{ log: [] }} />));
        await scrivi('PERCHE');
        expect(opzioni().map((o) => o.textContent)).toEqual(['Perché spostata']);
        expect(vivo()).toBe('1 risultato');
        expect(campo().getAttribute('aria-expanded')).toBe('true');
    });

    it('C2: la ricerca guarda le keywords, non il titolo del gruppo', async () => {
        await act(async () => radice.render(<Campo scelte={{ log: [] }} />));
        await scrivi('cliente');
        expect(opzioni().map((o) => o.textContent)).toEqual(['Contatto aggiunto']);
        await scrivi('board');
        expect(opzioni()).toHaveLength(0);
        expect(contenitore.querySelector('.zr-combo-empty')?.textContent).toBe('Nessun risultato per «board»');
        expect(vivo()).toBe('Nessun risultato per «board»');
    });

    it('C3: i gruppi sono role="group" col nome del titolo, le frecce li saltano e Invio sceglie', async () => {
        const scelte: Scelte = { log: [] };
        await act(async () => radice.render(<Campo scelte={scelte} />));
        expect(contenitore.querySelector('[aria-live]')).not.toBeNull();
        expect(vivo()).toBe('');
        await scrivi('a');
        expect(vivo()).toBe('4 risultati');
        expect(document.getElementById(campo().getAttribute('aria-activedescendant')!)?.textContent).toBe('Scheda creata');
        const gruppi = [...contenitore.querySelectorAll('[role="group"]')];
        expect(gruppi.map((g) => document.getElementById(g.getAttribute('aria-labelledby')!)?.textContent)).toEqual(['Board', 'CRM']);
        await tasto('ArrowDown');
        await tasto('ArrowDown');
        const attiva = document.getElementById(campo().getAttribute('aria-activedescendant')!);
        expect(attiva?.getAttribute('role')).toBe('option');
        expect(attiva?.textContent).toBe('Contatto aggiunto');
        await tasto('Enter');
        expect(scelte.log.map(([v]) => v)).toEqual(['c1']);
        expect(campo().value).toBe('Contatto aggiunto');
        expect(opzioni()).toHaveLength(0);
    });

    it('C4: Esc a metà ricerca non sceglie, non arriva al dialogo intorno e il campo torna alla voce scelta', async () => {
        const scelte: Scelte = { log: [] };
        await act(async () => radice.render(<Campo scelte={scelte} iniziale="b1" />));
        expect(campo().value).toBe('Scheda creata');
        const fuori = vi.fn();
        document.body.addEventListener('keydown', fuori); // sopra la radice di React, come un Dialog intorno
        await scrivi('tratt');
        await tasto('Escape');
        document.body.removeEventListener('keydown', fuori);
        expect(fuori).not.toHaveBeenCalled();
        expect(scelte.log).toEqual([]);
        expect(campo().value).toBe('Scheda creata');
        expect(opzioni()).toHaveLength(0);
    });

    it('C5: «Togli la scelta» chiama onChange(null, null) e riporta il fuoco nel campo', async () => {
        const scelte: Scelte = { log: [] };
        await act(async () => radice.render(<Campo scelte={scelte} iniziale="c2" />));
        const x = contenitore.querySelector<HTMLButtonElement>('button[aria-label="Togli la scelta"]');
        expect(x).not.toBeNull();
        await act(async () => x!.click());
        expect(scelte.log).toEqual([[null, null]]);
        expect(document.activeElement).toBe(campo());
        expect(campo().value).toBe('');
    });

    it('C6: i testi nella lingua della pagina (es)', async () => {
        document.documentElement.setAttribute('lang', 'es');
        await act(async () => radice.render(<Campo scelte={{ log: [] }} />));
        expect(campo().placeholder).toBe('Busca o elige');
        await scrivi('zz');
        expect(vivo()).toBe('Ningún resultado para «zz»');
    });
});
