import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SetupFlow } from './zeiras/componenti';
import type { SetupStep } from '../zeiras/index';

// v5.44.0 (lotto 0554 del design system, tag ds-1796506714-edfd, con le correzioni della revisione). Richiesta 404 (zr-bookings-37): con `sequential` un passo si
// apre solo dopo i precedenti fatti (o saltabili), il passo spento dice perché e «Avanti» resta spento finché il passo non è fatto.
// Richiesta 411 (voce 4768, l'Importa di zr-crm): un passo che esegue un'operazione spegne «Avanti», toglie «Indietro» e «Salta»,
// annuncia lo stato e chiede conferma a chiudere la pagina; il Rapporto finale si chiude con «Fatto», senza «Indietro».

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

const campo = (k: string) => ({ key: k, label: `Campo ${k}`, kind: 'text' as const, value: '', onSave: () => {} });
const passi = (fatto0: boolean, extra: (s: SetupStep[]) => void = () => {}): SetupStep[] => {
    const s: SetupStep[] = [
        { id: 'a', title: 'Il nome', short: 'Nome', done: fatto0, fields: [campo('n')] },
        { id: 'b', title: 'Le date', short: 'Date', done: false, skippable: true, fields: [campo('d')] },
        { id: 'c', title: 'I rischi', short: 'Rischi', done: false, fields: [campo('r')] },
    ];
    extra(s);
    return s;
};

type Prove = { log: string[] };
function Flusso({ steps, inizio = 0, prove, ...altro }: { steps: SetupStep[]; inizio?: number; prove: Prove; sequential?: boolean; noSummary?: boolean }) {
    const [step, setStep] = useState(inizio);
    return (
        <SetupFlow title="Prepara il progetto" steps={steps} step={step} {...altro}
            onStepChange={(n) => { prove.log.push(`step${n}`); setStep(n); }}
            summary={[{ step: 0, label: 'Nome', value: 'Alfa' }]}
            onSkip={() => prove.log.push('skip')} onCreate={() => prove.log.push('create')} onDone={() => prove.log.push('done')} />
    );
}

const pulsante = (testo: string) => [...contenitore.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.trim() === testo);
const passiInElenco = () => [...contenitore.querySelectorAll<HTMLButtonElement>('.zr-setup-steps button')];
const testo = () => contenitore.textContent ?? '';

describe('richiesta 404: SetupFlow sequential', () => {
    it('S1: il passo dopo uno non fatto è spento, dice perché e non si apre', async () => {
        const prove: Prove = { log: [] };
        await act(async () => radice.render(<Flusso steps={passi(false)} prove={prove} sequential />));
        const secondo = passiInElenco()[1];
        expect(secondo.getAttribute('aria-disabled')).toBe('true');
        expect(secondo.textContent).toContain('disponibile dopo «Nome»');
        await act(async () => secondo.click());
        expect(prove.log).toEqual([]);
    });

    it('S2: «Avanti» spento finché il passo non è fatto, col perché', async () => {
        const prove: Prove = { log: [] };
        await act(async () => radice.render(<Flusso steps={passi(false)} prove={prove} sequential />));
        const avanti = pulsante('Avanti');
        expect(avanti?.getAttribute('aria-disabled')).toBe('true');
        await act(async () => avanti?.click());
        expect(prove.log).toEqual([]);
        expect(testo()).toContain('Completa questo passo per andare avanti.');
    });

    it('S3: col primo passo fatto il saltabile e quello dopo si aprono, e sul saltabile vuoto «Salta questo passo» va (richiesta 586)', async () => {
        const prove: Prove = { log: [] };
        await act(async () => radice.render(<Flusso steps={passi(true)} prove={prove} sequential inizio={1} />));
        expect(passiInElenco().slice(1, 3).every((b) => !b.getAttribute('aria-disabled'))).toBe(true);
        expect(pulsante('Avanti')).toBeUndefined();
        expect(pulsante('Salta questo passo')?.getAttribute('aria-disabled')).toBeNull();
    });

    it('S4: senza sequential nessun passo è spento (il comportamento di prima)', async () => {
        const prove: Prove = { log: [] };
        await act(async () => radice.render(<Flusso steps={passi(false)} prove={prove} />));
        expect(passiInElenco().some((b) => b.getAttribute('aria-disabled') === 'true')).toBe(false);
    });
});

