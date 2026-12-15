import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Dialog, FilterBar, LabelsProvider } from './zeiras/componenti';

// Voce #5158 (lotto 0605 del design system, richiesta 491 di zr-project via zr-pm-ac, 15/12): con activeFilters il
// pannello di «Filtra» chiuso resta montato (i controlli del modulo tengono ciò che c'è scritto) ma non è un dialogo:
// niente role="dialog" né nome finché non si apre. Aperto è il dialogo non modale «Filtri» di prima. Così il primo
// [role=dialog] di una pagina con la barra chiusa e un Dialog aperto è il Dialog.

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

const filtra = () => contenitore.querySelector<HTMLButtonElement>('.zr-filter-toggle')!;
const pannello = () => contenitore.querySelector<HTMLElement>('.zr-filter-panel')!;
const campo = () => pannello().querySelector<HTMLInputElement>('input[aria-label="UAT Nome"]')!;
const barra = () => (
    <FilterBar activeFilters={[{ id: 1, label: 'Stato: attivi', onRemove: vi.fn() }]}>
        <input aria-label="UAT Nome" type="text" />
    </FilterBar>
);
/** «Filtra» dalla tastiera: un clic senza puntatore (detail 0), come Invio o Spazio sul pulsante. */
const premi = () => act(() => {
    filtra().dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
});

describe('lotto 0605: il pannello chiuso di «Filtra» non è un dialogo (richiesta 491)', () => {
    it('T1.1 chiuso: nessun role="dialog" nella barra, il pannello c’è (hidden) e il campo tiene ciò che c’è scritto', () => {
        act(() => radice.render(barra()));
        // deve fallire se: il pannello chiuso ha ancora role="dialog" o aria-label
        expect(contenitore.querySelector('[role="dialog"]')).toBeNull();
        expect(pannello().hidden).toBe(true);
        expect(pannello().hasAttribute('aria-label')).toBe(false);
        premi();
        const prima = campo();
        prima.value = 'UAT scritto';
        premi();
        expect(pannello().hidden).toBe(true);
        expect(contenitore.querySelector('[role="dialog"]')).toBeNull();
        // deve fallire se: chiudendo il pannello il campo dei children si smonta e perde il valore
        expect(campo()).toBe(prima);
        expect(campo().value).toBe('UAT scritto');
    });

    for (const [lingua, nome] of [['it', 'Filtri'], ['en', 'Filters'], ['es', 'Filtros']] as const) {
        it(`T1.2 aperto (${lingua}): dialogo non modale «${nome}», aria-controls lo indica, il fuoco al primo controllo`, () => {
            act(() => radice.render(<LabelsProvider lang={lingua}>{barra()}</LabelsProvider>));
            premi();
            // deve fallire se: aperto il pannello non è un dialogo con nome
            expect(pannello().hidden).toBe(false);
            expect(pannello().getAttribute('role')).toBe('dialog');
            expect(pannello().getAttribute('aria-label')).toBe(nome);
            expect(pannello().hasAttribute('aria-modal')).toBe(false);
            expect(filtra().getAttribute('aria-controls')).toBe(pannello().id);
            expect(filtra().getAttribute('aria-expanded')).toBe('true');
            expect(document.activeElement).toBe(campo());
            act(() => {
                campo().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
            });
            expect(pannello().hidden).toBe(true);
            expect(pannello().hasAttribute('role')).toBe(false);
            expect(document.activeElement).toBe(filtra());
        });
    }

    it('T1.3 la barra chiusa e un Dialog aperto: il primo [role=dialog] del documento è il Dialog', () => {
        act(() => radice.render(
            <>
                {barra()}
                <Dialog open title="UAT Nuovo progetto" onClose={() => {}}>
                    <p>UAT contenuto</p>
                </Dialog>
            </>,
        ));
        const primo = document.querySelector<HTMLElement>('[role="dialog"]');
        // deve fallire se: il primo dialogo è il pannello di «Filtra»
        expect(primo).not.toBeNull();
        expect(primo!.classList.contains('zr-filter-panel')).toBe(false);
        expect(primo!.textContent).toContain('UAT Nuovo progetto');
    });
});
