/**
 * I rimedi provvisori di tastiera della cornice: ciò che i componenti del design system non fanno ancora da sé, coi soli
 * elementi che scrivono loro. Quelli che servono solo a chi preme un tasto stanno nel pezzo di tastiera (`tastiera.ts`), che
 * questo modulo chiede al primo tasto. La cornice carica questo modulo quando si monta, fuori dal JS d'ingresso; il modulo si
 * mette in ascolto una volta sola e resta, e senza una cornice in pagina non trova niente e non fa niente. Ogni rimedio
 * si toglie quando il componente porta il suo.
 */

/** I testi dei rimedi, per lingua: un file loro (`resources/lingue/rimedi/`), dalla `v5.16.0` col testo della riga (richiesta 382). */
const testi = import.meta.glob<{ openRow: string; openRowPrima: string }>('../lingue/rimedi/*.json', { eager: true, import: 'default' });


/**
 * Nel pannello delle notifiche l'avatar di chi ha fatto è un `role="img"` col nome, dentro il pulsante della notifica: quando il
 * titolo della stessa riga dice già quel nome, un lettore di schermo lo leggeva due volte (riga 85 delle richieste al design
 * system). Allora l'avatar si nasconde; quando il titolo non lo dice — una frase senza chi, un nome tagliato — resta com'è. Le
 * righe entrano dopo il pannello (quando l'elenco arriva, con «Tutte»): si guardano quelle accanto a ciò che entra.
 */
function avatarGiaNelTitolo(aggiunto: Node): void {
    if (aggiunto instanceof HTMLElement && aggiunto.closest('.zr-shell .zr-top-actions > .zr-notif')) {
        aggiunto.parentElement?.querySelectorAll('.zr-notif-item > .zr-avatar').forEach((avatar) => {
            if (avatar.nextElementSibling?.firstElementChild?.textContent?.includes(`\u2068${avatar.getAttribute('aria-label')}\u2069`)) {
                avatar.setAttribute('aria-hidden', 'true');
            }
        });
    }
}

/**
 * Chiusa la campanella col clic mentre il fuoco era nel pannello, il pannello esce dal documento con dentro l'elemento
 * attivo e il fuoco resta alla pagina: dove il clic non dà il fuoco a un pulsante (Safari, Firefox su macOS) non lo ha
 * nemmeno la campanella. Quando il pannello esce e il fuoco non è di nessuno torna alla campanella; a un elemento che lo
 * ha preso — un campo cliccato fuori dal pannello — non si toglie.
 */
function fuocoAllaCampanella(cambio: MutationRecord): void {
    const barra = cambio.target;

    if (document.activeElement === document.body && barra instanceof Element && barra.matches('.zr-shell .zr-top-actions') && [...cambio.removedNodes].some((tolto) => tolto instanceof Element && tolto.matches('.zr-notif'))) {
        barra.querySelector<HTMLElement>(':scope > .zr-bell')?.focus();
    }
}

/** Ciò che può prendere il fuoco col Tab. */
const PRENDONO_IL_FUOCO = 'a[href], button, input, select, textarea, summary, iframe, video[controls], audio[controls], [contenteditable], [tabindex]';

/** Un `Dialog` aperto che non è un'anteprima, dentro il suo velo. */
const DIALOGO_APERTO = '.zr-scrim:not(.is-inline) > .zr-dialog';

/**
 * Sotto 720 px un `DetailPanel` è largo tutta la pagina, e il CSS del design system lo mette un gradino sopra i dialoghi
 * (`--z-dialog` + 1): un `Dialog` aperto da dentro il pannello — una conferma — resta sotto, e non si vede. Quando un dialogo
 * entra nel documento il suo velo sale di un gradino sopra il pannello, col token del design system; un velo senza un dialogo
 * dentro non è di un `Dialog` e resta com'è. Vale a ogni larghezza: sopra i 720 px pannello e velo stanno allo stesso
 * livello, e il dialogo sta sopra perché viene dopo nel documento. È provvisorio come il resto, e sta qui, in uno stile
 * scritto sull'elemento, perché il pacchetto non porta un CSS suo e la cascata del design system non si tocca: se questo
 * modulo non arriva, sotto 720 px il dialogo resta sotto il pannello. Chi la chiama ha già visto che in pagina c'è una cornice.
 * Il fuoco che entra nel dialogo e torna a chi lo aveva lo fa il `Dialog` da sé, dal lotto 0522 (richiesta 4).
 */
