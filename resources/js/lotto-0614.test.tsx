import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Menu, ToggleGroup } from './zeiras/componenti';

// v5.124.0 (voce 5199; lotto 0614 del design system, tag ds-1797471143-368c, richieste 504-508): la famiglia dei
// controlli come nel mockup unico. Il banco del lotto (202 controlli con React 19 e 18) sta in
// ~/.local/share/zr-core/revisioni/banco-0614: qui ciò che i moduli prendono dal pacchetto, il CSS e i due componenti.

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

const fogli = {
    // Dalla voce #5230 gli stili del ToggleGroup stanno in ToggleGroup.css, che il suo modulo importa dopo zeiras.css.
    zeiras: readFileSync(resolve(__dirname, '../css/zeiras.css'), 'utf8') + readFileSync(resolve(__dirname, '../css/zeiras/ToggleGroup.css'), 'utf8'),
    bundle: readFileSync(resolve(__dirname, '../css/bundle.css'), 'utf8'),
};
const regola = (css: string, selettore: string) => {
    const inizio = css.indexOf(`${selettore} {`);
    return inizio < 0 ? '' : css.slice(inizio, css.indexOf('}', inizio) + 1);
};

describe('CSS del lotto 0614 nei due fogli che i moduli importano', () => {
    for (const [nome, css] of Object.entries(fogli)) {
        it(`T1.1 (${nome}): ogni pulsante pesa 500; il secondario al passaggio surface-raised e ink-muted, in tabella pine-soft e pine`, () => {
            expect(regola(css, '.zr-btn')).toContain('font-weight: 500;');
            expect(regola(css, '.zr-btn')).not.toContain('font-weight: 600');
            const pesanti = [...css.matchAll(/([^{}]*)\{([^}]*)\}/g)].filter(([, selettore, corpo]) => /\.zr-btn(?![\w-]*-(?:group|bar))/.test(selettore!) && /font-weight:\s*600/.test(corpo!));
            expect(pesanti.map(([, selettore]) => selettore!.trim())).toStrictEqual([]);
            const passaggio = regola(css, '.zr-btn-secondary:hover:not(:disabled):not([aria-disabled="true"])');
            expect(passaggio).toContain('background: var(--surface-raised);');
            expect(passaggio).toContain('border-color: var(--ink-muted);');
            expect(css).not.toContain('.zr-btn-secondary:hover { background: var(--surface-sunken); }');
            const inTabella = regola(css, '.zr-table .zr-btn-secondary:hover:not(:disabled):not([aria-disabled="true"])');
            expect(inTabella).toContain('background: var(--pine-soft);');
            expect(inTabella).toContain('border-color: var(--pine);');
        });

        it(`T1.2 e T1.3 (${nome}): il chip pesa 500; l'etichetta del campo col token label e ink-muted`, () => {
            expect(regola(css, '.zr-label')).toContain('font-weight: 500;');
            const etichetta = regola(css, '.zr-field-label');
            expect(etichetta).toContain('font-weight: var(--text-label--font-weight);');
            expect(etichetta).toContain('font-size: var(--text-label);');
            expect(etichetta).toContain('color: var(--ink-muted);');
            expect(etichetta).not.toContain('600');
        });

        it(`T1.4 (${nome}): il tono colora solo l'icona; soft col fondo chiaro e l'anello`, () => {
            expect(regola(css, '.zr-toggle.is-tone-danger > .zr-toggle-icon')).toContain('color: var(--coral);');
            expect(regola(css, '.zr-toggle.is-tone-warning > .zr-toggle-icon')).toContain('color: var(--citrus-ink);');
            expect(regola(css, '.zr-toggle-group:not(.is-multi):not(.is-soft) .zr-toggle.is-on > .zr-toggle-icon')).toContain('color: inherit;');
            const piena = regola(css, '.zr-toggle.is-on, .zr-toggle.is-on:hover:not(:disabled)');
            for (const pezzo of ['background: var(--pine);', 'color: var(--on-pine);']) expect(piena).toContain(pezzo);
            const premuta = regola(css, '.zr-toggle-group.is-soft .zr-toggle.is-on, .zr-toggle-group.is-soft .zr-toggle.is-on:hover:not(:disabled)');
            for (const pezzo of ['background: var(--pine-soft);', 'border-color: var(--pine);', 'color: var(--ink);', 'box-shadow: inset 0 0 0 1px var(--pine);', 'font-weight: 600;']) {
                expect(premuta).toContain(pezzo);
            }
        });

        it(`T1.5 (${nome}): la riga d'aiuto del menu, caption, ink-muted, al più 240 px`, () => {
            const aiuto = regola(css, '.zr-menu-help');
            for (const pezzo of ['max-width: 240px;', 'font-size: var(--text-caption);', 'color: var(--ink-muted);']) {
                expect(aiuto).toContain(pezzo);
            }
        });
    }

    it('T1.3: il token label pesa 500 nei due temi', () => {
        const token = readFileSync(resolve(__dirname, '../css/zeiras-token.css'), 'utf8');
        expect(token).toContain('--text-label--font-weight: 500;');
        expect(token).not.toContain('--text-label--font-weight: 600');
    });
});

