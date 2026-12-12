import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { StepList } from './zeiras/componenti';

// Voce #5064 (v5.92.0): con zeiras.css gli stili di StepList arrivano dal suo CSS a parte, che il modulo importa accanto.
const conIlSuo = (file: string, testo: string) => (file.endsWith('/css/zeiras.css') ? `${testo}\n${readFileSync(resolve(__dirname, '../css/zeiras/StepList.css'), 'utf8')}` : testo);

// v5.66.0 (lotti 0572 e 0573 del design system, tag del lotto 0573). Richiesta 435 (voce 4853, sì di zr-pm-70 07/12):
// StepList variant="app", i passi come riquadri dei moduli (surface-raised) col numero semplice pine, senza quadrato,
// per il benvenuto di Finanze; senza la prop la forma della landing resta com'era. Lotto 0573: la correzione della 432,
// sotto i 720 px le voci della SectionNav vanno a capo invece di stare su una riga che scorre di lato.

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
const passi = [{ title: 'UAT Collega la banca', text: 'Un passo' }, { title: 'UAT Importa', text: 'Due passi' }];
const regola = (css: string, selettore: string) => {
    const i = css.indexOf(`${selettore} {`);
    return i < 0 ? '' : css.slice(i, css.indexOf('}', i) + 1);
};
const sotto720 = (css: string, file: string) => {
    const i = css.indexOf('@media (max-width: 719.98px) { /* sotto i 720 px le voci di ogni gruppo stanno in fila');
    expect(i, file).toBeGreaterThan(-1);
    return css.slice(i, css.indexOf('\n}', i));
};

describe('lotto 0572: StepList variant="app" (richiesta 435)', () => {
    it('T1.1 variant="app" dà alla lista la classe is-app; senza la prop e con "site" no', async () => {
        await act(async () => radice.render(<>
            <StepList steps={passi} variant="app" />
            <StepList steps={passi} />
            <StepList steps={passi} variant="site" />
        </>));
        const liste = [...contenitore.querySelectorAll('ol.zr-steps')];
        expect(liste.map((l) => l.classList.contains('is-app'))).toEqual([true, false, false]);
        expect(liste[0].querySelectorAll('li.zr-step')).toHaveLength(2);
    });

    for (const file of ['../css/zeiras.css', '../css/bundle.css']) {
        it(`T1.2 in ${file.slice(7)} il passo è un riquadro surface-raised con l ombra della carta`, () => {
            const css = conIlSuo(file, readFileSync(resolve(__dirname, file), 'utf8'));
            const passo = regola(css, '.zr-steps.is-app .zr-step');
            expect(passo).toContain('background: var(--surface-raised);');
            expect(passo).toContain('box-shadow: var(--shadow-card);');
            expect(passo).toContain(`border-radius: ${px(16)};`);
        });

        it(`T1.3 in ${file.slice(7)} il numero è semplice: pine, della misura dell etichetta, senza quadrato`, () => {
            const css = conIlSuo(file, readFileSync(resolve(__dirname, file), 'utf8'));
            const numero = regola(css, '.zr-steps.is-app .zr-step-n');
            expect(numero).toContain('color: var(--pine);');
            expect(numero).toContain('font-size: var(--text-label);');
            expect(numero).toContain('background: none;');
            expect(numero).toContain('width: auto;');
            expect(numero).toContain('border-radius: 0;');
        });

        it(`T1.4 in ${file.slice(7)} la forma della landing non cambia: le regole di .zr-step-n non nominano is-app`, () => {
            const css = conIlSuo(file, readFileSync(resolve(__dirname, file), 'utf8'));
            expect(regola(css, '.zr-step-n')).not.toBe('');
            expect(regola(css, '.zr-step-n')).not.toContain('is-app');
        });
    }
});

describe('lotto 0573: SectionNav sotto i 720 px va a capo (correzione della 432)', () => {
    for (const file of ['../css/zeiras/SectionNav.css']) {
        it(`T1.5 in ${file.slice(7)} le voci vanno a capo, niente riga che scorre né maschera`, () => {
            const css = conIlSuo(file, readFileSync(resolve(__dirname, file), 'utf8'));
            const blocco = sotto720(css, file);
            expect(regola(blocco, '  .zr-secnav-list')).toContain('flex-wrap: wrap;');
            expect(regola(blocco, '  .zr-secnav-list')).toContain('gap: var(--space-2);');
            expect(blocco).not.toContain('overflow-x');
            expect(blocco).not.toContain('mask-image');
            expect(blocco).not.toContain('nowrap');
        });
    }

    it('T1.6 il modulo della SectionNav non tiene più il codice dello scorrimento', () => {
        const js = readFileSync(resolve(__dirname, 'zeiras/SectionNav.js'), 'utf8');
        expect(js).not.toContain('scrollIntoView');
        expect(js).not.toContain('scrollLeft');
    });
});
