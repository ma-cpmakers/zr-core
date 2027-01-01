#!/usr/bin/env node
/**
 * La UAT della cornice v3.6 in un modulo, dopo l'aggiornamento: axe a 1280 e a 390 px, la ricerca, il percorso, il «+», la
 * campanella e i menu della barra sopra il pannello di dettaglio, dalla v3.15 i font dal pacchetto e dalla v4.0 la CSP che non ferma niente (R.C), su una
 * pagina vera del modulo. Non sta nello zip del pacchetto: si prende dal repo al tag.
 *
 *   node uat-cornice.mjs <indirizzo> [--parola <testo>] [--cartella <dir>] [--staff | --cliente | --campo-file | --campo-chiave | --ripiego | --nome-del-modulo | --pubblica | --errori | --schede] [--spazio] [--chiedi] [--barra] [--tocco] [--scuro] [--accessibilita] [--al-tocco] [--fermate]
 *
 * <indirizzo> è una pagina del modulo con la cornice, meglio se ha il percorso e il «+». --parola è una parola che nel
 * workspace trova qualcosa (di norma «pro»), e per V.1-V.2 abbastanza risultati da far scorrere il pannello (altrimenti ➖).
 * --cartella è dove vanno gli screenshot (di norma una cartella nuova in /tmp). Prima di un tag zr-core la lancia sulle
 * pagine di prova costruite dal commit (`npm run demo`, `dist/demo` servito in locale con la CSP di tutti: `node scripts/servi-demo.mjs`), con
 * `layout.html?schede=1&crm_attivo=1&prenotazioni=1 --parola uat`: lì nessuna riga resta ➖ tranne B.1, che vuole il percorso,
 * e si prova con `pagina=percorso` in più (lì restano ➖ M.2 e P.3: il «+» ha una voce sola).
 *
 * Il browser: con UAT_PAGE (il percorso del modulo che dà `conPagina` ed `entra`, quello del browser condiviso della UAT)
 * la pagina si apre lì, con la sessione che c'è; senza, un Chromium suo, per le pagine che non chiedono l'ingresso
 * (Playwright dal progetto in cui si lancia). axe-core: con AXE (il percorso di `axe.min.js`), o `axe-core` dal progetto in
 * cui si lancia, o da cdnjs.
 *
 * Dalla v4.4.0 le righe R.L guardano la lingua della cornice dalla prima pagina aperta (con un Chromium suo, a cache vuota):
 * la lingua di `<html lang>`; sulle pagine di prova `?lingua=es` (e `&precarico=0` per la pagina senza la riga nel Blade).
 * Prima del tag zr-core le lancia su `layout.html` e su `staff.html`, in italiano, in inglese e in spagnolo (dalla v4.5.1), e
 * dalla v4.13.0 anche su `cliente.html` (con `--cliente`).
 *
 * Dalla v4.36.0 con `--scuro` tutta la UAT gira col tema scuro scelto (`data-theme="dark"` su `<html>` e il sistema chiaro),
 * axe compreso, e le righe TS guardano i quattro casi del tema (#3757).
 * Con `--accessibilita` (#3862) girano solo le righe AC: non è un controllo prima del tag ma il giro che trova i difetti della
 * cornice prima dei moduli (320 px e 1280 px col testo al 200%, contrasto dei campi e dell'anello); un ❌ già chiesto al design
 * system porta il numero della richiesta. Dalla v5.22.0 le sue misure stanno in `uat-misure.mjs`, accanto a questo file, e si
 * caricano solo con `--accessibilita` (#4203): senza quel giro basta questo file.
 * Dalla v4.35.0 le righe PV guardano l'informativa privacy nel menu del profilo, nel layout e nella cornice del cliente (#3753),
 * e dalla v4.35.1 anche nella cornice dello staff.
 * Dalla v4.35.2 con `--tocco` le righe TC trascinano col dito le carte della `DealPipeline`, in un telefono emulato (richiesta 293),
 * e dalla v4.36.0 le righe TK le schede della `KanbanBoard`, su `layout.html?lavagna=board` (richiesta 294).
 * Dalla v4.33.0 con `--barra` le righe AV guardano la barra d'avanzamento di Inertia durante una visita lenta (#3535).
 * Dalla v4.32.0 le righe MV guardano, a 390 px, che con `prefers-reduced-motion: reduce` non ci siano transizioni (#3534).
 * Dalla v5.8.0 le righe AZ guardano le azioni del modulo nel cassetto a 320 px col testo al 200% (#4095, richiesta 283).
 * Dalla v5.31.0 con `--al-tocco` girano solo le righe AT: col dito vero, i comandi del design system che al tocco si prendono su
 * 44 px o stanno a 12 px fra loro (richieste 242, 272, 273, 298, 302, 304 e 305), su `layout.html?tocco=1` (#4385).
 * Dalla v5.40.0 con `--fermate` girano solo le righe FD: le fermate del Tab nelle righe della DataTable (richiesta 406) e il fuoco
 * del Dialog distruttivo (richiesta 407), su `layout.html?fermate=1` (voci #4722 e #4723).
 * Dalla v5.41.0 con `--testi-tabella` girano solo le righe TT: i testi della DataTable nella lingua della pagina (richiesta 398), su
 * `layout.html?tocco=1&lingua=<l>` (voce #4735).
 *
 * Dalla v5.85.1 ogni `goto` e `reload` (`vai`, `ricarica`) e l'ingresso di `UAT_PAGE` aspettano i font caricati e le animazioni
 * finite prima delle misure, al più 3 s; oltre, una riga ⚠ dice cosa mancava e il giro va avanti (#5032). Le navigazioni fatte da
 * un clic (un risultato della ricerca, il percorso, un popup) non aspettano: dopo di loro non si misurano geometrie.
 *
 * Una riga per controllo: ✅ passa, ❌ non passa, ➖ non provato (con il perché). Esce con 1 se una riga è ❌.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const argomenti = process.argv.slice(2);
const opzione = (nome, altrimenti) => {
    const posto = argomenti.indexOf(nome);
    return posto >= 0 ? argomenti.splice(posto, 2)[1] : altrimenti;
};
const parola = opzione('--parola', 'pro');
// --staff (dalla v3.16.0): la pagina ha la cornice dello staff (`CorniceDelloStaff`), senza selettore, «+» e notifiche: girano
// axe, la ricerca, Esc, i menu e il cassetto, i font e le righe S, e dalla v3.17.0 le righe TO del Toast (`staff.html` con `toast=1`,
// che la pagina dei moduli non ha: lì sono ➖, e dalla v5.0.0 le righe TT del Toast di turno con `turno=1`), dalla v4.1.1 N.1-N.2, Q.1 e D.1-D.2, e dalla v4.3.0 S.4 (`configurazione=0`) e
// S.5 (`invio=1`), dalla v4.5.0 S.6 (`ruolo` e `fino`) e dalla v4.5.1 S.7 (`fino` domani). Prima del tag zr-core la lancia su `staff.html --parola uat`.
const conLoStaff = argomenti.includes('--staff') && argomenti.splice(argomenti.indexOf('--staff'), 1).length > 0;
// --cliente (dalla v4.13.0, #3319): la pagina ha la cornice del cliente (`CorniceDelCliente`), senza la ricerca, che non si vede, e
// senza «+»: girano axe, i menu, le linguette della campanella vuota, il selettore, il percorso, il cassetto, i font, la CSP e le
// righe CL. Prima del tag zr-core la lancia su `cliente.html`, su `cliente.html?nuovo=1` per «Crea il tuo workspace», e su `cliente.html?aziende=1&nuovo=1` per il selettore con le aziende.
const colCliente = argomenti.includes('--cliente') && argomenti.splice(argomenti.indexOf('--cliente'), 1).length > 0;
// --spazio (dalla v4.25.0, #3417): la cornice dei membri ha la prop `spazio`, e girano le righe SP. Prima del tag zr-core la lancia
// su `layout.html?spazio=1` in italiano, spagnolo e inglese.
const colloSpazio = argomenti.includes('--spazio') && argomenti.splice(argomenti.indexOf('--spazio'), 1).length > 0;
// --barra (dalla v4.33.0, #3535): la pagina ha la barra d'avanzamento di Inertia con `includeCSS: false`, e girano le righe AV.
// Prima del tag zr-core la lancia su `layout.html?barra=1`, che ha la visita lenta («UAT alla Corta lenta»); su una pagina del
// modulo con `--barra` si clicca il primo collegamento interno della pagina, e la barra si vede solo se la risposta tarda.
const conLaBarra = argomenti.includes('--barra') && argomenti.splice(argomenti.indexOf('--barra'), 1).length > 0;
// --assistente (dalla v5.57.0, voce #4797): la barra del modulo ha la sezione «Assistenti», e girano le righe AS. Prima del tag
// zr-core la lancia su `layout.html?assistente=attivo` e `layout.html?assistente=spento`, in italiano, spagnolo e inglese.
const colLAssistente = argomenti.includes('--assistente') && argomenti.splice(argomenti.indexOf('--assistente'), 1).length > 0;
// --chiedi (dalla v5.143.0, voce #5205): la pagina dà `chiedi` (`layout.html?chiedi=1&assistente=attivo`), e girano le righe CH.
const colCampoChiedi = argomenti.includes('--chiedi') && argomenti.splice(argomenti.indexOf('--chiedi'), 1).length > 0;
// --tocco (dalla v4.35.2, richiesta 293): la pagina ha una `DealPipeline`, e girano le righe TC col dito, in un telefono emulato
// (390 × 844, `hasTouch` e `isMobile`, in un contesto suo; con UAT_PAGE sono ➖). Prima del tag zr-core la lancia
// su `layout.html?lavagna=1`; su una pagina del modulo sposta una carta davvero, quindi solo su dati di prova.
const colDito = argomenti.includes('--tocco') && argomenti.splice(argomenti.indexOf('--tocco'), 1).length > 0;
/** Col Chromium della UAT, il telefono delle righe TC in un contesto suo; col browser condiviso (UAT_PAGE) non c'è. */
let telefonoNuovo;
// --scuro (dalla v4.36.0, #3757): la pagina si apre col tema scuro scelto dalla persona — `data-theme="dark"` su `<html>` prima
// che la pagina si disegni, come lo scrive il modulo, e il sistema chiaro —, e tutte le righe, axe compreso, girano così; le righe
// TS guardano i quattro casi del tema. Prima del tag zr-core la lancia su `layout.html`, `staff.html` e `cliente.html` (con `--cliente`).
const colTemaScuro = argomenti.includes('--scuro') && argomenti.splice(argomenti.indexOf('--scuro'), 1).length > 0;
// --campo-file (dalla v5.1.0, #3813): la pagina è quella del campo file con la zona di rilascio, senza la cornice: girano axe e le
// righe CF, la CSP ed E.1. Prima del tag zr-core la lancia su `campo-file.html`, in italiano, spagnolo e inglese (`?lingua=`).
const colCampoFile = argomenti.includes('--campo-file') && argomenti.splice(argomenti.indexOf('--campo-file'), 1).length > 0;
// --campo-chiave (voce #5559, AI Board F2): la pagina è quella della chiave mostrata una volta, senza la cornice: girano axe e le
// righe CC, la CSP ed E.1. Prima del tag zr-core la lancia su `campo-chiave.html`, in italiano, spagnolo e inglese (`?lingua=`).
const colCampoChiave = argomenti.includes('--campo-chiave') && argomenti.splice(argomenti.indexOf('--campo-chiave'), 1).length > 0;
// --schede (dalla voce 4258, richiesta 344): la pagina è quella delle schede, dei comandi della testata e dei filtri del design
// system, senza la cornice: girano axe e le righe SC, la CSP ed E.1. Prima del tag zr-core la lancia su `schede.html`.
const colSchede = argomenti.includes('--schede') && argomenti.splice(argomenti.indexOf('--schede'), 1).length > 0;
// --ripiego (dalla v5.2.0, #3847): la pagina è quella senza i dati della cornice, con sopra la barra di ripiego (`barra.tsx`):
// girano axe e le righe RP, la CSP ed E.1. Prima del tag zr-core la lancia su `layout.html?pagina=senza-dati`, in italiano,
// spagnolo e inglese (`&lingua=`).
const colRipiego = argomenti.includes('--ripiego') && argomenti.splice(argomenti.indexOf('--ripiego'), 1).length > 0;
// --nome-del-modulo (dalla v5.192.2, R19, da zr-bookings): righe NM su layout.html, la barra stretta col nome del modulo lungo.
// Dalla voce #6103 (richiesta 663) NM.5-NM.8: il nome accorciato nel suggerimento del design system, col mouse, col fuoco e col dito.
const colNomeDelModulo = argomenti.includes('--nome-del-modulo') && argomenti.splice(argomenti.indexOf('--nome-del-modulo'), 1).length > 0;
// --pubblica (dalla v5.16.0, #4225): la pagina è quella dell'aspetto pubblico, senza la cornice: girano le righe PB (axe compreso),
// la CSP ed E.1. Prima del tag zr-core la lancia su `pubblica.html` in chiaro e in scuro, coi colori del workspace nell'indirizzo.
const colPubblica = argomenti.includes('--pubblica') && argomenti.splice(argomenti.indexOf('--pubblica'), 1).length > 0;
// --errori (dalla v5.38.0, voce #4716): solo le righe ER, le pagine d'errore minima e con la cornice; <indirizzo> è l'origine di
// `servi-demo` (della pagina conta solo l'origine). Prima del tag zr-core la lancia lì.
const colErrori = argomenti.includes('--errori') && argomenti.splice(argomenti.indexOf('--errori'), 1).length > 0;
// --accessibilita (#3862): solo le righe AC, la cornice a 320 px col testo al 200% coi pannelli aperti, a 1280 px col testo al
// 200%, e il contrasto non testuale dei campi e dell'anello di fuoco. Si lancia su `layout.html`, `staff.html` e `cliente.html`
// (con `--cliente`), in italiano, spagnolo e inglese; un ❌ già chiesto al design system porta il numero della richiesta.
// --al-tocco (dalla v5.31.0, voce 4385, R1 della revisione della v5.5.0): solo le righe AT, in un tablet e in un telefono emulati
// (`hasTouch` e `isMobile`, in contesti loro; con UAT_PAGE sono ➖), su `layout.html?tocco=1`. Prima del tag zr-core la lancia lì.
const colAlTocco = argomenti.includes('--al-tocco') && argomenti.splice(argomenti.indexOf('--al-tocco'), 1).length > 0;
// --fermate (dalla v5.40.0, voci #4722 e #4723, lotto 0551): solo le righe FD, a 390 e a 1280 px, su `layout.html?fermate=1`.
// Prima del tag zr-core la lancia lì, in italiano.
const colFermate = argomenti.includes('--fermate') && argomenti.splice(argomenti.indexOf('--fermate'), 1).length > 0;
// --testi-tabella (dalla v5.41.0, voce #4735 · T1.2, richiesta 398): solo le righe TT, a 1280 e a 390 px, su
// `layout.html?tocco=1&lingua=<l>`. Prima del tag zr-core la lancia lì, in italiano, spagnolo e inglese.
const colTestiTabella = argomenti.includes('--testi-tabella') && argomenti.splice(argomenti.indexOf('--testi-tabella'), 1).length > 0;
// --azioni (dalla v5.84.0, voce #4994, richiesta 455): solo le righe TA, a 1280 e a 390 px, su `layout.html?azioni=1`. Prima del tag
// zr-core la lancia lì, in italiano.
const colAzioni = argomenti.includes('--azioni') && argomenti.splice(argomenti.indexOf('--azioni'), 1).length > 0;
// --pwa (voce #5646, T1.8): solo le righe PW, la web app del modulo su `layout.html` servita da `servi-demo` (localhost), a 390 × 844, in
// un Chromium suo col profilo su disco (in incognito Chromium non installa): manifest valido, nessun errore d'installabilità, service
// worker attivo che controlla la pagina, l'evento `beforeinstallprompt`, in cache solo /build/assets/ e la pagina «senza rete» col suo
// foglio, l'installazione e l'avvio, e senza rete la pagina «senza rete» con lo stile.
// `display-mode: standalone` dopo l'installazione è ➖: Chromium senza schermo apre l'app in una scheda, si prova sul telefono.
// Con UAT_PAGE sono ➖. Prima del tag zr-core la lancia lì.
const colPwa = argomenti.includes('--pwa') && argomenti.splice(argomenti.indexOf('--pwa'), 1).length > 0;
/** Col Chromium della UAT, un dispositivo col tocco della larghezza e dell'altezza date, in un contesto suo; con UAT_PAGE non c'è. */
let dispositivoNuovo;
// --tema <applicato|illeggibile> (dalla v5.35.0, voce #4701): il workspace ha un tema (`layout.html?principale=…&sfondo=…`, con
// `&theme=dark` la persona in scuro), e le righe TW dicono se la cornice lo mette sui token di <html> come atteso, se i testi si
// leggono, e se lo ricalcola quando la persona cambia modo. Prima del tag zr-core la lancia con un principale che si legge, uno che
// non si legge, e uno sfondo scuro in scuro e in chiaro.
const temaAtteso = opzione('--tema', undefined);
const colAccessibilita = argomenti.includes('--accessibilita') && argomenti.splice(argomenti.indexOf('--accessibilita'), 1).length > 0;
const cartella = opzione('--cartella', undefined) ?? mkdtempSync(join(tmpdir(), 'uat-cornice-'));
const [indirizzo] = argomenti;
if (!indirizzo) {
    console.error('Uso: node uat-cornice.mjs <indirizzo> [--parola <testo>] [--cartella <dir>]');
    process.exit(2);
}
mkdirSync(cartella, { recursive: true });

/** L'SRI di `axe.min.js` 4.10.3 su cdnjs (api.cdnjs.com, `fields=sri`), senza il prefisso `sha512-`. */
const AXE_DA_CDNJS = 'Y6Vva0IT8gxKyqgZjlEfG76U48eXakSZ8UqY6vMQMe6xES2So8WuItGYcHi3tH1OAlMKjTWjSeN/5x2aysOXIQ==';
const dalProgetto = createRequire(join(process.cwd(), 'package.json'));
async function sorgenteDiAxe() {
    if (process.env.AXE) {
        return readFileSync(process.env.AXE, 'utf8');
    }
    try {
        return readFileSync(dalProgetto.resolve('axe-core/axe.min.js'), 'utf8');
    } catch {
        const risposta = await fetch('https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.3/axe.min.js');
        if (!risposta.ok) {
            throw new Error(`axe-core da cdnjs: ${risposta.status}`);
        }
        // Gira nella pagina, anche nel browser condiviso con la sessione: si esegue solo il file che cdnjs dichiara (il suo SRI).
        const testo = await risposta.text();
        if (createHash('sha512').update(testo).digest('base64') !== AXE_DA_CDNJS) {
            throw new Error('axe-core da cdnjs: l\'impronta non è quella attesa, non si esegue');
        }
        return testo;
    }
}
const axe = await sorgenteDiAxe();

const righe = [];
const scrivi = (esito, id, cosa, prova) => {
    righe.push(esito);
    console.log(`${esito} ${id} ${cosa}${prova ? ` — ${prova}` : ''}`);
};
const pausa = (ms) => new Promise((fatto) => setTimeout(fatto, ms));

// Voce #5032 (zr-project-2d e zr-pm-70, 09/12): ogni navigazione aspetta i font e le animazioni finite prima delle misure. Un
// titolo che va a capo col font di ripiego sposta tutto (Project, «Altri filtri» a 390: y 406 contro 378). La funzione gira nella
// pagina e porta dentro tutto ciò che usa; le animazioni infinite (spinner, scheletri) non finiscono mai e restano fuori; il tetto
// ferma un font che non arriva, e il giro va avanti scrivendolo. Il caso di vitest (resources/demo/uat-pronta.test.ts) la legge da
// qui, fra le due righe che la segnano.
// inizio di PAGINA_PRONTA
const PAGINA_PRONTA = async (tetto) => {
    let finito = false;
    const aspetta = (ms) => new Promise((fatto) => setTimeout(fatto, ms));
    // un font si chiede solo quando c'è testo da disegnare con lui: prima un layout e due fotogrammi, perché la pagina che React
    // monta dopo `load` abbia chiesto i suoi; poi di nuovo, finché font e animazioni non stanno fermi (una visita, un'entrata nuova)
    const fotogramma = () => new Promise((fatto) => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(() => fatto()) : setTimeout(fatto, 16)));
    // in pausa, una finita non finisce mai: resta fuori come le infinite (spinner, scheletri)
    const daAspettare = () => document.getAnimations().filter((animazione) => animazione.playState === 'running'
        && animazione.effect?.getComputedTiming().iterations !== Infinity);
    const attesa = (async () => {
        for (;;) {
            void document.body?.offsetHeight;
            await fotogramma();
            await fotogramma();
            if (finito) return 'ferma';
            if (document.fonts.status !== 'loaded') {
                await document.fonts.ready;
                await aspetta(50);
                continue;
            }
            const finite = daAspettare();
            if (!finite.length) return 'pronta';
            await Promise.all(finite.map((animazione) => animazione.finished.catch(() => null)));
        }
    })();
    const fermo = aspetta(tetto).then(() =>
        `ferma al tetto di ${tetto} ms (font ${document.fonts.status}, ${daAspettare().length} animazioni finite in corso)`);
    const esito = await Promise.race([attesa, fermo]);
    finito = true;
    return esito;
};
// fine di PAGINA_PRONTA

async function pronta(p) {
    const misura = () => p.evaluate(PAGINA_PRONTA, 3000).catch((errore) => `non misurata (${String(errore.message).split('\n')[0]})`);
    let esito = await misura();
    // una visita o un rinvio a metà attesa chiude il contesto: si aspetta la pagina nuova, una volta
    if (esito.startsWith('non misurata')) esito = await p.waitForLoadState('load').then(misura, () => esito);
    if (esito !== 'pronta') console.log(`   ⚠ pagina pronta: ${esito} — ${p.url()}`);
}
async function vai(p, dove, opzioni) { const risposta = await p.goto(dove, opzioni); await pronta(p); return risposta; }
async function ricarica(p, opzioni) { const risposta = await p.reload(opzioni); await pronta(p); return risposta; }

/** La pagina della UAT, come l'ha data il browser dopo l'ingresso, e come ci si torna: la scrive `uat`, a ogni misura. */
let pagina = '';
let tornaAllaPagina = async () => undefined;
/** Un clic (un risultato, una voce del percorso) ha portato altrove, magari in un altro modulo con un'altra cornice. */
const fuoriDallaPagina = (page) => page.url() !== pagina;

/**
 * Le violazioni di axe, divise fra la cornice e la pagina del modulo. È della pagina ciò che sta nel contenuto (`main`
 * dell'`AppShell`, fuori dal percorso e tranne il `main` stesso); il resto è della cornice.
 */
async function violazioni(page) {
    await page.evaluate(axe);
    // Senza `preload`: axe chiederebbe con `fetch` i fogli di stile da sé, e un foglio che la CSP della pagina non ammette (fino
    // alla v3.17 quello dei font di Google, che la CSP apriva solo a `style-src` e `font-src`) darebbe errori in console che sono
    // di axe, non della pagina, e farebbero rosse E.1 e R.C. Senza, axe non usa i fogli caricati da sé: la regola che ne ha bisogno
    // (`css-orientation-lock`) resta da guardare a parte.
    return page.evaluate(async () => {
        const esito = await window.axe.run(document, { resultTypes: ['violations'], preload: false });
        const dellaPagina = (selettore) => {
            const elemento = typeof selettore === 'string' ? document.querySelector(selettore) : null;
            const main = elemento?.closest('main.zr-main');
            return !!main && elemento !== main && !elemento.closest('.zr-crumbbar');
        };
        const cornice = [];
        const pagina = [];
        for (const regola of esito.violations) {
            for (const nodo of regola.nodes) {
                (dellaPagina(nodo.target[0]) ? pagina : cornice).push(`${regola.id}(${regola.impact}) ${nodo.target.join(' ')}`);
            }
        }
        return { cornice, pagina };
    });
}

async function controllaAxe(page, id, quando) {
    const { cornice, pagina } = await violazioni(page);
    const delModulo = pagina.length ? `; della pagina del modulo, da guardare a parte: ${pagina.join(', ')}` : '';
    scrivi(cornice.length ? '❌' : '✅', id, `axe ${quando}: nessuna violazione della cornice`, (cornice.join(', ') || '0 violazioni') + delModulo);
    return cornice;
}

/** Lo stato del pannello della ricerca: caricamento, nessun risultato, risultati, invito, errore o chiuso. */
const statoDellaRicerca = () => {
    const pannello = document.querySelector('.zr-shell .zr-top > .zr-search > .zr-search-panel');
    if (!pannello) return 'chiuso';
    if (pannello.querySelector('[role=option]')) return 'risultati';
    if (pannello.querySelector('.zr-search-note.is-error')) return 'errore';
    if (pannello.querySelector('.zr-search-note > strong')) return 'vuoto';
    if (pannello.querySelector('.zr-search-note[role=status]')) return 'caricamento';
    return 'invito';
};

async function ricerca(page, largo) {
    const id = largo ? 'R' : 'R390';
    // Gli stati del pannello mentre si scrive, con l'ora: il registro parte prima di Ctrl+K. Una riga nuova quando cambia il
    // genere, il testo del pannello (la parola in «Nessun risultato per», i titoli) o ciò che è nel campo, letti a ogni
    // cambio del DOM (`MutationObserver`: anche ciò che il browser non disegna) e a ogni fotogramma (ciò che si vede: il
    // valore del campo non è un cambio del DOM, e i risultati di prima sotto una parola allungata non cambiano il pannello).
    await page.evaluate((stato) => {
        const leggi = new Function(`return (${stato})()`);
        const adesso = () => ({
            stato: leggi(),
            testo: document.querySelector('.zr-shell .zr-top > .zr-search > .zr-search-panel')?.textContent ?? '',
            valore: document.querySelector('.zr-shell .zr-top > .zr-search input')?.value,
            t: performance.now(),
        });
        window.__uatStati = [adesso()];
        const registra = () => {
            const ora = adesso();
            const prima = window.__uatStati.at(-1);
            if (prima.stato !== ora.stato || prima.testo !== ora.testo || prima.valore !== ora.valore) window.__uatStati.push(ora);
        };
        new MutationObserver(registra).observe(document.body, { childList: true, subtree: true, characterData: true });
        const fotogramma = () => (registra(), requestAnimationFrame(fotogramma));
        requestAnimationFrame(fotogramma);
    }, statoDellaRicerca.toString());

    await page.keyboard.press('Control+k');
    await pausa(300);
    const nelCampo = await page.evaluate(() => document.activeElement?.matches('.zr-shell .zr-top > .zr-search input') ?? false);
    scrivi(nelCampo ? '✅' : '❌', `${id}.1`, 'Ctrl+K porta il fuoco nel campo della ricerca');
    if (!nelCampo) {
        await page.click('.zr-shell .zr-top > .zr-search input');
    }
    // A 1280 px sei parole, come le batte una persona (AC T4.5 di #2062): dal campo vuoto; dopo una parola con risultati e dopo
    // una senza, sia riscritta da capo (tutto selezionato) sia allungata di qualche lettera; l'ultima trova qualcosa, per il Tab
    // nel pannello. A 390 px una sola.
    const senza = 'qzxv';
    const parole = largo ? [parola, senza, `${senza}w`, parola, `${parola}qz`, parola] : [parola];
    const battute = [];
    let stato = 'chiuso';
    for (const [quale, testo] of parole.entries()) {
        await page.evaluate(() => window.__uatStati.splice(0, window.__uatStati.length - 1));
        const allungata = quale > 0 && testo.startsWith(parole[quale - 1]);
        if (quale > 0 && !allungata) {
            await page.keyboard.press('ControlOrMeta+a');
        }
        await page.keyboard.type(allungata ? testo.slice(parole[quale - 1].length) : testo, { delay: 90 });
        const valore = await page.evaluate(() => document.querySelector('.zr-shell .zr-top > .zr-search input')?.value);
        // Si aspetta oltre i 300 ms dopo cui l'`AppShell` chiama la cornice, poi la fine del caricamento.
        await pausa(500);
        stato = await page.evaluate(statoDellaRicerca);
        for (let attesa = 0; attesa < 50 && stato === 'caricamento'; attesa++) {
            await pausa(200);
            stato = await page.evaluate(statoDellaRicerca);
        }
        battute.push({ testo, valore, stato, stati: await page.evaluate(() => window.__uatStati.slice()) });
    }
    // Il campo tiene tutti i caratteri scritti: un ascolto della cornice che cambia lo stato durante l'evento del tasto può
    // riportarlo al primo (26/10, sprint 74 · T4: vitest non lo vede, Chromium sì). Gira a ogni tag.
    const tagliate = battute.filter(({ testo, valore }) => valore !== testo);
    scrivi(tagliate.length ? '❌' : '✅', `${id}.0`, `${battute.length} parole scritte, il campo tiene tutti i caratteri`, battute.map(({ valore }) => `«${valore}»`).join(', '));
    await page.screenshot({ path: join(cartella, `ricerca-${largo ? 1280 : 390}.png`) });
    if (largo) {
        // #2062: dal tasto della parola nuova all'ultimo caricamento il pannello non mostra «Nessun risultato» né i risultati di
        // prima. Uno stato che resta meno di 16 ms (un microtask, prima che il browser disegni: il disegno dell'`AppShell` prima
        // dell'ascolto della cornice) non si vede, e si conta a parte.
        // Una parola che finisce in errore (il backoffice che frena) non prova niente: ➖ col perché.
        const giudizi = battute.map(({ testo, stato: finale, stati }) => {
            const ultimoCaricamento = stati.map(({ stato: uno }) => uno).lastIndexOf('caricamento');
            const nelMezzo = stati.slice(1, Math.max(ultimoCaricamento, 1)).map((uno, posto) => ({ ...uno, dura: stati[posto + 2].t - uno.t }));
            const sbagliati = nelMezzo.filter(({ stato: uno, dura }) => (uno === 'vuoto' || uno === 'risultati') && dura >= 16);
            const lampi = nelMezzo.filter(({ stato: uno, dura }) => (uno === 'vuoto' || uno === 'risultati') && dura < 16).length;
            const sequenza = stati.map(({ stato: uno, t }, posto) => posto ? `${uno} ${Math.round(t - stati[0].t)}` : uno).join(' → ');
            return { bene: finale === 'errore' ? undefined : ultimoCaricamento > 0 && !sbagliati.length, prova: `«${testo}»: ${sequenza}${lampi ? ` (lampi sotto 16 ms: ${lampi})` : ''}` };
        });
        const provati = new Set(battute.map(({ stato: uno }) => uno));
        const dueEsiti = provati.has('vuoto') && provati.has('risultati');
        const inErrore = giudizi.some(({ bene }) => bene === undefined);
        const esito = giudizi.some(({ bene }) => bene === false) ? '❌' : dueEsiti && !inErrore ? '✅' : '➖';
        const perche = [
            dueEsiti ? '' : `«${parola}» o «${senza}» non hanno dato i due esiti: rilanciare con --parola; `,
            inErrore ? 'una parola è finita in errore (il freno del backoffice?): rilanciare fra un minuto; ' : '',
        ].join('');
        scrivi(esito, 'R.2', 'sei parole: dal tasto il pannello è in caricamento fino alla risposta, mai «Nessun risultato» né i risultati di prima (#2062)', `${perche}${giudizi.map(({ prova }) => prova).join(' · ')}`);
    }
    let nelPannello = false;
    let nascoste;
    if (stato !== 'risultati') {
        scrivi('➖', `${id}.3`, 'il pannello coi risultati nel giro del Tab (#2720)', `«${parola}» non trova niente (stato: ${stato}): rilanciare con --parola`);
    } else {
        const pannello = await page.evaluate(() => {
            const elemento = document.querySelector('.zr-shell .zr-top > .zr-search > .zr-search-panel');
            return [elemento?.getAttribute('tabindex'), elemento?.getAttribute('role'), elemento?.getAttribute('aria-label'), !!elemento && elemento.scrollHeight > elemento.clientHeight];
        });
        // R390.4 col fuoco ancora nel campo: dalla v4.18.0 il Tab da un pannello che non scorre esce dalla ricerca e la chiude.
        if (!largo) {
            nascoste = await page.evaluate(() => {
                const azioni = document.querySelector('.zr-shell .zr-top > .zr-top-actions');
                return azioni ? getComputedStyle(azioni).visibility : 'nessuna';
            });
        }
        await page.keyboard.press('Tab');
        await pausa(200);
        const fuocoNelPannello = await page.evaluate(() => document.activeElement?.matches('.zr-search-panel') ?? false);
        nelPannello = fuocoNelPannello;
        // Dalla v4.18.0 (lotto 0518, richieste 129 e 131) la fermata la dà l'`AppShell` finché il pannello scorre: un pannello che
        // non scorre non è una fermata (axe `scrollable-region-focusable` non lo chiede), e il Tab va oltre.
        const bene = pannello[1] === 'group' && !!pannello[2] && (pannello[3] ? pannello[0] === '0' && fuocoNelPannello : pannello[0] === null && !fuocoNelPannello);
        scrivi(bene ? '✅' : '❌', `${id}.3`, 'il pannello coi risultati, quando scorre, è una fermata del Tab, un gruppo col suo nome (#2720)', `${pannello[3] ? 'scorre' : 'non scorre'}, tabindex=${pannello[0]}, role=${pannello[1]}, nome «${pannello[2]}», Tab dal campo → ${fuocoNelPannello ? 'pannello' : 'altrove'}`);
        await page.screenshot({ path: join(cartella, `ricerca-tab-${largo ? 1280 : 390}.png`) });
    }
    if (!largo) {
        nascoste ??= await page.evaluate(() => {
            const azioni = document.querySelector('.zr-shell .zr-top > .zr-top-actions');
            return azioni ? getComputedStyle(azioni).visibility : 'nessuna';
        });
        scrivi(nascoste === 'hidden' || nascoste === 'nessuna' ? '✅' : '❌', 'R390.4', 'a 390 px le azioni della barra in alto non stanno sopra la ricerca aperta (#2627)', `visibility: ${nascoste}`);
    }
    await controllaAxe(page, `${id}.5`, `a ${largo ? 1280 : 390} px con la ricerca aperta`);
    // L'`AppShell` chiude la ricerca con Esc solo dal campo: dal pannello lo fa il rimedio della v3.6 (riga 131 delle
    // richieste al design system). Senza, a 390 px la barra in alto resterebbe senza campanella.
    if (nelPannello) {
        await page.keyboard.press('Escape');
        await pausa(300);
        // Dalla v3.10.0 il fuoco va al campo (#2800): a 390 px il campo col fuoco copre ancora la barra, che torna intera quando lo lascia.
        const dopo = await page.evaluate(() => ({
            aperta: !!document.querySelector('.zr-shell .zr-top > .zr-search.is-open'),
            nelCampo: !!document.activeElement?.matches('.zr-search input'),
            azioni: getComputedStyle(document.querySelector('.zr-shell .zr-top > .zr-top-actions') ?? document.body).visibility,
        }));
        await page.evaluate(() => document.activeElement?.blur());
        await pausa(300);
        const fuori = await page.evaluate(() => getComputedStyle(document.querySelector('.zr-shell .zr-top > .zr-top-actions') ?? document.body).visibility);
        scrivi(!dopo.aperta && dopo.nelCampo && fuori !== 'hidden' ? '✅' : '❌', `${id}.6`, 'Esc col fuoco nel pannello chiude la ricerca e porta il fuoco al campo; uscito il fuoco dal campo, la barra in alto torna intera', `aperta: ${dopo.aperta}, fuoco nel campo: ${dopo.nelCampo}, azioni col fuoco nel campo: ${dopo.azioni}, dopo: ${fuori}`);
        if (dopo.aperta) {
            await page.keyboard.press('Shift+Tab');
        }
    }
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await pausa(300);
    // Ripreso il campo, la parola c'è ancora e i risultati con lei: scelto il primo, il campo si svuota e la ricerca resta
    // chiusa (riga 60 delle richieste al design system, rimedio della v3.8.1).
    if (stato === 'risultati') {
        await page.keyboard.press('Control+k');
        await pausa(300);
        const riga = await page.$('.zr-shell .zr-top > .zr-search .zr-search-item');
        if (!riga) {
            scrivi('➖', `${id}.7`, 'scelto un risultato il campo si svuota (riga 60)', 'ripreso il campo, nessuna riga da scegliere');
        } else {
            await riga.click();
            // Il risultato può aprire la sua risorsa con una visita che arriva dopo (03/11/2026: il contatto del CRM, la cui scheda si
            // apre e prende il fuoco quando la riga 8 ha già premuto Ctrl+K): si aspetta l'indirizzo nuovo, al più tre secondi, prima di
            // dire dove siamo. `waitForLoadState` non serve: la pagina è già ferma e risponde subito.
            await page.waitForURL((nuovo) => nuovo.href !== pagina, { timeout: 3000 }).catch(() => undefined);
            await pausa(300);
            const dopo = await page.evaluate(() => ({
                valore: document.querySelector('.zr-shell .zr-top > .zr-search input')?.value,
                aperta: !!document.querySelector('.zr-shell .zr-top > .zr-search.is-open'),
            }));
            // In un modulo vero il risultato apre la sua risorsa, anche in un altro modulo (31/10/2026: un contatto del CRM, con
            // un'altra versione di zr-core): lì il campo vuoto è quello della pagina nuova, e la riga non si giudica. Si torna
            // alla pagina, o tutte le righe dopo proverebbero la cornice dell'altro modulo.
            if (fuoriDallaPagina(page)) {
                scrivi('➖', `${id}.7`, 'scelto un risultato il campo si svuota (riga 60)', `il risultato ha aperto ${page.url()}: la riga si prova sulle pagine di prova`);
                await tornaAllaPagina();
            } else {
                scrivi(dopo.valore === '' && !dopo.aperta ? '✅' : '❌', `${id}.7`, 'scelto un risultato col clic il campo si svuota e la ricerca resta chiusa (riga 60)', `valore «${dopo.valore}», aperta: ${dopo.aperta}`);
            }
        }
    }
    // Il fuoco che esce dal campo verso un altro elemento chiude la ricerca, e la parola resta (righe 7 e 90, rimedio della v3.8.1).
    await page.keyboard.press('Control+k');
    await page.keyboard.type(parola);
    await pausa(800);
    const primaDiUscire = await page.evaluate(() => !!document.querySelector('.zr-shell .zr-top > .zr-search.is-open'));
    await page.keyboard.press('Shift+Tab');
    await pausa(300);
    const uscito = await page.evaluate(() => ({
        aperta: !!document.querySelector('.zr-shell .zr-top > .zr-search.is-open'),
        valore: document.querySelector('.zr-shell .zr-top > .zr-search input')?.value,
        dentro: !!document.activeElement?.closest('.zr-search'),
    }));
    scrivi(primaDiUscire && !uscito.aperta && !uscito.dentro && uscito.valore === parola ? '✅' : '❌', `${id}.8`, 'col fuoco uscito dal campo (Maiusc+Tab) la ricerca si chiude e la parola resta (righe 7 e 90)', `aperta prima: ${primaDiUscire}, dopo: ${uscito.aperta}, fuoco nella ricerca: ${uscito.dentro}, valore «${uscito.valore}»`);
    // A 720 px o meno le azioni della barra stanno nascoste sotto la ricerca aperta (#2627): col Tab dalla ricerca il fuoco deve
    // arrivare a campanella e profilo prima del contenuto (#2805, regressione della v3.4.0, rimedio della v3.10.0).
    if (!largo) {
        await page.keyboard.press('Control+k');
        await page.keyboard.type(parola);
        await pausa(800);
        const passi = [];
        for (let i = 0; i < 6; i++) {
            await page.keyboard.press('Tab');
            await pausa(200);
            const dove = await page.evaluate(() => {
                const a = document.activeElement;
                return a?.closest('.zr-search') ? 'ricerca' : a?.matches('.zr-bell') ? 'campanella' : a?.matches('.zr-avatar-btn') ? 'profilo' : a?.closest('.zr-top-actions') ? 'barra' : a?.closest('main') ? 'contenuto' : a?.tagName.toLowerCase() ?? 'niente';
            });
            passi.push(dove);
            if (dove === 'contenuto') break;
        }
        const fuori = passi.filter((dove) => dove !== 'ricerca');
        const bene = fuori[0] !== 'contenuto' && fuori.indexOf('campanella') > -1 && fuori.indexOf('campanella') < fuori.indexOf('profilo') && (fuori.indexOf('contenuto') === -1 || fuori.indexOf('profilo') < fuori.indexOf('contenuto'));
        scrivi(bene ? '✅' : '❌', `${id}.9`, 'col Tab dalla ricerca aperta il fuoco arriva a campanella e profilo prima del contenuto (#2805)', passi.join(' → '));
        await page.keyboard.press('Escape');
        await pausa(300);
    }
}

async function campanella(page, largo) {
    const id = largo ? 'C' : 'C390';
    if (!(await page.locator('.zr-shell .zr-bell').count())) {
        scrivi('➖', `${id}.1`, 'la campanella', 'non c\'è nella pagina');
        return;
    }
    await page.click('.zr-shell .zr-bell');
    await page.waitForSelector('.zr-notif', { timeout: 5000 }).catch(() => undefined);
    // L'elenco arriva dopo l'apertura.
    for (let attesa = 0; attesa < 25 && (await page.locator('.zr-notif [role=status]').count()); attesa++) {
        await pausa(200);
    }
    const pannello = await page.evaluate(() => ({
        aperto: !!document.querySelector('.zr-notif'),
        fuoco: !!document.activeElement?.closest('.zr-notif'),
        testa: document.querySelector('.zr-notif .zr-pop-head')?.getAttribute('role') ?? null,
        tag: document.querySelector('.zr-notif .zr-pop-head')?.tagName.toLowerCase(),
        ore: [...document.querySelectorAll('.zr-notif .zr-notif-meta')].map((riga) => riga.textContent ?? ''),
    }));
    scrivi(pannello.aperto && pannello.fuoco ? '✅' : '❌', `${id}.1`, 'la campanella apre il pannello e il fuoco entra nel pannello', `aperto: ${pannello.aperto}, fuoco dentro: ${pannello.fuoco}`);
    // Dalla v4.18.0 (lotto 0518, richiesta 124) la testa è un `div` dell'`AppShell`, senza ruolo; prima un `header` con `role="none"`.
    scrivi(pannello.testa === 'none' || (pannello.testa === null && pannello.tag === 'div') ? '✅' : '❌', `${id}.2`, 'la testa del pannello non è un punto di riferimento (#2627)', `<${pannello.tag}> role=${pannello.testa}`);
    if (largo) {
        const lunghe = pannello.ore.filter((ora) => /minut|minute|\bore\b|\bora fa|hour|hora/i.test(ora));
        scrivi(!pannello.ore.length ? '➖' : lunghe.length ? '❌' : '✅', 'C.3', 'l\'ora delle notifiche è corta, «10 min fa», «1 h fa» (#2718)', pannello.ore.length ? pannello.ore.slice(0, 4).join(' | ') : 'nessuna notifica nel pannello');
    }
    await page.screenshot({ path: join(cartella, `campanella-${largo ? 1280 : 390}.png`) });
    await controllaAxe(page, `${id}.4`, `a ${largo ? 1280 : 390} px col pannello delle notifiche aperto`);
    await page.keyboard.press('Escape');
    await pausa(300);
}

async function piu(page) {
    if (!(await page.locator('.zr-shell .zr-create').count())) {
        scrivi('➖', 'P.1', 'il «+» col nome del modulo (#2719)', 'la pagina non ha il «+»: il modulo non dà `create`');
        return;
    }
    await page.click('.zr-shell .zr-create');
    await page.waitForSelector('[role=menu]', { timeout: 3000 }).catch(() => undefined);
    const [pulsante, menu] = await page.evaluate(() => [document.querySelector('.zr-shell .zr-create')?.getAttribute('aria-label'), document.querySelector('[role=menu]')?.getAttribute('aria-label')]);
    const diRipiego = ['Crea', 'Crear', 'Create'].includes(pulsante ?? '');
    scrivi(pulsante && pulsante === menu ? '✅' : '❌', 'P.1', 'il «+» e il suo menu hanno lo stesso nome (#2719)', `«${pulsante}» / «${menu}»${diRipiego ? ': è quello di ripiego, il modulo non dà `createLabel`' : ''}`);
    await page.screenshot({ path: join(cartella, 'piu-1280.png') });
    await page.keyboard.press('Escape');
    await pausa(300);
    // Dopo Esc il fuoco è sul «+»: Invio apre il menu (il fuoco va sulla prima voce), Invio la sceglie, e il fuoco torna al «+»
    // (riga 11 delle richieste al design system, rimedio della v3.8.1).
    await page.keyboard.press('Enter');
    await pausa(300);
    const sullaVoce = await page.evaluate(() => document.activeElement?.getAttribute('role') === 'menuitem');
    await page.keyboard.press('Enter');
    // Una voce può aprire una pagina del modulo (Bookings, 31/10/2026: «Nuova prenotazione per un cliente» passa da una
    // visita di Inertia e apre un dialogo): si aspetta il dialogo per un secondo e mezzo, e senza si misura il ritorno al «+».
    await page.waitForFunction(() => document.activeElement?.closest('dialog[open], [role=dialog][aria-modal=true]'), null, { timeout: 1500 }).catch(() => undefined);
    await pausa(300);
    const dopo = await page.evaluate(() => ({ menu: !!document.querySelector('[role=menu]'), piu: document.activeElement?.matches('.zr-shell .zr-create') ?? false, attivo: document.activeElement?.tagName, nelDialogo: !!document.activeElement?.closest('dialog[open], [role=dialog][aria-modal=true]') }));
    if (dopo.nelDialogo) {
        // La voce ha aperto un dialogo del modulo, che prende il fuoco (31/10/2026, «Nuova prenotazione per un cliente» di
        // Bookings): è giusto così, e il ritorno al «+» alla chiusura lo prova P.3.
        scrivi('➖', 'P.2', 'scelta una voce del menu «+» con Invio, il fuoco torna al «+» (riga 11)', `la voce ha aperto un dialogo, col fuoco dentro${fuoriDallaPagina(page) ? ` (${page.url()})` : ''}: la riga si prova con una voce che non apre niente`);
        await page.keyboard.press('Escape');
        await pausa(300);
    } else {
        scrivi(sullaVoce && !dopo.menu && dopo.piu ? '✅' : '❌', 'P.2', 'scelta una voce del menu «+» con Invio, il fuoco torna al «+» (riga 11)', `voce col fuoco: ${sullaVoce}, menu aperto: ${dopo.menu}, fuoco su ${dopo.piu ? '«+»' : dopo.attivo}`);
    }
}

// L'ultima voce del «+», se apre un dialogo: chiuso con Esc, il fuoco torna al «+» (#2822, Decisione 18962). Il dialogo si
// ricorda chi aveva il fuoco quando si è aperto, e la voce esce col menu. Sulle pagine di prova «UAT Cartella» apre un `<dialog>`
// del browser, come il «Nuova board» di zr-board. È l'ultima prova a 1280 px: se la voce porta altrove, la pagina si riapre.
async function dialogoDalPiu(page) {
    const nome = 'l\'ultima voce del «+» apre un dialogo: chiuso con Esc, il fuoco torna al «+» (#2822)';
    const aperto = () => page.evaluate(() => !!document.querySelector('dialog[open], .zr-scrim:not(.is-inline) > .zr-dialog'));
    if (!(await page.locator('.zr-shell .zr-create').count())) {
        scrivi('➖', 'P.3', nome, 'la pagina non ha il «+»: il modulo non dà `create`');
        return;
    }
    await page.focus('.zr-shell .zr-create');
    await page.keyboard.press('Enter');
    await pausa(300);
    await page.keyboard.press('End');
    await pausa(100);
    await page.keyboard.press('Enter');
    await pausa(500);
    if (!(await aperto())) {
        scrivi('➖', 'P.3', nome, 'l\'ultima voce del «+» non apre un dialogo');
        return;
    }
    await page.screenshot({ path: join(cartella, 'piu-dialogo-1280.png') });
    await page.keyboard.press('Escape');
    await pausa(400);
    const chiuso = !(await aperto());
    const dopo = await page.evaluate(() => ({ piu: document.activeElement?.matches('.zr-shell .zr-create') ?? false, attivo: document.activeElement?.tagName }));
    scrivi(chiuso && dopo.piu ? '✅' : '❌', 'P.3', nome, `dialogo chiuso: ${chiuso}, fuoco su ${dopo.piu ? '«+»' : dopo.attivo}`);
}

// Un `Dialog` aperto col mouse prende il fuoco sul suo primo elemento, e chiuso col mouse dalla sua «×» lo rende al pulsante che
// lo ha aperto (#2871; dal lotto 0522, richiesta 4, lo fa il `Dialog` del design system, e il rimedio della v3.14.2 è tolto). Il
// `Dialog` è quello vero della pagina di prova del layout con `?dialogo=1` (`DialogoDelDesignSystem`): un dialogo finto, senza
// React, il fuoco non lo prende più da nessuno. Nel corpo un campo nascosto e un pulsante spento, che il fuoco non prende.
// Una pagina senza quel pulsante dà ➖.
async function dialogoColMouse(page) {
    const nome = 'un `Dialog` aperto col mouse prende il fuoco sul primo elemento che lo prende; chiuso con la «×», il fuoco torna al pulsante che lo ha aperto (#2871)';
    const dialogo = '.zr-scrim:not(.is-inline) > .zr-dialog';
    if (!(await page.$('[data-uat="apre-ds"]'))) {
        scrivi('➖', 'G.1', nome, 'la pagina non ha un `Dialog` del design system da aprire (la pagina di prova del layout con `?dialogo=1`)');
        return;
    }
    await page.click('[data-uat="apre-ds"]');
    await pausa(400);
    const dentro = await page.evaluate((sel) => [!!document.activeElement?.closest(sel), document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName], dialogo);
    await page.screenshot({ path: join(cartella, 'dialogo-col-mouse-1280.png') });
    await page.click(`${dialogo} .zr-dialog-head button`);
    await pausa(400);
    const dopo = await page.evaluate((sel) => [!document.querySelector(sel), document.activeElement?.matches('[data-uat="apre-ds"]') ?? false, document.activeElement?.tagName], dialogo);
    scrivi(dentro[0] && dopo[0] && dopo[1] ? '✅' : '❌', 'G.1', nome, `fuoco nel dialogo: ${dentro[0]} («${dentro[1]}»); dialogo chiuso: ${dopo[0]}, fuoco su ${dopo[1] ? 'il pulsante che lo ha aperto' : dopo[2]}`);
}

// Richiesta 363 (dalla `v5.6.0`, rimedio nel pezzo dei rimedi): il `Dialog` aperto è descritto dalla sua `description`
// (`aria-describedby`), e finché è aperto il resto della pagina è `inert` (il pulsante che lo ha aperto, la barra laterale);
// chiuso con la «×», nessun elemento resta inerte che prima non lo era, e il fuoco torna al pulsante. Gli stessi dialoghi
// veri di G.1; senza, ➖.
async function dialogoDescrittoESfondoInerte(page) {
    const nome = 'il `Dialog` aperto è descritto dalla sua `description` e il resto della pagina è `inert`; chiuso, la pagina torna com\'era e il fuoco al pulsante (richiesta 363)';
    if (!(await page.$('[data-uat="apre-ds"]'))) {
        scrivi('➖', 'G.3', nome, 'la pagina non ha un `Dialog` del design system da aprire (la pagina di prova del layout con `?dialogo=1`)');
        return;
    }
    const inerti = () => page.evaluate(() => [...document.querySelectorAll('[inert]')].map((elemento) => elemento.tagName + '.' + elemento.className).sort().join(' '));
    const prima = await inerti();
    await page.click('[data-uat="apre-ds"]');
    await pausa(400);
    const aperto = await page.evaluate(() => {
        const dialogo = document.querySelector('.zr-scrim:not(.is-inline) > .zr-dialog');
        const descritto = document.getElementById(dialogo?.getAttribute('aria-describedby') ?? '')?.textContent ?? '';

        return [descritto, !!document.querySelector('[data-uat="apre-ds"]')?.closest('[inert]'), !!document.querySelector('.zr-shell .zr-nav')?.closest('[inert]'), !!dialogo?.closest('[inert]')];
    });
    await page.click('.zr-scrim:not(.is-inline) > .zr-dialog .zr-dialog-head button');
    await pausa(400);
    const dopo = await inerti();
    const alPulsante = await page.evaluate(() => document.activeElement?.matches('[data-uat="apre-ds"]') ?? false);
    const bene = aperto[0] === 'UAT descrizione' && aperto[1] && aperto[2] && !aperto[3] && dopo === prima && alPulsante;
    scrivi(bene ? '✅' : '❌', 'G.3', nome, `descrizione letta: «${aperto[0]}»; pulsante dietro inerte: ${aperto[1]}, barra laterale inerte: ${aperto[2]}, dialogo inerte: ${aperto[3]}; dopo la chiusura gli inerti di prima: ${dopo === prima} («${dopo}»); fuoco al pulsante: ${alPulsante}`);
}

// Un «Attendi» — un `Dialog` senza niente che prenda il fuoco — aperto dal «Salva» di un dialogo che subito dopo si chiude: il
// fuoco va sull'«Attendi», che lo prende su di sé, e non torna al pulsante dietro il velo, dove Invio lo premerebbe (v3.14.3,
// Decisione 19428; dal lotto 0522 lo fa il `Dialog`). Gli stessi dialoghi veri di G.1; senza, ➖.
async function attendiDaUnDialogo(page) {
    const nome = 'un «Attendi» senza elementi aperto da un dialogo che si chiude prende il fuoco su di sé; il fuoco non torna al pulsante dietro il velo (v3.14.3)';
    if (!(await page.$('[data-uat="apre-ds"]'))) {
        scrivi('➖', 'G.2', nome, 'la pagina non ha un `Dialog` del design system da aprire (la pagina di prova del layout con `?dialogo=1`)');
        return;
    }
    await page.click('[data-uat="apre-ds"]');
    await pausa(400);
    await page.click('[data-uat="salva-ds"]');
    await pausa(400);
    const dove = await page.evaluate(() => {
        const aperti = [...document.querySelectorAll('.zr-scrim:not(.is-inline) > .zr-dialog')];
        const attivo = document.activeElement;

        return [aperti.length, !!attivo && aperti.includes(attivo) && !attivo.querySelector('button, a[href], input, select, textarea'), attivo?.matches('[data-uat="apre-ds"]') ?? false, attivo?.tagName];
    });
    await page.screenshot({ path: join(cartella, 'attendi-1280.png') });
    await pausa(2200);
    scrivi(dove[0] === 1 && dove[1] && !dove[2] ? '✅' : '❌', 'G.2', nome, `dialoghi aperti: ${dove[0]}; fuoco ${dove[1] ? 'sull\'«Attendi»' : `su «${dove[3]}»`}`);
}

// Il selettore dei workspace e il pulsante del profilo prendono il nome dal testo che si vede (axe `label-content-name-mismatch`,
// righe 240 e 241, rimedio della v4.26.1 nel pezzo dei rimedi): nessun `aria-label`, e l'azione nella descrizione.
async function nomiDaiTesti(page) {
    const visti = await page.evaluate(() => ['.zr-ws-switch', '.zr-avatar-btn'].flatMap((qui) => {
        const pulsante = document.querySelector(`.zr-shell ${qui}`);
        // Il nome dal contenuto: i testi che non sono nascosti (nel selettore l'azienda col nome del workspace lo è), o l'immagine delle iniziali.
        const testi = [...pulsante?.querySelectorAll('.zr-ws-text > span:not([aria-hidden="true"]), .zr-avatar[aria-label]') ?? []].map((pezzo) => pezzo.getAttribute('aria-label') ?? pezzo.textContent?.trim()).filter(Boolean);
        const righe = [...pulsante?.querySelectorAll('.zr-ws-text > span') ?? []];
        const doppio = righe.length === 2 && righe[0].textContent === righe[1].textContent;
        return pulsante ? [[qui, pulsante.getAttribute('aria-label'), pulsante.getAttribute('aria-description'), testi.join(' '), righe.length === 0 || righe[0].getAttribute('aria-hidden') === String(doppio)]] : [];
    }));
    scrivi(visti.length > 0 && visti.every(([, nome, descrizione, contenuto, nascosta]) => nome === null && !!descrizione && !!contenuto && nascosta) ? '✅' : '❌', 'NM.1', 'il selettore dei workspace e il pulsante del profilo prendono il nome dal testo che si vede, con l\'azione nella descrizione (righe 240 e 241)', visti.map(([qui, nome, descrizione, contenuto, nascosta]) => `${qui}: aria-label «${nome}», descrizione «${descrizione}», nome dal contenuto «${contenuto}», azienda doppia nascosta: ${nascosta}`).join('; '));
}

// Nel selettore dei workspace aperto Home e Fine vanno alla prima e all'ultima voce, e il Tab che esce lo chiude (riga 48, rimedio
// della v3.8.1 nel pezzo della tastiera).
async function selettore(page) {
    if (!(await page.locator('.zr-shell .zr-ws-switch').count())) {
        scrivi('➖', 'S.1', 'Home e Fine nel selettore dei workspace (riga 48)', 'la pagina non ha il selettore: una sola azienda e un solo workspace');
        return;
    }
    await page.focus('.zr-shell .zr-ws-switch');
    await page.keyboard.press('Enter');
    await pausa(300);
    const dove = () => page.evaluate(() => {
        const voci = [...document.querySelectorAll('.zr-shell .zr-ws-menu .zr-ws-item')];
        return { qui: voci.indexOf(document.activeElement), ultima: voci.length - 1, aperto: !!document.querySelector('.zr-shell .zr-ws.is-open'), nelSelettore: !!document.activeElement?.closest('.zr-ws') };
    });
    await page.keyboard.press('End');
    await pausa(200);
    const fine = await dove();
    await page.keyboard.press('Home');
    await pausa(200);
    const inizio = await dove();
    if (fine.ultima < 1) {
        // Una voce sola (31/10/2026, il workspace della UAT di Bookings): Home e Fine vanno tutti e due lì, e non dicono niente.
        scrivi('➖', 'S.1', 'Home e Fine nel selettore dei workspace (riga 48)', `il selettore ha ${fine.ultima + 1} voce: servono almeno due workspace`);
    } else {
        scrivi(fine.qui === fine.ultima && inizio.qui === 0 && inizio.aperto ? '✅' : '❌', 'S.1', 'nel selettore dei workspace Fine va all\'ultima voce e Home alla prima (riga 48)', `Fine: voce ${fine.qui} di 0-${fine.ultima}, Home: voce ${inizio.qui}, aperto: ${inizio.aperto}`);
    }
    await page.keyboard.press('End');
    await page.keyboard.press('Tab');
    await pausa(300);
    const fuori = await dove();
    scrivi(!fuori.aperto && !fuori.nelSelettore ? '✅' : '❌', 'S.2', 'col Tab dall\'ultima voce il fuoco esce e il selettore si chiude (riga 48)', `aperto: ${fuori.aperto}, fuoco nel selettore: ${fuori.nelSelettore}`);
}

async function percorso(page) {
    const voce = await page.evaluate(() => {
        const collegamento = [...document.querySelectorAll('.zr-shell > main > .zr-crumbbar a[href]')].find((uno) => uno.origin === location.origin && uno.getAttribute('href') !== '#' && uno.checkVisibility());
        return collegamento ? collegamento.href : null;
    });
    if (!voce) {
        scrivi('➖', 'B.1', 'un clic sul percorso non ricarica la pagina (#2722)', 'la pagina non ha una voce del percorso con un indirizzo di questa origine');
        return;
    }
    await page.evaluate(() => {
        window.__uatSegno = 1;
    });
    await page.click(`.zr-shell > main > .zr-crumbbar a[href="${new URL(voce).pathname + new URL(voce).search + new URL(voce).hash}"]:visible, .zr-shell > main > .zr-crumbbar a[href="${voce}"]:visible`);
    await page.waitForURL(voce, { timeout: 8000 }).catch(() => undefined);
    await pausa(500);
    const dopo = await page.evaluate(() => [location.href, window.__uatSegno === 1]);
    scrivi(dopo[0] === voce && dopo[1] ? '✅' : '❌', 'B.1', 'un clic sul percorso apre la pagina senza ricaricarla, da `naviga` (#2722)', `${voce} → ${dopo[0]}, ${dopo[1] ? 'senza ricarica' : 'pagina ricaricata (il layout dà `naviga`?)'}`);
}

/**
 * Il pannello delle notifiche aperto è vuoto: niente da raggiungere col Tab oltre alle linguette, né righe né «Vedi tutte» (lo
 * staff, a cui non arrivano notifiche, o una persona senza notifiche: voce #2986). Solo allora N.2 e D.2 si provano in un altro
 * modo; un pannello con notifiche che ha perso le righe o il piede resta ❌ (revisione dello sprint 100, R1-R2).
 */
const pannelloVuoto = (page) => page.evaluate(() => {
    const pannello = document.querySelector('.zr-top-actions > .zr-pop');
    return !!pannello && ![...pannello.querySelectorAll('button, a[href], [tabindex]')].some((e) => e.getAttribute('role') !== 'tab' && e.tabIndex >= 0);
});

/**
 * I menu della barra in alto sopra il pannello di dettaglio (riga 102 delle richieste al design system). Se la pagina non ha
 * un `DetailPanel` aperto, ne mette uno finto: un elemento con la classe del design system in fondo al documento, che il CSS
 * del design system mette dove sta il pannello vero (fisso, sotto la barra, a destra, a `--z-dialog`). «Esci» (l'ultima voce
 * del menu del profilo) non si clicca: il browser della UAT è condiviso, e uscire chiuderebbe la sessione di tutti. Si prova
 * con un clic di prova di Playwright (`trial`), che fa tutti i controlli di un clic vero — compreso che il punto non sia
 * coperto — senza premere, e col punto che il browser dà al centro della voce.
 */
async function sopraIlPannello(page) {
    const finto = await page.evaluate(() => {
        if (document.querySelector('.zr-detail:not(.is-inline)')) {
            return false;
        }
        const pannello = document.createElement('aside');
        pannello.className = 'zr-detail';
        pannello.dataset.uat = '';
        // Dove lo mette un modulo: nel contenuto dell'AppShell (in assistenza, sotto la fascia: voce #3723).
        (document.querySelector('.zr-shell .zr-main') ?? document.body).append(pannello);
        return true;
    });
    const pannello = await page.evaluate(() => {
        const stile = getComputedStyle(document.querySelector('.zr-detail'));
        return `${stile.position}, z-index ${stile.zIndex}, top ${stile.top}`;
    });
    const coperto = async (menu, voce) => {
        const punto = await page.evaluate(([menu, voce]) => {
            const dentro = [...document.querySelectorAll(voce)].pop();
            const r = dentro?.getBoundingClientRect();
            const sotto = r ? document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) : null;
            return sotto ? (document.querySelector(menu)?.contains(sotto) ? 'il menu' : sotto.closest('.zr-detail') ? 'il pannello' : sotto.className) : 'niente';
        }, [menu, voce]);
        const prova = await page.locator(voce).last().click({ trial: true, timeout: 3000 }).then(() => 'clic di prova riuscito', (errore) => `clic di prova fallito: ${String(errore.message).split('\n')[0]}`);
        return [punto === 'il menu' && prova === 'clic di prova riuscito', `al centro c'è ${punto}; ${prova}`];
    };

    await page.click('.zr-shell .zr-avatar-btn');
    await page.waitForSelector('.zr-top-actions > .zr-profile-menu', { timeout: 3000 }).catch(() => undefined);
    const [esci, comeEsci] = await coperto('.zr-top-actions > .zr-profile-menu', '.zr-top-actions > .zr-profile-menu [role=menuitem]');
    scrivi(esci ? '✅' : '❌', 'D.1', '«Esci» si clicca col pannello di dettaglio aperto (riga 102)', `${finto ? 'pannello finto' : 'pannello della pagina'} (${pannello}); ${comeEsci}`);
    await page.screenshot({ path: join(cartella, 'pannello-profilo-1280.png') });
    await page.keyboard.press('Escape');
    await pausa(300);

    await page.click('.zr-shell .zr-bell');
    await page.waitForSelector('.zr-top-actions > .zr-pop', { timeout: 5000 }).catch(() => undefined);
    await pausa(500);
    // Un pannello senza «Vedi tutte» (lo staff, a cui non arrivano notifiche: voce #2986) si prova con la sua ultima linguetta.
    // Così anche quello del cliente, dalla v4.23.0 con le notifiche da cliente (voce 3398): ha le righe, ma una pagina delle
    // notifiche del cliente non c'è, e il piede nemmeno.
    const piede = !colCliente && !(await pannelloVuoto(page));
    const [notifiche, comeNotifiche] = await coperto('.zr-top-actions > .zr-pop', piede ? '.zr-top-actions > .zr-pop .zr-pop-foot button' : '.zr-top-actions > .zr-pop [role=tab]');
    scrivi(notifiche ? '✅' : '❌', 'D.2', 'il pannello delle notifiche sta sopra il pannello di dettaglio (riga 102)', `${piede ? '«Vedi tutte»' : 'senza «Vedi tutte», l\'ultima linguetta'}: ${comeNotifiche}`);
    await page.screenshot({ path: join(cartella, 'pannello-notifiche-1280.png') });
    await page.keyboard.press('Escape');
    await pausa(300);
    await page.evaluate(() => document.querySelector('.zr-detail[data-uat]')?.remove());
}

// Esc nella ricerca e nel cassetto (#2800, #2807; rimedi della v3.10.0): il fuoco non finisce sul documento.
async function escNellaBarra(page, largo) {
    const id = largo ? 'K' : 'K390';
    const leggi = () => page.evaluate(() => ({
        aperta: !!document.querySelector('.zr-shell .zr-top > .zr-search.is-open'),
        espansa: document.querySelector('.zr-shell .zr-top > .zr-search input')?.getAttribute('aria-expanded'),
        cassetto: document.querySelector('.zr-shell .zr-top-menu')?.getAttribute('aria-expanded'),
        valore: document.querySelector('.zr-shell .zr-top > .zr-search input')?.value,
        fuoco: document.activeElement?.matches('.zr-search input') ? 'campo' : document.activeElement?.matches('.zr-top-menu') ? 'menu' : document.activeElement === document.body ? 'documento' : document.activeElement?.tagName.toLowerCase(),
    }));
    const descrivi = (stato) => `ricerca aperta: ${stato.aperta}, aria-expanded: ${stato.espansa}, cassetto: ${stato.cassetto}, fuoco: ${stato.fuoco}, valore «${stato.valore}»`;
    await page.keyboard.press('Control+k');
    await page.keyboard.type(parola);
    await pausa(800);
    await page.keyboard.press('Escape');
    await pausa(300);
    const uno = await leggi();
    scrivi(!uno.aperta && uno.espansa === 'false' && uno.fuoco === 'campo' ? '✅' : '❌', `${id}.1`, 'Esc dal campo chiude la ricerca e il fuoco resta nel campo (#2800)', descrivi(uno));
    await page.keyboard.press('Escape');
    await pausa(300);
    const due = await leggi();
    scrivi(!due.aperta && due.fuoco === 'campo' && due.valore === parola ? '✅' : '❌', `${id}.2`, 'un secondo Esc lascia la parola nel campo, col fuoco (#2800, scelta del README)', descrivi(due));
    await page.evaluate(() => document.activeElement?.blur());
    if (largo) {
        return;
    }
    await page.click('.zr-shell .zr-top-menu');
    await pausa(300);
    await page.evaluate(() => document.querySelector('.zr-shell > .zr-side a[href]')?.focus());
    await page.keyboard.press('Escape');
    await pausa(300);
    const tre = await leggi();
    scrivi(tre.cassetto === 'false' && tre.fuoco === 'menu' ? '✅' : '❌', `${id}.3`, 'cassetto aperto, Esc da una sua voce: chiuso, fuoco su «Apri il menu» (#2807)', descrivi(tre));
    await page.click('.zr-shell .zr-top-menu');
    await pausa(300);
    await page.focus('.zr-shell .zr-top > .zr-search input');
    await pausa(300);
    await page.keyboard.press('Escape');
    await pausa(300);
    const quattro = await leggi();
    scrivi(quattro.cassetto === 'false' && !quattro.aperta && quattro.fuoco === 'campo' ? '✅' : '❌', `${id}.4`, 'cassetto aperto, Esc dal campo della ricerca: chiusi cassetto e ricerca, fuoco nel campo (#2807)', descrivi(quattro));
    await page.evaluate(() => document.activeElement?.blur());
}

// Il menu a cassetto a 390 px (#2806, rimedio della v3.10.0): aperto con la tastiera il fuoco entra, il Tab resta dentro
// (voci e pulsante), chiuso col pulsante il fuoco è su «Apri il menu».
async function cassetto(page) {
    const dove = () => page.evaluate(() => {
        const a = document.activeElement;
        return a?.matches('.zr-top-menu') ? 'pulsante' : a?.closest('.zr-shell > .zr-side') ? 'cassetto' : a?.closest('.zr-search') ? 'ricerca' : a?.closest('main') ? 'contenuto' : a?.tagName.toLowerCase() ?? 'niente';
    });
    const aperto = () => page.evaluate(() => document.querySelector('.zr-shell .zr-top-menu')?.getAttribute('aria-expanded'));
    await page.focus('.zr-shell .zr-top-menu');
    await page.keyboard.press('Enter');
    await pausa(300);
    const entrato = await dove();
    scrivi((await aperto()) === 'true' && entrato === 'cassetto' ? '✅' : '❌', 'K390.5', 'Invio su «Apri il menu»: il cassetto si apre e il fuoco è sulla sua prima voce (#2806)', `fuoco: ${entrato}`);
    // Dalla prima voce, tanti Tab quante sono le fermate del cassetto più uno: il giro passa dal pulsante e rientra.
    const fermate = await page.evaluate(() => [...document.querySelectorAll('.zr-shell > .zr-side :is(a[href], button, input, select, textarea, [tabindex])')]
        .filter((e) => e.tabIndex >= 0 && !e.matches(':disabled') && e.checkVisibility()).length);
    const giro = [];
    for (const tasto of [...Array(fermate + 1).fill('Tab'), 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) {
        await page.keyboard.press(tasto);
        await pausa(100);
        giro.push(await dove());
    }
    scrivi(giro.every((qui) => qui === 'cassetto' || qui === 'pulsante') && giro.includes('pulsante') ? '✅' : '❌', 'K390.6', 'col cassetto aperto Tab e Maiusc+Tab restano fra le voci e il pulsante (#2806)', giro.join(' → '));
    await page.focus('.zr-shell .zr-top-menu');
    await page.keyboard.press('Enter');
    await pausa(300);
    const chiuso = await dove();
    scrivi((await aperto()) === 'false' && chiuso === 'pulsante' ? '✅' : '❌', 'K390.7', 'chiuso il cassetto col pulsante, il fuoco è su «Apri il menu» (#2806)', `aperto: ${await aperto()}, fuoco: ${chiuso}`);
    // Riga 136 (#2826, v3.12.0): col cassetto aperto, Esc in un `<dialog>` del browser o già gestito dalla pagina chiude solo il suo.
    for (const [id, come, prepara] of [
        ['K390.8', 'Esc in un `<dialog>` modale aperto sopra chiude il dialogo e lascia il cassetto aperto', () => {
            const dialogo = document.body.appendChild(document.createElement('dialog'));
            dialogo.className = 'uat-136';
            dialogo.innerHTML = '<button>ok</button>';
            dialogo.showModal();
            dialogo.querySelector('button').focus();
        }],
        ['K390.9', 'Esc che la pagina ha già gestito (`preventDefault`) lascia il cassetto aperto', () => {
            const campo = document.querySelector('.zr-shell > .zr-side').appendChild(document.createElement('input'));
            campo.className = 'uat-136';
            campo.addEventListener('keydown', (tasto) => tasto.preventDefault());
            campo.focus();
        }],
    ]) {
        // Il clic dal DOM: col cassetto aperto la barra laterale sta sopra il pulsante.
        await page.evaluate(() => document.querySelector('.zr-shell .zr-top-menu').click());
        await pausa(300);
        await page.evaluate(prepara);
        await page.keyboard.press('Escape');
        await pausa(300);
        const esito = await page.evaluate(() => ({ cassetto: document.querySelector('.zr-shell .zr-top-menu')?.getAttribute('aria-expanded'), dialogo: !!document.querySelector('dialog[open]') }));
        scrivi(esito.cassetto === 'true' && !esito.dialogo ? '✅' : '❌', id, `${come} (riga 136, #2826)`, `cassetto aperto: ${esito.cassetto}, dialogo aperto: ${esito.dialogo}`);
        await page.evaluate(() => document.querySelectorAll('.uat-136').forEach((e) => e.remove()));
        if (esito.cassetto === 'true') {
            await page.evaluate(() => document.querySelector('.zr-shell .zr-top-menu').click());
            await pausa(300);
        }
    }
    // Riga 111 (#2341, v3.14.0): il cassetto aperto dice di essere una finestra, non modale; chiuso col velo, non più.
    const finestra = () => page.evaluate(() => ['role', 'aria-modal', 'aria-label'].map((nome) => document.querySelector('.zr-shell > .zr-side')?.getAttribute(nome) ?? '-').join(' '));
    await page.evaluate(() => document.querySelector('.zr-shell .zr-top-menu').click());
    await pausa(300);
    const daAperto = await finestra();
    await page.evaluate(() => document.querySelector('.zr-shell .zr-side-scrim')?.click());
    await pausa(300);
    const daChiuso = await finestra();
    scrivi(/^dialog - [^-]/.test(daAperto) && /^- - [^-]/.test(daChiuso) ? '✅' : '❌', 'K390.10', 'il cassetto aperto ha `role="dialog"` col suo nome e senza `aria-modal`; chiuso col velo, nessun ruolo (riga 111, #2341)', `aperto: ${daAperto} · chiuso: ${daChiuso}`);
    // La finestra che si allarga col cassetto aperto: il ruolo sparisce (T1.2 di #2341), e dal lotto 0629 (voce 5203) l'`AppShell`
    // chiude il cassetto, quindi ristretta la barra non torna un dialogo e «Apri il menu» dice chiuso.
    const misura = page.viewportSize();
    await page.evaluate(() => document.querySelector('.zr-shell .zr-top-menu').click());
    await pausa(300);
    await page.setViewportSize({ width: 1280, height: misura.height });
    await pausa(300);
    const allargata = await finestra();
    await page.setViewportSize(misura);
    await pausa(300);
    const ristretta = await finestra();
    const espanso = await page.evaluate(() => document.querySelector('.zr-shell .zr-top-menu')?.getAttribute('aria-expanded'));
    scrivi(/^- /.test(allargata) && /^- /.test(ristretta) && espanso === 'false' ? '✅' : '❌', 'K390.11', 'col cassetto aperto, la finestra allargata a 1280 px toglie il ruolo e chiude il cassetto: ristretta, niente ruolo e «Apri il menu» chiuso (#2341, voce 5203)', `1280: ${allargata} · ${misura.width}: ${ristretta} · aria-expanded ${espanso}`);
    if (await page.evaluate(() => document.querySelector('.zr-shell .zr-top-menu')?.getAttribute('aria-expanded')) === 'true') {
        await page.evaluate(() => document.querySelector('.zr-shell .zr-top-menu').click());
        await pausa(300);
    }
    // Il pannello di dettaglio a tutta pagina copre la barra in alto: Ctrl+K non apre la ricerca sotto di lui (sprint 89, R390.9
    // su una pagina di zr-home). Se la pagina non ne ha uno aperto, ne mette uno finto con un pulsante, come `sopraIlPannello`.
    const finto = await page.evaluate(() => {
        if (document.querySelector('.zr-detail:not(.is-inline)')) {
            return false;
        }
        const pannello = document.createElement('aside');
        pannello.className = 'zr-detail';
        pannello.dataset.uat = '';
        pannello.append(Object.assign(document.createElement('button'), { type: 'button', textContent: 'UAT' }));
        // Dove lo mette un modulo: nel contenuto dell'AppShell (in assistenza, sotto la fascia: voce #3723).
        (document.querySelector('.zr-shell .zr-main') ?? document.body).append(pannello);
        return true;
    });
    await page.evaluate(() => [...document.querySelectorAll('.zr-detail:not(.is-inline) :is(button, a[href], input)')].pop()?.focus());
    const nelPannello = () => page.evaluate(() => [!!document.querySelector('.zr-shell .zr-top > .zr-search.is-open'), !!document.activeElement?.closest('.zr-detail')]);
    const prima = await nelPannello();
    await page.keyboard.press('Control+k');
    await pausa(300);
    const conIlPannello = await nelPannello();
    await page.evaluate(() => document.querySelector('.zr-detail[data-uat]')?.remove());
    await page.evaluate(() => document.activeElement?.blur());
    let senza = [false, false];
    if (finto) {
        await page.keyboard.press('Control+k');
        await pausa(300);
        senza = await nelPannello();
        await page.keyboard.press('Escape');
        await pausa(300);
    }
    // Nella cornice del cliente Ctrl+K non apre la ricerca nemmeno senza pannello (CL.1): conta solo che col pannello il fuoco resti lì.
    scrivi(prima[1] && !conIlPannello[0] && conIlPannello[1] && (!finto || senza[0] || colCliente) ? '✅' : '❌', 'K390.12', 'col pannello di dettaglio a tutta pagina Ctrl+K non apre la ricerca e il fuoco resta nel pannello; senza, la apre (sprint 89)', `${finto ? 'pannello finto' : 'pannello della pagina'}; fuoco nel pannello prima: ${prima[1]}; dopo Ctrl+K ricerca aperta: ${conIlPannello[0]}, fuoco nel pannello: ${conIlPannello[1]}${finto ? `; senza pannello ricerca aperta: ${senza[0]}` : ''}`);
    await page.evaluate(() => document.activeElement?.blur());
}

// Il menu del profilo, il menu «+» e il pannello delle notifiche si chiudono quando il Tab porta il fuoco fuori (#2804,
// rimedio della v3.10.0), come il selettore dei workspace.
async function fuoriDaiMenu(page) {
    for (const [id, nome, pulsante, dentro] of [
        ['T.1', 'il menu del profilo', '.zr-avatar-btn', '.zr-profile-menu'],
        ['T.2', 'il menu «+»', '.zr-create', '.zr-menu'],
        ['T.3', 'il pannello delle notifiche', '.zr-bell', '.zr-notif'],
    ]) {
        if (!(await page.$(`.zr-shell ${pulsante}`))) {
            scrivi('➖', id, `${nome} si chiude quando il Tab esce (#2804)`, 'la pagina non ha il pulsante');
            continue;
        }
        await page.focus(`.zr-shell ${pulsante}`);
        await page.keyboard.press('Enter');
        await pausa(500);
        const aperto = await page.evaluate((sel) => document.querySelector(`.zr-shell ${sel}`)?.getAttribute('aria-expanded'), pulsante);
        // Tanti Tab quante le voci che prendono il fuoco nella zona, più qualcuno: in un modulo vero il pannello delle
        // notifiche ne ha decine (Board, 54).
        const voci = await page.evaluate((zona) => document.querySelectorAll(`.zr-shell ${zona} :is(a[href], button, input, select, textarea, [tabindex]):not([tabindex="-1"]):not(:disabled)`).length, dentro);
        let fuori = false;
        for (let i = 0; i < voci + 10 && !fuori; i++) {
            await page.keyboard.press('Tab');
            await pausa(100);
            fuori = await page.evaluate(([sel, zona]) => !document.activeElement?.closest(zona) && !document.activeElement?.matches(`.zr-shell ${sel}`), [pulsante, dentro]);
        }
        await pausa(200);
        const dopo = await page.evaluate((sel) => [document.querySelector(`.zr-shell ${sel}`)?.getAttribute('aria-expanded'), document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent?.trim().slice(0, 30)], pulsante);
        scrivi(aperto === 'true' && fuori && dopo[0] === 'false' ? '✅' : '❌', id, `${nome}, aperto con Invio, si chiude quando il Tab porta il fuoco fuori (#2804)`, `aperto: ${aperto}, uscito: ${fuori}, dopo: aria-expanded ${dopo[0]}, fuoco su «${dopo[1]}»`);
        await page.evaluate(() => document.activeElement?.blur());
        await page.keyboard.press('Escape');
        await pausa(200);
    }
}

async function inizioEFineNeiMenu(page) {
    for (const [id, nome, pulsante, menu] of [
        ['M.1', 'menu del profilo', '.zr-avatar-btn', '.zr-profile-menu'],
        ['M.2', 'menu «+»', '.zr-create', '.zr-side .zr-menu'],
    ]) {
        if (!(await page.$(`.zr-shell ${pulsante}`))) {
            scrivi('➖', id, `nel ${nome} Fine e Home vanno all'ultima e alla prima voce (#2802)`, 'la pagina non ha il pulsante');
            continue;
        }
        await page.focus(`.zr-shell ${pulsante}`);
        await page.keyboard.press('Enter');
        await pausa(500);
        const dove = () => page.evaluate((sel) => {
            const voci = [...document.querySelectorAll(`.zr-shell ${sel} [role="menuitem"]:not(:disabled)`)];
            return `${voci.indexOf(document.activeElement)} di 0-${voci.length - 1}`;
        }, menu);
        await page.keyboard.press('ArrowDown');
        await pausa(100);
        const giu = await dove();
        await page.keyboard.press('End');
        await pausa(100);
        const fine = await dove();
        await page.keyboard.press('Home');
        await pausa(100);
        const inizio = await dove();
        // Con due voci la freccia giù porta già all'ultima: Fine si prova di nuovo dopo Home.
        await page.keyboard.press('End');
        await pausa(100);
        const ancoraFine = await dove();
        const ultima = fine.split('-').at(-1);
        if (Number(ultima) < 1) {
            scrivi('➖', id, `nel ${nome} Fine e Home vanno all'ultima e alla prima voce (#2802)`, `il menu ha una voce sola (${fine})`);
        } else {
            scrivi(fine === `${ultima} di 0-${ultima}` && inizio.startsWith('0 di') && ancoraFine === fine ? '✅' : '❌', id, `nel ${nome}, aperto con Invio, Fine va all'ultima voce e Home alla prima (#2802)`, `freccia giù: voce ${giu}, Fine: voce ${fine}, Home: voce ${inizio}, Fine: voce ${ancoraFine}`);
        }
        await page.keyboard.press('Escape');
        await pausa(200);
    }
}

async function linguetteDelleNotifiche(page) {
    if (!(await page.$('.zr-shell .zr-bell'))) {
        scrivi('➖', 'N.1', 'le linguette del pannello delle notifiche con le frecce (#2803)', 'la pagina non ha la campanella');
        return;
    }
    await page.focus('.zr-shell .zr-bell');
    await page.keyboard.press('Enter');
    await pausa(500);
    /** Su quale linguetta sta il fuoco e quale è scelta: «-» se il fuoco non è su una linguetta. */
    const dove = () => page.evaluate(() => {
        const linguette = [...document.querySelectorAll('.zr-shell .zr-notif-tabs [role="tab"]')];
        return `fuoco ${linguette.indexOf(document.activeElement)}, scelta ${linguette.findIndex((linguetta) => linguetta.getAttribute('aria-selected') === 'true')}`;
    });
    const passi = [await dove()];
    for (const tasto of ['ArrowRight', 'ArrowLeft', 'End', 'Home']) {
        await page.keyboard.press(tasto);
        await pausa(150);
        passi.push(await dove());
    }
    const attesi = ['fuoco 0, scelta 0', 'fuoco 1, scelta 1', 'fuoco 0, scelta 0', 'fuoco 1, scelta 1', 'fuoco 0, scelta 0'];
    scrivi(passi.join() === attesi.join() ? '✅' : '❌', 'N.1', 'nel pannello delle notifiche, aperto con Invio, le frecce, Home e Fine passano fra «Per me» e «Tutte» e le scelgono (#2803)', passi.join(' → '));

    // Col fuoco sulla linguetta scelta, Tab va oltre le linguette e Maiusc+Tab torna a lei; scelta «Tutte», Maiusc+Tab non si ferma su «Per me».
    const linguetta = () => page.evaluate(() => document.activeElement?.getAttribute('role') === 'tab' ? document.activeElement.textContent : '-');
    const vuoto = await pannelloVuoto(page);
    await page.keyboard.press('Tab');
    await pausa(150);
    const avanti = await linguetta();
    if (vuoto && !(await page.$('.zr-top-actions > .zr-pop'))) {
        // Dopo le linguette il pannello non ha niente da raggiungere (lo staff, a cui non arrivano notifiche: voce #2986): il Tab esce
        // e il pannello si chiude (#2804), e il ritorno con Maiusc+Tab non si chiede. Si riapre, si sceglie «Tutte» e si prova da lì.
        await page.focus('.zr-shell .zr-bell');
        await page.keyboard.press('Enter');
        await pausa(500);
        await page.keyboard.press('ArrowRight');
        await pausa(150);
        await page.keyboard.press('Shift+Tab');
        await pausa(150);
        const primaDiTutte = await linguetta();
        scrivi(avanti === '-' && primaDiTutte === '-' ? '✅' : '❌', 'N.2', 'nel giro del Tab c\'è solo la linguetta scelta (#2803)', `Tab da «Per me»: ${avanti}, e il pannello si chiude (dopo le linguette non c'è niente); scelta «Tutte», Maiusc+Tab: ${primaDiTutte}`);
        await page.evaluate(() => document.activeElement?.blur());
        await page.keyboard.press('Escape');
        await pausa(200);
        return;
    }
    await page.keyboard.press('Shift+Tab');
    await pausa(150);
    const indietro = await linguetta();
    await page.keyboard.press('ArrowRight');
    await pausa(150);
    await page.keyboard.press('Shift+Tab');
    await pausa(150);
    const primaDiTutte = await linguetta();
    scrivi(avanti === '-' && indietro !== '-' && primaDiTutte === '-' ? '✅' : '❌', 'N.2', 'nel giro del Tab c\'è solo la linguetta scelta (#2803)', `Tab da «Per me»: ${avanti}; Maiusc+Tab: ${indietro}; scelta «Tutte», Maiusc+Tab: ${primaDiTutte}`);
    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.press('Escape');
    await pausa(200);
}

async function quantiRisultati(page) {
    const campo = '.zr-shell .zr-top > .zr-search input';
    if (!(await page.$(campo))) {
        scrivi('➖', 'Q.1', 'la zona di stato dice quanti risultati (#2801)', 'la pagina non ha il campo della ricerca');
        return;
    }
    await page.click(campo);
    await page.fill(campo, parola);
    let stato = '';
    for (let i = 0; i < 50 && !['risultati', 'vuoto', 'errore'].includes(stato); i++) {
        await pausa(100);
        stato = await page.evaluate(`(${statoDellaRicerca})()`);
    }
    await pausa(200);
    const letto = await page.evaluate(() => ({
        righe: document.querySelectorAll('.zr-shell .zr-search-panel [role=option]').length,
        // Dalla v4.18.0 (lotto 0518) la zona è dell'`AppShell`, dentro la ricerca; prima un `p` della cornice in fondo al `body`.
        zone: [...document.querySelectorAll('body > p[role=status], .zr-shell .zr-search > [role=status]')].map((zona) => zona.textContent).filter(Boolean),
    }));
    const ok = stato !== 'errore' && letto.zone.length === 1 && /\d/.test(letto.zone[0] ?? '') && letto.zone[0].includes(String(letto.righe));
    scrivi(stato === 'errore' ? '➖' : ok ? '✅' : '❌', 'Q.1', 'a ricerca finita la zona di stato dice quanti risultati ci sono, nella lingua della cornice (#2801)', `«${parola}»: ${stato}, ${letto.righe} righe, zona: ${letto.zone.map((zona) => `«${zona}»`).join(', ') || 'nessuna'}`);
    await page.keyboard.press('Escape');
    await page.fill(campo, '');
    await page.evaluate(() => document.activeElement?.blur());
    await pausa(200);
}

async function attivaInVista(page) {
    const campo = '.zr-shell .zr-top > .zr-search input';
    if (!(await page.$(campo))) {
        scrivi('➖', 'V.1', 'l\'opzione attiva scorre in vista (#2799)', 'la pagina non ha il campo della ricerca');
        return;
    }
    await page.click(campo);
    await page.fill(campo, parola);
    let stato = '';
    for (let i = 0; i < 50 && !['risultati', 'vuoto', 'errore'].includes(stato); i++) {
        await pausa(100);
        stato = await page.evaluate(`(${statoDellaRicerca})()`);
    }
    await pausa(200);
    /** Quante opzioni, quale è attiva, se il pannello scorre e se l'attiva sta tutta dentro ciò che del pannello si vede. */
    const dove = () => page.evaluate(() => {
        const opzioni = [...document.querySelectorAll('.zr-shell .zr-search-panel [role=option]')];
        const attiva = document.querySelector('.zr-shell .zr-search-panel [role=option][aria-selected=true]');
        let pannello = attiva?.parentElement;
        while (pannello && pannello.scrollHeight <= pannello.clientHeight && !pannello.matches('.zr-search')) pannello = pannello.parentElement;
        const a = attiva?.getBoundingClientRect();
        const p = pannello?.getBoundingClientRect();
        return { n: opzioni.length, i: opzioni.indexOf(attiva), scorre: !!pannello && !pannello.matches('.zr-search'), dentro: !!a && !!p && a.top >= p.top - 1 && a.bottom <= p.bottom + 1 };
    });
    const prima = await dove();
    if (stato !== 'risultati' || !prima.scorre) {
        scrivi('➖', 'V.1', 'l\'opzione attiva scorre in vista (#2799)', `«${parola}»: ${stato}, ${prima.n} opzioni, il pannello ${prima.scorre ? '' : 'non '}scorre: rilanciare con una parola che dia più risultati`);
    } else {
        for (let i = 1; i < prima.n; i++) {
            await page.keyboard.press('ArrowDown');
            await pausa(60);
        }
        await pausa(200);
        const giu = await dove();
        scrivi(giu.i === prima.n - 1 && giu.dentro ? '✅' : '❌', 'V.1', `dopo ${prima.n - 1} frecce giù l'opzione attiva, l'ultima, è nella parte visibile del pannello (#2799)`, `attiva ${giu.i} di ${prima.n}, in vista: ${giu.dentro}`);
        for (let i = 1; i < prima.n; i++) {
            await page.keyboard.press('ArrowUp');
            await pausa(60);
        }
        await pausa(200);
        const su = await dove();
        scrivi(su.i === 0 && su.dentro ? '✅' : '❌', 'V.2', 'con le frecce su fino in cima la prima opzione è di nuovo in vista (#2799)', `attiva ${su.i} di ${prima.n}, in vista: ${su.dentro}`);
    }
    await page.keyboard.press('Escape');
    await page.fill(campo, '');
    await page.evaluate(() => document.activeElement?.blur());
    await pausa(200);
}

// R.F (dalla `v3.15.0`, #2945): i due font del design system arrivano dal pacchetto, dall'origine della pagina, e nessuna richiesta
// va a Google Fonts in tutta la UAT. `document.fonts.load` dà le `@font-face` caricate per quella famiglia e quel peso: una
// famiglia senza `@font-face` darebbe un elenco vuoto, non un errore (e `document.fonts.check` direbbe sì anche lì).
async function fontDelPacchetto(page, diGoogle) {
    const font = await page.evaluate(async () => {
        const caricate = async (descrizione) => (await document.fonts.load(descrizione)).filter((faccia) => faccia.status === 'loaded').length;
        const woff2 = performance.getEntriesByType('resource').map((voce) => new URL(voce.name)).filter((url) => url.pathname.endsWith('.woff2'));
        return {
            bricolage: await caricate('600 16px "Bricolage Grotesque"'),
            instrument: await caricate('400 16px "Instrument Sans"'),
            dallOrigine: woff2.filter((url) => url.origin === location.origin).length,
            altrove: woff2.filter((url) => url.origin !== location.origin).map((url) => url.origin),
            // Un `preconnect` o un `dns-prefetch` non fa una richiesta che Playwright veda, ma apre la connessione: si cerca nel DOM.
            collegamenti: [...document.querySelectorAll('link[href]')].map((link) => `${link.rel} ${link.href}`).filter((voce) => /fonts\.(googleapis|gstatic)\.com/.test(voce)),
        };
    });
    const bene = font.bricolage > 0 && font.instrument > 0 && font.dallOrigine > 0 && font.altrove.length === 0 && diGoogle.length === 0 && font.collegamenti.length === 0;
    scrivi(bene ? '✅' : '❌', 'R.F', 'i font dal pacchetto: Bricolage Grotesque e Instrument Sans caricati dall\'origine della pagina, nessuna richiesta né collegamento a Google Fonts (#2945)', `Bricolage ${font.bricolage}, Instrument ${font.instrument}, woff2 dall'origine ${font.dallOrigine}${font.altrove.length ? `, altrove ${[...new Set(font.altrove)].join(' ')}` : ''}${diGoogle.length ? `; a Google: ${[...new Set(diGoogle)].slice(0, 3).join(' ')}` : ''}${font.collegamenti.length ? `; nel <head>: ${font.collegamenti.slice(0, 3).join(' | ')}` : ''}`);
}

// R.L (dalla `v4.4.0`, #3015): nel JS d'ingresso c'è solo l'italiano, e le altre lingue la cornice le chiede con `fetch`. Dalla
// prima riga del documento si tiene ogni testo che la cornice mette a schermo, e le richieste dei file delle lingue
// (`assets/<codice>-<impronta>.json`). R.L.1 la cornice è nella lingua della pagina in ogni testo dall'apertura (in italiano già
// al primo disegno, senza richieste di lingue), e dice quanto ha atteso; R.L.2 i precarichi della riga del Blade: quello della
// lingua della pagina, o dell'inglese per una lingua che zr-core non ha (fino alla `v4.30.0` anche l'inglese accanto all'altra
// lingua), nessuno in italiano, e ognuno preso dalla richiesta della cornice (senza il «preloaded but not used» di Chromium);
// R.L.3 con le lingue che non arrivano la cornice si disegna in italiano; R.L.4 (dalla `v4.31.0`, #3530) i file delle lingue
// chiesti dall'apertura sono della sola lingua della pagina: in spagnolo mai l'inglese. I testi «di una lingua sola»
// sono quelli lunghi, con uno spazio, che le altre due lingue non hanno: dai file del repo accanto allo script (con `--staff`
// anche quelli dello staff, che la sua cornice ha nel JS d'ingresso in tutte e tre le lingue, e con `--cliente` quelli del cliente).
const UN_FILE_DI_LINGUA = /\/(en|es)-[\w-]{8,}\.json(?:\?|$)/;
function testiDiUnaLinguaSola() {
    try {
        const di = (percorso) => Object.values(JSON.parse(readFileSync(fileURLToPath(new URL(`../resources/lingue/${percorso}.json`, import.meta.url)), 'utf8')));
        const lingue = Object.fromEntries(['it', 'en', 'es'].map((codice) => [codice, [...di(codice), ...(conLoStaff ? di(`staff/${codice}`) : []), ...(colCliente ? di(`cliente/${codice}`) : [])]]));
        return Object.fromEntries(Object.entries(lingue).map(([codice, testi]) => [codice, testi.filter((testo) => typeof testo === 'string' && testo.length > 10 && testo.includes(' ') && Object.entries(lingue).every(([altra, suoi]) => altra === codice || !suoi.includes(testo)))]));
    } catch {
        return null;
    }
}

/** Prima di aprire la pagina: il registro dei testi della cornice dalla prima riga del documento, per 10 secondi. */
async function registraLaLingua(page) {
    const richieste = [];
    const avvisi = [];
    page.on('request', (richiesta) => UN_FILE_DI_LINGUA.test(richiesta.url()) && richieste.push({ url: richiesta.url(), il: Date.now() }));
    page.on('console', (messaggio) => /preloaded using link preload but not used/.test(messaggio.text()) && avvisi.push(messaggio.text().slice(0, 200)));
    await page.addInitScript(() => {
        const registro = { testi: [], primo: null };
        window.__uatLingua = registro;
        const guarda = () => {
            const testo = document.querySelector('.zr-shell')?.textContent?.trim() ?? '';
            if (testo === '') return;
            registro.primo ??= Math.round(performance.now());
            if (registro.testi.at(-1) !== testo) registro.testi.push(testo);
        };
        const osservatore = new MutationObserver(guarda);
        osservatore.observe(document, { subtree: true, childList: true, characterData: true });
        setTimeout(() => osservatore.disconnect(), 10000);
    });
    return { richieste, avvisi, aperta: Date.now() };
}

async function laLingua(page, registrata) {
    const soli = testiDiUnaLinguaSola();
    const lingua = await page.evaluate(() => document.documentElement.lang);
    const codice = (lingua || 'it').toLowerCase().replace(/_/g, '-');
    const sua = [codice, codice.split('-')[0]].find((scelto) => ['it', 'en', 'es'].includes(scelto)) ?? 'en';
    const { testi, primo } = await page.evaluate(() => window.__uatLingua ?? { testi: [], primo: null });
    const precarichi = await page.evaluate(() => [...document.querySelectorAll('link[rel=preload][as=fetch]')].map((link) => `${link.href}${link.crossOrigin === null ? ' senza crossorigin' : ''}`));
    const dellaPrima = registrata.richieste.filter((richiesta) => richiesta.il < registrata.aperta + (primo ?? 0) + 2000);
    const nomi = (elenco) => [...new Set(elenco.map((uno) => new URL(uno.url ?? uno).pathname.split('/').pop()))].join(' ');
    if (!soli) {
        scrivi('➖', 'R.L.1', 'la cornice nella lingua della pagina dall\'apertura (#3015)', 'i file delle lingue non sono accanto allo script: si lancia dal repo di zr-core al tag');
    } else {
        const altrove = testi.flatMap((testo) => Object.entries(soli).filter(([altra]) => altra !== sua).flatMap(([altra, suoi]) => suoi.filter((uno) => testo.includes(uno)).map((uno) => `${altra}: «${uno}»`)));
        const nellaSua = testi.length > 0 && soli[sua].some((uno) => testi[0].includes(uno));
        const senzaRichieste = sua !== 'it' || dellaPrima.length === 0;
        scrivi(altrove.length === 0 && nellaSua && senzaRichieste ? '✅' : '❌', 'R.L.1', `la cornice in ${lingua || '(nessuna lingua)'} dall'apertura, in ogni testo: ${sua === 'it' ? 'al primo disegno, senza richieste di lingue' : 'dopo l\'attesa della sua lingua'} (#3015)`, `primo testo a ${primo ?? '—'} ms dall'apertura, ${testi.length} stati dei testi; lingue chieste: ${nomi(dellaPrima) || 'nessuna'}${altrove.length ? ` · in un'altra lingua: ${[...new Set(altrove)].slice(0, 3).join(' | ')}` : ''}${nellaSua ? '' : ' · il primo stato non è nella sua lingua'}`);
    }
    const attesi = sua === 'it' ? 0 : 1;
    // Le pagine di prova servite da servi-demo con `?lingua=` hanno i precarichi, salvo con `&precarico=0`: lì mancarli è un difetto.
    const promessi = /[?&]lingua=/.test(page.url()) && !/[?&]precarico=0(?:&|$)/.test(page.url());
    if (sua !== 'it' && precarichi.length === 0 && !promessi) {
        scrivi('➖', 'R.L.2', 'i precarichi della lingua nella testa della pagina (#3015)', 'la pagina non ne ha: manca la riga `Cornice::precaricoDellaLingua()` nel Blade, e la cornice aspetta un giro di rete in più');
    } else {
        const bene = precarichi.length === attesi && precarichi.every((uno) => !uno.endsWith('senza crossorigin') && new URL(uno.split(' ')[0]).pathname.split('/').pop().startsWith(`${sua}-`)) && registrata.avvisi.length === 0;
        scrivi(bene ? '✅' : '❌', 'R.L.2', `i precarichi della lingua nella testa della pagina: ${attesi} in ${lingua || 'italiano'}, ognuno preso dalla cornice (#3015)`, `${precarichi.map((uno) => uno.split('/').pop()).join(' ') || 'nessuno'}${registrata.avvisi.length ? ` · non usati: ${registrata.avvisi.join(' | ')}` : ''}`);
    }
    const altre = registrata.richieste.filter((richiesta) => !new URL(richiesta.url).pathname.split('/').pop().startsWith(`${sua}-`));
    scrivi(altre.length === 0 ? '✅' : '❌', 'R.L.4', `i file delle lingue (testi e frasi) chiesti dall'apertura della pagina sono della sola lingua della pagina: ${sua === 'it' ? 'nessuno' : `${sua}, mai ${sua === 'en' ? 'lo spagnolo' : 'l\'inglese'}`} (#3530)`, nomi(registrata.richieste) || 'nessuno');
}

/** Mentre R.L.3 ferma i file delle lingue: i loro «Failed to load resource» in console sono della prova, non errori (E.1). */
let lingueFermate = false;

/** R.L.3: la pagina riaperta con i file delle lingue fermati: la cornice si disegna in italiano invece di restare vuota. */
async function lingueCheNonArrivano(page, apri) {
    const soli = testiDiUnaLinguaSola();
    const lingua = await page.evaluate(() => document.documentElement.lang);
    if (!soli || /^it(?:[-_]|$)/i.test(lingua || 'it')) {
        scrivi('➖', 'R.L.3', 'con le lingue che non arrivano la cornice in italiano (#3015)', soli ? 'la pagina è in italiano' : 'i file delle lingue non sono accanto allo script');
        return;
    }
    const ferma = (rotta) => rotta.abort();
    await page.route(UN_FILE_DI_LINGUA, ferma);
    lingueFermate = true;
    try {
        await apri(indirizzo);
        await page.waitForSelector('.zr-shell', { timeout: 15000 });
        await pausa(800);
        const testo = await page.evaluate(() => document.querySelector('.zr-shell')?.textContent?.trim() ?? '');
        const italiani = soli.it.filter((uno) => testo.includes(uno)).length;
        // I testi di una lingua che non è l'italiano: dalla v4.5.1 nemmeno quelli dello staff (#3031; revisione dello sprint 108, R1).
        const inglesi = [...soli.en, ...soli.es].filter((uno) => testo.includes(uno));
        scrivi(testo !== '' && inglesi.length === 0 && italiani > 0 ? '✅' : '❌', 'R.L.3', 'con le lingue che non arrivano la cornice si disegna in italiano, non resta vuota (#3015)', `${italiani} testi italiani nella cornice con i file delle lingue fermati${inglesi.length ? ` · in un'altra lingua: ${inglesi.slice(0, 3).join(' | ')}` : ''}`);
    } finally {
        await page.unroute(UN_FILE_DI_LINGUA, ferma);
        await apri(indirizzo);
        await page.waitForSelector('.zr-shell', { timeout: 15000 });
        await pausa(800);
        lingueFermate = false;
    }
}

// R.C (dalla `v4.0.0`, #2946): la CSP che la pagina riceve non ferma niente in tutta la UAT. Chromium scrive ogni blocco in
// console («Loading the stylesheet '…' violates the following Content Security Policy directive: …»). Una pagina senza CSP
// non prova niente: ➖, non ✅.
function cspSenzaBlocchi(csp, blocchi) {
    if (!csp) {
        scrivi('➖', 'R.C', 'la CSP della pagina non ferma niente (#2946)', 'la pagina non ha una CSP: con le pagine di prova, `node scripts/servi-demo.mjs`');
        return;
    }
    scrivi(blocchi.length ? '❌' : '✅', 'R.C', 'la CSP della pagina non ferma niente (#2946)', `${csp}${blocchi.length ? ` · fermati ${blocchi.length}: ${[...new Set(blocchi)].slice(0, 3).join(' | ')}` : ''}`);
}

// S (dalla v3.16.0, #2944): la cornice dello staff. S.1 nella barra solo le voci del modulo, senza selettore e senza menu Moduli;
// S.2 un risultato della ricerca si apre con la `naviga` del modulo; S.3 «Esci» dal menu del profilo chiama il modulo. La pagina di
// prova scrive in `#uat-ultima` ciò che il modulo ha ricevuto.
async function loStaff(page) {
    const barra = await page.evaluate(() => ({
        titoli: [...document.querySelectorAll('.zr-shell .zr-nav .zr-nav-title')].map((titolo) => titolo.textContent),
        selettore: document.querySelector('.zr-shell .zr-ws-switch') !== null,
    }));
    scrivi(!barra.selettore && !barra.titoli.includes('Moduli') && barra.titoli.length > 0 ? '✅' : '❌', 'S.1', 'nella barra solo le voci del modulo: nessun selettore, nessun menu Moduli', barra.titoli.join(', '));
    const ultima = () => page.evaluate(() => document.querySelector('#uat-ultima')?.textContent ?? '');
    await page.click('.zr-shell .zr-top > .zr-search input');
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type(parola, { delay: 60 });
    await pausa(900);
    const primo = page.locator('.zr-shell .zr-search-panel [role="option"]').first();
    if (await primo.count()) {
        await primo.click();
        await pausa(300);
        const scritto = await ultima();
        scrivi(scritto.startsWith('naviga /') ? '✅' : '❌', 'S.2', 'un risultato della ricerca si apre con la naviga del modulo', scritto);
    } else {
        scrivi('❌', 'S.2', 'un risultato della ricerca si apre con la naviga del modulo', `nessun risultato per «${parola}»`);
    }
    await page.click('.zr-shell .zr-avatar-btn');
    await page.locator('.zr-profile-menu [role="menuitem"]').last().click();
    await pausa(300);
    const uscito = await ultima();
    scrivi(uscito === 'esci' ? '✅' : '❌', 'S.3', '«Esci» dal menu del profilo chiama il modulo', uscito);
}

// S.4 (dalla v4.3.0, #2954): con `configurazione={false}` la cornice dello staff non ha «Configurazione», né nella barra né, a 390
// px, nel cassetto aperto. `staff.html` la toglie col parametro `configurazione=0`; il riquadro dello staff in fondo alla barra resta.
async function senzaConfigurazione(page, apri, larghezza) {
    const dove = new URL(indirizzo);
    dove.searchParams.set('configurazione', '0');
    await apri(dove.href);
    await page.waitForSelector('.zr-shell', { timeout: 15000 });
    await pausa(500);
    if (larghezza <= 720) {
        await page.click('.zr-shell .zr-top-menu');
        await pausa(300);
    }
    const barra = await page.evaluate(() => ({
        voci: document.querySelectorAll('.zr-shell .zr-side-foot .zr-nav-item').length,
        riquadro: document.querySelector('.zr-shell .zr-side-foot .zr-plan')?.checkVisibility() ?? false,
        cassetto: document.querySelector('.zr-shell .zr-top-menu')?.getAttribute('aria-expanded') === 'true',
    }));
    await page.screenshot({ path: join(cartella, `senza-configurazione-${larghezza}.png`) });
    const dove390 = larghezza <= 720 ? ' nel cassetto aperto' : ' nella barra';
    scrivi(barra.voci === 0 && barra.riquadro && (larghezza > 720 || barra.cassetto) ? '✅' : '❌', 'S.4', `a ${larghezza} px, con configurazione=0, nessuna «Configurazione»${dove390} (#2954)`, `voci in fondo alla barra: ${barra.voci}, riquadro dello staff: ${barra.riquadro}${larghezza <= 720 ? `, cassetto aperto: ${barra.cassetto}` : ''}`);
}

// S.6 (dalla v4.5.0, #2989): il riquadro in fondo alla barra dello staff dice il ruolo con «· 2FA» e l'ora in cui la sessione finisce
// al più tardi, nel fuso e nella forma della lingua della pagina. `staff.html` li prende dai parametri `ruolo` e `fino` (una data ISO,
// qui fra due ore); a 390 px il riquadro si legge nel cassetto aperto. Una pagina che non capisce i parametri (un modulo vero): ➖.
async function ruoloEFine(page, apri, larghezza) {
    const dove = new URL(indirizzo);
    const fino = new Date(Date.now() + 2 * 3600 * 1000).toISOString();
    dove.searchParams.set('ruolo', 'UAT Superadmin');
    dove.searchParams.set('fino', fino);
    await apri(dove.href);
    await page.waitForSelector('.zr-shell', { timeout: 15000 });
    await pausa(500);
    if (larghezza <= 720) {
        await page.click('.zr-shell .zr-top-menu');
        await pausa(300);
    }
    const riquadro = await page.evaluate((fino) => {
        const qui = document.querySelector('.zr-shell .zr-side-foot .zr-plan');
        return {
            visibile: qui?.checkVisibility() ?? false,
            titolo: qui?.querySelector('strong')?.textContent ?? '',
            testo: qui?.querySelector('span')?.textContent ?? '',
            // La lingua della pagina di prova è nel parametro `lingua` (staff.html non cambia `<html lang>`); altrimenti quella del documento.
            ora: new Intl.DateTimeFormat(new URLSearchParams(location.search).get('lingua') || document.documentElement.lang || 'it', { hour: '2-digit', minute: '2-digit' }).format(new Date(fino)),
            prova: location.pathname.endsWith('/staff.html'),
        };
    }, fino);
    await page.screenshot({ path: join(cartella, `ruolo-e-fine-${larghezza}.png`) });
    const dove390 = larghezza <= 720 ? ' nel cassetto aperto' : ' nella barra';
    // Su staff.html i parametri ci sono sempre: un titolo senza il ruolo lì è il difetto (❌), non una pagina che non li capisce.
    if (!riquadro.prova && !riquadro.titolo.startsWith('UAT Superadmin')) {
        return scrivi('➖', 'S.6', `a ${larghezza} px, il ruolo e la fine della sessione${dove390} (#2989)`, `la pagina non prende ruolo e fino dai parametri: «${riquadro.titolo}»`);
    }
    const bene = riquadro.visibile && riquadro.titolo === 'UAT Superadmin · 2FA' && riquadro.testo.includes(riquadro.ora) && !/undefined|Invalid Date|NaN/.test(riquadro.testo);
    scrivi(bene ? '✅' : '❌', 'S.6', `a ${larghezza} px, il ruolo con «· 2FA» e l'ora della fine della sessione${dove390} (#2989)`, `«${riquadro.titolo}» · «${riquadro.testo}» · ora attesa ${riquadro.ora}`);
}

// S.7 (dalla v4.5.1, #3030): quando la sessione finisce domani il riquadro lo dice. `staff.html` con `fino` domani alle 02:00 nel
// fuso della pagina (calcolato nella pagina, come l'ora attesa: il browser condiviso può avere un altro fuso di questo processo): il
// testo è la frase `planUntilTomorrow` della lingua della pagina, dal file dello staff accanto allo script, con l'ora nella forma
// della lingua. Senza i file accanto allo script, o su una pagina che non prende `fino` dai parametri: ➖; e ➖ se la mezzanotte
// passa fra il calcolo e il disegno (revisione dello sprint 108, R2 e R3).
async function fineDomani(page, apri, larghezza) {
    const riga = `a ${larghezza} px, la fine della sessione domani (#3030)`;
    const frasi = {};
    try {
        for (const codice of ['it', 'es', 'en']) {
            frasi[codice] = JSON.parse(readFileSync(fileURLToPath(new URL(`../resources/lingue/staff/${codice}.json`, import.meta.url)), 'utf8')).planUntilTomorrow;
        }
    } catch {
        return scrivi('➖', 'S.7', riga, 'i file dello staff non sono accanto allo script');
    }
    await apri(indirizzo);
    await page.waitForSelector('.zr-shell', { timeout: 15000 });
    const prima = await page.evaluate(() => {
        const domani = new Date();
        domani.setDate(domani.getDate() + 1);
        domani.setHours(2, 0, 0, 0);
        return { fino: domani.toISOString(), oggi: new Date().toDateString() };
    });
    const dove = new URL(indirizzo);
    dove.searchParams.set('ruolo', 'UAT Superadmin');
    dove.searchParams.set('fino', prima.fino);
    await apri(dove.href);
    await page.waitForSelector('.zr-shell', { timeout: 15000 });
    await pausa(500);
    if (larghezza <= 720) {
        await page.click('.zr-shell .zr-top-menu');
        await pausa(300);
    }
    const riquadro = await page.evaluate((fino) => {
        const qui = document.querySelector('.zr-shell .zr-side-foot .zr-plan');
        // La lingua della pagina di prova è nel parametro `lingua`; altrimenti quella del documento. Il codice base, come la cornice.
        const lingua = (new URLSearchParams(location.search).get('lingua') || document.documentElement.lang || 'it').slice(0, 2).toLowerCase();
        const deiTesti = ['it', 'es', 'en'].includes(lingua) ? lingua : 'en';
        return {
            visibile: qui?.checkVisibility() ?? false,
            titolo: qui?.querySelector('strong')?.textContent ?? '',
            testo: qui?.querySelector('span')?.textContent ?? '',
            deiTesti,
            ora: new Intl.DateTimeFormat(deiTesti, { hour: '2-digit', minute: '2-digit' }).format(new Date(fino)),
            oggi: new Date().toDateString(),
            prova: location.pathname.endsWith('/staff.html'),
        };
    }, prima.fino);
    await page.screenshot({ path: join(cartella, `fine-domani-${larghezza}.png`) });
    if (!riquadro.prova && !riquadro.titolo.startsWith('UAT Superadmin')) {
        return scrivi('➖', 'S.7', riga, `la pagina non prende ruolo e fino dai parametri: «${riquadro.titolo}»`);
    }
    if (riquadro.oggi !== prima.oggi) {
        return scrivi('➖', 'S.7', riga, 'la mezzanotte è passata fra il calcolo e il disegno: si rilancia');
    }
    const attesa = frasi[riquadro.deiTesti].replace('{ora}', () => riquadro.ora);
    scrivi(riquadro.visibile && riquadro.testo === attesa ? '✅' : '❌', 'S.7', `a ${larghezza} px, la fine della sessione domani: «${attesa}» (#3030)`, `«${riquadro.testo}»`);
}

// S.5 (dalla v4.3.0, #2965): con `cercaAllInvio` la ricerca dello staff parte solo con Invio. Su `staff.html?invio=1` si scrive la
// parola: dopo 900 ms nessun risultato, il pannello dice la parola da cercare con Invio e il modulo non ha cercato (`data-cerche` del
// `body`, che la pagina conta); con Invio i risultati, una ricerca sola; Invio sul primo lo apre con la `naviga` del modulo.
async function ricercaAllInvio(page, apri) {
    const dove = new URL(indirizzo);
    dove.searchParams.set('invio', '1');
    await apri(dove.href);
    await page.waitForSelector('.zr-shell', { timeout: 15000 });
    await pausa(500);
    const stato = () => page.evaluate(() => ({
        righe: document.querySelectorAll('.zr-shell .zr-search-panel [role="option"]').length,
        nota: document.querySelector('.zr-shell .zr-search-panel .zr-search-note')?.textContent ?? '',
        cerche: Number(document.body.dataset.cerche ?? 0),
        ultima: document.querySelector('#uat-ultima')?.textContent ?? '',
    }));
    await page.click('.zr-shell .zr-top > .zr-search input');
    await page.keyboard.type(parola, { delay: 60 });
    await pausa(900);
    const prima = await stato();
    await page.screenshot({ path: join(cartella, 'ricerca-all-invio-prima.png') });
    await page.keyboard.press('Enter');
    await pausa(900);
    const dopo = await stato();
    await page.screenshot({ path: join(cartella, 'ricerca-all-invio-dopo.png') });
    await page.keyboard.press('Enter');
    await pausa(300);
    const aperto = await stato();
    const bene = prima.righe === 0 && prima.cerche === 0 && prima.nota.includes(`«${parola}»`) && dopo.righe > 0 && dopo.cerche === 1 && aperto.ultima.startsWith('naviga /');
    scrivi(bene ? '✅' : '❌', 'S.5', 'con invio=1 la ricerca dello staff parte solo con Invio, una volta, e Invio apre il primo risultato (#2965)', `prima di Invio: ${prima.righe} righe, ${prima.cerche} ricerche, «${prima.nota}» · dopo: ${dopo.righe} righe, ${dopo.cerche} ricerche · ${aperto.ultima}`);
}

// TO (dalla v3.17.0, #2910): il Toast della cornice. Sulla pagina coi parametri `toast=1` (e a 1280 px `dialogo=1`, un Dialog
// aperto), che `staff.html` capisce: TO.1 e TO.3 (dalla v5.120.0, #5211, Decisione 41414) il bordo sinistro a 24 px, il fondo a 72 px
// dal fondo e almeno 8 px a destra, col testo dentro il riquadro, a 1280 e a 390 px; TO.2 sopra il Dialog, TO.4 sopra il cassetto aperto: al centro del Toast il punto è del Toast; TO.5 (v3.17.1) Tab dal
// dialogo ad «Annulla» e Invio. Una pagina senza Toast: ➖ (TO.5 non si scrive).
async function toastAlSuoPosto(page, apri, larghezza) {
    const dove = new URL(indirizzo);
    dove.searchParams.set('toast', '1');
    if (larghezza > 720) {
        dove.searchParams.set('dialogo', '1');
    }
    await apri(dove.href);
    await page.waitForSelector('.zr-shell', { timeout: 15000 });
    await pausa(500);
    const misura = () => page.evaluate(() => {
        const toast = document.querySelector('.zr-toast');
        if (!toast) {
            return null;
        }
        const r = toast.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        return {
            sinistra: Math.round(r.left),
            // dalla v5.123.0 (#5225, richiesta 502): da 721 px (prima da 1024), con la barra laterale, anche a icone (#5423), i 24 px si contano dal bordo destro della barra
            barra: innerWidth > 720 ? Math.round(document.querySelector('.zr-shell > .zr-side')?.getBoundingClientRect().right ?? 0) : 0,
            fondo: Math.round(innerHeight - r.bottom),
            destra: Math.round(innerWidth - r.right),
            testoDentro: [...toast.querySelectorAll('*')].every((e) => { const q = e.getBoundingClientRect(); return q.left >= r.left - 1 && q.right <= r.right + 1; }),
            dentro: r.left >= 0 && r.right <= innerWidth,
            sopra: document.elementFromPoint(x, y)?.closest('.zr-toast') === toast,
            dialogo: document.querySelector('.zr-dialog') !== null,
            cassetto: document.querySelector('.zr-shell .zr-top-menu')?.getAttribute('aria-expanded') === 'true',
        };
    });
    const posto = larghezza > 720 ? 'TO.1' : 'TO.3';
    const sopraA = larghezza > 720 ? ['TO.2', 'il Dialog aperto', 'dialogo'] : ['TO.4', 'il cassetto aperto', 'cassetto'];
    let m = await misura();
    if (!m) {
        scrivi('➖', posto, `a ${larghezza} px il Toast in basso a sinistra, a 24 px dal bordo e a 72 dal fondo, 8 liberi a destra (#5211)`, 'la pagina non mostra un Toast con ?toast=1');
        scrivi('➖', sopraA[0], `a ${larghezza} px il Toast sta sopra ${sopraA[1]} (#2910)`, 'la pagina non mostra un Toast con ?toast=1');
        return;
    }
    await page.screenshot({ path: join(cartella, `toast-${larghezza}.png`) });
    scrivi(Math.abs(m.sinistra - m.barra - 24) <= 1 && Math.abs(m.fondo - 72) <= 1 && m.destra >= 8 && m.testoDentro && m.dentro ? '✅' : '❌', posto, `a ${larghezza} px il Toast in basso a sinistra, a 24 px dal bordo (della barra laterale, se c'è, #5225) e a 72 dal fondo, 8 liberi a destra (#5211)`, `barra ${m.barra}, da sinistra ${m.sinistra} px, dal fondo ${m.fondo} px, a destra ${m.destra} px liberi, testo dentro: ${m.testoDentro}, dentro la finestra: ${m.dentro}`);
    if (larghezza <= 720) {
        await page.focus('.zr-shell .zr-top-menu');
        await page.keyboard.press('Enter');
        await pausa(300);
        m = await misura();
        await page.screenshot({ path: join(cartella, `toast-${larghezza}-cassetto.png`) });
    }
    scrivi(m[sopraA[2]] && m.sopra ? '✅' : '❌', sopraA[0], `a ${larghezza} px il Toast sta sopra ${sopraA[1]} (#2910)`, `${sopraA[2]}: ${m[sopraA[2]]}, al centro del Toast il Toast: ${m.sopra}`);
    if (larghezza > 720) {
        // TO.5 (dalla v3.17.1, #2951): col dialogo aperto il Toast sta dentro il dialogo. Dall'ultima fermata del dialogo che non è
        // del Toast, Tab va ad «Annulla», dentro l'`aria-modal`; Invio chiama il modulo (la pagina scrive «annulla»).
        const ultima = await page.evaluate(() => {
            const fermate = [...document.querySelectorAll('.zr-dialog :is(a[href], button, input, select, textarea, [tabindex])')]
                .filter((e) => e.tabIndex >= 0 && !e.closest('.zr-toast') && e.checkVisibility());
            fermate.at(-1)?.focus();
            return fermate.length;
        });
        await pausa(200);
        await page.keyboard.press('Tab');
        await pausa(200);
        const arrivato = await page.evaluate(() => {
            const a = document.activeElement;
            return { annulla: a?.matches('.zr-toast-action') ?? false, nelDialogo: a?.closest('[role="dialog"][aria-modal="true"]') !== null, testo: a?.getAttribute('aria-label') ?? a?.textContent ?? '' };
        });
        await page.keyboard.press('Enter');
        await pausa(300);
        const scritto = await page.evaluate(() => document.querySelector('#uat-ultima')?.textContent ?? '');
        scrivi(ultima > 0 && arrivato.annulla && arrivato.nelDialogo && scritto === 'annulla' ? '✅' : '❌', 'TO.5', 'col Dialog aperto, Tab dall\'ultima fermata del dialogo va ad «Annulla» del Toast, dentro il dialogo, e Invio lo preme (#2951)', `fermate ${ultima}, fuoco: ${arrivato.annulla ? '«Annulla»' : `«${arrivato.testo}»`}, nel dialogo: ${arrivato.nelDialogo}, la pagina: «${scritto}»`);
    }
}

// TO.7 (dalla v5.157.0, #5423): col Toast aperto la finestra passa da 1280 a 1000, 1279, 721, 720 px e torna a 1280: sopra i
// 720 px il Toast sta a 24 px dalla barra laterale, larga 232 o 64, e a 720 px, col cassetto, a 24 dal bordo della finestra.
async function toastConLeIcone(page, apri) {
    const dove = new URL(indirizzo);
    dove.searchParams.set('toast', '1');
    const prima = page.viewportSize();
    await apri(dove.href);
    await page.waitForSelector('.zr-shell', { timeout: 15000 });
    await pausa(500);
    const misure = [];
    for (const width of [1280, 1000, 1279, 721, 720, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await pausa(300);
        misure.push(await page.evaluate(() => {
            const lato = innerWidth > 720 ? document.querySelector('.zr-shell > .zr-side')?.getBoundingClientRect().right ?? 0 : 0;
            const r = document.querySelector('.zr-toast')?.getBoundingClientRect();
            return r ? { larga: innerWidth, lato: Math.round(lato), sinistra: Math.round(r.left), destra: Math.round(innerWidth - r.right) } : null;
        }));
        if (width === 1000) {
            await page.screenshot({ path: join(cartella, 'toast-1000.png') });
        }
    }
    await page.setViewportSize(prima);
    const cosa = 'da 721 a 1279 px il Toast sta a 24 px dalla barra a icone, e segue la finestra fra 1280 e 720 px mentre è aperto (#5423)';
    if (misure.includes(null)) {
        scrivi('➖', 'TO.7', cosa, 'la pagina non mostra un Toast con ?toast=1');
        return;
    }
    const bene = misure.every((m) => Math.abs(m.sinistra - m.lato - 24) <= 1 && m.destra >= 8 && m.lato === (m.larga <= 720 ? 0 : m.larga < 1280 ? 64 : 232));
    scrivi(bene ? '✅' : '❌', 'TO.7', cosa, misure.map((m) => `${m.larga}: barra ${m.lato}, Toast a ${m.sinistra}`).join(' · '));
}

// TO.6 (dalla v5.122.0, #5227, Decisione 41656): a 390×844 su `staff.html?toast=1&fondo=<px>`, che mette in basso una barra fissa
// alta <px> e dichiara `--zr-barre-in-basso` sul `<html>`, il fondo del Toast sta 24 px (`--space-5`) sopra il bordo alto della barra
// misurata, con 94 e con 0 (0px vale zero, non «variabile assente»). Si misura la barra della pagina, non un numero fisso del Toast:
// la variabile ignorata (fondo a 72, dentro la barra) e la variabile al posto dello scarto (a filo) sono rosse.
async function toastSopraLeBarre(page, apri) {
    const prima = page.viewportSize();
    await page.setViewportSize({ width: 390, height: 844 });
    const misure = [];
    for (const fondo of ['94', '0']) {
        const dove = new URL(indirizzo);
        dove.searchParams.set('toast', '1');
        dove.searchParams.set('fondo', fondo);
        await apri(dove.href);
        await page.waitForSelector('.zr-shell', { timeout: 15000 });
        await pausa(500);
        const m = await page.evaluate(() => {
            const toast = document.querySelector('.zr-toast');
            const barra = document.querySelector('#uat-barra-in-basso');
            if (!toast || !barra) {
                return null;
            }
            const t = toast.getBoundingClientRect();
            const b = barra.getBoundingClientRect();
            return { fondoDelToast: Math.round(t.bottom), cimaDellaBarra: Math.round(b.top), altezzaDellaBarra: Math.round(b.height), finestra: innerHeight };
        });
        if (fondo === '94') {
            await page.screenshot({ path: join(cartella, 'toast-390-sopra-la-barra.png') });
        }
        misure.push({ fondo, ...(m ?? { assente: true }) });
    }
    if (prima) {
        await page.setViewportSize(prima);
    }
    const bene = misure.every((m) => !m.assente && m.altezzaDellaBarra === Number(m.fondo) && m.cimaDellaBarra === m.finestra - Number(m.fondo)
        && Math.abs(m.cimaDellaBarra - m.fondoDelToast - 24) <= 1);
    // Sulla pagina dello staff la barra c'è sempre con `fondo`: una pagina che non la mette più è ❌, non ➖.
    scrivi(bene ? '✅' : '❌', 'TO.6',
        'a 390×844 con --zr-barre-in-basso il Toast sta 24 px sopra la barra fissa in basso della pagina, con 94 e con 0 (#5227)', JSON.stringify(misure));
}

// TO.8 (dalla v5.161.0, #5449): fino a 720 px un Toast non copre un dialogo aperto né i suoi pulsanti. Su `staff.html?prova=<forma>`
// (una conferma breve, la stessa col testo lungo, un modulo a tutto schermo), a 390×844 e a 320×640, col testo al 100% e al 200%, uno e
// due Toast, arrivati prima e dopo l'apertura: ogni pulsante del dialogo si prende col dito al centro e si raggiunge col Tab, nessun
// Toast copre un testo, un campo o un altro Toast, i pulsanti non si muovono quando i Toast arrivano e se ne vanno, il campo in cui si
// scrive resta in vista e fermo, il fuoco non si sposta, il testo si annuncia una volta. Chiuso il dialogo il Toast torna in basso.
async function toastColDialogo(page, apri) {
    const prima = page.viewportSize();
    const guasti = [];
    let giri = 0;
    const uat = async (nuovo) => { await page.evaluate((n) => window.uat(n), nuovo); await pausa(200); };
    const guarda = () => page.evaluate(() => {
        const dialogo = [...document.querySelectorAll('.zr-scrim > .zr-dialog')].at(-1);
        const toast = [...document.querySelectorAll('.zr-toast')];
        const r = (e) => e.getBoundingClientRect();
        const quadro = dialogo && r(dialogo.querySelector('.zr-dialog-body') ?? dialogo);
        // Un campo che il corpo del dialogo, scorrendo, tiene fuori dal suo riquadro non è coperto da chi sta lì.
        const inVista = (e) => { const q = r(e); const y = q.top + q.height / 2; return q.width > 0 && (!e.matches('input') || (y > quadro.top && y < quadro.bottom)); };
        const tocca = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
        const sotto = (e) => { const q = r(e); return document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); };
        const piede = dialogo ? [...dialogo.querySelectorAll('.zr-dialog-foot button')] : [];
        const campo = document.activeElement?.matches('.zr-dialog-body input') ? r(document.activeElement) : null;
        const corpo = campo && r(document.activeElement.closest('.zr-dialog-body'));
        return {
            piede: piede.map((b) => `${Math.round(r(b).left)},${Math.round(r(b).top)}`).join(' '),
            // Col testo grande il piede scorre in fondo al dialogo (`is-flow`, richiesta 623): ci si arriva scorrendo, e lì è libero.
            piedeLibero: ((su) => { const tieni = dialogo?.scrollTop; if (su) dialogo.scrollTo({ top: dialogo.scrollHeight, behavior: 'instant' }); const l = piede.every((b) => b.contains(sotto(b)) && r(b).bottom <= innerHeight && r(b).top >= 0); if (su) dialogo.scrollTo({ top: tieni, behavior: 'instant' }); return l; })(dialogo?.querySelector('.zr-dialog-foot.is-flow')),
            chiudi: !dialogo || [dialogo.querySelector('.zr-dialog-head .zr-btn-icon')].every((x) => x === null || !sotto(x)?.closest('.zr-toast')),
            coperti: !dialogo ? 0 : [...dialogo.querySelectorAll('h2, input')].filter((e) => inVista(e) && toast.some((x) => { const q = r(x); const c = sotto(e); return tocca(q, r(e)) && c && x.contains(c); })).length,
            fraLoro: toast.some((x, n) => toast.slice(n + 1).some((y) => tocca(r(x), r(y)))),
            intero: toast.slice(-1).every((x) => { const q = r(x); const t = sotto(x); return q.left >= 0 && q.right <= innerWidth && q.top >= 0 && q.bottom <= innerHeight && t !== null && x.contains(t); }),
            tagliato: toast.some((x) => { const s = x.querySelector('.zr-toast-text'); const g = document.createRange(); g.selectNodeContents(s); return g.getBoundingClientRect().right > r(x).right + 1 || [...x.querySelectorAll('*')].some((e) => r(e).left < r(x).left - 1 || r(e).right > r(x).right + 1); }),
            // Azione e ✕ sulla stessa riga, e nel dialogo ogni Toast largo quanto il testo (#5451).
            insieme: toast.every((x) => { const [a, c] = [x.querySelector('.zr-toast-action'), x.querySelector('.zr-toast-close')].map((e) => e && r(e)); return !a || !c || Math.abs(a.top + a.height / 2 - c.top - c.height / 2) <= 2; }),
            larghi: !dialogo || toast.every((x) => { const t = r(dialogo.querySelector('h2')).left; return Math.abs(r(x).left - t) <= 1 && Math.abs(r(x).width - r(toast[0]).width) <= 1 && Math.abs(r(dialogo).right - r(x).right - (t - r(dialogo).left)) <= 16; }),
            fuori: dialogo ? dialogo.scrollWidth > dialogo.clientWidth + 1 : false,
            nelDialogo: toast.length > 0 && toast.every((x) => dialogo?.contains(x)),
            inBasso: toast.every((x) => !x.closest('.zr-dialog') && Math.abs(innerHeight - r(x).bottom - 72) <= 1 && r(x).left >= 0 && r(x).right <= innerWidth),
            ruoli: toast.filter((x) => x.getAttribute('role') === 'status').length,
            fasce: document.querySelectorAll('.zr-cornice-toasts').length,
            campo: campo && { cima: Math.round(campo.top), inVista: campo.top >= corpo.top - 1 && campo.bottom <= corpo.bottom + 1 },
            fuoco: document.activeElement === document.body ? '' : document.activeElement?.id || document.activeElement?.textContent || '',
        };
    });
    for (const [largo, alto] of [[390, 844], [320, 640]]) for (const doppio of [false, true]) for (const forma of ['breve', 'lunga', 'modulo']) for (const quanti of [1, 2]) {
        giri += 1;
        const caso = `${largo}${doppio ? ' al 200%' : ''} ${forma} ×${quanti}`;
        const no = (cosa, m) => guasti.push(`${caso}: ${cosa}${m ? ` ${JSON.stringify(m)}` : ''}`);
        await page.setViewportSize({ width: largo, height: alto });
        const dove = new URL(indirizzo);
        dove.searchParams.set('prova', forma);
        dove.searchParams.delete('toast');
        await apri(dove.href);
        await page.waitForSelector('.zr-shell', { timeout: 15000 });
        await page.waitForFunction(() => typeof window.uat === 'function');
        if (doppio) await testoAlDoppio(page);
        // Il Toast c'è già quando il dialogo si apre.
        await uat({ toast: quanti });
        if (quanti === 1 && !(await guarda()).inBasso) no('senza dialogo il Toast non è in basso o esce dallo schermo');
        await uat({ dialogo: true });
        let m = await guarda();
        if (!doppio || largo === 390) await page.screenshot({ path: join(cartella, `toast-dialogo-${largo}${doppio ? '-200' : ''}-${forma}-${quanti}.png`) });
        if (!m.piedeLibero || !m.chiudi || m.coperti || m.fraLoro || m.fuori || m.tagliato || !m.insieme || !m.larghi || !m.nelDialogo || m.fasce !== 1) no('già a schermo', m);
        // L'ultimo arrivato: due Toast col testo al 200% possono non starci, e la fascia scorre.
        if (!m.intero && !(doppio && largo === 320)) no('il Toast non si vede intero', m);
        if (m.ruoli !== 0) no('cambiato posto, il testo già annunciato sta ancora in una regione che annuncia', m);
        const raggiunti = new Set();
        for (let n = 0; n < 30; n += 1) {
            await page.keyboard.press('Tab');
            raggiunti.add(await page.evaluate(() => `${document.activeElement?.closest('.zr-toast') ? 'toast ' : ''}${document.activeElement?.textContent}`));
        }
        for (const nome of ["Tieni l'invito", 'Revoca', 'toast Annulla']) if (!raggiunti.has(nome)) no(`il Tab non arriva a «${nome}»`);
        // Se ne va e ritorna a dialogo aperto, mentre si scrive.
        if (forma === 'modulo') await page.locator('.zr-dialog-body input').nth(doppio ? 1 : 2).focus();
        else {
            // Il piede che scorre (623) si porta in vista prima di toccarlo: da lì i pulsanti non si muovono.
            await page.evaluate(() => { const d = [...document.querySelectorAll('.zr-scrim > .zr-dialog')].at(-1); if (d.querySelector('.zr-dialog-foot.is-flow')) d.scrollTo({ top: d.scrollHeight, behavior: 'instant' }); });
            await page.locator('.zr-dialog-foot button').first().focus();
        }
        await pausa(100);
        const col = await guarda();
        await uat({ toast: 0 });
        const senza = await guarda();
        await uat({ toast: quanti });
        m = await guarda();
        if (col.piede !== senza.piede || m.piede !== senza.piede) no('i pulsanti si spostano', { col: col.piede, senza: senza.piede, poi: m.piede });
        if (senza.fasce !== 0) no('la fascia vuota resta nel dialogo');
        if (!m.piedeLibero || m.coperti || m.fraLoro || !m.nelDialogo) no('arrivato dopo', m);
        if (m.ruoli !== quanti) no('arrivato a dialogo aperto non si annuncia', m);
        if (m.fuoco !== senza.fuoco) no('il fuoco si sposta', { senza: senza.fuoco, poi: m.fuoco });
        if (forma === 'modulo' && (!m.campo?.inVista || (senza.campo.inVista && m.campo.cima !== senza.campo.cima && !doppio))) no('il campo in cui si scrive', { senza: senza.campo, poi: m.campo });
        // Un campo in fondo, che il Toast coprirebbe: torna in vista.
        if (forma === 'modulo') {
            await uat({ toast: 0 });
            await page.evaluate(() => { const c = document.querySelector('.zr-dialog-body'); const f = c.getBoundingClientRect().bottom; const i = [...c.querySelectorAll('input')].filter((e) => e.getBoundingClientRect().bottom <= f).at(-1); i.focus({ preventScroll: true }); });
            await uat({ toast: quanti });
            m = await guarda();
            if (!m.campo?.inVista) no('il campo in fondo resta coperto', m.campo);
        }
        // Due dialoghi: il Toast sta in quello sopra, e chiuso quello passa a quello sotto.
        await uat({ sopra: true });
        m = await guarda();
        if (!m.nelDialogo || !m.piedeLibero || m.fasce !== 1) no('due dialoghi, quello sopra', m);
        await uat({ sopra: false });
        m = await guarda();
        if (!m.nelDialogo || !m.piedeLibero || m.fasce !== 1) no('due dialoghi, chiuso quello sopra', m);
        await uat({ dialogo: false });
        m = await guarda();
        if (m.fasce !== 0 || (quanti === 1 && !m.inBasso)) no('chiuso il dialogo il Toast non torna in basso', m);
    }
    if (prima) await page.setViewportSize(prima);
    scrivi(guasti.length ? '❌' : '✅', 'TO.8', 'fino a 720 px il Toast non copre un dialogo aperto né i suoi pulsanti (#5449)', guasti.length ? `${guasti.length} guasti: ${guasti.slice(0, 12).join(' · ')}` : `${giri} giri`);
}

// TT (dalla v5.0.0, #3537): il Toast di turno, `mostraToast`. Sulla pagina con `turno=1`, che `staff.html` capisce, due pulsanti lo
// chiedono: `#uat-turno` con «Annulla», `#uat-turno-senza` senza azione. TT.1 col puntatore fuori c'è a 9 s e non c'è più a 10,6 s;
// TT.2 col Tab su «Annulla» c'è ancora a 11 s, e Invio lo preme e lo chiude; TT.3 il secondo prende il posto del primo; TT.4
// «Annulla» nella lingua di `?lingua`. Una pagina senza i due pulsanti: ➖.
const ANNULLA = { it: 'Annulla', es: 'Deshacer', en: 'Undo' };
async function toastDiTurno(page, apri) {
    const dove = new URL(indirizzo);
    dove.searchParams.set('turno', '1');
    // Senza il Toast di `toast=1` e il suo Dialog: qui il Toast a schermo è solo quello di turno.
    dove.searchParams.delete('toast');
    dove.searchParams.delete('dialogo');
    await apri(dove.href);
    await page.waitForSelector('.zr-shell', { timeout: 15000 });
    await pausa(500);
    const righe = [
        ['TT.1', 'il Toast di turno con «Annulla» resta 10 s: c\'è a 9 s, a 10,6 s non c\'è più (#3537)'],
        ['TT.2', 'col fuoco su «Annulla», arrivato col Tab, il Toast c\'è ancora a 11 s; Invio lo preme e il Toast si chiude (#3537)'],
        ['TT.3', 'un Toast nuovo prende il posto di quello aperto: a schermo uno solo (#3537)'],
        ['TT.4', '«Annulla» nella lingua della pagina (#3537)'],
        ['TT.5', 'col fuoco dalla tastiera, l\'anello su «Annulla» e sulla ✕ del Toast almeno a 3:1 sul fondo del Toast (#3891, richiesta 291)'],
    ];
    if (!(await page.$('#uat-turno'))) {
        righe.forEach(([id, cosa]) => scrivi('➖', id, cosa, 'la pagina non ha i pulsanti del Toast di turno (?turno=1)'));
        return;
    }
    const lingua = (dove.searchParams.get('lingua') || 'it').slice(0, 2);
    const quanti = () => page.evaluate(() => [...document.querySelectorAll('.zr-toast')].map((t) => t.textContent));
    await page.mouse.move(1, 1);
    await page.click('#uat-turno');
    await page.mouse.move(1, 1);
    await pausa(9000);
    const a9 = await quanti();
    // La lingua della pagina è quella di `<html lang>`, che il modulo scrive per la persona: con `?lingua` la pagina di prova la
    // mette lì, e una pagina del modulo deve dire la stessa della sua cornice.
    const etichetta = await page.evaluate(() => document.querySelector('.zr-toast-action')?.textContent ?? '');
    const dellaPagina = (await page.evaluate(() => document.documentElement.lang)).slice(0, 2);
    await page.screenshot({ path: join(cartella, 'toast-di-turno.png') });
    await pausa(1600);
    const a106 = await quanti();
    scrivi(a9.length === 1 && a106.length === 0 ? '✅' : '❌', ...righe[0], `a 9 s ${a9.length}, a 10,6 s ${a106.length}`);
    scrivi(etichetta === ANNULLA[lingua] && dellaPagina === lingua ? '✅' : '❌', ...righe[3], `«${etichetta}», atteso «${ANNULLA[lingua] ?? '?'}» (lingua ${lingua}, <html lang> ${dellaPagina})`);

    await page.click('#uat-turno');
    await page.mouse.move(1, 1);
    await pausa(300);
    await page.evaluate(() => {
        const fermate = [...document.querySelectorAll('a[href], button, input, select, textarea, [tabindex]')]
            .filter((e) => e.tabIndex >= 0 && !e.closest('.zr-toast') && e.checkVisibility());
        fermate.at(-1)?.focus();
    });
    await page.keyboard.press('Tab');
    const sullAzione = await page.evaluate(() => document.activeElement?.matches('.zr-toast-action') ?? false);
    // TT.5 (dalla v5.0.1, R1 della revisione della #3891, zr-pm-74 18/11): il rapporto fra il colore dell'anello del fuoco
    // (`outline-color`) e lo sfondo del Toast, su «Annulla» e poi sulla ✕; il fuoco torna su «Annulla» per TT.2.
    const anello = () => page.evaluate(() => {
        const qui = document.activeElement;
        const toast = qui?.closest('.zr-toast');
        if (!qui || !toast) return null;
        const rgb = (colore) => (colore.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
        const luce = (c) => c.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((somma, v, i) => somma + v * [0.2126, 0.7152, 0.0722][i], 0);
        const [a, b] = [luce(rgb(getComputedStyle(qui).outlineColor)), luce(rgb(getComputedStyle(toast).backgroundColor))];
        return { nome: qui.matches('.zr-toast-action') ? 'Annulla' : qui.matches('.zr-toast-close') ? '✕' : qui.tagName, stile: getComputedStyle(qui).outlineStyle, rapporto: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100 };
    });
    const anelli = [await anello()];
    await page.keyboard.press('Tab');
    anelli.push(await anello());
    await page.keyboard.press('Shift+Tab');
    const misurati = anelli.filter(Boolean);
    scrivi(misurati.length === 2 && misurati.every((a) => a.stile !== 'none' && a.rapporto >= 3) ? '✅' : '❌', ...righe[4], misurati.map((a) => `${a.nome}: ${a.rapporto}:1 (${a.stile})`).join('; ') || 'il fuoco non è nel Toast');
    await pausa(11000);
    const a11 = await quanti();
    await page.keyboard.press('Enter');
    await pausa(300);
    const dopo = await quanti();
    const scritto = await page.evaluate(() => document.querySelector('#uat-ultima')?.textContent ?? '');
    scrivi(sullAzione && a11.length === 1 && dopo.length === 0 && scritto === 'annulla di turno' ? '✅' : '❌', ...righe[1], `Tab su «Annulla»: ${sullAzione}; a 11 s ${a11.length}; dopo Invio ${dopo.length}, la pagina: «${scritto}»`);

    await page.click('#uat-turno');
    await page.click('#uat-turno-senza');
    await pausa(300);
    const insieme = await quanti();
    scrivi(insieme.length === 1 && insieme[0].includes('UAT salvata') ? '✅' : '❌', ...righe[2], `a schermo ${insieme.length}: ${insieme.map((t) => `«${t}»`).join(', ')}`);
}

/**
 * CF (dalla v5.1.0, voce #3813): il campo file con la zona di rilascio, sulla pagina di prova `campo-file.html` (CSV o PDF, al
 * più 1 MB). CF.1 la scelta dal pulsante, CF.2 il trascinamento con l'anello di fuoco, CF.3 gli errori di tipo e di dimensione,
 * CF.4 «Togli» col fuoco e lo stesso file scelto di nuovo, CF.5 a 390 px niente scorrimento di lato; in ognuna l'annuncio della
 * regione live, nella lingua della pagina. I testi attesi vengono dai file delle lingue del pacchetto.
 */
async function campoFile(page, apri) {
    await apri(indirizzo);
    await page.waitForSelector('[data-zona-file]', { timeout: 15000 });
    await pausa(300);
    const lingua = await page.evaluate(() => document.documentElement.lang);
    const testi = JSON.parse(readFileSync(new URL(`../resources/lingue/campo-file/${['it', 'es'].includes(lingua) ? lingua : 'en'}.json`, import.meta.url), 'utf8'));
    const sostituisci = (testo, valori) => testo.replace(/\{(\w+)\}/g, (tutto, chiave) => valori[chiave] ?? tutto);
    const stato = () =>
        page.evaluate(() => {
            const zona = document.querySelector('[data-zona-file]');
            const stile = getComputedStyle(zona);
            const prova = document.createElement('span');
            prova.style.color = 'var(--focus)';
            document.body.append(prova);
            const fuoco = getComputedStyle(prova).color;
            prova.style.color = 'var(--danger)';
            const pericolo = getComputedStyle(prova).color;
            prova.remove();
            return {
                zona: zona.textContent,
                anello: stile.outlineStyle === 'solid' && stile.outlineWidth === '2px' && stile.outlineColor === fuoco,
                bordoDiErrore: stile.borderTopColor === pericolo,
                live: document.querySelector('[aria-live="polite"]')?.textContent ?? null,
                errore: document.querySelector('.zr-field-msg.is-error')?.textContent ?? null,
                invalido: zona.querySelector('button')?.getAttribute('aria-invalid'),
                fuocoSuScegli: document.activeElement === zona.querySelector('button'),
                nelForm: document.querySelector('input[type=file]')?.files?.[0]?.name ?? null,
                alModulo: document.querySelector('[data-uat-file]')?.textContent,
                altezza: zona.getBoundingClientRect().height,
            };
        });
    const dallaFinestra = async (nome, byte, mimeType) => {
        const [finestra] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: testi.choose }).click()]);
        await finestra.setFiles({ name: nome, mimeType, buffer: Buffer.alloc(byte) });
        await pausa(200);
    };
    /** Un trascinamento finto: `dragenter`, `dragleave` o `drop` con un file, su un elemento della zona. */
    const trascina = (tipo, selettore, nome) =>
        page.evaluate(
            ([tipo, selettore, nome]) => {
                const dati = new DataTransfer();
                if (nome) dati.items.add(new File(['uat'], nome, { type: 'application/pdf' }));
                const evento = new DragEvent(tipo, { bubbles: true, cancelable: true, dataTransfer: dati });
                document.querySelector(selettore).dispatchEvent(evento);
                return evento.defaultPrevented;
            },
            [tipo, selettore, nome],
        );

    await controllaAxe(page, 'A.1', 'campo file vuoto, a 1280 px');
    const vuoto = await stato();
    await dallaFinestra('uat-estratto.csv', 2048, 'text/csv');
    const scelto = await stato();
    scrivi(
        scelto.zona.includes('uat-estratto.csv') && scelto.alModulo === 'uat-estratto.csv 2048' && vuoto.live === '' && scelto.live === sostituisci(testi.chosen, { name: 'uat-estratto.csv' }) && vuoto.zona.includes(testi.drop) ? '✅' : '❌',
        'CF.1',
        `«${testi.choose}» apre la scelta del sistema, il file si vede e arriva al modulo, e la regione live (vuota prima) lo dice`,
        `zona «${scelto.zona}», al modulo «${scelto.alModulo}», live «${scelto.live}»`,
    );
    await page.screenshot({ path: join(cartella, `campo-file-scelto-${lingua}.png`) });

    await trascina('dragenter', '[data-zona-file]', 'uat-estratto.pdf');
    const acceso = await stato();
    await page.screenshot({ path: join(cartella, `campo-file-anello-${lingua}.png`) });
    await trascina('dragenter', '[data-zona-file] button', 'uat-estratto.pdf');
    await trascina('dragleave', '[data-zona-file]', 'uat-estratto.pdf');
    const sopraIlPulsante = await stato();
    const fermato = await trascina('drop', '[data-zona-file] button', 'uat-estratto.pdf');
    await pausa(200);
    const rilasciato = await stato();
    scrivi(
        acceso.anello && sopraIlPulsante.anello && fermato && !rilasciato.anello && rilasciato.alModulo === 'uat-estratto.pdf 3' && rilasciato.nelForm === 'uat-estratto.pdf' && rilasciato.live === sostituisci(testi.chosen, { name: 'uat-estratto.pdf' }) ? '✅' : '❌',
        'CF.2',
        'il trascinamento accende l\'anello di fuoco del design system (anche sopra il pulsante), il rilascio lo spegne, sceglie il file e lo mette nel form',
        `anello ${acceso.anello}/${sopraIlPulsante.anello}/${rilasciato.anello}, preventDefault ${fermato}, al modulo «${rilasciato.alModulo}», nel form «${rilasciato.nelForm}»`,
    );

    await dallaFinestra('uat-foto.png', 10, 'image/png');
    const tipo = await stato();
    await page.screenshot({ path: join(cartella, `campo-file-errore-${lingua}.png`) });
    await controllaAxe(page, 'A.2', 'campo file con l\'errore');
    await dallaFinestra('uat-grande.csv', 1_000_001, 'text/csv');
    const grande = await stato();
    const unMega = await page.evaluate((lingua) => new Intl.NumberFormat(lingua, { style: 'unit', unit: 'megabyte', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(1), lingua);
    const erroreDiTipo = sostituisci(testi.wrongType, { name: 'uat-foto.png', types: 'CSV, PDF' });
    const erroreDiPeso = sostituisci(testi.tooBig, { name: 'uat-grande.csv', size: unMega });
    scrivi(
        tipo.errore === erroreDiTipo && tipo.live === erroreDiTipo && tipo.invalido === 'true' && tipo.bordoDiErrore && tipo.alModulo === 'uat-estratto.pdf 3' && grande.errore === erroreDiPeso && grande.live === erroreDiPeso && grande.alModulo === 'uat-estratto.pdf 3' && tipo.nelForm === 'uat-estratto.pdf' && grande.nelForm === 'uat-estratto.pdf' ? '✅' : '❌',
        'CF.3',
        'un PNG e un CSV di 1 MB + 1 byte non si scelgono: l\'errore dice i tipi ammessi e la dimensione massima, la regione live lo annuncia, e nel form resta il file di prima',
        `«${tipo.errore}» · «${grande.errore}», aria-invalid ${tipo.invalido}, bordo ${tipo.bordoDiErrore}, al modulo «${grande.alModulo}», nel form «${tipo.nelForm}»/«${grande.nelForm}»`,
    );

    await dallaFinestra('uat-estratto.csv', 2048, 'text/csv');
    await page.getByRole('button', { name: sostituisci(testi.removeFile, { name: 'uat-estratto.csv' }) }).focus();
    await page.keyboard.press('Enter');
    await pausa(200);
    const tolto = await stato();
    await dallaFinestra('uat-estratto.csv', 2048, 'text/csv');
    const dinuovo = await stato();
    scrivi(
        tolto.fuocoSuScegli && tolto.alModulo === 'nessuno' && tolto.nelForm === null && !tolto.zona.includes('uat-estratto.csv') && tolto.live === testi.removed && tolto.errore === null && dinuovo.alModulo === 'uat-estratto.csv 2048' ? '✅' : '❌',
        'CF.4',
        `«${testi.remove}» da tastiera toglie il file, il fuoco torna su «${testi.choose}», la regione live lo dice, e lo stesso file si sceglie di nuovo`,
        `fuoco su «${testi.choose}» ${tolto.fuocoSuScegli}, al modulo «${tolto.alModulo}» poi «${dinuovo.alModulo}», live «${tolto.live}»`,
    );

    await page.setViewportSize({ width: 390, height: 800 });
    await pausa(200);
    const largo = await page.evaluate(() => document.documentElement.scrollWidth);
    const stretto = await stato();
    await page.screenshot({ path: join(cartella, `campo-file-390-${lingua}.png`) });
    scrivi(largo <= 390 && stretto.altezza >= 44 ? '✅' : '❌', 'CF.5', 'a 390 px niente scorrimento di lato, e la zona è alta almeno 44 px', `scrollWidth ${largo}, zona ${Math.round(stretto.altezza)} px`);
    await controllaAxe(page, 'A.3', 'campo file a 390 px');
}

/**
 * CC (voce #5559, AI Board F2): la chiave mostrata una volta col pulsante «Copia», sulla pagina di prova `campo-chiave.html`.
 * CC.1 la chiave intera in sola lettura con l'avviso legato al campo, CC.2 «Copia» con gli appunti concessi, CC.3 gli appunti
 * che rifiutano, CC.4 Tab al pulsante con l'anello e, al tocco, 44 px, CC.5 «UAT Fatto» toglie la chiave dalla pagina e dagli
 * storage. I testi attesi vengono dai file delle lingue del pacchetto.
 */
async function campoChiave(page, apri) {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(indirizzo).origin });
    await apri(indirizzo);
    await page.waitForSelector('[data-chiave]', { timeout: 15000 });
    await pausa(300);
    const lingua = await page.evaluate(() => document.documentElement.lang);
    const testi = JSON.parse(readFileSync(new URL(`../resources/lingue/campo-chiave/${['it', 'es'].includes(lingua) ? lingua : 'en'}.json`, import.meta.url), 'utf8'));
    const stato = (p = page) =>
        p.evaluate(() => {
            const campo = document.querySelector('[data-chiave]');
            const pulsante = document.querySelector('[data-copia-chiave]');
            const descritto = (campo?.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
            const stile = pulsante ? getComputedStyle(pulsante) : null;
            const prova = document.createElement('span');
            prova.style.color = 'var(--focus)';
            document.body.append(prova);
            const fuoco = getComputedStyle(prova).color;
            prova.remove();
            return {
                chiave: campo?.textContent ?? null,
                intera: campo ? campo.scrollWidth <= campo.clientWidth && campo.scrollHeight <= campo.clientHeight : false,
                ruolo: campo?.getAttribute('role'),
                solaLettura: campo?.getAttribute('aria-readonly'),
                descrizioni: descritto.map((id) => document.getElementById(id)?.textContent ?? ''),
                pulsante: pulsante?.textContent ?? null,
                live: document.querySelector('[aria-live="polite"]')?.textContent ?? null,
                errore: document.querySelector('.zr-field-msg.is-error')?.textContent ?? null,
                selezione: window.getSelection()?.toString() ?? '',
                copie: document.querySelector('[data-uat-copia]')?.textContent,
                fuocoSulPulsante: document.activeElement === pulsante,
                anello: stile ? stile.outlineStyle === 'solid' && parseFloat(stile.outlineWidth) >= 2 && stile.outlineColor === fuoco : false,
                altoCampo: campo?.getBoundingClientRect().height ?? 0,
                // L'area del dito è il `::after` del design system (44 px attorno alla scatola, col puntatore grosso): conta quella,
                // e il punto a 1 px fuori dalla scatola deve ancora colpire il pulsante.
                altoPulsante: pulsante ? Math.max(pulsante.getBoundingClientRect().height, parseFloat(getComputedStyle(pulsante, '::after').height) || 0) : 0,
                largoPulsante: pulsante ? Math.max(pulsante.getBoundingClientRect().width, parseFloat(getComputedStyle(pulsante, '::after').width) || 0) : 0,
                bordiAlDito: pulsante
                    ? (() => {
                          const r = pulsante.getBoundingClientRect();
                          const x = r.left + r.width / 2;
                          return [r.top - 1, r.bottom + 1].every((y) => document.elementFromPoint(x, y)?.closest('[data-copia-chiave]') === pulsante);
                      })()
                    : false,
                largo: document.documentElement.scrollWidth,
            };
        });
    const chiave = await page.evaluate(() => document.querySelector('[data-chiave]').textContent);

    await controllaAxe(page, 'A.1', 'campo della chiave, a 1280 px');
    const prima = await stato();
    await page.screenshot({ path: join(cartella, `campo-chiave-${lingua}.png`) });
    scrivi(
        prima.chiave === chiave && chiave.startsWith('zg_UAT') && prima.intera && prima.ruolo === 'textbox' && prima.solaLettura === 'true' && prima.descrizioni.includes(testi.once) ? '✅' : '❌',
        'CC.1',
        'la chiave si vede intera, in sola lettura, e l\'avviso «non verrà più mostrata» è legato al campo (aria-describedby)',
        `intera ${prima.intera}, role ${prima.ruolo}, aria-readonly ${prima.solaLettura}, descrizioni ${prima.descrizioni.map((t) => `«${t}»`).join(', ')}`,
    );

    await page.getByRole('button', { name: testi.copy }).click();
    await pausa(300);
    const copiata = await stato();
    const negliAppunti = await page.evaluate(() => navigator.clipboard.readText()).catch((e) => `errore: ${e.message}`);
    await page.screenshot({ path: join(cartella, `campo-chiave-copiata-${lingua}.png`) });
    scrivi(
        negliAppunti === chiave && copiata.pulsante === testi.copied && copiata.live === testi.copiedNotice && copiata.copie === '1' && copiata.errore === null ? '✅' : '❌',
        'CC.2',
        `«${testi.copy}» mette negli appunti esattamente la chiave, il pulsante dice «${testi.copied}» e la regione live lo annuncia`,
        `appunti uguali ${negliAppunti === chiave} (${negliAppunti.length} caratteri), pulsante «${copiata.pulsante}», live «${copiata.live}», copie ${copiata.copie}`,
    );

    await apri(indirizzo);
    await page.waitForSelector('[data-chiave]', { timeout: 15000 });
    await page.evaluate(() => {
        navigator.clipboard.writeText = () => Promise.reject(new DOMException('UAT appunti rifiutati', 'NotAllowedError'));
    });
    await page.getByRole('button', { name: testi.copy }).click();
    await pausa(300);
    const rifiutata = await stato();
    await page.screenshot({ path: join(cartella, `campo-chiave-errore-${lingua}.png`) });
    scrivi(
        rifiutata.errore === testi.copyFailed && rifiutata.live === testi.copyFailed && rifiutata.selezione.trim() === chiave && rifiutata.descrizioni.includes(testi.copyFailed) && rifiutata.copie === '0' ? '✅' : '❌',
        'CC.3',
        'se gli appunti rifiutano, un errore annunciato dice di copiarla a mano e la chiave resta selezionata',
        `errore «${rifiutata.errore}», live «${rifiutata.live}», selezionata ${rifiutata.selezione.trim() === chiave}, copie ${rifiutata.copie}`,
    );
    await controllaAxe(page, 'A.2', 'campo della chiave con l\'errore');

    await apri(indirizzo);
    await page.waitForSelector('[data-chiave]', { timeout: 15000 });
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await pausa(200);
    const tastiera = await stato();
    await page.screenshot({ path: join(cartella, `campo-chiave-anello-${lingua}.png`) });
    let tocco = null;
    if (telefonoNuovo) {
        const telefono = await telefonoNuovo();
        try {
            await vai(telefono, indirizzo, { waitUntil: 'networkidle' });
            await telefono.waitForSelector('[data-chiave]', { timeout: 15000 });
            await pausa(300);
            tocco = await stato(telefono);
            await telefono.screenshot({ path: join(cartella, `campo-chiave-tocco-${lingua}.png`) });
        } finally {
            await telefono.context().close();
        }
    }
    scrivi(
        !tastiera.fuocoSulPulsante || !tastiera.anello ? '❌' : tocco === null ? '➖' : tocco.altoCampo >= 44 && tocco.altoPulsante >= 44 && tocco.largoPulsante >= 44 && tocco.bordiAlDito && tocco.largo <= 390 && tocco.intera ? '✅' : '❌',
        'CC.4',
        'Tab arriva a «Copia» con l\'anello del fuoco dei token; al tocco, a 390 px, il campo e l\'area del dito del pulsante alti almeno 44 px, niente scorrimento di lato',
        `fuoco sul pulsante ${tastiera.fuocoSulPulsante}, anello ${tastiera.anello}` + (tocco ? `, al tocco campo ${Math.round(tocco.altoCampo)} px, area del pulsante ${Math.round(tocco.largoPulsante)}×${Math.round(tocco.altoPulsante)} px, 1 px fuori dalla scatola ancora sul pulsante ${tocco.bordiAlDito}, scrollWidth ${tocco.largo}` : ', al tocco ➖ (browser condiviso)'),
    );

    await page.getByRole('button', { name: 'UAT Fatto' }).click();
    await pausa(300);
    const dopo = await page.evaluate((chiave) => {
        const negli = (s) => Array.from({ length: s.length }, (_, i) => s.getItem(s.key(i)) ?? '').some((v) => v.includes(chiave));
        return {
            chiusa: document.querySelector('[data-uat-chiusa]') !== null,
            nelDom: document.documentElement.outerHTML.includes(chiave),
            storage: negli(localStorage) || negli(sessionStorage),
            url: location.href.includes(chiave),
        };
    }, chiave);
    scrivi(
        dopo.chiusa && !dopo.nelDom && !dopo.storage && !dopo.url ? '✅' : '❌',
        'CC.5',
        '«UAT Fatto» smonta il campo: la chiave non è più nella pagina, né in localStorage, sessionStorage o nell\'indirizzo',
        `chiusa ${dopo.chiusa}, nel DOM ${dopo.nelDom}, negli storage ${dopo.storage}, nell'indirizzo ${dopo.url}`,
    );
}

/**
 * PB (dalla v5.16.0, voce #4225, richiesta 342): l'aspetto delle pagine pubbliche, sulla pagina di prova `pubblica.html` col
 * tema e i colori del workspace nell'indirizzo (`?tema=scuro&sfondo=1a1a2e&principale=ff8fa3`). A 1280 e a 390 px: PB.1 il
 * pulsante primario, PB.2 il link, PB.3 l'orario scelto e la casella spuntata, PB.4 il fuoco da tastiera, PB.5 i testi, coi
 * rapporti misurati sui colori calcolati da Chromium (4,5:1 i testi, 3:1 i segni e il fuoco); PB.6 le variabili solo sul
 * contenitore, fuori i token di sempre; PB.7 niente scorrimento di lato; PB.0 quando la pagina dice «leggibile» ogni testo
 * misurato lo è (un aspetto illeggibile salta PB.1-PB.5, non il resto); PB.3 anche il servizio scelto fra più (il testo sulla
 * tinta) e PB.5 l'errore di un campo; axe.
 */
async function paginaPubblica(page, apri) {
    for (const [larghezza, altezza] of [[1280, 800], [390, 844]]) {
        await page.setViewportSize({ width: larghezza, height: altezza });
        await apri(indirizzo);
        await page.waitForSelector('[data-uat-pagina] .zr-btn', { timeout: 15000 });
        await pausa(300);
        // Il fuoco sul pulsante primario dalla tastiera, perché l'anello è quello di :focus-visible.
        for (let volta = 0; volta < 12; volta += 1) {
            await page.keyboard.press('Tab');
            if (await page.evaluate(() => document.activeElement?.hasAttribute('data-uat-primario'))) break;
        }
        const misura = await page.evaluate(() => {
            const rgb = (testo) => {
                const numeri = (testo.match(/[\d.]+/g) ?? []).map(Number);
                return numeri.length >= 3 ? numeri.slice(0, 3) : null;
            };
            const luce = (colore) => {
                const [r, g, b] = colore.map((canale) => {
                    const c = canale / 255;
                    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
                });
                return 0.2126 * r + 0.7152 * g + 0.0722 * b;
            };
            const rapporto = (a, b) => {
                if (!a || !b) return 0;
                const [x, y] = [luce(a), luce(b)].sort((p, q) => p - q);
                return Math.round(((y + 0.05) / (x + 0.05)) * 100) / 100;
            };
            const stile = (elemento) => getComputedStyle(elemento);
            const pagina = document.querySelector('[data-uat-pagina]');
            const contenitore = pagina.closest('[data-theme]');
            const fondo = rgb(stile(contenitore).backgroundColor);
            const primario = document.querySelector('[data-uat-primario]');
            const link = document.querySelector('[data-uat-link]');
            const scelto = pagina.querySelector('.zr-toggle.is-on');
            const servizio = pagina.querySelector('[data-uat-servizi] .zr-toggle.is-on');
            const errore = pagina.querySelector('.zr-field-msg.is-error');
            const casella = pagina.querySelector('.zr-check input:checked + .zr-check-box');
            const titolo = pagina.querySelector('h1');
            const tenue = pagina.querySelector('p[style]');
            const fuori = document.querySelector('[data-uat-fuori]');
            const anello = document.activeElement === primario ? rgb(stile(primario).outlineColor) : null;
            return {
                leggibile: pagina.getAttribute('data-uat-leggibile') === 'sì',
                tema: contenitore.getAttribute('data-theme'),
                primario: rapporto(rgb(stile(primario).color), rgb(stile(primario).backgroundColor)),
                link: rapporto(rgb(stile(link).color), fondo),
                scelto: scelto ? rapporto(rgb(stile(scelto).color), rgb(stile(scelto).backgroundColor)) : 0,
                sceltoSulFondo: scelto ? rapporto(rgb(stile(scelto).backgroundColor), fondo) : 0,
                servizio: servizio ? rapporto(rgb(stile(servizio).color), rgb(stile(servizio).backgroundColor)) : 0,
                errore: errore ? rapporto(rgb(stile(errore).color), fondo) : 0,
                casella: casella ? rapporto(rgb(stile(casella).backgroundColor), fondo) : 0,
                spunta: casella ? rapporto(rgb(stile(casella).color), rgb(stile(casella).backgroundColor)) : 0,
                anello: anello ? rapporto(anello, fondo) : 0,
                titolo: rapporto(rgb(stile(titolo).color), fondo),
                tenue: rapporto(rgb(stile(tenue).color), fondo),
                dentro: stile(pagina).getPropertyValue('--surface').trim(),
                fondo: stile(contenitore).backgroundColor,
                fuori: [stile(fuori).getPropertyValue('--surface').trim(), stile(document.documentElement).getPropertyValue('--surface').trim(), stile(fuori).backgroundColor],
                radice: [document.documentElement.getAttribute('style'), document.documentElement.getAttribute('data-theme'), document.body.getAttribute('style')],
                largo: document.documentElement.scrollWidth,
            };
        });
        const sfondo = new URL(page.url()).searchParams.get('sfondo');
        const vista = `${larghezza} px, ${misura.tema}`;
        const testi = [misura.primario, misura.link, misura.scelto, misura.servizio, misura.titolo, misura.tenue, misura.errore];
        if (misura.leggibile) {
            scrivi(testi.every((uno) => uno >= 4.5) ? '✅' : '❌', 'PB.0', `a ${vista} la pagina dice «leggibile», e ogni testo misurato lo è`, testi.join(' · '));
            scrivi(misura.primario >= 4.5 ? '✅' : '❌', 'PB.1', `a ${vista} il testo del pulsante primario sul suo colore a 4,5:1`, `${misura.primario}:1`);
            scrivi(misura.link >= 4.5 ? '✅' : '❌', 'PB.2', `a ${vista} il link sullo sfondo a 4,5:1`, `${misura.link}:1`);
            scrivi(misura.scelto >= 4.5 && misura.servizio >= 4.5 && misura.sceltoSulFondo >= 3 && misura.casella >= 3 && misura.spunta >= 3 ? '✅' : '❌', 'PB.3', `a ${vista} l'orario scelto e il servizio scelto (testo a 4,5:1, segno a 3:1) e la casella spuntata (3:1)`, `orario ${misura.scelto}:1, servizio ${misura.servizio}:1, segno ${misura.sceltoSulFondo}:1, casella ${misura.casella}:1, spunta ${misura.spunta}:1`);
            scrivi(misura.anello >= 3 ? '✅' : '❌', 'PB.4', `a ${vista} l'anello del fuoco da tastiera sullo sfondo a 3:1`, `${misura.anello}:1`);
            scrivi(misura.titolo >= 4.5 && misura.tenue >= 4.5 && misura.errore >= 4.5 ? '✅' : '❌', 'PB.5', `a ${vista} il titolo, il testo tenue e l'errore del campo sullo sfondo a 4,5:1`, `${misura.titolo}:1 · ${misura.tenue}:1 · ${misura.errore}:1`);
        } else {
            scrivi('➖', 'PB.0', `a ${vista} la pagina dice «illeggibile»: PB.1-PB.5 non si chiedono`, testi.join(' · '));
        }
        const soloDentro = misura.fuori[0] === misura.fuori[1] && misura.fuori[0] !== '' && misura.radice.every((valore) => valore === null) && (!sfondo || misura.dentro === `#${sfondo}`);
        scrivi(soloDentro ? '✅' : '❌', 'PB.6', `a ${vista} le variabili e data-theme solo sul contenitore: fuori i token di sempre`, `dentro ${misura.dentro} (${misura.fondo}), fuori ${misura.fuori.join(' / ')}, :root e body ${JSON.stringify(misura.radice)}`);
        scrivi(misura.largo <= larghezza ? '✅' : '❌', 'PB.7', `a ${vista} niente scorrimento di lato`, `scrollWidth ${misura.largo}`);
        await controllaAxe(page, 'PB.A', `a ${vista} sulla pagina pubblica`);
        await page.screenshot({ path: join(cartella, `pubblica-${misura.tema}-${larghezza}.png`), fullPage: true });
    }
}

/**
 * ER (dalla v5.38.0, voce #4716): le pagine d'errore di Zeiras, su <indirizzo> che è l'origine delle pagine di prova servite da
 * `servi-demo`: la minima (`/errore/<stato>?lingua=<l>`, senza sessione: la vista del pacchetto con l'hash del suo stile nella CSP)
 * e quella con la cornice (`layout.html?pagina=errore&stato=<n>&lingua=<l>`, `PaginaDErrore` nel layout; `&theme=dark` in scuro).
 * Per i sei stati, in chiaro e in scuro, a 390 e a 1280 px, in italiano, inglese e spagnolo: ER.1 lo stato della risposta (la
 * minima) e il titolo e il pulsante nella lingua chiesta; ER.2 nessuna violazione della CSP; ER.3 axe senza violazioni (la pagina
 * intera, anche il contenuto); ER.4 titolo, testo e pulsante a 4,5:1 sul loro sfondo; ER.5 l'anello del fuoco del pulsante, preso
 * col Tab, si vede (contorno o ombra) a 3:1 sullo sfondo; ER.6 niente scorrimento di lato. Una riga per pagina, lingua e controllo,
 * coi casi che non tornano. La console di Chromium dà «Failed to load resource … status of 404» per il documento stesso della
 * minima: non è un errore della pagina, e E.1 non lo conta.
 */
const STATI_D_ERRORE = [403, 404, 419, 429, 500, 503];
const documentiDErrore = [];
async function pagineDErrore(page) {
    const origine = new URL(indirizzo).origin;
    const lingue = Object.fromEntries(['it', 'en', 'es'].map((l) => [l, JSON.parse(readFileSync(new URL(`../resources/lingue/errori/${l}.json`, import.meta.url), 'utf8'))]));
    await page.addInitScript(() => {
        window.__uatViolazioni = [];
        document.addEventListener('securitypolicyviolation', (evento) => window.__uatViolazioni.push(`${evento.violatedDirective} ${evento.blockedURI}`));
    });
    page.on('console', (m) => m.type() === 'error' && /status of \d{3}/.test(m.text()) && /\/errore\/\d{3}/.test(m.location().url) && documentiDErrore.push(m.text()));
    const esiti = new Map();
    const annota = (tipo, lingua, id, buono, caso, prova) => {
        const chiave = `${tipo}|${lingua}|${id}`;
        const esito = esiti.get(chiave) ?? { casi: 0, falliti: [] };
        esito.casi += 1;
        if (!buono) esito.falliti.push(`${caso}: ${prova}`);
        esiti.set(chiave, esito);
    };
    for (const lingua of ['it', 'en', 'es']) {
        for (const tipo of ['minima', 'cornice']) {
            for (const tema of ['light', 'dark']) {
                await page.emulateMedia({ colorScheme: tema });
                for (const [larghezza, altezza] of [[390, 844], [1280, 800]]) {
                    await page.setViewportSize({ width: larghezza, height: altezza });
                    for (const stato of STATI_D_ERRORE) {
                        // #5632: il 404 nel CRM porta alla home del CRM e lo dice; il 403 senza modulo, a zr-home.
                        const modulo = stato === 404 ? '&modulo=crm' : '';
                        const dove = tipo === 'minima'
                            ? `${origine}/errore/${stato}?lingua=${lingua}${modulo}`
                            : `${origine}/layout.html?pagina=errore&stato=${stato}&lingua=${lingua}${modulo}${tema === 'dark' ? '&theme=dark' : ''}`;
                        const caso = `${stato} ${tema} ${larghezza}`;
                        const risposta = await vai(page, dove, { waitUntil: 'networkidle' });
                        const titolo = tipo === 'minima' ? '.zr-errore-titolo' : 'main h1';
                        const pulsante = tipo === 'minima' ? '.zr-errore-azione' : 'main .zr-btn-primary';
                        await page.waitForSelector(pulsante, { timeout: 15000 });
                        await pausa(200);
                        const testi = lingue[lingua];
                        const visti = await page.evaluate(([t, p]) => ({ titolo: document.querySelector(t)?.textContent?.trim(), azione: document.querySelector(p)?.textContent?.trim(), lang: document.documentElement.lang }), [titolo, pulsante]);
                        const attesa = testi[{ 403: 'backTo.home', 404: 'backTo.crm' }[stato] ?? 'retry'];
                        const codice = risposta?.status();
                        annota(tipo, lingua, 'ER.1', visti.titolo === testi[`${stato}.title`] && visti.azione === attesa && (tipo !== 'minima' || (codice === stato && visti.lang === lingua)), caso, `${codice} «${visti.titolo}» «${visti.azione}» lang=${visti.lang}`);
                        // Il fuoco sul pulsante col Tab, perché l'anello è quello di :focus-visible.
                        for (let volta = 0; volta < 40; volta += 1) {
                            await page.keyboard.press('Tab');
                            if (await page.evaluate((p) => document.activeElement === document.querySelector(p), pulsante)) break;
                        }
                        const misura = await page.evaluate(([t, p]) => {
                            const rgba = (testo) => {
                                const numeri = (testo.match(/[\d.]+/g) ?? []).map(Number);
                                return numeri.length >= 3 ? [...numeri.slice(0, 3), numeri.length > 3 ? numeri[3] : 1] : null;
                            };
                            const sfondoDi = (elemento) => {
                                for (let e = elemento; e; e = e.parentElement) {
                                    const c = rgba(getComputedStyle(e).backgroundColor);
                                    if (c && c[3] > 0) return c;
                                }
                                return matchMedia('(prefers-color-scheme: dark)').matches && getComputedStyle(document.documentElement).colorScheme.includes('dark') ? [0, 0, 0, 1] : [255, 255, 255, 1];
                            };
                            const luce = (colore) => {
                                const [r, g, b] = colore.slice(0, 3).map((canale) => {
                                    const c = canale / 255;
                                    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
                                });
                                return 0.2126 * r + 0.7152 * g + 0.0722 * b;
                            };
                            const rapporto = (a, b) => {
                                if (!a || !b) return 0;
                                const [x, y] = [luce(a), luce(b)].sort((m, n) => m - n);
                                return Math.round(((y + 0.05) / (x + 0.05)) * 100) / 100;
                            };
                            const h1 = document.querySelector(t);
                            const frase = h1?.parentElement?.querySelector('p') ?? null;
                            const azione = document.querySelector(p);
                            const fondoAzione = sfondoDi(azione.parentElement);
                            const stile = getComputedStyle(azione);
                            const ombra = stile.boxShadow !== 'none' ? rgba(stile.boxShadow) : null;
                            const contorno = stile.outlineStyle !== 'none' && parseFloat(stile.outlineWidth) > 0 ? rgba(stile.outlineColor) : null;
                            return {
                                fuoco: document.activeElement === azione,
                                titolo: rapporto(rgba(getComputedStyle(h1).color), sfondoDi(h1)),
                                testo: frase ? rapporto(rgba(getComputedStyle(frase).color), sfondoDi(frase)) : 0,
                                pulsante: rapporto(rgba(stile.color), sfondoDi(azione)),
                                anello: Math.max(contorno ? rapporto(contorno, fondoAzione) : 0, ombra ? rapporto(ombra, fondoAzione) : 0),
                                comeAnello: contorno ? `contorno ${stile.outlineWidth} ${stile.outlineColor}` : (ombra ? `ombra ${stile.boxShadow}` : 'nessuno'),
                                violazioni: window.__uatViolazioni ?? [],
                                // Dalla v5.88.0 (voce #5071) la minima prende lo stile dal suo foglio, non da un <style>.
                                stili: document.querySelectorAll('style').length,
                                foglio: [...document.styleSheets].some((foglio) => { try { return /\/zr-core\/errore-stile/.test(foglio.href ?? '') && foglio.cssRules.length > 0; } catch { return false; } }),
                                largo: document.documentElement.scrollWidth,
                            };
                        }, [titolo, pulsante]);
                        annota(tipo, lingua, 'ER.2', misura.violazioni.length === 0 && (tipo !== 'minima' || (!!risposta?.headers()['content-security-policy'] && !/sha256-|unsafe-inline/.test(risposta.headers()['content-security-policy']) && misura.stili === 0 && misura.foglio)), caso, misura.violazioni.join(' | ') || (tipo === 'minima' ? `CSP ${risposta?.headers()['content-security-policy'] ?? 'assente'}, <style> ${misura.stili}, foglio ${misura.foglio}` : ''));
                        const { cornice, pagina: delContenuto } = await violazioni(page);
                        const tutte = [...cornice, ...delContenuto];
                        annota(tipo, lingua, 'ER.3', tutte.length === 0, caso, tutte.join(', '));
                        annota(tipo, lingua, 'ER.4', misura.titolo >= 4.5 && misura.testo >= 4.5 && misura.pulsante >= 4.5, caso, `titolo ${misura.titolo}:1, testo ${misura.testo}:1, pulsante ${misura.pulsante}:1`);
                        annota(tipo, lingua, 'ER.5', misura.fuoco && misura.anello >= 3, caso, `fuoco ${misura.fuoco}, ${misura.comeAnello}, ${misura.anello}:1`);
                        annota(tipo, lingua, 'ER.6', misura.largo <= larghezza, caso, `scrollWidth ${misura.largo}`);
                        if (lingua === 'it' || stato === 404) {
                            await page.screenshot({ path: join(cartella, `errore-${tipo}-${stato}-${lingua}-${tema}-${larghezza}.png`), fullPage: true });
                        }
                    }
                }
            }
        }
    }
    const nomi = { 'ER.1': 'lo stato della risposta, il titolo e il pulsante nella lingua chiesta', 'ER.2': 'nessuna violazione della CSP', 'ER.3': 'axe senza violazioni', 'ER.4': 'titolo, testo e pulsante a 4,5:1', 'ER.5': "l'anello del fuoco del pulsante si vede a 3:1", 'ER.6': 'niente scorrimento di lato' };
    for (const [chiave, { casi, falliti }] of esiti) {
        const [tipo, lingua, id] = chiave.split('|');
        scrivi(falliti.length ? '❌' : '✅', id, `pagina d'errore ${tipo}, ${lingua}: ${nomi[id]}`, falliti.length ? falliti.slice(0, 4).join(' · ') : `${casi} casi (sei stati, chiaro e scuro, 390 e 1280 px)`);
    }
}

/**
 * SC (dalla voce 4258, richiesta 344): nessuna fila scorre di lato, sulla pagina di prova `schede.html`. SC.1 a 320, 390 e 720 px
 * nessun elemento delle file scorre, la pagina non è più larga della finestra e nessun comando esce dal suo riquadro; SC.2 a 320 e
 * 390 px le schede che non entrano sono un pulsante con la scelta e il contatore, due schede corte restano schede, a 720 e a
 * 1280 px le viste sono schede; SC.3 la tastiera sul pulsante (↓ apre l'elenco con la scelta segnata, Invio sceglie e il fuoco
 * torna al pulsante, Esc chiude); SC.4 coi colori forzati la scelta ha un contorno, e al tocco il pulsante è alto almeno 44 px.
 * DN (dalla voce 4259, richiesta 345): DN.2-DN.5 le schede nella `FilterBar` (`views`) su una riga solo quando ci stanno intere,
 * sulla stessa pagina; DN.1 il percorso della cornice alto 22 px col mouse, su `layout.html?pagina=percorso`.
 */
async function schede(page, apri) {
    const scelte = [];
    page.on('console', (m) => m.text().startsWith('UAT scheda') && scelte.push(m.text()));
    await apri(indirizzo);
    await page.waitForSelector('[data-caso="filtri"] .zr-filterbar', { timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    await pausa(300);
    const misura = () =>
        page.evaluate(() => {
            const scorrono = [...document.querySelectorAll('[data-caso] *')]
                .filter((e) => e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX) && e.getClientRects().length)
                .map((e) => `${e.closest('[data-caso]').dataset.caso} ${e.scrollWidth}/${e.clientWidth}`);
            const fuori = [];
            const forma = {};
            for (const caso of document.querySelectorAll('[data-caso]')) {
                const r = caso.getBoundingClientRect();
                for (const b of caso.querySelectorAll('button')) {
                    const q = b.getBoundingClientRect();
                    if (getComputedStyle(b).visibility !== 'hidden' && q.width && (q.right > r.right + 1 || q.left < r.left - 1)) fuori.push(`${caso.dataset.caso} «${b.textContent}»`);
                }
                const lista = caso.querySelector('[role="tablist"]');
                const menu = caso.querySelector('[aria-haspopup="menu"]');
                if (lista) {
                    // la forma segue la misura: menu se e solo se la fila delle schede è più larga dello spazio che ha
                    const largaQuanto = lista.scrollWidth > lista.parentElement.clientWidth + 0.5;
                    forma[caso.dataset.caso] = (menu ? `menu «${menu.textContent}»` : getComputedStyle(lista).visibility === 'hidden' ? 'nascoste' : 'schede') + (largaQuanto === !!menu ? '' : ' (non segue la misura)');
                }
            }
            return { scorrono, fuori, forma, pagina: document.documentElement.scrollWidth - innerWidth };
        });
    const forme = {};
    for (const larghezza of [320, 390, 720, 1280]) {
        await page.setViewportSize({ width: larghezza, height: 800 });
        await pausa(250);
        const m = await misura();
        forme[larghezza] = m.forma;
        if (larghezza < 1280) {
            scrivi(m.scorrono.length || m.fuori.length || m.pagina > 0 ? '❌' : '✅', 'SC.1', `a ${larghezza} px nessuna fila scorre di lato e nessun comando esce dal suo riquadro`, `scorrono ${m.scorrono.join(', ') || 'nessuna'}, fuori ${m.fuori.join(', ') || 'nessuno'}, pagina +${m.pagina}`);
        }
        if (larghezza <= 390) await page.screenshot({ path: join(cartella, `schede-${larghezza}.png`), fullPage: true });
    }
    const comeMenu = (f) => /^menu «(UAT Viste: )?UAT Tutti/.test(f.sottolineate ?? '') && /^menu «(UAT Periodo: )?UAT 7 giorni/.test(f.segmentate ?? '') && f.poche === 'schede';
    scrivi(
        comeMenu(forme[320]) && comeMenu(forme[390]) && forme[1280].sottolineate === 'schede' && forme[1280].segmentate === 'schede' && !JSON.stringify(forme).includes('non segue') ? '✅' : '❌',
        'SC.2',
        'a 320 e 390 px le schede che non entrano sono un pulsante con la scelta e il contatore, due corte restano schede; a 1280 px sono schede; a ogni larghezza il menu c\'è se e solo se le schede non entrano',
        JSON.stringify(forme),
    );

    await page.setViewportSize({ width: 390, height: 800 });
    await pausa(250);
    const pulsante = '[data-caso="sottolineate"] [aria-haspopup="menu"]';
    await page.focus(pulsante);
    await page.keyboard.press('ArrowDown');
    await pausa(200);
    const aperto = await page.evaluate((sel) => {
        const menu = document.querySelector('.zr-menu');
        return menu
            ? { voci: [...menu.querySelectorAll('[role="menuitemradio"]')].map((v) => v.textContent + (v.getAttribute('aria-checked') === 'true' ? ' ✓' : '')), espanso: document.querySelector(sel).getAttribute('aria-expanded'), fuoco: menu.contains(document.activeElement) }
            : null;
    }, pulsante);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await pausa(200);
    const scelto = await page.evaluate((sel) => ({ menu: !!document.querySelector('.zr-menu'), fuoco: document.activeElement === document.querySelector(sel), testo: document.querySelector(sel)?.textContent }), pulsante);
    await page.keyboard.press('Enter');
    await pausa(200);
    await page.keyboard.press('Escape');
    await pausa(200);
    const chiuso = await page.evaluate((sel) => ({ menu: !!document.querySelector('.zr-menu'), fuoco: document.activeElement === document.querySelector(sel) }), pulsante);
    scrivi(
        aperto && aperto.voci.length === 6 && aperto.voci[0].endsWith(' ✓') && aperto.espanso === 'true' && aperto.fuoco && !scelto.menu && scelto.fuoco && /UAT Assegnati a me/.test(scelto.testo ?? '') && scelte.includes('UAT scheda viste miei') && !chiuso.menu && chiuso.fuoco ? '✅' : '❌',
        'SC.3',
        'la tastiera sul pulsante: ↓ apre l\'elenco con la scelta segnata, Invio sceglie e il fuoco torna al pulsante, Esc chiude',
        `voci ${aperto ? aperto.voci.join(' | ') : 'menu non aperto'}; dopo Invio «${scelto.testo}», fuoco sul pulsante ${scelto.fuoco}; console ${scelte.join(', ') || 'niente'}; dopo Esc menu ${chiuso.menu}`,
    );

    await page.emulateMedia({ forcedColors: 'active' });
    await pausa(150);
    const contorno = await page.evaluate((sel) => { const s = getComputedStyle(document.querySelector(sel)); return `${s.outlineStyle} ${s.outlineWidth}`; }, pulsante);
    await page.emulateMedia({ forcedColors: 'none' });
    let dito = '➖ (nessun contesto col tocco)';
    let altezza = 44;
    if (telefonoNuovo) {
        const telefono = await telefonoNuovo();
        await vai(telefono, page.url());
        await telefono.waitForSelector(pulsante, { timeout: 15000 });
        altezza = await telefono.evaluate((sel) => document.querySelector(sel).getBoundingClientRect().height, pulsante);
        dito = `${Math.round(altezza)} px`;
        await telefono.context().close();
    }
    scrivi(!/none/.test(contorno) && altezza >= 44 ? '✅' : '❌', 'SC.4', 'coi colori forzati la scelta ha un contorno, e al tocco il pulsante è alto almeno 44 px', `contorno ${contorno}, al tocco ${dito}`);

    // DN (voce 4259, richiesta 345): le schede nella barra dei filtri stanno sulla stessa riga solo quando ci stanno intere
    const barra = (caso) => page.evaluate((c) => {
        const f = document.querySelector(`[data-caso="${c}"] .zr-filterbar`), t = f.querySelector('.zr-filter-tools').getBoundingClientRect();
        const comandi = [...f.querySelectorAll('button, select, input, [role="tab"]')].filter((e) => e.getClientRects().length && !e.closest('.is-measure'));
        return {
            riga: f.classList.contains('is-one-row'), menu: !!f.querySelector('.zr-tabs-fit.is-menu'), alta: Math.round(f.getBoundingClientRect().height), larga: f.clientWidth,
            stretti: comandi.filter((e) => e.getBoundingClientRect().width < 24).length,
            fuori: [...f.querySelectorAll('.zr-filter-tools select, .zr-filter-tools button, .zr-filter-tools input')].filter((e) => e.getBoundingClientRect().right > t.right + 1).length,
            md: [...document.querySelectorAll('[data-caso="testata"] .zr-page-actions .zr-btn-md')].map((e) => Math.round(e.getBoundingClientRect().height)),
        };
    }, caso);
    const misure = {};
    for (const larghezza of [1920, 1600, 1200, 800]) {
        await page.setViewportSize({ width: larghezza, height: 900 });
        await pausa(300);
        misure[larghezza] = { elenco: await barra('elenco'), lunghi: await barra('lunghi') };
    }
    const e = misure[1920].elenco;
    scrivi(e.riga && e.alta <= 40 && !e.menu && e.md.length && e.md.every((h) => h === 32) ? '✅' : '❌', 'DN.2',
        'a 1920 px, col mouse, schede, ricerca, filtri e azioni su una riga da 40 px, le schede come linguette; i pulsanti md della testata alti 32',
        JSON.stringify({ ...e, md: e.md.join('/') }));
    const s12 = misure[1200].elenco, s8 = misure[800].elenco;
    scrivi(s12.riga && s12.larga < 1192 && s12.alta <= 40 && !s8.riga && [s12, s8].every((m) => !m.menu && !m.stretti && !m.fuori) ? '✅' : '❌', 'DN.3',
        'sotto i 1192 px di barra la riga unica resta dove tutto ci sta intero (finestra a 1200 px) e non dove non ci sta (a 800): le schede restano linguette, niente esce',
        JSON.stringify({ 1200: s12, 800: s8 }));
    const l16 = misure[1600].lunghi, l19 = misure[1920].lunghi;
    scrivi(!l16.riga && l19.riga && [l16, l19].every((m) => !m.menu && !m.stretti && !m.fuori) ? '✅' : '❌', 'DN.4',
        'coi filtri dalle etichette lunghe la riga unica c\'è solo dove tutto ci sta intero (a 1600 px due righe, a 1920 una): le schede restano linguette, nessun comando sotto i 24 px, niente esce',
        JSON.stringify({ 1600: l16, 1920: l19 }));
    let toccoDN = '➖ (nessun contesto col tocco)', toccoOk = true;
    if (telefonoNuovo) {
        const telefono = await telefonoNuovo();
        await vai(telefono, page.url());
        await telefono.waitForSelector('[data-caso="elenco"] .zr-filterbar', { timeout: 15000 });
        const t = await telefono.evaluate(() => {
            const f = document.querySelector('[data-caso="elenco"] .zr-filterbar');
            // un pulsante si prende sull'area del suo ::after (44 px al tocco), anche dove è alto 40
            const alti = [...f.querySelectorAll('input, button, [role="tab"]')].filter((e) => e.getClientRects().length && !e.closest('.is-measure')).map((e) => Math.round(Math.max(e.getBoundingClientRect().height, parseFloat(getComputedStyle(e, '::after').height) || 0)));
            return { minimo: Math.min(...alti), quanti: alti.length };
        });
        toccoOk = t.minimo >= 44;
        toccoDN = `${t.quanti} comandi, il più basso ${t.minimo} px`;
        await telefono.context().close();
    }
    scrivi(toccoOk ? '✅' : '❌', 'DN.5', 'al tocco ricerca, schede e pulsanti della barra restano alti almeno 44 px', toccoDN);
    await controllaAxe(page, 'A.3', 'schede a 390 px');

    // DN.1 (voce 4259, richiesta 345): col mouse il percorso della cornice è una riga alta 22 px e il corpo parte 4 px sotto
    await page.setViewportSize({ width: 1280, height: 800 });
    await vai(page, new URL('layout.html?pagina=percorso', page.url()).href);
    const riga = await page.waitForSelector('.zr-shell > main > .zr-crumbbar', { timeout: 15000 }).then(() => page.evaluate(() => {
        const barra = document.querySelector('.zr-shell > main > .zr-crumbbar'), corpo = document.querySelector('.zr-shell > main.has-crumbs:not(.is-flush) > .zr-main-body');
        return { alta: Math.round(barra.getBoundingClientRect().height), sopra: corpo ? getComputedStyle(corpo).paddingTop : 'nessun corpo' };
    })).catch(() => null);
    scrivi(riga && riga.alta === 22 && riga.sopra === '4px' ? '✅' : '❌', 'DN.1', 'col mouse il percorso della cornice è alto 22 px e il corpo parte 4 px sotto (layout.html?pagina=percorso)', riga ? `percorso ${riga.alta} px, corpo ${riga.sopra} sotto` : 'la pagina non ha il percorso');
}

/**
 * RP (dalla v5.2.0, voce #3847): la barra di ripiego, quella della pagina senza i dati della cornice, a 1280 e 390 px e a 320 px
 * col testo al 200% (WCAG 1.4.10 e 1.4.4). RP.1 niente scorrimento di lato: né la pagina, né la barra, né la sua nav, e ogni voce
 * sta dentro la barra; RP.2 nessuna voce coperta: al centro e in quattro punti interni di ogni pulsante della barra il pulsante è
 * il primo elemento; RP.3 a 1280 px la barra è una riga alta quanto la topbar, come prima, e RP.3b lo stesso col `border-box` del
 * preflight di Tailwind 4 dei moduli (dalla v5.2.1). Il testo al 200% raddoppia il corpo di
 * ogni elemento e le interlinee in px (i font del pacchetto sono in px: la radice a 32 px non cambierebbe niente), come
 * `testi390.cjs` di zr-crm, da cui viene la misura della voce.
 */
async function nomeDelModulo(page, apri) {
    await page.setViewportSize({ width: 320, height: 640 });
    await apri(indirizzo);
    await page.waitForSelector('.zr-top-menu .zr-top-product', { timeout: 15000 });
    await pausa(500);
    // NM.4: al 100% un nome che ci sta non si accorcia: prima escono le azioni del modulo (zr-pm-ac 30/12, regressione della prima R19).
    for (const nome of ['CRM', 'Board', 'Bookings']) {
        const m = await page.evaluate(async (n) => { const prodotto = document.querySelector('.zr-top-product'); prodotto.textContent = n; await new Promise((fatto) => setTimeout(fatto, 300)); return { vista: prodotto.clientWidth, piena: prodotto.scrollWidth, pagina: document.documentElement.scrollWidth }; }, nome);
        scrivi(m.piena <= m.vista && m.pagina <= 320 ? '✅' : '❌', 'NM.4', `a 320 px col testo al 100% «${nome}» resta intero e la barra sta nella finestra`, `${m.vista}/${m.piena} px, pagina ${m.pagina}`);
    }
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    await pausa(500);
    for (const nome of ['Bookings', 'Reservas', 'Prenotazioni', 'Amministrazione', 'CRM']) {
        const m = await page.evaluate((n) => {
            const menu = document.querySelector('.zr-top-menu');
            const prodotto = menu.querySelector('.zr-top-product');
            prodotto.textContent = n;
            menu.dispatchEvent(new Event('pointerover', { bubbles: true }));
            return { pagina: document.documentElement.scrollWidth, menu: menu.getBoundingClientRect().width, tagliato: prodotto.scrollWidth > prodotto.clientWidth, puntini: getComputedStyle(prodotto).textOverflow, title: menu.title, testo: menu.textContent.trim() };
        }, nome);
        scrivi(m.pagina <= 320 ? '✅' : '❌', 'NM.1', `a 320 px col testo al 200% «${nome}» non porta la barra oltre la finestra (R19)`, `${m.pagina} px`);
        scrivi(m.menu >= 44 && m.testo === nome && m.puntini === 'ellipsis' ? '✅' : '❌', 'NM.2', `«${nome}»: il pulsante resta da 44 px, si accorcia con «…» e il suo testo è il nome intero`, `${Math.round(m.menu)} px, ${m.puntini}, «${m.testo}»`);
        scrivi(m.title === '' ? '✅' : '❌', 'NM.3', `«${nome}»: il pulsante non ha il \x60title\x60 (linea guida 10, lotto 0689; voce #6103)`, `tagliato ${m.tagliato}, title «${m.title}»`);
    }
    await page.screenshot({ path: join(cartella, 'nome-del-modulo-320-200.png') });
    // NM.5-NM.8 (voce #6103, richiesta 663): il nome accorciato si legge intero nel suggerimento del design system, col mouse, col
    // fuoco da tastiera e col dito tenuto fermo; un nome che ci sta non ne ha.
    const suggerimenti = () => page.evaluate(() => [...document.querySelectorAll('.zr-tooltip')].filter((t) => t.getBoundingClientRect().width > 0 && getComputedStyle(t).visibility !== 'hidden' && getComputedStyle(t).opacity !== '0').map((t) => t.textContent.trim()));
    const nomina = (n) => page.evaluate((n) => { document.querySelector('.zr-top-product').textContent = n; }, n);
    const lungo = 'Amministrazione';
    await nomina(lungo);
    await page.mouse.move(5, 630);
    await pausa(400);
    await page.hover('.zr-top-menu');
    await pausa(900);
    let visti = await suggerimenti();
    scrivi(visti.includes(lungo) ? '✅' : '❌', 'NM.5', `col mouse il nome accorciato «${lungo}» si legge intero nel suggerimento`, `«${visti.join(' | ')}»`);
    await page.mouse.move(5, 630);
    await pausa(600);
    await page.evaluate(() => { document.activeElement?.blur?.(); window.scrollTo(0, 0); });
    let arrivato = false;
    for (let volta = 0; volta < 20 && !arrivato; volta++) {
        await page.keyboard.press('Tab');
        arrivato = await page.evaluate(() => !!document.activeElement?.matches('.zr-top-menu'));
    }
    await pausa(600);
    visti = await suggerimenti();
    scrivi(arrivato && visti.includes(lungo) ? '✅' : '❌', 'NM.6', `col fuoco da tastiera il nome accorciato «${lungo}» si legge intero nel suggerimento`, `fuoco ${arrivato}, «${visti.join(' | ')}»`);
    await page.keyboard.press('Escape');
    await page.evaluate(() => document.activeElement?.blur?.());
    await pausa(600);
    visti = await page.evaluate(async () => {
        const menu = document.querySelector('.zr-top-menu');
        const { x, y, width, height } = menu.getBoundingClientRect();
        const dove = { bubbles: true, cancelable: true, composed: true, pointerType: 'touch', isPrimary: true, pointerId: 7, clientX: x + width / 2, clientY: y + height / 2 };
        menu.dispatchEvent(new PointerEvent('pointerdown', dove));
        await new Promise((fatto) => setTimeout(fatto, 800));
        const letti = [...document.querySelectorAll('.zr-tooltip')].filter((t) => t.getBoundingClientRect().width > 0 && getComputedStyle(t).visibility !== 'hidden' && getComputedStyle(t).opacity !== '0').map((t) => t.textContent.trim());
        menu.dispatchEvent(new PointerEvent('pointerup', dove));
        return letti;
    });
    scrivi(visti.includes(lungo) ? '✅' : '❌', 'NM.7', `col dito tenuto fermo il nome accorciato «${lungo}» si legge intero nel suggerimento`, `«${visti.join(' | ')}»`);
    await pausa(600);
    await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
    await nomina('CRM');
    await page.mouse.move(5, 630);
    await pausa(600);
    await page.hover('.zr-top-menu');
    await pausa(900);
    visti = await suggerimenti();
    scrivi(visti.length === 0 ? '✅' : '❌', 'NM.8', 'col mouse un nome che ci sta («CRM», testo al 100%) non ha il suggerimento', `«${visti.join(' | ')}»`);
}

async function barraDiRipiego(page, apri) {
    for (const [larghezza, doppio] of [[1280, false], [390, false], [320, true]]) {
        await page.setViewportSize({ width: larghezza, height: 800 });
        await apri(indirizzo);
        await page.waitForSelector('header nav button', { timeout: 15000 });
        await pausa(300);
        if (doppio) {
            await page.evaluate(() => {
                const elementi = [document.documentElement, ...document.body.querySelectorAll('*')];
                const letti = elementi.map((el) => {
                    const stile = getComputedStyle(el);
                    return [parseFloat(stile.fontSize), /px$/.test(stile.lineHeight) ? parseFloat(stile.lineHeight) : null];
                });
                elementi.forEach((el, i) => {
                    el.style.setProperty('font-size', `${letti[i][0] * 2}px`, 'important');
                    if (letti[i][1] !== null) el.style.setProperty('line-height', `${letti[i][1] * 2}px`, 'important');
                });
            });
            await pausa(200);
        }
        const vista = `${larghezza} px${doppio ? ' col testo al 200%' : ''}`;
        const misura = await page.evaluate(() => {
            const barra = document.querySelector('header');
            const nav = barra.querySelector('nav');
            const b = barra.getBoundingClientRect();
            const pulsanti = [...barra.querySelectorAll('button')];
            const fuori = pulsanti.filter((p) => { const r = p.getBoundingClientRect(); return r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1; });
            const coperti = pulsanti.flatMap((p) => {
                const r = p.getBoundingClientRect();
                const sopra = [[0.5, 0.5], [0.25, 0.5], [0.75, 0.5], [0.5, 0.25], [0.5, 0.75]]
                    .map(([x, y]) => document.elementFromPoint(r.left + r.width * x, r.top + r.height * y))
                    .filter((el) => !el || !(el === p || p.contains(el)));
                return sopra.length ? [`${p.textContent.trim()} sotto ${sopra[0]?.className || sopra[0]?.tagName || 'niente'} (${sopra.length}/5)`] : [];
            });
            const prova = document.createElement('div');
            prova.style.height = 'var(--topbar-height)';
            document.body.append(prova);
            const topbar = prova.getBoundingClientRect().height;
            prova.remove();
            const righe = new Set(pulsanti.map((p) => Math.round(p.getBoundingClientRect().top))).size;
            return {
                pagina: [document.documentElement.scrollWidth, document.documentElement.clientWidth],
                barra: [barra.scrollWidth, barra.clientWidth],
                nav: [nav.scrollWidth, nav.clientWidth],
                fuori: fuori.map((p) => p.textContent.trim()),
                coperti,
                voci: pulsanti.length,
                altezza: b.height,
                topbar,
                righe,
                // RP.4: il margine della pagina sotto la barra, contro quello che `.zr-main` ha alla stessa finestra.
                ...(() => {
                    const pagina = document.querySelector('header + main');
                    const intera = document.createElement('div');
                    intera.className = 'zr-main';
                    document.body.append(intera);
                    const di = (el) => { const s = getComputedStyle(el); return [s.paddingTop, s.paddingRight, s.paddingLeft, s.paddingBottom].join(' '); };
                    const margini = { margine: pagina && di(pagina), atteso: di(intera) };
                    intera.remove();
                    return margini;
                })(),
            };
        });
        const largo = ([serve, ha]) => serve > ha + 1;
        scrivi(!largo(misura.pagina) && !largo(misura.barra) && !largo(misura.nav) && misura.fuori.length === 0 ? '✅' : '❌', 'RP.1', `a ${vista} la barra di ripiego non scorre di lato e ogni voce sta dentro la barra (#3847)`, `pagina ${misura.pagina.join('/')}, barra ${misura.barra.join('/')}, nav ${misura.nav.join('/')}${misura.fuori.length ? `, fuori: ${misura.fuori.join(', ')}` : ''}`);
        scrivi(misura.voci > 1 && misura.coperti.length === 0 ? '✅' : '❌', 'RP.2', `a ${vista} nessuna voce della barra di ripiego è coperta (#3847)`, misura.coperti.length ? misura.coperti.join('; ') : `${misura.voci} pulsanti, 5 punti l'uno`);
        scrivi(misura.margine === misura.atteso ? '✅' : '❌', 'RP.4', `a ${vista} la pagina sotto la barra di ripiego ha il margine della cornice intera (#5398)`, `${misura.margine} (.zr-main ${misura.atteso})`);
        if (larghezza === 1280) {
            scrivi(misura.righe === 1 && Math.abs(misura.altezza - misura.topbar) <= 1 ? '✅' : '❌', 'RP.3', 'a 1280 px la barra di ripiego è una riga alta quanto la topbar (#3847)', `righe ${misura.righe}, altezza ${misura.altezza} (topbar ${misura.topbar})`);
            // RP.3b (v5.2.1, R1 della revisione della v5.2.0): i moduli hanno il preflight di Tailwind 4, che mette `border-box` a
            // tutto; la pagina di prova no. Qui lo si fa come lui, a ogni elemento che non lo dice da sé, e la barra si rimisura.
            const conPreflight = await page.evaluate(() => {
                document.querySelectorAll('*').forEach((el) => { if (!el.style.boxSizing) el.style.boxSizing = 'border-box'; });
                return document.querySelector('header').getBoundingClientRect().height;
            });
            scrivi(Math.abs(conPreflight - misura.topbar) <= 1 ? '✅' : '❌', 'RP.3b', 'a 1280 px, col border-box del preflight di Tailwind 4, la barra di ripiego è alta quanto la topbar (R1 della revisione della v5.2.0)', `altezza ${conPreflight} (topbar ${misura.topbar})`);
            await apri(indirizzo);
            await page.waitForSelector('header nav button', { timeout: 15000 });
            // Solo la barra: la pagina sotto è del modulo (quella di prova non ha un `main`, e ogni suo paragrafo sarebbe «region»).
            await page.evaluate(axe);
            const dellaBarra = await page.evaluate(async () => (await window.axe.run({ include: [['header']] }, { resultTypes: ['violations'], preload: false })).violations.flatMap((regola) => regola.nodes.map((nodo) => `${regola.id}(${regola.impact}) ${nodo.target.join(' ')}`)));
            scrivi(dellaBarra.length ? '❌' : '✅', 'RP.A', 'axe a 1280 px sulla barra di ripiego: nessuna violazione', dellaBarra.join(', ') || '0 violazioni');
        }
        await page.screenshot({ path: join(cartella, `ripiego-${larghezza}${doppio ? '-200' : ''}.png`) });
    }
}

/**
 * Il testo al 200% (WCAG 1.4.4) come lo misurano i moduli: ogni `font-size`, `line-height` e `font` in px dei fogli della pagina
 * raddoppia, e con loro gli stili sugli elementi. Si cambiano le regole e non gli elementi, così anche i pannelli che si aprono
 * dopo (il cassetto, il profilo, la campanella) nascono al doppio. #3862.
 */
async function testoAlDoppio(page) {
    await page.evaluate(() => {
        const doppio = (valore) => valore.replace(/(-?\d*\.?\d+)px/g, (_, n) => `${parseFloat(n) * 2}px`);
        const raddoppia = (stile) => {
            for (const proprieta of ['font-size', 'line-height', 'font']) {
                const valore = stile.getPropertyValue(proprieta);
                if (/px/.test(valore)) stile.setProperty(proprieta, doppio(valore), stile.getPropertyPriority(proprieta));
            }
            // Dalla v5.32.0 (Segnale, lotto 0546) corpo e titoli prendono misura e interlinea dai token, `var(--text-body)` e
            // `var(--text-body--line-height)`: si raddoppiano i token in px, se no l'interlinea del corpo resta a 20 px sotto un
            // testo raddoppiato da una regola in px, e le righe si accavallano solo nella prova.
            for (const proprieta of [...stile].filter((nome) => /^--text-/.test(nome) && !/letter-spacing$/.test(nome))) {
                const valore = stile.getPropertyValue(proprieta);
                if (/px/.test(valore)) stile.setProperty(proprieta, doppio(valore), stile.getPropertyPriority(proprieta));
            }
        };
        const scorri = (regole) => {
            for (const regola of regole) {
                if (regola.style) raddoppia(regola.style);
                if (regola.cssRules) scorri(regola.cssRules);
            }
        };
        for (const foglio of [...document.styleSheets, ...(document.adoptedStyleSheets ?? [])]) {
            try { scorri(foglio.cssRules); } catch { /* un foglio di un'altra origine: non si legge */ }
        }
        document.querySelectorAll('[style]').forEach((el) => raddoppia(el.style));
        if (getComputedStyle(document.documentElement).fontSize === '16px') document.documentElement.style.fontSize = '32px';
    });
    await pausa(300);
}

/** Le misure della cornice nella pagina: ciò che esce dalla finestra, ciò che è tagliato, i campi e il loro contrasto. */
const MISURE_DELLA_CORNICE = () => {
    const COMANDI = 'a[href], button, input:not([type="hidden"]), select, textarea, [role="menuitem"], [role="tab"], [role="option"], [tabindex]:not([tabindex="-1"])';
    const dellaPagina = (el) => { const main = el.closest('main.zr-main'); return !!main && el !== main && !el.closest('.zr-crumbbar'); };
    // Visibile e non «solo per il lettore di schermo»: il «Salta al contenuto» fuori dal fuoco e `.zr-visually-hidden` sono 1×1 px.
    const visibile = (el) => { const r = el.getBoundingClientRect(); return el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !el.closest('[inert], [aria-hidden="true"], .zr-visually-hidden') && r.width > 2 && r.height > 2; };
    const nome = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''}${el.textContent?.trim() ? ` «${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)}»` : ''}`;
    const larghezza = document.documentElement.clientWidth;
    const comandi = [...document.querySelectorAll(COMANDI)].filter((el) => !dellaPagina(el) && visibile(el));
    // Nelle coordinate della pagina: se la pagina è già scorsa di lato, ciò che è a sinistra non è «fuori».
    const fuori = comandi.filter((el) => { const r = el.getBoundingClientRect(); return r.right + scrollX > larghezza + 1 || r.left + scrollX < -1; })
        .map((el) => { const r = el.getBoundingClientRect(); return `${nome(el)} ${Math.round(r.left + scrollX)}→${Math.round(r.right + scrollX)}`; });
    // Tagliato da un contenitore che nasconde ciò che esce (non uno che scorre: lì ci si arriva).
    const tagliati = comandi.flatMap((el) => {
        const r = el.getBoundingClientRect();
        for (let su = el.parentElement; su && su !== document.body; su = su.parentElement) {
            const s = getComputedStyle(su);
            if (/hidden|clip/.test(s.overflowX)) {
                const c = su.getBoundingClientRect();
                if (r.right > c.right + 1 || r.left < c.left - 1) return [`${nome(el)} oltre ${nome(su).split(' «')[0]} di ${Math.round(Math.max(r.right - c.right, c.left - r.left))} px`];
            }
        }
        return [];
    });
    // Testi coi puntini o nascosti: un elemento della cornice con testo suo, che nasconde ciò che esce, più largo dentro che fuori.
    const puntini = [...document.querySelectorAll('body *')].filter((el) => !dellaPagina(el) && visibile(el)
        && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
        && /hidden|clip/.test(getComputedStyle(el).overflowX) && el.scrollWidth > el.clientWidth + 1)
        .map((el) => `${nome(el)} ${el.scrollWidth}/${el.clientWidth}`);
    // Se la pagina scorre di lato senza comandi fuori, chi la allarga: gli elementi della cornice più esterni che escono a destra
    // (non dentro un contenitore che scorre o taglia: lì l'uscita non allarga la pagina), anche se coperti o `inert`, come le azioni
    // della barra sotto il campo della ricerca aperto: la pagina la allargano lo stesso.
    const esce = (el) => el.getBoundingClientRect().right + scrollX > larghezza + 1;
    const contenuto = (el) => { for (let su = el.parentElement; su && su !== document.body; su = su.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(su).overflowX)) return true; return false; };
    // Un elemento `fixed` (o dentro uno) sta nella finestra, non nella pagina: non la allarga, e coi conti della pagina sembrerebbe
    // spostato di quanto la pagina è già scorsa.
    const fisso = (el) => { for (let su = el; su && su !== document.body; su = su.parentElement) if (getComputedStyle(su).position === 'fixed') return true; return false; };
    const larghi = [...document.querySelectorAll('body *')].filter((el) => !dellaPagina(el) && el.checkVisibility() && el.getBoundingClientRect().width > 0 && !fisso(el) && esce(el) && !contenuto(el)
        && !(el.parentElement && el.parentElement !== document.body && esce(el.parentElement) && el.parentElement.checkVisibility()))
        .map((el) => { const r = el.getBoundingClientRect(); return `${nome(el)} ${Math.round(r.left + scrollX)}→${Math.round(r.right + scrollX)}`; });
    return {
        pagina: [document.documentElement.scrollWidth, larghezza],
        comandi: comandi.length,
        fuori,
        tagliati,
        puntini,
        larghi,
    };
};

/**
 * --accessibilita (#3862): la cornice a 320 px col testo al 200% (WCAG 1.4.10 e 1.4.4) a pannelli chiusi e aperti, a 1280 px col
 * testo al 200% (i testi tagliati), e a 1280 px il contrasto non testuale (1.4.11) dei campi e dell'anello di fuoco.
 */
async function accessibilitaDellaCornice(page, apri) {
    // Le misure da `uat-misure.mjs`, solo per questo giro: chi lancia lo script senza `--accessibilita` può avere il file solo (#4203).
    const { A_RIPOSO, ANELLO, CONTRASTI_DELLA_CORNICE, RICHIESTE_NOTE, dettaglioDelCampo } = await import('./uat-misure.mjs').catch((errore) => {
        throw new Error(`--accessibilita vuole uat-misure.mjs accanto a uat-cornice.mjs, dalla stessa cartella scripts/ del tag (${errore.message})`);
    });
    const conLaRichiesta = (righe) => righe.map((riga) => { const nota = RICHIESTE_NOTE.find(([chi]) => chi.test(riga)); return nota ? `${riga} [richiesta ${nota[1]}]` : riga; });
    const pannelli = [
        ['chiusa', null],
        ['cassetto', '.zr-shell .zr-top-menu'],
        ['profilo', '.zr-shell .zr-avatar-btn'],
        ['campanella', '.zr-shell .zr-bell'],
        ['ricerca', '.zr-shell .zr-search'],
    ];
    for (const [larghezza, conIPannelli] of [[320, true], [1280, false]]) {
        await page.setViewportSize({ width: larghezza, height: 800 });
        await apri(indirizzo);
        await page.waitForSelector('.zr-shell', { timeout: 15000 });
        await pausa(800);
        await testoAlDoppio(page);
        const vista = `a ${larghezza} px col testo al 200%`;
        for (const [quale, pulsante] of conIPannelli ? pannelli : pannelli.slice(0, 1)) {
            if (pulsante) {
                await page.keyboard.press('Escape');
                await pausa(200);
                const c = page.locator(pulsante).first();
                if (!(await c.count()) || !(await c.isVisible())) {
                    scrivi('➖', `AC.1 ${quale}`, `${vista} col pannello «${quale}» aperto`, 'il comando che lo apre non c\'è in questa pagina');
                    continue;
                }
                await c.click();
                await pausa(500);
            }
            const m = await page.evaluate(MISURE_DELLA_CORNICE);
            const scorre = m.pagina[0] > m.pagina[1] + 1;
            const difetti = conLaRichiesta([...m.fuori.map((f) => `fuori dalla finestra: ${f}`), ...m.tagliati.map((t) => `tagliato: ${t}`), ...(scorre && !m.fuori.length ? m.larghi.slice(0, 3).map((l) => `allarga la pagina: ${l}`) : [])]);
            if (larghezza === 320) {
                scrivi(!scorre && difetti.length === 0 ? '✅' : '❌', `AC.1 ${quale}`, `${vista}, pannello «${quale}»: la pagina non scorre di lato e ogni comando della cornice sta nella finestra`, `pagina ${m.pagina.join('/')}, ${m.comandi} comandi${difetti.length ? `; ${difetti.slice(0, 8).join('; ')}${difetti.length > 8 ? ` (e altri ${difetti.length - 8})` : ''}` : ''}`);
            }
            const puntini = conLaRichiesta(m.puntini);
            scrivi(puntini.length ? '❌' : '✅', `AC.2 ${larghezza} ${quale}`, `${vista}, pannello «${quale}»: nessun testo della cornice tagliato coi puntini o nascosto`, puntini.slice(0, 8).join('; ') || 'nessuno');
            await page.screenshot({ path: join(cartella, `accessibilita-${larghezza}-200-${quale}.png`) });
            if (larghezza === 320 && quale === 'chiusa') await controllaAxe(page, 'AC.A', `${vista}, a pannelli chiusi`);
        }
    }
    // Il contrasto non testuale, col testo com'è: i campi della cornice, poi l'anello di ogni fermata del Tab.
    await page.setViewportSize({ width: 1280, height: 800 });
    await apri(indirizzo);
    await page.waitForSelector('.zr-shell', { timeout: 15000 });
    await pausa(800);
    const { campi } = await page.evaluate(CONTRASTI_DELLA_CORNICE);
    for (const campo of campi) {
        scrivi(campo.rapporto >= 3 ? '✅' : '❌', `AC.3 ${campo.campo}`, 'a 1280 px il campo della cornice si distingue dal fondo: bordo o fondo almeno a 3:1', dettaglioDelCampo(campo));
    }
    if (!campi.length) scrivi('➖', 'AC.3', 'a 1280 px i campi della cornice', 'nessun campo visibile');
    await page.locator('body').focus();
    // Il puntatore in mezzo al contenuto, fuori dalla cornice, perché nessun suo comando sia letto «a riposo» con lo stile del
    // passaggio del mouse (R8); senza un `main` in pagina, nell'angolo in basso a destra.
    const contenuto = await page.locator('main.zr-main').first().boundingBox().catch(() => null);
    await page.mouse.move(contenuto ? contenuto.x + contenuto.width / 2 : 1279, contenuto ? contenuto.y + contenuto.height / 2 : 799);
    await page.evaluate(A_RIPOSO);
    const visti = new Map();
    for (let i = 0; i < 60; i++) {
        await page.keyboard.press('Tab');
        await pausa(60);
        const anello = await page.evaluate(ANELLO);
        if (!anello || anello.dellaPagina) continue;
        if (visti.has(anello.nome)) break;
        visti.set(anello.nome, anello);
    }
    // Un comando che `A_RIPOSO` non ha letto (montato dopo) non ha una misura che valga: è ❌ col suo segno, non un ✅ (R2).
    const deboli = [...visti.values()].filter((a) => a.rapporto < 3 || a.nonLetto).map((a) => (a.nonLetto ? { ...a, anello: `${a.anello}, a riposo non letto` } : a));
    scrivi(visti.size && !deboli.length ? '✅' : '❌', 'AC.4', 'a 1280 px ogni fermata del Tab nella cornice ha l\'anello di fuoco almeno a 3:1 sul fondo', deboli.length ? deboli.slice(0, 8).map((a) => `${a.nome}: ${a.anello} ${a.rapporto}:1`).join('; ') : `${visti.size} fermate`);
}

/**
 * TT (dalla v5.41.0, voce #4735 · T1.2, richiesta 398), su `layout.html?tocco=1&lingua=<l>` con `--testi-tabella`, a 1280 e a 390 px:
 * TT.1 la casella che sceglie tutte le righe della DataTable ha il nome della lingua della pagina («Seleziona questa pagina», «Select this page»,
 * «Seleccionar esta página», dalla richiesta 655); TT.2 nei nomi e nei testi della tabella non c'è il testo di un'altra lingua né una chiave (`selectAll`).
 * La lingua è il parametro `lingua` dell'indirizzo (senza: l'italiano).
 */
async function testiDellaTabella(page, apri) {
    const tutte = { it: 'Seleziona questa pagina', en: 'Select this page', es: 'Seleccionar esta página' };
    await apri(indirizzo);
    const lingua = new URL(indirizzo).searchParams.get('lingua') ?? 'it';
    const atteso = tutte[lingua];
    const altri = Object.entries(tutte).filter(([l]) => l !== lingua).map(([, testo]) => testo);
    for (const larghezza of [1280, 390]) {
        await page.setViewportSize({ width: larghezza, height: 900 });
        await page.waitForSelector('[data-uat="al-tocco"] table', { timeout: 15000 });
        const { nomi, testo } = await page.evaluate(() => {
            const sezione = document.querySelector('[data-uat="al-tocco"]');
            const nome = (e) => (e.getAttribute('aria-label') ?? e.labels?.[0]?.textContent ?? e.closest('label')?.textContent ?? '').trim();
            const visibili = [...sezione.querySelectorAll('input[type="checkbox"]')].filter((e) => e.closest('label, th, td, div')?.getClientRects().length);

            return { nomi: visibili.map(nome), testo: [sezione.innerText, ...[...sezione.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label'))].join(' | ') };
        });
        scrivi(nomi.includes(atteso) ? '✅' : '❌', 'TT.1', `a ${larghezza} px in «${lingua}» la casella che sceglie tutte le righe della DataTable si chiama «${atteso}» (richieste 398 e 655)`, `nomi delle caselle: ${nomi.slice(0, 4).join(' · ')}`);
        const estranei = [...altri.filter((t) => testo.includes(t)), ...(/\bselect(All|Row|RowName)\b/.test(testo) ? ['una chiave'] : [])];
        scrivi(estranei.length ? '❌' : '✅', 'TT.2', `a ${larghezza} px in «${lingua}» nella DataTable nessun testo di un'altra lingua né una chiave`, estranei.join(' · '));
    }
}

/**
 * TA (dalla v5.84.0, voce #4994, lotto 0587, richiesta 455), su `layout.html?azioni=1` con `--azioni`. A 1280 px col mouse, nella
 * DataTable più larga del suo riquadro da 600: TA.1 la colonna delle azioni di riga sta al bordo destro del riquadro, intestazione e
 * righe, a inizio corsa e a metà; TA.2 a metà corsa la cella ha il fondo della scheda e il bordo a sinistra, e il punto al centro della
 * prima cella cade sul suo pulsante, non sulla colonna che passa sotto; TA.3 a fine corsa niente fondo né bordo, come prima del lotto.
 * TA.4 la DataTable che ci sta resta com'era: nessuna cella ferma, nessun fondo. TA.5 a 390 px, sulle schede, nessuna cella ferma.
 */
async function azioniDellaTabella(page, apri) {
    const misura = (dove) => page.evaluate((dove) => {
        const scorre = document.querySelector(`[data-uat="${dove}"] .zr-table-scroll`);
        const bordo = scorre.getBoundingClientRect().left + scorre.clientLeft + scorre.clientWidth;
        const celle = [...scorre.querySelectorAll('.zr-td-act')];
        const prima = scorre.querySelector('tbody .zr-td-act');
        const r = prima.getBoundingClientRect();
        const sotto = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        const stile = getComputedStyle(prima);

        return {
            classi: scorre.className, celle: celle.length, ferme: celle.filter((cella) => getComputedStyle(cella).position === 'sticky' && getComputedStyle(cella).right !== 'auto').length,
            scarto: Math.max(...celle.map((cella) => Math.abs(cella.getBoundingClientRect().right - bordo))), fondo: stile.backgroundColor,
            bordoSinistro: getComputedStyle(prima, '::after').content !== 'none' || parseFloat(stile.borderLeftWidth) > 0,
            sulPulsante: !!sotto?.closest('.zr-td-act button'), scheda: getComputedStyle(document.documentElement).getPropertyValue('--surface-raised').trim(),
        };
    }, dove);
    const scorri = (dove, quanto) => page.evaluate(([dove, quanto]) => {
        const scorre = document.querySelector(`[data-uat="${dove}"] .zr-table-scroll`);
        scorre.scrollLeft = quanto === 'fine' ? scorre.scrollWidth : (scorre.scrollWidth - scorre.clientWidth) / 2;
    }, [dove, quanto]);
    await page.setViewportSize({ width: 1280, height: 900 });
    await apri(indirizzo);
    await page.waitForSelector('[data-uat="azioni-larga"] .zr-td-act', { timeout: 15000 });
    await page.locator('[data-uat="azioni-larga"]').scrollIntoViewIfNeeded();
    await page.mouse.move(1, 1);
    await pausa(300);
    const inizio = await misura('azioni-larga');
    await scorri('azioni-larga', 'meta');
    await pausa(300);
    const meta = await misura('azioni-larga');
    await page.screenshot({ path: join(cartella, 'azioni-meta-1280.png'), clip: await page.locator('[data-uat="azioni-larga"]').boundingBox() });
    await scorri('azioni-larga', 'fine');
    await pausa(300);
    const fine = await misura('azioni-larga');
    const ci = await misura('azioni-stretta');
    await page.screenshot({ path: join(cartella, 'azioni-1280.png'), fullPage: true });
    const trasparente = (fondo) => fondo === 'rgba(0, 0, 0, 0)' || fondo === 'transparent';
    scrivi(inizio.ferme === inizio.celle && meta.ferme === meta.celle && inizio.scarto <= 1 && meta.scarto <= 1 ? '✅' : '❌', 'TA.1',
        'a 1280 px nella DataTable più larga del riquadro la colonna delle azioni sta al bordo destro, intestazione e righe, a inizio corsa e a metà (richiesta 455)', JSON.stringify({ inizio, meta }));
    scrivi(/is-under/.test(meta.classi) && !trasparente(meta.fondo) && meta.bordoSinistro && meta.sulPulsante ? '✅' : '❌', 'TA.2',
        'a metà corsa la cella delle azioni ha il fondo e il bordo a sinistra, e il punto al centro cade sul suo pulsante', JSON.stringify(meta));
    scrivi(/is-wide/.test(fine.classi) && !/is-under/.test(fine.classi) && trasparente(fine.fondo) && fine.scarto <= 1 ? '✅' : '❌', 'TA.3',
        'a fine corsa la cella delle azioni resta al bordo, senza fondo né bordo, come prima del lotto', JSON.stringify(fine));
    scrivi(!/is-wide|is-under/.test(ci.classi) && ci.ferme === 0 && trasparente(ci.fondo) ? '✅' : '❌', 'TA.4',
        'la DataTable che ci sta resta com\'era: nessuna cella ferma, nessun fondo', JSON.stringify(ci));
    await page.setViewportSize({ width: 390, height: 844 });
    await apri(indirizzo);
    await page.waitForSelector('[data-uat="azioni-larga"] .zr-td-act', { state: 'attached', timeout: 15000 });
    const stretto = await page.evaluate(() => [...document.querySelectorAll('[data-uat="azioni"] .zr-td-act')].filter((cella) => getComputedStyle(cella).position === 'sticky' && getComputedStyle(cella).right !== 'auto').length);
    await page.screenshot({ path: join(cartella, 'azioni-390.png'), fullPage: true });
    scrivi(stretto === 0 ? '✅' : '❌', 'TA.5', 'a 390 px, sulle schede, nessuna cella delle azioni è ferma', `${stretto} ferme`);
}

/**
 * FD (dalla v5.40.0, voci #4722 e #4723, lotto 0551), su `layout.html?fermate=1` con `--fermate`, a 390 e a 1280 px. FD.1 nella
 * DataTable con `onRowClick` e il link nella prima cella il Tab si ferma una volta per riga, sul link, con l'anello, e Invio segue il
 * link senza aprire anche la riga (richiesta 406); FD.2 senza link la riga è la fermata, con l'anello, e Invio la apre; FD.4 (richiesta 626) con mobile="list" e il link nella
 * seconda cella una fermata per riga, sul link, e il clic fuori dal link apre la riga; FD.3 il
 * Dialog `destructive` è un `alertdialog` e all'apertura il fuoco è su «UAT Annulla», non sulla ✕ né su «UAT Elimina» (richiesta 407).
 * OL (voce 5681, richiesta 627) nella DataTable mobile="list" con due colonne ordinabili: OL.1 a 390 px «Ordina per» sopra l'elenco, col
 * suo nome e le quattro scelte; OL.2 la scelta riordina; OL.3 a 1280 px non si vede.
 * Il Tab parte da un pulsante messo dalla prova subito prima della tabella, e tolto dopo, e passa i comandi dell'ordinamento della
 * testata (a 390 px il select, a 1280 i pulsanti delle colonne): le fermate contate sono quelle nel corpo della tabella.
 */
async function fermateDelTab(page, apri) {
    const descrivi = () => page.evaluate(() => {
        const e = document.activeElement;
        const stile = e ? getComputedStyle(e) : null;
        const cella = e?.tagName === 'TR' ? e.querySelector('td') : null;
        const anello = Boolean(stile && ((stile.outlineStyle !== 'none' && parseFloat(stile.outlineWidth) > 0)
            || stile.boxShadow !== 'none' || (cella && getComputedStyle(cella).boxShadow !== 'none')));
        return { corpo: Boolean(e?.closest('tbody')), tag: e?.tagName ?? '', testo: (e?.textContent ?? '').trim().slice(0, 40), anello, tabella: e?.closest('[data-uat]')?.dataset.uat ?? '' };
    });
    const daPrima = async (dove) => {
        await page.evaluate((dove) => {
            document.querySelector('[data-uat="uat-partenza"]')?.remove();
            const partenza = document.createElement('button');
            partenza.type = 'button';
            partenza.textContent = 'UAT partenza';
            partenza.dataset.uat = 'uat-partenza';
            const tabella = document.querySelector(dove);
            tabella.parentNode.insertBefore(partenza, tabella);
            partenza.focus();
        }, dove);
        // Oltre la testata: al più quattro fermate prima del corpo (le due colonne ordinabili, o il select a 390 px).
        for (let volta = 0; volta < 5; volta += 1) {
            await page.keyboard.press('Tab');
            if ((await descrivi()).corpo) return;
        }
    };
    const aperta = () => page.locator('[data-uat="aperta"]').textContent();
    for (const larghezza of [390, 1280]) {
        await page.setViewportSize({ width: larghezza, height: 900 });
        await apri(indirizzo);
        await page.waitForSelector('[data-uat="fermate"] [data-uat="con-link"] tbody tr', { timeout: 15000 });

        await daPrima('[data-uat="con-link"]');
        const viste = [await descrivi()];
        for (let volta = 0; volta < 2; volta += 1) {
            await page.keyboard.press('Tab');
            viste.push(await descrivi());
        }
        const sulLink = viste.every((v, riga) => v.tag === 'A' && v.tabella === 'con-link' && v.testo === `UAT ${['Anna', 'Bruno', 'Carla'][riga]}` && v.anello);
        await daPrima('[data-uat="con-link"]');
        await page.keyboard.press('Enter');
        const dopoInvio = (await aperta()).trim();
        scrivi(sulLink && dopoInvio === 'link UAT Anna' ? '✅' : '❌', 'FD.1', `a ${larghezza} px nella DataTable col link il Tab si ferma una volta per riga, sul link con l'anello, e Invio segue il link (richiesta 406)`,
            `${viste.map((v) => `${v.tag} «${v.testo}» anello ${v.anello}`).join(' · ')}; dopo Invio «${dopoInvio}»`);

        await daPrima('[data-uat="link-dopo"]');
        const dopo = [await descrivi()];
        for (let volta = 0; volta < 2; volta += 1) {
            await page.keyboard.press('Tab');
            dopo.push(await descrivi());
        }
        const sulLinkDopo = dopo.every((v, riga) => v.tag === 'A' && v.tabella === 'link-dopo' && v.testo === `UAT ${['Anna', 'Bruno', 'Carla'][riga]}` && v.anello);
        await page.evaluate(() => document.querySelector('[data-uat="uat-partenza"]')?.remove());
        await page.locator('[data-uat="link-dopo"] tbody tr').nth(1).locator('td').first().click();
        const dopoClic = (await aperta()).trim();
        scrivi(sulLinkDopo && dopoClic === 'riga UAT Bruno' ? '✅' : '❌', 'FD.4', `a ${larghezza} px nella DataTable mobile="list" col link nella seconda cella il Tab si ferma una volta per riga, sul link con l'anello, e il clic fuori dal link apre la riga (richiesta 626)`,
            `${dopo.map((v) => `${v.tag} «${v.testo}» anello ${v.anello}`).join(' · ')}; dopo il clic «${dopoClic}»`);

        // OL (voce 5681, richiesta 627): con mobile="list" a 390 px «Ordina per» sopra l'elenco, con un nome, alto almeno 44 px al
        // tocco o 40 col puntatore, e la scelta riordina; a 1280 px non si vede (si ordina dall'intestazione).
        const ordina = await page.evaluate(() => {
            const s = document.querySelector('[data-uat="ordina-elenco"] .zr-table-sortbar select');
            if (!s) return null;
            const r = s.getBoundingClientRect();
            const etichetta = s.labels?.[0]?.textContent ?? '';
            return { visibile: r.width > 0 && r.height > 0 && getComputedStyle(s).visibility !== 'hidden', altezza: Math.round(r.height), etichetta, lingua: document.documentElement.lang.slice(0, 2), scelte: [...s.options].map((o) => o.value).filter(Boolean) };
        });
        if (larghezza === 390) {
            let ordine = [];
            if (ordina?.visibile) {
                await page.locator('[data-uat="ordina-elenco"] .zr-table-sortbar select').selectOption('nome:desc');
                ordine = await page.$$eval('[data-uat="ordina-elenco"] tbody tr', (righe) => righe.map((tr) => tr.querySelector('td')?.textContent?.trim()));
            }
            scrivi(ordina?.visibile && ({ it: 'Ordina per', es: 'Ordenar por', en: 'Sort by' })[ordina.lingua] === ordina.etichetta && ordina.altezza >= 40 && ordina.scelte.join(',') === 'nome:asc,nome:desc,id:asc,id:desc' ? '✅' : '❌', 'OL.1',
                'a 390 px nella DataTable mobile="list" «Ordina per» sta sopra l\'elenco, col suo nome, ogni colonna ordinabile crescente e decrescente (richiesta 627)',
                ordina ? `visibile ${ordina.visibile}, alto ${ordina.altezza} px, nome «${ordina.etichetta}», scelte ${ordina.scelte.join(',')}` : 'nessun select');
            scrivi(ordine.join(',') === 'UAT Carla,UAT Bruno,UAT Anna' ? '✅' : '❌', 'OL.2', 'a 390 px la scelta «UAT Nome, decrescente» riordina l\'elenco (richiesta 627)', `ordine ${ordine.join(', ')}`);
        } else {
            scrivi(ordina && !ordina.visibile ? '✅' : '❌', 'OL.3', 'a 1280 px «Ordina per» non si vede: si ordina dall\'intestazione (richiesta 627)', ordina ? `visibile ${ordina.visibile}` : 'nessun select');
        }

        await daPrima('[data-uat="senza-link"]');
        const riga = await descrivi();
        await page.keyboard.press('Enter');
        const dopoRiga = (await aperta()).trim();
        scrivi(riga.tag === 'TR' && riga.tabella === 'senza-link' && riga.anello && dopoRiga === 'riga UAT Anna' ? '✅' : '❌', 'FD.2',
            `a ${larghezza} px nella DataTable senza link la riga è la fermata, con l'anello, e Invio la apre`,
            `${riga.tag} «${riga.testo}» anello ${riga.anello}; dopo Invio «${dopoRiga}»`);
        await page.evaluate(() => document.querySelector('[data-uat="uat-partenza"]')?.remove());
        await page.screenshot({ path: join(cartella, `fermate-${larghezza}.png`), fullPage: true });

        await page.click('[data-uat="apre-distruttivo"]');
        await page.waitForSelector('[role="alertdialog"], [role="dialog"]', { timeout: 5000 });
        await page.waitForTimeout(300);
        const dialogo = await page.evaluate(() => ({
            ruolo: document.querySelector('[role="alertdialog"], [role="dialog"]')?.getAttribute('role') ?? '',
            fuoco: (document.activeElement?.textContent ?? '').trim() || document.activeElement?.getAttribute('aria-label') || document.activeElement?.tagName,
        }));
        await page.screenshot({ path: join(cartella, `fermate-distruttivo-${larghezza}.png`) });
        scrivi(dialogo.ruolo === 'alertdialog' && dialogo.fuoco === 'UAT Annulla' ? '✅' : '❌', 'FD.3',
            `a ${larghezza} px il Dialog distruttivo è un alertdialog col fuoco su «UAT Annulla» (richiesta 407)`, `ruolo ${dialogo.ruolo}, fuoco su «${dialogo.fuoco}»`);
        await page.keyboard.press('Escape');
    }
}

async function uat(page, apri) {
    const errori = [];
    const diGoogle = [];
    const csp = { politica: null, blocchi: [] };
    page.on('pageerror', (errore) => errori.push(String(errore)));
    page.on('console', (messaggio) => /Content Security Policy/.test(messaggio.text()) && csp.blocchi.push(messaggio.text().slice(0, 200)));
    // La CSP è quella dell'ultima pagina aperta nel riquadro principale, anche quando non ne ha: una pagina d'ingresso con la CSP
    // seguita da una pagina del modulo senza non deve dare ✅.
    page.on('response', (risposta) => {
        if (risposta.request().isNavigationRequest() && risposta.request().frame() === page.mainFrame()) {
            csp.politica = risposta.headers()['content-security-policy'] ?? null;
        }
    });
    page.on('console', (messaggio) => messaggio.type() === 'error' && !(lingueFermate && /net::ERR_FAILED/.test(messaggio.text())) && errori.push(messaggio.text()));
    page.on('request', (richiesta) => /^https?:\/\/fonts\.(googleapis|gstatic)\.com\//.test(richiesta.url()) && diGoogle.push(new URL(richiesta.url()).host));

    await page.setViewportSize({ width: 1280, height: 800 });
    if (colTemaScuro) {
        await page.emulateMedia({ colorScheme: 'light' });
        // Lo script parte prima che ci sia `<html>`: l'attributo va sull'elemento appena il parser lo crea, prima di ogni stile.
        await page.addInitScript(() => {
            const metti = () => document.documentElement?.setAttribute('data-theme', 'dark');
            if (document.documentElement) {
                metti();
            } else {
                new MutationObserver((_, osservatore) => document.documentElement && (metti(), osservatore.disconnect())).observe(document, { childList: true });
            }
        });
    }
    if (colNomeDelModulo) {
        await nomeDelModulo(page, apri);
        cspSenzaBlocchi(csp.politica, csp.blocchi);
        scrivi(errori.length ? '❌' : '✅', 'E.1', 'nessun errore in console', errori.slice(0, 5).join(' | '));
        return;
    }
    if (colRipiego) {
        await barraDiRipiego(page, apri);
        cspSenzaBlocchi(csp.politica, csp.blocchi);
        scrivi(errori.length ? '❌' : '✅', 'E.1', 'nessun errore in console', errori.slice(0, 5).join(' | '));
        return;
    }
    if (colAccessibilita) {
        await accessibilitaDellaCornice(page, apri);
        scrivi(errori.length ? '❌' : '✅', 'E.1', 'nessun errore in console', errori.slice(0, 5).join(' | '));
        return;
    }
    if (colPubblica) {
        await paginaPubblica(page, apri);
        cspSenzaBlocchi(csp.politica, csp.blocchi);
        scrivi(errori.length ? '❌' : '✅', 'E.1', 'nessun errore in console', errori.slice(0, 5).join(' | '));
        return;
    }
    if (colErrori) {
        await pagineDErrore(page);
        cspSenzaBlocchi(csp.politica, csp.blocchi);
        // Il «Failed to load resource … status of 404» del documento della minima non è un errore della pagina (lo dice ER.1).
        const veri = errori.filter((testo) => !(documentiDErrore.includes(testo)));
        scrivi(veri.length ? '❌' : '✅', 'E.1', 'nessun errore in console', veri.slice(0, 5).join(' | '));
        return;
    }
    if (colTestiTabella) {
        await testiDellaTabella(page, apri);
        cspSenzaBlocchi(csp.politica, csp.blocchi);
        scrivi(errori.length ? '❌' : '✅', 'E.1', 'nessun errore in console', errori.slice(0, 5).join(' | '));
        return;
    }
    if (colAzioni) {
        await azioniDellaTabella(page, apri);
        cspSenzaBlocchi(csp.politica, csp.blocchi);
        scrivi(errori.length ? '❌' : '✅', 'E.1', 'nessun errore in console', errori.slice(0, 5).join(' | '));
        return;
    }
    if (colFermate) {
        await fermateDelTab(page, apri);
        cspSenzaBlocchi(csp.politica, csp.blocchi);
        scrivi(errori.length ? '❌' : '✅', 'E.1', 'nessun errore in console', errori.slice(0, 5).join(' | '));
        return;
    }
    if (colAlTocco) {
        await alTocco(page, apri);
        scrivi(errori.length ? '❌' : '✅', 'E.1', 'nessun errore in console', errori.slice(0, 5).join(' | '));
        return;
    }
    if (colSchede) {
        await schede(page, apri);
        cspSenzaBlocchi(csp.politica, csp.blocchi);
        scrivi(errori.length ? '❌' : '✅', 'E.1', 'nessun errore in console', errori.slice(0, 5).join(' | '));
        return;
    }
    if (colCampoChiave) {
        await campoChiave(page, apri);
        cspSenzaBlocchi(csp.politica, csp.blocchi);
        scrivi(errori.length ? '❌' : '✅', 'E.1', 'nessun errore in console', errori.slice(0, 5).join(' | '));
        return;
    }
    if (colCampoFile) {
        await campoFile(page, apri);
        cspSenzaBlocchi(csp.politica, csp.blocchi);
        scrivi(errori.length ? '❌' : '✅', 'E.1', 'nessun errore in console', errori.slice(0, 5).join(' | '));
        return;
    }
    const registrata = await registraLaLingua(page);
    await apri(indirizzo);
    await page.waitForSelector('.zr-shell', { timeout: 15000 });
    await pausa(800);
    await laLingua(page, registrata);
    await lingueCheNonArrivano(page, apri);
    pagina = page.url();
    tornaAllaPagina = async () => {
        if (fuoriDallaPagina(page)) {
            await apri(indirizzo);
            await page.waitForSelector('.zr-shell', { timeout: 15000 });
            await pausa(800);
        }
    };
    await page.screenshot({ path: join(cartella, 'pagina-1280.png') });
    await controllaAxe(page, 'A.1', 'a 1280 px, a pannelli chiusi');
    if (!conLoStaff && !colCliente && /\/layout\.html$/.test(new URL(page.url()).pathname)) {
        await scrollPaddingColPercorso(page);
    }
    if (colTemaScuro) {
        await temaScuro(page);
    }
    if (temaAtteso) {
        await temaDelWorkspace(page, temaAtteso);
    }
    if (conLaBarra) {
        await barraDiInertia(page, csp);
        await tornaAllaPagina();
    }
    if (colLAssistente) {
        await sezioneDegliAssistenti(page);
        await tornaAllaPagina();
    }
    if (colCampoChiedi) {
        await campoChiedi(page);
        await tornaAllaPagina();
    }
    if (colDito) {
        await carteColDito();
        await schedeColDito();
    }
    if (colCliente) {
        await fuoriDaiMenu(page);
        await tornaAllaPagina();
        await inizioEFineNeiMenu(page);
        await tornaAllaPagina();
        await linguetteDelleNotifiche(page);
        await tornaAllaPagina();
        await nomiDaiTesti(page);
        await selettore(page);
        await tornaAllaPagina();
        await campanella(page, true);
        await tornaAllaPagina();
        await sopraIlPannello(page);
        await tornaAllaPagina();
        await percorso(page);
        await tornaAllaPagina();
        await informativaPrivacy(page);
        await tornaAllaPagina();
        await ilCliente(page, 1280);
        return a390(page, apri, diGoogle, errori, csp);
    }
    await ricerca(page, true);
    await tornaAllaPagina();
    await escNellaBarra(page, true);
    await tornaAllaPagina();
    await logoERicerca(page, true);
    await tornaAllaPagina();
    if (conLoStaff) {
        await fuoriDaiMenu(page);
        await tornaAllaPagina();
        await inizioEFineNeiMenu(page);
        await tornaAllaPagina();
        // Dalla v4.1.1 (voce #2986): la zona di quanti risultati, le linguette del pannello vuoto e i menu sopra il dettaglio.
        await linguetteDelleNotifiche(page);
        await tornaAllaPagina();
        await quantiRisultati(page);
        await tornaAllaPagina();
        await sopraIlPannello(page);
        await tornaAllaPagina();
        // Dalla v4.35.1 (#3753, R1 della revisione della v4.35.0): l'informativa privacy anche nel menu dello staff.
        await informativaPrivacy(page);
        await tornaAllaPagina();
        await loStaff(page);
        await senzaConfigurazione(page, apri, 1280);
        await ruoloEFine(page, apri, 1280);
        await fineDomani(page, apri, 1280);
        await ricercaAllInvio(page, apri);
        await toastAlSuoPosto(page, apri, 1280);
        // Dalla v5.157.0 (#5423): con la barra a icone, da 721 a 1279 px, i 24 px partono dai suoi 64.
        await toastConLeIcone(page, apri);
        await toastDiTurno(page, apri);
        return a390(page, apri, diGoogle, errori, csp);
    }
    await fuoriDaiMenu(page);
    await tornaAllaPagina();
    await inizioEFineNeiMenu(page);
    await tornaAllaPagina();
    await linguetteDelleNotifiche(page);
    await tornaAllaPagina();
    await quantiRisultati(page);
    await tornaAllaPagina();
    await attivaInVista(page);
    await tornaAllaPagina();
    await piu(page);
    await tornaAllaPagina();
    await nomiDaiTesti(page);
    await selettore(page);
    await tornaAllaPagina();
    await informativaPrivacy(page);
    await tornaAllaPagina();
    if (colloSpazio) {
        await ilMioSpazio(page);
        await tornaAllaPagina();
    }
    await campanella(page, true);
    await tornaAllaPagina();
    await sopraIlPannello(page);
    await tornaAllaPagina();
    await percorso(page);
    await tornaAllaPagina();
    await dialogoDalPiu(page);
    await tornaAllaPagina();
    await dialogoColMouse(page);
    await dialogoDescrittoESfondoInerte(page);
    await attendiDaUnDialogo(page);
    // Dalla v5.8.0 (#4095, richiesta 283): le azioni del modulo nel cassetto a 320 px col testo al 200%.
    await azioniNelCassetto(page, apri);

    await a390(page, apri, diGoogle, errori, csp);
}

// PV (dalla v4.35.0, #3753): l'informativa privacy nel menu del profilo, per la verifica di Google. PV.1 aperto il menu, prima
// della linea c'è la voce col testo della lingua della pagina (dal parametro `lingua`, o da `lang` del documento; una lingua
// senza file suo ha quello inglese); PV.2 il clic apre una scheda nuova sull'indirizzo della stessa lingua, su zeiras.com, e la
// pagina resta dov'è.
async function informativaPrivacy(page) {
    const qui = page.url();
    const lingua = (new URL(qui).searchParams.get('lingua') || (await page.evaluate(() => document.documentElement.lang)) || 'it').slice(0, 2);
    const dalFile = (codice) => {
        try {
            return JSON.parse(readFileSync(fileURLToPath(new URL(`../resources/lingue/${codice}.json`, import.meta.url)), 'utf8'));
        } catch {
            return undefined;
        }
    };
    const testi = dalFile(lingua) ?? dalFile('en');
    await page.click('.zr-shell .zr-avatar-btn');
    await pausa(300);
    const voci = await page.evaluate(() => [...document.querySelectorAll('.zr-profile-menu > [role="menuitem"], .zr-profile-menu > .zr-menu-sep')].map((voce) => (voce.matches('.zr-menu-sep') ? '—' : voce.textContent?.trim())));
    const dove = voci.indexOf(testi.privacy);
    scrivi(dove >= 0 && voci[dove + 1] === '—' ? '✅' : '❌', 'PV.1', `nel menu del profilo «${testi.privacy}» prima della linea (${lingua})`, voci.join(' | '));
    if (dove < 0) {
        await page.keyboard.press('Escape');
        return;
    }
    const [scheda] = await Promise.all([
        page.waitForEvent('popup', { timeout: 5000 }).catch(() => undefined),
        page.locator('.zr-profile-menu [role="menuitem"]').nth(voci.slice(0, dove).filter((voce) => voce !== '—').length).click(),
    ]);
    await scheda?.waitForURL(testi.privacyUrl, { timeout: 10000, waitUntil: 'commit' }).catch(() => undefined);
    const aperta = scheda?.url() ?? 'nessuna scheda';
    await scheda?.close();
    scrivi(aperta === testi.privacyUrl && page.url() === qui ? '✅' : '❌', 'PV.2', `il clic apre ${testi.privacyUrl} in una scheda nuova, e la pagina resta dov'è`, `scheda: ${aperta}; pagina: ${page.url() === qui ? 'la stessa' : page.url()}`);
}

// CL (dalla v4.13.0, #3319): la cornice del cliente. CL.1 il campo della ricerca non si vede e Ctrl+K non porta il fuoco da nessuna
// parte che non si veda; CL.2 con le aziende (`?aziende=1`) il selettore dice «Come cliente › Il mio spazio», senza non
// c'è (dalla v5.148.0, #5218), e non c'è il riquadro del piano; CL.3 il menu del profilo è Profilo, Impostazioni, per chi è solo
// cliente con `?nuovo=1` «Crea il tuo workspace», (dalla v4.35.0) Informativa privacy, una linea, Esci, e «Esci» chiama il modulo (la pagina di prova
// scrive in `#uat-ultima`); CL.4
// (dalla v4.13.1) campanella e profilo stanno a destra della barra in alto, a 1280 e a 390 px.
// SP (dalla v4.25.0, #3417): «Il mio spazio» nella cornice dei membri, con `--spazio`. SP.1 aperto il selettore, il primo gruppo è
// «Come cliente» nella lingua della pagina (dal parametro `lingua`, o da `lang` del documento), con «Il mio spazio» che porta a un
// indirizzo e non è attiva, e il pulsante del selettore dice ancora azienda › workspace; SP.2 un clic semplice sulla voce non
// ricarica la pagina (un segno messo nella finestra prima del clic c'è ancora dopo).
async function ilMioSpazio(page) {
    const qui = new URL(page.url());
    const lingua = (qui.searchParams.get('lingua') || (await page.evaluate(() => document.documentElement.lang)) || 'it').slice(0, 2);
    const dalFile = (codice) => {
        try {
            return JSON.parse(readFileSync(fileURLToPath(new URL(`../resources/lingue/avvisi/${codice}.json`, import.meta.url)), 'utf8'));
        } catch {
            return null;
        }
    };
    const attesi = dalFile(lingua) ?? dalFile('en');
    await page.click('.zr-shell .zr-ws-switch');
    await pausa(300);
    const visto = await page.evaluate(() => {
        const s = document.querySelector('.zr-shell .zr-ws-switch');
        // Ciò che il selettore dice, nella forma dell'`aria-label` dell'`AppShell`: dalla v4.26.1 (righe 240 e 241) la descrizione e i due testi.
        const detto = s && (s.getAttribute('aria-label') ?? `${s.getAttribute('aria-description')}: ${s.querySelector('.zr-ws-company')?.textContent} › ${s.querySelector('.zr-ws-name')?.textContent}`);
        const gruppo = document.querySelector('.zr-shell .zr-ws-menu .zr-ws-group');
        const voce = gruppo?.querySelector('.zr-ws-item');
        return {
            titolo: gruppo?.querySelector('.zr-ws-group-title')?.textContent?.trim() ?? null,
            voce: voce?.textContent?.trim() ?? null,
            href: voce?.getAttribute('href') ?? null,
            attiva: !!voce && (voce.matches('.is-active') || voce.hasAttribute('aria-current')),
            selettore: detto ?? '',
        };
    });
    await page.screenshot({ path: join(cartella, 'selettore-spazio-1280.png') });
    scrivi(visto.titolo === attesi.personalGroup && visto.voce === attesi.personal && !!visto.href && !visto.attiva && !visto.selettore.includes(attesi.personalGroup) ? '✅' : '❌', 'SP.1', `aperto il selettore, in cima «${attesi.personalGroup}» con «${attesi.personal}», non attiva; il selettore dice azienda › workspace`, `gruppo «${visto.titolo}», voce «${visto.voce}» → ${visto.href}, attiva: ${visto.attiva}; selettore «${visto.selettore}»`);
    if (!visto.href) {
        scrivi('➖', 'SP.2', 'un clic semplice sulla voce non ricarica la pagina', 'la voce non c\'è');
        return;
    }
    await page.evaluate(() => (window.__uatSpazio = 1));
    await page.locator('.zr-shell .zr-ws-menu .zr-ws-group').first().locator('.zr-ws-item').click();
    await pausa(800);
    const dopo = await page.evaluate(() => ({ segno: window.__uatSpazio === 1, dove: location.href }));
    scrivi(dopo.segno ? '✅' : '❌', 'SP.2', 'un clic semplice sulla voce non ricarica la pagina', `segno nella finestra dopo il clic: ${dopo.segno}; indirizzo ${dopo.dove}`);
}

// TC (dalla v4.35.2, richiesta 293): le carte della `DealPipeline` col dito, con `--tocco`, in un telefono emulato. Il dito lo
// muove Chromium (`Input.dispatchTouchEvent`), come un dito vero: TC.1 una pressione di 250 ms prende la carta, una copia segue il
// dito e al rilascio su un'altra colonna la carta ci passa; TC.2 un dito che scorre subito fa scorrere la lavagna e non prende
// niente; TC.3 con la carta presa, il dito fermo vicino al bordo destro fa scorrere la lavagna, e la carta arriva a una colonna
// che prima era fuori vista (a 390 px si vedono la prima e un pezzo della seconda); TC.4 un tocco breve resta un clic: nessuna presa, la carta non si sposta e si apre; TC.8 e TC.9 (dalla v4.36.0) il dito al bordo basso e una pressione di 700 ms; TC.5 sulle carte
// `touch-action: manipulation`, che lascia scorrere e ingrandire.
async function carteColDito() {
    // Il telefono è un contesto suo, 390 × 844 con `hasTouch` e `isMobile`. Il browser condiviso (UAT_PAGE) non ne ha uno: lì le
    // righe TC non girano (il tocco emulato sulla scheda di un computer, provato il 16/11, sposta la pagina sotto il dito).
    if (!telefonoNuovo) {
        scrivi('➖', 'TC', 'col browser condiviso (UAT_PAGE) niente telefono: le righe TC girano col Chromium della UAT', '');
        return;
    }
    const page = await telefonoNuovo();
    const cdp = await page.context().newCDPSession(page);
    await vai(page, indirizzo, { waitUntil: 'networkidle' });
    await page.waitForSelector('.zr-lanes .zr-card', { timeout: 15000 });
    // Dalla v4.36.0 la pagina può avere una KanbanBoard al posto della DealPipeline: lì girano le righe TK (schedeColDito).
    if (!(await page.locator('.zr-lanes [data-deal-id]').count())) {
        scrivi('➖', 'TC', 'la pagina non ha una DealPipeline: le righe TC girano su layout.html?lavagna=1', '');
        await page.context().close();
        return;
    }
    // TC.12 (dalla v5.102.0, voce #5092, richiesta 482, lotto 0597): a 390 px la testata della DealPipeline ha 16 px per lato anche
    // fuori dalla cornice a filo. Come nella Lavagna del CRM, che sotto i 1280 px toglie il margine all'area: col margine dell'area a 0
    // il titolo sta a 16 px dal bordo, allineato alla briciola (16 px). Il margine si rimette com'era subito dopo la misura. Il titolo si
    // misura dal bordo della lavagna, non della pagina: su `?lavagna=margine` la lavagna sta dentro 32 px suoi, e lì il titolo è a 32 + 16.
    const testata = await page.evaluate(() => {
        const aree = [...document.querySelectorAll('.zr-main, .zr-main-body')];
        const prima = aree.map((e) => e.style.cssText);
        aree.forEach((e) => { e.style.paddingLeft = '0'; e.style.paddingRight = '0'; });
        const head = document.querySelector('.zr-board-head-plain');
        const h1 = head?.querySelector('h1');
        const briciola = document.querySelector('.zr-shell-crumbs');
        const misura = head && h1 ? {
            larga: innerWidth, sinistra: getComputedStyle(head).paddingLeft, destra: getComputedStyle(head).paddingRight,
            titolo: Math.round(h1.getBoundingClientRect().left - (head.closest('.zr-board') ?? head).getBoundingClientRect().left),
            briciola: briciola ? Math.round(briciola.getBoundingClientRect().left) : null,
        } : null;
        aree.forEach((e, i) => { e.style.cssText = prima[i]; });
        return misura;
    });
    scrivi(testata && testata.larga <= 720 && testata.sinistra === '16px' && testata.destra === '16px' && testata.titolo === 16 ? '✅' : '❌', 'TC.12',
        `a ${testata?.larga ?? '?'} px, con l'area senza margine come nel CRM, la testata della DealPipeline ha 16 px per lato e il titolo sta a 16 px dal bordo della lavagna, come la briciola`,
        testata ? `testata ${testata.sinistra} · ${testata.destra}, titolo a ${testata.titolo} px, briciola della cornice a ${testata.briciola ?? '—'} px` : 'nessuna testata con un h1');
    // La lavagna in cima allo schermo: il dito tocca ciò che si vede.
    await page.evaluate(() => document.querySelector('.zr-lanes')?.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await pausa(800);
    // Le schermate dalla sessione CDP, a dito posato: quella di Playwright, presa durante il trascinamento, ferma i tocchi che seguono.
    const foto = async (nome) => writeFileSync(join(cartella, nome), Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    const tocca = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(x), y: Math.round(y) }] });
    const striscia = async (da, a, passi, ogni) => {
        for (let passo = 1; passo <= passi; passo++) {
            await tocca('touchMove', da.x + ((a.x - da.x) * passo) / passi, da.y + ((a.y - da.y) * passo) / passi);
            await pausa(ogni);
        }
    };
    const stato = () => page.evaluate(() => {
        const lavagna = document.querySelector('.zr-lanes');
        const colonne = [...document.querySelectorAll('.zr-lanes [data-stage]')];
        const carte = [...document.querySelectorAll('.zr-lanes [data-deal-id]')].map((carta) => {
            const posto = carta.getBoundingClientRect();
            return { id: carta.getAttribute('data-deal-id'), fase: colonne.indexOf(carta.closest('[data-stage]')), x: posto.x + posto.width / 2, y: posto.y + posto.height / 2 };
        });
        const destra = lavagna?.getBoundingClientRect();
        const seconda = colonne[1]?.getBoundingClientRect();
        return {
            carte,
            scorso: lavagna?.scrollLeft ?? 0,
            destra: destra ? { x: destra.right - 6, y: destra.top + 120 } : null,
            // Il pezzo della seconda colonna che si vede, fuori dalla striscia del bordo dove la lavagna scorre da sola.
            seconda: seconda ? { x: seconda.x + 12, y: seconda.top + 140 } : null,
            ombra: !!document.querySelector('.zr-card-ghost'),
            dovOmbra: (() => { const ombra = document.querySelector('.zr-card-ghost'); const posto = ombra?.getBoundingClientRect(); return posto && getComputedStyle(ombra).position === 'fixed' ? { x: posto.x, y: posto.y, w: posto.width, h: posto.height } : null; })(),
            presa: !!document.querySelector('.zr-lanes .is-dragging'),
            azione: [...new Set([...document.querySelectorAll('.zr-lanes [data-deal-id]')].map((carta) => getComputedStyle(carta).touchAction))].join(', '),
            spostata: document.querySelector('[data-uat="spostata"]')?.textContent ?? '',
            aperta: document.querySelector('[data-uat="aperta"]')?.textContent ?? '',
        };
    });
    // La prima carta della lavagna portata in vista, di lato, a 16 px dal bordo sinistro (dalla v4.36.0, R8): il dito tocca ciò che si vede.
    const inVista = () => page.evaluate(() => {
        const lavagna = document.querySelector('.zr-lanes');
        const colonne = [...document.querySelectorAll('.zr-lanes [data-stage]')];
        const carta = document.querySelector('.zr-lanes [data-deal-id]');
        if (!lavagna || !carta) {
            return null;
        }
        lavagna.scrollLeft += carta.getBoundingClientRect().left - Math.max(lavagna.getBoundingClientRect().left, 0) - 16;
        const posto = carta.getBoundingClientRect();
        return { id: carta.getAttribute('data-deal-id'), fase: colonne.indexOf(carta.closest('[data-stage]')), x: posto.left + 24, y: posto.top + posto.height / 2, basso: innerHeight - 6 };
    });
    const prima = await stato();
    const carta = prima.carte.find((questa) => questa.fase === 0);
    if (!carta || !prima.seconda) {
        scrivi('❌', 'TC.1', 'la pagina ha una DealPipeline con una carta nella prima colonna', `carte: ${prima.carte.length}`);
        await page.context().close();
        return;
    }
    scrivi(prima.azione === 'manipulation' ? '✅' : '❌', 'TC.5', 'sulle carte touch-action: manipulation (il dito scorre e ingrandisce come sempre)', prima.azione);

    // TC.11 (dalla v5.1.0, richiesta 259, rimedio provvisorio: Decisione 26298 di zr-pm-74): la carta 1.2 senza importo
    // (`amountText="—"`). Si vede «—», e il lettore di schermo legge il testo nascosto (in italiano «valore non indicato»), non il
    // trattino: il nome che Chromium dà alla carta dall'albero dell'accessibilità.
    const senzaImporto = page.locator('[data-deal-id="t12"]');
    if (await senzaImporto.count()) {
        const visto = await senzaImporto.evaluate((carta) => [...(carta.querySelector('.zr-deal-amount')?.childNodes ?? [])].map((nodo) => (nodo.nodeType === 1 && nodo.classList.contains('zr-visually-hidden') ? '' : nodo.textContent)).join(''));
        const nascosto = await senzaImporto.evaluate((carta) => carta.querySelector('.zr-deal-amount .zr-visually-hidden')?.textContent ?? '');
        const letto = await senzaImporto.ariaSnapshot();
        scrivi(visto === '—' && nascosto !== '' && letto.includes(nascosto) && !letto.includes('—') ? '✅' : '❌', 'TC.11', 'la carta senza importo mostra «—» e il lettore di schermo legge il testo nascosto, non il trattino (richiesta 259)', `si vede: «${visto}», si legge: ${JSON.stringify(letto.replace(/\s+/g, ' ').slice(0, 160))}`);
    } else {
        scrivi('➖', 'TC.11', 'la carta senza importo: la pagina non ha la carta 1.2', '');
    }

    // Sulla pagina con la lavagna dentro un margine (`?lavagna=margine`, dalla v4.35.4) girano solo TC.6 e TC.7: la seconda colonna lì
    // comincia oltre il bordo, e TC.1-TC.4 hanno i loro punti sulla lavagna di `?lavagna=1`.
    const soloMargine = new URL(indirizzo).searchParams.get('lavagna') === 'margine';
    if (!soloMargine) {
    // TC.2: un dito che scorre subito, senza la pressione lunga.
    await tocca('touchStart', carta.x, carta.y);
    await striscia(carta, { x: carta.x - 180, y: carta.y }, 6, 16);
    await tocca('touchEnd');
    await pausa(600);
    const scorsa = await stato();
    scrivi(scorsa.scorso > prima.scorso + 40 && !scorsa.presa && !scorsa.ombra && scorsa.carte.find((questa) => questa.id === carta.id)?.fase === 0 ? '✅' : '❌', 'TC.2', 'un dito che scorre subito fa scorrere la lavagna e non prende la carta', `scorrimento ${prima.scorso} → ${scorsa.scorso}, presa: ${scorsa.presa}`);
    await page.evaluate(() => document.querySelector('.zr-lanes')?.scrollTo({ left: 0, behavior: 'instant' }));
    await pausa(300);

    // TC.1: pressione di 300 ms, il dito alla seconda colonna, rilascio.
    const ferma = await stato();
    const presa = ferma.carte.find((questa) => questa.id === carta.id);
    await tocca('touchStart', presa.x, presa.y);
    await pausa(350);
    await tocca('touchMove', presa.x + 2, presa.y + 2);
    await pausa(100);
    const tenuta = await stato();
    // La copia sta sotto il dito, dove il dito l'ha presa, e si vede (fissa, sopra la pagina).
    const sottoIlDito = (ombra, x, y) => !!ombra && x >= ombra.x && x <= ombra.x + ombra.w && y >= ombra.y && y <= ombra.y + ombra.h;
    const vista = sottoIlDito(tenuta.dovOmbra, presa.x + 2, presa.y + 2);
    // Dalla v4.35.3 (R1 della revisione della v4.35.2): col dito sulla carta niente drag del browser, che su iOS e Android si prende il dito.
    const delBrowser = await page.evaluate((id) => getComputedStyle(document.querySelector(`[data-deal-id="${id}"]`)).getPropertyValue('-webkit-user-drag'), carta.id);
    await striscia({ x: presa.x + 2, y: presa.y + 2 }, ferma.seconda, 10, 30);
    await foto('tocco-trascina.png');
    await tocca('touchEnd');
    await pausa(600);
    const lasciata = await stato();
    const dove = lasciata.carte.find((questa) => questa.id === carta.id)?.fase;
    scrivi(vista && delBrowser === 'none' && tenuta.presa && dove === 1 && !lasciata.ombra && !lasciata.presa ? '✅' : '❌', 'TC.1', 'una pressione di 250 ms prende la carta, una copia segue il dito, e al rilascio sulla seconda colonna la carta ci passa', `presa: ${tenuta.presa}, copia sotto il dito: ${vista}, drag del browser: ${delBrowser}, colonna dopo: ${dove}${lasciata.spostata ? `, onMove: ${lasciata.spostata}` : ''}`);

    // TC.3: con la carta presa, il dito fermo vicino al bordo destro.
    const ora = await stato();
    const altra = ora.carte.find((questa) => questa.fase === 0);
    if (altra && ora.destra) {
        await tocca('touchStart', altra.x, altra.y);
        await pausa(350);
        await striscia({ x: altra.x, y: altra.y }, ora.destra, 8, 30);
        await pausa(1500);
        const alBordo = await stato();
        await foto('tocco-bordo.png');
        // Al bordo il dito sta sul margine della lavagna, che non accetta la carta: torna indietro su una colonna e la lascia.
        await striscia(ora.destra, { x: ora.destra.x - 90, y: ora.destra.y }, 4, 30);
        await tocca('touchEnd');
        await pausa(600);
        const fase = (await stato()).carte.find((questa) => questa.id === altra.id)?.fase ?? -1;
        scrivi(alBordo.scorso > 150 && fase >= 2 ? '✅' : '❌', 'TC.3', 'col dito fermo al bordo destro la lavagna scorre da sola, e la carta arriva a una colonna che prima era fuori vista (dalla terza in là)', `scorrimento ${alBordo.scorso}, colonna dopo: ${fase}`);
        await page.evaluate(() => document.querySelector('.zr-lanes')?.scrollTo({ left: 0, behavior: 'instant' }));
        await pausa(300);
    } else {
        scrivi('❌', 'TC.3', 'una seconda carta nella prima colonna per il bordo', '');
    }

    // TC.8 e TC.9 (dalla v4.36.0, R8 della revisione della v4.35.2): la prima carta che si vede, tenuta ferma 700 ms prima di
    // muoversi (Safari su iOS e Chrome su Android, dopo mezzo secondo, avviano il loro drag e si prendono il dito: TC.9), poi il dito
    // al bordo basso dello schermo, dove la pagina scorre da sola (TC.8); lasciata sotto la lavagna, la carta torna dov'era.
    const nona = await inVista();
    await pausa(300);
    if (nona) {
        const primaDiScorrere = await page.evaluate(() => scrollY + (document.querySelector('.zr-main')?.scrollTop ?? 0));
        await tocca('touchStart', nona.x, nona.y);
        await pausa(700);
        await tocca('touchMove', nona.x + 2, nona.y + 2);
        await pausa(100);
        const tenuta = await stato();
        await striscia({ x: nona.x + 2, y: nona.y + 2 }, { x: nona.x, y: nona.basso }, 8, 30);
        await pausa(1200);
        const giu = await page.evaluate(() => scrollY + (document.querySelector('.zr-main')?.scrollTop ?? 0));
        await foto('tocco-verticale.png');
        await tocca('touchEnd');
        await pausa(600);
        const dopo = await stato();
        const fase = dopo.carte.find((questa) => questa.id === nona.id)?.fase ?? -1;
        scrivi(tenuta.presa && tenuta.ombra ? '✅' : '❌', 'TC.9', 'una pressione ferma di 700 ms prima di muoversi tiene la carta presa (il drag del browser non si prende il dito)', `presa: ${tenuta.presa}, copia: ${tenuta.ombra}`);
        scrivi(giu > primaDiScorrere + 100 && fase === nona.fase && !dopo.presa && !dopo.ombra ? '✅' : '❌', 'TC.8', 'con la carta presa il dito al bordo basso dello schermo fa scorrere la pagina da sola; lasciata sotto la lavagna, la carta torna dov\'era', `scorrimento ${primaDiScorrere} → ${giu}, colonna: ${nona.fase} → ${fase}`);
        await page.evaluate(() => { scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.zr-main')?.scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.zr-lanes')?.scrollIntoView({ block: 'start', behavior: 'instant' }); });
        await pausa(300);
    } else {
        scrivi('❌', 'TC.8', 'una carta che si vede, per il bordo basso', '');
    }
    // TC.10 (dalla v5.0.1, richiesta 299; regola di zr-pm-74 del 18/11): una carta tenuta, il dito su un'altra colonna, che si
    // vede segnata; poi il dito sopra la lavagna, fuori: nessuna colonna si vede segnata, già durante la tenuta (non solo al
    // rilascio). «Si vede segnata» = il bordo della colonna non è trasparente: il design system dà a `.zr-col` un bordo trasparente
    // e a `.zr-col.is-over` uno di colore.
    const decima = await inVista();
    await page.evaluate(() => { document.querySelector('.zr-lanes')?.scrollIntoView({ block: 'start', behavior: 'instant' }); scrollBy({ top: -140, behavior: 'instant' }); document.querySelector('.zr-main')?.scrollBy({ top: -140, behavior: 'instant' }); });
    await pausa(300);
    const sopraLaLavagna = await page.evaluate(() => (document.querySelector('.zr-lanes')?.getBoundingClientRect().top ?? 0) - 60);
    const decimaOra = await inVista();
    const segnate = () => page.evaluate(() => [...document.querySelectorAll('.zr-lanes .zr-col')].filter((colonna) => getComputedStyle(colonna).borderTopColor !== 'rgba(0, 0, 0, 0)').length);
    if (decima && decimaOra && sopraLaLavagna > 48) {
        const accanto = (await stato()).seconda;
        await tocca('touchStart', decimaOra.x, decimaOra.y);
        await pausa(300);
        await striscia({ x: decimaOra.x, y: decimaOra.y }, accanto ?? { x: decimaOra.x + 120, y: decimaOra.y }, 6, 30);
        await pausa(200);
        const dentro = await segnate();
        await striscia(accanto ?? { x: decimaOra.x + 120, y: decimaOra.y }, { x: decimaOra.x + 40, y: sopraLaLavagna }, 6, 30);
        await pausa(300);
        const fuori = await segnate();
        await foto('tocco-fuori.png');
        await tocca('touchEnd');
        await pausa(600);
        const dopo = await stato();
        const fase = dopo.carte.find((questa) => questa.id === decimaOra.id)?.fase ?? -1;
        scrivi(dentro >= 1 && fuori === 0 && fase === decimaOra.fase && !dopo.presa ? '✅' : '❌', 'TC.10', 'col dito fuori dalla lavagna, durante la tenuta, nessuna colonna si vede segnata; lasciata fuori, la carta torna dov\'era (richiesta 299)', `colonne segnate col dito su una colonna: ${dentro}, col dito fuori: ${fuori}; fase ${fase} (era ${decimaOra.fase})`);
    } else {
        scrivi('➖', 'TC.10', 'col dito fuori dalla lavagna nessuna colonna segnata: sopra la lavagna non c\'è posto per il dito', `sopra la lavagna: ${sopraLaLavagna} px`);
    }
    }

    // TC.6 (dalla v4.35.4, solo con la lavagna dentro un margine, `?lavagna=margine`): una carta tenuta, il dito nel margine a
    // destra della lavagna, alla sua altezza, dove la lavagna scorre da sola; lasciata lì, la carta va a una colonna più avanti.
    const margine = soloMargine && await page.evaluate(() => { const posto = document.querySelector('.zr-lanes')?.getBoundingClientRect(); return posto && innerWidth - posto.right > 12 ? { x: innerWidth - 6, y: posto.top + 120 } : null; });
    // La prima carta che si vede, presa a sinistra: TC.1 e TC.3 hanno già portato avanti le due della prima colonna.
    const sesta = margine && (await page.evaluate(() => { const colonne = [...document.querySelectorAll('.zr-lanes [data-stage]')]; const carta = [...document.querySelectorAll('.zr-lanes [data-deal-id]')].find((questa) => questa.getBoundingClientRect().left < innerWidth - 120); const posto = carta?.getBoundingClientRect(); return carta && posto ? { id: carta.getAttribute('data-deal-id'), fase: colonne.indexOf(carta.closest('[data-stage]')), x: Math.max(posto.left, 0) + 24, y: posto.top + posto.height / 2 } : null; }));
    if (sesta) {
        const spostataPrima = (await stato()).spostata;
        await tocca('touchStart', sesta.x, sesta.y);
        await pausa(350);
        await striscia({ x: sesta.x, y: sesta.y }, margine, 8, 30);
        await pausa(700);
        await tocca('touchEnd');
        await pausa(600);
        const dopo = await stato();
        const fase = dopo.carte.find((questa) => questa.id === sesta.id)?.fase ?? -1;
        scrivi(fase > sesta.fase && dopo.spostata !== spostataPrima && !dopo.presa && !dopo.ombra ? '✅' : '❌', 'TC.6', 'lasciata col dito nel margine accanto alla lavagna, alla sua altezza, la carta va alla colonna che si vede sul bordo', `colonna dopo: ${fase}, onMove: ${dopo.spostata || '-'}`);
        await page.evaluate(() => document.querySelector('.zr-lanes')?.scrollTo({ left: 0, behavior: 'instant' }));
        await pausa(300);
    } else if (soloMargine) {
        scrivi('❌', 'TC.6', 'la lavagna dentro un margine, e una carta che si vede', '');
    }

    // TC.7 (dalla v4.36.0, zr-crm 16/11, solo con `?lavagna=margine`): il dito fermo nel margine finché la lavagna è scorsa fino
    // in fondo; lì sul bordo c'è il padding della lavagna, e la carta lasciata deve andare all'ultima colonna, non restare dov'era.
    const settima = margine && (await page.evaluate(() => { const colonne = [...document.querySelectorAll('.zr-lanes [data-stage]')]; const carta = [...document.querySelectorAll('.zr-lanes [data-deal-id]')].find((questa) => questa.getBoundingClientRect().left < innerWidth - 120 && colonne.indexOf(questa.closest('[data-stage]')) < colonne.length - 1); const posto = carta?.getBoundingClientRect(); return carta && posto ? { id: carta.getAttribute('data-deal-id'), fase: colonne.indexOf(carta.closest('[data-stage]')), ultima: colonne.length - 1, x: Math.max(posto.left, 0) + 24, y: posto.top + posto.height / 2 } : null; }));
    if (settima) {
        await tocca('touchStart', settima.x, settima.y);
        await pausa(350);
        await striscia({ x: settima.x, y: settima.y }, margine, 8, 30);
        let inFondo = false;
        for (let volta = 0; volta < 40 && !inFondo; volta++) {
            await pausa(100);
            inFondo = await page.evaluate(() => { const lavagna = document.querySelector('.zr-lanes'); return !!lavagna && lavagna.scrollLeft >= lavagna.scrollWidth - lavagna.clientWidth - 1; });
        }
        await pausa(300);
        await tocca('touchEnd');
        await pausa(600);
        const dopo = await stato();
        const fase = dopo.carte.find((questa) => questa.id === settima.id)?.fase ?? -1;
        scrivi(inFondo && fase === settima.ultima && !dopo.presa && !dopo.ombra ? '✅' : '❌', 'TC.7', 'col dito fermo nel margine la lavagna scorre fino in fondo, e la carta lasciata lì va all\'ultima colonna (non sul padding del bordo)', `in fondo: ${inFondo}, colonna dopo: ${fase} di ${settima.ultima}`);
        await page.evaluate(() => document.querySelector('.zr-lanes')?.scrollTo({ left: 0, behavior: 'instant' }));
        await pausa(300);
    } else if (soloMargine) {
        scrivi('❌', 'TC.7', 'la lavagna dentro un margine, e una carta che si vede fuori dall\'ultima colonna', '');
    }

    // TC.4: un tocco breve.
    const breve = await inVista();
    await pausa(300);
    await tocca('touchStart', breve.x, breve.y);
    await pausa(60);
    await tocca('touchEnd');
    await pausa(600);
    const toccata = await stato();
    // Dalla v4.36.0 (R8): il clic deve arrivare alla carta, cioè `onOpen` con la sua trattativa.
    scrivi(!toccata.ombra && !toccata.presa && toccata.aperta === breve.id && toccata.carte.find((questa) => questa.id === breve.id)?.fase === breve.fase ? '✅' : '❌', 'TC.4', 'un tocco breve resta un clic: nessuna presa, la carta resta dov\'è e si apre (onOpen)', `presa: ${toccata.presa}, onOpen: ${toccata.aperta || '-'}`);
    await page.context().close();
}

// TK (dalla v4.36.0, richiesta 294, voce 3913): le schede della `KanbanBoard` col dito, con `--tocco`, nello stesso telefono delle
// righe TC, sulla pagina con una board (`layout.html?lavagna=board`): TK.1 una pressione di 250 ms prende la scheda, una copia segue
// il dito e al rilascio sulla seconda lista la scheda ci passa (`onMove` senza «prima di»); TK.2 rilasciata sopra una scheda di
// un'altra lista ci va prima («prima di» quella scheda); TK.3 col dito fermo al bordo destro la board scorre da sola, una volta
// sola (lo scorrimento è della board, il pezzo non ci somma il suo), e la scheda arriva a una lista che prima era fuori vista;
// TK.4 un dito che scorre subito fa scorrere la board e non prende niente, e un tocco breve apre la scheda (`onOpenCard`);
// TK.5 una lista che rifiuta la scheda non la riceve, e `onRefuse` arriva; TK.6 sulle schede `touch-action: manipulation` e,
// col dito sulla scheda, niente drag del browser; TK.7 (dalla v4.36.1) passata sulla lista che la rifiuta e poi fuori dalla lavagna,
// la scheda lasciata lì non dà `onRefuse` e nessuna lista resta segnata.
async function schedeColDito() {
    if (!telefonoNuovo) {
        scrivi('➖', 'TK', 'col browser condiviso (UAT_PAGE) niente telefono: le righe TK girano col Chromium della UAT', '');
        return;
    }
    const page = await telefonoNuovo();
    const cdp = await page.context().newCDPSession(page);
    await vai(page, indirizzo, { waitUntil: 'networkidle' });
    await page.waitForSelector('.zr-lanes .zr-card', { timeout: 15000 });
    if (!(await page.locator('.zr-lanes [data-list-id] .zr-card').count())) {
        scrivi('➖', 'TK', 'la pagina non ha una KanbanBoard: le righe TK girano su layout.html?lavagna=board', '');
        await page.context().close();
        return;
    }
    await page.evaluate(() => document.querySelector('.zr-lanes')?.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await pausa(800);
    const foto = async (nome) => writeFileSync(join(cartella, nome), Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    const tocca = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(x), y: Math.round(y) }] });
    const striscia = async (da, a, passi, ogni) => {
        for (let passo = 1; passo <= passi; passo++) {
            await tocca('touchMove', da.x + ((a.x - da.x) * passo) / passi, da.y + ((a.y - da.y) * passo) / passi);
            await pausa(ogni);
        }
    };
    // La lista `lista` a sinistra nella board, o, con `frazione`, col suo bordo sinistro a quella frazione della finestra (TK.5:
    // la lista prima e la lista dopo tutte e due in vista, anche su un telefono stretto).
    const aSinistra = async (lista, frazione = 0) => {
        await page.evaluate(([quale, dove]) => {
            const lavagna = document.querySelector('.zr-lanes');
            const colonna = lavagna?.querySelectorAll('[data-list-id]')[quale];
            if (lavagna && colonna) {
                const margine = dove ? innerWidth * dove - lavagna.getBoundingClientRect().left : 8;
                lavagna.scrollTo({ left: lavagna.scrollLeft + colonna.getBoundingClientRect().left - lavagna.getBoundingClientRect().left - margine, behavior: 'instant' });
            }
        }, [lista, frazione]);
        await pausa(300);
    };
    const stato = () => page.evaluate(() => {
        const lavagna = document.querySelector('.zr-lanes');
        const liste = [...document.querySelectorAll('.zr-lanes [data-list-id]')];
        const schede = [...document.querySelectorAll('.zr-lanes [data-list-id] .zr-card')].map((scheda) => {
            const posto = scheda.getBoundingClientRect();
            return { id: scheda.id, lista: liste.indexOf(scheda.closest('[data-list-id]')), x: posto.x + Math.min(posto.width / 2, 120), xl: Math.max(posto.x, 0) + 24, xr: posto.right, y: posto.y + posto.height / 2 };
        });
        const destra = lavagna?.getBoundingClientRect();
        // Il pezzo che si vede di ogni lista, fuori dalla striscia del bordo dove la board scorre da sola (un quinto della board),
        // all'altezza della sua testata: sopra nessuna scheda, e anche una lista vuota è alta fin lì.
        const pezzi = liste.map((lista) => { const posto = lista.getBoundingClientRect(); return { x: posto.x + 12, y: posto.top + 24, visibile: posto.x + 12 < innerWidth * 0.8 - 8 }; });
        const ombra = document.querySelector('.zr-card-ghost');
        return {
            schede,
            pezzi,
            scorso: lavagna?.scrollLeft ?? 0,
            largo: innerWidth,
            destra: destra ? { x: destra.right - 6, y: (liste[0]?.getBoundingClientRect().top ?? destra.top) + 24 } : null,
            ombra: !!ombra,
            presa: !!document.querySelector('.zr-lanes .zr-card.is-dragging'),
            azione: [...new Set([...document.querySelectorAll('.zr-lanes [data-list-id] .zr-card[draggable="true"]')].map((scheda) => getComputedStyle(scheda).touchAction))].join(', '),
            spostata: document.querySelector('[data-uat="spostata"]')?.textContent ?? '',
            aperta: document.querySelector('[data-uat="aperta"]')?.textContent ?? '',
            rifiutata: document.querySelector('[data-uat="rifiutata"]')?.textContent ?? '',
            rifiuto: !!document.querySelector('.zr-lanes .zr-col.is-refused'),
            sopra: !!document.querySelector('.zr-lanes .zr-col.is-over'),
            // Sotto la lavagna, fuori dalla striscia del bordo basso della finestra (TK.7).
            sotto: destra ? { x: innerWidth / 2, y: Math.min(destra.bottom + 60, innerHeight - 70), fuori: Math.min(destra.bottom + 60, innerHeight - 70) > destra.bottom + 10 } : null,
        };
    });
    const tieni = async (scheda) => {
        await tocca('touchStart', scheda.x, scheda.y);
        await pausa(350);
        await tocca('touchMove', scheda.x + 2, scheda.y + 2);
        await pausa(100);
    };
    const prima = await stato();
    const uno = prima.schede.find((questa) => questa.lista === 0);
    if (!uno || !prima.pezzi[1]) {
        scrivi('❌', 'TK.1', 'la pagina ha una KanbanBoard con una scheda nella prima lista', `schede: ${prima.schede.length}`);
        await page.context().close();
        return;
    }
    const delBrowser = async (id) => page.evaluate((quale) => getComputedStyle(document.getElementById(quale)).getPropertyValue('-webkit-user-drag'), id);

    // TK.4: un dito che scorre subito, poi un tocco breve.
    await tocca('touchStart', uno.x, uno.y);
    await striscia(uno, { x: uno.x - 180, y: uno.y }, 6, 16);
    await tocca('touchEnd');
    await pausa(600);
    const scorsa = await stato();
    await aSinistra(0);
    const breve = (await stato()).schede.find((questa) => questa.id === uno.id);
    await tocca('touchStart', breve.x, breve.y);
    await pausa(60);
    await tocca('touchEnd');
    await pausa(600);
    const toccata = await stato();
    scrivi(scorsa.scorso > prima.scorso + 40 && !scorsa.presa && !scorsa.ombra && scorsa.schede.find((questa) => questa.id === uno.id)?.lista === 0 && toccata.aperta === uno.id && !toccata.presa && !toccata.spostata ? '✅' : '❌', 'TK.4', 'un dito che scorre subito fa scorrere la board e non prende la scheda; un tocco breve la apre', `scorrimento ${prima.scorso} → ${scorsa.scorso}, presa: ${scorsa.presa}, aperta: ${toccata.aperta || '-'}, spostata: ${toccata.spostata || '-'}`);

    // TK.1 e TK.6: pressione, il dito alla seconda lista, rilascio.
    const ferma = await stato();
    const presa = ferma.schede.find((questa) => questa.id === uno.id);
    await tieni(presa);
    const tenuta = await stato();
    const drag = await delBrowser(uno.id);
    await striscia({ x: presa.x + 2, y: presa.y + 2 }, ferma.pezzi[1], 10, 30);
    await foto('tocco-board.png');
    await tocca('touchEnd');
    await pausa(600);
    const lasciata = await stato();
    const dove = lasciata.schede.find((questa) => questa.id === uno.id)?.lista;
    scrivi(tenuta.ombra && tenuta.presa && dove === 1 && lasciata.spostata === `${uno.id} l1 l2 -` && !lasciata.ombra && !lasciata.presa ? '✅' : '❌', 'TK.1', 'una pressione di 250 ms prende la scheda, una copia segue il dito, e al rilascio sulla seconda lista la scheda ci passa', `presa: ${tenuta.presa}, copia: ${tenuta.ombra}, lista dopo: ${dove}, onMove: ${lasciata.spostata || '-'}`);
    scrivi(prima.azione === 'manipulation' && drag === 'none' ? '✅' : '❌', 'TK.6', 'sulle schede touch-action: manipulation, e col dito sulla scheda niente drag del browser', `${prima.azione}, drag del browser: ${drag}`);

    // TK.2: l'altra scheda della prima lista, lasciata sopra la prima scheda della seconda lista.
    const ora = await stato();
    const due = ora.schede.find((questa) => questa.lista === 0);
    const bersaglio = ora.schede.find((questa) => questa.lista === 1);
    if (due && bersaglio && ora.pezzi[1]) {
        await tieni(due);
        const sopraLei = { x: ora.pezzi[1].x, y: bersaglio.y };
        await striscia({ x: due.x + 2, y: due.y + 2 }, sopraLei, 10, 30);
        await tocca('touchEnd');
        await pausa(600);
        const dopo = await stato();
        const ordine = dopo.schede.filter((questa) => questa.lista === 1).map((questa) => questa.id);
        scrivi(dopo.spostata === `${due.id} l1 l2 ${bersaglio.id}` && ordine.indexOf(due.id) === ordine.indexOf(bersaglio.id) - 1 ? '✅' : '❌', 'TK.2', 'rilasciata sopra una scheda di un\'altra lista, la scheda va prima di quella', `onMove: ${dopo.spostata || '-'}, seconda lista: ${ordine.join(' ')}`);
    } else {
        scrivi('❌', 'TK.2', 'una scheda nella prima lista e una nella seconda', '');
    }

    // TK.7 (dalla v4.36.1, R2 della revisione della v4.36.0): la scheda passa sulla terza lista, che la rifiuta, poi esce dalla
    // lavagna, sotto, e il dito si alza lì: la lista non resta segnata, nessuna resta evidenziata e onRefuse non arriva, come col
    // mouse. Prima di TK.5, che scrive «UAT rifiutata».
    await aSinistra(2, 0.55);
    const fuori = await stato();
    const sette = fuori.schede.filter((questa) => questa.lista === 1).map((questa) => ({ ...questa, x: Math.min(Math.max(questa.x, fuori.largo * 0.2 + 20), questa.xr - 16) }))[0];
    if (sette && sette.x > fuori.largo * 0.2 && fuori.pezzi[2]?.visibile && fuori.sotto?.fuori) {
        await tieni(sette);
        await striscia({ x: sette.x + 2, y: sette.y + 2 }, fuori.pezzi[2], 10, 30);
        await pausa(300);
        const sullaTerza = await stato();
        await striscia(fuori.pezzi[2], fuori.sotto, 8, 30);
        await pausa(300);
        const uscita = await stato();
        await tocca('touchEnd');
        await pausa(600);
        const dopo = await stato();
        scrivi(sullaTerza.rifiuto && !uscita.rifiuto && !uscita.sopra && !dopo.rifiutata && dopo.schede.find((questa) => questa.id === sette.id)?.lista === 1 && !dopo.presa && !dopo.ombra ? '✅' : '❌', 'TK.7', 'passata sulla lista che la rifiuta e poi fuori dalla lavagna, la scheda lasciata lì torna dov\'era: la lista non resta segnata e onRefuse non arriva', `sulla terza: rifiutata ${sullaTerza.rifiuto}; fuori: rifiutata ${uscita.rifiuto}, evidenziata ${uscita.sopra}; onRefuse: ${dopo.rifiutata || '-'}; lista dopo: ${dopo.schede.find((questa) => questa.id === sette.id)?.lista}`);
    } else {
        scrivi('❌', 'TK.7', 'una scheda nella seconda lista, la terza lista in vista e posto sotto la lavagna', '');
    }

    // TK.5: dalla seconda lista alla terza, che rifiuta.
    // La terza lista comincia a metà della finestra: su un telefono una lista è larga quasi quanto lo schermo, e con la seconda a
    // sinistra la terza starebbe tutta nella striscia del bordo. La scheda si tocca fuori dalla striscia di sinistra.
    await aSinistra(2, 0.55);
    const rifiuto = await stato();
    const tre = rifiuto.schede.filter((questa) => questa.lista === 1).map((questa) => ({ ...questa, x: Math.min(Math.max(questa.x, rifiuto.largo * 0.2 + 20), questa.xr - 16) }))[0];
    if (tre && tre.x > rifiuto.largo * 0.2 && rifiuto.pezzi[2]?.visibile) {
        await tieni(tre);
        await striscia({ x: tre.x + 2, y: tre.y + 2 }, rifiuto.pezzi[2], 10, 30);
        await pausa(300);
        await tocca('touchEnd');
        await pausa(600);
        const dopo = await stato();
        scrivi(dopo.schede.find((questa) => questa.id === tre.id)?.lista === 1 && dopo.rifiutata.startsWith(`${tre.id} l3 `) && !dopo.presa && !dopo.ombra ? '✅' : '❌', 'TK.5', 'una lista che rifiuta la scheda non la riceve, e onRefuse arriva', `lista dopo: ${dopo.schede.find((questa) => questa.id === tre.id)?.lista}, onRefuse: ${dopo.rifiutata || '-'}`);
    } else {
        scrivi('❌', 'TK.5', 'una scheda nella seconda lista e la terza lista in vista', '');
    }

    // TK.3: dal principio, una scheda tenuta e il dito fermo al bordo destro.
    await aSinistra(0);
    const bordo = await stato();
    const quattro = bordo.schede.find((questa) => questa.lista === 1) ?? bordo.schede.find((questa) => questa.lista === 0);
    if (quattro && bordo.destra) {
        // Il dito sulla parte che si vede della scheda, a sinistra: la seconda lista a 390 px esce di lato.
        await tieni({ ...quattro, x: quattro.xl });
        await striscia({ x: quattro.xl, y: quattro.y }, bordo.destra, 8, 30);
        const scorrimenti = [];
        for (let volta = 0; volta < 6; volta++) {
            await pausa(250);
            scorrimenti.push((await stato()).scorso);
        }
        await foto('tocco-board-bordo.png');
        await striscia(bordo.destra, { x: bordo.destra.x - 110, y: bordo.destra.y }, 4, 30);
        await tocca('touchEnd');
        await pausa(600);
        const dopo = await stato();
        const lista = dopo.schede.find((questa) => questa.id === quattro.id)?.lista ?? -1;
        // Una volta sola: lo scorrimento della board va sempre avanti, senza i salti all'indietro di due scorrimenti che litigano.
        const avanti = scorrimenti.every((valore, volta) => volta === 0 || valore >= scorrimenti[volta - 1]);
        scrivi(scorrimenti.at(-1) > bordo.scorso + 150 && avanti && lista >= 3 ? '✅' : '❌', 'TK.3', 'col dito fermo al bordo destro la board scorre da sola, sempre avanti, e la scheda arriva a una lista che prima era fuori vista (dalla quarta in là)', `scorrimento ${bordo.scorso} → ${scorrimenti.join(', ')}, lista dopo: ${lista}`);
    } else {
        scrivi('❌', 'TK.3', 'una scheda per il bordo', '');
    }
    await page.context().close();
}

// CH (dalla v5.143.0, voce #5205, richiesta 547): il campo «Chiedi al <mestiere>» della barra, con `--chiedi`. A 1280 px: CH.1 il
// campo sta fra le azioni della barra, col nome «Chiedi al…» («Pregunta…», «Ask…»), aperto e visibile; CH.2 Ctrl+Maiusc+K porta il
// fuoco nel campo e non apre la ricerca, Ctrl+K resta della ricerca; CH.3 un testo e Invio: la risposta della pagina sotto il
// campo, in una zona `role=status`, e «Chiudi» la toglie; CH.4 axe col riquadro aperto. A 390 px: CH.5 il pulsante con l'avatar
// col nome del campo, che apre il campo sopra la barra col fuoco dentro, ed Esc lo chiude e rende il fuoco al pulsante.
async function campoChiedi(page) {
    const prima = page.viewportSize();
    await page.setViewportSize({ width: 1280, height: 800 });
    await ricarica(page);
    await page.waitForTimeout(1500);
    // Il nome è uno di quelli di resources/lingue/chiedi (R8 della revisione della PR #361): «Chiedi a Zed», il nome di riserva del
    // design system, vuol dire che i testi della cornice non sono arrivati.
    const nomi = new Set(['it', 'es', 'en'].flatMap((lingua) => Object.values(JSON.parse(readFileSync(new URL(`../resources/lingue/chiedi/${lingua}.json`, import.meta.url), 'utf8')))));
    const nome = { test: (testo) => nomi.has(testo) };
    const campo = page.locator('.zr-shell .zr-top-actions .zr-ask').first();
    const testo = campo.locator('input').first();
    const etichetta = (await testo.count()) ? ((await testo.getAttribute('aria-label')) ?? (await testo.getAttribute('placeholder')) ?? '') : '';
    scrivi((await testo.isVisible().catch(() => false)) && nome.test(etichetta) ? '✅' : '❌', 'CH.1', 'a 1280 px il campo «Chiedi…» sta fra le azioni della barra, aperto, col suo nome', etichetta || 'nessun campo');

    await page.locator('main').first().click({ position: { x: 5, y: 5 } }).catch(() => undefined);
    await page.keyboard.press('Control+Shift+K');
    await page.waitForTimeout(200);
    const dopoMaiuscolo = await page.evaluate((stato) => ({ fuoco: !!document.activeElement?.closest('.zr-ask'), ricerca: new Function(`return (${stato})()`)() }), statoDellaRicerca.toString());
    await page.keyboard.press('Escape');
    await page.locator('main').first().click({ position: { x: 5, y: 5 } }).catch(() => undefined);
    await page.keyboard.press('Control+K');
    await page.waitForTimeout(200);
    const dopoCtrlK = await page.evaluate((stato) => new Function(`return (${stato})()`)(), statoDellaRicerca.toString());
    await page.keyboard.press('Escape');
    scrivi(dopoMaiuscolo.fuoco && dopoMaiuscolo.ricerca === 'chiuso' && dopoCtrlK !== 'chiuso' ? '✅' : '❌', 'CH.2', 'Ctrl+Maiusc+K porta il fuoco nel campo e non apre la ricerca; Ctrl+K apre la ricerca', JSON.stringify({ ...dopoMaiuscolo, ctrlK: dopoCtrlK }));

    await testo.click().catch(() => undefined);
    await testo.fill('UAT sposta le scadenze').catch(() => undefined);
    await testo.press('Enter').catch(() => undefined);
    await page.waitForTimeout(300);
    const zona = campo.locator('[role=status]').first();
    const risposta = ((await zona.textContent().catch(() => '')) ?? '').trim();
    await controllaAxe(page, 'CH.4', 'col campo e la sua risposta');
    await zona.locator('button').last().click().catch(() => undefined);
    await page.waitForTimeout(200);
    const dopoChiudi = ((await zona.textContent().catch(() => '')) ?? '').trim();
    scrivi(risposta.includes('UAT: fatto nella pagina di prova.') && !dopoChiudi.includes('UAT: fatto') ? '✅' : '❌', 'CH.3', 'Invio manda il testo alla pagina, la sua risposta si legge sotto il campo e «Chiudi» la toglie', JSON.stringify({ risposta, dopoChiudi }));

    await page.setViewportSize({ width: 390, height: 844 });
    await ricarica(page);
    await page.waitForTimeout(1500);
    const pulsante = page.locator('.zr-shell .zr-ask .zr-ask-btn').first();
    const nomeDelPulsante = (await pulsante.getAttribute('aria-label').catch(() => null)) ?? '';
    await pulsante.click().catch(() => undefined);
    await page.waitForTimeout(300);
    const aperto = await page.evaluate(() => ({ fuoco: document.activeElement?.tagName === 'INPUT' && !!document.activeElement.closest('.zr-ask'), largo: document.documentElement.scrollWidth <= window.innerWidth }));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    const tornato = await page.evaluate(() => !!document.activeElement?.classList.contains('zr-ask-btn'));
    scrivi(nome.test(nomeDelPulsante) && aperto.fuoco && aperto.largo && tornato ? '✅' : '❌', 'CH.5', 'a 390 px il pulsante con l\'avatar apre il campo sopra la barra col fuoco dentro, senza scorrere di lato, ed Esc rende il fuoco al pulsante', JSON.stringify({ nomeDelPulsante, ...aperto, tornato }));
    await page.setViewportSize(prima ?? { width: 1280, height: 800 });
}

// AS (dalla v5.57.0, voce #4797): la sezione «Assistenti» della barra, con `--assistente`; lo stato lo dice `?assistente=` della
// pagina. AS.1 attivo: un gruppo col suo titolo, l'avatar, il nome, il mestiere e il punto dello stato, senza clic né «Attiva»
// finché il registro non ha gli indirizzi; AS.2 non attivo: nessuna sezione e nessun «Attiva»; AS.3 attivo: finché la risposta
// non arriva c'è lo scheletro, alto quanto la sezione (± 2 px), e le voci del modulo sopra non si spostano. Lo scheletro c'è solo
// dalla seconda pagina dello stesso workspace in cui la sezione c'era (R2 della revisione della v5.57.0): AS.3 lo misura alla
// visita «UAT alla Corta», con un MutationObserver messo prima del clic, perché la risposta può arrivare nel giro di pochi ms.
async function sezioneDegliAssistenti(page) {
    const stato = new URL(page.url()).searchParams.get('assistente');
    await ricarica(page);
    await page.waitForTimeout(1500);
    const sezione = await page.evaluate(() => {
        const gruppo = document.querySelector('.zr-nav-group.is-assistants:not([aria-hidden])');
        if (!gruppo) return null;
        const titolo = document.getElementById(gruppo.getAttribute('aria-labelledby') ?? '');
        return {
            ruolo: gruppo.getAttribute('role'),
            titolo: titolo?.textContent?.trim() ?? '',
            nome: gruppo.querySelector('.zr-asst-name')?.textContent?.trim() ?? '',
            mestiere: gruppo.querySelector('.zr-asst-label small')?.textContent?.trim() ?? '',
            avatar: !!gruppo.querySelector('.zr-asst-open > *'),
            punto: !!gruppo.querySelector('.zr-asst-dot'),
            link: gruppo.querySelectorAll('a').length,
            alto: gruppo.getBoundingClientRect().height,
            sopra: gruppo.previousElementSibling?.getBoundingClientRect().top ?? null,
        };
    });
    if (stato === 'attivo') {
        const ok = sezione && sezione.ruolo === 'group' && sezione.titolo && sezione.nome === 'Zed' && sezione.mestiere && sezione.avatar && sezione.punto && sezione.link === 0;
        scrivi(ok ? '✅' : '❌', 'AS.1', 'con l\'assistente attivo la barra ha la sezione col titolo, l\'avatar, il nome, il mestiere e il punto dello stato, senza clic', sezione ? JSON.stringify(sezione) : 'nessuna sezione');
        scrivi('➖', 'AS.2', 'con l\'assistente non attivo e senza indirizzo nel registro non c\'è la sezione né «Attiva»', 'la pagina ha l\'assistente attivo');
        await page.evaluate(() => {
            window.__uatScheletro = null;
            window.__uatSparita = false;
            const guarda = () => {
                const nodo = document.querySelector('.zr-nav-group.is-assistants[aria-hidden="true"]');
                if (nodo && !window.__uatScheletro) window.__uatScheletro = { alto: nodo.getBoundingClientRect().height, sopra: nodo.previousElementSibling?.getBoundingClientRect().top ?? null };
                if (!document.querySelector('.zr-nav-group.is-assistants')) window.__uatSparita = true;
            };
            new MutationObserver(guarda).observe(document.body, { childList: true, subtree: true });
        });
        await page.locator('[data-uat="vai-corta"]').first().click();
        await page.waitForTimeout(1500);
        const { scheletro, sparita, sopraDopo } = await page.evaluate(() => ({
            scheletro: window.__uatScheletro,
            sparita: window.__uatSparita,
            sopraDopo: document.querySelector('.zr-nav-group.is-assistants:not([aria-hidden])')?.previousElementSibling?.getBoundingClientRect().top ?? null,
        }));
        // Nella pagina di prova la cornice resta montata fra le visite: la sezione non sparisce e lo scheletro non serve. Con un
        // layout che si rimonta lo scheletro c'è, e allora tiene l'altezza della sezione.
        const ok3 = sezione && (scheletro ? Math.abs(scheletro.alto - sezione.alto) <= 2 && scheletro.sopra === sezione.sopra : !sparita && sopraDopo === sezione.sopra);
        scrivi(ok3 ? '✅' : '❌', 'AS.3', 'finché la risposta non arriva lo scheletro tiene lo spazio della sezione, e le voci sopra non si spostano', `alla Corta: ${scheletro ? `scheletro ${scheletro.alto} px, voce sopra a ${scheletro.sopra}` : `nessuno scheletro, sezione ${sparita ? 'sparita' : 'sempre in vista'}, voce sopra a ${sopraDopo}`}; sezione ${sezione ? `${sezione.alto} px, voce sopra a ${sezione.sopra}` : 'assente'}`);
    } else {
        scrivi('➖', 'AS.1', 'con l\'assistente attivo la barra ha la sezione col titolo, l\'avatar, il nome, il mestiere e il punto dello stato, senza clic', `la pagina ha l'assistente ${stato}`);
        const attiva = await page.locator('.zr-sidebar .zr-btn, nav .zr-btn').filter({ hasText: /Attiva|Activar|Activate/ }).count();
        scrivi(!sezione && !attiva ? '✅' : '❌', 'AS.2', 'con l\'assistente non attivo e senza indirizzo nel registro non c\'è la sezione né «Attiva»', `sezione ${sezione ? JSON.stringify(sezione) : 'assente'}; «Attiva» ${attiva}`);
        scrivi('➖', 'AS.3', 'finché la risposta non arriva lo scheletro tiene lo spazio della sezione, e le voci sopra non si spostano', `con l'assistente ${stato} la sezione non c'è, e senza sezione nella pagina di prima non c'è lo scheletro (R2)`);
    }
}

// AV (dalla v4.33.0, #3535): la barra d'avanzamento di Inertia dal pacchetto, con `--barra`. Durante una visita lenta: AV.1 la barra
// c'è, in alto, a tutta larghezza, alta 2 px, nel colore di `--pine` (non il #29d di Inertia) e a `--z-toast`, e il suo contenitore
// non prende i clic; AV.2 nessun `<style>` della barra nella pagina e nessuna violazione di `style-src`, nemmeno in console.
async function barraDiInertia(page, csp) {
    await page.evaluate(() => {
        window.__uatViolazioni = [];
        document.addEventListener('securitypolicyviolation', (evento) => window.__uatViolazioni.push(`${evento.violatedDirective} ${evento.blockedURI}`));
    });
    const lenta = page.locator('[data-uat="vai-corta-lenta"]').first();
    // Sulla pagina di prova la visita lenta tiene la barra sei secondi; su una pagina del modulo la barra si vede solo se la
    // risposta tarda più del ritardo di Inertia (250 ms): lì una barra che non compare è ➖, non ❌.
    const diProva = (await lenta.count()) > 0;
    if (diProva) {
        await lenta.click();
    } else {
        const interno = page.locator(`main a[href^="/"], main a[href^="${new URL(page.url()).origin}"]`).first();
        if (!(await interno.count())) {
            scrivi('➖', 'AV.1', 'durante una visita la barra d\'avanzamento è in alto, alta 2 px, nel colore --pine, a --z-toast, e non prende i clic', 'nessun collegamento interno da cliccare');
            return;
        }
        await interno.click();
    }
    await pausa(700);
    const barra = await page.evaluate(() => {
        const contenitore = document.querySelector('#nprogress');
        const linea = contenitore?.querySelector('.bar');
        if (!linea) return null;
        const dove = linea.getBoundingClientRect();
        const prova = document.createElement('span');
        prova.style.color = 'var(--pine)';
        document.body.appendChild(prova);
        const pine = getComputedStyle(prova).color;
        prova.remove();
        return {
            alto: Math.round(dove.top),
            spessore: Math.round(dove.height * 10) / 10,
            largo: Math.round(dove.width) === document.documentElement.clientWidth,
            colore: getComputedStyle(linea).backgroundColor,
            pine,
            livello: getComputedStyle(linea).zIndex,
            toast: getComputedStyle(document.documentElement).getPropertyValue('--z-toast').trim(),
            clic: getComputedStyle(contenitore).pointerEvents,
            sopra: contenitore.matches(':popover-open'),
        };
    }).catch(() => null);
    await page.screenshot({ path: join(cartella, 'barra-di-inertia.png'), clip: { x: 0, y: 0, width: page.viewportSize().width, height: 120 } });
    // In Chromium Inertia mette la barra in un popover, nello strato in cima: è quello che la tiene sopra la barra in alto e i dialoghi.
    const ok = barra && barra.alto === 0 && barra.spessore === 2 && barra.largo && barra.colore === barra.pine && barra.livello === barra.toast && barra.clic === 'none' && barra.sopra;
    scrivi(ok ? '✅' : !barra && !diProva ? '➖' : '❌', 'AV.1', 'durante una visita la barra d\'avanzamento è in alto, alta 2 px, nel colore --pine, a --z-toast, e non prende i clic', barra ? `in alto a ${barra.alto} px, alta ${barra.spessore} px, a tutta larghezza: ${barra.largo}; colore ${barra.colore} (--pine ${barra.pine}); z-index ${barra.livello} (--z-toast ${barra.toast}); pointer-events ${barra.clic}; nello strato in cima: ${barra.sopra}` : diProva ? 'la barra non c\'è' : 'la barra non è comparsa: la risposta è arrivata prima del ritardo di Inertia, o il collegamento ha ricaricato la pagina');
    await page.waitForFunction(() => !document.querySelector('#nprogress .bar'), null, { timeout: 15000 }).catch(() => undefined);
    // Lo `<style>` di Inertia lo aggiunge `createInertiaApp`, al caricamento: si cerca nella pagina, e le violazioni di `style-src` si
    // leggono anche in console, da quando la pagina si è aperta.
    const dopo = await page.evaluate(() => ({
        violazioni: window.__uatViolazioni ?? [],
        stili: [...document.querySelectorAll('style')].filter((stile) => stile.textContent?.includes('nprogress')).length,
    }));
    const inConsole = csp.blocchi.filter((blocco) => /style-src/.test(blocco));
    scrivi(dopo.violazioni.length === 0 && dopo.stili === 0 && inConsole.length === 0 ? '✅' : '❌', 'AV.2', 'nessun <style> della barra nella pagina e nessuna violazione di style-src', `violazioni durante la visita ${dopo.violazioni.length}${dopo.violazioni.length ? `: ${dopo.violazioni.slice(0, 3).join(' | ')}` : ''}; in console ${inConsole.length}; <style> della barra ${dopo.stili}`);
}

// TW (dalla v5.35.0, voce #4701; #4627 di zr-home): il tema del workspace sui token di <html>. TW.1: `data-tema-del-workspace` è
// quello atteso. TW.2: applicato, `--pine` è il principale dell'indirizzo; illeggibile, su <html> non c'è nessuna variabile scritta
// e restano i token. TW.3: l'inchiostro sulla superficie e il testo sul principale si leggono (4,5:1). TW.4: con l'altro modo e poi
// di nuovo col suo, la cornice ricalcola e torna allo stesso stato.
async function temaDelWorkspace(page, atteso) {
    const principale = new URL(page.url()).searchParams.get('principale');
    const leggi = () => page.evaluate(() => {
        const radice = document.documentElement;
        const sonda = document.createElement('span');
        document.body.appendChild(sonda);
        const colore = (proprieta, token) => {
            sonda.style[proprieta] = `var(${token})`;
            const valore = getComputedStyle(sonda)[proprieta];
            sonda.style[proprieta] = '';
            return valore;
        };
        const esito = {
            stato: radice.getAttribute('data-tema-del-workspace'),
            scritte: [...radice.style].filter((nome) => nome.startsWith('--')),
            pine: colore('color', '--pine'), ink: colore('color', '--ink'), surface: colore('color', '--surface'), onPine: colore('color', '--on-pine'),
            modo: radice.getAttribute('data-theme'),
        };
        sonda.remove();
        return esito;
    });
    const rgb = (testo) => (testo.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
    const luce = (testo) => {
        const [r, g, b] = rgb(testo).map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const rapporto = (a, b) => {
        const [x, y] = [luce(a), luce(b)].sort((p, q) => p - q);
        return Math.round(((y + 0.05) / (x + 0.05)) * 100) / 100;
    };
    const esadecimale = (testo) => `#${rgb(testo).map((c) => c.toString(16).padStart(2, '0')).join('')}`;
    const prima = await leggi();
    scrivi(prima.stato === atteso ? '✅' : '❌', 'TW.1', `il tema del workspace è ${atteso} (#4701)`, `data-tema-del-workspace ${prima.stato ?? 'assente'}, data-theme ${prima.modo ?? 'assente'}`);
    const giusto = atteso === 'applicato' ? principale !== null && esadecimale(prima.pine) === `#${principale.toLowerCase()}` && prima.scritte.length > 0 : prima.scritte.length === 0;
    scrivi(giusto ? '✅' : '❌', 'TW.2', atteso === 'applicato' ? 'il principale del workspace è il --pine della cornice (#4701)' : 'nessuna variabile del tema su <html>: restano i token di sempre (#4701, T1.2)', `--pine ${esadecimale(prima.pine)}, principale ${principale ?? '—'}, variabili scritte ${prima.scritte.length}`);
    const [testo, sulPrincipale] = [rapporto(prima.ink, prima.surface), rapporto(prima.onPine, prima.pine)];
    scrivi(testo >= 4.5 && sulPrincipale >= 4.5 ? '✅' : '❌', 'TW.3', 'l\'inchiostro sulla superficie e il testo sul principale si leggono, almeno 4,5:1 (#4701)', `inchiostro ${testo}:1, sul principale ${sulPrincipale}:1`);
    await page.evaluate((modo) => document.documentElement.setAttribute('data-theme', modo === 'dark' ? 'light' : 'dark'), prima.modo);
    const altro = await leggi();
    await page.evaluate((modo) => (modo === null ? document.documentElement.removeAttribute('data-theme') : document.documentElement.setAttribute('data-theme', modo)), prima.modo);
    const dopo = await leggi();
    const uguale = dopo.stato === prima.stato && dopo.pine === prima.pine && dopo.surface === prima.surface && dopo.scritte.join() === prima.scritte.join();
    scrivi(uguale && altro.stato !== null ? '✅' : '❌', 'TW.4', 'con l\'altro modo la cornice ricalcola il tema, e col suo torna com\'era (#4701, T1.3)', `altro modo ${altro.modo}: ${altro.stato}, --surface ${esadecimale(altro.surface)}; di nuovo ${dopo.modo ?? 'assente'}: ${dopo.stato}, --surface ${esadecimale(dopo.surface)}`);
}

// TS (dalla v4.36.0, #3757): il tema scuro dal CSS del pacchetto, con `--scuro`. Un fondo è scuro quando la sua luminanza è sotto
// 0,1 e chiaro quando è sopra 0,5; l'inchiostro all'opposto. TS.1 con `data-theme="dark"` e il sistema chiaro la pagina e la barra
// laterale sono scure; TS.2 con `data-theme="system"` e il sistema scuro, scure; TS.3 con `data-theme="system"` e il sistema chiaro,
// chiare; TS.4 senza `data-theme` e col sistema scuro, chiare: un modulo che non scrive la scelta della persona non diventa scuro da
// sé (correzione di zr-pm-cc del 13/11); TS.5 con `data-theme="light"` e il sistema scuro, chiare. Poi la pagina torna come l'ha
// aperta la UAT: scura scelta, sistema chiaro.
async function temaScuro(page) {
    const leggi = () => page.evaluate(() => {
        const rgb = (testo) => (testo.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
        const luce = ([r, g, b]) => {
            const lineare = (c) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
            return 0.2126 * lineare(r) + 0.7152 * lineare(g) + 0.0722 * lineare(b);
        };
        const corpo = getComputedStyle(document.body);
        const laterale = document.querySelector('.zr-shell .zr-side');
        return {
            tema: document.documentElement.getAttribute('data-theme'),
            schema: getComputedStyle(document.documentElement).colorScheme,
            fondo: luce(rgb(corpo.backgroundColor)),
            inchiostro: luce(rgb(corpo.color)),
            laterale: laterale ? luce(rgb(getComputedStyle(laterale).backgroundColor)) : null,
        };
    });
    const scuro = (l) => l.fondo < 0.1 && l.inchiostro > 0.5 && l.schema === 'dark' && (l.laterale === null || l.laterale < 0.1);
    const chiaro = (l) => l.fondo > 0.5 && l.inchiostro < 0.1 && l.schema !== 'dark' && (l.laterale === null || l.laterale > 0.5);
    const prova = (l) => `data-theme ${l.tema ?? 'assente'}, color-scheme ${l.schema}, luminanza del fondo ${l.fondo.toFixed(3)}, dell'inchiostro ${l.inchiostro.toFixed(3)}${l.laterale === null ? '' : `, della barra laterale ${l.laterale.toFixed(3)}`}`;
    const caso = async (tema, sistema) => {
        await page.evaluate((valore) => (valore === null ? document.documentElement.removeAttribute('data-theme') : document.documentElement.setAttribute('data-theme', valore)), tema);
        await page.emulateMedia({ colorScheme: sistema });
        await pausa(200);
        return leggi();
    };

    const primo = await leggi();
    scrivi(scuro(primo) ? '✅' : '❌', 'TS.1', 'con data-theme="dark" e il sistema chiaro la pagina e la barra laterale sono scure', prova(primo));
    await page.screenshot({ path: join(cartella, 'tema-scuro-1280.png') });
    const secondo = await caso('system', 'dark');
    scrivi(scuro(secondo) ? '✅' : '❌', 'TS.2', 'con data-theme="system" e il sistema scuro la pagina è scura', prova(secondo));
    const terzo = await caso('system', 'light');
    scrivi(chiaro(terzo) ? '✅' : '❌', 'TS.3', 'con data-theme="system" e il sistema chiaro la pagina è chiara', prova(terzo));
    const quarto = await caso(null, 'dark');
    scrivi(chiaro(quarto) ? '✅' : '❌', 'TS.4', 'senza data-theme e col sistema scuro la pagina resta chiara: il modulo non diventa scuro da sé', prova(quarto));
    await page.screenshot({ path: join(cartella, 'tema-senza-scelta-sistema-scuro-1280.png') });
    const quinto = await caso('light', 'dark');
    scrivi(chiaro(quinto) ? '✅' : '❌', 'TS.5', 'con data-theme="light" e il sistema scuro la pagina è chiara', prova(quinto));
    await caso('dark', 'light');
}

// RP (dalla v4.36.1, R1 della revisione della v4.36.0; #3888, richiesta 278): sulla pagina col percorso a scorrere è `.zr-main-body`,
// non `.zr-main`: anche lì lo scroll-padding lascia all'anello del fuoco i suoi 4 px. Solo sulle pagine di prova, con `pagina=percorso`.
async function scrollPaddingColPercorso(page) {
    const conPercorso = new URL(page.url());
    conPercorso.searchParams.set('pagina', 'percorso');
    const altra = await page.context().newPage();
    try {
        await vai(altra, conPercorso.href, { waitUntil: 'networkidle' });
        await altra.waitForSelector('.zr-shell .zr-main-body', { timeout: 15000 });
        const contenitori = await altra.evaluate(() => [...document.querySelectorAll('.zr-main, .zr-main-body')]
            .filter((uno) => /auto|scroll/.test(getComputedStyle(uno).overflowY))
            .map((uno) => `${uno.classList[0]} ${getComputedStyle(uno).scrollPaddingTop}`));
        const lascia = contenitori.length > 0 && contenitori.every((uno) => uno.endsWith(' 4px'));
        scrivi(lascia ? '✅' : '❌', 'RP.1', 'sulla pagina col percorso il contenitore che scorre lascia 4 px all\'anello del fuoco (scroll-padding, #3888)', contenitori.join(' · ') || 'nessun contenitore che scorre');
    } finally {
        await altra.close();
    }
}

// MV (dalla v4.32.0, #3534): meno movimento dal CSS del pacchetto, a 390 px. MV.1 con `prefers-reduced-motion: reduce` nessuna
// transizione: su ogni elemento della pagina e sui suoi ::before e ::after, sul cassetto aperto (una copia di `.zr-side` con
// `is-open`, accanto a lui), sulla freccia del selettore e su un elemento del modulo con una transizione sua (messa dallo script);
// MV.2 senza la preferenza il cassetto, la freccia e l'elemento del modulo hanno la loro; MV.3 con la preferenza lo spinner del
// Button gira ancora, a 2,4 s per giro. Alla fine la preferenza torna quella del browser.
async function menoMovimento(page) {
    const misura = () => page.evaluate(() => {
        const durata = (valore) => Math.max(0, ...valore.split(',').map((v) => (v.trim().endsWith('ms') ? parseFloat(v) / 1000 : parseFloat(v)) || 0));
        const lato = document.querySelector('.zr-shell .zr-side');
        const aperto = lato?.cloneNode(false);
        aperto?.classList.add('is-open');
        aperto?.removeAttribute('id');
        if (aperto) lato.parentNode.insertBefore(aperto, lato);
        const delModulo = document.createElement('div');
        delModulo.style.transition = 'opacity 1s';
        document.querySelector('main')?.appendChild(delModulo) ?? document.body.appendChild(delModulo);
        const spinner = document.createElement('span');
        spinner.className = 'zr-btn-spin';
        document.body.appendChild(spinner);
        let massima = 0;
        for (const el of document.querySelectorAll('*')) {
            for (const parte of [null, '::before', '::after']) {
                massima = Math.max(massima, durata(getComputedStyle(el, parte).transitionDuration));
            }
        }
        const chev = document.querySelector('.zr-shell .zr-ws-chev');
        const visto = {
            massima,
            cassetto: aperto ? durata(getComputedStyle(aperto).transitionDuration) : null,
            freccia: chev ? durata(getComputedStyle(chev).transitionDuration) : null,
            modulo: durata(getComputedStyle(delModulo).transitionDuration),
            spinner: `${getComputedStyle(spinner).animationName} ${getComputedStyle(spinner).animationDuration}`,
        };
        aperto?.remove();
        delModulo.remove();
        spinner.remove();
        return visto;
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const meno = await misura();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const solito = await misura();
    await page.emulateMedia({ reducedMotion: null });
    // La freccia del selettore manca solo dove il selettore non c'è: nella cornice dello staff e, dalla v5.148.0, in quella di chi è
    // solo cliente (se lì il selettore manca a ragione lo dice CL.2): altrove manca = ❌.
    const frecciaBuona = (misurata, buona) => (misurata === null ? conLoStaff || colCliente : buona(misurata));
    scrivi(meno.massima === 0 && meno.cassetto === 0 && meno.modulo === 0 && frecciaBuona(meno.freccia, (durata) => durata === 0) ? '✅' : '❌', 'MV.1', 'con prefers-reduced-motion: reduce nessuna transizione, anche sul cassetto, sulla freccia del selettore e su un elemento del modulo', `la più lunga ${meno.massima}s; cassetto ${meno.cassetto}s, freccia ${meno.freccia ?? '—'}s, modulo ${meno.modulo}s`);
    scrivi(solito.cassetto > 0 && solito.modulo === 1 && frecciaBuona(solito.freccia, (durata) => durata > 0) ? '✅' : '❌', 'MV.2', 'senza la preferenza il cassetto, la freccia del selettore e l\'elemento del modulo hanno la loro transizione', `cassetto ${solito.cassetto}s, freccia ${solito.freccia ?? 'non c\'è'}${solito.freccia === null ? '' : 's'}, modulo ${solito.modulo}s`);
    scrivi(meno.spinner === 'zr-spin 2.4s' ? '✅' : '❌', 'MV.3', 'con la preferenza lo spinner del Button gira ancora, a 2,4 s per giro', meno.spinner);
}

// CS (dalla v5.32.4, voce #4693, decisione 674136c8 di zr-pm-a6; richiesta 392): un campo spento del design system si vede spento,
// come pulsanti, caselle e interruttori. Lo script mette nella pagina, col CSS del pacchetto, i campi di Field (input in
// `.zr-input` con l'icona, select in `.zr-select` con la freccia, textarea in `.zr-field`): spenti con `disabled`, spenti perché
// stanno in un `fieldset` con `disabled` (l'assistenza in sola lettura, #3397), e accesi. CS.1 e CS.2: opacità .5 e cursore
// not-allowed, e l'icona del campo spento a .5 anche lei; CS.3: i campi accesi non cambiano (opacità 1, la select col pointer).
async function campiSpenti(page) {
    const visto = await page.evaluate(() => {
        const campi = (spento) => `<div class="zr-field"><div class="zr-input has-icon"><span class="zr-icon"></span><input${spento} value="a"></div></div>`
            + `<div class="zr-field"><div class="zr-select"><select${spento}><option>a</option></select><span class="zr-icon"></span></div></div>`
            + `<div class="zr-field"><textarea${spento}>a</textarea></div>`;
        const scatola = document.createElement('div');
        scatola.innerHTML = `<div data-cs="spenti">${campi(' disabled')}</div><fieldset disabled data-cs="fieldset">${campi('')}</fieldset><div data-cs="accesi">${campi('')}</div>`;
        (document.querySelector('main') ?? document.body).appendChild(scatola);
        const stile = (el) => `${getComputedStyle(el).opacity} ${getComputedStyle(el).cursor}`;
        const gruppo = (nome) => {
            const dentro = scatola.querySelector(`[data-cs="${nome}"]`);
            return {
                campi: [...dentro.querySelectorAll('input, select, textarea')].map(stile),
                icone: [...dentro.querySelectorAll('.zr-icon')].map((icona) => getComputedStyle(icona).opacity),
            };
        };
        const esito = { spenti: gruppo('spenti'), fieldset: gruppo('fieldset'), accesi: gruppo('accesi') };
        scatola.remove();
        return esito;
    });
    const spento = (g) => g.campi.length === 3 && g.campi.every((c) => c === '0.5 not-allowed') && g.icone.length === 2 && g.icone.every((o) => o === '0.5');
    const dice = (g) => `campi ${g.campi.join(', ')}; icone ${g.icone.join(', ')}`;
    scrivi(spento(visto.spenti) ? '✅' : '❌', 'CS.1', 'un input, una select e una textarea con disabled hanno opacità .5 e il cursore not-allowed, e l\'icona del campo è a .5 (#4693, richiesta 392)', dice(visto.spenti));
    scrivi(spento(visto.fieldset) ? '✅' : '❌', 'CS.2', 'gli stessi campi dentro un fieldset con disabled si vedono spenti allo stesso modo (#4693, #3397)', dice(visto.fieldset));
    const [input, select, textarea] = visto.accesi.campi;
    const accesi = visto.accesi.campi.length === 3 && visto.accesi.campi.every((c) => c.startsWith('1 ') && !c.endsWith('not-allowed')) && select === '1 pointer' && visto.accesi.icone.every((o) => o === '1');
    scrivi(accesi ? '✅' : '❌', 'CS.3', 'i campi accesi non cambiano: opacità 1, la select col cursore pointer, le icone piene (#4693)', `input ${input}, select ${select}, textarea ${textarea}; icone ${visto.accesi.icone.join(', ')}`);

    // CS.4-CS.6 (voce #4703, zr-pm-a6 04/12, casi di zr-board): i chip del ToggleGroup spenti, e gli input di testo del modulo, senza
    // .zr-input, dentro un fieldset spento. Una classe di utilità fuori dagli strati (come Tailwind nel modulo) vince comunque.
    // Dalla v5.125.0 (#5230) le regole dei chip spenti e scelti stanno in ToggleGroup.css: una pagina senza il componente (staff, cliente,
    // un modulo) le prende come chi scrive a mano le classi .zr-toggle, che quel file lo importa (README; revisione della PR 341, R1).
    const ilFoglio = readFileSync(fileURLToPath(new URL('../resources/css/zeiras/ToggleGroup.css', import.meta.url)), 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '').replace(/^@layer [^{]*;$/m, '').trim();
    const altri = await page.evaluate((toggle) => {
        const regole = (fogli) => fogli.flatMap((f) => { try { return [...f.cssRules]; } catch { return []; } });
        const tutte = (elenco) => elenco.flatMap((r) => [r, ...(r.cssRules ? tutte([...r.cssRules]) : [])]);
        const ceIl = tutte(regole([...document.styleSheets])).some((r) => r.selectorText === '.zr-toggle:disabled');
        const scatola = document.createElement('div');
        const chip = (classi) => `<button type="button" class="zr-toggle${classi}">a</button>`;
        // La CSP di tutti non ammette stili scritti nella pagina: la classe di utilità entra in coda al primo foglio, fuori dagli strati,
        // e i campioni dei token prendono lo sfondo dal loro oggetto style.
        const foglio = [...document.styleSheets].find((f) => { try { return f.cssRules.length >= 0; } catch { return false; } });
        const posto = foglio.insertRule('.uat-cs-utilita { opacity: 1; }', foglio.cssRules.length);
        const delToggle = ceIl ? null : foglio.insertRule(toggle, foglio.cssRules.length);
        scatola.innerHTML = `<div class="zr-toggle-group is-multi" data-cs="chip">${chip('')}${chip(' is-on')}</div>`
            + `<fieldset disabled><div class="zr-toggle-group is-multi" data-cs="chip-spenti">${chip('')}${chip(' is-on')}</div>`
            + '<input data-cs="testo" value="a"><input type="email" data-cs="email" value="a@b.it"><input data-cs="utilita" class="uat-cs-utilita" value="a">'
            + '<label class="zr-check"><input type="checkbox" data-cs="casella"><span></span></label></fieldset>'
            + '<input data-cs="fuori" value="a"><span data-cs="sunken"></span><span data-cs="raised"></span><span data-cs="soft"></span>';
        (document.querySelector('main') ?? document.body).appendChild(scatola);
        for (const [nome, token] of [['sunken', '--surface-sunken'], ['raised', '--surface-raised'], ['soft', '--pine-soft']]) {
            scatola.querySelector(`[data-cs="${nome}"]`).style.background = `var(${token})`;
        }
        const uno = (sel) => scatola.querySelector(sel);
        const cs = (el) => getComputedStyle(el);
        const chipVisto = (gruppo) => [...uno(`[data-cs="${gruppo}"]`).querySelectorAll('.zr-toggle')].map((b) => ({ op: cs(b).opacity, cur: cs(b).cursor, bg: cs(b).backgroundColor }));
        const campo = (nome) => `${cs(uno(`[data-cs="${nome}"]`)).opacity} ${cs(uno(`[data-cs="${nome}"]`)).cursor}`;
        const esito = {
            chip: chipVisto('chip'), spenti: chipVisto('chip-spenti'),
            sunken: cs(uno('[data-cs="sunken"]')).backgroundColor, raised: cs(uno('[data-cs="raised"]')).backgroundColor, soft: cs(uno('[data-cs="soft"]')).backgroundColor,
            testo: campo('testo'), email: campo('email'), utilita: campo('utilita'), casella: campo('casella'), fuori: campo('fuori'),
        };
        scatola.remove();
        if (delToggle !== null) foglio.deleteRule(delToggle);
        foglio.deleteRule(posto);
        return esito;
    }, ilFoglio);
    const [spentoNo, spentoSi] = altri.spenti;
    const chipBuoni = altri.sunken !== altri.raised && spentoNo.op === '0.5' && spentoNo.cur === 'not-allowed' && spentoNo.bg === altri.sunken
        && spentoSi.op === '0.5' && spentoSi.bg === altri.soft && altri.chip[0].bg === altri.raised && altri.chip[0].op === '1' && altri.chip[1].bg === altri.soft;
    scrivi(chipBuoni ? '✅' : '❌', 'CS.4', 'un chip del ToggleGroup spento e non scelto ha opacità .5, il cursore not-allowed e lo sfondo dei campi spenti; uno spento e scelto tiene il suo (#4703)', `spento ${spentoNo.op} ${spentoNo.cur} ${spentoNo.bg} (sunken ${altri.sunken}); spento e scelto ${spentoSi.bg} (pine-soft ${altri.soft}); acceso ${altri.chip[0].op} ${altri.chip[0].bg}, scelto ${altri.chip[1].bg}`);
    scrivi(altri.testo === '0.5 not-allowed' && altri.email === '0.5 not-allowed' ? '✅' : '❌', 'CS.5', 'un input di testo senza .zr-input dentro un fieldset spento si vede spento: opacità .5 e cursore not-allowed (#4703)', `testo ${altri.testo}, email ${altri.email}`);
    scrivi(altri.fuori.startsWith('1 ') && !altri.fuori.endsWith('not-allowed') && altri.utilita.startsWith('1 ') && altri.casella.startsWith('0 ') ? '✅' : '❌', 'CS.6', 'fuori da un fieldset spento l\'input resta acceso, la classe di utilità del modulo vince, e la casella del design system resta trasparente sopra il suo segno (#4703)', `fuori ${altri.fuori}, utilità ${altri.utilita}, casella ${altri.casella}`);
}

// NA (dalla v5.88.0, voce #5066, richiesta 459, rimedio R18): una voce della barra con «Non attivo» accanto (Business di Finanze)
// non spezza il nome a metà parola. Lo script mette nella pagina, col CSS del pacchetto, un gruppo di voci largo come le voci della
// barra da 208 px (183) e uno come quelle del cassetto (295). NA.1: a 183 il nome sta su una riga e la scritta va sotto, dentro la
// voce. NA.2: a 295 nome e scritta stanno su una riga, e la voce è alta come una senza scritta. NA.3: un nome lungo va
// a capo accanto all'icona, non sotto (R1 della revisione).
async function voceNonAttiva(page) {
    const misura = (larghezza) => page.evaluate((largo) => {
        const gruppo = document.createElement('div');
        gruppo.className = 'zr-nav-group';
        gruppo.style.width = `${largo}px`;
        gruppo.innerHTML = '<a class="zr-nav-item is-soon is-inactive" aria-disabled="true"><svg class="zr-icon" width="18" height="18"></svg><span class="zr-nav-label">Business</span><span class="zr-nav-soon">Non attivo</span></a>'
            + '<a class="zr-nav-item"><svg class="zr-icon" width="18" height="18"></svg><span class="zr-nav-label">UAT Oggi</span></a>'
            + '<a class="zr-nav-item is-soon is-inactive" aria-disabled="true"><svg class="zr-icon" width="18" height="18"></svg><span class="zr-nav-label">Fatturazione elettronica</span><span class="zr-nav-soon">Non attivo</span></a>';
        document.body.append(gruppo);
        const [voce, semplice, lunga] = [...gruppo.children];
        const icona = lunga.querySelector('.zr-icon').getBoundingClientRect(), nome = lunga.querySelector('.zr-nav-label').getBoundingClientRect();
        const accanto = nome.left >= icona.right - 0.5 && nome.top < icona.bottom;
        const l = voce.querySelector('.zr-nav-label').getBoundingClientRect(), c = voce.querySelector('.zr-nav-soon').getBoundingClientRect(), v = voce.getBoundingClientRect();
        const esito = { righeNome: Math.round(l.height / 20), sotto: c.top >= l.bottom - 1, dentro: c.right <= v.right + 0.5 && c.bottom <= v.bottom + 0.5, alta: Math.round(v.height), semplice: Math.round(semplice.getBoundingClientRect().height), accanto };
        gruppo.remove();
        return esito;
    }, larghezza);
    const stretta = await misura(183), larga = await misura(295);
    scrivi(stretta.righeNome === 1 && stretta.sotto && stretta.dentro ? '✅' : '❌', 'NA.1', 'nella barra da 208 px «Business» con «Non attivo» accanto sta su una riga e la scritta va sotto, dentro la voce (#5066)', JSON.stringify(stretta));
    scrivi(larga.righeNome === 1 && !larga.sotto && larga.alta === larga.semplice ? '✅' : '❌', 'NA.2', 'nel cassetto nome e «Non attivo» stanno su una riga, la voce alta come una senza scritta (#5066)', JSON.stringify(larga));
    scrivi(stretta.accanto && larga.accanto ? '✅' : '❌', 'NA.3', 'un nome lungo con «Non attivo» («Fatturazione elettronica») va a capo accanto all\'icona, non sotto (#5066, revisione R1)', JSON.stringify({ stretta: stretta.accanto, larga: larga.accanto }));
}

// SL (dalla v5.33.0, voce #4710, richiesta 393 di zr-crm): un campo di Field in sola lettura si vede diverso da uno acceso, senza
// sembrare spento. Lo script mette nella pagina, col CSS del pacchetto, un input in `.zr-input` e una textarea in `.zr-field` con
// readonly, gli stessi accesi e gli stessi con disabled. SL.1: fondo surface-sunken, bordo line-strong (dalla v5.33.1), cursore auto, opacità 1. SL.2: il
// Tab porta il fuoco al campo in sola lettura, con l'anello (outline 2px) e il bordo del fuoco. SL.3: accesi come prima, spenti
// con lo stesso fondo incassato (R7, dalla v5.33.0). SL.4 (v5.33.1, zr-bookings, zr-pm-70 05/12): il bordo del campo in sola lettura
// è almeno a 3:1 sulle superfici su cui sta (surface, surface-raised, surface-sunken) e, coi colori forzati, sul fondo della pagina.
async function campiInSolaLettura(page) {
    const visto = await page.evaluate(() => {
        const campi = (attr) => `<div class="zr-field"><div class="zr-input"><input${attr} value="ABC-001"></div></div><div class="zr-field"><textarea${attr}>testo</textarea></div>`;
        const scatola = document.createElement('div');
        scatola.innerHTML = `<button type="button" data-sl="prima">prima</button><div data-sl="sola">${campi(' readonly')}</div><div data-sl="accesi">${campi('')}</div><div data-sl="spenti">${campi(' disabled')}</div>`;
        (document.querySelector('main') ?? document.body).appendChild(scatola);
        const colore = (nome) => { const p = document.createElement('i'); p.style.color = `var(--${nome})`; scatola.appendChild(p); const c = getComputedStyle(p).color; p.remove(); return c; };
        const stile = (el) => { const c = getComputedStyle(el); return { fondo: c.backgroundColor, bordo: c.borderTopColor, cursore: c.cursor, opacita: c.opacity }; };
        const gruppo = (nome) => [...scatola.querySelectorAll(`[data-sl="${nome}"] input, [data-sl="${nome}"] textarea`)].map(stile);
        return { sola: gruppo('sola'), accesi: gruppo('accesi'), spenti: gruppo('spenti'), sunken: colore('surface-sunken'), raised: colore('surface-raised'), strong: colore('line-strong'), focus: colore('focus') };
    });
    await page.focus('[data-sl="prima"]');
    await page.keyboard.press('Tab');
    const fuoco = await page.evaluate(() => {
        const a = document.activeElement;
        const c = getComputedStyle(a);
        return { dentro: a.matches('[data-sl="sola"] input[readonly]'), anello: `${c.outlineStyle} ${c.outlineWidth}`, bordo: c.borderTopColor };
    });
    await page.evaluate(() => document.querySelector('[data-sl="prima"]')?.parentElement?.remove());
    const sola = visto.sola.length === 2 && visto.sola.every((c) => c.fondo === visto.sunken && c.bordo === visto.strong && c.cursore === 'auto' && c.opacita === '1');
    scrivi(sola ? '✅' : '❌', 'SL.1', 'un input e una textarea in sola lettura hanno il fondo surface-sunken, il bordo line-strong, il cursore auto e il testo pieno (#4710, richiesta 393)', JSON.stringify(visto.sola));
    scrivi(fuoco.dentro && fuoco.anello === 'solid 2px' && fuoco.bordo === visto.focus ? '✅' : '❌', 'SL.2', 'il Tab porta il fuoco al campo in sola lettura, con l\'anello e il bordo del fuoco (#4710)', JSON.stringify(fuoco));
    const accesi = visto.accesi.every((c) => c.fondo === visto.raised && c.bordo === visto.strong && c.opacita === '1');
    const spenti = visto.spenti.every((c) => c.fondo === visto.sunken && c.opacita === '0.5' && c.cursore === 'not-allowed');
    scrivi(accesi && spenti ? '✅' : '❌', 'SL.3', 'i campi accesi non cambiano; quelli spenti (R7) hanno opacità .5, cursore not-allowed e, dalla v5.33.0, il fondo surface-sunken (#4710, zr-pm-70 04/12)', JSON.stringify({ accesi: visto.accesi, spenti: visto.spenti }));
    const misura = async () => page.evaluate(() => {
        const rgb = (c) => (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
        const luce = (c) => rgb(c).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
        const rapporto = (a, b) => { const [x, y] = [luce(a), luce(b)].sort((p, q) => p - q); return Math.round(((y + 0.05) / (x + 0.05)) * 100) / 100; };
        const scatola = document.createElement('div');
        (document.querySelector('main') ?? document.body).appendChild(scatola);
        const esiti = {};
        for (const superficie of ['surface', 'surface-raised', 'surface-sunken']) {
            const piano = document.createElement('div');
            piano.style.background = `var(--${superficie})`;
            piano.innerHTML = '<div class="zr-field"><div class="zr-input"><input readonly value="5"></div></div>';
            scatola.appendChild(piano);
            esiti[superficie] = rapporto(getComputedStyle(piano.querySelector('input')).borderTopColor, getComputedStyle(piano).backgroundColor);
        }
        scatola.remove();
        return esiti;
    });
    const chiaro = await misura();
    await page.emulateMedia({ forcedColors: 'active' });
    const forzati = await misura();
    await page.emulateMedia({ forcedColors: 'none' });
    const tre = (esiti) => Object.values(esiti).length === 3 && Object.values(esiti).every((r) => r >= 3);
    scrivi(tre(chiaro) && tre(forzati) ? '✅' : '❌', 'SL.4', 'il bordo del campo in sola lettura è almeno a 3:1 su surface, surface-raised e surface-sunken, anche coi colori forzati (v5.33.1, zr-bookings)', JSON.stringify({ tema: chiaro, forzati }));
}

// DV (dalla v5.33.0, voce #4709, richiesta 394 di zr-project): un Dialog senza children non mostra un corpo vuoto fra la testata e le
// azioni. Lo script mette nella pagina, col CSS del pacchetto, due dialoghi come li rende il bundle, uno col corpo vuoto e uno con un
// paragrafo, a 390 e a 1280 px. DV.1: il corpo vuoto è alto 0. DV.2: quello con contenuto ha il padding del design system.
async function dialogoVuoto(page) {
    const misura = () => page.evaluate(() => {
        const dialogo = (corpo) => `<div class="zr-scrim is-inline"><div class="zr-dialog" role="dialog" aria-label="prova"><header class="zr-dialog-head"><h2>Titolo</h2></header><p class="zr-dialog-desc">Descrizione</p><div class="zr-dialog-body">${corpo}</div><footer class="zr-dialog-foot"><button type="button" class="zr-btn">Ok</button></footer></div></div>`;
        const scatola = document.createElement('div');
        scatola.innerHTML = dialogo('') + dialogo('<p>contenuto</p>');
        (document.querySelector('main') ?? document.body).appendChild(scatola);
        const corpi = [...scatola.querySelectorAll('.zr-dialog-body')];
        const pad = document.createElement('i'); pad.style.paddingTop = 'var(--space-5)'; scatola.appendChild(pad);
        const esito = { vuoto: corpi[0].getBoundingClientRect().height, pieno: corpi[1].getBoundingClientRect().height, padding: getComputedStyle(corpi[1]).paddingTop, atteso: getComputedStyle(pad).paddingTop };
        scatola.remove();
        return esito;
    });
    const prima = page.viewportSize();
    const stretto = await misura();
    await page.setViewportSize({ width: 1280, height: 800 });
    const largo = await misura();
    if (prima) await page.setViewportSize(prima);
    scrivi(stretto.vuoto === 0 && largo.vuoto === 0 ? '✅' : '❌', 'DV.1', 'un Dialog senza children non mostra il corpo: alto 0 a 390 e a 1280 px (#4709, richiesta 394)', `390: ${stretto.vuoto}; 1280: ${largo.vuoto}`);
    const pieno = (m) => m.pieno > 0 && m.padding === m.atteso;
    scrivi(pieno(stretto) && pieno(largo) ? '✅' : '❌', 'DV.2', 'un Dialog con contenuto mostra il corpo col padding --space-5, come prima (#4709)', `390: ${stretto.pieno} ${stretto.padding}; 1280: ${largo.pieno} ${largo.padding}; atteso ${stretto.atteso}`);
}

async function ilCliente(page, larghezza) {
    const id = larghezza > 720 ? 'CL' : 'CL390';
    const campo = await page.evaluate(() => {
        const ricerca = document.querySelector('.zr-shell .zr-top > .zr-search');
        return { c: ricerca !== null, visibile: !!ricerca && getComputedStyle(ricerca).display !== 'none' && ricerca.getClientRects().length > 0 };
    });
    await page.keyboard.press('Control+k');
    await pausa(300);
    const dopo = await page.evaluate(() => {
        const a = document.activeElement;
        const azioni = document.querySelector('.zr-shell .zr-top-actions');
        return {
            fuoco: !a || a === document.body ? 'documento' : a.getClientRects().length > 0 ? 'visibile' : 'nascosto',
            aperta: document.querySelector('.zr-shell .zr-top > .zr-search.is-open') !== null,
            azioni: !!azioni && getComputedStyle(azioni).visibility !== 'hidden',
        };
    });
    // Dalla v4.18.0 (`search={false}`, richiesta 201) il campo non c'è proprio: non si vede lo stesso.
    scrivi(!campo.visibile && dopo.fuoco !== 'nascosto' && !dopo.aperta && dopo.azioni ? '✅' : '❌', `${id}.1`, `a ${larghezza} px il campo della ricerca non si vede; Ctrl+K non la apre, non porta il fuoco su un elemento nascosto e lascia campanella e profilo`, `campo: ${campo.c ? (campo.visibile ? 'visibile' : 'nascosto') : 'assente'}, dopo Ctrl+K: fuoco ${dopo.fuoco}, ricerca aperta: ${dopo.aperta}, azioni visibili: ${dopo.azioni}`);
    // CL.4 (dalla v4.13.1): senza il campo della ricerca, campanella e profilo restano in fondo a destra della barra in alto, come
    // nella `Cornice`, e non scivolano a sinistra accanto alla barra laterale.
    const posto = await page.evaluate(() => {
        const barra = document.querySelector('.zr-shell .zr-top')?.getBoundingClientRect();
        const azioni = document.querySelector('.zr-shell .zr-top-actions')?.getBoundingClientRect();
        return barra && azioni ? Math.round(barra.right - azioni.right) : null;
    });
    scrivi(posto !== null && posto >= 0 && posto <= 32 ? '✅' : '❌', `${id}.4`, `a ${larghezza} px campanella e profilo stanno a destra della barra in alto`, `distanza dal bordo destro: ${posto} px`);
    await page.evaluate(() => document.activeElement?.blur());
    if (larghezza <= 720) {
        return;
    }
    const barra = await page.evaluate(() => {
        const s = document.querySelector('.zr-shell .zr-ws-switch');
        // Ciò che il selettore dice, nella forma dell'`aria-label` dell'`AppShell`: dalla v4.26.1 (righe 240 e 241) la descrizione e i due testi.
        const detto = s && (s.getAttribute('aria-label') ?? `${s.getAttribute('aria-description')}: ${s.querySelector('.zr-ws-company')?.textContent} › ${s.querySelector('.zr-ws-name')?.textContent}`);
        return {
            selettore: detto,
            piano: document.querySelector('.zr-shell .zr-plan') !== null,
            moduli: document.querySelector('.zr-shell .zr-product-switch') !== null,
        };
    });
    const cerca = new URL(page.url()).searchParams;
    const diProva = await page.locator('#uat-ultima').count() > 0;
    // Sulla pagina di prova si sa se la persona ha aziende; su una pagina vera il selettore può esserci o no, ma non dire altro.
    const atteso = diProva ? cerca.get('aziende') === '1' : barra.selettore !== null;
    const selettoreGiusto = atteso ? /^[^:]+: \S.* › \S/.test(barra.selettore ?? '') && !barra.selettore.includes('null') : barra.selettore === null;
    scrivi(selettoreGiusto && !barra.piano && !barra.moduli ? '✅' : '❌', 'CL.2', 'il selettore dice lo spazio del cliente, e chi è solo cliente non lo ha; niente riquadro del piano, niente menu Moduli', `selettore: ${barra.selettore === null ? 'assente' : `«${barra.selettore}»`}, piano: ${barra.piano}, menu Moduli: ${barra.moduli}`);
    await page.click('.zr-shell .zr-avatar-btn');
    await pausa(300);
    const voci = await page.evaluate(() => [...document.querySelectorAll('.zr-profile-menu > [role="menuitem"], .zr-profile-menu > .zr-menu-sep')].map((voce) => (voce.matches('.zr-menu-sep') ? '—' : voce.textContent?.trim())));
    // Su una pagina vera (senza `#uat-ultima`, che c'è solo sulla pagina di prova) «Esci» chiuderebbe la sessione di chi lancia
    // lo script, e il giro a 390 px non entrerebbe più (giro di zr-bookings-f6 su app.zeiras.com, 07/11/2026): lì non si clicca.
    const giuste = diProva ? (!atteso && cerca.get('nuovo') === '1' ? voci.length === 6 : voci.length === 5) : [5, 6].includes(voci.length);
    if (!diProva) {
        await page.keyboard.press('Escape');
        scrivi(giuste && voci.at(-2) === '—' ? '➖' : '❌', 'CL.3', 'il menu del profilo è Profilo, Impostazioni, («Crea il tuo workspace» per chi è solo cliente), Informativa privacy, una linea, Esci; «Esci» chiama il modulo', `${voci.join(' | ')}; «Esci» non cliccato: la pagina non è quella di prova`);
        return;
    }
    await page.locator('.zr-profile-menu [role="menuitem"]').last().click();
    await pausa(300);
    const uscito = await page.evaluate(() => document.querySelector('#uat-ultima')?.textContent ?? '');
    scrivi(giuste && voci.at(-2) === '—' && uscito === 'esci' ? '✅' : '❌', 'CL.3', 'il menu del profilo è Profilo, Impostazioni, («Crea il tuo workspace» per chi è solo cliente), Informativa privacy, una linea, Esci; «Esci» chiama il modulo', `${voci.join(' | ')}; dopo Esci: «${uscito}»`);
}

/**
 * LG e CE (dalla v5.152.0, voci #5341 e #5342, richieste 562 e 563). LG.1: il centro del «+» sta all'altezza di quello del logo, scarto
 * massimo 1 px (a 390 px nel cassetto); ➖ senza il «+». CE.1: col cursore nella ricerca l'anello del fuoco è uno, attorno al campo
 * intero, e il testo non ne ha uno suo. CE.2: il clic sulla × svuota il campo. CE.3, con `--al-tocco`: la × si prende
 * su 44 px anche a 1024 px.
 */
async function logoERicerca(page, largo) {
    const id = (sigla) => `${sigla}${largo ? '' : '390'}`;
    const dove = largo ? 'a 1280 px' : 'a 390 px';
    if (!largo) {
        await page.click('.zr-shell .zr-top-menu');
        await pausa(500);
    }
    const centri = await page.evaluate(() => {
        const centro = (e) => { const r = e?.getBoundingClientRect(); return r && r.width ? Math.round((r.top + r.height / 2) * 10) / 10 : null; };
        return [centro(document.querySelector('.zr-shell .zr-brand-row :is(svg, img)')), centro(document.querySelector('.zr-shell .zr-brand-row .zr-create'))];
    });
    scrivi(centri[1] === null ? '➖' : centri[0] !== null && Math.abs(centri[0] - centri[1]) <= 1 ? '✅' : '❌', `${id('LG')}.1`, `${dove} il «+» sta alla stessa altezza del logo (#5341, richiesta 562)`,
        centri[1] === null ? 'la cornice non ha il «+»' : `centro del logo a ${centri[0]}, del «+» a ${centri[1]}`);
    await page.screenshot({ path: join(cartella, `logo-e-piu-${largo ? 1280 : 390}.png`) });
    await tornaAllaPagina();
    if (!(await page.locator('.zr-shell .zr-top > .zr-search').count())) return;

    await page.keyboard.press('Control+k');
    await page.keyboard.type('uat');
    await pausa(300);
    const anelli = await page.evaluate(() => {
        const campo = document.querySelector('.zr-shell .zr-top > .zr-search');
        const testo = campo.querySelector('input');
        const anello = (e) => { const s = getComputedStyle(e); return s.outlineStyle === 'none' ? 'nessuno' : `${s.outlineStyle} ${s.outlineWidth}`; };
        return { campo: anello(campo), testo: anello(testo), fuoco: document.activeElement === testo };
    });
    scrivi(anelli.fuoco && anelli.campo === 'solid 2px' && anelli.testo === 'nessuno' ? '✅' : '❌', `${id('CE')}.1`, `${dove} col cursore nella ricerca l'anello è uno, attorno al campo intero (#5342, richiesta 563)`,
        `attorno al campo ${anelli.campo}, attorno al testo ${anelli.testo}`);
    await page.screenshot({ path: join(cartella, `cerca-anello-${largo ? 1280 : 390}.png`) });
    const testo = await page.locator('.zr-shell .zr-top > .zr-search input').boundingBox();
    await page.mouse.click(testo.x + testo.width - 8, testo.y + testo.height / 2);
    const rimasto = await page.inputValue('.zr-shell .zr-top > .zr-search input');
    scrivi(rimasto === '' ? '✅' : '❌', `${id('CE')}.2`, `${dove} la × della ricerca svuota il campo (#5342, richiesta 563)`, `nel campo: «${rimasto}»`);
}

/** A 390 px: axe, la ricerca, Esc, il cassetto; la campanella solo fuori dalla cornice dello staff. Poi i font, la CSP e la console. */
/**
 * AZ (dalla v5.8.0, voce #4095, richiesta 283 nel lotto 0530 del design system): le azioni del modulo (`actions`, nella pagina di
 * prova «UAT azione») a 320 px col testo al 200% non stanno nella barra e vanno in cima al cassetto. AZ.1 l'azione è nel
 * cassetto, non nella barra, e la pagina non scorre di lato, con campanella e profilo dentro la finestra; AZ.2 aperto il cassetto,
 * un clic sull'azione fa ciò che fa (il segno nella pagina) e chiude il cassetto; AZ.3 a 390 px col testo al 100% l'azione è
 * nella barra, come prima. Dalla v5.53.1 (#4806) i tre si provano solo dove l'azione c'è: la pagina si apre prima a 390 px col
 * testo al 100%, e se lì la barra non ha «UAT azione» (la pagina del percorso non chiama `useCornice` con `actions`) AZ.1-AZ.3
 * sono ➖, non ❌; dove c'è restano provati come prima.
 */
async function azioniNelCassetto(page, apri) {
    const dove = () => page.evaluate(() => {
        const azione = [...document.querySelectorAll('.zr-shell button')].find((b) => b.textContent.trim() === 'UAT azione');
        const finestra = document.documentElement.clientWidth;
        const dentro = (sel) => { const r = document.querySelector(sel)?.getBoundingClientRect(); return !!r && r.left >= -1 && r.right <= finestra + 1; };
        return {
            dove: !azione ? 'assente' : azione.closest('.zr-side') ? 'cassetto' : azione.closest('.zr-top') ? 'barra' : 'altrove',
            pagina: [document.documentElement.scrollWidth, finestra],
            campanella: dentro('.zr-shell .zr-bell'),
            profilo: dentro('.zr-shell .zr-avatar-btn'),
        };
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await apri(indirizzo);
    await page.waitForSelector('.zr-shell', { timeout: 15000 });
    await pausa(800);
    const a390 = await dove();
    if (a390.dove === 'assente') {
        const perche = 'la pagina non ha l\'azione del modulo «UAT azione» (a 390 px col testo al 100% la barra non la porta)';
        scrivi('➖', 'AZ.1', 'a 320 px col testo al 200% l\'azione del modulo sta nel cassetto (#4095, richiesta 283)', perche);
        scrivi('➖', 'AZ.2', 'a 320 px col testo al 200%, dal cassetto aperto, il clic sull\'azione fa ciò che fa (#4095, richiesta 283)', perche);
        scrivi('➖', 'AZ.3', 'a 390 px col testo al 100% l\'azione del modulo sta nella barra, come prima (#4095)', perche);
        return;
    }
    await page.setViewportSize({ width: 320, height: 800 });
    await apri(indirizzo);
    await page.waitForSelector('.zr-shell', { timeout: 15000 });
    await pausa(800);
    await testoAlDoppio(page);
    await pausa(500);
    const a320 = await dove();
    scrivi(a320.dove === 'cassetto' && a320.pagina[0] <= a320.pagina[1] + 1 && a320.campanella && a320.profilo ? '✅' : '❌', 'AZ.1',
        'a 320 px col testo al 200% l\'azione del modulo sta nel cassetto, non nella barra, e la pagina non scorre di lato (#4095, richiesta 283)',
        `azione: ${a320.dove}; pagina ${a320.pagina[0]} su ${a320.pagina[1]}; campanella ${a320.campanella ? 'dentro' : 'fuori'}, profilo ${a320.profilo ? 'dentro' : 'fuori'}`);
    await page.click('.zr-shell .zr-top-menu');
    await pausa(400);
    await page.screenshot({ path: join(cartella, 'azioni-320-200.png') });
    const aperto = await page.evaluate(() => document.querySelector('.zr-shell .zr-top-menu')?.getAttribute('aria-expanded'));
    const azione = page.locator('.zr-shell .zr-side button', { hasText: 'UAT azione' }).first();
    let dopo = { espanso: null, segno: '' };
    if (aperto === 'true' && await azione.count()) {
        await azione.click();
        await pausa(400);
        dopo = await page.evaluate(() => ({
            espanso: document.querySelector('.zr-shell .zr-top-menu')?.getAttribute('aria-expanded'),
            segno: [...document.querySelectorAll('output')].map((o) => o.textContent).join(' '),
        }));
    }
    scrivi(aperto === 'true' && dopo.espanso === 'false' && /UAT azione/.test(dopo.segno) ? '✅' : '❌', 'AZ.2',
        'a 320 px col testo al 200%, dal cassetto aperto, il clic sull\'azione fa ciò che fa e chiude il cassetto (#4095, richiesta 283)',
        `cassetto aperto: ${aperto}; dopo il clic aria-expanded ${dopo.espanso}; segno «${dopo.segno.trim().slice(0, 60)}»`);
    await page.setViewportSize({ width: 390, height: 844 });
    await apri(indirizzo);
    await page.waitForSelector('.zr-shell', { timeout: 15000 });
    await pausa(800);
    scrivi(a390.dove === 'barra' ? '✅' : '❌', 'AZ.3', 'a 390 px col testo al 100% l\'azione del modulo sta nella barra, come prima (#4095)', `azione: ${a390.dove}`);
}

// AT.13 e AT.14 (dalla v5.105.0, voce #5097, richiesta 486, lotto 0600): la cornice del riquadro della DataTable della demo al tocco
// (senza prop) e la linea sotto la prima riga, come le calcola il browser.
const corniceDellaTabella = (pagina, dentro) => pagina.evaluate((d) => {
    const w = getComputedStyle(document.querySelector(`${d} .zr-table-wrap`));
    const r = getComputedStyle(document.querySelector(`${d} .zr-table-wrap tbody tr`));
    return { bordo: w.borderTopWidth, raggio: w.borderTopLeftRadius, fondo: w.backgroundColor, linea: r.borderBottomWidth, padding: `${r.paddingTop} ${r.paddingLeft}` };
}, dentro);
const laCornice = (c) => `riquadro bordo ${c.bordo}, raggio ${c.raggio}, fondo ${c.fondo}; riga linea ${c.linea}, padding ${c.padding}`;

/**
 * AT (dalla v5.31.0, voce 4385, R1 della revisione della v5.5.0): al tocco i comandi del design system si prendono su 44 px e stanno
 * a 12 px fra loro, col dito vero (`touchscreen.tap`), su `layout.html?tocco=1` con `--al-tocco`, in un tablet (1024 × 768) e in un
 * telefono (390 × 844, e 320 × 700 col testo al 200%) emulati. Il dito tocca fuori da ciò che si vede del comando e dentro i suoi
 * 44 px; prima del tocco, il punto si prova con `elementFromPoint`, perché Chromium sposta un tocco vicino sul comando più prossimo
 * (provato il 25/11: lo Switch senza i suoi 44 px si accendeva lo stesso), così una regola che manca rende la riga ❌. AT.1 la casella di riga della DataTable (272);
 * AT.2 l'ordinamento (304); AT.3 fra l'area dell'ordinamento e la prima riga almeno 1 px, e un tocco sul bordo alto della riga non
 * ordina (R5); AT.4 lo Switch (242); AT.5 il campo della ricerca (298); AT.6 12 px fra le righe delle azioni che vanno a capo, nella
 * SectionCard e nell'ActivityTimeline (273); AT.7 anche nella testa del pannello delle notifiche, a 320 px col testo al 200% (R6);
 * AT.8 12 px fra le azioni del DetailPanel e la ✕ (305); AT.9 a 320 px col testo al 200% il contesto del DetailPanel va a capo e si
 * legge intero (302); AT.10 a 1280 px col mouse e il testo al 100% un contesto lungo resta su una riga (R4). Dalla v5.33.0 RL.1 e
 * RL.2 a 390 px: il link del meta di RecordHeader (rimedio R12) e uno del Breadcrumb (dal bundle) si prendono a 18 px dal centro (voce #3952, richiesta 396);
 * DC.1 e DC.2 a 1280 px col mouse e col fuoco da Tab il responsabile della DealCard resta in vista accanto al «⋯» (rimedio R13, voce #4724, richiesta 397).
 * Dalla v5.44.0 IE.1 e IE.3 a 1280 px col mouse e a 390 al tocco un InlineEdit con «5000,00 €» in un contenitore largo quanto il contenuto sta
 * su una riga, e IE.2 in un contenitore più largo il pulsante è largo come senza il rimedio (rimedio R14, voce #4624, richiesta 391).
 * DT.1 e DT.3 a 1280 px col mouse in un riquadro da 950 e a 390 al tocco una DataTable con un nome da 160 caratteri senza spazi nella
 * prima colonna non supera il suo riquadro e il nome va a capo, e DT.2 con un nome corto le celle sono larghe e alte come senza il
 * rimedio (rimedio R15, voce #4743, richiesta 399).
 * Dalla v5.83.0 PC.1-PC.3 a 390 e 1024 px al tocco, su `layout.html?pagina=percorso`: il percorso parte dal bordo sinistro del titolo,
 * 4 px sopra la cima del corpo come col mouse, e un tocco sul titolo non cade nell'area da 44 px delle voci (voce #4924, richiesta 439).
 * Dalla v5.105.0 AT.13 a 390 px la DataTable a schede senza prop non ha la cornice del riquadro e tiene la linea fra le schede, e AT.14
 * a 1280 px la cornice di sempre (voce #5097, richiesta 486).
 */
async function alTocco(page, apri) {
    const righe = ['AT.1', 'AT.2', 'AT.3', 'AT.4', 'AT.5', 'AT.6', 'AT.7', 'AT.8', 'AT.9', 'AT.11', 'AT.12', 'AT.13', 'RL.1', 'RL.2', 'IE.3', 'DT.3', 'PC.1', 'PC.2', 'PC.3'];
    if (!dispositivoNuovo) {
        for (const id of righe) scrivi('➖', id, 'al tocco', 'nessun dispositivo col tocco: col browser condiviso (UAT_PAGE) non gira');
    } else {
        const dentro = '[data-uat="al-tocco"]';
        /** Il riquadro di un elemento portato al centro della vista, e l'altezza del suo ::after (l'area da 44 px al tocco). */
        const riquadro = (pagina, selettore) => pagina.evaluate((s) => {
            const e = document.querySelector(s);
            e.scrollIntoView({ block: 'center' });
            const r = e.getBoundingClientRect();

            return { x: r.left + r.width / 2, y: r.top + r.height / 2, alto: r.top, basso: r.bottom, area: parseFloat(getComputedStyle(e, '::after').height) || 0 };
        }, selettore);
        /** La distanza più corta fra due righe di figli di un gruppo che va a capo; null se il gruppo sta su una riga. */
        const fraLeRighe = (pagina, selettore) => pagina.evaluate((s) => {
            const figli = [...document.querySelector(s).children].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect());
            const cime = [...new Set(figli.map((r) => Math.round(r.top)))].sort((a, b) => a - b);
            const distanze = cime.slice(1).map((cima, i) => Math.min(...figli.filter((r) => Math.round(r.top) === cima).map((r) => r.top))
                - Math.max(...figli.filter((r) => Math.round(r.top) === cime[i]).map((r) => r.bottom)));

            return distanze.length ? Math.round(Math.min(...distanze) * 10) / 10 : null;
        }, selettore);
        const dodici = (distanza) => distanza !== null && distanza >= 12;
        /** Il punto cade sul comando (o sulla sua area ::after), non su ciò che gli sta intorno. */
        const colpito = (pagina, selettore, x, y) => pagina.evaluate(([s, x, y]) => document.elementFromPoint(x, y)?.closest(s) === document.querySelector(s), [selettore, x, y]);

        const tablet = await dispositivoNuovo(1024, 768);
        await vai(tablet, indirizzo, { waitUntil: 'networkidle' });
        await tablet.waitForSelector(`${dentro} table`, { timeout: 15000 });

        // AT.1: la casella della seconda riga, a 18 px a destra del centro (si vede larga 18).
        const laCasella = `${dentro} tbody tr:nth-child(2) .zr-td-check .zr-check`;
        const casella = await riquadro(tablet, laCasella);
        const presaLaCasella = await colpito(tablet, laCasella, casella.x + 18, casella.y);
        await tablet.touchscreen.tap(casella.x + 18, casella.y);
        await pausa(300);
        const scelte = (await tablet.textContent(`${dentro} [data-uat="scelte"]`))?.trim();
        scrivi(presaLaCasella && scelte === '2' ? '✅' : '❌', 'AT.1', 'al tocco la casella di riga della DataTable si prende a 18 px dal centro, dentro i suoi 44 px (richiesta 272)', `il punto sulla casella: ${presaLaCasella}, scelte: «${scelte}»`);

        // AT.2: l'ordinamento della prima colonna, a 18 px sotto il centro (si vede alto 20).
        const ordina = `${dentro} thead th .zr-th-sort`;
        const ordine = () => tablet.evaluate((s) => document.querySelector(s).closest('th').getAttribute('aria-sort') ?? 'none', ordina);
        const primaDelTocco = await ordine();
        const pulsante = await riquadro(tablet, ordina);
        const presoLOrdine = await colpito(tablet, ordina, pulsante.x, pulsante.y + 18);
        await tablet.touchscreen.tap(pulsante.x, pulsante.y + 18);
        await pausa(300);
        const ordinata = await ordine();
        scrivi(presoLOrdine && primaDelTocco !== ordinata ? '✅' : '❌', 'AT.2', 'al tocco l\'ordinamento della DataTable si prende a 18 px dal centro, dentro i suoi 44 px (richiesta 304)', `il punto sull'ordinamento: ${presoLOrdine}, aria-sort: ${primaDelTocco} → ${ordinata}`);

        // AT.3: fra il fondo dell'area dell'ordinamento e la cima della prima riga almeno 1 px; il dito sul bordo alto della riga.
        const dopo = await riquadro(tablet, ordina);
        const riga = await tablet.evaluate((s) => document.querySelector(s).getBoundingClientRect().top, `${dentro} tbody tr:first-child`);
        const margine = Math.round((riga - (dopo.y + dopo.area / 2)) * 10) / 10;
        await tablet.touchscreen.tap(dopo.x, riga + 0.5);
        await pausa(300);
        const sulBordo = await ordine();
        scrivi(margine >= 1 && sulBordo === ordinata ? '✅' : '❌', 'AT.3', 'al tocco fra l\'area dell\'ordinamento e la prima riga c\'è almeno 1 px, e un tocco sul bordo alto della riga non ordina (R5 della v5.5.0)',
            `margine ${margine} px, aria-sort dopo il tocco sul bordo: ${sulBordo}`);

        // AT.4: lo Switch, a 18 px sotto il centro (la levetta si vede alta 20).
        const interruttore = `${dentro} [role="switch"]`;
        const acceso = () => tablet.evaluate((s) => document.querySelector(s).getAttribute('aria-checked'), interruttore);
        const primaDello = await acceso();
        const levetta = await riquadro(tablet, interruttore);
        const presaLaLevetta = await colpito(tablet, interruttore, levetta.x, levetta.y + 18);
        await tablet.touchscreen.tap(levetta.x, levetta.y + 18);
        await pausa(300);
        const dopoLo = await acceso();
        scrivi(presaLaLevetta && primaDello !== dopoLo ? '✅' : '❌', 'AT.4', 'al tocco lo Switch si prende a 18 px dal centro, dentro i suoi 44 px (richiesta 242)', `il punto sullo Switch: ${presaLaLevetta}, aria-checked: ${primaDello} → ${dopoLo}`);

        // AT.5: il campo della ricerca, a 21 px sotto il centro (il campo si vede alto 24, e senza la richiesta è alto 40).
        const campo = await riquadro(tablet, '.zr-top .zr-search');
        const presoIlCampo = await colpito(tablet, '.zr-top .zr-search', campo.x, campo.y + 21);
        await tablet.touchscreen.tap(campo.x, campo.y + 21);
        await pausa(300);
        const nelCampo = await tablet.evaluate(() => document.activeElement?.matches('.zr-top .zr-search input') ?? false);
        scrivi(presoIlCampo && nelCampo ? '✅' : '❌', 'AT.5', 'al tocco il campo della ricerca si prende a 21 px dal centro, dentro i suoi 44 px (richiesta 298)', `il punto sul campo: ${presoIlCampo}, fuoco nel campo: ${nelCampo}`);

        // CE.3 (dalla v5.152.0, voce #5342): sul tablet, dove il testo della ricerca non era alto come il campo, la × si prende su 44 px:
        // il dito tocca 18 px sopra e 18 sotto il suo centro, e ogni volta il campo resta vuoto.
        const ricerca = '.zr-shell .zr-top > .zr-search input';
        const restati = [];
        for (const scarto of [-18, 18]) {
            await tablet.fill(ricerca, 'uat');
            const testo = await tablet.locator(ricerca).boundingBox();
            await tablet.touchscreen.tap(testo.x + testo.width - 22, testo.y + testo.height / 2 + scarto);
            await pausa(200);
            restati.push(await tablet.inputValue(ricerca));
        }
        scrivi(restati.every((valore) => valore === '') ? '✅' : '❌', 'CE.3', 'a 1024 px al tocco la × della ricerca si prende a 18 px dal centro, dentro i suoi 44 px (#5342, richiesta 563)', `nel campo dopo i due tocchi: ${restati.map((valore) => `«${valore}»`).join(', ')}`);

        // AT.8: le azioni del pannello e la ✕, una accanto all'altra.
        const azioni = await tablet.evaluate((s) => {
            const pulsanti = [...document.querySelectorAll(`${s} .zr-detail-actions > *, ${s} .zr-detail-close`)].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect());

            return pulsanti.slice(1).map((r, i) => Math.round((r.left - pulsanti[i].right) * 10) / 10);
        }, dentro);
        scrivi(azioni.length >= 2 && azioni.every((distanza) => distanza >= 12) ? '✅' : '❌', 'AT.8', 'al tocco le azioni del DetailPanel e la ✕ stanno a 12 px l\'una dall\'altra (richiesta 305)', `distanze: ${azioni.join(', ')} px`);
        await tablet.context().close();

        // AT.6: a 390 px le azioni vanno a capo.
        const telefono = await dispositivoNuovo(390, 844);
        await vai(telefono, indirizzo, { waitUntil: 'networkidle' });
        await telefono.waitForSelector(`${dentro} .zr-tl-actions`, { timeout: 15000 });
        const scheda = await fraLeRighe(telefono, `${dentro} .zr-section-card-actions`);
        const storia = await fraLeRighe(telefono, `${dentro} .zr-tl-actions`);
        scrivi(dodici(scheda) && dodici(storia) ? '✅' : '❌', 'AT.6', 'al tocco le azioni che vanno a capo hanno 12 px fra le righe, nella SectionCard e nell\'ActivityTimeline (richiesta 273)',
            `SectionCard ${scheda ?? 'su una riga'} px, ActivityTimeline ${storia ?? 'su una riga'} px`);

        // AT.11 e AT.12 (dalla v5.101.0, voce #5091, richiesta 480, lotto 0596): a 390 px, nelle schede, l'area da 44 px della
        // casella di riga è centrata (22 px per parte) e finisce prima del nome. Le righe della demo si aprono (onRowClick scrive
        // «UAT aperta»): il tocco a +21 px spunta la riga e non la apre.
        const terza = `${dentro} tbody tr:nth-child(3)`;
        const laTerza = `${terza} .zr-td-check .zr-check`;
        const c = await riquadro(telefono, laTerza);
        const punti = [[21, 0], [-21, 0], [0, 21], [0, -21]];
        const presi = [];
        for (const [dx, dy] of punti) presi.push(await colpito(telefono, laTerza, c.x + dx, c.y + dy));
        const primaDi = (await telefono.textContent(`${dentro} [data-uat="scelte"]`))?.trim() ?? '';
        const primaAperta = (await telefono.textContent(`${dentro} [data-uat="aperta"]`))?.trim() ?? '';
        await telefono.touchscreen.tap(c.x + 21, c.y);
        await pausa(300);
        const dopoDi = (await telefono.textContent(`${dentro} [data-uat="scelte"]`))?.trim() ?? '';
        const aperta = (await telefono.textContent(`${dentro} [data-uat="aperta"]`))?.trim() ?? '';
        const spuntata = dopoDi.split(' ').includes('3') && !primaDi.split(' ').includes('3');
        scrivi(presi.every(Boolean) && spuntata && aperta === primaAperta ? '✅' : '❌', 'AT.11', 'a 390 px al tocco la casella di riga della DataTable a schede si prende a 21 px dal centro nei quattro versi, e il tocco a +21 la spunta senza aprire la riga (richiesta 480)',
            `punti ${presi.map((p, i) => `${punti[i].join(',')}:${p ? 'sì' : 'no'}`).join(' ')}; scelte «${primaDi}» → «${dopoDi}»; aperta «${primaAperta}» → «${aperta}»`);
        const nome = await telefono.evaluate(([s, sc]) => {
            // il bordo destro dell'area: il centro della casella più metà della larghezza della ::after (centrata col transform)
            const area = document.querySelector(sc).getBoundingClientRect();
            const destra = area.left + area.width / 2 + parseFloat(getComputedStyle(document.querySelector(sc), '::after').width) / 2;
            const cella = document.querySelector(s).querySelector('td:not(.zr-td-check)');
            const giro = document.createTreeWalker(cella, NodeFilter.SHOW_TEXT);
            let testo = giro.nextNode();
            while (testo && !testo.textContent.trim()) testo = giro.nextNode();
            const r = document.createRange();
            r.setStart(testo, testo.textContent.search(/\S/));
            r.setEnd(testo, testo.textContent.search(/\S/) + 1);
            const lettera = r.getBoundingClientRect();

            return { scarto: Math.round((lettera.left - destra) * 10) / 10, x: lettera.left + 0.5, y: lettera.top + lettera.height / 2 };
        }, [terza, laTerza]);
        const sulNome = await colpito(telefono, laTerza, nome.x, nome.y);
        // il tocco sull'inizio del nome apre la riga e non la tocca nelle scelte: prova anche che in AT.11 «aperta» vuota non è a vuoto
        const scelteDi = (await telefono.textContent(`${dentro} [data-uat="scelte"]`))?.trim() ?? '';
        await telefono.touchscreen.tap(nome.x + 1, nome.y);
        await pausa(300);
        const apertaDalNome = (await telefono.textContent(`${dentro} [data-uat="aperta"]`))?.trim() ?? '';
        const scelteDopo = (await telefono.textContent(`${dentro} [data-uat="scelte"]`))?.trim() ?? '';
        scrivi(nome.scarto >= 1 && !sulNome && apertaDalNome === 'UAT Carla' && scelteDopo === scelteDi ? '✅' : '❌', 'AT.12', 'a 390 px al tocco l\'area della casella finisce almeno 1 px prima del nome, la prima colonna di pixel del nome non è nella casella, e il tocco lì apre la riga senza spuntarla (richiesta 480)',
            `scarto ${nome.scarto} px, inizio del nome ${sulNome ? 'nella casella' : 'fuori'}; aperta «${apertaDalNome}», scelte «${scelteDi}» → «${scelteDopo}»`);

        // AT.13 (dalla v5.105.0, voce #5097, richiesta 486): a 390 px le schede senza la cornice del riquadro, la linea fra le schede resta.
        const stretta = await corniceDellaTabella(telefono, dentro);
        scrivi(stretta.bordo === '0px' && stretta.raggio === '0px' && stretta.fondo === 'rgba(0, 0, 0, 0)' && stretta.linea === '1px' && stretta.padding === '12px 16px' ? '✅' : '❌', 'AT.13',
            'a 390 px la DataTable a schede (senza prop) non ha la cornice del riquadro (bordo, angoli, fondo); la linea da 1 px fra le schede e il padding 12/16 restano (richiesta 486)', laCornice(stretta));

        // RL.1 e RL.2 (voce #3952, richiesta 396): il link del meta di RecordHeader e quelli del Breadcrumb, come li rende il bundle
        // (il primo con .zr-link dalla v5.152.0, richiesta 561), messi nella pagina col CSS del pacchetto. Il dito tocca 18 px sopra il
        // centro del primo, 18 sotto quello del secondo, fuori dai 18 px del testo e dentro i 44 dell'area; la riga resta alta come senza
        // l'area. RL.3 (voce #5340): di due contatti uno sotto l'altro, il dito in cima e in fondo al testo di uno apre il suo.
        await telefono.evaluate((s) => {
            const scatola = document.createElement('div');
            scatola.dataset.uat = 'link-al-tocco';
            scatola.style.padding = '40px 16px';
            scatola.innerHTML = '<nav class="zr-breadcrumb" aria-label="Percorso"><ol><li><a href="#rl-crm">CRM</a></li><li><a href="#rl-aziende">Aziende</a></li><li><span aria-current="page">Rossi</span></li></ol></nav>'
                + '<ul class="zr-record-meta"><li><a class="zr-link" href="#rl-email">mario.rossi@costruzioni-rossi.it</a></li><li><a class="zr-link" href="#rl-sito">www.costruzioni-rossi-e-figli.it</a></li></ul>';
            // Lo spazio fra le due righe dal CSSOM: con la CSP di tutti un attributo style scritto nell'HTML non vale, e le due aree si toccavano.
            const spazio = document.createElement('div');
            spazio.style.height = '40px';
            scatola.querySelector('.zr-record-meta').before(spazio);
            document.querySelector(s).prepend(scatola);
        }, dentro);
        for (const [id, link, nome, lato] of [['RL.1', '[data-uat="link-al-tocco"] .zr-record-meta a', 'il link del meta di RecordHeader', -18], ['RL.2', '[data-uat="link-al-tocco"] .zr-breadcrumb li:nth-child(2) a', 'un link del Breadcrumb', 18]]) {
            const punto = await riquadro(telefono, link);
            const riga = await telefono.evaluate((l) => { const li = document.querySelector(l).closest('li'); return Math.round(li.getBoundingClientRect().height); }, link);
            const preso = await colpito(telefono, link, punto.x, punto.y + lato);
            await telefono.touchscreen.tap(punto.x, punto.y + lato);
            await pausa(300);
            const arrivato = await telefono.evaluate(() => location.hash);
            const atteso = await telefono.evaluate((l) => document.querySelector(l).getAttribute('href'), link);
            scrivi(preso && arrivato === atteso && punto.area >= 44 && riga <= 20 ? '✅' : '❌', id, `a 390 px al tocco ${nome} si prende a 18 px dal centro, dentro i suoi 44 px, e la riga resta alta come il testo (#3952, richiesta 396)`,
                `il punto sul link: ${preso}, indirizzo: «${arrivato}», area ${punto.area} px, riga ${riga} px`);
        }
        const contatti = await telefono.evaluate(() => [...document.querySelectorAll('[data-uat="link-al-tocco"] .zr-record-meta a')].map((a) => {
            const r = a.getBoundingClientRect();
            return { href: a.getAttribute('href'), x: r.left + r.width / 2, su: r.top + 2, giu: r.bottom - 2 };
        }));
        const aperti = [];
        for (const contatto of contatti) {
            for (const y of [contatto.su, contatto.giu]) {
                await telefono.evaluate(() => { location.hash = ''; });
                await telefono.touchscreen.tap(contatto.x, y);
                await pausa(300);
                aperti.push([contatto.href, await telefono.evaluate(() => location.hash)]);
            }
        }
        const distanza = Math.round(contatti[1].su - contatti[0].su);
        scrivi(distanza > 0 && distanza < 44 && aperti.every(([atteso, arrivato]) => atteso === arrivato) ? '✅' : '❌', 'RL.3', 'a 390 px al tocco, di due contatti uno sotto l\'altro, il dito in cima e in fondo al testo di uno apre il suo e non l\'altro (#5340, richiesta 561)',
            `righe a ${distanza} px; ${aperti.map(([atteso, arrivato]) => `${atteso} → «${arrivato}»`).join(', ')}`);
        writeFileSync(join(cartella, 'al-tocco-link-390.png'), await telefono.screenshot());
        // IE.3 (voce #4624, richiesta 391, rimedio R14): al tocco, a 390 px.
        const valore = await inlineEditInCella(telefono, dentro);
        writeFileSync(join(cartella, 'inline-edit-390.png'), await telefono.screenshot());
        // DT.3 (voce #4743, richiesta 399, rimedio R15): al tocco, a 390 px.
        const tabella = await tabellaColNomeLungo(telefono, dentro, null);
        writeFileSync(join(cartella, 'tabella-nome-lungo-390.png'), await telefono.screenshot());
        scrivi(tabella.lungo.tabella <= tabella.lungo.riquadro && tabella.lungo.righe > 1 ? '✅' : '❌', 'DT.3', 'a 390 px al tocco una DataTable con un nome da 160 caratteri senza spazi nella prima colonna resta nel suo riquadro e il nome va a capo (R15, richiesta 399)', JSON.stringify(tabella.lungo));
        scrivi(valore.stretto.righe === 1 && valore.stretto.margine.startsWith('-') ? '✅' : '❌', 'IE.3', 'a 390 px al tocco un InlineEdit con «5000,00 €» in un contenitore largo quanto il contenuto sta su una riga (R14, richiesta 391)', JSON.stringify(valore));
        await telefono.context().close();

        // AT.7 e AT.9: a 320 px col testo al 200%.
        const stretto = await dispositivoNuovo(320, 700);
        await vai(stretto, indirizzo, { waitUntil: 'networkidle' });
        await stretto.waitForSelector(`${dentro} .zr-detail-ctx`, { timeout: 15000 });
        await testoAlDoppio(stretto);
        const contesto = await stretto.evaluate((s) => {
            const e = document.querySelector(`${s} .zr-detail-ctx`);
            e.scrollIntoView({ block: 'center' });

            return { righe: Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)), intero: e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1 };
        }, dentro);
        scrivi(contesto.righe >= 2 && contesto.intero ? '✅' : '❌', 'AT.9', 'a 320 px col testo al 200% il contesto del DetailPanel va a capo e si legge intero (richiesta 302)', JSON.stringify(contesto));
        await stretto.tap('.zr-shell .zr-bell');
        const testa = await stretto.waitForSelector('.zr-pop-head button', { timeout: 8000 }).then(() => fraLeRighe(stretto, '.zr-pop-head'), () => null);
        writeFileSync(join(cartella, 'al-tocco-notifiche-320.png'), await stretto.screenshot());
        scrivi(dodici(testa) ? '✅' : '❌', 'AT.7', 'a 320 px col testo al 200% la testa del pannello delle notifiche va a capo con 12 px fra le righe, come le altre file di azioni (R6 della v5.5.0)',
            `${testa ?? 'su una riga, o senza «Segna tutte come lette»'} px`);
        await stretto.context().close();

        // PC.1-PC.3 (dalla v5.83.0, voce #4924, richiesta 439): al tocco, a 390 e a 1024 px, sulla pagina col percorso.
        for (const [larghezza, altezza] of [[390, 844], [1024, 768]]) {
            const conPercorso = await dispositivoNuovo(larghezza, altezza);
            await vai(conPercorso, new URL('layout.html?pagina=percorso', indirizzo).href, { waitUntil: 'networkidle' });
            const p = await conPercorso.waitForSelector('.zr-shell > main > .zr-crumbbar .zr-crumbs a:visible', { timeout: 15000 }).then(() => conPercorso.evaluate(() => {
                const percorso = document.querySelector('.zr-shell > main > .zr-crumbbar .zr-crumbs').getBoundingClientRect();
                const corpo = document.querySelector('.zr-shell > main.has-crumbs > .zr-main-body');
                const titolo = corpo.querySelector('h1').getBoundingClientRect();
                const cima = corpo.getBoundingClientRect().top + parseFloat(getComputedStyle(corpo).paddingTop);
                const sulTitolo = document.elementFromPoint(titolo.left + 4, titolo.top + 1);

                return { sinistra: Math.round(Math.abs(percorso.left - titolo.left) * 10) / 10, stacco: Math.round((cima - percorso.bottom) * 10) / 10, coperto: !!sulTitolo?.closest('.zr-crumbbar') };
            }), () => null);
            writeFileSync(join(cartella, `al-tocco-percorso-${larghezza}.png`), await conPercorso.screenshot());
            const vista = `${larghezza} px al tocco`;
            scrivi(p && p.sinistra <= 1 ? '✅' : '❌', 'PC.1', `a ${vista} il percorso parte dallo stesso bordo sinistro del titolo della pagina (richiesta 439)`, p ? `scarto ${p.sinistra} px` : 'la pagina non ha il percorso');
            scrivi(p && p.stacco === 4 ? '✅' : '❌', 'PC.2', `a ${vista} fra il fondo del percorso e la cima del corpo ci sono 4 px, come col mouse (prima 14 o 16)`, p ? `${p.stacco} px` : 'la pagina non ha il percorso');
            scrivi(p && !p.coperto ? '✅' : '❌', 'PC.3', `a ${vista} un tocco sul titolo non cade nell'area delle voci del percorso`, p ? (p.coperto ? 'il titolo è sotto l area di una voce' : 'il titolo è libero') : 'la pagina non ha il percorso');
            await conPercorso.context().close();
        }
    }

    // AT.10: col mouse, a 1280 px e il testo al 100%.
    await page.setViewportSize({ width: 1280, height: 800 });
    await apri(indirizzo);
    await page.waitForSelector('[data-uat="al-tocco"] .zr-detail-ctx', { timeout: 15000 });
    const largo = await page.evaluate(() => {
        const e = document.querySelector('[data-uat="al-tocco"] .zr-detail-ctx');

        return { righe: Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)), coarse: matchMedia('(pointer: coarse)').matches };
    });
    await page.screenshot({ path: join(cartella, 'al-tocco-1280.png'), fullPage: true });
    scrivi(largo.righe === 1 && !largo.coarse ? '✅' : '❌', 'AT.10', 'a 1280 px col mouse e il testo al 100% un contesto lungo del DetailPanel resta su una riga, come nel design system (R4 della v5.5.0)', JSON.stringify(largo));

    // AT.14 (dalla v5.105.0, voce #5097, richiesta 486): a 1280 px la cornice di sempre.
    const larga = await corniceDellaTabella(page, '[data-uat="al-tocco"]');
    scrivi(larga.bordo === '1px' && larga.raggio !== '0px' && larga.fondo !== 'rgba(0, 0, 0, 0)' ? '✅' : '❌', 'AT.14',
        'a 1280 px la DataTable (senza prop) tiene la cornice del riquadro: bordo da 1 px, angoli e fondo (richiesta 486)', laCornice(larga));

    // DC.1 e DC.2 (voce #4724, richiesta 397, rimedio R13): una DealCard con le azioni e il responsabile, come la rende il bundle, messa
    // nella pagina col CSS del pacchetto. A 1280 px col mouse sopra la carta, e poi col fuoco da Tab, il «⋯» si vede e il responsabile
    // resta in vista, senza toccarlo.
    await page.evaluate((s) => {
        const carta = document.createElement('article');
        carta.tabIndex = 0;
        carta.dataset.uat = 'carta-col-responsabile';
        carta.className = 'zr-card zr-deal has-actions';
        carta.innerHTML = '<button type="button" tabindex="-1" class="zr-card-actions" aria-label="Azioni" aria-haspopup="menu" aria-expanded="false">⋯</button>'
            + '<div class="zr-deal-top"><span class="zr-deal-company">UAT Azienda con un nome lungo</span><span class="zr-avatar zr-avatar-sm" role="img" aria-label="UAT Responsabile">UR</span></div>'
            + '<h4 class="zr-card-title">UAT Trattativa</h4>';
        const scatola = document.createElement('div');
        scatola.style.width = '280px';
        scatola.style.padding = '24px';
        scatola.append(carta);
        document.querySelector(s).prepend(scatola);
    }, '[data-uat="al-tocco"]');
    const carta = '[data-uat="carta-col-responsabile"]';
    const visto = () => page.evaluate((c) => {
        const tondo = document.querySelector(`${c} .zr-avatar`).getBoundingClientRect();
        const menu = document.querySelector(`${c} .zr-card-actions`).getBoundingClientRect();
        const sopra = tondo.left < menu.right && menu.left < tondo.right && tondo.top < menu.bottom && menu.top < tondo.bottom;

        return { responsabile: getComputedStyle(document.querySelector(`${c} .zr-avatar`)).opacity, menu: getComputedStyle(document.querySelector(`${c} .zr-card-actions`)).opacity, sopra, fuoco: document.activeElement?.dataset?.uat ?? document.activeElement?.tagName };
    }, carta);
    await page.locator(carta).scrollIntoViewIfNeeded();
    await page.hover(`${carta} .zr-card-title`);
    await pausa(300);
    const colMouse = await visto();
    scrivi(colMouse.responsabile === '1' && colMouse.menu === '1' && !colMouse.sopra ? '✅' : '❌', 'DC.1', 'a 1280 px col mouse sulla DealCard il «⋯» si vede e il responsabile resta in vista accanto, non sotto (R13, richiesta 397)', JSON.stringify(colMouse));
    await page.mouse.move(1, 1);
    // Il fuoco parte dalla scatola appena prima della carta: il Tab dopo va alla carta.
    await page.evaluate((c) => { const scatola = document.querySelector(c).parentElement; scatola.tabIndex = -1; scatola.focus(); }, carta);
    await page.keyboard.press('Tab');
    await pausa(300);
    const colFuoco = await visto();
    await page.screenshot({ path: join(cartella, 'carta-col-responsabile-1280.png'), clip: await page.locator(carta).boundingBox() });
    scrivi(colFuoco.fuoco === 'carta-col-responsabile' && colFuoco.responsabile === '1' && colFuoco.menu === '1' && !colFuoco.sopra ? '✅' : '❌', 'DC.2', 'a 1280 px la DealCard si raggiunge con Tab e col fuoco il «⋯» si vede e il responsabile resta in vista accanto (R13)', JSON.stringify(colFuoco));

    // IE.1 e IE.2 (voce #4624, richiesta 391, rimedio R14): col mouse, a 1280 px.
    const valore = await inlineEditInCella(page, '[data-uat="al-tocco"]');
    await page.screenshot({ path: join(cartella, 'inline-edit-1280.png'), clip: await page.locator('[data-uat="inline-edit-in-cella"]').boundingBox() });
    scrivi(valore.stretto.righe === 1 && valore.stretto.margine.startsWith('-') ? '✅' : '❌', 'IE.1', 'a 1280 px col mouse un InlineEdit con «5000,00 €» in un contenitore largo quanto il contenuto sta su una riga (R14, richiesta 391)', JSON.stringify(valore));
    // DT.1 e DT.2 (voce #4743, richiesta 399, rimedio R15): col mouse, a 1280 px, in un riquadro da 950.
    const tabella = await tabellaColNomeLungo(page, '[data-uat="al-tocco"]', 950);
    await page.screenshot({ path: join(cartella, 'tabella-nome-lungo-1280.png'), clip: await page.locator('[data-uat="tabella-nome-lungo"]').boundingBox() });
    scrivi(tabella.lungo.tabella <= tabella.lungo.riquadro && tabella.lungo.riquadro === 950 && tabella.lungo.righe > 1 && tabella.lungoSenza.tabella > 950 ? '✅' : '❌', 'DT.1', 'a 1280 px col mouse una DataTable con un nome da 160 caratteri senza spazi nella prima colonna resta nel riquadro da 950 e il nome va a capo; senza il rimedio è più larga (R15, richiesta 399)', JSON.stringify({ lungo: tabella.lungo, lungoSenza: tabella.lungoSenza }));
    scrivi(JSON.stringify(tabella.corto.celle) === JSON.stringify(tabella.cortoSenza.celle) && tabella.corto.righe === 1 ? '✅' : '❌', 'DT.2', 'a 1280 px con un nome corto le celle della DataTable sono larghe e alte come senza il rimedio (R15, richiesta 399)', JSON.stringify({ corto: tabella.corto, cortoSenza: tabella.cortoSenza }));
    scrivi(valore.largo.righe === 1 && valore.largo.largo === valore.largoSenza.largo ? '✅' : '❌', 'IE.2', 'a 1280 px in un contenitore più largo del valore il pulsante dell\'InlineEdit è largo come senza il rimedio (R14, richiesta 391)', JSON.stringify(valore));
}

/**
 * DT (voce #4743, richiesta 399, rimedio R15): quattro DataTable come le rende il bundle, in un riquadro largo `larghezza` (o quanto la
 * pagina): un nome da 160 caratteri senza spazi nella prima colonna e uno corto, ognuno con la prima cella `.zr-td-first` (col rimedio)
 * e senza (la cella senza la classe, cioè senza il rimedio). Torna la larghezza della tabella e del riquadro, le righe del nome e le
 * misure delle celle.
 */
const tabellaColNomeLungo = (pagina, dentro, larghezza) => pagina.evaluate(([s, l]) => {
    document.querySelector('[data-uat="tabella-nome-lungo"]')?.remove();
    const scatola = document.createElement('div');
    scatola.dataset.uat = 'tabella-nome-lungo';
    scatola.style.padding = '24px 0';
    const lungo = 'RiprogettazioneDelPortaleClienti'.repeat(5);
    const tabella = (nome, prima) => {
        const riquadro = document.createElement('div');
        riquadro.className = 'zr-table-wrap';
        if (l) riquadro.style.width = `${l}px`;
        riquadro.style.boxSizing = 'content-box';
        riquadro.style.borderWidth = '0';
        const c = prima ? ' class="zr-td-first"' : '';
        riquadro.innerHTML = `<div class="zr-table-scroll"><table class="zr-table"><thead><tr><th${c}>Nome</th><th>Stato</th><th>Responsabile</th><th class="is-right">Importo</th></tr></thead>`
            + `<tbody><tr><td${c} data-label="Nome">${nome}</td><td data-label="Stato">In corso</td><td data-label="Responsabile">Giulia Bianchi</td><td class="is-right" data-label="Importo">5000,00 €</td></tr></tbody></table></div>`;
        scatola.append(riquadro);
        return riquadro;
    };
    const riquadri = { lungo: tabella(lungo, true), lungoSenza: tabella(lungo, false), corto: tabella('Sito nuovo', true), cortoSenza: tabella('Sito nuovo', false) };
    document.querySelector(s).prepend(scatola);
    scatola.scrollIntoView({ block: 'start' });
    const esito = {};
    for (const [nome, r] of Object.entries(riquadri)) {
        const t = r.querySelector('table');
        const prima = t.querySelector('tbody td');
        const g = document.createRange(); g.selectNodeContents(prima);
        esito[nome] = {
            tabella: Math.round(t.getBoundingClientRect().width), riquadro: r.clientWidth,
            righe: new Set([...g.getClientRects()].map((q) => Math.round(q.top))).size,
            celle: [...t.querySelectorAll('tbody td')].map((td) => [Math.round(td.getBoundingClientRect().width * 10) / 10, Math.round(td.getBoundingClientRect().height * 10) / 10]),
        };
    }
    return esito;
}, [dentro, larghezza]);

/**
 * IE (voce #4624, richiesta 391, rimedio R14): un InlineEdit con «5000,00 €», come lo rende il bundle, in un contenitore largo quanto il
 * contenuto (figlio di un flex allineato a destra, come una cella di DataTable) e in uno largo 400 px; accanto gli stessi pulsanti senza
 * `.zr-inline-edit` intorno, cioè senza il rimedio. Torna le righe del testo e le larghezze dei pulsanti.
 */
const inlineEditInCella = (pagina, dentro) => pagina.evaluate((s) => {
    document.querySelector('[data-uat="inline-edit-in-cella"]')?.remove();
    const scatola = document.createElement('div');
    scatola.dataset.uat = 'inline-edit-in-cella';
    scatola.style.padding = '24px';
    const valore = (radice) => {
        const r = document.createElement('div');
        r.className = radice;
        r.innerHTML = '<button type="button" class="zr-inline-edit-view"><span class="zr-inline-edit-text">5000,00 €</span></button>';
        return r;
    };
    const contenitore = (largo, radice) => {
        const c = document.createElement('div');
        if (largo) c.style.width = '400px';
        else { c.style.display = 'flex'; c.style.justifyContent = 'flex-end'; }
        c.append(valore(radice));
        scatola.append(c);
        return c.querySelector('button');
    };
    const pulsanti = { stretto: contenitore(false, 'zr-inline-edit is-md'), largo: contenitore(true, 'zr-inline-edit is-md'), strettoSenza: contenitore(false, 'uat-senza-rimedio'), largoSenza: contenitore(true, 'uat-senza-rimedio') };
    document.querySelector(s).prepend(scatola);
    scatola.scrollIntoView({ block: 'center' });
    const righe = (b) => { const r = document.createRange(); r.selectNodeContents(b.querySelector('.zr-inline-edit-text')); return new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size; };
    const esito = {};
    for (const [nome, b] of Object.entries(pulsanti)) esito[nome] = { righe: righe(b), largo: Math.round(b.getBoundingClientRect().width * 10) / 10, margine: getComputedStyle(b).marginLeft };
    return esito;
}, dentro);

async function a390(page, apri, diGoogle, errori, csp) {
    await page.setViewportSize({ width: 390, height: 844 });
    await apri(indirizzo);
    await page.waitForSelector('.zr-shell', { timeout: 15000 });
    await pausa(800);
    pagina = page.url();
    await page.screenshot({ path: join(cartella, 'pagina-390.png') });
    await controllaAxe(page, 'A390.1', 'a 390 px, a pannelli chiusi');
    await menoMovimento(page);
    await campiSpenti(page);
    await campiInSolaLettura(page);
    await voceNonAttiva(page);
    await dialogoVuoto(page);
    if (!colCliente) {
        await ricerca(page, false);
        await tornaAllaPagina();
        await escNellaBarra(page, false);
        await tornaAllaPagina();
        await logoERicerca(page, false);
        await tornaAllaPagina();
    }
    await cassetto(page);
    if (colCliente) {
        await tornaAllaPagina();
        await ilCliente(page, 390);
    }
    if (!conLoStaff) {
        await tornaAllaPagina();
        await campanella(page, false);
    } else {
        await senzaConfigurazione(page, apri, 390);
        await ruoloEFine(page, apri, 390);
        await fineDomani(page, apri, 390);
        await toastAlSuoPosto(page, apri, 390);
        await toastSopraLeBarre(page, apri);
        await toastColDialogo(page, apri);
    }

    await fontDelPacchetto(page, diGoogle);
    cspSenzaBlocchi(csp.politica, csp.blocchi);
    scrivi(errori.length ? '❌' : '✅', 'E.1', 'nessun errore in console', errori.slice(0, 5).join(' | '));
}

/** Le righe PW (#5646, T1.8): la web app installabile, in un Chromium col profilo su disco, tolto anche su errore. */
async function webApp(dove) {
    const { chromium } = dalProgetto('playwright');
    const profilo = mkdtempSync(join(tmpdir(), 'uat-cornice-pwa-'));
    try {
        const contesto = await chromium.launchPersistentContext(profilo, {
            channel: 'chromium', locale: 'it-IT', viewport: { width: 390, height: 844 }, args: ['--bypass-app-banner-engagement-checks'],
        });
        const pagina = contesto.pages()[0] ?? await contesto.newPage();
        await pagina.addInitScript(() => {
            window.__prompt = 0;
            addEventListener('beforeinstallprompt', (evento) => { window.__prompt++; evento.preventDefault(); });
        });
        await vai(pagina, dove, { waitUntil: 'networkidle' });
        const origine = new URL(dove).origin;
        const cdp = await contesto.newCDPSession(pagina);
        const { errors: erroriDelManifest, data } = await cdp.send('Page.getAppManifest');
        let manifest = {};
        try { manifest = JSON.parse(data ?? '{}'); } catch { /* resta vuoto: PW.1 lo dice */ }
        const lati = (manifest.icons ?? []).map((icona) => icona.sizes);
        const valido = !erroriDelManifest.length && manifest.display === 'standalone' && lati.includes('192x192') && lati.includes('512x512')
            && new URL(manifest.start_url ?? '', origine).href.startsWith(new URL(manifest.scope ?? '/', origine).href);
        scrivi(valido ? '✅' : '❌', 'PW.1', 'manifest valido: standalone, icone 192 e 512, start_url dentro lo scope',
            JSON.stringify({ errori: erroriDelManifest.map((e) => e.message), display: manifest.display, lati, start_url: manifest.start_url, scope: manifest.scope }));
        const lavoratore = await pagina.evaluate(async () => {
            const registrazione = await navigator.serviceWorker.ready;
            return { stato: registrazione.active?.state, script: registrazione.active?.scriptURL, controlla: !!navigator.serviceWorker.controller };
        });
        scrivi(lavoratore.stato === 'activated' && lavoratore.controlla && lavoratore.script === `${origine}/sw.js` ? '✅' : '❌', 'PW.2',
            'service worker /sw.js attivo, controlla la pagina', JSON.stringify(lavoratore));
        for (let volta = 0; volta < 20 && !(await pagina.evaluate(() => window.__prompt)); volta++) await pausa(250);
        const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
        scrivi(installabilityErrors.length ? '❌' : '✅', 'PW.3', 'nessun errore d\'installabilità', installabilityErrors.map((e) => e.errorId).join(', '));
        const prompt = await pagina.evaluate(() => window.__prompt);
        scrivi(prompt > 0 ? '✅' : '❌', 'PW.4', 'Chromium dà l\'evento beforeinstallprompt', `${prompt} volte`);
        await pagina.screenshot({ path: join(cartella, 'pw-390.png') });
        await ricarica(pagina, { waitUntil: 'networkidle' });
        const tenuti = await pagina.evaluate(async () => {
            const chiavi = [];
            for (const nome of await caches.keys()) for (const richiesta of await (await caches.open(nome)).keys()) chiavi.push(new URL(richiesta.url).pathname + new URL(richiesta.url).search);
            return chiavi;
        });
        const fuori = tenuti.filter((chiave) => chiave !== '/zr-core/senza-rete' && !chiave.startsWith('/zr-core/errore-stile?v=') && !/^\/build\/assets\/[^?]+$/.test(chiave));
        scrivi(!fuori.length && tenuti.includes('/zr-core/senza-rete') && tenuti.some((chiave) => chiave.startsWith('/zr-core/errore-stile?v=')) ? '✅' : '❌', 'PW.8',
            'in cache solo /build/assets/, la pagina «senza rete» e il suo foglio', JSON.stringify(tenuti.slice(0, 12)));
        const id = manifest.id ? new URL(manifest.id, origine).href : new URL(manifest.start_url ?? '/', origine).href;
        let avviata = '';
        try {
            await cdp.send('PWA.install', { manifestId: id });
            const { targetId } = await (await contesto.browser().newBrowserCDPSession()).send('PWA.launch', { manifestId: id });
            await pausa(1000);
            avviata = contesto.pages().find((altra) => altra !== pagina)?.url() ?? '';
            scrivi(targetId && avviata === new URL(manifest.start_url ?? '/', origine).href ? '✅' : '❌', 'PW.5', 'installata, si avvia sulla start_url', avviata);
        } catch (errore) {
            scrivi('❌', 'PW.5', 'installata, si avvia sulla start_url', String(errore).slice(0, 200));
        }
        scrivi('➖', 'PW.6', 'display-mode: standalone dopo l\'installazione', 'Chromium senza schermo apre l\'app in una scheda: si prova sul telefono');
        await contesto.setOffline(true);
        await vai(pagina, `${origine}/campo-file.html`).catch(() => {});
        const senzaRete = await pagina.evaluate(() => ({
            lingua: document.documentElement.lang,
            titolo: document.querySelector('h1')?.textContent?.trim() ?? '',
            regole: [...document.styleSheets].reduce((somma, foglio) => { try { return somma + foglio.cssRules.length; } catch { return somma; } }, 0),
        }));
        await pagina.screenshot({ path: join(cartella, 'pw-senza-rete.png') });
        scrivi(senzaRete.titolo === 'Sei senza rete' && senzaRete.regole > 0 ? '✅' : '❌', 'PW.7', 'senza rete una pagina nuova apre «senza rete», col suo foglio', JSON.stringify(senzaRete));
        await contesto.close();
    } finally {
        rmSync(profilo, { recursive: true, force: true });
    }
}

if (colPwa) {
    if (process.env.UAT_PAGE) {
        for (const id of ['PW.1', 'PW.2', 'PW.3', 'PW.4', 'PW.5', 'PW.6', 'PW.7', 'PW.8']) scrivi('➖', id, 'web app', 'col browser condiviso (UAT_PAGE) non gira: serve un profilo suo');
    } else {
        await webApp(indirizzo);
    }
} else if (process.env.UAT_PAGE) {
    const { conPagina, entra } = createRequire(import.meta.url)(process.env.UAT_PAGE);
    await conPagina(async (page) => {
        await uat(page, async (dove) => {
            const arrivato = await entra(page, dove);
            await pronta(page);
            if (arrivato && new URL(arrivato).pathname !== new URL(dove).pathname) {
                throw new Error(`non sono dentro: l'ingresso è finito su ${arrivato}`);
            }
        });
    });
} else {
    const { chromium } = dalProgetto('playwright');
    const browser = await chromium.launch();
    const page = await (await browser.newContext()).newPage();
    telefonoNuovo = async () => (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 })).newPage();
    dispositivoNuovo = async (width, height) => (await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true })).newPage();
    try {
        await uat(page, (dove) => vai(page, dove, { waitUntil: 'networkidle' }));
    } finally {
        await browser.close();
    }
}

console.log(`\nScreenshot in ${cartella}`);
process.exit(righe.includes('❌') ? 1 : 0);