function dialogoSopraIlPannello(aggiunto: Node): void {
    if (aggiunto instanceof HTMLElement) {
        (aggiunto.matches(DIALOGO_APERTO) ? [aggiunto] : aggiunto.querySelectorAll<HTMLElement>(DIALOGO_APERTO)).forEach((dialogo) => {
            dialogo.parentElement?.style.setProperty('z-index', 'calc(var(--z-dialog) + 2)');
        });
    }
}

/**
 * Ciò che entra fra le azioni della barra in alto: i due menu che la barra apre, il profilo e le notifiche, quelli che
 * l'`AppShell` scrive lì e non elementi della pagina con la stessa classe (le `actions` del modulo, se entrano dopo, prendono
 * lo stesso gradino, e stanno comunque nella barra, sopra cui il pannello non va). I pulsanti ci sono già quando la cornice si
 * monta, e non si toccano.
 *
 * Tutti e due stanno a `--z-dropdown`, e un `DetailPanel` non modale, che comincia sotto la barra, a `--z-dialog`: col pannello
 * aperto finivano sotto, e «Esci» non si cliccava col mouse (riga 102 delle richieste al design system). Aperti, salgono di un
 * gradino sopra il pannello, col token, e restano sotto i dialoghi e il cassetto (`--z-dialog` + 2). Sotto 720 px il pannello
 * è modale, a tutto schermo e allo stesso gradino, e viene dopo nel documento: copre la barra come prima. Si toglie quando il
 * design system mette i menu della barra sopra il pannello.
 */
function avatarFuoriDalMenu(aggiunto: Node): void {
    if (aggiunto instanceof HTMLElement && aggiunto.matches('.zr-top-actions > *')) {
        aggiunto.style.setProperty('z-index', 'calc(var(--z-dialog) + 1)');
    }
}

/**
 * Sotto 720 px la ricerca aperta copre la barra in alto, e la campanella e il profilo restano bersagli coperti a metà (axe
 * `target-size`): finché la ricerca la copre, le azioni della barra non si vedono e non prendono il fuoco, e tornano appena si
 * chiude. Dal lotto 0518 la copre solo `.is-open`: chiusa con Esc, il fuoco resta nel campo, che è l'icona, e le azioni tornano
 * col pannello che esce (lettura della PR #187, R1). Dove `matchMedia` non c'è non si nasconde niente (voce #2627). Al Tab si
 * mostrano prima che il browser cerchi dove portare il fuoco, perché dalla ricerca arrivi a loro e non al contenuto (#2805): se
 * il fuoco resta nella ricerca, all'uscita o al tasto dopo si nascondono di nuovo.
 */
function azioniSottoLaRicerca(tasto?: KeyboardEvent): void {
    const ricerca = document.querySelector('.zr-shell .zr-top > .zr-search');
    const azioni = ricerca?.parentElement?.querySelector<HTMLElement>(':scope > .zr-top-actions');

    if (azioni) {
        azioni.style.visibility = self.matchMedia?.('(max-width: 720px)').matches && ricerca?.matches('.is-open') && tasto?.key != 'Tab' ? 'hidden' : '';
    }
}

/**
 * Il menu a cassetto (fino a 720 px dal lotto 0629, voce #5203; prima sotto i 1024) aperto con la tastiera lasciava il fuoco su «Apri il menu» (#2806): aperto con Invio o
 * con lo spazio — il clic della tastiera, senza `detail` — il fuoco va alla prima voce che lo prende (una «Presto» no); col mouse
 * resta sul pulsante. Sta qui e non nel pezzo di tastiera (#3329): il primo tasto chiede quel pezzo, e il clic di un Invio
 * premuto per primo arrivava prima di lui. Il Tab che gira nel cassetto aperto resta del pezzo di tastiera. Provvisorio, finché
 * l'`AppShell` non lo fa da sé (#2341).
 */
