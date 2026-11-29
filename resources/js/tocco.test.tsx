import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DealPipeline } from './zeiras/componenti';

// v4.35.2 (richiesta 293, zr-pm-74 16/11): le carte della DealPipeline col dito. Il DOM finto non ha la geometria: dove sta il
// dito lo dice `elementFromPoint`, che qui risponde con l'elemento scelto dal caso. Nel Chromium vero, col tocco emulato, la
// stessa cosa la provano le righe TC di uat-cornice (`--tocco`).

const FASI = [
    { id: 'new', title: 'Nuovo lead', deals: [{ id: 'd1', title: 'Corso Leadership', company: 'Rossi', amount: 7200, probability: 10 }] },
    { id: 'prop', title: 'Proposta', deals: [{ id: 'd4', title: 'Percorso manager', company: 'Alfa', amount: 18500, probability: 55 }] },
];
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const aspetta = (ms: number) => new Promise((fatto) => setTimeout(fatto, ms));

let radice: Root;
let contenitore: HTMLElement;
let sottoIlDito: Element | null;
const onMove = vi.fn();
const onOpen = vi.fn();

beforeEach(async () => {
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
    await act(async () => radice.render(<DealPipeline stages={FASI} onMove={onMove} onOpen={onOpen} />));
    sottoIlDito = null;
    document.elementFromPoint = () => sottoIlDito;
});

afterEach(async () => {
    await act(async () => radice.unmount());
    contenitore.remove();
    onMove.mockReset();
    onOpen.mockReset();
});

const carta = (id: string) => document.querySelector<HTMLElement>(`[data-deal-id="${id}"]`)!;
const colonna = (id: string) => document.querySelector<HTMLElement>(`[data-stage="${id}"]`)!;
const dito = (tipo: string, dove: Element, x: number, y: number, pointerType = 'touch') => {
    const evento = new PointerEvent(tipo, { bubbles: true, cancelable: true, pointerId: 7, pointerType, clientX: x, clientY: y });
    dove.dispatchEvent(evento);

    return evento;
};
/** Il dito si posa sulla carta: la lavagna della DealPipeline ascolta il `pointerdown` (dalla v5.14.0 nel design system, lotto 0536). */
const posa = (id: string, x = 20, y = 20) => dito('pointerdown', carta(id), x, y);
const lavagna = () => document.querySelector<HTMLElement>('.zr-lanes')!;
/** Un `touchmove` sulla lavagna, che la lavagna ascolta senza `passive` dal suo primo disegno. */
const trattieni = (mosso: Event) => lavagna().dispatchEvent(mosso);

it('una pressione di 250 ms prende la carta: segue il dito in una copia, e al rilascio su un\'altra colonna la DealPipeline la sposta con onMove (TC.1)', async () => {
    posa('d1');
    await act(() => aspetta(300));

    const ombra = document.querySelector('.zr-card-ghost');
    expect(ombra).not.toBeNull();
    expect(ombra?.getAttribute('aria-hidden')).toBe('true');
    expect(carta('d1').classList.contains('is-dragging')).toBe(true);

    sottoIlDito = colonna('prop');
    await act(async () => void dito('pointermove', document.body, 200, 40));
    await act(async () => void dito('pointerup', document.body, 200, 40));

    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove.mock.calls[0]?.slice(1)).toStrictEqual(['prop', 'new']);
    expect(colonna('prop').contains(carta('d1'))).toBe(true);
    expect(document.querySelector('.zr-card-ghost')).toBeNull();
    expect(document.querySelector('.is-dragging')).toBeNull();
    // Deve fallire se: il clic che il browser manda dopo il dito alzato apre la carta appena lasciata.
    await act(async () => void carta('d1').click());
    expect(onOpen).not.toHaveBeenCalled();
});

it('rilasciata fuori da ogni colonna, la carta resta dov\'era e non si chiama onMove (TC.2)', async () => {
    posa('d1');
    await act(() => aspetta(300));
    sottoIlDito = document.body;
    await act(async () => void dito('pointerup', document.body, 5, 5));

    expect(onMove).not.toHaveBeenCalled();
    expect(colonna('new').contains(carta('d1'))).toBe(true);
    expect(document.querySelector('.zr-card-ghost, .is-dragging')).toBeNull();
});

