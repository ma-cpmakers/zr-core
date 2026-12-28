import { contaCopie, type ContoDelleCopie } from './copie';

// Voce #5955, T1.4 e T1.11: prima di «Esci» la cornice conta le copie di tutti i moduli attivi. Quelle della pagina le legge da
// sé; quelle di un altro modulo le chiede alla sua pagina /zr/copie (T1.2), aperta in un riquadro nascosto, con postMessage. Il
// conto è completo o «non noto» (`null`), mai parziale (K.13b): un modulo che non risponde entro 1,5 s in tutto, una risposta
// d'altra forma o copie illeggibili fanno «non noto». Zero → si esce come oggi, senza dialogo (K.1). Il pezzo arriva solo al clic.

export const TEMPO_DEL_CONTO = 1500;

export interface DomandaDelConto {
    zr: 'copie';
    richiesta: string;
    azione: 'conta';
    persona: string;
}

/** Manda la domanda alla pagina delle copie di un'origine e dà la sua risposta; `segnale` dice che non serve più. */
export type ChiediA = (origine: string, domanda: DomandaDelConto, segnale: AbortSignal) => Promise<unknown>;

function numero(n: unknown): n is number {
    return typeof n === 'number' && Number.isInteger(n) && n >= 0;
}

/** Il conto di una risposta della pagina delle copie, o `null` se è «non noto» o d'altra forma. */
function contoDellaRisposta(risposta: unknown, richiesta: string): ContoDelleCopie | null {
    const r = risposta as { zr?: unknown; richiesta?: unknown; conto?: { esito_da_controllare?: unknown; non_partita?: unknown } | null } | null;
    const c = r?.conto;
    if (r?.zr !== 'copie' || r.richiesta !== richiesta || typeof c !== 'object' || c === null || !numero(c.esito_da_controllare) || !numero(c.non_partita)) {
        return null;
    }

    return { esito_da_controllare: c.esito_da_controllare, non_partita: c.non_partita };
}

/**
 * Le copie della persona in tutte le origini, sommate per tipo; `null` («non noto») se una non risponde in `tempo`, in tutto, o
 * risponde «non noto». L'origine della pagina (`qui`) si legge da sé, senza riquadro.
 */
export function contaNeiModuli(
    origini: readonly string[],
    persona: string,
    { qui = location.origin, chiedi = chiediConUnRiquadro(window), tempo = TEMPO_DEL_CONTO }: { qui?: string; chiedi?: ChiediA; tempo?: number } = {},
): Promise<ContoDelleCopie | null> {
    const altre = [...new Set(origini)].filter((o) => o !== qui);
    const nostre = origini.includes(qui) ? contaCopie(persona) : { esito_da_controllare: 0, non_partita: 0 };
    if (nostre === null) {
        return Promise.resolve(null);
    }
    const basta = new AbortController();
    const richiesta = Math.random().toString(36).slice(2);

    return new Promise<ContoDelleCopie | null>((risolvi) => {
        const somma = { ...nostre };
        let mancano = altre.length;
        const fine = (conto: ContoDelleCopie | null) => {
            clearTimeout(scade);
            basta.abort();
            risolvi(conto);
        };
        const scade = setTimeout(() => fine(null), tempo);
        if (mancano === 0) {
            fine(somma);
        }
        for (const origine of altre) {
            chiedi(origine, { zr: 'copie', richiesta, azione: 'conta', persona }, basta.signal).then(
                (risposta) => {
                    const conto = contoDellaRisposta(risposta, richiesta);
                    if (conto === null) {
                        return fine(null);
                    }
                    somma.esito_da_controllare += conto.esito_da_controllare;
                    somma.non_partita += conto.non_partita;
                    if (--mancano === 0) {
                        fine(somma);
                    }
                },
                () => fine(null),
            );
        }
    });
}

/**
 * Chiede con un riquadro nascosto sulla pagina /zr/copie dell'origine: la domanda va solo a quell'origine, e vale la sola
 * risposta che arriva da quel riquadro e da quell'origine, con la stessa richiesta. Il riquadro si toglie a risposta avuta o
 * quando il conto non la aspetta più.
 */
export function chiediConUnRiquadro(finestra: Window, crea = () => finestra.document.createElement('iframe')): ChiediA {
    return (origine, domanda, segnale) =>
        new Promise((risolvi) => {
            const riquadro = crea();
            const togli = () => {
                finestra.removeEventListener('message', ascolta);
                riquadro.remove();
            };
            const ascolta = (evento: MessageEvent) => {
                const dati = evento.data as { zr?: unknown; richiesta?: unknown } | null;
                if (evento.origin === origine && evento.source === riquadro.contentWindow && dati?.zr === 'copie' && dati.richiesta === domanda.richiesta) {
                    togli();
                    risolvi(evento.data);
                }
            };
            segnale.addEventListener('abort', togli, { once: true });
            finestra.addEventListener('message', ascolta);
            riquadro.setAttribute('aria-hidden', 'true');
            riquadro.tabIndex = -1;
            riquadro.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
            riquadro.addEventListener('load', () => riquadro.contentWindow?.postMessage(domanda, origine), { once: true });
            riquadro.src = `${origine}/zr/copie`;
            finestra.document.body.append(riquadro);
        });
}

/**
 * Il clic su «Esci» (T1.4): `inAttesa(true)` finché conta (il comando in attesa, e né uscita né conferma a metà, K.13c), poi
 * zero copie → `esci()` come oggi (K.1), altrimenti `conferma(conto)`, `null` per la forma senza numeri. Un conto che si rompe
 * vale «non noto»: nessun caso blocca l'uscita (T1.11).
 */
export async function primaDiUscire({
    conta,
    esci,
    conferma,
    inAttesa = () => {},
}: {
    conta: () => Promise<ContoDelleCopie | null>;
    esci: () => void;
    conferma: (conto: ContoDelleCopie | null) => void;
    inAttesa?: (si: boolean) => void;
}): Promise<void> {
    inAttesa(true);
    const conto = await conta().catch(() => null);
    inAttesa(false);
    if (conto !== null && conto.esito_da_controllare === 0 && conto.non_partita === 0) {
        esci();
    } else {
        conferma(conto);
    }
}
