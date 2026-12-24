import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AssistantNav } from './zeiras/componenti';

// Voce #5198 (lotto 0610 del design system, richiesta 498, sì di zr-pm-ac: Decisione 41254 del 16/12, «il mockup unico è la
// specifica»): la barra laterale dell'AppShell come nel mockup unico. Spazi verticali più stretti (a 1440×900 la barra non
// scorre), titoli dei gruppi e soprattitoli a 12 px, il contatore a peso 500, la voce dell'assistente su una riga con «…» e il
// testo intero nel suggerimento. Le misure dal vivo (alta 44, non scorre, il piede entro 900) le prova la UAT in Chromium.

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

const px = (n: number) => `${n}px`; // le misure scritte così: la guardia dei valori a mano legge anche i casi
const rem = (n: number) => `${n / 16}rem`; // dal lotto 0662 (voce 5604) testo e interlinea in rem: le misure restano quelle in px
const css = (file: string) => readFileSync(resolve(__dirname, file), 'utf8');
const regola = (t: string, sel: string) => {
    for (let i = t.indexOf(`${sel} {`); i >= 0; i = t.indexOf(`${sel} {`, i + 1)) {
        const prima = t.slice(0, i).trimEnd();
        if (prima === '' || /(\}|\*\/|\{)$/.test(prima)) return t.slice(i, t.indexOf('}', i) + 1);
    }
    return '';
};
const fogli = ['../zeiras/bundle.css', '../css/zeiras.css'];

describe('lotto 0610: la barra laterale come nel mockup unico (richiesta 498)', () => {
    it('T1.1 gli spazi verticali: barra gap 8 e padding 16/12/12, marchio senza padding sopra e riga 0 6 12, gruppi a 12 con 8 sopra', () => {
        for (const file of fogli) {
            const t = css(file);
            expect(regola(t, '.zr-side')).toContain('gap: var(--space-2); padding: var(--space-4) var(--space-3) var(--space-3);');
            expect(regola(t, '.zr-nav')).toContain('gap: var(--space-3); flex: 1; margin-top: var(--space-2);');
            expect(regola(t, '.zr-brand-v2')).toContain('padding: 0;');
            expect(regola(t, '.zr-brand-row')).toContain('padding: 0 var(--space-1-5) var(--space-3);');
        }
    });

    it('T1.2 T1.3 titoli dei gruppi e soprattitoli a 12 px, il nome dell\'azienda a peso 500', () => {
        for (const file of fogli) {
            const t = css(file);
            expect(regola(t, '.zr-nav-title')).toContain(`font-size: ${rem(12)}; line-height: max(${px(16)}, 1.33em); font-weight: 600;`); // interlinea che cresce col testo dalla richiesta 619
            expect(regola(t, '.zr-product-over')).toContain(`font-size: ${rem(12)}; line-height: ${rem(14)}; font-weight: 600;`);
            expect(regola(t, '.zr-ws-company')).toContain(`font-size: ${rem(12)}; line-height: ${rem(14)}; font-weight: 500;`);
        }
    });

    it('T1.4 il contatore delle voci a peso 500, il resto com\'era', () => {
        for (const file of fogli) {
            expect(regola(css(file), '.zr-count')).toContain(`font-size: ${rem(12)}; line-height: ${rem(16)}; font-weight: 500;`);
        }
    });

    it('T1.5 nome e riga sotto dell\'assistente su una riga ciascuno con «…», senza andare a capo', () => {
        for (const file of ['../zeiras/bundle.css', '../css/zeiras/AssistantNav.css']) { // zeiras.css lascia la regola al CSS del componente
            const t = css(file);
            expect(regola(t, '.zr-asst-name, .zr-asst-label small')).toContain('overflow: hidden; text-overflow: ellipsis; white-space: nowrap;');
            expect(regola(t, '.zr-asst-label small')).not.toContain('overflow-wrap: anywhere');
        }
    });

    it('T1.5 il testo intero (nome · riga sotto) è nel suggerimento della voce, link o testo, e il nome accessibile resta il testo', async () => {
        const ruolo = 'UAT Responsabile della segreteria commerciale di tutte le sedi';
        await act(async () => radice.render(<AssistantNav assistants={[
            { id: 'a', assistant: 'ivy', role: ruolo, href: '/azienda/agenti/ivy' },
            { id: 'b', assistant: 'ivy', name: 'UAT Senza link', role: ruolo },
        ]} />));
        const [link, testo] = [...contenitore.querySelectorAll<HTMLElement>('.zr-asst-label')];
        expect(link.tagName).toBe('A');
        expect(link.getAttribute('title')).toMatch(new RegExp(`^Ivy · ${ruolo} \\(.+\\)$`));
        expect(link.textContent).toBe(`Ivy${ruolo}`);
        expect(testo.tagName).toBe('SPAN');
        expect(testo.getAttribute('title')).toBe(`UAT Senza link · ${ruolo}`);
    });
});
