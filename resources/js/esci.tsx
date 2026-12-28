import { useState, type ReactNode } from 'react';
import type { ContoDelleCopie } from './copie';
import { ConfermaDiUscita } from './conferma-uscita';
import { registro, type IdDiProdotto } from './registro';
import { contaNeiModuli, primaDiUscire } from './uscita';

// Voce #5955, T1.4 e T1.14: «Esci» del menu del profilo, nella cornice, in quella dello staff e in quella del cliente. Un pezzo a
// richiesta, chiesto al clic: l'ingresso porta solo il posto dove la conferma si mostra e l'`import()`. Prima di chiamare
// `onLogout` la cornice conta le copie (decisione di zr-pm-ac del 28/12, nota 51431): zero → `onLogout` come oggi, senza dialogo;
// altrimenti la conferma, e solo «Esci dall'account» chiama `onLogout`.

/** L'esito di un'uscita che `onLogout` può restituire, in una promessa (T1.14). */
export type EsitoDellUscita = 'riuscita' | 'fallita' | 'non_noto';

/** Ciò che `onLogout` restituisce: niente, come prima della `v5.188.0`, o la promessa dell'esito. */
export type RitornoDellUscita = void | Promise<EsitoDellUscita>;

const ESITI: readonly unknown[] = ['riuscita', 'fallita', 'non_noto'];

/**
 * L'esito di ciò che `onLogout` ha restituito. Senza promessa, o con una promessa che si rompe o dà altro, «non noto»: per la
 * decisione delle 17:35 un `onLogout` che non dice l'esito non vale un'uscita riuscita (T1.13 ricontrolla la sessione).
 */
export function esitoDellUscita(ritorno: unknown): Promise<EsitoDellUscita> {
    const promessa = ritorno as PromiseLike<unknown> | null | undefined;
    if (typeof promessa?.then !== 'function') {
        return Promise.resolve('non_noto');
    }

    return Promise.resolve(promessa).then(
        (esito) => (ESITI.includes(esito) ? (esito as EsitoDellUscita) : 'non_noto'),
        () => 'non_noto',
    );
}

/**
 * Le origini in cui contare: quella della pagina, la Dashboard e i moduli attivi nel workspace dei dati (mai un «Presto», che non
 * ha una pagina /zr/copie e farebbe ogni conto «non noto»).
 */
export function originiDaContare(prodotti: Partial<Record<IdDiProdotto, string | undefined>> = {}, qui = location.origin): string[] {
    const voci = registro.filter((voce) => voce.id === 'home' || (!voce.presto && prodotti[voce.id as IdDiProdotto] === 'attivo'));

    return [...new Set([qui, ...voci.map((voce) => new URL(voce.indirizzo, qui).origin)])];
}

function Conferma({ conto, lingua, onLogout, chiudi, ritorno }: { conto: ContoDelleCopie | null; lingua: string; onLogout: () => RitornoDellUscita; chiudi: () => void; ritorno: HTMLElement | null }) {
    const [inAttesa, setInAttesa] = useState(false);
    const esci = () => {
        if (inAttesa) {
            return;
        }
        setInAttesa(true);
        // Ciò che segue l'esito (il riconto, il segno, il ricontrollo della sessione) è di T1.6, T1.12 e T1.13.
        void esitoDellUscita(onLogout());
    };

    return <ConfermaDiUscita aperto conto={conto} lingua={lingua} inAttesa={inAttesa} ritorno={ritorno} onResta={chiudi} onEsci={esci} />;
}

export interface EsciConLaConferma {
    /** Le origini in cui contare (`originiDaContare`). */
    origini: readonly string[];
    /** L'impronta della persona: una copia d'altri non si conta. */
    persona: string;
    lingua: string;
    onLogout: () => RitornoDellUscita;
    /** Dove la cornice mostra la conferma; `null` la toglie. */
    mostra: (conferma: ReactNode) => void;
}

// Il conto in corso: un secondo «Esci» mentre si conta (al più 1,5 s, senza segno d'attesa) non ne avvia un altro (zr-pm-ac 28/12).
let inCorso: Promise<void> | null = null;

/** Il clic su «Esci»: conta, poi esce come oggi o mostra la conferma; un conto alla volta. */
export function esciConLaConferma({ origini, persona, lingua, onLogout, mostra }: EsciConLaConferma): Promise<void> {
    if (inCorso !== null) {
        return inCorso;
    }
    const ritorno = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const questo = primaDiUscire({
        conta: () => contaNeiModuli(origini, persona),
        esci: () => void onLogout(),
        conferma: (conto) => mostra(<Conferma conto={conto} lingua={lingua} onLogout={onLogout} ritorno={ritorno} chiudi={() => mostra(null)} />),
    }).finally(() => {
        inCorso = null;
    });
    inCorso = questo;

    return questo;
}
