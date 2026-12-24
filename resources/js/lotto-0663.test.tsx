import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SetupFlow, type SetupField } from './zeiras/componenti';

// Voce 5635 (lotto 0663 del design system, richieste 621 e 622; da zr-aiboard #5634). La barra a 390 px, col testo normale e al
// 200 %, la prova il banco del lotto in Chromium; qui la regola che la mette su una riga e i limiti del campo data.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let container: HTMLElement;

beforeEach(() => {
    container = document.body.appendChild(document.createElement('div'));
    radice = createRoot(container);
});

afterEach(() => {
    act(() => radice.unmount());
    container.remove();
});

const css = readFileSync(resolve(__dirname, '..', 'zeiras/bundle.css'), 'utf8');
const oggi = new Date();
const giorno = (scarto: number) => {
    const d = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate() + scarto);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function apri(limiti: Partial<Extract<SetupField, { kind: 'date' }>>) {
    const campo = { key: 'scadenza', kind: 'date', label: 'Scadenza', onSave: () => undefined, ...limiti } as SetupField;
    act(() => radice.render(<SetupFlow title="Avvio" step={0} onStepChange={() => undefined} onSkip={() => undefined} onCreate={() => undefined}
        summary={[]} steps={[{ id: '1', title: 'Le date', done: false, fields: [campo] }]} />));
    act(() => container.querySelector<HTMLButtonElement>('.zr-datefield-open')!.click());
    const dialogo = document.querySelector<HTMLElement>('.zr-datefield [role="dialog"], [role="dialog"].zr-datefield-pop, [role="dialog"]')!;
    expect(dialogo).not.toBeNull();
    return [...dialogo.querySelectorAll<HTMLButtonElement>('.zr-datefield-actions button')].find((b) => b.textContent === 'Oggi')!;
}

describe('lotto 0663: SetupFlow a 390 px e il campo data coi limiti', () => {
    it('T1.1 sotto i 560 px la barra sta su una riga: Indietro a sinistra, Avanti a destra, e una frase sola sotto', () => {
        // dentro il blocco del componente stretto, e solo lì: sopra i 560 px niente cambia (rilievo della revisione)
        const inizio = css.indexOf('@container (max-width: 560px) {', css.indexOf('.zr-setup') );
        const stretto = css.slice(inizio, css.indexOf('\n}', inizio));
        const riga = '.zr-setup.has-bar .zr-setup-go { display: contents; }';
        expect(stretto).toContain('.zr-setup.has-bar .zr-setup-foot { justify-content: flex-end; gap: var(--space-2) var(--space-3); }');
        expect(stretto).toContain(riga);
        expect(stretto).toContain('.zr-setup.has-bar .zr-setup-foot > :first-child { margin-right: auto; }');
        // fuori dal blocco solo la copia per i browser di prima, sotto `@supports not (…) { @media (max-width: 720px) {`
        const fuori = css.slice(0, inizio) + css.slice(inizio + stretto.length);
        const altrove = fuori.indexOf(riga);
        expect(fuori.lastIndexOf('@supports not ', altrove)).toBeGreaterThan(fuori.lastIndexOf('\n}', altrove));
        expect(fuori.indexOf(riga, altrove + 1)).toBe(-1);
        // con la frase che dice perché Avanti aspetta, quella del salvataggio resta solo per il lettore di schermo
        expect(stretto).toMatch(/\.zr-setup\.has-bar \.zr-setup-foot:has\(\.zr-setup-block\) > \.zr-setup-status \{ position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset\(50%\);/);
    });

    it('T2.1 un campo date con min dopo oggi: «Oggi» non si sceglie (deve fallire se SetupFlow non passa min al DateField)', () => {
        expect(apri({ min: giorno(10) }).disabled).toBe(true);
    });

    it('T2.2 un campo date con max prima di oggi: «Oggi» non si sceglie', () => {
        expect(apri({ max: giorno(-10) }).disabled).toBe(true);
    });

    it('T2.3 senza limiti, o con oggi dentro, «Oggi» si sceglie: niente cambia', () => {
        expect(apri({}).disabled).toBe(false);
        act(() => radice.unmount());
        radice = createRoot(container);
        expect(apri({ min: giorno(-1), max: giorno(1) }).disabled).toBe(false);
    });
});
