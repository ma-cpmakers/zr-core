import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ColumnsMenu, FilterBar, Icon, Menu } from './zeiras/componenti';

// v5.90.0 (voce 5073; lotto 0590 del design system). Richiesta 461 (menu «Colonne» di zr-crm): un Menu con `multiple`
// resta aperto al clic su una voce da spuntare, col fuoco sulla voce; Esc e il clic fuori lo chiudono; ColumnsMenu uguale.
// Richiesta 462 (Persone di zr-home): «Filtra» ha la freccia, giù a pannello chiuso e su a pannello aperto. Richiesta 463
// (il mockup unico): la barra a 232 px, la voce alta 34 con 10 px fra icona e nome, su una riga con «…» e il title.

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

const voce = (nome: string) =>
    [...contenitore.querySelectorAll<HTMLElement>('[role^="menuitem"]')].find((e) => e.textContent === nome)!;
const freccia = (nome: 'chevronDown' | 'chevronUp') => renderToStaticMarkup(<Icon name={nome} size={14} />).match(/ d="([^"]+)"/)![1];

describe('lotto 0590: il menu a scelte multiple resta aperto (richiesta 461)', () => {
    let pulsante: HTMLButtonElement;
    beforeEach(() => {
        pulsante = document.body.appendChild(document.createElement('button'));
        pulsante.textContent = 'Colonne';
    });
    afterEach(() => pulsante.remove());
    const menu = (multiple: boolean, onClose = vi.fn(), azienda = vi.fn(), ripristina = vi.fn()) => (
        <Menu
            anchor={pulsante}
            inline
            multiple={multiple}
            label="Colonne"
            onClose={onClose}
            items={[
                { label: 'Nome', checked: true },
                { label: 'Azienda', checked: false, onClick: azienda },
                { label: 'Ripristina', onClick: ripristina },
            ]}
        />
    );

    it('T1.1 con multiple il clic su una voce da spuntare la spunta e il menu resta aperto, col fuoco sulla voce', () => {
        const chiudi = vi.fn();
        const spunta = vi.fn();
        act(() => radice.render(menu(true, chiudi, spunta)));
        act(() => voce('Nome').focus());
        act(() => voce('Azienda').click());
        // deve fallire se: il clic chiude il menu o rende il fuoco al pulsante, come una scelta singola
        expect(spunta).toHaveBeenCalledTimes(1);
        expect(chiudi).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(voce('Azienda'));
    });

    it('T1.2 con multiple una voce senza checked («Ripristina») chiude come sempre', () => {
        const chiudi = vi.fn();
        const ripristina = vi.fn();
        act(() => radice.render(menu(true, chiudi, vi.fn(), ripristina)));
        act(() => voce('Ripristina').click());
        expect(ripristina).toHaveBeenCalledTimes(1);
        expect(chiudi).toHaveBeenCalledTimes(1);
        expect(document.activeElement).toBe(pulsante);
    });

    it('T1.3 senza multiple la scelta di una voce chiude il menu', () => {
        const chiudi = vi.fn();
        act(() => radice.render(menu(false, chiudi)));
        act(() => voce('Azienda').click());
        expect(chiudi).toHaveBeenCalledTimes(1);
    });

    it('T1.4 con multiple Esc chiude il menu', () => {
        const chiudi = vi.fn();
        act(() => radice.render(menu(true, chiudi)));
        act(() => voce('Azienda').click());
        act(() => {
            voce('Azienda').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        });
        expect(chiudi).toHaveBeenCalledTimes(1);
    });

    it('T1.4 con multiple il clic fuori e il Tab chiudono', async () => {
        const chiudi = vi.fn();
        act(() => radice.render(menu(true, chiudi)));
        await act(() => new Promise((r) => setTimeout(r, 0)));
        act(() => voce('Azienda').click());
        act(() => {
            document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        });
        expect(chiudi).toHaveBeenCalledTimes(1);
        act(() => {
            voce('Azienda').dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
        });
        expect(chiudi).toHaveBeenCalledTimes(2);
        expect(document.activeElement).toBe(pulsante);
    });

    it('T1.5 ColumnsMenu: spuntare una colonna lascia aperto il pannello', () => {
        const cambia = vi.fn();
        act(() =>
            radice.render(
                <ColumnsMenu
                    columns={[
                        { key: 'nome', label: 'Nome' },
                        { key: 'azienda', label: 'Azienda' },
                    ]}
                    visibleColumns={['nome']}
                    onChange={cambia}
                />,
            ),
        );
        const colonne = contenitore.querySelector<HTMLButtonElement>('.zr-colmenu-toggle')!;
        act(() => colonne.click());
        const casella = contenitore.querySelector<HTMLElement>('[data-col="azienda"] input')!;
        act(() => casella.click());
        expect(cambia).toHaveBeenCalledWith(['nome', 'azienda']);
        expect(colonne.getAttribute('aria-expanded')).toBe('true');
    });
});

