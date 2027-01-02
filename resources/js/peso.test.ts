// @vitest-environment node
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import react from '@vitejs/plugin-react';
import { build, type Plugin } from 'vite';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import avvisiInglesi from '../lingue/avvisi/en.json';
import avvisiSpagnoli from '../lingue/avvisi/es.json';
import avvisiItaliani from '../lingue/avvisi/it.json';
import clienteInglese from '../lingue/cliente/en.json';
import clienteItaliano from '../lingue/cliente/it.json';
import fileInglese from '../lingue/en.json';
import fileSpagnolo from '../lingue/es.json';
import italiano from '../lingue/it.json';
import toastSpagnolo from '../lingue/toast/es.json';
import profiliInglesi from '../lingue/assistenti/profili/en.json';
import profiliItaliani from '../lingue/assistenti/profili/it.json';
import profiliSpagnoli from '../lingue/assistenti/profili/es.json';
import temiInglesi from '../lingue/temi/en.json';
import temiItaliani from '../lingue/temi/it.json';
import temiSpagnoli from '../lingue/temi/es.json';

// Sprint 25 · T2 (voce #1759). L'ingresso per le app, `resources/js/app.ts`: la cornice senza `Zeiras`, cioè senza i componenti
// del design system che l'app non usa. Qui si costruiscono le tre app di prova di resources/demo/peso come le costruisce un
// frontend — minificate, React fuori — e i due ingressi come li costruisce `npm run build`, e si guarda il JS che esce: il suo
// testo e il suo peso con gzip. Il caso gira in node: costruisce con Vite, e un DOM non gli serve. I pesi che il README dice
// sono quelli misurati qui.

const FUORI = ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/client'];

// Un testo per ognuno di tre componenti che la cornice non usa: una domanda della pagina pubblica (`FAQ`), il logo del sito
// (`SiteHeader`), l'intestazione di una colonna (`KanbanColumn`). Poi la tabella (`DataTable`), che entra solo in un'app che la
// usa, e l'`AppShell`, che è la cornice.
const DI_ALTRI = ['Qual è il trucco?', 'zr-site-logo', 'zr-col-head'];
const DELLA_TABELLA = 'zr-table';
const DEL_PULSANTE = 'zr-btn';
const DELLA_CORNICE = 'zr-shell';

// Il design system intero in un'app, in due modi: com'era fino al tag v1.14.0, dal bundle (resources/zeiras/bundle.js, che
// legge `window.React` e scrive `window.Zeiras`), e com'è ora, dal modulo che ne esce (resources/js/zeiras/index.ts). Sono i
// testi di due ingressi senza un file: si costruiscono qui, uno accanto all'altro, con gli stessi strumenti, e si confrontano
// fra loro. Mai con un numero scritto a mano: sarebbe un tetto sulla cornice che cresce, e cambierebbe con gli strumenti.
const DAL_BUNDLE = ['resources/js/zeiras/react-globale.ts', 'resources/zeiras/bundle.js'];
const DAL_MODULO = ['resources/js/zeiras/index.ts'];
// Quanto il design system dal modulo può pesare più che dal bundle: 0,5 KB fino alla v5.142.0 (503 misurati lì); col lotto 0630,
// l'AssistantAsk (voce 5205), 546 misurati, e il margine è la misura più 20; col lotto 0631, il RecurrenceField (voce 5206), 586.
const MARGINE_DEL_MODULO = 629;

// Sprint 30 · T1 (voce #1875). Le frasi delle notifiche non stanno più nel JS d'ingresso: la cornice le chiede con `fetch` quando
// si apre la campanella, un file `.json` per lingua. Una frase per lingua, com'è scritta nel suo file: la stessa notifica, la cartella creata.
const FRASI = { it: 'ha creato l\'area', en: 'created the area', es: 'ha creado el área' };
/**
 * Il tetto sul JS d'ingresso dell'app che prende solo la cornice, con gzip: prima dello sprint 30 pesava 18,8 KB. Il refining
 * diceva 17,5: la misura è 17,9, perché con il primo `import()` di un'app Vite mette nel JS d'ingresso il suo aiuto per i pezzi
 * a richiesta (circa 0,7 KB con gzip, da solo), che un'app con le pagine a richiesta ha già. Il tetto è la misura, a 18.
 * Con le difese dei due nomi (T2) la misura è 18,0: il tetto resta dov'è (decisione di zr-pm del 12/10/2026), e ciò che non
 * ci sta non entra nel JS d'ingresso.
 *
 * Una sola eccezione, di 32 byte (zr-pm, 12/10/2026, nota 11697 del progetto): i rimedi provvisori di tastiera, voci #1871
 * (il fuoco nel pannello delle notifiche) e #1870 (Tab dentro un dialogo aperto). Stanno in un pezzo a richiesta, e nel JS
 * d'ingresso c'è solo la riga che lo chiede. Il tetto torna a 18 KB quando i rimedi escono, perché il design system porta
 * i suoi, o con la prossima versione maggiore.
 *
 * Sprint 33 · T1 (voce #1915): è la versione maggiore, la `v2.0.0`. Ciò che compone le righe delle notifiche e carica le frasi
 * è uscito dal JS d'ingresso, in un pezzo che la cornice chiede quando si apre la campanella: l'eccezione è finita, e il
 * tetto è di nuovo 18 KB.
 *
 * Sprint 36 · T2 (voce #1968): la cornice si rifà quando cambia la persona, e la correzione non ci sta nemmeno togliendo altro.
 * Il tetto sale di ciò che costa lei, 17 byte, e di nient'altro (zr-pm, 13/10/2026, nota 12283 del progetto, punto 5:
 * l'eccezione vale per questa correzione e per quella di Indietro). Ciò che non ci sta continua a non entrare.
 *
 * Sprint 36 · T3 (voce #1967): con Indietro la cornice non riporta la persona di allora. È la seconda correzione di
 * quell'eccezione, e costa 37 byte: tiene chi ha mostrato per ultimo e ne confronta il segno con quello della pagina.
 *
 * Sprint 37 · T4 (voce #1999): in una scheda ferma la cornice non mostra l'elenco e i risultati di un'altra persona, e ricarica
 * la pagina. Costa 68 byte sul tetto, e non ci sta nemmeno togliendo altro: 22 varianti misurate, da 18.540 a 18.556 (le più
 * leggere tengono l'email fuori da React, o lasciano il pannello in errore fino al ricaricamento). Il tetto sale di quei 68
 * byte per questa sola correzione (zr-pm, 13/10/2026, nota 12503 del progetto). Ciò che non ci sta continua a non entrare.
 *
 * Sprint 42 · T2 e T3 (voce #2054): la ricerca della cornice è uscita dal JS d'ingresso, in un pezzo che la cornice chiede al
 * primo fuoco nel campo. L'ingresso pesa 18.181 byte, e il tetto scende: è quel peso più ciò che costano, misurate sopra
 * quella forma, le quattro correzioni che lo aspettano — Indietro senza il segno della lettura (#1975, 16 byte), l'attesa
 * che finisce dopo la ricarica (#2036, 6), il tetto delle ricariche (#2053, 26) e la lingua del primo disegno (#2052, 0) —,
 * e niente oltre (zr-pm, 13/10/2026, nota 12843 del progetto). È un numero scritto, non il peso di oggi: scende di 325 byte.
 * Sprint 42 · T4: la prima delle quattro è entrata, coi suoi 16 byte (ingresso 18.197).
 *
 * Sprint 50 · T5.4 (voce #2056): i dati di esempio e i formattatori dei numeri del design system sono usciti dal JS d'ingresso
 * (T1, voce #2073), e il tetto scende a ciò che l'ingresso pesa a fine sprint, con le correzioni di T3, T4 e T5 dentro: 17.789
 * byte, 440 meno di prima, senza margine.
 *
 * Sprint 60 · T1.3 (voce #2144): 30 byte in più, l'impronta di zr-auth che ogni richiesta della cornice porta in `X-Zr-Persona`
 * (zr-pm, 15/10/2026, nota 13648: eccezione per la sicurezza fra persone).
 *
 * Sprint 61 · T1 (voce #2150): altri 7 byte, perché ogni richiesta porta l'impronta della cornice che la fa e non quella
 * dell'ultima montata (zr-pm, 15/10/2026, nota 13713 del progetto: la stessa eccezione, per questa sola correzione).
 * v2.25.3: altri 16 byte, la riga del registro che apre il contatto dalla notifica del credito sotto zero (zr-pm, 24/10/2026,
 * Decisione 16110: se una patch libera byte nel registro, il tetto riscende).
 *
 * Sprint 70 · T1 (voce #2429): è la versione maggiore, la `v3.0.0`. Le righe delle destinazioni delle notifiche escono dal
 * registro dell'ingresso (`resources/registro/notifiche.json`) e vanno nel pezzo della campanella, con la funzione che le legge:
 * `destinazioneDellaNotifica` si importa da `./frasi`. Il tetto scende a ciò che l'ingresso pesa (zr-pm, 24/10/2026, Decisione
 * 16181).
 *
 * v3.2.3 (voce 2544): altri 17 byte sul tetto (la misura è 19 sopra la v3.2.2, che pesava 17.476), perché un modulo spento
 * non si mostra a chi non può attivarlo, come nella griglia della Home, tranne il modulo aperto e i «Presto» del registro
 * (zr-pm, 24/10/2026, Decisioni 16812 e 16828: se una patch futura libera byte, il tetto riscende).
 *
 * v3.6.0: +80 per le fonti di Bookings nell'invito della ricerca (voce 2549 T2.7), e altri 75 fino a 17.650 (zr-pm, 26/10/2026,
 * Decisione 18231): la ricerca che passa al caricamento dal primo tasto di una parola nuova (voce 2062, 42 byte misurati),
 * l'ora corta delle notifiche (voce 2718) e il nome del «+» che dà il modulo (voce 2719); poi +25 fino a 17.675 (zr-pm,
 * 26/10/2026, la misura + 20 come nelle altre deroghe): il colore che il workspace ha scelto nel selettore (voce 2730, 8 byte,
 * misurati a 17.655); poi +25 fino a 17.700 (zr-pm, 26/10/2026, la misura + 20): la ricerca che non resta in caricamento
 * quando nel campo si incolla la parola che c'era già (voce 2062, seconda lettura N1, 5 byte, misurati a 17.680). È l'ultimo
 * rialzo senza contropartita: dal prossimo byte in più, prima di chiedere si porta a zr-pm che cosa togliere dall'ingresso,
 * per esempio spostandolo in un pezzo a richiesta (zr-pm, 26/10/2026).
 *
 * v3.7.0: 17.296, 404 in meno (zr-pm, 26/10/2026: l'ingresso sotto i 17.400 togliendo peso, senza alzare la soglia). I sette
 * testi dei due avvisi della cornice ridotta, nelle tre lingue, sono usciti dall'ingresso: stanno in `resources/lingue/avvisi/`
 * e nel pezzo a richiesta degli avvisi (`DEGLI_AVVISI`), che la cornice chiede solo in quei due stati. L'ingresso pesa 403 byte
 * in meno (17.276, misurato sopra la v3.6.1), e il tetto è la misura più 20, la regola fissa: il margine non sta nel tetto ma
 * nel peso tolto, e chi lo vuole usare porta la sua misura (zr-pm, 26/10/2026).
 *
 * v3.8.1: 17.336, 40 in più (zr-pm, 26/10/2026, la misura + 20): il pezzo degli avvisi che non è arrivato si richiede ogni 5
 * secondi, con l'attesa degli altri pezzi, finché la cornice è ridotta e la scheda in primo piano (R5 della revisione 381;
 * 17.316 misurati).
 *
 * v3.9.0: 17.213, 123 in meno (Decisione 18762 di zr-pm, la misura + 20): i testi dei codici della seconda riga di un risultato
 * della ricerca (i ruoli di un membro, l'esito di un'opportunità) stanno coi testi del pezzo della ricerca (17.193 misurati).
 *
 * v4.2.0: 17.573, 360 in più (Decisione 20570 di zr-pm, la misura + 20, senza contropartita): il design system
 * ds-1793813518-fdc2, col codice dell'`AppShell` per la ricerca all'invio, `settings={false}` e la foto nell'avatar (+352), e la
 * foto della persona nella cornice (+8); i due testi della ricerca all'invio non stanno nelle lingue della cornice (17.553 misurati).
 *
 * v4.4.0: 16.880, 693 in meno (Decisione 20618 di zr-pm, la misura + 20): nel JS d'ingresso c'è solo l'italiano, e inglese e
 * spagnolo sono file a richiesta, ognuno col suo tetto (`TETTI_DELLE_LINGUE`); la cornice che li chiede, li aspetta e li prende
 * dal precarico del server ne ha ripreso una parte (16.860 misurati, con la lingua che arriva prima del montaggio e quella richiesta dopo un errore).
 *
 * v4.7.0: 17.188, 308 in più (Decisione 21046 di zr-pm, la misura + 20, come la 20570): il lotto 0512 del design system, col codice
 * dell'`AppShell` e del `Menu` per le impostazioni del workspace, «Da attivare», `countLabel` e il fuoco dei menu (17.168 misurati).
 * L'Alert della cornice ridotta va nel pezzo degli avvisi in una voce sua, e allora il tetto riscende.
 *
 * v4.8.0: 17.566, 378 in più (sì di zr-pm-07 del 05/11, la misura + 20, come la 21046): il lotto 0513 del design system, col
 * codice del `Button` (`busy`), del `Menu` (Home, Fine, la voce spenta con `reason`) e l'icona `chevronUp` (17.546 misurati).
 * La contropartita è la voce 3055 (l'Alert della cornice ridotta nel pezzo degli avvisi), subito dopo: quando esce, il tetto riscende.
 *
 * v4.8.1: 17.456, 110 in meno (voce 3055, Decisione 21220, la misura + 20): l'Alert del design system, che la cornice usa solo per
 * l'avviso della cornice ridotta, arriva col pezzo degli avvisi, dal suo modulo (17.436 misurati).
 *
 * v4.9.0: 17.511, 55 in più (sì di zr-pm-07 del 05/11, la misura + 20, senza contropartita): il lotto 0514 del design system,
 * col codice del `Menu` per le voci di una scelta (`checked`) (17.491 misurati).
 *
 * v4.10.0: 17.922, 411 in più (sì di zr-pm-07 del 05/11, la misura + 20): i lotti 0515 e 0516 del design system, coi testi
 * comuni in tre lingue (`COMMON_LABELS`) che l'AppShell porta nell'ingresso con NotificationItem e Label (17.902 misurati). La contropartita dei
 * «Chiudi» doppi non libera niente: la cornice non ha un testo suo per la ✕ (solo «Chiudi il menu» del cassetto, un'altra cosa).
 *
 * v4.11.0: 18.169, 247 in più (sì di zr-pm-07 del 05/11, la misura + 20, senza contropartita): il design system 1793914149-8632,
 * con «Il mio spazio» dello spazio cliente di zr-account dentro l'AppShell (18.149 misurati). La cornice non passa `personal` e i
 * suoi tre testi non stanno nelle lingue, ma il codice dell'AppShell entra intero.
 *
 * v4.17.0: 18.589, 420 in più (sì di zr-pm-07 del 06/11, Decisione 22019, la misura + 20, senza altra contropartita): il lotto 0517
 * del design system (`navigate`, la zona viva dell'avviso, il contenuto nel giro del Tab, il singolare, `onNotificationsClose`)
 * porta l'ingresso a 18.627; i rimedi delle righe 6, 13, 14, 27, 29, 30 e 98, che l'AppShell ora fa da sé, tolti: 18.569 misurati.
 *
 * v4.18.0: 19.136, 547 in più (sì di zr-pm-07 del 06/11, Decisione 22074, la misura + 20): il lotto 0518 del design system (il
 * salto al contenuto, il caricamento dal tasto, il numero sceso detto, la zona del numero dei risultati e altre dodici righe
 * nell'AppShell), coi rimedi delle righe 5, 46 e 56 tolti dall'ingresso: 19.116 misurati. La contropartita sta nei pezzi a
 * richiesta: rimedi, tastiera e ricerca scendono alla loro misura più 20.
 *
 * v4.20.0: 19.282, 146 in più (sì di zr-pm-07 del 06/11, Decisione 22247): i lotti 0520 e 0521 del design system (il Menu del «+»
 * alto quanto lo spazio e `returnFocus`, il menu Moduli che si chiude col clic fuori e col Tab) portano l'ingresso a 19.377; la
 * contropartita sono le due chiamate che segnano lette le notifiche (`./letture`), passate nel pezzo della campanella: 19.257
 * misurati. Il tetto è quello che zr-pm ha detto sulla proposta (la misura delle sole due chiamate tolte, 19.262, + 20).
 *
 * v4.22.0: 19.394, 112 in più (sì di zr-pm-07 del 06/11, Decisione 22312, la misura + 20): l'assistenza (#2909) — la campanella
 * che in assistenza non scrive e la condizione che chiede il pezzo degli avvisi e mette la fascia; la fascia, coi suoi testi in
 * tre lingue, sta nel pezzo degli avvisi. 19.374 misurati.
 *
 * v4.25.0: 19.434, 40 in più (sì di zr-pm-07 del 07/11, Decisione 22468, la misura + 20): «Il mio spazio» nel selettore della
 * cornice dei membri (#3417) — la prop `spazio`, la condizione che chiede il pezzo degli avvisi e la voce che ne arriva; i testi e il
 * clic stanno nel pezzo degli avvisi. 19.414 misurati.
 *
 * v4.26.0: 19.672, 238 in più (sì di zr-pm-07 del 07/11, la misura + 20): il lotto 0522 del design system (il `Dialog` che
 * prende il fuoco e trattiene il Tab, il `Menu` che segue il pulsante, i nomi dei colori di `Label` nelle tre lingue, il «+» che
 * si chiude senza voci, l'Esc del cassetto) porta l'ingresso a 19.629, e il lotto 0523 (il nome «Moduli e pagine» del `nav`
 * della barra, richiesta 223) a 19.652; la contropartita sono i rimedi delle righe 4 e 136, tolti dal pezzo dei rimedi (−145 sul
 * suo tetto).
 *
 * v4.30.0: 19.599, 73 in meno (la misura + 20): un modulo per componente (voce 3511). La build prende di ogni componente solo il
 * modulo che la cornice usa, e le righe comuni a più componenti una volta sola. 19.579 misurati, coi lotti 0525 e 0526 dentro.
 *
 * v4.31.0: 19.691, 92 in più (la misura + 20): la cornice chiede il solo file della lingua della persona, senza l'inglese (voce
 * 3530, −8), e il lotto 0527 del design system (ds-1794303038-bf89: lo stato `inactive` della voce del menu, l'icona `lock`,
 * `headingLevel` di EmptyState) con «Non attivo» nelle tre lingue; senza il riquadro del piano e i suoi due testi (zr-pm-97,
 * 11/11). 19.671 misurati; sì di zr-pm-07 fino a 19.691 (10/11).
 *
 * v4.32.0: 19.719, 28 in più (la misura + 20): il menu Moduli dell'ospite, coi soli moduli che il backoffice gli dà (voce 3686),
 * filtro e chiave `ospite` nell'ingresso, perché il menu si disegna subito. 19.699 misurati; sì di zr-pm-97 (13/11).
 *
 * v4.34.0: 19.840, 121 in più (la misura + 20): il codice che carica il CSS di un pezzo a richiesta prima di eseguirlo, che Vite
 * mette nell'ingresso da quando un pezzo ha un CSS: gli stili della fascia di assistenza (assistenza.css) arrivano col pezzo degli
 * avvisi e non stanno più nel CSS di ogni pagina, che perde più di quanto l'ingresso prende (voce 3723). 19.820 misurati, con
 * la barra di assistenza dentro; sì di zr-pm-74 (14/11).
 *
 * v4.35.0: 19.932, 109 in più (la misura + 20): il link alla privacy per la verifica Google (voce 3753), la voce «Informativa
 * privacy» nel menu del profilo, col suo testo e l'indirizzo dell'italiano; il menu del profilo è sempre della cornice, anche con
 * `piano`. 19.912 misurati, con la barra di assistenza e il codice che carica il CSS dei pezzi della v4.34.0 (19.820) dentro; Decisione di zr-pm-cc (13/11).
 *
 * v5.6.0: 19.816, 116 in meno (la misura + 20): la sezione degli assistenti fuori dall'`AppShell`, nei suoi spazi (voce 4088,
 * richieste 306-310), costa 105 byte all'ingresso (19.913 della base), e l'ora corta delle notifiche (`quando`) va nel pezzo della
 * campanella, che la cornice chiede solo a pannello aperto: 222 in meno. 19.796 misurati; il tetto non sale (zr-pm-a0, 21/11).
 *
 * v5.8.0: 20.716, 900 in più (la misura + 20): il lotto 0530 del design system (voce 4095, richiesta 283), l'`AppShell` che a
 * 320 px col testo al 200% porta le azioni del modulo nel cassetto e le riporta, lo chiude quando un'azione apre un dialogo e rende
 * il fuoco ad «Apri il menu»; escono il rimedio CSS della 283 e il nome del pulsante del menu dal pezzo dei rimedi (281). 20.696
 * misurati; sì di zr-pm-a0 (21/11).
 *
 * v5.12.0: 20.874, 158 in più (la misura + 20): il lotto 0534 del design system (voce 4112: la riga della DataTable da tastiera,
 * ToastRegion, la DealCard senza importo, la spunta del colore) e le fonti della ricerca nel pannello senza risultati (richiesta 295).
 * 20.854 misurati.
 *
 * v5.30.0: 20.906, 32 in più (la misura + 20): la sessione scaduta, il 401 o il 419 di una richiesta della cornice, che ricarica
 * la pagina (voce 4475, chiamate.ts), senza il lotto 0545, che esce dopo (Decisione 30131). 20.886 misurati; sì di zr-pm-a0 del 27/11.
 *
 * v5.31.0: 21.102, 196 in più (la misura + 20): il lotto 0545 del design system (voci 4371 e 4384), la voce che si apre in una
 * scheda nuova nella barra e nel menu Moduli col testo comune `newTab` in tre lingue (richiesta 287, +169) e il «99+» delle voci
 * (richiesta 257, +31). 21.082 misurati; sì di zr-pm-a0 (25/11): oltre +300 su un lotto futuro si chiede prima di costruirlo.
 *
 * v5.32.0: 21.186, 84 in più (la misura + 20): Project nel registro dei moduli, il suo nome e la sua icona (voce 4579, +22,
 * Decisione 31004) e i lotti 0546 e 0547 del design system (voci 4563 e 4560: i colori di Segnale, il tono tang, StatusBar,
 * TimeField, PlusMark, PlusState, Invio nel DateField; +62). 21.166 misurati.
 *
 * v5.35.0: 21.258, 72 in più (la misura + 20): la riga che chiede il pezzo del tema del workspace solo coi dati che lo portano, e
 * lo toglie (voce 4701, #4627 di zr-home, decisione 4963cb92 di zr-pm-a6); le derivazioni e i due temi dei token stanno nel pezzo.
 * 21.238 misurati.
 *
 * v5.41.0: 21.609, 351 in più (la misura + 20): la DataTable nella lingua della pagina (richiesta 398, lotto 0552, voce 4735):
 * il design system non porta più inglese e spagnolo della DataTable nel primo carico, la cornice dà i testi della lingua della
 * pagina col LabelsProvider del design system. Nel CRM il primo carico, misurato con due build di zr-crm,
 * passa da 160.731 a 160.795 byte con gzip -9 (+64): i testi tolti dal design system li pareggia il codice che li dà. Decisione 33885 di zr-pm-70
 * (05/12). 21.589 misurati.
 *
 * v5.46.0: 21.847, 238 in più (la misura + 20): il lotto 0556 del design system, l'aderenza di Project (richieste 414-417,
 * voce 4782): il PageHeader col percorso, la barra laterale a 208 px, la DataTable a filo, il segno Plus nel menu Moduli.
 * Sì di zr-pm-70 (06/12). 21.827 misurati col lotto, 21.846 con `plus` di Project nel registro (+19, nel margine; sì di zr-pm-70 06/12).
 *
 * v5.47.0: 21.908, 61 in più (la misura + 20): il lotto 0557 del design system (richieste 418 e 419, voci 4612 e 4790):
 * Project senza «Presto» nel menu Moduli e ogni voce del menu su una riga a 208 px, col nome intero nel title. 21.888 misurati.
 *
 * v5.48.0: 21.986, 78 in più (la misura + 20): il lotto 0558 del design system (richiesta 422, voce 4796): il selettore
 * del workspace in fondo alla barra laterale, sopra «Impostazioni», con l'elenco alto quanto lo spazio che si vede. 21.966 misurati.
 *
 * v5.50.0: 22.244, 258 in più (la misura + 20): il lotto 0560 del design system (richiesta 420, voce 4799): il Menu con
 * gruppi e intestazioni, righe che informano, testo su una riga con «…» e una colonna a destra. 22.224 misurati.
 *
 * v5.53.0: 22.270, 26 in più (la misura + 20): la barra del modulo Home (voce 4832), `product: 'home'` col testo `home`
 * nelle tre lingue e la prop `settings`. 22.250 misurati.
 *
 * v5.57.0: 22.534, 264 in più (la misura + 20): la sezione «Assistenti» della barra (voce 4797, sì di zr-pm-70 06/12, entro i
 * 300 B), lo scheletro che ne tiene lo spazio, l'assistente di ogni modulo dal registro e la richiesta del pezzo degli
 * assistenti col suo foglio di stile. 22.514 misurati, 22.520 coi rilievi della revisione.
 *
 * v5.127.0: 23.262, 216 in più (la misura + 20): il lotto 0616 (voci 5247 e 5232), quasi tutto la `statusBar` dell'`AppShell`
 * con l'altezza in `--zr-barre-in-basso` (512), poi il «·» della `DataTable` in lista (515), la `StatCard` `compact` (513) e la casa
 * in `MODULES_NAV` (514); il `SettingsLayout` (510) e il filo delle carte (511) stanno fuori dall'ingresso (entro i 300 B). 23.242 misurati.
 *
 * v5.138.0: 23.518, 256 in più (la misura + 20): il lotto 0626 (voce 5201, richieste 533-537); nell'ingresso della sola cornice
 * entrano i primi passi dell'`EmptyState`, che l'`AppShell` importa (536), e `open`/`start` dei testi comuni nelle tre lingue;
 * `StatCard`, `SectionCard` e `StatGrid` non ci sono (entro i 300 B). 23.498 misurati.
 *
 * v5.140.0: 23.789, 271 in più (la misura + 20): il lotto 0628 (voce 5202, richieste 540-543); nell'ingresso della sola cornice
 * entra l'`AppShell` che nasconde il percorso scorrendo il contenuto (541); le sfumature dei grafici (543) no (entro i 300 B).
 * 23.769 misurati.
 *
 * v5.147.0: 24.506, 62 in più (la misura + 20): «Impostazioni del workspace» nel selettore (voce 5285), il link, il suo clic e il
 * testo in italiano. 24.486 misurati.
 *
 * v5.148.0: 24.363, 143 in meno (la misura + 20): il lotto 0633 (voce 5218, richiesta 550), l'AppShell senza «‹ genitore» e il suo
 * testo. 24.343 misurati.
 *
 * v5.149.0: 24.476, 113 in più (la misura + 20): il lotto 0634 (voci 5306, 5313 e 5315, richieste 554-556), le iniziali senza ciò
 * che sta fra parentesi e il nome del modulo che l'AppShell dice alla lavagna. 24.456 misurati.
 *
 * Voce 5584: 24.795, 25 in più (la misura + 20), entro i 300 B: AI Board Plus nel registro dei moduli (decisione di zr-pm-ac
 * 23/12), il segno Plus nel menu Moduli come Project. 24.775 misurati.
 *
 * Voce 5588: 24.850, 55 in più (la misura + 20), entro i 300 B: il lotto 0660 (richiesta 616), l'icona `bot` di AI Board nel
 * menu Moduli. 24.830 misurati.
 *
 * Voce 5840: 24.940, 90 in più (la misura + 20), entro i 300 B: il lotto 0675 (richiesta 642), il corpo del DetailPanel e della
 * KanbanColumn che scorre senza comandi nel giro del Tab, col testo comune `content` in tre lingue. 24.920 misurati.
 *
 * Voce 5875: 25.009, 69 in più (la misura + 20), entro i 300 B: il lotto 0676 (richiesta 645), il Button che mette la classe
 * `zr-btn-iconspan` sull'etichetta con un'icona, al posto del selettore `:has` che a ogni cambio della pagina si ricalcolava. 24.989 misurati.
 *
 * Voce 6103: 25.164, 41 in più (la misura + 20), entro i 300 B: il lotto 0687 (richiesta 663), il Tooltip del design system, e la riga
 * che chiede il pezzo del suggerimento del nome del modulo a finestra stretta. 25.144 misurati.
 *
 * Lotto 0712: 25.339, 135 in più (la misura + 20), entro i 300 B: la barra in alto su due righe sotto i 720 px col nome del
 * modulo che va a capo intero (richiesta 694), la barra di stato nel flusso (695) e il Pager (696). 25.319 misurati.
 *
 * Voce 5646: 25.204, 40 in più (la misura + 20), entro i 100 B della voce (T1.6): la cornice registra il service worker
 * comune, `/sw.js`. 25.184 misurati.
 *
 * Voce 6014: 25.123, 36 in più (la misura + 20), entro i 300 B: Business nel registro dei moduli, Plus, col nome nelle tre
 * lingue, e `ospiti` della voce 6020, che all'ospite del workspace non mostra un modulo chiuso agli ospiti. 25.103 misurati.
 *
 * Voce 5973: 25.087, 78 in più (la misura + 20), entro i 300 B: il lotto 0685 (richieste 655 e 658), la DataTable col Pager
 * e la FilterBar col nome della lista, e la cornice che all'uscita toglie il cookie `zr_rows`. 25.067 misurati.
 *
 * v5.150.0: 24.770, 294 in più (la misura + 20), entro i 300 B: il lotto 0635 (voce 5323, richiesta 559), l'AppShell che guarda se il
 * titolo della pagina dice lo stesso nome della pagina aperta nel percorso. 24.750 misurati.
 *
 * v5.143.0: 24.444, 172 in più (la misura + 20): il lotto 0630 (voce 5205) e il campo «Chiedi al <mestiere>» della barra,
 * la prop `chiedi`, col suo `AssistantAsk` in un pezzo a richiesta suo (`resources/js/chiedi.ts`), entro i 300 B della richiesta
 * 547. 24.424 misurati.
 *
 * v5.141.0: 24.272, 483 in più (la misura + 20): il lotto 0629 (voce 5203), la barra laterale a icone da 64 px fra 720 e
 * 1279 px, con la sigla del workspace dal primo grafema (`Intl.Segmenter`, richiesta 546); oltre i 300 B col sì di zr-pm-ac,
 * Decisione 43203, e la contropartita sul CSS subito dopo (voce 5283). 24.252 misurati.
 *
 * v5.124.0: 23.046, 84 in più (la misura + 20): il lotto 0614, la riga d'aiuto in fondo al `Menu` che il menu nomina in
 * `aria-describedby` (richiesta 508) e i controlli del mockup unico (504-507) (voce 5199, entro i 300 B). 23.026 misurati.
 *
 * v5.98.0: 22.962, 288 in più (la misura + 20): il lotto 0594, il percorso dell'`AppShell` che sotto i 720 px diventa
 * «‹ genitore» intero, alto 44 px, col percorso completo nell'`aria-label` (voce 5085, entro i 300 B). 22.942 misurati.
 *
 * v5.86.0: 22.674, 27 in più (la misura + 20): la cornice ridotta che si completa con un `dopo` dato dalla cache
 * della sessione, col segno `risposta_il` confrontato sopra `non_letti` (voce 5038, entro i 300 B). 22.654 misurati.
 *
 * v5.75.0: 22.647, 43 in più (la misura + 20): il percorso dell'`AppShell` su una riga sotto i 720 px (voce 4963,
 * richiesta 449, lotto 0580, entro i 300 B), col `title` di ogni voce e il testo in un elemento suo dentro il link.
 * 22.627 misurati.
 *
 * v5.68.0: 22.604, 70 in più (la misura + 20): la vetrina di un modulo spento (voce 4865, richiesta 437, entro i 300 B),
 * la prop `vetrina` della cornice che toglie ricerca e campanella e la prop `bell` dell'`AppShell` del lotto 0575.
 * 22.584 misurati.
 */
