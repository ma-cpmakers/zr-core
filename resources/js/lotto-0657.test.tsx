// Lotto 0657 (voci 5478 e 5482, richieste 611 e 612): il DateField tiene in vista l'ora e i pulsanti, e lo stato vuoto dell'elenco in lista non prende le regole delle celle.
// Le misure vere, i tre motori e il calendario che scorre li prova il banco; qui il conto dello spazio, con le misure di un telefono da 390 px.
import { readFileSync } from 'node:fs';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DateField } from './zeiras/componenti';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Le parti del riquadro, in px: il calendario, e ciò che gli sta attorno (l'ora, i pulsanti, i margini). */
const CALENDARIO = 354;
const ATTORNO = 148;
const SINISTRA = 21;
let radice: Root;
let container: HTMLElement;
let campo = 0;

const alta = (el: Element): number => {
    const fit = el.closest('.zr-datefield-pop')?.classList.contains('is-fit');
    if (el.matches('.zr-cal')) return parseFloat((el as HTMLElement).style.height) || CALENDARIO + (fit ? 8 : 0);
    if (el.matches('.zr-datefield-pop')) return ATTORNO - (fit ? 8 : 0) + alta(el.querySelector('.zr-cal')!);
    if (el.matches('.zr-cal-head')) return fit ? 60 : 44;
    return el.matches('thead') ? 22 : el.matches('tr') ? 46 : el.matches('.zr-datefield-box') ? 44 : 2000; // chi contiene il campo non lo taglia
};

beforeEach(() => {
    container = document.body.appendChild(document.createElement('div'));
    radice = createRoot(container);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
        return new DOMRect(SINISTRA, this.matches('.zr-datefield-box') ? campo : 0, 348, alta(this));
    });
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(function (this: Element) {
        return this.matches('.zr-cal') ? CALENDARIO + 8 : 0;
    });
});

afterEach(() => {
    act(() => radice.unmount());
    container.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

function apri(alto: number, dove: number) {
    vi.stubGlobal('innerHeight', alto);
    campo = dove;
    act(() => radice.render(<DateField label="Inizio" mode="datetime" today="2026-12-20" onChange={() => undefined} />));
    act(() => container.querySelector<HTMLElement>('.zr-datefield-open')!.click());
    const riquadro = container.querySelector<HTMLElement>('.zr-datefield-pop')!;
    return { riquadro, calendario: riquadro.querySelector<HTMLElement>('.zr-cal')! };
}

describe('voce 5478: il riquadro del DateField dove lo spazio non basta', () => {
    it('T1.1 e T1.2 a metà pagina scorre solo il calendario, con l’ultima settimana a metà', () => {
        const { riquadro, calendario } = apri(844, 382);
        expect(riquadro.classList.contains('is-fit')).toBe(true);
        expect(riquadro.style.overflowY).toBe('');
        // 404 px sotto il campo, meno 140 attorno e 82 di intestazione: tre settimane e mezza da 46.
        expect(calendario.style.height).toBe(`${82 + 3.5 * 46}px`);
        expect(riquadro.style.top).toBe('432px');
        expect(calendario.querySelector('.zr-datefield-time, .zr-datefield-actions')).toBeNull();
        expect(riquadro.querySelector('.zr-datefield-time')).not.toBeNull();
        // Tenendo lo stesso posto, una nuova misura non cambia niente.
        act(() => radice.render(<DateField label="Inizio" mode="datetime" today="2026-12-20" onChange={() => undefined} hint="Nuovo" />));
        expect([riquadro.classList.contains('is-fit'), calendario.style.height, riquadro.style.top]).toEqual([true, '243px', '432px']);
    });

    it('T1.1 dove nessun lato basta per due settimane copre il campo, intero', () => {
        const { riquadro, calendario } = apri(640, 280);
        expect(riquadro.classList.contains('is-fit')).toBe(false);
        expect(calendario.style.height).toBe('');
        expect(riquadro.style.top).toBe(`${640 - 8 - 502}px`);
    });

    it('T1.5 dove ci sta intero non cambia niente', () => {
        expect(apri(844, 20).riquadro.style.cssText).toBe(`top: 70px; left: ${SINISTRA}px;`);
        act(() => radice.render(null));
        expect(apri(844, 734).riquadro.style.cssText).toBe(`top: ${734 - 6 - 502}px; left: ${SINISTRA}px;`);
    });

    it('con la tastiera del telefono aperta conta la finestra che si vede', () => {
        vi.stubGlobal('visualViewport', Object.assign(new EventTarget(), { offsetTop: 0, height: 500, scale: 1 }));
        const { riquadro, calendario } = apri(844, 20);
        expect(riquadro.classList.contains('is-fit')).toBe(true);
        expect(parseFloat(riquadro.style.top) + 140 + parseFloat(calendario.style.height)).toBeLessThanOrEqual(492);
    });

    it('un campo finito sotto la tastiera non porta il riquadro con sé (revisione, R1)', () => {
        vi.stubGlobal('visualViewport', Object.assign(new EventTarget(), { offsetTop: 0, height: 500, scale: 1 }));
        const { riquadro, calendario } = apri(844, 734);
        expect(parseFloat(riquadro.style.top)).toBeGreaterThanOrEqual(8);
        expect(parseFloat(riquadro.style.top) + 140 + parseFloat(calendario.style.height)).toBeLessThanOrEqual(492);
    });
});

describe('voce 5482: lo stato vuoto della DataTable in lista', () => {
    it('T1.1 e T1.2 la sua cella è larga, senza margini e col colore della tabella, nelle due forme', () => {
        const css = readFileSync('resources/css/zeiras/DataTable.css', 'utf8');
        const regole = css.match(/> td\[colspan\]:not\(#_\) \{[^}]*\}/g);
        expect(regole).toStrictEqual(Array(2).fill('> td[colspan]:not(#_) { flex: 1 1 100%; display: block; margin: 0; font-size: inherit; color: inherit; }'));
        // Le celle con `colspan` sono solo quella e, dalla voce #5973, lo scheletro dell'attesa senza righe: le righe coi dati non cambiano.
        expect(readFileSync('resources/js/zeiras/DataTable.js', 'utf8').match(/colSpan/g)).toHaveLength(2);
    });
});
