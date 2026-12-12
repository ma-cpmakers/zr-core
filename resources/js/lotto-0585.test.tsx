import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { StatCard } from './zeiras/componenti';

// Voce #5064 (v5.92.0): con zeiras.css gli stili di StatCard arrivano dal suo CSS a parte, che il modulo importa accanto.
const conIlSuo = (file: string, testo: string) => (file.endsWith('/css/zeiras.css') ? `${testo}\n${readFileSync(resolve(__dirname, '../css/zeiras/StatCard.css'), 'utf8')}` : testo);

// v5.81.0 (richiesta 454, voce 4971; lotto 0585 del design system, tag ds-1796751448-b0c0; gli indicatori di Project,
// zr-project-2d): fino a 720 px di finestra la StatCard mette il numero in alto a sinistra e l'etichetta sotto, uguale
// in ogni tessera; sopra resta su una riga. L'ordine di lettura resta etichetta, poi numero. Le misure vere (390, 720,
// 1280, 320 col testo al 200%, React 19 e 18) stanno nel banco del lotto: qui la regola e l'ordine.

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

const regola = (file: string) => {
    const css = conIlSuo(file, readFileSync(resolve(__dirname, file), 'utf8'));
    const blocchi = css.match(/@media \(max-width: 720px\) \{ \.zr-stat \{[^\n]*\} \}/g) ?? [];
    return blocchi.join('\n');
};

describe('lotto 0585: la StatCard al telefono (richiesta 454)', () => {
    it.each(['../css/zeiras.css', '../css/bundle.css', '../zeiras/bundle.css'])(
        'T1.1 T1.2 in %s fino a 720 px la carta è in colonna e il numero viene prima, a sinistra',
        (file) => {
            const r = regola(file);
            // deve fallire se: il numero resta a destra (riga, margin-left auto, justify-content flex-end)
            expect(r).toMatch(/\.zr-stat \{ flex-direction: column;[^}]*align-items: stretch;/);
            expect(r).toMatch(/\.zr-stat-row \{ order: -1; margin-left: 0; justify-content: flex-start; \}/);
            expect(r).toMatch(/\.zr-stat-top, \.zr-stat-foot, \.zr-stat-sub \{ flex: none; \}/);
        },
    );

    it('T1.3 sopra i 720 px la regola su una riga della richiesta 345 resta com era', () => {
        const css = conIlSuo('../css/zeiras.css', readFileSync(resolve(__dirname, '../css/zeiras.css'), 'utf8'));
        // deve fallire se: la carta cambia anche sul desktop
        expect(css).toContain('.zr-stat { flex-direction: row; flex-wrap: wrap; align-items: center;');
        expect(css).toContain('.zr-stat-row { flex: 0 1 auto; min-width: 0; margin-left: auto;');
    });

    it('T1.5 l ordine di lettura resta etichetta, poi numero', () => {
        act(() => radice.render(<StatCard label="Fatti" value="12" subtitle="57 % fatto" />));
        const etichetta = contenitore.querySelector('.zr-stat-label')!;
        const numero = contenitore.querySelector('.zr-stat-value')!;
        // deve fallire se: il numero passa prima dell'etichetta nel documento
        expect(etichetta.compareDocumentPosition(numero) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        expect(contenitore.textContent).toBe('Fatti1257 % fatto');
    });
});
