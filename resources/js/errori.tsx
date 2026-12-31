// Le pagine d'errore con la cornice (voce #4716, v5.38.0): la pagina `ZrErrore` che il modulo mette nel `resolve` di Inertia e
// che `PagineDErrore::conLaCornice` gli fa disegnare col suo layout. Le props le prepara il pacchetto in PHP: lo stato, i testi
// già nella lingua della persona (`resources/lingue/errori`) e l'indirizzo del pulsante. Qui nessun testo e nessuna scelta di
// lingua: solo l'`EmptyState` del design system a tutta pagina (titolo di livello 1, richiesta 236) col pulsante che porta via.
// È un ingresso a parte, `resources/js/errori`, come `resources/js/aspetto`: i due ingressi della cornice non lo portano.
import type { ReactElement } from 'react';
import { Alert } from './zeiras/Alert';
import { EmptyState } from './zeiras/componenti';

/** Gli stati che il pacchetto disegna (`PagineDErrore::STATI` in PHP). */
export type StatoDErrore = 403 | 404 | 419 | 429 | 500 | 503;

/** Le props della pagina `ZrErrore`, come le dà `PagineDErrore::conLaCornice`. */
export interface PropsDellErrore {
    stato: number;
    /** Nella lingua della persona: il titolo (cosa è successo), la frase (perché, e cosa fare), il nome del pulsante. */
    testi: { titolo: string; testo: string; azione: string };
    /** Dove porta il pulsante: la Dashboard (404, 403) o la pagina da riprovare. */
    indirizzo: string;
}

/** L'icona di ogni stato (spec della voce, §1); uno stato che non c'è ha quella del guasto. */
const ICONE = { 404: 'search', 403: 'lock', 419: 'clock', 429: 'clock', 500: 'alert', 503: 'alert' } as const;

const iconaDi = (stato: number) => (stato in ICONE ? ICONE[stato as StatoDErrore] : ICONE[500]);

/**
 * La pagina d'errore dentro la cornice. Il pulsante è un collegamento, perché porta a un'altra pagina: ha le classi del pulsante
 * primario del design system, come il «Salta al contenuto» dell'`AppShell`.
 */
export function PaginaDErrore({ stato, testi, indirizzo }: PropsDellErrore): ReactElement {
    return (
        <EmptyState
            headingLevel={1}
            icon={iconaDi(stato)}
            title={testi.titolo}
            text={testi.testo}
            action={<a className="zr-btn zr-btn-primary zr-btn-md" href={indirizzo}><span>{testi.azione}</span></a>}
        />
    );
}

/** I dati dell'avviso di un'azione rifiutata, come li dà `PagineDErrore::rifiuto` in PHP, nella lingua della persona. */
export interface DatiDelRifiuto {
    titolo: string;
    testo: string;
    /** Il nome del collegamento a chi chiedere. */
    collegamento: string;
    /** Ciò che il lettore di schermo legge dopo il collegamento: si apre in un'altra scheda. */
    nuovaScheda: string;
    /** Persone del workspace aperto; null senza workspace o per l'ospite, e allora l'avviso non ha il collegamento. */
    indirizzo: string | null;
}

/**
 * L'avviso di un'azione rifiutata per il ruolo (pagine d'errore comuni, zr-pm 31/12, criterio 5): l'`Alert` del design system
 * in `danger`, che il lettore di schermo annuncia (`role="alert"`), da mettere vicino al pulsante premuto, sopra di lui. La
 * persona resta sulla pagina e ciò che ha scritto resta nei campi: l'avviso lo mostra il modulo, la pagina non cambia. «Vedi a
 * chi chiedere» apre Persone in un'altra scheda, e lo dice al lettore di schermo.
 */
export function AvvisoDiRifiuto({ titolo, testo, collegamento, nuovaScheda, indirizzo }: DatiDelRifiuto): ReactElement {
    return (
        <Alert tone="danger" title={titolo}>
            {testo}
            {indirizzo === null ? null : (
                <>
                    {' '}
                    <a href={indirizzo} target="_blank" rel="noopener" style={{ color: 'inherit', fontWeight: 600 }}>
                        {collegamento}
                        <span className="zr-visually-hidden">{' ' + nuovaScheda}</span>
                    </a>
                </>
            )}
        </Alert>
    );
}

export default PaginaDErrore;