function apertoIlCassetto(clic: MouseEvent): void {
    if (!clic.detail && (clic.target as Element).closest?.('.zr-shell .zr-top-menu')) {
        setTimeout(() => document.querySelector('.zr-shell .zr-top-menu[aria-expanded="true"]') && [...document.querySelector('.zr-shell > .zr-side')?.querySelectorAll<HTMLElement>(PRENDONO_IL_FUOCO) ?? []].some((voce) => voce.tabIndex >= 0 && (voce.focus(), document.activeElement === voce)));
    }
}

/**
 * Sotto i 720 px il nome del modulo accanto ad «Apri il menu» si accorcia con «…» (R19 di `rimedi.css`): col mouse sopra il pulsante,
 * quando il nome è accorciato, il suo `title` lo dice intero; quando ci sta, niente suggerimento. Il nome per i lettori di schermo è
 * il testo del pulsante, intero. Provvisorio, finché il design system non porta il suo (richiesta 663).
 */
function nomeIntero(evento: Event): void {
    const menu = (evento.target as Element).closest?.<HTMLElement>('.zr-shell .zr-top-menu');
    const nome = menu?.querySelector<HTMLElement>(':scope > .zr-top-product');
    if (menu && nome) {
        menu.title = nome.scrollWidth > nome.clientWidth ? nome.textContent ?? '' : '';
    }
}

/**
 * Scelto un risultato della ricerca — un clic sulla riga, Invio con una riga attiva — l'`AppShell` lascia la parola nel campo
 * (riga 60 delle richieste al design system). Il campo si svuota come lo svuota chi scrive, con un `input` che l'`AppShell`
 * legge, e la ricerca che quel cambio riapre si chiude con Esc, come la chiude una persona: l'`AppShell` ferma il suo Esc, che
 * non arriva alla finestra né al pezzo di tastiera. Si guarda prima dell'`AppShell` e si svuota al giro dopo, a scelta fatta.
 * Chiusa con Esc o con un clic fuori, la ricerca tiene la parola.
 */
function sceltoUnRisultato(evento: Event): void {
    const campo = document.querySelector<HTMLInputElement>('.zr-shell .zr-top > .zr-search input');
    if (campo && (evento.type === 'click' ? (evento.target as Element).closest?.('.zr-shell .zr-top > .zr-search .zr-search-item') : (evento as KeyboardEvent).key === 'Enter' && evento.target === campo && campo.hasAttribute('aria-activedescendant'))) {
        setTimeout(() => {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(campo, '');
            campo.dispatchEvent(new Event('input', { bubbles: true }));
            campo.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        });
    }
}

/**
 * Richiesta 382 (Decisione 30366 di zr-pm, v5.16.0): la riga della `DataTable` con `onRowClick` si apre con Invio, e anche con
 * Spazio, come un pulsante; il design system non lo fa ancora. Solo quando il fuoco sta sulla riga, senza modificatori, una volta
 * per pressione e se il modulo non ha già fermato il tasto: Spazio su un controllo dentro la riga resta del controllo. La pagina
 * non scorre. Il clic arriva alla riga come quello del mouse, e l'apre col suo `onRowClick`.
 */
function spazioSullaRiga(tasto: KeyboardEvent): void {
    const riga = tasto.target;

    if (tasto.key === ' ' && !tasto.defaultPrevented && !tasto.repeat && !(tasto.ctrlKey || tasto.altKey || tasto.metaKey || tasto.shiftKey) && riga instanceof HTMLTableRowElement && riga.matches('.is-clickable[tabindex]')) {
        tasto.preventDefault();
        riga.click();
    }
}

/**
 * Richiesta 382: la riga col fuoco fa leggere un testo nascosto, «Invio per aprire» nella lingua della tabella; ora apre anche
 * Spazio, e il testo di partenza del design system lo dice («Invio o Spazio per aprire»). Quello che il modulo passa in
 * `labels.openRow` è suo, e resta. Si guarda ogni lingua dei rimedi, non quella della pagina: la tabella può averne un'altra.
 */
function testoDellaRiga(): void {
    document.querySelectorAll('tr.is-clickable[aria-describedby]').forEach((riga) => {
        const testo = document.getElementById(riga.getAttribute('aria-describedby')!);

        Object.values(testi).forEach(({ openRow, openRowPrima }) => {
            if (testo?.textContent === openRowPrima) {
                testo.textContent = openRow;
            }
        });
    });
}

