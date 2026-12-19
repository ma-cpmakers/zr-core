import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AddressField, Combobox, Composer, DetailPanel, Dialog, FilterBar, MentionField, TreeTable } from './zeiras/componenti';

// v5.151.0 (voce 5332; lotto 0636 del design system; richiesta 560). Il banco del lotto (React 18 e 19, i clic e i tocchi veri a 390
// e 1280 px, i ventidue componenti con due Esc in un Dialog, l'elenco in una colonna di 260 px) sta in
// ~/.local/share/zr-core/revisioni/banco-0636: qui le regole che i moduli prendono dal pacchetto.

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
    vi.restoreAllMocks();
});

const ada = { id: 'p1', name: 'Ada Conti' };
const bea = { id: 'p2', name: 'Bea Riva' };
const vie = [
    { id: 'v1', kind: 'indirizzo' as const, main: 'Via Roma 1', secondary: 'Torino' },
    { id: 'v2', kind: 'indirizzo' as const, main: 'Via Roma 2', secondary: 'Torino' },
];

const monta = (cosa: ReactNode) => act(() => radice.render(cosa));
const campo = () => contenitore.querySelector('input[role="combobox"]') as HTMLInputElement;
const elenco = () => contenitore.querySelector('[role="listbox"]');
const scrivi = (testo: string) => {
    act(() => campo().focus());
    act(() => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(campo(), testo);
        campo().dispatchEvent(new Event('input', { bubbles: true }));
    });
};
const premi = (tasto: string, dove: Element = campo(), tenuto = false) => act(() => void dove.dispatchEvent(new KeyboardEvent('keydown', { key: tasto, bubbles: true, cancelable: true, repeat: tenuto })));
const mouse = (tipo: 'mousedown' | 'mouseup', dove: Element) => act(() => void dove.dispatchEvent(new MouseEvent(tipo, { bubbles: true })));
const unGiro = () => act(() => new Promise<void>((fatto) => setTimeout(fatto, 5)));

const campi: [string, ReactNode, string][] = [
    ['MentionField', <MentionField key="m" label="Cliente" suggestions={[ada, bea]} />, '@'],
    ['MentionField in riga', <MentionField key="i" label="Cliente" multiple={false} inline suggestions={[ada, bea]} />, '@'],
    ['AddressField', <AddressField key="a" label="Luogo" suggestions={vie} />, 'Via Roma'],
];

describe('lotto 0636: con le frecce la voce attiva resta in vista (richiesta 560)', () => {
    it.each(campi)('%s', (_nome, cosa, testo) => {
        const inVista: string[] = [];
        const diPrima = Element.prototype.scrollIntoView;
        Element.prototype.scrollIntoView = function (this: Element) { inVista.push(this.id); };
        try {
            monta(cosa);
            scrivi(testo);
            premi('ArrowDown');
            // deve fallire se: Invio sceglie una voce che non si vede
            expect(campo().getAttribute('aria-activedescendant')).toMatch(/-o1$/);
            expect(inVista.at(-1)).toBe(campo().getAttribute('aria-activedescendant'));
        } finally {
            Element.prototype.scrollIntoView = diPrima;
        }
    });
});

describe('lotto 0636: il clic su un comando sotto l\'elenco aperto arriva (richiesta 560)', () => {
    it.each(campi)('%s: l\'elenco resta finché il clic non è finito', async (_nome, cosa, testo) => {
        monta(<>{cosa}<button type="button" id="salva">Salva</button></>);
        scrivi(testo);
        const salva = contenitore.querySelector('#salva') as HTMLButtonElement;
        mouse('mousedown', salva);
        act(() => salva.focus());
        await act(() => new Promise<void>((fatto) => setTimeout(fatto, 200)));
        // deve fallire se: l'elenco si chiude a tempo (erano 120 ms), il comando si sposta sotto il dito e il clic va perso
        expect(elenco()).not.toBeNull();
        mouse('mouseup', salva);
        await unGiro();
        expect(elenco()).toBeNull();
    });

    it.each(campi)('%s: uscendo con la tastiera si chiude subito', (_nome, cosa, testo) => {
        monta(<>{cosa}<button type="button" id="salva">Salva</button></>);
        scrivi(testo);
        act(() => (contenitore.querySelector('#salva') as HTMLButtonElement).focus());
        expect(elenco()).toBeNull();
    });
});

