import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DataTable } from './zeiras/componenti';

// v5.128.0 (voce #5250, richiesta 518, lotto 0617; zr-pm-ac 17/12): nell'elenco compatto della DataTable (mobile="list", sotto i
// 720 px) il «·» fra due celle si nasconde misurando le celle (richiesta 515). Prima le misurava a ogni render: con 500 righe ogni
// tasto in un filtro della pagina rileggeva 3.000 rettangoli. Ora le misura solo quando cambiano le celle o la larghezza, una
// lettura per cella, e sopra i 720 px mai.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;
let letture = 0;
let stretto = true;

// happy-dom (20.14) non trova niente con `:not(:empty)`, nemmeno una cella col testo: la DataTable sceglie con quel selettore le
// celle da misurare. Qui `:not(:empty)` si legge come nei browser: l'elemento ha almeno un figlio che non è un commento.
const confronta = Element.prototype.matches;
function vuoto(e: Element) {
    return !Array.prototype.some.call(e.childNodes, (n: Node) => n.nodeType !== Node.COMMENT_NODE);
}

beforeEach(() => {
    letture = 0;
    stretto = true;
    vi.stubGlobal('matchMedia', (domanda: string) => ({ matches: stretto && domanda === '(max-width: 720px)', addEventListener() {}, removeEventListener() {} }));
    const vero = Element.prototype.getBoundingClientRect;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
        if (this.tagName === 'TD') letture++;
        return vero.call(this);
    });
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selettore: string) {
        if (!selettore.includes(':not(:empty)')) return confronta.call(this, selettore);
        return !vuoto(this) && confronta.call(this, selettore.split(':not(:empty)').join(''));
    });
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

type Riga = { id: string; nome: string; email: string; ruolo: string; stato: string };

const righe = (n: number): Riga[] =>
    Array.from({ length: n }, (_, i) => ({ id: `r${i}`, nome: `Persona ${i}`, email: `p${i}@esempio.it`, ruolo: 'Membro', stato: 'Attivo' }));

async function tabella(rows: Riga[], filtro = '') {
    await act(async () =>
        radice.render(
            <div data-filtro={filtro}>
                <DataTable<Riga>
                    mobile="list"
                    pageSize={100}
                    rows={rows}
                    columns={[
                        { key: 'nome', label: 'Nome' },
                        { key: 'email', label: 'Email' },
                        { key: 'ruolo', label: 'Ruolo' },
                        { key: 'stato', label: 'Stato' },
                    ]}
                />
            </div>,
        ),
    );
    await act(async () => { await Promise.resolve(); });
}

const celleMisurate = () =>
    Array.prototype.filter.call(contenitore.querySelectorAll('tbody td:not(.zr-td-check):not(.zr-td-first):not(.zr-td-end)'), (td: Element) => !vuoto(td)).length;

it('5250 un render senza cambi di righe non rilegge le celle: zero letture a un tasto nel filtro della pagina', async () => {
    await tabella(righe(20));
    expect(celleMisurate()).toBe(60);
    letture = 0;
    for (const filtro of ['a', 'an', 'ann', 'anna', 'anna ']) await tabella(righe(20), filtro);
    expect(letture).toBe(0);
});

it('5250 quando le righe cambiano si rilegge una volta per cella, non due', async () => {
    await tabella(righe(20));
    letture = 0;
    await tabella(righe(21));
    expect(celleMisurate()).toBe(63);
    expect(letture).toBe(63);
});

it('5250 sopra i 720 px non si misura nessuna cella, nemmeno quando le righe cambiano', async () => {
    stretto = false;
    await tabella(righe(20));
    await tabella(righe(21));
    expect(letture).toBe(0);
});
