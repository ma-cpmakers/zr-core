import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppShell, Combobox, KanbanBoard, MentionField } from './zeiras/componenti';

// v5.150.0 (voci 5321, 5320 e 5323; lotto 0635 del design system; richieste 557-559). Il banco del lotto (React 18 e 19, le
// geometrie a 390 e 1280 px, il Dialog basso) sta in ~/.local/share/zr-core/revisioni/banco-0635: qui le regole che i moduli
// prendono dal pacchetto.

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
    vi.unstubAllGlobals();
});

const CSS = ['zeiras/bundle.css', 'css/bundle.css', 'css/zeiras.css'];
const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const monta = (cosa: ReactNode) => act(() => radice.render(cosa));
const campo = () => contenitore.querySelector('input') as HTMLInputElement;
const voci = () => [...contenitore.querySelectorAll<HTMLElement>('[role="option"]')];
const premiIlMouse = (tipo: 'mousedown' | 'mouseup', dove: Element) => act(() => void dove.dispatchEvent(new MouseEvent(tipo, { bubbles: true })));
const unGiro = () => act(() => new Promise<void>((fatto) => setTimeout(fatto, 5)));

describe('lotto 0635: il clic sotto l\'elenco aperto del Combobox arriva (richiesta 557)', () => {
    const opzioni = [{ value: 'a', label: 'Ada' }, { value: 'b', label: 'Bea' }];

    it('premendo un comando fuori, l\'elenco resta finché il clic non è finito, poi si chiude', async () => {
        monta(<><Combobox label="Persona" options={opzioni} /><button type="button">Salva</button></>);
        act(() => campo().focus());
        act(() => campo().click());
        expect(voci().length).toBeGreaterThan(0);
        const salva = [...contenitore.querySelectorAll('button')].find((uno) => uno.textContent === 'Salva') as HTMLButtonElement;
        premiIlMouse('mousedown', salva);
        act(() => salva.focus());
        // deve fallire se: l'elenco si chiude alla pressione, il comando si sposta sotto il dito e il clic va perso
        expect(voci().length).toBeGreaterThan(0);
        premiIlMouse('mouseup', salva);
        await unGiro();
        expect(voci()).toHaveLength(0);
    });

    it('uscendo con la tastiera si chiude subito', () => {
        monta(<><Combobox label="Persona" options={opzioni} /><button type="button">Salva</button></>);
        act(() => campo().focus());
        act(() => campo().click());
        act(() => ([...contenitore.querySelectorAll('button')].at(-1) as HTMLButtonElement).focus());
        expect(voci()).toHaveLength(0);
    });
});

