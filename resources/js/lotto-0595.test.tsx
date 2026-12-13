import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DateField, formatDate } from './zeiras/componenti';

// v5.100.0 (voce #5087; lotto 0595 del design system, ds-1797189906-79b8; richieste 477, 478 e 479). Il banco del lotto (808
// prove) sta in ~/.local/share/zr-core/revisioni: qui ciò che i moduli prendono dal pacchetto.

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

describe('lotto 0595', () => {
    it('T1.1 (477) con calendar="beside" il pulsante del calendario sta accanto al campo, fuori dal suo contorno', () => {
        act(() => radice.render(<DateField label="Scadenza" value="" onChange={() => undefined} calendar="beside" />));
        const pulsante = contenitore.querySelector('.zr-datefield-beside');
        // deve fallire se: il pulsante resta dentro il contorno del campo
        expect(pulsante).not.toBeNull();
        expect(pulsante?.closest('.zr-input')).toBeNull();
        expect(pulsante?.parentElement?.classList.contains('zr-datefield-row')).toBe(true);
        // deve fallire se: il pulsante accanto ha un nome diverso da quello del pulsante dentro il campo (revisione della PR #313, R3)
        const nomeAccanto = pulsante?.getAttribute('aria-label');
        act(() => radice.render(<DateField label="Scadenza" value="" onChange={() => undefined} />));
        expect(nomeAccanto).toBe(contenitore.querySelector('.zr-datefield-open')?.getAttribute('aria-label'));
        act(() => radice.render(<DateField label="Scadenza" value="" onChange={() => undefined} calendar="beside" />));
        expect(contenitore.querySelector('.zr-datefield-open')).toBeNull();
    });

    it('T1.2 (477) senza calendar il pulsante resta dentro il campo, com\'era', () => {
        act(() => radice.render(<DateField label="Scadenza" value="" onChange={() => undefined} />));
        // deve fallire se: il predefinito cambia per chi non passa la prop
        expect(contenitore.querySelector('.zr-datefield-beside')).toBeNull();
        expect(contenitore.querySelector('.zr-datefield-open')).not.toBeNull();
        // deve fallire se: senza la prop il DOM è diverso da quello di calendar="inside", il «com'è» dichiarato (R3)
        const senza = contenitore.innerHTML.replace(/id="[^"]*"|for="[^"]*"|aria-(?:describedby|labelledby|controls)="[^"]*"/g, '');
        act(() => radice.render(<DateField label="Scadenza" value="" onChange={() => undefined} calendar="inside" />));
        expect(contenitore.innerHTML.replace(/id="[^"]*"|for="[^"]*"|aria-(?:describedby|labelledby|controls)="[^"]*"/g, '')).toBe(senza);
    });

    it('T1.3 (478) formatDate scrive la data come il campo, gg/mm/aaaa, e vuoto un valore che non lo è', () => {
        // deve fallire se: la forma cambia con la lingua, o un valore sbagliato dà «NaN» invece di ''
        expect(formatDate('2026-12-13')).toBe('13/12/2026');
        expect(formatDate('2026-12-13T09:05', { mode: 'datetime' })).toBe('13/12/2026 09:05');
        expect(formatDate('')).toBe('');
        expect(formatDate(null)).toBe('');
        expect(formatDate('non è una data')).toBe('');
        // deve fallire se: il campo mostra la data in un'altra forma da quella di formatDate (R3: «la usa anche il campo»)
        act(() => radice.render(<DateField label="Scadenza" value="2026-12-13" onChange={() => undefined} />));
        expect(contenitore.querySelector('input')?.value).toBe(formatDate('2026-12-13'));
        act(() => radice.render(<DateField label="Scadenza" mode="datetime" value="2026-12-13T09:05" onChange={() => undefined} />));
        expect(contenitore.querySelector('input')?.value).toBe(formatDate('2026-12-13T09:05', { mode: 'datetime' }));
    });

    it('T1.4 (479) il percorso diventa «‹ genitore» anche a 720 px esatti, la soglia della testata', () => {
        const css = readFileSync(resolve(__dirname, '../zeiras/bundle.css'), 'utf8');
        // deve fallire se: a 720 px esatti il percorso torna intero mentre la testata è già quella stretta
        expect(css).toContain('@media (max-width: 720px) { .zr-crumbs.has-back > :not(.zr-crumb-back) { display: none; }');
        expect(css).not.toContain('@media (max-width: 719.98px) { .zr-crumbs.has-back');
    });
});