describe('lotto 0636: in un Dialog il primo Esc chiude l\'elenco, il secondo il dialogo (richiesta 560)', () => {
    it.each([
        ...campi,
        ['MentionField senza risultati', <MentionField key="v" label="Cliente" suggestions={[ada, bea]} />, '@zzz'] as [string, ReactNode, string],
        ['Combobox', <Combobox key="c" label="Cliente" options={[{ value: 'a', label: 'Ada' }]} />, 'A'] as [string, ReactNode, string],
    ])('%s', (_nome, cosa, testo) => {
        const chiudi = vi.fn();
        monta(<Dialog open title="Nuova visita" onClose={chiudi}>{cosa}</Dialog>);
        scrivi(testo);
        expect(campo().getAttribute('aria-expanded')).toBe('true');
        premi('Escape');
        // deve fallire se: un Esc solo chiude tutti e due, e ciò che si era scritto nel dialogo va perso
        expect([campo().getAttribute('aria-expanded'), chiudi.mock.calls.length]).toEqual(['false', 0]);
        premi('Escape');
        expect(chiudi).toHaveBeenCalledTimes(1);
    });

    it('FilterBar: il primo Esc chiude «Filtra»', () => {
        const chiudi = vi.fn();
        monta(<Dialog open title="Scegli" onClose={chiudi}><FilterBar activeFilters={[]}><label>Stato <input /></label></FilterBar></Dialog>);
        const filtra = contenitore.querySelector('.zr-dialog [aria-expanded]') as HTMLButtonElement;
        act(() => filtra.focus());
        act(() => filtra.click());
        expect(filtra.getAttribute('aria-expanded')).toBe('true');
        premi('Escape', document.activeElement as Element);
        expect([filtra.getAttribute('aria-expanded'), chiudi.mock.calls.length]).toEqual(['false', 0]);
        premi('Escape', filtra);
        expect(chiudi).toHaveBeenCalledTimes(1);
    });

    it('un Esc tenuto premuto è uno solo', () => {
        const chiudi = vi.fn();
        monta(<Dialog open title="Nuova visita" onClose={chiudi}><MentionField label="Cliente" suggestions={[ada, bea]} /></Dialog>);
        scrivi('@');
        premi('Escape');
        premi('Escape', campo(), true);
        // deve fallire se: la ripetizione del tasto chiude anche il dialogo, e ciò che si era scritto va perso
        expect([campo().getAttribute('aria-expanded'), chiudi.mock.calls.length]).toEqual(['false', 0]);
    });

    it('Composer: vuoto lascia l\'Esc al dialogo, con del testo lo tiene', () => {
        const chiudi = vi.fn();
        monta(<Dialog open title="Nota" onClose={chiudi}><Composer onCreate={() => undefined} /></Dialog>);
        const area = contenitore.querySelector('textarea') as HTMLTextAreaElement;
        act(() => {
            Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set?.call(area, 'Chiamare Bea');
            area.dispatchEvent(new Event('input', { bubbles: true }));
        });
        premi('Escape', area);
        expect([area.value, chiudi.mock.calls.length]).toEqual(['', 0]);
        premi('Escape', area);
        // deve fallire se: dal campo vuoto nessun Esc chiude il dialogo
        expect(chiudi).toHaveBeenCalledTimes(1);
    });

    it('in un DetailPanel: Esc tenuto svuota il Composer e non chiude il pannello, il secondo lo chiude', () => {
        const chiudi = vi.fn();
        monta(<DetailPanel label="Scheda" head="Ada Conti" onClose={chiudi}><Composer onCreate={() => undefined} /></DetailPanel>);
        const area = document.querySelector('textarea') as HTMLTextAreaElement;
        act(() => {
            Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set?.call(area, 'nota');
            area.dispatchEvent(new Event('input', { bubbles: true }));
        });
        premi('Escape', area);
        premi('Escape', area, true);
        // deve fallire se: la ripetizione del tasto porta via anche il pannello
        expect([area.value, chiudi.mock.calls.length]).toEqual(['', 0]);
        premi('Escape', area);
        expect(chiudi).toHaveBeenCalledTimes(1);
    });

    it('un\'anteprima inline nella pagina non prende l\'Esc del dialogo vero', () => {
        const anteprima = vi.fn();
        const chiudi = vi.fn();
        monta(<><Dialog open inline title="Anteprima" onClose={anteprima}>a</Dialog><Dialog open title="Nuova visita" onClose={chiudi}>b</Dialog></>);
        premi('Escape', document.body);
        expect([anteprima.mock.calls.length, chiudi.mock.calls.length]).toEqual([0, 1]);
    });

    it('TreeTable in un Dialog: Esc da una cella chiude il dialogo', () => {
        const chiudi = vi.fn();
        monta(<Dialog open title="Piano" onClose={chiudi}><TreeTable label="Piano" columns={[{ key: 'nome', label: 'Nome' }, { key: 'stato', label: 'Stato' }]} rows={[{ id: 1, nome: 'Fase 1', stato: 'Aperta' }]} /></Dialog>);
        const riga = contenitore.querySelector('tbody [role="row"], tbody tr') as HTMLElement;
        act(() => riga.focus());
        premi('ArrowRight', document.activeElement as Element);
        premi('ArrowRight', document.activeElement as Element);
        expect(document.activeElement?.closest('td, [role="gridcell"]')).not.toBeNull();
        premi('Escape', document.activeElement as Element);
        expect(chiudi).toHaveBeenCalledTimes(1);
    });

    it('un Esc già usato da un elemento della pagina non chiude il dialogo', () => {
        const chiudi = vi.fn();
        monta(<Dialog open title="Nota" onClose={chiudi}><textarea onKeyDown={(evento) => { if (evento.key === 'Escape') evento.preventDefault(); }} /><button type="button" id="ok">Ok</button></Dialog>);
        premi('Escape', contenitore.querySelector('textarea') as Element);
        expect(chiudi).not.toHaveBeenCalled();
        premi('Escape', contenitore.querySelector('#ok') as Element);
        expect(chiudi).toHaveBeenCalledTimes(1);
    });

    it('di due dialoghi uno dentro l\'altro si chiude solo quello sopra', () => {
        const sotto = vi.fn();
        const sopra = vi.fn();
        const scena = (aperto: boolean) => monta(
            <Dialog open title="Scheda" onClose={sotto}>
                <button type="button" id="dentro">Elimina</button>
                <Dialog open={aperto} title="Eliminare?" onClose={sopra}><p>Non si può annullare.</p></Dialog>
            </Dialog>,
        );
        scena(false);
        scena(true); // la conferma si apre dopo, come nell'uso vero: il suo ascoltatore viene dopo quello della scheda
        premi('Escape', document.activeElement ?? document.body);
        // deve fallire se: Esc sulla conferma chiude anche la scheda da cui è partita
        expect([sopra.mock.calls.length, sotto.mock.calls.length]).toEqual([1, 0]);
        scena(false);
        premi('Escape', contenitore.querySelector('#dentro') as Element);
        expect([sopra.mock.calls.length, sotto.mock.calls.length]).toEqual([1, 1]);
    });
});