it('un dito che si muove prima dei 250 ms è uno scorrimento: niente presa, e lo scorrimento della pagina non si ferma (TC.3)', async () => {
    posa('d1');
    await act(async () => void dito('pointermove', document.body, 20, 60));
    const scorrimento = new Event('touchmove', { bubbles: true, cancelable: true });
    trattieni(scorrimento);
    await act(() => aspetta(300));

    expect(scorrimento.defaultPrevented).toBe(false);
    expect(document.querySelector('.zr-card-ghost, .is-dragging')).toBeNull();
    expect(onMove).not.toHaveBeenCalled();
});

it('presa la carta, il dito non fa più scorrere la pagina (TC.3)', async () => {
    posa('d1');
    await act(() => aspetta(300));
    const scorrimento = new Event('touchmove', { bubbles: true, cancelable: true });
    trattieni(scorrimento);
    await act(async () => void dito('pointercancel', document.body, 20, 20));
    const dopo = new Event('touchmove', { bubbles: true, cancelable: true });
    trattieni(dopo);

    expect(scorrimento.defaultPrevented).toBe(true);
    // Deve fallire se: lasciata la carta, la lavagna resta ferma sotto il dito.
    expect(dopo.defaultPrevented).toBe(false);
    expect(document.querySelector('.zr-card-ghost, .is-dragging')).toBeNull();
});

it('un tocco breve resta un clic: apre la trattativa, senza presa (TC.4)', async () => {
    posa('d1');
    await act(async () => void dito('pointerup', carta('d1'), 20, 20));
    await act(async () => void carta('d1').click());
    await act(() => aspetta(300));

    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(document.querySelector('.zr-card-ghost, .is-dragging')).toBeNull();
});

it('il «⋯» della carta resta un comando: tenerlo premuto non prende la carta (TC.5)', async () => {
    dito('pointerdown', carta('d1').querySelector('.zr-card-actions')!, 20, 20);
    await act(() => aspetta(300));

    expect(document.querySelector('.zr-card-ghost, .is-dragging')).toBeNull();
});

it('vicino al bordo destro della lavagna, con la carta presa, la lavagna scorre da sola (TC.6)', async () => {
    const lavagna = document.querySelector<HTMLElement>('.zr-lanes')!;
    lavagna.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: 0, width: 390, height: 600 });
    // Il dito si posa a metà della lavagna, lontano dai bordi: lì niente scorre.
    posa('d1', 200, 100);
    await act(() => aspetta(300));
    expect(lavagna.scrollLeft).toBe(0);
    sottoIlDito = colonna('new');
    await act(async () => void dito('pointermove', document.body, 385, 100));
    await act(() => aspetta(100));
    const scorso = lavagna.scrollLeft;
    await act(async () => void dito('pointercancel', document.body, 385, 100));

    // Deve fallire se: la lavagna resta ferma col dito sul bordo (la carta non arriva alle colonne fuori vista).
    expect(scorso).toBeGreaterThan(0);
});

// v4.36.0 (R5 della revisione della v4.35.2): una lavagna più larga dello schermo ha il bordo fuori vista, dove il dito non arriva:
// conta il bordo dello schermo.
it('una lavagna che esce dallo schermo scorre col dito al bordo dello schermo (R5)', async () => {
    const lavagna = document.querySelector<HTMLElement>('.zr-lanes')!;
    lavagna.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: 0, width: innerWidth + 400, height: 600 });
    posa('d1', 200, 100);
    await act(() => aspetta(300));
    sottoIlDito = colonna('new');
    await act(async () => void dito('pointermove', document.body, innerWidth - 4, 100));
    await act(() => aspetta(100));
    const scorso = lavagna.scrollLeft;
    await act(async () => void dito('pointercancel', document.body, innerWidth - 4, 100));

    // Deve fallire se: conta il bordo della lavagna, 400 px oltre lo schermo, e col dito al bordo dello schermo niente scorre.
    expect(scorso).toBeGreaterThan(0);
});

