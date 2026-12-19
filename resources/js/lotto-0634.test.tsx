import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AddField, AppShell, Avatar, KanbanBoard } from './zeiras/componenti';

// v5.149.0 (voci 5306, 5313 e 5315; lotto 0634 del design system; richieste 554-556). Il banco del lotto (React 18 e 19, le
// geometrie a 390 e 1280 px) sta in ~/.local/share/zr-core/revisioni/banco-0634: qui le regole che i moduli prendono dal pacchetto.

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
});

const CSS = ['zeiras/bundle.css', 'css/bundle.css', 'css/zeiras.css'];
const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const campo = () => contenitore.querySelector('input') as HTMLInputElement;
const voci = () => [...contenitore.querySelectorAll<HTMLElement>('[role="option"]')];

const scrivi = (testo: string) =>
    act(() => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(campo(), testo);
        campo().dispatchEvent(new Event('input', { bubbles: true }));
    });

const premi = async (tasto: string) => {
    await act(async () => {
        campo().dispatchEvent(new KeyboardEvent('keydown', { key: tasto, bubbles: true, cancelable: true }));
    });
};

const PERSONE = [
    { id: 'p1', name: 'Giulia Conti' },
    { id: 'p2', name: 'Marco Però' },
];

describe('lotto 0634: AddField coi suggerimenti (richiesta 554)', () => {
    const monta = (altro: Record<string, unknown> = {}) => {
        const onSelect = vi.fn();
        const onCreate = vi.fn();
        act(() => radice.render(<AddField label="Nuovo rischio" suggestions={PERSONE} onSelect={onSelect} onCreate={onCreate} {...altro} />));
        act(() => campo().focus());
        return { onSelect, onCreate };
    };

    it('chi scrive vede subito le voci che corrispondono, senza «@», accenti e maiuscole a parte', () => {
        monta();
        scrivi('PERO');
        // deve fallire se: l'elenco si apre solo dopo «@», o «pero» non trova «Però»
        expect(voci().map((voce) => voce.textContent)).toEqual([expect.stringContaining('Marco Però'), expect.stringContaining('PERO')]);
        expect(campo().getAttribute('aria-expanded')).toBe('true');
    });

    it('Invio senza una voce evidenziata aggiunge il testo, anche uguale a un suggerimento', async () => {
        const { onSelect, onCreate } = monta();
        scrivi('Giulia Conti');
        await premi('Enter');
        // deve fallire se: Invio collega da sé una voce che la persona non ha scelto, o il testo resta nel campo, o il fuoco esce
        expect(onCreate).toHaveBeenCalledExactlyOnceWith('Giulia Conti');
        expect(onSelect).not.toHaveBeenCalled();
        expect(campo().value).toBe('');
        expect(document.activeElement).toBe(campo());
    });

    it('la voce evidenziata con la freccia, o il suo clic, collega quella', async () => {
        const { onSelect, onCreate } = monta();
        scrivi('giu');
        await premi('ArrowDown');
        await premi('Enter');
        scrivi('mar');
        await act(async () => voci()[0].click());
        // deve fallire se: Invio su una voce evidenziata aggiunge il testo, o il clic non arriva
        expect(onSelect.mock.calls.map(([voce]) => voce.id)).toEqual(['p1', 'p2']);
        expect(onCreate).not.toHaveBeenCalled();
    });

    it('coi suggerimenti, andare su «Aggiungi» o fuori chiude l\'elenco e non aggiunge', () => {
        const { onCreate } = monta();
        scrivi('giu');
        act(() => contenitore.querySelector('button')?.focus());
        // deve fallire se: l'elenco resta aperto senza il fuoco, o uscendo si aggiunge una ricerca a metà
        expect(voci()).toHaveLength(0);
        expect(campo().value).toBe('giu');
        expect(onCreate).not.toHaveBeenCalled();
    });

    it('senza suggestions resta il campo di prima: nessun ruolo, nessun elenco', () => {
        act(() => radice.render(<AddField label="Nuovo rischio" onAdd={() => {}} />));
        scrivi('giu');
        // deve fallire se: chi usa AddField com'era riceve un combobox
        expect(campo().hasAttribute('role')).toBe(false);
        expect(contenitore.querySelector('[role="listbox"], [role="status"]')).toBeNull();
        expect(contenitore.firstElementChild?.className).toBe('zr-addfield');
    });
});

describe('lotto 0634: le iniziali dell\'Avatar (richiesta 555)', () => {
    it.each([
        ['Davide Conti (PM 2)', 'DC'],
        ['Davide Conti (PM', 'DC'],
        ['Davide Conti', 'DC'],
        ['Davide Conti (PM (2) interno)', 'DC'],
    ])('«%s» dà %s', (nome, iniziali) => {
        act(() => radice.render(<Avatar name={nome} />));
        // deve fallire se: ciò che sta fra parentesi conta, o compare una parentesi
        expect(contenitore.textContent).toBe(iniziali);
    });

    it('un nome tutto fra parentesi non resta senza iniziali', () => {
        act(() => radice.render(<Avatar name="(PM 2)" />));
        expect(contenitore.textContent).not.toBe('');
    });
});

describe('lotto 0634: sotto i 720 px il percorso della KanbanBoard si legge intero (richiesta 556)', () => {
    const liste = [{ id: 'a', title: 'Da fare', cards: [] }];

    it('nessun «‹ genitore», e il clic su una voce dice il livello', () => {
        const onCrumb = vi.fn();
        act(() => radice.render(<KanbanBoard product="Board" folder="Marketing" title="Lancio di primavera" lists={liste} onCrumb={onCrumb} />));
        const nav = contenitore.querySelector('nav.zr-board-crumbs');
        // deve fallire se: «‹ genitore» c'è ancora, o una voce del percorso non porta al suo livello
        expect(nav?.querySelector('.zr-crumb-back')).toBeNull();
        const cartella = [...(nav?.querySelectorAll('a') ?? [])].find((voce) => voce.textContent === 'Marketing');
        act(() => cartella?.click());
        expect(onCrumb).toHaveBeenCalledWith('folder', expect.anything());
    });

    it('la prima voce esce solo se è il modulo scritto in alto dall\'AppShell', () => {
        const nav = [{ group: 'Moduli', products: true, items: [{ id: 'board', label: 'Board', icon: 'board' as const }] }];
        const segni = (prodotto: string | undefined, conCornice: boolean, cartella?: string) => {
            const board = <KanbanBoard product={prodotto} folder={cartella} title="Lancio" lists={liste} />;
            act(() => radice.render(conCornice ? <AppShell product="board" nav={nav}>{board}</AppShell> : board));
            const classi = contenitore.querySelector('nav.zr-board-crumbs')?.classList;
            return [classi?.contains('is-in-module'), classi?.contains('is-solo')];
        };
        // deve fallire se: «Formazione» sparisce sotto «Board», o la board mostrata da sola perde il nome del modulo
        expect(segni('Board', true)).toEqual([true, true]);
        expect(segni('Board', true, 'Marketing')).toEqual([true, false]);
        expect(segni(undefined, true)).toEqual([true, true]);
        expect(segni('Formazione', true)).toEqual([false, false]);
        expect(segni('Board', false)).toEqual([false, false]);
    });

    it.each(CSS)('%s non ha più le regole di «‹ genitore»', (file) => {
        expect(leggi(file)).not.toContain('zr-crumb-back');
    });
});
