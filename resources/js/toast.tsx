import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Toast } from './zeiras/componenti';
import type { Toast as TipoDelToast } from '../zeiras/index';

// Il `Toast` della cornice (dalla `v3.17.0`, voce #2910): quello del design system com'è, già messo al suo posto. In basso a
// sinistra su tutte le larghezze (dalla `v5.120.0`, #5211), `--space-5` sopra le barre fisse in basso della pagina
// (`--zr-barre-in-basso`, dalla `v5.122.0`, #5227; senza vale `--space-7`) più il bordo sicuro del telefono, a `--z-toast`, sopra dialoghi,
// pannelli e cassetto (Decisioni 19935 e 19940 di zr-pm). La durata resta di chi lo mostra. Dalla `v3.17.1` (voce #2951,
// Decisione 19956) con un `Dialog` aperto sta dentro il dialogo, e il testo arriva nella regione dopo la regione.

/** Un `Dialog` aperto che non è un'anteprima, dentro il suo velo: lo stesso selettore del Tab che resta nel dialogo (`tastiera.ts`). */
const DIALOGO_APERTO = '.zr-scrim:not(.is-inline) > .zr-dialog';

/**
 * Dove sta il Toast: nell'ultimo dialogo aperto, che sta sopra a tutto; senza, nel `body`. Dalla voce #5262 (zr-board) anche
 * in un `<dialog>` nativo aperto con `showModal()` (`:modal`): sta nel top layer, sopra ogni `z-index`, e il resto è inerte,
 * anche un `Dialog` del design system che non sta dentro di lui. Fra più dialoghi modali sta in cima l'ultimo aperto, non
 * l'ultimo nel documento: `ordine` è l'ordine in cui l'osservatore li ha visti aprirsi, e quelli già aperti prima del Toast
 * vengono prima, nell'ordine del documento. Dentro il dialogo in cima, un `Dialog` del design system aperto lo prende. Uno
 * aperto con `show()` non è modale e non lo prende.
 */
const doveStare = (ordine: Element[]): HTMLElement => {
    const sopra = [...document.querySelectorAll<HTMLElement>('dialog[open]')]
        .filter((dialogo) => dialogo.matches(':modal'))
        .sort((uno, altro) => ordine.indexOf(uno) - ordine.indexOf(altro))
        .at(-1);

    return [...(sopra ?? document).querySelectorAll<HTMLElement>(DIALOGO_APERTO)].at(-1) ?? sopra ?? document.body;
};

/** I nodi dei Toast della cornice a schermo: uno dopo l'altro stanno in coda insieme (voce #3537). */
const nodiDeiToast = new WeakSet<Element>();

/** Se dopo il nodo c'è altro che un Toast: un piede coi pulsanti arrivato nel dialogo. Un altro Toast no, o si rincorrerebbero. */
const altroDopo = (nodo: Element): boolean => {
    for (let dopo = nodo.nextElementSibling; dopo; dopo = dopo.nextElementSibling) {
        if (!nodiDeiToast.has(dopo)) {
            return true;
        }
    }

    return false;
};

/** Fino a 720 px, dove un dialogo sta in basso o a tutto schermo e il Toast in basso ne coprirebbe i pulsanti (voce #5449). */
const alTelefono = (): boolean => self.matchMedia?.('(max-width: 720px)').matches === true;

/**
 * La fascia dei Toast dentro un `Dialog` del design system, al telefono (voce #5449): nel flusso, così il Toast non copre niente, una sola
 * per dialogo, così due Toast stanno uno sotto l'altro. Nella scheda breve in basso (`is-sm`) sta sotto il titolo e la scheda cresce verso
 * l'alto; nel dialogo a tutto schermo sta sopra il piede, e si accorcia ciò che scorre. I pulsanti restano dove sono; nella scheda breve il titolo sale con lei.
 * Quella di dentro ha la classe del design system che tiene il Toast nella larghezza del dialogo; le regole del design system per una
 * fascia sotto il piede (il bordo sicuro del telefono) valgono solo per una figlia diretta del dialogo: senza piede quel bordo lo mette lei.
 */
const FASCIA = 'zr-cornice-toasts';

