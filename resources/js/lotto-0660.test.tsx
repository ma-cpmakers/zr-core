import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, type ReactElement, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { registro } from './registro';
import { Icon, KANBAN_TEXTS, KanbanBoard, KanbanColumn, LabelsProvider } from './zeiras/componenti';

// Voce 5588 (lotto 0660 del design system, richiesta 616): la lista senza schede dice cosa ci andrà se il modulo lo scrive
// (`empty`), la fila delle liste che scorre di lato si raggiunge dal Tab, e AI Board ha un'icona sua nel menu Moduli.
// Le misure vere a 390 e 1280 px, con axe, le prova la pagina di prova (scatti in ~/.local/zr-core-scatti/0660).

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

const monta = (cosa: ReactNode) => act(() => radice.render(cosa));
const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const vuoti = () => [...contenitore.querySelectorAll('.zr-col-body > .zr-list-empty')].map((p) => p.textContent);
const fila = () => contenitore.querySelector<HTMLElement>('.zr-lanes')!;

/** Il tracciato dell'icona del design system con quel nome: è ciò che distingue un'icona dall'altra. */
function tracciatoDi(nome: string): string {
    const svg = (Icon as (p: { name: string }) => ReactElement<{ children: ReactElement<{ d: string }> }>)({ name: nome });
    return svg.props.children.props.d;
}

describe('lotto 0660: la lista vuota dice cosa ci andrà (T1.1)', () => {
    it('KanbanColumn senza schede mostra `empty` nel corpo, con le schede no, e senza `empty` niente', () => {
        monta(<KanbanColumn title="Da fare" empty="Trascina qui le schede da fare" />);
        expect(vuoti()).toStrictEqual(['Trascina qui le schede da fare']);
        monta(<KanbanColumn title="Da fare" empty="Trascina qui le schede da fare"><div className="zr-card">Ada</div></KanbanColumn>);
        expect(vuoti()).toStrictEqual([]);
        monta(<KanbanColumn title="Da fare" />);
        expect(vuoti()).toStrictEqual([]);
        expect(contenitore.querySelector('.zr-col')?.hasAttribute('empty')).toBe(false);
    });

    it('KanbanBoard passa `empty` di ogni lista: solo la lista vuota che lo scrive lo mostra', () => {
        monta(<KanbanBoard title="Lancio" lists={[
            { id: 'a', title: 'Da fare', cards: [], empty: 'Nessuna scheda da fare' },
            { id: 'b', title: 'In corso', cards: [{ id: '1', title: 'Ada' }], empty: 'Nessuna scheda in corso' },
            { id: 'c', title: 'Fatto', cards: [] },
        ]} />);
        expect(vuoti()).toStrictEqual(['Nessuna scheda da fare']);
    });

    it('il CSS porta lo stile del testo della lista vuota nei suoi due file', () => {
        for (const file of ['zeiras/bundle.css', 'css/zeiras/KanbanBoard.css']) {
            expect(leggi(file)).toMatch(/\.zr-list-empty \{ margin: 0; padding: var\(--space-3\) var\(--space-2\); font-size: [^;]+; line-height: [^;]+; color: var\(--ink-muted\); text-align: center; \}/);
        }
    });
    it('un figlio `false` non è una scheda: la lista resta vuota e lo dice (R5 della revisione)', () => {
        const mostra = false as boolean;
        monta(<KanbanColumn title="Da fare" empty="Nessuna scheda">{mostra && <div className="zr-card">Ada</div>}{null}</KanbanColumn>);
        expect(vuoti()).toStrictEqual(['Nessuna scheda']);
    });

    it('anche il contatore non conta i figli `false` e `null`: con un limite dice 0/3 (seconda lettura, R5)', () => {
        const mostra = false as boolean;
        monta(<KanbanColumn title="Da fare" limit={3} empty="Nessuna scheda">{mostra && <div className="zr-card">Ada</div>}{null}</KanbanColumn>);
        expect(document.querySelector('.zr-count')?.textContent).toBe('0/3');
    });

    it('la fase vuota della DealPipeline resta com\'era: una regola sola per .zr-col-empty, senza margine sopra (R3 della revisione)', () => {
        for (const file of ['zeiras/bundle.css', 'css/zeiras/KanbanBoard.css']) {
            const regole = leggi(file).match(/^\.zr-col-empty \{[^}]*\}/gm) ?? [];
            expect(regole).toHaveLength(1);
            expect(regole[0]).toContain('padding: 0 var(--space-2);');
        }
    });

    it('KANBAN_TEXTS ha il nome della fila delle liste, come dice index.d.ts (R4 della revisione)', () => {
        expect(KANBAN_TEXTS.lanes).toBe('Liste della board');
    });
});