// v4.36.0 (R6): il clic dopo il dito alzato si ferma per 400 ms, ma se il browser non lo manda il clic che viene dopo una nuova
// pressione è un clic vero.
it('lasciata la carta, se il browser non manda il clic, una nuova pressione entro 400 ms apre la carta (R6)', async () => {
    posa('d1');
    await act(() => aspetta(300));
    sottoIlDito = colonna('prop');
    await act(async () => void dito('pointerup', document.body, 200, 40));
    expect(onMove).toHaveBeenCalledTimes(1);

    await act(async () => void dito('pointerdown', carta('d1'), 200, 40, 'mouse'));
    await act(async () => void carta('d1').click());
    // Deve fallire se: il clic resta fermo per 400 ms qualunque cosa succeda, e il primo clic vero dopo il trascinamento si perde.
    expect(onOpen).toHaveBeenCalledTimes(1);
});

// v4.35.3 (R1 della revisione della v4.35.2): dalla pressione alla fine niente drag del browser sulla carta. Safari su iOS e
// Chrome su Android, col dito fermo più di mezzo secondo, avviano il loro su un elemento `draggable` e si prendono il dito. Il
// DOM finto non conosce `-webkit-user-drag`: si guarda che il pezzo lo scriva e lo tolga (in Chromium lo guarda TC.1).
it('dalla pressione la carta non ha il drag del browser (`-webkit-user-drag: none`), e alla fine lo riprende (R1)', async () => {
    const stile = carta('d1').style;
    const scritto = vi.spyOn(stile, 'setProperty');
    const tolto = vi.spyOn(stile, 'removeProperty');
    posa('d1');

    // Deve fallire se: lo stile arriva solo con la presa (a 250 ms), quando il browser può aver già cominciato.
    expect(scritto).toHaveBeenCalledWith('-webkit-user-drag', 'none');
    expect(tolto).not.toHaveBeenCalledWith('-webkit-user-drag');
    await act(() => aspetta(300));
    await act(async () => void dito('pointerup', document.body, 20, 20));

    expect(tolto).toHaveBeenCalledWith('-webkit-user-drag');
});

// v4.35.3 (R2): la lavagna si aggiorna mentre il dito tiene la carta (la DealPipeline rilegge le fasi ogni 20 s), e la carta
// toccata esce dal documento: il dito non fa scorrere la pagina, e alla fine la carta nuova non resta presa né la colonna accesa.
it('se la lavagna si aggiorna mentre il dito tiene la carta, il dito non fa scorrere la pagina e alla fine niente resta preso (R2)', async () => {
    const toccata = carta('d1');
    dito('pointerdown', toccata, 20, 20);
    await act(() => aspetta(300));
    sottoIlDito = colonna('prop');
    await act(async () => void dito('pointermove', document.body, 200, 40));

    // Un collega ha spostato la trattativa: le fasi nuove la mettono in «Proposta», e React rifà la carta.
    const nuove = [{ ...FASI[0]!, deals: [] }, { ...FASI[1]!, deals: [...FASI[1]!.deals, FASI[0]!.deals[0]!] }];
    await act(async () => radice.render(<DealPipeline stages={nuove} onMove={onMove} onOpen={onOpen} />));
    expect(toccata.isConnected).toBe(false);
    expect(carta('d1').classList.contains('is-dragging')).toBe(true);

    const scorrimento = new Event('touchmove', { bubbles: true, cancelable: true });
    toccata.dispatchEvent(scorrimento);
    sottoIlDito = document.body;
    await act(async () => void dito('pointerup', document.body, 5, 5));

    // Deve fallire se: il touchmove della carta uscita non arriva a nessuno, o il dragend va solo a lei.
    expect(scorrimento.defaultPrevented).toBe(true);
    expect(document.querySelector('.is-dragging, .is-over, .zr-card-ghost')).toBeNull();
});

