import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterAll, afterEach, beforeEach, expect, it, vi } from 'vitest';
import { KanbanBoard } from './zeiras/componenti';

// v4.36.0 (richiesta 294, voce 3913; zr-pm-74 16/11): le schede della KanbanBoard col dito, come le carte della DealPipeline
// dalla v4.35.2 (tocco.test.tsx). Il DOM finto non ha la geometria: dove sta il dito lo dice `elementFromPoint`, che qui
// risponde con l'elemento scelto dal caso. Lo scorrimento al bordo, che è della board, lo provano le righe TK di uat-cornice.

const LISTE = [
    { id: 'todo', title: 'Da fare', cards: [{ id: 'k1', title: 'Preventivo' }, { id: 'k2', title: 'Aula' }] },
    { id: 'doing', title: 'In corso', cards: [{ id: 'k3', title: 'Docenti' }] },
    { id: 'chiusa', title: 'Chiusa', cards: [] },
];
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const aspetta = (ms: number) => new Promise((fatto) => setTimeout(fatto, ms));

let radice: Root;
let contenitore: HTMLElement;
let sottoIlDito: Element | null;
const onMove = vi.fn();
const onOpenCard = vi.fn();
const onRefuse = vi.fn();
const canEnter = (_scheda: unknown, verso: { id: string }) => (verso.id === 'chiusa' ? 'Prima va approvata' : true);

/**
 * Il `DragEvent` di happy-dom non porta `relatedTarget`, `clientX` né `dataTransfer`: quello di Chromium sì (è un `MouseEvent`).
 * La board legge `relatedTarget` in `dragleave` per sapere se il dito è uscito da una lista (R2 della revisione della v4.36.0).
 */
class DragEventDelBrowser extends MouseEvent {
    readonly dataTransfer: DataTransfer | null;

    constructor(tipo: string, init: DragEventInit = {}) {
        super(tipo, init);
        this.dataTransfer = init.dataTransfer ?? null;
    }
}

beforeEach(async () => {
    vi.stubGlobal('DragEvent', DragEventDelBrowser);
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
    await act(async () => radice.render(<KanbanBoard lists={LISTE} onMove={onMove} onOpenCard={onOpenCard} onRefuse={onRefuse} canEnter={canEnter} />));
    sottoIlDito = null;
    document.elementFromPoint = () => sottoIlDito;
});

afterEach(async () => {
    await act(async () => radice.unmount());
    contenitore.remove();
    onMove.mockReset();
    onOpenCard.mockReset();
    onRefuse.mockReset();
    vi.unstubAllGlobals();
});

// Dopo un rilascio la lavagna del design system toglie il suo ascolto dei clic con un `setTimeout` di 400 ms: se l'ultimo caso
// finisce prima, il timer scatta quando l'ambiente del file è già smontato («removeEventListener is not defined», un errore
// che vitest conta e che fa rossa la CI a caso). Si aspetta che scatti finché l'ambiente c'è.
afterAll(() => aspetta(450));

const scheda = (id: string) => document.getElementById(id)!;
const lista = (id: string) => document.querySelector<HTMLElement>(`[data-list-id="${id}"]`)!;
const dito = (tipo: string, dove: Element, x: number, y: number) => {
    const evento = new PointerEvent(tipo, { bubbles: true, cancelable: true, pointerId: 9, pointerType: 'touch', clientX: x, clientY: y });
    dove.dispatchEvent(evento);

    return evento;
};
/** Il dito si posa sulla scheda: la lavagna della KanbanBoard ascolta il `pointerdown` (dalla v5.14.0 nel design system, lotto 0536). */
const posa = (id: string, x = 20, y = 20) => dito('pointerdown', scheda(id), x, y);
const lascia = async (dove: Element, x = 200, y = 40) => {
    sottoIlDito = dove;
    await act(async () => void dito('pointermove', document.body, x, y));
    await act(async () => void dito('pointerup', document.body, x, y));
};

it('una pressione di 250 ms prende la scheda della board: una copia segue il dito, e al rilascio su un\'altra lista onMove la sposta lì (K.1)', async () => {
    expect(scheda('k1').getAttribute('draggable')).toBe('true');
    posa('k1');
    await act(() => aspetta(300));

    const ombra = document.querySelector('.zr-card-ghost');
    expect(ombra).not.toBeNull();
    expect(ombra?.getAttribute('aria-hidden')).toBe('true');
    expect(ombra?.hasAttribute('id')).toBe(false);
    expect(scheda('k1').classList.contains('is-dragging')).toBe(true);

    await lascia(lista('doing'));

    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove.mock.calls[0]?.[0]).toMatchObject({ id: 'k1' });
    expect(onMove.mock.calls[0]?.slice(1)).toStrictEqual(['doing', 'todo', null]);
    expect(document.querySelector('.zr-card-ghost')).toBeNull();
    expect(document.querySelector('.zr-card.is-dragging')).toBeNull();
    // Il clic che il browser manda dopo il dito alzato non apre la scheda appena lasciata.
    await act(async () => void scheda('k1').click());
    expect(onOpenCard).not.toHaveBeenCalled();
});

