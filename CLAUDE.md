# zr-core — la cornice comune di Zeiras

**Prima azione di ogni sessione: la skill `ma-dev`** (contratto di sviluppo: i test girano in CI, non in
locale). **Poi la skill `zr-design-system`**: all'avvio controlla se il design system di Zeiras è cambiato, e se è
cambiato riallinei la copia derivata che sta qui dentro.

`zr-core` è il **pacchetto** (`zeiras/zr-core`, Composer) che porta a ogni frontend di Zeiras la cornice dell'app: lo
stesso ruolo di `zr-auth` per l'ingresso, ma per ciò che si vede. Niente sito, niente database, niente Redis: si
installa dentro i frontend — `zr-home` per primo (la Dashboard sta nell'`AppShell` senza `product`), poi `zr-board` e gli
altri moduli, con `product="<id>"`. Nessun frontend ricostruisce o modifica la cornice nel proprio codice. Forma e
decisioni: la spec di zr-core (il percorso è nel prompt di partenza) — si legge, non si riscrive; se una cosa non
torna, la dici a zr-pm (vedi «A chi chiedi»). Il primo lavoro è nel prompt di partenza,
`prompts/zr-core-build.md` (non versionato).

## Cosa scrive questa sessione
- **I componenti React della cornice**: `AppShell` (sidebar, menu Moduli esteso o chiuso, topbar, percorso), il
  selettore «Azienda › workspace», la ricerca (Ctrl/Cmd+K), la campanella delle notifiche, il menu del profilo, il menu
  «+». Sono una copia **derivata** dal design system: non si modificano a mano, si riallineano. Accanto alla `Cornice`, la
  cornice dello staff (`CorniceDelloStaff`, dalla `v3.16.0`) e, dalla `v4.13.0`, quella di chi è solo cliente (`CorniceDelCliente`,
  coi dati di `Cornice::datiDelCliente()`, per «Il mio spazio» di zr-home). Dalla `v5.1.0` (#3813) anche `CampoFile`, il campo file con la zona di
  rilascio: provvisorio, coi soli pezzi del design system, finché la richiesta 264 non porta il suo.
- **Il design system nella build**, una copia sola per app (quella di zr-core: il frontend non ne tiene una sua). I
  componenti sono un modulo ES generato dal `bundle.js` del design system (`resources/js/zeiras/componenti.js`, vedi «Stack
  e CI»): il bundle non si importa più. Gli ingressi sono due: quello di sempre (`resources/js`) dà `Zeiras`, il design
  system intero, e lo scrive in `window.Zeiras`, con `window.React`; quello per le app (`resources/js/app`, dalla `v1.15.0`)
  dà la cornice senza `Zeiras`, e nella build del frontend entra solo ciò che usa. Dalla `v2.0.0` le tre funzioni per le
  pagine che mostrano le notifiche hanno un ingresso loro, `resources/js/frasi`, e dalla `v3.0.0` anche la quarta,
  `destinazioneDellaNotifica`. Dalla `v5.16.0` (#4225) l'aspetto delle pagine pubbliche ha il suo, `resources/js/aspetto`
  (`PaginaPubblica`, `aspettoPubblico`, `rapportoDiContrasto`; in PHP `Zeiras\Core\Aspetto\Contrasto`), tetto 2.539 B con gzip in
  `peso.test.ts` (la misura + 20). I font, dalla `v3.15.0`,
  arrivano dal pacchetto e non da Google Fonts (#2945): i woff2 e le licenze OFL in `resources/fonts/`, le `@font-face` in
  `resources/css/font.css`, che `resources/css/bundle.css` e `zeiras.css` importano al posto dell'`@import` di Google; la CSP di
  tutti ha `font-src 'self'`. Dalla `v4.0.0` Google è fuori dalla CSP di tutti (#2946, maggiore: stringe). Dalla `v4.32.0` (#3534) i due importano, sotto i
  font, anche `resources/css/movimento.css`, scritto a mano: con `prefers-reduced-motion: reduce` nessuna transizione (righe MV di
  `uat-cornice`). Dalla `v4.33.0` (#3535) anche `resources/css/avanzamento.css`, la barra d'avanzamento di Inertia coi token
  (`includeCSS: false` nel modulo; righe AV di `uat-cornice` con `--barra`). Dalla `v4.35.0` (#3887) anche `resources/css/rimedi.css`, i rimedi provvisori al CSS del design system finché il
  design system non porta la richiesta che li toglie (il primo: il titolo della SectionCard che va a capo, richiesta 290; il secondo, #3888: lo `scroll-padding` dei contenitori che scorrono, richiesta 278; #3889: i contorni coi colori forzati e il campo Cerca, richieste 288 e 279; #3890: le azioni della barra sotto la ricerca aperta, richiesta 283; dalla `v5.0.0` #3891: l'anello del fuoco nel Toast, richiesta 291; dalla `v5.5.0` #3948-#3951: le aree da 44 px al tocco, richieste 272, 273, 242 e 298, e #4055-#4057: il contesto del DetailPanel che va a capo, l'ordinamento della DataTable e le azioni del pannello al tocco, richieste 302, 304 e 305; dalla `v5.7.0` (#4089) questi tredici, con la 292, li porta il design system, lotto 0529, e restano 283, 293, 294 e 299; dalla `v5.8.0` (#4095) esce anche la 283, lotto 0530, e restano 293, 294 e 299). Dalla `v4.34.0` (#3723) c'è anche
  `resources/css/assistenza.css`, la fascia di assistenza come nel design di admin: una barra citrus sopra l'`AppShell`, fuori dal
  contenuto (la cornice mette l'`AppShell` in un contenitore solo in assistenza; il pulsante «Termina e torna al backoffice»). Non
  lo importano i due CSS ma il pezzo degli avvisi (`resources/js/avvisi.ts`): arriva solo in assistenza (zr-pm-74, 14/11). Dalla `v5.0.0` (#3538) le regole del design system in quei CSS stanno in `@layer zeiras`, sotto la riga
  dell'ordine degli strati in testa (`ORDINE_DEGLI_STRATI` di `scripts/componenti-genera.mjs`, provata in vitest con una build vera di Tailwind 4), e i rimedi
  con loro (`@import './rimedi.css' layer(zeiras);`).
- **Il registro dei prodotti**: per ogni prodotto codice, icona (un nome del set Zeiras), tono, indirizzo, «Presto»; il
  nome sta nelle traduzioni, perché si traduce (decisione 5926).
  È di zr-core, non del backoffice.
- **Le traduzioni della cornice**: due file per lingua, i testi della cornice e le frasi delle notifiche (che la cornice
  chiede con `fetch` quando si apre la campanella) — italiano, spagnolo, inglese per partire, e le lingue si devono
  poter aggiungere; se un testo manca si mostra l'inglese (le frasi delle notifiche, dalla `v4.30.0`, e i testi della
  cornice, dalla `v4.31.0`, non mancano mai: ogni lingua li ha tutti, lo controlla la CI, e la cornice chiede solo il file
  della lingua). Nessun testo scritto nel codice. Accanto, coi pezzi a richiesta che
  li leggono, i testi delle risorse della ricerca (`resources/lingue/ricerca/`, dalla `v3.6.0`) e quelli dei due avvisi della
  cornice ridotta (`resources/lingue/avvisi/`, dalla `v3.7.0`).
- **La parte server**: ciò che serve al frontend per dare alla cornice i dati della persona — chi è, la sua lingua, le
  sue aziende e i suoi workspace (con lo slug), i prodotti attivi nel workspace, il numero di notifiche. Si leggono
  **solo** dalle API `/v1` di `zr-backoffice`, col gettone, attraverso `zr-auth`.
- **Le intestazioni di sicurezza**: una classe sola per tutti i frontend, `Zeiras\Core\Http\IntestazioniSicurezza` — HSTS, la
  CSP di tutti, `Referrer-Policy`, `Permissions-Policy`, `nosniff`. zr-core non la registra da sé: la registra il frontend,
  prima dei middleware globali. Le sorgenti che un modulo aggiunge alla CSP stanno nel suo `config/zr-core.php`, e solo lì.
  Ogni modifica della classe o di `config/zr-core.php` passa da una revisione di sicurezza prima del tag; un cambio alle
  intestazioni comuni non esce in una versione di correzione: minore con l'annuncio se allarga, maggiore se stringe.
- **Gli host fidati**: `Zeiras\Core\Http\HostFidati` (dalla `v1.19.0`) — a una richiesta per un host che non è quello di
  `APP_URL` risponde `400`. Come le intestazioni non si registra da sé: la registra il frontend, in coda ai middleware
  globali (`append`), e quindi dopo i globali di Laravel (CORS, manutenzione), che rispondono prima di lui.

## Cosa NON fa
- **Niente dati salvati**: il pacchetto non ha tabelle. Un dato o un'operazione che manca si chiede a `zr-backoffice`,
  un metodo alla volta, con la skill `zr-start-flow`. Il backoffice è **agnostico**: manda dati di dominio, mai grafica,
  icone, nomi da mostrare o indirizzi — quelli li dicono il registro e le traduzioni di zr-core.
- **Le pagine**: quelle di un prodotto e la navigazione sotto il suo pulsante sono dell'agente del prodotto; accesso,
  Dashboard, notifiche, account, azienda e workspace come pagine sono di `zr-home`.
- **Il contenuto del design system**: lo cambia solo Luciano. Un frontend che vuole cambiare la cornice lo chiede a te;
  ciò che tocca il design system lo porti a zr-pm, che lo porta a Luciano.
- **Infrastruttura e segreti**: non li fai tu; a chi e come si chiedono lo dice il prompt di partenza.

## A chi chiedi
Le decisioni — priorità, GO, scelte di prodotto, accettazioni — non le chiedi a Luciano: le chiedi a **zr-pm**, l'agente
PM di Zeiras, con un messaggio alla sua sessione (`ListAgents`: il nome comincia con `zr-pm`), e la tua attesa si scrive
`⏸ ATTESA: zr-pm`. Le regole di business e di flusso operativo le decide Luciano, ma passano anche loro da zr-pm: è lui
che le porta a Luciano. Il design system su Claude Design lo cambia solo Luciano, ed è lui ad avvisarti quando lo cambia;
una richiesta di cambiarlo la mandi a zr-pm.

## Repo pubblico
Nessun segreto e nessun indirizzo interno — IP, nomi di server, percorsi di chiavi, canali di monitoraggio — né nel
codice, né nei test, né in questo file, che è pubblico come il resto. I fatti operativi (board, chiave, server) stanno nel
prompt di partenza e nelle skill. La CI ferma i segreti nelle forme che conosce — PHP, `.env`, chiavi (`.github/nessun-segreto.sh`) —, non in TypeScript
né in JSON: il pacchetto non ha bisogno di segreti per costruzione (riceve tutto dall'app che lo installa), e se te ne
serve uno è un segnale di progetto sbagliato. Il resto dipende da te.

## Stack e CI
- PHP 8.4 (`config.platform.php` fissato), provider Laravel 13 trovato da solo
  (`extra.laravel.providers`), Testbench 11, Pest 4, Larastan livello 5, Pint; React 19, TypeScript 7, Vite 8, vitest 5.
- CI (`.github/workflows/ci.yml`): `composer validate`, nessun segreto, lo zip del pacchetto, sintassi PHP, Pint, PHPStan,
  `npm ci` + `tsc --noEmit` (due volte: col `tsconfig.json` e con `tsconfig.stretto.json`, le nove opzioni più strette sui sorgenti
  che si installano e sulle pagine di prova) + vitest + build + pagine di prova, la favicon rigenerata e confrontata (`npm run favicon -- --controlla`), il modulo dei componenti rigenerato e confrontato (`npm run componenti -- --controlla`), le variabili dei token rigenerate e confrontate (`npm run token -- --controlla`, dalla `v3.13.0`; dalla `v5.0.0` anche il tema di Tailwind 4, `resources/css/zeiras-tailwind.css`, #3536, provato in vitest con una build vera di `tailwindcss`; dalla `v5.16.0` anche i due temi delle pagine pubbliche, `resources/aspetto/temi.json`, #4225), Pest. Nessun `composer.lock` nel repo (è una libreria).
  Rossa = non si tagga.
- `zeiras/zr-auth` `^0.12.141`: la CI fa due giri per ogni versione minore accettata, uno con l'ultima patch e uno con la più
  bassa che il vincolo accetta (la legge da `composer.json`), e il verde è di tutti i giri (dalla `v1.4.0` la minore è una:
  la cornice chiama `Sessione::aggiorna`, che c'è dalla 0.12). Una minore nuova entra in `composer.json` e nella matrice di
  `ci.yml` insieme; il vincolo non scende sotto una patch che nessun giro ha provato col codice che la usa, né sotto quella che la cornice
  chiede per stare sicura (dalla `v2.16.0` la 0.12.31: la richiesta rimandata della cornice in due dati la protegge
  `SessioneChiusa`, che c'è da quella); dalla `v2.19.0` dalla 0.12.41, perché il codice e i casi della cornice usano
  `SoloDallaPersona` e `Persona`, che ci sono da quella; dalla `v4.1.0` dalla 0.12.120, perché la rotta della foto usa
  `Api::immagine`, che c'è da quella; dalla `v4.5.2` dalla 0.12.128, perché `ConGettone` ricorda il ritorno solo per le
  navigazioni e la foto chiesta da un `<img>` a sessione scaduta non diventa la pagina di ritorno (decisioni di zr-pm); dalla
  `v4.22.0` parte dalla 0.12.139, perché ogni pagina con la cornice legge `accessi.corrente.mostra` e il backoffice finto di
  zr-auth, nei test dei moduli, lo conosce da quella (revisione dello sprint 115); dalla `v4.24.0` dalla 0.12.141, perché il
  codice dell'«Accedi come» arriva al modulo solo da un POST del pannello dello staff (Decisione 22413).
- `favicon.ico` e `apple-touch-icon.png` (`resources/favicon/`) escono da `npm run favicon`, dalla favicon del design system
  (`resources/zeiras/logos/zeiras-favicon.svg`): non si ritoccano a mano, e a un riallineamento che cambia la favicon si
  rigenerano nello stesso commit.
- `resources/js/zeiras/componenti.js` esce da `npm run componenti`, dal bundle del design system (`resources/zeiras/bundle.js`): gli
  stessi componenti come modulo ES, esportati per nome, da cui li prendono la cornice e `Zeiras`. Dalla `v4.30.0` (#3511) `componenti.js` ri-esporta soltanto: ogni nome registrato ha un modulo suo, `resources/js/zeiras/<Nome>.js`, e una riga che serve a più nomi sta in `resources/js/zeiras/interni/`, una volta sola (uno stato, come il contatore di `useId`, non si copia); dalla `v5.9.0` (lotto 0531) un nome a cui il bundle dà una proprietà sta in `interni/` e il suo modulo gliela dà (`interni/Avatar.js` è l'`Avatar`, `Avatar.js` gli aggiunge `Avatar.Stack`): chi usa l'`Avatar` dentro un componente non porta l'`AvatarStack` (zr-pm-a0, 21/11); `sideEffects` del `package.json` dice alla build che i moduli JS non hanno effetti (prima: `MentionField.js` dalla `v3.1.0`, `AddressField.js` dalla `v3.2.0`, `Alert.js` dalla `v4.8.1`, coi soli elenchi `A_PARTE` e `NEL_GRUPPO`). Dalla `v3.3.0` esce di lì anche il CSS diviso da `bundle.css`: `resources/css/zeiras.css` (il bundle senza i blocchi di MentionField e AddressField, elenco `STILI_A_PARTE`) e `resources/css/zeiras/{MentionField,AddressField}.css`, che il modulo di ognuno importa (quale lo dicono le classi che usa). Non si ritocca a mano, e a un
  riallineamento che cambia il bundle si rigenera nello stesso commit; se il bundle ha un'altra forma lo script si ferma e si
  riallinea lo script.
- I pesi che il README dice (la tabella delle tre app di prova) sono quelli che misura `resources/js/peso.test.ts`, entro mezzo
  KB: un aggiornamento degli strumenti della build (Vite, il plugin di React) può spostarli, e allora il caso è rosso e i
  numeri del README si riscrivono dalla misura. Quanto costa il modulo dei componenti rispetto al bundle si prova lì con due
  build fatte nel caso, mai con un numero scritto a mano.
- Il JS d'ingresso dell'app che prende solo la cornice ha un tetto, nello stesso file: 20.874 byte con gzip (dalla `v2.11.5`:
  ciò che pesa quando i dati di esempio e i formattatori dei numeri del design system sono usciti dall'ingresso, con le
  correzioni degli sprint 50 e 52 dentro, e niente oltre: decisione di zr-pm; dalla `v2.20.0` 30 byte in più, l'impronta di
  zr-auth in `X-Zr-Persona`: eccezione di zr-pm per la sicurezza fra persone; dalla `v2.20.1` altri 7, l'impronta della cornice che chiede, stessa eccezione: nota 13713; dalla `v2.22.0` altri 49, il design system nuovo (37) e Finanze nel registro e nelle tre lingue (12): eccezione di zr-pm, 21/10; dalla `v2.25.0` altri 25, per #2151, #2210 e il collegamento dei clic della barra a `naviga` (#2033): eccezione di zr-pm, Decisione 15231; dalla `v2.25.2` altri 18, il nome del contenuto nelle tre lingue e al cambio di lingua (#2394): eccezione di zr-pm, Decisione 15823; dalla `v2.25.3` altri 16, la riga del registro che apre il contatto dal credito sotto zero: eccezione di zr-pm, Decisione 16110, e se una patch libera byte nel registro il tetto riscende; dalla `v3.0.0` 456 in meno: le righe delle destinazioni delle notifiche, con la funzione che le legge, stanno nel pezzo della campanella, Decisione 16181; dalla `v3.2.3` 17 in più: il modulo spento che non si mostra a chi non può attivarlo, #2544: eccezione di zr-pm, Decisioni 16812 e 16828; dalla `v3.6.0` 80 in più: l'invito della ricerca nomina le prenotazioni e i calendari di Bookings dove Bookings è attivo, #2549: eccezione di zr-pm, la misura vera; e altri 75: la ricerca in caricamento dal tasto, #2062, l'ora corta, #2718, e il nome del «+», #2719: Decisione 18231; e altri 25: il colore scelto del workspace, #2730, la misura + 20 per eccezione di zr-pm; e altri 25 fino a 17.700: la ricerca che non resta in caricamento quando si incolla la parola che c'era, #2062, la misura + 20, l'ultimo rialzo senza contropartita: dal prossimo byte in più zr-pm vuole prima la proposta di cosa togliere dall'ingresso, per esempio spostandolo in un pezzo a richiesta; dalla `v3.7.0` 404 in meno, 17.296, l'ingresso a 17.276 più 20: i testi dei due avvisi della cornice ridotta
  sono usciti dall'ingresso, nel pezzo a richiesta degli avvisi, zr-pm 26/10: «sotto i 17.400 togliendo peso», e il tetto è la misura più 20: il margine sta nel peso tolto, chi lo usa porta la
  sua misura; dalla `v3.8.1` 40 in più, 17.336: il pezzo degli avvisi che non è arrivato si richiede, R5 della revisione 381, sì di zr-pm 26/10; dalla `v3.9.0` 123 in meno, 17.213: i testi dei codici della ricerca nel pezzo della ricerca, la misura + 20, Decisione 18762; dalla `v4.2.0` 360 in più, 17.573: il design system ds-1793813518-fdc2 (+352) e la foto nella cornice (+8), la misura + 20 senza contropartita, Decisione 20570; dalla `v4.4.0` 693 in meno, 16.880: nell'ingresso solo l'italiano, inglese e spagnolo file a richiesta col loro tetto, 948 e 1.071 B, la misura + 20, Decisione 20618; dalla `v4.7.0` 308 in più, 17.188: il lotto 0512 del design system, la misura + 20, Decisione 21046, e l'Alert della cornice ridotta che esce in una voce sua lo fa riscendere; dalla `v4.8.0` 378 in più, 17.566: il lotto 0513 del design system, la misura + 20, sì di zr-pm 05/11, e la #3055 subito dopo lo fa riscendere; dalla `v4.8.1` 110 in meno, 17.456: l'Alert dell'avviso della cornice ridotta nel pezzo degli avvisi, dal suo modulo, la misura + 20, Decisione 21220; dalla `v4.9.0` 55 in più, 17.511: il lotto 0514 del design system, la misura + 20, sì di zr-pm 05/11 senza contropartita; dalla `v4.10.0` 411 in più, 17.922: i lotti 0515 e 0516, coi testi comuni in tre lingue, la misura + 20, sì di zr-pm 05/11; la contropartita dei «Chiudi» doppi non ha liberato niente, la cornice non ne ha; dalla `v4.11.0` 247 in più, 18.169: il design system 1793914149-8632, «Il mio spazio» dentro l'AppShell, la misura + 20, sì di zr-pm 05/11 senza contropartita; dalla `v4.17.0` 420 in più, 18.589: il lotto 0517, coi rimedi delle righe 6/13/14/27/29/30/98 tolti, la misura + 20, Decisione 22019; dalla `v4.18.0` 547 in più, 19.136: il lotto 0518, coi rimedi delle righe 5/46/56 tolti dall'ingresso, Decisione 22074, e la contropartita nei pezzi: rimedi 1.507, tastiera 1.576, ricerca 1.797, ognuno la misura + 20; dalla `v4.20.0` 146 in più, 19.282: i lotti 0520 e 0521, con le due chiamate che segnano lette nel pezzo della campanella, `resources/js/letture.ts`, Decisione 22247; dalla `v4.22.0` 112 in più, 19.394: l'assistenza della #2909, la campanella che non scrive e la condizione della fascia, che coi suoi testi sta nel pezzo degli avvisi, la misura + 20, Decisione 22312; dalla `v4.25.0` 40 in più, 19.434: «Il mio spazio» nella cornice dei membri, la prop `spazio` con la sua condizione, coi testi e il clic nel pezzo degli avvisi, la misura + 20, Decisione 22468; dalla `v4.26.0` 238 in più, 19.672: i lotti 0522 e 0523 del design system, coi rimedi delle righe 4 e 136 tolti dal pezzo dei rimedi, la misura + 20, sì di zr-pm-07 07/11; dalla `v4.30.0` 73 in meno, 19.599: un modulo per componente, #3511, la misura + 20; dalla `v4.31.0` 92 in più, 19.691: il solo file della lingua della persona, senza l'inglese, #3530 (−8), e il lotto 0527 del design system, senza il riquadro del piano, la misura + 20, sì di zr-pm-07 10/11, coi file di inglese e spagnolo a 938 e 1.059 B; dalla `v4.32.0` 28 in più, 19.719: il menu Moduli dell'ospite, #3686, la misura + 20, sì di zr-pm-97 13/11; dalla `v4.34.0` 121 in più, 19.840: il codice che carica il CSS dei pezzi, con gli stili della fascia di assistenza nel pezzo degli avvisi e non nel CSS di ogni pagina, #3723, la misura + 20, sì di zr-pm-74 14/11; dalla `v4.35.0` 109 in più, 19.932: il link alla privacy per la verifica Google nel menu del profilo, #3753, la misura + 20, Decisione di zr-pm-cc 13/11, coi file di inglese e spagnolo a 977 e 1.103 B; dalla `v5.6.0` 116 in meno, 19.816: gli spazi degli assistenti nell'`AppShell` (+105, #4088) e l'ora corta delle notifiche nel pezzo della campanella (−222), la misura + 20, zr-pm-a0 21/11; dalla `v5.8.0` 900 in più, 20.716: il lotto 0530, le azioni del modulo nel cassetto a 320 px (283) col fuoco ad «Apri il menu», la misura + 20, sì di zr-pm-a0 21/11; dalla `v5.12.0` 158 in più, 20.874: il lotto 0534 e le fonti della ricerca nel pannello senza risultati, #4112, richiesta 295, la misura + 20). Fuori dall'ingresso stanno cinque pezzi a richiesta, ognuno col suo tetto: ciò che compone le righe delle notifiche e carica le
  frasi (`resources/js/campanella.ts`, tetto 1.969 dalla `v3.0.0`, 1.985 dalla `v3.2.2`: +16 per la riga che apre il preventivo, Decisione 16510; 1.988 dalla `v3.5.0`: +3, solo le impronte dei file delle frasi nel nome, codice invariato, zr-pm 25/10; 2.201 dalla `v3.6.0`: le tre righe di Bookings e la data delle notifiche, #2548, la misura vera per eccezione di zr-pm; 2.222 nella stessa: +1 di impronte col colore del workspace, #2730, più 20, zr-pm 26/10; 2.290 dalla `v3.6.1`: le destinazioni delle scadenze di una scheda, del promemoria di una To-do e dell'invito accettato (61 byte di righe, 7 per la Dashboard), la misura + 20, zr-pm 26/10; 2.330 dalla `v4.16.0`: +22, il titolo del Gate per esito, #3302, la misura + 20, sì di zr-pm-07 06/11; 2.592 dalla `v4.20.0`: le due chiamate che segnano lette, uscite dall'ingresso, la misura + 20, Decisione 22247; 2.729 dalla `v4.23.0`: le quattro righe delle notifiche da cliente, l'indirizzo che le apre in «Il mio spazio» e le letture con le rotte del cliente, che la `CorniceDelCliente` prende dal pezzo, la misura + 20, sì di zr-pm-07 06/11; 2.685 dalla `v4.30.0`: le frasi della sola lingua della pagina, senza l'inglese, #3511, la misura + 20, Decisione 23057; 2.741 dalla `v5.4.0`: i due avvisi di Finanze, #3569, la misura + 20, regola di zr-pm-74 sotto 1 kB (17/11); 2.949 dalla `v5.6.0`: l'ora corta delle notifiche uscita dall'ingresso, #4088, la misura + 20, regola di zr-pm-74 sotto 1 kB; porta anche le righe delle destinazioni delle notifiche, `resources/registro/notifiche.json`; chiesto all'apertura della campanella: nessun ingresso riesporta niente da lì), la
  ricerca (`resources/js/ricerca.ts`, tetto 1.004, 1.538 dalla `v3.6.0`, 1.561 dalla `v3.8.0` per le sole impronte dei nomi, più 20, 1.708 dalla `v3.9.0`: +147, i testi dei codici dei risultati usciti dall'ingresso, la misura + 20, Decisione 18762; 1.867 dalla `v3.10.0`: +159, la zona che dice quanti risultati, #2801, la misura + 20, opzione A di zr-pm-07; 1.797 dalla `v4.18.0`: il lotto 0518 porta nell'`AppShell` la zona del numero, la misura + 20, Decisione 22074; le risorse di Bookings da `resources/registro/ricerca.json` e i loro testi da `resources/lingue/ricerca/`, #2549; chiesta al primo fuoco nel campo della ricerca o alla prima parola: nemmeno da lì un
  ingresso riesporta niente) e i rimedi provvisori di tastiera (`resources/js/rimedi.ts`, tetto 1.327 dalla `v2.22.1`: +99 per C1 e C2, Decisione 14804; 1.450 dalla `v2.25.0`: +123 per #2033 e #2344, zr-pm 22/10, nota 15310; 1.666 dalla `v2.25.2`: +216 per #2394, il contenuto che scorre nel giro del Tab, Decisioni 15823 e 15827; 1.768 dalla `v3.4.0`: +102 per #2627, il pannello delle notifiche senza punti di riferimento e la barra in alto sotto la ricerca, Decisione 17522; 1.870 dalla `v3.6.0`: +82 per #2720 e #2722, il pannello della ricerca nel giro del Tab e i clic sul percorso, più 20, Decisione 18266; 1.922 nella stessa: +52 per Esc dal pannello della ricerca, più 20, zr-pm 26/10; 1.979 dalla `v3.14.0`: +57 per #2341, il cassetto aperto con `role="dialog"` sotto i 1024 px (senza `aria-modal`, dopo la revisione: Decisione di zr-pm dd2f8f4), la misura del prototipo più 20, senza togliere niente: la contropartita è chi usa un lettore di schermo col tocco, che il pezzo della tastiera non raggiunge, Decisione 19069; 2.048 dalla `v3.14.2`: +69 per #2871, il `Dialog` che prende il fuoco all'apertura e lo rende alla chiusura, la misura del prototipo più 20, per eccezione: l'accessibilità vale più di 55 byte, e se una contropartita libera byte il tetto riscende, Decisione 19411; 2.058 dalla `v3.14.3`: +10, il dialogo senza elementi che prende il fuoco su di sé, Decisione 19428; 2.097 dalla `v4.13.2`: +39, il
  clic di «Apri il menu» che porta il fuoco nel cassetto, dal pezzo della tastiera, #3329, la misura più 20, sì di zr-pm-07 06/11; 1.507 dalla `v4.18.0`: i rimedi che il lotto 0518 fa da sé tolti, la misura + 20, Decisione 22074; 1.362 dalla `v4.26.0`: il fuoco del `Dialog` e l'Esc del cassetto, righe 4 e 136, che il lotto 0522 fa da sé, la misura + 20; 1.472 dalla `v4.26.1`: il nome del selettore e del profilo dal loro testo, righe 240 e 241, 1.462 misurati, senza contropartita, sì di zr-pm-07 08/11; 1.640 dalla `v4.35.2`: il dito sulle carte della `DealPipeline`, che chiede il pezzo del tocco quando entra una lavagna, la misura + 20, richiesta 293, sì di zr-pm-74 16/11; 1.951 dalla `v5.1.0`: la `DealCard` senza importo, «—» che si vede e il testo che si legge, in `resources/lingue/rimedi/`, la misura + 20, richiesta 259, sì di zr-pm-74 18/11; 2.337 dalla `v5.6.0`: il `Dialog` descritto e il resto della pagina `inert` a dialogo aperto, la misura + 20, richiesta 363, sì di zr-pm-a0 25/11; 2.060 dalla `v5.12.0`: il rimedio della 259 tolto, la `DealCard` lo fa da sé, lotto 0534, la misura + 20; 1.894 dalla `v5.14.0`: ciò che chiedeva il pezzo del tocco tolto, lotto 0536, la misura + 20) e, dalla `v4.35.2` alla `v5.13.0`, il trascinamento col dito delle carte della `DealPipeline` (`resources/js/tocco.ts`, uscito dalla `v5.14.0`: lo fa il design system, lotto 0536, voce #4164; tetto 1.240, 1.359 dalla `v4.35.3` coi rilievi R1 e R2 della revisione, la misura più 20; 1.390 dalla `v4.35.4`, il dito nel margine accanto alla lavagna, la misura più 20, zr-pm-74 16/11; 1.443 dalla `v4.36.0`, le schede della `KanbanBoard` (richiesta 294, #3913), la misura più 20; 1.500 nella stessa, il padding della lavagna a fine corsa (zr-crm), la misura più 20; 1.541 nella stessa, i rilievi R5 e R6 della revisione della `v4.35.2`, la misura più 20; 1.583 dalla `v4.36.1`, `dragenter` e `dragleave` (R2 della revisione della `v4.36.0`), la misura più 20; 1.678 dalla `v5.0.1`, il segno della lavagna quando il puntatore ne esce (richiesta 299, zr-pm-74 18/11), la misura più 20; righe TC di `uat-cornice` con `--tocco`) e, dalla `v3.7.0`, i testi dei due avvisi della cornice ridotta (`resources/js/avvisi.ts`, coi
  file di `resources/lingue/avvisi/`, tetto 778: la misura più 20; 1.108 dalla `v4.8.1`, con l'Alert del design system (`resources/js/zeiras/Alert.js`, un modulo suo come MentionField), la misura più 20; 1.554 dalla `v4.22.0`, con la fascia di assistenza e i suoi testi in tre lingue, la misura più 20, Decisione 22312; 1.776 dalla `v4.25.0`, con «Il mio spazio», i suoi testi in tre lingue e il clic, la misura più 20, Decisione 22468; 1.730 dalla `v4.30.0`, coi moduli per componente, la misura più 20; 1.859 dalla `v4.34.1`, col foglio di stile non arrivato richiesto una volta (revisione della `v4.34.0`, R2), la misura più 20, sì di zr-pm-74 15/11; chiesto solo quando la cornice passa all'accettazione richiesta o a
  `non_letti`, e dalla `v4.22.0` in assistenza, e dalla `v4.25.0` con la prop `spazio`); dalla `v3.8.0` i rimedi della sola tastiera (`resources/js/tastiera.ts`, tetto 1.201, la misura più 20: Tab
  dentro un dialogo, Esc dal pannello della ricerca; 1.321 dalla `v3.8.1`: +120 per la riga 6, le voci «Presto», più 20, e 1.438 nella stessa: +117 per la riga 48, Home, Fine e il
  Tab fuori dal selettore dei workspace; 1.558 dalla `v3.10.0`: +120 per #2800 e #2807, Esc nella ricerca e nel cassetto, più 20, e 1.707 nella stessa: +149 per #2806, il cassetto che trattiene il fuoco, e 1.762: +55 per #2804, i menu della barra che si chiudono quando il fuoco esce, e 1.782: +20 per #2802, Home e Fine nel menu del profilo e nel «+», e 1.901: +119 per #2803, le linguette del pannello delle notifiche con le frecce, e 1.967: +66 per #2799, l'opzione attiva della ricerca che scorre in vista, e 1.993: +26 per i rilievi della revisione (Esc dal «+» e dal menu Moduli col cassetto aperto, il cassetto sopra 720 px, i modificatori sulle linguette, le frecce sul pannello della ricerca), e 2.000 dalla `v3.14.1`: Ctrl+K fermo sotto un dialogo o un pannello a tutta pagina, 1.999 con le forme del pezzo unificate, zr-pm 01/11; 1.576 dalla `v4.18.0`, i rimedi che il lotto 0518 fa da sé tolti, la misura + 20, Decisione 22074; di riga in riga
  per i rimedi di tastiera, al più 2.000 B, Decisione 18611), usciti da quello dei rimedi, che lo chiede al primo tasto e gli ripete i
  tasti premuti prima (un Tab lo ferma); i byte liberati restano nel tetto dei rimedi, per i prossimi (zr-pm, 26/10). Ciò che
  non ci sta non entra nell'ingresso: il tetto non si alza.
- In locale si lanciano Pint e PHPStan (i comandi esatti sono nel prompt di partenza), `tsc --noEmit` (anche `-p tsconfig.stretto.json`), vitest e la build;
  Pest gira solo in CI.

## Come esce una versione
Un tag `vX.Y.Z` su `main` con la CI verde, e prima del tag `scripts/uat-cornice.mjs` in un Chromium vero sulle pagine di
prova costruite dal commit (`npm run demo`, `dist/demo` servito in locale con la CSP di tutti da `node scripts/servi-demo.mjs`, e dalla `v4.0.0` anche R.C ✅, e dalla `v4.4.0` R.L ✅ su `layout.html` e `staff.html`, in italiano e con `?lingua=es`, e dalla `v4.5.1` anche con `?lingua=en`; dalla `v4.13.0` anche
`cliente.html` con `--cliente`, e dalla `v4.25.0` `layout.html?spazio=1` con `--spazio` in italiano, spagnolo e inglese, e dalla `v4.33.0` `layout.html?barra=1` con `--barra`, e dalla `v5.1.0` `campo-file.html` con `--campo-file` in italiano, spagnolo e inglese, e dalla `v5.2.0`
`layout.html?pagina=senza-dati` con `--ripiego`, la barra di ripiego a 320 px col testo al 200%, nelle tre lingue, e dalla `v5.16.0` `pubblica.html` con `--pubblica`, in chiaro e in scuro coi colori del workspace), con R.0 ✅ — il campo della ricerca tiene tutti i
caratteri scritti: un difetto che vitest non vede (sprint 74, #2062; zr-pm 26/10); e, da solo, `node scripts/tipi-del-contratto.mjs`
con esito 0: un tipo di evento nuovo del contratto ha un titolo o sta nell'elenco dei tipi che non arrivano alla campanella
(dalla `v3.11.0`, #2820). Un frontend installa zr-core da questo repo pubblico (repository `vcs` nel suo
`composer.json`, nessun token) a una versione con tag, e la aggiorna col suo agente e la sua CI. Il design system cambia
→ lo vedi all'avvio → riallinei → esce una versione nuova → **lo dici tu** ai frontend che usano zr-core, con un
messaggio alla loro sessione (tag, cosa cambia, cosa devono fare) → ognuno la aggiorna. Le versioni seguono SemVer e i
frontend usano `^`: ciò che rompe chi installa (una prop dell'`AppShell` che cambia, un campo del registro che sparisce)
è una versione **maggiore**. Un tag non si sposta e non si cancella: uno sbagliato si corregge con una versione nuova.

## Progetti
Da tre task in su: `ma-dev-agent` con `ma-board`. Il progetto sulla board lo crea Luciano; alla nascita scrivi qui la
riga «Progetto sulla board» del modello di `ma-board` (FASE A), compreso «riprendi con `/ma-board-continue`», ma
**senza l'indirizzo della board**: in questo file non entra. Documenti, commit e dialogo in **italiano**.

## Progetto sulla board
→ progetto #95 «zr-core — la cornice comune» · agente `zr-core` · sprint 119 chiuso (#2916, `v4.27.0`). Una versione al giorno
   (Decisione 23424): `v4.28.0` il lotto 0526 (09/11), `v4.29.0` la #3567 (10/11), `v4.30.0` la #3511 (11/11), poi #3530,
   #3534-#3537 fino a `v5.0.0` (#3538) il 17/11, coi rami locali `voce-*`; `v5.4.0` la #3569 (24/11), poi la pila fino alla `v5.16.0` (06/12). La 206 (tema) dopo zr-home #2780.
   La storia degli sprint sta nelle note `registro` e `consegna` della board, non qui.
   Carica `ma-board` + `ma-dev-agent` e riprendi con `/ma-board-continue`. (Niente in docs/agile/ oltre ad allegati/.)