describe('lotto 0636: con l\'elenco aperto Tab passa al comando seguente (richiesta 560)', () => {
    it.each([
        ...campi,
        ['Combobox', <Combobox key="c" label="Cliente" options={[{ value: 'a', label: 'Ada' }]} />, 'A'] as [string, ReactNode, string],
    ])('%s: l\'elenco, che scorre, non è una fermata del Tab', (_nome, cosa, testo) => {
        monta(cosa);
        scrivi(testo);
        // deve fallire se: il Tab si ferma sull'elenco, che uscendo dal campo si chiude, e il fuoco cade sul body
        expect(elenco()?.getAttribute('tabindex')).toBe('-1');
    });
});

describe('lotto 0636: un campo aperto dal modulo non fa scorrere la pagina (richiesta 560)', () => {
    it.each([
        ['MentionField', <MentionField key="m" label="Cliente" defaultOpen defaultQuery="" suggestions={[ada, bea]} />],
        ['AddressField', <AddressField key="a" label="Luogo" defaultOpen defaultValue="Via Roma" suggestions={vie} />],
    ] as [string, ReactNode][])('%s con defaultOpen', (_nome, cosa) => {
        const inVista: string[] = [];
        const diPrima = Element.prototype.scrollIntoView;
        Element.prototype.scrollIntoView = function (this: Element) { inVista.push(this.id); };
        try {
            monta(cosa);
            expect(elenco()).not.toBeNull();
            expect(inVista).toEqual([]);
        } finally {
            Element.prototype.scrollIntoView = diPrima;
        }
    });
});

describe('lotto 0636: il mouse fermo sull\'elenco non cambia la voce scelta con le frecce (richiesta 560)', () => {
    it.each(campi)('%s', (_nome, cosa, testo) => {
        monta(cosa);
        scrivi(testo);
        premi('ArrowDown');
        const prima = elenco()?.querySelector('[role="option"]') as Element;
        // l'elenco scorre sotto il puntatore fermo: il browser manda mouseover, non mousemove
        act(() => void prima.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })));
        expect(campo().getAttribute('aria-activedescendant')).toMatch(/-o1$/);
        act(() => void prima.dispatchEvent(new MouseEvent('mousemove', { bubbles: true })));
        expect(campo().getAttribute('aria-activedescendant')).toMatch(/-o0$/);
    });
});
