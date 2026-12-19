import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, onTestFinished } from 'vitest';
import { ColumnsMenu, RichTextField, SavedViewsMenu, SectionCard, SetupFlow } from './zeiras/componenti';

// v5.153.0 (voci 5363, 5355, 5356, 5358 e 5364; lotto 0638 del design system; richieste 565-569). Le misure vere, a 320, 390, 720 e
// 1280 px e col dito, le prova il banco del lotto (~/.local/share/zr-core/revisioni/banco-0638): qui le copie derivate e i moduli
// generati. Deve fallire se restano quelli del tag di prima.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const una = (testo: string, regola: string) => testo.split(regola).length - 1;

function monta(elemento: ReactElement): HTMLElement {
    const contenitore = document.body.appendChild(document.createElement('div'));
    const radice = createRoot(contenitore);
    act(() => radice.render(elemento));
    onTestFinished(() => { act(() => radice.unmount()); contenitore.remove(); });

    return contenitore;
}

describe('lotto 0638 del design system (richieste 565-569)', () => {
    it('nella barra della RichTextField Annulla e Ripeti stanno in un gruppo solo, gli ultimi due (richiesta 565)', () => {
        const barra = monta(<RichTextField label="Nota" value="" onChange={() => {}} />).querySelector('[role="toolbar"]')!;
        const pulsanti = [...barra.querySelectorAll('button')];
        const coppia = barra.querySelector('.zr-rte-pair')!;
        expect([...coppia.children]).toStrictEqual(pulsanti.slice(-2));
        expect(pulsanti.slice(-2).map((b) => b.getAttribute('aria-label')?.split(' ')[0])).toStrictEqual(['Annulla', 'Ripeti']);
        expect(una(leggi('css/zeiras/RichTextField.css'), '.zr-rte-pair { display: inline-flex;')).toBe(1);
    });

    it('il pulsante a sola icona nelle azioni di pagina non tiene il min-height dei 40 px (richiesta 566)', () => {
        for (const file of ['zeiras/bundle.css', 'css/bundle.css', 'css/zeiras.css']) {
            const misure = leggi(file).match(/:is\(\.zr-page-actions, \.zr-filterbar\) \.zr-btn-icon\.zr-btn-md:not\(\[role="dialog"\] \*, \.zr-menu \*\) \{ width: (\d+)px; height: (\d+)px; min-height: 0; \}/);
            expect(misure).not.toBeNull();
            expect(misure![1]).toBe(misure![2]);
        }
    });

    it('SetupFlow con noProgressText non scrive il conto sotto la barra, e la barra tiene il nome; senza, resta com\'era (richiesta 567)', () => {
        const passi = [{ id: 'a', title: 'Nome', content: 'uno' }, { id: 'b', title: 'Dati', content: 'due' }];
        const flusso = (senza?: boolean) => monta(<SetupFlow title="Avvio" steps={passi as never} step={0} onStepChange={() => {}} onSkip={() => {}} noProgressText={senza} onCreate={() => {}} />);
        const [prima, dopo] = [flusso(), flusso(true)];
        const nome = (dove: HTMLElement) => dove.querySelector('.zr-setup-rail [role="progressbar"]')?.getAttribute('aria-label');
        expect(prima.querySelector('.zr-setup-rail-n')?.textContent).toMatch(/\d su \d/);
        expect(dopo.querySelector('.zr-setup-rail-n')).toBeNull();
        expect(nome(dopo)).toBeTruthy();
        expect(nome(dopo)).toBe(nome(prima));
    });

    it('SectionCard porta i data-* sulla sezione e l\'id dato al titolo, da cui prende il nome (richiesta 568)', () => {
        const sezione = monta(<SectionCard title="Scadenze" headingId="scadenze" data-prova="si" />).querySelector('section')!;
        expect(sezione.getAttribute('data-prova')).toBe('si');
        expect(sezione.getAttribute('aria-labelledby')).toBe('scadenze');
        expect(sezione.querySelector('#scadenze')?.textContent).toBe('Scadenze');
        expect(sezione.hasAttribute('headingid')).toBe(false);
    });

    it('ColumnsMenu e SavedViewsMenu danno la misura al pulsante; senza size resta «md» (richiesta 569)', () => {
        const colonne = [{ key: 'nome', header: 'Nome' }] as never;
        const classi = (elemento: ReactElement) => monta(elemento).querySelector('button')!.classList;
        for (const [size, attesa] of [['sm', 'zr-btn-sm'], ['md', 'zr-btn-md'], [undefined, 'zr-btn-md']] as const) {
            expect([...classi(<ColumnsMenu columns={colonne} onChange={() => {}} size={size} />)]).toContain(attesa);
            expect([...classi(<SavedViewsMenu views={[]} size={size} />)]).toContain(attesa);
        }
    });
});
