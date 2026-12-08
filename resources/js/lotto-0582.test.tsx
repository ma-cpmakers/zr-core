import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Button, Disclosure } from './zeiras/componenti';

// v5.77.0 (richiesta 451, voce 4966; lotto 0582 del design system, tag ds-*; «Scala: Punti» di zr-project-2d): il
// Disclosure è un <details> col <summary> che ha le classi del Button; Esc dentro lo chiude e rende il fuoco al
// pulsante, e non arriva più in su (al Dialog che lo contiene).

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

const esc = (bersaglio: Element) => {
    const evento = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    act(() => { bersaglio.dispatchEvent(evento); });
    return evento;
};

describe('lotto 0582: Disclosure, un <details> aperto da un pulsante con l\'aspetto del Button (richiesta 451)', () => {
    it('T1.1 il summary ha le classi del Button con la stessa variante e la stessa misura', () => {
        act(() => radice.render(<><Button variant="primary" size="sm">Piccolo</Button><Disclosure summary="Scala: Punti" variant="primary" size="sm" icon="info">Contenuto</Disclosure></>));
        const pulsante = contenitore.querySelector('button')!;
        const sommario = contenitore.querySelector('details.zr-disclosure > summary')!;
        for (const classe of ['zr-btn', 'zr-btn-primary', 'zr-btn-sm']) {
            expect(pulsante.classList.contains(classe)).toBe(true);
            expect(sommario.classList.contains(classe)).toBe(true);
        }
        expect(sommario.textContent).toBe('Scala: Punti');
        expect(sommario.querySelectorAll('svg')).toHaveLength(2);
        expect(contenitore.querySelector('.zr-disclosure-body')!.textContent).toBe('Contenuto');
    });

    it('T1.1 senza variant e size: secondary e md', () => {
        act(() => radice.render(<Disclosure summary="Dettagli">x</Disclosure>));
        const sommario = contenitore.querySelector('summary')!;
        expect(sommario.className).toContain('zr-btn-secondary');
        expect(sommario.className).toContain('zr-btn-md');
    });

    it('T1.3 Esc nel contenuto chiude, rende il fuoco al pulsante e non arriva al Dialog', () => {
        let alDialog = 0;
        act(() => radice.render(<div onKeyDown={(e) => { if (e.key === 'Escape') alDialog++; }}><Disclosure summary="Scala: Punti" defaultOpen><button type="button">dentro</button></Disclosure></div>));
        const details = contenitore.querySelector('details')!;
        expect(details.open).toBe(true);
        const dentro = contenitore.querySelector('.zr-disclosure-body button') as HTMLButtonElement;
        dentro.focus();
        const evento = esc(dentro);
        expect(details.open).toBe(false);
        expect(document.activeElement).toBe(contenitore.querySelector('summary'));
        expect(evento.defaultPrevented).toBe(true);
        expect(alDialog).toBe(0);
    });

    it('T1.3 a pulsante chiuso, o con un Esc già usato dal contenuto, l\'Esc passa', () => {
        let alDialog = 0;
        act(() => radice.render(<div onKeyDown={(e) => { if (e.key === 'Escape') alDialog++; }}><Disclosure summary="Scala: Punti"><span>x</span></Disclosure></div>));
        expect(esc(contenitore.querySelector('summary')!).defaultPrevented).toBe(false);
        expect(alDialog).toBe(1);
        const details = contenitore.querySelector('details')!;
        details.open = true;
        const usato = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
        usato.preventDefault();
        act(() => { contenitore.querySelector('span')!.dispatchEvent(usato); });
        expect(details.open).toBe(true);
    });
});
