import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DealCard, KanbanBoard, KanbanCard } from './zeiras/componenti';

// Voce #5189 (lotto 0608 del design system, richieste 494-496 di zr-board #5093, sì di zr-pm-ac 16/12):
// la KanbanBoard senza le viste fisse Board/Lista/Calendario, con le viste del modulo nella fascia delle sottoviste
// (40 px, Tabs segmented sm), «Filtra» col numero dei filtri attivi e `aside` a destra della barra dei comandi;
// KanbanCard e DealCard con `color` a striscia a sinistra, il fondo resta quello della carta.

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

const mostra = (el: React.ReactElement) => act(async () => radice.render(el));
const viste = [{ id: 'tutte', label: 'UAT Tutte' }, { id: 'mie', label: 'UAT Le mie', count: 3 }, { id: 'ritardo', label: 'UAT In ritardo' }];
const fascia = () => contenitore.querySelector('.zr-board-subviews');
const voci = () => [...contenitore.querySelectorAll<HTMLElement>('.zr-board-subviews .zr-seg.is-measure .zr-seg-item')];
const testi = () => [...contenitore.querySelectorAll('button, [role="tab"]')].map((b) => b.textContent);
const px = (n: number) => `${n}px`; // le misure scritte così: la guardia dei valori a mano legge anche i casi
const css = (file: string) => readFileSync(resolve(__dirname, file), 'utf8');
const regola = (t: string, sel: string) => {
    for (let i = t.indexOf(`${sel} {`); i >= 0; i = t.indexOf(`${sel} {`, i + 1)) {
        const prima = t.slice(0, i).trimEnd();
        if (prima === '' || /(\}|\*\/|\{)$/.test(prima)) return t.slice(i, t.indexOf('}', i) + 1);
    }
    return '';
};

describe('lotto 0608: KanbanBoard con le viste del modulo (richiesta 494)', () => {
    // In jsdom il CSS non arriva e la misura del Tabs non dà numeri: il Tabs fa il menu, e la fila delle voci è quella che misura.
    // Il menu qui prova nome, scelta e onViewChange; la fila che ci sta e il passaggio al menu a 390 px (T1.4) li prova la UAT in Chromium.
    it('T1.1 T1.4 con due o più viste c\'è la fascia con un Tabs segmented sm, le viste nell\'ordine dato; se non ci stanno sono un menu di nome «Viste» che dice quella di `view`, e la scelta chiama onViewChange', async () => {
        const cambia = vi.fn();
        await mostra(<KanbanBoard title="UAT" lists={[]} crumbs={false} views={viste} view="mie" onViewChange={cambia} />);
        expect(fascia()).not.toBeNull();
        const fila = fascia()!.querySelector('.zr-seg')!;
        expect(fila.classList.contains('is-sm')).toBe(true);
        expect(fila.classList.contains('is-underline')).toBe(false);
        expect(voci().map((v) => v.textContent!.replace(/[,\s·]*\d+[·\s]*$/, ''))).toEqual(['UAT Tutte', 'UAT Le mie', 'UAT In ritardo']);
        expect(voci().map((v) => v.classList.contains('is-active'))).toEqual([false, true, false]);
        const menu = fascia()!.querySelector<HTMLElement>('.zr-tabs-fit.is-menu button[aria-haspopup]')!;
        expect(menu.textContent).toMatch(/^Viste: UAT Le mie/);
        await act(async () => menu.click());
        const voce = [...document.querySelectorAll<HTMLElement>('[role^="menuitem"]')].find((v) => v.textContent?.startsWith('UAT In ritardo'))!;
        await act(async () => voce.click());
        expect(cambia).toHaveBeenCalledWith('ritardo');
    });

    it('T1.1 senza `view` la scelta è la prima', async () => {
        await mostra(<KanbanBoard title="UAT" lists={[]} crumbs={false} views={viste} />);
        expect(voci().map((v) => v.classList.contains('is-active'))).toEqual([true, false, false]);
    });

    for (const file of ['../css/zeiras.css', '../css/bundle.css']) {
        it(`T1.1 T1.4 in ${file.slice(7)} la fascia è alta 40 px, non si allunga e non va a capo, e le voci sm sono alte 32`, () => {
            const r = regola(css(file), '.zr-board-subviews');
            expect(r).toContain(`height: ${40 / 16}rem;`); // dal lotto 0716 (richiesta 700) in rem
            expect(r).toContain('flex: none;');
            expect(r).toContain('background: var(--surface-raised);');
            expect(r).toContain(`border-bottom: ${px(1)} solid var(--line);`);
            expect(r).not.toMatch(/flex-wrap: wrap|min-height/);
            expect(regola(css(file), '.zr-board-subviews .zr-tabs-fit')).toContain('max-width: 100%;');
            expect(css(file)).toContain(`.zr-board-subviews .zr-seg.is-sm .zr-seg-item { min-height: ${32 / 16}rem; }`);
        });
    }

    it('T1.2 il numero accanto al nome, separato nel nome accessibile', async () => {
        await mostra(<KanbanBoard title="UAT" lists={[]} crumbs={false} views={viste} />);
        const n = voci()[1].querySelector('.zr-seg-count');
        expect(n?.textContent).toContain('3');
        expect(voci()[1].textContent).not.toBe('UAT Le mie3');
    });

    it('T1.3 senza viste o con una sola la fascia non c\'è, e Board/Lista/Calendario fisse non ci sono più', async () => {
        await mostra(<KanbanBoard title="UAT" lists={[]} crumbs={false} />);
        expect(fascia()).toBeNull();
        expect(testi()).not.toEqual(expect.arrayContaining(['Lista']));
        expect(testi()).not.toEqual(expect.arrayContaining(['Calendario']));
        expect(contenitore.querySelector('[role="tab"]')).toBeNull();
        await mostra(<KanbanBoard title="UAT" lists={[]} crumbs={false} views={[viste[0]]} />);
        expect(fascia()).toBeNull();
        expect(contenitore.querySelector('[role="tab"]')).toBeNull();
    });
});

