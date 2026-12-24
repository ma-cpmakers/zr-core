import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, onTestFinished } from 'vitest';
import { Checkbox, DataTable, RichTextField } from './zeiras/componenti';

// v5.154.0 (voci 5368, 5369, 5370 e 5371; lotto 0639 del design system; richieste 570-573). Le misure vere, a 320, 390, 720 e
// 1280 px, col dito e col testo al 200%, le prova il banco del lotto (~/.local/share/zr-core/revisioni/banco-0639): qui le copie
// derivate e i moduli generati. Deve fallire se restano quelli del tag di prima.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const una = (testo: string, regola: string) => testo.split(regola).length - 1;
const TRATTINO = 'M5 12h14';

function monta(elemento: ReactElement): HTMLElement {
    const contenitore = document.body.appendChild(document.createElement('div'));
    const radice = createRoot(contenitore);
    act(() => radice.render(elemento));
    onTestFinished(() => { act(() => radice.unmount()); contenitore.remove(); });

    return contenitore;
}

const segni = (dove: Element) => [...dove.querySelectorAll('.zr-check-box path')].map((segno) => segno.getAttribute('d'));

describe('lotto 0639 del design system (richieste 570-573)', () => {
    it('il separatore della RichTextField sta prima di Annulla e Ripeti, e in fondo alla riga non si vede (richiesta 570)', () => {
        const barra = monta(<RichTextField label="Nota" value="" onChange={() => {}} />).querySelector('[role="toolbar"]')!;
        expect(barra.querySelector('.zr-rte-sep')?.nextElementSibling).toBe(barra.querySelector('.zr-rte-pair'));
        expect(barra.querySelector('.zr-rte-sep')?.hasAttribute('data-line-end')).toBe(false);
        expect(una(leggi('css/zeiras/RichTextField.css'), '.zr-rte-sep[data-line-end] { visibility: hidden; }')).toBe(1);
        expect(leggi('js/zeiras/RichTextField.js')).toContain("toggleAttribute('data-line-end'");
    });

    it('la casella selezionata in parte mostra un trattino, quella selezionata la spunta (richiesta 571)', () => {
        const parte = monta(<Checkbox label="Tutti" checked={false} indeterminate onChange={() => {}} />);
        expect(segni(parte)).toStrictEqual([TRATTINO]);
        expect(parte.querySelector('input')!.indeterminate).toBe(true);
        expect(segni(monta(<Checkbox label="Tutti" checked onChange={() => {}} />))).not.toContain(TRATTINO);
        expect(una(leggi('css/zeiras.css'), '.zr-check input:not(:checked):not(:indeterminate) + .zr-check-box > .zr-icon { visibility: hidden; }')).toBe(1);
    });

    it.each([[[], false, false], [['a'], false, true], [['a', 'b'], true, false]])('«Seleziona tutti» della DataTable con %j scelte (richiesta 571)', (scelte, tutte, inParte) => {
        const tabella = monta(<DataTable selectable selected={scelte} onSelect={() => {}} columns={[{ key: 'nome', header: 'Nome' }] as never} rows={[{ id: 'a', nome: 'Uno' }, { id: 'b', nome: 'Due' }]} />);
        for (const casella of [tabella.querySelector('thead .zr-check')!, tabella.querySelector('.zr-table-selectall .zr-check')!]) {
            expect(casella.querySelector('input')!.checked).toBe(tutte);
            expect(casella.querySelector('input')!.indeterminate).toBe(inParte);
            expect(segni(casella).includes(TRATTINO)).toBe(inParte);
        }
    });

    it('la voce lunga della barra laterale va a capo senza il limite di due righe (richiesta 572)', () => {
        for (const file of ['zeiras/bundle.css', 'css/bundle.css', 'css/zeiras.css']) {
            expect(una(leggi(file), '.zr-nav-group:not(.is-products) .zr-nav-item > .zr-nav-label { flex: 1 1 100%; white-space: normal; overflow-wrap: normal; }')).toBe(1);
            expect(leggi(file)).not.toMatch(/zr-nav-label \{[^}]*line-clamp/);
        }
    });

    it('a schede il nome resta accanto alla casella e alla maniglia con un rientro, e gli stili del TreeTable restano nel suo CSS (richiesta 573)', () => {
        // Un rientro, non un riquadro a parte: col riquadro il dito accanto alla casella apriva la riga (riga AT.11 di uat-cornice).
        const casella = 'td.zr-td-check + td { padding-inline-start: calc(';
        const maniglia = 'td.zr-tt-hd:not(:empty) + td { padding-inline-start: calc(';
        expect([una(leggi('css/zeiras.css'), casella), una(leggi('css/zeiras/TreeTable.css'), maniglia)]).toStrictEqual([2, 2]);
        expect(leggi('css/bundle.css')).not.toMatch(/zr-td-check[^{}]*\+ td \{[^}]*flow-root/);
        expect(leggi('css/zeiras.css')).not.toContain('zr-tt-hd');
    });
});
