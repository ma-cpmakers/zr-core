import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Field, LabelsProvider, Menu, SavedViewsMenu } from './zeiras/componenti';
import type { SavedView } from '../zeiras/index';

// v5.50.0 (lotto 0560 del design system, tag ds-1796550241-d2e8). Richiesta 420 (voce 4799, il menu «Viste salvate» del
// mockup unico del CRM): la pagina dà le viste e le funzioni, il menu chiede e non salva niente; nel Menu i gruppi con la
// loro intestazione, la riga che informa, il nome su una riga col testo intero nel title e la colonna a destra; Field
// mette l'id di chi lo usa sul controllo e sull'etichetta insieme.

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
});

const viste: SavedView[] = [
    { id: 1, name: 'Clienti di Roma', own: true, editable: true },
    { id: '2', name: 'Trattative aperte', own: true, shared: true, editable: true },
    { id: 3, name: 'Fornitori', own: false, shared: true, owner: 'Ada Rossi' },
    { id: 4, name: 'Privata di un altro', own: false, shared: false, owner: 'Bea Verdi' },
];

const pulsante = () => contenitore.querySelector<HTMLButtonElement>('.zr-svm-toggle')!;
const menu = () => document.querySelector<HTMLElement>('.zr-svm-menu');
const voci = () => [...(menu()?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])];
const voce = (testo: string) => voci().find((v) => v.textContent?.includes(testo));
const dialogo = () => document.querySelector<HTMLElement>('[role="dialog"], [role="alertdialog"]');
const campo = () => dialogo()!.querySelector<HTMLInputElement>('input')!;
const pulsanteDelDialogo = (testo: string) => [...dialogo()!.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.trim() === testo)!;
const apri = () => act(() => pulsante().click());

function scrivi(valore: string) {
    const input = campo();
    act(() => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, valore);
        input.dispatchEvent(new Event('input', { bubbles: true }));
    });
}

async function invia() {
    await act(async () => { pulsanteDelDialogo('Salva').click(); });
}