/** Per ogni fascia: rimisura il piede prima di un Toast nuovo (il `Dialog` mette e toglie `is-flow` da sé), e stacca osservatore e ascolto quando va via. */
const misure = new WeakMap<Element, { rimisura: () => void; stacca: () => void }>();

const fasciaDi = (dialogo: HTMLElement): HTMLElement => {
    let fascia = dialogo.querySelector<HTMLElement>(`:scope > .${FASCIA}`);

    if (!fascia) {
        fascia = document.createElement('div');
        fascia.className = FASCIA;
        fascia.append(document.createElement('div'));
        fascia.firstElementChild!.className = 'zr-dialog-toasts';
        // Col piede che scorre in fondo al dialogo (`is-flow`, testo grande: richiesta 623) la fascia che cresce o cala lo sposterebbe:
        // si scorre il dialogo di quanto si è mosso, e i pulsanti restano sotto il dito (#5449). Misurato dal fondo del dialogo, che
        // non si muove quando la scheda breve cresce verso l'alto.
        const dove = (): number | undefined => {
            const piede = dialogo.querySelector(':scope > .zr-dialog-foot');

            return piede && getComputedStyle(piede).position != 'sticky' ? piede.getBoundingClientRect().top - dialogo.getBoundingClientRect().bottom : undefined;
        };
        let era = dove();
        const fermo = fascia;

        const osserva = new ResizeObserver(() => {
            const ora = dove();

            if (fermo.isConnected && ora !== undefined && era !== undefined) {
                dialogo.scrollTop += ora - era;
            }
            era = dove();
        });
        const scorre = (): void => { era = dove(); };

        osserva.observe(fermo);
        dialogo.addEventListener('scroll', scorre, { passive: true });
        misure.set(fermo, { rimisura: scorre, stacca: () => { osserva.disconnect(); dialogo.removeEventListener('scroll', scorre); } });
    } else {
        misure.get(fascia)?.rimisura();
    }
    const breve = dialogo.classList.contains('is-sm');
    // Nel documento sta dov'è sullo schermo, e il Tab la trova lì: sotto il titolo, dopo la ✕ (il fuoco che entra all'apertura non
    // si ferma sul Toast), o sopra il piede.
    const testa = dialogo.querySelector(':scope > .zr-dialog-head');
    const piede = dialogo.querySelector(':scope > .zr-dialog-foot');

    if (fascia.parentElement !== dialogo || (breve && testa ? fascia.previousElementSibling !== testa : fascia.nextElementSibling !== piede)) {
        dialogo.insertBefore(fascia, breve && testa ? testa.nextSibling : piede);
    }
    // Mai più di due quinti della finestra (320 px, testo al 200%, due Toast): oltre scorre da sé, e non arriva sui pulsanti.
    fascia.style.cssText = `flex: none; max-height: 40dvh; overflow-y: auto; ${breve ? 'position: sticky; top: 0; z-index: 1; margin-top: var(--space-2); background: var(--surface-raised)' : 'border-top: 1px solid var(--line)'}`;

    const dentro = fascia.firstElementChild as HTMLElement;

    // Fra il titolo e il testo ha il fondo della scheda, non la striscia del piede, e parte dove finiscono i 44 px della ✕ al tocco.
    dentro.style.background = breve ? 'none' : '';
    dentro.style.paddingTop = breve ? 'var(--space-1)' : '';
    dentro.style.paddingBottom = breve || piede ? '' : 'calc(var(--space-3) + env(safe-area-inset-bottom, 0px))';

    return dentro;
};

/** Il nodo lascia la sua fascia: vuota, va via anche lei. */
const lascia = (nodo: HTMLElement, sposta: () => void): void => {
    const fascia = nodo.closest(`.${FASCIA}`);

    sposta();
    if (fascia && !fascia.firstElementChild?.childElementCount) {
        (fascia.parentElement as HTMLElement | null)?.style.removeProperty('scroll-padding-top');
        misure.get(fascia)?.stacca();
        fascia.remove();
    }
};

export type ToastDellaCorniceProps = Parameters<typeof TipoDelToast>[0];

