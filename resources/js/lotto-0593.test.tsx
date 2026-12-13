import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Dialog, KanbanBoard, Toast } from './zeiras/componenti';

// v5.97.0 (voce #5083; lotto 0593 del design system, ds-1797167589-ef34; richieste 472-475). Il banco del lotto (122 prove
// con React 18 e 19, le geometrie a 390 px di Board, CRM e Project) sta in ~/.local/share/zr-core/revisioni/banco-0593:
// qui le regole che la cornice e i moduli prendono dal pacchetto.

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

describe('lotto 0593: percorso della lavagna, Toast muto, Dialog con descrizione ricca', () => {
    it('T1.1 (474) il percorso interno della KanbanBoard ha la classe che lo tiene su una riga e il nome intero nel title', () => {
        act(() => radice.render(<KanbanBoard product="Board" folder="Marketing" title="Lancio di primavera" lists={[{ id: 'a', title: 'Da fare', cards: [] }]} />));
        const nav = contenitore.querySelector('nav.zr-crumbs');
        // deve fallire se: il percorso non prende la regola di .zr-board-crumbs, o una voce perde il nome intero
        expect(nav?.classList.contains('zr-board-crumbs')).toBe(true);
        const voci = [...(nav?.querySelectorAll('a, [aria-current]') ?? [])];
        expect(voci.map((v) => v.getAttribute('title'))).toEqual(['Board', 'Marketing', 'Lancio di primavera']);
        expect(nav?.querySelectorAll('a .zr-crumb-text')).toHaveLength(2);
    });

    it('T1.6 (472) Toast announce={false} si vede e non si annuncia; senza la prop si annuncia come prima', () => {
        act(() => radice.render(<><Toast announce={false}>Salvata</Toast><Toast>Eliminata</Toast></>));
        const [muto, vivo] = [...contenitore.querySelectorAll('.zr-toast')];
        // deve fallire se: col announce={false} il nodo resta status, o senza la prop non lo è più
        expect(muto?.textContent).toContain('Salvata');
        expect(muto?.getAttribute('role')).toBeNull();
        expect(muto?.closest('[aria-live]')).toBeNull();
        expect(vivo?.getAttribute('role')).toBe('status');
    });

    it('T1.7 (473) Dialog: una description con un nodo React è la descrizione del dialogo', () => {
        act(() => radice.render(<Dialog open title="Elimina la lavagna" description={<>Eliminare <strong>Lancio</strong>?</>} />));
        const dialogo = document.querySelector('[role="dialog"]');
        const id = dialogo?.getAttribute('aria-describedby');
        // deve fallire se: aria-describedby manca, o punta a un elemento senza il testo del nodo
        expect(id).toBeTruthy();
        const descrizione = document.getElementById(id ?? '');
        expect(descrizione?.textContent).toBe('Eliminare Lancio?');
        expect(descrizione?.querySelector('strong')?.textContent).toBe('Lancio');
    });

    it('T1.8 i due casi che rigenerano i moduli dal bundle hanno un tempo esplicito, più largo dei 5 s di vitest', () => {
        const sorgente = readFileSync(resolve(__dirname, 'zeiras/componenti.test.ts'), 'utf8');
        const tempo = Number(/const RIGENERA_MS = ([\d_]+);/.exec(sorgente)?.[1]?.replaceAll('_', ''));
        // deve fallire se: un caso che rigenera resta col tempo predefinito di vitest
        expect(tempo).toBeGreaterThan(5_000);
        for (const nome of ['rigenerati in memoria dal bundle', 'con un carattere cambiato nel bundle']) {
            const dopo = sorgente.slice(sorgente.indexOf(nome));
            expect(dopo.slice(0, dopo.indexOf('\n    it(')), nome).toMatch(/\}, RIGENERA_MS\);\s*$/);
        }
    });
});
