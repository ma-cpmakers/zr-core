import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppShell, MODULES_NAV } from './zeiras/componenti';

// v5.47.0 (lotto 0557 del design system, tag ds-1796528505-f9f1). Richiesta 418 (voce 4612): Project senza «Presto» nel
// menu dei moduli del design system. Richiesta 419 (voce 4790): nel menu Moduli a 208 px ogni voce sta su una riga, il nome
// che non ci sta finisce in «…» e resta intero nel title del nome e per il lettore di schermo.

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
    finestra(1024);
});

const finestra = (larghezza: number) => (window as unknown as { happyDOM: { setViewport: (misura: { width: number; height: number }) => void } }).happyDOM.setViewport({ width: larghezza, height: 800 });

const lungo = 'Gestione dei progetti e delle attività della squadra commerciale';

describe('lotto 0557 del design system nel pacchetto (voci 4612 e 4790)', () => {
    it('T1.1 Project nel menu dei moduli del design system non è più «Presto» (richiesta 418)', () => {
        const voci = (MODULES_NAV as { items: { id: string; soon?: boolean }[] }).items;
        const project = voci.find((v) => v.id === 'project');
        expect(project).toBeDefined();
        // deve fallire se: Project porta ancora soon
        expect(project?.soon).toBeFalsy();
    });

    it('T1.2 nel menu Moduli il nome lungo ha il title intero sul nome e non sulla voce (richiesta 419)', () => {
        // Nella barra larga, da 1280 px: fra 720,02 e 1279 (la barra a icone del lotto 0629, voce #5203) il title sta anche sulla
        // voce, col nome, perché il nome non si vede; happy-dom di suo è largo 1024.
        finestra(1280);
        act(() => radice.render(
            <AppShell nav={[
                { group: 'Moduli', products: true, items: [{ id: 'crm', label: lungo, icon: 'board' }, { id: 'project', label: 'Project', icon: 'gantt', soon: true }] },
                { group: 'Lavoro', items: [{ id: 'oggi', label: 'Oggi', icon: 'board' }] },
            ]} active="crm">
                <p>contenuto</p>
            </AppShell>,
        ));
        const nomi = [...contenitore.querySelectorAll('.zr-nav-group.is-products .zr-nav-label')];
        const nome = nomi.find((n) => n.textContent === lungo);
        expect(nome?.getAttribute('title')).toBe(lungo);
        // deve fallire se: il title sta sulla voce, e il lettore di schermo sente il nome due volte
        expect(nome?.closest('a, button')?.hasAttribute('title')).toBe(false);
        // fuori dal menu Moduli il nome prende il title dalla richiesta 463 (lotto 0590): una riga sola, con «…» quando non ci sta
        const oggi = [...contenitore.querySelectorAll('.zr-nav-label')].find((n) => n.textContent === 'Oggi');
        expect(oggi?.getAttribute('title')).toBe('Oggi');
        expect(oggi?.closest('a, button')?.hasAttribute('title')).toBe(false);
    });

    it('T1.3 nel CSS del pacchetto il nome del menu Moduli sta su una riga con «…», e va a capo solo nella barra stretta (richiesta 419)', () => {
        const css = readFileSync(resolve(__dirname, '../css/zeiras.css'), 'utf8');
        const regola = /\.zr-nav-group\.is-products \.zr-nav-label,\s*\.zr-product-menu \.zr-nav-label \{([^}]*)\}/.exec(css)?.[1] ?? '';
        expect(regola).toContain('white-space: nowrap');
        expect(regola).toContain('text-overflow: ellipsis');
        expect(css).toContain('@container zr-moduli');
    });
});
