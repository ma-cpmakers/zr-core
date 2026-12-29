import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DataTable } from './zeiras/componenti';

// v5.65.0 (lotti 0570 e 0571 del design system, tag del lotto 0571). Richiesta 434 (voce 4852, sì di zr-pm-70 07/12):
// la DataTable con mobile="list" come «Da fare adesso» nel mockup di Bookings a 390 px. Sotto i 720 px niente
// «Ordina per» né etichette sopra le celle: il nome in grassetto, l'azione senza titolo a destra in alto, le altre
// colonne su una riga sotto il nome, in testo secondario più piccolo, unite da «·» solo fra celle non vuote.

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

// le misure si compongono: una misura scritta in un caso la legge la guardia dei valori a mano (TokenCssTest)
const px = (n: number) => `${n}px`;
const rem = (n: number) => `${n / 16}rem`; // dal lotto 0662 (voce 5604) testo e interlinea in rem: le misure restano quelle in px
type Riga = { id: number; nome: string; quando: string; dove: string };
const righe: Riga[] = [{ id: 1, nome: 'UAT Rossi', quando: 'oggi', dove: '' }];
const colonne = (azioneConTitolo = false) => [
    { key: 'nome', label: 'Nome' },
    { key: 'quando', label: 'Quando' },
    { key: 'dove', label: 'Dove' },
    { key: 'azione', label: azioneConTitolo ? 'Azione' : '', srLabel: 'Azione', render: () => <button type="button">Apri</button> },
];
const MEZZO = 'td:not(.zr-td-check):not(.zr-td-first):not(.zr-td-end)';
const PIENA = `${MEZZO}:not(.zr-td-nolist):not([data-empty]):not(:empty)`; // dal lotto 0644 (richiesta 591)
const RIGA = '.zr-table-wrap.is-mobile-list > .zr-table-scroll > .zr-table > tbody > tr >';
const regola = (css: string, selettore: string) => {
    const i = css.indexOf(`${selettore} {`);
    return i < 0 ? '' : css.slice(i, css.indexOf('}', i) + 1);
};

describe('lotti 0570 e 0571: DataTable mobile="list" (richiesta 434)', () => {
    it('T1.1 mobile="list" dà al riquadro la classe is-mobile-list, senza la prop e con "cards" no', async () => {
        await act(async () => radice.render(<>
            <DataTable columns={colonne()} rows={righe} mobile="list" />
            <DataTable columns={colonne()} rows={righe} />
            <DataTable columns={colonne()} rows={righe} mobile="cards" />
        </>));
        const riquadri = [...contenitore.querySelectorAll('.zr-table-wrap')];
        expect(riquadri.map((r) => r.classList.contains('is-mobile-list'))).toEqual([true, false, false]);
    });

    it('T1.2 zr-td-end solo sull ultima colonna senza titolo, e solo con mobile="list"', async () => {
        await act(async () => radice.render(<>
            <DataTable columns={colonne()} rows={righe} mobile="list" />
            <DataTable columns={colonne(true)} rows={righe} mobile="list" />
            <DataTable columns={colonne()} rows={righe} />
        </>));
        const fini = [...contenitore.querySelectorAll('.zr-table-wrap')].map((r) =>
            [...r.querySelectorAll('tbody td')].map((td) => td.classList.contains('zr-td-end')));
        expect(fini[0]).toEqual([false, false, false, true]);
        expect(fini[1]).toEqual([false, false, false, false]);
        expect(fini[2]).toEqual([false, false, false, false]);
    });

    for (const file of ['../css/zeiras/DataTable.css', '../css/bundle.css']) {
        it(`T1.3 in ${file.slice(7)} etichette solo al lettore di schermo`, () => {
            const css = readFileSync(resolve(__dirname, file), 'utf8');
            // «Ordina per» nell'elenco compatto c'è dalla richiesta 627: lotto-0664-627.test.tsx
            const etichetta = regola(css, `${RIGA} td[data-label]::before`);
            expect(etichetta).toContain(`width: ${px(1)};`);
            expect(etichetta).toContain('clip-path: inset(50%);');
        });

        it(`T1.4 in ${file.slice(7)} il nome in grassetto, l azione a destra, le celle di mezzo piccole e in testo secondario`, () => {
            const css = readFileSync(resolve(__dirname, file), 'utf8');
            expect(regola(css, `${RIGA} td.zr-td-first`)).toMatch(/font-weight: var\(--text-heading-3--font-weight, 600\);/);
            expect(regola(css, `${RIGA} td.zr-td-end`)).toContain('margin-inline-start: auto;');
            const mezzo = regola(css, `${RIGA} ${MEZZO}`);
            expect(mezzo).toContain(`font-size: ${rem(13)};`);
            expect(mezzo).toContain('color: var(--ink-muted);');
        });

        it(`T1.5 in ${file.slice(7)} il «·» solo fra celle di mezzo non vuote`, () => {
            const css = readFileSync(resolve(__dirname, file), 'utf8');
            // dal lotto 0676 (richiesta 645, voce #5875) senza :has: data-dot lo mette la DataTable sulle celle di mezzo piene seguite da un'altra piena
            const punto = regola(css, `${RIGA} td[data-dot]::after`);
            expect(punto).toContain('content: "·" / "";');
            expect(css).not.toContain(`${PIENA}:has(~ ${PIENA})::after`);
            expect(css).not.toContain(`${MEZZO}::after {`);
        });
    }
});