describe('lotto 0635: MentionField in riga, per la cella di una tabella (richiesta 558)', () => {
    const ada = { id: 'p1', name: 'Ada Conti' };

    it('con inline l\'etichetta non si vede ed è il nome del campo, e non c\'è l\'aiuto se non lo si passa', () => {
        monta(<MentionField label="Responsabile" multiple={false} inline defaultValue={[ada]} suggestions={[ada]} required />);
        const nome = campo().getAttribute('aria-label') ?? contenitore.querySelector(`[for="${campo().id}"]`)?.textContent;
        // deve fallire se: il campo resta senza nome, o l'aiuto di sempre alza la cella
        expect(contenitore.querySelector('.zr-mention')?.classList.contains('is-inline')).toBe(true);
        expect(nome).toContain('Responsabile');
        expect(contenitore.querySelector('label:not(.zr-visually-hidden)')).toBeNull();
        expect(campo().getAttribute('aria-required')).toBe('true');
        expect(contenitore.querySelector('.zr-mention-chip [title="Ada Conti"], .zr-mention-chip[title="Ada Conti"]')).not.toBeNull();
        expect(contenitore.querySelector('.zr-field-msg')).toBeNull();
        expect(campo().hasAttribute('aria-describedby')).toBe(false);
    });

    it('l\'elenco in riga sta sopra la pagina, non è una fermata del Tab, e con le frecce la persona attiva si porta in vista', () => {
        const bea = { id: 'p2', name: 'Bea Riva' };
        const inVista: string[] = [];
        const diPrima = Element.prototype.scrollIntoView;
        Element.prototype.scrollIntoView = function (this: Element) { inVista.push(this.textContent ?? ''); };
        const apri = (inline: boolean) => {
            monta(<MentionField key={String(inline)} label="Responsabile" multiple={false} inline={inline} suggestions={[ada, bea]} />);
            act(() => campo().focus());
            act(() => {
                Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(campo(), '@');
                campo().dispatchEvent(new Event('input', { bubbles: true }));
            });
            act(() => void campo().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })));
            return contenitore.querySelector('[role="listbox"]');
        };
        try {
            const elenco = apri(true);
            // deve fallire se: la tabella taglia l'elenco, Tab ci entra, o Invio sceglie una persona che non si vede
            expect([elenco?.getAttribute('popover'), elenco?.getAttribute('tabindex')]).toEqual(['manual', '-1']);
            expect(inVista.at(-1)).toContain('Bea Riva');
            inVista.length = 0;
            const diSempre = apri(false);
            // deve fallire se: il campo di sempre cambia con la variante; la persona attiva in vista e l'elenco fuori dal Tab, dal lotto 0636, ce li ha anche lui
            expect([diSempre?.hasAttribute('popover'), diSempre?.getAttribute('tabindex')]).toEqual([false, '-1']);
            expect(inVista.at(-1)).toContain('Bea Riva');
        } finally {
            Element.prototype.scrollIntoView = diPrima;
        }
    });

    it('senza inline, o con più persone, è quello di sempre', () => {
        for (const props of [{ multiple: false }, { inline: true }]) {
            monta(<MentionField key={JSON.stringify(props)} label="Responsabile" defaultValue={[ada]} suggestions={[ada]} {...props} />);
            // deve fallire se: chi non chiede la variante la riceve
            expect(contenitore.querySelector('.is-inline')).toBeNull();
        }
    });

    it('MentionField.css: 36 px col mouse e 44 col dito, il campo tiene 64 px, l\'elenco sta sopra la pagina', () => {
        const css = leggi('css/zeiras/MentionField.css');
        // deve fallire se: la riga della tabella cresce oltre 44 px, o il nome allarga la colonna
        expect(css).toContain('.zr-mention.is-inline .zr-mention-box { flex-wrap: nowrap; min-height: 36px;');
        expect(css).toMatch(/@media \(pointer: coarse\) \{ \.zr-mention\.is-inline \.zr-mention-box \{ min-height: 44px;/);
        // `6[4]px`: un valore dei token scritto a mano è rosso anche in un caso (TokenCssTest, valoriAMano).
        expect(css).toMatch(/flex: 1 0 6[4]px; width: 6[4]px; min-width: 6[4]px;/);
        expect(css).toContain('.zr-mention.is-inline { container-type: inline-size; min-width: 160px; }');
        expect(css).toContain('.zr-mention.is-inline .zr-mention-list { position: fixed;');
    });
});