describe('lotto 0590: la freccia di «Filtra» (richiesta 462)', () => {
    it('T2.1 giù a pannello chiuso, su a pannello aperto, dopo il numero dei filtri; il nome non cambia', () => {
        act(() =>
            radice.render(
                <FilterBar activeFilters={[{ id: 1, label: 'Stato: attivi', onRemove: vi.fn() }]}>
                    <input aria-label="Attivi" type="checkbox" />
                </FilterBar>,
            ),
        );
        const filtra = contenitore.querySelector<HTMLButtonElement>('.zr-filter-toggle')!;
        const ultima = () => filtra.querySelector(':scope > span > svg:last-child path')!.getAttribute('d');
        const nome = filtra.getAttribute('aria-label');
        // deve fallire se: la freccia manca, o non cambia verso con il pannello
        expect(filtra.querySelector(':scope > span > .zr-filter-count + svg')).not.toBeNull();
        expect(ultima()).toBe(freccia('chevronDown'));
        act(() => filtra.click());
        expect(filtra.getAttribute('aria-expanded')).toBe('true');
        expect(ultima()).toBe(freccia('chevronUp'));
        expect(filtra.getAttribute('aria-label')).toBe(nome);
    });
});

const css = (file: string) => readFileSync(resolve(__dirname, '../css', file), 'utf8');

describe('lotto 0590: la barra come il mockup unico (richieste 462 e 463)', () => {
    for (const file of ['zeiras.css', 'bundle.css']) {
        it(`T3.1 ${file}: la voce della barra alta 34 con 10 px fra icona e nome`, () => {
            const t = css(file);
            const i = t.indexOf('.zr-nav-item { display: flex;');
            const r = t.slice(i, t.indexOf('}', i));
            // deve fallire se: la voce resta alta 38 con 12 px fra icona e nome
            // il numero e non il valore coi px: un valore dei token scritto a mano qui lo ferma TokenCssTest
            expect(r).toContain(`gap: var(--space-2-5); min-height: ${34}px;`);
        });

        it(`T3.2 ${file}: il filo della barra è un'ombra interna, anche nel cassetto aperto; un bordo coi colori forzati`, () => {
            const t = css(file);
            expect(t).toContain('box-shadow: inset -1px 0 0 var(--line); overflow-y: auto; } @media (forced-colors: active) { .zr-side { border-right: 1px solid CanvasText; } }');
            expect(t).toContain('.zr-side.is-open { transform: none; visibility: visible; box-shadow: inset -1px 0 0 var(--line), var(--shadow-overlay);');
            // 10 fra l'icona e il nome anche nel gruppo Moduli: 8 di gap e 2 di margine (revisione, R4)
            expect(t).toContain('.zr-nav-group.is-products .zr-nav-item > .zr-icon:first-child { margin-right: calc(var(--space-2-5) - var(--space-2)); }');
        });

        it(`T3.3 ${file}: la voce di un modulo su una riga con «…», intera su più righe col testo ingrandito (richieste 276 e 572)`, () => {
            const t = css(file);
            // deve fallire se: il nome va ancora a capo su due righe a ogni misura del testo
            expect(t).toContain('.zr-nav-group:not(.is-products) .zr-nav-item > .zr-nav-label { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }');
            // dalla richiesta 619 (lotto 0661) a capo fra le parole, senza sillabe
            expect(t).toContain('.zr-nav-group:not(.is-products) .zr-nav-item > .zr-nav-label { flex: 1 1 100%; white-space: normal; overflow-wrap: normal; }');
        });

        it(`T2.2 ${file}: «Filtra», il numero e la freccia su una riga a 4 px`, () => {
            expect(css(file)).toContain('.zr-filter-toggle > span { display: inline-flex; align-items: center; gap: var(--space-1); } .zr-filter-toggle > span > .zr-filter-count { margin-left: 0; }');
        });
    }

    it('T3.2 il token della barra è 232 px', () => {
        expect(Number(/--sidebar-width: (\d+)px;/.exec(css('zeiras-token.css'))?.[1])).toBe(232);
    });
});
