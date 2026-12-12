import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { RadioGroup } from './zeiras/componenti';

// Voce #5064 (v5.92.0): con zeiras.css gli stili di RadioGroup arrivano dal suo CSS a parte, che il modulo importa accanto.
const conIlSuo = (file: string, testo: string) => (file.endsWith('/css/zeiras.css') ? `${testo}\n${readFileSync(resolve(__dirname, '../css/zeiras/RadioGroup.css'), 'utf8')}` : testo);

// v5.58.0 (lotto 0564 del design system, tag ds-1796603907-e144). Richiesta 428 (voce 4841, sì di zr-pm-70 07/12): nella card
// del RadioGroup il pallino della forma di base a sinistra del titolo, con la prop `indicator`; senza, la card resta com'è.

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

const scelte = [
    { value: 'fasi', label: 'A fasi', hint: 'Fasi in sequenza.' },
    { value: 'agile', label: 'Agile' },
    { value: 'libero', label: 'Libero', disabled: true },
];

function disegna(indicator?: boolean): void {
    act(() =>
        radice.render(<RadioGroup label="Come pianifichi?" variant="card" indicator={indicator} defaultValue="fasi" options={scelte} />),
    );
}

describe('lotto 0564 · RadioGroup card con indicator (richiesta 428)', () => {
    it('T1.1 con indicator ogni scheda ha il pallino prima del titolo, nascosto al lettore', () => {
        disegna(true);
        const schede = [...contenitore.querySelectorAll('.zr-radio-card')];
        expect(schede).toHaveLength(3);
        for (const scheda of schede) {
            expect(scheda.classList.contains('has-indicator')).toBe(true);
            const figli = [...scheda.children].map((e) => e.className || e.tagName);
            expect(figli.slice(0, 3)).toEqual(['INPUT', 'zr-radio-dot', 'zr-radio-card-title']);
            expect(scheda.querySelector('.zr-radio-dot')?.getAttribute('aria-hidden')).toBe('true');
        }
    });

    it('T1.3 senza indicator la card non ha pallino né classe nuova', () => {
        disegna();
        expect(contenitore.querySelectorAll('.zr-radio-card')).toHaveLength(3);
        expect(contenitore.querySelector('.zr-radio-dot, .has-indicator')).toBeNull();
    });

    it('T1.4 un radio per scheda, il nome è il titolo e la descrizione l\x27aiuto', () => {
        disegna(true);
        const radio = [...contenitore.querySelectorAll<HTMLInputElement>('input[type=radio]')];
        expect(radio).toHaveLength(3);
        const nome = (i: HTMLInputElement) => document.getElementById(i.getAttribute('aria-labelledby') ?? '')?.textContent;
        expect(radio.map(nome)).toEqual(['A fasi', 'Agile', 'Libero']);
        expect(document.getElementById(radio[0]!.getAttribute('aria-describedby') ?? '')?.textContent).toBe('Fasi in sequenza.');
        expect(contenitore.querySelectorAll('[tabindex]')).toHaveLength(0);
    });

    it('T1.2 il CSS del pallino nella card: scelto pine, colori forzati Highlight', () => {
        const css = conIlSuo('../css/zeiras.css', readFileSync(resolve(__dirname, '../css/zeiras.css'), 'utf8'));
        expect(css).toContain('.zr-radio-card input:checked + .zr-radio-dot { border-color: var(--pine); }');
        expect(css).toContain('.zr-radio-card input:checked + .zr-radio-dot::after { transform: scale(1); }');
        expect(css).toMatch(/forced-colors: active\) \{ \.zr-radio-card input:checked \+ \.zr-radio-dot \{ border-color: Highlight; \}/);
    });
});