describe('lotto 0635: sotto i 720 px il percorso non ripete il titolo (richiesta 559)', () => {
    const percorso = [{ label: 'Workspace', href: '/w' }, { label: 'Clienti', href: '/c' }, { label: 'Ada Conti' }];
    const nav = () => contenitore.querySelector('nav.zr-shell-crumbs');
    /** Una finestra stretta o larga; happy-dom non impagina: un titolo si vede se non ha `data-nascosto`. */
    const finestra = (stretta: boolean) => {
        vi.stubGlobal('matchMedia', (query: string) => ({ matches: stretta && query === '(max-width: 720px)', media: query, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
        vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) { return this.dataset.nascosto === undefined ? 200 : 1; });
    };
    const conIlTitolo = (pagina: ReactNode) => monta(<AppShell crumbs={percorso}>{pagina}</AppShell>);

    it('il titolo dice lo stesso nome: la voce resta solo per il lettore di schermo, con aria-current', () => {
        finestra(true);
        conIlTitolo(<h1>Ada  Conti<span className="zr-visually-hidden">, 3 note</span><span aria-hidden="true">3</span></h1>);
        // deve fallire se: il nome si legge due volte, o la pagina corrente sparisce dal percorso
        expect(nav()?.classList.contains('is-titled')).toBe(true);
        expect([...(nav()?.querySelectorAll('[aria-current="page"]') ?? [])].map((voce) => voce.textContent)).toEqual(['Ada Conti']);
    });

    it.each([
        ['un titolo diverso', <h1 key="a">Scheda cliente</h1>],
        ['nessun titolo', <p key="b">Ada Conti</p>],
        ['un titolo che non si vede', <h1 key="c" data-nascosto="">Ada Conti</h1>],
        ['il titolo di un dialogo', <div key="d" role="dialog"><h1>Ada Conti</h1></div>],
        ['il nome in un secondo titolo', <div key="e"><h1>Scheda cliente</h1><h1>Ada Conti</h1></div>],
    ])('con %s la voce si vede come prima', (_caso, pagina) => {
        finestra(true);
        conIlTitolo(pagina);
        // deve fallire se: la pagina aperta non è scritta da nessuna parte
        expect(nav()?.classList.contains('is-titled')).toBe(false);
    });

    it('un titolo che arriva dopo si segue, e sopra i 720 px non cambia niente', async () => {
        finestra(true);
        conIlTitolo(<div id="qui" />);
        expect(nav()?.classList.contains('is-titled')).toBe(false);
        await act(async () => {
            (contenitore.querySelector('#qui') as HTMLElement).innerHTML = '<h1>Ada Conti</h1>';
            await new Promise<void>((fatto) => setTimeout(fatto, 5));
        });
        expect(nav()?.classList.contains('is-titled')).toBe(true);
        act(() => radice.unmount());
        radice = createRoot(contenitore);
        finestra(false);
        conIlTitolo(<h1>Ada Conti</h1>);
        expect(nav()?.classList.contains('is-titled')).toBe(false);
    });

    it('la KanbanBoard lo fa col suo titolo, e senza product tiene la prima voce in un altro modulo', () => {
        const liste = [{ id: 'a', title: 'Da fare', cards: [] }];
        const menu = (id: 'board' | 'crm', label: string) => [{ group: 'Moduli', products: true, items: [{ id, label, icon: 'board' as const }] }];
        const classi = () => contenitore.querySelector('nav.zr-board-crumbs')?.classList;
        monta(<KanbanBoard folder="Marketing" title="Lancio" lists={liste} />);
        expect(classi()?.contains('is-titled')).toBe(true);
        monta(<AppShell key="b" product="board" nav={menu('board', 'Board')}><KanbanBoard folder="Marketing" title="Lancio" lists={liste} /></AppShell>);
        expect(classi()?.contains('is-in-module')).toBe(true);
        monta(<AppShell key="c" product="crm" nav={menu('crm', 'CRM')}><KanbanBoard folder="Marketing" title="Lancio" lists={liste} /></AppShell>);
        // deve fallire se: sotto «CRM» sparisce «Board» dal percorso della lavagna (R3 della revisione della v5.149.0)
        expect(classi()?.contains('is-in-module')).toBe(false);
    });

    it.each(CSS)('%s: sotto i 720 px la voce ripetuta e la sua freccia non si vedono, e la voce resta leggibile da un lettore', (file) => {
        const riga = leggi(file).split('\n').find((una) => una.startsWith('@media (max-width: 720px) { .zr-crumbs.is-titled {'));
        // deve fallire se: resta una freccia in fondo, o la voce esce anche dall'albero di accessibilità
        expect(riga).toContain('.zr-crumbs.is-titled > svg:nth-last-child(2) { display: none; }');
        expect(riga).toContain('.zr-crumbs.is-titled > [aria-current] { position: absolute; width: 1px; height: 1px;');
        expect(riga).not.toMatch(/\[aria-current\] \{[^}]*display: none/);
    });
});
