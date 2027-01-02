import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Tabs } from './zeiras/componenti';

// v5.64.0 (lotto 0569 del design system, tag del lotto). Richiesta 433 (voce 4850, sì di zr-pm-70 07/12): i Tabs sm
// come nel mockup di Project, la fila con 2 px di margine e le voci alte 32; md e sottolineato non cambiano.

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
const voci = ['UAT Rischi', 'UAT Stakeholder', 'UAT Cambiamenti'];
// la regola il cui selettore è proprio questo, non una che lo contiene in coda (lotto 0608: «.zr-board-subviews .zr-seg {»)
const inizio = (css: string, selettore: string) => {
    for (let i = css.indexOf(`${selettore} {`); i >= 0; i = css.indexOf(`${selettore} {`, i + 1)) {
        const prima = css.slice(0, i).trimEnd();
        if (prima === '' || /(\}|\*\/|\{)$/.test(prima)) return i;
    }
    return -1;
};
const regola = (css: string, selettore: string) => {
    const i = inizio(css, selettore);
    return i < 0 ? '' : css.slice(i, css.indexOf('}', i) + 1);
};

describe('lotto 0569: Tabs sm (richiesta 433)', () => {
    it('T1.1 size="sm" dà alla fila la classe is-sm, senza size e sottolineata no', async () => {
        await act(async () => radice.render(<><Tabs items={voci} size="sm" aria-label="sm" /><Tabs items={voci} aria-label="md" /><Tabs items={voci} variant="underline" aria-label="und" /></>));
        const file = [...contenitore.querySelectorAll('.zr-seg:not(.is-measure)')];
        expect(file.map((f) => f.classList.contains('is-sm'))).toEqual([true, false, false]);
    });

    for (const file of ['../css/zeiras.css', '../css/bundle.css']) {
        it(`T1.1 in ${file.slice(7)} la fila sm ha 2 px di margine e le voci sm sono alte 32, col testo a 13 e il margine di prima`, () => {
            const css = readFileSync(resolve(__dirname, file), 'utf8');
            expect(regola(css, '.zr-seg.is-sm')).toContain(`padding: ${px(2)};`);
            const voce = regola(css, '.zr-seg.is-sm .zr-seg-item');
            expect(voce).toContain(`min-height: ${rem(32)};`);
            expect(voce).toContain(`font-size: ${rem(13)};`);
            expect(voce).toMatch(/padding: 0 var\(--space-2-5\);/);
            expect(voce).not.toContain(px(26));
        });

        it(`T1.4 in ${file.slice(7)} la fila md resta a space-1 e il sottolineato vince sul sm (viene dopo)`, () => {
            const css = readFileSync(resolve(__dirname, file), 'utf8');
            expect(regola(css, '.zr-seg')).toMatch(/padding: var\(--space-1\);/);
            expect(regola(css, '.zr-seg-item')).toContain(`min-height: ${rem(32)};`);
            expect(css.indexOf('.zr-seg.is-underline {')).toBeGreaterThan(css.indexOf('.zr-seg.is-sm {'));
            expect(css.indexOf('.zr-seg.is-underline .zr-seg-item {')).toBeGreaterThan(css.indexOf('.zr-seg.is-sm .zr-seg-item {'));
        });
    }
});