const TETTO_DELL_INGRESSO = 25_339;
/**
 * I tetti dei file delle lingue a richiesta, con gzip, la misura + 20: dalla `v4.4.0` 948 e 1.071 byte (928 e 1.051 misurati);
 * dalla `v4.31.0` 938 e 1.059 (918 e 1.039 misurati), con «Non attivo» del lotto 0527 e ogni testo dell'italiano (voce 3530),
 * e senza i due testi del riquadro del piano; dalla `v4.35.0` 977 e 1.103 (957 e 1.083 misurati), con la voce e l'indirizzo
 * dell'informativa privacy (voce 3753); dalla `v5.32.0` 998 e 1.127 (978 e 1.107 misurati), col nome di Project (voce 4579,
 * Decisione 31004); dalla `v5.41.0` 1.213 e 1.364 (1.193 e 1.344 misurati), coi testi della DataTable (voce 4735, Decisione 33885);
 * dalla `v5.49.0` 1.278 e 1.436 (1.258 e 1.416 misurati), coi testi del selettore «Colonne» della DataTable (voce 4800, richiesta 421).
 * dalla `v5.54.0` 1.307 e 1.465 (1.287 e 1.445 misurati), col nome della casella dell'unica colonna visibile (voce 4816, richiesta 423);
 * dalla `v5.56.0` 1.604 e 1.803 (1.584 e 1.783 misurati), coi testi del TreeTable (voce 4614, richiesta 390);
 * dalla `v5.98.0` 1.627 e 1.828 (1.607 e 1.808 misurati), col nome del percorso «‹ genitore» (voce 5085, lotto 0594);
 * dalla `v5.148.0` 1.614 e 1.811 (1.594 e 1.791 misurati), senza quel nome (voce 5218, lotto 0633);
 * dalla voce 5973 1.700 e 1.895 (1.680 e 1.875 misurati), coi testi della DataTable col Pager (richiesta 655);
 * dalla voce 0697 2.182 e 2.427 (2.162 e 2.407 misurati), coi testi del filtro per colonna della DataTable (richieste 672 e 675).
 * Dal lotto 0703 (voce 6013) l'inglese a 2.203 (2.183 misurati, la misura più 20), coi testi del TreeTable che ordina e filtra (richiesta 651);
 * lo spagnolo resta a 2.427 (2.422 misurati).
 * Dal lotto 0714 (richiesta 657) 2.263 e 2.513 (2.243 e 2.493 misurati, la misura più 20), coi sei versi dell'ordine per tipo della DataTable.
 */
const TETTI_DELLE_LINGUE = { en: 2_263, es: 2_513 };
/**
 * Ciò che nel codice costruito c'è solo dove si compone la riga di una notifica: il posto della data e dell'ora in una frase.
 * Le frasi lo hanno anche loro, ma sono file `.json`, non pezzi di codice. Fino alla `v5.50.0` era `{what}`, il posto del nome
 * della cosa: dalla `v5.51.0` lo hanno anche i testi dello ShareDialog del design system (lotto 0561), nell'ingresso di sempre.
 */
const DELLA_CAMPANELLA = '{when}';
/** Le tre funzioni per chi mostra le notifiche in una pagina sua: dalla `v2.0.0` si importano da `resources/js/frasi`. */
const PER_LE_PAGINE = ['caricaFrasiDellaLingua', 'destinazioneDellaNotifica', 'frasiDellaPagina', 'rigaDellaNotifica', 'risorsaDellaNotifica', 'titoloDellaNotifica'];
/** Voce 4833: il tetto del JS d'ingresso delle frasi dalla v5.55.0, la misura + 20. */
const TETTO_DELLE_FRASI = 6_711;
/** Ciò che nel codice costruito c'è solo nelle righe delle destinazioni delle notifiche: il tipo di una pipeline nuova (dalla `v3.0.0`). */
const DELLE_DESTINAZIONI = 'com.zeiras.crm.pipeline.creata';
/** Ciò che nel codice costruito c'è solo nel pezzo della ricerca: l'indirizzo della sua rotta (dalla `v2.8.0`). */
const DELLA_RICERCA = '/cornice/ricerca';
/** Ciò che nel codice costruito c'è solo nel pezzo degli avvisi della cornice ridotta (dalla `v3.7.0`): il titolo inglese di uno dei due. */
const DEGLI_AVVISI = 'Zeiras is not responding';
/** Ciò che nel codice costruito c'è solo nei rimedi provvisori di tastiera: il gradino del velo di un dialogo sopra il pannello (dalla `v4.18.0`, quando l'`AppShell` dà da sé il contorno della fermata del pannello della ricerca). */
const DEI_RIMEDI = 'calc(var(--z-dialog) + 2)';
/** Ciò che nel codice costruito c'è solo nei rimedi della sola tastiera (dalla `v3.8.0`): l'ordine di due fermate del Tab. */
const DELLA_TASTIERA = 'compareDocumentPosition';
/** Il pezzo del trascinamento col dito (dalla v4.35.2 alla v5.13.0, richiesta 293): la classe della copia della carta che segue il dito. */
const DEL_TOCCO = 'zr-tocco-ombra';
/** Ciò che nel codice costruito c'è solo nella barra minima di chi non ha i dati della cornice (sprint 68 · T1). */
const DELLA_BARRA = 'var(--topbar-height)';
/** Ciò che nel codice costruito c'è solo nel pezzo del tema del workspace (dalla `v5.35.0`, voce 4701): l'attributo che dice com'è andata. */
const DEL_TEMA = 'data-tema-del-workspace';

interface Costruito {
    /** Il JS d'ingresso: ciò che la pagina scarica subito, coi pezzi che l'ingresso importa in modo statico. */
    js: string;
    /** Ciò che si scarica a richiesta: i pezzi, uno per `import()`, e i file delle frasi, che la cornice chiede con `fetch`. */
    aRichiesta: string[];
    /** Di ciò che si scarica a richiesta, i soli pezzi di codice. */
    pezzi: string[];
    /** I nomi dei file delle frasi nella build. */
    fileDelleFrasi: string[];
    /** I file delle lingue della cornice a richiesta (dalla `v4.4.0`: tutte tranne l'italiano), per nome nella build: il testo di ognuno. */
    lingue: Record<string, string>;
    esporta: string[];
    /** Il CSS d'ingresso: quello dei pezzi che la pagina scarica subito (sprint 75 · T2). */
    css: string;
    /** Il CSS dei pezzi a richiesta, uno per pezzo che ne ha (un file che due pezzi importano sta in tutti e due). */
    cssARichiesta: string[];
    /** I file CSS a richiesta, ognuno una volta: ciò che la pagina scarica, al più, oltre al CSS d'ingresso. */
    fogliARichiesta: string[];
    /** I nomi dei file dei font nella build (dalla `v3.15.0` i woff2 del pacchetto: sprint 92 · T2.4). */
    font: string[];
}

const delRepo = (percorso: string) => fileURLToPath(new URL(`../../${percorso}`, import.meta.url));
const gzip = (js: string) => gzipSync(js, { level: 9 }).length;
const volte = (testo: string, parte: string) => testo.split(parte).length - 1;
const inKb = (byte: number) => byte / 1024;
const scritture = (js: string, globale: string) => [...js.matchAll(new RegExp(`window\\.${globale}\\s*=(?!=)`, 'g'))].length;

function costruito(esito: Awaited<ReturnType<typeof build>>): Costruito {
    const uscite = (Array.isArray(esito) ? esito : [esito]).flatMap((uscita) => ('output' in uscita ? uscita.output : []));
    const pezzi = uscite.filter((uscita) => uscita.type === 'chunk');
    const json = uscite.filter((uscita) => uscita.type === 'asset').filter((uscita) => uscita.fileName.endsWith('.json'));
    // Le frasi delle notifiche e le lingue della cornice hanno gli stessi nomi di file (`es.json`): le dice la cartella da cui vengono.
    const diLingue = (uscita: (typeof json)[number]) => uscita.type === 'asset' && uscita.originalFileNames.some((nome) => /resources\/lingue\/[\w-]+\.json$/.test(nome));
    const frasi = json.filter((uscita) => !diLingue(uscita));
    const testoDi = (uscita: (typeof json)[number]) => (uscita.type === 'asset' && typeof uscita.source === 'string' ? uscita.source : uscita.type === 'asset' ? Buffer.from(uscita.source).toString() : '');
    const fogli = new Map(uscite.filter((uscita) => uscita.type === 'asset' && uscita.fileName.endsWith('.css')).map((uscita) => [uscita.fileName, uscita.type === 'asset' && typeof uscita.source === 'string' ? uscita.source : '']));
    const nomiDelCss = (pezzo: (typeof pezzi)[number]) => [...(pezzo.viteMetadata?.importedCss ?? [])];
    // Dalla `v4.30.0` (voce 3511) un modulo per componente: ciò che due pezzi a richiesta hanno in comune la build lo mette in un
    // pezzo terzo, che non è un `import()` e che l'ingresso non scarica. D'ingresso sono i pezzi che la pagina importa da sé e quelli
    // che importano loro; un pezzo a richiesta porta con sé quelli che importa e che l'ingresso non ha.
    const perNome = new Map(pezzi.map((pezzo) => [pezzo.fileName, pezzo]));
    const conCiòCheImporta = (pezzo: (typeof pezzi)[number], visti = new Set<string>()): (typeof pezzi)[number][] => {
        if (visti.has(pezzo.fileName)) return [];
        visti.add(pezzo.fileName);

        return [pezzo, ...pezzo.imports.flatMap((nome) => (perNome.has(nome) ? conCiòCheImporta(perNome.get(nome)!, visti) : []))];
    };
    const dIngressoI = new Set(pezzi.filter((pezzo) => pezzo.isEntry).flatMap((pezzo) => conCiòCheImporta(pezzo)).map((pezzo) => pezzo.fileName));
    const diIngresso = pezzi.filter((pezzo) => dIngressoI.has(pezzo.fileName));
    const dIngresso = new Set(diIngresso.flatMap(nomiDelCss));
    const cssDi = (pezzo: (typeof pezzi)[number]) => [...new Set(conCiòCheImporta(pezzo).flatMap(nomiDelCss))].filter((nome) => !dIngresso.has(nome)).map((nome) => fogli.get(nome) ?? '').join('\n');
    const aRichiesta = pezzi.filter((pezzo) => !dIngressoI.has(pezzo.fileName));

    return {
        js: diIngresso.map((pezzo) => pezzo.code).join('\n'),
        aRichiesta: [...aRichiesta.map((pezzo) => pezzo.code), ...frasi.map(testoDi)],
        pezzi: pezzi.filter((pezzo) => pezzo.isDynamicEntry).map((pezzo) => pezzo.code),
        fileDelleFrasi: frasi.map((uscita) => uscita.fileName).sort(),
        lingue: Object.fromEntries(json.filter(diLingue).map((uscita) => [uscita.fileName, testoDi(uscita)])),
        esporta: pezzi.flatMap((pezzo) => (pezzo.isEntry ? pezzo.exports : [])).sort(),
        css: [...dIngresso].map((nome) => fogli.get(nome) ?? '').join('\n'),
        cssARichiesta: pezzi.filter((pezzo) => pezzo.isDynamicEntry).map(cssDi).filter((css) => css !== ''),
        fogliARichiesta: [...new Set(aRichiesta.flatMap(nomiDelCss))].filter((nome) => !dIngresso.has(nome)).map((nome) => fogli.get(nome) ?? ''),
        font: uscite.filter((uscita) => uscita.type === 'asset' && uscita.fileName.endsWith('.woff2')).map((uscita) => uscita.fileName).sort(),
    };
}

/** Un'app di prova, costruita come la costruisce un frontend: minificata, con React fuori. */
async function app(file: string, delFrontend: { assetsInlineLimit?: number } = {}, prima: Plugin[] = []): Promise<Costruito> {
    return costruito(await build({ configFile: false, root: delRepo(''), logLevel: 'silent', plugins: [...prima, react()], build: { ...delFrontend, write: false, minify: true, rolldownOptions: { input: delRepo(file), external: FUORI } } }));
}

/** Un'app che non ha un file suo: importa quei file del repo, nell'ordine, e nient'altro. Costruita come le altre app di prova. */
async function appCheImporta(file: string[]): Promise<Costruito> {
    return appColTesto(file.map((uno) => `import ${JSON.stringify(delRepo(uno))};`).join('\n'));
}

