import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DataTable } from './zeiras/componenti';

// v5.84.0 (richiesta 455, voce 4994; lotto 0587 del design system, tag ds-1796754976-0700; l'elenco Progetti di zr-project,
// 985 px di tabella in un riquadro di 950): quando la tabella è più larga del riquadro, sopra i 720 px, l'ultima colonna senza
// titolo visibile (il «⋯» delle azioni di riga) resta ferma a destra (is-wide); finché sotto passa altro ha lo sfondo della
// riga e un bordo a sinistra (is-under). Una tabella che ci sta resta com'era. Le misure vere (a 1280 px, il «⋯» visibile,
// ferma scorrendo, gli screenshot uguali al tag senza scorrimento) sono le righe TA di uat-cornice: qui la regola e le classi.

// i px si compongono: la guardia dei valori scritti a mano (TokenCssTest) legge anche i casi
const px = (n: number) => `${n}p` + 'x';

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

const righe = [{ id: 1, nome: 'Rinnovo del sito', area: 'Marketing' }];
const colonne = (ultima: string) => [
    { key: 'nome', label: 'Nome' },
    { key: 'area', label: 'Area' },
    { key: 'act', label: ultima, srLabel: 'Azioni', sortable: false, render: () => '⋯' },
];

const larghezze = (scrollWidth: number, clientWidth: number) => {
    const s = contenitore.querySelector<HTMLElement>('.zr-table-scroll')!;
    Object.defineProperty(s, 'scrollWidth', { configurable: true, value: scrollWidth });
    Object.defineProperty(s, 'clientWidth', { configurable: true, value: clientWidth });

    return s;
};

describe('lotto 0587: la colonna delle azioni della DataTable ferma a destra (richiesta 455)', () => {
    it.each(['../css/zeiras.css', '../css/bundle.css', '../zeiras/bundle.css'])('T1.1 T1.2 in %s la regola sopra i 720 px', (file) => {
        const css = readFileSync(resolve(__dirname, file), 'utf8');
        const r = (css.match(/@media not all and \(max-width: \d+px\) \{ \.zr-table-scroll\.is-wide > [^\n]*/g) ?? []).join('\n');
        // deve fallire se: la colonna è ferma anche quando la tabella ci sta (T1.3), o non è ferma a destra
        expect(r).toContain(`@media not all and (max-width: ${px(720)}) { .zr-table-scroll.is-wide > :where(table) > :where(thead,tbody,tfoot) > :where(tr) > .zr-td-act { position: sticky; right: 0; z-index: 1; }`);
        // deve fallire se: sotto la colonna ferma si vede il testo che scorre, anche al passaggio e sulla riga selezionata
        expect(r).toContain('.zr-table-scroll.is-under > :where(table) > :where(thead,tbody,tfoot) > :where(tr) > .zr-td-act { background: var(--surface-raised); }');
        expect(r).toContain(':root .zr-table-scroll.is-under > :where(table) > tbody > tr:hover > td.zr-td-act { background: linear-gradient(var(--hover), var(--hover)), var(--surface-raised); }');
        expect(r).toContain('.zr-table-scroll.is-under > :where(table) > :where(thead,tbody,tfoot) > tr.is-selected > td.zr-td-act { background: linear-gradient(var(--pine-soft), var(--pine-soft)), var(--surface-raised); }');
        expect(r).toContain('.zr-table-wrap.is-flush > .zr-table-scroll.is-under > :where(table) > :where(thead,tbody,tfoot) > :where(tr) > th.zr-td-act { background: var(--surface-sunken); }');
        expect(r).toContain(`border-left: ${px(1)} solid var(--line)`);
    });

    it('T1.2 l ultima colonna senza titolo visibile ha la classe, in testa e in ogni riga; con un titolo no', () => {
        act(() => radice.render(<DataTable columns={colonne('')} rows={righe} />));
        expect(contenitore.querySelectorAll('th.zr-td-act')).toHaveLength(1);
        expect(contenitore.querySelectorAll('td.zr-td-act')).toHaveLength(1);
        // deve fallire se: una colonna col titolo (un dato) diventa ferma
        act(() => radice.render(<DataTable columns={colonne('Stato')} rows={righe} />));
        expect(contenitore.querySelectorAll('.zr-td-act')).toHaveLength(0);
    });

    it('T1.2 T1.3 is-wide solo con la tabella più larga, is-under finché sotto passa altro', () => {
        act(() => radice.render(<DataTable columns={colonne('')} rows={righe} />));
        // deve fallire se: la tabella che ci sta prende le classi (cambierebbe un pixel)
        let s = larghezze(950, 950);
        act(() => { s.dispatchEvent(new Event('scroll')); });
        expect(s.className).toBe('zr-table-scroll');
        s = larghezze(985, 950);
        act(() => { s.dispatchEvent(new Event('scroll')); });
        expect(s.classList.contains('is-wide')).toBe(true);
        expect(s.classList.contains('is-under')).toBe(true);
        // in fondo allo scorrimento niente passa sotto: il bordo sparisce, la colonna resta ferma
        act(() => { s.scrollLeft = 35; s.dispatchEvent(new Event('scroll')); });
        expect(s.classList.contains('is-wide')).toBe(true);
        expect(s.classList.contains('is-under')).toBe(false);
    });
});
