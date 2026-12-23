import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { fileDelleLingue } from './lingue';
import { Button, Icon } from './zeiras/componenti';
import inglese from '../lingue/campo-chiave/en.json';

// La chiave mostrata una volta, col pulsante «Copia» (voce #5559: AI Board, fetta F2; Decisione 46589 di zr-pm-ac). Provvisoria e
// dichiarata come il CampoFile (nota 11310): il design system non ha ancora la sua, e questa è fatta coi soli pezzi del design
// system — il `Button`, l'`Icon`, le classi del `Field`, i token — senza un CSS del pacchetto. Quando il design system porta la sua,
// questa si toglie. La chiave arriva solo dalla prop: il campo non la scrive da nessuna parte e smontato non la tiene.

/** I testi del campo. */
export type EtichetteDelCampoChiave = typeof inglese;

export type CampoChiaveProps = {
    /** Il nome del campo, sopra la chiave. */
    label: string;
    /** La chiave, intera: si mostra così com'è e si copia così com'è. */
    chiave: string;
    /** Dopo una copia riuscita: per esempio per abilitare «Fatto». */
    onCopy?: () => void;
    /** I testi, chiave per chiave, al posto di quelli della lingua della pagina. */
    labels?: Partial<EtichetteDelCampoChiave>;
};

/** I testi per lingua: un file loro (`resources/lingue/campo-chiave/`), solo nella build di chi usa il campo. */
const file = import.meta.glob<EtichetteDelCampoChiave>('../lingue/campo-chiave/*.json', { eager: true, import: 'default' });

// I file si leggono dentro le funzioni, non in cima al modulo: una chiamata qui entrerebbe nell'ingresso di ogni app.
const codiceDellInglese = () => [...fileDelleLingue(file).perCodice].find(([, testi]) => testi === inglese)?.[0];
const linguaDellaPagina = () => fileDelleLingue(file).fileDi(document.documentElement.lang) ?? codiceDellInglese();
const nessunAscolto = () => () => undefined;

/**
 * La chiave in sola lettura, intera (va a capo, non si taglia), con l'avviso che non verrà più mostrata legato al campo. «Copia»
 * la mette negli appunti e lo annuncia; se gli appunti non ci sono o rifiutano, l'errore lo dice e la chiave resta selezionata,
 * pronta per Ctrl+C.
 */
export function CampoChiave({ label, chiave, onCopy, labels }: CampoChiaveProps) {
    const id = useId();
    const lingua = useSyncExternalStore(nessunAscolto, linguaDellaPagina, codiceDellInglese);
    const t: EtichetteDelCampoChiave = {
        ...(fileDelleLingue(file).perCodice.get(lingua ?? '') ?? inglese),
        ...Object.fromEntries(Object.entries(labels ?? {}).filter(([, testo]) => typeof testo === 'string' && testo.trim() !== '')),
    };
    const [copiata, mettiCopiata] = useState(false);
    const [sbaglio, mettiSbaglio] = useState(false);
    const [annuncio, mettiAnnuncio] = useState({ n: 0, testo: '' });
    const [aFuoco, mettiAFuoco] = useState(false);
    const campo = useRef<HTMLDivElement>(null);
    // Una chiave nuova (lo stesso campo per un'altra) riparte da «Copia», senza l'errore di prima.
    const [perChiave, mettiPerChiave] = useState(chiave);
    if (perChiave !== chiave) {
        mettiPerChiave(chiave);
        mettiCopiata(false);
        mettiSbaglio(false);
    }
    // La chiave mostrata adesso, `null` da smontato: una scrittura finita dopo non segna niente e non chiama `onCopy`.
    const mostrata = useRef<string | null>(chiave);
    useEffect(() => {
        mostrata.current = chiave;

        return () => {
            mostrata.current = null;
        };
    }, [chiave]);
    const vuota = chiave.trim() === '';
    const annuncia = (testo: string) => mettiAnnuncio(({ n }) => ({ n: n + 1, testo }));

    const idEtichetta = `${id}-l`;
    const idAvviso = `${id}-a`;
    const idErrore = `${id}-e`;
    const descritto = sbaglio ? `${idAvviso} ${idErrore}` : idAvviso;

    const nonRiuscita = () => {
        mettiCopiata(false);
        mettiSbaglio(true);
        annuncia(t.copyFailed);
        // La chiave selezionata: Ctrl+C (⌘C) la copia senza cercarla.
        if (campo.current) {
            campo.current.focus();
            window.getSelection()?.selectAllChildren(campo.current);
        }
    };

    const copia = async () => {
        if (vuota) {
            return;
        }
        const daCopiare = chiave;
        try {
            if (!navigator.clipboard) {
                throw new Error('appunti assenti');
            }
            await navigator.clipboard.writeText(daCopiare);
        } catch {
            if (mostrata.current === daCopiare) {
                nonRiuscita();
            }

            return;
        }
        if (mostrata.current !== daCopiare) {
            return;
        }
        mettiSbaglio(false);
        mettiCopiata(true);
        annuncia(t.copiedNotice);
        onCopy?.();
    };

    return (
        <div className={['zr-field', sbaglio ? 'is-error' : ''].filter(Boolean).join(' ')}>
            <span id={idEtichetta} className="zr-field-label">
                {label}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 'var(--space-2)' }}>
                <div
                    ref={campo}
                    data-chiave=""
                    role="textbox"
                    aria-readonly="true"
                    aria-labelledby={idEtichetta}
                    aria-describedby={descritto}
                    tabIndex={0}
                    // La chiave non passa dal traduttore del browser né dal correttore (revisione di sicurezza della PR 395).
                    translate="no"
                    spellCheck={false}
                    onFocus={() => mettiAFuoco(true)}
                    onBlur={() => mettiAFuoco(false)}
                    style={{
                        flex: '1 1 16rem',
                        minWidth: 0,
                        minHeight: '44px',
                        boxSizing: 'border-box',
                        padding: 'var(--space-3)',
                        color: 'var(--ink)',
                        background: 'var(--surface-raised)',
                        borderWidth: '1px',
                        borderStyle: 'solid',
                        borderColor: sbaglio ? 'var(--danger)' : 'var(--line-strong)',
                        borderRadius: 'var(--radius-md)',
                        overflowWrap: 'anywhere',
                        userSelect: 'all',
                        WebkitUserSelect: 'all',
                        // L'anello di fuoco del design system (`outline: 2px solid var(--focus)`), scritto per parti come nel CampoFile.
                        outlineWidth: aFuoco ? '2px' : undefined,
                        outlineStyle: aFuoco ? 'solid' : undefined,
                        outlineColor: aFuoco ? 'var(--focus)' : undefined,
                        outlineOffset: aFuoco ? '2px' : undefined,
                    }}
                >
                    {chiave}
                </div>
                <Button
                    data-copia-chiave=""
                    type="button"
                    variant="secondary"
                    icon={copiata ? 'check' : 'copy'}
                    aria-describedby={sbaglio ? idErrore : undefined}
                    disabled={vuota}
                    onClick={() => void copia()}
                >
                    {copiata ? t.copied : t.copy}
                </Button>
            </div>
            <p id={idAvviso} className="zr-field-msg">
                <Icon name="info" size={14} />
                {t.once}
            </p>
            {sbaglio ? (
                <p id={idErrore} className="zr-field-msg is-error">
                    <Icon name="alert" size={14} />
                    {t.copyFailed}
                </p>
            ) : null}
            <span className="zr-visually-hidden" aria-live="polite">
                {annuncio.testo ? <span key={annuncio.n}>{annuncio.testo}</span> : null}
            </span>
        </div>
    );
}
