import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { StatCard } from './zeiras/componenti';

// v5.81.0 (richiesta 454, voce 4971; lotto 0585 del design system, tag ds-1796751448-b0c0; gli indicatori di Project,
// zr-project-2d): fino a 720 px di finestra la StatCard mette il numero in alto a sinistra e l'etichetta sotto, uguale
// in ogni tessera; sopra restava su una riga fino alla v5.93.0 (dalla v5.94.0, richiesta 458, è in colonna a ogni
// larghezza). L'ordine di lettura resta etichetta, poi numero. Le misure vere (390, 720,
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

describe('lotto 0585: la StatCard al telefono (richiesta 454)', () => {
    // T1.1-T1.3 (la colonna solo fino a 720 px, la riga sopra) li supera la v5.94.0: dal lotto 0591 (richiesta 458) la
    // carta è in colonna a ogni larghezza, e lo prova lotto-0591.test.tsx.
    it('T1.5 l ordine di lettura resta etichetta, poi numero', () => {
        act(() => radice.render(<StatCard label="Fatti" value="12" subtitle="57 % fatto" />));
        const etichetta = contenitore.querySelector('.zr-stat-label')!;
        const numero = contenitore.querySelector('.zr-stat-value')!;
        // deve fallire se: il numero passa prima dell'etichetta nel documento
        expect(etichetta.compareDocumentPosition(numero) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        expect(contenitore.textContent).toBe('Fatti1257 % fatto');
    });
});
