import { fileDelleLingue } from './lingue';
import type { ContoDelleCopie } from './copie';
import { Button, Dialog } from './zeiras/componenti';
import inglese from '../lingue/uscita/en.json';

// Voce #5955, T1.5: la conferma prima di uscire dall'account, quando nel browser ci sono copie di testi che l'uscita lascia senza
// mostrare. Coi soli pezzi del design system (`Dialog`, due `Button`), i testi del team UX (seguito 2 sui documenti di prima) in
// `resources/lingue/uscita/`. È un pezzo a richiesta: lo chiede la cornice al clic su «Esci», quando il conto non è zero (T1.4).
// Non esce senza il sì di Luciano al design (Decisione di zr-pm-ac del 28/12, nota 51360).

export type TestiDellUscita = typeof inglese;

/** I testi per lingua: un file loro, solo nel pezzo. */
const file = import.meta.glob<TestiDellUscita>('../lingue/uscita/*.json', { eager: true, import: 'default' });

function testiIn(lingua: string): TestiDellUscita {
    const lingue = fileDelleLingue(file);
    const codice = lingue.fileDi(lingua);

    return (codice === undefined ? undefined : lingue.perCodice.get(codice)) ?? inglese;
}

/** Cosa dice la conferma: i capoversi sopra (righe A e B, o la frase senza numeri) e la chiusura, due frasi che vanno insieme. */
export interface TestiDellaConferma {
    titolo: string;
    capoversi: string[];
    chiusura: [string, string];
    resta: string;
    esci: string;
}

/**
 * Le righe del conto: A per i testi dall'esito da controllare, B per i non partiti, ognuna solo se ce n'è; la chiusura al singolare
 * solo se in tutto la copia è una. `null` («non noto») dà la forma senza numeri.
 */
export function testiDellaConferma(conto: ContoDelleCopie | null, lingua: string): TestiDellaConferma {
    const t = testiIn(lingua);
    const comune = { titolo: t.titolo, resta: t.resta, esci: t.esci };
    if (conto === null) {
        return { ...comune, capoversi: [t.senzaNumeri], chiusura: [t.senzaNumeriChiusura, t.senzaNumeriChiusuraDopo] };
    }

    const a = conto.esito_da_controllare;
    const b = conto.non_partita;
    const capoversi: string[] = [];
    if (a > 0) {
        capoversi.push(a === 1 ? t.rigaA1 : t.rigaA.replace('{n}', String(a)));
    }
    if (b > 0) {
        capoversi.push(b === 1 ? t.rigaB1 : t.rigaB.replace('{n}', String(b)));
    }

    return { ...comune, capoversi, chiusura: a + b === 1 ? [t.chiusura1, t.chiusura1Dopo] : [t.chiusura, t.chiusuraDopo] };
}

export interface ConfermaDiUscitaProps {
    aperto: boolean;
    conto: ContoDelleCopie | null;
    /** La lingua della persona; una che non ha i testi dà l'inglese. */
    lingua: string;
    /** «Resta in Zeiras», Esc o un tocco fuori: restare (K.6). */
    onResta: () => void;
    /** «Esci dall'account». */
    onEsci: () => void;
    /** Il comando da cui si è partiti: alla chiusura il fuoco torna lì (K.12). */
    ritorno?: HTMLElement | null;
    /** «Esci dall'account» è partito e si aspetta. */
    inAttesa?: boolean;
}

/** La conferma: «Resta in Zeiras» è il pulsante che aspetta; solo «Esci dall'account» esce. */
export function ConfermaDiUscita({ aperto, conto, lingua, onResta, onEsci, ritorno, inAttesa = false }: ConfermaDiUscitaProps) {
    const t = testiDellaConferma(conto, lingua);

    return (
        <Dialog
            open={aperto}
            title={t.titolo}
            size="sm"
            onClose={onResta}
            returnFocus={ritorno ?? null}
            footer={
                <>
                    <Button variant="secondary" autoFocus onClick={onResta}>
                        {t.resta}
                    </Button>
                    <Button variant="primary" busy={inAttesa} onClick={onEsci}>
                        {t.esci}
                    </Button>
                </>
            }
        >
            {t.capoversi.map((capoverso) => (
                <p key={capoverso}>{capoverso}</p>
            ))}
            <p>{`${t.chiusura[0]} ${t.chiusura[1]}`}</p>
        </Dialog>
    );
}
