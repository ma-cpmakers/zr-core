// Voce #5955, T1.1: le copie dei testi che la persona ha scritto e che il server non ha (ancora) confermato. È l'unico modo in cui
// un modulo salva, legge e toglie una copia: la cornice le conta prima di «Esci» e le cancella dopo un'uscita riuscita, e lo può
// fare solo se stanno tutte qui, nella stessa forma. Un ingresso a parte, come `importi`: i due ingressi della cornice non lo
// portano.
//
// Due tipi (design del team UX, 2.3): `esito_da_controllare`, un testo mandato senza esito (la nota di AI Board, le note di
// Finanze), e `non_partita`, un testo certamente rifiutato (il motivo di un «No»). I 7 giorni partono dal gesto, una volta sola:
// il passaggio da A a B non li rinnova (C4, K.9). Una copia porta l'impronta della persona: quella di un'altra non si mostra e non
// si conta (K.8). Una copia per chiave della memoria del browser (`zr-copia:<id>`), così due schede che salvano copie diverse
// non si cancellano a vicenda.

/** Il tipo della copia: riga A (l'esito non si sa) o riga B (certamente non partita) della conferma. */
export type TipoDiCopia = 'esito_da_controllare' | 'non_partita';

export interface Copia {
    /** Chi la salva sceglie l'id, unico fra i moduli: `<modulo>:<cosa>:<id>` («aiboard:nota:7»). */
    id: string;
    tipo: TipoDiCopia;
    testo: string;
    /** L'ora del gesto rimasto senza esito, in millisecondi: i 7 giorni partono da qui. */
    gesto: number;
    /** L'impronta della persona che l'ha scritta. */
    persona: string;
}

/** Il conto per tipo; `null` è «non noto» (una copia che non si legge, o la memoria del browser che non risponde): non è zero. */
export type ContoDelleCopie = Record<TipoDiCopia, number>;

export const SETTE_GIORNI = 7 * 24 * 60 * 60 * 1000;

const PREFISSO = 'zr-copia:';

function memoria(): Storage | null {
    try {
        return window.localStorage;
    } catch {
        return null;
    }
}

function eCopia(valore: unknown): valore is Copia {
    if (typeof valore !== 'object' || valore === null) {
        return false;
    }
    const c = valore as Partial<Record<keyof Copia, unknown>>;

    return (
        typeof c.id === 'string' &&
        (c.tipo === 'esito_da_controllare' || c.tipo === 'non_partita') &&
        typeof c.testo === 'string' &&
        typeof c.gesto === 'number' &&
        Number.isFinite(c.gesto) &&
        typeof c.persona === 'string'
    );
}

/** La copia salvata sotto quella chiave; `undefined` se non si legge (né JSON né una copia). */
function leggi(m: Storage, chiave: string): Copia | undefined {
    const testo = m.getItem(chiave);
    if (testo === null) {
        return undefined;
    }
    try {
        const valore: unknown = JSON.parse(testo);

        return eCopia(valore) ? valore : undefined;
    } catch {
        return undefined;
    }
}

function valida(copia: Copia, persona: string, ora: number): boolean {
    return copia.persona === persona && ora - copia.gesto < SETTE_GIORNI;
}

/** Salva (o risalva) una copia della persona; l'ora del gesto è `ora`. Senza memoria del browser non salva e non lancia. */
export function salvaCopia(persona: string, copia: Pick<Copia, 'id' | 'tipo' | 'testo'>, ora: number = Date.now()): void {
    const m = memoria();
    if (m === null) {
        return;
    }
    const intera: Copia = { id: copia.id, tipo: copia.tipo, testo: copia.testo, gesto: ora, persona };
    try {
        m.setItem(PREFISSO + copia.id, JSON.stringify(intera));
    } catch {
        // Memoria piena o negata: la copia non c'è, e il conto non la vedrà.
    }
}

/** La copia della persona con quell'id, se c'è e non è scaduta; altrimenti `null`. */
export function leggiCopia(persona: string, id: string, ora: number = Date.now()): Copia | null {
    const m = memoria();
    if (m === null) {
        return null;
    }
    try {
        const copia = leggi(m, PREFISSO + id);

        return copia !== undefined && copia.id === id && valida(copia, persona, ora) ? copia : null;
    } catch {
        return null;
    }
}

/** L'esito è accertato come non arrivato: la copia della persona passa fra le non partite, con l'ora del gesto di prima (K.9). */
export function passaANonPartita(persona: string, id: string, ora: number = Date.now()): void {
    const copia = leggiCopia(persona, id, ora);
    if (copia === null || copia.tipo === 'non_partita') {
        return;
    }
    try {
        memoria()?.setItem(PREFISSO + id, JSON.stringify({ ...copia, tipo: 'non_partita' }));
    } catch {
        // Non si scrive: resta in A, e si conta una volta sola lo stesso.
    }
}

/** Toglie la copia della persona; quella di un'altra persona resta. */
export function togliCopia(persona: string, id: string): void {
    const m = memoria();
    if (m === null) {
        return;
    }
    try {
        const copia = leggi(m, PREFISSO + id);
        if (copia !== undefined && copia.persona === persona) {
            m.removeItem(PREFISSO + id);
        }
    } catch {
        // Non si toglie: si conterà ancora.
    }
}

/** Le copie della persona per tipo, senza quelle scadute; `null` (non noto) se una copia o la memoria non si leggono. */
export function contaCopie(persona: string, ora: number = Date.now()): ContoDelleCopie | null {
    const m = memoria();
    if (m === null) {
        return null;
    }
    const conto: ContoDelleCopie = { esito_da_controllare: 0, non_partita: 0 };
    try {
        for (let i = 0; i < m.length; i++) {
            const chiave = m.key(i);
            if (chiave === null || !chiave.startsWith(PREFISSO)) {
                continue;
            }
            const copia = leggi(m, chiave);
            if (copia === undefined) {
                return null;
            }
            if (valida(copia, persona, ora)) {
                conto[copia.tipo]++;
            }
        }
    } catch {
        return null;
    }

    return conto;
}
