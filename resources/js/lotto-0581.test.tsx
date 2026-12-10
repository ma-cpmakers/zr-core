import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PageHeader } from './zeiras/componenti';

// v5.76.0 (richiesta 450, voce 4965; lotto 0581 del design system, tag ds-*; mockup «lavagna» di zr-crm-31): il
// PageHeader prende type (una stringa o {label, icon, tone}) e status, e li mostra accanto al titolo come il
// RecordHeader, cogli stessi Label e StatusLabel, fuori dall'h1. Senza le due prop la testata resta quella di prima.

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

describe('lotto 0581: il tipo e lo stato accanto al titolo del PageHeader (richiesta 450)', () => {
    it('T1.1 type e status stanno accanto all\'h1, fuori dal titolo, nel loro contenitore', () => {
        act(() => radice.render(<PageHeader title="UAT lavagna" type="Pipeline" status="Attiva" />));
        const titolo = contenitore.querySelector<HTMLElement>('.zr-page-title');
        // deve fallire se: le due prop non si vedono (la v5.75.0 le ignorava)
        expect(titolo).not.toBeNull();
        const h1 = titolo!.querySelector(':scope > h1');
        // deve fallire se: i badge entrano nel nome della pagina che legge il lettore di schermo
        expect(h1?.textContent).toBe('UAT lavagna');
        const tipo = titolo!.querySelector(':scope > .zr-label.zr-record-type');
        expect(tipo?.textContent).toBe('Pipeline');
        expect(titolo!.textContent).toContain('Attiva');
        expect(h1!.contains(tipo)).toBe(false);
    });

    it('T1.2 type come oggetto porta l\'icona; senza status non c\'è lo spazio fra i due', () => {
        act(() => radice.render(<PageHeader title="UAT lavagna" type={{ label: 'Pipeline', icon: 'board', tone: 'sky' }} />));
        const tipo = contenitore.querySelector('.zr-page-title > .zr-record-type');
        expect(tipo?.textContent).toBe('Pipeline');
        expect(tipo?.querySelector('svg')).not.toBeNull();
        expect(contenitore.querySelector('.zr-page-title > .zr-record-gap')).toBeNull();
    });

    it('T1.3 senza type né status la testata è quella di prima: niente contenitore, l\'h1 da solo', () => {
        act(() => radice.render(<PageHeader title="UAT lavagna" />));
        // deve fallire se: il contenitore nuovo cambia la testata di tutte le pagine che non usano le prop
        expect(contenitore.querySelector('.zr-page-title')).toBeNull();
        expect(contenitore.querySelector('h1')?.textContent).toBe('UAT lavagna');
    });

    it('T1.4 il CSS mette titolo e badge sulla stessa riga, l\'h1 in linea', () => {
        const css = readFileSync(resolve(__dirname, '../css/bundle.css'), 'utf8');
        expect(css).toMatch(/\.zr-page-title > h1 \{ display: inline; \}/);
        expect(css).toMatch(/\.zr-page-title \{ display: block; min-width: 0; \}/);
    });
});