describe('richiesta 411: SetupFlow, il passo che esegue un operazione e il Rapporto', () => {
    it('O1: in corso «Avanti» è spento, niente «Indietro» né «Salta», «Annulla» chiama onCancel, lo stato è annunciato', async () => {
        const prove: Prove = { log: [] };
        const steps = passi(true, (s) => { s[1].operation = { state: 'running', onCancel: () => prove.log.push('cancel') }; });
        await act(async () => radice.render(<Flusso steps={steps} prove={prove} inizio={1} />));
        expect(pulsante('Avanti')?.getAttribute('aria-disabled')).toBe('true');
        expect(pulsante('Indietro')).toBeUndefined();
        expect(pulsante('Salta')).toBeUndefined();
        expect([...contenitore.querySelectorAll('[role=status]')].some((e) => e.textContent?.includes('Operazione in corso'))).toBe(true);
        await act(async () => pulsante('Annulla')?.click());
        await act(async () => pulsante('Avanti')?.click());
        expect(prove.log).toEqual(['cancel']);
    });

    it('O2: in corso chiudere la pagina chiede conferma; finita, no', async () => {
        const prove: Prove = { log: [] };
        const conStato = (state: 'running' | 'ok') => passi(true, (s) => { s[1].operation = { state }; });
        const chiude = () => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; };
        await act(async () => radice.render(<Flusso steps={conStato('running')} prove={prove} inizio={1} />));
        expect(chiude()).toBe(true);
        await act(async () => radice.render(<Flusso steps={conStato('ok')} prove={prove} inizio={1} />));
        expect(chiude()).toBe(false);
    });

    it('O3: fallita, «Riprova» chiama onRetry e «Avanti» resta spento', async () => {
        const prove: Prove = { log: [] };
        const steps = passi(true, (s) => { s[1].operation = { state: 'failed', onRetry: () => prove.log.push('retry') }; });
        await act(async () => radice.render(<Flusso steps={steps} prove={prove} inizio={1} />));
        await act(async () => pulsante('Riprova')?.click());
        expect(prove.log).toEqual(['retry']);
        expect(pulsante('Avanti')?.getAttribute('aria-disabled')).toBe('true');
    });

    it('O4: fallita o non fatta, i passi dopo e il riepilogo restano chiusi anche senza sequential e col passo compilato; senza onRetry niente «Riprova»', async () => {
        for (const state of ['failed', 'idle'] as const) {
            const prove: Prove = { log: [] };
            const steps = passi(true, (s) => { s[1].done = true; s[1].operation = { state }; });
            await act(async () => radice.render(<Flusso key={state} steps={steps} prove={prove} inizio={1} />));
            expect(passiInElenco().map((b) => b.getAttribute('aria-disabled') === 'true')).toEqual([false, false, true, true]);
            await act(async () => passiInElenco()[2].click());
            await act(async () => passiInElenco()[3].click());
            await act(async () => pulsante('Avanti')?.click());
            expect(prove.log).toEqual([]);
            expect(testo()).toContain('Avanti si attiva quando l’operazione è riuscita, anche con errori.');
            expect(testo()).not.toContain('Riprova');
        }
    });

    it('O5: riuscita, o riuscita con errori, «Avanti» va al passo dopo e i passi dopo sono aperti', async () => {
        for (const state of ['ok', 'partial'] as const) {
            const prove: Prove = { log: [] };
            const steps = passi(true, (s) => { s[1].operation = { state }; });
            await act(async () => radice.render(<Flusso key={state} steps={steps} prove={prove} inizio={1} />));
            expect(passiInElenco()[2].getAttribute('aria-disabled')).toBeNull();
            await act(async () => pulsante('Avanti')?.click());
            expect(prove.log).toEqual(['step2']);
        }
    });

    it('R1: il Rapporto si chiude con «Fatto» (onDone), senza «Indietro» né «Salta», e i passi di prima non si riaprono', async () => {
        const prove: Prove = { log: [] };
        const steps = passi(true, (s) => { s[2].report = true; });
        await act(async () => radice.render(<Flusso steps={steps} prove={prove} inizio={2} noSummary />));
        expect(pulsante('Indietro')).toBeUndefined();
        expect(pulsante('Salta')).toBeUndefined();
        await act(async () => passiInElenco()[0].click());
        await act(async () => pulsante('Fatto')?.click());
        expect(prove.log).toEqual(['done']);
    });
});
