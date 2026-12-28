import { contaCopie, togliCopia, type ContoDelleCopie } from './copie';

// Voce #5955, T1.2: lo script della pagina /zr/copie, che il pacchetto registra in ogni modulo (Zeiras\Core\Copie). La pagina non
// ha dati della persona: l'impronta arriva nel messaggio della cornice che la apre in un riquadro nascosto. Risponde con
// postMessage, all'origine che ha scritto, a due sole domande: il conto per tipo delle copie della persona (`conta`) e la
// cancellazione di un elenco di id (`togli`). L'origine dev'essere una dell'elenco esatto che la pagina porta in `data-origini`
// (le origini dei moduli dal registro): niente jolly, e una forma diversa del messaggio non ha risposta. La risposta non porta
// mai il testo di una copia, né i suoi id. Esce in resources/copie/pagina.js da `npm run copie`.

export type RispostaDelleCopie =
    | { zr: 'copie'; richiesta: string; conto: ContoDelleCopie | null }
    | { zr: 'copie'; richiesta: string; tolte: true };

/** Al più tanti id in un messaggio `togli`, e tanti caratteri in un id, nella richiesta e nell'impronta. */
const MASSIMO_DI_ID = 500;
const MASSIMO_DI_CARATTERI = 64;
const MASSIMO_DI_UN_ID = 200;

function testo(valore: unknown, massimo: number): valore is string {
    return typeof valore === 'string' && valore.length > 0 && valore.length <= massimo;
}

function chiaviEsatte(oggetto: object, chiavi: readonly string[]): boolean {
    const sue = Object.keys(oggetto);

    return sue.length === chiavi.length && chiavi.every((c) => sue.includes(c));
}

/** Un'origine vale solo se è scritta per intero nell'elenco: `https://` e l'host, senza jolly. */
function origineAmmessa(origine: string, origini: readonly string[]): boolean {
    return /^https:\/\/[a-z0-9.-]+$/.test(origine) && origini.includes(origine);
}

/** La risposta a un messaggio, o `null` se non se ne dà: origine fuori elenco o forma diversa. */
export function rispostaAlMessaggio(dati: unknown, origine: string, origini: readonly string[], ora: number = Date.now()): RispostaDelleCopie | null {
    if (!origineAmmessa(origine, origini) || typeof dati !== 'object' || dati === null || Array.isArray(dati)) {
        return null;
    }
    const m = dati as { zr?: unknown; richiesta?: unknown; azione?: unknown; persona?: unknown; ids?: unknown };
    if (m.zr !== 'copie' || !testo(m.richiesta, MASSIMO_DI_CARATTERI) || !testo(m.persona, MASSIMO_DI_CARATTERI)) {
        return null;
    }
    if (m.azione === 'conta' && chiaviEsatte(m, ['zr', 'richiesta', 'azione', 'persona'])) {
        return { zr: 'copie', richiesta: m.richiesta, conto: contaCopie(m.persona, ora) };
    }
    if (
        m.azione === 'togli' &&
        chiaviEsatte(m, ['zr', 'richiesta', 'azione', 'persona', 'ids']) &&
        Array.isArray(m.ids) &&
        m.ids.length <= MASSIMO_DI_ID &&
        m.ids.every((id) => testo(id, MASSIMO_DI_UN_ID))
    ) {
        for (const id of m.ids as string[]) {
            togliCopia(m.persona, id);
        }

        return { zr: 'copie', richiesta: m.richiesta, tolte: true };
    }

    return null;
}

/** L'elenco delle origini che la pagina porta in `data-origini`; vuoto se manca o non è un elenco di testi. */
function originiDellaPagina(finestra: Window): string[] {
    try {
        const elenco: unknown = JSON.parse(finestra.document.documentElement.getAttribute('data-origini') ?? '[]');

        return Array.isArray(elenco) && elenco.every((o) => typeof o === 'string') ? (elenco as string[]) : [];
    } catch {
        return [];
    }
}

/** Mette la pagina in ascolto: risponde, all'origine che ha scritto, ai soli messaggi che hanno una risposta. */
export function avviaLaPaginaDelleCopie(finestra: Window): void {
    const origini = originiDellaPagina(finestra);
    finestra.addEventListener('message', (evento: MessageEvent) => {
        const risposta = rispostaAlMessaggio(evento.data, evento.origin, origini);
        if (risposta !== null && evento.source !== null) {
            (evento.source as Window).postMessage(risposta, evento.origin);
        }
    });
}
