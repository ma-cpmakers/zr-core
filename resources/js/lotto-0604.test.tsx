import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DealPipeline } from './zeiras/componenti';

// Voce #5113 (lotto 0604 del design system, richiesta 490 di zr-crm, sì di zr-pm-ac del 15/12): annullato «Sposta in…»
// dal «⋯» di una carta della DealPipeline (onMove dà false, o una Promise rifiutata o risolta a false), il fuoco torna sul
// «⋯» della carta, non sulla carta e non sulla pagina. Il trascinamento annullato lascia il fuoco dove lo lasciava prima.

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
    { id: 'new', title: 'UAT Nuovo', deals: [{ id: 'd1', title: 'UAT A', company: 'UAT', amount: 1000 }] },
    { id: 'won', title: 'UAT Vinto', deals: [] },
];
const carta = (id: string) => contenitore.querySelector<HTMLElement>(`article[data-deal-id="${id}"]`)!;
const tre = (id: string) => carta(id).querySelector<HTMLButtonElement>('.zr-card-actions')!;
const colonna = (id: string) => contenitore.querySelector<HTMLElement>(`section.zr-col[data-stage="${id}"]`)!;
const dopo = () => act(() => new Promise<void>((fatto) => setTimeout(fatto, 5)));

/** «Sposta in UAT Vinto» dal «⋯» della carta: col mouse (clic sul «⋯») o con la tastiera («.» sulla carta). */
async function spostaDalMenu(tastiera: boolean) {
    if (tastiera) {
        carta('d1').focus();
        await act(async () => {
            carta('d1').dispatchEvent(new KeyboardEvent('keydown', { key: '.', bubbles: true, cancelable: true }));
        });
    } else {
        await act(async () => tre('d1').click());
    }
    const voce = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((v) => v.textContent?.includes('UAT Vinto'));
    expect(voce, 'la voce «Sposta in UAT Vinto» nel menu del «⋯»').toBeTruthy();
    await act(async () => voce!.click());
    await dopo();
}

describe('lotto 0604: annullato «Sposta in…», il fuoco torna sul «⋯» della carta (richiesta 490)', () => {
    for (const tastiera of [true, false]) {
        const come = tastiera ? 'aperto con la tastiera' : 'aperto col mouse';

        it(`T1.1 onMove dà false (menu ${come}): il fuoco è sul «⋯» della stessa carta`, async () => {
            await act(async () => radice.render(<DealPipeline stages={fasi()} onMove={() => false} />));
            await spostaDalMenu(tastiera);
            expect(colonna('new').contains(carta('d1')), 'la carta resta nella sua fase').toBe(true);
            expect(document.activeElement).toBe(tre('d1'));
        });

        for (const esito of ['risolta a false', 'rifiutata'] as const) {
            it(`T1.2 onMove dà una Promise ${esito} (menu ${come}): tornata la carta, il fuoco è sul suo «⋯»`, async () => {
                let chiudi: (ok: boolean) => void = () => {};
                const promessa = () =>
                    new Promise<boolean>((risolvi, rifiuta) => {
                        chiudi = (ok) => (esito === 'rifiutata' ? rifiuta(new Error('no')) : risolvi(ok));
                    });
                await act(async () => radice.render(<DealPipeline stages={fasi()} onMove={promessa} />));
                await spostaDalMenu(tastiera);
                expect(colonna('won').contains(carta('d1')), 'la carta aspetta nella fase nuova').toBe(true);
                await act(async () => chiudi(false));
                await dopo();
                expect(colonna('new').contains(carta('d1')), 'la carta è tornata nella sua fase').toBe(true);
                expect(document.activeElement).toBe(tre('d1'));
                expect(document.activeElement?.isConnected).toBe(true);
            });
        }
    }

    it('R2 col fuoco portato fuori dalla lavagna appena annullato lo spostamento, il fuoco resta fuori', async () => {
        let chiudi: (ok: boolean) => void = () => {};
        await act(async () => radice.render(<DealPipeline stages={fasi()} onMove={() => new Promise<boolean>((risolvi) => (chiudi = risolvi))} />));
        await spostaDalMenu(true);
        const fuori = document.body.appendChild(document.createElement('button'));
        await act(async () => chiudi(false));
        fuori.focus(); // prima che il fuoco torni sul «⋯»: chi l'ha portato altrove lo tiene
        await dopo();
        expect(colonna('new').contains(carta('d1'))).toBe(true);
        expect(document.activeElement).toBe(fuori);
        fuori.remove();
    });

    it('R3 smontata la lavagna prima che il fuoco torni, niente errori e il fuoco non si sposta', async () => {
        const errori: unknown[] = [];
        const su = (e: ErrorEvent) => errori.push(e.error);
        window.addEventListener('error', su);
        await act(async () => radice.render(<DealPipeline stages={fasi()} onMove={() => false} />));
        carta('d1').focus();
        await act(async () => {
            carta('d1').dispatchEvent(new KeyboardEvent('keydown', { key: '.', bubbles: true, cancelable: true }));
        });
        const voce = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((v) => v.textContent?.includes('UAT Vinto'))!;
        await act(async () => {
            voce.click();
            radice.render(<p>altra pagina</p>);
        });
        await dopo();
        window.removeEventListener('error', su);
        expect(errori).toEqual([]);
        expect(document.activeElement).toBe(document.body);
    });

    it('R1 col modulo che rimanda stages nuove nello stesso giro di onMove a false, il fuoco va comunque sul «⋯»', async () => {
        function Lavagna() {
            const [st, setSt] = useState(fasi());
            return <DealPipeline stages={st} onMove={() => { setSt(fasi().map((f) => ({ ...f, title: f.title + ' ' }))); return false; }} />;
        }
        await act(async () => radice.render(<Lavagna />));
        await spostaDalMenu(true);
        expect(document.activeElement).toBe(tre('d1'));
    });

    async function trascina(onMove: () => boolean | Promise<boolean>) {
        await act(async () => radice.render(<DealPipeline stages={fasi()} onMove={onMove} />));
        await act(async () => {
            carta('d1').dispatchEvent(new Event('dragstart', { bubbles: true }));
        });
        await act(async () => {
            colonna('won').dispatchEvent(new Event('dragover', { bubbles: true, cancelable: true }));
        });
        await act(async () => {
            colonna('won').dispatchEvent(new Event('drop', { bubbles: true, cancelable: true }));
        });
        await dopo();
    }

    it('T1.3 il trascinamento annullato con false lascia il fuoco dov’era, non sul «⋯»', async () => {
        const fuori = document.body.appendChild(document.createElement('button'));
        fuori.focus();
        await trascina(() => false);
        expect(document.activeElement).toBe(fuori);
        fuori.remove();
    });

    it('T1.3 il trascinamento annullato da una Promise rende il fuoco alla carta, come prima, non al «⋯»', async () => {
        let chiudi: (ok: boolean) => void = () => {};
        await trascina(() => new Promise<boolean>((risolvi) => (chiudi = risolvi)));
        expect(colonna('won').contains(carta('d1')), 'la carta aspetta nella fase nuova').toBe(true);
        await act(async () => chiudi(false));
        await dopo();
        expect(colonna('new').contains(carta('d1'))).toBe(true);
        expect(document.activeElement).toBe(carta('d1'));
    });
});
