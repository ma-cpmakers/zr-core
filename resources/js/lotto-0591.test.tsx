import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { StatCard } from './zeiras/componenti';

// v5.94.0 (richiesta 458, voce #5030; lotto 0591 del design system; gli indicatori della chiusura dello Sprint di
// zr-project, sì di zr-pm-ac 13/12): la StatCard ha il numero in alto a sinistra e l'etichetta sotto a ogni larghezza,
// non più solo fino a 720 px (richiesta 454), nel riquadro basso del mockup (8 px sopra e sotto, 12 ai lati, 4 fra le
// righe). Le misure vere (390, 720, 900, 1280, 320 col testo al 200%, due tessere con un'etichetta su due righe) stanno
// nel banco del lotto, con gli esiti e gli scatti sulla voce #5030 (uat-cornice non ha StatCard): qui le regole e
// l'ordine di lettura.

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

// Con zeiras.css gli stili di StatCard arrivano dal suo CSS a parte (voce #5064, v5.92.0).
const css = (file: string) => {
    const testo = readFileSync(resolve(__dirname, file), 'utf8');
    return file.endsWith('/css/zeiras.css') ? `${testo}\n${readFileSync(resolve(__dirname, '../css/zeiras/StatCard.css'), 'utf8')}` : testo;
};

describe('lotto 0591: la StatCard col numero sopra a ogni larghezza (richiesta 458)', () => {
    it.each(['../css/zeiras.css', '../css/bundle.css', '../zeiras/bundle.css'])(
        'T1.1 T1.2 T1.3 in %s la carta è in colonna, bassa, col numero primo, senza una regola che valga solo al telefono',
        (file) => {
            const c = css(file);
            // deve fallire se: sopra i 720 px la carta resta su una riga col numero a destra (richiesta 345)
            expect(c).toContain('.zr-stat { flex-direction: column; flex-wrap: nowrap; align-items: stretch; gap: var(--space-1); padding: var(--space-2) var(--space-3); }');
            expect(c).toMatch(/\.zr-stat-row \{ order: -1; min-width: 0; align-items: center; flex-wrap: wrap; justify-content: flex-start;/);
            expect(c).not.toContain('flex-direction: row; flex-wrap: wrap; align-items: center;');
            expect(c).not.toMatch(/margin-left: auto;[^}\n]*\} \/\* numero e andamento/);
            // deve fallire se: la colonna vale ancora solo fino a 720 px
            expect(c).not.toMatch(/@media \(max-width: 720px\) \{ \.zr-stat \{/);
            // deve fallire se: l'etichetta, il sottotitolo o la variazione tornano a crescere (flex: 1 1 …) e in una carta
            // allungata dalla griglia scendono lontano dal numero
            expect(c).not.toMatch(/\.zr-stat-(top|foot|sub) \{[^}]*flex: 1 1/);
        },
    );

    it('T1.4 l ordine di lettura resta etichetta, poi numero, poi sottotitolo e variazione', () => {
        act(() => radice.render(<StatCard label="punti completati su 27" value="19" subtitle="70 % fatto" delta={4} deltaLabel="rispetto allo Sprint di prima" />));
        const etichetta = contenitore.querySelector('.zr-stat-label')!;
        const numero = contenitore.querySelector('.zr-stat-value')!;
        // deve fallire se: il numero passa prima dell'etichetta nel documento (l'ordine visivo lo fa order: -1)
        expect(etichetta.compareDocumentPosition(numero) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        expect(contenitore.textContent?.startsWith('punti completati su 2719')).toBe(true);
    });
});