/** Il pezzo di tastiera, quando è arrivato. */
let tastiera: typeof import('./tastiera') | undefined;
/** I tasti premuti prima che arrivi, ognuno con «qualcun altro lo aveva già fermato» e «è il Tab che si è fermato qui». */
const tasti: [KeyboardEvent, boolean, boolean][] = [];
/** Un Tab si è fermato qui: i tasti che arrivano dopo di lui, prima del pezzo e finché qualcuno trattiene il fuoco, si fermano anche loro. */
let tenuto = false;

/**
 * Il primo tasto premuto chiede il pezzo di tastiera (`tastiera.ts`), e i tasti che arrivano prima di lui si tengono: quando
 * arriva li ripete (zr-pm, 26/10/2026: il primo tasto non si perde). Un Tab senza Ctrl, Alt né Meta che nessuno ha fermato si
 * ferma solo quando qualcuno trattiene il fuoco — un `DetailPanel` a tutta pagina sotto 720 px; il `Dialog` lo trattiene da sé
 * dal lotto 0522 (richiesta 4) —, perché il fuoco non ne esca prima del rimedio: è il pezzo a spostarlo, quando arriva, uno
 * per ogni Tab. Altrove il Tab resta del
 * browser, che sa da dove partire anche dopo un clic a metà pagina (R1 della revisione 381). I tasti premuti dopo un Tab
 * fermato, finché il pezzo non arriva e finché qualcuno trattiene il fuoco, si fermano e si perdono: arriverebbero all'elemento
 * da cui il Tab voleva uscire (R2; N1 e N2 della seconda lettura). In ascolto sulla finestra, cioè dopo il
 * documento, la pagina e l'`AppShell`. Se il pezzo non arriva i tasti non si tengono più, e quelli tenuti restano fermi.
 */
function primoTasto(tasto: KeyboardEvent): void {
    const fermato = tasto.defaultPrevented;
    const trattiene = conLaCornice() && !document.querySelector(DIALOGO_APERTO) && !!(self.matchMedia?.('(max-width: 720px)').matches && document.querySelector('.zr-detail:not(.is-inline)'));
    const tab = trattiene && !fermato && tasto.key === 'Tab' && !(tasto.ctrlKey || tasto.altKey || tasto.metaKey);

    if (tasti.push([tasto, fermato, tab]) < 2) {
        void import('./tastiera').then((arrivato) => {
            removeEventListener('keydown', primoTasto);
            tastiera = arrivato;
            tasti.forEach((premuto) => arrivato.ripeti(...premuto));
        }, () => removeEventListener('keydown', primoTasto));
    }
    if ((tenuto = trattiene && (tenuto || tab))) {
        tasto.preventDefault();
    }
}

addEventListener('keydown', primoTasto);
document.addEventListener('click', apertoIlCassetto);
document.addEventListener('click', sceltoUnRisultato, true);
document.addEventListener('keydown', sceltoUnRisultato, true);
// La ricerca si apre e si chiude coi suoi risultati, e lo vede l'osservatore; il campo che perde il fuoco dopo la chiusura no.
// All'uscita il fuoco non è ancora arrivato dove va: si guarda al giro dopo.
document.addEventListener('focusout', () => setTimeout(azioniSottoLaRicerca));
document.addEventListener('keydown', azioniSottoLaRicerca, true);
document.addEventListener('keydown', spazioSullaRiga);
document.addEventListener('pointerover', nomeIntero);
self.matchMedia?.('(max-width: 720px)').addEventListener('change', cassetto);

/**
 * Fino a 720 px (dal lotto 0629, voce #5203: fra 720,02 e 1279 c'è la barra a icone) la barra laterale è un menu a cassetto, che aperto copre la pagina ma non diceva di essere una finestra (riga
 * 111 delle richieste al design system, #2341): aperto ha `role="dialog"`, accanto al nome che l'`AppShell` gli dà; chiuso torna
 * com'era. Non `aria-modal`: il pulsante che lo chiude sta nella barra in alto, fuori dal cassetto, e il velo è nascosto ai
 * lettori di schermo, quindi chi usa il tocco resterebbe chiuso dentro (Decisione di zr-pm dopo la revisione della PR #145).
 * L'osservatore lo vede perché il velo entra ed esce col cassetto; la finestra che si allarga col cassetto aperto lo dice
 * `matchMedia`, perché lo stato dell'`AppShell` resta aperto e la barra torna al suo posto. Sta qui e non nel pezzo di tastiera:
 * serve anche a chi usa un lettore di schermo col tocco, che non preme tasti. Solo la barra laterale della cornice, non
 * un'`aside` della pagina con la stessa classe. Provvisorio, finché l'`AppShell` non lo fa da sé.
 */