describe('ToggleGroup, tone e soft (richiesta 507)', () => {
    const opzioni = [
        { value: 'tardi', label: 'In ritardo', icon: 'clock' as const, count: 3, tone: 'danger' as const },
        { value: 'oggi', label: 'Oggi', icon: 'calendar' as const, count: 2, tone: 'warning' as const },
        { value: 'tutte', label: 'Tutte', icon: 'list' as const, count: 9 },
    ];
    const pulsanti = () => [...contenitore.querySelectorAll<HTMLButtonElement>('.zr-toggle')];

    it('T1.4: la classe del tono sta sul pulsante, non sul testo né sul numero; senza tone nessuna', () => {
        act(() => radice.render(<ToggleGroup aria-label="Filtro" options={opzioni} defaultValue="tutte" />));
        const [tardi, oggi, tutte] = pulsanti();
        expect(tardi!.classList.contains('is-tone-danger')).toBe(true);
        expect(oggi!.classList.contains('is-tone-warning')).toBe(true);
        expect([...tutte!.classList].some((classe) => classe.startsWith('is-tone-'))).toBe(false);
        expect(contenitore.querySelector('[class*="is-tone"] [class*="is-tone"]')).toBeNull();
    });

    it('T1.4: soft mette is-soft sul gruppo; senza soft il gruppo non la ha e la scelta resta is-on', () => {
        act(() => radice.render(<ToggleGroup aria-label="Filtro" options={opzioni} defaultValue="tardi" soft />));
        expect(contenitore.querySelector('.zr-toggle-group')!.classList.contains('is-soft')).toBe(true);
        expect(pulsanti()[0]!.getAttribute('aria-pressed')).toBe('true');
        act(() => radice.render(<ToggleGroup key="orari" aria-label="Orari" options={['9:00', '9:30']} defaultValue="9:00" />));
        expect(contenitore.querySelector('.zr-toggle-group')!.classList.contains('is-soft')).toBe(false);
        expect(pulsanti()[0]!.classList.contains('is-on')).toBe(true);
    });
});

describe('Menu, la riga d\'aiuto (richiesta 508)', () => {
    let ancora: HTMLButtonElement;
    beforeEach(() => {
        ancora = document.body.appendChild(document.createElement('button'));
        ancora.textContent = 'Colonne';
    });
    afterEach(() => ancora.remove());

    const voci = [{ id: 'a', label: 'Nome' }, { id: 'b', label: 'Stato' }];
    const premi = (tasto: string) => act(() => {
        document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: tasto, bubbles: true }));
    });

    it('T1.5: con help la riga sta in fondo, il menu la nomina in aria-describedby, frecce e Fine non ci arrivano, il clic non chiude', () => {
        const chiudi = vi.fn();
        act(() => radice.render(<Menu anchor={ancora} items={voci} onClose={chiudi} help="Le colonne valgono per tutti" />));
        const menu = document.querySelector<HTMLElement>('[role="menu"]')!;
        const aiuto = document.querySelector<HTMLElement>('.zr-menu-help')!;
        expect(aiuto.textContent).toBe('Le colonne valgono per tutti');
        expect(aiuto.getAttribute('role')).not.toBe('menuitem');
        expect(menu.getAttribute('aria-describedby')?.split(' ')).toContain(aiuto.id);
        expect(aiuto.id).not.toBe('');
        premi('End');
        expect(document.activeElement?.textContent).toContain('Stato');
        premi('ArrowDown');
        expect(document.activeElement).not.toBe(aiuto);
        expect(aiuto.contains(document.activeElement)).toBe(false);
        act(() => aiuto.click());
        expect(chiudi).not.toHaveBeenCalled();
    });

    it('T1.5: senza help nessuna riga e nessun aria-describedby che la nomini', () => {
        act(() => radice.render(<Menu anchor={ancora} items={voci} onClose={() => {}} />));
        expect(document.querySelector('.zr-menu-help')).toBeNull();
        expect(document.querySelector('[role="menu"]')!.hasAttribute('aria-describedby')).toBe(false);
    });
});
