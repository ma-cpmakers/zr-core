import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DealPipeline } from './zeiras/componenti';

// Voce #5172 (lotto 0606 del design system, tag ds-1797386883-dd4c, richiesta 492 di zr-crm via zr-pm-ac, 16/12):
// `stageWeighted={false}` toglie il «Ponderato» in fondo alle fasi aperte, con sums "foot" e "head", e il ponderato
// resta nella testata della lavagna; vinta e persa non cambiano. Con sums="head" il totale della fase sta su una riga
// sua, scritto con la parola: «Totale 3000 €», grigio sulle aperte e in inchiostro su vinta e persa.

const conIlSuo = (file: string, testo: string) => (file.endsWith('/css/zeiras.css') ? `${testo}\n${readFileSync(resolve(__dirname, '../css/zeiras/KanbanBoard.css'), 'utf8')}` : testo);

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

const fasi = () => [
    { id: 'new', title: 'UAT Nuovo', percent: 30, deals: [{ id: 'd1', title: 'UAT A', company: 'UAT', amount: 1000, probability: 50 }, { id: 'd2', title: 'UAT B', company: 'UAT', amount: 2000, probability: 50 }] },
    { id: 'won', title: 'UAT Vinto', deals: [{ id: 'd3', title: 'UAT C', company: 'UAT', amount: 500 }] },
    { id: 'lost', title: 'UAT Perso', deals: [{ id: 'd4', title: 'UAT D', company: 'UAT', amount: 700 }] },
];
const colonna = (id: string) => contenitore.querySelector(`section.zr-col[data-stage="${id}"]`)!;
const fondo = (id: string) => [...colonna(id).querySelectorAll('.zr-col-sum')].map((s) => s.textContent);
const disegna = (props: Record<string, unknown>) => act(async () => radice.render(<DealPipeline stages={fasi()} onMove={vi.fn()} {...props} />));

describe('lotto 0606: DealPipeline stageWeighted={false} e «Totale» su una riga sua (richiesta 492)', () => {
    for (const sums of ['foot', 'head'] as const) {
        it(`T1.1 sums="${sums}" e stageWeighted={false}: nessuna fase aperta ha «Ponderato» in fondo, la testata sì`, async () => {
            await disegna({ sums, stageWeighted: false });
            expect(fondo('new').some((t) => t!.startsWith('Ponderato'))).toBe(false);
            const testata = contenitore.textContent!.replace(colonna('new').textContent!, '');
            expect(testata).toMatch(/Ponderat/);
        });

        it(`T1.2 sums="${sums}" senza la prop, o con true, il ponderato di colonna resta`, async () => {
            await disegna({ sums });
            expect(fondo('new').some((t) => t!.startsWith('Ponderato'))).toBe(true);
            await disegna({ sums, stageWeighted: true });
            expect(fondo('new').some((t) => t!.startsWith('Ponderato'))).toBe(true);
        });

        it(`T1.3 sums="${sums}", stageWeighted={false} e onSeeAll: «Vedi tutte» resta su vinta e persa`, async () => {
            await disegna({ sums, stageWeighted: false, onSeeAll: vi.fn() });
            expect(colonna('won').querySelectorAll('.zr-col-see')).toHaveLength(1);
            expect(colonna('lost').querySelectorAll('.zr-col-see')).toHaveLength(1);
        });
    }

    it('T1.2 sums="head" senza la prop: il contenitore in fondo a Vinto resta, anche vuoto, come prima', async () => {
        await disegna({ sums: 'head' });
        expect(colonna('won').querySelector('.zr-col-sums')).not.toBeNull();
    });

    it('T1.4 sums="head", stageWeighted={false} e senza onSeeAll: in fondo a ogni colonna non resta niente', async () => {
        await disegna({ sums: 'head', stageWeighted: false });
        for (const id of ['new', 'won', 'lost']) {
            const col = colonna(id);
            expect(col.querySelector('.zr-col-sums')).toBeNull();
            expect(col.querySelector('.zr-col-sum')).toBeNull();
            expect(col.querySelector('.zr-col-add')).toBeNull();
            let dopo = col.querySelector('.zr-col-body')!.nextElementSibling;
            while (dopo && (dopo as HTMLElement).hidden) dopo = dopo.nextElementSibling; // la descrizione dei tasti, nascosta, c'era già
            expect(dopo).toBeNull();
        }
    });

    it('T1.6 sums="head": «Totale …» su una riga sua, in inchiostro su vinta e persa; il lettore di schermo sente una frase sola', async () => {
        await disegna({ sums: 'head' });
        const tot = (id: string) => colonna(id).querySelector('.zr-col-meta .zr-col-meta-tot')!;
        expect(tot('new').textContent).toMatch(/^Totale 3\D?000\s€$/);
        expect(tot('new').classList.contains('is-end')).toBe(false);
        expect(tot('won').classList.contains('is-end')).toBe(true);
        expect(tot('lost').classList.contains('is-end')).toBe(true);
        expect(tot('new').getAttribute('aria-hidden')).toBe('true');
        expect(colonna('new').querySelectorAll('.zr-col-meta .zr-visually-hidden')).toHaveLength(1);
        expect(colonna('new').querySelector('.zr-col-meta .zr-visually-hidden')!.textContent).toMatch(/^2 trattative, probabilità 30%, Totale 3\D?000\s€$/);
    });

    for (const file of ['../css/zeiras.css', '../css/bundle.css']) {
        it(`T1.6 in ${file.slice(7)} il totale va a capo e su vinta e persa è in inchiostro`, () => {
            const css = conIlSuo(file, readFileSync(resolve(__dirname, file), 'utf8'));
            expect(css).toMatch(/\.zr-col-meta-tot \{ flex-basis: 100%; \}/);
            expect(css).toMatch(/\.zr-col-meta-tot\.is-end \{ color: var\(--ink\); \}/);
        });
    }
});