describe('lotto 0660: la fila delle liste si raggiunge dal Tab (T1.2)', () => {
    const liste = [{ id: 'a', title: 'Da fare', cards: [] }];

    it('la fila è una regione nel giro del Tab, col nome nella lingua della pagina', () => {
        const attesi = { it: 'Liste della board', en: 'Board lists', es: 'Listas del tablero' } as const;
        for (const [lingua, nome] of Object.entries(attesi)) {
            monta(<LabelsProvider key={lingua} lang={lingua}><KanbanBoard title="Lancio" lists={liste} /></LabelsProvider>);
            expect(fila().tabIndex).toBe(0);
            expect(fila().getAttribute('role')).toBe('region');
            expect(fila().getAttribute('aria-label')).toBe(nome);
        }
    });

    it('il fuoco sulla fila si vede', () => {
        expect(leggi('zeiras/bundle.css')).toContain('.zr-lanes:focus-visible { outline: 2px solid var(--focus); outline-offset: -2px; }');
    });
});

describe('lotto 0660: AI Board ha un\'icona sua (T1.3, T1.4)', () => {
    it('l\'icona bot ha un tracciato, diverso da sparkle', () => {
        expect(tracciatoDi('bot')).toMatch(/^M/);
        expect(tracciatoDi('bot')).not.toBe(tracciatoDi('sparkle'));
    });

    it('nel registro AI Board è bot, e Content resta sparkle', () => {
        const icona = (id: string) => registro.find((voce) => voce.id === id)?.icona;
        expect(icona('aiboard')).toBe('bot');
        expect(icona('content')).toBe('sparkle');
    });
});

describe('lotto 0660: al tocco la «×» delle etichette è 44×44 e le file dei filtri attivi non si coprono (richiesta 617)', () => {
    it('la «×» della Label al tocco è alta 44 px, nei due CSS della cornice', () => {
        for (const file of ['zeiras/bundle.css', 'css/zeiras.css']) {
            expect(leggi(file)).toContain('.zr-label-x::after { right: -2px; width: 44px; height: 44px; }');
        }
    });

    it('al tocco le file dei filtri attivi stanno a 44 px; col mouse resta lo spazio di prima', () => {
        for (const file of ['zeiras/bundle.css', 'css/zeiras.css']) {
            const css = leggi(file);
            expect(css).toContain('@media (pointer: coarse) { .zr-filter-active { row-gap: var(--space-4-5); } }');
            expect(css.indexOf('.zr-filter-active { row-gap')).toBeGreaterThan(css.indexOf('.zr-filter-active { display: flex'));
        }
    });
});

describe('lotto 0660: nella barra a icone il «99+» cresce verso destra e non copre l\'icona (richiesta 618)', () => {
    it('il numero si sposta di lato al più di 8 px, solo quando è più largo di un tondo', () => {
        for (const file of ['zeiras/bundle.css', 'css/zeiras.css']) {
            expect(leggi(file)).toMatch(/translate: min\(calc\(100% - \d+px\), var\(--space-2\)\) 0;/); // il tondo del numero: la sua misura la dice il bundle
        }
    });
});