function cassetto(): void {
    document.querySelectorAll('.zr-shell > .zr-side').forEach((lato) => {
        if (lato.matches('.is-open') && self.matchMedia?.('(max-width: 720px)').matches) {
            lato.setAttribute('role', 'dialog');
        } else {
            lato.removeAttribute('role');
        }
    });
}

/**
 * Il selettore «Azienda › workspace» e il pulsante del profilo hanno un `aria-label` che non comincia col testo che si vede
 * («Cambia workspace: Studio Anna › Studio Anna» per «Studio Anna Studio Anna», «Account: Ada Lovelace» per le iniziali «AL»;
 * axe `label-content-name-mismatch`), e chi li comanda con la voce dice ciò che legge. Allora il nome lo dà il contenuto: nel
 * selettore i due testi, e l'azienda col nome del workspace fuori dal nome, che non lo dice due volte; nel profilo l'immagine
 * delle iniziali, col nome della persona. «Cambia workspace» e «Account», la parte dell'`aria-label` prima dei due punti, vanno
 * nella descrizione. Si rifà a ogni `aria-label` che l'`AppShell` riscrive (un altro workspace, un'altra persona, un'altra lingua),
 * che cambia coi nomi (righe 240 e 241). Il pulsante del menu col nome del modulo (riga 281) lo fa l'`AppShell` da sé dalla
 * v5.8.0 (voce #4095, lotto 0530): qui solo selettore e profilo, e si toglie quando l'`AppShell` lo fa anche per loro.
 */
function nomiDaiTesti(): void {
    document.querySelectorAll('.zr-shell :is(.zr-ws-switch,.zr-avatar-btn)').forEach((pulsante) => {
        const nome = pulsante.getAttribute('aria-label');
        if (nome && pulsante.textContent) {
            pulsante.removeAttribute('aria-label');
            pulsante.setAttribute('aria-description', nome.split(': ')[0] ?? '');
        }
        const [azienda, workspace] = pulsante.querySelectorAll('.zr-ws-text>span');
        azienda?.setAttribute('aria-hidden', `${azienda.textContent === workspace?.textContent}`);
    });
}

/**
 * Richiesta 363 (zr-superadmin, sì di zr-pm-a0 del 25/11). Il punto 1, il `Dialog` descritto dalla sua `description`, lo fa il
 * design system dalla richiesta 473 (lotto 0593, voce 5084): qui resta il punto 2.
 *
 * Punto 2: a dialogo aperto il resto della pagina restava raggiungibile al lettore di schermo e al dito, e la trappola del Tab
 * non bastava. Fuori dal velo del dialogo in cima (l'ultimo nel documento: un dialogo dentro un altro, o una conferma sopra il
 * pannello) tutto è `inert`, tranne ciò che dice `RESTANO`: i `Toast`, per esempio, si leggono e si azionano anche a dialogo
 * aperto (richiesta 356). Di un dialogo annidato resta inerte, sotto, solo ciò che gli sta accanto: mai un elemento che lo
 * contiene. Ciò che era già `inert` (la barra dietro il selettore, richiesta 110) non si tocca, e alla chiusura resta inerte;
 * il resto torna com'era. L'attributo lo scrive il DOM, non React, e vale anche con React 18. Si toglie con la 363.
 */
let inerti = new Set<Element>();

/**
 * Ciò che a dialogo aperto resta vivo anche fuori dal velo: le zone che annunciano, i `Toast` (anche quello muto, `announce={false}`,
 * che non ha `role`: richiesta 472, voce 5084), un menu o un elenco aperto (un `Menu` che il modulo scrive accanto al dialogo,
 * richiesta 93) e il pulsante che lo ha aperto.
 */
const RESTANO = '[role="status"], [role="alert"], [aria-live="polite"], [aria-live="assertive"], [role="menu"], [role="listbox"], [aria-haspopup][aria-expanded="true"]';
/**
 * Una zona che annuncia resta viva, un comando no: un pulsante o un collegamento che annuncia da sé (`aria-live` sul pulsante «Copia
 * l'id» di zr-superadmin, 27/11) si azionerebbe dietro il dialogo. Restano solo il menu aperto e il pulsante che lo ha aperto.
 */