/** Un'app che non ha un file suo: il suo JS è questo testo. Costruita come le altre app di prova. */
async function appColTesto(testo: string): Promise<Costruito> {
    const nome = 'virtuale:ingresso';
    const senzaFile: Plugin = {
        name: 'zr-core:ingresso-senza-file',
        resolveId: (id) => (id === nome ? `\0${nome}` : null),
        load: (id) => (id === `\0${nome}` ? testo : null),
    };

    return costruito(await build({ configFile: false, root: delRepo(''), logLevel: 'silent', plugins: [react(), senzaFile], build: { write: false, minify: true, rolldownOptions: { input: nome, external: FUORI } } }));
}

/** Un ingresso del pacchetto, costruito come lo costruisce `npm run build` (vite.config.ts). */
async function ingresso(file: string): Promise<Costruito> {
    return costruito(await build({ configFile: delRepo('vite.config.ts'), root: delRepo(''), logLevel: 'silent', build: { write: false, lib: { entry: delRepo(file) } } }));
}

/**
 * Voce 4833 · T1.4 (R5 della revisione della v5.55.0): l'ingresso delle frasi com'era fino alla v5.54.0, con le tre lingue dentro
 * il JS della pagina: lo stesso file, coi file delle lingue presi subito (`eager`) invece che a richiesta. Il confronto si fa con
 * due build nel caso, non con un numero scritto a mano.
 */
async function frasiConLeLingueDentro(): Promise<Costruito> {
    const lingueDentro = {
        name: 'zr-core-lingue-dentro',
        enforce: 'pre' as const,
        transform(codice: string, id: string) {
            return id.endsWith('/resources/js/frasi.ts') ? codice.replace("{ import: 'default' });", "{ import: 'default', eager: true });") : undefined;
        },
    };

    return costruito(await build({ configFile: delRepo('vite.config.ts'), root: delRepo(''), logLevel: 'silent', plugins: [lingueDentro], build: { write: false, lib: { entry: delRepo('resources/js/frasi.ts') } } }));
}

/**
 * Voce 5063 · T1.4 (Decisione 38786 di zr-pm-ac, 12/12): un'app con la cornice (`resources/js/app`) e una pagina a richiesta che
 * usa `resources/js/frasi`, come Persone e Notifiche di zr-home. `conLAwait` rimette in cima a `frasi` l'`await` com'era fino alla
 * `v5.90.0`: il confronto si fa con due build nel caso, non con un numero scritto a mano.
 */
async function appConLaPaginaDelleFrasi(conLAwait: boolean): Promise<Costruito> {
    const ingresso = 'virtuale:ingresso';
    const pagina = 'virtuale:pagina';
    const testi: Record<string, string> = {
        [ingresso]: `import { LayoutDellaCornice } from ${JSON.stringify(delRepo('resources/js/app.ts'))};\nconsole.log(LayoutDellaCornice, () => import('${pagina}'));`,
        [pagina]: `import { titoloDellaNotifica } from ${JSON.stringify(delRepo('resources/js/frasi.ts'))};\nexport default titoloDellaNotifica;`,
    };
    const senzaFile: Plugin = {
        name: 'zr-core:pagina-senza-file',
        resolveId: (id) => (id in testi ? `\0${id}` : null),
        load: (id) => (id.startsWith('\0') ? testi[id.slice(1)] ?? null : null),
    };
    const lAwaitDiPrima: Plugin = {
        name: 'zr-core:await-di-prima',
        enforce: 'pre',
        transform: (codice, id) => (conLAwait && id.endsWith('/resources/js/frasi.ts') ? `${codice}\nawait frasiDellaPagina;\n` : null),
    };

    return costruito(await build({ configFile: false, root: delRepo(''), logLevel: 'silent', plugins: [react(), senzaFile, lAwaitDiPrima], build: { write: false, minify: true, rolldownOptions: { input: ingresso, external: FUORI } } }));
}

/** I nomi fra le graffe degli `export { … } from` di un ingresso, coi `type` davanti dove ci sono. */
function nomiNelTesto(file: string): string[] {
    return [...readFileSync(delRepo(file), 'utf8').matchAll(/^export \{([^}]*)\} from '[^']+';$/gm)]
        .flatMap((riga) => (riga[1] ?? '').split(','))
        .map((nome) => nome.trim())
        .filter((nome) => nome !== '')
        .sort();
}

/**
 * La riga della tabella dei pesi del README che comincia con quel nome: i quattro numeri, in KB, senza e con gzip, del JS
 * d'ingresso e poi dei pezzi a richiesta.
 */
function pesiNelReadme(nome: string): number[] {
    const riga = readFileSync(delRepo('README.md'), 'utf8').split('\n').find((questa) => questa.startsWith(`| ${nome} |`)) ?? '';

    return [...riga.matchAll(/\| (\d+(?:,\d)?) KB/g)].map((trovato) => Number((trovato[1] ?? '').replace(',', '.')));
}

/** Un'app che prende il layout della cornice (sprint 68 · T1): quella che, senza dati, chiede la barra minima. */
let conIlLayout: Costruito;
let soloCornice: Costruito;
/** L'ingresso delle pagine d'errore con la cornice, `resources/js/errori` (voce 4716). */
let ingressoDegliErrori: Costruito;
let coiDatiDentro: Costruito;
let coiSegniSenzaSideEffects: Costruito;
let senzaSegniSenzaSideEffects: Costruito;
let conIlLimiteAlto: Costruito;
let perNome: Costruito;
let diSempre: Costruito;
let ingressoPerLeApp: Costruito;
let ingressoDiSempre: Costruito;
let ingressoDelleFrasi: Costruito;
let ingressoDellAspetto: Costruito;
let ingressoDellaSquadra: Costruito;
let ingressoDegliImporti: Costruito;
let ingressoDeiTemi: Costruito;
let dalBundle: Costruito;
let dalModulo: Costruito;
let conIDatiDiEsempio: Costruito;
let conLaTabellaARichiesta: Costruito;
let conMentionAParte: Costruito;
let conMentionDaComponenti: Costruito;
let conAddressAParte: Costruito;
let conAddressDaComponenti: Costruito;
let iDueConIlBundle: Costruito;
let iDueConZeirasCss: Costruito;

// Sprint 50 · T1 (voce 2073). I dati di esempio del design system (un `var SAMPLE_… = [` del modulo, come i contatti finti di
// `CrmContacts`) e i due formattatori dei numeri (`NF`, `EUR`, cioè `new Intl.NumberFormat`) li usano solo componenti che la
// cornice non usa: il generatore li segna puri (scripts/componenti-genera.mjs), e la build di un'app li lascia fuori dove nessuno
// li usa. Si cercano tutti i `SAMPLE_` del modulo, e non solo quelli di oggi: un design system importato con un dato di esempio
// nuovo, non segnato, fa rosso qui invece di riprendersi i byte in silenzio. Di ognuno si guardano i testi fra apici di almeno otto
// caratteri che nel modulo stanno solo lì (i nomi, le email dei contatti finti): un testo più corto, o che il modulo usa anche
// altrove, potrebbe stare nell'ingresso per un'altra ragione.
// Dalla `v4.30.0` (voce 3511) un modulo per componente: il testo di tutti i moduli che scripts/componenti.mjs genera.
const generato = Object.values(import.meta.glob<string>(['./zeiras/*.js', './zeiras/interni/*.js'], { query: '?raw', import: 'default', eager: true })).join('\n');
const DATI_DI_ESEMPIO = [...generato.matchAll(/^ {2}var (SAMPLE_\w+) = (?:\/\* @__PURE__ \*\/ )?\[\n([\s\S]*?)\n {2}\]/gm)].map((trovato) => {
    const testi = [...(trovato[2] ?? '').matchAll(/'([^'\n]*)'/g)].map((testo) => testo[1] ?? '');

    return [trovato[1] ?? '', testi.filter((testo) => testo.length >= 8 && volte(generato, `'${testo}'`) === 1)] as const;
});
const DEI_CONTATTI_FINTI = 'anna.ferri@rossilogistica.it';
const DEI_FORMATTATORI = 'NumberFormat';

// vitest gira con NODE_ENV=test, e così il plugin di React renderebbe il JSX come in sviluppo, più pesante: qui si costruisce
// come fa `vite build`, in produzione.
beforeAll(async () => {
    vi.stubEnv('NODE_ENV', 'production');
    soloCornice = await app('resources/demo/peso/cornice.ts');
    // Sprint 50 · T6 (review, R9): la stessa app col modulo dei componenti senza i segni «puri» del generatore.
    const senzaSegni: Plugin = {
        name: 'zr-core:componenti-senza-segni',
        enforce: 'pre',
        load: (id) => (/\/resources\/js\/zeiras\/(?:interni\/)?[^/]+\.js$/.test(id) ? readFileSync(id, 'utf8').replaceAll('/* @__PURE__ */ ', '') : null),
    };
    coiDatiDentro = await app('resources/demo/peso/cornice.ts', {}, [senzaSegni]);
    // Voce 3511 (revisione, R3): la stessa app da una build che non legge `sideEffects`, coi segni e senza.
    const conEffetti: Plugin = {
        name: 'zr-core:componenti-con-effetti',
        enforce: 'pre',
        async resolveId(fonte, chi, opzioni) {
            const trovato = await this.resolve(fonte, chi, { ...opzioni, skipSelf: true });

            return trovato && /\/resources\/js\/zeiras\/(?:interni\/)?[^/]+\.js$/.test(trovato.id) ? { ...trovato, moduleSideEffects: true } : null;
        },
    };
    coiSegniSenzaSideEffects = await app('resources/demo/peso/cornice.ts', {}, [conEffetti]);
    senzaSegniSenzaSideEffects = await app('resources/demo/peso/cornice.ts', {}, [conEffetti, senzaSegni]);
    conIlLimiteAlto = await app('resources/demo/peso/cornice.ts', { assetsInlineLimit: 1_000_000 });
    perNome = await app('resources/demo/peso/per-nome.ts');
    diSempre = await app('resources/demo/peso/oggi.ts');
    conIlLayout = await appColTesto(`import { LayoutDellaCornice } from ${JSON.stringify(delRepo('resources/js/app.ts'))};\nconsole.log(LayoutDellaCornice);`);
    ingressoPerLeApp = await ingresso('resources/js/app.ts');
    ingressoDiSempre = await ingresso('resources/js/index.ts');
    ingressoDelleFrasi = await ingresso('resources/js/frasi.ts');
    ingressoDellAspetto = await ingresso('resources/js/aspetto.tsx');
    ingressoDellaSquadra = await ingresso('resources/js/squadra.ts');
    ingressoDegliImporti = await ingresso('resources/js/importi.ts');
    ingressoDeiTemi = await ingresso('resources/js/temi.ts');
    ingressoDegliErrori = await ingresso('resources/js/errori.tsx');
    dalBundle = await appCheImporta(DAL_BUNDLE);
    dalModulo = await appCheImporta(DAL_MODULO);
    // Sprint 71 · T1.1 (voce #2433): la cornice nell'ingresso e una pagina a richiesta con MentionField, preso dal suo modulo o
    // da quello dei componenti.
    const conLaPaginaCheLoPrende = (da: string, nome: string) => appColTesto([
        `import { Cornice } from ${JSON.stringify(delRepo('resources/js/app.ts'))};`,
        'console.log(Cornice);',
        `globalThis.apri = () => import(${JSON.stringify(delRepo(da))}).then((pagina) => console.log(pagina.${nome}));`,
    ].join('\n'));
    conMentionAParte = await conLaPaginaCheLoPrende('resources/js/zeiras/MentionField.js', 'MentionField');
    conMentionDaComponenti = await conLaPaginaCheLoPrende('resources/js/zeiras/componenti.js', 'MentionField');
    // Sprint 72 · T1.1 (voce #2454): lo stesso con AddressField.
    conAddressAParte = await conLaPaginaCheLoPrende('resources/js/zeiras/AddressField.js', 'AddressField');
    conAddressDaComponenti = await conLaPaginaCheLoPrende('resources/js/zeiras/componenti.js', 'AddressField');
    // Sprint 75 · T2 (voce #2570): la cornice nell'ingresso, MentionField e AddressField presi dai loro moduli in due pagine a
    // richiesta, e il CSS come lo importa un frontend, in un suo file coi due `@import` (il design system, poi i token): una volta
    // `bundle.css`, una `zeiras.css` (revisione della PR #134, rilievo 5).
    const iDueCon = (css: string) => appColTesto([
        `import ${JSON.stringify(delRepo(css))};`,
        `import { Cornice } from ${JSON.stringify(delRepo('resources/js/app.ts'))};`,
        'console.log(Cornice);',
        `globalThis.menzioni = () => import(${JSON.stringify(delRepo('resources/js/zeiras/MentionField.js'))}).then((pagina) => console.log(pagina.MentionField));`,
        `globalThis.indirizzi = () => import(${JSON.stringify(delRepo('resources/js/zeiras/AddressField.js'))}).then((pagina) => console.log(pagina.AddressField));`,
    ].join('\n'));
    iDueConIlBundle = await iDueCon('resources/demo/peso/con-bundle.css');
    iDueConZeirasCss = await iDueCon('resources/demo/peso/con-zeiras.css');
    // Voce 3511 · AC 1: la cornice nell'ingresso e una pagina a richiesta con la DataTable, tutte e due da componenti.js.
    conLaTabellaARichiesta = await appColTesto([
        `import { Cornice } from ${JSON.stringify(delRepo('resources/js/app.ts'))};`,
        'console.log(Cornice);',
        `globalThis.apri = () => import(${JSON.stringify(delRepo('resources/demo/peso/pagina-con-la-tabella.ts'))}).then((pagina) => console.log(pagina.DataTable));`,
    ].join('\n'));
    conIDatiDiEsempio = await appColTesto(`import { CrmContacts, DealCard } from ${JSON.stringify(delRepo('resources/js/zeiras/componenti.js'))};\nconsole.log(CrmContacts, DealCard);`);
    vi.unstubAllEnvs();
}, 120_000);

describe('un\'app che prende solo la cornice dall\'ingresso per le app non porta i componenti che la cornice non usa (T2.1)', () => {
    it.each(DI_ALTRI)('«%s» non c\'è; nella stessa app dall\'ingresso di sempre sì', (testo) => {
        expect(soloCornice.js).not.toContain(testo);
        expect(diSempre.js).toContain(testo);
    });

    it('c\'è l\'AppShell', () => {
        expect(soloCornice.js).toContain(DELLA_CORNICE);
    });

    // Lotto 0531 (voce 4102, zr-pm-a0 21/11): la cornice usa l'Avatar, che non porta più con sé l'AvatarStack (Avatar.Stack sta in
    // Avatar.js, i componenti prendono l'Avatar da interni/Avatar.js); dall'ingresso di sempre l'AvatarStack c'è.
    it('l\'AvatarStack («zr-avatars» e i testi del «+n») non c\'è; dall\'ingresso di sempre sì', () => {
        for (const testo of ['zr-avatars', 'altre {n} persone']) {
            expect(soloCornice.js).not.toContain(testo);
            expect(diSempre.js).toContain(testo);
        }
    });

    it('pesa, con gzip, al più il 60% della stessa app dall\'ingresso di sempre', () => {
        expect(gzip(soloCornice.js)).toBeLessThanOrEqual(0.6 * gzip(diSempre.js));
    });
});

// Sprint 110 · T2.6 (voce #3319): la cornice del cliente sta in coda ai due ingressi, e un'app che prende solo la cornice non
// la porta: né il suo codice né i suoi testi né la regola del suo CSS, che il modulo importa da sé.
describe('un\'app che prende solo la cornice non porta la cornice del cliente (sprint 110 · T2.6)', () => {
    it('niente codice, testi né CSS del cliente nell\'ingresso, nei pezzi a richiesta e nei fogli', () => {
        const tutto = [soloCornice.js, ...soloCornice.aRichiesta, soloCornice.css, ...soloCornice.cssARichiesta].join('\n');

        expect(tutto).not.toContain('zr-cornice-del-cliente');
        // «Il mio spazio» e «Come cliente» no: sono anche i testi di default dell'`AppShell`, nel design system.
        expect(tutto).not.toContain(clienteItaliano.notificationsEmptyText);
        expect(tutto).not.toContain(clienteInglese.notificationsEmptyText);
    });
});

// Voce #4088 (richieste 306-310): l'`AppShell` ha gli spazi degli assistenti, ma la cornice che non li riempie non porta né la
// sezione, né i personaggi, né i loro stili: l'`AppShell` riconosce la riga di una voce da `data-asst`, non dalla classe, e così
// il generatore non gli fa importare il CSS di AssistantNav (4 KB nel CSS d'ingresso alla prima prova). Dei quattro blocchi
// degli assistenti nel CSS d'ingresso c'è solo la zona del fumetto, che è dell'`AppShell`.
describe('un\'app che prende solo la cornice non porta gli assistenti (voce 4088)', () => {
    it('niente codice né stili degli assistenti nell\'ingresso e nei pezzi a richiesta, tranne quello degli assistenti (dalla v5.57.0, voce 4797), che ha la riga e i suoi stili; la zona del fumetto sì', () => {
        const js = [soloCornice.js, ...soloCornice.aRichiesta.filter((pezzo) => !pezzo.includes('/cornice/assistenti'))].join('\n');
        const css = [soloCornice.css, ...soloCornice.fogliARichiesta.filter((foglio) => !foglio.includes('.zr-asst-name'))].join('\n');

        expect([volte(js, 'zr-asst'), volte(js, 'zr-bot'), volte(js, 'zr-amsg'), volte(js, 'zr-ases')]).toStrictEqual([0, 0, 0, 0]);
        expect(css).not.toMatch(/\.zr-(?:asst|bot|amsg|ases)\b/);
        expect(soloCornice.aRichiesta.filter((pezzo) => pezzo.includes('/cornice/assistenti') && pezzo.includes('zr-asst-name'))).toHaveLength(1);
        expect(soloCornice.fogliARichiesta.filter((foglio) => foglio.includes('.zr-asst-name'))).toHaveLength(1);
        expect(volte(soloCornice.js, 'data-asst')).toBe(1);
        expect(volte(soloCornice.js, 'zr-bubble-zone')).toBe(1);
    });
});

// Voce #4088: la contropartita degli spazi degli assistenti è l'ora corta delle notifiche (`quando`), che serve solo a pannello
// aperto: sta nel pezzo della campanella, e la `CorniceDelCliente` la prende da lì come la riga.
describe('l\'ora corta delle notifiche sta nel pezzo della campanella, non nel JS d\'ingresso (voce 4088)', () => {
    it('`RelativeTimeFormat` una volta nel pezzo della campanella, mai nell\'ingresso', () => {
        const [campanella = ''] = soloCornice.pezzi.filter((pezzo) => pezzo.includes(DELLA_CAMPANELLA));

        expect([volte(soloCornice.js, 'RelativeTimeFormat'), volte(campanella, 'RelativeTimeFormat')]).toStrictEqual([0, 1]);
    });
});