// v4.35.4 (zr-crm e zr-pm-74, 16/11): sul CRM la lavagna sta dentro il margine della pagina (32 px per lato) e la seconda fase,
// a 390 px, comincia oltre il bordo destro. Il dito che la cerca va nel margine, dove la lavagna scorre da sola: lasciata lì, la
// carta deve andare alla colonna che si vede sul bordo, all'altezza del dito, e non tornare indietro.
it('il dito nel margine accanto alla lavagna, alla sua altezza, conta come sul bordo: la carta va alla colonna che si vede lì (v4.35.4)', async () => {
    const lavagna = document.querySelector<HTMLElement>('.zr-lanes')!;
    lavagna.getBoundingClientRect = () => ({ left: 32, right: 358, top: 0, bottom: 400, width: 326, height: 400, x: 32, y: 0, toJSON: () => ({}) });
    const dove: number[] = [];
    document.elementFromPoint = (x: number) => (dove.push(x), x > 358 || x < 32 ? document.body : colonna('prop'));

    posa('d1', 100, 40);
    await act(() => aspetta(300));
    await act(async () => void dito('pointermove', document.body, 380, 40));
    await act(async () => void dito('pointerup', document.body, 380, 40));

    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove.mock.calls[0]?.slice(1)).toStrictEqual(['prop', 'new']);
    expect(Math.max(...dove)).toBeLessThan(358);
});

// v4.36.0 (zr-crm-35, 16/11, prova dal vivo della v4.35.4): col dito fermo nel margine la lavagna scorre fino in fondo, e lì
// sul bordo c'è il suo padding, non una colonna. Lasciata lì, la carta deve andare all'ultima colonna, quella che si vede.
it('a fine corsa, col dito nel margine, il padding della lavagna sul bordo non ferma la carta: va alla colonna accanto (v4.36.0)', async () => {
    const lavagna = document.querySelector<HTMLElement>('.zr-lanes')!;
    lavagna.getBoundingClientRect = () => ({ left: 32, right: 358, top: 0, bottom: 400, width: 326, height: 400, x: 32, y: 0, toJSON: () => ({}) });
    lavagna.style.padding = '0 23px';
    document.elementFromPoint = (x: number) => (x > 358 || x < 32 ? document.body : x >= 335 || x <= 55 ? lavagna : colonna('prop'));

    posa('d1', 100, 40);
    await act(() => aspetta(300));
    await act(async () => void dito('pointermove', document.body, 380, 40));
    await act(async () => void dito('pointerup', document.body, 380, 40));

    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove.mock.calls[0]?.slice(1)).toStrictEqual(['prop', 'new']);
});

it('sopra o sotto la lavagna, fuori dalla sua altezza, la carta lasciata torna dov\'era (v4.35.4)', async () => {
    const lavagna = document.querySelector<HTMLElement>('.zr-lanes')!;
    lavagna.getBoundingClientRect = () => ({ left: 32, right: 358, top: 100, bottom: 400, width: 326, height: 300, x: 32, y: 100, toJSON: () => ({}) });
    document.elementFromPoint = (x: number, y: number) => (x > 358 || x < 32 || y < 100 || y > 400 ? document.body : colonna('prop'));

    posa('d1', 100, 140);
    await act(() => aspetta(300));
    await act(async () => void dito('pointermove', document.body, 380, 60));
    await act(async () => void dito('pointerup', document.body, 380, 60));

    expect(onMove).not.toHaveBeenCalled();
    expect(colonna('new').contains(carta('d1'))).toBe(true);
});

// Richiesta 299 (zr-crm-35 su crm.zeiras.com, regola di zr-pm-74 del 18/11): fuori dalla lavagna nessuna colonna segnata. Dalla
// v5.14.0 (lotto 0536) la DealPipeline spegne da sé la colonna quando il puntatore ne esce (`onDragLeave`, come la KanbanBoard).
it('col dito fuori dalla lavagna, durante la tenuta, nessuna colonna è segnata; rientrato, sì; lasciata fuori, niente resta segnato (richiesta 299)', async () => {
    posa('d1');
    await act(() => aspetta(300));
    sottoIlDito = colonna('prop');
    await act(async () => void dito('pointermove', document.body, 200, 40));
    expect(colonna('prop').classList.contains('is-over')).toBe(true);

    // Deve fallire se: col dito fuori la colonna d'origine resta evidenziata fino al rilascio.
    sottoIlDito = document.body;
    await act(async () => void dito('pointermove', document.body, 200, 900));
    expect(document.querySelector('.zr-lanes .is-over')).toBeNull();

    sottoIlDito = colonna('prop');
    await act(async () => void dito('pointermove', document.body, 200, 40));
    expect(colonna('prop').classList.contains('is-over')).toBe(true);

    sottoIlDito = document.body;
    await act(async () => void dito('pointermove', document.body, 200, 900));
    await act(async () => void dito('pointerup', document.body, 200, 900));
    expect(document.querySelector('.zr-lanes .is-over, .zr-lanes .is-dragging')).toBeNull();
    expect(onMove).not.toHaveBeenCalled();
});