describe('richiesta 420: SavedViewsMenu (voce 4799)', () => {
    it('T1.1: «Le mie viste» e «Condivise» sono due gruppi col loro nome; le intestazioni non sono voci; la vista privata di un altro non si mostra', () => {
        act(() => radice.render(<SavedViewsMenu views={viste} />));
        apri();

        const gruppi = [...menu()!.querySelectorAll<HTMLElement>('[role="group"]')];
        const nomi = gruppi.map((g) => document.getElementById(g.getAttribute('aria-labelledby')!)?.textContent);

        expect(nomi).toEqual(['Le mie viste', 'Condivise']);
        expect(gruppi[0].querySelectorAll('[role^="menuitem"]')).toHaveLength(2);
        expect(gruppi[1].querySelectorAll('[role^="menuitem"]')).toHaveLength(1);
        expect(voci().some((v) => v.textContent === 'Le mie viste')).toBe(false);
        expect(voce('Privata di un altro')).toBeUndefined();
    });

    it('T1.2: senza viste una riga dice «Nessuna vista salvata», si raggiunge ma non si sceglie', () => {
        const scelta = vi.fn();
        act(() => radice.render(<SavedViewsMenu views={[]} onSelect={scelta} />));
        apri();

        const nota = voce('Nessuna vista salvata')!;

        expect(nota.getAttribute('aria-disabled')).toBe('true');
        expect(nota.classList.contains('is-note')).toBe(true);
        expect(nota.tagName).not.toBe('BUTTON');
        act(() => nota.click());
        expect(scelta).not.toHaveBeenCalled();
    });

    it('T1.3: il nome sta su una riga col testo intero nel title; la vista condivisa e quella di altri si leggono col loro stato', () => {
        act(() => radice.render(<SavedViewsMenu views={viste} activeId={1} />));
        apri();

        expect(voce('Clienti di Roma')!.getAttribute('title')).toBe('Clienti di Roma');
        expect(voce('Clienti di Roma')!.classList.contains('is-clip')).toBe(true);
        expect(voce('Trattative aperte')!.querySelector('.zr-menu-meta')?.textContent).toBe('condivisa');
        expect(voce('Trattative aperte')!.getAttribute('aria-label')).toBe('Trattative aperte, condivisa');
        expect(voce('Fornitori')!.getAttribute('aria-label')).toBe('Fornitori, di Ada Rossi');
        expect(voce('Clienti di Roma')!.getAttribute('aria-checked')).toBe('true');
    });

    it('T1.4: «2» e 2 sono la stessa vista; scegliere chiama onSelect con il suo id', () => {
        const scelta = vi.fn();
        act(() => radice.render(<SavedViewsMenu views={viste} activeId={2} onSelect={scelta} />));
        apri();

        expect(voce('Trattative aperte')!.getAttribute('aria-checked')).toBe('true');
        act(() => voce('Fornitori')!.click());
        expect(scelta).toHaveBeenCalledWith(3);
    });

    it('T1.5: Rinomina ed Elimina solo sulla vista attiva che la pagina dice modificabile; Condividi solo sulle mie; una funzione che manca toglie la sua voce', () => {
        const f = { onSave: vi.fn(), onRename: vi.fn(), onShare: vi.fn(), onDelete: vi.fn() };
        act(() => radice.render(<SavedViewsMenu views={viste} activeId={3} {...f} />));
        apri();
        expect(voce('Rinomina…')).toBeUndefined();
        expect(voce('Elimina…')).toBeUndefined();
        expect(voce('Salva vista con questi filtri…')).toBeDefined();
        act(() => pulsante().click());

        act(() => radice.render(<SavedViewsMenu views={viste} activeId={2} {...f} />));
        apri();
        expect(voce('Rinomina…')).toBeDefined();
        expect(voce('Non condividere più')).toBeDefined();
        act(() => voce('Non condividere più')!.click());
        expect(f.onShare).toHaveBeenCalledWith('2', false);

        act(() => radice.render(<SavedViewsMenu views={viste} activeId={1} onSave={f.onSave} />));
        apri();
        expect(voce('Rinomina…')).toBeUndefined();
        expect(voce('Condividi nel workspace')).toBeUndefined();
        expect(voce('Elimina…')).toBeUndefined();
    });

    it('T1.6: «Salva» con il nome vuoto o già usato dice perché e non chiama onSave; con un nome nuovo lo chiama senza gli spazi ai bordi', async () => {
        const salva = vi.fn();
        act(() => radice.render(<SavedViewsMenu views={viste} onSave={salva} />));
        apri();
        act(() => voce('Salva vista con questi filtri…')!.click());

        await invia();
        expect(dialogo()!.textContent).toContain('Scrivi un nome.');
        scrivi(' clienti di roma ');
        await invia();
        expect(dialogo()!.textContent).toContain('C’è già una vista con questo nome.');
        expect(salva).not.toHaveBeenCalled();

        scrivi('  Lead caldi ');
        await invia();
        expect(salva).toHaveBeenCalledWith('Lead caldi');
        expect(dialogo()).toBeNull();
    });

    it('T1.7: se la Promise di onSave è rifiutata il dialogo resta aperto con l\'errore; Annulla non lo chiude mentre aspetta', async () => {
        let rifiuta: (e: Error) => void = () => {};
        const salva = vi.fn(() => new Promise((_, r) => { rifiuta = r; }));
        act(() => radice.render(<SavedViewsMenu views={[]} onSave={salva} />));
        apri();
        act(() => voce('Salva vista con questi filtri…')!.click());
        scrivi('Nuova');
        await invia();

        act(() => pulsanteDelDialogo('Annulla').click());
        expect(dialogo()).not.toBeNull();
        await act(async () => { rifiuta(new Error('no')); });

        expect(dialogo()!.querySelector('[role="alert"]')?.textContent).toContain('Non è stato possibile salvare. Riprova.');
    });

    it('T1.8: «Rinomina…» parte dal nome attuale; «Elimina…» chiede conferma e chiama onDelete con l\'id', async () => {
        const rinomina = vi.fn();
        const elimina = vi.fn();
        function Pagina() {
            const [attiva] = useState<number>(1);
            return <SavedViewsMenu views={viste} activeId={attiva} onRename={rinomina} onDelete={elimina} />;
        }
        act(() => radice.render(<Pagina />));
        apri();
        act(() => voce('Rinomina…')!.click());
        expect(campo().value).toBe('Clienti di Roma');
        scrivi('Clienti del Lazio');
        await invia();
        expect(rinomina).toHaveBeenCalledWith(1, 'Clienti del Lazio');

        apri();
        act(() => voce('Elimina…')!.click());
        expect(dialogo()!.textContent).toContain('Eliminare la vista «Clienti di Roma»?');
        await act(async () => { pulsanteDelDialogo('Elimina').click(); });
        expect(elimina).toHaveBeenCalledWith(1);
    });

    it('T1.9: nella lingua della pagina: con LabelsProvider in inglese il pulsante dice «Saved views»', () => {
        act(() => radice.render(<LabelsProvider lang="en"><SavedViewsMenu views={[]} /></LabelsProvider>));

        expect(pulsante().textContent).toContain('Saved views');
    });
});

describe('lotto 0560: Menu e Field', () => {
    it('T2.1: un\'intestazione apre un gruppo fino al filo; le voci dopo il filo stanno fuori dal gruppo', () => {
        const ancora = document.body.appendChild(document.createElement('button'));
        act(() => radice.render(<Menu anchor={ancora} label="Prova" onClose={() => {}} items={[
            { heading: 'Gruppo' }, { label: 'Uno' }, { label: 'Due', meta: 'a destra' }, { sep: true }, { label: 'Tre' },
        ]} />));

        const gruppo = document.querySelector<HTMLElement>('.zr-menu [role="group"]')!;

        expect(gruppo.textContent).toContain('Uno');
        expect(gruppo.textContent).toContain('Due');
        expect(gruppo.textContent).not.toContain('Tre');
        expect(gruppo.querySelector('.zr-menu-meta')?.textContent).toBe('a destra');
        ancora.remove();
    });

    it('T2.2: Field con un id lo mette sul controllo e sull\'etichetta insieme', () => {
        act(() => radice.render(<Field id="nome-vista" label="Nome" />));

        expect(contenitore.querySelector('input')!.id).toBe('nome-vista');
        expect(contenitore.querySelector('label')!.getAttribute('for')).toBe('nome-vista');
    });
});
