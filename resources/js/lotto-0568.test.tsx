import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SectionNav } from './zeiras/componenti';

// v5.63.0 (lotto 0568 del design system, tag ds-1796631540-a149). Richiesta 432 (voce 4849, zr-crm-31, zr-pm-70 07/12):
// il SectionNav, l'indice delle sezioni delle Impostazioni; le sue regole stanno nel suo CSS, fuori da zeiras.css.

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

const gruppi = [
    { id: 'vendite', label: 'UAT Vendite', items: [
        { id: 'pipeline', label: 'UAT Pipeline', href: '/impostazioni/pipeline' },
        { id: 'fasi', label: 'UAT Fasi', href: '/impostazioni/fasi' },
    ] },
    { id: 'dati', label: 'UAT Dati', items: [{ id: 'campi', label: 'UAT Campi', href: '/impostazioni/campi' }] },
    { id: 'vuoto', label: 'UAT Vuoto', items: [] },
];
const voce = (nome: string) => [...contenitore.querySelectorAll('a')].find((a) => a.textContent === nome)!;

describe('lotto 0568 · il SectionNav (richiesta 432)', () => {
    it('T1.1 un nav col suo nome, i gruppi con l’etichetta che nomina la lista, il gruppo vuoto non c’è', async () => {
        await act(async () => radice.render(<SectionNav label="UAT Impostazioni" groups={gruppi} current="fasi" />));
        const nav = contenitore.querySelector('nav');
        expect(nav?.getAttribute('aria-label')).toBe('UAT Impostazioni');
        const liste = contenitore.querySelectorAll('ul');
        expect(liste.length).toBe(2);
        for (const ul of liste) {
            const etichetta = document.getElementById(ul.getAttribute('aria-labelledby')!);
            expect(etichetta?.tagName).toBe('P');
        }
        expect(contenitore.textContent).not.toContain('UAT Vuoto');
        expect(contenitore.querySelectorAll('h1,h2,h3,h4').length).toBe(0);
    });

    it('T1.2 la voce aperta ha aria-current="page", in una sottopagina "true"; le altre niente', async () => {
        await act(async () => radice.render(<SectionNav label="UAT" groups={gruppi} current="fasi" />));
        expect(voce('UAT Fasi').getAttribute('aria-current')).toBe('page');
        expect(voce('UAT Pipeline').hasAttribute('aria-current')).toBe(false);
        await act(async () => radice.render(<SectionNav label="UAT" groups={gruppi} current="fasi" subpage />));
        expect(voce('UAT Fasi').getAttribute('aria-current')).toBe('true');
    });

    it('T1.3 con navigate un clic semplice non ricarica e chiama navigate con l’indirizzo assoluto; con Ctrl resta del browser', async () => {
        const navigate = vi.fn();
        await act(async () => radice.render(<SectionNav label="UAT" groups={gruppi} current="fasi" navigate={navigate} />));
        const semplice = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
        await act(async () => { voce('UAT Campi').dispatchEvent(semplice); });
        expect(semplice.defaultPrevented).toBe(true);
        expect(navigate).toHaveBeenCalledWith(new URL('/impostazioni/campi', location.href).href);
        navigate.mockClear();
        const conCtrl = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ctrlKey: true });
        await act(async () => { voce('UAT Campi').dispatchEvent(conCtrl); });
        expect(navigate).not.toHaveBeenCalled();
    });

    it('T1.4 senza voci non rende niente', async () => {
        await act(async () => radice.render(<SectionNav label="UAT" groups={[{ id: 'x', items: [] }]} />));
        expect(contenitore.innerHTML).toBe('');
    });

    it('T1.5 le regole .zr-secnav stanno nel CSS del SectionNav (voci alte 44 px), non in zeiras.css', () => {
        const suo = readFileSync(resolve(__dirname, '../css/zeiras/SectionNav.css'), 'utf8');
        expect(suo).toContain('.zr-secnav-item');
        expect(suo).toContain('min-height: 44px');
        expect(readFileSync(resolve(__dirname, '../css/zeiras.css'), 'utf8')).not.toContain('.zr-secnav');
        expect(readFileSync(resolve(__dirname, 'zeiras/SectionNav.js'), 'utf8')).toContain("import '../../css/zeiras/SectionNav.css';");
    });
});
