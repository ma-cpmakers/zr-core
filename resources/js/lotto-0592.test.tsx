import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { KanbanBoard, KanbanCard, KanbanColumn } from './zeiras/componenti';

// v5.96.0 (voce #5080; lotto 0592 del design system, ds-1797159769-776d; richieste 464-471 con le ferme 301 e 370 per la
// lavagna di zr-board, sì di zr-pm-ac 13/12). Il banco del lotto (50 prove su T1.1-T1.10, con React 18 e 19, e le
// geometrie di 24 casi contro ds-1797131157-47fb) sta in ~/.local/share/zr-core/revisioni/banco-0592: qui le regole che
// la cornice e i moduli prendono dal pacchetto.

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

describe('lotto 0592: la lavagna della Board', () => {
    it('T1.1 header={false} toglie la testata, e senza dati la testata non mostra esempi', () => {
        act(() => radice.render(<KanbanBoard header={false} lists={[{ id: 'a', title: 'Da fare', cards: [] }]} />));
        // deve fallire se: la testata resta, o porta il titolo d'esempio
        expect(contenitore.querySelector('.zr-board-head')).toBeNull();
        expect(contenitore.textContent).not.toContain('Lancio corso Leadership');
        act(() => radice.render(<KanbanBoard lists={[{ id: 'a', title: 'Da fare', cards: [] }]} />));
        expect(contenitore.textContent).not.toContain('Lancio corso Leadership');
        expect(contenitore.textContent).not.toContain('Corsi 2026');
    });

    it('T1.4 KanbanColumn readOnly: niente «⋯», niente «Aggiungi scheda»', () => {
        act(() => radice.render(<KanbanColumn title="Fatto" count={0} readOnly onAdd={() => {}} actions={[{ label: 'Rinomina', onClick: () => {} }]} />));
        // deve fallire se: con readOnly un comando resta raggiungibile col Tab
        expect(contenitore.querySelectorAll('button')).toHaveLength(0);
        expect(contenitore.querySelector('.zr-col-add')).toBeNull();
    });

    it('T1.6 la scadenza con dueStatus non si dice col solo colore: testo e icona', () => {
        act(() => radice.render(<KanbanCard title="Bozza" due="oggi" dueStatus="today" />));
        const scadenza = contenitore.querySelector('.zr-due')!;
        // deve fallire se: due stati diversi si distinguono solo per il colore
        expect(scadenza.classList.contains('is-today')).toBe(true);
        expect(scadenza.textContent).toContain('oggi');
        expect(scadenza.querySelector('svg')).not.toBeNull();
    });

    it('T1.7 T1.9 il titolo al livello chiesto (h4 se non lo dice) e il contenuto del modulo nella scheda', () => {
        act(() => radice.render(<KanbanCard title="Bozza" headingLevel={3} meta={<span className="del-modulo">3 punti</span>} />));
        // deve fallire se: col livello 3 la scheda resta h4, o il contenuto passato non si vede
        expect(contenitore.querySelector('h3.zr-card-title')?.textContent).toBe('Bozza');
        expect(contenitore.querySelector('.zr-card-extra .del-modulo')?.textContent).toBe('3 punti');
        act(() => radice.render(<KanbanCard title="Bozza" />));
        expect(contenitore.querySelector('h4.zr-card-title')).not.toBeNull();
    });
});