it('col mouse, il drag del browser che esce dalla colonna la spegne, anche fuori dalla lavagna; da una colonna all\'altra si segna quella nuova (richiesta 299)', async () => {
    const drag = (tipo: string, dove: EventTarget, legato: EventTarget | null = null) =>
        act(async () => void dove.dispatchEvent(new MouseEvent(tipo, { bubbles: true, cancelable: true, relatedTarget: legato })));

    await drag('dragstart', carta('d1'));
    await drag('dragover', colonna('prop'));
    expect(colonna('prop').classList.contains('is-over')).toBe(true);
    // Deve fallire se: un dragleave verso un elemento dentro la colonna la spegne.
    await drag('dragleave', colonna('prop'), colonna('prop').querySelector('h3, header, div'));
    expect(colonna('prop').classList.contains('is-over')).toBe(true);
    // Deve fallire se: uscito il puntatore dalla lavagna, la colonna resta segnata.
    await drag('dragleave', colonna('prop'), document.body);
    expect(document.querySelector('.zr-lanes .is-over')).toBeNull();
    await drag('dragover', colonna('new'));
    expect(colonna('new').classList.contains('is-over')).toBe(true);
    await drag('dragleave', colonna('new'), null);
    expect(document.querySelector('.zr-lanes .is-over')).toBeNull();
    await drag('dragend', carta('d1'));
    expect(document.querySelector('.zr-lanes .is-over, .zr-lanes .is-dragging')).toBeNull();
});

// Revisione del lotto 0536 (R1): la penna prende la carta come il dito (R7 della revisione della v4.35.2), il mouse no: il mouse
// tenuto fermo resta del drag del browser.
it('la penna ferma 250 ms prende la carta; il mouse fermo no (revisione del lotto 0536, R1)', async () => {
    dito('pointerdown', carta('d1'), 20, 20, 'pen');
    await act(() => aspetta(300));
    // Deve fallire se: il design system ascolta solo il dito.
    expect(document.querySelector('.zr-card-ghost')).not.toBeNull();
    await act(async () => void dito('pointercancel', document.body, 20, 20, 'pen'));
    expect(document.querySelector('.zr-card-ghost, .is-dragging')).toBeNull();

    dito('pointerdown', carta('d1'), 20, 20, 'mouse');
    await act(() => aspetta(300));
    // Deve fallire se: il mouse tenuto fermo crea la copia e ferma il drag del browser.
    expect(document.querySelector('.zr-card-ghost, .is-dragging')).toBeNull();
    await act(async () => void dito('pointerup', document.body, 20, 20, 'mouse'));
});

// Revisione del lotto 0536 (R3): la lavagna smontata mentre il dito tiene la carta (una navigazione) chiude la presa: la copia
// sparisce e un tocco nuovo su un'altra lavagna si prende di nuovo.
it('smontata la lavagna con la carta presa, la copia sparisce e la presa finisce (revisione del lotto 0536, R3)', async () => {
    posa('d1');
    await act(() => aspetta(300));
    expect(document.querySelector('.zr-card-ghost')).not.toBeNull();

    await act(async () => radice.unmount());
    // Deve fallire se: la copia resta a schermo fino al dito alzato.
    expect(document.querySelector('.zr-card-ghost')).toBeNull();

    radice = createRoot(contenitore);
    await act(async () => radice.render(<DealPipeline stages={FASI} onMove={onMove} onOpen={onOpen} />));
    posa('d1');
    await act(() => aspetta(300));
    expect(document.querySelector('.zr-card-ghost')).not.toBeNull();
    await act(async () => void dito('pointercancel', document.body, 20, 20));
});