/**
 * Si rende nel `body`, non dove lo mette la pagina: un antenato con `transform` — un pannello che scorre — sposterebbe un
 * `position: fixed`, e un contenitore con `overflow` lo taglierebbe. Lo stile sta sull'elemento, coi soli token; `max-content`
 * perché il Toast prenda la larghezza del suo testo fino al `max-width`. In basso a sinistra, sopra la StatusBar dei moduli
 * (#5211, come il mockup unico): a 72 px dal fondo, o `--space-5` sopra l'altezza che la pagina dichiara sul `:root` con
 * `--zr-barre-in-basso` (#5227); con la barra laterale (da 720,02 px, anche quella a icone da 64 px della voce #5203; `.zr-shell > .zr-side`) dal bordo sinistro del contenuto più
 * `--space-5`, senza coprire la barra né il selettore del workspace (#5225, richiesta 502), con la larghezza che la barra ha (#5423), riletta a ogni cambio del documento e
 * della finestra; il contenitore prende i clic, perché la pausa al passaggio del puntatore
 * resti (WCAG 2.2.1). Il `body` si cerca dopo il montaggio: sul server (l'SSR di Inertia) non c'è, e il Toast arriva sul client.
 *
 * Con un `Dialog` aperto sta dentro il dialogo: il dialogo è `aria-modal` e trattiene il Tab, e lì «Annulla» si raggiunge e il
 * lettore di schermo lo vede; fuori resterebbe dietro. Il `position: fixed` lo tiene nello stesso posto anche lì, finché né il
 * dialogo né chi lo contiene hanno un `transform`. Il portale va in un nodo suo, creato una volta e spostato con `append`: lo
 * stesso «Annulla» passa dal `body` al dialogo e torna, col fuoco se lo aveva, e chi se lo ricorda (i rimedi, alla chiusura di
 * un dialogo) non resta con un nodo staccato. Un osservatore del documento, acceso finché il Toast c'è, lo sposta quando un
 * dialogo si apre, si chiude o smette di essere un'anteprima, e lo rimette in coda al dialogo se dopo di lui arriva altro (un
 * piede coi pulsanti), perché il Tab lo trovi dopo l'ultima fermata; un altro Toast dopo di lui non conta (dalla `v5.0.0`): due Toast,
 * ognuno in coda dopo l'altro, si sposterebbero senza fine.
 *
 * Fino a 720 px (voce #5449) nel dialogo del design system sta nella fascia di `fasciaDi`, nel flusso, e se copriva il campo col fuoco quel
 * campo torna in vista; in un `<dialog>` nativo di un modulo, di cui non si conosce la forma, sta fisso in alto. Cambiando posto col testo
 * già annunciato perde il `role`: una regione che entra piena può essere letta una seconda volta.
 *
 * La regione `role="status"` del `Toast` entra vuota, e 100 ms dopo arrivano il testo e i pulsanti: un lettore di schermo
 * annuncia ciò che cambia in una regione che c'è già, non sempre una che arriva piena. Fino ad allora il Toast è trasparente,
 * e senza pulsanti non c'è niente da premere che non si veda. Il testo si annuncia così una volta, quando il Toast compare.
 */
