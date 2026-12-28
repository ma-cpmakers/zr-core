import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { salvaCopia } from './copie';
import { chiediConUnRiquadro, contaNeiModuli, primaDiUscire, TEMPO_DEL_CONTO, type ChiediA } from './uscita';

// Voce #5955, T1.4 e T1.11: al clic su «Esci» la cornice conta le copie di tutti i moduli attivi, in 1,5 s in tutto. Il conto è
// completo o «non noto» (`null`): un modulo che non risponde in tempo, o che ha copie illeggibili, fa «non noto», mai un conto
// parziale (K.13b). Zero → esce come oggi, senza dialogo (K.1); intanto non si esce e non si mostra una conferma a metà (K.13c).
// Deve fallire se: con un modulo muto si vedono i numeri degli altri, o con zero copie compare il dialogo.

const ANNA = 'impronta-anna';
const QUI = 'https://home.zeiras.com';
const BOARD = 'https://board.zeiras.com';
const CRM = 'https://crm.zeiras.com';
const zero = { esito_da_controllare: 0, non_partita: 0 };

/** Un riquadro che non carica niente (happy-dom chiederebbe davvero l'indirizzo in rete): l'indirizzo resta in `data-src`. */
function senzaRete(): HTMLIFrameElement {
    const riquadro = document.createElement('iframe');
    Object.defineProperty(riquadro, 'src', { get: () => '', set: (v: string) => riquadro.setAttribute('data-src', v) });

    return riquadro;
}

/** Un modulo che risponde col suo conto dopo `ms`; `undefined` = non risponde mai. */
function moduli(risposte: Record<string, { conto: unknown; ms: number } | undefined>): ChiediA {
    return (origine, messaggio) =>
        new Promise((risolvi) => {
            const r = risposte[origine];
            if (r !== undefined) {
                setTimeout(() => risolvi({ zr: 'copie', richiesta: messaggio.richiesta, conto: r.conto }), r.ms);
            }
        });
}

beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

describe('contaNeiModuli (T1.4, T1.11)', () => {
    it('somma per tipo le copie di qui e degli altri moduli', async () => {
        salvaCopia(ANNA, { id: 'home:nota:1', tipo: 'non_partita', testo: 'a' });
        const chiedi = moduli({ [BOARD]: { conto: { esito_da_controllare: 2, non_partita: 0 }, ms: 100 }, [CRM]: { conto: { esito_da_controllare: 0, non_partita: 1 }, ms: 300 } });
        const conto = contaNeiModuli([QUI, BOARD, CRM], ANNA, { qui: QUI, chiedi });
        await vi.advanceTimersByTimeAsync(300);
        await expect(conto).resolves.toEqual({ esito_da_controllare: 2, non_partita: 2 });
    });

    it('K.13b: un modulo muto fa «non noto», non i numeri degli altri', async () => {
        const chiedi = moduli({ [BOARD]: { conto: { esito_da_controllare: 3, non_partita: 1 }, ms: 10 }, [CRM]: undefined });
        const conto = contaNeiModuli([QUI, BOARD, CRM], ANNA, { qui: QUI, chiedi });
        let esito: unknown = 'in corso';
        void conto.then((c) => (esito = c));
        await vi.advanceTimersByTimeAsync(TEMPO_DEL_CONTO - 1);
        expect(esito).toBe('in corso');
        await vi.advanceTimersByTimeAsync(1);
        expect(esito).toBeNull();
    });

    it('il tempo è 1,5 s in tutto, non per modulo', async () => {
        expect(TEMPO_DEL_CONTO).toBe(1500);
        const chiedi = moduli({ [BOARD]: { conto: zero, ms: 1000 }, [CRM]: { conto: zero, ms: 1600 } });
        const conto = contaNeiModuli([BOARD, CRM], ANNA, { qui: QUI, chiedi });
        await vi.advanceTimersByTimeAsync(1600);
        await expect(conto).resolves.toBeNull();
    });

    it('copie illeggibili in un modulo (conto null) o una risposta d’altra forma fanno «non noto»', async () => {
        const illeggibili = contaNeiModuli([BOARD, CRM], ANNA, { qui: QUI, chiedi: moduli({ [BOARD]: { conto: zero, ms: 5 }, [CRM]: { conto: null, ms: 5 } }) });
        const storta = contaNeiModuli([BOARD], ANNA, { qui: QUI, chiedi: moduli({ [BOARD]: { conto: { esito_da_controllare: -1, non_partita: 0 }, ms: 5 } }) });
        await vi.advanceTimersByTimeAsync(5);
        await expect(illeggibili).resolves.toBeNull();
        await expect(storta).resolves.toBeNull();
    });

    it('copie illeggibili qui fanno «non noto» senza chiedere agli altri di aspettare', async () => {
        localStorage.setItem('zr-copia:rotta', '{non è json');
        const conto = contaNeiModuli([QUI, BOARD], ANNA, { qui: QUI, chiedi: moduli({ [BOARD]: undefined }) });
        await vi.advanceTimersByTimeAsync(0);
        await expect(conto).resolves.toBeNull();
    });

    it('chiede a ogni modulo una volta, con la sola domanda `conta` e l’impronta', async () => {
        const chiedi = vi.fn(moduli({ [BOARD]: { conto: zero, ms: 1 } }));
        const conto = contaNeiModuli([QUI, BOARD, BOARD], ANNA, { qui: QUI, chiedi });
        await vi.advanceTimersByTimeAsync(1);
        await expect(conto).resolves.toEqual(zero);
        expect(chiedi).toHaveBeenCalledTimes(1);
        expect(chiedi.mock.calls[0][1]).toEqual({ zr: 'copie', richiesta: expect.any(String), azione: 'conta', persona: ANNA });
    });
});

