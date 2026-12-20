import { useEffect, useState } from 'react';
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
 * La regione `role="status"` del `Toast` entra vuota, e 100 ms dopo arrivano il testo e i pulsanti: un lettore di schermo
 * annuncia ciò che cambia in una regione che c'è già, non sempre una che arriva piena. Fino ad allora il Toast è trasparente,
 * e senza pulsanti non c'è niente da premere che non si veda. Il testo si annuncia così una volta, quando il Toast compare.
 */
export function ToastDellaCornice(props: ToastDellaCorniceProps) {
    const [nodo, setNodo] = useState<HTMLDivElement | null>(null);
    const [colTesto, setColTesto] = useState(false);
    const [barra, setBarra] = useState('');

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
            const dove = doveStare(ordine);

            // Letta dalla barra: i 64 px di quella a icone valgono dentro la shell, e nel `body` il token dice 232 (#5423).
            const lato = document.querySelector('.zr-shell > .zr-side');

            setBarra(lato && self.matchMedia?.('(min-width: 720.02px)').matches
                ? getComputedStyle(lato).getPropertyValue('--sidebar-width').trim() || 'var(--sidebar-width)'
                : '');

            if (suo.parentElement !== dove || altroDopo(suo)) {
                const fuoco = document.activeElement instanceof HTMLElement && suo.contains(document.activeElement) ? document.activeElement : null;

                dove.append(suo);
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
            suo.remove();
        };
    }, []);
    if (!nodo) {
        return null;
    }
    const dentro = barra && `${barra} + `;

    return createPortal(
        <div
            style={{
                position: 'fixed',
                left: `calc(${dentro}var(--space-5) + env(safe-area-inset-left, 0px))`,
                bottom: 'calc(var(--space-5) + var(--zr-barre-in-basso, var(--space-7)) + env(safe-area-inset-bottom, 0px))',
                zIndex: 'var(--z-toast)',
                opacity: colTesto ? undefined : 0,
                width: 'max-content',
                maxWidth: `calc(100vw - ${barra && `${barra} - `}var(--space-6) - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px))`,
            }}
        >
            {colTesto ? <Toast {...props} /> : <Toast {...(props.tone === undefined ? {} : { tone: props.tone })}>{null}</Toast>}
        </div>,
        nodo,
    );
}