it('rilasciata sopra una scheda di un\'altra lista, la scheda va prima di quella: beforeCardId è la scheda sotto il dito (K.2)', async () => {
    posa('k1');
    await act(() => aspetta(300));
    await lascia(scheda('k3').querySelector('.zr-card-title') ?? scheda('k3'));

    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove.mock.calls[0]?.slice(1)).toStrictEqual(['doing', 'todo', 'k3']);
});

it('il pezzo non scorre di lato la board, che col dito al bordo scorre da sé come col mouse (K.3)', async () => {
    const lavagna = document.querySelector<HTMLElement>('.zr-lanes')!;
    const scritti: number[] = [];
    Object.defineProperty(lavagna, 'scrollLeft', { configurable: true, get: () => 0, set: (valore: number) => void scritti.push(valore) });

    posa('k1');
    await act(() => aspetta(300));
    sottoIlDito = lista('doing');
    // Nel DOM finto la board è larga 0: per il pezzo il dito sta oltre il bordo destro, e una DealPipeline scorrerebbe.
    await act(async () => void dito('pointermove', document.body, 200, 40));
    await act(() => aspetta(100));

    expect(scritti).toStrictEqual([]);
    await act(async () => void dito('pointerup', document.body, 200, 40));
});

it('un dito che si muove prima dei 250 ms non prende la scheda, e un tocco breve resta un clic che la apre (K.4)', async () => {
    posa('k1');
    await act(async () => void dito('pointermove', document.body, 20, 80));
    await act(() => aspetta(300));
    expect(document.querySelector('.zr-card-ghost')).toBeNull();
    expect(document.querySelector('.zr-card.is-dragging')).toBeNull();

    posa('k2');
    await act(async () => void dito('pointerup', document.body, 20, 20));
    await act(() => aspetta(300));
    await act(async () => void scheda('k2').click());

    expect(document.querySelector('.zr-card-ghost')).toBeNull();
    expect(onMove).not.toHaveBeenCalled();
    expect(onOpenCard).toHaveBeenCalledTimes(1);
    expect(onOpenCard.mock.calls[0]?.[0]).toMatchObject({ id: 'k2' });
});

it('passata su una lista che la rifiuta e poi fuori dalla lavagna, la scheda lasciata fuori non dà onRefuse, e nessuna lista resta segnata (K.6, R2 della revisione della v4.36.0)', async () => {
    // Deve fallire se: col dito arriva solo `dragover`, senza `dragenter` e `dragleave`, e la board non sa che il dito è uscito.
    posa('k1');
    await act(() => aspetta(300));
    sottoIlDito = lista('doing');
    await act(async () => void dito('pointermove', document.body, 120, 40));
    expect(lista('doing').classList.contains('is-over')).toBe(true);
    sottoIlDito = lista('chiusa');
    await act(async () => void dito('pointermove', document.body, 200, 40));
    expect(lista('doing').classList.contains('is-over')).toBe(false);
    expect(lista('chiusa').classList.contains('is-refused')).toBe(true);
    sottoIlDito = document.body;
    await act(async () => void dito('pointermove', document.body, 400, 40));
    expect(lista('chiusa').classList.contains('is-refused')).toBe(false);
    await act(async () => void dito('pointerup', document.body, 400, 40));

    expect(onRefuse).not.toHaveBeenCalled();
    expect(onMove).not.toHaveBeenCalled();
    expect(lista('todo').contains(scheda('k1'))).toBe(true);
});

it('una lista che rifiuta la scheda non la riceve col dito, e onRefuse arriva come col mouse (K.5)', async () => {
    posa('k1');
    await act(() => aspetta(300));
    await lascia(lista('chiusa'));

    expect(onMove).not.toHaveBeenCalled();
    expect(onRefuse).toHaveBeenCalledTimes(1);
    expect(onRefuse.mock.calls[0]?.[0]).toMatchObject({ id: 'k1' });
    expect(onRefuse.mock.calls[0]?.slice(1)).toStrictEqual([expect.objectContaining({ id: 'chiusa' }), 'Prima va approvata']);
    expect(lista('todo').contains(scheda('k1'))).toBe(true);
});

// Revisione del lotto 0536 (R2, come R4 della revisione della v4.35.2 per il rimedio): una board senza schede che si trascinano
// non ascolta i `touchmove` senza `passive`, e il dito la scorre senza aspettare la pagina; quando arriva una scheda, sì.
it('una board senza schede che si trascinano non ascolta i touchmove; quando ne arriva una, sì (revisione del lotto 0536, R2)', async () => {
    await act(async () => radice.unmount());
    const ascolti = vi.spyOn(HTMLElement.prototype, 'addEventListener');
    const touchmove = () => ascolti.mock.calls.filter(([tipo]) => tipo === 'touchmove').length;
    const vuote = LISTE.map((lista) => ({ ...lista, cards: [] }));

    radice = createRoot(contenitore);
    await act(async () => radice.render(<KanbanBoard lists={vuote} onMove={onMove} />));
    // Deve fallire se: ogni lavagna ascolta i touchmove dal primo disegno, anche senza niente da trascinare.
    expect(touchmove()).toBe(0);

    await act(async () => radice.render(<KanbanBoard lists={LISTE} onMove={onMove} />));
    expect(touchmove()).toBe(1);
    ascolti.mockRestore();
});