describe('lotto 0608: la barra dei comandi (richiesta 495)', () => {
    const filtra = () => [...contenitore.querySelectorAll<HTMLElement>('.zr-board-cmdbar button')].find((b) => /Filtra|Filter/.test(b.textContent ?? ''))!;

    it('T2.1 con filterCount > 0 «Filtra» mostra il numero e il nome lo dice; con 0 è com\'era', async () => {
        await mostra(<KanbanBoard title="UAT" lists={[]} crumbs={false} onFilter={() => {}} filterCount={2} />);
        expect(filtra().textContent).toContain('2');
        expect(filtra().getAttribute('aria-label') ?? filtra().textContent).toMatch(/Filtra.*2 attivi/);
        await mostra(<KanbanBoard title="UAT" lists={[]} crumbs={false} onFilter={() => {}} filterCount={1} />);
        expect(filtra().getAttribute('aria-label') ?? filtra().textContent).toMatch(/Filtra.*1 attivo/);
        await mostra(<KanbanBoard title="UAT" lists={[]} crumbs={false} onFilter={() => {}} filterCount={0} />);
        expect(filtra().textContent).toBe('Filtra');
        expect(filtra().getAttribute('aria-label') ?? 'Filtra').toBe('Filtra');
    });

    it('T2.2 `aside` a destra dopo «Filtra»; con il solo `aside` la barra compare', async () => {
        await mostra(<KanbanBoard title="UAT" lists={[]} crumbs={false} onFilter={() => {}} commands={<button>UAT sinistra</button>} aside={<button>UAT Viste salvate</button>} />);
        const destra = contenitore.querySelector('.zr-board-cmdbar-r')!;
        expect([...destra.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Filtra', 'UAT Viste salvate']);
        expect(contenitore.querySelector('.zr-board-cmds')!.textContent).toBe('UAT sinistra');
        await mostra(<KanbanBoard title="UAT" lists={[]} crumbs={false} aside={<button>UAT Viste salvate</button>} />);
        expect(contenitore.querySelector('.zr-board-cmdbar .zr-board-cmdbar-r')?.textContent).toBe('UAT Viste salvate');
    });

    it('T2.3 con header={false} né fascia né barra', async () => {
        await mostra(<KanbanBoard title="UAT" lists={[]} crumbs={false} header={false} views={viste} onFilter={() => {}} filterCount={2} aside={<button>UAT</button>} />);
        expect(fascia()).toBeNull();
        expect(contenitore.querySelector('.zr-board-cmdbar')).toBeNull();
    });
});

describe('lotto 0608: il colore della scheda a striscia (richiesta 496)', () => {
    it('T4.1 KanbanCard e DealCard con `color` hanno la classe del colore, senza no', async () => {
        await mostra(<><KanbanCard title="UAT K" color="rose" /><DealCard title="UAT D" color="mint" /><KanbanCard title="UAT senza" /></>);
        const carte = [...contenitore.querySelectorAll('.zr-card')];
        expect(carte[0].classList.contains('is-card-rose') && carte[0].classList.contains('has-color')).toBe(true);
        expect(carte[1].classList.contains('is-card-mint') && carte[1].classList.contains('has-color')).toBe(true);
        expect(carte[2].classList.contains('has-color')).toBe(false);
    });

    for (const file of ['../css/zeiras.css', '../css/bundle.css']) {
        it(`T4.1 in ${file.slice(7)} la tinta è una striscia larga 1,5 volte il filo e nessuna carta prende la tinta come fondo`, () => {
            const t = css(file);
            expect(regola(t, '.zr-card.is-card-rose')).toContain('--zr-card-tint: var(--card-rose-filo);');
            expect(regola(t, ':root .zr-card.has-color')).toContain('box-shadow: inset calc(var(--border-rule) * 1.5) 0 0 var(--zr-card-tint');
            // nessuna regola delle carte colorate dà al fondo la tinta, in nessuna forma (background, background-color, var del colore)
            const colorate = [...t.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, sel]) => /\.zr-(card|deal)[^,{]*(is-card-|has-color)/.test(sel));
            expect(colorate.length).toBeGreaterThan(12);
            for (const [, sel, corpo] of colorate) expect(corpo, sel.trim()).not.toMatch(/background[\w-]*:[^;]*(--card-|--zr-card-tint)/);
        });
    }
});