const COMANDO = 'button:not([aria-expanded="true"]), a[href], input, select, textarea, summary';
/**
 * Una zona che annuncia e contiene un comando resta viva solo se è un `Toast` (il suo «Annulla», richiesta 356): un `Alert` col
 * suo pulsante, accanto al dialogo, è inerte come il resto (voce 4515, zr-superadmin #4376).
 */
const ZONA = '[role="status"], [role="alert"], [aria-live]';
const TOAST = '.zr-toast, .zr-toast-region';

function dialogoInCima(): void {
    const inCima = [...document.querySelectorAll(DIALOGO_APERTO)].pop()?.parentElement;
    const tenuti = new Set(inCima ? [inCima, ...[...document.querySelectorAll(RESTANO), ...document.querySelectorAll(TOAST)].filter((avviso) => !inCima.contains(avviso) && !avviso.contains(inCima) && !avviso.matches(COMANDO) && !(avviso.matches(ZONA) && !avviso.matches(TOAST) && avviso.querySelector(COMANDO)))] : []);

    if (inCima && !inCima.querySelector(':scope > zr-velo')) {
        inCima.append(Object.assign(document.createElement('zr-velo'), { hidden: true }));
    }
    const strada = new Set<Element>();
    const ora = new Set<Element>();

    tenuti.forEach((tenuto) => {
        for (let su = tenuto.parentElement; su && su !== document.documentElement && !strada.has(su); su = su.parentElement) {
            strada.add(su);
        }
    });
    strada.forEach((su) => tenuti.has(su) || [...su.children].forEach((figlio) => {
        if (!strada.has(figlio) && !tenuti.has(figlio) && (inerti.has(figlio) || !figlio.hasAttribute('inert'))) {
            ora.add(figlio);
        }
    }));
    inerti.forEach((prima) => ora.has(prima) || prima.removeAttribute('inert'));
    ora.forEach((adesso) => adesso.setAttribute('inert', ''));
    inerti = ora;
}

/**
 * Chiuso il dialogo, il `Dialog` rende il fuoco a chi lo aveva nello stesso giro in cui React toglie il velo, prima che l'ascolto
 * dei cambi arrivi: su un elemento ancora `inert` il fuoco non andrebbe. Un elemento vuoto e nascosto dentro il velo, quando il
 * velo esce, toglie l'inerzia subito, senza aspettare.
 */
customElements.get('zr-velo') || customElements.define('zr-velo', class extends HTMLElement {
    disconnectedCallback(): void {
        dialogoInCima();
    }
});


/** C'è una cornice in pagina: si chiede una volta per gruppo di cambi, non per ogni nodo. */
const conLaCornice = (): boolean => !!document.querySelector('.zr-shell');

new MutationObserver((cambi) => {
    if (!conLaCornice()) {
        return;
    }
    for (const cambio of cambi) {
        fuocoAllaCampanella(cambio);
        cambio.addedNodes.forEach((aggiunto) => {
            avatarGiaNelTitolo(aggiunto);
            dialogoSopraIlPannello(aggiunto);
            avatarFuoriDalMenu(aggiunto);
        });
    }
    azioniSottoLaRicerca();
    cassetto();
    nomiDaiTesti();
    dialogoInCima();
    testoDellaRiga();
    tastiera?.aOgniCambio();
}).observe(document, { childList: true, subtree: true, attributeFilter: ['aria-label'] });
// Richiesta 382: a un cambio di lingua React riscrive solo il testo che c'è (`nodeValue`), e l'ascolto di sopra non lo vede.
new MutationObserver((cambi) => cambi.some((cambio) => cambio.target.parentElement?.matches('[hidden][id$="-o"]')) && conLaCornice() && testoDellaRiga()).observe(document, { characterData: true, subtree: true });

// Un dialogo già aperto quando il modulo arriva.
if (conLaCornice()) {
    dialogoSopraIlPannello(document.body);
    dialogoInCima();
    nomiDaiTesti();
    testoDellaRiga();
}

// Un modulo, anche senza niente da dare: la cornice lo chiede con `import()`.
export {};