describe('primaDiUscire (T1.4)', () => {
    it('K.1: zero copie → esce come oggi, nessun dialogo', async () => {
        const esci = vi.fn();
        const conferma = vi.fn();
        await primaDiUscire({ conta: async () => zero, esci, conferma });
        expect(esci).toHaveBeenCalledOnce();
        expect(conferma).not.toHaveBeenCalled();
    });

    it('copie → la conferma col conto, e non si esce', async () => {
        const esci = vi.fn();
        const conferma = vi.fn();
        await primaDiUscire({ conta: async () => ({ esito_da_controllare: 1, non_partita: 0 }), esci, conferma });
        expect(esci).not.toHaveBeenCalled();
        expect(conferma).toHaveBeenCalledWith({ esito_da_controllare: 1, non_partita: 0 });
    });

    it('«non noto» → la conferma senza numeri (null), mai l’uscita diretta', async () => {
        const esci = vi.fn();
        const conferma = vi.fn();
        await primaDiUscire({ conta: async () => null, esci, conferma });
        expect(esci).not.toHaveBeenCalled();
        expect(conferma).toHaveBeenCalledWith(null);
    });

    it('K.13c: mentre conta il comando è in attesa, e né esce né conferma; poi l’attesa finisce', async () => {
        let finisci: (c: null) => void = () => {};
        const esci = vi.fn();
        const conferma = vi.fn();
        const inAttesa = vi.fn();
        const fatto = primaDiUscire({ conta: () => new Promise((r) => (finisci = r)), esci, conferma, inAttesa });
        expect(inAttesa).toHaveBeenLastCalledWith(true);
        expect(esci).not.toHaveBeenCalled();
        expect(conferma).not.toHaveBeenCalled();
        finisci(null);
        await fatto;
        expect(inAttesa).toHaveBeenLastCalledWith(false);
        expect(conferma).toHaveBeenCalledOnce();
    });

    it('un conto che si rompe non blocca l’uscita: la conferma senza numeri', async () => {
        const conferma = vi.fn();
        await primaDiUscire({ conta: async () => Promise.reject(new Error('giù')), esci: vi.fn(), conferma });
        expect(conferma).toHaveBeenCalledWith(null);
    });
});

describe('chiediConUnRiquadro (T1.4)', () => {
    afterEach(() => document.body.replaceChildren());

    it('apre /zr/copie del modulo in un riquadro nascosto, scrive solo a quell’origine e accetta la sola risposta del riquadro', async () => {
        const risposta = chiediConUnRiquadro(window, senzaRete)(BOARD, { zr: 'copie', richiesta: 'r1', azione: 'conta', persona: ANNA }, new AbortController().signal);
        const riquadro = document.querySelector('iframe')!;
        expect(riquadro.getAttribute('data-src')).toBe(`${BOARD}/zr/copie`);
        expect(riquadro.getAttribute('aria-hidden')).toBe('true');
        expect(riquadro.tabIndex).toBe(-1);
        const scritto = vi.spyOn(riquadro.contentWindow!, 'postMessage').mockImplementation(() => {});
        riquadro.dispatchEvent(new Event('load'));
        expect(scritto).toHaveBeenCalledWith({ zr: 'copie', richiesta: 'r1', azione: 'conta', persona: ANNA }, BOARD);
        const buona = { zr: 'copie', richiesta: 'r1', conto: zero };
        window.dispatchEvent(new MessageEvent('message', { data: buona, origin: CRM, source: riquadro.contentWindow }));
        window.dispatchEvent(new MessageEvent('message', { data: buona, origin: BOARD, source: window }));
        window.dispatchEvent(new MessageEvent('message', { data: { ...buona, richiesta: 'r2' }, origin: BOARD, source: riquadro.contentWindow }));
        window.dispatchEvent(new MessageEvent('message', { data: buona, origin: BOARD, source: riquadro.contentWindow }));
        await expect(risposta).resolves.toEqual(buona);
        expect(document.querySelector('iframe')).toBeNull();
    });

    it('il riquadro di un modulo muto si toglie quando il conto finisce', async () => {
        const conto = contaNeiModuli([BOARD], ANNA, { qui: QUI, chiedi: chiediConUnRiquadro(window, senzaRete) });
        expect(document.querySelectorAll('iframe')).toHaveLength(1);
        await vi.advanceTimersByTimeAsync(TEMPO_DEL_CONTO);
        await expect(conto).resolves.toBeNull();
        expect(document.querySelector('iframe')).toBeNull();
    });
});