// Voce #3537 · AC 5: il Toast di turno sta in coda ai due ingressi, come il Toast della cornice, e un'app che prende solo la
// cornice non lo porta: né il suo codice (la radice che si fa da sé, `createRoot` del Toast) né i suoi testi. «Deshacer» è il
// segno: sta solo in resources/lingue/toast.
describe('un\'app che prende solo la cornice non porta il Toast di turno (voce 3537 · AC 5)', () => {
    it('niente codice né testi del Toast di turno nell\'ingresso e nei pezzi a richiesta', () => {
        const tutto = [soloCornice.js, ...soloCornice.aRichiesta].join('\n');

        // Dalla v5.143.0 (voce 5205) «Deshacer» è anche l'«Annulla» dell'AssistantAsk nei testi del design system, nel pezzo del campo
        // «Chiedi»: quella riga si toglie, e il segno del Toast resta.
        expect(tutto.replace(/(['"\x60])Hecho: \{short\}\1,undo:\1Deshacer\1/g, '')).not.toContain(toastSpagnolo.undo);
        // Dalla v5.31.0 (voce 4515) il pezzo dei rimedi nomina le classi dei Toast in un selettore, per tenerli vivi a dialogo
        // aperto: è il solo posto, e il codice del Toast resta fuori.
        expect(tutto.replace(/(['"\x60])\.zr-toast, \.zr-toast-region\1/, '')).not.toContain('zr-toast');
    });
});

// Il lotto 0700 (voce 0700) porta 35.808: la DataTable con emptyFiltered (680) e le fermate del Tab che seguono l'elenco
// di mobile="list" (681, coi rilievi della revisione: il fuoco che torna alla riga, l'elenco tenuto in un ref). La misura + 20.
// Il lotto 0701 (voce 0701) porta 36.034: la DataTable e il Pager con totalAtLeast in memoria, «1–25 di 500+» (662). La misura + 20.
// La voce 5646 porta 36.091: la cornice registra il service worker comune, /sw.js. La misura + 20.
// Il lotto 0709 porta 36.116: il Pager senza il selettore della dimensione quando la scelta è una sola (690). La misura + 20.
// Il lotto 0712 porta 36.274: la barra in alto su due righe col nome del modulo intero (694), la barra di stato nel flusso (695)
// e il Pager con le sole frecce sotto i 640 px (696). La misura + 20.
// Il lotto 0714 porta 36.490: il verso dell'ordine della DataTable e del TreeTable col tipo del dato (657). La misura + 20.
const TETTO_PER_NOME = 36_510;

describe('un\'app che usa anche due componenti per nome porta quelli e non gli altri (T2.2)', () => {
    it('la tabella e il pulsante ci sono; senza usarla, la tabella non c\'è', () => {
        expect(perNome.js).toContain(DELLA_TABELLA);
        expect(perNome.js).toContain(DEL_PULSANTE);
        expect(soloCornice.js).not.toContain(DELLA_TABELLA);
    });

    it.each(DI_ALTRI)('«%s» non c\'è', (testo) => {
        expect(perNome.js).not.toContain(testo);
    });

    it('pesa più della sola cornice e, con gzip, al più il 70% della stessa app dall\'ingresso di sempre', () => {
        expect(gzip(perNome.js)).toBeGreaterThan(gzip(soloCornice.js));
        expect(gzip(perNome.js)).toBeLessThanOrEqual(0.7 * gzip(diSempre.js));
    });

    // Voce 0698 (richiesta 676, zr-pm-ac 31/12): col lotto 0698 la DataTable ha il filtro per colonna; il pannello, le etichette e il
    // foglio stanno in un pezzo a richiesta, e l'ingresso di quest'app ha la misura più 20 come tetto.
    // Voce 0699 (richiesta 677): anche la barra «Filtra e ordina», gli annunci dei risultati e i testi del filtro; 35.413 misurati.
    it(`pesa all'ingresso, con gzip, al più ${TETTO_PER_NOME} byte (voce 0701)`, () => {
        expect(gzip(perNome.js)).toBeLessThanOrEqual(TETTO_PER_NOME);
    });
});

// Sprint 71 · T1.1, T1.2 (voce #2433, Decisione 16375). Fino alla `v4.29.0` `componenti.js` era un modulo solo: se l'ingresso lo
// importa (la cornice lo fa), stava nell'ingresso con tutto ciò che una qualunque pagina ne usava, anche una pagina a richiesta.
// MentionField ha per questo un modulo suo: preso da lì, sta nel pezzo della pagina. Dalla `v4.30.0` (voce 3511) lo stesso vale
// per una pagina che importa MentionField da `componenti.js` (il caso della DataTable, AC 1); qui la pagina a richiesta è
// `componenti.js` stesso, con `import()`: è un modulo dell'ingresso, e il componente che la pagina ne usa sta nell'ingresso.
// La classe del suo campo, `zr-mention`, è il segno del suo codice.
const DI_MENTIONFIELD = 'zr-mention';

describe('MentionField preso dal suo modulo in una pagina a richiesta sta nel pezzo della pagina, non nel JS d\'ingresso (sprint 71 · T1.1, T1.2)', () => {
    it('dal suo modulo: nel JS d\'ingresso non c\'è, nel pezzo a richiesta sì', () => {
        expect(conMentionAParte.js).toContain(DELLA_CORNICE);
        expect(conMentionAParte.js).not.toContain(DI_MENTIONFIELD);
        expect(conMentionAParte.pezzi.filter((pezzo) => pezzo.includes(DI_MENTIONFIELD))).toHaveLength(1);
    });

    it('con `import()` di componenti stesso è nel JS d\'ingresso, e l\'ingresso pesa di più', () => {
        expect(conMentionDaComponenti.js).toContain(DI_MENTIONFIELD);
        expect(gzip(conMentionDaComponenti.js)).toBeGreaterThan(gzip(conMentionAParte.js));
    });

    it('l\'app che prende solo la cornice non lo porta', () => {
        expect(soloCornice.js).not.toContain(DI_MENTIONFIELD);
    });
});

// Sprint 72 · T1.1, T1.2 (voce #2454, Decisione 16431): AddressField come MentionField. La classe del suo campo, `zr-address`, è
// il segno del suo codice (le classi `zr-mention-*` le usa anche lui, e non lo distinguono).
const DI_ADDRESSFIELD = 'zr-address';

describe('AddressField preso dal suo modulo in una pagina a richiesta sta nel pezzo della pagina, non nel JS d\'ingresso (sprint 72 · T1.1, T1.2)', () => {
    it('dal suo modulo: nel JS d\'ingresso non c\'è, nel pezzo a richiesta sì, e MentionField non c\'è da nessuna parte', () => {
        expect(conAddressAParte.js).toContain(DELLA_CORNICE);
        expect(conAddressAParte.js).not.toContain(DI_ADDRESSFIELD);
        expect(conAddressAParte.pezzi.filter((pezzo) => pezzo.includes(DI_ADDRESSFIELD))).toHaveLength(1);
        expect([conAddressAParte.js, ...conAddressAParte.pezzi].filter((testo) => testo.includes('zr-mention-chip'))).toStrictEqual([]);
    });

    it('da componenti: è nel JS d\'ingresso, e l\'ingresso pesa di più', () => {
        expect(conAddressDaComponenti.js).toContain(DI_ADDRESSFIELD);
        expect(gzip(conAddressDaComponenti.js)).toBeGreaterThan(gzip(conAddressAParte.js));
    });

    it('l\'app che prende solo la cornice non lo porta, né la pagina che prende MentionField dal suo modulo', () => {
        expect([soloCornice.js, conMentionAParte.js, ...conMentionAParte.pezzi].filter((testo) => testo.includes(DI_ADDRESSFIELD))).toStrictEqual([]);
    });
});

// Sprint 75 · T2 (voce #2570, Decisione 17002). `zeiras.css` è `bundle.css` senza gli stili di MentionField e AddressField, che
// arrivano col modulo di ognuno: in un'app che li prende dai loro moduli, a richiesta, il CSS del primo carico non li porta. Il
// confronto è fra due build fatte qui, mai con un numero scritto a mano.
const DEI_DUE_CAMPI = /\.zr-(?:mention|address)\b/;

describe('con zeiras.css gli stili di MentionField e AddressField arrivano col loro modulo, non nel CSS d\'ingresso (sprint 75 · T1.3)', () => {
    it('con bundle.css stanno nel CSS d\'ingresso; con zeiras.css no, e stanno nel CSS dei due pezzi a richiesta', () => {
        expect(iDueConIlBundle.css).toMatch(DEI_DUE_CAMPI);
        expect(iDueConZeirasCss.css).toContain('.zr-shell');
        expect(iDueConZeirasCss.css).not.toMatch(DEI_DUE_CAMPI);
        expect(iDueConZeirasCss.cssARichiesta.join('\n')).toMatch(/\.zr-mention-x\b/);
        expect(iDueConZeirasCss.cssARichiesta.join('\n')).toMatch(/\.zr-address\b/);
    });

    it('il pezzo di AddressField porta anche le regole `.zr-mention-*` che il campo usa (T1.2)', () => {
        const dell = iDueConZeirasCss.cssARichiesta.filter((css) => /\.zr-address\b/.test(css));

        expect(dell).toHaveLength(1);
        for (const classe of ['.zr-mention-x', '.zr-mention-list', '.zr-mention-opt']) {
            expect(dell[0]).toMatch(new RegExp(`\\${classe}\\b`));
        }
    });

    // Minificati dalla build i due blocchi pesano meno che nel file: 515 byte con gzip -9 tolti da `bundle.css`, 472 dal CSS
    // d'ingresso costruito, il 25/10/2026. Di qui il tetto di 450, scritto nell'AC.
    it('il CSS d\'ingresso pesa, con gzip -9, almeno 450 byte meno che con bundle.css', () => {
        expect(gzip(iDueConIlBundle.css) - gzip(iDueConZeirasCss.css)).toBeGreaterThanOrEqual(450);
    });

    // Voce #4562 · T1.2 (v5.34.0): con gli stili di otto componenti a pagina fuori da zeiras.css il CSS d'ingresso scende ancora.
    // Prima la differenza con bundle.css era di 2.984 byte (gli assistenti e i due campi), dopo è di 6.613: 3.629 in meno,
    // misurati con le due build (24.768 → 21.139). Deve fallire se un blocco degli otto resta nel CSS d'ingresso.
    it('il CSS d\'ingresso con zeiras.css pesa, con gzip -9, almeno 6.000 byte meno che con bundle.css (voce 4562 · T1.2)', () => {
        expect(gzip(iDueConIlBundle.css) - gzip(iDueConZeirasCss.css)).toBeGreaterThanOrEqual(6_000);
        // Dalla v5.44.0 (voce #4624, richiesta 391) il CSS d'ingresso porta il rimedio R14 di rimedi.css, una regola sola sul pulsante
        // dell'InlineEdit: c'è una volta, e tolta quella degli stili dell'InlineEdit non resta niente.
        const r14 = /\.zr-inline-edit \.zr-inline-edit-view\s*\{\s*max-width:\s*calc\(100% \+ 2 \* var\(--space-1-5\)\);?\s*\}/g;
        expect(iDueConZeirasCss.css.match(r14)).toHaveLength(1);
        expect(iDueConZeirasCss.css.replace(r14, '')).not.toMatch(/\.zr-(?:datefield|rte|cal|agenda|reorder|color-picker|inline-edit-view)\b/);
    });

    it.each([
        ['la cornice e i due campi a richiesta, con `bundle.css`', () => iDueConIlBundle],
        ['la cornice e i due campi a richiesta, con `zeiras.css`', () => iDueConZeirasCss],
    ])('«%s»: i quattro numeri della sua riga nel README, in KB, senza e con gzip: il CSS d\'ingresso e i file CSS a richiesta, ognuno una volta', (nome, misurato) => {
        const [intero, compresso, aRichiesta, aRichiestaCompressi, ...altri] = pesiNelReadme(nome);
        const fogli = misurato().fogliARichiesta;

        expect(intero).toBeCloseTo(inKb(Buffer.byteLength(misurato().css)), 0);
        expect(compresso).toBeCloseTo(inKb(gzip(misurato().css)), 0);
        expect(aRichiesta).toBeCloseTo(inKb(fogli.reduce((somma, foglio) => somma + Buffer.byteLength(foglio), 0)), 0);
        expect(aRichiestaCompressi).toBeCloseTo(inKb(fogli.reduce((somma, foglio) => somma + gzip(foglio), 0)), 0);
        expect(altri).toStrictEqual([]);
    });

    it('i font sono quelli del pacchetto, in tutte e due: le cinque `@font-face` nel CSS d\'ingresso, i cinque woff2 nella build, e nessun indirizzo di Google Fonts (sprint 92 · T2.4)', () => {
        for (const costruita of [iDueConIlBundle, iDueConZeirasCss]) {
            expect(volte(costruita.css, '@font-face')).toBe(5);
            expect(costruita.font).toHaveLength(5);
            expect(costruita.font.every((nome) => /^assets\/(bricolage-grotesque|instrument-sans)-[a-z-]+-[\w-]+\.woff2$/.test(nome))).toBe(true);
            expect([costruita.css, ...costruita.fogliARichiesta, costruita.js].join('\n')).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
        }
    });
});

// Voce 3511 · AC 1. Fino alla `v4.29.0` componenti.js era un modulo solo: una pagina a richiesta che ne prendeva un componente lo
// lasciava nel JS d'ingresso, dove la cornice importa lo stesso modulo. Dalla `v4.30.0` ogni componente ha un modulo suo, e la
// build lo mette nel pezzo che lo usa. `zr-table` è la classe della DataTable, che la cornice non usa.
// Una classe che sta solo nel pannello dell'imbuto, nel pezzo del filtro (voce 0698).
const DEL_FILTRO = 'zr-colfilter-values';

describe('un componente che usa solo una pagina a richiesta sta nel pezzo della pagina, anche preso da componenti.js (voce 3511 · AC 1)', () => {
    it('la DataTable non sta nel JS d\'ingresso, e sta nel pezzo a richiesta; l\'AppShell resta nell\'ingresso', () => {
        expect(conLaTabellaARichiesta.js).not.toContain('zr-table');
        expect(conLaTabellaARichiesta.js).toContain(DELLA_CORNICE);
        expect(conLaTabellaARichiesta.aRichiesta.filter((pezzo) => pezzo.includes('zr-table') && !pezzo.includes(DEL_FILTRO))).toHaveLength(1);
    });

    // Voce 0698 (richiesta 676, zr-pm-ac 31/12): il pannello dell'imbuto, le etichette dei filtri attivi e il foglio «Filtra e ordina»
    // della DataTable stanno in un pezzo loro (interni/filtroARichiesta.js), che la tabella chiede con import() al primo montaggio.
    it('il filtro della DataTable non sta nel pezzo della tabella: sta in un pezzo suo, chiesto da quello', () => {
        expect(conLaTabellaARichiesta.js).not.toContain(DEL_FILTRO);
        expect(conLaTabellaARichiesta.aRichiesta.filter((pezzo) => pezzo.includes(DEL_FILTRO)).map((pezzo) => pezzo.includes('zr-table-wrap'))).toStrictEqual([false]);
    });
});

describe('i dati di esempio del design system e i formattatori dei numeri non stanno nell\'ingresso dell\'app che prende solo la cornice (sprint 50 · T1.1, T1.2)', () => {
    it('il modulo dei componenti ha dei dati di esempio, e ognuno ha dei testi suoi', () => {
        expect(DATI_DI_ESEMPIO.map(([nome]) => nome)).toContain('SAMPLE_CONTACTS');
        expect(DATI_DI_ESEMPIO.filter(([, testi]) => testi.length === 0)).toEqual([]);
    });

    it.each(DATI_DI_ESEMPIO)('di %s non c\'è niente; nell\'app dall\'ingresso di sempre sì', (_nome, testi) => {
        expect(testi.filter((testo) => soloCornice.js.includes(testo))).toEqual([]);
        expect(testi.some((testo) => diSempre.js.includes(testo))).toBe(true);
    });

    it('nell\'app che prende CrmContacts per nome i contatti finti ci sono: il segno li lascia dove servono', () => {
        expect(conIDatiDiEsempio.js).toContain(DEI_CONTATTI_FINTI);
    });

    it('i formattatori dei numeri non ci sono; nell\'app dall\'ingresso di sempre, e in quella che prende DealCard per nome, sì', () => {
        expect(soloCornice.js).not.toContain(DEI_FORMATTATORI);
        expect(diSempre.js).toContain(DEI_FORMATTATORI);
        expect(conIDatiDiEsempio.js).toContain(DEI_FORMATTATORI);
    });
});

describe('le frasi delle notifiche non stanno nel JS d\'ingresso: sono file a richiesta, uno per lingua (sprint 30 · T1.1, T1.2, T1.8)', () => {
    const app = [
        ['solo la cornice, dall\'ingresso per le app', () => soloCornice],
        ['la cornice e due componenti per nome', () => perNome],
        ['la stessa cornice, dall\'ingresso di sempre', () => diSempre],
    ] as const;

    it.each(app)('«%s»: nel JS d\'ingresso nessuna frase, di nessuna lingua', (_nome, costruita) => {
        expect(Object.values(FRASI).filter((frase) => costruita().js.includes(frase))).toStrictEqual([]);
    });

    // Un file di dati, non un modulo: la cornice lo chiede con `fetch`, e «Riprova» lo può richiedere (in Chrome un `import()`
    // fallito resta fallito finché la pagina non si ricarica: UAT dello sprint 30). Il nome porta l'impronta del contenuto: una
    // build nuova con frasi nuove ha un altro nome, e la cache di un browser non dà mai le frasi di prima.
    it.each(app)('«%s»: i file delle frasi sono tre `.json`, uno per lingua, con l\'impronta della build nel nome', (_nome, costruita) => {
        expect(costruita().fileDelleFrasi.map((nome) => nome.replace(/-[\w-]{8,}\.json$/, '-<impronta>.json'))).toStrictEqual(['assets/en-<impronta>.json', 'assets/es-<impronta>.json', 'assets/it-<impronta>.json']);
    });

    it.each(app)('«%s»: tre file a richiesta con le frasi, ognuno di una lingua sola; gli altri dieci sono pezzi di codice, senza frasi: la campanella, la ricerca, i rimedi di tastiera, gli avvisi della cornice ridotta (dalla v3.7.0), i rimedi della sola tastiera (dalla v3.8.0), il tema del workspace (dalla v5.35.0), il campo «Chiedi» (dalla v5.143.0), gli assistenti (dalla v5.57.0) il suggerimento del nome del modulo (voce 6103) e il filtro della DataTable (voce 0698); il trascinamento col dito (dalla v4.35.2) è uscito nella v5.14.0, lo fa il design system', (_nome, costruita) => {
        const conIlFiltro = costruita() !== soloCornice; // il filtro della DataTable, a richiesta (voce 0698): solo dove c'è la tabella
        const lingueDeiPezzi = costruita().aRichiesta.map((pezzo) => Object.entries(FRASI).flatMap(([lingua, frase]) => (pezzo.includes(frase) ? [lingua] : [])));

        expect(lingueDeiPezzi.sort()).toStrictEqual([...Array.from({ length: conIlFiltro ? 10 : 9 }, () => []), ['en'], ['es'], ['it']]);
        expect(costruita().pezzi).toHaveLength(conIlFiltro ? 10 : 9);
    });

    // Sprint 33 · T1.2 (voce #1915). Che il pezzo si chieda all'apertura della campanella, e non al montaggio, lo provano i casi
    // della cornice (`cornice.test.tsx`).
    it.each(app)('«%s»: ciò che compone la riga di una notifica non sta nel JS d\'ingresso ma in un pezzo a richiesta solo, che non è quello dei rimedi (sprint 33 · T1.2)', (_nome, costruita) => {
        expect(volte(costruita().js, DELLA_CAMPANELLA)).toBe(0);
        expect(costruita().pezzi.map((pezzo) => [pezzo.includes(DELLA_CAMPANELLA), pezzo.includes(DEI_RIMEDI)]).sort()).toStrictEqual([...Array.from({ length: costruita() === soloCornice ? 7 : 8 }, () => [false, false]), [false, true], [true, false]]);
    });

    // Sprint 42 · T2.1 (voce #2054). Che il pezzo si chieda al primo fuoco nel campo, o alla prima parola, e non al montaggio, lo
    // provano i casi della cornice (`ricerca-a-richiesta.test.tsx`).
    it.each(app)('«%s»: la richiesta della ricerca non sta nel JS d\'ingresso ma in un pezzo a richiesta solo, che non è quello della campanella né quello dei rimedi (sprint 42 · T2.1)', (_nome, costruita) => {
        expect(volte(costruita().js, DELLA_RICERCA)).toBe(0);
        expect(costruita().pezzi.filter((pezzo) => pezzo.includes(DELLA_RICERCA)).map((pezzo) => [pezzo.includes(DELLA_CAMPANELLA), pezzo.includes(DEI_RIMEDI)])).toStrictEqual([[false, false]]);
    });

    // Sprint 39 · T4 (voci #1972 e #1973). Dopo un pezzo non arrivato «Riprova» lo importa col nome che la build ha scritto nel
    // JS d'ingresso, dentro `import(` e fra virgolette (`pezzoARichiesta`, in `lingue.ts`). Una build che lo scrivesse in un
    // altro modo lascerebbe a «Riprova» l'`import()` di prima, che in Chromium non fa partire niente.
    it.each(app)('«%s»: nel JS d\'ingresso il nome del pezzo della campanella sta fra virgolette dentro `import(`, dove «Riprova» lo legge, e così quello della ricerca (sprint 39 · T4.2; sprint 42 · T2.1)', (_nome, costruita) => {
        const nomi = [...costruita().js.matchAll(/import\(([\x22\x27\x60])(.+?)\1/g)].map(([, , nome = '']) => nome.replace(/-[\w-]{8,}\.js$/, '-<impronta>.js'));

        expect(nomi.sort()).toStrictEqual(['./assistenti-<impronta>.js', './avvisi-<impronta>.js', './campanella-<impronta>.js', './chiedi-<impronta>.js', ...(costruita() === soloCornice ? [] : ['./filtroARichiesta-<impronta>.js']), './ricerca-<impronta>.js', './rimedi-<impronta>.js', './tema-<impronta>.js']);
    });

    // Il pezzo importa il JS d'ingresso col nome del file, senza code: se un frontend serve l'ingresso con una coda sua
    // (`app.js?v=3`), per il browser quello che il pezzo chiede è un altro indirizzo (README, «Le notifiche»).
    it.each(app)('«%s»: il pezzo della campanella importa il JS d\'ingresso col suo nome di file, senza una coda (sprint 39 · T4.5)', (_nome, costruita) => {
        const [campanella = ''] = costruita().pezzi.filter((pezzo) => pezzo.includes(DELLA_CAMPANELLA));

        const importati = [...campanella.matchAll(/from\s*([\x22\x27\x60])(.+?)\1/g)].map(([, , nome]) => nome);

        expect(importati).toHaveLength(1);
        expect(importati[0]).toMatch(/^\.\/[\w-]+\.js$/);
    });

    // Sprint 33 · T2.4 (voce #1890): il taglio del nome di chi ha fatto (`Intl.Segmenter`) sta nel pezzo della campanella.
    // Dal lotto 0629 (voce #5203, richiesta 546) l'ingresso ha un `Intl.Segmenter` suo, una volta: il primo grafema della sigla
    // della barra a icone (`grafema` di `interni/SIDE_DLG.js`). Il taglio del nome resta nel pezzo della campanella, col suo.
    it.each(app)('«%s»: il taglio del nome di chi ha fatto non sta nel JS d\'ingresso ma nel pezzo della campanella; l\'ingresso ha solo il Segmenter della sigla (sprint 33 · T2.4; voce 5203)', (_nome, costruita) => {
        expect(volte(costruita().js, 'Segmenter')).toBe(1);
        expect(volte(costruita().js, 'new Intl.Segmenter().segment(')).toBe(1);
        expect(costruita().pezzi.map((pezzo) => [pezzo.includes(DELLA_CAMPANELLA), pezzo.includes('Segmenter')]).sort()).toStrictEqual([...Array.from({ length: costruita() === soloCornice ? 8 : 9 }, () => [false, false]), [true, true]]);
    });

    // Sprint 74 · T1.6 (voce 2548): il giorno e l'ora di una notifica (`weekday` è un'opzione che solo quel formattatore usa) li
    // scrive il pezzo della campanella, non il JS d'ingresso. Dal lotto del 05/11 anche il Calendar del design system usa `weekday`:
    // nell'ingresso di sempre, che porta tutti i componenti, ci sono le sue volte e nessuna in più.
    it.each(app)('«%s»: la data delle notifiche non sta nel JS d\'ingresso ma nel pezzo della campanella (sprint 74 · T1.6)', (_nome, costruita) => {
        const tutti = costruita === app[2][1];
        const delCalendar = tutti ? volte(generato, 'weekday') : 0;

        expect(delCalendar > 0).toBe(tutti);
        expect(volte(costruita().js, 'weekday')).toBe(delCalendar);
        expect(costruita().pezzi.filter((pezzo) => pezzo.includes(DELLA_CAMPANELLA)).map((pezzo) => volte(pezzo, 'weekday'))).toStrictEqual([1]);
    });

    it.each(app)('«%s»: i rimedi provvisori di tastiera stanno in un pezzo a richiesta solo, non nel JS d\'ingresso (sprint 30 · T3)', (_nome, costruita) => {
        expect(costruita().js).not.toContain(DEI_RIMEDI);
        expect(costruita().aRichiesta.filter((pezzo) => pezzo.includes(DEI_RIMEDI))).toHaveLength(1);
    });

    // Dalla v3.8.0 (zr-pm, 26/10/2026): i rimedi che servono solo a chi preme un tasto stanno in un pezzo loro, che il pezzo dei
    // rimedi chiede al primo tasto. Che il primo tasto non si perda lo provano i casi di `tastiera.test.ts`.
    it.each(app)('«%s»: i rimedi della sola tastiera stanno in un pezzo a richiesta solo, che non è quello dei rimedi: lo chiede quello dei rimedi, non il JS d\'ingresso (v3.8.0)', (_nome, costruita) => {
        expect(costruita().js).not.toContain(DELLA_TASTIERA);
        expect(costruita().pezzi.filter((pezzo) => pezzo.includes(DELLA_TASTIERA)).map((pezzo) => pezzo.includes(DEI_RIMEDI))).toStrictEqual([false]);
        expect(costruita().pezzi.filter((pezzo) => /import\([\x22\x27\x60]\.\/tastiera-/.test(pezzo)).map((pezzo) => pezzo.includes(DEI_RIMEDI))).toStrictEqual([true]);
    });

    it('in un frontend che alza `build.assetsInlineLimit` i file delle frasi restano file: come `data:` nel JS la CSP di tutti (`connect-src \'self\'`) fermerebbe la richiesta (sprint 30 · T1)', () => {
        expect(conIlLimiteAlto.fileDelleFrasi).toHaveLength(3);
        expect(conIlLimiteAlto.js).not.toContain('data:application/json');
    });

    // Sprint 42 · T3 (voce #2054, T2.5): con la ricerca in un pezzo a richiesta il tetto era sceso a 18.229 byte. Sprint 50 ·
    // T5.4 (voce #2056): coi dati di esempio e i formattatori fuori dall'ingresso è ciò che l'ingresso pesa a fine sprint.
    // Sprint 74 · T2.7 (voce 2549): +80 per le fonti di Bookings nell'invito (i due nomi da elenco nelle tre lingue e `fonti`
    // della voce), con le loro risorse e i loro testi nel pezzo della ricerca: l'eccezione di zr-pm, la misura vera.
    it('l\'app che prende solo la cornice pesa all\'ingresso, con gzip, al più 25.339 byte: il tetto del lotto 0712 (+135, la misura più 20: le richieste 694, 695 e 696), e prima quello della voce 5646 (+40, la misura più 20: la registrazione del service worker comune), e prima quello della voce 6103 (+41, la misura più 20: il lotto 0687, il suggerimento del nome del modulo), e prima quello della voce 6014 (+36, la misura più 20: Business nel registro, Plus, e `ospiti` della voce 6020), e prima quello della voce 5973 (+78, la misura più 20: il lotto 0685, richieste 655 e 658, e `zr_rows` tolto all\'uscita), e prima quello della voce 5875 (+69, la misura più 20: il lotto 0676, richiesta 645), e prima quello della voce 5840 (+90, la misura più 20: il lotto 0675, richiesta 642), e prima quello della voce 5588 (+55, la misura più 20: l\'icona di AI Board), e prima quello della voce 5584 (+25, la misura più 20: AI Board Plus nel registro), e prima quello della v5.150.0 (+294, la misura più 20: il lotto 0635, voce 5323), e prima quello della v5.149.0 (+113, la misura più 20: il lotto 0634, voci 5306, 5313 e 5315), e prima quello della v5.148.0 (-143, la misura più 20: il lotto 0633, voce 5218), e prima quello della v5.147.0 (+62, la misura più 20: «Impostazioni del workspace» nel selettore, voce 5285), e prima quello della v5.143.0 (+172, la misura più 20: il lotto 0630 e il campo «Chiedi», voce 5205), e prima quello della v5.141.0 (+483, la misura più 20: il lotto 0629, voce 5203, Decisione 43203), e prima quello della v5.140.0 (+271, la misura più 20: il lotto 0628, voce 5202, richieste 540-543), e prima quello della v5.138.0 (+256, la misura più 20: il lotto 0626, voce 5201, richieste 533-537), e prima quello della v5.127.0 (+216, la misura più 20: il lotto 0616, voci 5247 e 5232, richieste 510-515), e prima quello della v5.124.0 (+84, la misura più 20: la riga d\'aiuto del Menu e i controlli del mockup unico del lotto 0614, voce 5199), e prima quello della v5.98.0 (+288, la misura più 20: il percorso «‹ genitore» sotto i 720 px del lotto 0594, voce 5085), e prima quello della v5.86.0 (+27, la misura più 20: la cornice ridotta che si completa con un dopo dato dalla cache, voce 5038), e prima quello della v5.75.0 (+43, la misura più 20: il percorso su una riga, voce 4963, richiesta 449), e prima quello della v5.68.0 (+70, la misura più 20: la vetrina di un modulo spento, voce 4865, richiesta 437), e prima quello della v5.57.0 (+264, la misura più 20: la sezione «Assistenti» della barra, voce 4797), e prima quello della v5.53.0 (+26, la misura più 20: la barra del modulo Home, voce 4832), e prima quello della v5.50.0 (+258, la misura più 20: il lotto 0560 del design system, il Menu con gruppi, intestazioni, note e meta, voce 4799, richiesta 420), e prima quello della v5.48.0 (+78, la misura più 20: il lotto 0558 del design system, il selettore del workspace in fondo alla barra laterale, voce 4796, richiesta 422), e prima quello della v5.47.0 (+61, la misura più 20: il lotto 0557 del design system, il menu Moduli su una riga a 208 px, voci 4612 e 4790, richieste 418 e 419), e prima quello della v5.46.0 (+238, la misura più 20: il lotto 0556 del design system, l\'aderenza di Project, voce 4782, richieste 414-417, sì di zr-pm-70 del 06/12), e prima quello della v5.41.0 (+351, la misura più 20: la DataTable nella lingua della pagina, LabelsProvider del design system, voce 4735, Decisione 33885 di zr-pm-70 del 05/12), e prima quello della v5.35.0 (+72, la misura più 20: la riga che chiede il pezzo del tema del workspace, voce 4701), e prima quello della v5.32.0 (+84, la misura più 20: Project nel registro dei moduli, voce 4579, Decisione 31004, e i lotti 0546 e 0547 del design system, voci 4563 e 4560), e prima quello della v5.31.0 (+196, la misura più 20: il lotto 0545 del design system, la richiesta 287 +169 e la 257 +31, voce 4384, sì di zr-pm-a0 del 25/11), e prima quello della v5.30.0 (+32, la misura più 20: la sessione scaduta che ricarica la pagina, voce 4475, sì di zr-pm-a0 del 27/11), e prima quello della v5.12.0 (+158, la misura più 20: il lotto 0534 del design system e le fonti della ricerca nel pannello senza risultati, voce 4112, richiesta 295), e prima quello della v5.8.0 (+900, la misura più 20: le azioni del modulo nel cassetto a 320 px del lotto 0530, voce 4095, sì di zr-pm-a0 del 21/11), e prima quello della v5.6.0 (−116, la misura più 20: la sezione degli assistenti della voce 4088 entra e l\'ora delle notifiche va nel pezzo della campanella, zr-pm-a0 del 21/11), e prima quello della v4.35.0 (+109, la misura più 20, il link alla privacy per la verifica Google della voce 3753: Decisione di zr-pm-cc del 13/11), e prima quello della v4.34.0 (+121, la misura più 20, il codice che carica il CSS del pezzo degli avvisi, con gli stili della fascia di assistenza della voce 3723 fuori dal CSS di ogni pagina: sì di zr-pm-74 del 14/11), e prima quello della v4.32.0 (+28, la misura più 20, il menu dell\'ospite della voce 3686: sì di zr-pm-97 del 13/11), e prima quello della v4.31.0 (+92, la misura più 20, il solo file della lingua della voce 3530 e il lotto 0527 del design system: sì di zr-pm-07 del 10/11), e prima quello della v4.30.0 (−73, la misura più 20, un modulo per componente della voce 3511), e prima quello della v4.26.0 (+238, la misura più 20, i lotti 0522 e 0523 del design system coi rimedi delle righe 4 e 136 tolti dal pezzo dei rimedi: sì di zr-pm-07 del 07/11), e prima quello della v4.25.0 (+40, la misura più 20, «Il mio spazio» della voce 3417: Decisione 22468), e prima quello della v4.22.0 (+112, la misura più 20, l\'assistenza della voce 2909: Decisione 22312), e prima quello della v4.20.0 (+146, i lotti 0520 e 0521 del design system con le due chiamate che segnano lette nel pezzo della campanella: Decisione 22247), e prima quello della v4.18.0 (+547, la misura più 20, il lotto 0518 del design system coi rimedi delle righe 5, 46 e 56 tolti: Decisione 22074), e prima quello della v4.17.0 (+420, la misura più 20, il lotto 0517 del design system coi rimedi delle righe 6, 13, 14, 27, 29, 30 e 98 tolti: sì di zr-pm del 06/11, Decisione 22019), e prima quello della v4.11.0 (+247, la misura più 20, il design system 1793914149-8632 con «Il mio spazio» nell\'AppShell: sì di zr-pm del 05/11), e prima quello della v4.10.0 (+411, la misura più 20, i lotti 0515 e 0516 del design system: sì di zr-pm del 05/11), e prima quello della v4.9.0 (+55, la misura più 20, il lotto 0514 del design system: sì di zr-pm del 05/11), e prima quello della v4.8.1 (−110, la misura più 20, l\'Alert nel pezzo degli avvisi: voce 3055, Decisione 21220), e prima quello della v4.8.0 (+378, la misura più 20, il lotto 0513 del design system: sì di zr-pm del 05/11), e prima quello della v4.7.0 (+308, la misura più 20, il lotto 0512 del design system: Decisione 21046), e prima quello della v4.4.0 (−693, la misura più 20, inglese e spagnolo fuori dall\'ingresso: Decisione 20618), e prima quello della v4.2.0 (+360, la misura più 20, il design system nuovo e la foto nella cornice: Decisione 20570), e prima quello della v3.9.0 (−123, la misura più 20, i testi dei codici della ricerca nel pezzo della ricerca: Decisione 18762), e prima quello della v3.8.1 (+40, la misura più 20, il pezzo degli avvisi che si richiede: R5 della revisione 381), e prima quello della v3.7.0 (−404, la misura più 20, coi testi dei due avvisi della cornice ridotta in un pezzo a richiesta: zr-pm, 26/10), e prima quello della v3.6.0 (+80, le fonti di Bookings nell\'invito della ricerca: voce 2549 T2.7; +75, il caricamento della ricerca dal tasto, l\'ora corta e il nome del «+»: voci 2062, 2718 e 2719, Decisione 18231; +25, il colore scelto del workspace: voce 2730; +25, la parola incollata uguale: voce 2062, N1, l\'ultimo rialzo senza contropartita), e prima quella della v3.2.3 (+17 sul tetto della v3.0.0, il modulo spento che non si mostra a chi non può attivarlo: Decisioni 16812 e 16828), e prima quella della v3.0.0, con le righe delle destinazioni delle notifiche nel pezzo della campanella (Decisione 16181), dopo la misura a fine sprint 50 più le eccezioni di zr-pm del 21/10 (+49), del 22/10 (+25), del 23/10 (+18, il nome del contenuto e il suo cambio di lingua: voce 2394) e del 24/10 (+16, la destinazione del credito sotto zero: Decisione 16110), con i dati di esempio e i formattatori dei numeri fuori dall\'ingresso e le correzioni dello sprint dentro, più l\'impronta di zr-auth, quella della cornice che chiede (sprint 42 · T2.5; sprint 50 · T5.4; sprint 60 · T1.3; sprint 61 · T1; sprint 70 · T1.1; voce 2544 T1.4)', () => {
        expect(gzip(soloCornice.js)).toBeLessThanOrEqual(TETTO_DELL_INGRESSO);
        expect(TETTO_DELL_INGRESSO).toBe(25_339);
    });

    // Sprint 106 · T4.1 (voce 3015): i file delle lingue a richiesta hanno un tetto ciascuno, la misura più 20.
    it('inglese e spagnolo, i file delle lingue a richiesta, pesano con gzip al più 2.263 e 2.513 byte, la misura del lotto 0714 più 20, coi versi dell\'ordine per tipo (richiesta 657), e prima 2.203 e 2.427: l\'inglese la misura del lotto 0703 più 20, coi testi del TreeTable che ordina e filtra (richiesta 651), e prima 2.182 e 2.427, la misura della voce 0697 più 20, coi testi del filtro per colonna della DataTable (richieste 672 e 675), e prima 1.700 e 1.895, la misura della voce 5973 più 20, coi testi della DataTable col Pager (richiesta 655), e prima 1.614 e 1.811, la misura della v5.148.0 più 20, e prima 1.627 e 1.828, la misura della v5.98.0 più 20, col nome del percorso «‹ genitore» della voce 5085, e prima 1.604 e 1.803, la misura della v5.56.0 più 20, coi testi del TreeTable della voce 4614, e prima 1.307 e 1.465, la misura della v5.54.0 più 20, col nome dell\'unica colonna visibile della voce 4816, e prima 1.278 e 1.436, la misura della v5.49.0 più 20, coi testi del selettore «Colonne» della voce 4800, e prima 1.213 e 1.364, la misura della v5.41.0 più 20, coi testi della DataTable della voce 4735, e prima 998 e 1.127, la misura della v5.32.0 più 20, col nome di Project della voce 4579, e prima 977 e 1.103, la misura della v4.35.0 più 20, con l\'informativa privacy della voce 3753, e prima 938 e 1.059, la misura della v4.31.0 più 20, e prima 948 e 1.071, la misura della v4.4.0 più 20 (sprint 106 · T4.1; lotto 0527)', () => {
        const pesi = Object.fromEntries(Object.entries(soloCornice.lingue).map(([nome, testo]) => [nome.replace(/^assets\/|-[\w-]{8,}\.json$/g, ''), gzip(testo)]));

        expect(Object.keys(pesi).sort()).toStrictEqual(['en', 'es']);
        expect(pesi.en).toBeLessThanOrEqual(TETTI_DELLE_LINGUE.en);
        expect(pesi.es).toBeLessThanOrEqual(TETTI_DELLE_LINGUE.es);
        expect(TETTI_DELLE_LINGUE).toStrictEqual({ en: 2_263, es: 2_513 });
    });

    // Sprint 70 · T1.1 (voce #2429): le righe delle destinazioni stanno solo nel pezzo della campanella, che le legge quando un
    // clic apre una notifica. Nessun ingresso le porta: con `app` che esportava ancora `destinazioneDellaNotifica` l'ingresso
    // pesava 17.955 byte.
    it('le righe delle destinazioni delle notifiche non stanno nel JS d\'ingresso, né in quello dei due ingressi: stanno nel pezzo della campanella, una volta (sprint 70 · T1.1)', () => {
        const [campanella = ''] = soloCornice.pezzi.filter((pezzo) => pezzo.includes(DELLA_CAMPANELLA));

        expect([soloCornice.js, ingressoPerLeApp.js, ingressoDiSempre.js].map((js) => volte(js, DELLE_DESTINAZIONI))).toStrictEqual([0, 0, 0]);
        expect(volte(campanella, DELLE_DESTINAZIONI)).toBe(1);
    });

    // Sprint 50 · T6 (review, R9). Il tetto è la misura con una tolleranza scelta di 99 byte, non più: un ingresso che scende
    // di 100 byte o più vuole il tetto riscritto (zr-pm: «niente oltre»). Fino alla `v4.29.0` i segni «puri» del generatore toglievano
    // dall'ingresso almeno 500 byte (T1.4: 515 alla misura di T1): il modulo dei componenti era uno solo. Dalla `v4.30.0` (voce 3511)
    // ogni componente ha un modulo suo, e una build che legge `sideEffects` del pacchetto non prende quello di CrmContacts dove
    // nessuno lo usa: la stessa app, costruita coi moduli senza i segni, è uguale. Per una build che `sideEffects` non lo legge
    // (qui un plugin che dà effetti a ogni modulo dei componenti) i segni tolgono ancora almeno 500 byte (532 misurati).
    it('il tetto sta a meno di 100 byte da ciò che l\'ingresso pesa, e senza i segni «puri» dei moduli dei componenti l\'ingresso non ha i contatti finti e pesa lo stesso; da una build che non legge `sideEffects` i segni tolgono contatti, formattatori e almeno 500 byte (sprint 50 · T1.4, T5.4; voce 3511)', () => {
        expect(TETTO_DELL_INGRESSO - gzip(soloCornice.js)).toBeLessThan(100);
        expect(volte(coiDatiDentro.js, DEI_CONTATTI_FINTI)).toBe(0);
        expect(gzip(coiDatiDentro.js)).toBe(gzip(soloCornice.js));
        expect([coiSegniSenzaSideEffects, senzaSegniSenzaSideEffects].map((costruita) => [volte(costruita.js, DEI_CONTATTI_FINTI), volte(costruita.js, DEI_FORMATTATORI) > 0])).toStrictEqual([[0, false], [1, true]]);
        expect(gzip(senzaSegniSenzaSideEffects.js) - gzip(coiSegniSenzaSideEffects.js)).toBeGreaterThanOrEqual(500);
    });

    it.each(['README.md', 'CLAUDE.md'])('%s dice il tetto di 25.339 byte, e il 17.478 della v3.0.0 solo dove il README dice come passare alla v3; non più quelli di 25.204 byte, di 25.164 byte, di 25.123 byte, di 25.087 byte, di 25.009 byte, di 24.940 byte, di 24.850 byte, di 24.795 byte, di 24.770 byte, di 24.476 byte, di 24.363 byte, di 24.506 byte, di 24.444 byte, di 24.272 byte, di 23.789 byte, di 23.518 byte, di 23.262 byte, di 23.046 byte, di 22.962 byte, di 22.674 byte, di 22.647 byte, di 22.604 byte, di 22.534 byte, di 22.270 byte, di 22.244 byte, di 21.986 byte, di 21.908 byte, di 21.847 byte, di 21.609 byte, di 21.258 byte, di 21.186 byte, di 21.102 byte, di 20.906 byte, di 20.874 byte, di 20.716 byte, di 19.816 byte, di 19.932 byte, di 19.840 byte, di 19.828 byte, di 19.719 byte, di 19.691 byte, di 19.591 byte, di 19.599 byte, di 19.672 byte, di 19.434 byte, di 19.394 byte, di 19.282 byte, di 19.136 byte, di 18.589 byte, di 18.169 byte, di 17.922 byte, di 17.511 byte, di 17.456 byte, di 17.566 byte, di 17.188 byte, di 16.880 byte, di 17.573 byte, di 17.213 byte, di 17.336 byte, di 17.675, di 17.650, di 17.575, di 17.495, di 17.934, di 17.918, di 17.911, di 17.900, di 17.875, di 17.826, di 17.819, di 17.789, di 18.229, di 18.554, di 18.486, di 18.449 e di 18.432 e nemmeno quello coi 32 byte in più (sprint 33 · T1.3; sprint 36 · T2.6, T3.5; sprint 37 · T4.5; sprint 42 · T2.5; sprint 50 · T5.4; sprint 61 · T1; v2.25.3; sprint 70 · T1.1; voce 2544 T1.4; voce 2549 T2.7; voce 2062 T4.4; voce 2730; sprint 106 · T4.1; voce 3055)', (file) => {
        const testo = readFileSync(delRepo(file), 'utf8');

        // «32 byte» da soli, non dentro un altro numero.
        expect(volte(testo, '17.478')).toBe(file === 'README.md' ? 1 : 0);
        expect([volte(testo, '25.339 byte') > 0, volte(testo, '25.204 byte'), volte(testo, '25.164 byte'), volte(testo, '25.123 byte'), volte(testo, '25.087 byte'), volte(testo, '25.009 byte'), volte(testo, '24.940 byte'), volte(testo, '24.850 byte'), volte(testo, '24.795 byte'), volte(testo, '24.770 byte'), volte(testo, '24.476 byte'), volte(testo, '24.363 byte'), volte(testo, '24.506 byte'), volte(testo, '24.444 byte'), volte(testo, '24.272 byte'), volte(testo, '23.789 byte'), volte(testo, '23.518 byte'), volte(testo, '23.262 byte'), volte(testo, '23.046 byte'), volte(testo, '22.962 byte'), volte(testo, '22.674 byte'), volte(testo, '22.647 byte'), volte(testo, '22.604 byte'), volte(testo, '22.534 byte'), volte(testo, '22.270 byte'), volte(testo, '22.244 byte'), volte(testo, '21.986 byte'), volte(testo, '21.908 byte'), volte(testo, '21.847 byte'), volte(testo, '21.609 byte'), volte(testo, '21.258 byte'), volte(testo, '21.186 byte'), volte(testo, '21.102 byte'), volte(testo, '20.906 byte'), volte(testo, '20.874 byte'), volte(testo, '20.716 byte'), volte(testo, '19.816 byte'), volte(testo, '19.932 byte'), volte(testo, '19.840 byte'), volte(testo, '19.828 byte'), volte(testo, '19.719 byte'), volte(testo, '19.691 byte'), volte(testo, '19.591 byte'), volte(testo, '19.599 byte'), volte(testo, '19.672 byte'), volte(testo, '19.434 byte'), volte(testo, '19.394 byte'), volte(testo, '19.282 byte'), volte(testo, '19.136 byte'), volte(testo, '18.589 byte'), volte(testo, '18.169 byte'), volte(testo, '17.922 byte'), volte(testo, '17.511 byte'), volte(testo, '17.456 byte'), volte(testo, '17.566 byte'), volte(testo, '17.188 byte'), volte(testo, '16.880 byte'), volte(testo, '17.573 byte'), volte(testo, '17.213 byte'), volte(testo, '17.336 byte'), volte(testo, '17.675'), volte(testo, '17.650'), volte(testo, '17.575'), volte(testo, '17.495'), volte(testo, '17.490'), volte(testo, '17.934'), volte(testo, '17.918'), volte(testo, '17.911'), volte(testo, '17.900'), volte(testo, '17.875'), volte(testo, '17.826'), volte(testo, '17.819'), volte(testo, '17.789'), volte(testo, '18.229'), volte(testo, '18.554'), volte(testo, '18.486'), volte(testo, '18.449'), volte(testo, '18.432'), volte(testo, '18.464'), [...testo.matchAll(/(?<![\d.])32 byte/g)].length]).toStrictEqual([true, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    });

    // Sprint 74 · T2.7 (voce 2549): +532 per le risorse di Bookings, i loro testi nelle tre lingue e la data della prenotazione,
    // tutti nel pezzo e non nel JS d'ingresso.
    it('il pezzo della ricerca pesa, con gzip, al più 1.797 byte: la misura della v4.18.0, con la zona del numero dell\'AppShell, più 20; prima 1.867 byte: la misura della v3.10.0, con la zona che dice quanti risultati, più 20; prima quella della v3.9.0, coi testi dei codici dei risultati, più 20, e prima quella della v3.6.0, con le prenotazioni e i calendari di Bookings, e le impronte della v3.8.0 più 20 (sprint 42 · T2.5; voce 2549 T2.7; Decisione 18762; voce 2801)', () => {
        const [ricerca = ''] = soloCornice.pezzi.filter((pezzo) => pezzo.includes(DELLA_RICERCA));

        expect(ricerca).not.toBe('');
        // Sprint 74, dopo il merge della v3.5.0 (26/10): 1.536 → 1.538, le impronte nuove dei nomi dei pezzi; il codice è lo stesso.
        // v3.8.0 (zr-pm, 26/10/2026): 1.541 col pezzo della tastiera, ancora solo le impronte nuove dei nomi dei pezzi; il tetto è la
        // misura più 20. v3.9.0 (Decisione 18762 di zr-pm): 1.688 coi testi dei codici dei risultati, che erano nel JS d'ingresso
        // (−130 lì, +148 qui): l'ingresso si carica sempre, la ricerca solo quando serve. v3.10.0 (zr-pm-07, opzione A per T7,
        // voce 2801): 1.847 misurati con la zona che dice quanti risultati e i suoi testi, più 20. v4.18.0 (Decisione 22074): la zona è
        // dell'`AppShell` (richiesta 134), qui restano il suo testo e la parola che nel campo non c'è più, che non parte (voce 2062): 1.777 misurati, più 20.
        expect(gzip(ricerca)).toBeLessThanOrEqual(1_797);
    });

    // v3.9.0 (Decisione 18762): i testi dei codici della seconda riga di un risultato, in tutte e tre le lingue, stanno nel pezzo
    // della ricerca, e nel JS d'ingresso non c'è nessuno: rimessi nelle lingue della cornice, l'ingresso li porterebbe tutti.
    it('i testi dei codici dei risultati della ricerca non stanno nel JS d\'ingresso, in nessuna lingua: stanno nel pezzo della ricerca (v3.9.0)', () => {
        const [ricerca = ''] = soloCornice.pezzi.filter((pezzo) => pezzo.includes(DELLA_RICERCA));
        const testi = ['Amministratore', 'Administrador', 'Ganada', 'Perdida', 'Vinta'];

        expect(testi.map((testo) => volte(soloCornice.js, testo))).toStrictEqual([0, 0, 0, 0, 0]);
        expect(testi.map((testo) => volte(ricerca, testo) > 0)).toStrictEqual([true, true, true, true, true]);
    });

    // v3.7.0 (zr-pm, 26/10/2026): i testi dei due avvisi della cornice ridotta stanno in un pezzo a richiesta, con le tre lingue,
    // e non nel JS d'ingresso. Il pezzo ha un tetto suo: la misura più 20. Dalla v4.8.1 (voce 3055 · T1.2) porta anche l'Alert: 1.088 misurati. Dalla v4.22.0
    // (#2909, Decisione 22312) anche la fascia di assistenza coi suoi testi in tre lingue: 1.534 misurati. Dalla v4.25.0 (#3417,
    // Decisione 22468) anche «Il mio spazio», coi suoi testi in tre lingue e il clic: 1.756 misurati. Dalla v4.30.0 (3511), coi
    // moduli per componente, l'Alert non porta più le righe del bundle che non usa: 1.710 misurati. Dalla v4.34.1 (revisione della
    // v4.34.0, R2; sì di zr-pm-74 15/11) il pezzo richiede una volta il foglio di stile che non è arrivato: 1.839 misurati.
    it('i testi dei due avvisi della cornice ridotta non stanno nel JS d\'ingresso, in nessuna lingua: stanno nel pezzo degli avvisi, che non è un altro pezzo, e pesa con gzip al più 2.008 byte, con l\'Alert, la fascia di assistenza e «Il mio spazio» (v3.7.0: 778; v4.8.1: 1.108; v4.22.0: 1.554; v4.25.0: 1.776; v4.30.0: 1.730; v4.34.1: 1.859; v5.171.1, voce 5481: l\'altezza della barra, la misura più 20)', () => {
        const titoli = [avvisiItaliani.downTitle, avvisiSpagnoli.downTitle, avvisiInglesi.downTitle, avvisiItaliani.acceptanceText];
        const [avvisi = '', ...altri] = soloCornice.pezzi.filter((pezzo) => pezzo.includes(DEGLI_AVVISI));

        expect([soloCornice.js, perNome.js, diSempre.js].map((js) => titoli.filter((titolo) => js.includes(titolo)))).toStrictEqual([[], [], []]);
        expect([altri, titoli.filter((titolo) => !avvisi.includes(titolo))]).toStrictEqual([[], []]);
        expect([DELLA_CAMPANELLA, DELLA_RICERCA, DEI_RIMEDI].filter((segno) => avvisi.includes(segno))).toStrictEqual([]);
        expect(gzip(avvisi)).toBeLessThanOrEqual(2_008);
    });

    // Sprint 115 · T3.4 (voce #2909): i testi della fascia di assistenza stanno nel pezzo degli avvisi, in tre lingue, e non nel
    // JS d'ingresso: lì c'è solo la condizione che chiede il pezzo e mette la fascia.
    it('i testi della fascia di assistenza non stanno nel JS d\'ingresso, in nessuna lingua: stanno nel pezzo degli avvisi (sprint 115 · T3.4)', () => {
        const testi = [avvisiItaliani, avvisiSpagnoli, avvisiInglesi].flatMap((file) => [file.assistTitle, file.assistReadOnly, file.assistEnd]);
        const [avvisi = ''] = soloCornice.pezzi.filter((pezzo) => pezzo.includes(DEGLI_AVVISI));

        expect([soloCornice.js, perNome.js, diSempre.js].map((js) => testi.filter((testo) => js.includes(testo)))).toStrictEqual([[], [], []]);
        expect(testi.filter((testo) => !avvisi.includes(testo))).toStrictEqual([]);
    });

    // Sprint 118 · T2.1 (voce #3417, Decisione 22468): i testi di «Il mio spazio» stanno nel pezzo degli avvisi, in tre lingue. Nel JS
    // d'ingresso non c'è nessuno di quelli spagnoli e inglesi; gli italiani ci sono, ma sono i testi di default dell'`AppShell`
    // (nel bundle del design system), non quelli della cornice: ci sono una volta sola, come senza la voce.
    it('i testi di «Il mio spazio» non stanno nel JS d\'ingresso: stanno nel pezzo degli avvisi, in tre lingue (sprint 118 · T2.1)', () => {
        const testi = [avvisiItaliani, avvisiSpagnoli, avvisiInglesi].flatMap((file) => [file.personal, file.personalGroup]);
        const [avvisi = ''] = soloCornice.pezzi.filter((pezzo) => pezzo.includes(DEGLI_AVVISI));

        expect([soloCornice.js, perNome.js, diSempre.js].map((js) => testi.map((testo) => volte(js, testo)))).toStrictEqual(Array(3).fill([1, 1, 0, 0, 0, 0]));
        expect(testi.filter((testo) => !avvisi.includes(testo))).toStrictEqual([]);
    });

    // voce 3055 (Decisione 21220): l'Alert del design system serve solo all'avviso della cornice ridotta, e arriva col pezzo degli
    // avvisi, dal suo modulo (resources/js/zeiras/Alert.js). La sua classe, `zr-alert`, nel codice costruito c'è solo nell'Alert.
    it('l\'Alert dell\'avviso della cornice ridotta non sta nel JS d\'ingresso: sta nel pezzo degli avvisi (voce 3055 · T1.1)', () => {
        const [avvisi = ''] = soloCornice.pezzi.filter((pezzo) => pezzo.includes(DEGLI_AVVISI));

        expect([volte(soloCornice.js, 'zr-alert'), volte(avvisi, 'zr-alert') > 0]).toStrictEqual([0, true]);
        expect(soloCornice.pezzi.filter((pezzo) => pezzo !== avvisi && pezzo.includes('zr-alert'))).toStrictEqual([]);
    });

    it('il README ha «Passare alla v2» con l\'import di prima e quello nuovo, e dice che cosa fa Chromium quando il pezzo non arriva (sprint 33 · T1.5, T1.7)', () => {
        const readme = readFileSync(delRepo('README.md'), 'utf8');
        const [, passaggio = ''] = /^### Passare alla v2\n(.*?)^##/ms.exec(readme) ?? [];

        expect(passaggio.split('\n').filter((riga) => /^[-+]import /.test(riga))).toStrictEqual([
            '-import { rigaDellaNotifica } from \'../../vendor/zeiras/zr-core/resources/js/app\';',
            '+import { rigaDellaNotifica } from \'../../vendor/zeiras/zr-core/resources/js/frasi\';',
        ]);
        expect(volte(readme.replace(/\s+/g, ' '), 'In Chromium (provato il 13/10/2026 con la 151) un `import()` che non è arrivato resta fallito, per quell\'indirizzo, finché la pagina non si ricarica')).toBe(1);
    });

    // Sprint 70 · T3.1 (voce #2429): la `v3.0.0` sposta `destinazioneDellaNotifica` dai due ingressi a `./frasi`, e il README
    // lo dice: l'import di prima e quello nuovo, il campo che sparisce, i tetti nuovi; e da nessuna parte che si importa ancora
    // dall'ingresso.
    it('il README ha «Passare alla v3» con l\'import di prima e quello nuovo, il campo `notifiche` che sparisce e i tetti nuovi, e non dice più che `destinazioneDellaNotifica` si importa dall\'ingresso (sprint 70 · T3.1)', () => {
        const readme = readFileSync(delRepo('README.md'), 'utf8');
        const [, passaggio = ''] = /^### Passare alla v3\n(.*?)^##/ms.exec(readme) ?? [];
        const suUnaRiga = (testo: string) => testo.replace(/\s+/g, ' ');

        expect(passaggio.split('\n').filter((riga) => /^[-+]import /.test(riga))).toStrictEqual([
            '-import { destinazioneDellaNotifica } from \'../../vendor/zeiras/zr-core/resources/js/app\';',
            '+import { destinazioneDellaNotifica } from \'../../vendor/zeiras/zr-core/resources/js/frasi\';',
        ]);
        expect([
            volte(suUnaRiga(passaggio), 'le voci del `registro` non hanno più il campo `notifiche`'),
            volte(suUnaRiga(passaggio), '17.478 byte con gzip'),
            volte(suUnaRiga(passaggio), '1.969 il pezzo della campanella'),
            volte(suUnaRiga(readme), 'che chi mostra le notifiche in una pagina sua importa dall\'ingresso'),
            volte(suUnaRiga(readme), 'segue si importa ancora dall\'ingresso'),
        ]).toStrictEqual([1, 1, 1, 0, 0]);
    });

    it('il pezzo della campanella pesa, con gzip, al più 3.511 byte (voce 5818: la To-do con la scelta «Senza assegnatario» e la proposta nuova di AI Board nel registro delle destinazioni, la misura 3.491 + 20, regola di zr-pm-74 sotto 1 kB; voce 5907: la riga del lavoro di AI Board che aspetta il sì e i due titoli di AI Board, la misura 3.462 + 20, regola di zr-pm-74 sotto 1 kB; voce 5212: il nome della funzione della nomina persa nel titolo, la misura 3.418 + 20, regola di zr-pm-74 sotto 1 kB; voce 4326: la riga dei crediti degli assistenti finiti, la misura 3.356 + 20, regola di zr-pm-74 sotto 1 kB; voce 5140: i nomi di Project nel titolo e sotto cosa fare, la misura 3.331 + 20, regola di zr-pm-74 sotto 1 kB; voce 4333: il nome di chi è uscito dal workspace nel titolo, la misura 3.128 + 20, regola di zr-pm-74 sotto 1 kB; v5.32.1: i titoli e le righe delle sette notifiche di Project, la misura 3.088 + 20, regola di zr-pm-74 sotto 1 kB; v5.32.0: la riga della menzione nel piano di Project, voce 4626, la misura 2.971 + 20, regola di zr-pm-74 sotto 1 kB; v5.6.0: l\'ora corta delle notifiche, `quando`, uscita dal JS d\'ingresso, voce 4088, la misura 2.929 + 20, regola di zr-pm-74 sotto 1 kB; v5.4.0: i due avvisi di Finanze, voce 3569, la misura 2.721 + 20, 53 byte più di prima (2.668); v4.30.0: le frasi della sola lingua della pagina, senza l\'inglese, voce 3511, la misura 2.665 + 20, 33 byte in meno di prima (2.698); v4.23.0: le quattro righe delle notifiche da cliente, la misura 2.625 + 20, sì di zr-pm-07; e la campanella della cornice del cliente, che dal pezzo prende la destinazione in «Il mio spazio» e le due chiamate con le rotte del cliente, la misura 2.709 + 20, sì di zr-pm-07; v4.20.0: le due chiamate che segnano lette le notifiche, uscite dal JS d\'ingresso, la misura 2.572 + 20, Decisione 22247; v4.16.0: il titolo del Gate per esito, la misura 2.310 + 20, zr-pm-07 06/11; v3.6.1: le destinazioni delle scadenze di una scheda, del promemoria di una To-do e dell\'invito accettato, la misura 2.270 + 20, zr-pm 26/10): la misura della v3.0.0, con le righe delle destinazioni delle notifiche e le due delle Scadenze (sprint 70 · T1.5, T2.1), più la riga della richiesta sul preventivo (v3.2.2), col taglio del nome di chi ha fatto, con le frasi guardate all\'arrivo e con la riga del conto e della board (sprint 33 · T1.7, T2.4, T3.6; sprint 34 · T2.7; sprint 36 · T5.4)', () => {
        const [campanella = ''] = soloCornice.pezzi.filter((pezzo) => pezzo.includes(DELLA_CAMPANELLA));

        expect(campanella).not.toBe('');
        // Sprint 36 · T5: il pezzo porta l'indirizzo dei file delle frasi, con l'impronta del contenuto nel nome. Coi due tipi dei
        // motivi di perdita i tre file sono cambiati, e le impronte nuove pesano 2 byte in più: il codice del pezzo è quello di prima.
        // Sprint 70 · T1.5 (voce #2429, Decisione 16181): dalla `v3.0.0` porta anche le righe delle destinazioni e la funzione
        // che le legge: 1.922 byte alla misura del prototipo, 1.969 con le due righe delle Scadenze (T2) e le impronte di oggi.
        // Patch v3.2.2 (Decisione 16510 di zr-pm): +16 byte per la riga che apre il preventivo dalla richiesta di un cliente.
        // Sprint 74 · T1.6 (voce 2548, eccezione di zr-pm: la misura vera): le tre righe di Bookings e la data delle notifiche,
        // con la frase con la data provata prima di quella senza (2.162; il prototipo del refining, rimisurato, 2.153), e la frase
        // senza chi col solo giorno, per il preavviso di una scadenza del CRM (zr-pm): 2.199. Dopo il merge della v3.5.0 (le sue
        // impronte, +3) e con le notifiche di Bookings senza chi (Decisione di zr-pm del 26/10: la frase col servizio e la data, o
        // con la sola data, al posto di quella con chi, che cosa e quando): 2.201, la misura vera. Col colore scelto del workspace
        // (voce 2730) le impronte nuove dei nomi dei pezzi danno 2.202, col codice uguale: la misura + 20 (zr-pm, 26/10).
        // v4.16.0 (sprint 114 · T2.4, voce #3302): il titolo del Gate per esito, 2.310 (+22): la misura + 20, sì di zr-pm-07 06/11.
        // v4.20.0 (Decisione 22247, sì di zr-pm-07 06/11): le due chiamate che segnano lette le notifiche (`./letture`), uscite
        // dal JS d'ingresso come contropartita dei lotti 0520 e 0521: 2.572, la misura + 20.
        // v4.23.0 (sprint 116 · T2, voce #3398): le quattro righe delle notifiche da cliente nel registro (+37) e il percorso con gli
        // id in una funzione che usa anche la cornice del cliente (+16): 2.625, la misura + 20, sì di zr-pm-07. Sprint 116 · T3:
        // la cornice del cliente prende dal pezzo la destinazione in «Il mio spazio» (+73) e le due chiamate con le rotte del
        // cliente (+11): 2.709, la misura + 20, sì di zr-pm-07 06/11 (meglio nel pezzo che nell'ingresso di zr-home).
        expect(gzip(campanella)).toBeLessThanOrEqual(3_511);
    });

    it('il pezzo dei rimedi provvisori di tastiera pesa, con gzip, al più 2.350 byte, il tetto della voce 6103 (il pezzo del suggerimento del nome del modulo chiesto a finestra stretta, al posto del `title`; 2.269 dalla v5.192.2, R19, il `title` del nome del modulo accorciato; 2.213 dalla v5.99.0, col punto 1 della 363 tolto (il Dialog si descrive da sé, richiesta 473) e il Toast muto vivo a dialogo aperto (voce 5084; 2.269 dalla v5.31.0, con l\'Alert inerte a dialogo aperto; 2.234 dalla v5.16.0, senza il pezzo del tocco e con Spazio sulla riga della DataTable; 2.085 dalla v5.12.0, col rimedio della 259 tolto e il comando con aria-live inerte; 2.337 dalla v5.6.0; 1.951 dalla v5.1.0; sprint 31 · T3.7; sprint 65 · T2; sprint 69 · T3-T4; patch v2.25.2; sprint 76; sprint 74; sprint 87; richiesta 293; richiesta 259; richiesta 363; richiesta 382; voce 4515))', () => {
        const [rimedi = ''] = soloCornice.aRichiesta.filter((pezzo) => pezzo.includes(DEI_RIMEDI));

        expect(rimedi).not.toBe('');
        // Sprint 65 · T2 (voce 2340): +99 byte per l'avatar del menu del profilo nascosto e la barra dei moduli `inert` (Decisione 14804
        // di zr-pm: il tetto dei rimedi sale dei byte di C1 e C2, dopo aver stretto il codice nuovo).
        // Sprint 69 · T3 e T4 (voci #2033 e #2344): +123 byte per i clic della barra laterale che passano da `naviga` e per il piede
        // della barra laterale `inert` col selettore aperto (misura del 22/10; tetto approvato da zr-pm, nota `Decisione:` 15310 del progetto).
        // Patch v2.25.2 (voce #2394): +216 byte per il contenuto che scorre nel giro del Tab, col suo nome e col contorno del fuoco
        // del design system, dopo le due letture della PR #121 (misura del 23/10: 1.666; tetto approvato da zr-pm, nota `Decisione:` 15827).
        // Sprint 76 (voce #2627): +102 byte per la testa e il piede del pannello delle notifiche con `role="none"` e per le azioni
        // della barra nascoste sotto la ricerca aperta a 720 px o meno (misura del 25/10: 1.768; deroga a misura vera, Decisione 17522).
        // Sprint 74 (voci #2720 e #2722): +67 byte per il pannello della ricerca nel giro del Tab, col suo nome e col contorno, e +15
        // per i clic sul percorso che passano da `naviga` (misura del 26/10: 1.850; tetto alla misura più 20, Decisione 18266).
        // Poi +52 per Esc col fuoco nel pannello della ricerca, che passa al campo e chiude la ricerca (dalla UAT in Chromium;
        // misura del 26/10: 1.902; tetto alla misura più 20, zr-pm 26/10).
        // Sprint 87 (voce #2341, riga 111): il menu a cassetto aperto con `role="dialog"` sotto i 1024 px, anche quando la finestra
        // si allarga, qui e non nel pezzo della tastiera perché serve a chi usa un lettore di schermo col tocco, che non preme tasti:
        // questa è la contropartita (misura del 28/10: 1.959 al primo prototipo; tetto 1.979, la misura più 20, Decisione 19069;
        // 1.969 nella forma senza `aria-modal` e con `matchMedia`, Decisione di zr-pm dopo la revisione della PR #145).
        // Sprint 90 (voce #2871): il `Dialog` che si apre prende il fuoco e alla chiusura lo rende, qui perché un dialogo si apre
        // anche col mouse, prima di ogni tasto (misura del 01/11: 2.028 al prototipo, 2.046 coi rilievi della revisione; tetto 2.048, la misura del prototipo più 20, per eccezione:
        // l'accessibilità vale più di 55 byte, Decisione 19411; se una contropartita libera byte, il tetto riscende di tanto).
        // v3.14.3: un dialogo senza niente che prenda il fuoco lo prende su di sé (misura del 01/11: 2.055; tetto 2.058, Decisione 19428).
        // v4.13.2 (voce #3329): il clic di «Apri il menu» che porta il fuoco nel cassetto passa qui dal pezzo della tastiera, che col
        // primo tasto Invio arrivava dopo il clic (misura del 06/11: 2.006 prima, 2.077 dopo, +71; la tastiera scende di 31; tetto 2.097, la misura più 20,
        // sì di zr-pm-07 del 06/11). v4.18.0 (Decisione 22074): le righe 87, 109, 110, 122, 124, 129 e 130 le fa l'`AppShell`, e i loro
        // rimedi sono tolti: 1.487 misurati, più 20. v4.26.0: il fuoco del `Dialog` (riga 4) e l'Esc del cassetto (riga 136) li fa
        // il design system dal lotto 0522, e i loro rimedi sono tolti: 1.342 misurati, più 20. v4.26.1: il nome del selettore dei
        // workspace e del pulsante del profilo dal loro testo (axe `label-content-name-mismatch`, righe 240 e 241): 1.462 misurati;
        // tetto 1.472, per eccezione senza contropartita (sì di zr-pm-07 dell'08/11: accessibilità del selettore, si toglie con la 240).
        // v4.35.2 (richiesta 293, sì di zr-pm-74 del 16/11): il dito su una carta della DealPipeline chiede il pezzo del tocco
        // (`tocco.ts`), chiesto quando entra una lavagna, e gli passa la pressione e i `touchmove` della lavagna: 1.620 misurati,
        // tetto alla misura più 20; si toglie con la 293. v5.1.0 (richiesta 259, Decisione 26298, sì di zr-pm-74 del 18/11): la
        // carta della DealCard senza importo, «—» che si vede e «valore non indicato» che si legge, coi testi delle tre lingue
        // (`resources/lingue/rimedi/`): 1.636 prima, 1.931 dopo, tetto alla misura più 20; si toglie con la 259. v5.6.0 (richiesta
        // 363, sì di zr-pm-a0 del 25/11, da zr-superadmin): il `Dialog` descritto dalla sua `description` e il resto della pagina
        // `inert` finché è aperto: 2.317 misurati, tetto alla misura più 20; si toglie con la 363. v5.12.0 (voce 4112, lotto
        // 0534): la `DealCard` lo fa da sé e il rimedio è tolto, coi suoi testi: 1.637 misurati senza la 363, 2.040 con; e a dialogo aperto
        // è inerte anche un comando con `aria-live` (zr-superadmin, 27/11): 2.065 misurati, tetto alla misura più 20. v5.16.0 (voce
        // 4164, lotto 0536): le carte e le schede col dito le porta il design system, e ciò che chiedeva il pezzo del tocco e gli
        // passava il dito è tolto; e la riga della DataTable si apre anche con Spazio, col suo testo nelle tre lingue (richiesta
        // 382, Decisione 30366): 2.214 misurati, tetto alla misura più 20. v5.31.0 (voce 4515, da zr-superadmin #4376): a dialogo
        // aperto una zona che annuncia con un comando dentro (un Alert col suo pulsante) è inerte, tranne i Toast: 2.249 misurati,
        // tetto alla misura più 20. v5.99.0 (voce 5084): esce il punto 1 della 363, il `Dialog` si descrive da sé (richiesta 473),
        // e resta vivo anche il Toast muto (richiesta 472): 2.193 misurati, tetto alla misura più 20. v5.192.2 (R19, zr-bookings, sì
        // di zr-pm-ac 30/12): col mouse il `title` del nome del modulo accorciato nella barra stretta: 2.249 misurati, più 20.
        expect(gzip(rimedi)).toBeLessThanOrEqual(2_350);
    });

    it('il pezzo dei rimedi della sola tastiera pesa, con gzip, al più 1.576 byte, la misura della v4.18.0 più 20; prima 2.000 byte: la misura della v3.10.0 più 20, con Esc nella ricerca e nel cassetto, il cassetto che trattiene il fuoco, i menu della barra che si chiudono quando il fuoco esce Home e Fine nei menu della barra le linguette del pannello delle notifiche con le frecce e l\'opzione attiva della ricerca in vista, e i rilievi della revisione (1.967 prima, 1.201 nella v3.8.0, 1.321 con la sola riga 6, 1.438 nella v3.8.1; 2.000 dalla v3.14.1 con Ctrl+K fermo sotto un dialogo o un pannello a tutta pagina)', () => {
        const [tastiera = ''] = soloCornice.pezzi.filter((pezzo) => pezzo.includes(DELLA_TASTIERA));

        expect(tastiera).not.toBe('');
        // v3.8.0 (zr-pm, 26/10/2026): il Tab che resta dentro un dialogo e Esc dal pannello della ricerca, usciti dal pezzo dei
        // rimedi, con `ripeti` per i tasti premuti prima che il pezzo arrivi: 1.181 byte, e il tetto è la misura più 20.
        // v3.14.1 (sprint 89, zr-pm 01/11/2026): Ctrl+K fermo sotto un dialogo o un pannello a tutta pagina, 1.999 byte con le forme
        // del pezzo unificate (revisione della PR #150: in ascolto sulla radice, senza Alt); il tetto è il massimo della Decisione 18611.
        // v4.18.0 (Decisione 22074): le righe 47, 48, 131, 133 e 135 le fa l'`AppShell`, e i loro rimedi sono tolti: 1.556 misurati, più 20.
        expect(gzip(tastiera)).toBeLessThanOrEqual(1_576);
    });

    // v4.35.2 (richiesta 293, sì di zr-pm-74 del 16/11): le carte della DealPipeline col dito, in un pezzo che chiede solo il
    // pezzo dei rimedi, quando entra una lavagna: nel JS d'ingresso niente, e nei rimedi solo ciò che lo chiede e gli passa il
    // dito. 1.220 misurati, il tetto è la misura più 20. v4.35.3 (R1 e R2 della revisione della v4.35.2, sì di zr-pm-74 del
    // 16/11): niente drag del browser sulla carta tenuta e la lavagna che si aggiorna sotto il dito, 1.339 misurati, più 20; v4.35.4 (zr-crm e zr-pm-74,
    // 16/11): il dito nel margine accanto alla lavagna conta come sul bordo, 1.370 misurati, più 20; v4.36.0 (richiesta 294, #3913):
    // anche le schede della KanbanBoard, con la loro chiave e lo scorrimento di lato lasciato alla board, 1.423 misurati, più 20;
    // e nella stessa il padding della lavagna a fine corsa, col dito nel margine (zr-crm, 16/11), 1.480 misurati, più 20; e i rilievi
    // R5 e R6 della revisione della v4.35.2 (i bordi che si vedono, il clic dopo una nuova pressione), 1.521 misurati, più 20;
    // v4.36.1 (R2 della revisione della v4.36.0, sì di zr-pm-74 del 17/11): `dragenter` e `dragleave` quando il dito passa altrove,
    // 1.563 misurati, più 20; v5.0.1 (richiesta 299, regola di zr-pm-74 del 18/11): il segno della lavagna quando il puntatore ne
    // esce, 1.658 misurati, più 20.
    // v5.14.0 (voce 4164, lotto 0536): le carte e le schede col dito le porta il design system (richieste 293, 294 e 299), e il pezzo
    // del tocco è uscito: nessun pezzo lo porta, e la cornice non lo chiede più.
    it('il pezzo del trascinamento col dito non c\'è più: lo fa il design system dalla v5.14.0 (richieste 293, 294 e 299, voce 4164)', () => {
        expect(volte(soloCornice.js, DEL_TOCCO)).toBe(0);
        expect(soloCornice.pezzi.filter((pezzo) => pezzo.includes(DEL_TOCCO))).toStrictEqual([]);
    });

    // Sprint 33 · T1.1 (voce #1915). Chi mostra le notifiche in una pagina sua ha titoli e righe subito, senza aspettare niente:
    // le importa da `resources/js/frasi`, che porta le frasi di ogni lingua. I due ingressi del pacchetto non riesportano più
    // niente da lì: un modulo che un ingresso importa in modo statico resta nel JS d'ingresso anche se la cornice lo chiede con
    // `import()`.
    it.each([
        ['per le app', () => ingressoPerLeApp],
        ['di sempre', () => ingressoDiSempre],
    ])('l\'ingresso %s non esporta le funzioni per le pagine (dalla v3.0.0 anche `destinazioneDellaNotifica`), e non porta né le frasi né ciò che compone le righe (sprint 33 · T1.1; sprint 70 · T1.3)', (_nome, costruito) => {
        expect(PER_LE_PAGINE.filter((nome) => costruito().esporta.includes(nome))).toStrictEqual([]);
        expect(Object.values(FRASI).filter((frase) => costruito().js.includes(frase))).toStrictEqual([]);
        expect(volte(costruito().js, DELLA_CAMPANELLA)).toBe(0);
    });

    it('`resources/js/frasi` esporta le funzioni per le pagine, e solo quelle (dalla v3.0.0 quattro, con `destinazioneDellaNotifica`; dalla v5.55.0 cinque, con `caricaFrasiDellaLingua`) (sprint 33 · T1.1; sprint 70 · T1.3; voce 4833)', () => {
        expect(ingressoDelleFrasi.esporta).toStrictEqual(PER_LE_PAGINE);
    });

    // Voce #4833 · T1.1 (zr-pm-70, 06/12): fino alla v5.54.0 l'ingresso delle frasi portava le frasi delle tre lingue nel JS della
    // pagina. Dalla v5.55.0 ogni lingua è un pezzo a richiesta, e la pagina scarica quello della sua lingua. Deve fallire se il JS
    // della pagina porta ancora le frasi di più lingue. Fra i pezzi a richiesta non c'è la ricerca: dalla v4.20.0 (R2) le letture
    // non devono portarla qui attraverso `servizi.ts` (R4 della revisione della v5.55.0). C'è un pezzo senza codice suo, che
    // riesporta il pezzo della campanella per chi lo chiede con `import()`: non pesa sulla pagina.
    it('il JS d\'ingresso delle frasi non porta le frasi di nessuna lingua: ognuna è un pezzo a richiesta con le sue frasi e niente delle altre, e la ricerca non c\'è (voce 4833 · T1.1)', () => {
        expect(Object.values(FRASI).filter((frase) => ingressoDelleFrasi.js.includes(frase))).toStrictEqual([]);
        const conLeFrasi = ingressoDelleFrasi.pezzi.filter((pezzo) => Object.values(FRASI).some((frase) => pezzo.includes(frase)));
        expect(conLeFrasi.map((pezzo) => Object.entries(FRASI).filter(([, frase]) => pezzo.includes(frase)).map(([lingua]) => lingua)).sort()).toStrictEqual([['en'], ['es'], ['it']]);
        expect(ingressoDelleFrasi.pezzi.filter((pezzo) => pezzo.includes(DELLA_RICERCA))).toStrictEqual([]);
    });

    // Voce #4833 · T1.4: il tetto è la misura più 20. Deve fallire se il JS che la pagina importa non scende di almeno 4 kB con
    // gzip rispetto allo stesso ingresso con le tre lingue dentro (com'era fino alla v5.54.0), o se, col pezzo della lingua più
    // pesante (che la pagina scarica sempre, prima del primo disegno), il primo disegno non scende di almeno 1,5 kB (R5).
    it(`il JS d'ingresso delle frasi pesa, con gzip, al più ${TETTO_DELLE_FRASI} byte: almeno 4 kB meno che con le tre lingue dentro, e almeno 1,5 kB meno col pezzo della lingua (voce 4833 · T1.4)`, async () => {
        const conLeLingueDentro = await frasiConLeLingueDentro();
        const prima = gzip(conLeLingueDentro.js);
        const ingressoDopo = gzip(ingressoDelleFrasi.js);
        const conLaLingua = ingressoDopo + Math.max(...ingressoDelleFrasi.pezzi.map(gzip));

        expect(Object.values(FRASI).filter((frase) => conLeLingueDentro.js.includes(frase))).toHaveLength(3);
        expect(ingressoDopo).toBeLessThanOrEqual(TETTO_DELLE_FRASI);
        expect(prima - ingressoDopo).toBeGreaterThanOrEqual(4_000);
        expect(prima - conLaLingua).toBeGreaterThanOrEqual(1_500);
    }, 120_000);
    // Voce #5063 · T1.4 (Decisione 38786 di zr-pm-ac, 12/12): con un `await` in cima a `frasi` il bundler spezzava l'ingresso
    // dell'app in più pezzi con inizializzazioni asincrone. Deve fallire se, senza l'await, il primo carico di un'app con una
    // pagina a richiesta che usa `frasi` non scende. Il risparmio misurato è nel README.
    it('senza l\'await in cima a `frasi` il primo carico di un\'app con una pagina che le usa pesa meno (voce 5063 · T1.4)', async () => {
        const [conLAwait, senza] = await Promise.all([appConLaPaginaDelleFrasi(true), appConLaPaginaDelleFrasi(false)]);
        const risparmio = gzip(conLAwait.js) - gzip(senza.js);

        expect(conLAwait.js).toMatch(/\bawait\b/);
        // 999 byte misurati il 12/12 (27.099 con l'await, 26.100 senza): il README dice «circa 1 KB».
        expect(risparmio).toBeGreaterThanOrEqual(800);
    }, 120_000);
});

// Voce #4225 (richiesta 342, A6): l'aspetto delle pagine pubbliche è un ingresso a parte, `resources/js/aspetto`, come le frasi:
// i due ingressi della cornice non lo esportano e non lo portano, e il JS d'ingresso dell'app resta sotto il suo tetto di sempre.
// Il suo tetto, con gzip, è la misura più 20: 2.647 byte, coi colori e le ombre dei due temi (resources/aspetto/temi.json); dalla
// v5.32.0 3.159 byte, coi token nuovi dei lotti 0546 e 0547 del design system nei due temi (voce 4563); con `siLeggeBene` (voce
// 4700) 3.266 byte, la misura più 20; con gli stati del design system che restano quelli col principale del workspace (voce
// 4702) 3.294 byte, la misura più 20; coi 24 colori della striscia delle carte del lotto 0609 nei due temi (voce 5195) 3.485
// byte, la misura più 20.
const PER_L_ASPETTO = ['PaginaPubblica', 'aspettoPubblico', 'rapportoDiContrasto', 'siLeggeBene'];
/** Ciò che nel codice costruito c'è solo nel pezzo dell'aspetto: l'errore di un colore che non è nella forma giusta. */
const DELL_ASPETTO = 'si scrive #rrggbb';
const TETTO_DELL_ASPETTO = 3_485;

describe('l\'aspetto delle pagine pubbliche sta nel suo ingresso, `resources/js/aspetto` (voce 4225, A6)', () => {
    it.each([
        ['l\'ingresso per le app', () => ingressoPerLeApp],
        ['l\'ingresso di sempre', () => ingressoDiSempre],
        ['l\'app che prende solo la cornice', () => soloCornice],
        ['l\'app dall\'ingresso di sempre', () => diSempre],
    ])('%s non lo esporta e non lo porta nel JS d\'ingresso; dalla v5.35.0 (voce 4701) le sue derivazioni stanno nel solo pezzo del tema del workspace', (_nome, costruito) => {
        expect(PER_L_ASPETTO.filter((nome) => costruito().esporta.includes(nome))).toStrictEqual([]);
        expect(costruito().js).not.toContain(DELL_ASPETTO);
        expect(costruito().aRichiesta.filter((testo) => testo.includes(DELL_ASPETTO)).map((testo) => testo.includes(DEL_TEMA))).toStrictEqual([true]);
    });

    it(`esporta le quattro funzioni e nient'altro, senza pezzi a richiesta, e pesa con gzip al più ${TETTO_DELL_ASPETTO} byte`, () => {
        expect(ingressoDellAspetto.esporta).toStrictEqual(PER_L_ASPETTO);
        expect(ingressoDellAspetto.pezzi).toStrictEqual([]);
        expect(ingressoDellAspetto.js).toContain(DELL_ASPETTO);
        expect(gzip(ingressoDellAspetto.js)).toBeLessThanOrEqual(TETTO_DELL_ASPETTO);
    });
});

// Voce #4716 (v5.38.0): la pagina d'errore con la cornice, `PaginaDErrore`, è un ingresso a parte, `resources/js/errori`, come
// l'aspetto: i due ingressi della cornice non lo esportano e non lo portano, e il JS d'ingresso dell'app resta sotto il suo tetto.
// Il suo tetto, con gzip, è la misura più 20: 2.455 byte (2.435 misurati), quasi tutti dell'`Icon` del design system che l'`EmptyState`
// porta; dalla v5.138.0 3.501 (3.481 misurati), coi primi passi dell'`EmptyState` che portano il `Button`, `useLabels` e i testi
// comuni (lotto 0626, voce 5201, sì di zr-pm-ac del 18/12); dalla v5.144.0 3.530 (3.510 misurati): nel lotto 0631
// (voce 5206) il contesto delle etichette si divide in `labelsCtx` e `labelsLang`, la misura + 20 (revisione, R5); dalla voce
// 5588 3.583 (3.563 misurati): l'icona `bot` del lotto 0660 nell'`Icon`, la misura + 20; dalla voce 5840 3.616 (3.596
// misurati): il testo comune `content` in tre lingue e la regione che scorre del lotto 0675 (richiesta 642), la misura + 20; dalla
// voce 5875 3.712 (3.692 misurati): il `Button` che sceglie la classe dell'etichetta con un'icona (lotto 0676, richiesta 645), la misura + 20; dalle pagine d'errore comuni
// (zr-pm 31/12) 4.121 (4.101 misurati): l'avviso di un'azione rifiutata, `AvvisoDiRifiuto`, con l'`Alert` del design system, la misura + 20.
const PER_GLI_ERRORI = ['AvvisoDiRifiuto', 'PaginaDErrore', 'default'];
/** Ciò che nel codice costruito c'è solo nel pezzo degli errori: l'icona dei due stati del guasto. */
const DEGLI_ERRORI = '503: "alert"';
const TETTO_DEGLI_ERRORI = 4_121;

describe('la pagina d\'errore con la cornice sta nel suo ingresso, `resources/js/errori` (voce 4716)', () => {
    it.each([
        ['l\'ingresso per le app', () => ingressoPerLeApp],
        ['l\'ingresso di sempre', () => ingressoDiSempre],
        ['l\'app che prende solo la cornice', () => soloCornice],
        ['l\'app dall\'ingresso di sempre', () => diSempre],
    ])('%s non la esporta e non la porta, né nel JS d\'ingresso né in un pezzo a richiesta', (_nome, costruito) => {
        expect(costruito().esporta).not.toContain('PaginaDErrore');
        expect(costruito().js).not.toContain(DEGLI_ERRORI);
        expect(costruito().aRichiesta.filter((testo) => testo.includes(DEGLI_ERRORI))).toStrictEqual([]);
    });

    it(`esporta la pagina e l'avviso, e nient'altro, senza pezzi a richiesta, e pesa con gzip al più ${TETTO_DEGLI_ERRORI} byte`, () => {
        expect([...ingressoDegliErrori.esporta].sort()).toStrictEqual(PER_GLI_ERRORI);
        expect(ingressoDegliErrori.pezzi).toStrictEqual([]);
        expect(ingressoDegliErrori.js).toContain(DEGLI_ERRORI);
        expect(gzip(ingressoDegliErrori.js)).toBeLessThanOrEqual(TETTO_DEGLI_ERRORI);
    });
});

// Voce #4836 (v5.60.0, Decisione 35412): i testi degli assistenti della squadra per Azienda › Agenti di zr-home stanno in un
// ingresso a parte, `resources/js/squadra`, come l'aspetto: i due ingressi della cornice non lo esportano e non portano i testi,
// e ogni lingua è un pezzo a sé, che arriva solo quando la si chiede. Il tetto dell'ingresso, con gzip, è la misura più 20: 710
// misurati; i pezzi di una lingua, profili e mestieri, 0,9 e 0,2 kB.
/** Ogni testo dei profili di una lingua: tratto, voce, le tre righe di «cosa fa» e «non fa mai» dei cinque (R1 della revisione). */
const PER_LINGUA = [profiliItaliani, profiliInglesi, profiliSpagnoli].map((profili) => Object.values(profili).flatMap((uno) => [uno.trait, uno.voice, ...uno.does, uno.never]));
const DELLA_SQUADRA = PER_LINGUA.flat();
const TETTO_DELLA_SQUADRA = 730;

describe('i testi degli assistenti della squadra stanno nel loro ingresso, `resources/js/squadra` (voce 4836)', () => {
    it.each([
        ['l\'ingresso per le app', () => ingressoPerLeApp],
        ['l\'ingresso di sempre', () => ingressoDiSempre],
        ['l\'app che prende solo la cornice', () => soloCornice],
        ['l\'app dall\'ingresso di sempre', () => diSempre],
    ])('T1.4: %s non esporta la funzione e non porta i testi, né nel JS d\'ingresso né in un pezzo a richiesta', (_nome, costruito) => {
        expect(costruito().esporta).not.toContain('assistenteDellaSquadra');
        expect(DELLA_SQUADRA.filter((testo) => costruito().js.includes(testo))).toStrictEqual([]);
        expect(costruito().aRichiesta.filter((pezzo) => DELLA_SQUADRA.some((testo) => pezzo.includes(testo)))).toStrictEqual([]);
    });

    it(`T1.3: esporta la funzione e la squadra, ogni lingua in un pezzo a richiesta suo, e l'ingresso pesa con gzip al più ${TETTO_DELLA_SQUADRA} byte`, () => {
        expect(ingressoDellaSquadra.esporta).toStrictEqual(['SQUADRA', 'assistenteDellaSquadra']);
        expect(PER_LINGUA.map((testi) => testi.length)).toStrictEqual([30, 30, 30]);
        expect(DELLA_SQUADRA.filter((testo) => ingressoDellaSquadra.js.includes(testo))).toStrictEqual([]);
        // Ogni lingua ha un pezzo solo coi suoi testi, tutti, e nessun pezzo porta testi di due lingue.
        expect(PER_LINGUA.map((testi) => ingressoDellaSquadra.pezzi.filter((pezzo) => testi.every((testo) => pezzo.includes(testo))).length)).toStrictEqual([1, 1, 1]);
        expect(ingressoDellaSquadra.pezzi.filter((pezzo) => PER_LINGUA.filter((testi) => testi.some((testo) => pezzo.includes(testo))).length > 1)).toStrictEqual([]);
        expect(gzip(ingressoDellaSquadra.js)).toBeLessThanOrEqual(TETTO_DELLA_SQUADRA);
    });
});

// Voce #4954 (v5.69.0, Decisione di zr-pm-70 dell'08/12): la lettura degli importi scritti sta in un ingresso a parte,
// `resources/js/importi`, come la squadra: i due ingressi della cornice non la esportano e non la portano. Il tetto dell'ingresso,
// con gzip, è la misura più 20: 670 misurati (586 prima dei rilievi della revisione).
const TETTO_DEGLI_IMPORTI = 690;

describe('la lettura degli importi sta nel suo ingresso, `resources/js/importi` (voce 4954)', () => {
    it.each([
        ['l\'ingresso per le app', () => ingressoPerLeApp],
        ['l\'ingresso di sempre', () => ingressoDiSempre],
        ['l\'app che prende solo la cornice', () => soloCornice],
        ['l\'app dall\'ingresso di sempre', () => diSempre],
    ])('%s non esporta le funzioni e non le porta', (_nome, costruito) => {
        expect(costruito().esporta).not.toEqual(expect.arrayContaining(['centesimi']));
        expect(costruito().js).not.toContain('11111.5');
        expect(costruito().aRichiesta.filter((pezzo) => pezzo.includes('11111.5'))).toStrictEqual([]);
    });

    it(`esporta le tre funzioni, senza pezzi a richiesta, e pesa con gzip al più ${TETTO_DEGLI_IMPORTI} byte`, () => {
        expect(ingressoDegliImporti.esporta).toStrictEqual(['centesimi', 'daScrivere', 'leggiNumero']);
        expect(ingressoDegliImporti.pezzi).toStrictEqual([]);
        expect(gzip(ingressoDegliImporti.js)).toBeLessThanOrEqual(TETTO_DEGLI_IMPORTI);
    });
});

// Voce #5511 T1.3 (richiesta 614): l'elenco dei temi pronti, coi nomi nelle lingue di zr-core e i colori dell'anteprima, sta in un
// ingresso a parte, `resources/js/temi`, come la squadra: i due ingressi della cornice non lo esportano e non portano i nomi, né
// nel JS d'ingresso né in un pezzo a richiesta (i colori sì: il pezzo del tema li applica). Ogni lingua è un pezzo a richiesta suo.
// Il tetto dell'ingresso, con gzip, è la misura più 20: 650 misurati.
const NOMI_PER_LINGUA = [temiItaliani, temiInglesi, temiSpagnoli].map((nomi) => Object.values(nomi));
/** I nomi delle tre lingue, ognuno una volta (lo spagnolo ne ha tre uguali all'italiano), fra virgolette nel JS costruito. */
const NOMI_DEI_TEMI = [...new Set(NOMI_PER_LINGUA.flat())];
const TETTO_DEI_TEMI = 670;

describe('i temi pronti dei workspace stanno nel loro ingresso, `resources/js/temi` (voce 5511)', () => {
    it.each([
        ['l\'ingresso per le app', () => ingressoPerLeApp],
        ['l\'ingresso di sempre', () => ingressoDiSempre],
        ['l\'app che prende solo la cornice', () => soloCornice],
        ['l\'app dall\'ingresso di sempre', () => diSempre],
    ])('T1.3: %s non esporta l\'elenco e non porta i nomi, né nel JS d\'ingresso né in un pezzo a richiesta', (_nome, costruito) => {
        expect(costruito().esporta).not.toEqual(expect.arrayContaining(['temiPronti']));
        expect(costruito().esporta).not.toEqual(expect.arrayContaining(['TEMI_PRONTI']));
        expect(NOMI_DEI_TEMI.filter((nome) => costruito().js.includes(`"${nome}"`))).toStrictEqual([]);
        expect(costruito().aRichiesta.filter((pezzo) => NOMI_DEI_TEMI.some((nome) => pezzo.includes(`"${nome}"`)))).toStrictEqual([]);
    });

    it(`T1.3: esporta l'elenco e gli id, ogni lingua in un pezzo a richiesta suo, e l'ingresso pesa con gzip al più ${TETTO_DEI_TEMI} byte`, () => {
        expect(ingressoDeiTemi.esporta).toStrictEqual(['TEMI_PRONTI', 'temiPronti']);
        expect(NOMI_DEI_TEMI.filter((nome) => ingressoDeiTemi.js.includes(`"${nome}"`))).toStrictEqual([]);
        expect(NOMI_PER_LINGUA.map((nomi) => ingressoDeiTemi.pezzi.filter((pezzo) => nomi.every((nome) => pezzo.includes(`"${nome}"`))).length)).toStrictEqual([1, 1, 1]);
        expect(ingressoDeiTemi.pezzi).toHaveLength(3);
        expect(gzip(ingressoDeiTemi.js)).toBeLessThanOrEqual(TETTO_DEI_TEMI);
    });
});

// v5.35.0 (voce 4701): il tema del workspace su tutto il portale. Le derivazioni di `aspettoPubblico` e i due temi dei token stanno
// in un pezzo a richiesta, che la cornice chiede solo coi dati che portano un tema (`tema-a-richiesta.test.tsx`). Il suo tetto, con
// gzip, è la misura più 20: 3.133 misurati; 3.157 con gli stati del design system che restano quelli (voce 4702); 3.350 coi 24 colori
// della striscia delle carte del lotto 0609 nei due temi (voce 5195); 3.524 coi cinque temi pronti dei workspace, due colori per
// modo (voce 5511, richiesta 614).
const TETTO_DEL_TEMA = 3_544;

describe('il tema del workspace sta in un pezzo a richiesta suo (voce 4701)', () => {
    const app = [
        ['solo la cornice, dall\'ingresso per le app', () => soloCornice],
        ['la cornice e due componenti per nome', () => perNome],
        ['la stessa cornice, dall\'ingresso di sempre', () => diSempre],
    ] as const;

    it.each(app)(`«%s»: non nel JS d'ingresso, in un pezzo solo che non è un altro, al più ${TETTO_DEL_TEMA} byte con gzip`, (_nome, costruita) => {
        const pezzi = costruita().pezzi.filter((pezzo) => pezzo.includes(DEL_TEMA));

        expect(costruita().js).not.toContain(DEL_TEMA);
        expect(pezzi.map((pezzo) => [DELLA_CAMPANELLA, DELLA_RICERCA, DEI_RIMEDI, DEGLI_AVVISI, DELLA_TASTIERA].some((di) => pezzo.includes(di)))).toStrictEqual([false]);
        expect(gzip(pezzi[0] ?? '')).toBeLessThanOrEqual(TETTO_DEL_TEMA);
    });
});

// v5.57.0 (voce 4797): la sezione «Assistenti» della barra. La riga dell'assistente del modulo, coi suoi testi nelle tre lingue e
// la chiamata a /cornice/assistenti, sta in un pezzo a richiesta, che la cornice chiede solo nella barra di un modulo che ha un
// assistente (`assistenti-a-richiesta.test.tsx`). Il suo tetto, con gzip, è la misura più 20: 2.170 misurati. v5.118.0 (voce 5198,
// lotto 0610): 2.217, il testo intero della riga nel suggerimento (`title`), 2.197 misurati. Voce 0698 (richiesta 676): 2.257, con
// `h` e `cx` che la build mette in file loro, comuni a ingresso e pezzi, quando c'è anche il pezzo del filtro: il pezzo li importa, 2.237 misurati.
const TETTO_DEGLI_ASSISTENTI = 2_257;
const DEGLI_ASSISTENTI = '/cornice/assistenti';

describe('la sezione degli assistenti sta in un pezzo a richiesta suo (voce 4797)', () => {
    const app = [
        ['solo la cornice, dall\'ingresso per le app', () => soloCornice],
        ['la cornice e due componenti per nome', () => perNome],
        ['la stessa cornice, dall\'ingresso di sempre', () => diSempre],
    ] as const;

    it.each(app)(`«%s»: non nel JS d'ingresso, in un pezzo solo che non è un altro, al più ${TETTO_DEGLI_ASSISTENTI} byte con gzip`, (_nome, costruita) => {
        const pezzi = costruita().pezzi.filter((pezzo) => pezzo.includes(DEGLI_ASSISTENTI));

        expect(costruita().js).not.toContain(DEGLI_ASSISTENTI);
        expect(pezzi.map((pezzo) => [DELLA_CAMPANELLA, DELLA_RICERCA, DEI_RIMEDI, DEGLI_AVVISI, DELLA_TASTIERA, DEL_TEMA].some((di) => pezzo.includes(di)))).toStrictEqual([false]);
        expect(gzip(pezzi[0] ?? '')).toBeLessThanOrEqual(TETTO_DEGLI_ASSISTENTI);
    });
});

// v5.143.0 (voce 5205, lotto 0630, richiesta 547): il campo «Chiedi al <mestiere>» della barra in alto, l'`AssistantAsk` coi suoi
// testi nelle tre lingue, sta in un pezzo a richiesta suo, che la cornice chiede solo quando la pagina dà `chiedi` e il modulo ha un
// assistente (`chiedi-547.test.tsx`). Nel pezzo degli assistenti lo avrebbe portato da 2.197 a 5.653 byte anche a chi non lo usa.
// Il suo tetto, con gzip, è la misura più 20: 3.860 misurati (643 dall'ingresso di sempre, che ha già il design system); 3.901 dalla
// voce 0699, 3.881 misurati (i moduli comuni con l'ingresso cambiano quando il filtro esce dalla DataTable).
const TETTO_DEL_CAMPO = 3_901;
const DEL_CAMPO = 'Ask the front office';

describe('il campo «Chiedi» sta in un pezzo a richiesta suo (voce 5205)', () => {
    const app = [
        ['solo la cornice, dall\'ingresso per le app', () => soloCornice],
        ['la cornice e due componenti per nome', () => perNome],
        ['la stessa cornice, dall\'ingresso di sempre', () => diSempre],
    ] as const;

    it.each(app)(`«%s»: non nel JS d'ingresso né nel pezzo degli assistenti, in un pezzo solo, al più ${TETTO_DEL_CAMPO} byte con gzip`, (_nome, costruita) => {
        const pezzi = costruita().pezzi.filter((pezzo) => pezzo.includes(DEL_CAMPO));

        expect(costruita().js).not.toContain(DEL_CAMPO);
        expect(pezzi.map((pezzo) => [DEGLI_ASSISTENTI, DELLA_CAMPANELLA, DELLA_RICERCA, DEI_RIMEDI, DEGLI_AVVISI, DELLA_TASTIERA, DEL_TEMA].some((di) => pezzo.includes(di)))).toStrictEqual([false]);
        expect(gzip(pezzi[0] ?? '')).toBeLessThanOrEqual(TETTO_DEL_CAMPO);
    });
});

// Voce 6103 (richiesta 663, lotti 0687 e 0689): il nome del modulo accorciato sotto i 720 px si legge intero nel suggerimento del
// design system, attaccato da un pezzo a richiesta suo (`suggerimento.ts`) che chiede quello dei rimedi solo a finestra stretta
// (`nome-del-modulo.test.ts`). Nell'app che prende solo la cornice porta con sé l'`attachTooltip`; nell'ingresso di sempre, che ha
// già il design system, è il solo codice che attacca. Il suo tetto, con gzip, è la misura più 20: 3.055 misurati (349 dall'ingresso di sempre).
const TETTO_DEL_SUGGERIMENTO = 3_075;
const DEL_SUGGERIMENTO = ':scope > .zr-top-product';

describe('il suggerimento del nome del modulo sta in un pezzo a richiesta suo (voce 6103)', () => {
    const app = [
        ['solo la cornice, dall\'ingresso per le app', () => soloCornice],
        ['la cornice e due componenti per nome', () => perNome],
        ['la stessa cornice, dall\'ingresso di sempre', () => diSempre],
    ] as const;

    it.each(app)(`«%s»: non nel JS d'ingresso né in un altro pezzo, in un pezzo solo, al più ${TETTO_DEL_SUGGERIMENTO} byte con gzip`, (_nome, costruita) => {
        const pezzi = costruita().pezzi.filter((pezzo) => pezzo.includes(DEL_SUGGERIMENTO));

        expect(costruita().js).not.toContain(DEL_SUGGERIMENTO);
        expect(pezzi.map((pezzo) => [DEGLI_ASSISTENTI, DELLA_CAMPANELLA, DELLA_RICERCA, DEI_RIMEDI, DEGLI_AVVISI, DELLA_TASTIERA, DEL_TEMA, DEL_CAMPO].some((di) => pezzo.includes(di)))).toStrictEqual([false]);
        expect(gzip(pezzi[0] ?? '')).toBeLessThanOrEqual(TETTO_DEL_SUGGERIMENTO);
    });
});

// Sprint 106 · T1.1 (voce 3015, Decisione 20618 di zr-pm): nel JS d'ingresso resta l'italiano; inglese e spagnolo sono file a
// richiesta, uno per lingua, che la cornice chiede con `fetch` e il server del modulo precarica.
describe('nel JS d\'ingresso le lingue della cornice sono il solo italiano: inglese e spagnolo sono file a richiesta, uno per lingua (sprint 106 · T1.1)', () => {
    /** I testi che solo quella lingua ha, fra quelli di più di dieci caratteri: con spazi, così non sono nomi. */
    const soloDi = (dellaLingua: Record<string, string>, ...altre: Record<string, string>[]) =>
        Object.values(dellaLingua).filter((testo) => testo.length > 10 && testo.includes(' ') && altre.every((altra) => !Object.values(altra).includes(testo)));
    // Dalla `v5.41.0` (richiesta 398) i file di inglese e spagnolo hanno anche i testi della DataTable, sotto `DataTable`: contano
    // come gli altri, e nemmeno loro stanno nell'ingresso.
    const testiDi = (file: object): Record<string, string> =>
        Object.fromEntries(Object.entries(file).flatMap(([chiave, testo]) => (typeof testo === 'string' ? [[chiave, testo]] : Object.entries(testo as Record<string, string>).map(([sua, suo]) => [`${chiave}.${sua}`, suo]))));
    const [inglese, spagnolo] = [testiDi(fileInglese), testiDi(fileSpagnolo)];
    const soloItaliani = soloDi(italiano, inglese, spagnolo);
    // v5.12.0 (#4112, richiesta 295): un testo che l'`AppShell` porta già da sé, nelle tre lingue, entra col suo modulo, non coi
    // file delle lingue di zr-core: «You can search {sources}.» e «Aquí puedes buscar {sources}.», che la cornice ripete nei suoi file
    // perché la frase sia nella lingua della persona e non in quella della pagina. Si contano solo quelli che il design system non ha.
    const delDesignSystem = readFileSync('resources/zeiras/bundle.js', 'utf8');
    const soloInglesi = soloDi(inglese, italiano, spagnolo).filter((testo) => !delDesignSystem.includes(JSON.stringify(testo).slice(1, -1)));
    const soloSpagnoli = soloDi(spagnolo, italiano, inglese).filter((testo) => !delDesignSystem.includes(JSON.stringify(testo).slice(1, -1)));
    const app = [
        ['solo la cornice, dall\'ingresso per le app', () => soloCornice],
        ['la cornice e due componenti per nome', () => perNome],
        ['la stessa cornice, dall\'ingresso di sempre', () => diSempre],
    ] as const;

    it.each(app)('«%s»: l\'ingresso ha i testi dell\'italiano e nessuno dell\'inglese o dello spagnolo', (_nome, costruita) => {
        expect(soloItaliani.length).toBeGreaterThan(20);
        expect(soloItaliani.filter((testo) => !costruita().js.includes(JSON.stringify(testo).slice(1, -1)))).toStrictEqual([]);
        expect([...soloInglesi, ...soloSpagnoli].filter((testo) => costruita().js.includes(JSON.stringify(testo).slice(1, -1)))).toStrictEqual([]);
    });

    it.each(app)('«%s»: inglese e spagnolo sono due file `.json` con l\'impronta nel nome, ognuno con la sua lingua sola', (_nome, costruita) => {
        const lingue = costruita().lingue;
        const diChi = (testo: string) => [soloInglesi.some((uno) => testo.includes(uno)) && 'en', soloSpagnoli.some((uno) => testo.includes(uno)) && 'es', soloItaliani.some((uno) => testo.includes(uno)) && 'it'].filter(Boolean);

        expect(Object.keys(lingue).map((nome) => nome.replace(/-[\w-]{8,}\.json$/, '-<impronta>.json')).sort()).toStrictEqual(['assets/en-<impronta>.json', 'assets/es-<impronta>.json']);
        expect(Object.entries(lingue).map(([nome, testo]) => [nome.slice(7, 9), diChi(testo)])).toEqual(expect.arrayContaining([['en', ['en']], ['es', ['es']]]));
    });
});

describe('l\'ingresso per le app esporta gli stessi nomi dell\'ingresso di sempre, tranne Zeiras (T2.4)', () => {
    it('nel build: né un nome di meno né uno di più', () => {
        expect(ingressoDiSempre.esporta).toContain('Zeiras');
        expect(ingressoPerLeApp.esporta).toEqual(ingressoDiSempre.esporta.filter((nome) => nome !== 'Zeiras'));
    });

    it('nel testo dei due file: gli stessi nomi, tipi compresi', () => {
        expect(nomiNelTesto('resources/js/index.ts')).toContain('Zeiras');
        expect(nomiNelTesto('resources/js/app.ts')).toEqual(nomiNelTesto('resources/js/index.ts').filter((nome) => nome !== 'Zeiras'));
    });

    it.each(['Zeiras', 'React'])('non scrive window.%s, nemmeno in un\'app: l\'ingresso di sempre sì, una volta', (globale) => {
        expect(scritture(ingressoPerLeApp.js, globale)).toBe(0);
        expect(scritture(soloCornice.js, globale)).toBe(0);
        expect(scritture(ingressoDiSempre.js, globale)).toBe(1);
        expect(scritture(diSempre.js, globale)).toBe(1);
    });
});

describe('chi installa come oggi non paga niente in più (T1.4)', () => {
    it('nel build dell\'ingresso di sempre il testo di un componente sta una volta sola', () => {
        expect(volte(ingressoDiSempre.js, 'Qual è il trucco?')).toBe(1);
    });

    // Lettura della PR #56, R2: il confronto è fra due build fatte qui, non con un numero scritto a mano.
    it('e il design system dal modulo non pesa, con gzip, più di 629 byte in più che dal bundle (0,5 KB dal tag v1.14.0 alla v5.142.0; 606 coi lotti 0630 e 0631, voci 5205 e 5206; il lotto 0634, voce 5306, la misura più 20): due build fatte qui', () => {
        // Le due build portano davvero il design system intero, ognuna una volta: altrimenti il confronto non direbbe niente.
        expect([dalBundle, dalModulo].map((costruita) => DI_ALTRI.map((testo) => volte(costruita.js, testo)))).toStrictEqual([[1, 1, 1], [1, 1, 1]]);
        expect(gzip(dalBundle.js)).toBeGreaterThan(20 * 1024);
        expect(gzip(dalModulo.js)).toBeLessThanOrEqual(gzip(dalBundle.js) + MARGINE_DEL_MODULO);
    });
});

describe('i pesi che il README dice sono quelli misurati qui, e la sua ricetta dice il vero (T2.5)', () => {
    it('la ricetta del README per sapere se il passaggio è completo risponde 0 dall\'ingresso per le app e 1 dall\'ingresso di sempre', () => {
        const scritta = /grep -rhoE --include='\*\.js' '([^']+)' public\/build/.exec(readFileSync(delRepo('README.md'), 'utf8'));
        const ricetta = new RegExp(scritta?.[1] ?? 'la ricetta non c\'è', 'g');

        expect([...soloCornice.js.matchAll(ricetta)]).toHaveLength(0);
        expect([...perNome.js.matchAll(ricetta)]).toHaveLength(0);
        expect([...diSempre.js.matchAll(ricetta)]).toHaveLength(1);
    });

    it.each([
        ['solo la cornice, dall\'ingresso per le app', () => soloCornice],
        ['la cornice e due componenti per nome', () => perNome],
        ['la stessa cornice, dall\'ingresso di sempre', () => diSempre],
    ])('«%s»: i quattro numeri della sua riga, in KB, senza e con gzip: il JS d\'ingresso e i pezzi a richiesta (sprint 30 · T1.10)', (nome, misurato) => {
        const [intero, compresso, aRichiesta, aRichiestaCompressi, ...altri] = pesiNelReadme(nome);
        const pezzi = misurato().aRichiesta;

        expect(intero).toBeCloseTo(inKb(Buffer.byteLength(misurato().js)), 0);
        expect(compresso).toBeCloseTo(inKb(gzip(misurato().js)), 0);
        expect(aRichiesta).toBeCloseTo(inKb(pezzi.reduce((somma, pezzo) => somma + Buffer.byteLength(pezzo), 0)), 0);
        expect(aRichiestaCompressi).toBeCloseTo(inKb(pezzi.reduce((somma, pezzo) => somma + gzip(pezzo), 0)), 0);
        expect(altri).toStrictEqual([]);
    });
});

// Sprint 68 · T1 (voce #1399, Decisione 15190 di zr-pm). La barra minima di chi non ha i dati della cornice è PROVVISORIA (il
// design system non ha la sua) e un pezzo a richiesta: il layout la chiede con `import()` solo quando la cornice non c'è. Nel
// JS d'ingresso non c'è il suo codice, e l'app che prende solo la cornice (il tetto di 17.934) non cambia.
describe('la barra minima di chi non ha i dati: un pezzo a richiesta, mai nel JS d\'ingresso (sprint 68 · T1.4)', () => {
    it('nell\'app che prende il layout il suo codice non sta nel JS d\'ingresso ma in un pezzo a richiesta solo, che non è quello della campanella, della ricerca né dei rimedi', () => {
        expect(volte(conIlLayout.js, DELLA_BARRA)).toBe(0);
        expect(conIlLayout.pezzi.filter((pezzo) => pezzo.includes(DELLA_BARRA)).map((pezzo) => [pezzo.includes(DELLA_CAMPANELLA), pezzo.includes(DELLA_RICERCA), pezzo.includes(DEI_RIMEDI)])).toStrictEqual([[false, false, false]]);
    });

    it('il pezzo è chiesto dal layout fra virgolette dentro `import(`, e l\'app che prende solo la cornice non lo porta', () => {
        expect([...conIlLayout.js.matchAll(/import\(([\x22\x27\x60])(.+?)\1/g)].map(([, , nome = '']) => nome.replace(/-[\w-]{8,}\.js$/, '-<impronta>.js')).filter((nome) => nome.startsWith('./barra'))).toStrictEqual(['./barra-<impronta>.js']);
        expect(soloCornice.pezzi.filter((pezzo) => pezzo.includes(DELLA_BARRA))).toHaveLength(0);
        expect(volte(soloCornice.js, DELLA_BARRA)).toBe(0);
    });

    // Patch v2.24.1. Con il JSX il pezzo importava `react/jsx-runtime`: nella build di un frontend che porta React dentro, quel modulo
    // diventava un chunk a sé (612 byte con gzip), perché il pezzo lo chiede senza il resto di React. Misurato su zr-crm: +278 byte, non +110.
    it('il pezzo non importa niente, nemmeno `react/jsx-runtime`: `createElement` glielo dà il layout (patch v2.24.1)', () => {
        const [barra = ''] = conIlLayout.pezzi.filter((pezzo) => pezzo.includes(DELLA_BARRA));

        expect(barra).not.toBe('');
        expect(barra).not.toMatch(/\bimport\b[^()]*?\bfrom\s*[\x22\x27\x60]/);
        expect(barra).not.toContain('react/jsx-runtime');
    });

    // Dalla v5.2.0 (#3847) 460: la barra che va a capo invece di scorrere di lato, a 320 px col testo al 200%; 440 misurati, la
    // misura + 20, Decisione 25217 di zr-pm-74 (14/11). Lo spazio sopra e sotto le righe costa 17 byte (423 senza), e senza le
    // voci che vanno a capo stanno a filo del bordo della barra: non vanno bene.
    it('il pezzo pesa, con gzip, al più 460 byte (420 dalla v2.24.1, 463 fino alla v2.24.0)', () => {
        const [barra = ''] = conIlLayout.pezzi.filter((pezzo) => pezzo.includes(DELLA_BARRA));

        expect(barra).not.toBe('');
        expect(gzip(barra)).toBeLessThanOrEqual(460);
    });

});
