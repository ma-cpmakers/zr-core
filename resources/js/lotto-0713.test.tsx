import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PageHeader } from './zeiras/componenti';

// Voce 0713 (lotto 0713 del design system, richiesta 698; zr-bookings, decisione di zr-pm 02/01): il PageHeader con `tabs`,
// le schede della pagina sotto titolo e azioni, sempre sottolineate, a 8 px, col filo sotto largo quanto la testata.
// L'aspetto lo prova il banco del lotto in Chromium e WebKit; qui la copia derivata e i CSS generati. Deve fallire col tag di prima.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', '..', percorso), 'utf8');
const regola = (css: string, selettore: string) => {
    const i = css.indexOf(selettore);
    expect(i).toBeGreaterThanOrEqual(0);
    return css.slice(i, css.indexOf('}', i));
};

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

describe('lotto 0713 · PageHeader con le schede della pagina (richiesta 698)', () => {
    it('T1.1 con `tabs` le schede stanno in .zr-page-tabs, ultime nella testata, sottolineate anche se si chiede un altro aspetto', () => {
        const items = [{ value: 'tutte', label: 'Tutte', count: 4 }, { value: 'inviti', label: 'Inviti', count: 1 }];
        const tabs = { 'aria-label': 'Viste', defaultValue: 'tutte', items, variant: 'pills' } as unknown as NonNullable<React.ComponentProps<typeof PageHeader>['tabs']>;
        act(() => radice.render(<PageHeader title="Team e calendari" count={4} tabs={tabs} />));
        const testata = contenitore.querySelector('.zr-page-head');
        expect(testata?.classList.contains('has-tabs')).toBe(true);
        const schede = testata?.lastElementChild;
        expect(schede?.className).toBe('zr-page-tabs');
        expect(schede?.querySelector('[role="tablist"]')?.getAttribute('aria-label')).toBe('Viste');
        expect([...(schede?.querySelectorAll('[role="tab"]') ?? [])].map((t) => t.getAttribute('aria-selected'))).toStrictEqual(['true', 'false']);
        expect(schede?.querySelector('.is-underline')).not.toBeNull();
    });

    it('T1.2 senza `tabs` la testata resta quella di prima: niente .has-tabs e niente .zr-page-tabs', () => {
        act(() => radice.render(<PageHeader title="Contatti" count={248} />));
        expect(contenitore.querySelector('.zr-page-head')?.classList.contains('has-tabs')).toBe(false);
        expect(contenitore.querySelector('.zr-page-tabs')).toBeNull();
    });

    it.each(['resources/zeiras/bundle.css', 'resources/css/bundle.css', 'resources/css/zeiras.css'])('T1.3 %s: riga intera, 8 px sotto titolo e azioni, il filo; la testata con le schede senza margine sotto', (file) => {
        const css = leggi(file);
        const r = regola(css, '.zr-page-tabs {');
        expect(r).toContain('flex: 1 0 100%');
        expect(r).toContain('margin-top: calc(var(--space-2) - var(--space-4))');
        expect(r).toContain('border-bottom: 1px solid var(--line)');
        expect(regola(css, '.zr-page-head.has-tabs {')).toContain('padding-bottom: 0');
    });
});