export function ToastDellaCornice(props: ToastDellaCorniceProps) {
    const [nodo, setNodo] = useState<HTMLDivElement | null>(null);
    const [colTesto, setColTesto] = useState(false);
    const [barra, setBarra] = useState('');
    const [posto, setPosto] = useState<'fondo' | 'alto' | 'fascia'>('fondo');
    const [ospite, setOspite] = useState<Element | null>(null);
    const [detto, setDetto] = useState(false);
    const giaDetto = useRef('');

    useEffect(() => {
        const suo = document.createElement('div');
        // Fuori dal flusso: nel dialogo di un modulo il nodo non è un figlio che prende spazio (un `flex-1`, un `gap`).
        suo.style.display = 'contents';
        nodiDeiToast.add(suo);
        const ordine: Element[] = [];
        const segui = (cambi: MutationRecord[] = []): void => {
            for (const { target, attributeName } of cambi) {
                if (attributeName == 'open' && target instanceof HTMLDialogElement) {
                    ordine.splice(ordine.indexOf(target) >>> 0, 1);
                    if (target.open) {
                        ordine.push(target);
                    }
                }
            }
            const sotto = doveStare(ordine);
            const stretto = sotto !== document.body && alTelefono();
            const nellaFascia = stretto && sotto.classList.contains('zr-dialog');
            // Letto prima: anche la fascia, spostandosi (un piede che arriva), toglierebbe il fuoco a chi sta dentro.
            const fascia = suo.closest(`.${FASCIA}`);
            const fuoco = document.activeElement instanceof HTMLElement && (fascia ?? suo).contains(document.activeElement) ? document.activeElement : null;
            const primaDi = fascia?.nextElementSibling;
            const dove = nellaFascia ? fasciaDi(sotto) : sotto;
            const spostata = fascia !== null && fascia.contains(dove) && fascia.nextElementSibling !== primaDi;

            setOspite(sotto);
            setPosto(nellaFascia ? 'fascia' : stretto ? 'alto' : 'fondo');

            // Letta dalla barra: i 64 px di quella a icone valgono dentro la shell, e nel `body` il token dice 232 (#5423).
            const lato = document.querySelector('.zr-shell > .zr-side');

            setBarra(lato && self.matchMedia?.('(min-width: 720.02px)').matches
                ? getComputedStyle(lato).getPropertyValue('--sidebar-width').trim() || 'var(--sidebar-width)'
                : '');

            const va = suo.parentElement !== dove || altroDopo(suo);

            if (va || spostata) {
                const testo = suo.querySelector('.zr-toast-text')?.textContent;

                if (testo) {
                    suo.querySelector('.zr-toast')?.removeAttribute('role');
                    giaDetto.current = testo;
                    setDetto(true);
                }
                if (va) {
                    lascia(suo, () => dove.append(suo));
                }
                fuoco?.focus();
            }
        };
        const osservatore = new MutationObserver(segui);

        const allaFinestra = (): void => segui();

        segui();
        addEventListener('resize', allaFinestra);
        osservatore.observe(document.body, { childList: true, subtree: true, attributeFilter: ['class', 'open'] });
        setNodo(suo);
        const tempo = setTimeout(() => setColTesto(true), 100);

        return () => {
            osservatore.disconnect();
            removeEventListener('resize', allaFinestra);
            clearTimeout(tempo);
            lascia(suo, () => suo.remove());
        };
    }, []);
    useEffect(() => {
        // Un testo nuovo nello stesso Toast si annuncia.
        if (detto && nodo?.querySelector('.zr-toast-text')?.textContent !== giaDetto.current) {
            setDetto(false);
        }
    });
    useEffect(() => {
        const campo = document.activeElement;
        const fascia = nodo?.closest<HTMLElement>(`.${FASCIA}`);

        // Se la fascia scorre si vede l'ultimo arrivato.
        if (fascia) {
            fascia.scrollTop = fascia.scrollHeight;
            // Nella scheda breve la fascia resta in cima a ciò che scorre: un campo raggiunto col Tab si ferma sotto di lei.
            if (fascia.style.position === 'sticky') {
                fascia.parentElement!.style.scrollPaddingTop = `${fascia.offsetHeight}px`;
            }
        }
        if (posto === 'fascia' && nodo && !nodo.contains(campo) && campo?.closest('.zr-dialog-body')) {
            campo.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
        }
    }, [posto, nodo, colTesto, ospite]);
    if (!nodo) {
        return null;
    }
    const dentro = barra && `${barra} + `;

    return createPortal(
        <div
            style={posto === 'fascia' ? { width: '100%', opacity: colTesto ? undefined : 0 } : {
                position: 'fixed',
                left: `calc(${dentro}var(--space-5) + env(safe-area-inset-left, 0px))`,
                ...(posto === 'alto'
                    ? { top: 'calc(var(--space-4) + env(safe-area-inset-top, 0px))' }
                    : { bottom: 'calc(var(--space-5) + var(--zr-barre-in-basso, var(--space-7)) + env(safe-area-inset-bottom, 0px))' }),
                zIndex: 'var(--z-toast)',
                opacity: colTesto ? undefined : 0,
                width: 'max-content',
                maxWidth: `calc(100vw - ${barra && `${barra} - `}var(--space-6) - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px))`,
            }}
        >
            {colTesto ? <Toast {...props} {...(detto ? { announce: false } : {})} /> : <Toast {...(props.tone === undefined ? {} : { tone: props.tone })}>{null}</Toast>}
        </div>,
        nodo,
    );
}
