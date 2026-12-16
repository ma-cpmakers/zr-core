import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Button, DealPipeline, Dialog } from './zeiras/componenti';

// Voce #5113 (lotto 0607 del design system, richiesta 493 di zr-crm via zr-pm-ac, Decisione 41026 del 16/12):
// «Sposta in…» dal «⋯» con onMove che aspetta (Promise) e il dialogo del modulo aperto nel frattempo (il motivo
// della perdita del CRM). Annullato, il fuoco torna sul «⋯» della carta anche se il no arriva col fuoco ancora nel
// dialogo; se il fuoco è andato su un altro elemento resta lì. È il caso della Lavagna del CRM, riprodotto.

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

const fasi = (kind?: string) => [
    { id: 'new', title: 'UAT Nuovo', deals: [{ id: 'd1', title: 'UAT A', company: 'UAT', amount: 1000 }] },
    { id: 'lost', title: 'UAT Perse', kind, deals: [] },
];
const dopo = (ms: number) => act(() => new Promise<void>((fatto) => setTimeout(fatto, ms)));
const trePunti = () => contenitore.querySelector<HTMLElement>('article[data-deal-id="d1"] .zr-card-actions')!;
const bottone = (testo: string) => [...document.querySelectorAll<HTMLElement>('button')].find((b) => b.textContent === testo)!;

function Lavagna({ kind, dialogo }: { kind?: string; dialogo: boolean }) {
    const [no, setNo] = useState<null | (() => void)>(null);
    const annulla = () => { no?.(); setNo(null); };
    return <>
        <DealPipeline stages={fasi(kind) as never} onMove={() => new Promise<boolean>((ris) => { setNo(() => () => ris(false)); })} />
        <button>UAT altrove</button>
        {no && !dialogo && <button onClick={annulla}>Annulla</button>}
        {no && dialogo && <Dialog open title="UAT Persa" onClose={annulla} footer={<Button onClick={annulla}>Annulla</Button>}>UAT motivo</Dialog>}
    </>;
}

async function spostaDalMenu(kind: string | undefined, dialogo: boolean) {
    await act(async () => radice.render(<Lavagna kind={kind} dialogo={dialogo} />));
    await act(async () => trePunti().click());
    const voce = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((v) => v.textContent?.includes('UAT Perse'))!;
    await act(async () => voce.click());
    await dopo(20);
}

describe('T1 · annullato «Sposta in…» con onMove che aspetta, il fuoco torna sul «⋯» (richiesta 493)', () => {
    for (const kind of ['lost', undefined]) {
        // deve fallire se: col fuoco nel dialogo del modulo quando arriva il no, il ritorno al «⋯» non è chiesto (tag ds-1797386883-dd4c)
        it(`T1.1 · col dialogo del modulo (fase ${kind ?? 'aperta'}): l'«Annulla» del dialogo rende il fuoco al «⋯»`, async () => {
            await spostaDalMenu(kind, true);
            expect(document.activeElement?.closest('[role="dialog"]')).not.toBeNull();
            await act(async () => bottone('Annulla').click());
            await dopo(50);
            expect(document.activeElement).toBe(trePunti());
        });

        // deve fallire se: un «Annulla» della pagina fuori dalla lavagna non rende il fuoco al «⋯»
        it(`T1.2 · senza dialogo (fase ${kind ?? 'aperta'}): l'«Annulla» della pagina rende il fuoco al «⋯»`, async () => {
            await spostaDalMenu(kind, false);
            await act(async () => bottone('Annulla').click());
            await dopo(50);
            expect(document.activeElement).toBe(trePunti());
        });
    }

    // deve fallire se: il ritorno al «⋯» prende il fuoco a chi l'ha portato su un altro elemento nel frattempo
    it('T1.3 · se nel frattempo il fuoco è andato su un altro elemento, resta lì', async () => {
        await spostaDalMenu('lost', false);
        const altrove = bottone('UAT altrove');
        await act(async () => { altrove.focus(); });
        await act(async () => bottone('Annulla').click());
        await dopo(50);
        expect(document.activeElement).toBe(altrove);
    });
});
