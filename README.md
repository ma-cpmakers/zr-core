# zr-core

La cornice comune dei frontend di Zeiras: `AppShell` con il menu Moduli, il selettore «Azienda › workspace», la
ricerca, le notifiche e il menu del profilo; il registro dei prodotti (icona, tono, indirizzo, stato, le risorse che la
ricerca mostra) e i loro nomi in ogni lingua; il design system di Zeiras nella build, una copia sola per app. È ciò che `zr-auth` è per l'ingresso, ma per ciò
che si vede: i frontend `zr-*` lo installano e non ricostruiscono la cornice nel proprio codice.

Niente sito, niente database: è un pacchetto Composer (`zeiras/zr-core`) con componenti React, e si installa dentro
ogni frontend, a una versione con tag.

**Repo pubblico di proposito**: i frontend lo installano senza credenziali. Quindi qui dentro **nessun segreto, mai**, e
nessun indirizzo interno — niente `.env`, niente chiavi, niente nomi di server. La CI ferma i segreti nelle
forme che conosce (`.github/nessun-segreto.sh`, lo stesso controllo di `zr-auth`: PHP, `.env`, chiavi); il pacchetto,
per costruzione, non ne ha bisogno.

Lo scrive l'agente `zr-core`. Il design system di Zeiras è la fonte: la cornice qui dentro ne è una copia derivata, e
non si modifica a mano.

## Come si installa in un frontend

Un modulo che nasce parte da `MODULO-NUOVO.md`, la guida accanto a questo file (dalla `v1.10.1`): i passi nell'ordine in cui
si fanno, come si prova ognuno e gli errori già pagati da chi è venuto prima. Qui sotto c'è il dettaglio di ogni passo.

Da un frontend Zeiras (Laravel, React, Vite), a una versione con tag, senza credenziali:

```json
"repositories": [{ "type": "vcs", "url": "<l'indirizzo GitHub di questo repo>", "no-api": true }],
"require": { "zeiras/zr-core": "^5.0" }
```

**Il CSS**, in quest'ordine: prima il CSS del design system, `resources/css/bundle.css`, perché le sue prime righe — dalla
`v5.0.0` quella dell'ordine degli strati («Gli strati», sotto), poi l'`@import` dei font — devono essere le prime del CSS
della pagina; poi le variabili dei token, nel tema chiaro e, dalla `v4.36.0`, nel tema scuro.

```css
@import '../../vendor/zeiras/zr-core/resources/css/bundle.css';
@import '../../vendor/zeiras/zr-core/resources/css/zeiras-token.css';
```

**I font** (dalla `v3.15.0`) arrivano dal pacchetto, non da Google Fonts: così una visita a un'app di Zeiras non manda l'IP
della persona a Google. `resources/css/bundle.css` è `bundle.css` del design system (`resources/zeiras/bundle.css`, la copia
derivata, che resta com'è) con l'`@import` di Google sostituito da quello di `resources/css/font.css`: le `@font-face` di
Bricolage Grotesque e Instrument Sans, con i cinque file woff2 di `resources/fonts/`, gli stessi che Google serviva, e le due
licenze OFL accanto. La build del frontend copia i woff2 fra i suoi file, e il browser scarica solo quelli dei caratteri che la
pagina usa. La CSP di tutti li ammette (`font-src 'self'`), e dalla `v4.0.0` non ammette più Google: chi importa ancora
`resources/zeiras/bundle.css` resta senza i due font, perché il browser ferma l'`@import` di Google, e va su
`resources/css/bundle.css` («Passare alla v3.15», «Passare alla v4»).

**Il tema scuro** (dalla `v4.36.0`, #3757): `zeiras-token.css` porta anche i valori scuri di `tokens.json`, per i colori e le
ombre che nel tema scuro cambiano, e la cornice e ogni componente li prendono da sé, perché leggono solo le variabili. Il tema lo
sceglie il modulo, con l'attributo `data-theme` su `<html>`, dove scrive la scelta della persona: `data-theme="dark"` dà il tema
scuro, `data-theme="system"` segue il sistema (`prefers-color-scheme`: scuro solo quando il sistema è scuro), `data-theme="light"`
il chiaro. **Senza `data-theme` la pagina resta chiara**, anche col sistema scuro: un modulo passa allo scuro quando scrive la
scelta della persona e ha provato in scuro le sue pagine, perché ciò che colora da sé, fuori dai token, nessuno l'ha visto in
scuro (correzione di zr-pm-cc del 13/11). Il file dice anche `color-scheme`, così barre di scorrimento e campi del browser seguono
il tema. Un modulo che si era scritto i valori scuri nel suo CSS li toglie: arrivano dal pacchetto, senza un import in più. I
valori sono quelli che il design system ha già (Decisione di zr-pm-cc del 13/11, prima che il suo CSS li porti).

**La scelta della persona** (dalla `v5.52.0`, voce #4820): `Cornice::tema()` la dà già nella forma di `data-theme` — `dark` per
«scuro», `light` per «chiaro», `system` per «sistema» e per ogni altra cosa —, da `utente.tema` della lettura di io.mostra che la
richiesta ha già fatto per i dati della cornice: nessuna chiamata in più al backoffice. Dalla `v5.93.0` (voce #5078) io.mostra non
sta nella cache della cornice: il tema cambiato dal profilo in zr-home si vede alla pagina dopo di ogni modulo. Senza quella lettura, o con la lettura fallita, dà `system`. Vale dopo `Cornice::lingua()` (il middleware della lingua)
o `Cornice::dati()` nella stessa richiesta: nella cornice in due dati, alla prima visita, `subito` non legge io.mostra, e senza
`lingua()` prima della vista il tema è `system`. Vale nelle pagine di un workspace (in quelle di chi è solo cliente e senza
workspace è `system`). Dopo una scrittura a /v1 della stessa richiesta resta quello letto prima della scrittura (dalla `v5.93.0`,
voce #5078; prima, con la lettura presa dalla cache, era `system`): il tema nuovo si vede alla pagina dopo. Il modulo lo
scrive nella vista radice, così la pagina nasce col suo tema e senza un lampo chiaro:
`<html data-theme="{{ \Zeiras\Core\Cornice::tema() }}">`. Non è `dati()['tema']`, che sono i colori del workspace.

**Meno movimento** (dalla `v4.32.0`, #3534): chi chiede al sistema meno movimento (`prefers-reduced-motion: reduce`) non ha
transizioni in nessuna pagina che carica il CSS del pacchetto. La regola sta in `resources/css/movimento.css`, che `bundle.css`
e `zeiras.css` importano subito dopo i font: nessuna transizione su ogni elemento e sui suoi `::before` e `::after`, anche
quelli delle pagine del modulo, e anche dove un componente o il modulo ne dichiarano una (non una classe di Tailwind 4 col
modificatore che forza, `!`, che sta in un layer e vince lo stesso). Il design system ne spegneva alcune,
componente per componente; le animazioni restano sue, che le rallenta invece di fermarle (lo spinner del `Button` gira a 2,4 s
per giro). Un modulo che ha scritto la stessa regola nel suo CSS la può togliere: arriva dal pacchetto, senza un import in più.

**Rimedi provvisori al design system** (dalla `v4.35.0`, #3887): un difetto del CSS del design system che fa male a tutti i moduli
si corregge nel pacchetto finché il design system non porta la richiesta che lo toglie. I rimedi stanno in
`resources/css/rimedi.css`, che `bundle.css` e `zeiras.css` importano sotto `avanzamento.css`; quando la richiesta arriva, il
rimedio esce dal file. Il primo: il titolo della `SectionCard` (`.zr-section-card-title`) con una parola senza spazi, un nome o
un codice, va a capo anche dentro la parola (`overflow-wrap: anywhere`), e a 390 px la pagina non scorre di lato (richiesta
290, da zr-cashflow). Un modulo che ha scritto la stessa regola nel suo CSS la può togliere: arriva dal pacchetto.
Il secondo (#3888, richiesta 278, da zr-crm): i contenitori che scorrono (il corpo del `DetailPanel`, la tabella, le
linguette sottolineate che a 390 px scorrono di lato, l'area della pagina e, dalla `v4.36.1`, il suo corpo sotto il percorso) hanno `scroll-padding: var(--space-1)`, e il
comando che il browser porta in vista col fuoco si ferma a 4 px dal bordo invece che a filo: l'anello del fuoco si vede per
intero. Fuori dallo scorrimento la pagina non cambia.
Il terzo e il quarto (#3889, richieste 288 e 279, da zr-crm, zr-bookings e zr-superadmin): coi colori forzati (il
Contrasto elevato di Windows) la voce attiva del menu e il segmento scelto hanno un contorno (`--border-ring`), e non restano col solo
grassetto; sopra i 720 px il campo Cerca chiuso ha il contorno che il design system gli dà già da aperto, `var(--line-strong)`,
4,04:1 sulla barra, e coi colori forzati un contorno vero. Sotto i 720 px, chiuso, resta l'icona.
Il quinto (#3890, richiesta 283): sotto i 720 px il campo della ricerca aperto copre la barra, e le azioni del modulo, la
campanella e il profilo, che restano sotto, a 320 px col testo al 200% allargavano la pagina; mentre la ricerca è aperta il
loro contenitore si stringeva e tagliava ciò che usciva, e restavano nel giro del Tab dopo la ricerca. Dalla `v5.12.0` lo fa il
design system (lotto 0530, `ds-1795297647-ba18`), a ricerca aperta e chiusa: le azioni del modulo che non stanno nella barra vanno
in cima al cassetto, e il rimedio è uscito da `rimedi.css`.
Il sesto (#3891, richiesta 291, dalla `v5.0.0`): l'anello del fuoco su «Annulla» e sulla ✕ del `Toast` ha il colore del testo
del Toast (`var(--surface)`) invece di `var(--focus)`, che sul fondo scuro del Toast stava sotto i 3:1 (2,82 nel tema chiaro,
1,88 nello scuro); fuori dal Toast l'anello non cambia.

Il settimo (richiesta 299, dalla `v5.0.1`; regola di zr-pm-74 del 18/11): fuori dalla lavagna nessuna colonna segnata, nemmeno
durante il trascinamento. La `DealPipeline` toglie il segno alla colonna solo al rilascio: quando il puntatore (il mouse, o il dito
col pezzo del tocco) esce dalla lavagna, il pezzo del tocco dà alla `.zr-lanes` l'attributo `data-zr-fuori`, e lì la colonna
segnata torna come le altre; rientrato il puntatore, o finito il trascinamento, l'attributo si toglie. Dalla `v5.16.0` lo fa il
design system (lotto 0536, voce #4164): la `DealPipeline` spegne la colonna quando il puntatore ne esce, come la `KanbanBoard`, e
il rimedio è uscito, con `data-zr-fuori` e le sue regole di `rimedi.css`.

L'ottavo (richiesta 259, dalla `v5.1.0` alla `v5.7.0`; sì di zr-pm-74 del 18/11, per la #3930 di zr-crm): la `DealCard` di
un'opportunità senza importo, a cui il modulo dà `amountText="—"`: il trattino si vedeva e non si leggeva. Dalla `v5.12.0` lo fa la
`DealCard` da sé (lotto 0534, #4112): il trattino si vede, e il lettore di schermo legge «valore non indicato» nella lingua dell'app;
il rimedio è tolto, coi suoi testi. Il modulo non scrive altro: niente `aria-label` e niente testo nascosto suo.

Dal nono al dodicesimo (#3948-#3951, richieste 272, 273, 242 e 298, dalla `v5.5.0`): al tocco (`pointer: coarse`) quattro aree che
il design system lascia sotto i 44 px arrivano a 44. La casella di riga della `DataTable` si prende su 44×44, nella sua cella:
il tocco accanto alla casella la seleziona e non apre più la riga. Le azioni che vanno a capo (`PageHeader`, `SectionCard`, i
piedi di `Dialog` e `DetailPanel`) hanno 12 px fra le righe, e «Filtra» ed «Esporta» non sono più coperte dalla riga sotto. Lo
`Switch` è alto 44 px, come `Checkbox`; il campo della ricerca è alto 44 nella barra di 60. Col mouse niente cambia.

Dal tredicesimo al quindicesimo (#4055-#4057, richieste 302, 304 e 305, dalla `v5.5.0`): il contesto nell'intestazione del
`DetailPanel` va a capo invece di finire in puntini, e a 320 px col testo al 200% il nome si legge per intero. Al tocco il
pulsante che ordina una colonna della `DataTable` si prende su 44 px, in un'intestazione alta 44 che l'area non supera, e le
azioni dell'intestazione del pannello stanno a 12 px fra loro e dalla ✕: il dito non prende più il pulsante accanto. Col
mouse l'ordinamento e le azioni non cambiano.

**Dalla `v5.7.0` tredici rimedi li porta il design system** (#4089, lotto 0529, `ds-1795294374-d3db`): quelli delle richieste 290, 278, 288,
279, 291, 272, 273, 242, 298, 302, 304 e 305, più la 292, sono usciti da `rimedi.css` e valgono come prima, misurati in Chromium
in sette modi (tocco, mouse, testo al 200%, colori forzati). In `rimedi.css` restavano il quinto (283), il settimo (299) e quelli
del dito (293 e 294); l'ottavo (259), il sedicesimo e il diciassettesimo (363)
sono del pezzo dei rimedi. **Dalla `v5.12.0` esce anche il quinto** (#4095, lotto 0530,
`ds-1795297647-ba18`): in `rimedi.css` restavano il settimo (299) e quelli del dito (293 e 294). **Dalla `v5.16.0` escono anche
il settimo e quelli del dito** (#4164, lotto 0536, `ds-1795347339-27a7`): in `rimedi.css` resta solo il diciottesimo (247), e il pezzo del tocco non c'è più. Con la 292 il padding sopra dell'area che scorre è la variabile
`--zr-main-body-pt`: un modulo con un elemento sticky dentro l'area che scorre scrive `top: calc(-1 * var(--zr-main-body-pt))`
e toglie la sua copia dei valori. Un modulo che aveva scritto una di queste regole nel suo CSS la può togliere.
Il design system fa anche ciò che le richieste chiedevano oltre il rimedio: la variabile vale anche senza percorso, dove l'area
che scorre è `.zr-main` (32 px, 16 sotto i 720 px); coi colori forzati ha il contorno anche la scelta di `ToggleGroup`; vanno a
capo anche i titoli di `PageHeader`, `RecordHeader`, `ChartCard`, delle carte della lavagna e del `Dialog`; al tocco hanno 12 px
fra le righe anche i comandi di `ActivityTimeline` e i gruppi degli assistenti.

Il sedicesimo e il diciassettesimo (richiesta 363, dalla `v5.6.0`; sì di zr-pm-a0 del 25/11, da zr-superadmin): li fa il pezzo
dei rimedi, sul `Dialog`. La `description` prende un id e il dialogo la cita con `aria-describedby`: il lettore di schermo la
legge all'apertura, dopo il titolo. Finché il dialogo è aperto, il resto della pagina è `inert`: né il lettore di schermo né il
dito arrivano a ciò che sta dietro il velo. Restano vivi solo il dialogo in cima (di due dialoghi, quello aperto dentro l'altro o
dopo di lui), le zone che annunciano, come i `Toast`, e un menu o un elenco aperto col pulsante che lo apre. Ciò che era già
inerte, come la barra dietro il selettore dei workspace, alla chiusura resta inerte; il resto torna com'era, prima che il fuoco
torni a chi lo aveva. Dalla `v5.12.0` è inerte anche un comando che annuncia da sé, un pulsante con `aria-live` (zr-superadmin,
27/11: «Copia l'id» restava vivo dietro il dialogo). Il modulo non scrive niente: niente `inert` e niente `aria-describedby` suoi.

Il diciottesimo (richiesta 247, dalla `v5.12.0`; Decisione di zr-pm-a0 del 27/11, misura di zr-bookings a 390 px): col dito i
campi di testo del pacchetto sono a 16 px, e iOS non ingrandisce più la pagina quando prendono il fuoco. Il design system
(lotto 0532) li porta per `Field` (`input`, `select`, `textarea`), `AddressField`, `MentionField` e `InlineEdit`; il pacchetto
per gli altri, la casella della `Composer`, il campo e il menu della sessione dell'assistente e la ricerca, finché il design
system non porta la richiesta 370. Col mouse niente cambia.

Il diciannovesimo (richiesta 382, dalla `v5.16.0`; Decisione 30366 di zr-pm): la riga della `DataTable` con `onRowClick` si apre
anche con Spazio, come con Invio, solo quando il fuoco sta sulla riga e senza Ctrl, Alt, Maiuscole né Meta, e la pagina non
scorre; Spazio su un pulsante, una casella o un campo dentro la riga resta loro, e una riga dove il modulo ha già fermato lo
Spazio non si apre. Il testo nascosto che la riga col fuoco fa leggere, quando è quello di partenza del design system, dice
«Invio o Spazio per aprire» nella sua lingua (i testi in `resources/lingue/rimedi/`); quello che un modulo passa in
`labels.openRow` resta suo. Niente `aria-haspopup` sulla riga.

**Dalla `v5.31.0` quattro rimedi nuovi** (#4385, dalla revisione della `v5.5.0` e dalle righe AT di `uat-cornice`; richiesta 364
al design system). Sopra i 720 px col testo al 100% il contesto del `DetailPanel` torna su una riga coi puntini, come prima della
302; sotto i 720 px, o col testo del browser al 200% (la soglia è in em), va a capo. Sotto i 720 px la testa del pannello va a
capo quando il contesto, accanto a «Indietro» e alle azioni, non avrebbe almeno 12em: a 320 px col testo al 200% restava largo 3
px; le azioni, su una riga loro, stanno a destra. Al tocco l'intestazione della `DataTable` è alta 46 px: fra l'area da 44
dell'ordinamento e la prima riga resta 1 px, e un tocco sul bordo alto della riga non ordina. Al tocco la testa del pannello delle
notifiche, quando va a capo, ha 12 px fra le righe, come le file della 273. Col mouse le ultime due non cambiano. Le righe AT di
`uat-cornice` (`--al-tocco`, su `layout.html?tocco=1`) li provano col dito, insieme alle aree delle richieste 272, 273, 242, 298,
304 e 305.

**Dalla `v5.32.4` i campi spenti si vedono spenti** (#4693, decisione 674136c8 di zr-pm; richiesta 392 al design system). Il design
system dà lo stile spento a pulsanti, caselle e interruttori (opacità .5, cursore not-allowed), non ai campi: un input in
`.zr-input`, una select in `.zr-select` o una textarea in `.zr-field` con `disabled` sembrava acceso, e lo stesso dentro un
`fieldset` con `disabled`, come nell'assistenza in sola lettura (#3397). Il rimedio in `rimedi.css` dà ai campi spenti lo stesso
trattamento, e anche all'icona del campo; i campi accesi non cambiano. Le righe CS di `uat-cornice` lo provano in Chromium, coi
campi messi nella pagina col CSS del pacchetto.
**Dalla `v5.32.5` anche i chip spenti e gli input del modulo** (#4703, casi di zr-board): un chip del `ToggleGroup` spento e non
scelto prende lo sfondo dei campi spenti (`--surface-sunken`), uno scelto tiene il suo; un input di testo senza `.zr-input` dentro un
`fieldset` con `disabled` ha opacità .5 e cursore not-allowed. Caselle, radio e colori non cambiano, e una classe di utilità del
modulo, fuori da `@layer zeiras`, vince comunque. Righe CS.4-CS.6 di `uat-cornice`.
**Dalla `v5.33.0` i campi in sola lettura e il Dialog senza contenuto** (#4710 e #4709, richieste 393 e 394, sì di zr-pm del
4/12). Un input in `.zr-input` o una textarea in `.zr-field` con `readonly` si vedeva acceso, e chi lo guardava provava a
scriverci: ora ha il fondo dei campi spenti (`--surface-sunken`) e il bordo del design system (`--line-strong`, a 3:1 su
`--surface`, `--surface-raised` e `--surface-sunken`, dalla `v5.33.1`), ma il testo resta pieno, si seleziona e si copia, e il campo prende il fuoco col suo anello; i campi accesi non cambiano, e quelli spenti prendono lo stesso fondo
incassato, come il chip spento (zr-board, Lista, Inizio e Scadenza). Un `Dialog` senza `children` non mostra più il
corpo vuoto fra la testata e le azioni; quelli con contenuto restano come prima. Dalla `v5.160.0` lo fa il design system (richiesta 587), e sotto i
720 px il dialogo prende la forma breve, in basso. Righe SL e DV di `uat-cornice`.
**Dalla `v5.33.0` il collegamento del meta di `RecordHeader` al tocco** (#3952, richiesta 396, sì di zr-pm del 4/12). Il
design system lo rendeva senza `.zr-link`, e col dito si prendeva sui 18 px del testo: ora, come `.zr-link`, ha un'area da
44×44 px intorno (un `::after`), che non cambia l'aspetto né l'altezza della riga; col mouse niente. I collegamenti del
`Breadcrumb` quell'area l'hanno già dal design system. Righe RL di `uat-cornice` con `--al-tocco`. Dalla `v5.152.0` (lotto 0637,
richiesta 561) `.zr-link` la mette il design system, e il rimedio è uscito da `rimedi.css`.
**Dalla `v5.33.0` il responsabile della `DealCard` resta in vista col mouse** (#4724, richiesta 397, disposizione A, sì di
zr-pm del 5/12, da zr-crm). Al passaggio o col fuoco sulla carta il «⋯» prendeva il posto del responsabile, che spariva, ed Esc
non lo ridava: ora col mouse la carta ha la disposizione che ha già al tocco, con la riga in alto che lascia il posto al «⋯» e il
responsabile accanto. Righe DC di `uat-cornice` con `--al-tocco`. Il rimedio esce quando il design system porta la 397.
**Dalla `v5.44.0` un `InlineEdit` largo quanto il suo contenitore non va a capo** (#4624, richiesta 391, sì di zr-pm del
1/12, da zr-project). Il pulsante ha margini negativi a destra e a sinistra, e in un contenitore largo quanto il contenuto (una
cella allineata a destra) restava corto di quei due margini: «5000,00 €» andava a capo dentro il numero. Ora può essere largo
quanto il contenitore più i due margini, col mouse e al tocco; in un contenitore più largo niente cambia. Righe IE di
`uat-cornice` con `--al-tocco`. Il rimedio esce quando il design system porta la 391.
**Dalla `v5.44.0` la prima colonna della `DataTable` va a capo** (#4743, richiesta 399, sì di zr-pm del 5/12, da
zr-project). Sopra i 720 px le celle non avevano `overflow-wrap`, e un nome lungo senza spazi nella prima colonna allargava la
tabella oltre il suo riquadro: in Project, a 1280 px, 1707 px in un riquadro da 950, con le colonne a destra fuori dalla vista. Ora
il nome va a capo nella cella; un nome corto e le altre colonne restano come prima. Righe DT di `uat-cornice` con `--al-tocco`. Il
rimedio esce quando il design system porta la 399.
**Dalla `v5.88.0` una voce della barra con «Non attivo» o «Presto» accanto non spezza il nome** (#5066, richiesta 459, da
zr-pm del 12/12, per Finanze). Nella barra laterale da 208 px «Business» con «Non attivo» accanto andava a capo a metà parola
(«Busines/s»). Ora il nome resta intero e, quando con la scritta non ci sta, la scritta va sotto, a destra; nel cassetto, dove
c'è posto, nome e scritta restano su una riga, e la voce è alta come le altre. Un nome lungo va a capo accanto
all'icona. Il gruppo Moduli resta com'è. Righe NA di
`uat-cornice`. Il rimedio esce quando il design system porta la 459.
**Dalla `v5.192.2` il nome del modulo nella barra stretta si accorcia con «…»** (R19, da zr-bookings, sì di zr-pm del 30/12).
Sotto i 720 px, col testo al 200%, un nome lungo accanto ad «Apri il menu» («Bookings», «Reservas», «Amministrazione») portava
la barra oltre i 320 px. Ora si accorcia con «…», come già col segno Plus, ma solo dopo che le azioni del modulo sono uscite nel cassetto (o se non ne ha): un nome che ci sta resta intero; il pulsante resta largo almeno 44 px; il nome intero
resta il testo del pulsante per i lettori di schermo. Al tocco il pulsante apre il menu, dove il nome
c'è intero. Righe NM di `uat-cornice`. Il rimedio esce quando l'`AppShell` del design system lo fa da sé.

**Dalla #6103 il nome accorciato si legge intero nel suggerimento del design system** (richiesta 663, lotti 0687 e 0689: la linea
guida 10 non vuole più il `title`). Col mouse, col fuoco da tastiera e col dito tenuto fermo; solo quando il nome è accorciato. Lo
attacca un pezzo a richiesta suo, `resources/js/suggerimento.ts` (tetto 3.075 B con gzip, la misura più 20), che il pezzo dei rimedi
chiede solo a finestra stretta: chi sta sopra i 720 px non lo scarica.

**Le carte della DealPipeline col dito** (dalla `v4.35.2`, richiesta 293; sì di zr-pm-74 del 16/11): la `DealPipeline` del design
system sposta una carta solo col drag HTML5, che col dito non parte. Finché il design system non lo fa da sé, lo fa il pacchetto:
quando in pagina entra una lavagna (`.zr-lanes`), il pezzo dei rimedi chiede il pezzo del tocco (`resources/js/tocco.ts`), che
non sta nel JS d'ingresso. Una pressione ferma di 250 ms su una carta la prende: una copia della carta segue il dito, e al
rilascio su un'altra colonna la carta ci passa con la stessa chiamata del mouse, quindi con lo stesso `onMove` e lo stesso
`onChange`. Col dito vicino al bordo la lavagna scorre da sola, di lato, e in alto o in basso la colonna o la pagina. Un dito che
si muove prima dei 250 ms fa scorrere la pagina come sempre (sulle carte `touch-action: manipulation`, che lascia anche lo
zoom), e un tocco breve resta un clic. Il mouse, la tastiera e «Sposta in…» restano come sono. Un modulo non ha niente da fare:
aggiorna, e la sua lavagna si trascina anche dal telefono. Le righe TC di `uat-cornice` (`--tocco`) lo provano in un telefono
emulato. Dalla `v4.35.3` la carta tenuta col dito non ha il drag del browser (`-webkit-user-drag: none`, che Safari su iOS e
Chrome su Android avviano dopo mezzo secondo prendendosi il dito), e se la lavagna si aggiorna mentre il dito tiene una carta
la pagina non scorre e alla fine niente resta preso. Un limite, finché il design system non porta la 293: la `DealPipeline` non
sa quando la carta esce da una colonna, quindi col dito fuori dalla lavagna l'ultima colonna resta accesa, e al rilascio la
carta torna dov'era (col mouse è lo stesso). Dalla `v4.35.4` il dito nel margine della pagina accanto alla lavagna, alla sua
altezza, conta come sul bordo: lì la lavagna scorre da sola, e al rilascio la carta va alla colonna che si vede sul bordo (sul
CRM la lavagna sta dentro il margine della pagina e la seconda fase, a 390 px, comincia fuori vista). Sopra o sotto la
lavagna il rilascio resta senza effetto. Dalla `v4.36.0`, quando la lavagna è scorsa fino in fondo e sul bordo c'è il suo
padding, il dito lì conta come sulla colonna accanto (zr-crm, dalla prova dal vivo della `v4.35.4`). E nella stessa (i rilievi
R4-R8 della revisione della `v4.35.2`): il pezzo lo chiede solo una lavagna con carte che si trascinano (una board in sola
lettura no), la penna (Apple Pencil) prende la carta come il dito, una lavagna o una colonna più grandi dello schermo scorrono
col dito al bordo dello schermo, e il clic fermato dopo il rilascio non ferma quello che viene dopo una nuova pressione.
Dalla `v5.16.0` (voce #4164, lotto 0536 del design system, richieste 293, 294 e 299) lo fanno da sé la `DealPipeline` e la
`KanbanBoard`, con lo stesso comportamento: il pezzo del tocco è uscito, con le sue regole di `rimedi.css`, e la copia che segue il
dito ha la classe del design system, `zr-card-ghost`. Fuori dalla lavagna nessuna colonna resta segnata, col dito come col mouse.
Un modulo non ha niente da fare.

**Il colore delle carte** (dalla `v4.36.2`, richiesta 297 del design system, lotto 0528; richiesta di Luciano): una carta delle
opportunità ha un colore da una tavolozza fissa di 12 colori chiari più «Nessuno». I nomi sono il contratto con il backoffice, che
salva il nome e mai un esadecimale: `rose`, `peach`, `sand`, `lemon`, `lime`, `mint`, `sage`, `aqua`, `azure`, `lavender`, `lilac`,
`stone` (`CARD_COLORS`, tipo `CardColor`); «Nessuno» è `null`. `DealCard` con `color` prende lo sfondo del token `card-<nome>`, nel
tema chiaro e nello scuro, e dice «Colore: Rosa» al lettore di schermo nella lingua dell'app; `DealPipeline` lo legge da ogni
`Deal` e la carta lo tiene quando cambia fase. Per sceglierlo c'è `CardColorPicker`: «Nessuno» e i 12 colori come radio, con le
frecce, Home e Fine, ogni campione 44 px al tocco.

**Le schede della KanbanBoard col dito** (dalla `v4.36.0`, richiesta 294; zr-pm-74 del 16/11): lo stesso pezzo del tocco prende
anche le schede della `KanbanBoard`, finché il design system non porta la 294. Una pressione ferma di 250 ms prende la scheda, una
copia segue il dito, e al rilascio su un'altra lista la scheda ci passa con lo stesso `onMove` del mouse; sopra una scheda di
un'altra lista va prima di quella. Una lista che la rifiuta (`canEnter`, il limite con `blocks`) non la riceve, e `onRefuse`
arriva come col mouse. Dalla `v4.36.1` (R2 della revisione della `v4.36.0`) il dito che passa a un'altra lista, o esce dalla
lavagna, manda `dragenter` e `dragleave` come il mouse: la lista che rifiutava la scheda non resta segnata, e la scheda lasciata
fuori dalla lavagna torna dov'era senza `onRefuse`. Col dito vicino al bordo di lato scorre la board da sola, con lo scorrimento che ha già col mouse: il
pezzo lì non scorre, o i due scorrimenti si sommerebbero. Un dito che scorre subito fa scorrere la board, e un tocco breve apre
la scheda (`onOpenCard`). Sulle schede trascinabili `touch-action: manipulation`, in `rimedi.css`. Le righe TK di `uat-cornice`
(`--tocco`, su `layout.html?lavagna=board`) lo provano in un telefono emulato. Un modulo non ha niente da fare: aggiorna.

**Gli strati** (dalla `v5.0.0`, #3538): le regole del design system stanno nello strato `zeiras` della cascata, e
`bundle.css` e `zeiras.css` cominciano con la riga che dichiara l'ordine degli strati, prima anche dei font:

```css
@layer theme, base, zeiras, components, utilities;
```

Con Tailwind 4 il design system sta così sopra il preflight (`base`), che non gli toglie sfondo, bordo e padding, e sotto le
classi di utilità (`utilities`): una classe messa su un componente vale, senza `!` — `p-0` su un `Button` gli toglie il
padding, `h-8` sul campo di un `Input` lo porta a 32 px. Per questo il CSS del pacchetto si importa prima di `tailwindcss`:
l'ordine lo fissa la prima riga della pagina che nomina uno strato, e quella di Tailwind (`theme, base, components,
utilities`), che arriva dopo, non lo cambia. Importato dopo `tailwindcss`, l'ordine lo fisserebbe la riga di Tailwind, e
`zeiras` finirebbe in coda, sopra `utilities`: le classi su un componente non avrebbero effetto; senza la riga, `zeiras`
starebbe sotto `base` e il preflight cancellerebbe i componenti. Le regole del modulo fuori dagli strati vincono sul design system come su ogni strato. Gli `@import` dei font, di
`movimento.css` e di `avanzamento.css` restano fuori dallo strato, com'erano; `rimedi.css` entra nello strato
`zeiras`, con un `@import` che lo nomina, prima delle regole del design system: un rimedio vale come la regola che corregge, e
una classe di utilità lo supera allo stesso modo. Anche gli stili di MentionField e AddressField
(`resources/css/zeiras/`) stanno in `zeiras`, con la stessa riga in testa. Una classe col modificatore che forza non vince
sulle sette dichiarazioni forzate del design system, in tre regole (lo spazio a destra della colonna di spunta di `DataTable`
e le due righe in fondo a `SiteFooter`): fra due dichiarazioni forzate vince lo strato che viene prima. Con Tailwind 3, che non mette preflight e
classi negli strati, vincerebbero tutti e due sul design system: il CSS del pacchetto chiede Tailwind 4.

Una classe su un componente cambia solo quella pagina: un aspetto che il componente non ha e che serve anche altrove si chiede
all'agente di zr-core. I due `@import` restano in quest'ordine, prima di `tailwindcss`.

**Gli stili di testo** (dalla `v3.13.0`): `zeiras-token.css` porta anche i dodici stili di `tokens.json` — `display-xl`,
`display`, `heading-1`, `wordmark` (il nome nel logo), `heading-2`, `heading-3`, `body`, `body-sm`, `label` (dalla `v4.2.0`), `caption`,
`overline`, `micro` (le iniziali dell'avatar piccolo e il numero sulla campanella) —, coi nomi
del tema di Tailwind 4: per ognuno `--text-<stile>` (la misura), `--text-<stile>--line-height`, `--text-<stile>--font-weight` e,
nei cinque che la hanno (`display-xl`, `display`, `heading-1`, `wordmark`, `overline`), `--text-<stile>--letter-spacing`. Il carattere non
sta nello stile: i primi quattro sono del gruppo Display, col carattere `--font-display`; gli altri otto del gruppo Testo, con
`--font-sans`. Con Tailwind 4 un modulo li porta nel tema per nome, con le due famiglie, e scrive `text-heading-1 font-display`
invece di `text-[26px] leading-[32px] font-[650] tracking-[-0.01em]`:

```css
@theme inline reference {
    --text-*: initial;
    --text-heading-1: var(--text-heading-1);
    --text-heading-1--line-height: var(--text-heading-1--line-height);
    --text-heading-1--font-weight: var(--text-heading-1--font-weight);
    --text-heading-1--letter-spacing: var(--text-heading-1--letter-spacing);
    --text-heading-2: var(--text-heading-2);
    --text-heading-2--line-height: var(--text-heading-2--line-height);
    --text-heading-2--font-weight: var(--text-heading-2--font-weight);
    --font-display: var(--font-display);
    --font-sans: var(--font-sans);
}
```

Con `reference` il tema non scrive le sue variabili nel CSS, e la classe `text-heading-1` legge quelle di `zeiras-token.css`
(misura, interlinea, peso e spaziatura delle lettere in una classe sola), e `font-display` e `font-sans` ci sono perché le
due famiglie stanno nel tema. `--text-*: initial` toglie la scala di serie di Tailwind: `text-xs`, `text-sm`, `text-base`,
`text-lg` e le altre spariscono dalla build senza errore, e un testo che le usava torna alla misura che eredita. Prima di
metterlo, un modulo cerca nel suo codice quelle classi e le passa a uno stile; senza quella riga le due scale convivono. Il
file lo scrive `npm run token` da `tokens.json`, e la CI lo rigenera e lo confronta.

**`zeiras.css`** (dalla `v3.3.0`) è lo stesso CSS senza gli stili di MentionField e AddressField, che stanno in
`resources/css/zeiras/` e arrivano col modulo di ognuno, `…/resources/js/zeiras/MentionField` e `…/AddressField` (qui sotto).
È per chi prende quei due campi **solo** dai loro moduli (dalla `v4.30.0` anche da `componenti`), in pagine caricate a richiesta: il CSS del primo carico pesa circa
0,5 KB di meno con gzip (vedi «Quanto pesa il CSS»), e ha anche lui i font del pacchetto.

Dalla `v5.6.0` (#4088) fuori da `zeiras.css` stanno anche gli stili della squadra degli assistenti: `AssistantAvatar.css`,
`AssistantNav.css`, `AssistantPanel.css` e `AssistantSession.css`, in `resources/css/zeiras/`, che arrivano col modulo di chi li
usa (`AssistantAvatar`, `AssistantBubble`, `AssistantNav`, `AssistantPanel`, `AssistantSession`, `AiLabel`), da `componenti` o
da `window.Zeiras`. Chi importa `bundle.css` li paga anche se non li usa: con `zeiras-token.css`, 26,5 KB con gzip contro i
23,2 KB di `zeiras.css`, 3,2 KB in più (2,9 KB sono gli assistenti, il resto i due campi). Un modulo che passa a `zeiras.css`
cambia una riga sola, qui sotto, e ciò che si vede non cambia, anche se usa uno di questi pezzi: arriva coi suoi stili. Si importa al posto di
`bundle.css`, nello stesso ordine:

```css
@import '../../vendor/zeiras/zr-core/resources/css/zeiras.css';
@import '../../vendor/zeiras/zr-core/resources/css/zeiras-token.css';
```

Fino alla `v4.29.0` chi prendeva MentionField o AddressField da `…/zeiras/componenti` o da `window.Zeiras` restava su
`bundle.css`: con `zeiras.css` quel campo restava senza stili. E con `bundle.css` i due campi si prendevano dallo stesso posto:
gli stili che un modulo porta arrivano dopo il bundle, e con MentionField dal suo modulo e AddressField da `componenti` la lista
di AddressField si allungava (da 300 a 360 px, e sotto i 720 px senza limite). Dalla `v4.30.0` `componenti`, e con lui
`window.Zeiras`, prende i due campi dai loro moduli, coi loro stili: da qualunque posto, con `zeiras.css` i campi hanno i loro
stili, e con `bundle.css` arrivano due volte, uguali, e ciò che si vede non cambia. Chi non cambia niente resta com'è.

Dalla `v5.34.0` (#4562) fuori da `zeiras.css` stanno anche gli stili di otto componenti che un modulo usa solo in alcune pagine,
ognuno in `resources/css/zeiras/<Nome>.css` e importato dal modulo che ne usa le classi: `DateField.css` e `Calendar.css` da
`DateField` (che apre il calendario), `Calendar.css` da `Calendar`, `RichTextField.css`, `AgendaGrid.css`, `ReorderList.css`,
`AppointmentItem.css` e `InlineEdit.css` dal loro componente, `ColorPicker.css` da `ColorPicker` e da `CardColorPicker`. Le
regole d'altri che il bundle mette sotto i loro commenti (la `FilterBar` e le celle della `DataTable` sotto `ReorderList`, il
`RadioGroup` sotto `AgendaGrid`) restano in `zeiras.css`, e quelle del `Calendar` sotto `RichTextField` vanno in `Calendar.css`;
le azioni di `AppointmentItem`, che la densità al tocco riprende più avanti, restano in `zeiras.css` per non cambiare l'ordine
delle regole. Nell'app di prova il CSS d'ingresso con `zeiras.css` scende da 24.768 a 21.139 byte con gzip (3,5 KB in meno; vedi
«Quanto pesa il CSS»). Ciò che si vede non cambia: con `zeiras.css` ognuno arriva coi suoi stili da qualunque posto lo si prenda,
e con `bundle.css` non cambia niente.

Dalla `v5.92.0` (#5064, Decisione 38786 di zr-pm-ac) escono da `zeiras.css` anche gli stili di `DataTable`, della lavagna
(`KanbanBoard`, `KanbanColumn`, `KanbanCard`, `DealPipeline`, `DealCard`), di `StatCard`, `StepList` e `RadioGroup`, in
`DataTable.css`, `KanbanBoard.css`, `StatCard.css`, `StepList.css` e `RadioGroup.css`: li importano i moduli che ne usano le
classi. Nel bundle non hanno un commento loro, e li segnano le loro classi proprie (`PER_CLASSI` di
`scripts/componenti-genera.mjs`), fuori quelle che un modulo scrive a mano (`zr-col-add` di zr-board resta in `zeiras.css`).
Una regola che nel CSS a parte vincerebbe su una che nel bundle la segue (stessa specificità, una proprietà in comune, lo stesso
elemento possibile) resta in `zeiras.css`: l'aspetto non cambia. `zeiras.css` scende da 35.903 a 32.867 byte con gzip -9.

Dalla `v5.125.0` (#5230, contropartita del lotto 0614, Decisione di zr-pm-ac del 17/12) esce allo stesso modo anche il
`ToggleGroup`, in `ToggleGroup.css`, che il suo modulo importa: chi usa il componente non cambia niente, perché il CSS a parte
arriva dopo `zeiras.css`, che i moduli collegano dal loro `app.css` (una pagina che importa nello stesso file i componenti e
`zeiras.css` mette prima `zeiras.css`). Chi scrive a mano le
classi `.zr-toggle` senza il componente importa `vendor/zeiras/zr-core/resources/css/zeiras/ToggleGroup.css` dopo
`zeiras.css`. Sei regole restano in `zeiras.css` perché l'ordine le trattiene: `zeiras.css` scende da 34.567 a
34.369 byte con gzip -9.

Dalla `v5.126.0` (#5234, Decisione di zr-pm-ac del 17/12) esce allo stesso modo il `SetupFlow`, la procedura guidata a passi, in
`SetupFlow.css`, che il suo modulo importa; la `SetupCard` resta in `zeiras.css`. Chi scrive a mano le classi `.zr-setup` senza
il componente importa `vendor/zeiras/zr-core/resources/css/zeiras/SetupFlow.css` dopo `zeiras.css`. Con lo stesso tag arriva il
lotto 0615 del design system: sotto i 400 px la testata tiene il titolo su una riga sua e mette tipo, stato e «Salta» su quella
dopo, «Salta» a destra (richiesta 509). Le regole che l'ordine trattiene restano in `zeiras.css`, compresa quella nuova della
testata: `zeiras.css` scende da 34.369 a 33.343 byte con gzip -9.

Dalla `v5.142.0` (#5283, contropartita del lotto 0629, Decisione 43203 di zr-pm-ac) escono allo stesso modo il sito pubblico, in
`SiteHeader.css` (le classi `.zr-site` e `.zr-foot` e quelle delle sezioni della `LandingPage`), e la cartella di Project, in
`ProjectFolder.css`: li importano i moduli dei componenti che li usano (`SiteHeader`, `SiteFooter`, `LandingPage`, `Hero` e le
sezioni; `ProjectFolder`). Chi scrive a mano le classi `.zr-folder` o `.zr-site` senza il componente importa
`vendor/zeiras/zr-core/resources/css/zeiras/ProjectFolder.css` o `…/SiteHeader.css` dopo `zeiras.css`. Le regole che l'ordine
trattiene restano in `zeiras.css`, che scende da 34.635 a 33.992 byte con gzip -9.

**Il tema di Tailwind 4** (dalla `v5.0.0`, #3536): `resources/css/zeiras-tailwind.css` dà a Tailwind 4 i nomi dei token — ogni
colore (`bg-surface-raised`, `text-ink-muted`, `border-line-strong`), le due famiglie (`font-display`, `font-sans`), i raggi
(`rounded-md`, `rounded-pill`), le ombre (`shadow-card`) e gli stili di testo (`text-heading-1`) —, e ogni classe legge la
variabile del token da `zeiras-token.css`. Il modulo lo importa in quest'ordine: il CSS del design system (`bundle.css` o
`zeiras.css`), `zeiras-token.css`, `tailwindcss`, poi il tema:

```css
@import '../../vendor/zeiras/zr-core/resources/css/bundle.css';
@import '../../vendor/zeiras/zr-core/resources/css/zeiras-token.css';
@import 'tailwindcss';
@import '../../vendor/zeiras/zr-core/resources/css/zeiras-tailwind.css';
```

È un `@theme inline reference`: non scrive niente nella pagina, e un modulo che non usa una classe non paga niente. Esce da
`npm run token` insieme a `zeiras-token.css`, e un token nuovo entra da sé al riallineamento. Un modulo che ha nel suo CSS lo stesso
blocco `@theme` scritto a mano lo può togliere; gli alias che aggiungono nomi (`--spacing-space-*`, `--z-index-*`) restano nel
suo CSS, dopo l'import. Una riga che svuota un gruppo di serie di Tailwind (`--text-*: initial`, `--color-*: initial`) va invece
fra `@import 'tailwindcss'` e il tema del pacchetto: dopo, svuoterebbe anche i nomi del pacchetto, e le classi sparirebbero
senza errore. Chi non usa Tailwind non lo importa.

**Il JS**, da uno dei due ingressi del pacchetto (due dalla `v1.15.0`). React lo porta il frontend: il pacchetto non ne ha
una copia. Dalla `v2.0.0` c'è un terzo ingresso, `…/resources/js/frasi`, solo per le tre funzioni di chi mostra le
notifiche in una pagina sua (vedi «Passare alla v2»), e dalla `v3.0.0` anche per la quarta, `destinazioneDellaNotifica`
(vedi «Passare alla v3»).

- **L'ingresso per le app**, `resources/js/app` (dalla `v1.15.0`): la cornice e ciò che le sta intorno, cioè gli stessi nomi
  dell'ingresso di sempre tranne `Zeiras`. I componenti del design system si prendono per nome dal loro modulo,
  `resources/js/zeiras/componenti`, e nella build del frontend entra solo ciò che l'app usa: i componenti della cornice, più
  quelli delle sue pagine. Dalla `v4.30.0` ogni componente ha un modulo suo, `resources/js/zeiras/<Nome>`, che `componenti`
  ri-esporta soltanto (#3511): un componente che usa solo una pagina a richiesta (`import()`) sta nel pezzo di quella pagina, e
  non nel JS d'ingresso, anche quando la pagina lo importa da `componenti` (`import { DataTable } from '…/zeiras/componenti'`).
  Non così se la pagina chiede `componenti` stesso con `import()`: il modulo è già nell'ingresso, e i componenti che la pagina
  ne usa stanno lì. Lo stesso nome dai due posti è lo stesso componente. Dei moduli si importano per nome, come contratto, solo
  `componenti` e i tre coi loro tipi (`MentionField`, `AddressField`, `Alert`): gli altri nomi e la cartella `interni/` cambiano
  coi riallineamenti. Il `package.json` del
  pacchetto dice quali file hanno effetti quando si importano (`sideEffects`: i CSS, il TypeScript, il bundle UMD): una build
  che lo legge, come Vite, lascia fuori i moduli che nessuno usa.

  ```ts
  import { Cornice, type DatiDellaCornice } from '../../vendor/zeiras/zr-core/resources/js/app';
  import * as Zeiras from '../../vendor/zeiras/zr-core/resources/js/zeiras/componenti';
  ```

  Da questo ingresso nessuno scrive `window.Zeiras` né `window.React`.

  **MentionField ha anche un modulo suo** (dalla `v3.1.0`), `resources/js/zeiras/MentionField`, per chi lo usa solo in una
  pagina o in un dialogo che si carica a richiesta (`import()`). Fino alla `v4.29.0` il modulo dei componenti era uno solo: la
  cornice lo importa, quindi stava nel JS d'ingresso, e con lui ogni componente che una qualunque pagina ne prendeva, anche a
  richiesta. Preso dal suo modulo, MentionField sta nel pezzo della pagina che lo usa e il JS del primo carico non lo porta;
  dalla `v4.30.0` è così anche importato da `…/zeiras/componenti`.

  ```ts
  import { MentionField, type MentionOption } from '../../vendor/zeiras/zr-core/resources/js/zeiras/MentionField';
  ```

  Da `…/resources/js/zeiras/componenti` (e da `window.Zeiras`) MentionField resta com'era. Fino alla `v4.29.0` nella stessa
  app si prendeva da un posto solo, perché i due posti erano due copie, ognuna col suo contatore degli id dei campi; dalla
  `v4.30.0` `componenti`, e con lui `window.Zeiras`, lo ri-esporta dal suo modulo: è lo stesso componente, col contatore
  uno. Il modulo esce da `npm run componenti` come quello dei componenti, ed è lo stesso
  componente del design system, riga per riga; le etichette di partenza (`MENTION_LABELS`) sono quelle di `componenti`
  (dalla `v4.30.0` lo stesso oggetto), e si cambiano con la prop `labels`.

  **AddressField ha un modulo suo allo stesso modo** (dalla `v3.2.0`, col design system che lo porta),
  `resources/js/zeiras/AddressField`, con le stesse regole: da `…/zeiras/componenti` e da `window.Zeiras` c'è anche lui, fino
  alla `v4.29.0` nella stessa app si prendeva da un posto solo (dalla `v4.30.0` i tre posti danno lo stesso componente), e le etichette di partenza (`ADDRESS_LABELS`) si cambiano con la prop `labels`.

  ```ts
  import { AddressField, type AddressPlace, type AddressSuggestion } from '../../vendor/zeiras/zr-core/resources/js/zeiras/AddressField';
  ```

  AddressField non chiama Google: i suggerimenti di Google Places li chiede il frontend dalla sua parte server, a ogni
  `onQuery`, e li passa al campo in `suggestions`. Per un modulo di Zeiras a parlare con Google è un metodo di
  zr-backoffice, non il server del modulo. Il browser non parla con Google, e la CSP della cornice non cambia. Nei
  frontend la ricerca di Google resta spenta (il campo accetta il testo libero) finché la chiave e l'informativa non
  sono approvate.

  Dalla `v4.8.1` ha un modulo suo anche l'Alert, `resources/js/zeiras/Alert`, ma è della cornice: lo prende il pezzo degli
  avvisi della cornice ridotta (#3055). Un frontend prende l'Alert da `…/zeiras/componenti`, come prima: dalla `v4.30.0` è lo
  stesso componente del modulo suo.

- **L'ingresso di sempre**, `resources/js`: in più dà `Zeiras`, il design system intero in un oggetto, e lo scrive anche in
  `window.Zeiras`, con `window.React`. Resta com'è, coi nomi di prima: chi non cambia niente resta sulla `^1` senza toccare
  una riga.

  ```ts
  import { Zeiras } from '../../vendor/zeiras/zr-core/resources/js';
  ```

**Il passaggio** all'ingresso per le app, in ogni file che importa da zr-core, sono due righe: `import * as Zeiras from
'…/resources/js/zeiras/componenti'` al posto di `import { Zeiras } from '…/resources/js'` (`Zeiras.Button` resta
`Zeiras.Button`), e gli altri nomi da `…/resources/js/app` al posto di `…/resources/js`. I due ingressi non si mescolano
nella stessa app: basta un file che importa ancora dall'ingresso di sempre perché nella build torni il design system
intero. Non si rompe niente (i componenti sono gli stessi oggetti, in una copia sola), ma il peso torna quello di prima. Chi
nei suoi test spia un componente della cornice sull'oggetto `Zeiras` (`vi.spyOn(Zeiras, 'AppShell')`) dalla `v1.15.0` spia il
modulo dei componenti (`import * as componenti from '…/resources/js/zeiras/componenti'`, poi `vi.spyOn(componenti,
'AppShell')`), da qualunque ingresso: è da lì che la cornice li prende. E ciò che la cornice dà all'`AppShell` come
`children` dalla `v1.15.0` è sempre un frammento, anche fuori dallo stato ridotto: la pagina è il suo secondo figlio, e un
caso che confrontava `children` con la pagina la cerca lì.

**Quanto pesa**, su tre app di prova che montano la cornice, costruite da Vite minificate e con React fuori (la CI di
zr-core le ricostruisce e le pesa a ogni giro: i numeri sono di questa versione):

| App di prova | JS | con gzip | a richiesta | con gzip |
|---|---|---|---|---|
| solo la cornice, dall'ingresso per le app | 72,1 KB | 24,7 KB | 144,3 KB | 33,2 KB |
| la cornice e due componenti per nome | 104,5 KB | 35,4 KB | 169,3 KB | 41,2 KB |
| la stessa cornice, dall'ingresso di sempre | 534,1 KB | 174,1 KB | 139,5 KB | 30,9 KB |

Le prime due colonne sono il JS d'ingresso, quello che la pagina scarica subito. «A richiesta» sono le frasi delle
notifiche, dalla `v1.20.0`: tre file `.json`, uno per lingua (circa 3 KB l'uno con gzip), che la cornice chiede con
`fetch` quando si apre la campanella; dalla `v4.30.0` una pagina ne scarica uno solo, quello della lingua della persona
(prima due, con quello dell'inglese). Prima stavano nel JS d'ingresso, che per la sola cornice pesava 69,3 KB (18,8 con gzip). Il quarto è un pezzo
di JS, i rimedi provvisori di tastiera (circa 1,9 KB con gzip), che la cornice chiede quando si monta: vedi «Il fuoco nel
pannello delle notifiche», «Tab dentro un dialogo aperto» e «Menu del profilo e barra dei moduli senza errori di accessibilità», sotto. Il quinto, dalla `v2.0.0`, è un altro pezzo di JS, quello
della campanella (circa 1,3 KB con gzip; dalla `v3.0.0` circa 1,9 KB): ciò che compone le righe delle notifiche e carica le
frasi, che la cornice chiede con `import()` quando si apre la campanella, non quando si monta, e dalla `v3.0.0` anche le righe
del registro che dicono dove si apre ogni notifica, con la funzione che le legge. Il sesto, dalla `v2.8.0`, è il pezzo della ricerca
(circa 1,5 KB con gzip dalla `v3.6.0`, circa 1,7 KB dalla `v3.9.0`): la richiesta, ciò che si fa della risposta e la riga di un risultato, che la cornice chiede al
primo fuoco nel campo della ricerca (vedi «La ricerca», sotto). Il settimo, dalla `v3.7.0`, è il pezzo degli avvisi
(circa 0,8 KB con gzip, circa 1,1 KB dalla `v4.8.1`): i testi dei due avvisi della cornice ridotta, nelle tre lingue — chi non ha accettato i documenti
legali, e Zeiras che non risponde —, e dalla `v4.8.1` l'Alert del design system che li mostra, che la cornice chiede solo quando passa a uno di quei due stati. L'ottavo, dalla `v3.8.0`, è il
pezzo della tastiera (circa 1,2 KB con gzip nella `v3.8.0`, circa 1,4 KB dalla `v3.8.1`): i rimedi che servono solo a chi preme un tasto — «Tab dentro un dialogo aperto» e
Esc col fuoco nel pannello della ricerca, sotto —, usciti da quello dei rimedi (che scende a circa 1,4 KB con gzip nella `v3.8.0`, ed è a circa 1,8 KB dalla `v3.8.1`), che lo
chiede al primo tasto premuto: chi usa solo il mouse non lo scarica. I tasti premuti prima che arrivi non si perdono: il pezzo
dei rimedi li tiene e glieli ripete quando arriva. Un Tab lo ferma quando un `DetailPanel` a tutta pagina sotto 720 px trattiene
il fuoco (un `Dialog` aperto lo trattiene da sé, dalla `v4.23.0`), perché il fuoco non ne esca prima del rimedio (arrivato il
pezzo, ogni Tab porta il fuoco dove l'avrebbe portato il browser, o lo tiene nel pannello; se nel frattempo il pannello si è
chiuso, il fuoco resta dov'è), e gli altri tasti premuti dopo quel Tab, finché il pezzo non arriva e il pannello resta aperto, si fermano e si perdono: arriverebbero
all'elemento da cui il Tab voleva uscire. Altrove il Tab resta del browser (dalla `v3.8.1`: nella `v3.8.0` si fermava in tutta la
pagina, e dopo un clic a metà pagina il fuoco ripartiva dall'inizio). Un tasto premuto prima che arrivi
il pezzo dei rimedi, che la cornice chiede quando si monta, si perde come prima: lo vede solo il browser. Nel JS d'ingresso di queste app c'è anche l'aiuto
con cui Vite carica i pezzi a richiesta (circa 0,7 KB con gzip): un'app che ha già pagine a richiesta lo porta comunque.
Il nono, dalla `v4.35.2`, è il pezzo del tocco (circa 1,2 KB con gzip): le carte della `DealPipeline` trascinate col dito (vedi
«Le carte della DealPipeline col dito», sotto), che il pezzo dei rimedi chiede solo quando in pagina entra una lavagna. Dalla
`v4.36.0` anche le schede della `KanbanBoard` (vedi «Le schede della KanbanBoard col dito»). Dalla `v5.16.0` non c'è più: le
carte e le schede col dito le porta il design system (lotto 0536, voce #4164). Il decimo, dalla `v5.35.0`, è il pezzo del tema
del workspace (circa 3,1 KB con gzip): le derivazioni di `aspettoPubblico` coi due temi dei token, che la cornice chiede solo
quando i dati portano un tema (vedi «Il tema del workspace», sotto).
I pesi fra parentesi sono misure del 12/10/2026 (quelli dei rimedi, della campanella e della ricerca, del 13/10/2026, quello della campanella della `v3.0.0` del 24/10/2026, e quelli della tastiera, degli avvisi e dei rimedi delle `v3.7.0`-`v3.8.1` del 26/10/2026), e la CI non li ricontrolla: quelli che ricontrolla sono i numeri della
tabella, e i tetti. Il JS d'ingresso dell'app che prende solo la cornice ha un tetto, che la CI misura a ogni giro: 25.339 byte con
gzip. Dalla `v2.11.5` è sceso di 440 byte: i dati di esempio e i formattatori dei numeri del design system sono usciti dal JS
d'ingresso, e il tetto è ciò che pesa con le correzioni di questa versione dentro, e niente oltre. Dalla `v2.20.0` sono
30 byte in più, quelli dell'impronta di zr-auth che ogni richiesta della cornice porta in `X-Zr-Persona` (un'eccezione per la
sicurezza fra persone), e dalla `v2.20.1` altri 7, perché ogni richiesta porta l'impronta della cornice che la fa, e dalla `v2.22.0` altri 49: il design system nuovo, con
il codice dell'`AppShell` più grande (37 byte), e Finanze nel registro e nelle tre lingue (12), un'altra eccezione dichiarata di zr-pm, e dalla `v2.25.0` altri 25: la cornice riconosce «senza impronta» come il layout (4 byte), un modulo non attivo non porta più al suo 403 (14) e il pezzo dei rimedi riceve `naviga` (9), un'eccezione di zr-pm per tre voci (Decisione 15231), e dalla `v2.25.2` altri 18: il nome del contenuto della pagina nelle tre lingue, che il rimedio che lo mette nel giro del Tab riceve anche a ogni cambio di lingua (un'eccezione di zr-pm per un difetto grave di tastiera, Decisione 15823), e dalla `v2.25.3` altri 16: la riga del registro che apre il contatto dalla notifica del credito sotto zero (un'eccezione di zr-pm, Decisione 16110; se una patch libera byte nel registro, il tetto riscende). Dalla `v3.0.0` è sceso
di 456 byte: le righe del registro che dicono dove si apre ogni notifica, e la funzione che le legge, sono uscite dal JS
d'ingresso e stanno nel pezzo della campanella (Decisione 16181 di zr-pm). Dalla `v3.2.3` sono 17 byte in più: un modulo
spento non si mostra nel menu Moduli a chi non può attivarlo (un'eccezione di zr-pm, Decisioni 16812 e 16828; se una patch
libera byte, il tetto riscende). Dalla `v3.6.0` sono 80 byte in più: l'invito della ricerca nomina le prenotazioni e i
calendari di Bookings dove Bookings è attivo, coi loro nomi da elenco nelle tre lingue (un'eccezione di zr-pm: la misura
vera; le loro risorse e i loro testi stanno nel pezzo della ricerca), altri 75: la ricerca che passa al
caricamento dal primo tasto di una parola nuova, l'ora corta delle notifiche e il nome del «+» che dà il modulo (un'eccezione
di zr-pm, Decisione 18231), e altri 25: il colore che il workspace ha scelto, nel selettore (8 byte misurati, e 20 di
margine: un'eccezione di zr-pm), e altri 25: la ricerca che non resta in caricamento quando nel campo si incolla la parola
che c'era già (5 byte misurati, e 20 di margine: l'ultimo rialzo senza contropartita, zr-pm). Dalla `v3.7.0` è sceso di
404 byte: i testi dei due avvisi della cornice ridotta sono usciti dal JS d'ingresso, nel pezzo a richiesta degli avvisi,
l'ingresso pesa 403 byte in meno, e il tetto è la sua misura più 20 (zr-pm: l'ingresso sotto i 17.400 togliendo peso, senza
alzare la soglia; il margine sta nel peso tolto, non nel tetto). Dalla `v3.8.1` è salito di 40 byte, alla misura più 20: la
cornice ridotta richiede il pezzo degli avvisi se non è arrivato (sì di zr-pm). Dalla `v3.9.0` è sceso di 123 byte, alla misura più 20:
i testi dei codici nella seconda riga di un risultato della ricerca (i ruoli di un membro, l'esito di un'opportunità) sono
usciti dal JS d'ingresso, nel pezzo della ricerca (Decisione 18762 di zr-pm). Dalla `v4.2.0` è salito di 360 byte, alla
misura più 20: il design system nuovo, col codice dell'`AppShell` per la ricerca all'invio, `settings={false}` e la foto
nell'avatar (352 byte), e la foto della persona nella cornice (8); un'eccezione di zr-pm senza contropartita (Decisione
20570). Dalla `v4.4.0` è sceso di 693 byte, alla misura più 20: nel JS d'ingresso c'è solo l'italiano, e inglese e spagnolo
sono file a richiesta (Decisione 20618 di zr-pm; «Il precarico della lingua», in fondo), con un tetto ciascuno, la misura
più 20: 948 byte l'inglese e 1.071 lo spagnolo, con gzip. Dalla `v4.7.0` è salito di 308 byte, alla misura più 20: il
design system nuovo (il lotto 0512), col codice dell'`AppShell` e del `Menu` per le impostazioni del workspace, il modulo «Da
attivare», il numero col suo nome e il fuoco dei menu, che la cornice non usa ancora tutto; un'eccezione di zr-pm come quella
della `v4.2.0` (Decisione 21046), e quando l'avviso della cornice ridotta esce dal JS d'ingresso il tetto riscende. Dalla
`v4.8.0` è salito di altri 378 byte, alla misura più 20: il lotto 0513 del design system, col codice del `Button` (`busy`), del
`Menu` (Home, Fine e la voce spenta che dice perché) e l'icona `chevronUp`; un'eccezione di zr-pm come quella della `v4.7.0`,
con la stessa contropartita: l'avviso della cornice ridotta fuori dal JS d'ingresso (#3055). Dalla `v4.8.1` è sceso di 110
byte, alla misura più 20: l'Alert del design system, che la cornice usa solo per l'avviso della cornice ridotta, arriva col
pezzo degli avvisi, dal suo modulo (#3055, Decisione 21220 di zr-pm). Dalla `v4.9.0` è salito di 55 byte, alla misura
più 20: il lotto 0514 del design system, col codice del `Menu` per le voci di una scelta (`checked`); un'eccezione di zr-pm
senza contropartita. Dalla `v4.10.0` è salito di 411 byte, alla misura più 20: i lotti 0515 e 0516 del design system, coi
testi comuni dei componenti in tre lingue (`COMMON_LABELS`), che l'`AppShell` porta nel JS d'ingresso con la riga
delle notifiche (`NotificationItem`) e `Label`; un'eccezione
di zr-pm. Dalla `v4.11.0` è salito di 247 byte, alla misura più 20: il design system con «Il mio spazio», lo spazio cliente
di zr-account, dentro l'`AppShell`, che la cornice non usa ancora ma il cui codice entra lo stesso; un sì di zr-pm senza
contropartita. Dalla `v4.17.0` è salito di 420 byte, alla misura più 20: il lotto 0517 del design system ne porta 478
(`navigate`, la zona viva dell'avviso, il contenuto nel giro del Tab, il singolare), e i rimedi che l'`AppShell` ora fa da sé
ne tolgono 58; un sì di zr-pm (Decisione 22019). Dalla `v4.18.0` è salito di 547 byte, e il tetto è la misura più 20 (Decisione 22074 di
zr-pm): il lotto 0518 del design system porta nell'`AppShell` il salto al contenuto, il caricamento dal tasto, il numero sceso detto al
lettore di schermo, la zona del numero dei risultati e altre tredici righe, e i rimedi delle righe 5, 46 e 56 escono dall'ingresso; la
contropartita sta nei pezzi a richiesta, che scendono alla loro misura più 20: 1.507 byte i rimedi, 1.576 la tastiera, 1.797 la ricerca.
Dalla `v4.20.0` è salito di 146 byte (Decisione 22247 di zr-pm): i lotti 0520 e 0521 del design system portano il menu del «+»
alto quanto lo spazio, con `returnFocus`, e il menu Moduli che si chiude col clic fuori e col Tab; la contropartita sono le due
chiamate che segnano lette le notifiche, che servono solo a pannello aperto e sono uscite dal JS d'ingresso, nel pezzo della campanella.
Dalla `v4.22.0` sono 112 byte in più, la misura più 20 (Decisione 22312): la campanella che in assistenza non scrive e la condizione
che mette la fascia di assistenza sopra la pagina; la fascia, coi suoi testi nelle tre lingue, sta nel pezzo degli avvisi.
Dalla `v4.25.0` sono 40 byte in più, la misura più 20 (Decisione 22468): la prop `spazio` e la condizione che mette «Il mio
spazio» nel selettore dei workspace; i due testi nelle tre lingue e il clic stanno nel pezzo degli avvisi.
Dalla `v4.26.0` sono 238 byte in più, la misura più 20 (sì di zr-pm-07 del 07/11): il lotto 0522 del design system porta il `Dialog` che prende il fuoco e
trattiene il Tab, il `Menu` che segue il suo pulsante, i nomi dei colori di `Label` nelle tre lingue, il «+» che si chiude senza
voci e l'Esc che non chiude anche il cassetto, e il lotto 0523 il nome «Moduli e pagine» del `nav` della barra; la contropartita sono i rimedi delle righe 4 e 136, tolti: il pezzo dei rimedi
scende a 1.362 byte. Dalla `v4.26.1` risale a 1.472 (1.462 misurati), per eccezione senza contropartita (sì di zr-pm-07 dell'08/11): il
nome del selettore dei workspace e del pulsante del profilo dal loro testo, finché l'`AppShell` non lo fa da sé (righe 240 e 241).
Dalla `v5.3.0` lo stesso per il pulsante del menu sotto i 720 px quando mostra il nome del modulo (riga 281, #3858): il nome è il
modulo, «Apri il menu» o «Chiudi il menu» la descrizione; senza il nome del modulo tiene il suo `aria-label`. Il tetto del pezzo non cambia.
Dalla `v4.30.0` il JS d'ingresso scende di 73 byte, alla misura più 20: ogni componente del design system ha un modulo suo (#3511),
e la build prende di ognuno solo ciò che la cornice usa. Dalla `v4.31.0` sale di 92, alla misura più 20: la cornice chiede
il solo file della lingua della persona, senza l'inglese (#3530, 8 in meno), e il lotto 0527 del design system porta lo stato
`inactive` della voce del menu, con «Non attivo» nelle tre lingue (sì di zr-pm-07 del 10/11); il riquadro del piano esce, coi
suoi due testi. I file dell'inglese e dello spagnolo hanno un tetto di 938 e 1.059 byte, la misura più 20.
Dalla `v4.32.0` sale di 28, alla misura più 20: il menu Moduli dell'ospite, coi soli moduli che il backoffice gli dà (#3686,
sì di zr-pm-97 del 13/11).
Dalla `v4.34.0` sale di 121, alla misura più 20: il codice che carica il CSS di un pezzo a richiesta prima di eseguirlo, che
Vite mette nell'ingresso da quando un pezzo ha un CSS; gli stili della fascia di assistenza arrivano col pezzo degli avvisi e
non stanno più nel CSS di ogni pagina, che perde più di quanto l'ingresso prende (#3723, sì di zr-pm-74 del 14/11).
Dalla `v4.35.0` sale di 109, alla misura più 20: il link alla privacy per la verifica Google, la voce
«Informativa privacy» nel menu del profilo (#3753, Decisione di zr-pm-cc del 13/11). I file dell'inglese e dello spagnolo
salgono a 977 e 1.103 byte, la misura più 20.
Dalla `v5.6.0` scende di 116, alla misura più 20: gli spazi degli assistenti nell'`AppShell` costano 105 byte (#4088,
richieste 306-310), e l'ora corta delle notifiche esce dal JS d'ingresso e sta nel pezzo della campanella, che la cornice
chiede a pannello aperto (222 in meno; zr-pm-a0, 21/11). Dalla `v5.12.0` sale di 900, alla misura più 20: l'`AppShell` del lotto
0530 porta nel cassetto le azioni del modulo che a 320 px col testo al 200% non stanno nella barra, e rende il fuoco ad «Apri il
menu» (#4095, richiesta 283; sì di zr-pm-a0, 21/11). Dalla `v5.31.0` sale di 196, alla misura più 20: le voci con `target: '_blank'`
si aprono in una scheda nuova col testo comune `newTab` in tre lingue (richiesta 287, +169) e il numero oltre 99 è «99+» (richiesta 257,
+31), dal lotto 0545 (#4384; sì di zr-pm-a0, 25/11). Dalla `v5.32.0` sale di 84, alla misura più 20: Project nel registro dei
moduli, col suo nome e la sua icona (#4579, +22, Decisione di zr-pm 31004), e i lotti 0546 e 0547 del design system (+62). I
file dell'inglese e dello spagnolo salgono a 998 e 1.127 byte, la misura più 20. Dalla `v5.35.0` sale di 72, alla misura più
20: la riga che chiede il pezzo del tema del workspace solo coi dati che lo portano, e lo toglie (#4701); le derivazioni e i due
temi dei token stanno nel pezzo, che ha il suo tetto, 3.177 byte (la misura più 20); 3.370 dalla `v5.117.0`, coi
colori della striscia delle carte nei due temi (#5195); 3.544 dalla voce #5511, coi cinque
temi pronti dei workspace, due colori per modo. Col principale del workspace gli stati
restano quelli del design system: «Fatto» non prende il colore del tema. Dalla `v5.41.0` sale di 351, alla misura più 20:
la `DataTable` nella lingua della pagina, coi suoi testi inglese e spagnolo nei file delle lingue e il `LabelsProvider` del
design system attorno alla pagina (#4735, richiesta 398); i file dell'inglese e dello spagnolo salgono a 1.213 e 1.364 byte,
la misura più 20. Dalla `v5.49.0` salgono a 1.278 e 1.436 byte, la misura più 20: i testi del selettore «Colonne» della
`DataTable` (#4800, richiesta 421). Dalla `v5.54.0` a 1.307 e 1.465, la misura più 20: il nome della casella dell'unica
colonna visibile (#4816, richiesta 423). Dalla `v5.56.0` a 1.604 e 1.803, la misura più 20: i testi del `TreeTable` (#4614,
richiesta 390). Dalla `v5.98.0` a 1.627 e 1.828, la misura più 20: il nome del percorso «‹ genitore» (#5085, lotto 0594). Dalla
`v5.148.0` a 1.614 e 1.811, la misura più 20: quel nome non c'è più (#5218, lotto 0633). Dalla #5973 a 1.700 e 1.895, la
misura più 20: i testi della `DataTable` col `Pager` (richiesta 655). Dalla `v5.198.0` a 2.182 e 2.427, la misura più 20: i
testi del filtro per colonna della `DataTable` (richieste 672 e 675). Dal lotto 0703 l'inglese a 2.203, la misura più 20: i testi
del `TreeTable` che ordina e filtra (richiesta 651); lo spagnolo resta a 2.427. Dal lotto 0714 a 2.263 e 2.513, la misura più 20: i
sei versi dell'ordine per tipo della `DataTable` (richiesta 657).
Dalla voce 0698 (richiesta 676) il pannello dell'imbuto, le etichette dei filtri attivi e il foglio «Filtra e ordina» della
`DataTable` stanno in un pezzo a richiesta, `interni/filtroARichiesta.js`, che la tabella chiede con `import()` al primo
montaggio: nell'ingresso di chi usa la `DataTable` resta il solo pulsante dell'imbuto. L'app «la cornice e due componenti per
nome» ha un tetto suo, 36.341 byte con gzip, la misura più 20 (zr-pm-ac, 31/12); il pezzo degli assistenti sale a 2.257, la
misura più 20, perché `h` e `cx` passano in file comuni all'ingresso e ai pezzi.
Dalla `v5.200.0` (lotto 0699, richiesta 677) nello stesso pezzo stanno anche la barra «Filtra e ordina» sopra la tabella, gli
annunci dei risultati per i lettori di schermo e i testi del filtro. Finché il pezzo non è arrivato la barra non c'è, e degli
annunci c'è la sola regione vuota, così i cambi di dopo si leggono; il tetto dell'app per nome scende a 35.433 byte, la misura
più 20, e quello del campo «Chiedi» sale a 3.901, la misura più 20, perché cambiano i moduli comuni con l'ingresso. Nella stessa
versione il pulsante del foglio del filtro dice «Apply» in inglese e «Aplicar» in spagnolo (richiesta 678), e in una colonna
larga quanto il suo titolo (col testo al 200 %, o in una tabella a colonne fisse) titolo e imbuto vanno a capo: l'imbuto sotto, a
destra nelle colonne allineate a destra, e il titolo non esce più dalla sua cella (richiesta 679).
Dalla `v5.201.0` un clic sull'imbuto dato prima che il pezzo arrivi non si perde: arrivato il pezzo, l'imbuto vero si apre
(segnalato il 31/12), e il tetto dell'app per nome sale a 35.466 byte, la misura più 20.
Dalla `v5.202.0` (lotto 0700) la `DataTable` filtrata per colonna e senza righe mostra `emptyFiltered`, il vuoto della lista
filtrata che scrive il modulo (richiesta 680), e il link di una colonna `list: 'none'` è la fermata della riga solo dove la colonna
si vede (richiesta 681): il tetto dell'app per nome sale a 35.828 byte, la misura più 20.
Dalla `v5.204.0` (lotto 0701) una lista letta in parte e paginata in memoria dà alla `DataTable` il `totalAtLeast` senza
`onPage`: si sfogliano le righe che ci sono e il piè dice «1–25 di 500+», senza il numero dell'ultima pagina; un filtro della
tabella lo toglie, dal server resta com'era (richiesta 662): il tetto dell'app per nome sale a 36.054 byte, la misura più 20.
Dalla `v5.205.0` (lotto 0702) il `Calendar` `picker` con `availability` prenota solo un giorno di `marked` che non è
spento, con fondo e punto; gli altri sono grigi, senza barra, si raggiungono e non si scelgono, e il nome di ogni giorno dice
«disponibile» o «non disponibile» nelle tre lingue (richiesta 654, kit di Bookings). Senza la prop il calendario non cambia.
Dalla `v5.210.0` (lotto 0704) la `KanbanBoard` e la `DealPipeline` si ordinano e si filtrano (`sorts`, `filterFields`,
richiesta 651): «Ordina» col suo menu e «Filtra» col pannello dei campi, che arriva a richiesta come l'imbuto della
`DataTable` (prima c'è il pulsante, e un clic dato prima del pezzo lo apre quando arriva). Senza le prop nuove non cambiano.
Hanno
un tetto anche i cinque pezzi di JS a richiesta (sei dalla `v4.35.2` alla `v5.12.0`, col pezzo del tocco), ognuno alla sua misura: 3.511 byte la campanella (3.482 fino alla voce #5818, 3.438 fino alla voce #5907, 3.376 fino alla `v5.119.0`, 3.351 fino alla `v5.113.1`, 3.148 fino alla `v5.110.0`, 3.108 fino alla voce #4333, 2.991 fino alla `v5.32.0`, 2.949 fino alla `v5.31.0`, 2.741 fino alla `v5.5.0`, 2.685 fino alla `v5.3.0`), 2.350 i rimedi (2.269 fino alla voce #6103, 2.213 fino alla `v5.192.1`, 2.269 fino alla `v5.98.0`, 2.234 fino alla `v5.30.0`, 2.085 fino alla `v5.12.0`, 2.337 fino alla `v5.7.0`, 1.951 fino alla `v5.5.0`, 1.640 fino alla `v5.0.1`, 1.472 fino alla `v4.35.1`), 1.797 la
ricerca, dalla `v3.7.0` 778 gli avvisi e dalla `v4.8.1` 1.108, con l'Alert, e dalla `v4.22.0` 1.554, con la fascia di assistenza (la misura più 20), e dalla `v4.25.0` 1.776, con «Il mio spazio», e dalla `v4.30.0` 1.730, coi moduli per componente, e dalla `v4.34.1` 1.859, col foglio di stile non arrivato richiesto una volta, e dalla `v5.171.1` 2.008, con l'altezza della barra di assistenza per i browser di prima (#5481), e dalla `v3.8.0` 1.201 la tastiera, 1.438 dalla `v3.8.1`, 1.993 dalla `v3.10.0`, 2.000 dalla `v3.14.1` e 1.576 dalla `v4.18.0` (la misura più 20, di riga in riga per i rimedi di tastiera e al più
2.000 byte: Decisione 18611; i byte che
lascia liberi nel pezzo dei rimedi restano nel suo tetto, per i prossimi rimedi: zr-pm, 26/10/2026), e dalla `v4.35.2` 1.240 il pezzo
del tocco, 1.359 dalla `v4.35.3`, 1.390 dalla `v4.35.4` (la misura più 20; i rimedi salgono a 1.640, la misura più 20, per ciò che lo chiede e gli passa il dito: sì di zr-pm-74 del 16/11), 1.443 dalla `v4.36.0`, con le schede della `KanbanBoard` (richiesta 294, la misura più 20, sì di zr-pm-74 del 16/11), e 1.500 nella stessa, col padding della lavagna a fine corsa (la misura più 20), e 1.541 nella stessa, coi rilievi R5 e R6 della revisione della `v4.35.2` (la misura più 20), e 1.583 dalla `v4.36.1`, con `dragenter` e `dragleave` (R2 della revisione della `v4.36.0`, la misura più 20), e 1.678 dalla `v5.0.1`, col segno della lavagna quando il puntatore ne esce (richiesta 299, regola di zr-pm-74 del 18/11; la misura più 20). Dalla `v5.16.0` il pezzo del tocco non c'è più: lo fa il
design system (lotto 0536, voce #4164), e i rimedi, senza ciò che lo chiedeva e gli passava il dito, scendono, e con Spazio sulla riga della `DataTable` (richiesta 382) e il comando con
`aria-live` inerte (363) sono a 2.234, la misura più 20; nella `v5.31.0` a 2.269, la misura più 20, con l'`Alert` che a dialogo aperto è
inerte quando ha un comando, mentre i `Toast` restano vivi (#4515); nella `v5.99.0` a 2.213, la misura più 20: il punto 1 della 363 (la descrizione del `Dialog`) esce, lo fa il design system (richiesta 473), e resta vivo anche il `Toast` muto, senza `role` (richiesta 472, #5084); nella `v5.192.2` di nuovo a 2.269, la misura più 20, col `title` del nome del modulo accorciato nella barra stretta (R19); dalla #6103 a 2.350, la misura più 20, con la richiesta del pezzo del suggerimento al posto del `title`. I rimedi salgono a 1.951 nella `v5.1.0`, la misura più 20: la carta
della `DealCard` senza importo (richiesta 259, rimedio provvisorio, sì di zr-pm-74 del 18/11), e a 2.337 nella `v5.6.0`, la misura
più 20: il `Dialog` descritto dalla sua `description` e il resto della pagina inerte a dialogo aperto (richiesta 363, sì di
zr-pm-a0 del 25/11). Quello dei rimedi era di
1.922 byte fino alla `v3.13.0`, ed è salito di 57 nella `v3.14.0`, alla misura più 20: il menu a cassetto aperto dice di essere
una finestra, e sta nel pezzo che si carica sempre perché serve a chi usa un lettore di schermo col tocco (Decisione 19069 di zr-pm).
Nella `v3.14.2` è salito di altri 69, alla misura più 20: un `Dialog` che si apre prende il fuoco e alla chiusura lo rende, e
sta nel pezzo che si carica sempre perché un dialogo si apre anche col mouse (un'eccezione di zr-pm per l'accessibilità,
Decisione 19411: se un rimedio stretto libera byte, il tetto riscende). Nella `v3.14.3` di altri 10, a 2.058: un dialogo
senza niente che prenda il fuoco, un «Attendi», lo prende su di sé (Decisione 19428). Nella `v4.13.2` di altri 39, a 2.097, la misura più 20: il clic di «Apri il menu» che
porta il fuoco nel cassetto, passato qui dal pezzo della tastiera, che col primo tasto Invio arrivava dopo il clic (#3329; la
tastiera scende di 31 byte; sì di zr-pm-07). Quello della ricerca era di 1.004 byte, ed è salito di 534 nella `v3.6.0`: 532 per le prenotazioni e i calendari
di Bookings, coi loro testi nelle tre lingue e la data della prenotazione (un'eccezione di zr-pm: la misura vera), e 2 per
le impronte nuove dei nomi dei pezzi, col codice uguale, e di altri 23 nella `v3.8.0`: 3 per le impronte nuove dei nomi dei
pezzi, ancora col codice uguale, e 20 di margine (zr-pm), e di altri 147 nella `v3.9.0`, alla misura più 20: i testi dei
codici dei risultati, usciti dal JS d'ingresso (Decisione 18762). Quello dei rimedi è salito di 102 byte nella `v3.4.0`, per il pannello delle notifiche senza punti di riferimento e
per la barra in alto sotto la ricerca (Decisione 17522 di zr-pm), e di altri 102 nella `v3.6.0`: 82 per il pannello della ricerca
nel giro del Tab e per i clic sul percorso che passano da `naviga`, e 20 di margine (Decisione 18266 di zr-pm), poi di altri 52:
Esc col fuoco nel pannello della ricerca chiude la ricerca (zr-pm, 26/10). Quello della campanella era di 1.969 byte, ed è salito di 16 nella `v3.2.2`: la riga del registro che apre il
preventivo dalla richiesta di un cliente (un'eccezione di zr-pm, Decisione 16510), e di altri 3 nella `v3.5.0`: il codice
del pezzo è quello di prima, ma coi titoli delle schede senza assegnatario i file delle frasi hanno impronte nuove nel nome,
che il pezzo porta e che si comprimono peggio (un'eccezione di zr-pm, Decisione 17826). Nella `v3.6.0` è salito di altri
213: le tre righe di Bookings e la data delle notifiche, col giorno e l'ora o il solo giorno (un'eccezione di zr-pm: la
misura vera), e di altri 21 nella stessa: 1 per le impronte nuove dei nomi dei pezzi, col codice uguale, e 20 di margine
(zr-pm). Nella `v4.16.0` è salito a 2.330, la misura più 20: il titolo del Gate per esito, 22 byte (sì di zr-pm-07, senza
contropartita). Nella `v4.20.0` è salito a 2.592, la misura più 20: le due chiamate che segnano lette le notifiche, uscite dal JS
d'ingresso (Decisione 22247). Nella `v4.23.0` è salito a 2.729, la misura più 20: le quattro righe delle notifiche da cliente
nel registro, la funzione che apre una notifica da cliente in «Il mio spazio» e le due chiamate che segnano lette con le
rotte del cliente, che la cornice del cliente prende dal pezzo (sì di zr-pm-07). Nella `v4.30.0` è sceso a 2.685, la misura
più 20: chiede solo il file delle frasi della lingua della pagina, senza l'inglese (#3511). Nella `v5.4.0` è salito a 2.741, la
misura più 20: le due righe degli avvisi di Finanze nel registro delle destinazioni e i loro titoli (#3569). Nella `v5.6.0` è salito a 2.949, la
misura più 20: l'ora corta delle notifiche, uscita dal JS d'ingresso (#4088, regola di zr-pm-74 sotto 1 kB). Nella `v5.32.0` è salito a
2.991, la misura più 20: la riga della menzione nel piano di Project nel registro delle destinazioni (#4626). Nella `v5.32.1` è salito a
3.108, la misura più 20: i titoli e le righe delle sette notifiche di Project. Con la voce #4333 è salito a 3.148, la misura più
20: il nome di chi è uscito dal workspace nel titolo della sua notifica. Con la `v5.111.0` (voce #5140) è salito a 3.351, la
misura più 20: i nomi di Project nel titolo, e sotto cosa fare. Con la `v5.114.0` (voce #4326) è salito a 3.376, la misura più
20: la riga dei crediti degli assistenti finiti nel registro delle destinazioni. Con la `v5.120.0` (voce #5212) a 3.438,
la misura più 20: il nome della funzione che chi legge ha perso, nell'avviso della nomina di Project. Con la voce #5907 a
3.482, la misura più 20: la riga del lavoro di AI Board che aspetta il sì nel registro delle destinazioni, e i due titoli di AI Board. Con la voce #5818 a 3.511, la misura più 20: la To-do con la scelta «Senza
assegnatario» e la proposta nuova di AI Board nel registro delle destinazioni. Dalla `v2.0.0` l'eccezione per i
rimedi provvisori di tastiera è finita: ciò che compone le righe delle notifiche è uscito dal JS d'ingresso, e sta nel
pezzo della campanella.

I due componenti sono `Button` e `DataTable`. **Per misurarlo nel frontend**, prima e dopo il passaggio: `npm run build`, poi
`find public/build/assets -name '*.js' -exec gzip -9 -c {} + | wc -c` dà i byte di tutto il JS, con gzip. Che il passaggio è
completo lo dice `grep -rhoE --include='*.js' 'window\.Zeiras ?= ?Object\.assign' public/build | wc -l`: risponde 0
dall'ingresso per le app, 1 finché un file importa dall'ingresso di sempre.

**Quanto pesa il CSS** (dalla `v3.3.0`), su un'app di prova con la cornice e MentionField e AddressField presi dai loro moduli
in due pagine a richiesta, col CSS del design system e quello dei token, costruita come le tre di sopra (la CI la ricostruisce e
la pesa a ogni giro):

| App di prova | CSS | con gzip | a richiesta | con gzip |
|---|---|---|---|---|
| la cornice e i due campi a richiesta, con `bundle.css` | 270,1 KB | 43,6 KB | 16,4 KB | 5,0 KB |
| la cornice e i due campi a richiesta, con `zeiras.css` | 131,7 KB | 22,8 KB | 16,4 KB | 5,0 KB |

Le prime due colonne sono il CSS d'ingresso, quello che la pagina scarica subito; «a richiesta» sono i file CSS che
arrivano coi pezzi, ognuno una volta, gli stessi nelle due righe: quelli dei due campi e, dalla `v4.34.0`, quello della fascia
di assistenza, che arriva col pezzo degli avvisi (#3723: il CSS d'ingresso scende di 0,4 KB con gzip). Con `bundle.css` gli stili dei due campi stanno anche nel
CSS d'ingresso. Dalla `v3.15.0` il CSS d'ingresso porta le cinque `@font-face` dei font del pacchetto al posto dell'`@import`
di Google (1,6 KB, 0,4 KB con gzip); i woff2 sono file a parte, e il browser ne scarica solo quelli che servono.

**I tipi**: i sorgenti del pacchetto sono TypeScript, e il frontend li compila col proprio `tsconfig`, dalla cartella del
pacchetto. Vogliono `target` ES2022 o più recente, con la sua libreria (dalla `v1.9.0`). Reggono `strict`, `noUnusedLocals` e
`noUnusedParameters` e, dalla `v1.9.0`, le nove opzioni più strette che la CI di zr-core accende a ogni giro (il suo
`tsconfig.stretto.json`, che nello zip non arriva): `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
`noImplicitReturns`, `noFallthroughCasesInSwitch`, `noImplicitOverride`, `noPropertyAccessFromIndexSignature`,
`verbatimModuleSyntax`, `erasableSyntaxOnly`, `noUncheckedSideEffectImports`. Un frontend le può accendere senza fermarsi sui
file di zr-core. Con `exactOptionalPropertyTypes` ciò che il frontend dà alla cornice ed è facoltativo accetta `undefined`:
le props facoltative di `Cornice` e di `LayoutDellaCornice` (`product={undefined}`) e le chiavi facoltative dei dati della
cornice (`aziende: undefined`), anche quelle di `prodotti` e quelle dentro un'azienda. I tipi del design system
(`index.d.ts`) no: lì una chiave che non si dà si omette, e le voci di `nav`, di `crumbs` e di `create` hanno la sua forma.
La misura è con `skipLibCheck`, come nei `tsconfig` dei frontend: `index.d.ts` è una copia del design system, e zr-core non
la corregge.

**Le intestazioni di sicurezza**: una riga nel `bootstrap/app.php` del frontend registra la classe che le scrive su ogni
risposta di Laravel — più sotto, «Le intestazioni di sicurezza».

Il design system è uno solo per app, quello di zr-core: il frontend non ne tiene una copia sua.

### Passare alla v2

La `v2.0.0` cambia un import per chi installa: le tre funzioni per chi mostra le notifiche in una pagina sua —
`rigaDellaNotifica`, `titoloDellaNotifica` e `risorsaDellaNotifica` — non si importano più dai due ingressi
(`…/resources/js` e `…/resources/js/app`) ma da `…/resources/js/frasi`. Nomi e argomenti sono quelli di prima. I
risultati cambiano in due casi, come nel pannello: il nome di chi ha fatto oltre i 60 caratteri esce tagliato nel titolo
(`rigaDellaNotifica`), e un nome fatto solo di caratteri che non si vedono vale come un nome che manca (vedi «Le
notifiche»). Chi importa `…/resources/js/frasi` da una pagina che sta nel JS d'ingresso si porta lì anche il pezzo della
campanella: si importa da una pagina caricata a richiesta.

```diff
-import { rigaDellaNotifica } from '../../vendor/zeiras/zr-core/resources/js/app';
+import { rigaDellaNotifica } from '../../vendor/zeiras/zr-core/resources/js/frasi';
```

`resources/js/frasi` c'è dalla `v1.20.0`, con `rigaDellaNotifica` e `titoloDellaNotifica`: per queste due l'import si può
cambiare restando sulla v1, prima di aggiornare; `risorsaDellaNotifica` da lì si importa dalla `v2.0.0`. Un frontend che non
usa nessuna delle tre non cambia niente nel codice. Il perché: un modulo che un ingresso riesporta resta nel JS d'ingresso
di ogni app, anche di quelle che non lo usano; ora ciò che compone le righe delle notifiche è un pezzo a richiesta, che la
cornice chiede quando si apre la campanella (vedi «Quanto pesa», sopra). Nei test del frontend la riga
`beforeAll(() => frasiInMemoria())` resta com'è: dà alla cornice anche quel pezzo.

### Passare alla v2.8

La `v2.8.0` non cambia niente nel codice di chi installa: stessa `Cornice`, stessi dati, stesse rotte. Cambiano due cose
che nei test di un frontend si possono vedere. La seconda riguarda solo chi dà alla cornice dei dati senza il segno della
lettura — un `subito` composto a mano senza `sessione_il`, una `cornice` intera senza `aggiornati_il` (la parte server del
pacchetto il segno lo mette sempre): se quei dati portano un'altra persona rispetto a chi la cornice mostra, la cornice non
disegna niente e chiama `location.reload()` (vedi «La cornice in due dati»). Un caso che cambia persona con dati senza
segno trova lo schermo vuoto: ai dati del caso si dà il segno, da tutte e due le parti. La prima è quando arriva
il codice della ricerca, che dalla `v2.8.0` è un pezzo a richiesta (vedi «La ricerca», in «La cornice»). Finché il pezzo non è arrivato la richiesta a `POST /cornice/ricerca` non parte: un caso che scrive
nel campo, lascia passare i 300 ms dall'ultimo tasto e guarda subito le richieste partite non ne trova, perché la richiesta
parte poco dopo, quando l'`import()` del pezzo è finito. La riga che il file di preparazione dei test ha già per le
notifiche, `beforeAll(() => frasiInMemoria())`, dalla `v2.8.0` dà alla cornice anche il pezzo della ricerca: con quella riga
la ricerca parte allo scadere dei 300 ms, e i casi restano com'erano. Un frontend che non la ha la aggiunge (vedi «Le
notifiche»: `frasiInMemoria` sta in `vendor/zeiras/zr-core/resources/js/prove.ts`); un caso che rifà i moduli
(`vi.resetModules()`) la richiama dopo l'import, come per la campanella. In una pagina vera non c'è niente da fare, se il JS che contiene la
cornice non è servito con una coda (vedi «La ricerca»): chi
mette il fuoco nel campo trova il pezzo arrivato prima di aver scritto due lettere, e a rete lenta il primo risultato arriva
quando arrivava (vedi «La ricerca»).

### Passare alla v3

La `v3.0.0` cambia due cose per chi installa. `destinazioneDellaNotifica` non si importa più dai due ingressi
(`…/resources/js` e `…/resources/js/app`) ma da `…/resources/js/frasi`, come le altre tre funzioni per chi mostra le
notifiche in una pagina sua; nome, argomenti e indirizzi sono quelli di prima. E le voci del `registro` non hanno più il
campo `notifiche`: le righe che dicono dove si apre ogni notifica stanno in `resources/registro/notifiche.json`, che legge
solo il pezzo della campanella. Chi importa `destinazioneDellaNotifica` cambia una riga:

```diff
-import { destinazioneDellaNotifica } from '../../vendor/zeiras/zr-core/resources/js/app';
+import { destinazioneDellaNotifica } from '../../vendor/zeiras/zr-core/resources/js/frasi';
```

Chi legge `notifiche` da una voce del `registro` (nessun frontend, il 24/10/2026) usa `destinazioneDellaNotifica`, che dà
l'indirizzo; un frontend che non usa né l'una né l'altro non cambia niente. Come per le altre tre, chi importa
`…/resources/js/frasi` da una pagina che sta nel JS d'ingresso si porta lì anche il pezzo della campanella: si importa da
una pagina caricata a richiesta. Il perché: le righe delle destinazioni e la funzione che le legge erano nel JS d'ingresso
di ogni app, anche di quelle che non mostrano le notifiche in una pagina loro; ora la cornice le chiede col pezzo della
campanella, che al clic su una notifica c'è già. I tetti della `v3.0.0` (vedi «Quanto pesa», sopra, per quelli di adesso): 17.478 byte con gzip il JS
d'ingresso dell'app che prende solo la cornice, 456 meno di prima, e 1.969 il pezzo della campanella, che porta le righe.
La parte server (`GET /cornice/notifiche`, `idsDellaNotifica`) dà gli stessi `ids` di prima ai tipi che avevano già una riga;
ai due delle Scadenze, che nella `v2.25.4` non l'avevano e avevano `ids` vuoti, dà quelli del percorso che si apre
(`persona_id`, altrimenti `organizzazione_id`, altrimenti nessuno).

### Passare alla v3.3

Nessun frontend deve cambiare niente: `bundle.css` resta com'era. La `v3.3.0` aggiunge `resources/css/zeiras.css`, per chi
prende MentionField e AddressField solo dai loro moduli (`…/resources/js/zeiras/MentionField` e `…/AddressField`): il CSS del
primo carico non porta i loro stili, che arrivano col modulo, nelle pagine caricate a richiesta. Il passaggio è una riga del
CSS:

```diff
-@import '../../vendor/zeiras/zr-core/resources/zeiras/bundle.css';
+@import '../../vendor/zeiras/zr-core/resources/css/zeiras.css';
 @import '../../vendor/zeiras/zr-core/resources/css/zeiras-token.css';
```

Chi prende anche uno solo dei due campi da `…/zeiras/componenti` o da `window.Zeiras` non lo fa: con `zeiras.css` quel campo
resterebbe senza stili (fino alla `v4.29.0`: dalla `v4.30.0` `componenti` porta gli stili dei due campi, vedi «Il CSS»). Il risparmio è di circa 0,5 KB con gzip (vedi «Quanto pesa il CSS», sopra).

Una cosa cambia, con `bundle.css`, per chi prende MentionField dal suo modulo (dalla `v3.1.0`) e AddressField da
`…/zeiras/componenti` o da `window.Zeiras` (nessun frontend, il 25/10/2026): dalla `v3.3.0` il modulo di MentionField porta i
suoi stili, che arrivano dopo il bundle e allungano la lista di AddressField. Chi è in questo caso prende anche AddressField dal
suo modulo, o MentionField da `componenti` (vedi «Il CSS», sopra). Dalla `v4.30.0` il caso non c'è più: da `componenti`
AddressField arriva dal suo modulo, coi suoi stili.

### Passare alla v3.8

Per chi viene da una versione 3 di prima, una per una: che cosa cambia per il modulo, che cosa si tocca nel codice, che cosa
cambia nei test del modulo, che cosa si controlla. Dove non c'è niente da toccare basta l'aggiornamento (`composer update
zeiras/zr-core`, poi la build), e un modulo indietro di più versioni le fa tutte in un colpo solo: le righe si sommano.

| Versione | Che cosa cambia | Che cosa si tocca | Che cosa cambia nei test del modulo | Che cosa si controlla |
|---|---|---|---|---|
| `v3.2.2` | il titolo e la destinazione della richiesta di un cliente sul preventivo (`crm.preventivo.richiesta`) | niente | niente | niente fuori dal CRM |
| `v3.2.3` | il menu Moduli non mostra i moduli spenti a chi non li può attivare (17 byte in più nell'ingresso) | niente | un caso che da membro cerca un modulo spento nel menu Moduli non lo trova più | da membro nessun modulo spento nel menu; da proprietario o amministratore sì |
| `v3.3.0` | `resources/css/zeiras.css`, il CSS del primo carico senza gli stili di MentionField e AddressField | niente; se il modulo li prende solo dai loro moduli, una riga del CSS («Passare alla v3.3») | niente | le pagine con i due campi hanno i loro stili |
| `v3.4.0` | la testa e il piede del pannello delle notifiche non sono punti di riferimento; a 720 px o meno le azioni della barra in alto, con le `actions` del modulo, si nascondono sotto la ricerca aperta | niente | un test del modulo che a 720 px o meno apre la ricerca e poi clicca la campanella va riletto | axe a 390 px con la ricerca aperta, senza `target-size` |
| `v3.5.0` | `Cornice::nuovoWorkspace()` nella parte server; il titolo delle schede senza assegnatario | niente; «Nuovo workspace» da una pagina del modulo, se serve («Un workspace nuovo da una pagina del modulo») | niente | niente |
| `v3.6.0` | la ricerca trova le prenotazioni e i calendari di Bookings dove Bookings è attivo; le notifiche di Bookings coi titoli e la data; la ricerca in caricamento dal primo tasto; l'ora corta delle notifiche («10 min fa»); il nome del «+» (`createLabel`); il pannello della ricerca nel giro del Tab, con Esc; i clic sul percorso passano da `naviga`; i menu della barra in alto sopra il pannello di dettaglio («Esci» si clicca a pannello aperto); i titoli del promemoria di una To-do, delle scadenze di una scheda e dell'invito accettato; nel selettore il colore che il workspace ha scelto | `createLabel` dal layout o con `useCornice`, se il «+» ha un nome suo; **non navigate da `onCrumb`**: la visita partirebbe due volte | l'ora di una notifica si legge corta («10 min fa», non «10 minuti fa»); scritta una parola, il pannello della ricerca è in caricamento fino alla risposta: un caso che cerca «Nessun risultato» la aspetta; con la ricerca aperta c'è una fermata del Tab in più, il pannello; un clic su una voce del percorso di questa origine chiama `naviga` e non cambia `location` | `scripts/uat-cornice.mjs` del tag su una pagina del modulo con il percorso e il «+» |
| `v3.6.1` | le scadenze di una scheda e il promemoria di una To-do aprono la scheda e la To-do; l'invito accettato apre Impostazioni › Membri della Dashboard | niente | un caso che apre una di quelle notifiche e si aspetta la pagina delle notifiche trova la scheda, la To-do o Impostazioni › Membri | un clic su quelle notifiche apre la pagina, non più la pagina delle notifiche |
| `v3.7.0` | i testi dei due avvisi della cornice ridotta (documenti da accettare, Zeiras che non risponde) in un pezzo a richiesta, fuori dal JS d'ingresso: 403 byte in meno, tetto 17.296 | niente | un caso che cerca uno dei due avvisi subito dopo il disegno lo aspetta (`await act(() => vi.dynamicImportSettled())`) | l'avviso compare con l'accettazione richiesta, e senza backoffice («Zeiras non risponde») |
| `v3.8.0` | i rimedi della sola tastiera (il Tab che resta dentro un `Dialog` aperto, Esc dal pannello della ricerca) in un pezzo a richiesta, chiesto al primo tasto: chi usa solo il mouse non lo scarica | niente | il primo tasto premuto porta il pezzo: un caso che preme Tab come primo tasto del file, dovunque sia (dalla `v3.8.1` solo con un dialogo aperto), o Esc nel pannello della ricerca, e guarda subito dove è il fuoco lo aspetta (`await act(() => vi.dynamicImportSettled())` dopo il tasto); il tasto non si perde, arriva quando arriva il pezzo | Tab in un dialogo aperto resta dentro anche come primo tasto della pagina |
| `v3.8.1` | rimedi di tastiera e di lettore di schermo: le voci «Presto» fuori dal giro del Tab, col nome «CRM, Presto»; nel selettore dei workspace Home e Fine, e il fuoco che esce lo chiude; il fuoco che esce dalla ricerca la chiude, e la parola resta; scelto un risultato il campo si svuota; scelta una voce del «+» con la tastiera il fuoco torna al «+»; nelle notifiche col nome nel titolo l'avatar è nascosto ai lettori di schermo; il primo Tab si ferma solo con un dialogo aperto; il pezzo degli avvisi che non arriva si richiede | niente | dopo il primo tasto (il pezzo della tastiera): col selettore aperto il fuoco che va fuori lo chiude; dopo una voce del «+» scelta con Invio il fuoco è sul «+». Dal montaggio (il pezzo dei rimedi): una voce «Presto» non ferma il Tab e il suo nome è «<voce>, Presto»; il fuoco che esce dalla ricerca la chiude; dopo un risultato il campo è vuoto; un Tab fuori da un dialogo non aspetta più il pezzo; l'avatar di una notifica col nome nel titolo non si trova per ruolo. Un caso che si aspettava il contrario va riletto | `scripts/uat-cornice.mjs` del tag: S.1, S.2, P.2, le righe `.7` e `.8` della ricerca |
| `v3.10.0` | rimedi di tastiera e di lettore di schermo: a 720 px o meno, con la ricerca aperta, campanella e profilo nel giro del Tab (#2805); Esc dalla ricerca lascia il fuoco nel campo e col cassetto aperto lo chiude anche da lì (#2800, #2807); il cassetto aperto con la tastiera trattiene il fuoco (#2806); profilo, «+» e campanella si chiudono quando il Tab porta il fuoco fuori (#2804); Home e Fine nel menu del profilo e nel «+» (#2802); le linguette «Per me» e «Tutte» con le frecce, e nel giro del Tab solo quella scelta (#2803); la ricerca dice quanti risultati ha trovato (#2801); l'opzione attiva della ricerca scorre in vista (#2799) | niente | dopo il primo tasto (il pezzo della tastiera): Esc dalla ricerca lascia il fuoco nel campo; col cassetto aperto il Tab gira fra le sue voci; profilo, «+» e campanella si chiudono col fuoco che esce; nel pannello delle notifiche il Tab si ferma su una linguetta sola. Dal pezzo della ricerca: un paragrafo `role="status"` in fondo al documento, «Risultati: N». Un caso che si aspettava il contrario va riletto | `scripts/uat-cornice.mjs` del tag: K, K390, T, M, N, Q e V |
| `v3.11.0` | i titoli dei due tipi di evento degli sprint di Project Management, «Sprint creato» e «Sprint modificato», con chi l'ha fatto «Marta Rossi ha creato uno sprint» e «Marta Rossi ha cambiato uno sprint»: prima avevano il titolo di ripiego; un clic apre la pagina delle notifiche | niente | un caso che contava i titoli o si aspettava «Novità nel workspace» per uno sprint va riletto: la cornice ha 58 titoli | niente fuori da Project Management |
| `v3.11.1` | scelta una voce del «+», con la tastiera o col mouse, il fuoco va al «+» prima che la voce faccia la sua parte: chiuso il dialogo che la voce apre, il fuoco torna al «+» e non alla pagina (#2822); un `Dialog` del design system aperto dalla voce senza fuoco lo prende lui, e alla chiusura lo rende al «+» | niente | un caso che dopo il clic su una voce del «+» si aspettava il fuoco sulla voce o sulla pagina va riletto | P.3 di `uat-cornice.mjs`, dove l'ultima voce del «+» apre un dialogo |
| `v3.12.0` | col menu a cassetto aperto (sotto i 1024 px), un Esc dato in un `<dialog>` del browser, o che la pagina ha già gestito (`preventDefault`), chiude solo il suo: il cassetto resta aperto e il fuoco resta dove il browser lo rende (riga 136, #2826) | niente; col cassetto aperto quell'Esc non arriva agli ascolti in bolla sul `document` e sulla finestra (li ferma il rimedio sul `body`), e vale anche per un `<dialog>` non modale; un Esc gestito in bolla sul `document` chiude ancora il cassetto | un caso che col cassetto aperto dà Esc in un dialogo, o in un campo che lo gestisce, e si aspetta il cassetto chiuso va riletto | K390.8 e K390.9 di `uat-cornice.mjs` |
| `v3.13.0` | gli stili di testo di `tokens.json` come variabili in `zeiras-token.css` (`--text-heading-1`, `--text-heading-1--line-height`, `--text-heading-1--font-weight`, `--text-heading-1--letter-spacing`…; «Gli stili di testo», sopra): il CSS dei token pesa circa 0,9 KB in più, 0,1 KB con gzip | niente; per scrivere il testo per nome, gli stili nel tema di Tailwind (`@theme inline reference`) e le classi `text-<stile>` al posto dei valori scritti a mano | niente | i titoli e i testi passati a `text-<stile>` hanno la misura, l'interlinea e il peso di prima |
| `v3.14.0` | sotto i 1024 px, dove la barra laterale è un menu a cassetto, il cassetto aperto ha `role="dialog"`, e chiuso — o con la finestra allargata — torna senza: un lettore di schermo sa che copre la pagina (riga 111, #2341); niente `aria-modal`, perché il pulsante che lo chiude sta fuori dal cassetto; il tetto del pezzo dei rimedi sale a 1.979 byte | niente | col cassetto aperto la barra laterale si trova per ruolo come `dialog`, non come `complementary`; con un `Dialog` o un `DetailPanel` del modulo aperto sopra, i dialoghi per ruolo sono due: un caso che ne cercava uno solo (`getByRole('dialog')`) va riletto | K390.10 e K390.11 di `uat-cornice.mjs` |
| `v3.14.2` | un `Dialog` del design system che si apre dentro la cornice col fuoco fuori lo prende sul suo primo elemento (senza indicazione, la «×» Chiudi dell'intestazione), e chiuso, se il fuoco è rimasto sulla pagina, lo rende all'elemento che lo aveva (#2871); il fuoco già dentro il dialogo resta dov'è: lo ha portato il modulo, o `autoFocus` di React su un pulsante; un'anteprima (`inline`) non lo prende; il tetto del pezzo dei rimedi sale a 2.048 byte | niente; chi dà già il fuoco al dialogo da sé, alla sua apertura, può continuare a farlo, e il rimedio non lo sposta | un caso che dopo l'apertura di un `Dialog` si aspettava il fuoco fuori dal dialogo, o sul `body` dopo la chiusura, va riletto | G.1 di `uat-cornice.mjs` |
| `v3.14.3` | un `Dialog` che entra senza nessun elemento che prenda il fuoco — un «Attendi» — lo prende su di sé (`tabindex="-1"`): se il dialogo che l'ha aperto si chiude mentre l'«Attendi» resta, il fuoco resta lì e non torna al pulsante dietro il velo, dove Invio lo premerebbe; chiuso, torna a chi lo aveva; il tetto del pezzo dei rimedi sale a 2.058 byte | niente: è la versione da installare al posto della `v3.14.2` | un caso che dopo l'apertura di un `Dialog` senza elementi si aspettava il fuoco fuori, o il dialogo senza `tabindex`, va riletto | G.2 di `uat-cornice.mjs` |
| `v3.15.0` | i font del design system dal pacchetto, non da Google Fonts (#2945): `resources/css/bundle.css` (il bundle intero) e `resources/css/zeiras.css` importano `resources/css/font.css`, coi woff2 di `resources/fonts/`; la CSP di tutti ha `'self'` in `font-src` | chi importa `resources/zeiras/bundle.css` passa a `resources/css/bundle.css`, una riga del CSS, e toglie dal layout i suoi collegamenti a Google Fonts («Passare alla v3.15»); chi è su `css/zeiras.css` solo i collegamenti, se li ha | un caso che confronta la CSP intera ha `font-src 'self' https://fonts.gstatic.com`; un caso che vuole l'`@import` di Google, o una build senza font, va riscritto («Passare alla v3.15») | nella build del modulo cinque woff2 e nessun `fonts.googleapis.com` né `fonts.gstatic.com`, nemmeno nel layout; nel browser nessuna richiesta a Google |
| `v3.16.0` | la cornice dello staff, `CorniceDelloStaff` (#2944): l'`AppShell` per il backoffice di Zeiras senza `Cornice::dati()`, coi testi suoi in `resources/lingue/staff/`; nessuna rotta, e l'app che prende la `Cornice` pesa come prima (vedi «La cornice dello staff») | niente per chi monta la `Cornice`; il backoffice dello staff monta `CorniceDelloStaff` | niente | `scripts/uat-cornice.mjs --staff` su `staff.html` (S.1-S.3) |
| `v3.17.0` | il Toast della cornice, `ToastDellaCornice` (#2910): il `Toast` del design system già in basso al centro, a 24 px dal fondo più il bordo sicuro del telefono, sopra dialoghi, pannelli e cassetto; l'app che non lo usa pesa come prima (vedi «Il Toast della cornice») | niente; chi mostra un `Toast` col suo CSS di posizione può passare a `ToastDellaCornice` e togliere quel CSS | niente | `scripts/uat-cornice.mjs --staff` su `staff.html` (TO.1-TO.4) |
| `v3.17.1` | con un `Dialog` aperto il Toast della cornice si rende dentro il dialogo: il Tab del dialogo arriva ad «Annulla» e il lettore di schermo lo legge; chiuso il dialogo torna nel `body` (#2951); il testo entra nella regione `role="status"` 100 ms dopo la regione, perché sia annunciato | niente | niente | `scripts/uat-cornice.mjs --staff` su `staff.html` (TO.5) |
| `v4.0.0` | la CSP di tutti senza Google Fonts: `style-src 'self'` e `font-src 'self'` (#2946); stringe, quindi maggiore («Passare alla v4») | `^4` nel `composer.json`, nella prossima PR; prima i font del pacchetto («Passare alla v3.15») | un caso che confronta la CSP intera la riscrive senza Google | `scripts/uat-cornice.mjs`: R.F e R.C ✅, in console nessun blocco della CSP |
| `v4.2.0` | il design system `ds-1793813518-fdc2`: token nuovi (`label` 13/18, quattro spazi, quattro raggi, `--border-strong`), `SectionCard`, `Avatar` `src`, `AppShell` `settings`, `userPhoto` e `searchOn`, `DetailPanel` `modal` e `returnFocus`, `Switch` `aria-disabled`, `LineChart` `step`; la foto della persona nella cornice (#3014) |
| `v4.3.0` | la cornice dello staff ha due prop nuove, facoltative: `configurazione={false}` toglie «Configurazione» dalla barra e dal cassetto (#2954), e `cercaAllInvio` fa partire la ricerca solo con Invio (#2965), coi due testi nelle lingue dello staff; senza, tutto come prima, e l'app che prende la `Cornice` pesa come prima | niente per chi monta la `Cornice`; il backoffice dello staff passa le due prop | niente | `scripts/uat-cornice.mjs --staff` su `staff.html` (S.4-S.5) |
| `v4.4.0` | nel JS d'ingresso delle lingue della cornice c'è solo l'italiano, e inglese e spagnolo sono file a richiesta (#3015): l'app che prende solo la cornice pesa 0,7 KB in meno con gzip. La cornice di chi ha un'altra lingua si disegna quando la sua lingua è arrivata, mai in un'altra; `Cornice::precaricoDellaLingua()` mette nella testa della pagina il precarico dei suoi file («Il precarico della lingua») | una riga nel Blade della pagina, prima di `@vite`: `{{ \Zeiras\Core\Cornice::precaricoDellaLingua() }}`. Senza, la cornice di chi non parla italiano aspetta un giro di rete in più, ed è vuota finché la lingua non arriva: mai in un'altra lingua | un caso che rende la cornice in inglese o in spagnolo vuole le lingue in memoria: `beforeAll(() => frasiInMemoria())` le dà, insieme alle frasi; senza, la cornice resta vuota finché la lingua non arriva, e se non arriva si disegna in italiano | nella testa di una pagina in spagnolo i due `<link rel="preload" as="fetch">`, di spagnolo e inglese, e nessuno in italiano; in spagnolo nessun testo della cornice in un'altra lingua dall'apertura |
| `v4.5.0` | la cornice dello staff ha due prop nuove, facoltative (#2989): `ruolo` (già tradotto dal modulo) e `sessioneFinoA` (una data ISO) mettono nel riquadro in fondo alla barra «Superadmin · 2FA» e «Sessione al più tardi fino alle 18:30. Ogni azione va nel registro.»; senza, il riquadro resta com'era | niente: le due prop si passano quando il modulo le ha | niente | S.6 su `staff.html` (`ruolo` e `fino`), a 1280 e a 390 px |
| `v4.5.1` | la cornice dello staff: il riquadro in fondo alla barra dice il giorno quando la sessione non finisce oggi (#3030), «Sessione al più tardi fino a domani alle 02:00. Ogni azione va nel registro.», o il giorno con la data oltre domani, o per una fine già passata («fino a sabato 7 novembre alle 02:00»); e se il file della lingua non arriva i testi dello staff ripiegano sull'italiano con il resto della cornice, invece di restare nella lingua chiesta (#3031) | niente | niente | S.7 su `staff.html` (`fino` domani alle 02:00) a 1280 e a 390 px, e R.L.3 su `staff.html?lingua=en` e `?lingua=es` |
| `v4.5.2` | una foto della cornice chiesta da un `<img>` a sessione scaduta non diventa la pagina di ritorno dopo l'accesso, e non cancella quella già ricordata (#3019): zr-core chiede zr-auth `0.12.128`, dove `ConGettone` ricorda il ritorno solo per le navigazioni | `composer update zeiras/zr-core zeiras/zr-auth`: zr-auth sale almeno alla 0.12.128 | niente | dopo un accesso scaduto si torna alla pagina dov'eri, non al file della foto |
| `v4.6.0` | il design system `ds-1793876570-88a8`, i due lotti del 05/11 (richieste 140-180): componenti nuovi `RadioGroup` (anche `variant="card"` e `layout="grid"`), `ToggleGroup`, `InlineEdit`, `Calendar`; `Checkbox` con aiuto ed errore; token `micro`, `wordmark`, `border-ring`; `Label` `variant="type"`, `FilterBar` `searchLabel` e `searchHint`, `RecordHeader` `statusTone`, `ChartCard` `headingLevel`, `closeLabel` su `Alert`, `Toast`, `Dialog` e `DetailPanel`, `Switch` con `aria-describedby` e `aria-invalid`; l'errore dei campi con `role="alert"`; `Button` che al tocco si prende su 44×44 e va a capo, `Switch` alto 24px | `composer update zeiras/zr-core`, poi la build | niente: nomi, props e default di prima restano; un caso che misura un pulsante, l'interruttore o il titolo di uno stato vuoto vede le misure nuove | le pagine coi pulsanti, gli interruttori, i segmentati e gli stati vuoti, a 1280 e 390 px |
| `v4.7.0` | il design system `ds-1793888110-145c`, il lotto 0512 (richieste 2, 3, 7/90, 8, 9, 11, 12/70/35, 18, 61, 72, 78, 93, 95, 96, 105, 123, 128, 163, 181-183): `MentionField` `filter={false}`; `ActivityTimeline` con i tipi `meeting` e `message`, l'esito (`outcome`, `outcomeTone`), i comandi sulla voce (`actions`) e la correzione dove sta (`edit`); `SectionCard` `more`; `DataTable` con «Ordina per» sotto i 720 px, `labels` (`DATATABLE_LABELS`) e `locale`; `AppShell` con «Impostazioni del workspace» (`workspaceSettingsHref`, `onWorkspaceSettings`) e il modulo `off` «Da attivare», che la cornice non usa ancora; `countLabel` su `NavItem`, `Tabs`, `ToggleGroup`, `PageHeader`; `closeLabel` su `Composer`, `KanbanBoard`, `WorkflowBuilder`; `InlineEdit` con l'IME e il tetto in caratteri; `Checkbox` a 44 px al tocco; il pannello della ricerca si chiude quando il fuoco esce dalla ricerca, e un `Menu` rende il fuoco al suo pulsante (il «+» della cornice lo fa ora dal design system) | `composer update zeiras/zr-core`, poi la build | niente: nomi, props e default di prima restano; un caso che conta i Tab dopo una voce del «+» o del ⋯, o che si aspetta il pannello della ricerca aperto dopo un Tab fuori, vede il fuoco al pulsante e il pannello chiuso | le pagine con tabelle a 390 px, i menu ⋯ e il «+» da tastiera, la ricerca col Tab, le cronologie delle attività |
| `v4.8.0` | il design system `ds-1793895705-5d03`, il lotto 0513 (richieste 10, 15, 21, 51, 53, 55, 69, 83, 99, 104, 132, 143, 148, 149, 151, 152, 156, 157, 161, 184): `Dialog` `size="sm"` (la domanda sì/no resta una scheda al centro anche al telefono); `FilterBar` `compact`; `ColorPicker` e `COLOR_NAMES` (nuovi); `Button` `busy`; `Composer` con `error` e `onCreate` che, se torna `false` o una Promise rifiutata, lascia il testo; `Menu` con Home e Fine e la voce spenta che dice perché (`reason`); `texts` su `KanbanCard`, `KanbanColumn` e `KanbanBoard` (`KANBAN_TEXTS`), `AddList` (nuovo) e le azioni rapide di una scheda (`actions`); `Tabs` con una sola fermata del Tab e `panelId`; l'icona `chevronUp`, che la `DataTable` usa per il crescente al posto di `trendUp`; `Column.srLabel`; `Label` con `onRemove`, `onAdd` e `wrap`; `Toast` a 44 px al tocco; `Field` `counter`; `InlineEdit` con `type`, `as="select"` e `format`. Il pezzo della tastiera non fa più Home e Fine nel menu del profilo e nel «+»: lo fa il `Menu` | `composer update zeiras/zr-core`, poi la build | niente: nomi, props e default di prima restano; un caso che si aspetta `trendUp` nell'intestazione di una colonna in ordine crescente vede `chevronUp`, e uno che si aspetta che Home o Fine non muovano il fuoco in un `Menu` della pagina lo vede muovere | le tabelle ordinate, i menu ⋯ e il «+» da tastiera, i dialoghi di conferma a 390 px, le board |
| `v4.8.1` | l'Alert dell'avviso della cornice ridotta arriva col pezzo degli avvisi, dal suo modulo `resources/js/zeiras/Alert`, fuori dal JS d'ingresso (#3055): 110 byte in meno, tetto 17.456 | niente | niente: l'avviso arriva col pezzo, come i suoi testi dalla `v3.7.0` | l'avviso compare con l'accettazione richiesta, col pulsante, e senza backoffice («Zeiras non risponde»), senza pulsante |
| `v4.9.0` | il design system `ds-1793904392-2019`, il lotto 0514 (richieste 1 e 185): `DealPipeline` per la lavagna del CRM, con numero, totale e ponderato di fase e della testa dal modulo (`count`, `total`, `weighted`, `totals`), il ponderato sotto il totale delle fasi aperte, «Mostra altre» (`hasMore`, `loadingMore`, `onMore`), «Vedi tutte» su vinta e persa (`onSeeAll`), il «⋯» di ogni scheda con «Sposta in…» e le voci del modulo (`dealActions`), `onMove` che può fermare o riportare indietro uno spostamento, più pipeline (`pipelines`, `pipelineId`, `onPipeline`); `DealCard` `actions` e `busy`; `Menu` con le voci di una scelta (`checked`, `menuitemradio`); al tocco campo di testo e select alti 44 px. Il JS d'ingresso sale di 55 byte, tetto 17.511 | `composer update zeiras/zr-core`, poi la build | niente: props nuove facoltative e stessi default; senza di loro la `DealPipeline` cambia solo per il ponderato sotto il totale delle fasi aperte e per il «⋯» sulle schede, e un caso che misura un campo di testo o una select al tocco vede 44 px | la lavagna delle trattative, i form a 390 px al tocco |
| `v4.10.0` | il design system `ds-1793913087-6ea4`, i lotti 0515 e 0516 (richieste 186, 170, 166, 68, 187, 191, 190, 188): i testi comuni dei componenti nella lingua dell'app (`LabelsProvider`, `useLabels`, `COMMON_LABELS`: la ✕ di `Dialog`, `Toast`, `Alert`, `DetailPanel`, «Annulla», «Aggiungi», «Indietro», «Togli», «non letta»; senza `LabelsProvider` seguono `<html lang>`, una lingua che il design system non ha cade sull'inglese, una pagina senza lingua resta in italiano; la prop del componente vince sempre); `KanbanCard` `votes`, il voto della retrospettiva; `NotificationItem`, la riga di una notifica, la stessa del pannello della campanella; `DealCard` `amountText`; `DealPipeline` e `DealCard` `formatAmount`; `DetailPanel` `actions`, le azioni accanto alla ✕; l'icona `archive`. Il JS d'ingresso sale di 411 byte, tetto 17.922 | `composer update zeiras/zr-core`, poi la build | in italiano niente: props nuove facoltative e stessi default. In una pagina con `<html lang="en">` o `"es"` la ✕ e gli altri testi comuni passano a quella lingua anche senza toccare il modulo: un caso che cerca «Chiudi» su una pagina inglese o spagnola trova «Close» o «Cerrar» | i dialoghi, i toast e il pannello di dettaglio in inglese e spagnolo |
| `v4.11.0` | il design system `ds-1793914149-8632`: lo spazio cliente di zr-account nell'`AppShell` (`personal`, «Il mio spazio» in cima al selettore nel gruppo «Come cliente», il selettore anche per chi è solo cliente con «Crea il tuo workspace», `plan={false}`) e `AppointmentItem`, la riga di un appuntamento. La cornice non passa `personal`: i suoi tre testi non stanno nelle lingue della cornice. Il JS d'ingresso sale di 247 byte, tetto 18.169 | `composer update zeiras/zr-core`, poi la build | niente: props nuove facoltative, senza tutto resta com'era | `AppointmentItem` e `personal` per chi fa lo spazio cliente o gli appuntamenti |
| `v4.12.0` | il titolo e la destinazione del Gate deciso di Project Management (`board.gate.deciso`, «Gate deciso»): un clic apre il Gate, che è una scheda (`/c/{id}`) | niente | un caso che apre quella notifica e si aspetta la pagina delle notifiche trova il Gate | la notifica del Gate deciso col suo titolo, e un clic apre il Gate |
| `v4.13.0` | la cornice del cliente, `CorniceDelCliente` coi dati di `Cornice::datiDelCliente()` (#3319): l'`AppShell` per «Il mio spazio» di zr-home, con la sessione dell'accesso anche senza workspace, coi testi suoi in `resources/lingue/cliente/` e la ricerca nascosta da `resources/css/cliente.css`; le aziende da cliente e la campanella aspettano zr-backoffice #3320 e #3323, e l'app che prende la `Cornice` pesa come prima (vedi «La cornice del cliente») | niente per chi monta la `Cornice`; zr-home monta `CorniceDelCliente` nelle pagine `/spazio/*` | niente | `scripts/uat-cornice.mjs --cliente` su `cliente.html` (CL.1-CL.3) |
| `v4.13.1` | nella cornice del cliente campanella e profilo restano a destra della barra in alto: senza il campo della ricerca scivolavano a sinistra, accanto alla barra laterale (`resources/css/cliente.css`) | niente: il modulo importa già `cliente.css` | niente | `scripts/uat-cornice.mjs --cliente` su `cliente.html` (CL.4) |
| `v4.13.2` | sotto i 1024 px, con Invio come primo tasto della pagina su «Apri il menu», il fuoco entra nella prima voce del cassetto come con ogni altro tasto prima (#3329, K390.5): il clic lo ascolta il pezzo dei rimedi e non più quello della tastiera | niente | niente | `scripts/uat-cornice.mjs` su `layout.html`, `staff.html` e `cliente.html` (K390.5) |
| `v4.14.0` | `Cornice::linguaDelCliente()` (#3335): la lingua della pagina per il middleware delle pagine «Il mio spazio», letta con la sessione dell'accesso; nella stessa richiesta `Cornice::datiDelCliente()` usa la sua lettura di io.mostra (vedi «La cornice del cliente») | niente; chi monta `CorniceDelCliente` mette la riga nel middleware della lingua di quelle pagine | niente | casi Pest di `CorniceDelClienteTest` |
| `v4.15.0` | `Cornice::datiDelCliente($lingua)` (#3341): la lingua della pagina per la cornice del cliente; con il prefisso di lingua nell'indirizzo (`/en/spazio/...`) la cornice segue il prefisso, senza resta la lingua del profilo (vedi «La cornice del cliente») | niente; chi ha il prefisso nell'indirizzo passa la sua lingua | niente | casi Pest di `CorniceDelClienteTest` |
| `v4.16.0` | il titolo del Gate deciso dice com'è stato deciso (#3302): «Gate approvato», «Gate approvato con prescrizioni», «Gate respinto», dall'esito che il backoffice dà nei `dati` della notifica; `GET /cornice/notifiche` porta `esito`, e `rigaDellaNotifica` e `titoloDellaNotifica` lo prendono anche da `dati.esito` (vedi «Le notifiche») | niente; una pagina che mostra le notifiche dal backoffice con `rigaDellaNotifica` passa la notifica com'è, coi `dati` | un caso che confronta per intero una notifica di `GET /cornice/notifiche` trova `esito` (`null`) dopo `quando` | la notifica di un Gate respinto o approvato col suo titolo |
| `v4.17.0` | il design system `ds-1793954760-e3af`, il lotto 0517 (richieste 199, 192, 193, 200, 91, 43, 6, 13, 14, 27/98, 29, 30, 117-118): `BrandIcon` e i marchi di Google Calendar e Outlook; `InlineEdit` `view`, `actions` e `saveOnUnmount`; il `Dialog` aperto dal `DetailPanel` sopra il pannello al telefono; «Area» al posto di «Cartella»; nell'`AppShell` `navigate`, `notificationsNotice`, `onNotificationsClose`, `active={null}`, `unreadOne` e `mainContent`. Le voci «Presto» fuori dal giro del Tab, il singolare, il contenuto nel giro del Tab col suo nome, i clic della barra laterale da `naviga` e l'avviso del numero li fa l'`AppShell`, e i rimedi della cornice che li facevano sono tolti. Il JS d'ingresso sale di 420 byte, tetto 18.589 | `composer update zeiras/zr-core`, poi la build | i test del frontend: l'avviso del numero sta nell'`AppShell` (`[role="status"][aria-live="polite"]`), non più dopo di lui fra i figli del contenitore; il pallino di una notifica non letta dice sempre «non letta»; una voce «Presto» non ha più `aria-label` (il nome è il suo testo); un clic sulla barra laterale passa da `naviga` anche senza il pezzo dei rimedi, e un ascolto su `document` o `body` che lo ferma con `preventDefault` non lo ferma più (arriva dopo l'`AppShell`): si mette sul collegamento, o in cattura | `scripts/uat-cornice.mjs` su `layout.html`, `staff.html` e `cliente.html` |
| `v4.18.0` | il design system `ds-1793958976-2de0`, il lotto 0518 (richieste 5, 46, 47, 48, 56, 87, 109, 110, 124, 129-135, 201): nell'`AppShell` «Salta al contenuto» (`labels.skipToContent`), il caricamento dal tasto, Esc che lascia il fuoco nel campo e chiude il pannello dei risultati, Home e Fine nel selettore dei workspace, il numero sceso detto al lettore di schermo, il fuoco sulla linguetta scelta, l'`Avatar` `decorative`, la barra nascosta `inert`, il pannello dei risultati nel giro del Tab col suo nome, testa e piede del pannello delle notifiche senza ruolo, `onCrumb(c, i, e)` con l'evento e il clic sul percorso da `navigate`, le linguette con le frecce, la zona del numero dei risultati (`labels.searchCount`), l'opzione attiva in vista, `search={false}`. I rimedi della cornice che li facevano sono tolti (anche il pulsante «Salta al contenuto» di zr-core); la cornice del cliente passa a `search={false}`, e `resources/css/cliente.css` resta vuoto fino alla prossima maggiore. `onCrumb` delle tre cornici riceve anche l'evento. Nel freno del backoffice (un 429 della ricerca) una parola scritta mostra il caricamento dell'`AppShell` per i 300 ms in cui aspetta, poi torna l'errore: prima l'errore restava fermo. Il JS d'ingresso sale di 547 byte, tetto 19.136 | `composer update zeiras/zr-core`, poi la build; chi monta la cornice del cliente può togliere l'import di `cliente.css` | i test del frontend: «Salta al contenuto» è il link `.zr-shell > a.zr-skip`, dentro l'`AppShell` e non più un pulsante prima di lui fra i figli del contenitore; le zone vive sono due (`.zr-search > [role="status"]` per i risultati, `.zr-top-actions > [role="status"]` per le notifiche); testa e piede del pannello delle notifiche sono `div` senza `role`; un clic sul percorso passa da `naviga`, e un `onCrumb` che vuole tenerlo chiama `preventDefault`; nella cornice del cliente non c'è il campo della ricerca | `scripts/uat-cornice.mjs` su `layout.html`, `staff.html` e `cliente.html` |
| `v4.19.0` | il design system `ds-1793964343-e08c`, il lotto 0519 (richieste 202-205 e 25): `AgendaGrid`, la griglia di un'agenda con le ore (Bookings); `DataTable` con `sort`/`onSort`, `selected`, `onMore` con `total` e `loadingMore`, `Column.minWidth` e `stickyFirst`, e le intestazioni lunghe che vanno a capo; `Tabs` `variant="underline"` sotto i 720 px in una riga che scorre, con la linguetta scelta in vista; i testi propri di `InlineEdit`, `DataTable`, `AgendaGrid` e `ReorderList` in italiano, inglese e spagnolo nella lingua dell'app, come i testi comuni della `v4.10.0` (`LabelsProvider` o `<html lang>`; `labels` vince, un testo alla volta); `ReorderList`, un elenco che si riordina (CRM). `DataTable` senza `sort`, `selected` e `onMore` ordina, seleziona e pagina come prima; il segmentato di `Tabs` è com'era. Il JS d'ingresso sale di 18 byte (19.134, `lang` nei testi comuni che l'`AppShell` porta), 2 sotto il tetto di 19.136 | `composer update zeiras/zr-core`, poi la build; Bookings può togliere `agenda-griglia.tsx`; il CRM l'ordine col select «Ordina per» e il «Mostra altri» suoi (`pages/contatti.tsx`, `aziende.tsx`), la selezione in `lib/selezione.ts`, `.schede-in-riga` in `resources/css/app.css`, `etichetteInLinea(t)` di `lib/in-linea.ts` e i suoi pulsanti «Su» e «Giù» | i test del frontend: in italiano niente; con `<html lang>` (o `LabelsProvider lang`) `en`, `es` o un'altra lingua, i testi propri di `InlineEdit` e `DataTable` passano a quella lingua o all'inglese; `COMMON_LABELS` e `useLabels()` hanno anche `lang` (un confronto per intero cambia); la prima colonna di `DataTable` ha la classe `zr-td-first`; nelle schermate le intestazioni lunghe di `DataTable` vanno a capo e, sotto i 720 px, le `Tabs` `underline` stanno in una riga che scorre | `scripts/uat-cornice.mjs` su `layout.html`, `staff.html` e `cliente.html` |
| `v4.20.0` | il design system `ds-1793976975-045a`, i lotti 0520 e 0521 (richieste 209, 211-217): `KanbanCard` col numero della scheda (`number`, «#12») davanti al titolo; `SiteFooter` e `Zeiras.PUBLISHER` senza REA e col telefono +39 0575 146 0000; nell'`AppShell` il menu Moduli si chiude anche col clic fuori e quando il fuoco esce col Tab; `DataTable` con `rowName(row)` («Seleziona Mario Rossi»), «1 selezionato» con una riga sola (`labels.selectedOne`) e `selectionDisabled`; una `Checkbox` con `disabled` si vede spenta; `Menu` alto quanto il lato con più spazio e dentro la finestra, con `returnFocus`. Le due chiamate che segnano lette le notifiche passano nel pezzo della campanella: il JS d'ingresso misura 19.257 byte, sotto il tetto di 19.282 (Decisione 22247) | `composer update zeiras/zr-core`, poi la build; il CRM può lasciare la sua barra di selezione per quella di `DataTable`; Board può togliere l'involucro suo del `Menu` (#3112) | i test del frontend: con una riga scelta `DataTable` dice «1 selezionato» (prima «1 selezionati»); un `Menu` lungo resta nella finestra con lo scroll; il menu Moduli aperto si chiude a un clic fuori o al Tab che esce; nel piè del sito niente REA e il telefono nuovo | `scripts/uat-cornice.mjs` su `layout.html`, `staff.html` e `cliente.html` |
| `v4.21.0` | il design system `ds-1793981459-3e66`, la richiesta 218 (decisa da Luciano, caricata da sola): `SiteFooter` e `Zeiras.PUBLISHER` con l'ufficio del Registro delle Imprese dopo il capitale sociale, «Registro delle Imprese: Arezzo-Siena n. 02453920510» (art. 2250 c.c.); `company.registry` e `company.registryNumber` per un altro titolare, `labels.registry` e `labels.registryNo` per le etichette. Un titolare che passa un'altra P. IVA senza `registry` non eredita l'ufficio di Zeiras | `composer update zeiras/zr-core`, poi la build; zr-sito può togliere la riga del Registro scritta da sé, se ce l'ha | i test del frontend che leggono la riga societaria del piè: dopo il capitale c'è la riga del Registro delle Imprese | `scripts/uat-cornice.mjs` su `layout.html`, `staff.html` e `cliente.html` |
| `v4.22.0` | l'assistenza (#2909): quando lo staff entra con «Accedi come», i dati della cornice portano `assistenza` (la persona assistita e `sola_lettura`, da `accessi.corrente.mostra`), sopra la pagina c'è la fascia di assistenza col pulsante «Termina l'assistenza» (`onLogout`), e la campanella mostra senza scrivere: niente «Segna tutte come lette», una notifica aperta non si segna letta, e il 403 `azione_non_consentita_in_assistenza` alla lettura apre lo stesso la risorsa. Per ogni altra sessione niente cambia | `composer update zeiras/zr-core zeiras/zr-auth` (serve zr-auth 0.12.139), poi la build | ogni pagina con la cornice legge anche `GET /v1/accessi/corrente`: il backoffice finto di zr-auth lo conosce dalla 0.12.139; un finto scritto a mano (`Http::fake`) risponde con `{data: {accesso_id, scade_il, impersonificazione: null}}`, e un caso che conta le richieste al backoffice ne conta una in più. Per una sessione che non è di assistenza le chiavi dei dati e la cornice sono quelle di prima | `scripts/uat-cornice.mjs` su `layout.html`, `staff.html` e `cliente.html`; `layout.html?assistenza=1` e `?assistenza=lettura` |
| `v4.23.0` | la campanella del cliente (#3398): nella `CorniceDelCliente` il numero delle notifiche da cliente non lette (`non_lette` nei dati di `Cornice::datiDelCliente()`), l'elenco all'apertura con l'azienda sotto il titolo, il clic che le segna lette e apre la prenotazione in «Il mio spazio» (`https://app.zeiras.com/spazio/prenotazioni/<id>`), «Segna tutte come lette»; le rotte `cornice/cliente/notifiche` col gettone dell'accesso; i titoli dei quattro tipi da cliente di Bookings (`bookings.cliente.prenotazione.*`) nelle tre lingue e la loro riga nella voce `home` del registro. E il design system `ds-1793997272-d6e5`, la richiesta 84: in `KanbanColumn` una scheda per lista nel giro del Tab, ↑ ↓ Home Fine fra le schede, ← → alla lista accanto (`KanbanTexts.cardKeys`). Per la `Cornice` e la `CorniceDelloStaff` niente cambia | `composer update zeiras/zr-core`, poi la build | zr-home: la campanella apre `/spazio/prenotazioni/{id}` (zr-home #274), che deve esserci; un caso che conta le chiavi dei dati del cliente ne trova una in più, `non_lette`, e un caso che conta le rotte della cornice tre in più | `scripts/uat-cornice.mjs` su `layout.html`, `staff.html` e `cliente.html` (con le notifiche da cliente; `?notifiche=0` senza) |
| `v4.24.0` | `form-action` si allarga per una pagina sola: un insieme di `csp_pagine` chiesto con `perLaPagina` aggiunge origini https:// anche a `form-action` (zr-superadmin #2942, la pagina che consegna l'«Accedi come» col POST); in `zr-core.csp` resta scartata, e le altre pagine restano a `'self'`. zr-auth dalla 0.12.141: il codice dell'«Accedi come» arriva al modulo solo da un POST del pannello dello staff (Decisioni 22412 e 22413). Per una CSP che non scrive `form-action` in un insieme niente cambia | `composer update zeiras/zr-core zeiras/zr-auth`, prima che zr-superadmin passi al POST: un modulo con una zr-auth più vecchia non riceve più l'assistenza | un caso che prova il ritorno dell'«Accedi come» con un GET: dalla 0.12.141 è un POST con 303 | `scripts/uat-cornice.mjs` su `layout.html`, `staff.html` e `cliente.html` (la CSP di tutti invariata) |
| `v4.25.0` | «Il mio spazio» nella cornice dei membri (#3417, per zr-home #3416): con la prop facoltativa `spazio` (`{ href }`) di `Cornice` e di `LayoutDellaCornice` il selettore dei workspace ha in cima il gruppo «Come cliente» con «Il mio spazio», non attiva, che porta all'indirizzo (un clic semplice con `naviga`); i due testi nelle tre lingue arrivano col pezzo degli avvisi, che la cornice chiede solo con la prop. Senza `spazio` niente cambia | `composer update zeiras/zr-core`, poi la build; `spazio` lo passa chi sa che la persona è anche cliente di un'azienda con lo spazio acceso (in zr-home, `io.fornitori.elenca`) | niente: la prop è nuova e facoltativa | `scripts/uat-cornice.mjs` su `layout.html?spazio=1` (riga SP, in italiano, spagnolo e inglese), `layout.html`, `staff.html` e `cliente.html` |
| `v4.26.0` | il design system `ds-1794045758-992f`, i lotti 0522, 0523 e 0524. Il lotto 0522 (richieste 4, 16, 28, 58, 116, 136, 219): il `Dialog` prende il fuoco quando si apre (`data-autofocus`, o il primo elemento, o il dialogo), trattiene il Tab e alla chiusura rende il fuoco a chi lo aveva (o a `returnFocus`), anche fuori dalla cornice; `EmptyState` con `headingLevel` (2, 3 o 4); `Label` senza nome scrive il nome del suo colore, e i nomi dei colori di `Label` e `ColorPicker` seguono la lingua dell'app (`colorNames`); `Breadcrumb` senza voci non mostra niente; il «+» senza voci si chiude; col cassetto aperto un Esc già gestito o dato in un `<dialog>` modale non chiude anche il cassetto; il `Menu` aperto segue il suo pulsante quando la pagina scorre o la finestra cambia misura. I rimedi della cornice per il fuoco del `Dialog` (riga 4) e per l'Esc del cassetto (riga 136) sono tolti: un `<dialog>` del browser aperto senza `showModal()` non ferma più l'Esc del cassetto. Il lotto 0523 (richieste 221 e 223): al tocco (`pointer: coarse`) le voci del percorso — `Breadcrumb`, `crumbs` dell'`AppShell` e della `KanbanBoard` — si prendono su un'area alta 44 px senza cambiare aspetto, e nella cornice i 14 px sotto il percorso passano dal corpo che scorre alla barra del percorso; il `nav` della barra laterale ha un nome, «Moduli e pagine» (`labels.sideNav`, nelle tre lingue della cornice). Il lotto 0524 (richieste 232 e 233): al tocco ogni voce di `Tabs` e ogni linguetta `.zr-tab` (la campanella, le viste della `KanbanBoard`) è alta 44 px e larga almeno 44 (il segmentato 52), e 12 px separano i pulsanti della paginazione di `DataTable` e le frecce di `Calendar`; col mouse niente cambia. Il modulo non deve fare niente. |
| `v4.26.1` | il selettore «Azienda › workspace» e il pulsante del profilo prendono il nome dal testo che si vede (axe `label-content-name-mismatch`, serious su ogni pagina): il pezzo dei rimedi toglie l'`aria-label` dei due pulsanti e mette l'azione, «Cambia workspace» o «Account», nella descrizione (`aria-description`); il nome del selettore sono le due righe, e quando l'azienda ha il nome del workspace lo dice una volta sola; quello del profilo è il nome della persona, dall'immagine delle iniziali. Provvisorio, finché l'`AppShell` non lo fa da sé (righe 240 e 241); il pezzo dei rimedi a 1.472 byte | niente | niente; un controllo axe che contava questa regola sulla cornice non la trova più | `scripts/uat-cornice.mjs` su `layout.html`, `staff.html` e `cliente.html`; axe sulle pagine di prova |
| `v4.27.0` | l'email del collega nella ricerca (#2916): il registro dà al membro del workspace (`workspace.membro`) anche la chiave `email`, la rotta `POST /cornice/ricerca` la lascia passare per il solo membro, e la seconda riga del risultato è «Amministratore · marta@example.com»; un termine con la chiocciola va al backoffice com'è scritto, e il backoffice trova un membro anche da un pezzo della sua email (zr-backoffice #2917). Niente da fare per i moduli: arriva con l'aggiornamento |
| `v4.28.0` | il design system `ds-1794240112-cc62`, il lotto 0526 (richieste 224-231, dalla board di zr-board): la `KanbanBoard` sposta le liste dalla maniglia, col puntatore o da tastiera (Spazio prende, ← → spostano, Spazio lascia, Esc annulla), e dal «⋯» della lista con «Sposta a sinistra» e «Sposta a destra», con ogni passo detto al lettore di schermo (`onMoveList`); una scheda non entra dove la lista da cui parte non la manda (`transitions`), dove i requisiti del modulo dicono di no (`canEnter`, con le regole accese sotto l'intestazione, `rules`) o in una lista piena col limite che blocca (`limit` e `blocks`: «Al limite», «Aggiungi scheda» spento), e la lista che la rifiuta lo dice («Non consentito qui», `onRefuse`); la `KanbanColumn` ha il ruolo e la soglia delle pronte (`kind`, `threshold`) e un'azione a tutta larghezza (`action`); il «⋯» della lista ha «Rinomina» (`onRenameList`) e le voci del modulo (`actions`), e «Vai alla lista» porta il fuoco su una lista scelta per nome; con `onMove` o `onMoveList` la board è controllata e segue le liste che il modulo le ridà (il server decide); vicino al bordo la corsia scorre a velocità fissa. Senza le props nuove la board è quella di prima. Niente da fare per i moduli: zr-board può passare la sua board alle props nuove quando vuole |
| `v4.29.0` | Finanze non è più in arrivo nel registro (#3567): `in_arrivo: false` per `flow`, come per il CRM dalla `v1.16.0`, perché il backoffice la dà `disponibile` a ogni workspace. Cambia solo ciò che vede chi non ha una sessione (Registrati di zr-home): Finanze vi compare «Disponibile». La cornice con la sessione non cambia. Niente da fare per i moduli: arriva con l'aggiornamento |
| `v4.30.0` | un modulo per componente (#3511): `…/zeiras/componenti` ri-esporta ogni nome dal suo modulo, e un componente che usa solo una pagina a richiesta sta nel pezzo della pagina, anche importato da `componenti`; il JS d'ingresso della sola cornice scende di 73 byte. MentionField, AddressField e Alert sono lo stesso componente da `componenti`, da `window.Zeiras` e dal loro modulo: un contatore degli id solo, le etichette di partenza condivise, e con `bundle.css` gli stili dei due campi arrivano anche dai loro moduli, uguali (un'app che prende `componenti` intero, come l'ingresso di sempre, ha nel CSS d'ingresso anche quei due file). I componenti che usano gli id del bundle (Field, Checkbox, Dialog, Menu, MentionField e altri) portano con sé il modulo dell'`AppShell`, che conta gli id con loro: con la cornice nell'ingresso c'è già. E le frasi delle notifiche nella sola lingua della pagina (Decisione 23057, per zr-home #3486): alla prima apertura della campanella la cornice chiede il solo file delle frasi della lingua della persona, non più anche quello dell'inglese (circa 1,9 KB con gzip in meno per chi usa l'italiano o lo spagnolo); ogni file delle frasi ha tutte quelle dell'inglese, e lo controlla la CI. Il pezzo della campanella scende a 2.685 byte. `…/frasi` resta com'è | niente; con `zeiras.css` i due campi si possono prendere anche da `componenti` | un caso che prende MentionField o AddressField dal suo modulo e confronta l'id del campo con un numero fisso va riletto: il contatore è quello di tutti i componenti; un caso che conta i file delle frasi chiesti all'apertura della campanella ne trova uno, non due | i pezzi a richiesta delle pagine che usano componenti che la cornice non usa: il componente sta lì, non nel JS d'ingresso; la campanella aperta su `layout.html`, `staff.html` e `cliente.html`, in italiano, spagnolo e inglese |
| `v4.31.0` | i testi della cornice nella sola lingua della pagina (#3530): una pagina in spagnolo chiede, e precarica con `Cornice::precaricoDellaLingua()`, il solo `es.json`, senza l'inglese; in inglese o in una lingua che zr-core non ha il solo `en.json`, in italiano niente. La riga del Blade non cambia. Ogni file di `resources/lingue` ha ogni testo dell'italiano, non vuoto e nessuno in più, anche una lingua aggiunta: lo controlla la CI. Con lei il design system `ds-1794303038-bf89`, il lotto 0527 (richieste 236, 238 e 239): `EmptyState` col titolo al livello che si sceglie, anche 1 (`headingLevel`, per zr-home #3484), l'icona `lock`, e la voce di navigazione (`NavItem`) con lo stato `inactive` e il suo testo «Non attivo», che la cornice ha nelle tre lingue. E un caso che diventa rosso se al tocco il `Button` perde l'area di 44 px. E la cornice dei membri non ha più il riquadro del piano in fondo alla barra («Piano Personale», «Gratis, senza limiti per i progetti personali»): nei moduli non si parla di prezzo (regola di Luciano del 10/11, zr-pm-97), e il piano lo mostrerà Home nelle sue pagine, con un dato vero; `planTitle` e `planText` escono dalle lingue della cornice, e la cornice dello staff tiene il suo riquadro. Il JS d'ingresso della sola cornice sale di 92 byte, alla misura più 20 (19.691: −8 per la lingua, il resto il lotto), e i file dell'inglese e dello spagnolo hanno un tetto di 938 e 1.059 byte | niente: chi aggiorna non tocca il codice; zr-home può dare `headingLevel={1}` all'`EmptyState` di una pagina senza altro titolo, zr-cashflow `inactive` e `lock`; un `plan` passato alla `Cornice` non vale più: è sempre `false` | un caso del modulo che conta i precarichi di una pagina in spagnolo si aspetta il solo `es`; uno che cerca il riquadro del piano (`.zr-plan`) o il suo testo nella cornice dei membri non lo trova | una pagina in spagnolo chiede e precarica il solo `es.json`, mai `en.json`; una pagina in italiano nessun file dei testi |
| `v4.32.0` | meno movimento dal pacchetto (#3534): con `prefers-reduced-motion: reduce` nessuna transizione in una pagina che carica `bundle.css` o `zeiras.css`, su ogni elemento e sui suoi `::before` e `::after`, anche delle pagine del modulo; la regola sta in `resources/css/movimento.css`, che i due importano subito dopo i font («Meno movimento»). Le animazioni del design system restano com'erano; e `Cornice::dopoLUscita($altrimenti)`, dove mandare il browser dopo l'uscita: dopo un'assistenza la radice del pannello dello staff con `?assistenza=chiusa` (da `zr-auth.admin`), altrimenti la destinazione del modulo (F4.5 di #2942: «Termina l'assistenza» portava all'accesso); e il menu Moduli dell'ospite (#3686): con il ruolo `ospite` i dati portano `ospite: true` (il ruolo resta sul server), e il menu ha i soli moduli che il backoffice gli dà `attivo`, più il modulo aperto: niente «Presto» e niente Dashboard, che Home non gli apre (decisione di zr-pm-97, 12/11). Per gli altri ruoli la chiave manca e il menu è quello di prima | niente; un modulo che ha la stessa regola nel suo CSS (board, crm, bookings, cashflow) la può togliere; nella rotta di uscita, prima di chiudere la sessione, `return redirect()->away(Cornice::dopoLUscita($accedi))` al posto del rimando di prima | niente; un caso che conta le chiavi dei dati di un ospite ne conta una in più, `ospite`, dopo `non_lette` | `layout.html` con `reducedMotion: 'reduce'`: il cassetto della sidebar e la freccia del selettore senza transizione; senza la preferenza, come prima |
| `v4.32.1` | `Cornice::dopoLUscita()` non lancia più: con una sessione senza il gettone del workspace (`LogicException`) o col gettone rifiutato (401, `GettoneRifiutato`) restituisce la destinazione del modulo, come col backoffice che non risponde; nella `v4.32.0` la rotta di uscita rispondeva 500 (rilievo di zr-crm) | `composer update zeiras/zr-core`, al posto della `v4.32.0`; un `try/catch` attorno a `dopoLUscita` non serve più | niente | `scripts/uat-cornice.mjs` sulle pagine di prova, come per la `v4.32.0` |
| `v4.33.0` | la barra d'avanzamento di Inertia dal pacchetto (#3535): `resources/css/avanzamento.css`, che `bundle.css` e `zeiras.css` importano sotto i font, le dà gli stili coi token — in alto, alta 2 px, `--pine`, a `--z-toast`, senza prendere i clic — e un modulo con `progress: { includeCSS: false }` la vede senza regole sue e senza allargare la CSP («La barra d'avanzamento di Inertia») | niente; un modulo che ha le regole di `#nprogress` nel suo CSS (board, crm, bookings, cashflow, superadmin) le può togliere, e `color` da `progress` | niente | una navigazione lenta del modulo: la barra in alto nel colore di Zeiras, nessuna violazione della CSP in console |
| `v4.34.0` | la fascia di assistenza come nel design di admin (#3723): una barra citrus a tutta larghezza sopra l'`AppShell`, fuori dal contenuto e sempre in vista, con «Stai usando Zeiras come **nome** · email», in piccolo che cosa valgono le modifiche e il pulsante «Termina e torna al backoffice» (`onLogout`); gli stili sono in `resources/css/assistenza.css`, che arriva col pezzo degli avvisi, solo in assistenza: il CSS di ogni pagina non cresce. Prima era un `Alert` nel contenuto. In assistenza l'`AppShell` sta in un contenitore (`zr-assist`); senza, il DOM è quello di prima | niente | un caso che cerca la fascia di assistenza dentro `main` (`.zr-alert`) la cerca sopra l'`AppShell`, in `.zr-assist-bar`; il testo del pulsante è «Termina e torna al backoffice» | `layout.html?assistenza=1` (e `?assistenza=lettura`): la barra citrus in cima, a 1.280 e a 390 px, il contenuto sotto |
| `v4.34.1` | le correzioni della fascia di assistenza dalla revisione della `v4.34.0`: un dialogo sta sopra la barra a ogni larghezza (sopra i 720 px la barra ne copriva titolo e ✕); se il CSS del pezzo degli avvisi non arriva al primo tentativo, il pezzo lo richiede una volta quando arriva (pezzo degli avvisi a 1.859 byte, la misura più 20); il separatore « · » e il posto dell'email stanno nel titolo di ogni lingua (`{email}`), e lo spessore del nome viene da un token. Nessun cambio per chi installa |
| `v4.35.0` | «Informativa privacy» nel menu del profilo (#3753): una voce prima della linea, nella `Cornice` (con o senza `piano`) e nella `CorniceDelCliente`, che apre in una scheda nuova l'informativa di Zeiras nella lingua della pagina, per la verifica di Google; il menu del profilo lo dà sempre la cornice. Il JS d'ingresso sale di 109 byte, alla misura più 20 (Decisione di zr-pm-cc del 13/11). Il modulo aggiorna e basta; il link alla privacy che un modulo ha messo nelle sue pagine si può togliere. | Nella `CorniceDelloStaff`, come nel design di superadmin (#3769): in cima «admin.zeiras.com» al posto di «Backoffice di Zeiras», e nella ricerca «Cerca utenti per nome o email, workspace…» (in spagnolo e in inglese allo stesso modo). E la fascia di assistenza anche nella cornice del cliente (#3878, R3 della revisione della `v4.34.0`): in una sessione di assistenza `Cornice::datiDelCliente()` porta `assistenza` come `Cornice::dati()`, e la `CorniceDelCliente` mostra sopra l'`AppShell` la barra con «Termina e torna al backoffice» (che chiama `onLogout`), senza «Segna tutte come lette»; con il gettone dell'accesso nessuna chiamata in più. Per la fascia nessuna modifica nei moduli: zr-home la riceve aggiornando. E il precarico dei file d'ingresso dice che Early Hints è acceso dal pannello di Cloudflare (zr-pm, 15/11). E il titolo della `SectionCard` con una parola senza spazi va a capo, e a 390 px la pagina non scorre di lato (#3887): un rimedio provvisorio in `resources/css/rimedi.css`, finché il design system non porta la richiesta 290; un modulo che ha scritto la regola nel suo CSS la può togliere |
| `v4.35.1` | «Informativa privacy» anche nel menu del profilo della `CorniceDelloStaff` (#3753, R1 della revisione della `v4.35.0`), prima della linea, con o senza `menu`; e l'icona della voce, in tutte e tre le cornici, è `file` e non più `lock`, che nella cornice vuol dire una voce che non si apre. JS d'ingresso invariato | niente | un caso che conta le voci del menu del profilo dello staff ne trova una in più, «Informativa privacy», prima della linea | `staff.html` in it, es, en: righe PV |
| `v4.35.2` | le carte della `DealPipeline` si trascinano anche col dito (richiesta 293, sì di zr-pm-74 del 16/11, su richiesta di Luciano): una pressione di 250 ms prende la carta, una copia segue il dito, la lavagna scorre da sola vicino ai bordi, e al rilascio la carta passa alla colonna sotto il dito con lo stesso `onMove` del mouse; lo scorrimento col dito, il mouse, la tastiera e «Sposta in…» restano come sono. Un rimedio provvisorio: il pezzo del tocco (1.240 byte con gzip) arriva solo dove c'è una lavagna, e il JS d'ingresso non cambia; il pezzo dei rimedi sale a 1.640 | niente | nessuno | `layout.html?lavagna=1` con `--tocco`: righe TC in un telefono emulato |
| `v4.35.3` | le correzioni del trascinamento col dito dalla revisione della `v4.35.2` (sì di zr-pm-74 del 16/11): la carta tenuta non ha il drag del browser, che su Safari iOS e Chrome Android dopo mezzo secondo si prendeva il dito e fermava il trascinamento; se la lavagna si aggiorna mentre il dito tiene una carta, la pagina non scorre e alla fine la carta non resta presa né la colonna accesa. Il pezzo del tocco sale a 1.359 byte, la misura più 20; il JS d'ingresso non cambia | niente | nessuno | `layout.html?lavagna=1` con `--tocco`: TC.1 guarda anche il drag del browser |
| `v4.35.4` | il trascinamento col dito della `DealPipeline` quando la lavagna non arriva al bordo dello schermo (zr-crm e zr-pm-74, 16/11): il dito nel margine accanto alla lavagna, alla sua altezza, conta come sul bordo, e la carta lasciata lì va alla colonna che si vede sul bordo invece di tornare indietro. Pezzo del tocco 1.370 byte, tetto 1.390 (la misura più 20); JS d'ingresso invariato. Niente da fare per i moduli: aggiornare. |
| `v4.36.0` | il tema scuro (#3757): `zeiras-token.css` porta i valori scuri di `tokens.json` per i colori e le ombre che cambiano, con `data-theme="dark"` su `<html>` o con `data-theme="system"` quando il sistema è scuro; senza `data-theme`, o con `"light"`, la pagina resta chiara anche col sistema scuro, e il file dice `color-scheme`. La cornice e i componenti seguono da sé; nessun modulo cambia finché non scrive `data-theme`. Il CSS d'ingresso dell'app di prova sale di 1,7 KB, 0,6 con gzip (la tabella di «Quanto pesa il CSS»). Lo script UAT ha `--scuro` e le righe TS (Decisione di zr-pm-cc del 13/11). E i rimedi provvisori al CSS del design system in `rimedi.css` (vedi «Rimedi provvisori al design system»): lo `scroll-padding` dei contenitori che scorrono, che lascia all'anello del fuoco i suoi 4 px (#3888, richiesta 278); coi colori forzati il contorno sulla voce attiva del menu e sul segmento scelto, e il campo Cerca chiuso che si distingue dalla barra (#3889, richieste 288 e 279); con la ricerca aperta sotto i 720 px le azioni della barra che non allargano la pagina (#3890, richiesta 283). E le schede della `KanbanBoard` si trascinano anche col dito (#3913, richiesta 294; vedi «Le schede della KanbanBoard col dito»): pezzo del tocco 1.423 byte con gzip, tetto 1.443 (la misura più 20); JS d'ingresso invariato. E col dito nel margine, a lavagna scorsa fino in fondo, la carta lasciata sul padding del bordo va alla colonna accanto (zr-crm, prova dal vivo della `v4.35.4`): pezzo del tocco 1.480 byte, tetto 1.500 (la misura più 20). E i rilievi R4-R8 della revisione della `v4.35.2` (vedi «Le carte della DealPipeline col dito»): una board in sola lettura non chiede il pezzo del tocco, la penna come il dito, i bordi dello schermo per una lavagna più grande, il clic dopo una nuova pressione, e tre righe di `uat-cornice` (TC.4 con `onOpen`, TC.8 in verticale, TC.9 con 700 ms di pressione): pezzo del tocco 1.521 byte, tetto 1.541 (la misura più 20). Cosa fare: niente, finché il modulo non sceglie il tema; per lo scuro scrive su `<html>` `data-theme` dalla scelta della persona (`dark`, `light` o `system`) dopo aver provato in scuro le sue pagine, e toglie i valori scuri che si era scritto nel suo CSS. |
| `v4.36.1` | i rilievi R1-R3 della revisione della `v4.36.0` (sì di zr-pm-74 del 17/11): lo `scroll-padding` della #3888 anche su `.zr-main-body`, il corpo che scorre sotto il percorso (R1; riga RP.1 di `uat-cornice`); col dito la scheda della `KanbanBoard` o la carta della `DealPipeline` che passa altrove manda `dragenter` e `dragleave` come il mouse, e una lista che la rifiutava non resta segnata né dà `onRefuse` quando la scheda è lasciata fuori dalla lavagna (R2; riga TK.7); una lavagna le cui carte diventano trascinabili cambiando solo `draggable` arriva al dito (R3). Pezzo del tocco 1.563 byte con gzip, tetto 1.583 (la misura più 20); JS d'ingresso invariato. Cosa fare: aggiornare, prima del deploy che porta la `v4.36.0` (zr-board e zr-crm). |
| `v4.36.2` | il design system `ds-1794934191-8bd9`: il colore delle carte delle opportunità (richiesta 297, lotto 0528 del design system, voce #3946; richiesta di Luciano via zr-pm-74): i token `card-<nome>` chiaro e scuro, `DealCard` `color`, `Deal.color` in `DealPipeline` e `CardColorPicker`; i nomi della tavolozza sono il contratto con il backoffice |
| `v5.0.0` | il tema di Tailwind 4 dal pacchetto (#3536): `resources/css/zeiras-tailwind.css`, generato da `tokens.json` con `npm run token`, dà a Tailwind 4 ogni colore, famiglia, raggio, ombra e stile di testo coi nomi dei token (`bg-surface-raised`, `rounded-md`, `shadow-card`, `text-heading-1`), che rendono `var(--…)`; `@theme inline reference`, non scrive niente nella pagina («Il tema di Tailwind 4») | niente; un modulo con Tailwind 4 che ha il blocco `@theme` scritto a mano lo può togliere e importare il file dopo `tailwindcss`, tenendo i suoi alias | niente | la build del modulo: le classi dei token rendono `var(--…)` come prima |
| `v5.0.0` | il Toast di turno (#3537): `mostraToast` e `chiudiToast`, con la durata del design system (5 secondi, 10 con un'azione), la pausa finché il puntatore è sopra o il fuoco è dentro, «Annulla» nella lingua di `<html lang>` (`resources/lingue/toast/`), il fuoco che torna a chi preme da tastiera e un Toast alla volta; `ToastDellaCornice` resta com'è, e due insieme non si rincorrono più in coda al `body`; l'ingresso dell'app con la sola cornice non cambia. E l'anello del fuoco su «Annulla» e sulla ✕ ha il colore del testo del Toast, almeno 3:1 sul suo fondo (#3891, un rimedio provvisorio in `rimedi.css` per la richiesta 291) | niente; un modulo che tiene lo stato del Toast da sé (un involucro col suo `setTimeout`, uno stato per pagina) può passare a `mostraToast` e togliere l'involucro, una pagina alla volta | un caso che conta il tempo del Toast del modulo coi timer finti, se passa a `mostraToast`, lo conta sulla cornice (5 o 10 secondi) | un Toast con «Annulla» resta 10 secondi, e oltre col Tab sull'azione; due di fila: a schermo uno solo |
| `v5.0.0` | il CSS del design system in `@layer zeiras`, fra il preflight di Tailwind 4 e le classi di utilità (#3538): `bundle.css`, `zeiras.css` e gli stili di MentionField e AddressField cominciano con `@layer theme, base, zeiras, components, utilities;`, e una classe su un componente vale; i rimedi provvisori (`rimedi.css`, dalla `v4.35.0`) entrano nello stesso strato, e una classe li supera come supera il design system; cambia la cascata, quindi maggiore («Passare alla v5») | `^5` nel `composer.json`, nella prossima PR; le classi di utilità su un componente o sui suoi elementi, che adesso valgono, si tengono o si tolgono, e un `!` messo contro il design system si può togliere | un caso che vuole come prima riga del CSS l'`@import` dei font ha davanti quella degli strati | nella build gli strati in quest'ordine, e in una pagina un `Button` col suo sfondo e il suo bordo |
| `v5.0.1` | nella serie `v5` il colore delle carte delle opportunità della `v4.36.2` (richiesta 297, lotto 0528 del design system `ds-1794934191-8bd9`, voce #3946), col tema di Tailwind 4 rigenerato coi dodici token `card-<nome>`; fuori dalla lavagna nessuna colonna segnata, nemmeno durante il trascinamento (richiesta 299, rimedio provvisorio, regola di zr-pm-74 del 18/11): il pezzo del tocco segna la lavagna con `data-zr-fuori` quando il puntatore ne esce, e `rimedi.css` rimette alla colonna lo sfondo e il bordo di `.zr-col` (pezzo del tocco 1.658 byte con gzip, tetto 1.678, la misura più 20); la sentinella del rimedio del Toast vede anche `--focus` ridefinito nel Toast (R2 della revisione della #3891), e l'anello su «Annulla» e sulla ✕ si misura in Chromium (riga TT.5, R1) | niente | nessuno | `layout.html?lavagna=1` con `--tocco`: riga TC.10; `staff.html?turno=1` con `--staff`: riga TT.5 |
| `v5.2.0` | la barra minima di chi non ha i dati della cornice va a capo invece di scorrere di lato (#3847): a 320 px col testo al 200% le voci stanno nella barra e nessuna finisce sotto il logo; dove le voci non stanno su una riga (anche a 390 px) vanno a capo dentro la nav, e la barra cresce; a 1280 px resta una riga alta quanto la topbar | niente | niente | la pagina senza i dati della cornice a 320 px col testo al 200%: niente scorrimento di lato, nessuna voce coperta (`uat-cornice.mjs --ripiego`) |
| `v5.2.1` | la barra minima della `v5.2.0` alta quanto la topbar anche nei moduli con Tailwind 4: il suo `box-sizing` lo dice la barra (`border-box`), e il preflight del modulo non la accorcia più a 49 px (R1 della revisione della `v5.2.0`) | niente | niente | la pagina senza i dati della cornice a 1280 px, col `border-box` del preflight: la barra è alta quanto la topbar (`uat-cornice.mjs --ripiego`, RP.3b) |
| `v5.3.0` | sotto i 720 px il pulsante del menu che mostra il nome del modulo prende il nome da quel testo (riga 281, WCAG 2.5.3, #3858): chi dice «CRM» a voce lo trova, e «Apri il menu» o «Chiudi il menu» restano come descrizione; senza il nome del modulo il pulsante tiene il suo `aria-label`. `uat-cornice.mjs --accessibilita` (#3862) è il giro che trova i difetti di accessibilità della cornice, non un controllo prima del tag | niente | un caso che cerca il pulsante del menu per `aria-label` «Apri il menu» quando mostra il nome del modulo lo trova per nome, il nome del modulo | il pulsante del menu a 390 px: nome uguale al testo che si vede |
| `v5.4.0` | i titoli e la destinazione dei due avvisi di Finanze che arrivano alla campanella (#3569): «Nei prossimi 30 giorni i soldi non bastano» (`flow.avviso.saldo_non_basta`) e «Un addebito atteso non è ancora arrivato» (`flow.avviso.addebito_non_arrivato`), in italiano, inglese e spagnolo; con Finanze attiva o disponibile nel workspace un clic apre l'avviso in Finanze, `/avvisi/{avviso_id}`, e senza `avviso_id` la lista degli avvisi; senza Finanze, la pagina delle notifiche | niente | niente | una notifica di ciascun tipo nel pannello, in tre lingue, col suo titolo e l'indirizzo del clic |
| `v5.5.0` | al tocco 44 px per la casella di riga della `DataTable` (che non apre più la riga), le azioni che vanno a capo, lo `Switch` e il campo della ricerca (#3948-#3951, richieste 272, 273, 242 e 298): rimedi provvisori in `rimedi.css`, solo con `pointer: coarse`. Con loro (#4055-#4057, richieste 302, 304 e 305) il contesto del `DetailPanel` che va a capo e, al tocco, 44 px per l'ordinamento della `DataTable` e 12 px fra le azioni del pannello | niente; chi ha scritto a mano l'altezza dello `Switch` al tocco la può togliere | niente | al tocco (o con `pointer: coarse` simulato): la casella di riga della `DataTable` si prende senza aprire la riga, le azioni della testata a capo stanno a 12 px fra le righe, lo `Switch` e il campo della ricerca aperta sono alti 44 px; un contesto lungo del `DetailPanel` va a capo |
| `v5.6.0` | la squadra degli assistenti dal design system `ds-1795291945-0b6b` (#4088, richieste 306-310): i toni `tang`, `tang-text`, `tang-soft`, `indigo`, `indigo-soft`, `rose` e `rose-soft` in chiaro e scuro; i componenti `AssistantAvatar`, `AiLabel`, `AssistantPanel`, `AssistantSession`, `AssistantNav` e `AssistantBubble`, ognuno col suo modulo, e gli stili di `AssistantAvatar`, `AssistantNav`, `AssistantPanel` e `AssistantSession` in un CSS a parte, che il modulo importa (un'app senza assistenti non ne porta il peso); gli spazi `assistantNav` e `assistantBubble` dell'`AppShell`, che la cornice non riempie. L'ora corta delle notifiche passa nel pezzo della campanella. Dal pezzo dei rimedi, il `Dialog` descritto dalla sua `description` con `aria-describedby` e il resto della pagina `inert` finché è aperto (richiesta 363, da zr-superadmin). Nessun modulo cambia niente; chi mostra un assistente prende i componenti da qui invece di rifarli |
| `v5.7.0` | tredici rimedi provvisori li porta il design system `ds-1795294374-d3db` (lotto 0529, #4089, richieste 242, 272, 273, 278, 279, 288, 290, 291, 292, 298, 302, 304 e 305): escono da `resources/css/rimedi.css`, dove restano 283, 293, 294 e 299; `--zr-main-body-pt` per gli elementi sticky dell'area che scorre (292). Niente da fare per chi aggiorna; un modulo che aveva copiato una di queste regole la può togliere |
| `v5.12.0` | cinque lotti del design system in una versione sola (Decisione di zr-pm 30131: le versioni dalla `v5.8.0` alla `v5.11.0` non sono uscite da sole). (1) la cornice a 320 px col testo al 200%, col dito e col lettore di schermo, dal design system `ds-1795297647-ba18` (lotto 0530, #4095, richieste 283, 281, 244, 284, 286 e 303): sotto i 720 px le azioni del modulo (`actions`) che non stanno nella barra vanno in cima al cassetto, campanella e profilo restano nella barra, e tornano nella barra quando ci stanno; un clic su un'azione del cassetto lo chiude, e `Dialog` e `DetailPanel` che si chiudono rendono il fuoco ad «Apri il menu» (283; il rimedio esce da `rimedi.css`, dove restano 293, 294 e 299); il pulsante del menu col nome del modulo ha «Apri il menu» in `aria-description` (281: il rimedio esce dal pezzo dei rimedi); col dito anche sopra i 1024 px campanella, profilo e voci dei menu della barra a 44 px (244); il numero delle non lette dentro il pulsante col testo al 200% (284); `aria-controls` solo quando l'elemento c'è (286); il `DetailPanel` è un `div` col ruolo `dialog` (303) — (2) le persone negli avatar, i nomi dei colori e delle barre d'avanzamento dal design system `ds-1795301095-7dd3` (lotto 0531, #4102, richieste 260, 261, 262, 265, 267, 270 e 300), senza cambi d'aspetto: l'`Avatar` prende `initials` già fatte, uno o due caratteri mostrati come arrivano, e `name` resta il nome letto, il tooltip e il colore (260); quelle ricavate dal nome prendono la prima lettera intera di ogni parola, coi suoi segni, e saltano emoji e simboli (267); `people` dell'`AvatarStack` e `assignees` della `KanbanCard` accettano anche persone `{ id, name, initials, tone }`: l'`id` tiene distinte due persone con lo stesso nome e `tone` ne sceglie il colore (265, 270, 300); il «+n» ha un nome per il lettore di schermo nella lingua dell'app («altre 3 persone»; `labels.moreOne` e `labels.moreMany` lo cambiano); il `ColorPicker` con `autoFocus` dà il fuoco al colore scelto quando si apre dentro un `Dialog` (261); la `Progress` senza `label` prende `aria-labelledby` o `aria-label` (262). Nella build l'`AvatarStack` non entra più con l'`Avatar`: chi usa solo l'`Avatar` non lo porta, e `Avatar.Stack` c'è per chi prende l'`Avatar` per nome — (3) i campi dei moduli col dito, coi `ref` e nella lingua dell'app, dal design system `ds-1795304173-8156` (lotto 0532, #4103, richieste 243, 245, 246, 247, 249, 250, 251, 263, 282 e 296); col mouse nessun cambio d'aspetto. Col dito le opzioni del `RadioGroup` sono alte 44 px (243), i link e «Nuova board» del `ProjectFolder` e «Aggiungi scheda» della `KanbanColumn` anche (245), e il testo di `Field`, `AddressField`, `MentionField` e del campo aperto dell'`InlineEdit` è di 16 px (247); il clic sul riquadro del `MentionField` fuori dal campo porta il fuoco nel campo (246); lo `Switch` passa `id`, `name`, `ref`, `data-*` e gli `aria-*` al pulsante, e il suo `onClick` arriva prima del cambio (249), con l'etichetta a capo allineata a sinistra (296); `Button` e `Checkbox` dichiarano `ref` nei tipi (250, 251), e la `Checkbox` col `ref` del modulo tiene `indeterminate` (251); `MentionField` e `AddressField` scrivono testi e segnaposto nella lingua dell'app, `labels` vince (263); l'`InlineEdit` vuoto ha nel nome il testo che si vede (282) — (4) i componenti a 320 px col testo al 200% e l'ordine del Tab nelle schede, dal design system `ds-1795311043-5a7a` (lotto 0533, #4111, richieste 274, 275, 276, 277, 280 e 285), con due cambi d'aspetto accettati da zr-pm (Decisione 27214): un'etichetta del menu laterale più larga di circa 185 px va su due righe invece di finire in «…», e oltre le due righe «…», col testo intero nel nome della voce (276); sotto i 720 px l'azione dell'`Alert` va sempre a capo, sotto il testo e allineata a lui, e la ✕ resta in alto a destra (274), e nelle schede della `DataTable` la casella di riga sta a sinistra del nome, così il Tab segue l'ordine di lettura (285). Senza cambi d'aspetto: l'overline del `PageHeader` va a capo e non allarga la pagina (275); nelle schede della `DataTable` le celle vanno a capo e ciò che non sta si scorre (277); il `Dialog` non è mai più largo della finestra (280). Solo CSS: `bundle.js` e `index.d.ts` non cambiano — (5) tastiera, lettore di schermo e testi nei componenti, dal design system `ds-1795313750-49a0` (lotto 0534, #4112, richieste 258, 259, 266, 269, 289 e 295), con un cambio d'aspetto: il colore scelto di `ColorPicker` e `CardColorPicker` ha la spunta dentro (266). La riga della `DataTable` con `onRowClick` è una fermata del Tab e si apre con Invio (258): un modulo che ha già un link o un pulsante della riga lo toglie, o il Tab passa due volte (il clic col mouse resta com'era); la `DealCard` senza importo dice «valore non indicato» da sé, e il rimedio della 259 è tolto coi suoi testi; prop nuove: `ToastRegion` e `actionAriaLabel`, `actionRef`, `actionBusy` del `Toast` (269), `disabled` della `ReorderList` e `onChange` che risponde `false` (289), `amountMissingLabel` della `DealCard`. La cornice passa all'`AppShell` le fonti della ricerca del workspace (`searchSources`): a zero risultati il pannello dice anche che cosa si può cercare, nella lingua della persona (295). Niente da cambiare nei moduli per aggiornare. | (1) un modulo che disegna un `Dialog` aperto da un'azione lo mette nella pagina, fuori da `actions`; il `Menu` di un'azione sta dentro `actions`, col pulsante che ha `aria-haspopup`; un'azione che comanda un pannello fuori dal cassetto gli dà `aria-controls` — (2) un modulo che ha l'id delle persone lo passa a `people` e `assignees` come oggetti; chi legge `assignees` da `onOpenCard` o `onChange` della `KanbanBoard` come `string[]` gestisce anche le persone (il codice gira, i tipi non compilano più); una barra che il titolo della sezione già nomina prende `aria-labelledby` — (3) un modulo che portava da sé il testo dei campi a 16 px col dito lo toglie (zr-home: `app.css`); chi legava a mano `ref` o `indeterminate` di una `Checkbox` passa il `ref`; un `onClick` dello `Switch` che chiama `preventDefault()` ferma il cambio — (4) un `Alert` con più azioni le mette in un contenitore solo; un modulo che accorciava a mano le etichette del menu per non vederle tagliate può tornare al nome intero | (1) un caso che cerca il `DetailPanel` per `aside` (o `complementary`) lo trova per ruolo `dialog`; un caso che cerca le azioni nella barra a 320 px le trova nel cassetto — (2) un caso che legge il «+n» dal `title` «n altri» lo trova nel nome del ruolo `img`, «altre n persone» — (3) un caso che legge i testi italiani del `MentionField` o dell'`AddressField` in una pagina inglese o spagnola trova quelli della lingua; un caso che cerca l'`InlineEdit` vuoto per il solo nome del campo lo trova con «, Aggiungi» o il segnaposto — (4) un caso che misura l'altezza di una voce del menu con un'etichetta lunga la trova alta due righe; un caso che cerca l'azione dell'`Alert` accanto al testo sotto i 720 px la trova sotto | (1) le azioni del modulo a 320 px col testo al 200%: nel cassetto, la pagina non scorre di lato, un clic chiude il cassetto e apre ciò che l'azione apre; a dialogo aperto è inerte anche un comando che annuncia da sé, un pulsante con `aria-live` (zr-superadmin, 27/11: «Copia l'id» restava vivo dietro il dialogo) — (2) due persone con lo stesso nome in una scheda: due avatar, e il «+n» letto dal lettore di schermo nella lingua della pagina — (3) col dito, a 320 px, un campo che non ingrandisce la pagina su iOS e uno `Switch` dentro un modulo che si attiva col suo `id`; col dito i campi di testo che il design system non porta ancora (la casella della `Composer`, la sessione dell'assistente, la ricerca) sono a 16 px dal pezzo dei rimedi, finché non arriva la richiesta 370 (247; Decisione di zr-pm-a0 27/11, misura di zr-bookings) — (4) a 320 px col testo al 200% un `Alert` con azione e ✕, una `DataTable` a schede con la casella e una voce del menu con un nome lungo |
| `v5.16.0` | quattro lotti e un rimedio in una versione sola (Decisione di zr-pm 30131: le versioni dalla `v5.13.0` alla `v5.15.0` non sono uscite da sole). (1) il `LineChart` coi valori sotto zero e i dati che mancano, dal design system `ds-1795342641-98dd` (lotto 0535, #4150, richiesta 335, per il saldo mese per mese di Finanze): con un valore negativo l'asse parte da un valore tondo sotto il minimo, con lo 0 fra le tacche e la linea dello zero marcata; un `null` interrompe la linea e l'area, il tooltip dice «—» e un valore solo accanto a un dato che manca è un punto. `Series.data` accetta `null` (nel `BarChart` niente barra) e i negativi si arrotondano come i positivi («-1,7k»). Senza negativi e senza dati che mancano i grafici sono identici a prima. Niente da fare per chi aggiorna — (2) le carte della `DealPipeline` e le schede della `KanbanBoard` col dito dal design system `ds-1795347339-27a7` (lotto 0536, #4164, richieste 293, 294 e 299): una pressione ferma di 250 ms prende la carta, una copia segue il dito (`.zr-card-ghost`), al rilascio la carta si sposta con gli stessi `onMove` e `onChange` del mouse, e fuori dalla lavagna nessuna colonna resta segnata. Il rimedio provvisorio di zr-core è uscito: il pezzo del tocco (`resources/js/tocco.ts`), ciò che lo chiedeva nel pezzo dei rimedi e le regole di `rimedi.css`, dove resta solo il rimedio della 247. Col mouse niente cambia. Un modulo non ha niente da fare — (3) la riga della `DataTable` con `onRowClick` non si apre più dai controlli che contiene, dal design system `ds-1795395335-8370` (lotto 0537, #4200, richiesta 341): il clic su un pulsante, un link, un campo, un'etichetta, una voce di menu, o dentro un `Menu` o un `Dialog` che una cella apre, fa solo la sua azione; il clic sul resto della riga e Invio sulla riga la aprono come prima. L'aspetto non cambia. **zr-bookings** (Inviti, `resources/js/pages/inviti.tsx`: il nome è un pulsante senza `onClick` suo, che apriva i destinatari col clic che sale alla riga) gli dà `onClick={() => apri(invio.id)}` nella stessa PR in cui aggiorna. Lo `stopPropagation` che gli altri moduli mettono sui comandi delle righe non serve più e resta innocuo: si toglie quando si aggiorna (zr-superadmin `SenzaClicDiRiga` e `VoceDiRiga`) — (4) l'aspetto delle pagine pubbliche (#4225, richiesta 342): un ingresso nuovo, `resources/js/aspetto`, con `PaginaPubblica`, `aspettoPubblico` e `rapportoDiContrasto`, e in PHP `Zeiras\Core\Aspetto\Contrasto::rapporto()`: il tema, lo sfondo e il colore principale del workspace (`aspetto_pubblico` del backoffice, #4211) diventano le variabili dei token sul contenitore della pagina, coi testi a 4,5:1 e il fuoco a 3:1, la famiglia dei token che si legge sullo sfondo, e `leggibile` falso (con `sotto` che dice perché) quando un testo non ci arriva (README, «L'aspetto delle pagine pubbliche»). I due ingressi della cornice non cambiano. **zr-bookings** mette le sue pagine pubbliche dentro `PaginaPubblica` e usa `leggibile` per non salvare un aspetto illeggibile (`Contrasto::rapporto()` sul server per i suoi controlli); per gli altri moduli niente da fare. — (5) la riga della `DataTable` con `onRowClick` si apre anche con Spazio, come con Invio, e la pagina non scorre; Spazio su un controllo dentro la riga resta del controllo. Il testo di partenza di `labels.openRow`, che il lettore di schermo legge sulla riga col fuoco, dice «Invio o Spazio per aprire» («Press Enter or Space to open», «Pulsa Intro o Espacio para abrir»): rimedio provvisorio del pezzo dei rimedi, il diciannovesimo, finché il design system non porta la richiesta 382 (Decisione di zr-pm 30366); niente `aria-haspopup` sulla riga. Un modulo che passa il suo `labels.openRow` aggiunge «o Spazio» al suo testo quando aggiorna (zr-bookings, Inviti) |
| `v5.22.0` | sei voci in una versione sola (Decisione di zr-pm 30131: le versioni dalla `v5.17.0` alla `v5.21.0` non sono uscite da sole). (1) nessuna fila scorre più di lato, dal design system `ds-1795493251-d18d` (lotto 0538, #4258, richiesta 344, regola di Luciano del 23/11): le linguette di `Tabs`, sottolineate e segmentate, restano linguette finché entrano nello spazio che hanno; quando non entrano diventano un pulsante con la voce scelta e il suo contatore («Tutti · 12 ▾») che apre l'elenco di tutte, con la scelta segnata e la tastiera del `Menu`, e tornato lo spazio tornano le linguette. I filtri della `FilterBar` `compact` e i suggerimenti dell'`AssistantPanel` vanno a capo. Sopra i 720 px, dove le linguette entrano, l'aspetto non cambia. Le props non cambiano: `className` di `Tabs` va sul blocco che misura lo spazio, e `margin-left: auto` e `order` valgono come prima. Un modulo che aveva messo intorno alle schede un contenitore che scorre di lato lo toglie quando aggiorna. Pagina di prova `schede.html`, righe SC di `uat-cornice` con `--schede` — (2) la densità, dal design system `ds-1795504354-1e8c` (lotti 0539 e 0540, #4259, richiesta 345, regola di Luciano del 23/11: «ridurre tutto quello che sta sopra le liste in tutte le schermate»), con un cambio d'aspetto voluto: percorso e titolo più bassi, il titolo coi comandi del `PageHeader` a 40 px, le schede a 36, la `FilterBar` a 40, la tabella a 32/36, la `StatCard` su una riga, la `SectionCard` più bassa; al tocco restano i 44 px e a 320 px col testo al 200% niente si taglia. Prop nuove della `FilterBar`: `views` (le schede dell'elenco, un `Tabs`) e `oneRowFrom` (1192 di default, 1352 per un oggetto di lavoro): da lì schede, ricerca, filtri e azioni stanno su una riga sola se ci stanno interi, se no le schede sopra e il resto sotto. Per avere la densità un modulo mette le schede dell'elenco in `views` invece che sopra la barra, e usa il `PageHeader` senza `overline` (con l'`overline` +18 px). Il `RecordHeader` ha la stessa densità (lotto 0540): col mouse nome, sottotitolo e contatti su una riga quando ci stanno, l'avatar da 32 sopra i 720 px, e un contatto con le schede e le sottoviste parte a 198 come un oggetto col `PageHeader`; al tocco resta com'era, e a 320 px col testo al 200% un'email lunga va a capo invece di far scorrere la pagina di lato. Caso noto, basso: col vecchio `ReactDOM.render` il fuoco passa per un attimo dal menu delle schede quando la barra cambia forma (nessun modulo monta così). Pagina di prova `schede.html`, righe DN di `uat-cornice` con `--schede` — (3) un campo solo per ogni data, dal design system `ds-1795511264-4e10` (lotto 0541, #4260, richiesta 346, regola di Luciano del 23/11: «date picker dovunque»): componente nuovo `DateField`, con `mode` `date` (di partenza), `datetime` e `range` (`{ from, to }`, l'«Al» mai prima del «Dal»). La data si vede `gg/mm/aaaa` e si scrive anche a mano (`5-1-2027`, `5.1.2027`), con l'errore sotto il campo per un formato sbagliato o un giorno non disponibile (`min`, `max`, `isDisabled`); il pulsante dentro il campo (44×44 al tocco) e ↓ aprono il calendario ancorato con «Oggi» e «Togli la data»; Esc chiude e rende il fuoco, anche dentro un `Dialog`; `name` per un form che si manda. Finché nel campo c'è un testo scritto che non è una data il form non parte (come con `type=date`); un valore che arriva dai dati non lo blocca mai; fuori da un form, `onInvalid(messaggio)`. Testi in italiano, inglese e spagnolo. Un modulo che chiede una data con `type="date"` (board, crm, bookings, superadmin, cashflow) la porta a `DateField` quando adotta la versione: la regola del design system dice mai `input type=date` né una data in un campo di testo — (4) un campo solo per ogni testo lungo, dal design system `ds-1795515634-fae1` (lotti 0542 e 0542.1, #4261, richiesta 347, regola di Luciano del 23/11: «quando i testi lo richiedono va messo un editor wysiwyg»): componente nuovo `RichTextField`, che si scrive vedendo la forma (grassetto, corsivo, titolo, elenco puntato e numerato, link) con una barra piccola sopra il testo; Ctrl+B, Ctrl+I, Ctrl+K, Ctrl+Z, Ctrl+Maiusc+Z (⌘ sul Mac); annulla e ripeti del campo; si incolla come testo; cresce da `minRows` righe; `readOnly` per mostrare un testo (i link web si aprono in una scheda nuova); `name` per un form che si manda; testi in italiano, inglese e spagnolo. Il valore è HTML di un elenco chiuso (`p`, `br`, `strong`, `em`, `h3`, `ul`, `ol`, `li`, `a` col solo `href` http, https o mailto), pulito in ingresso e in uscita; `onChange(html, testo)` dà anche il testo semplice. Esportato anche `richTextClean`: chi mostra quel testo fuori dal campo passa da lì o da `RichTextField readOnly`, mai dal valore in `innerHTML`, e il backoffice ripulisce lo stesso elenco quando salva. Un modulo con una `textarea` o un `Field as="textarea"` per un testo lungo (home, board, crm, bookings, superadmin, cashflow) la porta a `RichTextField` quando adotta la versione; un testo breve resta un `Field`; chi oggi salva testo semplice decide col suo backend, o salva il secondo argomento di `onChange` — (5) il livello dei titoli delle colonne di una lavagna, dal design system `ds-1795518440-36a4` (lotto 0543, #4263, richiesta 348): `columnHeadingLevel` (2, 3 o 4) su `KanbanBoard` e `DealPipeline`, `headingLevel` su `KanbanColumn`; senza, `h3` come prima, e l'aspetto non cambia a nessun livello. le due lavagne hanno già il loro h1 (il titolo della board, il `PageHeader` della pipeline) e nessun h2 prima delle colonne, quindi il valore giusto è 2: zr-crm dà `columnHeadingLevel={2}` alla `DealPipeline` delle Opportunità quando adotta la versione; gli altri moduli non hanno niente da fare. Alla prossima maggiore il predefinito diventa 2 (zr-pm-a0, 24/11). Il titolo della colonna non prende più gli stili che una pagina dà agli elementi `h2`, `h3`, `h4` dentro gli strati CSS — (6) i rilievi R1-R3 della revisione della `v5.3.0` (#4203): il pulsante del menu che perde il nome del modulo (la pagina che dal CRM passa alla Dashboard) riprende «Apri il menu» come `aria-label` e la descrizione se ne va, in ogni lingua: lo fa l'`AppShell` dalla `v5.8.0` (riga 281), e un caso lo prova (il rimedio della `v5.3.0` lo lasciava senza nome). In `uat-cornice.mjs --accessibilita` l'anello di fuoco (AC.4) è solo ciò che compare al fuoco, col colore composto sul fondo, alfa compresa, in qualunque forma il browser lo dia (anche `oklch` e `color(srgb …)`): un'ombra o un contorno che il comando ha già a riposo, un rilievo sfocato o un contorno trasparente non contano più come anello, un anello disegnato dentro il comando si misura sul suo fondo, un comando montato dopo si legge a riposo quando entra e uno non letto è ❌ col suo segno; le misure stanno in `scripts/uat-misure.mjs`, coi loro casi di vitest, e il giro `--accessibilita` le vuole accanto a `uat-cornice.mjs` (senza quel giro lo script basta da solo); e il ❌ del campo della ricerca (AC.3, «input in .zr-search») porta sempre la richiesta 279, qualunque sia il confine migliore | (1) un modulo che aveva messo intorno alle schede un contenitore che scorre di lato lo toglie — (2) per la densità un modulo mette le schede dell'elenco in `views` della `FilterBar` e usa il `PageHeader` senza `overline` — (3) un modulo che chiede una data con `type="date"` la porta a `DateField` — (4) un modulo con una `textarea` per un testo lungo la porta a `RichTextField`, e il suo backend ripulisce lo stesso elenco di elementi — (5) zr-crm dà `columnHeadingLevel={2}` alla `DealPipeline` delle Opportunità — (6) niente | (1) a una larghezza in cui le linguette non entrano, un caso che le cerca per ruolo `tab` trova il pulsante con l'elenco — (2) niente — (3) un caso che scrive in un `input[type=date]` scrive nel campo `gg/mm/aaaa` — (4) un caso che scrive in una `textarea` scrive nel campo del `RichTextField`, e il valore è HTML — (5) niente — (6) niente | (1) a 390 px nessuna fila di schede, filtri o suggerimenti scorre di lato — (2) l'elenco sta sotto una testata più bassa, e al tocco i comandi restano di 44 px — (3) una data scritta a mano e una scelta dal calendario arrivano salvate — (4) un testo con la forma si salva e si rilegge uguale — (5) i titoli delle colonne sono `h2` — (6) niente |
| `v5.30.0` | sei voci in una versione sola (Decisione di zr-pm 30131: le versioni dalla `v5.23.0` alla `v5.29.0` non sono uscite da sole, e il lotto 0545 esce dopo, nella `v5.31.0`). (1) i componenti che usa zr-board a 320 px col testo al 200% e al tocco, dal design system `ds-1795524024-21d6` (lotto 0544, #4328, richieste 350-354), senza cambi d'aspetto a 1280 px: nell'elenco dei suggerimenti di `MentionField` e `AddressField` la riga va a capo e l'etichetta («Nuovo da Bookings») va sotto avatar e nome invece di coprirli; il `Toast` va a capo e non supera lo schermo, con azione e × sotto il testo; la barra della selezione della `DataTable` va a capo invece di uscire dalla tabella; al tocco il valore di un `InlineEdit` si prende su 44×44 e la × di una persona in `MentionField` e quella che svuota `AddressField` su 44 px, solo col CSS del design system. — (2) il titolo della notifica dei crediti degli assistenti finiti (`assistenti.crediti.finiti`, #4325) in italiano, spagnolo e inglese, per la notifica che il backoffice manda dal 14/12 agli amministratori dell'azienda: un clic apre la pagina delle notifiche — (3) il clic su «Restano schede senza assegnatario» (`board.schede.senza_assegnatario`) nella campanella apre la Board del workspace, `https://board.zeiras.com/w/<slug>`, e non più la pagina delle notifiche (#4331, richiesta di zr-home): una riga di `resources/registro/notifiche.json` col percorso vuoto, che il registro ammette dalla `v5.30.0`. Board non ha ancora una pagina delle schede senza assegnatario: quando l'avrà, la riga cambierà percorso. — (4) le rotte della cornice col backoffice che non risponde (#4456, segnalato da zr-home): un timeout, una connessione che cade, un 5xx del backoffice o una risposta che la rotta non sa leggere sono un 503 `{errore: "backoffice_non_risponde"}` — la foto un 503 senza corpo — con una riga `warning` nel log, e non più un 500 dal gestore del frontend con l'eccezione nel log. Nel browser niente cambia. — (5) la barra minima della cornice senza dati (#4464, segnalato da Finanze): la pagina sta in un `<main>`, da subito e con la barra o senza, come nella cornice intera. — (6) a sessione scaduta la ricerca e la campanella della cornice riportano all'ingresso (#4475, segnalato da Finanze): una richiesta della cornice — la ricerca, l'elenco delle notifiche, «Segna tutte come lette», anche quelle della `CorniceDelCliente` — che riceve 401 (la guardia di zr-auth) o 419 (il gettone CSRF scaduto con la sessione) ricarica la pagina, come per un'altra persona, e il guardiano del modulo la porta all'ingresso, col ritorno alla pagina dov'era; prima la tendina diceva «La ricerca non ha risposto. Riprova tra poco.», che riprovando non cambiava. Una pagina aperta da meno di 30 secondi si ricarica quando li compie, e l'evento `zr-core:altra-persona` non parte: non è un'altra persona. La lettura di una notifica sola, che parte col clic che la apre, non ricarica: la navigazione del clic va all'ingresso da sé. Il tetto del JS d'ingresso sale a 20.906, 32 in più. | (1) niente — (2) niente — (3) niente: quando Board avrà la pagina delle schede senza assegnatario la riga cambierà percorso — (4) niente — (5) chi aveva scritto un `main` attorno alla pagina della cornice senza dati lo può togliere — (6) niente | (1) niente — (2) niente — (3) niente — (4) un caso che col backoffice fermo aspettava il 500 da una rotta della cornice aspetta il 503 `backoffice_non_risponde`, e le prove che escludevano queste rotte col backoffice fermo si possono riprendere — (5) un caso che cerca il `main` della pagina senza dati ne trova uno solo, quello della cornice — (6) un caso che dà 401 o 419 a una richiesta della cornice vede la pagina ricaricarsi, non più «La ricerca non ha risposto» | (1) a 320 px col testo al 200% i suggerimenti, il `Toast` e la barra della selezione vanno a capo e non escono dallo schermo — (2) la notifica dei crediti degli assistenti finiti ha il titolo nella lingua della persona — (3) il clic su «Restano schede senza assegnatario» apre la Board del workspace — (4) col backoffice fermo la ricerca e la campanella non danno un 500 — (5) la pagina senza i dati della cornice sta in un `<main>` — (6) a sessione scaduta la ricerca riporta all'ingresso, e dopo l'ingresso alla pagina dov'era |
| `v5.31.0` | il lotto 0545 del design system, i rimedi della revisione della `v5.5.0` e l'`Alert` inerte a dialogo aperto in una versione sola (Decisione di zr-pm 30169). (1) Toast, fuoco, numeri e link dal design system del lotto 0545 (#4371 e #4384, richieste 356 252 257 287 355 248 357 358; dal design system `ds-1795807718-268e`): un `Toast` che compare con un `Dialog` aperto si passa al dialogo con la prop nuova `toast` e sta nel dialogo, in fondo sotto il piede, annunciato e nel giro del Tab; chiuso col fuoco dentro, il fuoco resta nel dialogo; dopo un invio rifiutato di un `<form>` del dialogo il fuoco va al primo campo in errore che si vede, anche quando l'errore arriva dal server; il numero di una voce dell'`AppShell` e del `PageHeader` oltre 99 si vede «99+» e il lettore di schermo sente il numero vero; una voce con `target: '_blank'` o `external` si apre in una scheda nuova, nella barra e nel menu Moduli, con «(si apre in una nuova scheda)» per il lettore di schermo nelle tre lingue (`newTab` dei testi comuni); il segmento scelto delle `Tabs` ha un filo `line-strong`; la classe `zr-link` dà a un link l'area da 44 px al tocco senza cambiarne l'aspetto; sotto i 720 px l'area della casella di riga della `DataTable` non copre più il nome (#4384, R3 della revisione della `v5.5.0`); una colonna della `DealPipeline` senza carte dice «Nessuna trattativa» (`labels.empty`, in tre lingue) e cresce di 10 px dove le colonne non sono stirate. **zr-board** passa il Toast al `Dialog` con `toast`; **zr-bookings** dà a «Pagina pubblica» `href` e `target: '_blank'` invece di `window.open`; chi mostra un totale oltre 99 nel `PageHeader` (zr-crm, aziende e contatti) lo vede diventare «99+»; per gli altri niente è obbligatorio: il fuoco al campo in errore lo fa il `Dialog`, `labels.empty` e `zr-link` si prendono quando servono. Il JS d'ingresso della sola cornice sale di 196 byte con gzip (la 287 e la 257), tetto 21.102: chi misura la cornice nella sua build aggiorna la soglia una volta sola. (2) quattro rimedi provvisori in `rimedi.css`, dalla revisione della `v5.5.0` (#4385, richiesta 364): il contesto del `DetailPanel` di nuovo su una riga sopra i 720 px col testo al 100%, la testa del pannello che va a capo sotto i 720 px quando il contesto non ci sta, 1 px fra l'area dell'ordinamento della `DataTable` e la prima riga al tocco, 12 px fra le righe della testa delle notifiche al tocco. Le righe AT di `uat-cornice` (`--al-tocco`, su `layout.html?tocco=1`) provano col dito anche le aree delle richieste 272, 273, 242, 298, 304 e 305. I pesi del CSS dell'app di prova sono rimisurati. Niente da fare per i moduli oltre all'aggiornamento; chi aveva scritto nel suo CSS un rimedio per il contesto o per l'intestazione lo può togliere. (3) A dialogo aperto un `Alert` con un comando (la sua azione, la × di chiusura) fuori dal dialogo è `inert` come il resto della pagina e non prende il fuoco; i `Toast`, anche col loro «Annulla», e le zone che annunciano senza comandi restano vivi; chiuso il dialogo l'`Alert` torna com'era (#4515, da zr-superadmin #4376; rimedio nel pezzo dei rimedi finché il design system non porta la 363). Il pezzo dei rimedi sale a 2.269 byte con gzip. |
| `v5.32.0` | Segnale, Project e la procedura d'avvio in una versione sola, con dentro la `v5.30.0` e la `v5.31.0`, che non sono uscite da sole (Decisione di zr-pm del 30/11: Project va in produzione il 4/12; i moduli la adottano dal 5/12, zr-home e zr-project subito). (1) Segnale, l'aspetto nuovo di Zeiras, dal design system `ds-1796029740-579f` (lotto 0546, #4563, richieste 371-378 e 381): colori, superfici, raggi, ombre e testi nuovi in chiaro e in scuro, in ogni pagina insieme, senza prop che cambiano; Bricolage con l'asse della larghezza (i tre `woff2` di `resources/fonts/` più pesanti, `font-stretch: 75% 100%` in `font.css`); `plum` diventa un grigio-azzurro e `tang` un'ocra, coi nomi nuovi nelle tre lingue; i componenti nuovi `StatusBar` (la barra di stato di una pagina di lavoro), `TimeField` (l'ora, anche come intervallo con `range`), `PlusMark` e `PlusState` (il segno e lo stato «Plus», con l'icona `gem` e i token `plus` e `plus-soft`); il tono `tang` in ogni componente che accetta un `Tone`; la linea guida 50, «Tipi di pagina»; `.zr-main` e `.zr-main-body` posizionati, così un elemento `sr-only` in fondo a una vista lunga non allunga più la pagina (381). Il tono di un workspace resta uno dei cinque di prima, mai `tang` (Decisione di zr-pm 31097) — (2) Invio nel `DateField` col calendario chiuso conferma la data e manda il `<form>` con quella, e lo stesso nel `TimeField` (#4560, richiesta 383, da zr-superadmin) — (3) Project nel registro dei moduli (#4579; nel menu dei moduli del design system col lotto 0547, richiesta 386): id `project`, icona `gantt`, tono `tang`, `https://project.zeiras.com`, «Project» nelle tre lingue, dopo Finanze, non «Presto», perché si accende in produzione il 4/12 (zr-pm-a6, 30/11), e in arrivo come Bookings finché il backoffice non lo dà a ogni workspace; la corsia `.zr-hero-lane` ha il fondo `surface-lane` (387) — (4) la procedura d'avvio e la testata della board dal design system `ds-1796036331-465e` (lotto 0548, #4594, richieste 379, 384 e 385): i componenti nuovi `SetupFlow` e `SetupCard`, la procedura d'avvio di un Oggetto di lavoro e la sua carta, coi testi `SETUP_LABELS` in tre lingue, ognuno col suo modulo e fuori dall'ingresso della cornice; la testata che la `KanbanBoard` disegna da sé come quella dell'Oggetto di lavoro (`command`, `onShare`, `menu`, `onFilter`, `commands`, `labels`): «Vai alla lista» passa nel «⋯», «Condividi» e «Filtra» ci sono solo con la loro azione; `tang-soft` e `tang-text` non sono più quelli di `citrus` — (5) la menzione in un commento di una voce del piano di Project (`project.commento.menzione`, #4626, con R-09 B di zr-backoffice): un titolo suo nelle tre lingue, con le parole di zr-project, e il clic che apre la voce nel piano, `/progetti/{progetto_id}/wbs?riga={id}`; i 61 eventi di Project che il contratto ha dalla versione `8647609a` del backoffice (`com.zeiras.project.*`: progetti, voci del piano coi loro commenti e allegati, rischi, decisioni e gli altri) sono per le app e non arrivano alla campanella; la copia dei tipi di evento ne ha 183, 143 nell'elenco di quelli che non arrivano. (6) i codici sbagliati per un invito (`io.invito.codici_sbagliati`, #4630, con U1 di Project di zr-backoffice): un titolo suo nelle tre lingue, senza chi, e il clic che apre Impostazioni › Membri della Dashboard, come l'invito accettato. **Tutti i moduli** vedono cambiare l'aspetto di ogni pagina: un valore scritto a mano al posto di un token (un corpo a 15 px, un raggio di 10 px, un'ombra) ora stona col resto e va al token; un caso che conta le voci del menu Moduli ne trova una in più, Project, che non è «Presto»; un confronto di schermate si rifà. **zr-superadmin** toglie il gestore di Invio scritto a mano sul `DateField`. **zr-board** trova qui `StatusBar`, `TimeField`, `PlusMark` e `PlusState`, i token dei tipi di voce e `SetupFlow` per la board vuota; chi usa la testata della `KanbanBoard` senza `onFilter` o `onShare` non vede più «Filtra» o «Condividi», e trova «Vai alla lista» nel «⋯». **zr-project** usa `SetupFlow` per «Nuovo progetto» e `SetupCard` nella Panoramica. Il JS d'ingresso della sola cornice sale di 84 byte con gzip (Project 22, i lotti 0546 e 0547 62), tetto 21.186; i file dell'inglese e dello spagnolo della cornice salgono a 998 e 1.127 byte. `uat-cornice.mjs`, col testo al 200%, raddoppia anche i token `--text-*` in px, da cui Segnale prende misura e interlinea del corpo e dei titoli: un modulo che lo lancia sulle sue pagine vede il testo raddoppiato anche dove il suo CSS usa quei token. |
| `v5.32.1` | i titoli e il clic di sette notifiche di Project, che il backoffice manda dal 3/12 (U4, zr-auth v0.12.175): `project.gate.richiesto` e `project.gate.deciso` (con un titolo per ognuno dei tre esiti), `project.richiesta.da_decidere` e `project.richiesta.decisa` (con un titolo per ognuno dei quattro esiti), `project.decisione.registrata_a_nome`, `project.nomina.sostituita` e `project.promemoria`, nelle tre lingue, con le parole di zr-project; i percorsi sono quelli delle pagine di zr-project. Eccezione al fermo, Decisione di zr-pm del 3/12: la adottano subito zr-home e zr-project, gli altri moduli dal 5/12 con la `v5.32.0`. Il pezzo della campanella sale a 3.088 byte con gzip, tetto 3.108. Altri 21 eventi di Project che il contratto ha dalla versione `09e24757` del backoffice (consuntivi, deleghe, chiusura e riapertura di un progetto, rapporti, registrazioni, richieste di modifica, sprint, allegati, commenti e collegamenti al CRM delle voci) sono per le app e non arrivano alla campanella: la copia dei tipi di evento ne ha 204, 164 nell'elenco di quelli che non arrivano. |
| `v5.32.2` | il clic di due notifiche di Project e i tipi nuovi del contratto (eccezione al fermo di zr-pm del 3/12, come la `v5.32.1`). (1) `project.gate.richiesto` e `project.gate.deciso` aprono il gate dalle fasi del progetto, `/progetti/{progetto_id}/progetto/fasi?gate={riga_id}`, e non più dalla WBS: lo sponsor, che decide il gate, la WBS non la vede (zr-project-29, provato con lo sponsor). (2) I 10 eventi di Project che il contratto porta da U4 (documenti, link, passaggi da Board) stanno fra quelli che non arrivano alla campanella, con la fonte di zr-backoffice-bb su `ba04db38`: la copia del contratto ha 214 tipi e l'elenco 174. Niente da cambiare per chi installa: si aggiorna con `composer update zeiras/zr-core`. |
| `v5.32.3` | Project non è più in arrivo per chi non ha una sessione (#4692, zr-pm-a6 il 4/12): project.zeiras.com è aperto a tutti dal 4/12/2026, e nel registro Project ha `in_arrivo: false`, come il CRM dalla `v1.16.0` e Finanze dalla `v4.29.0`. Cambia solo ciò che vede chi non ha una sessione (Registrati di zr-home): Project non è più «In arrivo». La cornice non cambia, perché `in_arrivo` non lo legge e Project non era «Presto» già dalla `v5.32.0`. Niente da cambiare per chi installa: si aggiorna con `composer update zeiras/zr-core`. |
| `v5.32.4` | i campi spenti si vedono spenti (#4693, decisione 674136c8 di zr-pm-a6, da zr-board sulla scheda portata in Project). Un input, una select o una textarea del design system con `disabled`, o dentro un `fieldset` con `disabled` (l'assistenza in sola lettura, #3397), ha opacità .5 e il cursore not-allowed, come pulsanti, caselle e interruttori spenti; l'icona del campo anche. Un rimedio in `rimedi.css`, finché il design system non porta la richiesta 392; righe CS di `uat-cornice`. Un modulo che spegneva i campi a mano con una regola sua la può togliere. I tre eventi degli stati del CRM che il contratto ha dalla versione `9824c544` del backoffice (`com.zeiras.crm.stato.creato`, `.modificato` ed `.eliminato`) sono per le app e non arrivano alla campanella: la copia dei tipi di evento ne ha 217, 177 nell'elenco di quelli che non arrivano. Niente da cambiare per chi installa: si aggiorna con `composer update zeiras/zr-core`. |
| `v5.32.5` | i chip spenti e gli input del modulo in un `fieldset` spento si vedono spenti (#4703, zr-pm-a6, casi di zr-board): un chip del `ToggleGroup` spento e non scelto ha lo sfondo `--surface-sunken` dei campi spenti (opacità e cursore li dava già il design system), uno scelto tiene `--pine` o `--pine-soft`; un input di testo senza `.zr-input` dentro un `fieldset` con `disabled` ha opacità .5 e cursore not-allowed, come i campi della `v5.32.4`. Caselle, radio, colori e il campo della ricerca non cambiano; una classe di utilità del modulo, fuori da `@layer zeiras`, vince comunque. Rimedi R8 e R9 in `rimedi.css`, righe CS.4-CS.6 di `uat-cornice`. **zr-board** può togliere la sua regola `.zr-toggle:disabled:not(.is-on)` da `resources/css/app.css`. Niente da cambiare per chi installa: si aggiorna con `composer update zeiras/zr-core`. |
| `v5.33.0` | `InlineEdit` con l'etichetta che si vede e il valore in sola lettura, dal design system `ds-1796037354-fbcf` (lotto 0549, voce #4601, richiesta 388, da zr-project): con `showLabel` il `label` sta sopra il valore, come in `Field` (in modifica è la `label` del campo, in vista un clic sull'etichetta apre il campo); con `readOnly` il valore è testo e non un pulsante, allineato ai valori che si modificano accanto anche al tocco, con `format`, `view` e `actions`, e vuoto mostra `placeholder` o «—», che il lettore di schermo legge «valore non indicato» (testo `none`, in tre lingue); `readOnly` che arriva col campo aperto lo chiude senza salvare. Senza le due prop `InlineEdit` è come prima. **zr-project** mette `showLabel` e `readOnly` nella Scheda di progetto e nella Governance al posto delle classi interne `zr-field`, `zr-field-label`, `zr-field-msg`; per gli altri niente. Con la stessa versione (voce #4554) `ingressoAmmesso(url)`, la regola di `Ingresso::ammesso` di zr-auth (v0.12.171) per il browser: vero solo per una pagina di zr-home; un modulo che a un 401 JSON segue il campo `ingresso` lo controlla prima con questa funzione (README, «La pagina d'ingresso ammessa»). Il JS d'ingresso della sola cornice non cambia. Nei rimedi (voci #4710 e #4709, richieste 393 e 394): i campi di `Field` in sola lettura col fondo incassato e il testo pieno, i campi spenti col fondo incassato come il chip spento, e il `Dialog` senza `children` senza il corpo vuoto; e (voce #3952, richiesta 396) il collegamento del meta di `RecordHeader` da 44 px al tocco, senza cambiare la riga, come già quelli del `Breadcrumb`; **zr-crm** e **zr-project** non devono fare niente, e un modulo che allargava a mano quei collegamenti può togliere la sua regola; e (voce #4724, richiesta 397) col mouse il responsabile della `DealCard` resta in vista accanto al «⋯», al passaggio e col fuoco, come al tocco: **zr-crm** non deve fare niente. |
| `v5.33.1` | il bordo del campo in sola lettura torna a 3:1 (zr-bookings, decisione di zr-pm-70 del 5/12): nella `v5.33.0` il rimedio R10 gli dava `--line`, 1,21:1 contro la superficie, sotto il 3:1 di WCAG 1.4.11 (il campo «5» dei posti in «Slot aperto» di Bookings). Ora tiene il bordo del design system, `--line-strong`: 3,26:1 su `--surface`, 3,41:1 su `--surface-raised` e 3,03:1 su `--surface-sunken` in chiaro, 5,05, 4,61 e 4,31 in scuro; il fondo `--surface-sunken`, il cursore e il fuoco non cambiano. Il contrasto lo misurano vitest dai token e la riga SL.4 di `uat-cornice` in Chromium, anche coi colori forzati. Niente da cambiare per chi installa: si aggiorna con `composer update zeiras/zr-core`, e chi è alla `v5.33.0` passa alla `v5.33.1`. |
| `v5.34.0` | il CSS del primo carico più leggero (#4562, Decisione di zr-pm 30799): `zeiras.css` lascia fuori gli stili di `DateField`, `RichTextField`, `Calendar`, `AgendaGrid`, `ReorderList`, `AppointmentItem`, `ColorPicker` e `InlineEdit`, che arrivano in `resources/css/zeiras/<Nome>.css` col modulo che li usa (`DateField` porta anche `Calendar.css`, `CardColorPicker` porta `ColorPicker.css`). Nell'app di prova il CSS d'ingresso con `zeiras.css` scende di 3.629 byte con gzip (da 24.768 a 21.139). Niente da fare per i moduli: con `zeiras.css` ogni componente arriva coi suoi stili da qualunque posto lo si prenda, e con `bundle.css` non cambia niente; chi misura il CSS nella sua build riscrive la soglia alla misura più 20. Il JS d'ingresso della sola cornice non cambia. |
| `v5.35.0` | il tema del workspace su tutto il portale e la funzione che dice se si legge bene (#4701 e #4700, per #4627 di zr-home; decisioni di zr-pm d9e24bce e 4963cb92). `Cornice::dati()` dà `tema` (`{ sfondo, principale }`, `#rrggbb` o `null`) dal workspace della sessione, e la cornice lo mette sui token di `<html>` con le derivazioni di `aspettoPubblico`, nel modo della persona (`data-theme`) e solo se si legge bene; se no restano i token di sempre, e `<html>` lo dice con `data-tema-del-workspace`. `siLeggeBene(sfondo, principale, tema)` in JS (ingresso `resources/js/aspetto`) e `Contrasto::siLeggeBene()` e `Contrasto::sotto()` in PHP, con la stessa regola e gli stessi casi. Il pezzo del tema è a richiesta (tetto 3.153 byte con gzip); il JS d'ingresso della sola cornice sale di 72 byte. Righe TW di `uat-cornice` con `--tema`. **zr-home** usa `siLeggeBene` nelle impostazioni del workspace; **tutti i moduli** non scrivono niente: il tema arriva con la cornice, e un colore scritto a mano al posto di un token ora stona col tema del workspace. Si aggiorna con `composer update zeiras/zr-core`. |
| `v5.36.0` | `blob:` in `img-src` per una pagina con nome (`csp_pagine`), mai dal modulo né in un'altra direttiva: le immagini in linea della pagina pubblica `/s` di zr-project (#4711, voce #4625 di zr-project, decisione c6775159 di zr-pm-70). Allarga le intestazioni comuni: minore, con l'annuncio e la revisione di sicurezza prima del tag |
| `v5.37.0` | i dati della cornice in cache nella sessione per 60 secondi (#4715, per #4684 di zr-project, zr-pm-70 04/12): due pagine di fila della stessa persona nello stesso workspace e nello stesso accesso non rifanno le quattro letture (`/v1/app`, `/v1/io`, `/v1/io/workspace`, `/v1/io/aziende`). La cache si toglie da sé al cambio di workspace, a un accesso nuovo, all'uscita, a ogni modifica mandata al backoffice (una richiesta che non è GET o HEAD) e a ogni 401 o 403 del backoffice; una modifica che non passa da `/v1` la toglie il frontend con `Cornice::dimentica()`. Due `dati()` nella stessa richiesta rileggono ancora tutto. I permessi li decide sempre l'API: la cache serve solo a mostrare. Da sapere per chi aggiorna: per al più 60 secondi una pagina che mostra solo dati del modulo, senza chiamare `/v1`, non verifica più il gettone attraverso la cornice (un gettone revocato da un altro dispositivo si vede alla prima chiamata del modulo, o allo scadere della cache); e una modifica fatta mentre un'altra richiesta della stessa sessione è in volo può mostrarsi dopo al più 60 secondi. |
| `v5.38.0` | le pagine d'errore di Zeiras nel pacchetto (#4716, zr-pm-70 04/12; testi approvati, Decisione 33521): 403, 404, 419, 429, 500 e 503 con titolo, frase e pulsante nella lingua della persona; con la sessione nella cornice del modulo (`PagineDErrore::conLaCornice` e `PaginaDErrore` dall'ingresso `resources/js/errori`), senza in una pagina minima col segno di Zeiras e lo stile in linea, col suo hash in `style-src` solo su quella risposta. Una rotta di ripiego di tutti i verbi, solo se il modulo non ne ha una (`zr-core.errori.ripiego`). Chi ha già le sue pagine o il suo ripiego li tiene. **Chi la installa registra la pagina d'errore con la cornice** (`PagineDErrore::conLaCornice`): senza, ogni errore di una visita di Inertia riceve un `409` con `X-Inertia-Location` (avviso aggiunto nella `v5.64.0`, #5052). Allarga le intestazioni per una risposta: minore, con l'annuncio e la revisione di sicurezza prima del tag |
| `v5.39.0` | le etichette dell'asse X del `LineChart` dalla loro larghezza, dal design system `ds-1796466028-cc29` (lotto 0550, voce #4720, richiesta 395, da Finanze #4719): si vedono tutte se ci stanno; se no si vedono sempre la prima e l'ultima e, fra le due, quelle che non toccano le vicine (almeno 8 px fra due etichette); la prima e l'ultima larghe si spostano verso l'interno e restano dentro il grafico (se non sono più larghe del grafico stesso), e se nemmeno quelle due ci stanno insieme resta l'ultima. Un grafico montato in un contenitore nascosto si rimisura quando il contenitore si apre. Le etichette nascoste restano nel DOM con `visibility="hidden"`. Nessuna prop cambia; i moduli che usano il `LineChart` non fanno niente |
| `v5.40.0` | dal design system `ds-1796470868-ef9d` (lotto 0551, voci #4722 e #4723, richieste 406 e 407, da zr-project): nella `DataTable` con `onRowClick`, quando la prima cella ha un link, la riga non è più una fermata del Tab e il fuoco va solo al link, col suo anello, e Invio lo segue; senza link la riga resta la fermata, con l'anello, e Invio la apre. Il `Dialog` ha la prop nuova `destructive`, per la conferma di un'azione distruttiva: si annuncia come `alertdialog`, descritto dalla domanda, e all'apertura il fuoco va sulla prima azione del piede che non è `variant="danger"` (Annulla, «Non chiudere»), mai sulla ✕ né sull'azione distruttiva; `data-autofocus` vince. Senza `destructive` il `Dialog` non cambia. I moduli che vogliono il fuoco su Annulla aggiungono `destructive` ai loro dialoghi di conferma; gli altri non fanno niente. Da controllare in ogni modulo con `onRowClick`: se il link della prima cella porta altrove e non apre il record della riga, con questa versione la riga non si apre più da tastiera; a quel link si dà `tabIndex={-1}` e la riga torna la fermata, con Invio che la apre. L'azione distruttiva il `Dialog` la riconosce solo da `variant="danger"`: un'azione che distrugge con un'altra variante può prendere il fuoco. Chi prova la `DataTable` con happy-dom aggiunge `HTMLTableSectionElement.prototype.rows`, che happy-dom non ha (come `tests/js/righe-delle-tabelle.ts`, nel `setupFiles` di vitest) |
| `v5.41.0` | la `DataTable` nella lingua della pagina, dal design system `ds-1796478563-b2f0` (lotto 0552, voce #4735, richiesta 398, da #4561): il design system porta nel primo carico solo l'italiano dei testi della `DataTable`, e le altre lingue le riceve dall'app con la prop nuova `texts` di `LabelsProvider` (`texts.DataTable`, testo per testo: quelli che mancano restano in italiano). La cornice (`Cornice`, `CorniceDelloStaff`, `CorniceDelCliente`) mette attorno alla pagina un `LabelsProvider` coi testi della `DataTable` della lingua della persona, che stanno nel file della lingua che chiede già per sé (`resources/lingue/en.json` ed `es.json`, sotto `DataTable`): nessuna richiesta in più, e la pagina non si rimonta quando la lingua arriva. **I moduli che usano la `DataTable` dentro la cornice** non fanno niente. **Una pagina senza cornice** (una pagina pubblica, un'anteprima) in inglese o spagnolo mostra la tabella in italiano finché non le dà i testi con `LabelsProvider texts`; un `LabelsProvider` del modulo dentro la cornice, con la stessa lingua, tiene i testi di sopra, con un'altra lingua no. Il JS d'ingresso della sola cornice sale di 351 byte con gzip, tetto 21.609 (Decisione 33885 di zr-pm-70); i tetti dei file dell'inglese e dello spagnolo della cornice salgono a 1.213 e 1.364 byte, la misura più 20; nel CRM il primo carico, misurato con due build di zr-crm, passa da 160.731 a 160.795 byte con gzip -9 (+64): i testi tolti dal design system li pareggia il codice che li dà. |
| `v5.42.0` | dal design system `ds-1796493806-637f` (lotto 0553, voci #4744, #4764, #4722, #4760, #4756 e #4758; richieste 400, 401, 402, 403, 405, 408, 409, 410 e 413): `InlineEdit` con `truncate` sta su una riga e si accorcia con «…», intero nel `title` (400, 413); l'etichetta del `LineChart` più larga del grafico si accorcia con «…» e resta dentro il grafico, intera nel `<title>` e per il lettore di schermo (405); nella `DataTable` la riga col fuoco che smette di essere una fermata passa il fuoco al link della prima cella (408), e `showRange={false}` toglie dal piè «1–N di T», col conto che lo porta la `StatusBar` con la prop nuova `count` (403); un `Dialog` `destructive` senza `description` non ha più la descrizione sul corpo e in sviluppo avvisa in console (409); `DealPipeline` con `header={false}` senza testata né menu delle pipeline (410); `FilterBar` con `activeFilters` e `filterCount`: «Filtra» col numero dei filtri attivi, e i filtri attivi come `Label` `sky` che si tolgono (401); `RecordHeader` con `type` (l'etichetta del tipo) e `copyLink` («Copia link» prima voce del «⋯», con `menuActions` per le altre) (402). Sono tutte prop nuove o correzioni: **i moduli non devono fare niente**, e chi vuole le prop nuove le usa. **Un `Dialog` `destructive` dà sempre una `description`** (409): senza, il dialogo non dice cosa si perde. Il JS d'ingresso della sola cornice non cambia (21.589 byte con gzip, tetto 21.609), né i file dell'inglese e dello spagnolo. |
| `v5.43.0` | `persone` nei dati della cornice (#4767, per il CampoPersona di zr-crm): l'indirizzo di Home › Persone nel workspace dei dati, per proprietario, amministratore e membro, non per l'ospite né nei dati ridotti (vedi «La parte server»). Nessun cambio nel JS né nel CSS. |
| `v5.44.0` | dal design system `ds-1796506714-edfd` (lotto 0554 con le correzioni della revisione, voce #4768; richieste 404 e 411, da zr-bookings e da zr-crm): `SetupFlow` con `sequential` apre un passo solo quando i precedenti sono fatti (o `skippable`), i successivi spenti dicono perché e «Avanti» resta spento finché il passo non è fatto; `aside` mette un'area accanto al passo, a destra quando il componente è largo più di 820 px, altrimenti dietro «Anteprima» in un `Dialog`; `onNext` può tenere aperto il passo col fuoco al primo campo in errore; `noSummary` toglie il riepilogo (404). Un passo con `operation` esegue un'operazione: mentre lavora «Avanti» è spento, «Indietro» e «Salta» spariscono e il browser chiede conferma a chiudere la pagina; l'esito è annunciato, con «Riprova» se fallisce e il modulo dà `onRetry`; finché l'operazione non è riuscita (anche con errori) i passi dopo e il riepilogo restano chiusi, anche senza `sequential`; perché l'esito si annunci il passo ha `operation` dall'apertura, con `state: 'idle'`; un passo `report` è il Rapporto finale, senza «Indietro», che si chiude con «Fatto» (`onDone`) (411). La conferma alla chiusura è solo quella del browser: **la navigazione dentro l'app, mentre l'operazione lavora, la ferma il modulo**. Lo stato «operazione in corso» il modulo lo ha già: è il suo `operation.state` (`'running'`), che dà lui a `SetupFlow`, e nessun callback lo duplica. Con Inertia basta `router.on('before', () => stato !== 'running')`, tolto quando il passo esce (la funzione che `router.on` restituisce). La soglia di `aside` è la larghezza vera del componente, 820 px, e sostituisce i 1.024 px di finestra della decisione sulla 404 (zr-pm-70, 05/12). Sono prop nuove: **i moduli non devono fare niente**; chi prende `SetupFlow` per nome porta con sé il `Dialog` dell'«Anteprima». Il JS d'ingresso della sola cornice non cambia (21.589 byte con gzip, tetto 21.609). E un rimedio in `rimedi.css` (#4624, richiesta 391, da zr-project): un `InlineEdit` in un contenitore largo quanto il contenuto, come una cella allineata a destra, non va a capo dentro il valore; zr-project può togliere il suo `max-width: none`. E un rimedio in `rimedi.css` (#4743, richiesta 399, da zr-project): un nome lungo senza spazi nella prima colonna della `DataTable` va a capo anche sopra i 720 px, e la tabella non esce dal suo riquadro; i moduli possono togliere i loro override. E i tre tipi di evento delle viste salvate del CRM (voce #4980; zr-backoffice-8f, #4804), `com.zeiras.crm.vista.creata`, `.modificata` ed `.eliminata`, stanno fra i tipi che non arrivano alla campanella: una vista salvata è una preferenza e non avvisa i colleghi. Nessun titolo nuovo, niente da fare nei moduli. |
| `v5.45.0` | dal design system `ds-1796516334-0f07` (lotto 0555, voce #4769; richiesta 412, per il filtro «Tipo» del Registro attività di Home): un componente nuovo, `Combobox`, per scegliere una voce da un elenco lungo cercando. Le voci si filtrano mentre si scrive, senza badare a maiuscole e accenti, anche per le loro `keywords`, e possono stare in gruppi con un titolo (`role="group"`, saltati dalle frecce); il fuoco resta nel campo, ↓ e ↑ scorrono, Invio sceglie, Esc chiude senza scegliere né chiudere il dialogo intorno; il numero dei risultati in una regione `aria-live`; «Togli la scelta» riporta il fuoco nel campo; `filter={false}` con `onQuery` per la ricerca sul server; testi in italiano, inglese e spagnolo nella lingua della pagina (`COMBOBOX_LABELS` è l'italiano). Il suo CSS arriva col suo modulo, `resources/css/zeiras/Combobox.css`, come quello degli otto componenti della `v5.34.0` (Decisione 30799): `zeiras.css` e l'ingresso della cornice non crescono; crescono `bundle.css` (+2,8 KB, +0,7 KB con gzip) e l'ingresso di sempre, per chi prende `window.Zeiras` (+5,2 KB, +1,4 KB con gzip). Nessuna prop cambiata, niente da fare per chi aggiorna. |
| `v5.46.0` | dal design system `ds-1796521217-6e8c` (lotto 0556, voce #4782; richieste 414-417, l'aderenza di Project): `PageHeader` con `crumbs` mostra il percorso sopra il titolo al posto di `overline`, e con `size="object"` il titolo della pagina di un oggetto; la barra laterale dell'`AppShell` è larga 208 px (`--sidebar-width`, prima 264); `DataTable` con `flush` sta a filo, senza scheda, con righe da 33 px col mouse e almeno 44 al tocco; una voce dei moduli con `plus` ha il segno Plus accanto al nome, e il lettore di schermo sente «Project, Plus»; nel registro Project ha `plus: true`, e la cornice lo passa alla sua voce del menu Moduli (sì di zr-pm-70 06/12). Anche sotto i 720 px il campo Cerca chiuso ha il contorno del campo aperto. Il JS d'ingresso sale di 238 byte con gzip: tetto 21.847, la misura del lotto più 20; il segno di Project ne usa 19 (21.846 misurati). Niente da cambiare per chi installa: le prop sono nuove e facoltative; la barra più stretta è per tutti. |
| `v5.47.0` | dal design system `ds-1796528505-f9f1` (lotto 0557, voci #4612 e #4790; richieste 418 e 419): Project non è più «Presto» nel menu Moduli del design system; a 208 px ogni voce del menu Moduli sta su una riga, il nome che non ci sta finisce con «…» e intero si legge al passaggio del mouse (`title`) e dal lettore di schermo. Col testo al 200% il nome va a capo invece di troncarsi e lo stato della voce scende sotto il nome: è lo scostamento dal design, per leggere il nome intero. Il JS d'ingresso sale di 41 byte con gzip (21.888 misurati): tetto 21.908, la misura più 20. Niente da cambiare per chi installa. |
| `v5.48.0` | dal design system `ds-1796536214-a4ab` (lotto 0558, voce #4796; richiesta 422): il selettore «Azienda › workspace» sta in fondo alla barra laterale, fra le voci e «Impostazioni», e non più sotto il logo; col Tab si passa dalle voci al selettore e poi a «Impostazioni». L'elenco dei workspace si apre verso l'alto, alto quanto lo spazio che si vede sopra il selettore. Nessuna prop cambia: chi installa aggiorna e basta. |
| `v5.49.0` | dal design system `ds-1796542560-585f` (lotto 0559, voce #4800; richiesta 421, il mockup unico del CRM): un componente nuovo, `ColumnsMenu`, il pulsante «Colonne» che apre il pannello delle colonne di una `DataTable`: una casella per colonna per mostrarla o nasconderla, «Sposta su» e «Sposta giù» per l'ordine, annunciato al lettore di schermo; le colonne con `required` restano spuntate e non si tolgono. È controllato: lo stato lo tiene la pagina, `onChange` dà le chiavi nuove e la `DataTable` le riceve con la prop nuova `visibleColumns` (senza, tutte le colonne, come prima); niente si salva dentro il componente. Testi in italiano, inglese e spagnolo nella lingua della pagina. Il suo CSS arriva col suo modulo, `resources/css/zeiras/ColumnsMenu.css` (Decisione 30799): `zeiras.css` e l'ingresso della cornice non crescono; crescono `bundle.css` (+1,6 KB, +0,7 KB con gzip), l'ingresso di sempre, per chi prende `window.Zeiras` (+4,8 KB, +1,6 KB con gzip), e i file dell'inglese e dello spagnolo (1.258 e 1.416 byte con gzip, tetti 1.278 e 1.436). Cresce anche chi prende la `DataTable` per nome, senza usare `visibleColumns`: +1,0 KB, +0,7 KB con gzip (la riga «la cornice e due componenti per nome» della tabella dei pesi). Nessuna prop cambiata, niente da fare per chi aggiorna. |
| `v5.50.0` | dal design system `ds-1796550241-d2e8` (lotto 0560, voce #4799; richiesta 420, il mockup unico del CRM): un componente nuovo, `SavedViewsMenu`, il menu «Viste salvate» di un elenco: «Le mie viste» e «Condivise» (col nome di chi l'ha fatta), «Nessuna vista salvata» quando non ce ne sono, e le azioni «Salva vista con questi filtri…», «Rinomina…», «Condividi nel workspace» o «Non condividere più», «Elimina…» con la conferma. È controllato: le viste, la vista attiva e le funzioni le dà la pagina, e niente si salva dentro il componente; una funzione che rende una Promise tiene il dialogo aperto finché non risponde, e un rifiuto lo lascia aperto con l'errore. Testi in italiano, inglese e spagnolo nella lingua della pagina. Il `Menu` impara i gruppi con l'intestazione (`heading`), le righe che informano (`note`), il nome su una riga con «…» e il testo intero nel `title` (`clip`), una colonna a destra (`meta`) e `ariaLabel`; `Field` mette la sua prop `id` sul controllo e sull'etichetta insieme. Crescono l'ingresso della cornice (+1,1 KB, +0,6 KB con gzip: il `Menu` che la cornice usa; tetto di allora 22.244), `bundle.css` e `zeiras.css` (+1,0 e +0,9 KB) e l'ingresso di sempre, per chi prende `window.Zeiras` (+6,5 KB, +2,3 KB con gzip). Nessuna prop cambiata, niente da fare per chi aggiorna; si vede in ogni menu della cornice (profilo, «+», Moduli) che il `Menu` si misura senza la scala dell'animazione d'apertura (`offsetWidth` e `offsetHeight`), che le sue voci non si stringono (`.zr-menu > *`) e che un nome senza spazi va a capo dentro la parola (`overflow-wrap: anywhere`). Cresce anche la riga «la cornice e due componenti per nome» (da 72,8 a 73,6 KB). Le quattro regole `.zr-svm*` del `SavedViewsMenu` restano in `zeiras.css`, circa 0,3 KB, e non in un CSS suo come quelli di `Combobox` e `ColumnsMenu`: il design system le tiene nel blocco del `Menu`. |
| `v5.51.0` | dal design system `ds-1796562605-c9bd` (lotto 0561, voce #4613; richiesta 426, il dialogo comune «Condividi» di Project, del CRM e della Board): un componente nuovo, `ShareDialog`, con i suoi testi `SHARE_TEXTS`. Quattro sezioni: «Cosa si condivide» (una cosa o più, e le scelte di ognuna), «Link» (chi può aprirlo: i membri del workspace, di serie, senza scadenza né codice; chiunque abbia il link, con la scadenza e il codice; una persona, solo con `allowPerson`), «Link attivi · N» (copia, apri a chiunque o solo ai membri, come lo vede l'esterno, revoca, con «Annulla» nel Toast se la pagina dà `onRestore`, la versione più recente) ed «Esporta» (solo con `exportFormats` e `onExport`). È controllato: cosa si condivide, i link e le funzioni li dà la pagina, e il dialogo non salva niente; `onCreate` che rende una Promise tiene il dialogo aperto finché non risponde. Con `canCreate={false}` niente modulo né azioni di gestione, e al posto del modulo il testo `cannotCreate`. Testi in italiano, inglese e spagnolo nella lingua della pagina, quella del `LabelsProvider`; `texts.ShareDialog` o la prop `labels` li cambiano. La funzione che copia negli appunti è una sola, `interni/copyText.js`, e la usa anche il «Copia link» del `RecordHeader`. Il CSS del dialogo sta in un file suo, `resources/css/zeiras/ShareDialog.css`, che il suo modulo importa, come quelli di `Combobox` e `ColumnsMenu`; la regola `.zr-kbd` del `Menu`, che nel bundle cade dopo il commento del dialogo, resta in `zeiras.css`. Crescono `bundle.css` (+1,7 KB, +0,4 KB con gzip) e l'ingresso di sempre, per chi prende `window.Zeiras` (+21,3 KB, +7,0 KB con gzip); l'ingresso della cornice non cambia, e `zeiras.css` solo nel commento in testa (22,0 → 22,1 KB con gzip, l'arrotondamento). Nessuna prop cambiata, niente da fare per chi aggiorna. |
| `v5.52.0` | `Cornice::tema()` (voce #4820, per la Board e ogni modulo che scrive il tema scelto dalla persona): `utente.tema` di io.mostra come lo vuole `data-theme` su `<html>` (`dark`, `light`, `system`), dalla lettura che i dati della cornice hanno già fatto, senza chiamate in più; `system` senza lettura o con la lettura fallita (vedi «La scelta della persona»). La cache dei dati scritta da una versione di prima non ha il tema e non vale: la prima pagina dopo l'aggiornamento rilegge. Niente da fare per chi aggiorna; chi vuole il tema della persona mette `Cornice::tema()` nell'attributo `data-theme`. |
| `v5.53.0` | la barra del modulo Home (voce #4832, zr-home #4808 B, zr-pm-70 06/12): `product: 'home'` accettato dal layout e da `useCornice` («Moduli › Home», il testo `home` nelle tre lingue), la prop `settings: { label, href }` al posto di «Impostazioni»; nella cornice ridotta e per l'ospite `'home'` vale come nessun prodotto; +26 B d'ingresso (22.250 misurati, tetto 22.270); minore: si aggiunge, non rompe |
| `v5.54.0` | dal design system `ds-1796578572-ec94` (lotto 0562, voci #4816 #4817 #4819; richieste 423-425): nel selettore «Colonne» della `DataTable` la casella dell'unica colonna visibile, che non si può togliere, dice perché è spenta («Azienda, l'unica visibile», il testo `colOnlyName` in italiano, inglese e spagnolo; 423); sotto i 720 px la riga «Seleziona tutti» è alta al più 36 px e al tocco la sua casella si prende su 44×44 (424); le regole di `SavedViewsMenu` stanno in un blocco loro del bundle ed escono da `zeiras.css`: il suo CSS è un file suo, `resources/css/zeiras/SavedViewsMenu.css`, che il suo modulo importa, come quelli di `ShareDialog` e `ColumnsMenu` (425). `zeiras.css` minificato resta dov'è (121.294 → 121.330 B, +3 con gzip: le righe della 424 al posto di quelle di `SavedViewsMenu`); i file dell'inglese e dello spagnolo salgono a 1.307 e 1.465 byte di tetto, la misura più 20; l'ingresso della cornice resta sotto il suo tetto. Nessuna prop cambiata, niente da fare per chi aggiorna. |
| `v5.55.0` | le frasi delle notifiche di `…/resources/js/frasi` nella sola lingua della pagina (#4833, zr-pm-70 06/12): ogni lingua è un pezzo a richiesta, e quello di `<html lang>` arriva prima del primo disegno; l'ingresso scende da 10.932 a 6.691 byte con gzip, più il pezzo della lingua (circa 2,4 KB): il primo disegno scende di circa 1,8 KB. Nuova `caricaFrasiDellaLingua(lingua)` per una pagina che cambia lingua senza ricaricarsi, o la cui lingua non è quella di `<html lang>`, e per il rendering sul server: si attende prima di disegnare. Le firme delle quattro funzioni restano: i moduli che si caricano le frasi da sé (zr-home, Preferenze e Disiscrizione) possono tornare a queste |
| `v5.56.0` | dal design system `ds-1796591285-101c` (lotto 0563, voce #4614, richiesta 390, Decisione 31497): il `TreeTable`, la tabella ad albero (`role="treegrid"`, rientri, rami che si aprono e si chiudono, celle che si scrivono con `onEdit`, righe che si spostano con `onMove`, col pulsante «Sposta» o Alt+Maiusc+frecce); i dati li tiene la pagina. Il suo CSS sta in un file suo, `resources/css/zeiras/TreeTable.css`, e arriva col modulo: con `zeiras.css` il CSS del primo carico non cambia, `bundle.css`, che lo porta tutto, sale di 0,7 KB con gzip. I suoi testi: l'italiano dal design system, inglese e spagnolo nel file della lingua della cornice, sotto `TreeTable`, e la pagina dentro la cornice li ha col `LabelsProvider`, come la `DataTable`; i file di inglese e spagnolo salgono a 1.604 e 1.803 byte con gzip, la misura più 20. Il tetto dell'ingresso non cambia. Niente da fare per chi aggiorna: chi usa il `TreeTable` lo importa per nome |
| `v5.57.0` | la sezione «Assistenti» nella barra di un modulo (voce #4797, Decisioni di zr-pm-70 del 06/12, aderenza al mockup del CRM): l'assistente del modulo — Zed in Board, Kai nel CRM, Ivy in Bookings, Dex in Finanze, Rio in Contenuti, dal registro di zr-core `resources/registro/assistenti-dei-moduli.json`, con gli indirizzi in `resources/registro/assistenti.json` — col suo mestiere nelle tre lingue e lo stato nel workspace, letto dalla rotta nuova `GET /cornice/assistenti` (assistenti.attivazioni.elenca, 60 secondi nella sessione; la risposta dice di quale workspace è, e il browser scarta quella di un altro). Attivo: avatar, nome e mestiere, senza clic finché zr-home non ha la scheda dell'assistente in Azienda › Agenti; spento: nome, mestiere e accanto «Attiva», un link con l'aspetto del pulsante verso quella pagina, che resta nascosto finché il registro non ne ha l'indirizzo; sospeso dallo staff, che dal workspace non si attiva, o senza risposta: niente sezione. Finché lo stato non arriva uno scheletro tiene lo spazio, dove la pagina di prima ha avuto la sezione, e la barra non salta. La riga sta in un pezzo a richiesta, `resources/js/assistenti.ts` (2.164 byte con gzip, tetto 2.190), coi pezzi dell'`AssistantNav` del design system ma senza il pulsante della conversazione: provvisoria, finché il design system non ha una riga senza conversazione e quella da attivare. Il JS d'ingresso della sola cornice sale di 270 byte con gzip (22.520 misurati, tetto 22.534). Per i moduli: ogni pagina con l'assistente del modulo fa una `GET /cornice/assistenti` in più quando la cornice si monta, e un caso che conta le chiamate di `fetch` la esclude; contro il backoffice finto di zr-auth, che non conosce ancora assistenti.attivazioni.elenca, la rotta risponde un elenco vuoto e scrive l'errore nel log, e la sezione non c'è: una lettura che fallisce non è mai un 500 (zr-pm-70, 06/12); il backoffice che non risponde resta 503 `backoffice_non_risponde`. Chi conta i gruppi della barra ne trova uno in più, «Assistenti», dove il modulo ha un assistente attivo; minore: si aggiunge, non rompe |
| `v5.58.0` | dal design system `ds-1796603907-e144` (lotto 0564, voce #4841; richiesta 428 di zr-project-2d, sì di zr-pm-70 il 07/12): il `RadioGroup` con `variant="card"` ha la prop `indicator` (predefinito `false`), che mostra in ogni riquadro il pallino della forma di base a sinistra del titolo, sulla sua prima riga, con gli stati scelto, errore, spento e i colori forzati, e la descrizione sotto il titolo; il pallino è un disegno (`aria-hidden`): tastiera, nome e descrizione come prima. Senza la prop la card non cambia. `zeiras.css` cresce di 891 B, 163 con gzip; il JS d'ingresso non cambia. Nessuna azione per chi installa: la prop si usa quando serve (Project, dialogo «Nuovo progetto»). |
| `v5.59.0` | dal design system `ds-1796608168-383a` (lotto 0565, voce #4843; richiesta 429 di zr-project-2d, sì di zr-pm-70 il 07/12): la casella del `Checkbox` ha il raggio `--radius-xs` (3 px) al posto di `--radius-sm` (7 px), quadrata come nel mockup di Zeiras, per tutti i moduli; stati, tastiera e area di presa come prima. Pesi del CSS e del JS invariati (stessa lunghezza del nome del token; +2 B con gzip su `bundle.css`). Nessuna azione per chi installa; un modulo che arrotondava a mano la casella (Project, `.sc-casella-quadra`) può togliere la sua regola. |
| `v5.60.0` | i testi degli assistenti per le pagine che li presentano (#4836, richiesta di zr-home-cd per Azienda › Agenti, Decisione 35412 di zr-pm-70 del 07/12): un ingresso nuovo, `resources/js/squadra`, con `assistenteDellaSquadra(codice, lingua)` e `SQUADRA`; nome, mestiere, tratto, voce, le tre cose che fa e quella che non fa mai di Zed, Kai, Ivy, Dex e Rio in italiano (dal design `zr-squadra--agenti`), inglese e spagnolo, ogni lingua a richiesta (vedi «I testi degli assistenti»). Il JS d'ingresso della cornice non cambia. Nessuna azione per chi installa; zr-home lo usa per Azienda › Agenti. |
| `v5.61.0` | dal design system `ds-1796618641-7ee5` (lotto 0566, voce #4846; richiesta 430 di zr-project-2d, sì di zr-pm-70 il 07/12): il `LineChart` piccolo e il punto di oggi, per il burndown della fascia dello Sprint di Project. `mini`: alto 60 px (o `height`), senza assi, etichette, griglia né legenda, la scala con lo zero sempre dentro; `mark`: l'indice di `labels` da segnare, un punto pieno su ogni serie che ha un valore lì, e con `mini` il nome per il lettore di schermo dice anche i valori di quel punto, se `ariaLabel` non li dice già. Senza le due prop il grafico non cambia; `bundle.css` invariato. Il JS dell'app che prende solo la cornice non cambia; chi importa l'ingresso di sempre (il design system intero) porta 1,4 KB in più (0,6 con gzip). Nessuna azione per chi installa. |
| `v5.62.0` | dal design system `ds-1796627619-e5dd` (lotto 0567, voce #4848; richiesta 431 di zr-crm-31, sì di zr-pm-70 il 07/12): la `DealPipeline` compatta, per la lavagna del CRM. `compact`: da 1280 px la testata della lavagna sta su una riga (titolo, somme, menu delle pipeline, soprattitolo, e «Filtra» e «Nuova» a destra), alta circa 46 px invece di 123; se non ci sta va a capo, e le due azioni vanno a capo insieme; al tocco le righe si staccano perché le aree da 44 px non si coprano; il titolo resta l'h1. Sotto i 1280 px, e senza la prop, la lavagna non cambia. Il JS dell'app che prende solo la cornice non cambia; il CSS d'ingresso pesa 1,0 KB in più (0,2 con gzip). Nessuna azione per chi installa; zr-crm la usa sulla lavagna. |
| `v5.63.0` | dal design system `ds-1796631540-a149` (lotto 0568, voce #4849; richiesta 432 di zr-crm-31, sì di zr-pm-70 il 07/12): un componente nuovo, `SectionNav`, l'indice delle sezioni delle Impostazioni dei moduli. Sono link e non schede: un `nav` col nome che dà la pagina (`label`), le voci in gruppi (`groups`, ognuno con la sua etichetta e una nota facoltativa sotto) o in un gruppo solo (`items`); la voce aperta ha `aria-current="page"`, e con `subpage` la pagina è una sua sottopagina (`aria-current="true"`, e la voce riporta alla sua pagina); un clic sulla pagina già aperta non la rivisita; `navigate`, come quello dell'`AppShell`, apre le voci col router dell'app. Da 720 px in su è una colonna da 240 px, sotto ogni gruppo è una riga che scorre di lato. Il suo CSS sta in un file suo, `resources/css/zeiras/SectionNav.css`, e arriva col modulo: con `zeiras.css` il CSS del primo carico non cambia, `bundle.css`, che lo porta tutto, sale di 0,5 KB con gzip. Il JS dell'app che prende solo la cornice non cambia. Niente da fare per chi aggiorna: chi usa il `SectionNav` lo importa per nome; zr-crm lo usa nelle Impostazioni |
| `v5.64.0` | dal design system `ds-1796633607-a6f9` (lotto 0569, voce #4850; richiesta 433 di zr-project, sì di zr-pm-70 il 07/12): i `Tabs` con `size="sm"` come nel mockup di Project. La fila ha 2 px di margine interno invece di 4 e le voci sono alte 32 px invece di 26: la fila è alta 36 e 4 px più stretta, con le stesse voci; larghezze delle voci, testo a 13 px, gap, il segmentato normale e il sottolineato non cambiano, e al tocco le voci restano a 44. Una `FilterBar` senza viste con un `Tabs` sm fra i filtri cresce di 2 px. Niente da fare nei moduli: si aggiorna e basta. Il README mette in evidenza, nelle pagine d'errore e nella riga della `v5.38.0`, che chi passa alla `v5.38.0` o oltre registra la pagina d'errore con la cornice: senza, gli errori di una visita di Inertia diventano un `409` (#5052) |
| `v5.65.0` | dal design system `ds-1796636080-1247` (lotti 0570 e 0571, voce #4852; richiesta 434 di zr-bookings e zr-crm, sì di zr-pm-70 il 07/12): la `DataTable` con `mobile="list"` diventa sotto i 720 px un elenco compatto, come «Da fare adesso» nel mockup di Bookings. Niente «Ordina per» e niente etichetta sopra ogni cella (il nome della colonna resta al lettore di schermo); il nome in grassetto, l'ultima colonna senza titolo (l'azione) a destra in alto, le altre colonne su una riga sotto il nome, in testo secondario a 13 px, unite da «·» solo fra celle non vuote. Un colore dato dalla pagina a una cella resta. Sopra i 720 px, e senza la prop, niente cambia. Nei moduli: `mobile="list"` sugli elenchi che lo vogliono. |
| `v5.66.0` | dal design system `ds-1796639047-dd31` (lotti 0572 e 0573, voce #4853; richiesta 435 di zr-cashflow, sì di zr-pm-70 il 07/12). (1) `StepList` con `variant="app"`: i passi come riquadri dei moduli (`surface-raised` con l'ombra della carta) e il numero semplice in pine, della misura dell'etichetta, senza quadrato, per il benvenuto di Finanze; senza la prop, o con `"site"`, la forma della landing resta com'era. (2) La correzione della 432: sotto i 720 px le voci della `SectionNav` vanno a capo, tutte visibili, invece di stare su una riga che scorre di lato con la sfumatura; il codice dello scorrimento esce dal modulo (−1,2 KB nell'ingresso di sempre, senza gzip). Nei moduli: `variant="app"` dove la `StepList` sta dentro l'app; niente da fare per la `SectionNav`. |
| `v5.67.0` | dal design system `ds-1796645043-b586` (lotto 0574, voce #4862; richiesta 436 di zr-crm, sì di zr-pm-70 il 07/12): la `DealPipeline` con `sums="head"` porta sotto il titolo di ogni colonna il numero delle trattative, la percentuale della fase (`DealStage.percent`, da 0 a 100, mostrata arrotondata: «12 · 30%») e il totale della fase, e in fondo alla colonna resta solo il ponderato; il lettore di schermo sente numero, probabilità e totale una volta, in una frase. `KanbanColumn` ha per questo una prop nuova, `meta`, una riga sotto il titolo: con `meta` e senza `limit` il numero non sta più di fianco al titolo. Senza la prop (`sums="foot"`, predefinita) la lavagna resta com'era. Nel CRM: `sums="head"` e `percent` sulle fasi dove la lavagna segue il mockup unico; negli altri moduli niente da fare. |
| `v5.68.0` | dal design system `ds-1796649218-ee59` (lotto 0575, voce #4865; richiesta 437 di zr-project, sì di zr-pm-70 il 07/12): la vetrina di un modulo spento. Con `vetrina` (dal layout, dalla `<Cornice>` o con `useCornice`) la cornice non ha né ricerca né campanella: niente campo nella barra in alto, Ctrl/Cmd+K non apre niente, niente pulsante delle notifiche né pannello, e la cornice non chiama le rotte delle notifiche né chiede le frasi o il pezzo della ricerca. Per questo l'`AppShell` ha una prop nuova, `bell`: con `false` niente campanella. Senza le due prop la cornice resta com'era. Il JS d'ingresso della sola cornice sale di 70 byte con gzip (22.584 misurati). In Project: `vetrina` sulla pagina del modulo spento; negli altri moduli niente da fare. |
| `v5.69.0` | la lettura degli importi scritti nei campi (#4954, da zr-project #4947, Decisione di zr-pm-70 dell'08/12): un ingresso nuovo, `resources/js/importi`, con `centesimi(scritto, lingua)`, `leggiNumero` e `daScrivere`. In italiano e in spagnolo «1.500», «1.500 €» e «€ 1.500» sono 150000 centesimi e «1.500,50» 150050, in inglese «1,500» è 150000; vuoto è `null`, e ciò che non è un importo da zero in su con al più due decimali è `NaN` (vedi «Gli importi scritti»). Il JS d'ingresso della cornice non cambia. Nei moduli con campi importo (Project, CRM, Finanze, Bookings): la lettura del campo passa da `centesimi`, e la copia propria si toglie. |
| `v5.70.0` | dal design system `ds-1796732480-bb63` (lotto 0577, voce #4962; richiesta 448 di Finanze #4961, sì di zr-pm-70 l'08/12): il margine sinistro del `LineChart` è largo quanto la tacca più larga dell'asse Y più 8 px, mai meno di 44 (il margine di prima). Una tacca come «2.000,00 €» si legge intera; con tacche corte il grafico resta com'era. Nessuna prop nuova: il grafico misura il testo vero delle tacche, e prima della misura (e in jsdom) stima 7 px a carattere. Nei test dei moduli che confrontano le coordinate di un `LineChart` con tacche lunghe i numeri cambiano. In Finanze: niente da fare oltre l'aggiornamento; negli altri moduli niente da fare. |
| `v5.71.0` | a un indirizzo che non c'è, chi non porta il cookie della sessione riceve la pagina minima del 404 senza che si apra una sessione (#4970, Finanze #4719, sì di zr-pm-70 l'08/12): nessun cookie nella risposta, niente scritto nello store. Con il cookie la sessione riparte come prima, e la pagina con la cornice resta. Nella rotta di ripiego (`zr-core.ripiego`) `StartSession` del gruppo `web` lascia il posto a `Zeiras\Core\Http\SessioneSoloSeCEra`, che la estende. Niente da fare oltre l'aggiornamento; un test del modulo che aspettava il cookie della sessione da un 404 senza cookie ora non lo riceve. |
| `v5.72.0` | dal design system `ds-1796738297-7ecb` (lotto 0576, voce #4955; richiesta 447 di Project, sì di zr-pm-70 l'08/12): `InlineEdit` prende `inputMode` (`decimal`, `numeric`, `tel`, `email`, `url`, `search`, `text`, `none`) e lo passa al campo in modifica come `inputmode`, senza cambiare il tipo: un importo, che non può essere `type="number"`, con `inputMode="decimal"` dà sul telefono la tastiera dei numeri con la virgola. Senza la prop il campo resta com'era; con `as="select"` non arriva alla select. Nessuna prop dell'`AppShell` cambia |
| `v5.73.0` | dal design system `ds-1796741733-6402` (lotto 0578, voce #4923; richiesta 438 di Project, sì di zr-pm-70 l'08/12): `StatCard` prende `subtitle`, una riga sua sotto il numero e prima della variazione («57 % fatto»), in 12 px col colore del testo secondario; un sottotitolo lungo va a capo e non allarga la carta. Senza la prop la carta resta com'era. Nessuna prop dell'`AppShell` cambia |
| `v5.74.0` | dal design system `ds-1796743796-64f7` (lotto 0579, voce #4928; richiesta 440 di Project, sì di zr-pm-70 l'08/12): quando il modulo aperto ha `plus` (Project), il segno Plus sta dopo il nome anche nel pulsante del modulo in cima alla barra e in quello della barra in alto sotto i 1024 px, e il lettore di schermo lo legge dopo una virgola come nel menu Moduli («Project, Plus»); nella barra in alto stretta il nome che non ci sta si accorcia con «…» e il segno resta. Senza `plus` i due pulsanti restano com'erano. Nessuna prop dell'`AppShell` cambia: niente da fare nei moduli. |
| `v5.75.0` | dal design system `ds-1796746514-6614` (lotto 0580, voce #4963; richiesta 449 di zr-board, sì di zr-pm-70 l'08/12): sotto i 720 px il percorso dell'`AppShell` sta su una riga. Le voci di mezzo si accorciano per prime con «…», ognuna al più 10em e almeno 2,5em; la pagina corrente prende lo spazio che resta e si accorcia solo per ultima. Il nome intero resta al lettore di schermo e nel `title` di ogni voce; al tocco l'area da 44 px delle voci resta. Da 720 px niente cambia. Nessuna prop dell'`AppShell` cambia: niente da fare nei moduli. |
| `v5.76.0` | dal design system `ds-1796747926-cbbf` (lotto 0581, voce #4965; richiesta 450 di zr-crm, sì di zr-pm-70 l'08/12): il `PageHeader` prende `type` (un testo, o `{ label, icon, tone }`) e `status` (con `statusTone`), e li mostra accanto al titolo come il `RecordHeader`, con gli stessi `Label` e `StatusLabel`, fuori dall'`h1`: il nome della pagina resta il titolo. Senza le due prop la testata è quella di prima. Prop nuove e facoltative: niente da fare nei moduli che non le usano. |
| `v5.77.0` | dal design system `ds-1796749046-43a0` (lotto 0582, voce #4966; richiesta 451 di zr-project, sì di zr-pm-70 l'08/12): un componente nuovo, `Disclosure`, un `<details>` aperto da un pulsante con l'aspetto e gli stati del `Button` (`summary`, `variant`, `size`, `icon`, `defaultOpen`, `onToggle`). Invio e Spazio aprono e chiudono; Esc, sul pulsante o nel contenuto, chiude e rende il fuoco al pulsante, e non chiude anche il `Dialog` che lo contiene. I suoi stili stanno in `resources/css/zeiras/Disclosure.css`, che il modulo del componente importa: fuori dal CSS del primo carico (Decisione 30799). Niente cambia per chi non lo usa. |
| `v5.78.0` | dal design system `ds-1796749899-b92b` (lotto 0583, voce #4968; richiesta 452 di zr-crm, sì di zr-pm-70 l'08/12): il `Menu` a scelta multipla. Con `multiple` le voci con `checked` sono `menuitemcheckbox` invece di `menuitemradio`, e nel menu «Colonne» il lettore di schermo dice caselle da spuntare e non una scelta sola; il segno, le frecce, Esc e il clic che sceglie e chiude sono quelli di prima. Senza la prop niente cambia. Nessun cambio richiesto ai moduli: chi ha un menu a scelta multipla aggiunge `multiple`. |
| `v5.79.0` | dal design system `ds-1796750774-ddf6` (lotto 0584, voce #4969; richiesta 453 di zr-bookings, sì di zr-pm-70 l'08/12): il pannello di «Filtra» della `FilterBar` come nel design dei Contatti. Con `activeFilters` i controlli del modulo stanno in un pannello non modale sotto «Filtra», largo 340 px, coi campi in colonna e in fondo «Azzera» (`onClear`, che toglie i filtri) e «Mostra» (`showLabel`, per esempio «Mostra 12 contatti»), che lo chiude. Esc e «Mostra» lo chiudono e rendono il fuoco a «Filtra»; un clic fuori lo chiude, e il fuoco torna a «Filtra» se non è andato a un altro comando. Bookings, all'aggiornamento, toglie il suo `Filtra`. Senza `activeFilters` niente cambia |
| `v5.80.0` | la sezione «Assistenti» della barra chiede `GET /cornice/assistenti` una volta per workspace finché la pagina vive, e solo nella barra di un modulo che nel registro ha un assistente (voce #5050; zr-pm-70 via zr-board-27, 10/12): le pagine dopo la mostrano subito, senza scheletro né richiesta. `assistentiCambiati()`, dall'ingresso, la fa richiedere alla pagina dopo (in `onBefore`, o prima di `router.post`). Il server legge il backoffice a ogni richiesta: la risposta non resta nella sessione |
| `v5.81.0` | dal design system `ds-1796751448-b0c0` (lotto 0585, voce #4971; richiesta 454 di zr-project, sì di zr-pm-70 l'08/12): la `StatCard` al telefono come gli indicatori di Project. Fino a 720 px di finestra il numero sta in alto a sinistra e l'etichetta sotto, nello stesso posto in ogni tessera (prima il numero era a destra, accanto all'etichetta corta o sotto se lunga); l'andamento accanto al numero, il sottotitolo e la variazione sotto l'etichetta; il lettore di schermo legge ancora prima l'etichetta e poi il numero. Sopra i 720 px niente cambia. Una regola CSS, nessuna prop nuova: nei moduli niente da fare. |
| `v5.82.0` | i sei tipi di evento delle viste salvate degli elenchi (voce #4980; zr-backoffice-8f, #4804 e #4976): `com.zeiras.crm.vista.creata`, `.modificata` ed `.eliminata` (pila del 9/12) e `com.zeiras.board.vista_elenco.creata`, `.modificata` ed `.eliminata` (uscita del 14/12) stanno fra i tipi che non arrivano alla campanella, perché il backoffice non ne fa notifiche: una vista salvata è una preferenza e non avvisa i colleghi. Nessun titolo nuovo, niente da fare nei moduli. Esce quando il contratto pubblicato porta i sei tipi: prima `scripts/tipi-del-contratto.mjs` non dà 0. |
| `v5.83.0` | dal design system `ds-1796752816-3b09` (lotto 0586, voce #4924; richiesta 439 di zr-project, sì di zr-pm-70 l'08/12): al tocco il percorso della cornice sta attaccato sopra il titolo della pagina come col mouse, 4 px sopra la cima del corpo (8 con `flush`; prima 14, 16 sopra i 720 px) e dallo stesso bordo sinistro del titolo. L'area da 44 px di ogni voce si prende 22 px sopra il percorso e 4 sotto, e un tocco sul titolo non apre più una voce; col mouse e senza percorso niente cambia. Caso `lotto-0586`; righe PC.1-PC.3 di `uat-cornice` con `--al-tocco`, a 390 e 1024 px. Niente da fare nei moduli oltre all'aggiornamento. |
| `v5.84.0` | dal design system `ds-1796754976-0700` (lotto 0587, voce #4994; richiesta 455 di zr-project, sì di zr-pm-70 l'08/12): quando una `DataTable` è più larga del suo riquadro, sopra i 720 px, l'ultima colonna senza titolo visibile (il «⋯» delle azioni di riga) resta ferma sul bordo destro mentre le altre scorrono di lato; finché sotto passa altro ha lo sfondo della riga, anche al passaggio e selezionata, e un bordo a sinistra. Una tabella che ci sta resta com'era; sotto i 720 px niente cambia. Caso `lotto-0587`. Niente da fare nei moduli: il margine tolto alle celle dell'elenco Progetti si può togliere. |
| `v5.85.0` | dal design system `ds-1796956935-e96b` (lotto 0588, voce #5024; richiesta 457 di zr-project, sì di zr-pm-70 il 09/12): il `LineChart` ha la prop `markValue`; con `mark` scrive sopra il punto di oggi il valore della prima serie, col `format` del grafico, 12 px in grassetto a cifre tabulari, intero nel riquadro (in cima sotto il punto, con `height` piccolo accanto); con il valore `null` niente etichetta. Il nome per il lettore di schermo non cambia; senza `markValue` niente cambia. Caso `lotto-0588`. Niente da fare nei moduli: chi vuole il valore aggiunge `markValue`. |
| `v5.85.1` | solo `scripts/uat-cornice.mjs` (voce #5032, proposta di zr-project e zr-pm-70 del 09/12): dopo ogni `goto` e `reload` e dopo l'ingresso il giro aspetta che `document.fonts.status` sia `loaded` e che le animazioni finite della pagina abbiano finito, prima delle misure, dopo un layout e due fotogrammi (i font che la pagina chiede dopo `load`); le animazioni infinite (spinner, scheletri) e quelle in pausa restano fuori, e oltre 3 s una riga ⚠ dice cosa mancava e il giro va avanti. Il pacchetto non cambia. |
| `v5.86.0` | la voce #5038 (da zr-home 09/12): un `dopo` dato dalla cache della sessione (dalla `v5.37.0`) porta in fondo `risposta_il`, l'istante della sua richiesta (dati e sessione restano col segno della loro lettura), e sopra una cornice ridotta (`non_letti`) la `Cornice` confronta quello: la ridotta che zr-home compone dopo 15 s senza `dopo` si completa quando `dopo` arriva, i dati interi della cronologia (Indietro) la lasciano ridotta; fra dati interi conta sempre `aggiornati_il`. E il README (voce #5037, da zr-home 09/12): «Le pagine d'errore» dice che a una visita di Inertia senza `conLaCornice` il `respond` del modulo riceve il `409` con `X-Inertia-Location`, non lo stato dell'errore, e che la pagina del modulo lì si dà con una `render` in `bootstrap/app.php` o con `conLaCornice`; un caso di `ErroriTest` lo prova. |
| `v5.87.0` | i tre tipi di evento delle viste di un progetto (voce #5054; zr-backoffice-73, #4919): `com.zeiras.project.vista.creata`, `.modificata` ed `.eliminata` (giro del 12/12) stanno fra i tipi che non arrivano alla campanella, come quelli delle viste del CRM e dell'elenco delle board: una vista salvata è una preferenza e non avvisa i colleghi. Nessun titolo nuovo, niente da fare nei moduli. Esce quando il contratto pubblicato porta i tre tipi; fino al 14/12 `scripts/tipi-del-contratto.mjs` dà 1 coi soli tre «−» di `board.vista_elenco.*`, che il contratto pubblicato non ha ancora (come per la `v5.83.0` e la `v5.84.0`). |
| `v5.87.1` | la voce #5062 (da zr-cashflow 12/12): le rotte della cornice non consumano il flash del modulo. Il browser le chiede da solo (gli assistenti a caricamento finito, le notifiche, la foto), e una che cadeva fra il POST rifiutato di un modulo e il GET del suo redirect invecchiava il flash: il redirect tornava senza l'errore di validazione. Ora ognuna, con ogni esito (anche il 401 della guardia), lascia il flash com'era (`FlashDelModulo`, subito dopo StartSession), e il flash vive una richiesta del modulo come prima. Niente da cambiare nei moduli. Resta la corsa di Laravel fra due richieste della stessa persona, perché la sessione si scrive intera e senza blocco: una lettura della cornice cominciata prima del POST e salvata dopo il GET del redirect scrive la sua copia del flash, che può togliere l'errore o farlo tornare una volta. Le richieste di fondo del modulo stesso (una visita parziale di Inertia, un prefetch) il flash lo invecchiano come sempre. |
| `v5.88.0` | la voce #5066 (da zr-pm 12/12, Finanze a 390 px e nella barra da 208 px): una voce della barra con «Non attivo» o «Presto» accanto non spezza il nome a metà parola, la scritta va sotto quando non ci sta (rimedio R18 di `rimedi.css`, richiesta 459, righe NA di `uat-cornice`). E la voce #5071 (da zr-pm 12/12, zr-bookings): la pagina d'errore minima senza stile in linea, il CSS da `GET /zr-core/errore-stile` e la CSP di tutti, senza hash. Un modulo non ha niente da fare. |
| `v5.89.0` | dal design system `ds-1797079910-c21e` (lotto 0589, voce #5072; richiesta 460 di zr-project, sì di zr-pm-ac 12/12): ripiegato nel menu, il segmentato di `Tabs` non ha più la fascia incassata né l'ombra della scheda scelta, e il pulsante ha il solo filo `--line-strong` sul fondo rialzato, alto come una voce (32 px, 44 al tocco), anche senza una scheda scelta; il sottolineato e la fila che entra restano come prima. Nessuna prop cambia. **zr-project** può togliere la sua deroga `.sc-selettori-piatti .zr-seg-menubox` (fondo, margine e ombra) e tenere solo la colonna a 8 px; per gli altri niente. Il JS d'ingresso della sola cornice non cambia. |
| `v5.90.0` | dal design system `ds-1797087513-391d` (lotto 0590, voce #5073; richieste 461 di zr-crm, 462 di zr-home e 463, sì di zr-pm-ac 12/12): un `Menu` con `multiple` resta aperto al clic su una voce da spuntare, col fuoco sulla voce, e si chiude con Esc, col clic fuori o col Tab (le voci senza `checked` lo chiudono come prima; `ColumnsMenu` già così); nella `FilterBar` «Filtra» ha dopo il numero una freccia, giù a pannello chiuso e su a pannello aperto; la barra laterale è larga 232 px come il mockup unico (token `sidebar-width`, prima 208), con le voci alte 34 (44 al tocco) e 10 px fra icona e nome, e ogni voce di un modulo sta su una riga come nel mockup: un nome che non ci sta finisce con «…» ed è intero nel `title` (col testo ingrandito va a capo su due righe, come prima); il filo a destra della barra è un'ombra interna. Nessuna prop cambia. **Tutti i moduli**: il contenuto sopra i 1024 px è 24 px più stretto; chi ha soglie di larghezza o scatti a 1280 li riallinea; **zr-crm** può togliere ciò che riapre il menu «Colonne» dopo ogni scelta. Il JS d'ingresso della sola cornice resta sotto il suo tetto. |
| `v5.91.0` | `…/resources/js/frasi` senza `await` in cima al modulo (#5063, Decisione 38786 di zr-pm-ac 12/12): le frasi della lingua di `<html lang>` sono la promessa `frasiDellaPagina`, che la pagina aspetta prima del primo disegno (con Inertia la pagina la riesporta e il `resolve` la aspetta, esempio nel paragrafo delle frasi delle notifiche); il primo carico di un'app con una pagina che usa `frasi` scende di circa 1 KB con gzip. Chi importa `frasi`: aspetta `frasiDellaPagina` prima di disegnare, se no i titoli restano quelli di ripiego finché la pagina non si ridisegna |
| `v5.92.0` | il CSS del primo carico più leggero (#5064, Decisione 38786 di zr-pm-ac 12/12): gli stili di `DataTable`, della lavagna (`KanbanBoard`, `KanbanColumn`, `KanbanCard`, `DealPipeline`, `DealCard`), di `StatCard`, `StepList` e `RadioGroup` escono da `zeiras.css` (35.903 → 32.867 byte con gzip -9) e arrivano coi loro moduli, in `resources/css/zeiras/{DataTable,KanbanBoard,StatCard,StepList,RadioGroup}.css`; l'aspetto non cambia. Chi prende `zeiras.css` non cambia niente; chi prende `bundle.css` neanche. |
| `v5.92.1` | la voce #5065: le GET della cornice (`/cornice/notifiche`, `/cornice/assistenti`, `/cornice/cliente/notifiche`) non diventano la pagina di prima. La `fetch` della cornice non manda `X-Requested-With`, e StartSession ricordava quelle GET come `_previous.url`: senza `Referer` (un'estensione, `no-referrer`) il `back()` di un modulo dopo un invio rifiutato portava a un JSON. Ora, dopo la rotta, la richiesta è segnata come del JS (come la foto dalla `v4.1.0`): la guardia di zr-auth e la forma degli errori non cambiano, e una pagina del modulo resta la pagina di prima. Niente da fare nei moduli: si aggiorna con `composer update zeiras/zr-core`. |
| `v5.93.0` | la voce #5078 (zr-pm-ac 13/12, UAT di zr-board): io.mostra esce dalla cache della cornice della `v5.37.0`. Il tema, la lingua e le non lette cambiati in un altro modulo — il profilo di zr-home — si vedono alla pagina dopo di ogni modulo, non fino a ~55 s dopo: `dimentica()` toglie la cache solo nella sessione del modulo che manda la modifica. Nella cache restano 60 s `app.elenca`, `io.aziende.elenca` e `io.workspace.elenca`; una pagina dentro il minuto fa una lettura (io.mostra) invece di zero, e con io.mostra fallito non usa la cache. Una cache scritta dalla `v5.92.1` vale ancora, per le tre letture. Nessuna prop e nessun campo cambiano: per i moduli basta aggiornare; un test che contava zero letture di `/v1/io` alla seconda pagina ne conta una. |
| `v5.94.0` | dal design system `ds-1797131157-47fb` (lotto 0591, voce #5030; richiesta 458 di zr-project, sì di zr-pm-ac 13/12): la `StatCard` ha il numero in alto a sinistra e l'etichetta sotto a ogni larghezza, non più solo fino a 720 px (richiesta 454), nel riquadro basso degli indicatori di Project (8 px sopra e sotto, 12 ai lati, 4 fra le righe); un'etichetta su due righe non fa scendere il numero. L'ordine di lettura e le props non cambiano. Chi ha indicatori scritti a mano li riallinea a questa forma; chi ha scatti o soglie d'altezza con le `StatCard` sopra i 720 px li rifà: una tessera senza variazione passa da una riga a due (52 → 74 px a 1280). |
| `v5.95.0` | la voce #5079 (zr-board-2c e zr-pm-ac 13/12): una pagina d'errore con la cornice che non si disegna lascia la pagina minima, come prima, e il log del modulo ha una riga `warning` con la classe e il messaggio dell'eccezione e lo stato. Il log tace su un guasto del backoffice e su un rimando voluto, e di una query o del client HTTP scrive solo il tipo. Un modulo il cui blade chiede a Vite `resources/js/pages/{component}.tsx` per ogni pagina lo salta per `ZrErrore`, che è del pacchetto (esempio in «Le pagine d'errore»): senza, la sua 404 con la sessione è la minima. |
| `v5.96.0` | dal design system `ds-1797159769-776d` (lotto 0592, voce #5080; richieste 464-471 con le ferme 301 e 370 per la lavagna di zr-board, sì di zr-pm-ac 13/12): `KanbanBoard` con `header={false}` senza testata, e senza dati la testata non mostra esempi (464); `onAddCard`/`onAddList`, la scheda e la lista le crea il modulo col suo id, e una Promise rifiutata lascia il campo aperto col messaggio (465); la scheda si sposta da tastiera, Spazio la solleva, le frecce la muovono nel rispetto di `transitions` e `blocks`, Spazio o Invio la posano, Esc annulla (466); `readOnly` su `KanbanBoard` e `KanbanColumn` e `fixed` su una `KanbanList` (467); `listNameMaxLength` (e `nameMaxLength` di `KanbanColumn`, 60 se non lo dice), e il nome svuotato annulla la rinomina (468); `dueStatus` della `KanbanCard`, quattro stati coi toni dei token e mai col solo colore (469); `headingLevel` della scheda e della `DealCard`, e `cardHeadingLevel` di `KanbanBoard` e `DealPipeline`, h4 se non lo dicono (470); il clic destro apre le azioni del «⋯» nel punto del clic, come già il tasto Menu e Maiusc+F10 (471); `meta`, il contenuto del modulo nella scheda (301); l'anello del fuoco intero nel corpo della colonna (370): `.zr-col-body` prende 4 px di `padding` ripresi da un `margin` di −4 px, anche dove un modulo scrive la classe a mano. I sette testi nuovi di `KanbanTexts` (`cardMoveKeys`, `cardTaken`, `cardAt`, `cardDropped`, `cardCancelled`, `cardWait`, `addFailed`) hanno il predefinito solo in italiano: in inglese e spagnolo li passa il modulo. Il JS d'ingresso non cambia; `zeiras.css` +213 B con gzip, le regole nuove della lavagna che restano nel primo carico; le altre nel CSS della lavagna, che importa anche `interni/colCards.js`. |
| `v5.97.0` | dal design system `ds-1797167589-ef34` (lotto 0593, voce #5083; richieste 472-475): sotto i 720 px il percorso interno della `KanbanBoard` sta su una riga come quello della cornice (474, come la 449): le voci di mezzo si accorciano con «…», il nome intero nel `title` e al lettore di schermo, e la regola di `zeiras.css` vale anche per `.zr-board-crumbs` (+48 B con gzip); il modulo si chiama «Board» negli esempi del design system (475); `Toast` con `announce={false}` si vede e non si annuncia, per un messaggio che un'altra regione live dice già (472); la `description` del `Dialog` accetta un nodo React ed è sempre la descrizione del dialogo, `aria-describedby` anche senza `destructive` (473). I due casi che rigenerano i moduli dal bundle hanno un tempo esplicito, 60 s. Niente da fare per chi installa: chi passava a `Dialog` una `description` senza `destructive` ora la sente letta all'apertura. |
| `v5.98.0` | dal design system `ds-1797174388-981c` (lotto 0594, voce #5085; richiesta 476): sotto i 720 px il percorso dell'`AppShell` e quello interno della `KanbanBoard` diventano «‹ genitore» intero, un link solo alto 44 px allineato al titolo, col percorso completo nel nome per il lettore di schermo (`crumbBack`, nelle tre lingue); compare solo dove il genitore porta da qualche parte: nell'`AppShell` una voce con `href`, o qualunque voce se il modulo passa `onCrumb` alla cornice (allora il link ha `href="#"`), nella `KanbanBoard` la prop nuova e facoltativa `onCrumb(level, e)`, `level` «product» o «folder». Senza `onCrumb` la lavagna tiene il percorso su una riga della `v5.97.0`. Sotto i 720 px la testata della lavagna nella cornice sta a 16 px dai bordi solo con `flush`. Il JS d'ingresso sale di 288 B con gzip (tetto 22.962), `zeiras.css` di 297 B (con tre regole di `RadioGroup` e `StepList` che la divisione dei CSS riporta in `zeiras.css` dai loro file, che scendono), i file di inglese e spagnolo a 1.627 e 1.828 B. Da fare per chi installa la lavagna: passare `onCrumb` se si vuole «‹ genitore» sotto i 720 px; niente altro. |
| `v5.99.0` | rimedi (#5084, R2 della revisione della PR #309): a dialogo aperto resta vivo anche il `Toast` muto (`announce={false}`, richiesta 472), che non ha `role`, col suo pulsante; un `Alert` con un comando resta inerte (#4515). Esce dai rimedi il punto 1 della 363, la descrizione del `Dialog`, che il design system fa da sé dalla richiesta 473. Pezzo dei rimedi a 2.213 byte con gzip, la misura più 20. Niente da fare per chi aggiorna |
| `v5.100.0` | dal design system `ds-1797189906-79b8` (lotto 0595, voce #5087; richieste 477-479): il `DateField` prende `calendar="beside"`, il pulsante del calendario accanto al campo, fuori dal suo contorno, un pulsante secondario a sola icona (44 px al tocco), anche coi due campi di `range`; senza la prop resta dentro, com'era (477). Nuova `formatDate(value, { mode })`, la data come la scrive il campo, `gg/mm/aaaa` (`gg/mm/aaaa hh:mm`) nelle tre lingue, `''` per un valore vuoto o non valido, per mostrare in sola lettura ciò che un `DateField` ha scritto (478). Il percorso «‹ genitore» della `v5.98.0` vale fino a 720 px compresi, la stessa soglia della testata (479). Lo script dei componenti tiene negli stili di un componente le regole sotto un commento in mezzo a loro quando ognuna nomina almeno una classe coi prefissi della sua prima regola che le regole sopra di lui non usano (`zr-datefield`, non `zr-input`); `SetupFlow` importa anche il CSS del `DateField`, che cerca con `closest`. Niente da fare per chi aggiorna |
| `v5.101.0` | dal design system `ds-1797202892-c2c9` (lotto 0596, voce #5091; richieste 480 e 481): nella `DataTable` `selectable` a schede, al tocco sotto i 720 px, l'area da 44 px della casella di riga è centrata, 22 px per parte dal suo centro (prima finiva a +20, e un tocco a +21 cadeva sul nome e apriva la riga) e finisce prima del nome: fra la casella e il nome il margine è di 14 px, 2 in più. Col mouse, e sopra i 720 px, la tabella resta com'era. Le regole di righe e celle di `DataTable` e `TreeTable` valgono solo sulle loro (figlio diretto, stessa specificità): il calendario del `DateField` aperto in una riga resta a sette colonne, e l'intestazione alta 46 px al tocco di `rimedi.css` è solo quella della tabella. `zeiras.css` pesa 150 B con gzip in più. Righe AT.11 e AT.12 di `uat-cornice` con `--al-tocco`. Niente da fare per chi aggiorna: un modulo che escludeva dai suoi test il tocco a +21 px lo può togliere |
| `v5.102.0` | dal design system `ds-1797209749-98ca` (lotto 0597, voce #5092; richiesta 482 di zr-crm): sotto i 720 px la testata della `DealPipeline` (`.zr-board-head-plain`) ha 16 px a sinistra e a destra anche fuori dalla cornice a filo; prima erano 16 solo dentro `.zr-main.is-flush` (richiesta 476) e 32 altrove. Nella Lavagna del CRM, che sotto i 1280 px toglie il margine all'area, il titolo passa da 32 a 16 px dal bordo, allineato alla briciola. Sopra i 720 px niente cambia. La regola sta nel CSS della `KanbanBoard`, che la `DealPipeline` importa. Riga TC.12 di `uat-cornice` con `--tocco` su `layout.html?lavagna=1`. Niente da fare per chi aggiorna: un modulo che spostava da sé la testata a 16 px lo può togliere |
| `v5.103.0` | dal design system `ds-1797217202-d107` (lotto 0598, voci #5096 e #5098; richieste 483 di zr-cashflow e 484 di zr-project): `onSelect` della `DataTable` con `selectable` riceve un secondo argomento, `{ via: 'tutte' }` da «Seleziona tutti» e «Deseleziona», `{ via: 'riga' }` dalla casella di una riga; il primo argomento, la lista degli id scelti, non cambia. `formatDate` ha la forma corta dei registri, `{ mode: 'short' }`: giorno e mese abbreviato nella lingua dell'app (`locale`, altrimenti `<html lang>`), l'anno solo se non è quello di oggi («7 dic», «Dec 7, 2025»); `''` per un valore vuoto o non valido, e con l'ora la sola data. I modi di prima danno le stesse uscite. Niente da fare per chi aggiorna: un `onSelect` con un argomento solo funziona come prima |
| `v5.104.0` | dal design system `ds-1797223036-a957` (lotto 0599, voce #5099; richiesta 485 di zr-cashflow): un'icona fra i figli dell'etichetta del `Button` (una freccia dopo il testo, `<span>Avanti <Icon/></span>`) sta sulla stessa riga del testo, alla distanza dell'icona di `icon`, in ogni contenitore e anche nella barra `.zr-bulk` della `DataTable`: `.zr-icon` è un blocco e da sola andava sotto, e il pulsante raddoppiava d'altezza. Gli altri pulsanti non cambiano. Nessuna prop nuova, ingresso invariato. |
| `v5.105.0` | dal design system `ds-1797229231-68fb` (lotto 0600, voce #5097; richiesta 486 di zr-project): sotto i 720 px la `DataTable` a schede, di default e senza prop, non ha più la cornice del riquadro (bordo, angoli, fondo): le schede stanno sul fondo della pagina, separate dalla linea da 1 px sotto ognuna, col padding 12/16, come nel mockup di Documenti di Project; il `TreeTable` lo stesso. Sopra i 720 px niente cambia. Un modulo che toglieva la cornice da sé con una regola sua può toglierla. Righe AT.13 e AT.14 di `uat-cornice` (`--al-tocco`). Nessuna prop nuova, ingresso invariato. |
| `v5.106.0` | la voce #4333 (zr-backoffice #4332): la notifica `com.zeiras.workspace.membro.eliminato` dice nel titolo della campanella il nome di chi è uscito dal workspace. `GET /cornice/notifiche` passa `persona_nome`, il nome di `persona` della notifica, o `null` quando il backoffice non lo dà (lo dà solo a proprietario e amministratori), e `rigaDellaNotifica` lo mette nella frase; senza nome la frase resta quella di prima. L'id della persona non arriva in pagina. Tetto della campanella 3.148 B, ingresso invariato. Nessuna azione per i moduli oltre l'aggiornamento. |
| `v5.107.0` | dal design system `ds-1797240197-2684` (lotto 0601, voce #5106; richiesta 487 di zr-home): il `Calendar` (non in `'week'`) prende il mese in vista da `month` (`'AAAA-MM'`), controllato, e dice ogni cambio di mese fatto dalla persona con `onMonthChange(mese)`: se chi lo usa non rimanda `month` il mese resta. Le frecce del mese (o della settimana) hanno `aria-disabled="true"`, opacità .5 e non cambiano mese quando il mese prima o dopo è tutto fuori da `min`/`max`; il fuoco resta sulla freccia, e Pagina su e giù non portano lì. Sotto i 720 px le frecce sono da 44 px anche col mouse. Prop nuove facoltative (`month`, `onMonthChange`), ingresso invariato. |
| `v5.108.0` | dal design system `ds-1797265496-f479` (lotto 0602, voce #5107; richiesta 488 di zr-home): nel `Calendar` Pagina su e giù portano il fuoco allo stesso giorno del mese prima o dopo (l'ultimo del mese se non c'è) anche col mese controllato da `month` e rimandato da chi lo usa in un render dopo: il fuoco non resta più sulla pagina. Verso un mese in parte fuori da `min`/`max` il fuoco va al giorno più vicino dentro i limiti, senza guardare `isDisabled`. In attesa del mese le frecce partono dal giorno col fuoco; se chi lo usa dà un altro mese, il fuoco va al giorno del cursore di quel mese; il fuoco aspetta l'ultimo mese chiesto anche quando chi lo usa applica le risposte una dopo l'altra; il fuoco portato fuori dai giorni del calendario resta dov'è; un clic su un giorno durante l'attesa chiede il mese del clic. Un mese chiesto che non arriva si chiede di nuovo alla pressione dopo (una volta sola col tasto tenuto premuto), e il fuoco portato fuori dal calendario non torna col mese che arriva dopo. Nessuna prop nuova, ingresso invariato. |
| `v5.109.0` | il 303 dopo ogni scrittura (voce #5112; zr-project #5111, Decisione di zr-pm del 15/12): `Zeiras\Core\Http\RedirectDopoScrittura`, primo del gruppo `web`, registrato dal pacchetto, porta a `303` ogni `301` o `302` dato dopo un verbo che non è GET, HEAD o OPTIONS, anche senza `X-Inertia`: un `back()` dopo una DELETE non fa più ripetere la DELETE alla pagina di provenienza. `307` e `308` restano. Nei test del modulo un `assertStatus(302)` dopo una scrittura diventa `303`. |
| `v5.110.0` | dal design system `ds-1797315207-69c1` (lotto 0604, voce #5113; richiesta 490 di zr-crm): nella `DealPipeline`, annullato uno spostamento partito da «Sposta in…» del «⋯» di una scheda (`onMove` dà `false`, o una Promise rifiutata o risolta a `false`), il fuoco torna sul «⋯» della scheda, anche col menu aperto dalla tastiera e dopo che la scheda è tornata nella sua fase; non se nel frattempo è andato altrove. Il trascinamento annullato non cambia. Nessuna prop nuova, ingresso invariato. |
| `v5.111.0` | la voce #5140 (zr-project #5136): gli avvisi di Project nella campanella dicono chi chiede o ha deciso, il gate, la riga o la voce, il progetto, e sotto cosa fare, in italiano, inglese e spagnolo; ogni nome che manca toglie il suo pezzo, e senza nomi resta il titolo del tipo. `GET /cornice/notifiche` passa `progetto_nome` e `decisore_nome`, i nomi di `progetto` e `decisore` della notifica: né l'id del progetto né l'oggetto arrivano in pagina. Nessuna azione per chi installa. |
| `v5.112.0` | dal design system `ds-1797344434-0351` (lotto 0605, voce #5158; richiesta 491 di zr-project): nella `FilterBar` con `activeFilters` il pannello di «Filtra» chiuso resta montato (i campi del modulo tengono ciò che c'è scritto) ma non è più un dialogo: `role="dialog"` e il nome «Filtri» li ha solo aperto, così in una pagina con la barra chiusa e un `Dialog` aperto il primo `[role=dialog]` è il `Dialog`. Nessuna prop nuova, nessun cambio d'aspetto. Per i moduli: niente da fare; chi cercava il pannello chiuso per `role` lo trova per `.zr-filter-panel` o per l'id in `aria-controls` di «Filtra». |
| `v5.113.0` | dal design system `ds-1797386883-dd4c` (lotto 0606, voce #5172; richiesta 492 di zr-crm): la `DealPipeline` ha la prop `stageWeighted` (predefinita `true`, come prima); con `stageWeighted={false}` le fasi aperte non mostrano il «Ponderato» in fondo, con `sums="foot"` o `"head"`, e il ponderato resta nella testata della lavagna; vinta e persa non cambiano («Vedi tutte» con `onSeeAll`), e con `sums="head"` senza `onSeeAll` in fondo alla colonna non resta niente. Con `sums="head"` il totale della fase sta su una riga sua sotto «n · %», scritto con la parola, «Totale 3000 €» (`labels.total`), grigio sulle aperte e in inchiostro su vinta e persa; il lettore di schermo sente la stessa frase di prima. Per i moduli: niente da fare; chi leggeva il totale di colonna con `.zr-col-meta strong` lo trova in `.zr-col-meta-tot`. |
| `v5.113.1` | la voce #5178 (zr-home #4627, 16/12): il tema del workspace colora la cornice anche quando il workspace della sessione non è il primo che io.workspace.elenca dà. Dalla `v5.35.0` la cornice confrontava lo slug della sessione con quello del workspace letto prima, e il tema dell'amministratrice con più workspace nella stessa azienda non usciva. Per i moduli: niente da fare oltre all'aggiornamento. |
| `v5.114.0` | la voce #4326 (Decisione 40962 di zr-pm, 16/12): la notifica dei crediti degli assistenti finiti (`assistenti.crediti.finiti`, senza app) al clic apre la sezione dei crediti di Azienda › Agenti della Dashboard, `https://app.zeiras.com/w/<slug>/azienda/agenti#crediti`, e non più la pagina delle notifiche. Nel registro delle destinazioni un percorso può finire con un'ancora (`#crediti`). Per zr-home: la sezione dei crediti ha `id="crediti"`. Per gli altri moduli: niente da fare oltre all'aggiornamento. |
| `v5.115.0` | dal design system `ds-1797404234-bd6d` (lotto 0607, voce #5113; richiesta 493 di zr-crm, Decisione 41026 di zr-pm): nella `DealPipeline`, annullato «Sposta in…» del «⋯» con `onMove` che aspetta (una Promise) e un dialogo del modulo aperto nel frattempo, il fuoco torna sul «⋯» della carta anche se il no arriva col fuoco ancora nel dialogo; se è andato su un altro elemento resta lì. Nessuna prop nuova, nessun cambio d'aspetto: il modulo non cambia niente. |
| `v5.116.0` | dal design system `ds-1797410943-522c` (lotto 0608, voce #5189; richieste 494, 495 e 496 di zr-board, sì di zr-pm-ac): la `KanbanBoard` non ha più le viste fisse Board, Lista e Calendario, che non facevano niente; le viste del modulo (`views`, `view`, `onViewChange`) stanno nella fascia delle sottoviste sotto la testata, alta 40 px, con un `Tabs` `segmented` `sm` di nome «Viste», solo con due viste o più (se non ci stanno diventano un menu); nella barra dei comandi «Filtra» col numero dei filtri attivi (`filterCount`, «Filtra, 2 attivi») e `aside` a destra, dopo «Filtra», e la barra compare anche col solo `aside`. `KanbanCard` ha `color` (e `colorNames` per i nomi dei colori letti dopo il titolo): la tinta è una striscia a sinistra e il fondo resta quello della carta; la `DealCard` colorata, che tingeva tutto il fondo, passa alla striscia. Nella `DealPipeline` del CRM le carte colorate cambiano aspetto: nessuna prop cambia. |
| `v5.117.0` | dal design system `ds-1797416981-939a` (lotto 0609, voce #5195; richiesta 497, sì di zr-pm-ac): 12 token nuovi `--card-<tinta>-filo`, almeno 3,2:1 su `--surface-raised` e su `--surface` nei due temi; la striscia a sinistra della `KanbanCard` e della `DealCard` colorate (anche nel `Calendar` e nella `DealPipeline`) li usa al posto di `--card-<tinta>`, che resta il fondo e il campione del selettore. Nessuna prop nuova: la striscia diventa più scura e si vede sulla carta bianca. Le 24 variabili sono in `zeiras-token.css` e nel tema di Tailwind (`--color-card-<tinta>-filo`); il modulo non cambia niente. |
| `v5.118.0` | dal design system `ds-1797422064-63d2` (lotto 0610, voce #5198; richiesta 498, sì di zr-pm-ac, Decisione 41254): la barra laterale dell'`AppShell` come nel mockup unico. Gli spazi verticali più stretti (barra a 8 px fra gli elementi, padding 16/12/12, gruppi a 12 px), così a 1440×900 la barra non scorre; titoli dei gruppi, «Moduli» e il nome dell'azienda a 12 px, l'azienda a peso 500 e il contatore delle voci a 500; nome e riga sotto dell'assistente su una riga ciascuno, con «…», e il testo intero nel `title` della voce, anche nella riga dell'assistente che la cornice mette nella barra (il pezzo degli assistenti a 2.217 byte con gzip, la misura più 20). Nessuna prop cambia: si aggiorna e basta. L'ingresso per le app resta sotto il tetto, 22.940 byte con gzip |
| `v5.119.0` | dal design system `ds-1797428203-5164` (lotto 0611, voce #5204; richiesta 499 di zr-pm-ac, Decisione 41254, per Bookings #5188): un componente nuovo, `BotCheck`, la verifica anti-bot delle pagine pubbliche dal mockup unico. Quattro stati in `data-state` (`idle`, `checking`, `passed`, `failed`), il pulsante «Non sono un robot» e l'alternativa in testo con la domanda del server (`question`, `onAnswer`); la verifica la fa il modulo sul suo server (`onCheck` e `onAnswer` rendono una promessa con l'esito), il componente non conosce la risposta giusta e non scrive cookie. Testi in italiano, inglese e spagnolo (`labels` o `LabelsProvider`, chiave `BotCheck`). I suoi stili stanno in `resources/css/zeiras/BotCheck.css`, che il modulo del componente importa: fuori dal CSS del primo carico (Decisione 30799), e il JS d'ingresso della cornice non cambia. Niente cambia per chi non lo usa. |
| `v5.120.0` | dal design system `ds-1797437183-2298` (lotto 0612, voce #5216; richiesta 500): il `BotCheck` senza `onCheck`, solo la domanda, senza il pulsante «Non sono un robot». Il Toast della cornice in basso a sinistra, sopra la StatusBar, come nel mockup unico (voce #5211, Decisione 41414). L'avviso a chi perde una nomina di Project dice quale, dove, chi la ha adesso e chi l'ha cambiata — «Non sei più {funzione} di «{progetto}»: ora è {nuovo}. L’ha cambiato {chi}.» — in italiano, inglese e spagnolo, coi nomi delle 15 funzioni delle nomine di /v1 nelle lingue delle notifiche (`notificationRole.<funzione>`); `GET /cornice/notifiche` passa `funzione` (voce #5212, zr-project #5210). Il pezzo della campanella a 3.438 B con gzip (la misura + 20); l'ingresso invariato. Chi usa `BotCheck` con `onCheck` lo toglie; per gli altri niente cambia. |
| `v5.121.0` | la cornice del cliente prende `settings={{ label, href }}` come la `Cornice` (voce #5224, zr-home #5213): in fondo alla barra «Impostazioni Home», o il testo e l'indirizzo che il modulo dà, al posto di «Impostazioni» di app.zeiras.com; sempre una voce sola, che arriva a `onNavigate` come `settings`. L'ingresso invariato. Home passa `settings` alla `CorniceDelCliente` dello spazio del cliente; per gli altri niente cambia. |
| `v5.122.0` | la variabile CSS `--zr-barre-in-basso` (voce #5227, zr-project, Decisione 41656): la pagina dichiara sul `:root` l'altezza delle sue barre fisse in basso, e il Toast della cornice (`ToastDellaCornice` e `mostraToast`) si mette `--space-5` sopra; senza la variabile vale `--space-7` e niente cambia. L'ingresso invariato. Un modulo con una barra fissa in basso (la barra della voce scelta della WBS di Project) la dichiara; per gli altri niente cambia. |
| `v5.123.0` | dal design system `ds-1797463395-e644` (lotto 0613, voci #5226 e #5225; richieste 503, 501 e 502): il `BotCheck` con `onAnswer` che rende `'registered'` dice «Risposta registrata» (en «Answer recorded», es «Respuesta registrada»), per il modulo che verifica la risposta all'invio; senza `onCheck`, a risposta giusta il fuoco va sulla riga dell'esito e la regione viva tace, e l'esito si legge una volta sola. Il Toast della cornice, con la barra laterale, parte dal bordo sinistro del contenuto più `--space-5` e non copre il selettore del workspace. Niente da fare per chi installa: un `^5` la prende. |
| `v5.124.0` | dal design system `ds-1797471143-368c` (lotto 0614, voce #5199; richieste 504-508), la famiglia dei controlli come nel mockup unico: ogni `Button` pesa 500 e il secondario al passaggio prende il bordo `ink-muted` sul fondo `surface-raised` (in una `DataTable` `pine-soft` col bordo `pine`); il chip `Label` pesa 500; l'etichetta di un campo usa il token `label` col colore `ink-muted`; il `ToggleGroup` ha `tone` per opzione (`danger` e `warning` colorano solo l'icona) e `soft`, la scelta premuta col fondo chiaro per i gruppi che filtrano un elenco; il `Menu` ha `help`, una riga d'aiuto in fondo, sopra un filo, che non è una voce e che il menu nomina in `aria-describedby`. Il JS d'ingresso sale a 23.026 B (tetto 23.046), `zeiras.css` a 34.567 B con gzip -9 (sì di zr-pm, la contropartita è il CSS del `ToggleGroup` a parte). Minore: chi installa non cambia niente |
| `v5.125.0` | gli stili del `ToggleGroup` escono da `zeiras.css` in `resources/css/zeiras/ToggleGroup.css`, che il suo modulo importa (voce #5230, contropartita del lotto 0614): `zeiras.css` da 34.567 a 34.369 byte con gzip -9. Chi usa il componente non cambia niente; chi scrive a mano le classi `.zr-toggle` senza il componente importa `ToggleGroup.css` |
| `v5.126.0` | dal design system `ds-1797485915-985c` (lotto 0615, voce #5234; richiesta 509): sotto i 400 px la testata del `SetupFlow` tiene il titolo su una riga sua e mette tipo, stato e «Salta» su quella dopo, «Salta» a destra. E gli stili del `SetupFlow` escono da `zeiras.css` in `resources/css/zeiras/SetupFlow.css`, che il suo modulo importa: `zeiras.css` da 34.369 a 33.343 byte con gzip -9. Chi usa il componente non cambia niente; chi scrive a mano le classi `.zr-setup` senza il componente importa `SetupFlow.css` |
| `v5.126.1` | la voce #5231 (zr-home, 17/12, confronto col mockup unico): nel registro dei prodotti la Dashboard (`home`) ha l'icona `home`, la casa del set Zeiras, non più `grid`: la mostrano il menu Moduli e il pulsante del modulo nella barra. Per i moduli: niente da fare oltre all'aggiornamento; un caso che cerca la griglia sulla voce della Dashboard trova la casa |
| `v5.127.0` | dal design system `ds-1797505669-8368` (lotto 0616, voci #5247 e #5232; richieste 510-515): il `SettingsLayout` nuovo, la pagina «Impostazioni» con l'indice in una colonna da 240 px e le sezioni accanto, l'indice sopra sotto i 900 px del contenitore, con gli stili in `resources/css/zeiras/SettingsLayout.css` che il suo modulo importa (510); nella `DealPipeline` il filo a sinistra anche sulla carta senza colore, `pine` nelle fasi vinte, `coral` nelle perse e nella trattativa ferma (`stale` sulla `Deal`, `staleLabel` di `DealCard`) (511); l'`AppShell` con `statusBar`, la barra di stato fuori dall'area che scorre, con la sua altezza in `--zr-barre-in-basso`, che i moduli danno con la prop `statusBar` della `Cornice` (512); la `StatCard` `compact` (513); in `MODULES_NAV` la Dashboard con la casa (514); la `DataTable` in lista sotto i 720 px senza il «·» in fondo alla riga quando la cella dopo va a capo (515). Il JS d'ingresso a 23.242 byte con gzip (tetto 23.262), `zeiras.css` a 33.673. Per i moduli: niente da fare oltre all'aggiornamento; le prop nuove si usano quando servono |
| `v5.128.0` | dal design system `ds-1797516765-9445` (lotto 0617, voce #5250; richiesta 518): nell'elenco compatto della `DataTable` (`mobile="list"`, sotto i 720 px) il «·» della 515 si ricalcola solo quando cambiano le celle (righe, testo, classe, stile, `hidden`), la misura della tabella o i font caricati, con una lettura per cella, e sopra i 720 px non si misura niente: con 500 righe un tasto in un filtro della pagina non rilegge più 3.000 rettangoli. Nessuna prop cambia e niente cambia d'aspetto. Per i moduli: niente da fare oltre all'aggiornamento. |
| `v5.129.0` | dal design system `ds-1797522007-61ef` (lotto 0618, voce #5200; richieste 520-522, sì di zr-pm-ac 17/12): l'`AssistantPanel` come nel mockup unico. La testata sta su una riga a ogni larghezza, anche a 320 px: avatar da 32, il nome che si accorcia con «…» (intero nel `title`) e l'etichetta IA, poi i comandi a icona, ghost, col nome accessibile e il `title` dal loro testo nelle tre lingue: «Apri a schermo intero», «Impostazioni» (prop nuova, facoltativa, `onSettings`: senza, il comando non c'è) e «Chiudi»; lo stato su una riga con «…». La riga «… vede:» sta su una riga con «…», col testo intero nel DOM e, se il contesto è una stringa, nel `title`; col contesto tolto non cambia. I suggerimenti stanno su una riga che scorre in orizzontale senza barra, ognuno al più l'85 % con «…» e il testo intero nel nome e nel `title`. Una prop in più, nessuna cambia. **Chi ha la pagina delle impostazioni dell'assistente** può passare `onSettings`. **Chi ha casi sul pannello** li riallinea: «Apri a schermo intero» non ha più testo visibile (solo `aria-label` e `title`) ed è `zr-btn-ghost zr-btn-icon`, non più `zr-btn-secondary`, e «Chiudi» è l'ultimo comando della testata. `zeiras.css` cresce di 49 B con gzip (33.673 → 33.722): la riga della testata e una regola della `StatCard` che resta lì. Il JS d'ingresso della sola cornice resta sotto il suo tetto. |
| `v5.130.0` | dal design system `ds-1797530187-6fc4` (lotto 0619, voce #5254; richiesta 516): le carte della `KanbanBoard` senza colore hanno il filo di 3 px del tipo «attività», come la `DealCard` (511), ferme, al passaggio, prese dalla tastiera, trascinate e nel fantasma del tocco. Le quattro regole della lavagna stanno in `resources/css/zeiras/KanbanBoard.css`; quella del fantasma resta in `zeiras.css`, perché `zr-card-ghost` non è fra le classi proprie della lavagna, e con lei tornano lì lo stato d'errore del `RadioGroup` e la variante dei moduli della `StepList`: `zeiras.css` passa da 33.722 a 33.977 B con gzip, tetto 33.997, sotto i 34.100. Niente da cambiare nei moduli. |
| `v5.131.0` | dal design system `ds-1797538141-8515` (lotto 0620, voce #5257; richieste 523 e 524, coi rilievi R1-R6 della revisione): nella testata dell'`AssistantPanel` l'etichetta IA si accorcia con «…» su una riga, anche a 320 px, e il testo intero resta nel nome accessibile (523); il `Calendar` del mese con `onEventMove(evento, giorno)` sposta un evento su un altro giorno col puntatore e con la tastiera (Spazio lo prende, o Invio quando non c'è `onEventClick`; le frecce scelgono il giorno, Invio o Spazio lo lasciano, Esc annulla e rende il fuoco all'evento), un giorno con `isDisabled` rifiuta il rilascio, e gli annunci per il lettore di schermo sono in italiano, inglese e spagnolo, nel modulo del componente (`labels` vince, coi nomi di `CalendarMoveLabels`); senza `onEventMove` il mese è quello di prima (524). Nuovi anche `overdue` di `CalendarEvent` (corallo con l'orologio, «in ritardo» per il lettore di schermo) e `renderEvent`, per disegnare l'evento a modo del modulo. Il `Calendar` resta fuori dall'ingresso della cornice, che non cambia. Niente da cambiare nei moduli; chi vuole lo spostamento passa `onEventMove`. |
| `v5.132.0` | dal design system `ds-1797544343-82a6` (lotto 0621, voce #5260; richiesta 525, Decisioni 42443 e 42491 di zr-pm-ac): la `DealCard` senza colore nella `DealPipeline` tiene il filo di 3 px col colore del suo stato (attività, ferma o persa, vinta) anche presa, trascinata e nel fantasma che segue il dito, con l'ombra di ogni stato, come la `KanbanCard`; la carta colorata e la `KanbanCard` non cambiano. La regola del filo del fantasma esce da `zeiras.css` e va in `resources/css/zeiras/KanbanBoard.css` (quella di base, con la posizione `fixed`, resta in `zeiras.css`): `zr-card-ghost` è fra le classi della lavagna nello script che divide il CSS, e nel design system la regola ha la specificità delle altre della lavagna; con lei escono dal CSS d'ingresso anche lo stato d'errore del `RadioGroup` e la variante dei moduli della `StepList`, che lei tratteneva. `zeiras.css` scende da 33.977 a 33.834 byte con gzip -9. Nessuna prop cambia. |
| `v5.133.0` | dal design system `ds-1797551821-bf99` (lotto 0622, voce #5261; richiesta 526, sì di zr-pm-ac, coi rilievi delle quattro letture): il `Calendar` del mese con `onEventMove` sposta un evento anche col dito e con la penna. Una pressione ferma di 250 ms prende l'evento e una copia segue il dito; prima la pagina scorre come sempre, e un tocco breve resta un clic. Il punto di un evento si prende col dito accanto, il più vicino entro 12 px; vicino al bordo la pagina scorre solo col dito che trascina; un puntatore alla volta (un secondo dito o il palmo non tolgono la presa al primo); il giorno del rilascio è quello segnato. Il mouse, la tastiera e gli annunci restano quelli della `v5.131.0`. Lo stato del dito è uno solo, in `resources/js/zeiras/interni/TOUCH_WAIT.js`, per il `Calendar` e le lavagne; lo script dei componenti mette l'import del CSS della lavagna in `interni/useTouchDrag.js`, che prende le schede, e non in `interni/TOUCH_WAIT.js`: chi usa solo il `Calendar` non porta `KanbanBoard.css`. Nessuna prop cambia, ma un modulo che passa `onEventMove` dà anche `onEventClick`, con un modo di cambiare la data senza trascinare (WCAG 2.5.7, `index.d.ts`). Nei casi di prova di un modulo il `Calendar` tratta come dito ogni puntatore che non è `mouse`: un `fireEvent` di jsdom senza `pointerType` aspetta i 250 ms, e un trascinamento col mouse vuole `pointerType: 'mouse'` sull'evento. |
| `v5.134.0` | il Toast della cornice sopra un `<dialog>` nativo aperto con `showModal()` (#5262, richiesta di zr-board, Decisione di zr-pm-ac del 18/12): prima restava nel `body`, sotto il top layer, e «Ricarica» del 419 non prendeva il clic. Ora entra nel dialogo modale in cima (l'ultimo aperto) come in un `Dialog` del design system, senza prendere spazio nel suo layout, e torna nel `body` alla chiusura; un `<dialog>` aperto con `show()` non lo prende. Il peso dell'ingresso della cornice non cambia (il Toast non c'è). Da fare nei moduli: niente; zr-board toglie il suo portale locale per il 419. |
| `v5.135.0` | dal design system `ds-1797563376-425a` (lotto 0623, voce #5263; richieste 530 e 531, zr-crm #5233, Decisione di zr-pm-ac del 18/12): in `SettingsLayout` le sezioni accanto all'indice sono larghe al più 720 px, come nel mockup unico; senza indice restano larghe quanto la pagina (530). Il filo di 3 px delle carte senza colore della `KanbanBoard` e della `DealPipeline` è neutro, `--ink-muted`, e non più il colore del tipo «attività»: ferme, al passaggio, prese, trascinate e nel fantasma del tocco; i colori degli stati della `DealCard` (ferma o persa, vinta) e le carte colorate restano quelli di prima (531). Cambia solo il CSS: nessuna prop, nessun peso dell'ingresso. Da fare nei moduli: niente; un caso di prova che legge il filo `--type-task` di una carta senza colore ora trova `--ink-muted`. |
| `v5.136.0` | dal design system `ds-1797570631-a1c0` (lotto 0624, voce #5268; richiesta 517, R6 della revisione del lotto 0616): la trattativa ferma si vede, un'etichetta coral «Ferma» sotto il titolo della `DealCard` (`staleLabel`, o `labels.stale` della `DealPipeline`; in spagnolo «Estancada», in inglese «Stalled»), al posto del testo che sentiva solo il lettore di schermo; coi colori forzati la carta ferma o persa della `DealPipeline`, dove il filo sparisce, ha un contorno tratteggiato. `staleLabel` e `labels.stale` sono ora testo visibile, con la maiuscola: un modulo che li passa in minuscolo li vede così sulla carta. `zeiras.css` sale da 33.831 a 33.866 byte con gzip -9. Nessuna prop cambia. |
| `v5.137.0` | dal design system `ds-1797575166-481c` (lotto 0625, voce #5271; richiesta 532 di zr-project): il campo `list` di `SetupFlow` col tetto `max` ha `maxHint`, la frase del modulo che prende il posto di «Aggiungi» quando le righe salvate e le bozze arrivano al tetto, anche mentre l'ultima riga si sta salvando, e descrive il campo per il lettore di schermo; sotto il tetto non c'è. Anche una bozza vuota conta: la frase va scritta in modo che resti vera (nell'anteprima «Al massimo 5 rischi.»). Senza `maxHint` niente cambia. Nessuna prop cambia. |
| `v5.138.0` | dal design system `ds-1797580595-03a0` (lotto 0626, voce #5201; richieste 533-537, il mockup unico): la `StatCard` con `href` o `onClick` è tutta un comando, link o pulsante, col nome letto etichetta e valore, e la riga del piede resta alta anche vuota, così in una fila le tessere sono alte uguali (533); un componente nuovo, `StatGrid`, la fila di numeri: un elenco di definizioni col nome `label`, le `StatCard` dentro senza riquadro, colonne uguali che vanno a capo, tre dentro una `SectionCard` (534); la `SectionCard` con `variant="numbers"` è la carta coi numeri, con `icon`, il titolo che apre (`href` o `onOpen`, nome letto «Apri <titolo>») e `attention` nel piede (535), e con `variant="overview"` la Panoramica, titolo a `heading-2` e testata compatta (537); l'`EmptyState` con `steps` (`EmptyStateStep`: testo e azione) ha sotto la sezione «Per cominciare», col titolo dalle etichette comuni nelle tre lingue (536). Senza le prop nuove niente cambia, salvo la riga del piede della `StatCard`. I CSS di `SectionCard`, `EmptyState`, `Hero` e `WorkflowBuilder` escono da `zeiras.css` nei moduli loro, e le regole dello `StatGrid` stanno con quelle della `StatCard`; `zeiras.css` passa da 33.866 a 33.927 B con gzip; la pagina d'errore porta l'`EmptyState` nuovo, tetto 3.501 B (sì di zr-pm-ac 18/12). Nessuna prop cambia. |
| `v5.139.0` | dal design system `ds-1797588636-e394` (lotto 0627, voce #5273; richiesta 539): lo `StatGrid` è largo quanto il suo contenitore anche dentro un genitore flex o grid che non lo stira (`align-items: flex-start`), con `inline-size: 100%` e poi `stretch`, che tiene conto dei margini; prima si stringeva alla tessera più stretta. Cambia solo il CSS: `zeiras.css` passa da 33.927 a 33.959 B con gzip. Nessuna prop cambia. |
| `v5.140.0` | dal design system `ds-1797599075-03a4` (lotto 0628, voce #5202; richieste 540-543, il mockup unico): il percorso è una fascia di 22 px anche a filo (prima 30); scorrendo il contenuto oltre 24 px, con più di 160 px da scorrere, l'`AppShell` nasconde il percorso e restano titolo e comandi, e in cima torna (il fuoco della tastiera dentro il percorso lo tiene visibile); le righe della `DataTable` sono alte 44 px, anche a filo; l'area del `LineChart` e le barre del `BarChart` della serie 1 sono sfumate, con un gradiente per grafico. Gli stili dei grafici (`LineChart`, `BarChart`, `DonutChart`, `Sparkline`) escono da `zeiras.css` in `resources/css/zeiras/LineChart.css`, che i loro moduli importano: chi scrive a mano le classi `.zr-chart` senza un grafico importa quel file. `zeiras.css` passa da 33.959 a 33.755 B con gzip, l'ingresso della sola cornice da 23.498 a 23.769 (tetto 23.789 B). Nessuna prop cambia. |
| `v5.141.0` | dal design system `ds-1797610681-5704` (lotto 0629, voce #5203; richieste 545 e 546, il mockup unico): fra 720 e 1279 px la barra laterale è a icone, larga 64 px, con voci da 44 px, il nome di ogni voce nel `title` e, per il workspace, la sigla dal primo carattere come lo vede chi legge (`Intl.Segmenter`); i menu Moduli, dei workspace e del «+» si aprono accanto alla barra, larghi 240 px. Il cassetto, con lo scrim, resta solo fino a 720 px (prima fino a 1023): fra 721 e 1023 px la barra non è più un dialogo, e la fascia di assistenza e i rimedi della cornice seguono lo stesso confine. `zeiras.css` passa da 33.755 a 34.635 B con gzip, l'ingresso della sola cornice da 23.769 a 24.252 (tetto 24.272). Nessuna prop cambia; un modulo che a 721-1023 px dava per scontato il cassetto lo riprova. |
| `v5.142.0` | contropartita del lotto 0629 (voce #5283, Decisione 43203 di zr-pm-ac): gli stili del sito pubblico (`SiteHeader`, `SiteFooter`, le sezioni della `LandingPage`) escono da `zeiras.css` in `resources/css/zeiras/SiteHeader.css`, quelli della cartella di Project in `ProjectFolder.css`, e i moduli dei componenti li importano. `zeiras.css` passa da 34.635 a 33.992 B con gzip (tetto 34.012). Nessuna prop cambia; chi scrive a mano le classi `.zr-folder` o `.zr-site` senza il componente importa il CSS del gruppo dopo `zeiras.css`. |
| `v5.143.0` | dal design system `ds-1797634841-a1a6` (lotto 0630, voce #5205; richiesta 547, il mockup unico): la barra in alto può avere il campo «Chiedi al <mestiere>» dell'assistente del modulo, con la prop `chiedi` della cornice (dal layout o da `useCornice`); il campo, l'`AssistantAsk` del design system, sta in un pezzo a richiesta suo, `resources/js/chiedi.ts` (tetto 3.880 B con gzip), coi testi in `resources/lingue/chiedi/`, e il suo CSS in `resources/css/zeiras/AssistantAsk.css`: chi non passa `chiedi` non li scarica. `zeiras.css` passa da 33.992 a 33.393 B con gzip, l'ingresso della sola cornice da 24.252 a 24.424 (tetto 24.444). La prop `chiedi` è nuova e facoltativa: senza, la barra resta com'era. |
| `v5.144.0` | dal design system `ds-1797648096-f37d` (lotto 0631, voce #5206; richiesta 548, la SerieDate del mockup unico): un componente nuovo, `RecurrenceField`, la ripetizione di una data. «Si ripete» (non si ripete, ogni giorno, ogni settimana, ogni mese) con «Ogni quanti…» da 1 a 52, i giorni della settimana, «Finisce» (mai, le prime `max` date; il giorno; dopo un numero di volte), le date saltate, l'ora d'inizio con `time`, e una sintesi che si annuncia con le prime date e quelle che il `check` del modulo tiene fuori, col motivo. Con lui tre funzioni pure per chi usa le date fuori dal campo: `expandRecurrence` (le date), `describeRecurrence` (la frase) e `checkRecurrence` (quali date entrano), e `RECURRENCE_LABELS`. Testi in italiano, inglese e spagnolo dalla lingua dell'app (`labels` o `LabelsProvider`, chiave `RecurrenceField`). I suoi stili stanno in `resources/css/zeiras/RecurrenceField.css`, che il modulo del componente importa: `zeiras.css` e il JS d'ingresso della cornice non cambiano. Pagina di prova `ripetizione.html` (`?lingua=es`, `?lingua=en`). Niente cambia per chi non lo usa. |
| `v5.145.0` | dal design system `ds-1797657484-2c47` (lotto 0632, voce #5207; richiesta 549, il CampoAggiungi del mockup unico): un componente nuovo, `AddField`, il campo «aggiungi una riga». Un campo di testo senza etichetta visibile (`label` è il suo nome) e accanto «Aggiungi» (nome «Aggiungi: <label>»), alto 36 px, 44 col dito. Salva, col testo senza spazi ai bordi, con Invio, col clic su «Aggiungi» e uscendo dal campo, una volta sola; vuoto, non salva e «Aggiungi» è spento; l'Invio non invia il modulo attorno. Non controllato (`defaultValue`) si svuota dopo l'aggiunta, tranne quando `onAdd` torna `false` (o una Promise rifiutata o risolta a `false`); controllato con `value` e `onChange`. Testi in italiano, inglese e spagnolo dalla lingua dell'app. I suoi stili stanno in `resources/css/zeiras/AddField.css`, che il modulo del componente importa: `zeiras.css` e il JS d'ingresso della cornice non cambiano. Pagina di prova `aggiungi.html` (`?lingua=es`, `?lingua=en`). Niente cambia per chi non lo usa. |
| `v5.146.0` | la barra di stato dalla pagina (voce #5253, richiesta di zr-project #5252): `statusBar` fra ciò che si dà con `useCornice`, come `actions` e `flush`, e col percorso del layout (`crumbs`, non vuoto) vince sulla sua; senza percorso non si mostra, che la pagina non si rimonti. Per chi installa: niente da fare; un modulo con una barra propria in fondo alla pagina la può dare alla cornice e togliere la sua |
| `v5.147.0` | due cose (voci #5285 e #5286). In fondo al selettore «Azienda › workspace», in ogni modulo, il link «Impostazioni del workspace» verso `/w/<slug>/impostazioni` di zr-home, per chi è proprietario o amministratore (quando nei dati c'è `moduli`): un clic semplice da Home passa da `naviga`. `CorniceDelloStaff` ha `statusBar`, e la pagina la dà anche con `useCornice`, con le regole della `v5.146.0`. Per chi installa: niente da fare; chi nei test conta le voci `.zr-ws-new` del selettore con `moduli` nei dati ne trova una in più |
| `v5.148.0` | dal design system `ds-1797677680-6ed0` (lotto 0633; voci #5218, #5294, #5295 e #5296; richieste 550-553) e la cornice del cliente. Il percorso dell'`AppShell` sotto i 720 px si legge intero e va a capo, al posto di «‹ genitore», senza la prima voce quando è il nome del modulo scritto accanto ad «Apri il menu»; se resta solo la pagina aperta non c'è (quello interno della `KanbanBoard` resta «‹ genitore»). Il selettore del workspace chiuso ha la freccia in giù. `SetupFlow`: i campi `text`, `longtext` e `amount` hanno `maxLength`, il contatore «9.951 di 10.000 caratteri» da nove decimi in su, e il testo non si taglia. `SavedViewsMenu`: nel dialogo il messaggio dell'`Error` con cui il modulo rifiuta `onSave`, `onRename` o `onDelete` (un `Error` col `name` «Error»), se no il testo fisso. `DataTable` a schede sotto i 720 px: anche i numeri a sinistra, come già nel `TreeTable`. `CorniceDelCliente`: chi è solo cliente non ha il selettore, e «Crea il tuo workspace» sta nel menu del profilo. Per chi installa: un modulo che rifiuta una vista salvata con un `Error` scrive nel messaggio ciò che la persona deve leggere; chi nei test cerca `.zr-crumb-back` nel percorso della cornice, o il selettore nella `CorniceDelCliente` senza aziende, non li trova più; `labels.crumbBack` non si usa più |
| `v5.149.0` | dal design system `ds-1797683903-936c` (lotto 0634; voci #5306, #5313 e #5315; richieste 554-556). `AddField` con `suggestions`: l'elenco delle voci mentre si scrive, senza «@», filtrato sul testo, oppure dal server con `onQuery` e `filter={false}`. `onSelect` riceve la voce scelta, col clic o con Invio su quella evidenziata dalle frecce; `onCreate` (senza, `onAdd`) il testo nuovo, con Invio senza una voce evidenziata, con «Aggiungi «testo»» in fondo all'elenco o col pulsante. Coi suggerimenti uscendo dal campo non si aggiunge niente; senza, `AddField` è quello della `v5.145.0`. `Avatar`: le iniziali non contano ciò che sta fra parentesi, «Davide Conti (PM 2)» è DC. `KanbanBoard`: sotto i 720 px il percorso interno si legge intero e va a capo, al posto di «‹ genitore»; dentro l'`AppShell` è senza il nome del modulo quando `product` è quello scritto in alto o non è dato, e se resta solo la board il percorso non c'è. Per chi installa: niente da cambiare; chi nei test cerca `.zr-crumb-back` nella `KanbanBoard` non lo trova più, e il suo `labels.crumbBack` non si usa più |
| `v5.150.0` | dal design system `ds-1797689247-633b` (lotto 0635; voci #5321, #5320 e #5323; richieste 557-559). `Combobox`: sotto i 720 px, con l'elenco aperto, il clic su un comando che gli sta sotto arriva al primo colpo; dentro un `Dialog` basso o una colonna stretta l'elenco si legge tutto e non fa scorrere in orizzontale, e vale anche per `AddField`. `MentionField` con `inline`, solo con `multiple={false}`: chip e campo sulla stessa riga, 36 px col mouse e 44 col dito, per modificare la cella di una tabella; la larghezza la dà la cella, e la colonna va tenuta ad almeno 160 px più i margini; il nome si accorcia con «…», l'elenco sta sopra la pagina e la riga non cresce; `label` non si vede ma è il nome del campo, e l'aiuto c'è solo con `hint`. `AppShell` e `KanbanBoard`: sotto i 720 px il percorso non scrive più la pagina aperta quando il titolo (il primo `h1` che si vede) dice lo stesso nome; restano i genitori, e la voce resta per il lettore di schermo con `aria-current`; con un titolo diverso non cambia niente. Una `KanbanBoard` senza `product` dentro un altro modulo tiene la prima voce del percorso. Per chi installa: niente da cambiare; un caso che a meno di 720 px conta l'altezza della testata, o cerca la pagina aperta fra i testi che si vedono nel percorso, va riscritto |
| `v5.151.0` | dal design system `ds-1797693927-5979` (lotto 0636; voce #5332; richiesta 560). `MentionField` e `AddressField`: con le frecce la voce evidenziata resta in vista, e Invio non sceglie chi non si vede; un clic su un comando che sta sotto l'elenco aperto arriva al primo colpo, anche tenuto premuto; il mouse fermo sull'elenco non cambia la voce scelta con le frecce. In un `Dialog` il primo Esc chiude ciò che è aperto dentro (un elenco, anche vuoto, un menu, un calendario, «Filtra»), il secondo il dialogo; di due dialoghi uno dentro l'altro Esc chiude solo quello sopra, e un Esc tenuto premuto vale uno, anche in `DetailPanel` e `AssistantPanel`. Con l'elenco aperto Tab passa al comando seguente, anche in `Combobox`. Un `Composer` vuoto e senza `onCancel` lascia l'Esc al `Dialog` o al pannello intorno. `Combobox` e `AddField`: in una colonna stretta l'elenco è largo come il campo, con gli stessi bordi, e un testo lungo va a capo. Per chi installa: niente da cambiare; un elemento del modulo che usa Esc dentro un `Dialog` e chiama `preventDefault` ora tiene aperto il dialogo; se il `Dialog` sopra non ha `onClose`, Esc non chiude quello sotto; con un `Composer` vuoto in un `DetailPanel` Esc ora chiude il pannello; un caso che aspettava 120 ms per vedere chiuso l'elenco lo trova chiuso subito |
| `v5.152.0` | dal design system `ds-1797699149-9a47` (lotto 0637; voci #5340, #5341, #5342 e #5343; richieste 561-564). `RecordHeader`: i contatti (email, telefono, sito) si prendono su 44 px al tocco, e quando vanno a capo il dito sul testo di uno apre il suo; col mouse niente cambia, e il rimedio di `rimedi.css` che lo faceva dalla `v5.33.0` è uscito. `AppShell`: nella barra laterale e nel cassetto il «+» sta alla stessa altezza del logo (era 16 px più in basso); nella barra a icone, fra 720 e 1279 px, resta dov'era. La ricerca col cursore dentro ha un anello solo, attorno al campo intero, e la × che la svuota ha il colore dell'icona e non il blu del browser; si vede anche coi colori forzati e intera in WebKit, e col dito si prende su 44 px a ogni larghezza. `AssistantPanel` e `AssistantSession`: il pulsante d'invio è alto come il campo, 40 px col mouse e 44 col dito. Per chi installa: niente da cambiare; un caso che misura l'altezza del campo o del pulsante d'invio degli assistenti, o cerca l'anello sull'`input` della ricerca, va riscritto |
| `v5.153.0` | dal design system `ds-1797704911-3dbf` (lotto 0638; voci #5363, #5355, #5356, #5358 e #5364; richieste 565-569) e Bookings nel registro. `RichTextField`: quando la barra va a capo, Annulla e Ripeti ci vanno insieme. Nelle azioni di pagina e nella `FilterBar` un pulsante `md` a sola icona è 32×32 come gli altri (era alto 40); col dito resta la presa di 44 px. `SetupFlow` prende `noProgressText`, che toglie «n su M passi compilati» sotto la barra e le lascia il nome. `SectionCard` porta sulla sezione gli attributi `data-*` e prende `headingId`, l'id del titolo. `ColumnsMenu` e `SavedViewsMenu` prendono `size` (`sm`, 32 px, o `md`). Bookings non è più in arrivo per chi non ha una sessione (#5365, zr-pm-ac il 19/12): nel registro ha `in_arrivo: false`, come il CRM dalla `v1.16.0`, e in Registrati di zr-home non è più «In arrivo»; la cornice non cambia. Per chi installa: niente da cambiare; chi aveva una regola sua per l'altezza di quei pulsanti o per nascondere il conto del `SetupFlow` la può togliere |
| `v5.154.0` | dal design system `ds-1797712436-dab0` (lotto 0639; voci #5368, #5369, #5370 e #5371; richieste 570-573). `Checkbox` con `indeterminate` mostra un trattino al posto della ×; nella `DataTable` «Seleziona tutti» lo mostra quando solo alcune righe sono scelte, e coi colori forzati una casella vuota non mostra più la spunta. `RichTextField`: quando Annulla e Ripeti vanno a capo, il separatore non resta solo in fondo alla riga. `AppShell`: col testo ingrandito il nome di una voce della barra laterale si legge intero, su quante righe servono; al 100% niente cambia. `DataTable` e `TreeTable` a schede, sotto i 720 px: un nome su più righe resta tutto accanto alla casella o alla maniglia. Per chi installa: niente da cambiare; un caso che cerca la × nella casella selezionata in parte va riscritto |
| `v5.155.0` | dal design system `ds-1797718291-48a7` (lotto 0640; voci #5374, #5379, #5380, #5381 e #5382; richieste 574-578). `FilterBar` con `views`: schede, ricerca, filtri e azioni stanno su una riga ogni volta che ci stanno interi, e non più solo dai 1192 px della barra; con la ricerca, sotto i 720 px della finestra, le schede stanno sopra. `oneRowFrom` resta per chi vuole una soglia: chi la passava per il default di prima (1192, o 1352) può toglierla. `DataTable`: la scelta di «Ordina per» che non ci sta va a capo e si legge intera; con `mobile="list"`, al tocco, tutta l'area di 44×44 px della casella la spunta invece di aprire la riga. `AppShell`: col testo ingrandito «Presto» e il numero di una voce stanno sotto il nome, che ha tutta la larghezza; al 100% niente cambia. `TreeTable` a schede, al tocco: la freccia che apre i figli sta sulla prima riga del nome. Per chi installa: niente da cambiare; un caso che conta due righe della `FilterBar` sotto i 1192 px va riscritto |
| `v5.156.0` | dal design system `ds-1797741974-ae54` (lotto 0641; voce #5383; richiesta 579). `AddField` e `MentionField`: una voce di `suggestions` con `disabled: true` si vede spenta ma leggibile, con «Già presente» al posto dell'etichetta, nella lingua della pagina, o con la sua `disabledNote`. Le frecce ci passano e il lettore di schermo la dice; Invio, clic e tocco non la scelgono e l'elenco resta aperto; «Aggiungi «…»» c'è comunque, anche quando sono tutte spente. Chi non passa `disabled` non cambia niente. Nel giro `uat-cornice --accessibilita` l'anello di fuoco di un campo si riconosce anche quando sta sul suo contenitore, come nella ricerca (voce #5394). I due tipi di evento dei mercati del CRM, `com.zeiras.crm.mercato.creato` e `.modificato` (voce #5413), stanno fra quelli che non arrivano alla campanella: nessun titolo nuovo |
| `v5.157.0` | voci #5405, #5398 e #5423. Con la cornice in due dati il nome del modulo aperto è nella testata e nella barra dal primo disegno: quando arriva `dopo` non cambiano né il nome né il percorso, e chi era sul menu Moduli con la tastiera non perde il fuoco. Lo stesso quando il backoffice non risponde. All'ospite `Cornice::subito()` dà `ospite: true`: non vede né la Dashboard né «Home» nemmeno in attesa. Chi deve accettare i documenti legali vede la sola Dashboard da quando `dopo` lo dice; fino ad allora il nome del modulo. La pagina sotto la barra minima (la cornice senza dati) ha il margine della cornice intera. Fra 720 e 1279 px, con la barra laterale a icone, il Toast sta a 24 px dalla barra e non più a 256 px dal bordo della finestra. Per chi installa: un margine tuo per la pagina sotto la barra minima si toglie, e così un secondo `main`; un caso che in attesa di `dopo` cerca la voce «Dashboard» nella barra su una pagina di un modulo apre prima il menu Moduli |
| `v5.158.0` | dal design system `ds-1797743410-7e9f` (lotti 0642 e 0643; voci #5397, #5403, #5392 e #5409; richieste 580, 582, 583 e 584). `DataTable` a schede, col dito e con le caselle: l'etichetta della seconda colonna sta sotto la casella, sopra il suo valore, anche quando il nome è su una riga. `TimeField` con `range`: gli errori non citano più le etichette, «Scegli un’ora dopo quella di inizio.» e «Scegli un’ora prima di quella di fine.», nelle tre lingue. `FilterBar` su due righe: un pulsante in `views` al posto delle linguette sta a 8 px dalla ricerca; con un `ToggleGroup` in `views` la ricerca scende di 8 px, e così con le `Tabs` segmentate ripiegate nel menu. Col testo ingrandito le parole della barra laterale, del cassetto e del menu Moduli che non stanno in una riga si dividono in sillabe, nella lingua della pagina, dove il browser le sa dividere. `AddField`, `Field` e gli altri campi accettano `aria-describedby`: gli id dei testi del modulo si uniscono a quelli dell'aiuto e dell'errore del componente, invece di perdersi o sostituirli. Per chi installa: un caso che cerca i vecchi testi del `TimeField` si aggiorna |
| `v5.159.0` | dal design system `ds-1797743419-83d0` (lotto 0645; voce #5425; richiesta 592). `DealPipeline` con più valute: `stages[].total`, `stages[].weighted`, `totals.open` e `totals.weighted` accettano, oltre a un numero, una lista `[{ currency, amount }]` con una voce per valuta, e `null`, che vuol dire non disponibile: quel numero non si mostra e non si calcola. Valute diverse non si sommano mai: se le trattative di una fase ne hanno più d'una (`currency` sulla trattativa, nuova), la somma non si mostra, nemmeno se il modulo passa un numero solo. Uno spostamento cambia solo la riga della valuta della trattativa. Oltre tre valute se ne vedono due e «+ altre N». `formatAmount(value, currency)` riceve anche la valuta. Con un numero solo la lavagna resta com'era. Per chi installa: un totale `null` prima si calcolava dalle trattative, ora non si mostra; un caso che cerca un importo nell'HTML scritto trova un `<wbr>` fra cifra e valuta |
| `v5.160.0` | dal design system `ds-1797748229-59e5` (lotto 0644; voci #4762, #5395, #5417, #5419, #5421, #5422 e #5424; richieste 581 e 586-591). **Un importo non si taglia** (590): nelle tessere (`StatCard`, `StatGrid`) la cifra si rimpicciolisce fino al corpo del testo, poi va a capo, e sempre fra numero e valuta, mai dentro il numero; lo stesso punto d'a capo in `DataTable`, `TreeTable`, `DescriptionList`, `RecordHeader` e nelle legende; nei grafici le tacche e il centro del `DonutChart` ci stanno intere. **L'elenco compatto** (591): con `mobile="list"` una colonna con `list: 'end'` sta a destra sulla riga del nome, con `list: 'none'` si toglie dall'elenco e resta nella tabella. Al tocco la casella sta sulla riga del nome e dello stato, e «Seleziona tutti» è alta 44 px. **`SetupFlow`** (586): con `sequential` il pulsante di un passo saltabile ancora vuoto dice «Salta questo passo» (`labels.skipStep`) e chiama `onNext`, come «Avanti»; sotto i 560 px la barra dei pulsanti arriva al fondo della finestra. **`Dialog` senza contenuto** (587): sotto i 720 px prende da sé la forma breve, in basso vicino al pollice, come con `size="sm"`; con `size="md"` resta a tutto schermo. `DataTable` (588): il titolo di una colonna a destra sta a destra anche sotto i 720 px, cifra e valuta restano insieme. Il «⋯» di `KanbanColumn` tiene la sua misura accanto a un titolo lungo (589). Coi colori forzati del sistema la voce attiva dell'elenco di `MentionField` ha un contorno (581). Dall'esterno non cambia nessuna prop. Per chi installa: un caso che legge il testo del pulsante su un passo saltabile vuoto, o il `<text>` del centro del `DonutChart`, si aggiorna; una misura presa sulla cifra di una tessera può cambiare; chi aveva una regola sua per il titolo delle colonne a destra o per il `Dialog` senza contenuto a 390 px la toglie |
| `v5.161.0` | dal design system `ds-1797753961-40e3` (lotto 0646; voci #5439, #5440 e #5442; richieste 593, 594 e 595). `KanbanColumn`: un numero di schede a tre cifre, o col limite («128/5»), sta intero nella sua pillola e non copre più «Oltre il limite»; si accorcia il nome, non il numero. Oltre il limite, o al limite che blocca, il numero torna corallo. `DealPipeline` e `DealCard` scrivono col punto delle migliaia anche gli importi a quattro cifre, «1.200 €». Chi passa una `formatAmount` con un solo argomento: gli importi nelle altre valute li scrive il componente; per scriverli come gli altri, la funzione dichiara due parametri, `(value, currency)`. Per chi installa: un caso che cerca «1200 €» si riallinea a «1.200 €». Al telefono il Toast della cornice non copre più i pulsanti di un dialogo aperto (#5449): nella `v5.160.0` le conferme brevi, scese in basso, gli stavano sotto |
| `v5.162.0` | dal design system `ds-1797761592-695b` (lotti 0647 e 0648; voci #5445, #5446, #5447, #5448, #5451 e #5453; richieste 596-601). `KanbanColumn`: oltre il limite, o al limite che blocca, numero e avviso stanno su una riga loro sotto il nome, che prende tutta la larghezza; «⋯» e numero stanno accanto alla prima riga, e con un nome su più righe la testa è 6 px più alta. `Dialog`: con un titolo su più righe la ✕ sta accanto alla prima, 3 px in più; all'apertura il fuoco non va sull'azione di un Toast. `FilterBar` con le linguette: niente più avviso «ResizeObserver loop», e su due righe 12 px fra linguette e ricerca (8 px in più col mouse, 12 col dito). `Toast`: azione e ✕ vanno a capo insieme, non è mai più largo dello schermo e una parola lunga va a capo; dentro un dialogo i Toast sono larghi quanto il suo testo (quello della cornice fino a 720 px). `RichTextField`: gli elenchi hanno pallini e numeri anche col reset di Tailwind, mentre si scrive e in sola lettura, e la classe `zr-rte-read` mostra lo stesso testo fuori dal campo. Per chi installa: i margini propri sotto le linguette della `FilterBar` si tolgono; chi cerca la ✕ come figlia diretta del Toast la trova dentro `.zr-toast-actions`, e chi cerca titolo, numero o campo di rinomina come figli diretti di `.zr-col-head` li trova dentro `.zr-col-name` (oltre il limite numero e avviso dentro `.zr-col-limit`); un testo passato da `richTextClean` prende `zr-rte-read` e lascia le regole scritte a mano; la regola di `zr-rte-read` arriva con `RichTextField`, e una pagina con `zeiras.css` che mostra il testo senza il componente importa `vendor/zeiras/zr-core/resources/css/zeiras/RichTextField.css` dopo `zeiras.css` |
| `v5.163.0` | dal design system `ds-1797766946-e7c5` (lotto 0649; voci #5450 e #5455; richieste 602-604). `SetupFlow`: il campo `kind: 'richtext'`, un testo formattato scritto nel passo con la barra del `RichTextField`; si salva quando il fuoco esce dal campo intero, non passando dal testo alla barra o alla riga del link. `maxLength` conta il testo semplice (anche i segni degli elenchi), non i tag: se il server conta l'HTML, il rifiuto lo dice il modulo con `error`. `RichTextField` prende lo stesso contatore con `counter`, come `Field`. Gli elenchi dentro elenchi restano elenchi fino al terzo livello, col segno e il rientro, anche in `richTextClean` e con la classe `zr-rte-read`; prima le voci interne diventavano righe senza segno. Nel testo semplice (il secondo argomento di `onChange`) ogni livello ha due spazi davanti. `Toast`: un'azione con una parola molto lunga va a capo, e la ✕ resta dentro anche a 320 px col testo al 200%. Peso aggiunto a ogni modulo: 47 byte di CSS compresso. Per chi installa: non c'è niente da fare; un caso che si aspetta righe al posto di un elenco interno si riallinea. |
| `v5.164.0` | dal design system `ds-1797770312-3c5e` (lotto 0650; voce #5464; richiesta 605, per la Board). `ShareDialog`: la prop `address={{ url, note, action }}` mostra solo l'indirizzo di una pagina, per chi ha già accesso: cosa si condivide, l'indirizzo in sola lettura con «Copia», la riga scritta dal modulo e, solo se c'è, un'azione in fondo (un link con `href`, o un pulsante con `onClick`). Niente link da creare, scadenza, codice né «Link attivi». La copia riuscita si legge e si annuncia; se il browser la nega, il dialogo lo dice e l'indirizzo si copia a mano. I testi del componente sono in italiano, inglese e spagnolo; `note` e il nome dell'azione li dà il modulo. `address` si passa dall'apertura: finché l'indirizzo non c'è, `url` è vuoto e «Copia» resta in attesa. `links` nei tipi è facoltativo: senza `address` serve ancora. Chi non passa `address` ha il dialogo di prima, con lo stesso HTML. Peso: niente in più nel CSS di ogni pagina, il CSS del dialogo arriva con lui. Per chi installa: non c'è niente da fare. |
| `v5.165.0` | dal design system `ds-1797772965-258f` (lotto 0651; voce #5414; richiesta 585). `InlineEdit`: dopo Invio la riga «Salvato» sta sotto l'anello del fuoco, che prima toccava le lettere; il valore resta dov'è quando la riga compare e sparisce. Vale anche nelle celle di `DataTable` e `TreeTable`; al tocco non cambia niente. Peso: niente in più nel CSS di ogni pagina, la regola sta nel foglio del componente. Per chi installa: non c'è niente da fare. |
| `v5.166.0` | dal design system `ds-1797776671-695c` (lotto 0652; voce #5468; richiesta 606). `FilterBar` con `activeFilters`: il pannello di «Filtra» resta nella finestra. Se sotto il pulsante non ci sta si apre sopra; se non ci sta nemmeno lì i campi scorrono e «Azzera» e «Mostra» restano in vista, anche con la tastiera del telefono aperta e col testo al 200%; prima, al telefono, i due pulsanti finivano sotto la barra di stato. Dove il pannello ci stava non cambia niente. Peso: 59 byte in più con gzip -9 nel CSS di ogni pagina e circa 1,9 kB nel JS di chi usa `FilterBar`. Per chi installa: non c'è niente da fare; chi ha una barra fissa in basso che non passa da `statusBar` scrive la sua altezza in `--zr-barre-in-basso`. |
| `v5.167.0` | dal design system `ds-1797779476-bb7e` (lotto 0653; voce #5469; richiesta 607). `FilterBar` con `activeFilters` dentro un `Dialog`: il pannello di «Filtra» resta nel dialogo anche di lato, e si stringe se il dialogo è più stretto di lui; prima, a 1280 px, usciva a destra e «Mostra» era tagliato. Vale per ogni area che taglia. Dove il pannello ci stava non cambia niente. Peso: niente nel CSS e circa 0,4 kB con gzip -9 nel JS di chi usa `FilterBar`. Per chi installa: non c'è niente da fare. |
| `v5.168.0` | dal design system `ds-1797784337-dea1` (lotto 0654; voce #5471; richiesta 608). `DataTable` ha `cardsBelow`, in px: le righe diventano schede quando lo spazio della tabella è sotto quella larghezza, anche con la finestra larga; sotto i 720 px di finestra le schede ci sono come prima. Senza la prop non cambia niente. Peso: circa 0,8 kB con gzip -9 nel CSS della `DataTable`, e niente nel CSS di ogni pagina. Per chi installa: i moduli la prendono dopo il 24/12. Chi usa la prop misura la soglia sulla sua tabella: è la larghezza sotto la quale le colonne non ci stanno più. Chi aveva copiato le regole delle schede nel suo CSS toglie la copia. |
| `v5.169.0` | dal design system `ds-1797788522-83f6` (lotto 0655; voce #5473; richiesta 609). `DataTable` con `cardsBelow`: un `Dialog`, un `DetailPanel` o un `Menu` aperto da una cella copre la finestra anche nei browser meno recenti; con la `v5.168.0` lì restava chiuso nella tabella. Le schede secondo lo spazio della tabella ci sono da Chrome ed Edge 129, Firefox 136 e Safari 18.4; prima, la tabella passa a schede solo sotto i 720 px di finestra, come senza la prop. Da quali browser il problema non c'è più, Chrome ed Edge 129, Firefox 133 e Safari 18.4, lo dicono MDN (browser-compat-data 8.1.14, `container-type.weak_containment`) e le prove di wpt.fyi (`css/css-conditional/container-queries/no-layout-containment-fixedpos.html`); provato con Chrome 113, 128 e 129. Peso: circa 0,05 kB con gzip -9 nel CSS della `DataTable`. Per chi installa: i moduli la prendono dopo il 24/12, e chi vuole `cardsBelow` parte da questa, non dalla `v5.168.0`. |
| `v5.170.0` | dal design system `ds-1797792477-9bb8` (lotto 0656; voce #5475; richiesta 610). Un `Dialog`, un `DetailPanel` o un `Menu` aperto da dentro `SettingsLayout`, `SetupFlow`, `StatGrid` o un `RadioGroup` a carte in griglia copre la finestra anche nei browser meno recenti; prima restava chiuso nel riquadro del componente. Prima di Chrome ed Edge 129, Firefox 136 e Safari 18.4 questi componenti cambiano forma secondo la larghezza della finestra, non secondo il loro spazio: la procedura guidata passa a una colonna sotto i 924 px, la pagina delle impostazioni sotto i 1004, e una pagina più stretta della finestra tiene la forma larga. La `MentionField` in riga cambia solo dove non c’è `popover` (prima di Chrome 114, Firefox 125 e Safari 17): l’avatar resta anche sotto i 200 px. Nei browser di oggi non cambia niente. Provato con Chrome 113, 128 e 129, e coi Chromium e WebKit correnti. Peso, con gzip -9: `SettingsLayout` +322 B, `SetupFlow` +279, `RadioGroup` +156, `StatCard` (con `StatGrid`) +128, `MentionField` +101, il CSS comune +9, il JS niente. Per chi installa: niente da cambiare. |
| `v5.171.0` | dal design system `ds-1797796035-cebe` (lotto 0657; voci #5478 e #5482; richieste 611 e 612). `DateField`: col campo a metà pagina «Ora», «Oggi» e «Fatto» restavano fuori dal riquadro; ora scorrono solo le settimane, e il mese, i giorni della settimana, l’ora e i pulsanti restano in vista. L’ultima settimana si vede a metà, con un’ombra sul bordo dove ce ne sono altre, sopra o sotto, e il giorno scelto o col fuoco resta in vista. Se da nessun lato entrano due settimane, come a 320 px, il riquadro copre il campo. Con la tastiera del telefono aperta conta la parte di finestra che si vede; dove non basta nemmeno per due settimane, come col telefono in orizzontale, scorre il riquadro intero e il campo in cui si scrive resta in vista. Dove il riquadro ci stava intero non cambia niente. `DataTable` con `mobile="list"`: dove le righe stanno a elenco (sotto i 720 px, o sotto la soglia di `cardsBelow`) lo stato vuoto è largo quanto l’elenco, centrato e col titolo del suo colore; le righe coi dati non cambiano. Provato in Chromium, WebKit e Firefox a 320, 390, 844 e 1280 px; la tastiera del telefono è simulata: su un telefono vero non è provato. Peso, con gzip -9: `DateField` +234 B di CSS e +724 di JS, `Calendar` +76, `DataTable` +16, l’ingresso e il CSS comune niente. Per chi installa: niente da cambiare. |
| `v5.171.1` | correzione (voce #5481, R9 della revisione della #5475). In assistenza, prima di Chrome 129 e Safari 18.4 e in Firefox fino alla 132, il pannello delle notifiche, la ricerca e il menu del profilo sotto i 721 px partivano più in basso dell'altezza della barra di assistenza, e il velo di un dialogo e i menu aperti dal codice anche: il corpo sotto la barra era un contenitore delle query, che in quei browser tiene dentro di sé ciò che è fisso alla finestra. Ora lo è solo dove non lo fa (la condizione del lotto 0656), e altrove l'altezza della barra la scrive la fascia (`--zr-assist-barra`). Nei browser di oggi non cambia niente. Nessun cambio per chi installa. |
| `v5.172.0` | minore (voce #5584, decisione di zr-pm del 23/12): AI Board nel registro dei moduli, `aiboard`, «AI Board» in italiano, spagnolo e inglese, verso `https://agents.zeiras.com`, dopo Project. Entra «Presto» e in arrivo, come Project alla `v5.32.0`: la voce del menu Moduli non porta da nessuna parte finché una versione nuova non la apre. Il design system non ha un'icona né un tono per AI Board: la voce usa i più vicini del set, `sparkle` (come Contenuti) e `plum` (come Automazioni), ed è una differenza dichiarata finché il design system non dà i suoi. `IdDiProdotto` ha un valore in più. Per i moduli: niente da fare; zr-aiboard la installa per avere la cornice con `product="aiboard"`. |
| `v5.172.1` | correzione (voce #5584, decisione di zr-pm del 23/12): AI Board è un modulo Plus, come Project. Nel menu Moduli ha il segno Plus accanto al nome, e il lettore di schermo sente «AI Board, Plus»; la voce del registro ha `plus: true`. E AI Board è aperta: agents.zeiras.com risponde a tutti dal 23/12/2026 e il backoffice la accende in ogni workspace (zr-pm-ac), quindi non è più «Presto» né in arrivo (`presto: false`, `in_arrivo: false`, come Project dalla `v5.32.3`). Nel menu Moduli la voce porta ad agents.zeiras.com come gli altri moduli attivi. Niente da cambiare per chi installa: si aggiorna con `composer update zeiras/zr-core`. |
| `v5.173.0` | dal design system `ds-1798070760-dc6a` (lotto 0658; voce #5474; richiesta 613). `DataTable`: nelle schede (sotto i 720 px, con `cardsBelow` e con `mobile="list"`) un campo vuoto mostrava l’etichetta senza niente sotto; ora la cella vuota non si mostra, né a vista né per il lettore di schermo, e accanto alla casella di selezione resta «—». Un link, un `aria-label` o un `title` fanno la cella piena. La tabella larga non cambia. Niente da fare per chi installa. |
| `v5.174.0` | dal design system `ds-1798070904-c807` (lotto 0659; voce #5511; richiesta 614). I cinque temi pronti dei workspace, `pino`, `cielo`, `ardesia`, `laguna` e `indaco`: i colori in `workspaceThemes` di `tokens.json`, e la cornice li applica quando il workspace ne ha uno, `tema: { pronto: 'pino' }` (prima il tema personalizzato, poi il pronto). Un ingresso nuovo, `resources/js/temi` (`temiPronti`, `TEMI_PRONTI`), dà alla pagina che lo fa scegliere l'elenco coi nomi nella lingua e i colori dell'anteprima (vedi «I temi pronti dei workspace»). Il pezzo del tema passa a 3.544 B. Niente da fare per chi installa; zr-home lo usa nelle Impostazioni del workspace. |
| `v5.175.0` | `CampoChiave` (voce #5559; richiesta 615): il campo che mostra una chiave appena creata, intera e una volta sola, col pulsante «Copia» (AI Board, la chiave di un agente). Provvisorio come `CampoFile`, coi soli pezzi del design system, finché il design system non porta il suo; si prende dai due ingressi e un'app che non lo usa non lo porta nella build (vedi «La chiave mostrata una volta»). Niente da fare per chi installa; AI Board lo usa per la chiave dell'agente. |
| `v5.176.0` | dal design system `ds-1798084285-7fcc` (lotto 0660; voce #5588; richieste 616, 617 e 618). `KanbanBoard`: la lista senza schede mostra il testo di `empty`, e la fila delle liste, quando scorre di lato, si raggiunge col Tab e scorre con le frecce. AI Board nel menu Moduli con l’icona `bot` del set Zeiras. Al tocco la «×» della `Label` ha un’area di 44×44 px e le file dei filtri attivi sono alte 44 px; nella barra a icone il «99+» cresce verso destra e non copre l’icona. L’ingresso della cornice sale di 55 byte, l’icona: niente da cambiare per chi installa. |
| `v5.177.0` | dal design system `ds-1798093479-cd17` (lotto 0661; voce #5603; richiesta 619). Barra laterale col testo ingrandito al 200 %: titoli, voci, «Presto», numero e riquadro dello staff hanno l’interlinea `max(px, em)`, uguale a prima col testo normale, e le righe non si sovrappongono più; i nomi vanno a capo fra le parole, mai a metà, e una parola che non ci sta finisce con «…», intera nel `title`. Nella barra a icone il numero resta un tondo di 18 px. Niente da fare per chi installa: si aggiorna. |
| `v5.178.0` | dal design system `ds-1798118761-de3b` (lotto 0663; voce #5635; richieste 621 e 622). `SetupFlow`: sotto i 560 px la barra dei comandi sta su una riga, Indietro a sinistra e Avanti a destra, e sotto una frase sola (perché Avanti aspetta, o l’operazione in corso, altrimenti il salvataggio, che resta per il lettore di schermo); sopra niente cambia. Un campo `date` accetta `min` e `max` (`AAAA-MM-GG`), che vanno al `DateField`: i giorni fuori non si scelgono e scritti a mano danno l’errore. `zeiras.css` sale di 269 byte con gzip. Niente da fare per chi installa: si aggiorna, e chi vuole i limiti li passa al campo. |
| `v5.178.1` | correzione (voce #5652, decisione di zr-pm del 24/12): i test del pacchetto girano con `ZR_AUTH_RIVALIDA=off` nel `phpunit.xml.dist`. La versione di zr-auth che ricontrolla il gettone a ogni richiesta, perché l'«Esci» chiuda l'accesso in tutti i moduli, chiama il backoffice anche dove i casi della cornice hanno una `Http::fake` stretta che non lo conosce: spento solo nelle prove, come dice il README di zr-auth (`off` o `0`, mai `false`). Il codice che si installa non cambia: niente da fare per chi aggiorna. |
| `v5.179.0` | l'errore del server che resta in pagina (voce #5606, zr-aiboard): `Zeiras\Core\Http\DopoSenzaErrori`, in coda al gruppo `web`, registrato dal pacchetto, toglie `errors` dalla risposta parziale di `dopo` che non lo chiede e lascia i flash alla richiesta dopo; il modulo non scrive niente («L'errore del server e la richiesta rimandata di `dopo`») |
| `v5.180.0` | dal design system `ds-1798240102-0dbc` (lotto 0665; voce #5732; richiesta 628, da zr-aiboard). `DetailPanel`: sotto i 720 px col dito «Indietro» è alto almeno 44 px sul pulsante, non solo nell'area invisibile del tocco; col mouse resta il `Button` ghost `sm` di prima, e sopra i 720 px resta nascosto. Niente da fare nei moduli oltre all'aggiornamento. |
| `v5.181.0` | dal design system `ds-1798244136-f60a` (lotto 0666; voce #5733; richiesta 629, da zr-aiboard). `AppShell`: un gruppo della barra laterale senza `title` non mostra il titolo (niente riga vuota sopra le voci), e `count` di una voce di `nav` è un numero o un testo breve, per lo stato di un passo (per esempio «✓»), con `countLabel` che lo dice ai lettori di schermo. Niente da fare nei moduli oltre all'aggiornamento. |
| `v5.182.0` | dal design system `ds-1798256834-5edc` (lotto 0667; voce #5744; richiesta 630, da zr-aiboard). `SetupCard`: col dito il pulsante della carta («Comincia», «Continua») è alto almeno 44 px sul pulsante, non solo nell'area invisibile del tocco; col mouse resta il `Button` di prima. Nel design system il README di `SetupFlow` dice `id` obbligatorio e unico per ogni passo; nel pacchetto `index.d.ts` non cambia. Niente da fare nei moduli oltre all'aggiornamento. |
| `v5.183.0` | dal design system `ds-1798263782-9cde` (lotto 0668; voci #5678 e #5745; richieste 625, 631 e 632, da zr-aiboard). (1) `SetupFlow` sotto i 560 px: il piede sta su una riga e la frase di `nextBlocked` sta nel passo, subito sopra i pulsanti, anche con pochi campi. (2) Un componente nuovo, `StepNav`, i passi di un percorso con una pagina per tappa: `steps` (`title`, `text`, `short`, `href`, `done`), `current`, `onNavigate`; ogni passo con `href` è un link, quello di adesso ha `aria-current="step"`, lo stato (fatto, adesso, dopo) è scritto e non solo nel colore, 44 px col dito; sotto i 720 px una riga «Passo N di M · nome», e l'elenco torna visibile col fuoco dentro. Testi in italiano, inglese e spagnolo dalla lingua dell'app. I suoi stili stanno in `resources/css/zeiras/StepNav.css`, che il modulo del componente importa: `zeiras.css` e il JS d'ingresso della cornice non cambiano per lui. (3) `SetupCard` con `href` (una stringa o una funzione dell'indice del primo passo che manca): il pulsante è un link vero alla pagina del passo, che si apre anche in un'altra scheda; `onOpen`, se c'è, riceve anche l'evento. Senza `href` resta il pulsante di prima. Niente da fare nei moduli oltre all'aggiornamento. |
| `v5.184.0` | dal design system `ds-1798273773-0f74` (lotto 0670; voce #5678; richiesta 634, da zr-aiboard). `SetupFlow` sotto i 560 px, con la barra: anche lo stato («✓ Salvato», la frase dell'autosalvataggio) sta nel passo, sopra il piede, che resta su una riga; con la frase di `nextBlocked` nel passo lo stato si legge soltanto. Dentro un contenitore che scorre il piede fisso arriva a filo del fondo e non copre la fine del passo. Col dito i pulsanti del piede sono alti almeno 44 px. Niente da fare nei moduli oltre all'aggiornamento. |
| `v5.185.0` | dal design system `ds-1798278753-0a8e` (lotto 0671; voce #5752; richiesta 635, da zr-aiboard). `KanbanCard` con `href`: la carta intera è un link, un elemento `a` con lo stesso aspetto; un clic apre l'indirizzo, Ctrl/Cmd+clic lo apre in una scheda nuova, Invio sul link lo apre, e nel Tab è una fermata sola con l'anello del fuoco. Nel link non sta un pulsante: con `href` il «⋯» (`actions`) non c'è e il voto si mostra come numero. `title` resta testo. Senza `href` la carta è come prima. Dentro la `KanbanBoard` un `onOpenCard` scatta anche sulla carta col link, insieme al link: un modulo che dà `href` alle carte non dà `onOpenCard`. Per il resto niente da fare nei moduli oltre all'aggiornamento. |
| `v5.186.0` | dal design system `ds-1798302712-d84b` (lotto 0672; voce #5771; richieste 636 e 637, da zr-aiboard). `KanbanCard` con `detailsBelow`: etichette e contenuto del modulo (`meta`) sotto il titolo invece che sopra; con `href` la carta resta un solo link. `KanbanBoard` con `lists[].meta`: una riga sotto il nome della lista, nella testa della colonna, e il numero delle schede resta accanto al nome (`countBeside` di `KanbanColumn`). La `DealPipeline` con `sums="head"` non cambia. Senza le due prop nuove niente cambia. |
| `v5.187.0` | dal design system `ds-1798321351-1dcb` (lotto 0673; voce #5774; richieste 638-640, da zr-aiboard). Nella `KanbanColumn` le carte di una colonna piena tengono la loro altezza e la colonna scorre. `DataTable` con `fillHeight`: in un contenitore con un'altezza la tabella lo riempie, l'intestazione resta ferma e scorre solo il corpo, in verticale e in larghezza nello stesso riquadro. `KanbanCard` compatta (`compact`, `status`, `owner`, `stale`, `waiting`): il titolo, sotto lo stato e il responsabile su una riga, «fermo da N g» solo se il modulo lo dà, l'attesa col motivo in una chip; con `href` resta un solo link. Senza le prop nuove niente cambia. |
| `v5.188.0` | dal design system `ds-1798336073-0d14` (lotto 0674; voci #5604, #5647, #5680 e #5681; richieste 620, 623, 626 e 627). Testo e interlinea del design system in `rem`: col testo grande del browser crescono con lui (WCAG 1.4.4). Con il testo grande il piede fisso del `SetupFlow` e degli altri non copre il contenuto: scorre in fondo al passo, con la frase d'aiuto sopra i pulsanti (WCAG 1.4.10). Nella `DataTable` con righe che si aprono, se una cella ha un link il fuoco va solo a lui: un punto di Tab per riga, anello sul link. Con `mobile="list"` sotto i 720 px «Ordina per» sta sopra l'elenco, con le colonne ordinabili. Senza prop nuove. |

Lo script UAT della cornice sta nel repo, non nello zip: si prende dal tag e si lancia su una pagina vera del modulo
(`node uat-cornice.mjs <indirizzo> --parola <testo>`, il resto nel suo commento in testa; dalla `v5.22.0` il giro
`--accessibilita` vuole accanto anche `uat-misure.mjs`, dalla stessa cartella `scripts/` del tag). Dice una riga per controllo: axe a
1280 e a 390 px, la ricerca (il campo che tiene tutti i caratteri scritti, il caricamento, il pannello nel giro del Tab,
Esc, quanti risultati, l'opzione attiva in vista), il «+», il selettore dei workspace (Home, Fine, il Tab che esce), la campanella (anche le linguette con le frecce), i menu della barra sopra il pannello di dettaglio, il percorso, i font dal pacchetto (R.F, dalla `v3.15.0`) e la CSP della pagina che non ferma niente (R.C, dalla `v4.0.0`: le pagine di prova la ricevono da `node scripts/servi-demo.mjs`, e senza CSP la riga è ➖) e, dalla `v4.4.0`, la lingua della cornice dalla prima riga della pagina (R.L: nella lingua della pagina in ogni testo, i precarichi della riga del Blade, e l'italiano se la lingua non arriva; le pagine di prova in spagnolo con `?lingua=es`). A 1280 px batte sei parole: `--parola`, che deve trovare qualcosa nel workspace,
e parole che non trovano niente, così il caricamento si prova dopo una parola con risultati e dopo una senza, sia riscritta
da capo sia allungata di qualche lettera; una parola finita in errore (il freno del backoffice) dà ➖ e si rilancia. axe
viene dal progetto, da `AXE` o da cdnjs, e quello di cdnjs gira solo se l'impronta è quella che cdnjs dichiara.

### Passare alla v3.15

I font arrivano dal pacchetto («I font», sopra). Chi importa `resources/css/zeiras.css` non cambia niente: lo ha già. Chi
importa `resources/zeiras/bundle.css` cambia una riga del suo CSS, nella sua prossima PR:

```diff
-@import '../../vendor/zeiras/zr-core/resources/zeiras/bundle.css';
+@import '../../vendor/zeiras/zr-core/resources/css/bundle.css';
```

Senza quella riga la pagina resta com'era, coi font di Google. Nella stessa PR il modulo toglie dal suo layout ogni
collegamento a Google Fonts che ha scritto da sé — un `preconnect`, un `dns-prefetch`, il `preload` del CSS dei font —: aprono
la connessione a Google anche se i font arrivano dal pacchetto. Che il passaggio è completo lo dicono la build e il codice:
`ls public/build/assets/*.woff2` ne elenca cinque, e `grep -rlE 'fonts\.(googleapis|gstatic)\.com' public/build resources app`
non trova niente; nel browser la riga R.F dello script UAT (sopra) guarda le richieste e i collegamenti del `<head>`.

Che cosa cambia nei test del modulo, anche per chi è già su `zeiras.css`, che i font del pacchetto li prende col solo
aggiornamento: un caso che confronta la CSP intera ha `font-src 'self' https://fonts.gstatic.com`; un caso che vuole come
prima regola del CSS l'`@import` di Google, o una build senza `@font-face` né file di font, va riscritto al contrario. Nelle
versioni 3 Google restava ammesso dalla CSP, finché tutti i moduli non fossero passati; dalla `v4.0.0` non più («Passare alla
v4»).

### Passare alla v4

La `v4.0.0` cambia una cosa sola: la CSP di tutti non ammette più Google Fonts, cioè `https://fonts.googleapis.com` esce da
`style-src` e `https://fonts.gstatic.com` da `font-src` (#2946). Stringe, e per questo è una versione maggiore. Nessuna prop,
nessun file, nessun ingresso cambia, e il JS e il CSS pesano come prima. Il modulo passa a `^4` nella sua prossima PR:

```diff
-"zeiras/zr-core": "^3.15",
+"zeiras/zr-core": "^4.0",
```

Prima di passare il modulo è già sui font del pacchetto («Passare alla v3.15»): importa `resources/css/bundle.css` o
`resources/css/zeiras.css`, e il suo layout non ha collegamenti a Google. Con la v4 una pagina che importa ancora
`resources/zeiras/bundle.css` resta senza i due font del design system — il browser ferma l'`@import` di Google e lo scrive
in console —, e lo stesso vale per un foglio di Google scritto nel layout. Google non si rimette nel `config/zr-core.php` del
modulo («Le sorgenti di un modulo»): la classe non lo vieta, ma manderebbe di nuovo l'IP di chi visita a Google, e come ogni
sorgente nuova passerebbe da zr-pm e da una revisione di sicurezza.

Che cosa cambia nei test del modulo: un caso che confronta la CSP intera la riscrive senza le due origini di Google (com'è
adesso sta in «Le intestazioni di sicurezza»); niente altro. Che cosa si controlla: nel browser, su una pagina del modulo
con la cornice, `scripts/uat-cornice.mjs` dà ✅ alle righe R.F (i font dal pacchetto) e R.C (la CSP della pagina non ferma
niente); in console nessun «violates the following Content Security Policy directive».

### Passare alla v5

La `v5.0.0` cambia una cosa sola: il CSS del design system sta nello strato `zeiras` della cascata, fra il preflight di
Tailwind 4 e le sue classi di utilità («Gli strati», sopra; #3538). Cambia la cascata per chi installa, e per questo è una
versione maggiore. Nessuna prop, nessun ingresso, nessun file cambia, e il JS pesa come prima. Il modulo passa a `^5` nella
sua prossima PR:

```diff
-"zeiras/zr-core": "^4.0",
+"zeiras/zr-core": "^5.0",
```

Prima di passare il modulo importa il CSS del pacchetto (`bundle.css` o `zeiras.css`) come prima riga del suo CSS, prima di
`tailwindcss` («Il CSS»), e non dentro un suo strato. Che cosa cambia nelle pagine: una classe di utilità su un componente del
design system, o sui suoi elementi (`[&_input]:h-8`), che fino alla v4 non aveva effetto, adesso vale; il modulo le cerca nel
suo codice e per ognuna decide se tenerla — è l'aspetto che il codice chiedeva — o toglierla. Un `!` messo per battere il
design system si può togliere. Una regola del CSS del modulo fuori dagli strati vince adesso sempre sul design system:
fino alla v4 i due stavano fuori dagli strati, e vinceva la regola più specifica o, a parità, quella dopo. Il modulo rilegge
le sue regole fuori dagli strati che toccano una classe `zr-` (per esempio un'altezza al tocco sotto
`@media (any-pointer: coarse)`): quelle che il design system batteva, perché più specifico, adesso valgono.

Che cosa cambia nei test del modulo: un caso che vuole come prima riga del CSS l'`@import` dei font ha davanti quella degli
strati. Che cosa si controlla: nel CSS principale della build, quello che importa `tailwindcss` e non quelli a parte,
`grep -o '@layer [a-z, ]*' public/build/assets/app-*.css | head -6` nomina `zeiras` dopo `base` e prima di `components`; nel browser un `Button` ha il suo sfondo e il suo bordo, e
`scripts/uat-cornice.mjs` dà le righe di sempre.

## La parte server

I dati della cornice — chi è la persona, la sua lingua, il workspace in cui è entrata, lo stato dei prodotti in quel
workspace, le sue aziende coi loro workspace, le notifiche non lette — li dà `Zeiras\Core\Cornice::dati()`, dalla sessione
di `zr-auth` e da quattro letture del backoffice: `app.elenca` e `io.mostra` col gettone del workspace,
`io.aziende.elenca` e `io.workspace.elenca` col gettone della persona. Il gettone resta nella sessione: nei dati non c'è.

Dalla `v5.37.0` (voce #4715) le letture dopo io.mostra — `app.elenca`, `io.aziende.elenca`, `io.workspace.elenca` — restano
60 secondi nella sessione del modulo, per la persona, il workspace e l'accesso; dalla `v5.93.0` (voce #5078) io.mostra non ci
sta, e si legge a ogni pagina: tema, lingua e non lette cambiati in un altro modulo (il profilo di zr-home) valgono alla pagina
dopo, non fino a un minuto dopo. Una pagina dentro il minuto fa una lettura, io.mostra, invece di quattro; con io.mostra che
fallisce la cache non si usa.

L'ordine in cui `Cornice::dati()` fa le quattro letture non è un contratto: può cambiare da una versione all'altra (dalla
`v1.2.2` la prima è `io.mostra`, per contare le non lette prima di ogni altra lettura). Un test del frontend non fissi «la
prima lettura»: guardi quali letture partono e con quale gettone, non in che ordine.

zr-core richiede `zeiras/zr-auth` `^0.12.141` (la CI lo prova con la più bassa che questo vincolo accetta e con l'ultima 0.12),
installato e configurato come dice il suo README (la sessione lato server, `ZR_API_URL`). Dalla `v1.4.0` una zr-auth più
vecchia non basta: la cornice chiama `Sessione::aggiorna`, che c'è dalla 0.12, e con una più vecchia Composer lascia zr-core
alla `v1.3.0`. Dalla `v1.6.0` serve la 0.12.4: «Segna tutte come lette» tiene il blocco della sessione coi tempi di zr-auth,
e la 0.12.4 è la patch con cui la CI ha provato quel codice; con una più vecchia della 0.12.4 Composer lascia zr-core alla
`v1.5.0`. Dalla `v2.16.0` serve la 0.12.31: è quella che protegge la richiesta rimandata della cornice in due dati
(`SessioneChiusa`, vedi «La cornice in due dati»), e con una più vecchia Composer lascia zr-core alla `v2.15.0`. Dalla
`v2.19.0` serve la 0.12.41: le rotte della cornice escono da `SoloDallaPersona`, che c'è da quella (vedi «Le rotte della
cornice»), e con una più vecchia Composer lascia zr-core alla `v2.18.0`. Dalla `v4.1.0` serve la 0.12.120: la rotta della
foto legge il file con `Api::immagine`, che c'è da quella (vedi «Le rotte della cornice»), e con una più vecchia Composer lascia
zr-core alla `v4.0.0`. Dalla `v4.5.2` serve la 0.12.128: una foto chiesta da un `<img>` a sessione scaduta non diventa la pagina
di ritorno dopo l'accesso, perché `ConGettone` ricorda il ritorno solo per le navigazioni, e con una più vecchia Composer lascia
zr-core alla `v4.5.1`. Dalla `v4.22.0` serve la 0.12.139: ogni pagina con la cornice legge
`accessi.corrente.mostra`, e il backoffice finto di zr-auth, nei test di un modulo, lo conosce da quella; con una più vecchia Composer
lascia zr-core alla `v4.21.0`. Dalla `v4.24.0` serve la 0.12.141: il codice dell'«Accedi come» arriva al modulo solo da un POST
del pannello dello staff, e un modulo con una zr-auth più vecchia non riceve più l'assistenza quando il pannello passa al POST;
con una più vecchia Composer lascia zr-core alla `v4.23.0`. Composer non eredita i repository di un pacchetto: il repository `vcs` di zr-auth sta nel `composer.json` del
frontend, accanto a quello di zr-core, e tutti e due con `"no-api": true`: Composer legge i tag dal clone git e non
dall'API di GitHub, che altrimenti chiama una volta per tag e, a cache vuota, esaurisce il limite dell'account.

Con Inertia, il frontend li condivide con ogni pagina nel `share()` del suo middleware:

```php
use Zeiras\Core\Cornice;

public function share(Request $request): array
{
    return [...parent::share($request), 'cornice' => fn () => Cornice::dati()];
}
```

| `Cornice::dati()` dà | quando |
|---|---|
| `{lingua, persona: {nome, email, impronta, foto?}, workspace: {nome, slug}, prodotti: {<codice>: attivo \| disponibile \| in_arrivo}, aziende: [{id, nome, workspace: [{id, nome, slug}], nuovo_workspace}], non_lette, aggiornati_il}` | la persona è entrata in un workspace |
| gli stessi dati, ridotti: `prodotti` `[]`, `aziende` `[]`, `non_lette` `0`, e in fondo `accettazione_richiesta: true` | dalla `v1.14.0`: la persona non ha ancora accettato i documenti legali in vigore, e a una delle letture il backoffice risponde 403 `accettazione_richiesta`. Non è un guasto, e `Cornice::dati()` non lancia (più sotto, «Chi non ha accettato i documenti legali») |
| `null`, senza chiamare il backoffice | nessuna sessione, o una sessione senza workspace (prima della scelta) |
| l'eccezione `BackofficeNonRisponde` di zr-auth | il backoffice non risponde, o (dalla `v2.17.0`) risponde con un elenco che la cornice non sa leggere — un'app, un'azienda o un workspace senza un campo testo: mai una lista di prodotti vuota, che li farebbe tutti «Presto», né aziende vuote o zero non lette |
| l'eccezione `GettoneRifiutato` di zr-auth | il backoffice non accetta più il gettone (401): zr-auth chiude la sessione e rimanda all'ingresso da sé |
| l'eccezione `ErroreApi` di zr-auth | il backoffice risponde con un altro errore (403, 404, 422, 429…): `stato` e `codice` lo dicono |

Dalla `v4.1.0` la persona porta `foto` se ne ha una: l'indirizzo della rotta della foto, `/cornice/foto` col `?v=` di
`utente.foto_aggiornata_il` di `io.mostra` (codificato) e `p`, di chi è, letto nella stessa lettura delle non lette; il `?v=` cambia a ogni
sostituzione, e la foto nuova non resta nella cache del browser. Senza foto, e nei dati ridotti, la chiave non c'è: i dati
sono quelli di prima. `Cornice::subito()` non la porta (non legge il backoffice), e nemmeno la cornice ridotta. Dalla
`v4.2.0` la cornice la mostra nell'avatar della barra e in cima al menu del profilo (vedi «Le rotte della cornice»).

Dalla `v4.22.0` (#2909), quando lo staff è entrato nel modulo con «Accedi come» (zr-backoffice #2914), dopo il segno i dati
portano `assistenza: {persona: {nome, cognome, email}, sola_lettura}`: la persona assistita (`cognome` è un testo o `null`) e
se l'assistenza è di sola lettura. La cornice la legge da `accessi.corrente.mostra` (`GET /v1/accessi/corrente`) col gettone
del workspace, quello con cui il modulo scrive, una volta per sessione (di nuovo dopo un cambio di workspace, che la rinnova),
e la tiene nella sessione per le pagine dopo; né l'id dell'assistenza né chi la fa escono.
Per ogni altra sessione la chiave non c'è, nemmeno `null`: i dati sono quelli di prima. `Cornice::subito()` la porta se una
pagina di prima l'ha già letta, e non la legge; i dati ridotti dal 403 `accettazione_richiesta` la portano solo se era già
letta. Una risposta che la cornice non sa leggere è `BackofficeNonRisponde`, come le altre letture. Che cosa ne fa la cornice
lo dice «La cornice», alla voce «L'assistenza».

`aziende` ha l'ordine del backoffice, e ogni azienda i suoi workspace nell'ordine dell'elenco dei workspace della persona.
Ogni workspace porta il suo `id`, quello di `io.workspace.elenca`: sta nella riga che `Cornice::dati()` legge già, e non
costa una lettura in più. È dall'`id` che la cornice ricava il colore del workspace nel selettore, quando il workspace
non ne ha scelto uno. L'`id` c'è dalla `v1.7.0`.
Il contratto di `/v1` lo dà sempre: nei test di un frontend un backoffice finto scritto a mano lo deve dare come
dà `nome` e `slug` (il `BackofficeFinto` di zr-auth e l'esempio di `io.workspace.elenca` nel contratto lo danno), perché
una riga senza `id` fa fallire `Cornice::dati()`, se è di un'azienda dell'elenco (le altre restano fuori prima). Il
workspace in cui la persona è entrata (`workspace`) resta `{nome, slug}`: il suo `id` è quello del workspace con lo stesso
`slug` in `aziende`, se c'è. Il workspace dei dati può non stare in nessuna azienda — per esempio se il suo slug è cambiato
dopo l'ingresso —, e allora nei dati il suo `id` non c'è.
`nuovo_workspace` dice se la persona può creare un workspace in quell'azienda, e c'è dalla `v1.9.0`. È `true` se in almeno
una riga di `io.workspace.elenca` di quell'azienda il `ruolo` della persona è `proprietario` o `amministratore`; in ogni
altro caso è `false`: solo `membro`, un ruolo che zr-core non conosce, una riga senza `ruolo`, un'azienda senza workspace.
Il `ruolo` in un'azienda non vale per un'altra. Sta nella riga dei workspace che `Cornice::dati()` legge già, quindi per
saperlo non parte nessuna lettura in più, e al browser arriva solo il booleano, mai il `ruolo`.
`moduli` è l'indirizzo di Impostazioni › Moduli nel workspace dei dati (`https://app.zeiras.com/w/<slug>/impostazioni/moduli`), e
c'è dalla `v2.25.0`, solo se il ruolo della sessione è `proprietario` o `amministratore`, come `puoAmministrare()` di zr-home; per
ogni altro ruolo la chiave manca, e non c'è nei dati ridotti. La cornice lo usa per i moduli `disponibile` del menu Moduli, che
senza la chiave non mostra, e dalla `v5.147.0` per sapere a chi mostrare «Impostazioni del workspace» nel selettore. Il ruolo
è quello della sessione: per saperlo non parte nessuna lettura in più, e al browser arriva l'indirizzo, mai il `ruolo`. La pagina è
di zr-home: se la persona può davvero attivare un modulo lo decide il backoffice.
`persone` è l'indirizzo di Home › Persone nel workspace dei dati (`https://app.zeiras.com/w/<slug>/impostazioni/membri`), e c'è
dalla `v5.43.0` (#4767), dopo `moduli`, se il ruolo della sessione è `proprietario`, `amministratore` o `membro`: all'ospite zr-home
non apre la pagina, e per lui, per ogni altro ruolo e nei dati ridotti la chiave manca. La cornice non lo usa: lo legge un modulo che
manda alla pagina delle persone, come il CampoPersona di zr-crm per «Invita una persona…». Chi può invitare lo decide il backoffice,
sulla pagina; per saperlo non parte nessuna lettura in più.
`non_lette` sono le notifiche non lette della persona nel workspace in cui è entrata, come le conta il backoffice
(`notifiche_non_lette` di `io.mostra`): il numero intero, e oltre 99 la campanella mostra «99+».

`aggiornati_il` è il segno della lettura: l'istante in cui la parte server ha cominciato a leggere i dati, in UTC coi
microsecondi (`2026-10-09T21:31:05.123456Z`). I dati di due letture non sono mai uguali, nemmeno quando niente è cambiato,
e la cornice sa quali sono stati letti dopo: tiene i più recenti che ha visto (vedi «La campanella», più sotto). I dati si
danno alla cornice così come arrivano, a ogni richiesta: un frontend che togliesse il segno, o che tenesse i dati da una
richiesta all'altra, ridarebbe alla cornice dati uguali a quelli di prima. Dati con lo stesso segno di quelli che la
cornice ha valgono come li dà la pagina: un frontend che li ritocca nel browser lasciando il segno (una notifica letta
dalla pagina, e il numero che scende) vede il cambio. Il segno viene dall'orologio del server che risponde: se i server
del frontend sono più di uno devono avere l'ora allineata (NTP), o i dati letti da un server che va indietro passano per
più vecchi.

**Chi non ha accettato i documenti legali** (dalla `v1.14.0`). Finché la persona non accetta i documenti legali in vigore
il backoffice le apre solo `io.mostra`, i documenti, l'accettazione e l'uscita, e a ogni altra lettura risponde 403
`accettazione_richiesta`. Per la cornice non è un guasto: `Cornice::dati()` non lancia e dà i dati ridotti — lingua,
persona e workspace della sessione, `prodotti` e `aziende` vuoti, `non_lette` 0, il segno — con in più
`accettazione_richiesta: true`. La chiave c'è solo lì, mai a `false`: i dati di chi ha accettato sono quelli di sempre.
Lì `prodotti` è una lista vuota, e al browser arriva `[]` e non `{}`: un frontend che valida la forma dei dati la ammette.
Il tipo `DatiDellaCornice` la ammette dalla `v1.15.0`, senza conversioni.
Dopo quel 403 `Cornice::dati()` non chiama più il backoffice. Il frontend dà i dati alla cornice così come sono, e la
pagina esce con la cornice ridotta (vedi «La cornice», al punto «Chi non ha accettato i documenti legali»). Con quella
chiave `prodotti` vuoto non vuol dire «Presto»: vuol dire che il backoffice non li ha dati, e un frontend che legge i
dati da sé (le schede dei moduli nella Dashboard) guarda `accettazione_richiesta` prima di `prodotti`. Quel 403 si
riconosce dallo stato e dal codice insieme: un 403 con un altro codice resta l'`ErroreApi` che era. Quali documenti
mancano la parte server non lo dà al browser: lo sa la pagina dell'accettazione, che è di zr-home. Le chiamate del
frontend a `/v1` ricevono lo stesso 403, e lì la cornice non c'entra. Da zr-auth `v0.12.17` quel 403 è l'eccezione
`Zeiras\Auth\Errori\AccettazioneRichiesta`, che se nessuno la cattura risponde da sé, in quattro forme
(lette fino alla `v0.12.20`): a una visita un rimando
alla pagina dell'accettazione (302), a una visita di Inertia un 409 con `X-Inertia-Location`, e a una richiesta JSON un
403 con `codice` e `mancanti`, senza rimando — lì la persona resta dov'è, e che cosa mostrarle lo decide il frontend. Per
le visite il frontend non scrive un rimando suo. La quarta forma è della pagina dell'accettazione stessa (l'host e il
percorso di `zr-auth.accettazione`, con o senza la lingua davanti): lì risponde quel 403 anche a una visita e a una visita
di Inertia, perché un rimando la manderebbe a sé stessa.

Il workspace è quello del gettone (`Sessione::workspace()` di zr-auth), non quello dell'indirizzo della pagina. Persona,
lingua e workspace sono quelli della sessione di zr-auth. La lingua e il nome la cornice li tiene aggiornati: a ogni
lettura `Cornice::dati()` dà a `Sessione::aggiorna` di zr-auth la risposta di `io.mostra` che ha già letto per le non
lette, e `Sessione::aggiorna` mette nella sessione la lingua e il nome del profilo, se sono cambiati e se li prende: quali
prende lo decide zr-auth (per la lingua vedi «Quale lingua c'è nella sessione», più sotto). Dalla `v2.11.4` la lingua di una
lettura più vecchia di quella che l'ha confermata non le arriva (vedi `lingua_il`, più sotto). Workspace, ruolo e gettoni
restano quelli dell'ingresso. L'email dipende dalla zr-auth installata: fino alla 0.12.62 resta quella dell'ingresso, e
dalla 0.12.63 segue io.mostra: `Sessione::aggiorna` la mette nella sessione se è cambiata — il cambio dell'email di
zr-home —, e i dati della cornice la portano da quella stessa lettura. Una scheda rimasta
aperta con l'email di prima ha la stessa impronta della persona: dalla `v2.23.0` la sua richiesta della cornice passa come
quella di una scheda con l'email nuova, i dati sono quelli della sessione e `persona` nella risposta è l'email che la pagina
ha detto, così la scheda non si ricarica (fino alla `v2.22` riceveva il 409 `persona_diversa` e si ricaricava come per
un'altra persona). I dati della cornice portano la lingua e il nome della sessione
dopo `Sessione::aggiorna`, da quella stessa richiesta; ciò che il frontend ha letto dalla sessione prima di chiamare
`Cornice::dati()` — di solito la lingua della pagina, in un middleware — in quella richiesta è ancora quello di prima, e
dalla richiesta dopo è nuovo.

Per avere la pagina nella lingua nuova già da quella richiesta c'è `Cornice::lingua()` (dalla `v1.8.0`): una riga nel
middleware che mette la lingua, prima del controller, al posto della lingua letta dalla sessione.

```php
App::setLocale(Cornice::lingua() ?? config('app.locale'));
```

Dà la lingua della sessione dopo che `Sessione::aggiorna` ha visto il profilo: legge `io.mostra`, lo dà a
`Sessione::aggiorna` e risponde con la lingua della sessione. Senza una sessione dà `null`; con la sessione ma senza un
workspace dà la lingua della sessione, senza chiamare il backoffice. È la lingua della sessione, se ha la forma di una
lingua (due o tre lettere, poi parti di lettere e cifre unite da `-` o `_`: `it`, `pt-BR`); se no dà `null`, e a
`App::setLocale` non arriva mai un valore che Laravel rifiuta. Una lingua della sessione ben fatta che il modulo non ha
passa com'è: per i testi dei file a gruppi (`lang/<lingua>/…`) Laravel ripiega sul suo `fallback_locale`, per quelli JSON
(`lang/<lingua>.json`) dà la chiave com'è; se il modulo vuole
altro lo decide lui. Costa una lettura, `io.mostra`, nelle richieste in cui la chiami e la cornice
non c'è; dove c'è non ne costa una in più: nella stessa richiesta `Cornice::dati()` usa la lettura di `Cornice::lingua()`
invece di rifarla, e `Cornice::lingua()` quella di `Cornice::dati()` se viene dopo, e le letture restano quattro. Le non
lette e il segno dei dati sono allora quelli della lettura di `Cornice::lingua()`: ciò che il controller cambia dopo — una
notifica segnata come letta in quella richiesta — arriva alla campanella con la lettura dopo (dalla `v2.15.0`, con la cornice
rimandata, la lettura dopo può essere quella stessa: vedi «La cornice in due dati»). Vale anche per il nome, e
per la lingua se è una di quelle che `Sessione::aggiorna` prende (fino alla 0.12.11 di zr-auth ogni testo che non sia
vuoto o di soli spazi, dalla 0.12.12 solo una lingua di Zeiras: vedi «Quale lingua c'è nella sessione», più sotto): se il
controller li cambia nel profilo in quella richiesta, i dati li portano dalla richiesta dopo — subito solo se il
controller dà a `Sessione::aggiorna` i dati della persona nella forma di `io.mostra` (l'`utente` col suo `id`, la
`lingua` e il `nome`): con un'altra forma `Sessione::aggiorna` non cambia niente. Una lingua che `Sessione::aggiorna`
non prende i dati non la portano né subito né dopo: tengono quella che la sessione aveva. Se il backoffice non risponde
`Cornice::lingua()` non lancia: dà la lingua della sessione, lascia nel log una riga d'avviso col tipo dell'errore, mai il
suo messaggio, e l'errore (`BackofficeNonRisponde`, `ErroreApi`) lo lancia la prima `Cornice::dati()` di quella richiesta,
se la chiami, senza chiamare `io.mostra` un'altra volta (una seconda rilegge). `GettoneRifiutato` invece passa anche da
`Cornice::lingua()`: la sessione è finita, e il frontend lo tratta come per ogni altra chiamata.

Se a quella lettura il backoffice ha risposto 429, il modulo lo sa da `Cornice::frenata()` (dalla `v1.18.0`): dà
l'`ErroreApi` di quella lettura, coi secondi di `Retry-After` in `riprovaFra` (`null` se il backoffice non li dice), e
`null` in ogni altro caso — senza una lettura in quella richiesta, dopo una lettura andata bene, dopo un altro errore.
`Cornice::frenata()` non legge niente: guarda la lettura di `io.mostra` che `Cornice::lingua()` o `Cornice::dati()` hanno
già fatto, e solo quella. Un 429 che `Cornice::dati()` prende da una delle altre sue tre letture (`/v1/app`,
`/v1/io/aziende`, `/v1/io/workspace`) lo dà l'`ErroreApi` che `dati()` lancia, e `Cornice::frenata()` resta `null`. Il
freno è lo stato, 429, con qualunque codice. Serve al modulo che dopo la riga chiamerebbe ancora `/v1`: dopo un 429 non
si richiama, e il middleware risponde col suo 429 prima che parta un'altra chiamata.

```php
App::setLocale(Cornice::lingua() ?? config('app.locale'));

$freno = Cornice::frenata();

if ($freno !== null) {
    return response('', 429, $freno->riprovaFra === null ? [] : ['Retry-After' => (string) $freno->riprovaFra]);
}

return $next($request);
```

Il freno vale per quella richiesta: la richiesta dopo non lo trova, finché una sua lettura non prende un altro 429.
`Cornice::lingua()` e `Cornice::dati()` fanno ciò che facevano: la prima non lancia, la seconda lancia quell'`ErroreApi`.

Quale lingua c'è nella sessione lo decide zr-auth, in due momenti. All'ingresso `Sessione::apri` e `Sessione::entra` mettono
nella sessione la persona come la dà il backoffice, con la lingua del profilo com'è: vale dalla 0.12.4 alla 0.12.12. Dopo, a
ogni lettura, `Sessione::aggiorna` cambia la lingua della sessione solo con una lingua del profilo che prende: fino alla
0.12.11 ogni testo che non sia vuoto o di soli spazi, com'è; dalla 0.12.12 solo una lingua di Zeiras (`it`, `en`, `es`:
l'elenco `Sessione::LINGUE` di zr-auth), col confronto esatto — `IT` e `it-IT` non sono `it` —, e con un'altra, anche ben
fatta, la sessione tiene la lingua che aveva. Se il profilo non ne porta una (`null`, un testo vuoto o di soli spazi) la
sessione tiene la sua con tutte e due le versioni. Con una sessione, quindi, `Cornice::lingua()` dà `null` quando la lingua
che la sessione ha dopo la lettura non ha la forma di una lingua: fino alla 0.12.11 anche per una malfatta appena arrivata
dal profilo, dalla 0.12.12 solo per una malfatta che la sessione aveva già dall'ingresso. E per una lingua del profilo ben
fatta che non è di Zeiras (`pt-BR`) fino alla 0.12.11 dà quella, dalla 0.12.12 la lingua che la sessione aveva, se ha la
forma di una lingua. Fino alla `v2.15` zr-core accettava tutte e due le versioni; dalla `v2.16.0` chiede la 0.12.31, e
vale la seconda: un test del modulo su una lingua che non è di Zeiras non ha più da guardare quale zr-auth è installata. Dalla `v2.11.4` la cornice non dà a `Sessione::aggiorna` la lingua di una lettura più vecchia
di quella che l'ha confermata: vedi `lingua_il`, più sotto.

La riga va dove si mette la lingua di una pagina, non su ogni richiesta: su una richiesta che non mostra una pagina — le
rotte della cornice (`/cornice/…`), le rotte JSON del modulo — basta la lingua della sessione, e la riga costerebbe una
lettura del backoffice in più a ogni richiesta (una ricerca ne farebbe due), prima del controller e fino al tempo d'attesa
di zr-auth; su una rotta che tiene il blocco della sessione quel tempo passerebbe a blocco preso. Un middleware del gruppo
`web` passa anche dalle rotte della cornice: quali richieste mostrano una pagina lo sa il modulo. E la lettura della riga
parte prima che la lingua della pagina sia messa: il `dettaglio` di un errore del backoffice che `Cornice::dati()` poi
rilancia è nella lingua che l'app aveva in quel momento, di solito la predefinita.

Chi resta col suo codice non cambia niente: chiamare `Cornice::dati()` prima di leggere la lingua, o rileggere
`Sessione::utente()` dopo, funziona come prima. Chi la chiama prima ne tiene il risultato e dà quello a `share()`, senza
chiamarla un'altra volta: `Cornice::dati()` rilegge tutto a ogni chiamata — due chiamate nella stessa richiesta sono otto
letture invece di quattro, con due segni — e in un middleware parte a ogni richiesta che ci passa, anche senza una pagina
da mostrare. E la forma della lingua la guarda solo `Cornice::lingua()`: `Sessione::utente()['lingua']` e
`Cornice::dati()['lingua']` sono la lingua della sessione com'è, anche malfatta. Chi resta col suo codice e la dà a
`App::setLocale`, all'attributo `lang` della pagina o al nome di un file ne guarda prima la forma.

Con la funzione nel `share()`, `BackofficeNonRisponde` ed `ErroreApi` fermano ogni risposta Inertia, anche quella di una
pagina senza cornice: come mostrarle lo decide il frontend, nel suo gestore delle eccezioni (`withExceptions` in
`bootstrap/app.php`); senza, sono un 500.

### Un workspace nuovo da una pagina del modulo

Una pagina di un modulo che deve mandare la persona a creare un workspace — per esempio quando un'installazione non si può
fare nel workspace in cui è — prende l'indirizzo da `Cornice::nuovoWorkspace()` (dalla `v3.5.0`), e non scrive il percorso
di zr-home nel suo codice. Dà `https://app.zeiras.com/w/<slug>/nuovo-workspace`, con lo slug del workspace della sessione
codificato per un indirizzo, ed è la pagina che apre «Nuovo workspace» in fondo al selettore: la Dashboard di quel workspace
col dialogo aperto. La pagina e il dialogo sono di zr-home, e se la persona può davvero creare il workspace lo decide il
backoffice (`io.workspace.crea`): zr-core dà soltanto la strada.

```php
$nuovo = Cornice::nuovoWorkspace();   // null: la pagina spiega, senza il pulsante
```

La regola è quella del selettore, `nuovo_workspace`: l'indirizzo c'è se la persona è `proprietario` o `amministratore` in
almeno un workspace dell'azienda del workspace della sessione. Il ruolo della sessione non conta, e quello di un'altra
azienda nemmeno. L'azienda non si confronta con `/v1/io/aziende`, come fa la pagina di zr-home: se quell'elenco non la
ha, il selettore non c'è e la cornice non mostra il pulsante, ma la pagina del modulo può avere l'indirizzo. In ogni altro
caso dà `null` — solo `membro`, un ruolo che zr-core non conosce, il workspace della sessione
che l'elenco non ha —, e allora la pagina spiega e non offre la strada. Senza sessione, o senza workspace, dà `null` senza
chiamare il backoffice. Altrimenti legge `/v1/io/workspace` col gettone della persona, tutte le pagine, a ogni chiamata, e
nient'altro: va chiamata nella pagina che la usa, non in un middleware. Un errore del backoffice non diventa `null`, che
direbbe «non puoi» a chi può: `BackofficeNonRisponde`, `ErroreApi` e `GettoneRifiutato` arrivano al modulo come da ogni
chiamata di zr-auth, e una riga senza `slug` o `azienda_id` testuali è `BackofficeNonRisponde`. Anche il 403
`accettazione_richiesta` arriva com'è, e da zr-auth risponde da sé: `Cornice::dati()` lo prende e dà i dati ridotti, questo
metodo no.

### Le rotte della cornice

zr-core registra da sé, nel gruppo `web` del frontend (sessione, guardia di zr-auth, CSRF), le sue rotte per il browser,
sulla stessa origine: quelle che la cornice chiama. Fra queste, dalla `v1.12.0`, c'è di nuovo la lettura di una notifica
sola: dalla `v1.1.0` alla `v1.11.0` la cornice non la chiamava, e restava per i frontend che la usano. La parte server le gira al backoffice col gettone del workspace, che non
esce.

| Rotta | Risponde |
|---|---|
| `GET /cornice/notifiche` | `{data: [{id, creata_il, letta, app, tipo, autore_nome, risorsa_nome, per_me, azioni, board_nome, quando, esito, persona_nome, progetto_nome, decisore_nome, funzione, ids}], aggiornati_il, workspace, persona}`: le notifiche della persona nel workspace dalla più recente, una pagina; dalla `v3.6.0` `quando` dice quando accade la cosa che la notifica racconta — `{il, fuso}`, l'istante in UTC con la Z e il nome IANA del fuso in cui si legge — ed è `null` per le notifiche che non hanno una data e per ogni forma che non è quella; dalla `v4.16.0` `esito` dice com'è stata decisa la cosa (un Gate: `approvato`, `con_prescrizioni`, `respinto`), da `dati.esito` del backoffice, solo come un testo di lettere minuscole e `_` da 1 a 40, ed è `null` per le notifiche che non lo hanno e per ogni altra forma; dalla `v1.22.0` `creata_il` è l'istante dell'ultima azione che la notifica racconta — il backoffice ne accorpa più d'una in una notifica sola, e l'istante dell'ultima lo dice in `ultima_azione_il`; se non lo manda, è l'istante in cui la notifica è nata, come prima —: è l'ora che il pannello mostra, e su quella il backoffice ordina l'elenco; `ultima_azione_il` del backoffice non arriva in pagina; dalla `v2.1.0` `azioni` è quante azioni la notifica racconta (un intero da 1 in su) e `board_nome` il nome della board in cui sta la cosa, o `null`: sono `azioni` e `board.nome` del backoffice; un backoffice che non li manda è quello di prima, e valgono 1 e `null`; di `board` passa solo il nome, mai l'id; un `azioni` che non è un intero da 1 in su, o un `board` che non è `null` né un oggetto col `nome`, è un errore (5xx), qui e in `PATCH /cornice/notifiche/{id}/lettura`, mai una chiave tolta in silenzio; dalla voce #4333 `persona_nome` è il `nome` di `persona` del backoffice (chi è uscito dal workspace, in `com.zeiras.workspace.membro.eliminato`, solo per proprietario e amministratori) o `null`: di `persona` passa solo il nome, mai l'id, e un `persona` che non è `null` né un oggetto con `nome` testo o `null` è un errore (5xx); `app` è il codice dell'app da cui viene la notifica (`pm`, `crm`…) o `null`, com'è nel backoffice; `tipo` è il tipo dell'evento che l'ha generata (`com.zeiras.board.cartella.creata`…), com'è nel backoffice: la parte server non lo traduce e non lo confronta con un elenco, e ne può arrivare uno nuovo — il titolo glielo dà la cornice, nel browser (vedi «Le notifiche»); una notifica che il backoffice dà senza `tipo`, o con un `tipo` che non è una stringa, è un errore (5xx), qui e in `PATCH /cornice/notifiche/{id}/lettura`; dalla `v1.10.0` `autore_nome` è il nome di chi ha fatto ciò che la notifica racconta, `risorsa_nome` quello della cosa a cui si riferisce (per una notifica su un'app è il codice dell'app, com'è nel backoffice: il nome da mostrare lo dà `risorsaDellaNotifica`), e `per_me` dice se è rivolta alla persona (`true`), a tutto il workspace (`false`) o se il backoffice non lo sa (`null`, che non è `false`): sono `autore.nome`, `risorsa_nome` e `per_me` del backoffice, e ognuna è `null` quando il backoffice dà `null` o non manda la chiave; di `autore` passa solo il nome; una delle tre con una forma che il contratto non ammette (un `autore` senza `nome`, un numero al posto di un testo, un `per_me` che non è un booleano) è un errore (5xx), qui e in `PATCH /cornice/notifiche/{id}/lettura`, mai una chiave tolta in silenzio; dalla `v1.11.0` `ids` sono gli id che servono ad aprire la risorsa della notifica, per chiave (`{"id": "…"}` per un contatto, `{"persona_id": "…"}` per una nota legata al solo contatto): di `dati` del backoffice passano i soli id del percorso che la notifica apre — quello che il registro dà al suo tipo, fra le righe della sua app (`{id}`, `{persona_id}`) —, e solo con un valore che ha la forma di un id (un testo di lettere, cifre, `-` e `_`, da 1 a 64): gli altri id, il resto di `dati` e `soggetto` non arrivano al browser; dalla `v1.13.0` un tipo può avere più percorsi, e gli `ids` sono quelli del primo che `dati` soddisfa per intero (per una nota di un'opportunità `{"trattativa_id": "…"}`, per una legata alla sola azienda `{"organizzazione_id": "…"}`: la regola è `idsDellaNotifica`, più sotto); una notifica di un tipo che nel registro non ha una destinazione, senza `dati`, o con un `dati` che non è un oggetto, ha `ids` vuoto (`{}`) e non è un errore, e dalla `v1.13.0` lo ha vuoto anche una il cui percorso non chiede un id (un'attività, che apre «Da fare»): se una notifica ha una destinazione lo dice `destinazioneDellaNotifica`, non `ids`; `aggiornati_il` è l'istante in cui la parte server ha cominciato a leggere l'elenco, prima di chiamare il backoffice, in UTC e nella forma del segno dei dati della cornice (`2026-10-09T21:31:05.123456Z`): l'elenco è almeno fresco quanto quell'istante; dalla `v1.12.0` `workspace` è lo slug del workspace della sessione, quello col cui gettone l'elenco è stato letto: lo dice la parte server, e non segue niente di ciò che manda il browser (la pagina che chiede può essere rimasta su un altro workspace); dalla `v2.4.0` `persona` è l'email della persona della sessione, quella di cui sono le notifiche, presa allo stesso modo: in una scheda rimasta ferma la cornice sa così che l'elenco non è di chi mostra, non lo mostra e ricarica la pagina; dalla `v5.120.0` (voce #5212) `funzione`, la nomina di Project che chi legge ha perso, da `dati.funzione`: solo un codice di lettere minuscole e `_` fino a 40 caratteri, se no null |
| `PATCH /cornice/notifiche/{id}/lettura` con `{letta}` | `{data: {id, letta}, segnata_il}`: segna letta (`true`) o non letta (`false`) quella notifica, e `letta` è ciò che il backoffice ha segnato; dalla `v1.12.0` `segnata_il` è l'istante preso dopo la risposta del backoffice, nella forma di `aggiornati_il`: la cornice lo confronta con l'istante dell'elenco — un elenco letto fin lì può dare la notifica ancora da leggere —, e una risposta che non è un 200 non lo porta; senza `letta`, o se non è un booleano, 422 `{errore: "dati_non_validi"}`; una notifica che non c'è, o di un'altra persona, 404 `{errore: "non_trovato"}`; un `id` che non è fatto di lettere, cifre, `-` e `_` (64 al più) non ha rotta: 404 |
| `POST /cornice/notifiche/letture` con `{fino_a, workspace, persona}` | `{data: {fino_a, altre}, segnate_il}`: segna lette le notifiche della persona nel workspace nate fino a `fino_a` compreso, anche quelle oltre la prima pagina; dalla `v1.22.0` la cornice manda in `fino_a` l'istante dell'ultima azione più recente fra le notifiche caricate: il backoffice segna quelle nate fino a lì, cioè tutte le caricate — ognuna è nata prima della sua ultima azione — e nessuna nata dopo il caricamento; `fino_a` è un istante con data, ora coi secondi (sei decimali al più) e fuso (`2026-10-08T10:00:00.000Z`, o `+02:00` al posto di `Z`), com'è la `creata_il` di una notifica, e quello della risposta è l'istante del backoffice, in UTC; il backoffice ne segna al più 5000 per chiamata e dice se ne restano: la parte server lo richiama con lo stesso `fino_a` finché ne restano, entro due tetti — al più 5 chiamate al backoffice per richiesta (25.000 notifiche), e nessuna chiamata nuova passati 10 secondi dall'arrivo della richiesta; `altre` è `false` quando il backoffice ha detto che non ne restano, e `true` quando un tetto ha fermato i richiami e ne restano ancora: non è un errore, e la stessa richiesta, ripetuta, continua da lì; `segnate_il` è l'istante preso dopo l'ultima risposta del backoffice, sull'orologio della parte server e nella forma di `aggiornati_il`: ciò che è stato letto prima di quell'istante può non sapere di questa lettura; `workspace` è lo slug del workspace della pagina che chiede (quello dei dati della cornice): se non è quello della sessione — da un'altra scheda la persona è entrata in un altro workspace — 409 `{errore: "workspace_diverso"}`, e non si segna niente; `persona` è l'email di chi quella pagina mostra (dalla `v2.5.0`; così la manda la cornice fino alla `v2.5.1`, e dalla `v2.6.0` la dice nell'intestazione `Persona`, come nelle altre tre richieste): se non è quella della sessione — la sessione è passata a un'altra persona, con la pagina rimasta ferma — 409 `{errore: "persona_diversa", persona: ""}`, senza chiamare il backoffice, e non si segna niente (fino alla `v2.11` `persona` era l'email della sessione); senza la chiave `persona` conta l'intestazione `Persona`, e senza né l'una né l'altra, dalla `v2.13.0`, 422 `{errore: "persona_mancante", persona: ""}`, senza chiamare il backoffice, e non si segna niente (fino alla `v2.12` valeva come prima); dalla `v2.5.1` una `persona` che c'è e non è un testo — un numero, un booleano, una lista, un oggetto, anche `null` — non vale come assente: 422 `{errore: "dati_non_validi"}`, senza chiamare il backoffice, e non si segna niente; dalla `v2.6.0` la persona si guarda prima del workspace e degli altri controlli della rotta, come sulle altre tre (sotto la tabella); senza `fino_a` o senza `workspace`, o se `fino_a` non ha quella forma, o se quell'istante non esiste, 422 `{errore: "dati_non_validi"}`; se il backoffice non risponde in tempo, risponde un errore, o risponde senza `altre` o con un `altre` che non è un booleano, alla prima chiamata o a un richiamo, è un errore (5xx) senza `segnate_il`, anche se può averne segnate: ripetere la stessa richiesta non cambia ciò che è già segnato; la rotta tiene il blocco della sessione per tutta la sua durata, e se un'altra richiesta della stessa sessione lo tiene per più di 3 secondi risponde 503 con `Retry-After: 1`, senza chiamare il backoffice; arrivata alla rotta passati 10 secondi dall'arrivo della richiesta risponde 503 `{errore: "fuori_tempo"}` con `Retry-After: 1`, anche lei senza chiamare il backoffice; il blocco dura 20 secondi da quando è preso, coi tempi di partenza, e una richiesta che i middleware del frontend tengono più a lungo prima della rotta ci arriva a blocco scaduto (vedi «Le notifiche») |
| `POST /cornice/ricerca` con `{q}` | `{data: [{tipo, id, titolo, contesto}], workspace, persona}`: ciò che il backoffice trova nel workspace cercando `q`, coi tipi e nell'ordine del backoffice, la prima pagina (oggi, col loro `tipo`: le schede `board.scheda`, i contatti `crm.persona`, le aziende `crm.organizzazione`, le opportunità `crm.trattativa` e i membri del workspace `workspace.membro`, poi le board `board.board` e le aree `board.cartelle` per titolo; la fonte di un modulo c'è solo se il suo prodotto è attivo nel workspace, i membri ci sono in ogni workspace, e la cornice li mostra dalla `v1.17.0`); dalla `v1.15.0` ogni risultato porta `contesto`: `null`, oppure un oggetto coi testi che aiutano a riconoscerlo: di ciò che il backoffice dà passano le sole chiavi che il registro dice per il tipo del risultato (`board` e `lista` di una scheda, `organizzazione` e `ruolo` di un contatto, `pipeline` e `fase` di un'opportunità), coi soli valori di testo non vuoti; una chiave che il registro non dice per quel tipo resta nella parte server; dalla `v1.17.0` di un membro del workspace passa il `ruolo`, che è un codice (`proprietario`, `amministratore`, `membro`), e dalla `v4.27.0` anche l'`email`, del solo membro: l'email di un contatto del CRM non esce mai (fino alla `v4.26.1` di un membro passava il solo `ruolo`); dalla `v1.18.0` di un'opportunità passa anche `esito` (`aperta`, `vinta` o `persa`), com'è arrivato: quali esiti si mostrano lo sa la cornice; dalla `v1.12.0` `workspace` è lo slug del workspace della sessione, quello col cui gettone la ricerca è fatta: lo dice la parte server, e non segue niente di ciò che manda il browser (la pagina che cerca può essere rimasta su un altro workspace); è lì che la cornice apre un risultato, e una risposta senza `workspace` per lei è un errore della ricerca; `q` è la parola cercata e si legge solo dal corpo JSON, mai dall'indirizzo: da 2 a 100 caratteri senza gli spazi ai bordi (la cornice manda i primi 100), altrimenti 422 `{errore: "dati_non_validi"}`, e così se non è un testo o sta solo nell'indirizzo; fino alla `v1.7.0` la ricerca era una GET con la parola nell'indirizzo: dalla `v1.8.0` una GET a `/cornice/ricerca` non ha una rotta e non arriva al backoffice — risponde 405, o ciò che il frontend risponde a un indirizzo senza rotta se ha una rotta di ripiego (`Route::fallback`) —, e un test del frontend che la chiama passa alla POST; una scheda aperta prima dell'aggiornamento cerca ancora con la GET finché non si ricarica: riceve quella risposta e mostra l'errore della ricerca; dalla `v1.15.0` anche dal server del modulo al backoffice la parola viaggia nel corpo: la parte server chiama `ricerca.crea` (`POST /v1/ricerca` con `{q}`), e l'indirizzo di quella richiesta non porta query; se il backoffice frena le ricerche della persona (`429` `troppe_richieste`) la rotta risponde `429` `{errore: "troppe_richieste", persona}` (`persona`, dalla `v2.5.0`: l'email della persona della sessione, di chi è il freno) con `Retry-After`, i secondi che il backoffice ha detto, e la cornice mostra l'errore della ricerca; dalla `v1.16.0` per quei secondi, al più 60, non manda altre ricerche, qualunque cosa la persona scriva, e allo scadere non riprova da sola: parte la prima parola che la persona scrive dopo; il freno vale finché la cornice resta montata: un caricamento di pagina la rifà, e così un cambio di workspace con `LayoutDellaCornice`, e da lì la prima parola parte anche dentro quei secondi; dalla `v2.4.0` `persona` è l'email della persona della sessione, quella per cui la ricerca è fatta: viene dalla sessione, e la cornice non mostra i risultati di un'altra persona |
| `GET /cornice/assistenti` | `{data: [{agente, stato}], workspace}`: gli assistenti del workspace come li dà assistenti.attivazioni.elenca, solo il codice (`zed`, `kai`…) e lo stato (`attivo`, `spento`, `sospeso`), senza canali né chiavi, e lo slug del workspace della sessione (dalla `v5.57.0`, #4797; fino alla voce #5050 la risposta restava 60 secondi nella sessione, e da lì ogni richiesta legge il backoffice: «Attiva» e «Disattiva» stanno in zr-home, su un'altra sessione). Dalla voce #5050 la cornice la chiede una volta per workspace finché la pagina vive, e solo nella barra di un modulo che nel registro ha un assistente: le pagine dopo mostrano subito la sezione di prima, senza scheletro, e niente è scritto nel browser. Dopo «Attiva» o «Disattiva» in Azienda › Agenti zr-home chiama `assistentiCambiati()` (dall'ingresso della cornice) prima della visita che porta alla pagina dopo — in `onBefore`, o prima di `router.post`, non in `onSuccess`, quando la pagina dopo è già montata —: la pagina dopo richiede e mostra lo stato nuovo. Un modulo su un altro indirizzo, già aperto in un'altra scheda, lo vede alla pagina caricata di nuovo |

Senza sessione rispondono 401; con la sessione ma senza workspace 403 `{errore: "gettone_senza_workspace"}`, che dalla
`v2.12.0` arriva solo alla persona della sessione (dalla `v2.13.0` una richiesta che non dice la persona riceve prima il 422
`persona_mancante`), e non dice di chi è: a una pagina di un'altra persona risponde prima il 409 `persona_diversa` (sotto la
tabella). Nella `v2.10` e nella `v2.11` il 403
portava `persona`, l'email della sessione. Un backoffice
che non risponde è un errore (5xx), mai un elenco vuoto: dalla `v5.30.0` (#4456) è un 503 `{errore: "backoffice_non_risponde"}`,
senza dati e senza istanti, per ognuna di queste rotte e delle tre del cliente — un timeout, una connessione che cade, un 5xx
del backoffice, una risposta che la rotta non sa leggere —, con una riga `warning` nel log del frontend che dice la rotta e il
tipo dell'errore (`GuastoDelBackoffice`), e non più un 500 dal suo gestore. Un errore 4xx del backoffice che la rotta non
conosce resta un 500: è un difetto, non un guasto. Nel browser non cambia niente: la cornice lo tratta come ogni errore. Il prefisso `cornice/` è di zr-core: il frontend non lo usa per le
sue rotte, e nel suo test delle rotte (`Rotte::senzaGuardia()` di zr-auth) quelle di zr-core non escono, perché hanno la
guardia.

Dalla `v4.23.0` (#3398) le stesse tre rotte delle notifiche ci sono anche per la cornice del cliente, sotto `cornice/cliente/`:
`GET /cornice/cliente/notifiche`, `POST /cornice/cliente/notifiche/letture` con `{fino_a, persona}` e
`PATCH /cornice/cliente/notifiche/{id}/lettura` con `{letta}`. La parte server le gira al backoffice col gettone dell'accesso,
anche senza un workspace nella sessione e mai col gettone di quello che c'è, e il backoffice dà solo le notifiche da cliente. Le
risposte sono quelle della tabella, con due differenze nell'elenco: non c'è `workspace`, e ogni notifica porta anche `azienda`,
il nome dell'azienda di cui la persona è cliente (`workspace_nome` della notifica, `null` se il backoffice non lo dà), e `ids`
solo per una notifica che il backoffice dice da cliente (`spazio_cliente`), un oggetto vuoto per ogni altra. Senza sessione
rispondono 401, a una pagina di un'altra persona 409 `persona_diversa`, col 403 `accettazione_richiesta` come le altre; il 403
`gettone_senza_workspace` qui non c'è. In una sessione col solo gettone di un workspace e senza accesso, quella che apre il
ricevitore di un modulo, rispondono invece 403 `{errore: "gettone_senza_accesso"}` senza chiamare il backoffice: lì zr-auth
manderebbe il gettone del workspace, e l'elenco e le letture sarebbero quelli del workspace.

Dalla `v4.1.0` c'è una quinta rotta, `GET /cornice/foto`: la foto della persona della sessione, letta da
`io.foto.file.mostra` col gettone della persona, per l'`<img>` del suo avatar. L'indirizzo lo danno i dati della cornice
(`persona.foto`, vedi «La parte server»), col `?v=` che cambia quando cambia la foto e `p`, di chi è (un HMAC dell'id
della persona con la chiave dell'app: né l'id né l'impronta). Un `p` che non è della persona della sessione, o che manca,
risponde `404` senza chiamare il backoffice: una scheda rimasta ferma di un'altra persona non mette la foto di chi è entrato
nella cache del browser sotto il suo indirizzo. Altrimenti risponde `200` coi byte, il tipo
(`image/webp`) e l'`ETag` del backoffice, `Cache-Control: private, max-age=300`, `X-Content-Type-Options: nosniff` e
`Cross-Origin-Resource-Policy: same-origin`; a un `If-None-Match` uguale all'`ETag`, `304` senza corpo. Senza foto risponde
`404`, e a ogni altro 4xx del backoffice lo stesso stato (il `429` col `Retry-After` del backoffice), sempre senza corpo e con
`Cache-Control: no-store`. Senza sessione
risponde la guardia di zr-auth, come a ogni GET del gruppo `web`. Un `<img>` non manda le intestazioni della persona: la foto
sta fuori da `StessaPersona` e da `ConWorkspace`, e le regole sulla persona e sul workspace che seguono, scritte per le
quattro rotte, non valgono per lei; risponde solo alla persona della sessione, con la sua foto, anche senza un workspace.
Dalla `v4.2.0` la cornice la mostra: l'`Avatar` del design system (`src`, e `userPhoto` dell'`AppShell`) la mette nell'avatar
della barra e in cima al menu del profilo, con un testo alternativo vuoto perché il nome lo dice l'avatar stesso (`role="img"` e `aria-label`); senza foto, o se non si
carica, restano le iniziali. Una pagina del frontend che mostra la foto della persona usa la stessa
rotta con l'indirizzo che dà `persona.foto`, mai `/cornice/foto` da solo, che senza `p` risponde `404`. `p` non è
un'identità: è lo stesso per la persona in tutto il frontend, e cambia con `APP_KEY` (le schede aperte ricevono il `404` fino
al ricaricamento); senza una chiave dell'app non c'è, e nemmeno la foto. La richiesta della foto non diventa la pagina di
prima della sessione (`url()->previous()`): la rotta la tratta come una richiesta del JS, e per questo un errore che passa
all'handler del frontend (il gettone rifiutato dal backoffice; fino alla `v5.22.0` anche un 5xx) esce come a una richiesta
JSON. Dalla `v5.30.0` un 5xx, o un backoffice che non risponde, è un `503` senza corpo e senza cache, come gli altri errori della
foto, con la riga `warning` delle altre rotte. Con la sessione già
scaduta risponde prima la guardia di zr-auth, che ricorda la foto come pagina dove tornare dopo l'accesso: il rimedio è in
zr-auth.

Dalla `v2.6.0` le quattro rotte hanno una regola sola sulla persona, prima di ogni controllo loro. La richiesta può dire di
chi è la pagina che chiede — nell'intestazione `Persona`, l'email passata da `encodeURIComponent`, o in `persona` nel corpo
JSON — e se quella non è l'email della sessione (la sessione è passata a un'altra persona, con la pagina rimasta ferma) la
rotta risponde 409 `{errore: "persona_diversa", persona: ""}`, senza chiamare il backoffice e senza dati. Dalla `v2.12.0`
`persona` è un testo vuoto, che non è l'email di nessuno: per la cornice vuol dire «un'altra persona», e il JS di una scheda
che non è più di chi è nella sessione non sa chi è entrato (fino alla `v2.11` era l'email della sessione). Se la dice in tutti e due i posti valgono tutti e due: basta che uno non sia quello della sessione. Una persona detta
che non si può confrontare — un valore che non è un testo, anche `null`, o un testo vuoto — è un 422
`{errore: "dati_non_validi"}`: non vale come non detta. Una richiesta che non la dice — né l'intestazione né `persona` nel
corpo: un'intestazione con un altro nome e la query non contano — dalla `v2.13.0` riceve 422
`{errore: "persona_mancante", persona: ""}` e non arriva alla rotta: non legge, non cerca, non segna (fino alla `v2.12`
rispondeva come prima). L'ordine dei
rifiuti è lo stesso per tutte: il 401 della guardia, la persona (prima il 422, poi il 409), il 403
`gettone_senza_workspace`, e solo dopo i 422 della rotta e il 409 `workspace_diverso`; fino alla `v2.11` il 403 veniva prima
della persona. Di chi sono i dati lo dice sempre e solo la sessione: ciò
che la richiesta dice si confronta e basta. Il middleware è `Zeiras\Core\Http\StessaPersona`, sul gruppo delle rotte: zr-core
lo registra da sé.

Dalla `v2.19.0` le rotte della cornice stanno fuori da `SoloDallaPersona` di zr-auth («Resta poi Salva»): il frontend può
accendere `ZR_AUTH_PERSONA_CONTROLLO`, e la ricerca e le letture della cornice non passano da `SoloDallaPersona` (l'impronta in
`X-Zr-Persona` la chiede `StessaPersona`: dalla `v2.21.0` senza è un 409, più sotto). Le protegge
`StessaPersona`, che confronta la persona della pagina con quella della sessione prima della rotta, come `SoloDallaPersona`
fa con l'impronta per le scritture del frontend; a una pagina di un'altra persona la risposta resta il 409
`{errore: "persona_diversa", persona: ""}` di sopra, anche se porta un `X-Zr-Persona`. L'uscita è delle sole rotte
`cornice/*`: le scritture del frontend nel gruppo `web` restano sotto `SoloDallaPersona`. Con zr-core fino alla `v2.18`
l'interruttore acceso dà 409 alla ricerca e alle letture della cornice: prima si aggiorna zr-core, poi si accende.

Dalla `v2.20.0` `StessaPersona` confronta anche l'impronta di zr-auth: un'email può passare da un account a un altro, e con
la sola email una scheda rimasta aperta dell'account di prima leggerebbe e segnerebbe a nome di quello nuovo. I dati della
cornice (`Cornice::dati()`, `subito()`, e quindi `dopo()` e `ridotta()`) portano in `persona.impronta` l'impronta della persona
della sessione (`Persona::impronta()` di zr-auth: un HMAC dell'id della persona, non della sessione — è la stessa in tutte le sue sessioni —, né l'id né l'email; `null` per una sessione senza id), che
la cornice non mostra mai e manda in `X-Zr-Persona` a ogni richiesta `cornice/*`. Un'impronta detta che non è quella della
sessione riceve lo stesso 409 `{errore: "persona_diversa", persona: ""}`, anche con l'email giusta, senza chiamare il
backoffice. Si confronta quando la sessione ne ha una, e si legge come la legge `SoloDallaPersona`: ogni parte fra le virgole
deve essere quella della sessione (le maiuscole o un testo qualunque sono un'altra persona). Dalla `v2.21.0`, con la
sessione che ha un'impronta, una richiesta che non la dice — senza `X-Zr-Persona`, o coi testi `undefined` e `null` che il JS
manda con dati che non la portano — riceve lo stesso 409 `{errore: "persona_diversa", persona: ""}`, come da
`SoloDallaPersona` di zr-auth (fino alla `v2.20` decideva l'email); i 422 della persona restano prima. Con una sessione
senza id (`id` assente o `null`) non si confronta niente, come prima. Dalla `v2.21.1` una sessione con un id che non dà
un'impronta — vuoto, o non un testo — è una persona sconosciuta: ogni richiesta `cornice/*`, letture comprese, riceve lo
stesso 409 senza chiamare il backoffice, e la pagina si ricarica: al più una volta ogni 30 secondi e senza fine, perché la
ricarica non cambia la sessione. È voluto: una sessione così non si sa di chi sia. Il contratto di `/v1` dà sempre un id di
testo. Dalla `v2.23.0` l'impronta decide chi è la persona della pagina: se la sessione ne ha una e la richiesta dice quella,
la richiesta passa anche con un'email che non è quella della sessione (la persona l'ha cambiata da un'altra scheda,
zr-home #2214), e i dati sono sempre quelli della sessione, mentre `persona` nella risposta è l'email che la pagina ha detto (se fosse
un'altra la scheda si ricaricherebbe come per un'altra persona). Con un'altra impronta, o senza, è il 409 di sempre, qualunque email dica,
e senza sessione resta il 401: l'impronta da sola non fa entrare nessuno. L'email decide dove l'impronta non c'è — la
sessione senza id — e dove la sessione non ha un'email da confrontare; i 422 della persona restano prima. Nessuna rotta della
cornice legge l'email detta come dato: l'intestazione `Persona` e `persona` nel corpo li guarda solo `StessaPersona`. La `persona` della risposta è l'email detta solo se è lunga al più 254 caratteri, quanto un'email:
una più lunga passa lo stesso, e la risposta dice quella della sessione. Cambiare
`APP_KEY` cambia tutte le impronte, e annulla le sessioni se non c'è `APP_PREVIOUS_KEYS`: con le chiavi di prima le schede
aperte ricevono il 409 e si ricaricano. Per i test di un
frontend cambia una cosa: un caso che aspetta il 409 da una richiesta con un'altra email e l'impronta della sessione ora
passa, e per provare «un'altra persona» la richiesta porta l'impronta di quella persona (quella di un altro account, cioè
`Persona::impronta()` con un altro `id` nella sessione).
Nel browser la cornice riconosce una persona da email e impronta: con la stessa email e un'altra impronta
si rifà, come con un'altra email. Il frontend che passa all'`AppShell` i dati di `Cornice::dati()` o `subito()` non fa
niente; quello che costruisce `persona` da sé ci aggiunge `impronta` da `Persona::impronta()`. Senza, dalla `v2.21.0`
ogni richiesta della sua cornice riceve il 409 e la pagina si ricarica, al più una volta ogni 30 secondi e senza fine: ogni
ricarica manda l'evento `zr-core:altra-persona`, e la pagina dopo ha di nuovo i dati senza impronta. È il cambio che rompe
chi non manda l'impronta, e prima di passare alla `v2.21.0` si guarda che `persona` la porti (fino alla `v2.20` la sua
cornice restava protetta solo dall'email). Per i test di un frontend che passa alla `v2.21.0` cambia una cosa: un caso che
chiama una rotta `cornice/*` con la sola `Persona`, e una sessione che ha un id (e quindi un'impronta), riceve il 409; ci
aggiunge `X-Zr-Persona` con `Persona::impronta()` della sessione, come fa la pagina (un caso che parte da `call()` la mette
fra le variabili del server, `HTTP_X_ZR_PERSONA`). Si trovano cercando `cornice/` nei test del frontend.
L'impronta è un HMAC con la chiave dell'app (`APP_KEY`): un frontend non la condivide con un
altro modulo, o la stessa persona avrebbe la stessa impronta nei due. Nella `v2.20.0` restavano due limiti dalla parte del
browser (il server confronta sempre l'impronta della sessione), e dalla `v2.20.1` non ci sono più: il layout in due dati
(`LayoutDellaCornice`) riconosce anche lui la persona da email e impronta, e una pagina dell'account di prima, della stessa
email, vale come quella di un'altra persona (con Indietro i dati della cornice di quella pagina non vanno sotto il nome di
adesso, e senza il segno della lettura il layout manda l'evento `zr-core:altra-persona` e ricarica la pagina; il contenuto della
pagina resta del frontend, come con un'altra email); e con due cornici montate insieme, della stessa email
e di due account, ogni richiesta porta l'impronta della cornice che la fa, non quella dell'ultima montata. Resta un limite:
una voce della cronologia salvata prima della `v2.20.0` non ha l'impronta, e con Indietro, la prima volta, la cornice la prende
per un'altra persona (si rifà, o la pagina si ricarica).

La cornice, dalla `v2.6.0`, lo dice in ognuna delle quattro richieste: l'intestazione `Persona` porta l'email di chi la
cornice mostra, passata da `encodeURIComponent` perché un'intestazione porta solo caratteri di Latin-1. L'email non sta mai
nell'indirizzo, e nel corpo di «Segna tutte come lette» non c'è più. Con lei partono in ogni richiesta `Content-Type` e il
gettone CSRF, anche nella `GET` dell'elenco. Così da una scheda rimasta ferma, con la sessione passata a un'altra persona,
nessuna delle quattro legge o segna qualcosa di chi è entrato: nemmeno il clic su una notifica, che fino alla `v2.5.1` la
segnava letta a lui. Fino alla `v2.13` la destinazione di quel clic si chiedeva subito, senza aspettare la risposta, e si apriva solo se arrivava
prima del 409: se il 409 arrivava con la pagina ancora lì, la pagina si ricaricava al posto della destinazione, ed era di chi era
entrato (provato il 13/10/2026 in Chromium 151, con `window.location.assign`, il `naviga` di partenza; riprovato il
14/10/2026 con la `v2.10.0`, in cui quella ricarica la chiede un orologio, su una pagina caricata da più di 30 secondi). Dalla `v2.9.0`
anche questa ricarica ha il tetto delle altre: su una pagina caricata da meno di 30 secondi non parte prima che li compia.
Dalla `v2.11.5`, su quella pagina, il clic aspetta la risposta, e davanti al 409 la destinazione non si apre: niente è
segnato a chi è entrato, e niente si apre con la sua sessione (dalla `v2.9.0` alla `v2.11.4` si apriva). Dalla `v2.10.0`,
se la pagina è ancora lì quando compie 30 secondi, si ricarica allora. Dalla `v2.14.0` il clic aspetta la risposta su ogni
pagina, e davanti al 409 la destinazione non si apre mai.
Un JS di prima della `v2.6.0` rimasto in una
scheda non dice la persona in tre richieste — l'elenco, la ricerca, la lettura con un clic — e prima della `v2.5.0` nemmeno
in «Segna tutte come lette». Fino alla `v2.12` la rotta gli rispondeva come prima, e il suo clic su una notifica la segnava a
chi era entrato; dalla `v2.13.0` gli risponde 422 `{errore: "persona_mancante", persona: ""}`, e non legge né segna niente.
La `persona` vuota è per quel JS: quello della `v2.5.x`, davanti all'elenco, alla ricerca o al clic su una notifica, la prende per
«un'altra persona» e ricarica la scheda, che dopo ha il JS del frontend di adesso; uno di prima mostra l'errore della
campanella o della ricerca finché la scheda non si ricarica. Resta fuori una cosa, i dati della cornice senza l'email della
persona: l'intestazione partirebbe senza un'email, e le quattro rotte la rifiutano: 422 `dati_non_validi` se l'email è un
testo vuoto, 409 `persona_diversa` se manca o è `null` (parte il testo `undefined` o `null`). Elenco, ricerca e letture danno
errore, e la pagina non si ricarica (l'email è obbligatoria nel contratto del backoffice: «La cornice in due dati»). Chi installa la `v2.6.0` guarda due cose. Il JS e la parte server del pacchetto si aggiornano insieme, e la cache
delle rotte si rifà al deploy (`php artisan route:cache`): il confronto di «Segna tutte come lette» non lo fa più il
controller ma la regola delle rotte, e con una cache delle rotte fatta prima dell'aggiornamento, o col JS nuovo davanti a
una parte server fino alla `v2.5.1`, non lo fa nessuno, senza un errore che lo dica. E l'email della persona ora parte in
un'intestazione di ognuna delle quattro richieste, anche della `GET` dell'elenco: uno strumento che registra le intestazioni
delle richieste la tiene, e `Persona` si aggiunge a quelle che oscura. Se invece qualcosa fra il browser e il frontend la
toglie, fino alla `v2.12` la rotta non confrontava e la richiesta valeva come prima; dalla `v2.13.0` è un 422
`persona_mancante` con `persona` vuota, che la cornice prende per «un'altra persona»: la scheda si ricarica, al più una
volta ogni 30 secondi e solo quando parte una richiesta, finché l'intestazione non arriva.

Dalla `v1.14.0`, se la persona non ha accettato i documenti legali in vigore le quattro rotte rispondono 403
`{errore: "accettazione_richiesta", persona}`: il codice e, dalla `v2.5.0`, l'email della persona della sessione
(`persona`: di chi è quell'errore); titolo, dettaglio e documenti mancanti del backoffice restano nella parte server. La cornice lo riconosce e passa allo stato ridotto (vedi «La cornice», al punto «Chi non ha accettato
i documenti legali»); ogni altro errore del backoffice resta quello di prima. Su quelle rotte nessun middleware del
frontend chiama `/v1` senza prendere quel 403: altrimenti al browser, al posto della risposta della rotta, arriva quella di
zr-auth. Da zr-auth `v0.12.17` è un 403 con `codice` e `mancanti`: la cornice lo riconosce lo stesso, dal `codice`, e
passa allo stato ridotto.

### Il cookie del segno

Dalla `v2.11.0` i segni della parte server — `sessione_il` di `Cornice::subito()`, `aggiornati_il` e `sessione_il` di
`Cornice::dopo()`, `aggiornati_il` dei dati interi e dell'elenco delle notifiche, `segnata_il` e `segnate_il` — non vanno
indietro per lo stesso browser, fra server sfasati di cinque minuti al massimo. L'ultimo segno dato sta nel cookie `__Host-zr-core-segno`, e un segno nuovo è
l'orologio della parte server se è più avanti di quello, e altrimenti quello più un microsecondo: con due server del
frontend sfasati, o con l'orologio riportato indietro, la pagina di chi è entrato adesso non vale come una pagina vecchia
(fino alla `v2.10.0` la cornice la scartava, e restava chi c'era prima). Due richieste diverse, una dopo l'altra, non
hanno mai lo stesso segno: lo stesso segno c'è dentro una richiesta, dove due letture nello stesso istante hanno lo
stesso, e in due richieste in volo insieme (sotto, «Che cosa resta»). Anche
`lingua_il` (sotto, «La cornice in due dati»), che è il segno di una di quelle letture.

- **Che cosa porta**: solo l'istante, nella forma dei segni, e la sua firma (un HMAC-SHA256 con la `APP_KEY` del
  frontend): niente della persona né del workspace — né l'email, né un id, né lo slug, né un nome.
- **Gli attributi**: `Path=/`, nessun `Domain` (il prefisso `__Host-` lo lega all'host del modulo), `Secure`, `HttpOnly`,
  `SameSite=Lax`; scade con la sessione (`session.lifetime`, o alla chiusura del browser con `session.expire_on_close`).
  Nel gruppo `web` lo cifra anche `EncryptCookies`, come ogni cookie del frontend; la firma regge anche dove il frontend
  lo esclude.
- **Un cookie che non torna non vale**: manomesso, firmato con un'altra chiave, in un'altra forma, vuoto o mancante, il
  segno è l'orologio, come fino alla `v2.10.0`, e la risposta riscrive il cookie. Senza `APP_KEY` il cookie non c'è, e il
  segno è l'orologio.
- **Al massimo cinque minuti avanti**: il cookie vale solo se è avanti dell'orologio della parte server di cinque minuti
  al massimo. Oltre, il segno è l'orologio, la risposta riscrive il cookie, e nel log resta un avviso che non dice
  l'istante del cookie: uno sfasamento di secondi o di minuti fra i server è assorbito, un server avanti di ore o di anni
  non porta il suo orologio agli altri. Per quel browser, allora, è come fino alla `v2.10.0`: la pagina di chi entra da
  un server indietro di più di cinque minuti può valere come una pagina vecchia.
- **Per l'informativa**: è un cookie tecnico, necessario al funzionamento della cornice; non serve a profilare, non va a
  terzi e non esce dall'host del modulo. Va citato col suo nome e il suo scopo nell'informativa sui cookie del modulo.
- **Che cosa serve**: le risposte che danno un segno lo mettono nella coda dei cookie di Laravel, e lo manda
  `AddQueuedCookiesToResponse`, che sta già nel gruppo `web`: il frontend non scrive niente. Una pagina fuori dal gruppo
  `web` dà i segni senza il cookie, come prima.
- **Che cosa resta**: due richieste in volo insieme leggono lo stesso cookie, e i loro segni sono gli orologi dei loro
  server, nel loro ordine, o lo stesso segno, il cookie più un microsecondo, se il cookie è più avanti di tutti e due; un
  browser che non tiene il cookie — i cookie rifiutati, o un indirizzo `http://`: il prefisso `__Host-` lo
  vuole `Secure`, e su `http://localhost` alcuni browser lo tengono e Safari no (non provato in un browser) — vale come
  prima della `v2.11.0`. I server del frontend devono avere comunque l'ora allineata: un server avanti di cinque minuti al
  massimo porta il suo orologio agli altri, per quel browser, finché l'orologio vero non lo raggiunge, e nel frattempo i
  segni di quel browser avanzano di un microsecondo a richiesta.

## La cornice

Ogni pagina di un workspace sta dentro la `Cornice`. Il frontend dà la pagina, i dati della parte server (`Cornice::dati()`)
e, in un prodotto, il proprio id del registro con le proprie voci; zr-core mette il menu Moduli con gli indirizzi del
workspace, i testi nella lingua della persona e le pagine di account e notifiche su app.zeiras.com. Con `cornice` a `null`
(nessun workspace) la pagina si mostra senza `Cornice`: `dati` è obbligatorio, e la prop condivisa tipizzata
`DatiDellaCornice | null` fa fermare `tsc` a chi se ne dimentica.

```tsx
import { usePage } from '@inertiajs/react';
import { Cornice, type DatiDellaCornice } from '../../vendor/zeiras/zr-core/resources/js';

const { cornice } = usePage<{ cornice: DatiDellaCornice | null }>().props;

cornice === null ? pagina : (
    <Cornice
        dati={cornice}                    // i dati di Cornice::dati(), condivisi dalla parte server
        product="pm"                      // solo nei prodotti: l'id del registro; senza, è una pagina di app.zeiras.com
        nav={[{ group: '…', items: [ … ] }]} // le voci del prodotto, sotto il suo pulsante
        active="board"                    // l'id della voce attiva della barra; null: nessuna
        onLogout={esci}                   // obbligatorio: «Esci» chiude la sessione ovunque, ed è il frontend a farlo
    >
        {pagina}
    </Cornice>
);
```

- **La lingua** è quella dei dati: `it-IT` vale `it`, e una lingua che zr-core non ha è inglese. Le non lette hanno due
  testi, uno per una sola e uno per ogni altro numero: una lingua con più forme di plurale (il polacco, l'arabo) oggi non
  entra con un file solo. Dalla `v1.20.0` ogni lingua ha due file con lo stesso nome: i testi della cornice
  (`resources/lingue/<codice>.json`) e le frasi delle notifiche (`resources/lingue/notifiche/<codice>.json`), che la
  cornice carica quando si apre la campanella (più sotto, «Le notifiche»).
- **«Salta al contenuto»** è il primo elemento della cornice da tastiera, dalla `v1.18.0`: un pulsante davanti alla barra
  laterale e alla barra in alto, che non si vede finché non ha il fuoco. Col primo Tab compare in alto a sinistra, sopra
  la cornice; Invio, Spazio o un clic portano il fuoco al contenuto della pagina, il `main` dell'`AppShell`, e il Tab dopo
  va al primo elemento della pagina invece di rifare tutta la barra. C'è anche nello stato ridotto. Il modulo non deve fare
  niente: non gli serve un `id` sul suo contenuto, e non ne scriva uno suo. Il `main` è quello dell'`AppShell`, anche se il
  frontend ne ha uno suo prima della cornice o intorno a lei. Per chi aggiorna cambiano due cose senza che tocchi niente:
  `.zr-shell` non è più il primo elemento di ciò che la `Cornice` rende (prima c'è il `div` del pulsante), e dopo un salto
  il `main` ha `tabindex="-1"` finché tiene il fuoco. Un test del modulo sul primo figlio della cornice, su `:first-child`
  o sul primo elemento che prende il fuoco va riletto. È provvisorio: l'`AppShell` del design system
  non ha ancora il suo, e la cornice lo fa coi soli pezzi del design system (il `Button`, la classe `zr-visually-hidden`, i
  token); quando l'`AppShell` lo porta questo si toglie, senza che il modulo cambi niente. Dalla `v2.25.2`, in una pagina
  senza niente che prende il fuoco, il contenuto può avere già una fermata sua (il punto qui sotto): senza percorso è il
  `main`, e il salto la trova e non la cambia; col percorso è il `div.zr-main-body`, e il salto dà come prima il fuoco al
  `main`. Dalla `v4.18.0` è il link dell'`AppShell` (richiesta 5 delle richieste al design system), primo nel giro del Tab, col testo della cornice (`skipToContent`): il pulsante di zr-core davanti all'`AppShell` non c'è più, e un test che lo cercava fra i figli del contenitore cerca `.zr-shell > a.zr-skip`.
- **Il contenuto che scorre è una fermata del Tab, se non ha altro**: dalla `v2.25.2`, in una pagina in cui dentro il
  contenuto non c'è niente che prende il fuoco — né collegamenti, né pulsanti, né campi — il contenitore che scorre ha
  `tabindex="0"`: il `main` dell'`AppShell`, o col percorso il suo `div.zr-main-body`; in una pagina `flush` nessuno.
  Chi usa la tastiera lo raggiunge col Tab e lo fa scorrere con le frecce o con PagGiù, cosa che prima non poteva fare
  (axe, `scrollable-region-focusable`). Appena nella pagina compare qualcosa che prende il fuoco la fermata si toglie, e
  quando cambia ciò che scorre si sposta: le fermate del contenuto non sono mai due. Il `main` ha anche un nome, «Contenuto»
  (`aria-label`, nella lingua della cornice, anche dopo un cambio di lingua). Col fuoco da tastiera la fermata ha il
  contorno del design system, 2 px `--focus` all'interno del bordo. Un `tabindex` che il modulo ha già dato al contenitore
  resta com'è, e un `main` del modulo fuori dall'`AppShell` non si tocca. Per chi aggiorna: in una pagina così c'è una
  fermata del Tab in più, dopo la barra in alto (e dopo il percorso, se c'è), e un clic sul contenuto gli dà il fuoco; un
  test del modulo che conta le fermate del Tab in una pagina senza elementi che prendono il fuoco va riletto. Fino alla `v4.16`
  stava nel pezzo dei rimedi; dalla `v4.17.0` lo fa l'`AppShell` da sé (riga 30 delle richieste al design system), col nome
  `mainContent` che la cornice gli dà nella sua lingua e il contorno del suo CSS (`.zr-main[tabindex]:focus-visible`), senza che
  il modulo cambi niente; anche il `main` di una pagina `flush` ha il nome.
- **Il pannello della ricerca è una fermata del Tab**: dalla `v3.6.0`, con la ricerca aperta il pannello dei risultati ha
  `tabindex="0"`, `role="group"` e un nome, «Risultati della ricerca» nella lingua della cornice. Quando i risultati non ci
  stanno il pannello scorre, e dentro niente prende il fuoco (il fuoco resta nel campo, che indica il risultato scelto con
  le frecce): prima chi usa la tastiera non poteva farlo scorrere (axe, `scrollable-region-focusable`). Col Tab dal campo il
  fuoco va al pannello, che scorre con le frecce, e ha il contorno del design system come il contenuto. Un elemento del modulo
  con la classe del pannello non si tocca. Per chi aggiorna: con la ricerca aperta c'è una fermata del Tab in più, dopo il
  campo; un test del modulo che conta le fermate con la ricerca aperta va riletto. Esc col fuoco nel pannello chiude la
  ricerca come dal campo (l'`AppShell` lo fa solo dal campo), e il fuoco va al campo (dalla `v3.10.0`: prima andava al
  documento). Sta nel pezzo dei rimedi (dalla `v3.8.0` in quello della tastiera, che arriva al primo tasto), ed è provvisorio
  come quello del contenuto (è nelle richieste al design system); ha gli stessi limiti di `:focus-visible`. Dalla `v4.18.0` lo fa l'`AppShell` da sé (richieste 129 e 131): la fermata c'è finché il pannello scorre, col nome dei risultati, ed Esc dal pannello lo chiude e riporta il fuoco al campo; il pezzo dei rimedi non lo fa più.
- **Il fuoco nel pannello delle notifiche**: dalla `v1.20.0`, aprendo la campanella — con Invio, con Spazio o col clic — il
  fuoco della tastiera entra nel pannello, sulla linguetta scelta («Per me» all'apertura), come nel menu del profilo. Il
  fuoco si sposta solo all'apertura: quando arriva l'elenco o cambiando linguetta resta dov'è, e dopo «Riprova» o «Segna
  tutte come lette» la cornice non lo riporta sulla linguetta. Quei due pulsanti, premuti, spariscono — con l'errore, o
  con l'ultima non letta —, e dove va il fuoco allora lo decide il browser: di solito esce dal pannello, che resta aperto.
  Esc chiude il pannello e riporta il fuoco sulla campanella, come prima. Dalla `v1.21.0` il fuoco torna sulla campanella
  anche chiudendo il pannello col clic, dove il clic non dà il fuoco a un pulsante (Safari, Firefox su macOS): prima
  restava alla pagina. Lo provano i casi del pacchetto, che imitano un clic che non dà il fuoco: in Safari e in Firefox non
  è provato. A pannello aperto, il clic sull'avatar chiude il pannello e apre il menu del profilo, e il fuoco va sulla
  prima voce del menu, che il `Menu` mette a fuoco da sé: provato in Chrome; in Safari, dove il clic non dà il fuoco
  all'avatar, non è provato. Torna sulla campanella anche dopo il clic su una notifica o su «Vedi tutte», che
  chiudono il pannello ed escono dal documento col fuoco: provato in Chrome, col clic vero; in Safari e in Firefox non è
  provato. A un elemento che lo ha preso — un campo cliccato fuori dal pannello — non si toglie (provato in Chrome). Vale anche
  nello stato ridotto. Il pannello è quello che l'`AppShell` scrive accanto alla campanella: un elemento di una pagina con la stessa
  classe non prende il fuoco. Il modulo non deve fare niente; un test del modulo che apre la campanella e poi guarda
  l'elemento attivo va riletto, e così uno che apre una notifica dal pannello. È provvisorio: l'`AppShell` del design system apre il pannello e lascia il fuoco sulla
  campanella, e la cornice lo sposta da sé, senza toccare il componente; quando l'`AppShell` lo porta questo si toglie,
  senza che il modulo cambi niente. Il rimedio sta in un pezzo a richiesta che la cornice chiede quando si monta (circa
  1,8 KB con gzip, con quelli dei punti sotto), fuori dal JS d'ingresso: se non arriva, la campanella si apre come prima,
  col fuoco sul pulsante. Se non arriva, l'aiuto di Vite manda su `window` l'evento `vite:preloadError`: un frontend che
  a quell'evento ricarica la pagina la ricarica anche per questo pezzo. Dalla `v4.18.0` il fuoco sulla linguetta scelta lo porta l'`AppShell` (richiesta 87), anche senza il pezzo dei rimedi.
- **Tab dentro un dialogo aperto**: dalla `v1.20.0`, con un `Dialog` aperto il fuoco della tastiera resta nel dialogo. Tab
  dall'ultimo elemento torna al primo, Maiusc+Tab dal primo va all'ultimo, e se il fuoco è ancora fuori il primo Tab
  entra. Lo stesso per un `DetailPanel` sotto 720 px, dove è largo tutta la pagina; da 721 px in su Tab esce verso la
  pagina, come vuole la linea guida. Con un dialogo sopra un pannello vale il dialogo, e il dialogo si vede: sotto 720 px
  il CSS del design system mette il pannello un gradino sopra i dialoghi, e la cornice alza il velo di ogni `Dialog` aperto
  a `--z-dialog` + 2, sopra il pannello. Le anteprime (`inline`) non
  trattengono niente, e con un `Menu` aperto dentro il dialogo, o col fuoco in un menu accanto, la cornice non interviene (un menu che sta
  altrove nella pagina, senza il fuoco, non cambia niente); non interviene
  nemmeno se un elemento del dialogo tiene Tab per sé (`preventDefault`), né se Tab è premuto con Ctrl, Alt o Meta.
  Dalla `v3.8.0` il rimedio sta nel pezzo della tastiera, che arriva al primo tasto premuto: un Tab premuto prima, con un
  dialogo aperto, si ferma, e arrivato il pezzo il fuoco va nel dialogo, o dove l'avrebbe portato il browser, anche da un
  elemento fuori dal giro come il titolo del dialogo; gli altri tasti premuti dopo quel Tab, prima del pezzo e col dialogo
  aperto, si fermano e si perdono (dalla `v3.8.1`): un caso che in un dialogo preme Tab e poi scrive aspetta il pezzo fra i due.
  Dalla `v1.21.0`: un `Dialog` che non ha niente su cui fermarsi — senza «×» e senza pulsanti — prende lui il fuoco al
  primo Tab, e Invio non preme più il pulsante della pagina dietro; ciò che sta dentro un elemento `inert`, o dentro un
  `<details>` chiuso, non conta come fermata, tranne il `summary` che lo apre, con ciò che ha dentro; un `iframe`, e un `video` o un `audio` coi
  comandi, contano dove il browser li mette nel giro del Tab. Dalla `v1.22.0`: un `iframe` largo o alto zero — un
  riquadro di servizio, che non si vede — non conta come fermata, e Tab dal pulsante che lo precede torna alla prima
  invece di passare da lì e uscire dietro il velo; e chiuso un `Dialog` che non aveva niente su cui fermarsi, il fuoco
  torna all'elemento che lo aveva prima che il dialogo lo prendesse, se è ancora in pagina e se nel frattempo non lo ha
  preso un altro (provati in Chrome). Se intanto si è aperto un altro dialogo, il fuoco torna solo a un elemento di quel
  dialogo: a un pulsante rimasto dietro il velo no, perché Invio lo premerebbe di nuovo (provato in Chrome). Chiuso poi
  quell'altro dialogo, il fuoco resta alla pagina: al pulsante di partenza non torna (provato in Chrome). Al dialogo che
  ha preso il fuoco resta il `tabindex="-1"` che la cornice gli ha scritto (provato in Chrome), anche se poi guadagna un
  pulsante (questo in un browser non è provato); riaperto, è un elemento nuovo e non lo ha. Il modulo non deve fare niente,
  e non scriva una trappola sua: sarebbero due. Un test del modulo con un `iframe` in fondo a un `Dialog` va riletto: in
  un DOM senza geometria (happy-dom, jsdom) larghezza e altezza sono sempre zero, e lì un `iframe` non è mai una fermata.
  È provvisorio: `Dialog` e `DetailPanel` del design system non trattengono
  ancora il fuoco, e la cornice lo fa da sé, senza toccare i componenti; quando lo fanno loro questo si toglie, senza che
  il modulo cambi niente. Non copre due cose: una pagina senza la cornice, dove un dialogo aperto non trattiene niente, e
  il primo campo in fuoco all'apertura, che resta del modulo. Restano fuori anche tre casi: da dentro un `iframe` i
  tasti sono della sua pagina, e Tab dall'ultimo suo elemento esce dal dialogo (il Tab dopo rientra); gli elementi dentro
  uno shadow DOM non si contano; un `tabindex` maggiore di zero non cambia il giro, che per la cornice è l'ordine del
  documento. E un quarto, provato in Chrome: di un `video` o di un `audio` coi comandi la cornice conta una fermata
  sola, e quando è l'ultima cosa del dialogo i comandi che il browser tiene al suo interno col Tab non si raggiungono.
  Sta nello stesso pezzo a richiesta del punto sopra: se non
  arriva, Tab fa il giro di prima, e sotto 720 px un `Dialog` aperto da un `DetailPanel` resta sotto il pannello. Anche il
  gradino del velo è provvisorio: è uno stile che la cornice scrive sull'elemento, perché il pacchetto non porta un CSS
  suo, e si toglie quando il design system mette i dialoghi sopra il pannello.
- **Menu del profilo e barra dei moduli senza errori di accessibilità**: dalla `v2.22.1`, nel menu del profilo aperto l'avatar
  dell'intestazione è nascosto ai lettori di schermo (`aria-hidden`), perché un'immagine dentro un `role="menu"` non è
  ammessa (axe: `aria-required-children`); il nome e l'email restano scritti accanto. Con il selettore dei workspace o il
  menu Moduli aperto, la barra dei moduli dietro, già nascosta (`aria-hidden`), è anche `inert`: i suoi link non si
  raggiungono col Tab (axe: `aria-hidden-focus`), e chiuso il selettore torna com'era. Dalla `v2.25.0` lo è anche il piede della barra
  laterale, con «Impostazioni»: prima il Tab ci finiva sopra dal selettore aperto, e ora dal selettore resta nel selettore o passa
  a un altro elemento della pagina — il pulsante del menu Moduli, la ricerca —, mai alla barra spenta (il selettore non si chiude da solo quando il fuoco esce: si chiude con Esc, un clic o una scelta). Il modulo non deve fare niente; un
  test del modulo che cerca per ruolo l'avatar del menu del profilo non lo trova più, e uno che col selettore aperto
  raggiunge un link della barra col Tab va riletto. È provvisorio: il menu e la barra sono dell'`AppShell` del design system,
  e la cornice li corregge da sé, senza toccare il componente; quando l'`AppShell` lo porta questo si toglie, senza che il
  modulo cambi niente. Sta nello stesso pezzo a richiesta dei due punti sopra: se non arriva, il menu e la barra restano
  com'erano. Dalla `v4.18.0` l'avatar della testa del menu è `decorative` nell'`AppShell` (richiesta 109), e la barra nascosta e il piede sono `inert` da sé (richiesta 110): i due rimedi sono tolti.
- **Il pannello delle notifiche e la barra in alto senza errori di accessibilità**: dalla `v3.4.0`, nel pannello delle
  notifiche aperto la testa e il piede (un `<header>` e un `<footer>` dell'`AppShell`) hanno `role="none"`: prima axe li
  leggeva come un secondo banner e un contentinfo dentro la pagina (`landmark-banner-is-top-level`,
  `landmark-contentinfo-is-top-level`, `landmark-no-duplicate-banner`, `landmark-unique`). Dalla `v3.8.1`, in una notifica il cui titolo dice già il
  nome di chi ha fatto, l'avatar con quel nome è nascosto ai lettori di schermo (`aria-hidden`): prima il nome si sentiva due
  volte, dall'avatar e dal titolo; dove il titolo non lo dice — una frase senza chi, un nome tagliato — l'avatar resta com'è, e
  un test del modulo che cerca per ruolo l'avatar di una notifica col nome nel titolo non lo trova più. Il nome si cerca intero,
  come la riga lo scrive: l'avatar di «Ada» resta in una notifica di «Adamo». A 720 px o meno, finché la ricerca
  aperta copre la barra in alto — col fuoco nel campo, o coi risultati —, la campanella e il profilo non si vedono e non
  prendono il fuoco (`visibility: hidden` sull'elemento delle azioni, con dentro anche le `actions` che il modulo passa
  all'`AppShell`): prima restavano bersagli coperti a metà dal campo (axe: `target-size`). Dalla `v3.10.0` al Tab si
  mostrano prima che il browser cerchi dove portare il fuoco, e dal campo o dal pannello il Tab arriva alle azioni della barra
  prima del contenuto (#2805: nella `v3.4.0` le saltava); se il fuoco resta nella ricerca si nascondono di nuovo. Dalla `v3.8.1` il fuoco che esce dalla
  ricerca — dal campo o dal suo pannello — verso un altro elemento la chiude, e la parola resta (righe 7 e 90 delle richieste al
  design system); il fuoco che lascia la finestra no. Dalla `v4.7.0` lo fa l'`AppShell` del design system (lotto 0512), e il pezzo
  dei rimedi non lo fa più: prima, a ricerca aperta, mandava un Esc finto al campo. Le azioni tornano, 44×44 px, quando si chiude (Esc, un clic fuori, il Tab
  fuori da campo e pannello, la scelta di un risultato) e il fuoco non è più nel campo. Sopra 720 px non cambia niente. Il modulo non deve fare niente; un test del modulo
  che a 720 px o meno apre la ricerca e poi clicca la campanella va riletto. Il nascondere le azioni è provvisorio,
  come i punti sopra: quando l'`AppShell` lo porta si toglie, e se il pezzo a richiesta non arriva la barra resta com'era. Dalla `v4.18.0` testa e piede sono `div` dell'`AppShell`, senza ruolo (richiesta 124), e la cornice non scrive più niente su di loro.
- **Esc nella ricerca, il cassetto e i menu della barra da tastiera**: dalla `v3.10.0` Esc dal campo della ricerca chiude il pannello e il fuoco resta nel
  campo (#2800): prima l'`AppShell` lo toglieva al campo e finiva sul documento. Un secondo Esc, col pannello chiuso, non svuota
  il campo: la parola resta, e si cancella come si scrive. Col menu a cassetto aperto (a 720 px o meno dalla `v5.141.0`, prima sotto i 1024) Esc lo chiude anche col
  fuoco nel campo della ricerca, che l'`AppShell` lasciava fuori, e il fuoco che era sulle sue voci torna ad «Apri il menu»
  (#2807): prima restava su una voce nascosta. Con un dialogo aperto, o un menu della barra (profilo, campanella, «+», Moduli)
  o il selettore aperti, Esc chiude prima quelli e il cassetto resta; dalla `v3.12.0` resta anche con un Esc dato in un `<dialog>`
  del browser o già gestito dalla pagina (`preventDefault`): si chiude solo il dialogo (riga 136, #2826). Dalla `v4.23.0` lo fa
  l'`AppShell`, per un `<dialog>` aperto con `showModal()`. Aperto con Invio o con lo spazio, il fuoco va alla prima voce del cassetto (col mouse resta
  sul pulsante), anche quando Invio è il primo tasto della pagina (dalla `v4.13.2`, #3329), e finché è aperto il Tab gira fra le voci e «Apri il menu», che lo chiude; da fuori rientra sulla prima voce
  (#2806: prima il Tab usciva verso la ricerca); se la finestra si allarga oltre i 720 px (dalla `v5.141.0`; prima a 1024 px o più) col cassetto aperto, dove il pulsante non
  si vede, il Tab torna del browser. Il menu del profilo, il menu «+» e il pannello delle notifiche si chiudono
  quando il fuoco va — col Tab — a un elemento che non è il loro pulsante né un menu o un pannello della cornice, e il fuoco
  resta dove è andato (#2804: prima restavano aperti), come il selettore dei workspace dalla `v3.8.1`. Il modulo non deve fare
  niente; un test del modulo che dopo Esc nella ricerca cerca il fuoco sul documento, che col cassetto aperto conta le fermate
  del Tab, o che col Tab esce da un menu della barra e lo cerca aperto, va riletto. Sta nel pezzo della tastiera: se Esc è il primo tasto, quello che chiede il pezzo, il fuoco va dove
  andava prima. È provvisorio, finché l'`AppShell` non lo fa da sé. Dalla `v4.18.0` Esc dal campo e dal pannello della ricerca li fa l'`AppShell` (richieste 47 e 131): della cornice resta Esc col cassetto aperto.
- **Il menu a cassetto è una finestra**: dalla `v3.14.0`, a 720 px o meno dalla `v5.141.0` (prima sotto i 1024 px) — dove la barra laterale è un menu a cassetto —
  il cassetto aperto copre la pagina e lo dice: la barra laterale della cornice ha `role="dialog"`, accanto al suo nome; chiuso
  — col pulsante, con Esc o col velo — o con la finestra allargata oltre i 720 px (prima a 1024 px o più), torna senza (riga 111, #2341). Non ha
  `aria-modal`: il pulsante che chiude il cassetto sta nella barra in alto, fuori dal cassetto, e chi usa un lettore di schermo
  col tocco non lo troverebbe più. Un'`aside` della pagina con la stessa classe resta com'è. Il modulo non deve fare niente; un
  test del modulo che col cassetto aperto cerca la barra laterale per ruolo (`complementary`) la trova come `dialog`, e uno che
  cerca il suo dialogo per ruolo ne trova due. Sta nel pezzo dei rimedi, che arriva a cornice montata, anche senza un tasto
  premuto. È provvisorio, finché l'`AppShell` non lo fa da sé.
- **Scelto un risultato, il campo della ricerca si svuota**: dalla `v3.8.1`, aperto un risultato — col clic sulla riga, o con
  Invio sulla riga attiva — il campo della ricerca torna vuoto e la ricerca resta chiusa: prima la parola restava nel campo, e
  ripreso il campo c'erano ancora i risultati di prima. Il campo si svuota come lo svuota chi scrive, e la ricerca si chiude come
  con Esc. Chiusa con Esc o con un clic fuori, o con Invio senza una riga da scegliere, la parola resta. Il modulo non deve fare
  niente; un test del modulo che dopo la scelta di un risultato legge la parola nel campo va riletto. È provvisorio: quando
  l'`AppShell` svuota il campo da sé (riga 60 delle richieste al design system) si toglie, e se il pezzo dei rimedi non arriva
  la parola resta com'era.
- **Scelta una voce del «+» con la tastiera, il fuoco torna al «+»**: dalla `v3.8.1`, scelta una voce del menu «+» con Invio o
  con lo spazio, il menu si chiude, la voce fa la sua parte e il fuoco torna sul «+», come dopo Esc: prima restava alla pagina, e
  il Tab ripartiva dall'inizio. Dalla `v3.11.1` il fuoco va al «+» prima che la voce faccia la sua parte, anche col mouse: un
  dialogo che la voce apre si ricorda chi aveva il fuoco quando si è aperto, e alla chiusura glielo rende (il `<dialog>` del
  browser lo fa da sé). Con la `v3.11.1` lo rende al «+»; prima lo aveva la voce, che esce col menu, e chiuso il dialogo il fuoco
  restava alla pagina (#2822). Se la voce dà il fuoco a un altro elemento — un dialogo che si apre, un campo — resta lì. Se apre
  un `Dialog` del design system senza dargli il fuoco, subito o più tardi (dopo una richiesta), il fuoco non resta sul «+» dietro
  il velo, che Invio premerebbe: va al dialogo, e quando il dialogo se ne va torna al «+». Un `<dialog>` del browser che la voce
  apre più tardi trova il fuoco sul «+», e alla chiusura glielo rende; il fuoco dentro, all'apertura, lo dà il modulo. Il modulo
  non deve fare niente altro. Dalla `v4.7.0` il fuoco al «+» prima della voce lo dà il `Menu` del design system (lotto 0512, riga
  11 delle richieste al design system), anche prima del primo tasto premuto nella pagina, e il pezzo della tastiera non lo fa più;
  il fuoco dal «+» al dialogo che non lo prende resta del pezzo della tastiera, che arriva al primo tasto.
- **Le voci «Presto» fuori dal giro del Tab**: dalla `v3.8.1`, le voci «Presto» della barra laterale e del menu Moduli — che non
  portano da nessuna parte e sono disattivate (`aria-disabled`) — non fermano più il Tab (`tabindex="-1"`), e un lettore di
  schermo le legge «CRM, Presto» e non «CRMPresto»: il nome è quello della voce e lo stato, separati, nella lingua della
  cornice. Una voce che smette di essere «Presto» torna com'era. Il modulo non deve fare niente; un test del modulo che col Tab
  raggiunge una voce «Presto» va riletto. Sta nel pezzo dei rimedi, che arriva quando la cornice si monta: il nome lo sente
  anche chi usa un lettore di schermo col tocco, senza un tasto. Tocca solo le voci della barra laterale: un collegamento della
  pagina con la classe `zr-nav-item` resta com'è. Dalla `v4.17.0` lo fa l'`AppShell` da sé (riga 6 delle richieste al design system),
  prima che arrivi il pezzo dei rimedi, che non lo fa più: il nome è il testo della voce, con una virgola che non si vede, e la
  voce non ha più un `aria-label`.
- **Home, Fine e il Tab nel selettore dei workspace**: dalla `v3.8.1`, col selettore «Azienda › workspace» aperto Home porta il
  fuoco alla prima voce e Fine all'ultima (prima non facevano niente; le frecce le muove l'`AppShell`), e il fuoco che va a un
  elemento fuori dal selettore — col Tab, verso la barra laterale che resta nascosta finché il selettore è aperto — lo chiude, e
  resta dove è andato. Fra le voci e il pulsante del selettore, o quando il fuoco lascia la finestra, il selettore resta aperto.
  Home e Fine premuti come primo tasto, prima che arrivi il pezzo della tastiera, fanno scorrere anche la pagina. Dalla
  `v3.10.0` Home e Fine fanno lo stesso nel menu del profilo e nel menu «+», fra le voci che non sono spente (#2802); dalla
  `v4.8.0` lì, e in ogni `Menu` della pagina, lo fa il `Menu` del design system (lotto 0513, richiesta 132), e il pezzo della
  tastiera lo tiene solo nel selettore dei workspace. Il modulo non deve fare niente. Sta nel pezzo della tastiera, ed è provvisorio: quando l'`AppShell` lo fa da sé (riga 48 delle
  richieste al design system) si toglie. Dalla `v4.18.0` lo fa l'`AppShell` da sé (richiesta 48), e il pezzo della tastiera non lo fa più.
- **Le linguette del pannello delle notifiche con le frecce**: dalla `v3.10.0`, nel pannello delle notifiche aperto, col fuoco
  su «Per me» o su «Tutte», la freccia a destra o a sinistra passa all'altra linguetta e la sceglie, Home va alla prima e Fine
  all'ultima (#2803: prima le frecce non facevano niente); con Alt, Ctrl o Meta restano del browser. Nel giro del Tab resta la sola linguetta scelta, anche quando la
  sceglie un clic: prima il Tab si fermava su tutte e due. Il legame fra la linguetta e ciò che mostra (`aria-controls`) non c'è
  ancora: è struttura dell'`AppShell` (riga 133 delle richieste al design system). Il modulo non deve fare niente; un test del
  modulo che col Tab passa da «Per me» a «Tutte» va riletto. Sta nel pezzo della tastiera, ed è provvisorio: quando l'`AppShell`
  lo fa da sé si toglie. Dalla `v4.18.0` lo fa l'`AppShell` da sé (richiesta 133), con `aria-controls` verso il pannello che mostrano.
- **Quanti risultati, a chi usa un lettore di schermo**: dalla `v3.10.0`, a ricerca finita una zona di stato nascosta alla
  vista dice quanti risultati la ricerca mostra, «Risultati: 12» nella lingua della cornice (#2801): prima la zona
  dell'`AppShell` diceva «Sto cercando…» e spariva coi risultati, senza dire quanti erano. È un paragrafo in fondo al documento
  (`role="status"`, classe `zr-visually-hidden`) che resta lì e si svuota a ogni ricerca che parte. Se la ricerca si chiude prima
  che arrivi la risposta, il numero si dice lo stesso: tacere costerebbe al pezzo della ricerca più del suo tetto. Il modulo non deve fare
  niente; un test del modulo che conta gli elementi `role="status"` della pagina va riletto. Sta nel pezzo della ricerca, ed è
  provvisorio: quando l'`AppShell` tiene da sé una zona col numero (riga 134 delle richieste al design system) si toglie. Dalla `v4.18.0` la zona è dell'`AppShell` (richiesta 134), sotto il campo, e tace senza risultati, che dice il pannello; la cornice le dà il testo («Risultati: {n}») dal pezzo della ricerca. La zona figlia di `body` non c'è più: un test del frontend la cerca in `.zr-search > [role="status"]`.
- **L'opzione attiva della ricerca in vista**: dalla `v3.10.0`, con le frecce giù e su nel campo della ricerca l'opzione attiva
  scorre in vista nel pannello dei risultati, quanto basta (#2799): prima il pannello restava fermo e dopo le prime righe
  l'opzione scelta era fuori vista. Il modulo non deve fare niente. Sta nel pezzo della tastiera, ed è provvisorio: quando
  l'`AppShell` lo fa da sé (riga 135 delle richieste al design system) si toglie. Dalla `v4.18.0` lo fa l'`AppShell` (richiesta 135): tornando alla prima riga porta in cima il pannello.
- **I collegamenti della barra laterale passano da `naviga`**: dalla `v2.25.0`, un clic semplice col tasto sinistro su Dashboard, su
  un modulo o su «Impostazioni» — i collegamenti della barra laterale — con un indirizzo di questa origine chiama
  `naviga(indirizzo)` e il browser non lo segue: senza, il clic è un link vero e ricarica la pagina intera anche dentro lo stesso
  modulo. È la `naviga` della cornice (la stessa dei suoi altri indirizzi: un frontend che naviga da sé la
  passa già). Col tasto centrale o destro, con Ctrl, Cmd, Maiusc o
  Alt, con un indirizzo di un'altra origine o con un clic già gestito da altri, il clic resta del browser. Il modulo non deve fare
  niente; un test che clicca una voce della barra e guarda `location` o `naviga` va riletto. Se il frontend dà anche `onNavigate`,
  una voce con un indirizzo li chiama tutti e due: `onNavigate` con l'id, come prima, e `naviga` con l'indirizzo al posto della ricarica. Fino alla `v4.16` lo
  faceva la cornice, nel pezzo a richiesta dei punti sopra. Dalla `v4.17.0` lo fa l'`AppShell` con `navigate` (righe 27 e 98 delle
  richieste al design system), a cui la cornice dà la sua `naviga`: vale anche se il pezzo non arriva, una `naviga` data dopo, a
  cornice montata, prende il posto di quella di prima, e ogni cornice usa la sua. «Già gestito da altri» vuol dire gestito
  prima che il clic arrivi all'`AppShell`: un ascolto sul collegamento, o in cattura. Il modulo non cambia niente.
- **Anche i collegamenti del percorso passano da `naviga`**: dalla `v3.6.0`, le voci del percorso con un indirizzo di questa
  origine fanno come quelle della barra laterale, con le stesse eccezioni (tasti, altre origini, clic già gestiti). La voce
  senza indirizzo (`#`) la ferma l'`AppShell`, e l'ultima, la pagina, non è un collegamento. L'`AppShell` chiama ancora
  `onCrumb(voce, indice)`, ma senza l'evento: **non navigate da `onCrumb`**, perché il browser segue già il link, e con
  `naviga` la visita partirebbe due volte. `onCrumb` resta per ciò che non è navigare (una misura, un registro). È provvisorio
  come il punto sopra: quando l'`AppShell` dà l'evento a `onCrumb` (è fra le richieste al design system) si toglie. Dalla `v4.18.0` l'`AppShell` dà l'evento a `onCrumb(voce, indice, evento)` e il clic semplice passa da `navigate` (richiesta 130), anche senza il pezzo dei rimedi: un `onCrumb` che vuole gestire la voce da sé chiama `evento.preventDefault()`, e allora `naviga` non parte. Il tipo di `onCrumb` delle tre cornici ha il terzo argomento.
- **I menu della barra in alto sopra il pannello di dettaglio**: dalla `v3.6.0`, il menu del profilo e il pannello delle
  notifiche, aperti, salgono di un gradino sopra un `DetailPanel` non modale (uno stile sull'elemento, `z-index:
  calc(var(--z-dialog) + 1)`): prima finivano sotto il pannello, e col pannello aperto «Esci» non si cliccava col mouse (da
  tastiera sì). Restano sotto i dialoghi e sotto il cassetto del menu; sotto i 720 px il pannello è a tutto schermo e copre la
  barra come prima. Il modulo non deve fare niente. È provvisorio: quando il design system mette i menu della barra sopra il
  pannello (è fra le richieste al design system) si toglie. Sta nello stesso pezzo a richiesta dei punti sopra: se non arriva,
  i menu restano sotto il pannello.
- **Il menu Moduli** incrocia il registro con lo stato dei prodotti nel workspace: un prodotto `attivo` porta a
  `<indirizzo>/w/<slug>`. Uno `disponibile` non è attivo lì, e dalla `v2.25.0` non porta più alla sua pagina «non attivo nel
  workspace»: porta a Impostazioni › Moduli (`moduli` nei dati, vedi «La parte server») se la persona amministra il workspace.
  Agli altri, dalla `v3.2.3`, la voce non si mostra: chi non può attivare un modulo non lo vede spento, come nella griglia
  della Home (regola #2209; fino alla `v3.2.2` era una voce senza collegamento, senza «Presto»: il design system non ha un
  segno «non attivo», riga 78 delle richieste). Restano due tipi di voce: quella del modulo aperto, perché senza la sua voce
  l'`AppShell` toglierebbe tutto il menu Moduli, e quelle dei prodotti «Presto» del registro, che non sono spenti ma futuri. È «Presto», senza
  indirizzo, un prodotto che il registro dà «Presto», che il backoffice dà `in_arrivo` (o in uno stato che zr-core non
  conosce) o che non elenca. La Dashboard porta
  sempre a `https://app.zeiras.com/w/<slug>`.
  Dalla `v1.10.2` il menu si chiama «Moduli» («Modules», «Módulos»); prima era «Prodotti». Con la stessa versione
  cambiano altri due testi, che un frontend può avere nei suoi test: l'aiuto della ricerca, allora «Cerca in tutti i
  moduli: scrivi almeno 2 caratteri.» (prima «Cerca in tutti i prodotti: scrivi almeno 2 caratteri.»; dalla `v1.12.0`
  dice altro: vedi «La ricerca»), e il titolo che
  `titoloDellaNotifica` dà a `com.zeiras.app.modificata`, «Un modulo è stato attivato o disattivato» (prima «Un'app del
  workspace è stata attivata o disattivata»); lo stesso in inglese e in spagnolo. I nomi nel codice — la prop `product`,
  il file `prodotti.json`, la chiave `prodotti` dei dati — non cambiano.
- **La voce attiva** della barra è quella che ha l'id dato in `active`; senza `active`, o con `active` vuoto, è la
  Dashboard — tranne nello stato ridotto su una pagina di un modulo, dove nessuna voce è segnata (più sotto, «Chi non ha
  accettato i documenti legali»). Una pagina che non
  sta sotto nessuna voce lo dice con `active={null}`: nessuna voce è segnata, né la Dashboard né una voce del prodotto,
  e non serve inventare un id che la barra non ha. Il prodotto aperto lo dice `product`, non `active`: con `null` il suo
  pulsante resta com'è.
- **Il selettore «Azienda › workspace»** in cima alla sidebar elenca le aziende dei dati coi loro workspace, nell'ordine
  in cui arrivano; scegliere un workspace porta allo stesso prodotto nel workspace scelto (`<indirizzo>/w/<slug>`), o alla
  Dashboard da una pagina di app.zeiras.com. Senza aziende, o se il workspace dei dati non sta in nessuna, il workspace
  resta testo. In fondo al selettore c'è «Nuovo workspace» quando `nuovo_workspace` è `true` nell'azienda del workspace
  dei dati (dalla `v1.9.0`): apre `https://app.zeiras.com/w/<slug>/nuovo-workspace`, con lo slug del workspace dei dati, ed
  è una pagina di app.zeiras.com da ogni prodotto. Il dialogo è di zr-home, e se la persona può davvero lo decide il
  backoffice (`io.workspace.crea`): la cornice mostra solo la strada. Un frontend non deve fare niente per averlo. Senza
  `nuovo_workspace` nei dati, o con `false`, il pulsante non c'è. Sopra, dalla `v5.147.0` (#5285), c'è «Impostazioni del
  workspace», un link a `https://app.zeiras.com/w/<slug>/impostazioni`, per chi amministra il workspace: c'è quando nei dati c'è
  `moduli`, e quindi non per un membro, per un ospite o nella cornice ridotta. Un clic semplice da una pagina di
  app.zeiras.com passa da `naviga`; dagli altri moduli, e con Ctrl, lo segue il browser. Ogni workspace ha il pallino del suo colore:
  quello che il workspace ha scelto (`colore` nei dati, dalla `v3.6.0`); se non ne ha scelto uno, lo decide zr-core
  dall'`id` del workspace, con una regola sola. Lo stesso workspace ha lo stesso colore
  in ogni prodotto, per ogni persona e a ogni visita: cambiargli nome, slug o posto nell'elenco non glielo cambia, sceglierne
  un altro sì. I colori sono pochi, i toni che il design system ammette per un workspace, quindi due workspace possono avere lo stesso: il colore
  aiuta a riconoscere un workspace, non lo distingue da tutti gli altri. Nel tipo `DatiDellaCornice` l'`id` di un workspace
  è facoltativo: un workspace senza `id` e senza un colore scelto non ha un colore suo, e il suo pallino è quello che il
  design system mette da sé.
- **La campanella** mostra le non lette dei dati (`non_lette`), «99+» oltre 99, e mai meno delle non lette dell'ultimo
  elenco che il pannello ha caricato, finché i dati non sono stati letti dopo quell'elenco (una notifica può essere
  arrivata dopo che la parte server le ha contate). Dalla `v1.12.0` le non lette di un elenco contano solo se l'elenco è
  del workspace dei dati della pagina, o se la parte server non dice di quale workspace è: con due schede su due workspace
  la scheda rimasta indietro riceve l'elenco di quello in cui la persona è entrata per ultimo, le sue non lette non sono
  quelle della pagina, e la campanella mostra il numero dei dati. Vale coi dati che portano `non_lette`, come li dà
  `Cornice::dati()`: con dati scritti a mano senza `non_lette`, che il tipo ammette, la pagina non ha un numero suo, e la
  campanella conta le non lette che il pannello ha caricato, di qualunque workspace sia l'elenco. Coi dati letti dopo — una visita dopo, se il frontend tiene montata la
  cornice — vale il loro numero, anche quando è lo stesso di prima: dopo «Segna tutte come lette» la campanella non ha un
  numero, e alla visita dopo mostra quello dei dati. La cornice confronta i segni e non torna a dati più vecchi: ogni
  lettura dei dati ha il suo (`aggiornati_il`), e le due rotte delle notifiche dicono quando l'elenco è stato letto e
  quando la lettura è stata segnata. Dati dello stesso workspace letti prima di quelli che la cornice ha — la pagina
  ripresa dalla cronologia con Indietro e Avanti del browser, una risposta che arriva tardi — non li sostituiscono: restano
  il numero, il nome del workspace e tutto ciò che viene dai dati più recenti. Vale per la cornice, non per la pagina:
  quella ripresa dalla cronologia ha i suoi dati di allora, e se li usa nel suo contenuto o nel percorso (`crumbs`) mostra
  quelli di allora, accanto alla cornice coi più recenti. E dopo «Segna tutte come lette» una risposta letta prima del
  clic — una visita già partita, o una pagina che il `prefetch` di Inertia tiene — non rimette il numero.
  Vale dove la cornice resta montata, sotto il layout della cornice: con la cornice montata da ogni pagina quella nuova
  non sa niente di prima, e Indietro porta ancora il numero di allora. I segni vengono dall'orologio della parte server: i
  server del frontend devono avere l'ora allineata. Coi dati senza il segno la cornice non ha niente da confrontare: i
  dati sono nuovi quando è nuovo l'oggetto, e vale ciò che dà la pagina, se è della persona che la cornice mostra (di
  un'altra, dalla `v2.8.0`, la pagina si ricarica: vedi «La cornice in due dati»). Per il lettore di schermo la campanella si
  chiama col suo numero («Notifiche, 3 non lette»), e con una sola al singolare («Notifiche, 1 non letta»). Dalla `v4.17.0`
  il singolare lo fa l'`AppShell` col testo `unreadOne` della cornice (riga 13 delle richieste al design system), e il pallino
  di ogni notifica non letta nel pannello dice la sua, «non letta», qualunque sia il numero sulla campanella (fino alla
  `v4.16` seguiva il numero: «non lette» con più di una).
- **Le notifiche** si caricano a ogni apertura della campanella, da `GET /cornice/notifiche`: ognuna col titolo del suo
  tipo nella lingua («Nuova scheda», «Una persona è entrata nel workspace») e l'ora corta nella lingua («5 min fa», «ieri»,
  «1 ott»; corta dalla `v3.6.0`). Dalla `v1.22.0` una notifica che racconta più azioni mostra l'ora dell'ultima, non quella della prima. Il titolo
  lo dice `tipo`, e i
  titoli stanno nelle lingue di zr-core, uno per ogni tipo di evento del contratto, tranne uno che il contratto ha dal
  12/10/2026 e che non genera notifiche (più sotto): una notifica di un tipo che zr-core non
  conosce, o senza `tipo`, ha il titolo di ripiego («Novità nel workspace»), mai il codice del tipo. Un tipo di notifica
  nuovo vuole una versione nuova di zr-core per avere il suo titolo: fino ad allora si legge il ripiego. Dalla
  `v1.11.0` hanno un titolo anche le nove notifiche del CRM (contatti, pipeline, note, aziende): «Nuovo contatto»,
  «Pipeline modificata», «Nota eliminata», «Nuova azienda»; e le tre delle viste salvate di una board, di Project
  Management: «Nuova vista», «Vista modificata», «Vista eliminata». Con quelle i titoli erano 31, uno per ogni tipo di
  evento del contratto pubblicato l'11/10/2026. Per quel contratto i dodici tipi nuovi non generano ancora notifiche per i
  colleghi: titoli e destinazioni sono pronti per quando il backoffice le manderà. Dalla `v1.12.0` hanno un titolo altri
  nove tipi del CRM: i cinque eventi di opportunità e attività («Nuova opportunità», «Opportunità modificata», «Nuova
  attività», «Attività modificata», «Attività eliminata») e le quattro notifiche che il CRM manda a chi diventa
  responsabile («Ti è stato assegnato un contatto», «Ti è stata assegnata un'azienda», «Ti è stata assegnata
  un'opportunità», «Ti è stata assegnata un'attività»). Queste quattro non sono eventi: il loro `tipo` arriva senza
  `com.zeiras.` davanti (`crm.persona.assegnata`, `crm.organizzazione.assegnata`, `crm.trattativa.assegnata`,
  `crm.attivita.assegnata`), e la chiave del titolo è `notificationTitle.crm.persona.assegnata`, non
  `notificationTitle.com.zeiras.crm.persona.assegnata`. Nel contratto un'opportunità è una `trattativa`: il titolo usa la
  parola del CRM, come per i contatti e le aziende. Con quelli i titoli erano 40: i 36 tipi di evento del contratto e i
  quattro «assegnata». Per il contratto nemmeno i cinque eventi di opportunità e attività generano ancora notifiche per i
  colleghi: delle nove arrivano le quattro «assegnata», e titoli e destinazioni dei cinque sono pronti per quando il
  backoffice le manderà. Fino alla `v1.12.0` nessuno dei nove apriva una risorsa, e un clic apriva la pagina delle notifiche
  (`https://app.zeiras.com/notifiche`); dalla `v1.13.0` ognuno apre la sua pagina nel CRM (più sotto). Dalla `v1.14.0` ha un titolo anche
  la notifica che Project Management manda a chi viene assegnata una scheda: «Ti è stata assegnata una scheda». Come le
  quattro del CRM non è un evento: il suo `tipo` arriva senza `com.zeiras.` davanti (`board.scheda.assegnata`), e la
  chiave del titolo è `notificationTitle.board.scheda.assegnata`. Con lei i titoli erano 41: i 36 tipi di evento del
  contratto e i cinque «assegnata». Il contratto la elenca dal 12/10/2026: `app` `pm`, nei `dati` il solo `id` della
  scheda, e `risorsa_nome` è il titolo della scheda. Dalla `v1.16.0` ha un titolo anche la notifica che Project
  Management manda a chi viene menzionato in un commento: «Ti hanno menzionato in un commento». Non è un evento nemmeno
  lei: il suo `tipo` è `board.commento.menzione`, senza `com.zeiras.` davanti, e la chiave del titolo è
  `notificationTitle.board.commento.menzione`. Con lei i titoli erano 42: i 36 tipi di evento del contratto, i cinque
  «assegnata» e la menzione. Anche lei è nel contratto dal 12/10/2026: `app` `pm`, nei `dati` l'`id` della scheda e
  `commento_id`, l'id del commento, mai il testo, e `risorsa_nome` è il titolo della scheda. Dal 12/10/2026 il contratto
  ha 37 tipi di evento: il trentasettesimo, `com.zeiras.crm.persona.anonimizzata` (un contatto reso anonimo), non genera
  notifiche e non ha un titolo. I titoli restavano 42: 36 tipi di evento, i cinque «assegnata» e la menzione. Dalla `v2.3.0`
  hanno un titolo i due tipi di evento che il contratto ha dal 13/10/2026 per i motivi di perdita del CRM:
  `com.zeiras.crm.motivo.creato`, «Nuovo motivo di perdita», e `com.zeiras.crm.motivo.modificato`, «Motivo di perdita
  modificato». Con loro il contratto ha 39 tipi di evento e i titoli erano 44: 38 tipi di evento, i cinque «assegnata» e la
  menzione. Dal 14/10/2026 il contratto ha 40 tipi di evento: il quarantesimo,
  `com.zeiras.crm.campo.modificato` (le impostazioni di un campo del CRM cambiate), non genera notifiche e non ha un
  titolo. I titoli restano 44. Dalla `v2.25.3` ha un titolo anche la notifica che il CRM manda quando un consumo porta
  sotto zero il credito di un pacchetto: «Credito sotto zero: cliente da avvisare». Non è un evento: il suo `tipo` è
  `crm.acquisto.scoperto`, senza `com.zeiras.` davanti, e la chiave del titolo è
  `notificationTitle.crm.acquisto.scoperto`; l'evento `com.zeiras.crm.acquisto.scoperto` non genera notifiche e non ha
  un titolo. Con lei i titoli erano 45: 38 tipi di evento, i cinque «assegnata», la menzione e il credito sotto zero. È
  nel contratto dal 24/10/2026: `app` `crm`, nei `dati` l'`id` dell'acquisto e `persona_id`, il contatto, mai il nome, e
  `risorsa_nome` è il nome della voce del catalogo. Dalla `v2.25.4` hanno un titolo anche le due notifiche delle scadenze
  del CRM: il preavviso di una scadenza, al suo responsabile, «Una scadenza si avvicina» (`crm.scadenza.in_preavviso`), e
  il riepilogo del giorno, quando lo stesso giorno i preavvisi sono più di cinque, «Scadenze in preavviso oggi»
  (`crm.scadenze.riepilogo_del_giorno`). Non sono eventi, e il loro `tipo` non ha `com.zeiras.` davanti. Con loro i
  titoli erano 47: 38 tipi di evento, i cinque «assegnata», la menzione, il credito sotto zero e le due delle scadenze. Il
  24/10/2026 il contratto pubblicato non le ha ancora: i nomi li ha fissati il backoffice, e nei `dati` il preavviso porta
  l'`id` della scadenza e `persona_id` o `organizzazione_id`, il riepilogo il numero. Nella `v2.25.4` un clic su tutte e
  due apre la pagina delle notifiche. Dalla `v3.0.0` il preavviso apre il contatto,
  `https://crm.zeiras.com/w/<slug>/contacts/<persona_id>`, altrimenti l'azienda (`…/companies/<organizzazione_id>`), altrimenti
  la pagina delle scadenze (`…/renewals`), e il riepilogo la pagina delle scadenze: l'`id` della scadenza non entra
  nell'indirizzo, perché una scadenza non ha una pagina sua. Dal 24/10/2026 il contratto ha anche i tipi di evento di preventivi,
  acquisti, consumi, rate, pagamenti e catalogo del CRM: nessuno genera notifiche, e nessuno ha un titolo. Dalla
  `v3.2.2` ha un titolo anche la notifica che arriva al responsabile del contatto, o ai proprietari del workspace,
  quando un cliente chiede una modifica dal link di un preventivo: «Un cliente ha chiesto una modifica al preventivo»
  (`crm.preventivo.richiesta`). Non è un evento, e il suo `tipo` non ha `com.zeiras.` davanti; gli eventi dei
  preventivi, compreso `com.zeiras.crm.preventivo.visto`, la prima apertura del link, non generano notifiche. Con lei i
  titoli erano 48: 38 tipi di evento, i cinque «assegnata», la menzione, il credito sotto zero, le due delle scadenze e
  la richiesta sul preventivo. Nei `dati` porta l'`id` del preventivo e `trattativa_id`, l'opportunità o `null`, mai il
  testo del cliente, e non ha chi l'ha fatto. Un clic apre il preventivo,
  `https://crm.zeiras.com/w/<slug>/quotes/<id>`. Dalla `v3.5.0` ha un titolo anche la notifica che arriva al
  proprietario e agli amministratori quando una persona lascia il workspace e restano schede senza nessun assegnatario:
  «Restano schede senza assegnatario» (`board.schede.senza_assegnatario`). Non è un evento nemmeno lei, e il suo `tipo` non
  ha `com.zeiras.` davanti; chi l'ha fatto è la persona che è uscita («Marta Rossi ha lasciato il workspace: restano schede
  senza assegnatario»). Con lei i titoli erano 49: 38 tipi di evento, i cinque «assegnata», la menzione, il credito sotto
  zero, le due delle scadenze, la richiesta sul preventivo e le schede senza assegnatario. Nei `dati` porta solo il numero
  delle schede, nessun id: un clic apre la pagina delle notifiche fino alla `v5.22.0`, e dalla `v5.30.0` la Board del
  workspace (#4331). Dalla `v3.6.0` hanno un titolo anche quattro notifiche
  che non sono eventi, col `tipo` senza `com.zeiras.` davanti: di Project Management il promemoria di una To-do,
  «Promemoria: hai una cosa da fare» (`board.todo.promemoria`), e la scheda che scade, con un tipo per giorno: «Una scheda
  scade domani» (`board.scheda.scade_domani`) e «Una scheda scade oggi» (`board.scheda.scade_oggi`); senza prodotto
  l'invito accettato, «Il tuo invito è stato accettato» (`io.invito.accettato`). Le prime tre non hanno chi l'ha fatto, e
  il nome della To-do o della scheda sta sotto il titolo; dell'invito chi l'ha fatto è chi ha accettato («Marta Rossi ha
  accettato il tuo invito»). Con loro e con le tre di Bookings (più sotto) i titoli erano 56. Nessuna delle quattro ha una
  destinazione: un clic apre la pagina delle notifiche. Dalla `v3.11.0` hanno un titolo i due tipi di evento degli sprint
  di Project Management che il contratto ha dal 27/10/2026: `com.zeiras.board.sprint.creato`, «Sprint creato», e
  `com.zeiras.board.sprint.modificato`, «Sprint modificato», anche quando uno sprint parte o si chiude; con chi l'ha fatto
  «Marta Rossi ha creato uno sprint» e «Marta Rossi ha cambiato uno sprint». Con loro i titoli erano 58: 40 tipi di evento e
  i diciotto che non sono eventi. Nessuno dei due ha una destinazione: un clic apre la pagina delle notifiche. Gli altri tipi
  di evento che il contratto ha dal 27/10/2026 non generano notifiche e non hanno un titolo. Dalla `v4.12.0` ha un titolo
  anche il Gate deciso di Project Management, «Gate deciso» (`board.gate.deciso`), che non è un evento: senza chi l'ha
  fatto e, fino alla `v4.15.0`, senza l'esito. Un clic apre il Gate, che è una scheda (`/c/{id}`). Con lui i titoli
  sono 59: 40 tipi di evento e i diciannove che non sono eventi. Dalla `v4.16.0` il titolo del Gate dice com'è stato deciso,
  dall'esito che il backoffice dà nei `dati` della notifica (`esito`): «Gate approvato», «Gate approvato con prescrizioni» e
  «Gate respinto», con le parole di zr-board (`notificationTitleOutcome.board.gate.deciso.<esito>`); senza l'esito, o con uno
  che le lingue non hanno, resta «Gate deciso». I titoli per esito non sono tipi: i titoli restano 59. Dalla `v5.4.0` (#3569) hanno
  un titolo anche i due avvisi di Finanze che arrivano alla campanella, che scrive il compito degli avvisi del backoffice e non
  sono eventi: «Nei prossimi 30 giorni i soldi non bastano» (`flow.avviso.saldo_non_basta`) e «Un addebito atteso non è ancora
  arrivato» (`flow.avviso.addebito_non_arrivato`), senza chi l'ha fatto; gli altri due avvisi di Finanze non arrivano alla
  campanella e non hanno un titolo. Con loro i titoli erano 65. Dalla `v5.30.0` (#4325) ha un titolo anche la notifica dei
  crediti degli assistenti finiti, che scrive il backoffice per gli amministratori dell'azienda e non è un evento
  (`assistenti.crediti.finiti`, coi `dati` vuoti): «I crediti degli assistenti sono finiti: si fermano finché l'azienda non li
  ricarica», senza chi l'ha fatto, mai dai `dati`. Dalla `v5.114.0` (#4326) un clic apre la sezione dei crediti di Azienda › Agenti
  della Dashboard (`/w/<slug>/azienda/agenti#crediti`); fino alla `v5.113.1` apriva la pagina delle notifiche.
  Con lei i titoli erano 66. Dalla `v5.32.0` (#4626) ha un titolo anche la menzione in un commento di una voce del piano di
  Project (`project.commento.menzione`, che non è un evento), con le parole di zr-project e non quelle della Board, perché
  ogni titolo è suo: «Ti hanno menzionato in un commento del piano», «{who} ti ha menzionato in un commento del piano» e
  «{who} ti ha menzionato nella voce «{what}»». Un clic apre la voce nel piano, `/progetti/{progetto_id}/wbs?riga={id}`
  (l'`id` dei `dati` è quello della voce; il commento non ha un indirizzo suo). Con lei i titoli erano 67. Nella stessa versione
  (#4630) ha un titolo anche la notifica dei codici sbagliati per un invito (`io.invito.codici_sbagliati`, che non è un evento):
  la riceve chi ha mandato l'invito quando qualcuno supera i 50 tentativi per l'email invitata, coi `dati` vuoti e senza chi.
  «Qualcuno sta provando codici sbagliati per un tuo invito»; un clic apre Impostazioni › Membri della Dashboard, come
  l'invito accettato. Con lei i titoli erano 68. Dalla `v5.32.1` hanno un titolo anche sette notifiche di Project (U4 del
  backoffice, che non sono eventi e arrivano con l'app `project`, senza chi): il gate da approvare e il gate deciso, la richiesta
  di modifica da decidere e quella decisa, la decisione registrata a tuo nome, la nomina sostituita e il promemoria su una voce
  del piano. Il gate deciso e la richiesta decisa hanno anche un titolo per esito, da `dati.esito`. Un clic apre il gate
  (`/progetti/{progetto_id}/progetto/fasi?gate={riga_id}`, dalla `v5.32.2`: le fasi del progetto le vede anche lo sponsor, che
  decide, la WBS no), la richiesta (`/progetti/{progetto_id}/modifiche/richieste?richiesta={richiesta_id}`),
  il registro delle decisioni, la Scheda del progetto o la voce del piano (`/progetti/{progetto_id}/wbs?riga={riga_id}`); su un
  progetto Scrum, che non ha la WBS, zr-project rimanda alla Scheda. Con loro i titoli sono 75. Nel repo di zr-core la copia
  dei tipi di evento del contratto e l'elenco di quelli che non arrivano mai alla campanella, con la fonte nel backoffice,
  stanno in `tests/contratto/x-eventi.json`: un caso fallisce se un tipo non ha né un titolo né un posto nell'elenco, o se
  la copia non ha più l'impronta dei tipi del contratto (sha256 dei tipi in ordine), e prima di ogni tag
  `scripts/tipi-del-contratto.mjs` dice i tipi nuovi o tolti del contratto pubblicato, con le due impronte. Di che prodotto
  è lo dice `app`: se è il codice di un prodotto del registro, la notifica
  porta il suo nome nella lingua davanti all'ora («Project Management · 5 min fa»), la sua icona e il suo tono, anche se
  il prodotto è «Presto» o non è attivo nel workspace; con `app` `null`, o con un codice che il registro non ha, nessun
  prodotto e l'icona della campanella. Dalla `v1.10.0` una notifica dice anche su che cosa, chi e per chi, quando il
  backoffice lo dice: con `risorsa_nome` ha una seconda riga, sotto il titolo, col nome della cosa («Lancio Q4»), tranne
  quando il nome è già nella frase del titolo (più sotto); con
  `autore_nome` ha, al posto dell'icona, l'avatar con le iniziali di chi ha fatto; e `per_me` dice la scheda: `true` in
  «Per me» e in «Tutte», `false` solo in «Tutte», `null` in tutte e due, perché `null` vuol dire che il backoffice non lo
  sa, non che la notifica è per altri. Un nome vuoto o di soli spazi non si mostra. Per una notifica su un'app (un tipo
  che comincia con `com.zeiras.app.`) `risorsa_nome` è il codice dell'app (`pm`), e la seconda riga porta il nome del
  prodotto, dal registro e nella lingua della persona («Project Management»), mai il codice: con un codice che il
  registro non ha la seconda riga non c'è. Dalla `v1.21.0`, quando il backoffice dice anche chi ha fatto, il nome del
  prodotto sta nella frase del titolo e non nella seconda riga (più sotto).
  Dalla `v1.20.0` le frasi delle notifiche — il titolo di ogni tipo e le due famiglie qui sotto — non stanno più nel JS
  d'ingresso della cornice: stanno in `resources/lingue/notifiche/<codice>.json`, un file per lingua, e la cornice le
  chiede con `fetch` quando si apre la campanella, insieme all'elenco: il solo file della lingua della persona, una volta
  sola (alla seconda apertura sono in memoria, e si richiede solo l'elenco); chi usa l'inglese, o una lingua che zr-core
  non ha, chiede quello dell'inglese. Fino alla `v4.29.0` partiva sempre anche il file dell'inglese, per le frasi che una
  lingua non aveva: dalla `v4.30.0` (#3511) ogni file delle frasi ha tutte quelle dell'inglese, e lo controlla la CI di
  zr-core. Nella build del
  frontend sono file `.json` con l'impronta nel nome, accanto al JS (restano file anche se il frontend alza `build.assetsInlineLimit`), e la cornice li chiede da dove la pagina prende il
  JS: la CSP di tutti lo lascia fare (`connect-src 'self'`); un frontend che serve la build da un'altra origine
  (`ASSET_URL`) scrive quell'origine anche in `connect-src`, e da lì i file devono arrivare con CORS. Lo stesso vale in sviluppo, se la pagina prende il JS dal server di Vite: è un'altra origine. Finché non arrivano
  il pannello aspetta; se non arrivano — una risposta che non è 200, la rete che cade, dieci secondi senza risposta —
  mostra l'errore di caricamento con «Riprova», che richiede elenco e frasi: mai un elenco di
  titoli di ripiego. Dalla `v2.0.0` è un errore anche un 200 che non porta le frasi — la pagina di un proxy, un file
  vuoto: le frasi sono un oggetto con almeno un testo sotto una chiave `notificationTitle…` —, e a elenco vuoto le frasi
  non servono: il pannello dice che non ci sono notifiche senza aspettarle, anche se non arrivano loro o il pezzo della
  campanella. Dove il browser non ha `AbortSignal.timeout` (Safari prima della 16, Chrome prima della 103, Firefox
  prima della 100) le frasi si chiedono lo stesso, senza il tempo massimo. Dopo un rilascio, una pagina aperta prima chiede i file col nome di prima: se non ci sono più,
  «Riprova» non riesce finché la pagina non si ricarica. Dalla `v2.0.0` ciò che compone le righe arriva in un pezzo di JS a
  parte, quello della campanella, che la cornice chiede con `import()` alla prima apertura della campanella, dalla stessa
  origine del JS: finché non arriva il pannello aspetta, e se non arriva mostra lo stesso errore con «Riprova», senza un
  errore fuori dal pannello. In Chromium (provato il 13/10/2026 con la 151) un `import()` che non è arrivato resta fallito,
  per quell'indirizzo, finché la pagina non si ricarica: per questo, dalla `v2.1.0`, dopo un pezzo non arrivato «Riprova»
  lo chiede allo stesso indirizzo con una coda in più (`?r=1`, poi `?r=2`), e il browser lo richiede. È lo stesso file:
  serve che chi dà la build ignori la coda, come fa di solito un server di file. La coda cambia a ogni tentativo fallito, non a ogni
  richiesta: due richieste fatte insieme chiedono lo stesso indirizzo, che per il browser è una richiesta sola (provato in
  Chromium). Dalla `v2.11.5` fra un tentativo fallito e il successivo c'è un'attesa: dopo l'n-esimo il pezzo non si richiede
  prima di 2^(n−1) secondi dal fallimento (1, 2, 4… e mai più di 60), e nell'attesa chi lo chiede ha subito l'errore di
  prima — per la ricerca, che ha la stessa attesa, il suo avviso. «Riprova», che la persona preme, non aspetta; la
  campanella aperta di nuovo sì. Le richieste fatte insieme sono una sola per il browser, e dalla `v2.13.0` lo sono anche
  per l'attesa e per la coda: con k richieste partite mentre il pezzo è in viaggio, se il pezzo non arriva, è un tentativo
  fallito solo — il primo fuoco nel campo della ricerca e la prima parola, che lo chiedono insieme, aspettano poi 1 secondo,
  e la richiesta dopo ha la coda `?r=1`. Fino alla `v2.12` ognuna contava come un tentativo fallito: l'attesa dopo era
  quella di k tentativi falliti in più, e la coda saltava k−1 numeri. Dalla `v2.5.1` l'indirizzo non si legge più dall'errore del browser: è il nome che la build ha scritto nel JS
  della cornice, là dove lei importa il pezzo, risolto sull'indirizzo di quel JS. In `import()` entra solo il pezzo della
  campanella, qualunque cosa dica l'errore, e «Riprova» lo richiede anche se l'indirizzo del JS d'ingresso ha una coda sua
  (`app.js?v=3`) e in un frontend che mette i pezzi a richiesta in un'altra cartella rispetto al JS d'ingresso, anche una
  cartella dentro quella (provato in Chromium 151 su due build delle pagine di prova: `ZR_PEZZI_ALTROVE=1 npm run demo`,
  col pezzo in `assets/pezzi/`, e `ZR_INGRESSO_CON_CODA=1 npm run demo`, con la cornice nel JS d'ingresso chiesto con
  `?v=3`). Con una coda sull'ingresso il pezzo, che importa
  il JS della cornice col suo nome, lo chiede senza quella coda, anche al primo colpo: per il browser è un altro indirizzo,
  e lo scarica una seconda volta, e lo esegue una seconda volta. Se quel JS è anche quello che monta la pagina, la pagina
  si monta di nuovo: alla prima apertura la campanella si richiude e ciò che la persona aveva scritto si perde, e il
  pannello si apre al secondo clic (è di quel modo di servire, non di «Riprova»: il JS che contiene la cornice non si
  serve con una coda, e il nome con l'impronta che la build gli dà basta). Lì, dopo un «Riprova», la pagina si monta di
  nuovo allo stesso modo, e riaprendo la campanella il pannello mostra ancora l'errore: le righe arrivano con un secondo
  «Riprova». Dalla `v4.20.0` le due chiamate che segnano lette stanno nel pezzo, e in quel modo di servire usano la seconda
  copia del JS della cornice, che non sa chi è a schermo: il clic su una notifica non la apre. Anche questo è di quel modo di
  servire, e passa servendo il JS che contiene la cornice senza coda.
  Due casi restano come sono: se l'indirizzo del
  JS della cornice non ha un percorso (`blob:`, `data:`) «Riprova» non richiede il pezzo, e a un nome che la build scrive
  già con una coda quella di «Riprova» si aggiunge com'è (`x.js?v=1?r=1`). Dove la build non scrive il nome del pezzo fra
  virgolette dentro `import(`, «Riprova» richiama `import()` come prima, allo stesso indirizzo. Il titolo di ripiego (`notificationTitle`) resta nel file dei
  testi. Se la lingua della persona
  cambia con l'elenco in pagina, i titoli passano alla lingua nuova quando le sue frasi sono arrivate; finché il pannello
  le aspetta, o se non arrivano, «Segna tutte come lette» non c'è. A pannello chiuso le frasi della lingua nuova non si
  chiedono: le chiede la prossima apertura, con l'elenco, e intanto la campanella tiene il suo numero.
  Nei test del frontend quei file non li serve nessuno, e un caso che apre la campanella troverebbe l'errore al posto
  dell'elenco: una riga nel file di preparazione dei test, `beforeAll(() => frasiInMemoria())`, con `frasiInMemoria`
  che sta in `vendor/zeiras/zr-core/resources/js/prove.ts`, mette le frasi in memoria alla cornice, come a una seconda
  apertura. Dalla `v2.0.0` le dà anche il pezzo della campanella, e la riga resta quella. `prove` è per i test: non è un ingresso per le pagine. Un caso che rifà i moduli (`vi.resetModules()`)
  la richiama dopo aver importato di nuovo la cornice: le frasi stanno in memoria nel modulo che le carica, e un modulo
  rifatto riparte senza. Anche `frasiInMemoria` si prende con un import nuovo, dopo `vi.resetModules()`: quella importata
  in cima al file mette le frasi nel modulo di prima. In un caso, dopo `vi.resetModules()`:
  `const { frasiInMemoria } = await import('../../vendor/zeiras/zr-core/resources/js/prove'); await frasiInMemoria();`
  Mentre carica risponde solo per i file delle frasi: ogni altra richiesta passa al `fetch` che c'era (dalla `v1.21.0`;
  prima a ogni indirizzo rispondeva lei, con un oggetto vuoto).
  Una notifica dice chi ha fatto che cosa, in una frase al posto del titolo («Marta Rossi ha modificato la scheda
  «Lancio Q4»»): quelle di Project Management dalla `v1.19.0`, quelle del CRM, del workspace e dei moduli dalla
  `v1.21.0`. Per questo le lingue hanno due famiglie di chiavi in più: `notificationTitleWhoWhat.<tipo>`, coi
  segnaposto `{who}` e `{what}`, e `notificationTitleWho.<tipo>`, col solo `{who}` («Marta Rossi ha eliminato una
  scheda»). La seconda la hanno tutti i cinquanta tipi che hanno un titolo, fuori dai tre di Bookings, che non dicono chi, e dal
  promemoria di una To-do e dalle due scadenze di una scheda, che non hanno chi; la prima ventotto: i quattordici di
  Project Management che non sono una cosa eliminata, del CRM le aziende, le opportunità, le attività e le pipeline
  create o modificate e le aziende, le opportunità e le attività assegnate, il workspace creato e modificato, e il
  modulo attivato o disattivato. Le aziende, le opportunità e le attività del CRM la hanno dalla `v1.22.0` («Marta
  Rossi ha modificato l'azienda «Acme»»), quelle assegnate dalla `v2.1.0` («Marta Rossi ti ha assegnato l'azienda
  «Acme»»). Gli altri hanno solo la seconda. Di una cosa eliminata, di un membro del workspace, e del CRM di un
  contatto e di una nota il backoffice non dà il nome (quello di un contatto è un dato personale): per questo un
  contatto assegnato resta «Marta Rossi ti ha assegnato un contatto», e un'azienda assegnata di cui il nome non
  arriva «Marta Rossi ti ha assegnato un'azienda». Per un modulo c'è una
  differenza: di un modulo il backoffice dà il codice (`pm`), e nella frase c'è il
  nome nella lingua della persona; con un codice che il registro non ha resta la frase con solo chi. E quando una
  persona entra nel workspace chi ha fatto, per il contratto, è lei: la frase è «Marta Rossi è ora nel workspace».
  La frase si sceglie scendendo: con `autore_nome` e il nome della cosa il titolo è la frase con chi e che cosa; con
  `autore_nome` e senza il nome, o per un tipo che ha solo quella, è la frase con solo chi; senza `autore_nome`, o
  per un tipo che zr-core non conosce, resta il titolo di prima col nome sotto. Il nome della cosa sta una volta
  sola: quando è nella frase non è nella seconda riga.
  Dalla `v3.6.0` una notifica può dire anche quando accade la cosa (`quando`, vedi «Le rotte della cornice»), e la
  data la scrive la cornice, nel fuso di `quando` e nella lingua della persona. Le notifiche con la data non hanno chi:
  il preavviso di una scadenza del CRM, e le tre di Bookings — un ospite ha prenotato, spostato o annullato
  (`bookings.prenotazione.creata`, `….spostata`, `….annullata`, senza `com.zeiras.` davanti), e dell'ospite, che non è
  un membro, il backoffice non dà il nome. Col nome della cosa hanno la frase `notificationTitleWhatWhen.<tipo>`, coi
  segnaposto `{what}` e la data: al posto di `{date}` il solo giorno («Certificato medico scade il 3 novembre 2026»), al
  posto di `{when}` il giorno e l'ora («Nuova prenotazione: Personal training, mer 4 nov, 10:00», col nome del servizio
  prenotato). Senza il nome della cosa le tre di Bookings hanno la frase `notificationTitleWhen.<tipo>`, col solo
  `{when}` («Nuova prenotazione, mer 4 nov, 10:00»), che la cornice prova prima di quella con solo chi: con la data il
  titolo non dice chi. Senza un `quando` che la cornice sa scrivere — `null`, a metà, o con un fuso che il browser non
  conosce — il titolo è quello del tipo, col nome della cosa sotto. Le tre di Bookings aprono la prenotazione,
  `/prenotazioni/{id}`.
  Dalla `v4.23.0` (#3398) hanno le stesse tre frasi le quattro notifiche da cliente di Bookings, per la cornice del cliente:
  `bookings.cliente.prenotazione.confermata`, `….spostata`, `….annullata` e `….promemoria`, con le parole di chi ha prenotato
  («La tua prenotazione è confermata: Personal training, mer 4 nov, 10:00», «Promemoria: Personal training, mer 4 nov, 10:00»).
  Dalla `v2.1.0`, quando sotto il titolo non c'è il nome della cosa, la seconda riga dice quante azioni la notifica
  racconta e in quale board sta la cosa: «3 volte, nella board «Lancio»» (`notificationUnder.countBoard`, coi segnaposto
  `{n}` e `{board}`), «3 volte» senza board (`notificationUnder.count`), «Nella board «Lancio»» con una sola azione
  (`notificationUnder.board`); con una sola azione e senza board la seconda riga non c'è. Il conto si scrive da due in
  su. Il nome della board è pulito e isolato come gli altri due nomi; un nome che pulito è vuoto è una board che manca.
  Quando sotto il titolo c'è il nome della cosa — il titolo di prima, o la frase con solo chi — resta il nome. Le tre
  frasi stanno nel file delle frasi delle notifiche, e arrivano con loro.
  Dalla `v1.20.0` i due nomi, che ha scritto una persona, sono difesi prima di entrare in pagina. Restano testo: mai
  HTML, e un segnaposto o un `$&` scritto dentro un nome non è un comando. Sono puliti: senza i caratteri che cambiano
  la direzione del testo, e con a capo, tabulazioni e gli altri caratteri di controllo ridotti a uno spazio; un nome
  che pulito è vuoto vale come un nome che manca, e l'avatar dice lo stesso nome pulito. E nella frase ognuno sta fra
  U+2068 e U+2069, i due caratteri che lo isolano dalla direzione del testo intorno: chi confronta un titolo con un
  testo scritto a mano li conti. Dalla `v2.0.0` il nome di chi ha fatto, nel titolo, oltre i 60 caratteri è tagliato:
  i primi 59 e «…». Si conta dopo la pulizia, per caratteri come li vede chi legge (`Intl.Segmenter`): un'emoji o una
  lettera con l'accento composto valgono uno e non si spezzano; dove `Intl.Segmenter` manca si conta per punti di
  codice, e lì un'emoji composta o un accento composto possono restare a metà (`Intl.Segmenter` manca in Firefox prima
  della 125, in Safari prima della 14.1 e in Chrome prima della 87). Se il taglio cade dopo uno spazio, prima del segno
  lo spazio non resta. L'avatar dice il nome intero, e il nome
  della cosa resta intero dovunque stia. Il resto è del backoffice: i caratteri di controllo, di direzione del testo e
  a larghezza zero li rifiuta alla scrittura (dal 13/10/2026: `422`, regola `carattere_non_ammesso`), e la lunghezza
  massima è quella di ogni campo nel contratto (`maxLength`); il nome che dice un provider d'accesso non lo rifiuta: lo
  pulisce. Dalla `v2.0.0` vale come un nome che manca anche un nome fatto solo di caratteri che non si vedono — a
  larghezza zero o riempitivi: U+200B, U+2060, U+00AD, U+3164, U+2800 —, anche misti a spazi: il titolo è senza chi,
  con l'icona al posto dell'avatar. In testa a un nome si tolgono, come gli spazi; da dentro e dalla coda no: U+200D
  tiene insieme un'emoji composta.
  Finché il backoffice non manda i tre dati il pannello resta com'era — il solo
  titolo, l'icona, ogni notifica in tutte e due le schede —, e anche dopo `per_me` è `null` finché il backoffice non
  conosce il destinatario diretto di una notifica: fino ad allora «Per me» e «Tutte» mostrano le stesse notifiche. Se il
  caricamento fallisce, l'errore e «Riprova».
  «Segna tutte come lette» manda una richiesta sola, `POST /cornice/notifiche/letture` con `{fino_a, workspace}` — la
  `creata_il` più recente fra le notifiche caricate, così com'è, e lo slug del workspace dei dati con cui il pannello le ha
  caricate; e dalla `v2.5.0` l'email di chi la cornice mostra (`persona`), che dalla `v2.6.0` non è più nel corpo: sta nell'intestazione `Persona` — e il gettone CSRF del cookie `XSRF-TOKEN` (lo mette Laravel nel gruppo `web`) nell'header `X-XSRF-TOKEN`:
  segna lette le notifiche della persona nate fino a lì, anche quelle oltre la prima
  pagina, e non quelle arrivate dopo, mai viste. Alla risposta le notifiche caricate sono lette e la campanella non ha più
  un numero, fino alla prossima visita che porta dati letti dopo (vedi «La campanella»), col numero del backoffice; se la
  richiesta fallisce, nel pannello non
  cambia niente e il pulsante resta per riprovare. Il backoffice ne segna 5000 per chiamata, e la parte server lo richiama
  finché ne restano, entro i due tetti della rotta: con più di 25.000 non lette, o passati 10 secondi dall'arrivo della
  richiesta, un clic non le segna tutte. Allora la risposta dice `altre: true`, e la cornice non fa finta che siano tutte lette: la
  campanella tiene il numero dei dati, il pannello si ricarica e «Segna tutte come lette» resta, per continuare con un
  altro clic. Mentre il pannello si ricarica l'elenco di prima resta in pagina e il pulsante resta dov'è, col fuoco della
  tastiera. Che cosa sta succedendo lo dice il pulsante, col testo che zr-core gli dà al posto di quello dell'`AppShell`
  (dalla `v1.7.0`). Dal clic alla risposta, che con migliaia di non lette può arrivare dopo circa 15 secondi, dice
  «Segno…», e un clic lì non fa partire un'altra richiesta. Dopo una risposta con `altre: true` dice «Segna le altre»: una
  parte è segnata, anche quando l'elenco ricaricato è uguale a prima perché le segnate non erano fra quelle in pagina. Lo
  dice finché quel giro di letture non è finito — con una lettura completa, con l'elenco chiesto da capo (il pannello
  riaperto, «Riprova»), o quando dei dati letti dopo quella risposta non contano più non lette: il giro è finito altrove, in
  un'altra scheda —, poi torna «Segna tutte come lette». Senza `non_lette` nei dati questa terza uscita non c'è. Se la
  richiesta fallisce il pulsante torna al testo che aveva prima del clic. I due testi sono di zr-core, `markingAllRead`
  e `markRestRead` nelle sue lingue: in una lingua che zr-core non ha sono in inglese. Una cosa la cornice ancora non la
  dice: l'avviso per il lettore di schermo. Il
  testo del pulsante cambia sullo schermo, ma niente lo annuncia: la zona dell'avviso dell'`AppShell` (`notificationsNotice`,
  dalla `v4.17.0`) la cornice la usa solo per il numero che scende con un clic. Se una chiamata al backoffice dura più di quanto zr-auth aspetta ogni risposta (5 secondi, se il frontend non
  ha cambiato quel tempo) la richiesta fallisce e il pannello resta com'era, anche se il backoffice può averne segnate — il
  pannello le ricarica alla prossima apertura della campanella — e riprovare non fa danni, perché il metodo ripetuto non
  cambia niente. Un limite, che non è solo di questa rotta: ogni richiesta, quando finisce, riscrive la sessione com'era
  quando è partita e ne rimanda il cookie (lo fa Laravel). Vale per ogni richiesta della stessa sessione ancora in corso
  quando la persona, da un'altra scheda, esce, entra in un altro workspace o cambia lingua, non solo per una lenta:
  finendo dopo, rimette la sessione di prima — dopo un cambio di workspace la persona si ritrova in quello di prima; dopo
  un'uscita torna la sessione coi gettoni di prima: se l'uscita li ha chiusi nel backoffice, la prima chiamata la
  richiude; se all'uscita il backoffice non ha risposto — la sessione si chiude lo stesso — possono valere ancora, fino
  alla loro scadenza. Dalla `v2.16.0` zr-core chiede zr-auth dalla 0.12.31, dove l'ingresso, il cambio di workspace e
  l'uscita segnano chiusa la sessione di prima, e una richiesta partita con quella non la rimette in vita: per loro il
  limite è chiuso, alle quattro condizioni che «La cornice in due dati» dice; resta per il cambio di lingua. «Segna tutte come lette» è la richiesta della cornice che dura di più — fino a circa 15 secondi,
  solo con più di 5000 non lette — e dalla `v1.6.0` tiene il blocco della sessione di Laravel (`Route::block`) per tutta
  la sua durata. Il blocco ferma solo chi lo prende: il frontend mette `->bloccaSessione()` di zr-auth sulle sue rotte che
  aprono, cambiano o chiudono la sessione — quelle che chiamano `Sessione::apri()`, `Sessione::entra()` o
  `Sessione::chiudi()`: non solo l'uscita e l'ingresso in un workspace — e sulle sue rotte lente, non su tutte (non su
  quella della richiesta rimandata della cornice in due dati, salvo la pagina che è anche la rotta di `entra()`: vedi lì): è il
  criterio di zr-auth (il suo README, «Il blocco della sessione»; il ricevitore dell'ingresso di zr-auth lo ha già); messo
  da una parte sola non ferma niente. Con le due parti, le richieste non si sovrappongono: la seconda aspetta la prima al più 3 secondi, e
  oltre risponde 503 con `Retry-After: 1` — un'uscita mentre «Segna tutte come lette» gira, o «Segna tutte come lette»
  mentre un'uscita gira: allora nel pannello non cambia niente e il pulsante resta per riprovare. L'elenco delle
  notifiche, la ricerca e le chiamate del modulo restano senza blocco — tranne le rotte lente su cui il modulo lo mette —,
  perché due richieste della stessa persona si metterebbero in fila: per loro il limite resta.
  Il blocco si prende prima dei middleware che il frontend ha nel gruppo `web`, e dura 20 secondi da lì, coi tempi di
  partenza: i 10 dei richiami, i 5 che zr-auth aspetta una risposta, 5 di margine. Per questo la rotta conta i suoi 10
  secondi dall'arrivo della richiesta, non da quando tocca a lei: ciò che un middleware del frontend fa prima — una
  `Cornice::dati()`, con un backoffice lento — sta dentro il blocco, e una richiesta che arriva alla rotta oltre quei 10
  secondi riceve 503 `{errore: "fuori_tempo"}` senza che il backoffice sia chiamato. Dopo la risposta della rotta restano
  almeno i 5 secondi di margine per chiudere la richiesta, se alla rotta si arriva entro 15 secondi dall'arrivo; fra 15 e
  20 il margine è ciò che resta del blocco, e una richiesta che i middleware del frontend tengono più di 20 secondi prima
  della rotta ci arriva a blocco scaduto: riceve il 503 `fuori_tempo`, ma finendo riscrive la sessione lo stesso — per lei
  il limite resta. Con `zr-auth.timeout` minore di 1 la rotta non parte, ed è un errore
  (500): per il client di zr-auth 0 vuol dire senza limite, e una chiamata senza un tetto può durare più di qualunque
  blocco. Il lock sta nello store `session.block_store` del frontend — quello della cache, se non lo cambia —, che deve
  saper fare i lock (Redis, database, file; `array` nei test): con uno store che non li fa la rotta risponde 500 a ogni
  clic, e con lo store `null` il lock è finto e il limite resta. La durata del blocco si calcola quando le rotte si
  registrano: un frontend che tiene le rotte in cache le rifà dopo aver cambiato `zr-auth.timeout`. Chi aspetta dietro
  un ingresso: una «Segna tutte come lette» che aspetta il blocco di un ingresso in un workspace riparte, dopo l'attesa,
  da una sessione vuota — risponde 401, come a una persona non entrata, e può rimandare il cookie con l'id di prima, che
  nel browser prende il posto di quello nuovo: la persona si ritrova fuori. È il limite che il README di zr-auth dice in
  «Chi aspetta dietro un ingresso»: la pagina, dopo un ingresso, si ricarica dalla scheda in cui si è entrati.
  Allo stesso modo tornano la lingua e il nome di prima, se la cornice li aveva aggiornati
  mentre un'altra richiesta della stessa sessione girava: basta che sia cominciata prima e finita dopo, anche non lenta (le
  notifiche, la ricerca, una chiamata del modulo). I dati della cornice restano giusti; alla visita dopo ciò che il frontend
  legge dalla sessione prima di `Cornice::dati()` è ancora quello di prima, e quella lettura li rimette. Il pulsante c'è
  quando la campanella ha un numero e il pannello ha caricato almeno una notifica, anche se quelle caricate sono già lette;
  dalla `v1.13.0` non c'è quando la parte server dice che l'elenco è di un altro workspace rispetto ai dati della pagina
  (`workspace`, nella risposta di `GET /cornice/notifiche`): con due schede su due workspace, da lì la rotta risponde 409
  `workspace_diverso` e non segna niente. Se la risposta dell'elenco non dice di quale workspace è, il pulsante c'è come
  prima: il controllo resta della parte server.
  Dalla `v1.14.0` non c'è nemmeno quando l'elenco è stato chiesto coi dati di un workspace, la parte server lo dice di un
  altro e poi i dati della pagina passano a quell'altro senza che la cornice si rifaccia: il clic manderebbe lo slug dei dati
  di prima. Succede solo con `Cornice` usata da sola (`LayoutDellaCornice` la rifà a ogni cambio di workspace), e il pulsante
  torna con l'elenco chiesto coi dati di adesso, alla prossima apertura del pannello.
  Dalla `v1.11.0` un clic su una notifica apre la sua risorsa, nel modulo da cui viene e, dalla `v1.12.0`, nel workspace
  dell'elenco: una
  notifica di un contatto del CRM apre `https://crm.zeiras.com/w/<slug>/contacts/<id>`, una di una pipeline le sue
  impostazioni, una di un'azienda l'elenco delle aziende col suo pannello
  aperto (`https://crm.zeiras.com/w/<slug>/companies/<id>`). Dalla `v1.13.0` una di un'opportunità — nuova, modificata o
  assegnata — apre `https://crm.zeiras.com/w/<slug>/opportunities/<id>`, un contatto o un'azienda assegnati la loro pagina,
  e una di un'attività — nuova, modificata, eliminata o assegnata — la pagina «Da fare»
  (`https://crm.zeiras.com/w/<slug>/to-do`), senza un id: un'attività non ha una pagina sua. Di opportunità e attività
  oggi arrivano solo le «assegnata» (più sopra). Dalla `v1.14.0` una di una scheda di Project Management — nuova,
  modificata o assegnata — apre la scheda, `https://board.zeiras.com/w/<slug>/c/<id>`; una di una scheda eliminata no:
  la sua pagina non c'è più. Dalla `v1.16.0` una menzione in un commento apre la scheda del commento, allo stesso
  indirizzo: l'id è quello della scheda, e `commento_id` non entra nell'indirizzo, perché Project Management non ha una
  pagina che porti dritto a un commento. Dalla `v3.6.1` la scadenza di una scheda, domani e oggi, apre la scheda allo
  stesso indirizzo, il promemoria di una To-do apre la To-do, `https://board.zeiras.com/w/<slug>/todo?todo=<id>`, e
  l'invito accettato, che non è di un'app, apre Impostazioni › Membri della Dashboard,
  `https://app.zeiras.com/w/<slug>/impostazioni/membri`. Dalla `v2.25.3` il credito di un pacchetto sotto zero apre il contatto,
  `https://crm.zeiras.com/w/<slug>/contacts/<persona_id>`: l'id dell'acquisto non entra nell'indirizzo, perché un
  acquisto non ha una pagina sua. Una nota apre la cosa più
  specifica a cui è attaccata: l'opportunità se ne ha una, altrimenti il contatto, altrimenti l'azienda (fino alla
  `v1.12.0` apriva solo il contatto, e senza quello la pagina delle notifiche). Dove si apre ogni tipo lo dice il registro (dalla
  `v3.0.0` le righe di `resources/registro/notifiche.json`, più sotto), e gli id sono quelli di `ids`: la regola è
  `destinazioneDellaNotifica`, che chi mostra le notifiche in una pagina sua importa da `…/resources/js/frasi` (dalla
  `v3.0.0`: prima dall'ingresso, vedi «Passare alla v3»). Un id non è un permesso: chi riceve la notifica può non
  poter vedere quella risorsa, la cornice non lo controlla, e lo decide il modulo che apre la pagina. Il workspace
  dell'elenco lo dice la parte server (`workspace`, nella risposta di `GET /cornice/notifiche`), perché non è sempre
  quello della pagina: la sessione ha un workspace solo: con due schede su due workspace, la scheda rimasta indietro
  riceve le notifiche di quello in cui la persona è entrata per ultimo, e fino alla `v1.11.0` ne apriva la risorsa nel
  proprio, dove non c'è. Se l'elenco è del workspace dei dati della pagina decide lo stato dei moduli nei dati, come
  prima; se è di un altro, quello stato non decide — è di un altro workspace — e la risorsa si apre: se lì il modulo non
  è attivo lo dice il modulo, come quando lo si apre dal menu (un modulo «Presto» nel registro resta senza
  destinazione); se la risposta non dice il workspace, o lo dice senza la forma di uno slug, il clic apre la pagina delle
  notifiche: così fa anche una parte server finta, nei test di un frontend, che risponde senza `workspace`. Una notifica che
  non ha dove andare apre
  `https://app.zeiras.com/notifiche`, come «Vedi tutte»: il suo tipo non è nel registro (dalla `v1.13.0` ci sono diciotto
  tipi del CRM: quelli di contatti, pipeline, note e aziende, e quelli di opportunità, attività e i quattro «assegnata»;
  dalla `v1.14.0` tre di Project Management: una scheda nuova, modificata o assegnata; una scheda eliminata e gli altri
  tipi di Project Management — board, liste, aree, etichette, viste — non hanno una destinazione; dalla `v1.16.0` ne
  ha una anche una menzione in un commento; i due tipi dei motivi di perdita del CRM, che hanno un titolo dalla `v2.3.0`,
  dalla `v2.7.0` ne hanno una: aprono le Impostazioni del CRM (`https://crm.zeiras.com/w/<slug>/settings`), dove i motivi
  stanno, senza un id; un altro tipo dei motivi di perdita, che il registro non ha, resta senza; dalla `v2.25.3` ne ha
  una il credito di un pacchetto sotto zero, che apre il contatto), le mancano gli id di ogni percorso del suo tipo, o il
  modulo in quel
  workspace non si può aprire («Presto», o né `attivo` né
  `disponibile`). L'indirizzo passa da `naviga`, come gli altri che la cornice apre.
  Dalla `v1.12.0` il clic che apre la risorsa di una notifica non letta la segna letta: la cornice chiede
  `PATCH /cornice/notifiche/<id>/lettura` con `{"letta": true}`, col gettone CSRF e con `keepalive`, perché la pagina
  sta cambiando. Dalla `v2.14.0` il clic aspetta la lettura a ogni età della pagina, e la risorsa si apre alla risposta
  (fino alla `v2.13` si apriva senza aspettarla, salvo su una pagina caricata da meno di 30 secondi, dove dalla `v2.11.5`
  il clic la aspettava: più sotto, «La cornice in due dati»). La funzione che lo fa, `segnaLetta`, è della cornice
  e l'ingresso non la esporta: un frontend che segna letta una notifica da una pagina sua chiama la rotta. Se l'id
  della notifica non ha la forma che la rotta vuole (lettere, cifre, `-` e `_`, 64 al più) la richiesta non parte, e
  dalla `v2.14.0` la risorsa non si apre (fino alla `v2.13` si apriva lo stesso). Dalla `v2.14.0` la risorsa si apre solo se
  la lettura riesce, cioè se la rotta risponde `letta: true`: su un errore — la rete, un 5xx, un 429, un 403, una risposta
  senza `letta: true` — non si apre niente, anche quando l'errore è della persona a schermo, perché nel browser un 5xx
  della rotta non si distingue da quello di un proxy davanti a lei. La notifica resta da leggere, e un altro clic chiede di
  nuovo la lettura. A schermo niente dice che il clic non è andato: l'`AppShell` chiude il pannello al clic, e la cornice
  non ha un posto per dirlo (né un testo nuovo, che l'ingresso non ha lo spazio per portare). Il 403
  `accettazione_richiesta` porta come sempre alla cornice ridotta. Fino alla `v2.13` un errore della persona a schermo
  apriva la risorsa lo stesso. Dalla `v2.14.0` anche il clic su una notifica già letta che ha una destinazione chiede la
  lettura, con la stessa `PATCH` e `{"letta": true}`, e la apre solo alla risposta: così una scheda rimasta aperta non la
  apre con la sessione di un'altra persona entrata altrove. È una chiamata al backoffice in più per ogni clic su una già
  letta; segnarla letta di nuovo non cambia niente, e il numero sulla campanella non scende (fino alla `v2.13` una già
  letta si apriva senza chiedere niente). Una notifica il cui clic apre la pagina delle notifiche non chiede niente. Il numero sulla campanella scende di uno quando la
  parte server risponde `letta: true`, non al clic, e solo per i dati che la pagina aveva al clic: dei dati letti dopo
  il clic non si può sapere se la contano già letta — il loro segno è preso prima della lettura dal backoffice,
  `segnata_il` dopo la sua risposta —, e vale il loro numero: al più una in più fino alla visita dopo, mai una in meno.
  Dalla `v1.13.0` scende solo se l'elenco in pagina al clic non era più vecchio dei dati del clic: se la pagina ha avuto
  dati nuovi dopo aver letto l'elenco — il pannello è rimasto aperto mentre i dati cambiavano —, la notifica può essere
  stata letta altrove nel mezzo e quei dati la possono contare già letta; lì non si sa, e vale il loro numero (fino alla
  `v1.12.0` scendeva lo stesso, e poteva togliere uno di troppo). L'elenco non è più vecchio dei dati quando il suo
  `aggiornati_il` non viene prima del loro; se uno dei due segni manca, solo quando è stato chiesto con quello stesso
  oggetto `dati`: un test che ridà alla `Cornice` un oggetto `dati` nuovo fra l'elenco e il clic non vede scendere il
  numero.
  Con due schede su due workspace la lettura parte lo stesso, ma il numero dei
  dati della pagina non scende: quella notifica non è fra le sue. Se la lettura fallisce
  in pagina non cambia niente: la notifica resta da leggere, e il numero com'era (fino alla `v2.13` la risorsa si apriva lo
  stesso). La risposta di un'altra persona a una scheda rimasta ferma ricarica la pagina («Le rotte della cornice»). Con
  `window.location.assign` (il `naviga` di partenza) la pagina se ne va alla risposta, e il numero nuovo arriva coi dati della pagina dopo (fino alla `v2.13` la destinazione
  poteva arrivare prima della risposta, e la pagina dopo, se leggeva i dati prima che il backoffice avesse segnato la notifica,
  la contava ancora fino alla visita successiva). Resta in pagina con un `naviga` che non la ricarica, come la visita di Inertia dentro lo stesso modulo. A chi usa
  un lettore di schermo il numero nuovo lo dice un avviso che non si vede (`role="status"`, con la classe
  `zr-visually-hidden`): dalla `v4.17.0` è la zona viva dell'`AppShell` (`notificationsNotice`, riga 14 delle richieste al design
  system), fino alla `v4.16` stava accanto all'`AppShell`, che non aveva un posto per dirlo. Vuoto al caricamento, dice il nome della
  campanella col numero nuovo («Notifiche, 2 non lette», «Notifiche, 1 non letta») e a zero il testo `unreadNone` di
  zr-core («Nessuna notifica non letta»), nelle sue lingue. Il numero è quello vero anche oltre 99, dove la campanella
  scrive «99+». L'avviso parla solo per il numero che scende con un clic: quando il numero cambia per un altro motivo
  (dati nuovi, un elenco arrivato, «Segna tutte come lette») non lo dice, e ciò che aveva detto si toglie. Dalla `v4.17.0`
  dopo l'`AppShell` la `Cornice` non rende niente: un test del frontend che cercava l'avviso fra i figli del contenitore lo
  cerca nell'`AppShell`, `[role="status"][aria-live="polite"]`. Dalla `v4.18.0` il numero sceso lo dice l'`AppShell` da sé (richiesta 56), coi testi della cornice: quando scende entro 10 secondi
  dal clic su una notifica non letta; la cornice non lo calcola più, e nello stato ridotto svuota la zona. È quella accanto alla
  campanella, `.zr-top-actions > [role="status"]`: sotto il campo della ricerca ce n'è un'altra, quella del numero dei risultati.
  Per i test di un frontend che passa alla `v1.12.0` cambiano cinque cose: tre sono delle notifiche, e sono quelle che
  seguono; due sono della ricerca, e stanno nel punto «La ricerca», qui sotto (senza `workspace` in una risposta finta di
  `POST /cornice/ricerca` la ricerca mostra il suo errore, e il segnaposto e l'aiuto del campo hanno testi nuovi). Una
  risposta finta di `GET /cornice/notifiche` senza `workspace` manda ogni clic alla pagina delle notifiche: le si
  aggiunge `workspace`, con lo slug dei dati della pagina. Un clic su una notifica non letta che apre la sua risorsa fa
  partire una richiesta in più, la `PATCH` della lettura: una parte server finta che non la aspetta la vede arrivare. E
  chi conta i figli del contenitore della `Cornice`, o ne prende l'unico, ne trova due: vale anche per una regola CSS sui
  figli del contenitore. Si trovano cercando `cornice/notifiche` e `<Cornice` nei test del frontend; le due della ricerca cercando `cornice/ricerca` e i testi di prima, che il suo punto elenca.
  Per i test di un frontend che passa alla `v2.14.0` cambiano due cose. Un clic su una notifica che ha una destinazione,
  anche già letta, apre solo se la `PATCH` finta della lettura risponde `{"data": {"letta": true}}`: una parte server finta
  che risponde altro, o non risponde, non vede aprire niente. E l'apertura arriva dopo la risposta, non nello stesso giro
  del clic: chi guarda `naviga` subito dopo il clic aspetta prima la risposta finta. Si trovano cercando `/lettura` e
  `cornice/notifiche` nei test del frontend.
- **La ricerca** (Ctrl/Cmd+K) chiede `POST /cornice/ricerca` dal secondo carattere, 300 ms dopo l'ultimo tasto, con la parola
  nel corpo (`{q}`) e il gettone CSRF del cookie `XSRF-TOKEN` nell'header `X-XSRF-TOKEN`, come «Segna tutte come lette»: dalla
  `v1.8.0` ciò che la persona cerca non sta più nell'indirizzo della richiesta del browser. Nel codice del frontend non cambia
  niente; un suo test che chiama la GET passa alla POST. Dalla `v1.15.0` anche il tratto dal server del modulo al backoffice
  porta la parola nel corpo: la parte server chiama `ricerca.crea`, una POST, e l'indirizzo di quella richiesta non porta
  query. Per i test di un frontend che passa alla `v1.15.0` cambiano due cose: un backoffice finto che risponde alla ricerca
  la riceve come `POST /v1/ricerca` con la parola nel corpo (`{q}`), non più come GET con `q` nell'indirizzo (il
  `BackofficeFinto` di zr-auth risponde alla ricerca dalla `v0.12.18`); e ogni risultato di `POST /cornice/ricerca` ha
  `contesto`, che un caso che confronta la risposta intera aggiunge. Cambiano anche il segnaposto e l'invito del campo, che non sono più i due
  testi fissi di prima (più sotto). Una parola nuova annulla la richiesta di prima, e una risposta arrivata tardi non
  sostituisce mai quella dell'ultima parola. Fa eccezione il `429` del freno, che è della persona e non di una richiesta:
  dalla `v1.17.0` anche quello di una richiesta che non è più l'ultima annulla la ricerca in volo e mette l'errore al posto
  dei suoi risultati (nella `v1.16.0` armava il freno senza mostrare l'errore). In un browser una richiesta annullata non
  risponde, e il caso non si dà; si dà nei test di un frontend, con una `fetch` finta che non guarda l'annullo.
  Dalla `v2.8.0` il codice della ricerca — la richiesta, ciò che si fa della risposta, la riga di un risultato — è un pezzo
  a richiesta, fuori dal JS d'ingresso: la cornice lo chiede con `import()` al primo fuoco nel campo della ricerca, o alla
  prima parola se il fuoco nel campo non c'è stato, mai quando si monta. Chi scrive prima che il pezzo sia arrivato vede
  «Sto cercando…», e all'arrivo parte una richiesta sola, con l'ultima parola che il campo ha dato alla cornice: quella che
  c'era 300 ms dopo l'ultimo tasto. Una lettera battuta in quei 300 ms parte al loro scadere, come ogni parola scritta mentre
  una ricerca è in volo: annulla la richiesta di prima, e i risultati sono di ciò che è nel campo. Dalla `v4.18.0` il caricamento dal tasto lo
  mostra l'`AppShell` (richiesta 46), e una parola che nel campo non c'è più non parte all'arrivo del pezzo. Una cornice smontata
  prima dell'arrivo — il layout la rifà quando cambia il workspace, anche con la stessa persona — non cerca più la parola
  scritta in lei, e all'arrivo non parte niente (dalla `v2.11.2`). Se il pezzo non arriva —
  la rete che cade, un file che una build nuova ha tolto — sotto il campo c'è l'errore della ricerca, lo stesso avviso di
  una rotta che fallisce: non un caricamento che non finisce e non «Nessun risultato», e nessuna richiesta parte. Si riprova scrivendo: ogni parola dopo richiede il pezzo, anche la stessa riscritta, passata
  l'attesa che dalla `v2.11.5` segue un pezzo non arrivato (nell'attesa la parola non lo richiede, e sotto il campo resta
  l'avviso), e in Chromium lo richiede davvero, all'indirizzo
  che la build ha scritto e con una coda, come «Riprova» per la campanella (vedi «Le notifiche»); arrivato, si cerca ciò che
  è nel campo. Un pezzo non arrivato non accende il freno del `429`: fra una richiesta del pezzo e l'altra c'è solo l'attesa del
  pezzo (fino alla `v2.11.4` nessuna: ne partiva una per ogni parola scritta e per ogni fuoco nel campo, al ritmo di chi
  scrive). Un file che una build nuova ha
  tolto non arriva nemmeno riscrivendo: lì la pagina va ricaricata. Per questo pezzo vale ciò che «Le notifiche» dice di
  quello della campanella: il JS che contiene la cornice non si serve con una coda (`app.js?v=3`). Il pezzo lo importa col suo
  nome, senza la coda, e il browser lo scarica e lo esegue una seconda volta: se è anche il JS che monta la pagina, al primo
  fuoco nel campo della ricerca la pagina si monta di nuovo, il fuoco si perde e ciò che si scrive subito dopo non entra nel
  campo (visto in Chromium 151 sulla build `ZR_INGRESSO_CON_CODA=1 npm run demo`). Se non è il JS che monta la pagina,
  dalla `v2.16.0` la ricerca arriva: il pezzo riceve dalla cornice chi è a schermo e la funzione che chiama la parte server,
  e non li prende dalla seconda copia del codice delle richieste per la cornice, dove nessuno è a schermo; e il freno
  del `429` lo riconosce dai secondi, non dalla classe dell'errore, che in quella copia è un'altra (visto in Chromium 151 sulle
  pagine di prova di `npm run demo`, col JS che contiene la cornice chiesto con `?v=3` dal JS che monta la pagina: i risultati
  entro due secondi dalla parola). Il JS che contiene la cornice si scarica e si esegue lo stesso una seconda volta, con ciò
  che segue se è anche quello che monta la pagina. Fino alla `v2.15` lì la richiesta della ricerca non partiva, e il riquadro
  restava in caricamento senza un errore. Un pulsante
  per riprovare nel riquadro della ricerca
  l'`AppShell` non lo ha: è chiesto al design system, e il pacchetto non ne disegna uno suo. Nel codice del frontend non
  cambia niente; per i suoi test vedi «Passare alla v2.8».
  Un risultato porta tipo, id e titolo e, dalla `v1.15.0`, il `contesto`: di che
  prodotto è lo dice il registro, dal tipo. Dalla `v1.15.0` la cornice mostra sei tipi: di Project Management le schede
  (`board.scheda`), le board (`board.board`) e le aree (`board.cartelle`); del CRM i contatti (`crm.persona`), le
  aziende (`crm.organizzazione`) e le opportunità (`crm.trattativa`). Fino alla `v1.14.0` mostrava solo board e cartelle.
  Dalla `v1.17.0` la ricerca trova anche i membri del workspace (`workspace.membro`): non sono di un modulo, il backoffice
  li cerca in ogni workspace, anche senza moduli attivi, e nel registro stanno nella voce `home`. I
  risultati stanno raggruppati per tipo, col nome del tipo nella lingua (Schede, Board, Aree, Contatti, Aziende,
  Opportunità), il nome e il tono del prodotto e l'icona del tipo; i gruppi escono nell'ordine del backoffice, quello del
  primo risultato di ognuno, e dentro un gruppo i risultati nel suo ordine. Il gruppo dei membri è «Membri» (in inglese
  «Members», in spagnolo «Miembros»), con l'icona del tipo; la voce `home` non è un prodotto, e un membro non ha a destra il
  nome di un prodotto, né un tono. Dalla `v2.0.0` il titolo di un risultato è pulito come i nomi di una notifica: senza i
  caratteri che cambiano la direzione del testo, con a capo e caratteri di controllo ridotti a uno spazio; un risultato
  senza un titolo che si vede non si mostra. Sotto il titolo sta la seconda riga: i testi di
  `contesto` che il registro dice per quel tipo, uniti da « · » — board e lista di una scheda, azienda e ruolo di un
  contatto, pipeline e fase di un'opportunità —, solo quelli che ci sono; un'azienda, una board e un'area non hanno una
  seconda riga; un tipo che il registro non ha non si mostra. Sotto il nome di un membro sta il suo ruolo, nella lingua
  della persona: «Proprietario», «Amministratore», «Membro» (in inglese «Owner», «Admin», «Member», in spagnolo
  «Propietario», «Administrador», «Miembro»). Il backoffice dà un codice (`proprietario`, `amministratore`, `membro`), e la
  cornice mostra il testo che quel codice ha nella lingua, mai il codice; con un codice che il registro non ha la riga ha
  solo il nome (dalla `v4.27.0` sotto resta l'email, se c'è). Dalla `v4.27.0` dopo il ruolo sta l'email del membro,
  pulita come un nome: «Amministratore · marta@example.com». Il backoffice la dà da zr-backoffice #2917, e trova un
  membro anche da un pezzo della sua email («marta@exa»), che la cornice manda com'è scritto. Di `contesto` la parte
  server lascia passare il `ruolo` e l'`email` del solo membro; fino alla `v4.26.1` passava il solo `ruolo`, e l'email di
  un membro non usciva. Dalla `v1.18.0` un'opportunità chiusa mostra anche l'esito, per terzo: «Vendite · Proposta · Vinta», o
  «… · Persa» (in inglese «Won» e «Lost», in spagnolo «Ganada» e «Perdida»). Dell'esito il backoffice dà il codice
  (`aperta`, `vinta` o `persa`) e il registro ha i soli `vinta` e `persa`: un'opportunità aperta resta con pipeline e fase,
  senza un terzo testo. Dalla `v1.14.0` non si mostra nemmeno un risultato il cui id
  non ha la forma di un id (lettere, cifre, `-` e `_`, da 1 a 64): un id così non entra in un indirizzo. Scegliere un
  risultato apre l'indirizzo del suo prodotto, nel workspace dei risultati, seguito dal percorso del tipo: una board si apre
  su `https://board.zeiras.com/w/<slug>/b/<id>`; un'area non ha una pagina sua, e si apre sulla pagina del workspace
  dove stanno le aree, `https://board.zeiras.com/w/<slug>`; una scheda su `https://board.zeiras.com/w/<slug>/c/<id>`, un
  contatto su `https://crm.zeiras.com/w/<slug>/contacts/<id>`, un'azienda su `https://crm.zeiras.com/w/<slug>/companies/<id>`,
  un'opportunità su `https://crm.zeiras.com/w/<slug>/opportunities/<id>`: gli stessi percorsi che aprono le notifiche. Dalla
  `v1.17.0` un membro si apre su `https://app.zeiras.com/w/<slug>/impostazioni/membri/<id>`, in Impostazioni › Membri: la
  pagina è di zr-home, apre l'elenco dei membri col pannello di quel membro, per tutti e tre i ruoli, e per un id che non è
  più di un membro del workspace rimanda all'elenco. Nel CRM
  le aziende e le opportunità stanno dietro una voce che un workspace può spegnere: se è spenta la pagina di quel risultato
  risponde 404, ed è una risposta del CRM. Dalla `v1.12.0` lo `<slug>` è quello che la risposta dice (`workspace`), che non
  è sempre quello dei dati della pagina: la sessione ha un workspace solo, e con due schede su due workspace la scheda
  rimasta indietro cerca in quello in cui la persona è entrata per ultimo; fino alla `v1.11.0` apriva quei risultati nel
  proprio, dove non ci sono. Una risposta senza `workspace`, o con un `workspace` che non è un testo o è vuoto, è un errore
  della ricerca: senza non c'è un indirizzo sicuro, e la cornice non ripiega sul workspace della pagina. Così risponde anche
  una parte server finta, nei test di un frontend, che dà i risultati senza `workspace`: le si aggiunge `workspace`, con lo
  slug dei dati della pagina (si trovano cercando `cornice/ricerca` nei test del frontend). Dalla `v1.13.0` è un errore
  della ricerca anche un `workspace` che non ha la forma di uno slug — minuscole e cifre, a pezzi uniti da un trattino, la
  stessa che vale per una notifica —: con `..` l'indirizzo di un risultato sarebbe un altro. Una parte server finta che
  risponde con uno slug fuori forma (`Acme`, `acme_marketing`) va corretta. Se la rotta fallisce, l'errore della ricerca,
  mai «Nessun risultato». Dalla `v1.17.0` il segnaposto del campo è uno solo, uguale in ogni workspace e in ogni modulo:
  «Cerca nel workspace…» (in inglese «Search the workspace…», in spagnolo «Busca en el workspace…»). Non nomina le fonti: che
  cosa si può cercare lo dice l'invito che si legge prima di due caratteri. Dalla `v1.15.0` l'invito dice le fonti della
  ricerca nel workspace: i tipi di risorsa dei moduli che lì sono `attivo`, nell'ordine del registro, ognuno col nome da
  elenco che ha nella lingua (`searchSource.<prodotto>.<tipo>`: «schede», «board», «aree», «contatti», «aziende»,
  «opportunità»). Dalla `v1.17.0` dopo di loro vengono i membri del workspace (`searchSource.home.workspace.membro`:
  «membri»): sono una fonte in ogni workspace, anche senza moduli attivi, e sono nominati per ultimi. L'invito le nomina
  tutte, unite come la lingua unisce un elenco (`Intl.ListFormat`). Con Project Management attivo e il CRM no: «Cerca schede,
  board, aree e membri: scrivi almeno 2 caratteri.» (in inglese «Search cards, boards, areas, and members: type at least
  2 characters.», in spagnolo «Busca tarjetas, tableros, áreas y miembros: escribe al menos 2 caracteres.»); col CRM attivo
  l'invito nomina anche contatti, aziende e opportunità, prima dei membri. Un modulo `disponibile` o in arrivo non dà fonti.
  Dalla `v2.25.1` il contenitore delle board si chiama «Area», come in zr-home e zr-board: «Aree» nel gruppo dei risultati e
  «aree» nell'invito (in inglese «Areas» e «areas», in spagnolo «Áreas» e «áreas»), e «Nuova area», «{who} ha creato l'area…»
  nei titoli delle notifiche; le chiavi, gli id degli eventi (`com.zeiras.board.cartella.*`) e il tipo `board.cartelle` non
  cambiano.
  Dalla `v3.6.0` la ricerca trova anche le prenotazioni e i calendari di Bookings, dove Bookings è `attivo`: l'invito li
  nomina dopo le fonti dei moduli che lo precedono nel registro («prenotazioni», «calendari»; in inglese «bookings»,
  «calendars», in spagnolo «reservas», «calendarios»), e il segnaposto resta quello unico. Una prenotazione sta nel gruppo
  «Prenotazioni» e un calendario in «Calendari di prenotazione» (in inglese «Bookings» e «Booking calendars», in spagnolo
  «Reservas» e «Calendarios de reservas»); si aprono in Bookings, `/prenotazioni/{id}` e `/calendari/{id}` nel workspace
  dei risultati. La seconda riga di una prenotazione dice quando comincia, nella lingua dei testi e nel fuso che il
  risultato porta, poi lo stato: «mer 4 nov, 10:00 · Confermata». Gli stati sono quattro, `confermata`, `svolta`,
  `non_presentato` e `annullata` («Confermata», «Svolta», «Non presentato», «Annullata»); un altro codice non si mostra.
  `quando` arriva dalla parte server solo come `{il, fuso}`, l'istante in UTC con la Z e il nome IANA del fuso, come quello
  di una notifica (un giorno che il calendario ha, un fuso che il PHP del server conosce, scritto com'è in IANA): in ogni altra forma non passa, e la seconda riga dice solo lo stato. Le risorse di Bookings non stanno
  nella sua voce del registro: stanno in `resources/registro/ricerca.json`, e i loro testi in `resources/lingue/ricerca/`,
  un file per lingua; li legge solo il pezzo della ricerca, e la voce ne ha i tipi in `fonti`, che servono all'invito
  prima che il pezzo arrivi. Nel registro esportato la voce di Bookings ha quindi `fonti` e non `risorse`.
  Senza moduli attivi restano i membri: «Cerca membri: scrivi almeno 2 caratteri.» (in inglese «Search members: type at least
  2 characters.», in spagnolo «Busca miembros: escribe al menos 2 caracteres.»). Dalla `v1.15.0` alla `v1.16.0` anche il
  segnaposto nominava le fonti, al più tre, e i membri non erano una fonte. Un frontend che ha i due testi nei suoi test li
  trova così, secondo i moduli attivi nei suoi dati di prova: con Project Management attivo e il CRM no il segnaposto era
  «Cerca schede, board, cartelle…» e l'invito «Cerca schede, board e cartelle: scrivi almeno 2 caratteri.» (cerca `cartelle…`
  e `e cartelle:`; in inglese `folders…` e `and folders:`, in spagnolo `carpetas…` e `y carpetas:`); con tutti e due attivi il
  segnaposto era lo stesso e l'invito finiva con «contatti, aziende e opportunità: scrivi almeno 2 caratteri.» (cerca
  `e opportunità:`; in inglese `and opportunities:`, in spagnolo `y oportunidades:`); col solo CRM attivo il segnaposto
  era «Cerca contatti, aziende, opportunità…» e l'invito «Cerca contatti, aziende e opportunità: scrivi almeno 2
  caratteri.» (cerca `opportunità…` e `e opportunità:`; in inglese `opportunities…` e `and opportunities:`, in spagnolo
  `oportunidades…` e `y oportunidades:`); senza moduli attivi erano i due testi senza fonti, «Cerca…» e «Scrivi almeno 2
  caratteri.». I due testi senza fonti sono «Cerca…» (in inglese «Search…», in spagnolo «Busca…») e «Scrivi almeno 2
  caratteri.» («Type at least 2 characters.», «Escribe al menos 2 caracteres.»): dalla `v1.17.0` «Cerca…» resta a chi non
  ha accettato i documenti legali, che non ha fonti. L'elenco delle fonti vuole `Intl.ListFormat` nel browser: dove manca,
  in un browser che ha il resto di ciò che i sorgenti usano — la libreria ES2022 (`Array.prototype.at`, `Object.hasOwn`) e
  `Intl.RelativeTimeFormat` —, dalla `v1.16.0` la cornice si disegna lo stesso e l'invito è quello senza fonti, quante che
  siano le fonti; dalla `v1.17.0` il segnaposto lì è quello unico, come ovunque (nella `v1.16.0` era «Cerca…»); nella
  `v1.15.0`, con almeno una fonte, lì il disegno della cornice lanciava un errore. Dove manca anche il resto la cornice
  non si disegna, nella `v1.16.0` come prima: a un browser così lo aggiunge il frontend. I due testi li dà la cornice dai
  testi delle lingue: `searchHintSources` ha il posto dell'elenco, `{sources}`; `searchPlaceholderSources` è il segnaposto
  unico e dalla `v1.17.0` non lo ha più (la chiave resta); `searchPlaceholder` e `searchHint` sono quelli senza fonti.
  Dalla `v1.12.0` alla `v1.14.0` i due testi erano fissi: «Cerca board e cartelle…» e «Cerca board e cartelle: scrivi
  almeno 2 caratteri.» (in inglese «Search boards and folders…» e «Search boards and folders: type at least 2
  characters.», in spagnolo «Busca tableros y carpetas…» e «Busca tableros y carpetas: escribe al menos 2 caracteres.»);
  prima ancora «Cerca progetti, schede, contatti…» e «Cerca in tutti i moduli: scrivi almeno 2 caratteri.». Un frontend
  che li ha nei suoi test li trova cercando `board e cartelle` (in inglese `boards and folders`, in spagnolo
  `tableros y carpetas`), e quelli di prima cercando `Cerca progetti` e `tutti i moduli` (in inglese `Search projects` e
  `across all modules`, in spagnolo `Busca proyectos` e `todos los módulos`).
- **Il menu del profilo** ha Profilo, Impostazioni, Azienda e, dopo una linea, Esci: le prime tre aprono le loro pagine su
  app.zeiras.com (`/impostazioni/profilo`, `/impostazioni/preferenze`, `/azienda`), «Esci» chiama `onLogout`. La voce
  «Piano» è spenta di default: i piani non esistono ancora, e la voce porterebbe a una pagina che non c'è. Si accende con
  la prop `piano` (`<Cornice piano … />`, o sul layout della cornice) quando la pagina del piano esiste su app.zeiras.com
  (`/azienda/impostazioni/piano`): allora il menu è quello del design system, con «Piano» fra Impostazioni e Azienda.
  Dalla `v4.35.0` (#3753) prima della linea c'è sempre anche «Informativa privacy», con o senza `piano`: apre in una scheda
  nuova l'informativa di Zeiras nella lingua della pagina (`https://zeiras.com/privacy/`, `/en/privacy/`, `/es/privacy/`;
  una lingua nuova dà la sua pagina, o quella inglese, nel suo file in `resources/lingue/`, chiave `privacyUrl`). Serve alla
  verifica di Google, che vuole il link all'informativa ben visibile nell'app (Decisione di zr-pm-cc del 13/11). Il design
  system non ha la voce: la aggiunge la cornice, coi suoi pezzi (icona `lock`), e il menu lo dà sempre la cornice
  all'`AppShell`: un modulo non ha bisogno di mettere il link nelle sue pagine.
- **«Il mio spazio»** (dalla `v4.25.0`, #3417): a chi è membro di un workspace e anche cliente di un'azienda con lo spazio
  acceso, il frontend dà la prop `spazio` (`<Cornice spazio={{ href: '/spazio' }} … />`, o sul layout della cornice), e il
  selettore dei workspace ha in cima il gruppo «Come cliente» con «Il mio spazio» (design dcc4, schermata 13): la voce porta
  all'indirizzo, non è attiva, e un clic semplice su un indirizzo di questa origine passa da `naviga`. Chi lo è lo sa il
  frontend (zr-home lo legge da `io.fornitori.elenca`), non la cornice. I due testi («Come cliente» e «Il mio spazio» nelle tre
  lingue) arrivano col pezzo degli avvisi, che la cornice chiede solo con la prop: finché non è arrivato la voce non c'è. Il
  selettore c'è solo se il workspace dei dati sta in un'azienda, come prima. Senza `spazio` la cornice è quella di sempre.
- **Chi non ha accettato i documenti legali** in vigore vede la cornice ridotta, dalla `v1.14.0`: coi dati che portano
  `accettazione_richiesta: true`, o dopo che una rotta della cornice ha risposto 403 `accettazione_richiesta` (finché i
  dati della cornice non sono più recenti di quelli che aveva allora: gli stessi, o dello stesso workspace con un segno non
  più avanti, anche se il frontend li ricrea a ogni disegno o li ritocca nel browser; con dati letti dopo che non lo dicono
  torna quella di sempre, e così coi dati di un altro workspace: da lì quel segnale non vale più, nemmeno per i dati di
  prima; dati senza segno valgono solo finché sono lo stesso oggetto). Nel menu Moduli c'è solo la
  Dashboard, e il pulsante del modulo aperto non c'è. Su una pagina di un modulo che non dà `active`, o lo dà
  vuoto, nessuna voce della barra è segnata: la Dashboard resta segnata solo sulle pagine di app.zeiras.com. La campanella non ha numero, e il suo pannello dice «Non disponibile
  finché non accetti i documenti.», senza notifiche e senza «Segna tutte come lette», «Riprova» e «Vedi tutte»; la ricerca
  dice la stessa frase sotto il campo e non dà risultati. In quello stato la cornice non chiama nessuna delle sue rotte.
  Dalla `v1.16.0`, passata a quello stato, la cornice dimentica la ricerca: tornata quella di sempre non mostra i
  risultati di prima, e se nel campo è rimasta una parola sotto si legge «Nessun risultato per «parola»», anche se quella
  parola non è stata cercata, finché la persona non scrive ancora (l'`AppShell` non sa svuotare il campo: è chiesto al
  design system).
  Sopra il contenuto della pagina, che resta, c'è un avviso («Ci sono documenti da accettare») col pulsante «Vai ai
  documenti», che porta a `https://app.zeiras.com/legale/accetta?ritorno=<indirizzo della pagina>`: l'indirizzo è quello
  in cui la persona è al clic, e va nel `ritorno` solo se comincia con `https://` e non supera i 2000 caratteri (senza
  `ritorno`, dopo l'accettazione zr-home porta alla Dashboard). Il `ritorno` è una richiesta: dove la persona torna dopo
  l'accettazione lo decide zr-home. La pagina dell'accettazione è di zr-home e sta fuori dalla
  cornice: la cornice non mostra testi legali, non dice quali documenti mancano e non fa accettare niente. Il menu del
  profilo resta intero, ed «Esci» funziona. Che cosa fa il frontend: dà i dati alla cornice così come sono; non legge
  `prodotti` vuoto come «Presto» (guarda `accettazione_richiesta`); lascia a zr-auth il rimando dalle proprie visite che
  chiamano `/v1` (a una richiesta JSON zr-auth risponde 403 senza rimando, e lì decide il frontend: «La parte server»);
  sulle rotte `/cornice/*` non mette un middleware che chiama `/v1` senza prendere quel 403; e se a chi non ha accettato
  non vuole mostrare le voci del modulo e il «+», non li dà (`nav`, `create`): la cornice li mostra come la pagina li dà.
  In quello stato `flush` non vale: l'avviso sta nel margine della pagina, in un contenitore suo (`div.zr-stack`) prima
  della pagina. La pagina resta dov'è fuori da quello stato — dentro `main.zr-main`, o dentro `div.zr-main-body` se la
  pagina ha il percorso (`crumbs`) —, subito dopo l'avviso, e quando lo stato arriva o
  se ne va non si rimonta (dalla `v1.15.0`): ciò che è scritto in un campo, il fuoco e lo scorrimento restano, e i suoi
  effetti non ripartono. Vale comunque lo stato arrivi: dal 403 di una rotta, o coi dati di una visita che tiene la pagina
  montata. I
  quattro testi sono di zr-core, nelle tre lingue (`acceptanceTitle`, `acceptanceText`, `acceptanceAction`,
  `acceptanceOff`). Dalla `v3.7.0` stanno in `resources/lingue/avvisi/`, coi tre di «Zeiras non risponde», e non nel JS
  d'ingresso: la cornice li chiede in un pezzo a richiesta quando passa a uno dei due stati, e l'avviso, con la frase di
  campanella e ricerca, c'è quando il pezzo è arrivato; fino ad allora campanella e ricerca, già spente, dicono i testi di
  sempre. Se il pezzo non arriva perché la rete è caduta per un momento, dalla `v3.8.1` la cornice lo richiede ogni 5 secondi,
  con l'attesa degli altri pezzi a richiesta, finché resta ridotta e la scheda è in primo piano. Dopo un rilascio che ha tolto
  i file coi nomi di prima, con la scheda aperta, richiederlo non basta: l'aiuto di Vite manda su `window` l'evento
  `vite:preloadError`, e un frontend che a quell'evento ricarica la pagina la ricarica anche per questo pezzo. Un caso di un frontend che cerca l'avviso subito dopo il disegno prima lo aspetta:
  `await act(() => vi.dynamicImportSettled())`. Una lingua nuova porta anche il suo file degli avvisi; senza, gli avvisi
  sono in inglese. Campanella e ricerca si spengono con ciò che l'`AppShell` ha oggi per un errore: il design system non
  ha ancora uno stato «non disponibile».
- **L'assistenza** (dalla `v4.22.0`, #2909): coi dati che portano `assistenza`, sopra la cornice c'è la fascia di assistenza.
  Dalla `v4.35.0` (#3878) anche sopra la cornice del cliente, coi dati di `Cornice::datiDelCliente()` (vedi «La cornice del
  cliente»).
  Dalla `v4.34.0` (#3723) è come nel design di admin: una barra citrus a tutta larghezza **sopra l'`AppShell`**, fuori dal
  contenuto, su ogni pagina e a ogni larghezza (anche sotto i 1.024 px, col cassetto chiuso), sempre in vista: l'icona della
  persona, «Stai usando Zeiras come **Anna Bianchi** · anna@example.com», sotto, in piccolo, «Le modifiche che fai valgono
  come fatte da Anna» (o, di sola lettura, «Sola lettura: puoi guardare, non modificare»), e il pulsante «Termina e torna al
  backoffice», che chiama `onLogout` come «Esci»: l'uscita di zr-auth chiude anche l'assistenza. La fascia non si chiude, e
  resta anche nella cornice ridotta, dove l'avviso resta nel contenuto, sotto. Gli stili stanno in
  `resources/css/assistenza.css`, scritto a mano, che il pezzo degli avvisi importa: arriva solo in assistenza
  (zr-pm-74, 14/11), col pezzo, e il CSS di ogni pagina (`bundle.css`, `zeiras.css`) non lo porta. La build del modulo ne fa il
  CSS del pezzo, che arriva prima che il pezzo giri; una pagina che lo carica non scrive niente. L'`AppShell` sta in un contenitore (`zr-assist`) che c'è solo in assistenza: senza, nessuna
  barra e nessun elemento in più, e il DOM della cornice è quello di sempre. Prima della `v4.34.0` la fascia era un `Alert`
  `warning` dentro il contenuto, sopra la pagina (Decisione 22312). Sotto i 1.024 px, col cassetto aperto, il cassetto parte
  **sotto** la barra, e il logo e il selettore «Azienda › workspace» si vedono interi: è uno scostamento dichiarato dal design
  di admin, dove la barra copre la cima del cassetto (decisione di zr-pm-97 del 13/11); lo fa `assistenza.css`, ancorando
  cassetto e velo al corpo, senza toccare i componenti del design system. Allo stesso modo il pannello di dettaglio
  comincia sotto la barra in alto e non copre campanella e profilo, e sul telefono i pannelli della ricerca e delle
  notifiche e il menu del profilo si aprono sotto la barra in alto, interi (si contano dal corpo, con `100cqh`). Dalla
  `v5.171.1` (#5481) anche prima di Chrome 129 e Safari 18.4 e in Firefox fino alla 132, dove un contenitore delle query tiene
  dentro di sé ciò che è fisso alla finestra: dove la condizione del lotto 0656 non vale il corpo non è un contenitore, l'altezza della barra la scrive la fascia, e velo dei dialoghi e menu
  coprono la finestra come fuori dall'assistenza.
  Dalla `v4.34.1` un dialogo sta sopra la barra a ogni larghezza (prima, sopra i 720 px, la barra ne copriva la cima), il
  separatore e il posto dell'email sono del testo della lingua (`{email}`), e se il CSS del pezzo non arriva al primo tentativo
  il pezzo, quando arriva, richiede una volta il foglio di stile che non si è caricato.
  Testi e fascia stanno nel pezzo degli avvisi, che la cornice chiede anche in assistenza.
  In assistenza la campanella mostra e non scrive: il pannello non ha «Segna tutte come lette», e una notifica aperta si apre
  senza segnarla letta, col numero com'era. Una pagina aperta prima che i dati dicessero
  l'assistenza, che chiede la lettura e riceve il 403 `azione_non_consentita_in_assistenza`, apre lo stesso la risorsa: per la
  cornice è un divieto, non un guasto. Le scritture del modulo in assistenza le gestisce il modulo (vedi `MODULO-NUOVO.md`).
  Dalla `v4.32.0` la rotta di uscita del modulo chiede dove mandare il browser a `Cornice::dopoLUscita($altrimenti)`, **prima**
  di chiudere la sessione: dopo un'assistenza è la radice del pannello dello staff con `?assistenza=chiusa` (l'indirizzo è
  `zr-auth.admin`, `ZR_ADMIN_URL`, e resta sul server), altrimenti `$altrimenti`, la destinazione di sempre del modulo. Se il
  backoffice non risponde, o l'indirizzo dello staff non è `https://`, vale `$altrimenti`: l'uscita non si ferma.
  ```php
  $dove = \Zeiras\Core\Cornice::dopoLUscita($accedi);   // prima di Sessione::chiudi()
  ```

Per aprire un indirizzo la cornice usa il browser; un frontend che naviga da sé passa `naviga(indirizzo)`: un prodotto che
apre da sé le sue risorse (una board, senza ricaricare la pagina) lo intercetta lì.

Le frasi delle notifiche di `…/resources/js/frasi` (dalla `v5.55.0`, #4833): fino alla `v5.54.0` l'ingresso portava le frasi
delle tre lingue nel JS della pagina, 10.932 byte con gzip; dalla `v5.55.0` pesa 6.691 byte (il tetto in `peso.test.ts` è la
misura più 20), e ogni lingua è un pezzo a richiesta di circa 2,4 KB: col pezzo della lingua, il primo disegno pesa circa 1,8 KB
meno di prima. Il pezzo della lingua della pagina, `<html lang>`, si chiede appena il modulo si carica, e dalla `v5.91.0`
(#5063, Decisione 38786 di zr-pm-ac) la pagina lo aspetta da sé, prima del primo disegno: `frasiDellaPagina` è la promessa che
si compie quando le frasi sono arrivate. Fino alla `v5.90.0` le aspettava il modulo, con un `await` in cima, che costringeva la
build a spezzare l'ingresso dell'app in più pezzi con inizializzazioni asincrone: senza, il primo carico di un'app con una
pagina a richiesta che usa `frasi` pesa circa 1 KB meno con gzip (React fuori, le due build in `peso.test.ts`, che ne
chiede almeno 800 byte). La promessa non si rompe mai: se il pezzo non arriva, o non risponde in 10 secondi, si compie lo stesso
e i titoli restano quelli di ripiego, mai il codice del tipo. Una pagina che disegna i titoli senza aspettarla mostra al primo
disegno quelli di ripiego, e non si ridisegna da sé quando le frasi arrivano. Con Inertia la pagina che usa `frasi` la
riesporta, e il `resolve` la aspetta dopo aver caricato la pagina; il JS d'ingresso dell'app non importa `frasi` (lo porterebbe
in ogni pagina, circa 6,7 KB con gzip):
  ```tsx
  // resources/js/pages/notifiche.tsx, una pagina a richiesta
  export { frasiDellaPagina as pronta } from '../../../vendor/zeiras/zr-core/resources/js/frasi';

  // resources/js/app.tsx, l'ingresso, senza import di frasi
  createInertiaApp({
      resolve: async (nome) => {
          const pagina = await pagine[`./pages/${nome}.tsx`]();
          await pagina.pronta;
          return pagina;
      },
  });
  ```
Una lingua che non è quella di
`<html lang>`, o il rendering sul server, dove `<html lang>` non c'è, vuole prima `await caricaFrasiDellaLingua(lingua)`:
senza, i titoli sono nella lingua di `<html lang>` (sul server, in inglese) finché la pagina non si ridisegna. Una pagina che cambia lingua senza ricaricarsi chiama
`caricaFrasiDellaLingua(lingua)`, che si compie quando i titoli di quella lingua sono pronti (anche se non arrivano: allora restano
nella lingua della pagina); fino ad allora i titoli sono nella lingua della pagina, mai vuoti. Le firme delle quattro funzioni
non cambiano, e una pagina che si caricava le frasi da sé (`caricaFrasi` del pezzo della campanella) può tornare a queste.

Fuori dalla cornice — le schede dei prodotti nella Dashboard — il registro e il nome di ogni voce nella lingua della
persona si importano dallo stesso ingresso: `registro` e `nomeDellaVoce(voce, lingua)`. Da `…/resources/js/frasi` — dalla
`v2.0.0`: prima dallo stesso ingresso, vedi «Passare alla v2» — si importa
`titoloDellaNotifica(tipo, lingua)`, per chi mostra le notifiche in una pagina sua: dà il titolo di una notifica di quel
tipo nella lingua: è il titolo che il pannello della cornice scrive quando la notifica non ha una frase con chi ha fatto.
`tipo` è il `tipo` della notifica, com'è nella risposta del backoffice (`com.zeiras.board.scheda.creata`); `lingua` è il codice
della lingua della persona, e vale come per la cornice: `it-IT` è `it`, e con una lingua che zr-core non ha il titolo è in
inglese. I tipi che zr-core conosce sono le chiavi `notificationTitle.<tipo>` dell'inglese (`resources/lingue/notifiche/en.json`):
un tipo che non è fra quelle — nuovo nel contratto, vuoto, mancante, o che non è un testo — ha il titolo di ripiego della
lingua («Novità nel workspace»), mai il codice del tipo. Dalla `v4.16.0` prende un terzo argomento facoltativo, l'esito
(`titoloDellaNotifica(tipo, lingua, esito)`, `dati.esito` della notifica): con un esito che le lingue hanno il titolo lo dice
(«Gate respinto»), con ogni altro valore è quello del tipo. Dalla `v1.10.0` si importa anche
`risorsaDellaNotifica(notifica, lingua)`, per la riga sotto il titolo: dà il nome della cosa a cui la notifica si
riferisce: è la riga che il pannello scrive sotto il titolo quando il nome non è già nella frase. `notifica` è la notifica
com'è, del backoffice o di
`GET /cornice/notifiche`: la funzione ne legge `tipo` e `risorsa_nome`. Di norma dà `risorsa_nome` senza gli spazi
intorno e, dalla `v1.20.0`, pulito come nel pannello (vedi «Le notifiche»); per una notifica su un'app (un tipo che comincia con `com.zeiras.app.`), dove `risorsa_nome` è il codice dell'app
(`pm`), dà il nome del prodotto nella lingua, quello di `nomeDellaVoce`. Non dà niente (`undefined`) quando il nome non
c'è — `null`, vuoto, di soli spazi, mancante, o che non è un testo — e quando il codice non è di un prodotto del
registro: lì la riga non si mostra, e il codice mai.
Dalla `v1.19.0` si importa anche `rigaDellaNotifica(notifica, lingua)`, per chi mostra le notifiche in una pagina
sua: dà il titolo e la riga di sotto (`{titolo, sotto}`) come li scrive il pannello, con la frase di chi ha fatto
quando il tipo ce l'ha — vedi «Le notifiche», più sopra —: gli stessi testi del pannello, che le sue frasi le chiede a parte (più sotto). Della notifica legge
`tipo`, `autore_nome`, `risorsa_nome`, dalla `v2.1.0` `azioni` e `board_nome`, e dalla `v3.6.0` `quando`, per la data nel titolo, e dalla `v4.16.0` `esito`, o `dati.esito` della notifica com'è nel backoffice, per il titolo di un Gate deciso, e dalla voce #4333 `persona_nome`, o `persona.nome` della notifica com'è nel backoffice, per il nome di chi è uscito dal workspace nel titolo (`notificationTitlePerson.<tipo>`, col solo `{what}`, e `notificationTitlePersonWho.<tipo>`, con `{who}` e `{what}`), e dalla voce #5140 `progetto_nome` e `decisore_nome`, o `progetto.nome` e `decisore.nome`, per i nomi di Project nel titolo (`notificationTitleIn.<tipo>[.<esito>]/<variante>`, coi posti `{who}`, `{what}`, `{project}` e `{by}`: vince la frase coi più posti che hanno tutti un nome) e per la riga di sotto che dice cosa fare (`notificationAction.<tipo>`): quando sotto il titolo non c'è il nome
della cosa, `sotto` dice quante azioni la notifica racconta e in quale board; `sotto` manca quando sotto il titolo
non c'è niente da scrivere.
`titoloDellaNotifica` e `risorsaDellaNotifica` restano come sono: chi le usa insieme ha la riga di prima, senza le
frasi. Dalla `v2.0.0` tutte e tre si importano da `…/resources/js/frasi`, e i due ingressi non le esportano più; ciò che
segue fino alla `v2.25.4` si importava dall'ingresso, e dalla `v3.0.0` si importa anche lui da `…/resources/js/frasi` (vedi
«Passare alla v3»).
Dalla `v1.11.0` si importa anche
`destinazioneDellaNotifica(notifica, slug, prodotti)`, per chi apre una notifica da una pagina sua: dà l'indirizzo che il
pannello della cornice apre con un clic su quella notifica, ed è la funzione che usa il pannello. `notifica` è la
notifica di `GET /cornice/notifiche`: la funzione ne legge `app`, `tipo` e `ids`; `slug` è il workspace dell'elenco, cioè
`workspace` nella risposta di `GET /cornice/notifiche` (dalla `v1.12.0`), che non è sempre quello dei dati della pagina;
`prodotti` è lo stato dei moduli in quel workspace: `dati.prodotti` vale solo se quello slug è `dati.workspace.slug`. Per
un altro workspace i dati della pagina non dicono niente: il pannello dà ogni voce del `registro`, tranne `home`, come
`disponibile` — se lì il modulo non è attivo lo dice il modulo —, e così fa chi mostra le notifiche in una pagina sua.
Se la risposta non dice il workspace non c'è uno slug da dare, e si apre la pagina delle notifiche. Non
dà niente (`undefined`) quando la notifica non ha dove andare — vedi «Le notifiche», più sopra —, e allora si apre la
pagina delle notifiche: mai un indirizzo composto a metà, nemmeno con uno `slug` che non ha la forma di uno slug:
minuscole e cifre, a pezzi uniti da un trattino (`acme`, `acme-marketing`), com'è lo slug di un workspace nel contratto
del backoffice. Uno vuoto, `..`, uno con una barra, `Acme`, `acme_marketing` non la hanno: anche allora non dà niente.
Chi le notifiche le legge da sé dal backoffice, sul suo server — una pagina delle notifiche sua —, gli `ids` non li ha:
dalla `v1.12.0` li dà un metodo PHP pubblico e statico,
`Zeiras\Core\Http\NotificheDellaCornice::idsDellaNotifica(?string $app, string $tipo, mixed $dati): array`, ed è la
regola con cui li dà `GET /cornice/notifiche`, non una copia. `app`, `tipo` e `dati` sono quelli della notifica, com'è
nella risposta del backoffice, e `dati` è un array di PHP con le sue chiavi; il metodo dà gli id per chiave
(`['persona_id' => '<id>']` per una nota legata al solo contatto), da dare al browser come `ids` della notifica. Dalla
`v1.13.0` un tipo può avere più percorsi, e il metodo dà gli id del primo che `dati` soddisfa per intero, e solo quelli:
per una nota legata a un'opportunità e a un contatto la sola `['trattativa_id' => '<id>']`. Se `dati` non ne soddisfa
nessuno per intero dà gli id in forma del primo percorso, che da soli non aprono niente: col registro di oggi ogni
percorso chiede al più un id, e sono nessuno (`[]`). Per un tipo il cui percorso
non chiede un id — un'attività, che apre «Da fare» — dà `[]`: un `ids` vuoto non vuol dire che la notifica non ha una
destinazione, e se ce l'ha lo dice `destinazioneDellaNotifica`. È un array di PHP, e vuoto in
JSON è `[]`, mentre `GET /cornice/notifiche` manda `ids` sempre come oggetto (`{}` quando è vuoto): chi lo dà al browser
lo converte in un oggetto (`(object)`), e nel browser `ids` ha una forma sola. Dà `[]`, senza eccezioni,
quando la notifica non ha una destinazione — un tipo o un'app che il registro non ha, nessuna app, una voce «Presto» —
e quando `dati` manca o non è un array con le chiavi; un id che manca, o che non ha la forma di un id (lettere, cifre,
`-` e `_`, da 1 a 64), nell'array non c'è. Senza gli id di nessuno dei percorsi del tipo `destinazioneDellaNotifica` non dà
niente, e si apre la pagina delle notifiche. Al browser vanno questi `ids` e non `dati`: i `dati` interi di una
notifica restano sul server del frontend. Un id non è un permesso nemmeno qui: il metodo non controlla che chi riceve la
notifica possa vedere quella risorsa, e lo decide il modulo che apre la pagina. Lo `slug` da dare a
`destinazioneDellaNotifica`, per notifiche lette così, è quello del workspace della sessione nella richiesta che le ha
lette (lo `slug` di `Sessione::workspace()` di zr-auth), e la parte server del frontend lo manda insieme a loro, come
`GET /cornice/notifiche` manda `workspace`. Non è `dati.workspace.slug`: con due schede su due workspace, una pagina
rimasta indietro che ricarica le sole notifiche riceve quelle dell'altro workspace, e coi suoi dati le aprirebbe nel
proprio. Nome e firma del metodo sono un contratto, e cambiano solo con una versione maggiore.
Le destinazioni stanno nel registro, non nel codice: dalla `v3.0.0` in `resources/registro/notifiche.json`, che ha sotto
l'id di ogni modulo una riga per tipo (fino alla `v2.25.4` stavano in `notifiche` della voce del modulo, un campo che dalla
`v3.0.0` le voci non hanno più), col tipo intero dell'evento (`com.zeiras.crm.nota.creata`) e il
percorso nel modulo dopo `/w/<slug>`, dove un segnaposto è `{id}` o `{<nome>_id}` e prende l'id che la notifica ha con
quella chiave (`/contacts/{id}` per un contatto). Un percorso può non avere un segnaposto (`/to-do`, per un'attività):
allora non chiede un id. Dalla `v1.13.0` una riga può avere anche `altrimenti`, la lista dei percorsi che si provano dopo
`percorso`, in ordine, quando la risorsa può stare in più pagine: si apre il primo che ha tutti i suoi id — per una nota
`/opportunities/{trattativa_id}`, altrimenti `/contacts/{persona_id}`, altrimenti `/companies/{organizzazione_id}`. Per questo
un percorso che chiede gli stessi id di uno che viene prima, o di più, non si aprirebbe mai, e nemmeno uno dopo un percorso
senza segnaposto: dalla `v1.14.0` il controllo del registro li rifiuta. Un tipo
che non è un evento, come ciò che il CRM manda a chi diventa responsabile (`crm.persona.assegnata`), è scritto com'è nel
backoffice, senza `com.zeiras.` davanti. Dalla `v1.14.0` ha le sue `notifiche` anche la voce di Project Management: una
scheda nuova, modificata (`com.zeiras.board.scheda.creata`, `com.zeiras.board.scheda.modificata`) o assegnata
(`board.scheda.assegnata`), tutte e tre con `/c/{id}`. Dalla `v1.16.0` c'è la quarta, una menzione in un commento
(`board.commento.menzione`), con `/c/{id}` anche lei: l'id è quello della scheda, e `commento_id`, che i `dati` portano,
non è nel percorso. Dalla `v3.6.1` Project Management ha anche le scadenze di una scheda (`board.scheda.scade_domani`,
`board.scheda.scade_oggi`), con `/c/{id}`, e il promemoria di una To-do (`board.todo.promemoria`), con `/todo?todo={id}`:
un percorso può finire con un parametro, uno, col suo segnaposto. Dalla `v5.114.0` (#4326) un percorso può finire anche con
un'ancora, una sola, `#` e minuscole, cifre o trattini, senza segnaposto: il clic apre la sezione della pagina. Dalla `v4.12.0` anche il Gate deciso
(`board.gate.deciso`), con `/c/{id}`: il Gate è una scheda. Dalla `v5.30.0` (#4331) anche le schede senza assegnatario
(`board.schede.senza_assegnatario`), e dalla #5818 il clic apre la To-do con la scelta «Senza assegnatario», `/todo?vista=senza-assegnatario`
(prima apriva la Board del workspace): un parametro può avere anche un valore fisso, una minuscola e poi minuscole, cifre o trattini, senza segnaposto. E la voce della Dashboard, `home`, la prima del file,
ha l'invito accettato (`io.invito.accettato`), con `/impostazioni/membri`: una notifica senza app (`app: null`) si cerca
lì, e l'app `home` non c'è. Dalla `v5.114.0` (#4326) ha anche i crediti degli assistenti finiti (`assistenti.crediti.finiti`),
con `/azienda/agenti#crediti`: apre Azienda › Agenti alla sezione dei crediti, e l'id dell'azienda, se i `dati` lo portano,
non è nel percorso. Dalla `v4.23.0` (#3398) la voce `home` ha anche le quattro notifiche da cliente di
Bookings (`bookings.cliente.prenotazione.confermata`, `….spostata`, `….annullata`, `….promemoria`), con `/spazio/prenotazioni/{id}`:
aprono la prenotazione in «Il mio spazio» di zr-home, e `pagina_id` e `calendario_id`, che i `dati` portano, non sono nel percorso;
la cornice del cliente le cerca lì solo per una notifica che il backoffice dice da cliente. Dalla `v2.25.3` la voce del CRM ha anche il credito di un pacchetto sotto zero
(`crm.acquisto.scoperto`), con `/contacts/{persona_id}`: apre il contatto, e l'`id` dell'acquisto, che i `dati` portano,
non è nel percorso. Dalla `v3.0.0` il CRM ha anche le due notifiche delle scadenze: il preavviso
(`crm.scadenza.in_preavviso`), con `/contacts/{persona_id}`, altrimenti `/companies/{organizzazione_id}`, altrimenti
`/renewals`, e il riepilogo del giorno (`crm.scadenze.riepilogo_del_giorno`), con `/renewals`; l'`id` della scadenza, che i
`dati` portano, non è nel percorso. Dalla `v3.2.2` il CRM ha anche la richiesta di un cliente sul preventivo
(`crm.preventivo.richiesta`), con `/quotes/{id}`: apre il preventivo, e `trattativa_id`, che i `dati` portano, non è
nel percorso. Dalla `v5.4.0` (#3569) c'è anche la voce di Finanze, `flow`, coi due avvisi che arrivano alla campanella
(`flow.avviso.saldo_non_basta`, `flow.avviso.addebito_non_arrivato`), con `/avvisi/{avviso_id}`, altrimenti `/avvisi`: apre
l'avviso con l'`avviso_id` dei `dati`, mai l'id del soggetto o quello della notifica. Un modulo che vuole i titoli e le destinazioni delle sue notifiche
li chiede all'agente di zr-core, e arrivano con una versione.
Nel registro stanno anche le risorse che la ricerca mostra: una voce ha in `risorse` una riga per tipo, col tipo com'è nel
backoffice (`board.scheda`), l'icona, il percorso dopo `/w/<slug>`, se è un contenitore e le chiavi di `contesto` che fanno
la seconda riga del risultato. Dalla `v1.17.0` ha una risorsa anche la voce `home`, che non è un modulo: il membro del
workspace (`workspace.membro`), col percorso `/impostazioni/membri/{id}` e la chiave `ruolo`. Dalla stessa versione una
risorsa può avere `codici`: le chiavi di `contesto` il cui valore è un codice e non un testo, ognuna coi codici che può
avere (per il `ruolo` di un membro `proprietario`, `amministratore`, `membro`). Dalla `v4.27.0` il membro ha anche la
chiave `email`, dopo `ruolo` e senza codici. Di un codice si mostra il testo che ha
nella lingua, mai il codice, e un codice che il registro non ha non si mostra; una chiave senza `codici` porta un testo,
che dalla `v1.20.0` si mostra pulito come i nomi nelle notifiche, senza i caratteri che cambiano la direzione del testo
e coi caratteri di controllo ridotti a uno spazio (il ruolo di un contatto del CRM). Il testo di un codice sta nei testi del pezzo della ricerca
(`resources/lingue/ricerca/`, dalla `v3.9.0`: prima nelle lingue della cornice) con la chiave
`searchContext.<voce>.<tipo>.<chiave>.<codice>`. Per il membro le lingue hanno cinque testi nuovi: il nome del gruppo
(`home.workspace.membro`: «Membri»), il nome da elenco (`searchSource.home.workspace.membro`: «membri») e i tre ruoli
(`searchContext.home.workspace.membro.ruolo.proprietario`, `….amministratore`, `….membro`). Dalla `v1.18.0` ha `codici`
anche l'opportunità del CRM (`crm.trattativa`), che a `pipeline` e `fase` aggiunge la chiave `esito`: i codici sono `vinta`
e `persa`, coi testi `searchContext.crm.crm.trattativa.esito.vinta` e `….persa` («Vinta» e «Persa»). `aperta`, che il
backoffice dà per un'opportunità aperta, non è fra i codici e non ha un testo: così un'opportunità aperta non mostra
l'esito.
Dalla `v1.20.0` `titoloDellaNotifica` e `rigaDellaNotifica` portano con sé le frasi delle notifiche di ogni lingua: restano
sincrone e danno gli stessi testi del pannello; dalla `v2.0.0` si importano da `…/resources/js/frasi`, non più dai due
ingressi (vedi «Passare alla v2»). Un'app che le usa in una pagina sua
ha le frasi nel pezzo di quella pagina; un'app che non le usa non le porta, e ha solo quelle che la cornice carica a
richiesta. Se quella pagina sta nel JS d'ingresso, frasi e pezzo della campanella entrano nell'ingresso con lei.

Ogni voce del registro porta due sì o no sullo stato del prodotto, e non dicono la stessa cosa. `presto` è della cornice:
un prodotto «Presto» non c'è ancora, e la sua voce non porta da nessuna parte in nessun workspace, qualunque cosa dica il
backoffice. `in_arrivo` è per le pagine senza sessione — Registrati —, che non hanno un workspace a cui chiedere lo stato
di un prodotto: lì un prodotto in arrivo si mostra «In arrivo», non «Disponibile», perché non lo può ancora aprire
nessuno, salvo i workspace che il backoffice ammette in anteprima. Dentro la sessione lo stato di un prodotto lo dà il
backoffice, workspace per workspace, e la cornice `in_arrivo` non lo legge: nel workspace di un'anteprima il prodotto si
apre, se il registro non lo dà «Presto». Ogni prodotto «Presto» è anche in arrivo; quali prodotti lo sono lo dice il
registro (`resources/registro/prodotti.json`). Una pagina senza sessione legge `in_arrivo`, non `presto`:
oggi nessun modulo è in arrivo senza essere «Presto» (Amministrazione lo è stata dalla `v5.192.1` alla `v5.220.0`). Dalla `v1.16.0` il CRM non è più in arrivo (`in_arrivo: false`): dal 12/10/2026 il backoffice lo
dà `disponibile` a ogni workspace. Dalla `v4.29.0` nemmeno Finanze è in arrivo (`in_arrivo: false`): il backoffice la dà
`disponibile` a ogni workspace e la accende in quelli nuovi. Dalla `v5.32.3` nemmeno Project è in arrivo (`in_arrivo: false`): project.zeiras.com è aperto a tutti dal 4/12/2026.
Dalla `v5.153.0` nemmeno Bookings è in arrivo (`in_arrivo: false`): bookings.zeiras.com è aperto a tutti; in arrivo restano i tre «Presto» (AI Board lo è stata nella sola `v5.172.0`). Dalla `v5.220.1` nemmeno Amministrazione è in arrivo (`in_arrivo: false`): business.zeiras.com è aperto a tutti dal 1/1/2027. Fino alla `v1.15.0` il
registro dava in arrivo anche il CRM, fino alla `v5.0.0` anche Finanze, fino alla `v5.32.2` anche Project, fino alla `v5.152.0` anche Bookings, dalla `v5.192.1` alla `v5.220.0` anche Amministrazione. Dalla `v2.22.0` il registro ha anche Finanze (id `flow`,
icona `euro`, tono `pine`, `https://flow.zeiras.com`); il nome è «Finanze» in italiano, «Finance» in inglese, «Finanzas» in spagnolo. Il
modulo di progetto, che ha ancora l'id `pm`, si chiama «Board» in tutte e tre le lingue (prima «Project Management» e «Gestión
de proyectos»): l'id e l'indirizzo non cambiano, cambia il nome che la cornice mostra.
Dalla voce #6014 il registro ha anche il modulo d'amministrazione (id `business`, icona `building`, tono `pine`,
`https://business.zeiras.com`, `plus: true`, dopo AI Board); dalla `v5.192.1` il nome è «Amministrazione» in italiano,
«Administration» in inglese, «Administración» in spagnolo (nella `v5.192.0` era «Business»), e la voce ha avuto `in_arrivo: true`
finché business.zeiras.com non è stato aperto a tutti, fino alla `v5.220.0`: id, indirizzo e API restano `business` (zr-pm-ac, 29/12). Un id nuovo vuol dire un valore in più di
`IdDiProdotto`: un frontend che dà un testo per ogni prodotto (zr-home, `frasiDeiProdotti`) aggiunge `business`, o il suo
`tsc` è rosso. Dalla voce #6020 una voce può avere `ospiti: false`: il modulo non si mostra nel menu Moduli all'ospite del
workspace, nemmeno se il backoffice glielo dà `attivo`, e resta solo quando è il modulo aperto. Si scrive solo dove è falso:
senza il campo gli ospiti vedono il modulo come prima. Oggi lo ha Amministrazione (richiesta di zr-business).

Il colore di un workspace fuori dalla cornice — un elenco dei workspace in una pagina del frontend — lo dà
`tonoDelWorkspace(id)`, dallo stesso ingresso (dalla `v1.7.0`): è la regola che usa il selettore della cornice, quindi per
lo stesso `id` il tono è lo stesso. `id` è l'`id` del workspace, com'è in ogni workspace di `aziende` nei dati della cornice.
Dà il nome di uno dei toni che il design system ammette per un workspace (`pine`, `citrus`, `coral`, `sky`, `plum`), non un
colore: il colore lo mette il CSS del design system (`var(--<tono>)`). Dalla `v5.32.0` il design system ammette anche `tang`, il
colore di Project (richiesta 378), ma i workspace restano sui cinque di prima e nessuno cambia colore (Decisione di zr-pm 31097). Due workspace possono avere lo stesso tono. Un `id`
vuoto, mancante o che non è un testo non ha tono, e la funzione dà `undefined`.

Dalla `v3.6.0` un workspace che ha scelto il suo colore (`colore` di `io.workspace.elenca`, da `workspace.modifica`) ha nel
selettore quel colore, non il tono del suo `id`. Nei dati della cornice sta in ogni workspace di `aziende`, come `colore`, solo
quando è uno dei cinque toni: `neutral`, il colore di chi non ne ha scelto uno, non arriva, e allora vale la regola dell'`id`.
Una pagina del frontend che vuole il pallino del selettore scrive `workspace.colore ?? tonoDelWorkspace(workspace.id)`.

### La cornice montata una volta sola

Montata in ogni pagina, la `Cornice` si rifà a ogni visita di Inertia, e con lei si perdono il testo scritto nella ricerca,
il pannello aperto e le notifiche caricate. `LayoutDellaCornice` la tiene montata mentre la pagina cambia, finché il
workspace è lo stesso. È un'aggiunta: chi monta `Cornice` in ogni pagina non deve cambiare niente. zr-core non dipende da
Inertia: il layout e `useCornice` sono un componente e un hook di React.

```tsx
import { createInertiaApp } from '@inertiajs/react';
import { LayoutDellaCornice, useCornice, type LayoutDellaCorniceProps } from '../../vendor/zeiras/zr-core/resources/js';

// Il layout del frontend, a livello di modulo. Inertia gli dà le props della pagina, e quelle di `Pagina.layout`.
function Layout({ cornice, crumbs, children }: Pick<LayoutDellaCorniceProps, 'cornice' | 'crumbs' | 'children'>) {
    return (
        <LayoutDellaCornice cornice={cornice} product="pm" crumbs={crumbs} onLogout={esci}>
            {children}
        </LayoutDellaCornice>
    );
}

createInertiaApp({ layout: () => Layout, … });

// Una pagina: ciò che sa solo lei lo dà alla cornice montata.
function Board({ board }: { board: { nome: string } }) {
    useCornice({ nav, active: 'board', onNavigate, create: [{ label: 'Scheda', onClick: nuovaScheda }], flush: true });

    return …;
}

// Il percorso viene dai dati del server: la pagina lo dà al layout, prima di montarsi.
Board.layout = (props: { board: { nome: string } }) => ({ crumbs: [{ label: props.board.nome }] });
```

- **Il layout** del frontend rende `LayoutDellaCornice` ed è un componente a livello di modulo, dato a
  `createInertiaApp({ layout })`: finché è lo stesso componente Inertia lo tiene montato, e uno creato dentro un render
  sarebbe nuovo ogni volta. `LayoutDellaCornice` prende le props di `Cornice`, con `cornice` al posto di `dati`: con `null`,
  o senza (una pagina fuori dal workspace), non c'è la cornice e la pagina ha sopra la barra minima (qui sotto). Il layout gliele dà **per nome**, mai con
  `{...props}`: Inertia passa al layout anche le props della pagina, e una prop del server che si chiama `actions` o
  `product` non deve arrivare alla cornice.
- **Senza dati: la barra minima**, provvisoria (dalla `v2.24.0`). Quando la cornice non c'è — `cornice` `null` o mancante, e
  niente `subito` —, la pagina ha sopra una barra sola: il logo, le voci del modulo ed «Esci». Le voci sono le `nav`, `active` e `onNavigate` che il layout riceve come props: quelle che la
  pagina dà con `useCornice` non ci sono, perché la cornice che le riceve non è montata. Per averle anche qui il frontend le dà al layout.
  Non chiede niente al backoffice, così chi arriva su una pagina d'esito o d'errore non resta senza strada. Non è una seconda
  cornice: niente moduli, workspace, ricerca, notifiche, profilo né «+». «Esci» chiama `onLogout`, una voce chiama
  `onNavigate` col suo id, e la voce `active` porta `aria-current="page"`. I testi sono quelli della cornice, nella lingua
  del documento (`<html lang>`), in inglese se manca. Dalla `v5.2.0` (#3847) va a capo invece di scorrere di lato: le voci che non
  stanno su una riga vanno a capo dentro la nav, e la nav che accanto al logo non ci sta va sulla riga dopo; a 320 px col testo al
  200% nessuna voce finisce sotto il logo. Dalla `v5.157.0` (#5398) la pagina sotto ha il margine della cornice intera (32 px, 16
  fino a 720 px di finestra), da subito, anche se la barra non arriva: un margine tuo per questo caso si toglie. Con `flush` dato al
  layout non c'è; `flush` dato dalla pagina con `useCornice` qui non vale, e il margine resta. È un pezzo a richiesta (`barra`, 460 byte con gzip): il layout lo
  chiede con `import()` solo quando la cornice non c'è, la pagina resta nello stesso posto quando arriva, e se non arriva si
  vede da sola. Costa 126 byte con gzip nel JS d'ingresso di chi usa il layout con React fuori (la prova del pacchetto); in un frontend che porta React nella build, misurato su zr-crm, +162 (la `v2.24.0` ne costava 278: il pezzo importava `react/jsx-runtime`, che diventava un chunk a sé, e dalla `v2.24.1` non importa niente: `createElement` glielo dà il layout); l'app che prende
  solo la cornice non cambia. **È provvisoria**: il design system non ha ancora la sua barra minima (è fra le richieste a
  Luciano), e questa è fatta coi soli suoi pezzi, `Logo` e `Button`. Quando la barra c'è nel design system questa si toglie
  e la sostituisce lui, con una versione che lo annuncia.
- **La pagina** dà alla cornice montata ciò che sa solo lei, con `useCornice`: le voci del prodotto (`nav`), la voce attiva
  (`active`), `onNavigate`, le voci del menu «+» (`create`) e il suo nome (`createLabel`, dalla `v3.6.0`: «Nuovo nel CRM»;
  senza, «Crea» nella lingua), le azioni in topbar (`actions`), l'area senza margine (`flush`) e, dalla `v5.53.0`, il
  modulo aperto (`product`) e la voce delle impostazioni (`settings`), e dalla `v5.68.0` la vetrina di un modulo spento
  (`vetrina`). Ciò che dà vince sulle props del layout finché la pagina è montata, e sparisce quando se ne va.
  Nessuna voce attiva si dice con `null`, dal layout (`active={null}`) o dalla pagina (`useCornice({ active: null })`): `null` è un
  valore, e quello della pagina vince anche su una voce data dal layout; ciò che la pagina non dà, o dà `undefined`, resta
  del layout. Le funzioni possono essere nuove a ogni render. Una chiamata sola per pagina, nella pagina o nel suo
  involucro, non in tutti e due: due chiamate non si sommano (ognuna sostituisce tutto ciò che ha dato l'altra, e quando
  una si smonta sparisce anche quello dell'altra). Il tipo di ciò che accetta è `CorniceDellaPagina`. Dove la cornice non
  c'è (senza dati, o fuori dal layout) non fa niente.
- **La vetrina di un modulo spento** (dalla `v5.68.0`, voce #4865, richiesta 437): con `vetrina` (dal layout, dalla `<Cornice>`
  o con `useCornice`) la cornice non ha né ricerca né campanella: niente campo nella barra in alto, Ctrl/Cmd+K non apre
  niente, niente pulsante delle notifiche né pannello. Senza i loro gestori non chiama le rotte delle notifiche, non chiede le
  frasi né il pezzo della ricerca. Il resto (menu Moduli, profilo, «+», azioni) resta quello che la pagina dà. Senza, la
  cornice di sempre.
- **Il campo «Chiedi al <mestiere>»** (dalla `v5.143.0`, voce #5205, richiesta 547): con `chiedi` (dal layout o dalla
  `<Cornice>`) la barra in alto ha, prima delle `actions` della pagina, l'`AssistantAsk` del
  design system per l'assistente del modulo, solo quando è attivo nel workspace; mai nella cornice ridotta, per l'ospite o nella
  vetrina. `chiedi` è `{ onAsk(testo), contesto?, suggerimenti?, risposta?, onAnnulla?, onScelta?, onChiudi? }`: Invio o un
  suggerimento chiamano `onAsk` col testo, la `risposta` (`{ kind: 'done' | 'choices', short?, text?, choices? }`) si legge
  sotto il campo, e le risposte le calcola il modulo. Ctrl/Cmd+Maiusc+K porta al campo, Ctrl/Cmd+K resta della ricerca; sotto
  i 1100 px c'è il pulsante con l'avatar, che apre il campo sopra la barra. Il campo e i suoi testi stanno in un pezzo a
  richiesta, `resources/js/chiedi.ts`, che la cornice chiede solo con `chiedi`. Senza, nessun campo.
- **Il modulo Home** (dalla `v5.53.0`, voce #4832): anche il modulo aperto (`product`) e la voce delle impostazioni
  (`settings`) si danno dal layout o con `useCornice`. Con `product: 'home'` il selettore della barra dice «Moduli › Home» e
  sotto ci sono le voci di `nav` della pagina; nel menu Moduli Home c'è una volta sola, aperta. Senza `product` (la
  Dashboard) la barra resta quella di sempre. `settings: { label, href }` prende il posto di «Impostazioni» in fondo alla
  barra, anche nel cassetto: una voce sola, per esempio
  `useCornice({ product: 'home', nav, settings: { label: 'Impostazioni Home', href: '/w/acme/impostazioni/generali' } })`;
  senza, la voce porta a `/impostazioni/preferenze` di app.zeiras.com. La sezione «Assistenti» non va in `nav`: è
  dell'`AppShell` (`assistantNav`), e la cornice oggi non la riempie, con nessun prodotto.
- **Ciò che dà la pagina** arriva alla cornice subito dopo il suo montaggio, prima che il browser disegni: un effetto di
  montaggio della pagina trova l'area ancora com'era (col margine, anche se la pagina dà `flush`), e chi la misura lo fa
  con un `ResizeObserver`. Con l'SSR di Inertia gli effetti non girano: l'HTML del server esce senza ciò che dà
  `useCornice`. Un elemento dato alla cornice (`actions`) si monta nella cornice, fuori dall'albero della pagina: non vede
  i provider di contesto, gli error boundary e i `Suspense` che la pagina ha intorno. E se due pagine danno un elemento
  dello stesso tipo, React tiene la stessa istanza col suo stato: una `key` diversa per pagina la rifà.
- **Il percorso** (`crumbs`, `onCrumb`) si dà dal layout, non con `useCornice`: sposta la pagina dentro un altro elemento
  della cornice, e dato dopo il montaggio la monterebbe due volte. Viene dai dati del server: la pagina lo dà con
  `Pagina.layout = (props) => ({ crumbs: … })`, una funzione a freccia, e il layout del frontend lo passa. La funzione dà
  sempre la chiave `crumbs`, anche `{ crumbs: undefined }` quando il percorso non c'è: con un oggetto vuoto (`{}`) Inertia
  toglie il layout intero, e quella pagina resta senza cornice. Un clic su una voce del percorso passa da `naviga`, dalla
  `v3.6.0`: non navigate da `onCrumb`.
- **La barra di stato** (`statusBar`) si dà dal layout e, dalla `v5.146.0`, anche con `useCornice`, per i dati che ha solo la
  pagina (`useCornice({ statusBar: <BarraDelProgetto /> })`). Dalla pagina vale solo dove il layout dà il percorso (`crumbs`,
  non vuoto): lì la pagina sta già in `.zr-main-body` e la barra le va accanto; senza percorso la sposterebbe dentro un altro
  elemento e la pagina si monterebbe due volte, e quindi la barra della pagina non si mostra e resta quella del layout. Col
  percorso quella della pagina vince su quella del layout, anche `null` (o `false`, da `cond && <Barra />`), che le toglie
  tutte e due; quando la pagina se ne va torna quella del layout. Come le `actions`, la barra si monta nella cornice, fuori
  dall'albero della pagina.
- **Quando cambia il workspace** — una visita porta un altro slug nei dati — la cornice si rifà, e la pagina con lei: la
  ricerca coi suoi risultati, i pannelli e le notifiche sono di un workspace, e quelli di prima non restano davanti a chi
  è passato a un altro. Fra pagine dello stesso workspace resta montata.
- **Una `<Cornice>` rimasta in una pagina** sotto il layout fa due cornici, una dentro l'altra: chi passa al layout la
  toglie da ogni pagina che lo usa.
- **Le voci con un indirizzo** (la Dashboard, i prodotti, «Impostazioni» in fondo alla barra) sono link veri: il browser
  ricarica la pagina, e la cornice si rifà, a meno che il frontend dia `naviga`: dalla `v2.25.0` un clic semplice con un
  indirizzo di questa origine passa da lì (vedi «I collegamenti della barra laterale passano da `naviga`», qui sotto). Resta
  montata nelle visite di Inertia dentro il frontend.
- **L'area della pagina** è una `scroll-region` di Inertia: a ogni visita torna in cima, con Indietro torna dov'era, e una
  visita con `preserveScroll` la lascia dov'è. Con `flush` l'area non scorre: a scorrere è un elemento della pagina, che
  porta da sé l'attributo `scroll-region` se vuole lo stesso.

### La cornice in due dati

Dalla `v2.1.0` i dati della cornice si possono dare in due parti, per il frontend che non vuole aspettare il backoffice
prima del primo disegno. `Cornice::subito()` legge solo la sessione — lingua, persona, workspace — e non chiama mai il
backoffice; `Cornice::dopo()` legge dal backoffice ciò che `Cornice::dati()` legge da lì — `prodotti`, `aziende`,
`non_lette`, `aggiornati_il` e, per chi non ha accettato i documenti legali, `accettazione_richiesta` — e può arrivare
più tardi. `Cornice::dopo()` dà anche il `workspace` di cui sono quei dati: nel layout vale su quello di `subito`, così se
fra le due richieste la sessione è passata a un altro workspace (un'altra scheda) nome, slug e moduli sono dello stesso.
Dalla `v2.4.0` `Cornice::dopo()` dice anche di chi sono quei dati: porta `lingua` e `persona` come sono nella sessione
dopo quella lettura (la lingua e il nome riletti da io.mostra; l'email, quella dell'ingresso fino alla zr-auth 0.12.62 e
quella di io.mostra dalla 0.12.63) e, in fondo, `sessione_il`, il segno
di quella lettura. Nel layout valgono anche loro su quelli di
`subito`: se fra le due richieste la sessione è passata a un'altra persona la cornice è la sua, coi suoi dati, e i dati
di una persona non stanno sotto il nome di un'altra. Per un frontend che dà al layout `Cornice::dopo()` com'è non c'è
niente da scrivere, e tre cose si vedono. La lingua e il nome della cornice, quando `dopo` arriva, sono quelli riletti
da io.mostra, i più recenti. Dalla `v2.9.0`, con la stessa persona, vale la lingua del dato più recente anche se
`dopo` non è riletto: una pagina che rilegge il solo `subito` dopo che la persona ha cambiato lingua ha i testi della
cornice nella lingua nuova (a una visita era già così, perché `dopo` è richiesto di nuovo), e moduli, workspace e numero
delle notifiche restano quelli del `dopo` che c'è finché non è riletto (provato in Chromium 151 sulla pagina di prova del
layout). Il `subito` riletto porta la lingua nuova solo se la sessione l'ha già: `Cornice::subito()` non chiama il
backoffice, e la lingua della sessione la rileggono `Cornice::lingua()`, `dopo()` e `dati()`. Con `Cornice::lingua()` prima
del controller la rilegge la stessa richiesta; senza, e senza un'altra richiesta che l'abbia riletta dopo il `dopo` che la
pagina ha, il `subito` riletto ha la lingua di prima e niente cambia. Da `subito` passano la sola
lingua e il suo segno, e solo se `dopo` dice di chi è e il segno della lingua c'è da tutte e due le parti: senza, vale
`dopo` come prima.

Dalla `v2.11.0` la lingua ha un suo segno, `lingua_il`: `Cornice::subito()` e `Cornice::dopo()` lo portano dopo
`sessione_il`, in fondo (anche `non_letti`), ed è l'istante in cui è cominciata la lettura di io.mostra che ha confermato
la lingua della sessione per quella persona, cioè una lettura a cui io.mostra ha risposto con l'id della persona della
sessione. In `dopo` e in `subito` è quello che la sessione ricorda, mai l'istante di adesso: la lettura di `dopo` lo
porta avanti solo se io.mostra ha risposto per quella persona ed è più avanti di quello ricordato, e una lettura più
vecchia lo lascia com'è. La parte server lo ricorda nella sessione, alla chiave
`zr-core.lingua`, con l'id della persona: di un'altra persona entrata nello stesso browser non esce, e senza una lettura
che l'abbia confermata non c'è. Dalla `v2.11.4` una lettura più vecchia non cambia nemmeno la lingua della sessione: resta
quella confermata dalla lettura ricordata, e lingua e segno restano una coppia (fino alla `v2.11.3` la lingua superata
entrava nella sessione sotto il segno più nuovo, e a pari segno con `subito` la cornice la teneva). Il nome e le non
lette, quella lettura li porta come sempre. Resta il limite di due richieste in volo insieme: Laravel salva la sessione
intera alla fine di ognuna, e quella che finisce per ultima riscrive la lingua e il segno di quando era partita, una
coppia coerente ma vecchia, che il `dopo` successivo rimette avanti. Un segno della lingua ricordato avanti dell'orologio
di più di cinque minuti (l'ha dato un server del frontend con l'orologio avanti) non vale, come il cookie del segno: la
lettura lo sostituisce col suo. Fra `subito` e `dopo` della stessa persona la lingua è quella del dato col segno della
lingua più avanti; il segno della sessione decide come prima chi è a schermo, e la lingua no. Così si chiude il caso che
fino alla `v2.10.0` restava aperto: un `subito` riletto da solo mentre `dopo` è ancora in lettura ha il segno della
sessione più avanti, ma quello della lingua no, e la cornice non torna alla lingua di prima. E con Indietro su una pagina
della stessa persona letta dopo quella a schermo, ma con la lingua confermata prima, la lingua resta quella nuova, nello
stesso workspace e in un altro. Un `dopo` composto a mano senza `lingua_il` porta la sua lingua, come prima della
`v2.9.0`. Dalla `v2.11.1` due dati senza l'email della persona (composti a mano contro il tipo: l'email assente, vuota o
`null`) sono due persone per il layout, dove ne fa passare la lingua o il nome dall'uno all'altro: con una pagina più
nuova, nello stesso workspace o in un altro, la cornice ha la lingua della pagina; con una pagina più vecchia di un
altro workspace ha la lingua e il nome della pagina, non quelli di chi era a schermo. E dopo una pagina senza la cornice
una pagina senza l'email non rompe più il layout. Chi compone a mano senza l'email i dati di una persona sola perde ciò
che la `v2.11.0` gli dava: con Indietro su una pagina letta dopo, ma con la lingua confermata prima, torna la lingua di
allora. Una scheda rimasta ferma che rilegge il solo `dopo` dopo che la sessione è passata a
un'altra persona mostra la cornice di questa, rifatta, e la pagina con lei. E chi compone `dopo` a mano gli lascia
`lingua`, `persona` e `sessione_il`: senza, vale come prima della `v2.4.0`. Chi compone a mano i dati della cornice dà come
email della persona quella della sessione: con un'altra, campanella e ricerca non funzionano — ricaricano la pagina, dalla
`v2.9.0` al più una volta ogni 30 secondi (prima a ogni uso), e fra una ricarica e l'altra danno il loro errore, dalla
`v2.10.0` dopo 5 secondi.
Tutte e due danno `null` senza sessione o senza workspace. `Cornice::dati()` resta com'è, e chi manda solo
`cornice` non cambia niente.

Dalla `v2.15.0` la richiesta rimandata può costare una lettura di io.mostra in meno. Se prima del controller della pagina
c'è `Cornice::lingua()`, la sua lettura di io.mostra, quando riesce, resta nella sessione (alla chiave
`zr-core.io-mostra-rimandata`), e `Cornice::dopo()`, nella richiesta rimandata, la usa invece di rifarla: le non lette,
`aggiornati_il` e `sessione_il` sono quelli di quella lettura, e la pagina chiama /v1 una volta in meno. Il risparmio c'è
se nella richiesta rimandata il frontend non chiama `Cornice::lingua()`: con Inertia, la chiama solo dove la richiesta
chiede `subito` (senza `X-Inertia-Partial-Data`, o con `subito` dentro). Se la chiama anche lì, `Cornice::lingua()`
rilegge io.mostra e `Cornice::dopo()` usa quella, come prima: le letture restano quelle di prima. Per il resto il
frontend non fa niente, e dal browser non passa nessun dato in più. La lettura tenuta vale a quattro condizioni, tutte
dalla parte server: la stessa persona, lo stesso workspace, il segno ancora quello che la sessione ricorda per la lingua
di quella persona (una lettura fatta dopo, in un'altra richiesta, lo porta avanti), e al più 10 secondi da quando è stata
tenuta, contati sull'orologio del server (una lettura tenuta da un server con l'orologio più avanti di quello che la usa
non vale). E vale una volta sola: `Cornice::dopo()` la toglie dalla sessione, che la usi o no; due richieste della stessa
sessione in volo insieme possono però usarla tutte e due, perché Laravel salva la sessione intera alla fine di ognuna. Una
lettura fallita non resta, toglie quella di prima, e la richiesta rimandata rilegge. Il cambio di workspace la toglie alla
prima richiesta nel workspace nuovo che chiama `Cornice::subito()`, `Cornice::lingua()`, `Cornice::dati()` o
`Cornice::dopo()`, e l'uscita la toglie chiudendo la sessione. `Cornice::lingua()` e `Cornice::dati()` non la prendono:
leggono come sempre (in una stessa richiesta `Cornice::dopo()` va dopo `Cornice::lingua()`, come il middleware prima del
controller). Con due schede della stessa persona nello stesso workspace, la richiesta rimandata dell'una può prendere la
lettura fatta per la pagina dell'altra: sono dati della stessa persona, di meno di 10 secondi, col loro segno. Ciò che il
controller della pagina cambia dopo `Cornice::lingua()` — una notifica segnata come letta in quella richiesta — con la
richiesta rimandata che usa quella lettura arriva alla campanella con la visita dopo.

Sulla rotta della richiesta rimandata il frontend non mette niente: né un middleware suo, né `bloccaSessione()` di zr-auth,
che terrebbe il blocco della sessione fino a 10 secondi e metterebbe in fila le richieste della persona: ognuna aspetterebbe
al più 3 secondi, e poi riceverebbe 503 (fa eccezione la pagina che è anche la rotta di `entra()`: qui sotto). Quella richiesta arriva
quando la pagina è già in mano alla persona, e `Cornice::dopo()` scrive nella sessione la lingua e il nome riletti
(`Sessione::aggiorna`): Laravel, a fine richiesta, salva la sessione che aveva letto all'inizio, sotto l'id di allora, e
senza una protezione una richiesta rimandata lenta, finita dopo che la persona è uscita o è passata a un altro workspace,
rimetterebbe in vita la sessione di prima. La protezione è `SessioneChiusa` di zr-auth, dalla 0.12.31, ed è per questo che
dalla `v2.16.0` zr-core chiede zr-auth dalla 0.12.31: l'uscita e il cambio di workspace cambiano l'id della sessione e
segnano chiuso il vecchio, e una richiesta partita con l'id chiuso non lo rimette in vita. Il gettone non si perde: zr-auth
lo cambia solo entrando, cambiando workspace o uscendo, mai dentro la stessa sessione (risposta di zr-backoffice del
14/10/2026, letta nel codice di zr-auth). La protezione vale a quattro condizioni, tutte dalla parte del frontend: la rotta
della richiesta rimandata, cioè la pagina stessa, sta nel gruppo `web`; `session.block_store` è uno store condiviso fra i
processi, mai `array`, che spegne la protezione senza dirlo (non impostato è lo store della cache predefinito, e vale lo
stesso per quello); l'ordine del gruppo `web` non si riordina (`SessioneChiusa`
ne è il primo); e `zr-auth.sessione_chiusa_secondi` (300) non è più corto della richiesta più lenta. Resta ciò che vale
per ogni sessione di Laravel: fra due richieste della stessa sessione in volo insieme vince quella che finisce per
ultima, e la lingua e il nome si riallineano alla pagina dopo.

Se la pagina è insieme la rotta della richiesta rimandata e una rotta che chiama `Sessione::entra()` (una pagina d'ingresso
che porta anche i dati della cornice), il blocco della sessione (`bloccaSessione()`, il `Route::block` di Laravel) va sulla visita intera e mai sulla
richiesta parziale `dopo`, quella che Inertia manda con `X-Inertia-Partial-Data`. Il macro vale per la rotta, e le due richieste
passano dalla stessa: non le distingue. Il frontend lo prende con un suo middleware, prima di `StartSession` (che legge il blocco
della rotta quando la sessione parte): `$richiesta->route()->block(Sessione::BLOCCO_TENUTA, Sessione::BLOCCO_ATTESA)` se
l'intestazione manca, e niente se c'è; il blocco tocca solo la prima. Vale a condizione che la parziale non chiami `entra()`:
una parziale che la chiama non è coperta da questa regola, e il frontend lo dice a zr-core (risposta a zr-home del 14/10/2026,
voce #2115).

Dalla `v2.4.0` anche l'elenco delle notifiche e la ricerca dicono di chi sono: le due rotte danno `persona`, l'email della
persona della sessione. In una scheda rimasta ferma, senza visitare niente, la sessione può passare a un'altra persona, anche
sullo stesso workspace: quando lì si apre la campanella o si cerca, la risposta è di chi è entrato. La cornice non la mostra
sotto il nome di prima, nemmeno per un disegno: ricarica la pagina, che da lì è di chi è entrato, e fino ad allora il pannello
resta in caricamento. Dalla `v2.9.0` questa ricarica, e le altre dette qui sotto, hanno un tetto e un orologio: su una
pagina caricata da meno di 30 secondi non partono prima che li compia — dalla `v2.10.0` partono allora, da sole —, e se
la pagina non si ricarica la richiesta dà il suo errore dopo 5 secondi. Una risposta che non dice di chi è (una parte
server di prima della `v2.4.0`) vale come prima, e per la
stessa persona non cambia niente. Dalla `v2.5.0` lo dicono anche gli errori di quelle rotte: il 403 `accettazione_richiesta`
e il 429 della ricerca portano `persona`. In una scheda rimasta ferma l'errore di chi è entrato non riduce la cornice e non
ferma la ricerca sotto il nome di prima, nemmeno per un disegno: la pagina si ricarica, come per una risposta coi dati. Lo
stesso per il 403 della lettura di una notifica con un clic (`PATCH /cornice/notifiche/{id}/lettura`): se arriva prima che la
risorsa si apra, la pagina si ricarica al suo posto. Il 403
che zr-auth dà da sé (con `codice`) non dice di chi è, e vale come prima. Chi è entrato senza scegliere ancora un
workspace riceve dalle quattro rotte il 403 `gettone_senza_workspace`: nella `v2.10` e nella `v2.11` portava `persona`,
l'email della sessione, e una scheda rimasta ferma di chi c'era prima si ricaricava da lì. Dalla `v2.12.0` a quella scheda
risponde prima la regola della persona, col 409 `persona_diversa`, e la scheda si ricarica con le stesse regole delle altre
risposte di un'altra persona; il 403 arriva solo alla persona della sessione (una richiesta che non dice la persona riceve
prima, dalla `v2.13.0`, il 422 `persona_mancante`), e porta il solo codice (né nome, né lingua, né workspace, né un'email): per la persona a schermo è l'errore di sempre, senza
ricarica, e il backoffice non si chiama. Con una sessione senza email una richiesta che dice la persona riceve il 409, e una
che non la dice il 422 `persona_mancante` (fino alla `v2.12` il 403). Fino alla `v2.9.0` quella scheda dava solo il suo errore.
Dalla `v2.5.0` anche «Segna tutte come lette» dice per chi lo chiede: la cornice manda `persona`, l'email di chi mostra, e la
rotta la confronta con quella della sessione. In una scheda rimasta ferma, se la sessione è passata a un'altra persona dello
stesso workspace, la rotta non segna niente e risponde 409 `persona_diversa` (fino alla `v2.11` con l'email di chi è
entrato, dalla `v2.12.0` con `persona` vuota): le sue notifiche restano da leggere, l'elenco a schermo non è dato per letto, e la pagina si ricarica. Una richiesta senza `persona` (il JS di
una versione di prima, rimasto in una scheda) vale come prima: la rotta guarda solo il workspace. Assente è la sola chiave
che manca: dalla `v2.5.1` una `persona` che c'è e non è un testo, anche `null`, è un 422 `dati_non_validi`, e la rotta non
segna niente. Nemmeno con una `persona` vuota (`""`): dalla `v2.6.0` è quel 422 anche dove il frontend non ha
`ConvertEmptyStringsToNull`, che Laravel monta di suo (fino alla `v2.5.1` lì era un 409 `persona_diversa`).
Dalla `v2.6.0` la cornice dice per chi chiede in tutte e quattro le richieste, nell'intestazione `Persona` e non più nel
corpo, e la rotta risponde quel 409 a ognuna («Le rotte della cornice»): da una scheda rimasta ferma nemmeno il clic su una
notifica la segna letta a chi è entrato. Fino alla `v2.13` la sua risorsa si apriva solo se arrivava prima di quel 409: se no la
pagina si ricaricava al suo posto, come per il 403 qui sopra (provato in Chromium 151: «Le rotte della cornice»). Dalla `v2.9.0`, su
una pagina caricata da meno di 30 secondi, né quel 409 né quel 403 la ricaricano prima che li compia; dalla `v2.11.5` lì
il clic aspetta la risposta, e davanti a uno dei due la risorsa non si apre: niente è segnato, e niente si apre con la
sessione di chi è entrato (fino alla `v2.11.4` si apriva). Nell'attesa niente lo dice a schermo: il pannello si chiude e la
notifica resta non letta. Dalla `v2.13.0` un secondo clic sulla stessa notifica, mentre la sua lettura non ha risposto, non
fa niente: nessun'altra lettura, e all'arrivo la risorsa si apre una volta (fino alla `v2.12` partiva un'altra lettura, e la
risorsa si apriva due volte); arrivata la risposta, un altro clic vale come il primo. Nella `v2.13` un secondo clic su
un'altra notifica faceva la sua lettura, e all'arrivo la cornice le apriva tutte e due; con A, B e di nuovo A la lettura di A
ripartiva, e A si apriva due volte. Dalla `v2.14.0` il clic aspetta la lettura su ogni pagina, anche di 30 secondi o più (fino
alla `v2.13` lì la risorsa si apriva subito, e con la sessione di chi era entrato in un'altra scheda), e la cornice tiene una
lettura sola in volo: un clic su una notifica qualsiasi, mentre è in volo, non fa niente — nessuna lettura, nessuna
apertura —, e nemmeno quello su «Vedi tutte» o su una notifica senza destinazione, che altrimenti aprono subito la pagina
delle notifiche; alla risposta o all'errore la dimentica, e un altro clic vale come il primo. La lettura non ha un tempo
massimo: se la rete la tiene appesa, nessun clic sulle notifiche apre niente finché la pagina non si ricarica. Con A, B e di nuovo A parte la lettura di A
sola, e alla risposta si apre A, una volta. Una lettura a cui risponde un'altra persona non risponde mai alla cornice: fino alla ricarica della pagina nessun clic su una
notifica apre niente. E la risorsa si apre solo se chi ha fatto il clic è ancora a schermo quando la lettura risponde: se nel
mezzo una visita ha portato la cornice di un'altra persona, entrata in un'altra scheda, o la cornice non c'è più, la lettura
non riesce e non si apre niente (dalla `v2.14.0`).
Una scheda rimasta ferma mostra ciò che aveva — elenco, numero della campanella, risultati — finché da lì non parte una
richiesta: la cornice sa di chi è la sessione solo da una risposta.
Dalla `v2.7.0` la pagina si ricarica solo se a schermo c'è una cornice che non è di chi ha risposto: se una visita ha già
portato chi è entrato e la cornice si è rifatta, una risposta in ritardo a una delle quattro richieste, chiesta da chi
c'era prima, non ricarica la sua pagina, e niente di quella risposta va a schermo (provato in Chromium 151 con l'elenco
delle notifiche). Dalla `v2.12.0` questo vale solo per una risposta che dice chi ha risposto: le quattro richieste mandano
`Persona`, e l'unica risposta di un'altra persona che ricevono è il 409 `persona_diversa`, che non lo dice più: con una
cornice a schermo quel 409 ricarica la pagina anche quando una visita ha già portato chi è entrato (più sotto). Una pagina senza la cornice non si ricarica: lì non c'è nessuno a schermo. Questo vale per ciò che c'è
a schermo quando arriva la risposta: dalla `v2.10.0` un orologio dei 30 secondi già partito guarda di nuovo allo scadere
(più sotto). Se chi ha risposto è una
terza persona — né chi ha chiesto né chi è a schermo — la pagina si ricarica, e dopo è di chi è nella sessione: anche
quando a schermo c'è già lei, entrata dopo quella risposta, perché il browser non sa chi è nella sessione. La regola conta
su una cornice sola nel documento. Con due, a schermo è quella montata per ultima fra quelle ancora montate: le tiene una
pila, e una cornice che si smonta toglie solo sé stessa (dalla `v2.17.1`): se la cornice di chi ha risposto si monta prima
che quella di prima sia smontata, a schermo resta la sua, e allo scadere dei 30 secondi la sua pagina non si ricarica (fra
persone diverse dalla `v2.11.5`, con la stessa persona dalla `v2.17.1`); smontata la cornice montata per ultima, a schermo
torna quella rimasta, anche se è della stessa persona. Fino alla `v2.17.0` nel secondo caso, e nel primo con la stessa
persona, per la cornice nessuno era a schermo: una scheda ferma lì non si ricaricava, un orologio dei 30 secondi già
partito, allo scadere, ricaricava la pagina anche con la cornice di chi aveva risposto, e il clic su una notifica non apriva
la risorsa. Dalla `v2.17.1` la apre anche quando la cornice del clic si è smontata con la lettura in volo, se a schermo c'è
ancora la stessa persona in un'altra cornice. Fino alla `v2.19` restava un limite: la cornice riconosceva chi è a schermo
dall'email, e con A, poi B, poi di nuovo A, smontata una delle due cornici di A, a schermo restava A anche quando la A
rimasta era quella montata prima di B. Dalla `v2.20.0` la pila tiene le persone delle cornici, con la loro impronta, e
ognuna toglie sé stessa: smontata la A montata dopo B, a schermo torna B.
Se il ricaricamento non avviene — la pagina chiede conferma prima di essere lasciata (`beforeunload`) e la persona sceglie di
restare — chi ha chiesto non resta in attesa per sempre (dalla `v2.9.0`): dopo 5 secondi la richiesta si chiude con un
errore. «Segna tutte come lette» si può premere di nuovo, il pannello aperto dice «Non riusciamo a caricare le notifiche»
con «Riprova», la ricerca il suo avviso. Niente di chi è entrato va a schermo, nemmeno nell'errore, e prima dei 5 secondi
niente cambia: il pannello in caricamento, «Segna tutte come lette» in corso. Fino alla `v2.8.0` chi aveva chiesto restava
in attesa finché la pagina non si ricaricava. L'orologio dei 5 secondi parte a ogni ricarica chiamata, non solo quando è
annullata: se la pagina nuova tarda più di 5 secondi, quella che sta per andarsene dice lo stesso il suo errore, senza
niente di chi è entrato (letto nel codice: una ricarica lenta non è provata in un browser). Con due cornici nel documento,
fino alla `v2.17.0`, valeva il limite detto qui sopra: lì la pagina non si ricaricava, nessun orologio partiva, e chi aveva
chiesto restava in attesa, se il limite c'era già quando la risposta arrivava. Provato in Chromium 151 con una pagina che nega il
ricaricamento: passati i 5 secondi «Segna tutte come lette» torna premibile, e il pannello e la ricerca dicono il loro errore.
Dalla `v2.9.0` la ricarica ha un tetto, ed è l'età della pagina: una pagina caricata da meno di 30 secondi non si ricarica
davanti a una risposta di un'altra persona prima di compierli. Subito dopo una ricarica, se la risposta lo dice ancora —
dei dati composti a mano con un'altra email —, ricaricare di nuovo non cambierebbe niente: chi ha chiesto ha
l'errore di sempre, il pannello con «Riprova» e la ricerca col suo avviso, dalla `v2.10.0` dopo 5 secondi come sopra i 30
(nella `v2.9.0` senza aspettare). Di quella risposta niente è disegnato e
niente è tenuto, come quando la pagina si ricarica (l'orologio dei 30 secondi, sotto, tiene solo chi ha risposto). Da 30 secondi in poi la pagina si ricarica come prima: al più una
ricarica ogni 30 secondi. Per ricordarselo il pacchetto non scrive niente nel browser — né `sessionStorage`, né
`localStorage`, né il nome della finestra, né un cookie —: guarda l'orologio della pagina (`performance.now()`), e
all'uscita non c'è niente da togliere (l'unico cookie che il pacchetto scrive, dalla voce #5973 e con la decisione di zr-pm-ac del 29/12,
è `zr_rows`, le righe per pagina che la `DataTable` ricorda per lista: solo il nome della lista e il numero, e «Esci» lo toglie). Dalla `v2.10.0` la cornice di chi c'era prima non resta a schermo oltre i 30
secondi: una pagina che ha ricevuto la risposta di un'altra persona nei suoi primi 30 secondi si ricarica da sola quando li
compie, senza un clic e senza un'altra richiesta. Salvo due eccezioni: la ricarica allo scadere si chiede una volta sola, e
se la pagina la annulla (`beforeunload`) la cornice di prima resta finché da lì non parte un'altra richiesta; in una
scheda nascosta il browser può far scadere l'orologio più tardi (in una congelata, solo quando la riattiva). Fino alla `v2.17.0` ce n'era una terza: con due
cornici nel documento, se il limite c'era già quando la risposta arrivava, nessun orologio partiva (detto sopra). Fino allo scadere l'orologio tiene della risposta solo chi ha
risposto, che gli serve allo scadere (dalla `v2.11.3`): i dati e il resto il browser li può buttare subito. Allo scadere la
cornice riguarda chi è a schermo: se una visita ha già
portato chi ha risposto, la sua pagina non si ricarica; una pagina rimasta senza cornice sì. Dalla `v2.12.0` il 409
`persona_diversa` non dice chi ha risposto (`persona` è un testo vuoto): davanti a quello, se a schermo c'è una cornice,
la pagina si ricarica anche quando una visita ha già portato un'altra persona — una ricarica in più, e ciò che ci ha
scritto si perde. I casi che restano sono due. Una richiesta partita più di 30 secondi dopo una ricarica che non ha cambiato niente ne dà un'altra.
E una pagina senza cornice allo scadere — una visita a una pagina senza la cornice (fino alla `v2.17.0` anche il
limite delle due cornici) — si ricarica anche se ormai è di chi ha risposto: ciò che ci ha scritto si perde. Provato in Chromium 151, con la `v2.9.0`: l'età della pagina riparte da zero a ogni ricarica. La ricarica allo
scadere dei 30 secondi è provata il 14/10/2026 in Chromium 151, con la `v2.10.0` sulle pagine di prova: una risposta di
un'altra persona a pagina appena caricata dà l'errore del pannello dopo 5 secondi e la pagina si ricarica quando ne compie
30, una volta; se prima una visita ha portato chi ha risposto, la pagina non si ricarica; con una risposta che dice sempre
un'altra persona, tre caricamenti in 70 secondi, a 30 secondi l'uno dall'altro; e lo stesso col 403
`gettone_senza_workspace` di un'altra persona.

**L'evento prima della ricarica.** Dalla `v2.13.0`, subito prima di ricaricare la pagina per un cambio di persona — una
risposta di un'altra persona alla campanella, alla ricerca, alla lettura di una notifica o a «Segna tutte come lette» —
la cornice manda sulla `window` un evento `zr-core:altra-persona` (un `Event` semplice, senza dati). Dalla `v2.17.0` lo
manda anche subito prima delle due ricariche per la pagina di un'altra persona senza il segno della lettura (Indietro sulla
voce di chi c'era prima: con `LayoutDellaCornice` la fa il layout, con la `Cornice` montata da sola la cornice). Lì l'evento
parte mentre React disegna: chi lo ascolta ricorda che è successo, come nell'esempio qui sotto, e non aggiorna lo stato di
un componente. Quando la pagina non
si ricarica l'evento non parte: una risposta della persona a schermo, una visita che ha già portato chi ha risposto, una
pagina senza cornice. Parte una volta per ricarica chiesta, anche se poi la pagina la annulla (`beforeunload`). Il
pacchetto non mostra niente e non scrive niente nel browser: se dopo la ricarica il frontend vuole dire perché la pagina
si è aggiornata («Nel browser è cambiato l'accesso…», col suo testo e nelle sue lingue), ricorda lui che è successo, in
questa scheda, e niente della persona:

```ts
// Nel frontend, una volta, prima che la cornice si monti. L'archivio può essere chiuso (SecurityError): allora niente avviso.
addEventListener('zr-core:altra-persona', () => { try { sessionStorage.setItem('accesso-cambiato', '1'); } catch {} });
let accessoCambiato = false; // dopo la ricarica: l'avviso, una volta
try {
    accessoCambiato = sessionStorage.getItem('accesso-cambiato') !== null;
    sessionStorage.removeItem('accesso-cambiato');
} catch {}
```

La pagina di prova del layout lo fa con `?sessione`: dopo «UAT entra un'altra persona» e la ricarica mostra un avviso.

In tutti questi casi la cornice riconosce la persona dall'email. L'email c'è sempre perché la garantisce il contratto del
backoffice: nelle API `/v1` l'email di una persona è obbligatoria, in ogni gettone. zr-auth la porta nella sessione com'è, e
non la controlla.

Dalla zr-auth 0.12.63 l'email può cambiare a sessione aperta (il cambio dell'email di zr-home), e per la cornice la stessa
persona con l'email nuova è un'altra persona. Nella scheda in cui cambia, i primi dati che la portano (un `dopo`, o la
pagina dopo) rifanno la cornice e la pagina del frontend con lei, e ciò che tenevano si perde; con Indietro una pagina di
prima del cambio vale come la pagina di un'altra persona. In un'altra scheda rimasta aperta
la prossima richiesta della cornice passa (dalla `v2.23.0`; fino alla `v2.22` riceveva il 409 `persona_diversa` e la pagina
si ricaricava): la scheda ha la stessa impronta, la risposta dice `persona` com'è nella pagina e la scheda non si ricarica,
ma mostra l'email di prima finché non si ricarica o non si cambia pagina.

Con Inertia la seconda è una prop rimandata. zr-core non importa Inertia: `Inertia::defer` lo scrive il frontend.

```php
// Nel frontend, fra le props condivise con la pagina.
'subito' => fn () => Cornice::subito(),
'dopo' => Inertia::defer(fn () => Cornice::dopo()),
```

```tsx
<LayoutDellaCornice subito={subito} dopo={dopo} product="pm" onLogout={esci}>
    {children}
</LayoutDellaCornice>
```

**Tre cose un frontend non le fa**, perché `subito` e `dopo` siano sempre della stessa persona: **non rilegge `subito`
senza `dopo`** (un ricaricamento parziale con `only`, che chiede la sola prop `subito`), **non tiene `subito` con `once`**,
e **non compone `dopo` a mano** (chi proprio lo fa gli lascia `lingua`, `persona` e `sessione_il`, come detto sopra).
Se succede — alla pagina arriva il `subito` di chi è entrato e fra le props resta il `dopo` di chi c'era — dalla `v2.5.0`
i dati di prima non vanno sotto il nome nuovo: un `dopo` di un'altra persona, letto con una sessione più vecchia di
quella di `subito`, non vale, e **la cornice resta in attesa di un `dopo` di chi è entrato**: ridotta, col suo nome e la
sua lingua, finché la pagina non lo rilegge o non fa una visita. Per la stessa persona il `dopo` vale anche sotto un
`subito` riletto dopo di lui, coi suoi dati e il suo nome, senza attesa; la lingua è quella di `subito` se è sua la
lingua confermata dopo (dalla `v2.11.0`, col segno della lingua; nella `v2.9.0` e nella `v2.10.0` col segno della sessione).
Un `dopo` che non dice di chi è,
o un segno che manca da una delle due parti, si unisce a `subito` come prima della `v2.5.0`.

I tipi delle due parti escono dai due ingressi, dalla `v2.2.0`: `DatiSubito` e `DatiDopo` (`resources/js` e
`resources/js/app`), gli stessi di `subito` e `dopo` del layout.

Che cosa vede la persona:

- **finché `dopo` non arriva** la cornice è montata e ridotta: il nome della persona e quello del workspace al loro
  posto, nel menu la sola Dashboard, nessun avviso. Dalla `v5.157.0` (#5405) anche il modulo aperto: il suo nome nella
  testata e nella barra, il percorso e il fuoco di chi usa la tastiera sono quelli di dopo già dal primo disegno, e restano
  quando il backoffice non risponde; per chi deve accettare i documenti legali fino a quando `dopo` lo dice. L'ospite non
  vede la Dashboard nemmeno in attesa. Dalla `v2.2.0` campanella e ricerca sono nello stato di
  caricamento, non in quello d'errore: il pannello aperto e il riquadro sotto una parola dicono che stanno caricando,
  senza «Riprova». Se la cornice ha già i dati di quel workspace, da una pagina di prima, restano quelli finché non
  arrivano i nuovi; dalla `v2.2.0` la persona e la lingua sono quelle di `subito` della richiesta nuova: se la sessione
  è cambiata da un'altra scheda, il menu del profilo non mostra chi c'era prima. Dalla `v2.3.0` ciò che la cornice tiene è
  della persona che lo ha visto, e la persona è la sua email: se `subito` dice un'altra email sullo stesso workspace — la
  sessione è passata a un'altra persona da un'altra scheda, o uscendo ed entrando — la cornice si rifà, e la pagina con
  lei, come quando cambia il workspace. Riparte ridotta come a un primo caricamento: nessuna azienda, nessun modulo e
  nessun numero di non lette di chi c'era prima, e nemmeno il suo elenco delle notifiche, i suoi risultati e la parola che
  aveva scritto nella ricerca. Con la stessa email e un altro nome o un'altra lingua i dati che ci sono restano, come
  prima. Vale anche con la `cornice` intera, e per chi monta `Cornice` senza il layout: un'altra email rifà la cornice. Una pagina ripresa
  dalla cronologia con Indietro porta il `subito` di allora: dalla `v2.3.0` `Cornice::subito()` dà anche `sessione_il`, il
  segno dell'istante in cui ha letto la sessione, e una pagina col segno più indietro di chi la cornice mostra non cambia la
  persona. Nome, email e lingua restano quelli di chi è entrato, sia in attesa sia quando arriva un `dopo` letto di
  nuovo, che è suo e lo dice. Se la voce della cronologia porta anche il suo `dopo` di allora, quei dati non valgono: restano quelli di
  chi è entrato, e se li sta ancora aspettando la cornice resta ridotta fino alla visita dopo, perché Inertia un `dopo` che
  la voce ha già non lo richiede. Dalla `v2.4.0` vale anche fra due workspace: il layout rifà la cornice a ogni
  workspace, e chi è mostrato lo tiene lui, sopra: è chi ha il segno più avanti, e non torna indietro, per quante voci si
  ripercorrano con Indietro e Avanti. Con Indietro su una pagina di chi c'era prima in un
  altro workspace la cornice resta quella di chi è entrato, col suo workspace e i suoi dati, e non si rifà. Se a quella
  voce manca il `dopo`, quello riletto è di chi è entrato, col suo workspace, e sta sotto il suo nome. Per la stessa
  persona cambia una cosa sola: con Indietro su una sua pagina di un altro workspace la cornice è quella di quel workspace,
  coi dati di allora, ma col nome e la lingua di adesso, non con quelli di allora
  (chi monta `Cornice` senza il layout era già così: lì i dati di una pagina più vecchia di un'altra persona non
  valgono in nessun workspace). Dalla `v2.8.0` nemmeno dei dati senza il segno riportano chi c'era prima — un `subito`
  composto a mano senza `sessione_il`, una `cornice` intera senza `aggiornati_il`: se la pagina è di un'altra persona e il
  segno manca da una delle due parti, la cornice non ne mostra niente, nemmeno il contenuto, e ricarica la pagina, che torna
  di chi è entrato; sotto il layout anche quando la voce di chi c'era prima è di un altro workspace, dove la cornice si
  rifà: lì lo guarda il layout (provato in Chromium 151 sulle pagine di prova, con `?segno=no`, nello stesso workspace e
  in un altro). Senza il segno non può distinguere Indietro da una visita: anche a una visita che porta un'altra persona
  la pagina si ricarica; ricaricata, la cornice parte da chi dice la pagina e non ricarica più. Un tetto alle ricariche non
  c'è: una pagina che a ogni caricamento desse senza segno prima una persona e poi un'altra — un `subito` di una e un `dopo`
  dell'altra — si ricaricherebbe ogni volta. Il tetto che dalla `v2.9.0` hanno le ricariche davanti a una risposta di
  un'altra persona non copre questa: fermata, lascerebbe la pagina vuota, senza un «Riprova». Della stessa persona, senza il segno, vale la pagina come prima. Restano due limiti. La
  cornice sa chi ha mostrato solo finché resta montata: dopo un caricamento da
  capo non sa chi c'era, e una
  pagina di prima che il browser ridà senza richiederla è quella di allora per intero, cornice e contenuto; con Inertia
  lo è anche a un caricamento da capo fatto con Indietro o Avanti, perché il client mostra la voce che aveva salvato. E
  un `dopo` senza `persona` e `sessione_il` — composto a mano, o di una voce della cronologia salvata prima della
  `v2.4.0` — vale come prima: se lo ha riletto un'altra persona su una voce lasciata prima che arrivasse, tiene i dati
  di quella sotto il `subito` di allora. Con `Cornice::dopo()` della `v2.4.0` no: quella voce è per intero di chi l'ha
  riletta, e se poi la sessione torna a chi c'era, con Indietro su quella voce restano il suo nome e i suoi dati. Il contenuto
  della pagina, poi, la cornice non lo tocca mai: con Indietro è quello di allora anche se la persona è cambiata. Per
  questo all'uscita il frontend toglie la cronologia: con la cronologia cifrata di Inertia (`inertia.history.encrypt` a
  `true`, o `Inertia::encryptHistory()` nella richiesta; serve HTTPS) la risposta dell'uscita chiama
  `Inertia::clearHistory()`, e una voce di prima non si legge più: Inertia la richiede alla parte server, che risponde con
  la sessione di adesso:

  ```php
  // config/inertia.php
  'history' => ['encrypt' => true],

  // la rotta dell'uscita, chiusa la sessione
  Inertia::clearHistory();

  return redirect('/');
  ```

  La cronologia che si toglie è quella della scheda che riceve la risposta dell'uscita: la chiave con cui Inertia la cifra
  sta nel `sessionStorage` di quella scheda, e il client la toglie quando gli arriva una pagina di Inertia col segnale.
  Se l'uscita rimanda a una pagina che non è di Inertia (l'ingresso), il segnale arriva con la prima pagina di Inertia
  servita dopo: provalo nel tuo frontend prima di contarci. In una scheda rimasta aperta mentre la sessione cambia da
  un'altra la
  cronologia resta leggibile: lì vale solo ciò che la cornice fa da sé, e il contenuto delle pagine di prima resta.
  Senza avviso la pagina tiene la sua
  forma: una pagina a tutta area (`flush`) lo è dal primo disegno. E la campanella aperta in attesa chiede già l'elenco,
  e il pannello lo mostra quando `dopo` arriva; una parola scritta nella ricerca in attesa non parte subito: quando
  `dopo` è arrivato la cornice cerca ciò che c'è nel suo campo in quel momento, se ha almeno due caratteri ed è cambiato
  da quando l'attesa è cominciata, dovunque sia il fuoco, e non cerca niente se al posto dei dati arriva `non_letti` o
  l'accettazione dei documenti legali. Dalla `v2.5.1` una parola cancellata prima dell'arrivo non viene più cercata, e sotto una parola
  battuta un attimo prima dell'arrivo si legge il caricamento, non «Nessun risultato»: parte all'arrivo, una volta sola.
  Tre limiti restano. Una parola che era già nel campo quando l'attesa è cominciata — rimasta da una ricerca di prima,
  o scritta e non ancora cercata — non parte all'arrivo: al ritorno nel campo sotto si legge «Nessun risultato» finché
  la persona non la ritocca. Il campo è quello della prima `AppShell` del documento: di cornici ce n'è una per pagina,
  e una seconda leggerebbe il campo della prima. E i due caratteri si contano come li conta l'`AppShell`: un'emoji da
  sola ne vale due, parte, e la rotta la rifiuta con un 422;
- **quando `dopo` arriva** la cornice diventa quella di sempre, e la pagina non si rimonta: ciò che la persona stava
  scrivendo in un campo, il fuoco e lo scorrimento restano. Solo se `dopo` è di un'altra persona (un'altra email: la
  sessione è passata a lei fra le due richieste), o di un altro workspace, la cornice si rifà, e la pagina con lei;
- **se il backoffice non risponde** (la connessione, un 5xx, un 429; dalla `v2.17.0` anche un 404, un 409 o un 422, e
  una risposta che la cornice non sa leggere) `Cornice::dopo()` non lancia: dà
  `['non_letti' => true]` col segno della lettura (`aggiornati_il`) e lascia nel log una riga d'avviso, col solo tipo
  dell'errore: un `non_letti` letto prima dei dati che la cornice ha non la riduce. La cornice resta ridotta, con
  l'avviso «Zeiras non risponde» sopra la pagina, senza pulsante (`downTitle` e `downText`; campanella e ricerca dicono
  `downOff`; dalla `v3.7.0` quando arriva il pezzo dei testi degli avvisi, come per l'accettazione), e la pagina resta dov'è. Ogni altro errore di `/v1` — un 403, che dice che la persona non ha più accesso
  e che la cornice ridotta nasconderebbe, un 401 `cliente_non_riconosciuto`, un 400, un 410… — e `GettoneRifiutato`
  passano, come da `Cornice::dati()`, e li tratta il frontend come prima (il 403 `accettazione_richiesta` no: dà i dati
  ridotti). Fino alla `v2.16.0` passavano anche il 404, il 409 e il 422, e una risposta guasta usciva come un errore PHP:
  un frontend che per quei casi compone `dopo` a mano attorno a `Cornice::subito()` dalla `v2.17.0` può togliere la sua
  composizione e dare `Cornice::dopo()` com'è. Dalla `v2.7.0` anche `non_letti` dice di chi è: dopo quelle due chiavi porta
  `lingua`, `persona`, `workspace` e in fondo `sessione_il`. I primi tre sono letti dalla sessione dopo il fallimento,
  come li legge `Cornice::subito()` — senza un'altra chiamata al backoffice, e senza niente di ciò che il backoffice dà.
  I due segni, `aggiornati_il` e `sessione_il`, sono l'istante in cui la lettura è cominciata, come nei dati riusciti,
  e non quello in cui è fallita (fino alla `v2.6.0` `aggiornati_il` era l'istante del fallimento) — anche quando
  io.mostra l'ha già letta `Cornice::lingua()` prima del controller: un `non_letti` arrivato tardi non vale sopra i
  dati di chi è entrato mentre il backoffice non rispondeva. Dalla `v2.11.0` dopo `sessione_il` c'è anche `lingua_il`,
  come in `Cornice::subito()`: quello ricordato per la persona, che questa lettura porta avanti solo se io.mostra ha
  risposto per lei ed è più avanti. Se fra
  `subito` e `dopo` la sessione è passata a un'altra persona, la cornice ridotta porta il nome e l'email di questa, nella
  sua lingua, e non quelli di chi c'era prima: la cornice si rifà, e la pagina con lei — ciò che la persona stava
  scrivendo si perde, come per un `dopo` di un'altra persona —, e lo stesso con un `non_letti` di un altro workspace.
  Un `non_letti` di un'altra persona più vecchio del `subito` che la pagina ha non si unisce, come un `dopo` intero: la
  cornice resta in attesa, senza avviso, finché non arriva un altro `dopo` (fino alla `v2.6.0` usciva «Zeiras non
  risponde»). Se intanto la sessione è finita — chiusa, o col gettone scaduto — `Cornice::dopo()` dà `null`, come senza
  sessione, e nel log non scrive niente;
- **a chi non ha accettato i documenti legali** resta lo stato ridotto di sempre, col suo avviso e il suo pulsante.

La lingua e il nome di `Cornice::subito()` sono quelli dell'ingresso finché una `Cornice::dopo()`, una `Cornice::dati()` o
una `Cornice::lingua()` non hanno riletto io.mostra: dalla richiesta dopo sono quelli nuovi, e dalla zr-auth 0.12.63 anche
l'email. Dalla `v2.4.0` quelli
riletti arrivano già con `dopo`, e la cornice li mostra da quel momento. Se c'è `cornice`, il layout
usa quella e non guarda `subito` e `dopo`.

Due cose da sapere. Se la richiesta rimandata non arriva al browser la cornice resta in attesa — la rete che cade, un
errore del frontend, un 403 di `/v1`, che `Cornice::dopo()` lascia passare: zr-core non lo vede. Il frontend che lo
vede può dirlo da sé, con `dopo={{ non_letti: true }}`, e la cornice mostra l'avviso: un `non_letti` composto a mano,
che non dice di chi è, resta sotto il nome di `subito`, e chi lo compone nella sua parte server lo dà come
`Cornice::dopo()`, con chi è nella sessione e `sessione_il`. Dalla `v2.18.0` non serve comporlo:
`Cornice::ridotta()` dà la cornice ridotta com'è nel ramo `non_letti` di `Cornice::dopo()`, nella stessa forma e nello
stesso ordine — `non_letti`, `aggiornati_il`, `lingua`, `persona`, `workspace`, `sessione_il` e, se c'è, `lingua_il` —, per
il frontend che la vuole lui, per esempio quando il 403 di `Cornice::dopo()` si ripete dopo la ricarica. Non chiama il
backoffice e non scrive nel log. I due segni sono l'inizio della lettura di io.mostra che quella richiesta ha usato
(quella del 403, quella di `Cornice::lingua()`, o nella richiesta rimandata quella della pagina che `Cornice::dopo()` ha
ripreso); in una richiesta senza una lettura sono il primo istante che la forma dei segni può dire,
`0000-01-01T00:00:00.000000Z`: una cornice ridotta non vale mai sopra dati veri arrivati dopo. Senza sessione o senza
workspace dà `null`. E un frontend che mette la lingua
con `Cornice::lingua()` a ogni richiesta legge comunque io.mostra prima del primo disegno, e anche nella richiesta
rimandata, dove `Cornice::dopo()` usa quella lettura: io.mostra si legge due volte per visita. Dalla `v2.15.0` chi la chiama
solo dove la richiesta chiede `subito` la legge una volta (vedi «Dalla `v2.15.0`», sopra).

### La cornice dello staff

Dalla `v3.16.0` il pacchetto ha una seconda cornice, `CorniceDelloStaff`, per chi lavora nel backoffice di Zeiras
(zr-superadmin): il gettone dello staff apre solo i metodi `staff.*`, e `Cornice::dati()` non ha niente da dare. È l'`AppShell`
del design system, riempita da ciò che dà il modulo; dal server non legge niente e non ha rotte. Si prende dai due ingressi:

```tsx
import { CorniceDelloStaff } from '../../vendor/zeiras/zr-core/resources/js/app';

<CorniceDelloStaff
    lingua="it"
    persona={{ nome: staff.nome, email: staff.email }}
    nav={[{ group: 'Backoffice', items: [{ id: 'utenti', label: 'Utenti', icon: 'users' }] }]}
    active="utenti"
    onNavigate={(id) => vaiA(id)}        // anche «settings», la Configurazione in fondo alla barra
    menu={[{ icon: 'user', label: 'Il mio accesso', onClick: () => vaiA('accesso') }]}
    cerca={(parola, segnale) => cercaUtentiEWorkspace(parola, segnale)}
    cercaAllInvio                         // dalla v4.3.0: la ricerca parte solo con Invio
    configurazione={staff.superadmin}     // dalla v4.3.0: con false niente «Configurazione»
    ruolo={staff.ruolo}                   // dalla v4.5.0: già tradotto, «Superadmin»
    sessioneFinoA={staff.scadeIl}         // dalla v4.5.0: quando finisce al più la sessione, ISO
    naviga={(indirizzo) => router.visit(indirizzo)}
    onLogout={esci}
>
    {pagina}
</CorniceDelloStaff>
```

- **Chi è entrato**: `persona` nell'avatar e in cima al menu del profilo. Il menu del profilo è `menu`, una linea e «Esci dal
  backoffice», che chiama `onLogout`: la sessione la chiude il modulo. Dalla `v4.35.1` (#3753) prima della linea c'è anche
  «Informativa privacy», come nella `Cornice`: anche senza `menu`.
- **La barra**: solo le voci di `nav` (coi gruppi, `active`, `onNavigate`), il percorso (`crumbs`, `onCrumb`), `actions` e `flush`
  come nella `Cornice`; con `active={null}` nessuna voce è attiva. In cima «admin.zeiras.com» al posto del workspace (dalla `v4.35.0`, prima «Backoffice di Zeiras»); in
  fondo «Configurazione», che arriva a `onNavigate` come `settings`, e il riquadro «Staff di Zeiras». Dalla `v4.3.0` (#2954) con
  `configurazione={false}` «Configurazione» non c'è, né nella barra né nel cassetto: per chi non è Superadmin; senza la prop
  c'è, come prima. Una voce di `nav` con
  `href` della stessa origine, al clic, va anche a `naviga`: o `href` o `onNavigate` per quella voce, non
  tutti e due, o si naviga due volte.
- **La barra di stato** (dalla `v5.147.0`, #5286): `statusBar`, in fondo alla cornice. Con un percorso (`crumbs`, non vuoto) la dà
  anche la pagina, con `useCornice({ statusBar: <Conteggi /> })`: vince lei, `null` o `false` la toglie, e quando la pagina se ne va
  torna quella della cornice. Senza percorso quella della pagina non si mostra, che la pagina non si rimonti. Delle altre cose di
  `useCornice` questa cornice non ne prende nessuna.
- **La ricerca dello staff**: dal secondo carattere, 300 ms dopo l'ultimo tasto, la cornice chiama `cerca(parola, segnale)` e mostra il
  caricamento; la funzione dà i risultati come li vuole l'`AppShell` (`ShellSearchResult`, con `href`), o rifiuta, e la ricerca
  è in errore. Una parola nuova annulla il segnale di quella di prima, e la sua risposta non entra; dal tasto la ricerca è già
  in caricamento, come nella `Cornice`. Un risultato si apre con `naviga` (di norma il browser va all'indirizzo). Una `cerca`
  che lancia è una ricerca in errore come una che rifiuta. Senza `cerca` il campo non cerca niente, e il pannello dice che non
  ci sono risultati. Dalla `v4.1.1` (#2986), come nella `Cornice`, a ricerca finita una zona di stato nascosta alla vista dice
  quanti risultati mostra il pannello, «Risultati: 12» nella lingua dello staff: un paragrafo in fondo al documento
  (`role="status"`, classe `zr-visually-hidden`) che c'è da quando la cornice è montata, si svuota a ogni ricerca che parte e
  se ne va con la cornice. Dalla `v4.18.0` il caricamento dal tasto e la zona del numero sono dell'`AppShell` (richieste 46 e 134), col testo dello staff, e la zona tace senza risultati; il paragrafo in fondo al documento non c'è più.
- **La ricerca all'invio**: dalla `v4.3.0` (#2965), con `cercaAllInvio` la cornice passa `searchOn="submit"` all'`AppShell`, e
  `cerca` parte solo quando la persona preme Invio con 2 caratteri o più, una volta per Invio, mai da sola mentre scrive: ogni
  ricerca dello staff pesa sul tetto orario del backoffice. Invio sulla parola già cercata ricerca solo se i risultati erano
  vuoti o in errore, o se il pannello si era chiuso nel frattempo (l'`AppShell` dimentica allora la parola cercata). Prima di Invio il pannello dice «Premi Invio per cercare «parola»», e l'invito
  dice di premere Invio, coi testi dello staff. Una parola cambiata dopo i risultati torna a «Premi Invio» senza chiamare `cerca`
  e senza annullare la ricerca di prima, e la zona di stato non dice il numero di una parola che nel campo non c'è più; Invio
  sui risultati apre quello evidenziato. Senza la prop la ricerca è quella di sopra.
- **Cosa non c'è**: il selettore di workspace, il menu Moduli, le notifiche, il registro. La campanella resta, senza numero e
  col pannello vuoto, perché l'`AppShell` la disegna sempre (spegnerla è la richiesta 64 al design system).
- **Il riquadro in fondo alla barra** (dalla `v4.5.0`, #2989): con `ruolo` il titolo è il ruolo con «· 2FA» («Superadmin · 2FA»),
  e con `sessioneFinoA` (una data ISO: `scade_il` del gettone dello staff) il testo dice l'ora della fine, nel fuso del browser e
  nella forma della lingua dei testi: «Sessione al più tardi fino alle 18:30. Ogni azione va nel registro.». Dalla `v4.5.1` (#3030)
  dice anche il giorno quando non è oggi: «fino a domani alle 02:00» il giorno dopo, e il giorno con la data oltre, o per una fine già passata («fino a sabato
  7 novembre alle 02:00»), coi giorni del calendario nel fuso del browser, non 24 ore. La data porta il suo fuso
  (`Z` o `+01:00`): senza, il browser la legge come ora locale. «Al più tardi», e non «attiva
  fino alle» come nel prototipo superadmin, perché 30 minuti d'inattività chiudono la sessione prima (Decisione 20721 di zr-pm). Il
  ruolo lo traduce il modulo; senza le due prop, o con una data che non si legge, il riquadro dice «Staff di Zeiras» e «Ogni azione
  va nel registro.», come prima.
- **I testi** dello staff stanno in `resources/lingue/staff/` (italiano, spagnolo, inglese; in una lingua che zr-core non ha,
  l'inglese), fuori dalle lingue della cornice: un'app che non monta questa cornice non li porta nella build. Se il file della
  lingua della cornice non arriva, anche loro sono in italiano, come il resto (dalla `v4.5.1`, #3031). Il resto — «Salta
  al contenuto», i rimedi di tastiera, i nomi della ricerca — è quello della `Cornice`.

La pagina di prova è `staff.html`, e `scripts/uat-cornice.mjs` la prova con `--staff` (righe S.1-S.3, con la ricerca, Esc, i menu e il cassetto;
dalla `v4.1.1` anche N.1-N.2, Q.1 e D.1-D.2: le linguette del pannello vuoto, quanti risultati, i menu sopra il dettaglio;
dalla `v4.3.0` S.4, su `staff.html?configurazione=0`, e S.5, su `staff.html?invio=1`; dalla `v4.5.0` S.6, su
`staff.html?ruolo=…&fino=…`, il ruolo e la fine della sessione a 1280 e a 390 px; dalla `v4.5.1` S.7, la fine della sessione
domani). Prima del tag zr-core lo lancia su `layout.html` e su `staff.html` in italiano, inglese e spagnolo (`?lingua=en`, `?lingua=es`);
dalla `v4.13.0` anche su `cliente.html`, con `--cliente` (vedi «La cornice del cliente»).

### La cornice del cliente

Dalla `v4.13.0` (#3319, per «Il mio spazio» di zr-home, #3317) il pacchetto ha una terza cornice, `CorniceDelCliente`, per chi
entra in Zeiras come cliente di un'azienda e non ha un workspace suo: le pagine `/spazio/*` di zr-home, con la sessione
dell'accesso (design `zr-account--il-mio-spazio`). Come quella dello staff è l'`AppShell` del design system; delle rotte della
cornice usa solo quella della foto (`/cornice/foto`, quando `persona.foto` c'è), che risponde anche senza workspace: il modulo
registra le rotte della cornice come per la `Cornice`. I dati li dà la parte server, con `Cornice::datiDelCliente()`:

```php
use Zeiras\Core\Cornice;

// nel middleware di Inertia delle pagine «Il mio spazio»: con la sessione dell'accesso, anche senza workspace
return [...parent::share($request), 'cornice' => fn () => Cornice::datiDelCliente()];
```

- **`Cornice::datiDelCliente()`** legge io.mostra col gettone dell'accesso, aggiorna la sessione (`Sessione::aggiorna`) e dà
  `lingua`, `persona` (`nome`, `email`, `impronta`, e `foto` se la persona ne ha una, come in `Cornice::dati()`), `aziende` — le
  aziende in cui la persona è anche membro, coi loro workspace e `nuovo_workspace`, vuota per chi è solo cliente —,
  `non_lette` (dalla `v4.23.0`, #3398: le notifiche da cliente non lette, `notifiche_non_lette` della stessa lettura di io.mostra,
  senza chiamate in più; un intero da 0 in su, e 0 quando il backoffice non lo dà o
  in una sessione col solo gettone di un workspace) e `aggiornati_il`. Un workspace nella sessione non conta: col suo gettone legge
  solo l'assistenza, sotto. Dalla `v4.35.0` (#3878), in una sessione col solo gettone di un workspace — quella di un'assistenza,
  che zr-auth apre senza l'accesso —, dopo `aggiornati_il` c'è `assistenza`, come in `Cornice::dati()` e letta allo stesso
  modo: lo staff entrato con «Accedi come» in un membro che è anche cliente, che apre «Il mio spazio», vede la fascia di
  assistenza sopra la cornice del cliente, e la campanella senza «Segna tutte come lette». Il backoffice apre un'assistenza
  solo in un workspace della persona: chi è solo cliente non si assiste. Con il gettone dell'accesso nella sessione la chiave
  non c'è, e la cornice non chiama `accessi.corrente.mostra`. «Termina e torna al backoffice» chiama `onLogout`, come nella
  `Cornice`: l'uscita del modulo va a `Cornice::dopoLUscita()`. Senza sessione dà `null`, senza
  chiamare il backoffice. Col 403 `accettazione_richiesta` i dati escono ridotti, come in `Cornice::dati()`: la persona senza
  foto, nessuna azienda e `accettazione_richiesta: true`, e la pagina la decide il modulo. Ogni altro errore arriva a chi chiama
  com'è. La lingua di `dati.lingua` è quella del profilo appena letto; dalla `v4.15.0` (#3341) `Cornice::datiDelCliente($lingua)`
  dà invece la lingua della pagina: con il prefisso di lingua nell'indirizzo (`/en/spazio/...`) la cornice segue il prefisso, e
  la lingua la passa il modulo, che il prefisso lo ha letto. Senza, o con una lingua che non ha la forma di una lingua, resta
  quella del profilo; la sessione non la prende, perché vale per quella pagina.
- **`Cornice::linguaDelCliente()`** (dalla `v4.14.0`, #3335) è la lingua della pagina per il middleware delle pagine «Il mio
  spazio», quello che `Cornice::lingua()` è per le pagine di un workspace: senza un workspace `Cornice::lingua()` non rilegge
  io.mostra, e con Inertia le prop condivise (`locale`, le traduzioni) si valutano prima della cornice, quindi dopo un cambio nel
  profilo la pagina usciva nella lingua di prima e la cornice in quella nuova. Legge io.mostra col gettone dell'accesso, anche
  con un workspace nella sessione, aggiorna la sessione e dà la lingua del profilo, se ha la forma di una lingua (se no `null`);
  nella stessa richiesta `Cornice::datiDelCliente()` usa la sua lettura invece di rifarla (io.mostra una volta, e i dati hanno
  il suo segno). Senza sessione dà `null` senza chiamare il backoffice. Non lancia: se il backoffice non risponde dà la lingua
  della sessione e lascia un avviso nel log, e l'errore lo lancia `Cornice::datiDelCliente()` dopo, senza rileggere; col 403
  `accettazione_richiesta` niente avviso, e i dati escono ridotti. Il gettone rifiutato passa, come da ogni altra chiamata.

```php
// nel middleware della lingua delle pagine «Il mio spazio», prima di quello di Inertia
App::setLocale(Cornice::linguaDelCliente() ?? config('app.locale'));
```

```tsx
import { CorniceDelCliente, type DatiDelCliente } from '../../vendor/zeiras/zr-core/resources/js/app';
import '../../vendor/zeiras/zr-core/resources/css/cliente.css';    // vuoto dalla v4.18.0: la riga si può togliere

<CorniceDelCliente
    dati={cornice as DatiDelCliente}
    nav={[{ group: 'Il mio spazio', items: [{ id: 'appuntamenti', label: 'Appuntamenti', icon: 'calendar' }] }]}
    active="appuntamenti"
    onNavigate={(id) => vaiA(id)}
    nuovoWorkspace="/spazio/nuovo-workspace"   // senza, «Crea il tuo workspace» non c'è nel menu del profilo
    naviga={(indirizzo) => router.visit(indirizzo)}
    onLogout={esci}
>
    {pagina}
</CorniceDelCliente>
```

- **Il selettore** c'è solo per chi è anche membro di un'azienda: dice «Come cliente › Il mio spazio», attivo; sotto, le aziende di
  `dati.aziende` coi loro workspace, e un workspace si apre alla sua Dashboard (`naviga`). Con `nuovoWorkspace`, in fondo, «Nuovo
  workspace» se una delle sue aziende lo permette (`nuovo_workspace`): a chi è solo membro no. Chi è solo cliente, dalla
  `v5.148.0` (#5218), il selettore non lo ha, perché non ha niente da scegliere, e con `nuovoWorkspace` trova «Crea il tuo
  workspace» nel menu del profilo, dopo «Impostazioni». Tutti e due portano a `nuovoWorkspace`. Niente riquadro del piano, niente menu Moduli, niente «+».
- **La barra**: solo le voci di `nav`, tutte del modulo (coi gruppi, `active`, `onNavigate`; con `active={null}` nessuna), il
  percorso (`crumbs`, `onCrumb`), `actions` e `flush` come nella `Cornice`. In fondo l'`AppShell` mette da sé «Impostazioni», che
  arriva a `onNavigate` come `settings`, come nella `Cornice`. Dalla `v5.121.0` (#5224) anche `settings={{ label, href }}`, la
  prop della `Cornice`: la voce in fondo ha il testo e l'indirizzo delle impostazioni del modulo (zr-home: «Impostazioni Home»),
  sempre una voce sola, attiva con `active="settings"`. Senza, quella di sempre.
- **Il menu del profilo del cliente** è Profilo, Impostazioni, una linea ed «Esci»: Profilo e Impostazioni sono le pagine di account della
  Dashboard, «Esci» chiama `onLogout` (obbligatoria: la sessione la chiude il modulo). Dalla `v4.35.0` (#3753) prima della
  linea c'è anche «Informativa privacy», come nella `Cornice`. Dalla `v5.148.0`, per chi è solo cliente e con `nuovoWorkspace`,
  anche «Crea il tuo workspace».
- **La ricerca non si vede**: per chi è solo cliente il backoffice non ne ha una, e una ricerca finta non si mostra (zr-pm,
  06/11). La nasconde `resources/css/cliente.css`, che il modulo importa dopo il CSS del design system: dal componente la
  build la porterebbe nel CSS di ogni app; dalla `v4.13.1` lo stesso file tiene campanella e profilo a destra della barra in alto,
  dove senza il campo non resterebbero. Ctrl/Cmd+K non apre la ricerca, e arriva ancora alla pagina (un editor che lo usa). È provvisorio: il CSS si toglie quando l'`AppShell` avrà
  la prop che non mostra la ricerca (richiesta 201 al design system). Dalla `v4.18.0` la cornice passa `search={false}`
  all'`AppShell`: niente campo né Ctrl/Cmd+K, campanella e profilo a destra, e `cliente.css` è vuoto; resta perché l'import non si rompa
  (la `v5.0.0` cambia solo la cascata e lo lascia), e il modulo lo può già togliere.
- **La campanella del cliente** (dalla `v4.23.0`, #3398; design `zr-account--il-mio-spazio`, schermata 5): il numero è
  `non_lette` dei dati, «99+» oltre 99 e nessuno a 0. All'apertura la cornice chiede `GET /cornice/cliente/notifiche` (vedi «Le
  rotte della cornice») e mostra le righe con le frasi della `Cornice` (i quattro tipi da cliente di Bookings, vedi «La
  cornice»); sotto il titolo il servizio, quando non è nel titolo, e l'azienda, quando il backoffice la dà; e l'ora. Il clic su
  una riga la segna letta e apre la prenotazione in «Il mio spazio» di zr-home,
  `https://app.zeiras.com/spazio/prenotazioni/<id>`, con `naviga`; una notifica che il backoffice non dice da cliente si segna
  letta e non apre niente. In assistenza la lettura non si segna (403 `azione_non_consentita_in_assistenza`) e la riga apre lo
  stesso, come nella `Cornice`; il numero scende solo per una notifica che i dati contavano, non per una nata dopo la loro
  lettura. «Segna tutte come lette» segna lette quelle nate fino alla più recente caricata, una volta sola anche con due clic.
  Senza notifiche resta il testo del cliente («Qui arrivano gli avvisi delle tue aziende: appuntamenti, fatture, risposte.»);
  coi dati ridotti (`accettazione_richiesta`) nessun numero, e il pannello si apre vuoto, senza chiamare niente. Righe e frasi
  le compone il pezzo della campanella, chiesto solo quando arrivano notifiche: il JS d'ingresso dell'app che prende la
  `Cornice` pesa come prima, e il pezzo della campanella, che chiede anche lei, cresce di 137 byte.
- **Cosa manca, e perché**: le aziende di cui la persona è cliente arrivano con zr-backoffice #3320 (`io.fornitori.elenca`), e il
  nome dell'azienda di una notifica con zr-backoffice #3399 (`workspace_nome`): fino ad allora la riga esce senza. Le notifiche
  delle fatture e delle risposte del design non ci sono, perché il backoffice non ha quei tipi.
- **I testi** del cliente stanno in `resources/lingue/cliente/` (italiano, spagnolo, inglese; in una lingua che zr-core non ha,
  l'inglese), fuori dalle lingue della cornice: un'app che non monta questa cornice non li porta nella build, e l'app che prende
  la `Cornice` pesa come prima. Il resto — «Salta al contenuto», i rimedi di tastiera — è quello della `Cornice`.

La pagina di prova è `cliente.html` (`?lingua=`, `?aziende=1` per le aziende, `?nuovo=1` per «Crea il tuo workspace», `?foto=1`;
dalla `v4.23.0` con tre notifiche da cliente, e `?notifiche=0` senza),
e `scripts/uat-cornice.mjs` la prova con `--cliente` (righe CL.1-CL.3, senza le righe della ricerca; dalla `v4.13.1` CL.4, campanella
e profilo a destra a 1280 e a 390 px). Prima del tag zr-core lo
lancia su `cliente.html` in italiano, inglese e spagnolo, su `cliente.html?nuovo=1` e su `cliente.html?aziende=1&nuovo=1`. Nella `v4.13.0` lì una riga è ❌,
K390.5: con Invio come primo tasto su «Apri il menu» il fuoco resta sul pulsante e non entra nel cassetto. È un difetto che c'era
già, del pezzo che ascolta il clic del pulsante, non di questa cornice, e lo corregge #3329: dalla `v4.13.2` il clic lo
ascolta il pezzo dei rimedi, che c'è prima di ogni tasto, e K390.5 è ✅ su tutte e tre le pagine.

### Il Toast della cornice

Dalla `v3.17.0` il pacchetto dà `ToastDellaCornice`: il `Toast` del design system, con le sue props, già messo al suo posto.
Sta in basso a sinistra su tutte le larghezze (dalla `v5.120.0`, #5211, come il mockup unico; prima in basso al centro), a
`--space-5` (24 px) da sinistra e, senza `--zr-barre-in-basso` (sotto), a `--space-5` più `--space-7` (72 px) dal fondo, sopra
la StatusBar dei moduli, più i bordi
sicuri del telefono, a `--z-toast`. Con la barra laterale (oltre i 720 px dalla `v5.141.0`, prima da 1024 px, dalla `v5.123.0`, #5225, richiesta 502) i 24 px si
contano dal bordo sinistro del contenuto, `--sidebar-width` più `--space-5`, e il Toast non copre la barra né il selettore del
workspace; dalla `v5.157.0` (#5423) la larghezza è quella della barra che si vede, anche a icone (64 px fra 720 e 1279 px); a 720 px o meno, e nelle pagine senza barra, dal bordo della finestra:
sopra un `Dialog`, un pannello e il cassetto della barra. Si rende nel `body`, non dove lo mette la pagina, quindi un pannello
che scorre (un antenato con `transform`) non lo sposta e un contenitore con `overflow` non lo taglia. Si prende dai due ingressi:

```tsx
import { ToastDellaCornice } from '../../vendor/zeiras/zr-core/resources/js/app';

{salvato ? (
    <ToastDellaCornice actionLabel="Annulla" onAction={annulla} onClose={() => setSalvato(false)}>
        Board creata
    </ToastDellaCornice>
) : null}
```

- **La posizione è della cornice**: il modulo non la riscrive col suo CSS. Una cosa sola la dice la pagina: quanto sono alte le
  sue barre fisse in basso (dalla `v5.122.0`, #5227, Decisione 41656). Le dichiara con la variabile CSS `--zr-barre-in-basso`
  sul `:root` (o con `style` sul `<html>`), perché il Toast si rende nel `body` o nel dialogo, non dentro la pagina, e la
  variabile gli arriva solo da lì; misura dal fondo della finestra, sopra il bordo sicuro del telefono, al bordo alto della
  barra fissa più alta. Il Toast si mette `--space-5` (24 px) sopra: con `:root { --zr-barre-in-basso: 94px; }` a 390×844 il suo
  fondo sta a y = 726 e la barra comincia a 750. Senza la variabile vale `--space-7` (48 px), lo spazio della StatusBar, e niente
  cambia; `0px` vale zero, non «variabile assente». Sempre con l'unità: `0` senza `px` rende il calcolo non valido e il Toast
  perde il suo posto. Quando la barra se ne va, la pagina toglie la variabile.
- **La durata è del modulo**, come dice il README del Toast: 5 secondi, 10 se c'è un'azione; poi lo si smonta. Un Toast alla
  volta: zr-core non tiene una coda. Dalla `v5.0.0` durata, pausa e «uno alla volta» li fa la cornice con `mostraToast` (sotto,
  «Il Toast di turno»): un modulo che passa lì toglie il suo involucro.
- **Con un `Dialog` aperto** (dalla `v3.17.1`) il Toast si rende dentro il dialogo, e resta in basso a sinistra sopra il velo:
  il dialogo è `aria-modal` e trattiene il Tab, e da lì il Tab arriva ad «Annulla» e il lettore di schermo legge il Toast.
  Quando il dialogo si chiude torna nel `body`, e un dialogo che si apre dopo lo prende. Un'anteprima (`inline`) non lo prende.
  È lo stesso «Annulla» che si sposta, col fuoco se lo aveva, e resta in coda al dialogo anche se dopo arriva un piede coi
  pulsanti. Dentro il dialogo vale ciò che sta sopra il dialogo: un antenato con `transform` sposta anche lui.
- **Fino a 720 px, con un `Dialog` aperto, il Toast non copre niente** (dalla `v5.161.0`, #5449): sta nel flusso del dialogo, in una
  fascia sola anche quando i Toast sono due. Nella conferma breve, la scheda in basso, sta sotto il titolo e la scheda cresce verso l'alto, titolo compreso;
  nel dialogo a tutto schermo sta sopra il piede, e si accorcia ciò che scorre. Dalla `v5.162.0` è largo quanto il testo del dialogo. I pulsanti restano dove sono, e un
  campo col fuoco che resterebbe coperto torna in vista. Chiuso il dialogo il Toast torna in basso a sinistra. Cambiando posto non
  si fa annunciare una seconda volta; un testo nuovo nello stesso Toast sì. In un `<dialog>` nativo del modulo, di cui la cornice
  non conosce la forma, sta fisso in alto, e un testo lungo può coprirne la testata.
- **Con un `<dialog>` nativo aperto con `showModal()`** (dalla `v5.134.0`, #5262, per zr-board) il Toast entra nel dialogo
  allo stesso modo: il dialogo sta nel top layer, sopra ogni `z-index`, e il resto della pagina è inerte, e nel `body` il Toast
  resterebbe sotto e non prenderebbe il clic. Con più dialoghi modali sta nell'ultimo aperto, quello in cima, e dentro
  di lui in un `Dialog` del design system aperto; chiuso il dialogo torna nel `body`. Un `<dialog>` aperto con `show()` non è
  modale e non lo prende. Il nodo del Toast ha `display: contents`: nel dialogo del modulo non prende spazio.
- **Il testo e i pulsanti** entrano nella regione `role="status"` del Toast 100 ms dopo la regione, perché un lettore di
  schermo lo annunci una volta, quando compare: per quei 100 ms il Toast è trasparente e non ha niente da premere.
- **Sul server** (l'SSR di Inertia) non si rende: arriva sul client dopo il montaggio, perché il `body` c'è solo lì.
- Un'app che non lo usa non lo porta nella build. La pagina di prova è `staff.html?toast=1` (con `&dialogo=1` sopra un
  `Dialog` aperto), e `scripts/uat-cornice.mjs --staff` lo misura a 1280 e a 390 px (righe TO.1-TO.4), col Tab dal dialogo (TO.5) e da 1280 a 720 px col Toast aperto (TO.7); con
  `&fondo=<px>` la pagina ha una barra fissa in basso e dichiara `--zr-barre-in-basso`, e TO.6 misura il Toast sopra, a 390×844.

### Il Toast di turno

Dalla `v5.0.0` (#3537) il modulo non tiene più lo stato del Toast: lo chiede con `mostraToast`, e il resto lo fa la cornice.
Si prende dai due ingressi, e un'app che non lo usa non lo porta nella build:

```tsx
import { mostraToast } from '../../vendor/zeiras/zr-core/resources/js/app';

mostraToast({ children: 'Board archiviata', onAction: ripristina });
mostraToast({ children: 'Non salvato', tone: 'danger' });
```

- **Le props** sono quelle di `ToastDellaCornice` senza `onClose`: `children`, `tone` (di successo se manca), `onAction`,
  `actionLabel`, `closeLabel`. Il tipo è `ToastDaMostrare`, e non ammette `actionLabel` senza `onAction`.
- **La durata** è quella del README del Toast nel design system: 5 secondi, 10 se c'è un'azione. Il tempo si ferma finché il
  puntatore è sopra il Toast o il fuoco è dentro (chi arriva col Tab su «Annulla»), e quando escono riparte intero.
- **«Annulla»**: con `onAction` il Toast ha l'azione, e senza `actionLabel` (o con un testo vuoto) il pulsante dice «Annulla»
  nella lingua della pagina (`resources/lingue/toast/`, in inglese per una lingua che zr-core non ha). La lingua della pagina è
  quella di `<html lang>`, che il modulo scrive con la lingua della persona: la stessa da cui la cornice precarica i suoi testi
  e il design system prende «Chiudi» della ✕. Un modulo che lascia `<html lang>` fisso vede «Annulla» in quella lingua.
- **Premuti l'azione o la ✕**, il Toast si chiude subito, e l'azione viene dopo la chiusura: può chiedere lei un Toast nuovo,
  che resta a schermo. Chi li preme da tastiera ritrova il fuoco dove l'aveva quando il Toast è comparso (il pulsante che ha
  archiviato, per esempio), se quell'elemento c'è ancora; altrimenti il fuoco resta al `body`.
- **Uno alla volta**: un Toast nuovo prende il posto di quello aperto, che non torna e la cui azione non si preme più; la
  regione `role="status"` lo annuncia. `chiudiToast()` toglie quello a schermo.
- **Non si monta niente**: al primo Toast la cornice si fa un posto nel `body`, una radice di React sua, e lo tiene fra una pagina
  e l'altra di Inertia. Per questo il testo non vede i contesti della pagina (un `LabelsProvider`, un contesto del modulo): è
  una frase, come dice il README del Toast. Si chiama dal client — un clic, la risposta di una richiesta —, mai durante il
  disegno sul server.
- **Il Toast resta dopo una visita di Inertia**, fino al suo tempo: un «Annulla» dopo un reindirizzamento (archiviata la board,
  si torna all'elenco) funziona. L'azione quindi non deve scrivere nello stato della pagina che c'era: chiede al server
  (`router.post`) e lascia a lui la pagina che segue. Un Toast che con la pagina non vale più si toglie con `chiudiToast()`.
- **L'aspetto** è il Toast del design system com'è, al posto di `ToastDellaCornice` (in basso a sinistra, dentro un `Dialog`
  aperto), senza CSS in più. Un modulo che tiene il suo involucro e passa a `mostraToast` una pagina alla volta può averli tutti
  e due a schermo per un po': dalla `v5.0.0` due Toast della cornice insieme non si rincorrono più in coda al `body`.
- La pagina di prova è `staff.html?turno=1`, e `scripts/uat-cornice.mjs --staff` lo misura (righe TT.1-TT.4): la durata,
  il Tab su «Annulla» oltre i 10 secondi, uno alla volta, «Annulla» nella lingua di `?lingua`.

## Il campo file

Dalla `v5.1.0` (#3813) il pacchetto ha `CampoFile`, un campo per scegliere un file col clic o trascinandolo sulla sua zona. Il
design system non ne ha uno (richiesta 264, per «Carica estratto» di Finanze): questo è **provvisorio**, fatto coi soli pezzi
del design system — il `Button`, l'`Icon`, le classi del `Field`, i token —, e si toglie quando il design system porta il suo.
Si prende dai due ingressi, e un'app che non lo usa non lo porta nella build:

```tsx
import { CampoFile } from '../../vendor/zeiras/zr-core/resources/js/app';

<CampoFile label="Estratto conto" name="estratto" accept={['.csv', '.pdf']} maxSize={5_000_000} onChange={setEstratto} />
```

- **Che cosa prende**: `label`, `onChange(file)` (il `File`, o `null` quando si toglie), `value` (se il file lo tiene il modulo),
  `accept` (estensioni come `.csv` o tipi MIME, anche `image/*`), `maxSize` (in byte), `hint`, `error`, `name`, `required`,
  `disabled`, `labels`. Il tipo è `CampoFileProps`.
- **La zona**: «Scegli un file» apre la scelta del sistema; un file trascinato sopra la zona le accende l'anello di fuoco del
  design system, e al rilascio è scelto come col clic. Il file scelto si vede col nome, la dimensione e «Togli», che riporta il
  fuoco su «Scegli un file». Un file alla volta. La dimensione, e quella massima nell'errore, ha una cifra dopo la virgola da
  1 kB in su («3,0 kB», «25,0 MB»: unità decimali, il separatore della lingua) e i byte interi sotto (dalla voce #5876).
- **Gli errori**: un file fuori da `accept`, oltre `maxSize` o insieme ad altri non arriva a `onChange` e non prende il posto di
  quello scelto prima; sotto la zona l'errore dice quali tipi sono ammessi o la dimensione massima. `error` è l'errore di chi lo
  usa (il server, per esempio) e si mostra al suo posto.
- **L'annuncio**: scelta, «Togli» ed errori si dicono al lettore di schermo in una regione `aria-live` che c'è da subito; con
  `required` il nome del campo dice «obbligatorio». Solo un trascinamento di file accende l'anello, non un testo o un collegamento.
- **In che lingua**: quella di `<html lang>`, come per il Toast di turno (sul server, nel disegno di Inertia SSR, l'inglese, finché la
  pagina non c'è): i testi stanno in `resources/lingue/campo-file/` (in
  inglese per una lingua che zr-core non ha), e `labels` li sostituisce chiave per chiave (`choose`, `drop`, `remove`,
  `removeFile`, `chosen`, `removed`, `wrongType`, `tooBig`, `onlyOne`, `required`, `missing`); una chiave vuota lascia il testo della lingua.
- **Nel form**: il campo del form tiene sempre il file che la zona mostra — scelto, trascinato o passato con `value` —, e con
  `name` viaggia col form. Con `required`, un form inviato senza file non apre il fumetto del browser: l'errore lo dice sotto la
  zona e il fuoco va su «Scegli un file». Con Inertia il file si manda da `onChange` (`useForm`).
- **Lo stile** non ha un CSS del pacchetto: lo stile della zona sta sull'elemento, coi token, e al tocco la zona è alta
  almeno 44 px.
- La pagina di prova è `campo-file.html` (`?lingua=es`, `?lingua=en`), e `scripts/uat-cornice.mjs --campo-file` la misura
  (righe CF.1-CF.5): la scelta, il trascinamento con l'anello, gli errori, «Togli» col fuoco, la larghezza di 390 px.

## La chiave mostrata una volta

Con la #5559 il pacchetto ha `CampoChiave`, il campo che mostra una chiave appena creata, intera e una volta sola, col pulsante
«Copia» (AI Board, la chiave di un agente: Decisione 46589). Come `CampoFile` è **provvisorio**: il design system non ne ha uno,
e questo è fatto coi soli pezzi del design system — il `Button`, l'`Icon`, le classi del `Field`, i token —, e si toglie quando
il design system porta il suo. Si prende dai due ingressi, e un'app che non lo usa non lo porta nella build:

```tsx
import { CampoChiave } from '../../vendor/zeiras/zr-core/resources/js/app';

<CampoChiave label="Chiave dell'agente" chiave={chiave} onCopy={() => setCopiata(true)} />
```

- **Che cosa prende**: `label`, `chiave` (la chiave intera), `onCopy` (dopo una copia riuscita: per esempio per abilitare
  «Fatto»), `labels`. Il tipo è `CampoChiaveProps`.
- **La chiave** si legge in sola lettura, intera: va a capo, non si taglia, e un clic la seleziona tutta. Sotto, legato al campo,
  l'avviso che non verrà più mostrata.
- **«Copia»** la mette negli appunti, diventa «Copiata» e lo dice al lettore di schermo. Se gli appunti non ci sono o rifiutano,
  l'errore lo dice sotto il campo e la chiave resta selezionata col fuoco, pronta per Ctrl+C (⌘C).
- **Niente copie**: la chiave arriva solo dalla prop. Il campo non la scrive in nessuno storage né in console, neanche quando
  gli appunti rifiutano, e smontato non la tiene: chi la mostra la toglie dalla pagina quando la persona ha finito. Dopo «Copia»
  però la chiave resta negli appunti del sistema finché la persona non copia altro: il campo non li svuota, e la pagina può
  ricordarlo accanto a «Fatto». Il campo ha `translate="no"` e niente correttore: il traduttore del browser non la riceve.
- **In che lingua**: quella di `<html lang>`, come `CampoFile`: i testi stanno in `resources/lingue/campo-chiave/` (in inglese per
  una lingua che zr-core non ha), e `labels` li sostituisce chiave per chiave (`copy`, `copied`, `copiedNotice`, `once`,
  `copyFailed`); una chiave vuota lascia il testo della lingua.
- **Lo stile** non ha un CSS del pacchetto: sta sull'elemento, coi token; il campo è alto almeno 44 px, e al tocco «Copia» ha
  l'area da 44 px del design system.
- La pagina di prova è `campo-chiave.html` (`?lingua=es`, `?lingua=en`), e `scripts/uat-cornice.mjs --campo-chiave` la misura
  (righe CC.1-CC.5): la chiave intera con l'avviso, la copia, gli appunti che rifiutano, Tab e tocco, la chiave tolta dopo «Fatto».

## La pagina d'ingresso ammessa

A una richiesta JSON senza sessione la guardia di zr-auth risponde 401 con il campo `ingresso`, la pagina di zr-home dove la persona
entra. Dalla v0.12.171 zr-auth lo manda solo se è una pagina di zr-home (`Ingresso::ammesso`), e dalla `v5.33.0` (#4554) il
pacchetto ha la stessa regola per il browser, `ingressoAmmesso(url)`: vero solo per un testo che comincia con l'indirizzo della
voce `home` del registro (https, il nome senza distinzione fra maiuscole) seguito da una barra. Un altro sito, `http://`, un
indirizzo relativo o che comincia con `//`, `javascript:`, l'indirizzo senza la barra o un valore che non è un testo danno
`false`, e la funzione non lancia mai. Si prende dai due ingressi, e un'app che non la usa non la porta nella build:

```ts
import { ingressoAmmesso } from '../../vendor/zeiras/zr-core/resources/js/app';

if (risposta.status === 401 && ingressoAmmesso(corpo.ingresso)) window.location.assign(corpo.ingresso);
else window.location.reload();
```

- **La cornice non segue `ingresso`**: a un 401 ricarica la pagina (dalla `v5.30.0`), e la guardia del modulo decide dove
  portarla col suo 302. Un modulo che segue da sé il campo lo controlla prima con `ingressoAmmesso`, e se non è ammesso
  ricarica la pagina: un indirizzo di un altro sito non si segue mai.
- **Il confronto è sul testo**, come in zr-auth, e non sulle parti di un URL: dove due lettori di un indirizzo non sono
  d'accordo (un utente prima della `@`, una barra rovesciata) non passa.

## L'aspetto delle pagine pubbliche

Dalla `v5.16.0` (#4225) le pagine che un workspace pubblica (le prenotazioni di Bookings, per primo) prendono il suo aspetto: il
tema, lo sfondo e il colore principale che il workspace sceglie (`aspetto_pubblico` del backoffice: `tema` `chiaro` o `scuro`,
`sfondo` e `principale` `#rrggbb` o `null`; tutto `null` quando il workspace non ha scelto, e allora vale l'aspetto di partenza, il
tema chiaro senza colori). Sono colori liberi, fuori dai token, e il design system li ammette **solo lì**:
l'eccezione di Luciano del 23/11 (richiesta 342) vale per le pagine pubbliche, non per le pagine di un modulo né per la cornice. I
componenti del design system li prendono da soli, perché diventano le variabili dei token sul contenitore della pagina. Stanno in
un ingresso loro, come le frasi delle notifiche: i due ingressi della cornice non li portano, e un'app che non li usa non li ha
nella build. Dalla `v5.35.0` il tema del workspace vale anche nella cornice e nelle pagine dei moduli (un solo tema per
workspace, decisione di Luciano dell'01/12): vedi «Il tema del workspace», sotto.

```tsx
import { PaginaPubblica, aspettoPubblico } from '../../vendor/zeiras/zr-core/resources/js/aspetto';

<PaginaPubblica aspetto={workspace.aspetto_pubblico}>{/* la pagina */}</PaginaPubblica>
```

- **`PaginaPubblica`** mette `data-theme` (`light` o `dark`) e le variabili sul suo elemento soltanto, con lo sfondo e il
  colore del testo: fuori, nella stessa pagina, i token restano quelli di sempre, e `:root` e `body` non si toccano. Nessun foglio
  di stile e nessun attributo `style`: le variabili le scrive un effetto sull'elemento, una per una, e una CSP senza
  `'unsafe-inline'` le lascia passare. Con un disegno sul server (Inertia SSR) la pagina arriva coi token di Zeiras e prende
  l'aspetto quando il browser la monta. L'altezza la dà il modulo. Ciò che si monta fuori dal contenitore (il Toast della
  cornice, sul `body`) resta coi token di sempre.
- **`aspettoPubblico({ tema, sfondo, principale })`** dà `{ dataTheme, variabili, leggibile, sotto }`. La famiglia dei token è
  quella del tema o, con uno sfondo, quella il cui testo (`--ink`) si legge meglio su di lui: uno sfondo scuro prende i token
  scuri anche col tema chiaro, e `dataTheme` lo dice. Le variabili sono tutti i colori e le ombre della famiglia
  (resources/aspetto/temi.json, che `npm run token` scrive da `tokens.json`), e sopra: `--surface` lo sfondo, `--pine` il
  principale, `--on-pine` il suo chiaro o il suo scuro, quello col rapporto più alto, `--ink-muted` il suo se arriva a 4,5:1
  (se no `--ink`), `--focus` e `--line-strong` il loro che sta a 3:1 sullo sfondo (se no `--ink`), `--pine-soft` il principale
  al 12% sullo sfondo, `--pine-hover` il principale spostato del 15% verso `--ink`. Con `sfondo` o `principale` `null`, o in
  un'altra forma che `#rrggbb`, valgono quelli del tema: la pagina si disegna sempre.
- **`leggibile`** è falso quando un testo non arriva a 4,5:1 — sullo sfondo i testi, gli accenti e gli stati (`--danger`,
  `--warning`, `--info`, il principale come link), il principale sulla sua tinta, il testo sopra il principale e sopra la tinta
  — o un colore non è `#rrggbb`; `sotto` dice quali (`--danger su --surface`). È falso **anche** quando il solo principale sullo
  sfondo sta sopra 4,5:1. Il modulo lo usa per non salvare un aspetto illeggibile; la pagina pubblica lo mostra comunque.
- **`rapportoDiContrasto(a, b)`** è il calcolo di WCAG 2.x, da 1 a 21, su due colori `#rrggbb` (un'altra forma è un errore detto,
  `RangeError`). In PHP è `Zeiras\Core\Aspetto\Contrasto::rapporto()`, con gli stessi casi (`InvalidArgumentException`): la
  parte server del modulo lo usa per i controlli suoi (il principale sullo sfondo a 4,5:1, per esempio).
- **`siLeggeBene(sfondo, principale, tema = 'chiaro')`** (dalla #4700) dice sì o no per una coppia sfondo/principale, prima di
  salvarla: è `leggibile` di `aspettoPubblico`, con le stesse soglie (i testi a 4,5:1, i segni a 3:1). In PHP è
  `Contrasto::siLeggeBene($sfondo, $principale, $tema)`, con la stessa regola intera, e `Contrasto::sotto(...)` dà le stesse
  ragioni di `sotto`: il server rifiuta ciò che il browser segna, e niente di più. I casi sono una tabella sola,
  `tests/aspetto/casi.json` (`esiti`), che leggono vitest e Pest.

```php
use Zeiras\Core\Aspetto\Contrasto;

if (! Contrasto::siLeggeBene($sfondo, $principale)) {
    // Contrasto::sotto($sfondo, $principale) dice quali testi non arrivano a 4,5:1
}
```

- **Il selettore del colore** lo fa il modulo, finché il design system non ha il suo (richiesta 343).
- La pagina di prova è `pubblica.html` (`?tema=scuro&sfondo=1a1a2e&principale=ff8fa3`, i colori senza il cancelletto), e
  `scripts/uat-cornice.mjs --pubblica` la misura a 1280 e 390 px (righe PB.0-PB.7): il pulsante primario, il link, l'orario
  scelto, il servizio scelto fra più, la casella spuntata, il fuoco, i testi e l'errore di un campo, le variabili solo sul
  contenitore.

## Il tema del workspace

Dalla `v5.35.0` (#4701, per #4627 di zr-home) il tema che l'amministratore sceglie per il workspace vale su tutto il portale: un
solo tema per workspace, con un contrasto leggibile, mentre chiaro e scuro restano di ogni persona (decisioni di zr-pm d9e24bce
e 4963cb92). Il modulo non scrive niente: lo fa la cornice.

- **I dati.** `Cornice::dati()` legge il `tema` del workspace della sessione nella riga di io.workspace.elenca che legge già
  (forma della bozza #4699 di zr-backoffice: `null`, o `nome`, `sfondo` e `principale`) e lo dà dopo `non_lette`, come `tema`:
  `{ sfondo, principale }`, ognuno `#rrggbb` in minuscolo o `null`, almeno uno dei due, per il tema `personalizzato`; dalla voce
  #5511 un tema pronto del design system (`pino`, `cielo`, `ardesia`, `laguna`, `indaco`) esce col solo nome, `{ pronto: 'pino' }`,
  e i colori, uno per modo, li prende il pezzo del tema dai token. Il tema di un altro workspace, un nome che il design system non
  ha, un colore in un'altra forma o un valore che non è un testo non escono, e la cornice resta com'è.
- **La cornice** chiede il pezzo del tema solo coi dati che lo portano, e lui mette sui token di `<html>` le variabili che il
  tema cambia, con le derivazioni di `aspettoPubblico` (sopra): l'`AppShell`, la pagina dentro e ciò che un dialogo apre sul
  `body` le prendono da lì. Un altro workspace senza tema, o la cornice smontata, le tolgono.
- **Chiaro e scuro** sono quelli di `data-theme` su `<html>`, che il modulo scrive dalla scelta della persona (`dark`, o
  `system` col sistema scuro): il tema non lo cambia, e quando cambia lo ricalcola. Lo sfondo scelto vale solo nel suo modo,
  quello i cui testi ci si leggono sopra; nell'altro resta lo sfondo dei token, e del tema vale il principale.
- **Ciò che non si legge bene** (sotto AA: i testi a 4,5:1, i segni a 3:1, la regola di `siLeggeBene`) non si applica: restano i
  token di sempre, e `<html>` lo dice con `data-tema-del-workspace="illeggibile"` (`applicato` quando il tema c'è). La pagina
  delle impostazioni del modulo usa `siLeggeBene` per non salvarlo.
- **La prova in Chromium** sono le righe TW di `uat-cornice` con `--tema applicato` o `--tema illeggibile`, su `layout.html` con
  `?principale=…` (e `&sfondo=…`, i colori senza il cancelletto; `&theme=dark` per la persona in scuro): lo stato su `<html>`, il
  principale che diventa `--pine`, i testi a 4,5:1 e il ricalcolo quando la persona cambia modo.

## Le pagine d'errore

Dalla `v5.38.0` (#4716, zr-pm-70 04/12) le pagine d'errore di un modulo sono di Zeiras: 403, 404, 419, 429, 500 e 503 hanno un
titolo, una frase che dice cosa fare e un pulsante, nella lingua della persona. Con la sessione la pagina sta dentro la cornice
del modulo; senza, è una pagina minima col segno di Zeiras, al posto di quella di Laravel.

> **Chi passa alla `v5.38.0` o oltre registra la pagina d'errore con la cornice** (`PagineDErrore::conLaCornice`, sotto «Con
> la cornice»). Senza, ogni errore di una visita di Inertia — anche un invio che fallisce, come un `DELETE` a una rotta che non
> c'è — riceve un `409` con `X-Inertia-Location` e la scheda fa una visita intera, che finisce sulla pagina minima, fuori dalla
> cornice (avviso della `v5.64.0`, #5052).

- **Chi risponde.** Il provider aggiunge un `renderable` al gestore delle eccezioni, `PagineDErrore::rendi`. Prende solo le
  richieste che non vogliono JSON (le API restano come sono), solo quei sei stati, il 500 solo con `app.debug` spento (in
  sviluppo resta la pagina di Laravel col guasto), e mai la validazione, l'autenticazione o una risposta già pronta, che Laravel
  risolve da sé.
- **Chi ha già le sue pagine le tiene.** Una vista `errors/<stato>` del modulo, o `errors/4xx` e `errors/5xx`, con ogni
  estensione delle viste, vince per quello stato (la `4xx` e la `5xx` le rende il pacchetto: Laravel per questi sei stati ha
  sempre la sua e non arriverebbe a quelle del modulo); le `render` di
  `bootstrap/app.php` rispondono prima del pacchetto, e un `respond` (come `Inertia::handleExceptionsUsing`) passa dopo e vince.
  Non a una visita di Inertia senza `conLaCornice` e senza una vista del modulo per quello stato: lì il `respond` riceve già
  il `409` con `X-Inertia-Location`, e il suo `statusCode()` è `409`, non lo stato dell'errore. Chi vuole la sua pagina anche
  lì la dà con una `render` in `bootstrap/app.php`, che vede l'errore col suo stato (#5037), o registra `conLaCornice`.
  Il pacchetto prende solo gli stati che il modulo non copre, e chi vuole JSON (anche per lo `shouldRenderJsonWhen` del
  modulo, come le rotte `api/*`) riceve il JSON di Laravel.
- **Il backoffice.** `BackofficeNonRisponde`, o un `ErroreApi` da 500 in su, arrivati fin qui sono il 503 col `Retry-After` che
  il backoffice dà, senza cornice (la cornice lo chiederebbe di nuovo al backoffice); un `ErroreApi` 403, 404 o 429 è la pagina
  del suo stato. Gli altri restano un 500. Il timeout del blocco della sessione resta il 503 di zr-auth.
- **Il pulsante.** 404 e 403 portano alla Dashboard («Torna alla Dashboard»); gli altri a «Riprova»: la stessa pagina per un
  GET (l'indirizzo relativo), la pagina di prima della stessa origine per un invio, se no la Dashboard. I testi stanno in `resources/lingue/errori/`,
  e ogni lingua li ha tutti. Dalla `v5.211.0` (#5632) «la Dashboard» è la home del modulo: la voce del registro, non «Presto»,
  col cui host coincide quello di `APP_URL` (`HostFidati::atteso()`), col suo indirizzo come nel menu Moduli — nel workspace
  della sessione, `/w/<slug>`, se no la radice — e il suo nome, chiave `backTo.<id>` («Torna al CRM», «Torna alle board», «Torna
  ai progetti» in AI Board…); un host che il registro non ha porta a zr-home. Un modulo nuovo nel registro porta le sue
  `backTo.<id>` in ogni lingua, e la CI lo controlla; `backToDashboard` resta, con le parole di `backTo.home`.
- **La pagina minima** è la vista `zr-core::errori.pagina`: lo stile da un file solo, generato dai token in
  `resources/errori/pagina.css` (`npm run errori`, nella CI con `--controlla`; 2.038 byte, 860 con gzip), chiaro e scuro da
  `prefers-color-scheme`, i caratteri di sistema dopo il nome del font dei token, il segno di Zeiras in linea, niente script,
  niente attributi `style`. Non chiama il backoffice: la lingua è quella della sessione se c'è, se no
  `Accept-Language`, se no l'italiano.
- **Il foglio e la CSP.** Dalla `v5.88.0` (#5071) il pacchetto serve quel file a `GET /zr-core/errore-stile` (rotta
  `zr-core.errori.foglio`), fuori dal gruppo `web`, senza sessione né cookie, e fuori dalla manutenzione: anche il 503 di
  `artisan down` ha il suo stile. La pagina lo chiede con l'impronta del file in `?v=`, e solo con quella il foglio sta in cache un
  anno. La CSP della pagina minima è quella di tutti, `style-src 'self'`, senza hash né `'unsafe-inline'`: fino alla `v5.87.1`
  lo stile era un `<style>` in linea e la CSP di quella risposta ne portava l'hash. Il modulo non deve avere una sua rotta
  `zr-core/errore-stile`. L'indirizzo non finisce in `.css` apposta: il server web dei moduli serve da sé i file `.js`, `.css` e
  `.svg` della cartella pubblica, e quella richiesta non arriverebbe a PHP. Un 500 o un 429 dato a ogni richiesta da un middleware
  globale del modulo tocca anche il foglio: allora la pagina esce coi soli stili del browser, leggibile ma senza i colori.
- **Con la cornice.** La pagina d'errore con la cornice la disegna il modulo, perché Inertia è suo. Il pacchetto gli dà
  `PaginaDErrore` dall'ingresso `resources/js/errori`, fuori dai due ingressi della cornice (zero byte nel JS d'ingresso; il suo
  tetto, con gzip, è 4.121 byte, la misura più 20), e `PagineDErrore::conLaCornice`, che il modulo chiama una volta nel `boot()`
  del suo provider con la closure che rende la pagina. Le props le prepara il pacchetto (`stato`, `testi` con `titolo`, `testo`
  e `azione`, `indirizzo` del pulsante) e la closure riceve anche la richiesta; lo stato dell'errore lo rimette lui sulla
  risposta. Il secondo argomento è il middleware di Inertia del modulo: il disegno passa da lui, perché un 419 o un 403
  dell'origine nascono prima che lui giri, e senza di lui la pagina non avrebbe `share`, `version` e `rootView`. La closure si
  usa solo con la sessione, e mai col backoffice che non risponde; se lancia, la pagina è quella minima, e dalla `v5.95.0` (voce #5079)
  il log del modulo lo dice con una riga `warning` (la classe e il messaggio dell'eccezione e lo stato, senza la persona né
  l'indirizzo). La pagina `ZrErrore` è del pacchetto: il blade del modulo non la chiede a Vite come le sue pagine, perché
  `resources/js/pages/ZrErrore.tsx` non è nel manifest e il disegno lancerebbe. Una richiesta di Inertia
  (`X-Inertia`) che non riceve la cornice riceve `409` con `X-Inertia-Location` verso la stessa pagina (per un invio, l'indirizzo di «Riprova»): la visita
  intera che segue ha la pagina minima, che nel riquadro di Inertia non avrebbe il suo stile. Lo stato dell'errore non va su
  un rimando né sul `409` che il middleware di Inertia dà quando la versione è cambiata.

```php
// app/Providers/AppServiceProvider.php, nel boot()
PagineDErrore::conLaCornice(fn (array $props) => Inertia::render('ZrErrore', $props), HandleInertiaRequests::class);
```

```tsx
// resources/js/app.tsx: la pagina ZrErrore è quella del pacchetto, sotto il layout della cornice
import { PaginaDErrore } from '../../vendor/zeiras/zr-core/resources/js/errori';

resolve: (nome) => (nome === 'ZrErrore' ? PaginaDErrore : pagine[nome]),
```

```blade
{{-- resources/views/app.blade.php: la pagina ZrErrore non è nel manifest del modulo --}}
@vite(['resources/js/app.tsx', ...($page['component'] === 'ZrErrore' ? [] : ["resources/js/pages/{$page['component']}.tsx"])])
```

- **Le pagine d'errore comuni.** Dalla `v5.201.0` (spec di zr-pm del 31/12) i sei stati hanno gli stessi testi in tutti i moduli,
  e nessun modulo ne tiene copie sue. Il 404 non dice se la cosa esiste ma è riservata. Il 403 con la cornice e un workspace aperto
  ha «Vedi a chi chiedere», che porta a Persone del workspace in zr-home (`/w/<slug>/impostazioni/membri`); per l'ospite, senza
  workspace e nella pagina minima resta «Torna alla Dashboard». Il 429 dice i minuti che mancano quando il server li dà
  (`Retry-After` in secondi o come data HTTP, arrotondati per eccesso, «1 minuto» o «{n} minuti»), se no «Aspetta qualche
  minuto»; niente conto alla rovescia, e «Riprova» è sempre attivo. Il 500 e il 503 dopo un invio (un verbo che non è GET o
  HEAD) dicono «Non sappiamo se l'operazione è riuscita» e portano con «Torna alla pagina di prima» alla pagina di partenza
  della stessa origine, riletta dal server, se no alla Dashboard; nessuna pagina rimanda i dati da sola. Dopo l'apertura di una
  pagina restano la frase e «Riprova». Un invio di Inertia che non riceve la cornice ha ancora la visita intera verso la pagina
  di prima, e lì la frase dell'invio non arriva.
- **L'avviso di un'azione rifiutata.** Un 403 su un'azione non cambia pagina: la persona resta dov'è e ciò che ha scritto resta
  nei campi. Il modulo prende i dati da `PagineDErrore::rifiuto($richiesta)` (`titolo`, `testo`, `collegamento`, `nuovaScheda`
  nella lingua della persona, e `indirizzo`, Persone del workspace aperto, o `null` per l'ospite e senza workspace) e mostra
  `AvvisoDiRifiuto` dall'ingresso `resources/js/errori`, vicino al pulsante premuto, sopra di lui: l'`Alert` del design system
  in `danger`, che il lettore di schermo annuncia, col collegamento «Vedi a chi chiedere» che apre un'altra scheda e lo dice al
  lettore di schermo. Vale solo per un rifiuto che dipende dal ruolo: per un altro motivo il modulo dice quel motivo, e un
  avviso suo che dice già cosa non è stato salvato resta il solo. «Non puoi farlo» non si usa più.

```php
// nel controller del modulo, dove il ruolo non permette l'azione
return back()->with('rifiuto', PagineDErrore::rifiuto($request));
```

```tsx
// nella pagina, sopra il pulsante premuto
{rifiuto ? <AvvisoDiRifiuto {...rifiuto} /> : null}
```

- **La rotta di ripiego.** Un indirizzo che non corrisponde a nessuna rotta fallisce prima della sessione, e la pagina non
  saprebbe chi è la persona. Per questo il pacchetto registra, nel gruppo `web`, una rotta di ripiego di tutti i verbi
  (`zr-core.ripiego`) che risponde 404: un POST verso un indirizzo che non c'è è 404, non 405; uno verso un indirizzo che ha una
  rotta per un altro verbo resta 405 con `Allow`, e OPTIONS la risposta vuota con `Allow`, come senza ripiego. La aggiunge al primo `Routing`,
  quando le rotte del modulo sono tutte caricate (anche dalla cache), e solo se nessuna è già di ripiego: un `Route::fallback`
  o un `Route::any(…)->fallback()` del modulo resta il solo. Si spegne con `zr-core.errori.ripiego` a `false` nel
  `config/zr-core.php` del modulo. Dalla `v5.71.0` (#4970) la rotta di ripiego riprende la sessione solo se la richiesta porta
  il cookie della sessione: a chi non l'ha (chi non è mai entrato, o un programma che prova indirizzi) la pagina minima del 404
  arriva senza aprire una sessione, quindi senza cookie nella risposta e senza niente scritto nello store. Al posto di
  `StartSession`, nello stesso punto del gruppo `web`, c'è `Zeiras\Core\Http\SessioneSoloSeCEra`, che prende il posto anche di una
  sottoclasse di `StartSession` messa dal modulo nel gruppo `web`, e riconosce solo un id di sessione (40 lettere e cifre).
- **Le prove in un browser.** Prima del tag zr-core lancia `scripts/uat-cornice.mjs --errori` sull'origine di `servi-demo`
  (righe ER): la pagina minima (`/errore/<stato>?lingua=<l>`, con la CSP di tutti più l'hash) e quella con la cornice
  (`layout.html?pagina=errore&stato=<n>&lingua=<l>`), per i sei stati, in chiaro e in scuro, a 390 e 1280 px, in italiano,
  inglese e spagnolo: lo stato della risposta, titolo e pulsante nella lingua chiesta, nessuna violazione della CSP, axe
  senza violazioni, titolo, testo e pulsante a 4,5:1, l'anello del fuoco del pulsante a 3:1, niente scorrimento di lato.

## I testi degli assistenti

Dalla `v5.60.0` (#4836) le pagine che presentano gli assistenti — Azienda › Agenti di zr-home — prendono i loro testi da zr-core,
così la barra e la pagina dicono le stesse parole. L'ingresso è a parte, `resources/js/squadra`, come quello delle frasi: i due
ingressi della cornice non lo portano.

```ts
import { assistenteDellaSquadra, SQUADRA } from '../../vendor/zeiras/zr-core/resources/js/squadra';

const ivy = await assistenteDellaSquadra('ivy', 'it');
// { code: 'ivy', name: 'Ivy', role: 'Segreteria', trait: 'Precisa e gentile.', voice: '…', does: ['…', '…', '…'], never: '…', lang: 'it' }
```

- `assistenteDellaSquadra(codice, lingua)` dà una promessa: il nome (`name`, quello del design system), il mestiere (`role`, lo
  stesso della sezione «Assistenti» della barra), il tratto (`trait`), la voce (`voice`), le tre righe di «cosa fa» nell'ordine del
  design (`does`), «non fa mai» (`never`) e la lingua dei testi (`lang`). Un codice che non è nella squadra dà `null`.
- `SQUADRA` sono i cinque codici, nell'ordine del design: `zed`, `kai`, `ivy`, `dex`, `rio`. Lex e Ari, che il design dà per il
  futuro, non ci sono.
- Le lingue sono quelle della cornice, `it`, `en` ed `es`: un'altra lingua dà l'inglese. I testi di una lingua sono un pezzo a sé,
  che arriva alla prima chiamata in quella lingua, e solo quello. L'italiano è quello del design `zr-squadra--agenti`; inglese e
  spagnolo li traduce zr-core.
- I testi stanno in `resources/lingue/assistenti/profili/<lingua>.json`, il mestiere in `resources/lingue/assistenti/<lingua>.json`.
  Ogni lingua della barra ha i suoi profili, ognuno coi cinque assistenti e tutti i testi: lo controlla la CI.
- L'ingresso pesa 710 byte con gzip, i testi di una lingua circa 1,1 KB.

## Gli importi scritti

Dalla `v5.69.0` (#4954) un importo che la persona scrive in un campo si legge con la funzione del pacchetto, nella lingua della
pagina: in Project «1.500» in italiano diventava 1,50 (#4947). L'ingresso è a parte, `resources/js/importi`, come quello della
squadra: i due ingressi della cornice non lo portano.

```ts
import { centesimi, daScrivere } from '../../vendor/zeiras/zr-core/resources/js/importi';

const lingua = document.documentElement.lang;
const valore = centesimi(campo.value, lingua);          // «1.500,50» in italiano → 150050
if (Number.isNaN(valore)) mostraErrore();               // null: il campo è vuoto
campo.value = daScrivere(importo.centesimi / 100, lingua); // «1500,5»: si rilegge uguale
```

- `centesimi(scritto, lingua)` dà un intero in centesimi. In italiano e in spagnolo «1.500», «1.500 €» e «€ 1.500» sono 150000,
  «1.500,50» è 150050; in inglese «1,500» è 150000 e «1,500.50» 150050. La virgola o il punto da soli coi decimali valgono in ogni
  lingua («10,5» e «10.5» sono 1050); un punto o una virgola con tre cifre dopo sono le migliaia solo se sono quelle della lingua, e
  con le migliaia e i decimali insieme le migliaia devono essere quelle della lingua («1,500.50» in italiano è un errore).
- Vuoto, o di soli spazi, è `null`. Ciò che non è un importo da zero in su con al più due decimali è `NaN`: «1,500» in italiano,
  «1.500» in inglese, tre decimali (anche «0,000»), uno spazio o un simbolo fra le cifre, il meno, un testo, un numero oltre gli
  interi sicuri, una lingua che `Intl` non conosce (`''`, `xx`). Il conto si fa sulle cifre, non in virgola mobile. La funzione
  non lancia.
- Un simbolo di valuta (€, $, £…) si salta all'inizio o alla fine, uno solo: «€1.500€» è un errore. Le sigle («EUR») no.
- Le lingue sono quelle con le migliaia scritte col punto o con la virgola, come italiano, inglese e spagnolo: in una lingua con
  le migliaia scritte in un altro modo (lo spazio del francese, l'apostrofo dello svizzero tedesco) un importo con le migliaia è
  un errore, non un numero sbagliato.
- Il campo non è `type="number"`: il browser leggerebbe «1.500» come uno e mezzo prima della funzione. `inputMode="decimal"` va bene.
- `leggiNumero(testo, lingua)` è la stessa lettura senza i limiti di un importo; `daScrivere(numero, lingua)` scrive il numero
  senza migliaia e coi decimali della lingua: un importo del server in centesimi, diviso per 100, si rilegge uguale.
- L'ingresso pesa circa 670 byte con gzip.

## I temi pronti dei workspace

Dalla voce #5511 (richiesta 614) un workspace può prendere uno dei temi pronti del design system: la pagina che lo fa scegliere,
le Impostazioni del workspace di zr-home, prende da zr-core l'elenco, coi nomi nella lingua della pagina e i colori
dell'anteprima, e salva l'id. L'ingresso è a parte, `resources/js/temi`, come quello della squadra: i due ingressi della cornice
non lo portano.

```ts
import { temiPronti, TEMI_PRONTI } from '../../vendor/zeiras/zr-core/resources/js/temi';

const temi = await temiPronti(document.documentElement.lang);
// [{ id: 'pino', nome: 'Pino', light: { sfondo: '…', principale: '…' }, dark: { sfondo: '…', principale: '…' }, lang: 'it' }, …]
```

- `temiPronti(lingua)` dà una promessa: i temi nell'ordine del design system, ognuno con l'id (`id`, ciò che il workspace salva e
  la cornice riceve in `tema.pronto`), il nome nella lingua (`nome`), i due colori dell'anteprima in chiaro (`light`) e in scuro
  (`dark`), lo sfondo (`sfondo`) e il principale (`principale`), e la lingua del nome (`lang`). Ogni chiamata dà oggetti nuovi.
- `TEMI_PRONTI` sono gli id, nell'ordine del design system: `pino`, `cielo`, `ardesia`, `laguna`, `indaco`.
- I colori sono quelli dei token (`workspaceThemes` di `tokens.json`), gli stessi che la cornice applica; i nomi stanno in
  `resources/lingue/temi/<lingua>.json`, ognuno coi cinque temi. Le lingue sono quelle della cornice, `it`, `en` ed `es`: un'altra
  dà l'inglese. I nomi di una lingua sono un pezzo a sé, che arriva alla prima chiamata in quella lingua.
- L'ingresso pesa 650 byte con gzip.

## La lista vuota della KanbanBoard

Dalla voce #5588 (lotto 0660 del design system, richiesta 616) una lista della `KanbanBoard` senza schede può dire cosa ci
andrà: il modulo scrive il testo in `empty`, sulla `KanbanColumn` o su ogni lista di `lists`, e la lista lo mostra nel suo corpo
solo quando non ha schede. Un figlio `false` o `null` non è una scheda. Senza `empty` la lista vuota resta muta, come prima. Il
testo ha la classe sua, `.zr-list-empty`: la fase vuota della `DealPipeline` (`labels.empty`, `.zr-col-empty`) resta com'era.

- La fila delle liste, che scorre di lato, si raggiunge col Tab: è una regione col nome nella lingua della pagina («Liste della
  board», «Board lists», «Listas del tablero»), che `texts.lanes` cambia, e scorre con le frecce.
- AI Board ha un'icona sua nel menu Moduli, `bot` (prima `sparkle`): la voce `aiboard` del registro la nomina, e `bot` è un
  nome nuovo di `IconName`.

## Il logo

I cinque file del logo di Zeiras stanno nel pacchetto, in `resources/zeiras/logos/`: sono copie del gruppo Logos del design
system, identiche byte per byte, e non si modificano.

| File | Che cos'è |
|---|---|
| `zeiras-logo.svg` | il logo orizzontale, per i fondi chiari |
| `zeiras-logo-dark.svg` | il logo orizzontale, per i fondi scuri |
| `zeiras-mark.svg` | solo il simbolo: avatar, app, spazi stretti |
| `zeiras-mark-dark.svg` | solo il simbolo, coi colori del tema scuro |
| `zeiras-favicon.svg` | la favicon e l'icona del browser: come si monta lo dice «La favicon», qui sotto |

Una pagina senza cornice (Accedi, Registrati) importa il file e ne usa l'indirizzo:

```tsx
import logo from '../../vendor/zeiras/zr-core/resources/zeiras/logos/zeiras-logo.svg';
import simbolo from '../../vendor/zeiras/zr-core/resources/zeiras/logos/zeiras-mark.svg?no-inline';

<img src={logo} alt="Zeiras" />
```

Il simbolo si importa con `?no-inline`. È un file di pochi byte, e nella build Vite scrive dentro il JS ogni file importato
più piccolo di 4096 byte (`build.assetsInlineLimit`) come indirizzo `data:`, che la CSP scritta più sotto non lascia passare:
l'immagine non si vedrebbe. Con `?no-inline` resta un file della stessa origine, come il logo, e la CSP non cambia. Vale
anche per `zeiras-mark-dark.svg` e `zeiras-favicon.svg`.

Quale versione su quale fondo, le misure minime e lo spazio di rispetto li dice il design system, alla sezione «Logo»: qui
non si ripetono. In cima alla barra della cornice il marchio lo mette l'`AppShell`: lì il frontend non aggiunge niente.

## La web app per il telefono

Dalla voce #5646 ogni modulo si può aggiungere alla schermata Home del telefono e si apre a tutto schermo, come un'app. Il
modulo non scrive niente: le tre rotte le registra il pacchetto, fuori dal gruppo `web` (senza sessione né cookie), e la riga
`@include('zr-core::favicon')` della testa del layout porta anche il collegamento al manifest:

```html
<link rel="manifest" href="/manifest.webmanifest">
```

- `/manifest.webmanifest`: il nome è «Zeiras <nome del modulo>», nella lingua del browser, dal registro e dalle traduzioni
  della cornice (non nella lingua del profilo: il browser chiede il manifest senza la sessione, decisione di zr-pm del
  26/12); il modulo si riconosce dall'host di `app.url` (la Dashboard e un host che il registro non ha danno «Zeiras»).
  Colore del tema e dello sfondo sono il token `surface`, come la favicon; l'icona è una sola, il segno Zeiras, a 192 e
  512 px (`icona-192.png` e `icona-512.png`, pubblicate in `public/` dal provider con la favicon e generate da `npm run
  favicon` come le altre).
- `/sw.js`: il service worker comune. Tiene in cache solo i file della build (`/build/…`, con l'impronta nel nome) e la pagina
  «senza rete»; ogni navigazione va alla rete, e senza rete mostra quella pagina. Nessun dato del workspace in cache, nessuna
  richiesta che non sia GET.
- `/zr-core/senza-rete`: la pagina minima d'errore, col titolo e la frase dei file di `resources/lingue/errori/` e «Riprova».

La cornice registra `/sw.js` quando si mostra, e così la `CorniceDelCliente`: anche «Il mio spazio» si installa sul
telefono. La `CorniceDelloStaff` no: il pannello dello staff non è una web app. Dove il browser non ha i service worker
(un'origine senza HTTPS che non è localhost) non succede niente. Il server web deve passare i due indirizzi al framework:
non sono file di `public/`. La CSP non cambia: manifest e service worker sono della stessa origine.

## La favicon

La favicon di Zeiras arriva dal pacchetto: una riga nella testa della pagina e tre file statici in `public/` del frontend.

Nel `<head>` del layout Blade del frontend:

```blade
@include('zr-core::favicon')
```

che scrive le due icone, l'icona Apple e il colore del tema:

```html
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="…">
```

Il colore del tema è il token `surface` del design system, nel tema chiaro, letto da `tokens.json` del pacchetto: non si
scrive a mano. La vista non legge niente dalla richiesta.

I tre file sono `favicon.svg` (la copia del design system, `zeiras-favicon.svg`), `favicon.ico` (tre immagini: 16, 32 e
48 px) e `apple-touch-icon.png` (180×180, senza trasparenza). Li pubblica il provider di zr-core. Arrivano da soli a ogni
`composer update`, col comando che un frontend Laravel ha già nel suo `post-update-cmd`
(`php artisan vendor:publish --tag=laravel-assets --ansi --force`); oppure a mano, col tag di zr-core:

```
php artisan vendor:publish --tag=zr-core-favicon --force
```

Con `--force` un file con lo stesso nome già in `public/` viene sostituito (il `favicon.ico` vuoto dello scheletro di
Laravel, o una favicon provvisoria). I tre file si committano nel repo del frontend: il `composer install` di un deploy non
lancia `post-update-cmd`, e senza i file nel repo in produzione non ci sarebbero. Dalle icone del manifest i file sono cinque,
e nei test del frontend (ambiente `testing`) la vista `zr-core::favicon` se ne manca uno si ferma con un errore che lo nomina:
una pagina resa col layout dà 500 e il caso è rosso. Fuori dai test la vista non controlla niente.

Sono file della stessa origine: la CSP non cambia. Non c'è una rotta: `/favicon.ico` lo serve il server web, come ogni file
di `public/`.

`favicon.ico` e `apple-touch-icon.png` sono la resa di `zeiras-favicon.svg`: in questo repo li genera `npm run favicon`, non
si ritoccano a mano, e la CI a ogni giro li confronta pixel per pixel con la resa di adesso.

## Le intestazioni di sicurezza

Dalla `v1.6.0` le intestazioni di sicurezza di un frontend le scrive una classe di zr-core,
`Zeiras\Core\Http\IntestazioniSicurezza`: una sola per tutti i moduli, con la CSP di tutti e, per ogni modulo, solo ciò che
dichiara di aggiungere. zr-core non la registra da sé: la registra il frontend, prima dei middleware globali, nel suo
`bootstrap/app.php`:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->prepend(\Zeiras\Core\Http\IntestazioniSicurezza::class);
})
```

Prima dei globali, e non nel gruppo `web`: così le intestazioni le hanno anche le risposte fuori dal gruppo (`/up`), le
risposte d'errore e il 503 della manutenzione. Una classe del frontend con lo stesso compito si cancella: ne resta una.
Con la CSP le pagine che Laravel dà da sé cambiano aspetto, non stato: le pagine d'errore di Laravel — 404, 419, 500,
503 — escono senza stile, perché lo portano in un `<style>` in linea, e `/up` senza i suoi font e il suo script, che
vengono da altre origini. Un modulo che le vuole con lo stile le rende con le sue viste e i suoi file. Dalla `v5.38.0` quelle di 403, 404, 419, 429, 500 e 503 le
dà il pacchetto, con lo stile, e dalla `v5.88.0` con la CSP di tutti: lo stile da un file del pacchetto (vedi «Le pagine d'errore»).

Su ogni risposta che passa dai middleware di Laravel la classe scrive cinque intestazioni: quattro al posto di ciò che la
risposta aveva, e la CSP accanto a quella che la risposta porta già, se ne porta una:

| Intestazione | Valore |
|---|---|
| `Strict-Transport-Security` | `max-age=31536000`: un anno, per questo host solo (senza `includeSubDomains` né `preload`) |
| `Content-Security-Policy` | la CSP di tutti, qui sotto, più ciò che il modulo aggiunge |
| `Referrer-Policy` | `strict-origin-when-cross-origin`; una risposta che ha già `no-referrer`, e solo quello, lo tiene |
| `Permissions-Policy` | `accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()` |
| `X-Content-Type-Options` | `nosniff` |

Una risposta che porta già una CSP la tiene, e quella del modulo le esce accanto: due intestazioni, prima quella della
risposta. Il browser le applica tutte e due, e passa solo ciò che ammettono entrambe: una risposta può stringere la CSP del
modulo, mai allargarla — per allargare c'è solo `csp_pagine` (vedi «Per una pagina sola»). È il caso dei file che Laravel
serve da un disco (`'serve' => true` in `config/filesystems.php`): li manda con una CSP sua, con `sandbox`, e quella CSP
resta: un file caricato da una persona non gira nell'origine del modulo. Una CSP uguale a quella del modulo esce una volta
sola. Vale anche per una classe del frontend rimasta accanto a questa: se scrive la sua CSP più all'interno, la risposta le
porta tutte e due.

Una sola non resta: quella che non si può mandare — una lista, un oggetto che non si legge come testo, un testo con un a
capo in mezzo o con un byte nullo. È un errore nel codice che ha scritto la risposta; all'invio PHP su quel valore avvisa
o si ferma, e Laravel di ogni avviso fa un'eccezione: l'invio si interrompe fuori dai middleware, ed è un 500 senza
intestazioni. Dalla `v1.8.0` la classe la scarta e al suo posto mette la politica più stretta, una volta sola per risposta:
`default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; sandbox`. La risposta esce col suo stato,
il suo corpo, le altre sue CSP e quella del modulo; ma con quella politica, quando il browser la carica come documento,
non carica e non esegue niente di quella pagina, finché l'errore non è corretto nel codice del modulo: una pagina non esce
mai con una CSP più larga di quella che il suo codice aveva chiesto. Dove il browser non applica nessuna CSP — una visita
di Inertia, una risposta JSON, un rimando, un file scaricato — non si ferma niente, come niente avrebbe stretto la CSP
scartata: lì il solo segno è l'avviso. Lo scarto lascia nel log un avviso, nella riga degli altri scarti della CSP e per
primo: dice il tipo del valore, mai il valore. Ciò che PHP sa scrivere resta com'è: anche un testo con un a capo in fondo,
che PHP all'invio taglia. Di un oggetto che si legge come testo la classe guarda il testo e tiene l'oggetto, che all'invio
è letto di nuovo: se a ogni lettura dà un testo diverso, ciò che l'invio trova può non essere ciò che la classe ha guardato.
E il 500 di prima c'era perché Laravel, col gestore degli errori che mette all'avvio, di ogni avviso fa un'eccezione:
in un frontend che lo cambia, o che abbassa `error_reporting`, una lista o un testo con un a capo non fermavano l'invio
(PHP avvisa e va avanti: della lista scrive `Array`, il testo con l'a capo non lo scrive) — lì, dalla `v1.8.0`, al loro
posto esce la più stretta.

La CSP di tutti, quella di un modulo che non aggiunge niente:

```
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
```

### Le sorgenti di un modulo

Ciò che un modulo aggiunge alla CSP di tutti sta in un file solo, `config/zr-core.php` del frontend: è l'unico posto dove
un modulo scrive un'origine. Il file di partenza, che non aggiunge niente, arriva nel frontend col comando:

```
php artisan vendor:publish --tag=zr-core-config
```

e si compila così — nell'esempio, un modulo che serve dei font suoi e ha una pagina col widget di un altro sito:

```php
return [
    // Per sempre, su ogni risposta.
    'csp' => [
        'font-src' => ["'self'"],
    ],

    // Per una pagina sola: insiemi con un nome.
    'csp_pagine' => [
        'turnstile' => [
            'script-src' => ['https://challenges.cloudflare.com'],
            'frame-src' => ['https://challenges.cloudflare.com'],
        ],
    ],
];
```

- **Le direttive**: si aggiungono sorgenti a sei direttive sole — `script-src`, `style-src`, `img-src`, `font-src`,
  `connect-src`, `frame-src`. Un modulo e una pagina aggiungono: non tolgono niente e non toccano le altre direttive.
  Una pagina, e lei sola, aggiunge sorgenti anche a `form-action` (dalla `v4.24.0`): vedi «Per una pagina sola».
  Con un'eccezione, `frame-src`, l'unica delle sei che la CSP di tutti non ha: finché nessuno la scrive le cornici seguono
  `default-src`, cioè la sola origine del modulo; dalla prima sorgente vale solo ciò che è scritto lì. Chi incornicia
  anche la propria origine scrive anche `'self'` in `frame-src`: senza, quelle cornici non si caricano più, e nel log non
  c'è un avviso.
- **Le sorgenti ammesse**: `'self'`, oppure un'origine `https://` scritta per intero — un nome di dominio in minuscolo, con
  almeno un punto, e la porta se serve (`https://cdn.example.com`, `https://cdn.example.com:8443`). Niente jolly, schemi
  interi (`https:`, `data:`), percorsi, indirizzi IP, nomi in punycode (`xn--`), `'unsafe-inline'`, `'unsafe-eval'`, nonce
  o hash.
- **Una sorgente non ammessa** è scartata, mai aggiustata: la CSP esce senza, e la classe scrive un avviso nel log a ogni
  risposta, finché il file non è corretto. L'avviso dice di chi era lo scarto (il modulo o la pagina), la direttiva e il
  motivo; non porta valori della richiesta.
- **La configurazione in cache**: senza il file nel frontend valgono i valori di partenza. Un frontend che tiene la
  configurazione in cache (`php artisan config:cache`) la rifà dopo l'aggiornamento di zr-core e dopo ogni modifica del
  file: fino ad allora la classe non vede le sorgenti nuove.

### Per una pagina sola

Una pagina che ha bisogno di sorgenti sue le chiede per nome dal suo controller, con
`IntestazioniSicurezza::perLaPagina('<nome>')`:

```php
use Zeiras\Core\Http\IntestazioniSicurezza;

IntestazioniSicurezza::perLaPagina('turnstile');
```

Il controller dice solo il nome di un insieme di `csp_pagine`: le origini stanno nella configurazione. Il nome si scrive nel
codice, e non si prende mai dalla richiesta. Vale per la risposta a quella richiesta sola; chiamata due volte, vale l'ultimo
nome. Un nome che la configurazione non dichiara non aggiunge niente, e lascia un avviso nel log.

**`form-action` per una pagina sola** (dalla `v4.24.0`, Decisione 22412). Un insieme di `csp_pagine` aggiunge sorgenti anche a
`form-action`, oltre alle sei direttive di sempre: è la pagina che manda il suo modulo a un altro host, come quella di
zr-superadmin che consegna l'«Accedi come» col POST agli host dei moduli. Le sorgenti sono quelle di sempre, `'self'` o
un'origine `https://` scritta per intero (niente `http:`, jolly, sottodomini con `*`, percorsi), ed escono dopo `'self'`, che
la CSP di tutti ha già. Le altre pagine restano a `form-action 'self'`. In `csp`, per sempre, `form-action` è scartata, con un
avviso nel log: un modulo non la allarga su ogni risposta. Chromium applica `form-action` anche ai rimandi che seguono
l'invio: se l'host che riceve il modulo rimanda a un altro host, anche quello va nell'insieme.

```php
'csp_pagine' => [
    'consegna_assistenza' => ['form-action' => ['https://board.example.com', 'https://crm.example.com']],
],
```

**`blob:` in `img-src` per una pagina sola** (dalla `v5.36.0`, voce #4711). Un insieme di `csp_pagine` aggiunge a `img-src`
anche `blob:`, scritto esattamente così: è la pagina che si scarica da sé le immagini e le mostra come blob:, come la pagina
pubblica di un documento condiviso di zr-project, che le chiede con un POST perché il gettone non vada nell'indirizzo. Esce
dopo `'self'`, con le origini, nell'ordine in cui è dichiarato. Le altre pagine restano senza. In `csp`, per sempre, `blob:` è scartato con un avviso nel log, e
così in ogni altra direttiva, anche di una pagina; le forme vicine (`data:`, `blob:https://…`, `BLOB:`, `'blob:'`) restano
scartate dovunque.

```php
'csp_pagine' => [
    'documento_condiviso' => ['img-src' => ['blob:']],
],
```

**Con Inertia la CSP è del documento.** Il browser applica la CSP della risposta che ha caricato il documento, e una visita
di Inertia cambia la pagina senza ricaricarlo: la CSP resta quella di prima. Per questo una pagina con sorgenti sue si apre
e si lascia con un caricamento intero: ci si arriva con un link normale (`<a href>`, non `<Link>`), e se ne esce allo
stesso modo o, dal server, con `Inertia::location()`. Aperta con una visita di Inertia, le sue sorgenti restano bloccate;
lasciata con una visita di Inertia, la sua CSP più larga resta sulle pagine dopo.

### Una pagina che si lascia incorniciare

`frame-ancestors` è `'none'` per tutti, e né `config/zr-core.php` né un insieme di una pagina lo allargano. Dalla `v5.203.0` una
pagina pubblica che un cliente mette nel suo sito, dentro un `<iframe>` (le prenotazioni di Bookings), dice da quali siti
nel suo controller, a runtime, perché i siti sono dati del cliente e non configurazione del modulo:

```php
IntestazioniSicurezza::incorniciabileDa($calendario->siti_che_incorniciano); // ['https://www.cliente.example', …]
```

- Entrano solo origini `https://` scritte per intero, come nelle altre direttive; non `'self'`, non jolly, non schemi
  interi; al più 20 (`IntestazioniSicurezza::MAX_CORNICI`), nell'ordine dato e una volta sola. Una che non entra è
  scartata e lascia l'avviso nel log, senza il suo valore. Nessuna valida, o una lista vuota: resta `'none'`.
  `IntestazioniSicurezza::puoIncorniciare($origine)` dice la stessa regola: il modulo la usa quando il cliente salva i
  suoi siti, perché uno scritto male (una barra in fondo, una maiuscola) non diventi un avviso a ogni visita.
- Vale solo per una richiesta **senza la sessione di una persona né un gettone**: se la sessione porta lo stato di
  zr-auth (una persona, un ospite, lo staff, un ingresso a metà) o la richiesta ha un'intestazione `Authorization`,
  `frame-ancestors` resta `'none'`, qualunque cosa la pagina chieda. Una pagina incorniciabile non deve mostrare niente
  di una persona entrata.
- Cambia solo `frame-ancestors`: il resto della CSP, quello del modulo e quello della pagina con nome, resta com'è. Vale
  per la risposta a quella richiesta sola, e chiamata due volte vale l'ultima.
- Per «gettone» la classe conosce l'intestazione `Authorization` e lo stato di zr-auth nella sessione: un modulo che
  riconosce una persona in un altro modo (un cookie suo, un parametro) non chiama `incorniciabileDa` su quella rotta.
- La chiamata si fa quando la risposta è decisa: se dopo il controller lancia un errore, la pagina d'errore esce con le
  stesse origini. E una risposta che cambia con la sessione non va in una cache condivisa (`Cache-Control: private`).
- I cookie che la pagina usa dentro l'`<iframe>` di un altro sito (`SameSite=None; Secure; Partitioned`) sono del modulo,
  e sulle sue rotte incorniciabili il server web non manda `X-Frame-Options`.

Dalla `v5.208.0` una pagina fatta per stare nel sito di chiunque (un calendario di Bookings che il cliente incornicia senza
aver detto i suoi siti) può dire invece «da ogni sito https», scelta dal modulo rotta per rotta, nel controller:

```php
IntestazioniSicurezza::incorniciabileDaOgniSito(); // frame-ancestors https:
```

- `frame-ancestors https:`: ogni sito servito in https, nessuno in http né con un altro schema. Lo schema entra solo da
  qui: in `incorniciabileDa` resta scartato, perché quelle origini sono dati del cliente.
- La stessa condizione: con la sessione di una persona o un gettone nella richiesta resta `'none'`, anche se la pagina
  chiede ogni sito. Cambia solo `frame-ancestors`, vale per la risposta a quella richiesta sola, e fra le due chiamate
  vale l'ultima.
- Ogni sito vuol dire anche uno ostile: la pagina non mostra niente di una persona e non offre un'azione che un clic
  ingannato renda dannosa (una prenotazione si conferma con un passo che il sito attorno non vede, per esempio la mail).

### Il test nel modulo

Ogni modulo tiene nel suo repo un test che chiede una sua pagina e confronta le cinque intestazioni coi valori scritti per
intero: la CSP che il modulo si aspetta, carattere per carattere, e non una costante di zr-core. È un obbligo, non un
consiglio: le intestazioni arrivano da un pacchetto, e un test che rilegge la costante del pacchetto resta verde qualunque
cosa il pacchetto scriva. Coi valori per intero, un aggiornamento di zr-core che cambia un'intestazione fa rosso nella CI
del modulo, e il valore nuovo lo conferma chi lo legge.

La CSP si confronta con tutti i suoi valori, non col primo: una risposta può portarne più d'una, e `assertHeader` guarda
solo il primo. Con una classe del modulo rimasta più all'interno, che scrive la CSP che il test si aspetta, quella di
zr-core le uscirebbe accanto e il test resterebbe verde, mentre il browser le applica tutte e due.

```php
it('ogni risposta porta le intestazioni di sicurezza, coi valori scritti per intero', function () {
    $risposta = $this->get('/non-esiste')
        ->assertHeader('Strict-Transport-Security', 'max-age=31536000')
        ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
        ->assertHeader('Permissions-Policy', 'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()')
        ->assertHeader('X-Content-Type-Options', 'nosniff');

    expect($risposta->headers->all('Content-Security-Policy'))->toBe(["default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"]);
});
```

Un modulo che aggiunge sorgenti scrive per intero la sua CSP, e ha un caso per ogni pagina che ne chiede di sue.

Le intestazioni comuni non cambiano in una versione di correzione di zr-core: un cambio che le allarga esce in una minore,
con l'annuncio ai frontend; uno che le stringe, in una maggiore.

### La barra d'avanzamento di Inertia

La CSP di tutti non ammette stili in linea, e la barra d'avanzamento di Inertia, di suo, aggiunge alla pagina un `<style>`.
Un modulo la tiene senza `<style>` — `progress: { includeCSS: false }` in `createInertiaApp` — oppure la spegne (`progress: false`).

Dalla `v4.33.0` (#3535) gli stili della barra arrivano dal pacchetto: `resources/css/avanzamento.css`, che `bundle.css` e
`zeiras.css` importano sotto i font. La barra sta in alto, a tutta larghezza, alta 2 px, nel colore `--pine` e a `--z-toast`,
e non prende i clic; la punta luminosa e la rotella di Inertia non ci sono. Il modulo non passa `color`, che non serve più:

```js
createInertiaApp({
    // …
    progress: { includeCSS: false },
});
```

Un modulo che ha scritto nel suo CSS le regole di `#nprogress` le può togliere; uno che passa `color` lo può togliere. Nessuna
sorgente in più nella CSP: niente `'unsafe-inline'`, niente hash.

### Che cosa resta al server web

La classe scrive sulle risposte che passano dai middleware di Laravel. Ciò che non ci passa non ha le sue intestazioni, e
resta al server web:

- **i file statici** di `public/` (la build, la favicon, `robots.txt`): li serve il server web;
- **gli errori del server web**: una risposta che il server web dà da sé, senza arrivare a Laravel;
- **gli errori che Laravel rende fuori dai middleware**: un errore fatale di PHP (tempo o memoria finiti), un errore
  all'avvio dell'applicazione, un 500 mentre anche il gestore delle eccezioni lancia (un log che non scrive);
- **la pagina di manutenzione pre-renderizzata** (`php artisan down --render=…`): esce prima che Laravel parta, senza
  passare dai middleware. Il 503 della manutenzione senza `--render` passa dalla classe;
- **`X-Frame-Options`**: la classe non la manda. L'incorniciamento lo vieta già `frame-ancestors 'none'` della CSP; chi la
  vuole anche come intestazione la mette nel server web, ma non sulle rotte di una pagina incorniciabile («Una pagina che
  si lascia incorniciare»).

Se il server web aggiunge alle risposte di Laravel un'intestazione che scrive anche la classe, la risposta la porta due
volte: nel server web si toglie, o si tiene con lo stesso valore. La CSP si toglie e basta: due CSP sono due politiche, e
il browser le applica insieme — su una pagina che chiede sorgenti sue quella del server web, sempre uguale, le terrebbe
bloccate.

## La CSP

Gli stili della cornice arrivano da file, e dalla `v3.15.0` anche i font, dal pacchetto: nessun `<style>`
aggiunto da JS e nessun attributo `style` nell'HTML. I pochi stili che i componenti mettono su un elemento passano da
JS (CSSOM), che `style-src` non governa.

La CSP intera la dà la classe delle intestazioni di sicurezza, qui sopra: chi la registra non ne scrive una sua, e ciò che
serve al modulo lo aggiunge in `config/zr-core.php`. `frame-ancestors`, `base-uri` e `form-action`, che non ricadono su
`default-src`, lì ci sono già.

Chi non la registra scrive la CSP per conto suo, e per la cornice la apre almeno a questo:

```
Content-Security-Policy: default-src 'self'
```

È il minimo per la cornice, non una policy completa: ci aggiunge ciò che serve a lui (le sue API in `connect-src`, le sue
immagini in `img-src`), e `frame-ancestors`, `base-uri` e `form-action` in quel caso li mette da sé. Fino alla `v3.14` il
minimo apriva anche `style-src` a `https://fonts.googleapis.com` e `font-src` a `https://fonts.gstatic.com`, per i font di
Google: dalla `v4.0.0` non li apre più nemmeno la CSP di tutti («Passare alla v4»).

## Gli host fidati

Dalla `v1.19.0` il pacchetto ha un middleware, `Zeiras\Core\Http\HostFidati`, che a una richiesta per un host che non è
quello del modulo risponde `400`, prima delle rotte. L'host del modulo è quello di `APP_URL` e basta: il nome intero, senza
la porta e senza distinguere le maiuscole. Niente sottodomini, e `config/zr-core.php` non ha una chiave per lui. zr-core
non lo registra da sé, e installare il pacchetto non rifiuta niente: lo registra il frontend, in coda ai middleware globali,
nel suo `bootstrap/app.php`, accanto alla riga delle intestazioni di sicurezza:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->prepend(\Zeiras\Core\Http\IntestazioniSicurezza::class);
    $middleware->append(\Zeiras\Core\Http\HostFidati::class);
})
```

Le intestazioni con `prepend`, gli host con `append`, e non il contrario. In coda ai globali il middleware gira dopo i
proxy fidati di Laravel, e guarda l'host che l'app userebbe per scrivere i suoi indirizzi: l'intestazione `Host`, oppure
`X-Forwarded-Host` se chi chiama è un proxy che il modulo ha dichiarato fidato. E gira dentro `IntestazioniSicurezza`: anche
il `400` esce con le intestazioni di sicurezza. Registrato con `prepend` il `400` uscirebbe senza, e l'host detto da un
proxy fidato non lo guarderebbe nessuno. I middleware globali girano prima di quelli del gruppo `web`: una richiesta
rifiutata non apre una sessione e non lascia un cookie.

- **A che cosa serve**: Laravel scrive i suoi indirizzi — un rimando, un collegamento in una mail — con l'host della
  richiesta. Chi chiama il server con un altro nome se li farebbe scrivere col suo. È la seconda difesa: la prima è il
  server web, che per un nome che non è il suo non dovrebbe rispondere. Il middleware di Laravel per gli host,
  `TrustHosts`, non è lo stesso: di suo ammette anche i sottodomini di `APP_URL`, e in locale e nei test non fa niente.
- **Che cosa risponde**: `400` col corpo fisso `Bad Request`, uguale per tutti, e il controller non gira. Dell'host
  ricevuto non ripete niente, né nella risposta né nel log: nel log lascia un avviso con l'host atteso.
- **Che cosa risponde Laravel prima di lui**: non tutto arriva al middleware. In coda ai globali il middleware viene dopo
  quelli di Laravel per il CORS, la manutenzione e la dimensione del corpo, che rispondono a qualunque host: a una
  richiesta di preflight del CORS, a un corpo troppo grande (`413`), e con l'app in manutenzione (`503`). In manutenzione
  con `php artisan down --redirect` un host falso prende un `302` scritto con quell'host, e con `--secret` chi chiama
  l'indirizzo segreto riceve anche il cookie `laravel_maintenance`: finché l'app è in manutenzione la difesa è il server
  web. Un host con caratteri che un nome non ha lo rifiuta Laravel prima: `400` col corpo di Laravel, e nel log nessun
  avviso.
- **La porta non entra nel confronto**: `Host: board.zeiras.com:8443` passa, e Laravel scrive i suoi indirizzi con quella
  porta. La porta la tiene ferma il server web.
- **Prima di registrarlo** leggi quanto vale `APP_URL` in produzione: dev'essere il nome pubblico del modulo, scritto per
  intero e con lo schema (`https://board.zeiras.com`). Se `APP_URL` non ha un host — è vuoto, o è senza lo schema — il
  middleware non rifiuta niente e lo scrive nel log a ogni richiesta, finché non lo correggi. Se `APP_URL` manca del
  tutto vale quello del `config/app.php` del modulo, di norma `http://localhost`, e il middleware rifiuta ogni richiesta
  fatta col nome pubblico. Lo stesso se il nome ha lettere non ASCII — va scritto in Punycode, come lo manda il browser —
  o finisce con un punto.
- **Vale per ogni rotta, anche `/up`**: una sonda che chiama il server con l'indirizzo della macchina, e non col nome
  del modulo, da quel momento prende `400`. Prima di registrarlo chiedi a chi tiene le sonde con quale nome chiamano.
- **Riguarda le richieste in ingresso**: le chiamate del modulo ad `api.zeiras.com` non passano di qui.
- **Nei test vale come in produzione**, senza eccezioni per l'ambiente. Laravel nei test chiama l'host che `APP_URL` ha
  all'avvio, quindi i test passano senza toccare niente. Prende `400` un test che cambia `app.url` a metà e poi chiama una
  pagina, o che chiama un indirizzo intero con un altro host: lì l'indirizzo della chiamata si scrive con l'host di
  `app.url`.
- **La prova dopo averlo registrato**, in produzione: dal nome pubblico una pagina risponde `200` e `/up` risponde `200`;
  la stessa richiesta con un host falso nell'intestazione `Host` prende `400`. Se davanti al server c'è chi un altro nome
  non lo fa arrivare, la prova con l'host falso si fa al server d'origine.

## Il 303 dopo una scrittura

Dalla `v5.109.0` il pacchetto ha un middleware, `Zeiras\Core\Http\RedirectDopoScrittura`, che porta a `303` ogni redirect
`301` o `302` dato dopo una richiesta che scrive: POST, PUT, PATCH, DELETE, ogni verbo che non è GET, HEAD o OPTIONS.
Lo registra il pacchetto da solo, primo del gruppo `web`: il modulo non scrive niente nel suo `bootstrap/app.php`. Una rotta
fuori dal gruppo `web` non cambia.

- **Perché**: col `302` la `fetch` del browser segue il redirect con lo stesso metodo. Un `back()` dopo una DELETE rifiutata,
  chiesta senza `X-Inertia`, mandava una DELETE alla pagina di provenienza (zr-project, voce #5111: venti DELETE sul
  progetto, archiviato). Il `303` il browser lo segue sempre con una GET. Inertia fa la stessa conversione, ma solo per le
  sue richieste e solo per PUT, PATCH e DELETE.
- **Che cosa copre**: primo del gruppo, sta fuori da tutti gli altri middleware del gruppo e della rotta. Vede anche il
  redirect di una guardia e quello che Laravel rende da un'eccezione, come la validazione che fallisce.
- **Che cosa lascia com'è**: il `302` dopo una GET, una HEAD o una OPTIONS; un `307` o un `308`, che chiedono di ripetere il
  metodo; un `302` senza `Location`.
- **Che cosa non vede**: i redirect dei middleware globali, che girano prima del gruppo (la manutenzione con
  `artisan down --redirect`, che non scrive niente). E un modulo che ridefinisce il gruppo `web` dopo l'avvio dei
  pacchetti, in un suo provider, lo toglie: il gruppo si dichiara in `bootstrap/app.php`.
- **Nei test del modulo**: `assertRedirect()` accetta il `303`; un `assertStatus(302)` dopo una scrittura diventa
  `assertStatus(303)`. Un middleware del modulo che fa la stessa cosa si può togliere: due insieme non cambiano niente.

## L'errore del server e la richiesta rimandata di `dopo`

Dalla `v5.179.0` il pacchetto ha un middleware, `Zeiras\Core\Http\DopoSenzaErrori`, che tiene in pagina l'errore che il
server ha appena dato a una scrittura. Lo registra il pacchetto da solo, in coda al gruppo `web`: il modulo non scrive
niente nel suo `share()` né nel suo `bootstrap/app.php`.

- **Perché**: la richiesta rimandata di `dopo` (la cornice in due dati) parte subito dopo ogni visita e, per Inertia,
  `errors` è una proprietà che ogni risposta porta. La risposta parziale lo riportava vuoto, perché la visita aveva già
  letto il flash, e nel browser cancellava in pochi millisecondi il messaggio appena mostrato. E se partiva fra la
  scrittura e il GET del suo redirect (la parziale della pagina di prima, ancora in volo), consumava il flash: la visita
  non trovava più l'errore (zr-aiboard, voce #5606).
- **Che cosa fa**: a una richiesta parziale di Inertia (GET, `X-Inertia-Partial-Data`) che chiede `dopo` e non `errors`
  toglie `props.errors` dalla risposta, così il browser tiene quelli della visita, e lascia i flash della sessione alla
  richiesta dopo. La risposta cambia solo lì: un `{}` resta `{}`.
- **Che cosa lascia com'è**: la visita intera; una parziale che chiede anche `errors`; una parziale che non chiede `dopo`,
  come un `only` del modulo, anche dopo una scrittura, con gli errori della validazione; una risposta che non è di Inertia.
  Per questo la proprietà rimandata della cornice si chiama `dopo`, come nella guida al passo 6.
- **Nei test del modulo**: una parziale di `dopo` non ha `props.errors` (`assertJsonMissingPath`). Una correzione del modulo
  che fa la stessa cosa nel suo `share()` si può togliere: due insieme non cambiano niente.

## Il precarico dei file d'ingresso

Dalla `v1.18.0` il pacchetto ha un middleware, `Zeiras\Core\Http\PrecaricoDegliIngressi`, che sulla risposta intera di una
pagina scrive nell'header `Link` i file che `@vite` ha messo nel documento: l'ingresso, i pezzi che importa staticamente e
i CSS, non i pezzi dinamici. Il browser comincia a scaricarli quando arrivano le intestazioni, prima di leggere il
documento. È pensato per il solo header: per Zeiras Early Hints è acceso dal pannello di Cloudflare, verificato da zr-devops il 15/11; zr-pm 15/11: acceso, solo file statici nel 103 (più sotto, «Che cosa dice di chi
guarda»). zr-core non lo registra da sé, e installare il pacchetto non precarica niente: lo registra il frontend, in uno dei
due modi. Sul gruppo `web`, per ogni pagina, nel suo
`bootstrap/app.php`:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->web(append: [\Zeiras\Core\Http\PrecaricoDegliIngressi::class]);
})
```

Oppure sulle sole rotte che vuole, nel file delle sue rotte:

```php
Route::get('b/{board}', [BoardController::class, 'mostra'])->middleware(\Zeiras\Core\Http\PrecaricoDegliIngressi::class);
```

Non c'è niente da configurare, e `config/zr-core.php` non ha una chiave per lui: le rotte le dice dove lo agganci, i file li
dice `@vite` nel documento, e il middleware non legge il manifest.

- **Che cosa scrive**: una voce per file, nell'ordine in cui `@vite` li ha scritti: un CSS come
  `<url>; rel=preload; as=style`, un modulo come `<url>; rel=preload; as=script; crossorigin`. Mai `modulepreload`:
  Cloudflare in un 103 ripete solo `preload` e `preconnect`. E sempre `crossorigin` su un modulo: la richiesta di un modulo
  è CORS, e senza `crossorigin` il browser lo scaricherebbe due volte. Un altro precarico di Vite (un font) non esce.
  Degli attributi che Vite calcola il middleware guarda solo `as`: non copia `integrity` né il valore di `crossorigin`. Un
  frontend con l'integrità dei file nel manifest, con `crossorigin="use-credentials"` o con `crossorigin` sui CSS non lo
  registra: il precarico non combacerebbe col tag del documento, e il file scenderebbe due volte. Non c'è un tetto alle
  voci: l'header cresce con ogni pezzo che l'ingresso importa staticamente.
- **Con quale indirizzo**: mai con un host che viene dalla richiesta. Una voce è il solo percorso, `</build/assets/…>`,
  che il browser risolve sull'origine della pagina; con `ASSET_URL` nel `.env` del frontend è l'indirizzo intero, che
  comincia con quello. Di un indirizzo con l'host della richiesta (un frontend che ha rimesso il resolver di Laravel) il
  middleware scrive il solo percorso, e un file con un altro host non esce. Non esce nemmeno un indirizzo con un
  carattere di controllo, uno spazio, `<`, `>`, `"` o `\`: in un `Link` chiuderebbe la voce, o un browser ci leggerebbe
  un altro host.
- **Dove scrive**: solo su una risposta `200` che è un documento HTML. Non sulla visita Inertia (la richiesta porta
  `X-Inertia`), su un redirect, su una pagina d'esito (`404`, `500`), su una risposta che dichiara un altro tipo, su un
  JSON, un file o uno stream; e se `@vite` non ha scritto niente l'header non c'è. Un `Link` che la risposta porta già
  resta: il middleware aggiunge il suo accanto. È per PHP-FPM, dove ogni richiesta parte da zero: in un processo che resta
  vivo fra una richiesta e l'altra (Octane) `Vite` tiene i file della richiesta di prima, e una pagina senza `@vite`
  porterebbe i suoi.
- **Dove si registra**: in un posto solo. Fra i middleware globali e anche su un gruppo scriverebbe due righe uguali
  (gruppo e rotta insieme no: Laravel toglie il doppione). E al posto di quello di Laravel,
  `Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets`, non accanto: con tutti e due ogni file uscirebbe due
  volte, come `modulepreload` e come `preload`.
- **Che cosa dice di chi guarda**: col solo header, niente. Ripete ciò che il documento dice già: nessun dato, id o lingua
  della persona, e nessun host che venga dalla richiesta. Per Zeiras Early Hints è acceso dal pannello di Cloudflare, verificato da zr-devops il 15/11; zr-pm 15/11: acceso, solo file statici nel 103.
  Fino ad allora era spento: zr-pm dichiara che il guadagno misurato era del solo header, e che il 103 non aggiungeva niente. Chi lo accende accetta un rischio, e lo
  decide zr-pm: il 103 che Cloudflare manda prima dell'origine dice, a chi conosce o indovina un indirizzo, che la pagina
  esiste ed è stata aperta da poco — e lo slug di un workspace è il nome di un'azienda. Per questo un modulo con uno slug
  o un id nel percorso registra il middleware sulle sole rotte che accetta di esporre.
- **Quanto vale**: non è una misura di zr-core. I numeri sono di zr-board, che lo ha avuto per primo e li dichiara: a
  freddo, su rete lenta, da 0,15 a 0,36 s in meno. zr-core non li ha misurati.

### Gli indirizzi dei file della build

Dalla `v1.18.0` il pacchetto registra un resolver di Vite (`Vite::createAssetPathsUsing`), per ogni frontend che lo
installa e senza che faccia niente: `@vite` scrive i file della build col solo percorso, `/build/assets/…`, nel documento
come nel `Link`. Prima Laravel li scriveva con la radice della richiesta — l'header `Host`, o `X-Forwarded-Host` se il
frontend si fida dei proxy —, e chi mandava un host suo lo ritrovava negli indirizzi della pagina. Con `ASSET_URL` nel
`.env` l'indirizzo resta intero e comincia con quello: non viene dalla richiesta.

- **`Vite::asset()`** dà anche lui il solo percorso: dove serve un indirizzo assoluto (una mail) lo si scrive da
  `config('app.url')`.
- **Un frontend in una sottocartella del dominio** imposta `ASSET_URL`: il percorso parte dalla radice del dominio.
- **`ASSET_URL` va nel `.env`**: un'origine data a tempo d'esecuzione, con `URL::useAssetOrigin()` o
  `URL::forceRootUrl()`, il resolver non la vede, e scrive il solo percorso.
- **Un test del frontend** che confronta un indirizzo intero di un file della build (`http://localhost/build/…`) va
  riletto: ora è il solo percorso.
- **Un resolver del frontend** registrato nel `boot()` del suo `AppServiceProvider` parte dopo quello del pacchetto, e
  vince: chi ne ha uno uguale lo toglie quando installa la `v1.18.0`. Nel `register()` no: lì quello del pacchetto lo
  sovrascrive.

### Il precarico della lingua

Dalla `v4.4.0` nel JS d'ingresso c'è una lingua sola della cornice, l'italiano, la lingua di quasi tutte le persone di
Zeiras (Decisione 20618 di zr-pm). L'inglese e lo spagnolo sono file della build, `.json` con l'impronta nel nome, che la
cornice chiede con `fetch`: dalla `v4.31.0` (#3530) il solo file della lingua della persona, che ha tutti i testi (lo
controlla la CI: una lingua con un testo in meno, vuoto o in più è rossa); fino alla `v4.30.0` anche l'inglese, per i testi
che a quella mancavano. Una lingua che zr-core non ha (`pt-BR`) ha i testi dell'inglese. La richiesta parte quando il JS d'ingresso è eseguito, dalla lingua del
documento (`<html lang>`), e la cornice la chiede da sé se la lingua dei dati è un'altra. Finché la lingua non è arrivata la
cornice non si disegna: è vuota un attimo, mai in un'altra lingua. Se la lingua non arriva si disegna in italiano. A un
cambio di lingua resta in quella di prima finché la nuova non è arrivata. Anche `testi` e `nomeDellaVoce`, per chi li usa
fuori dalla cornice, danno l'italiano finché la lingua non è arrivata; con la lingua che non arriva i testi della cornice
sono in italiano, mentre date, frasi delle notifiche e ricerca restano nella lingua della persona.

Il server del modulo sa la lingua della pagina prima del browser: una riga nella testa del Blade, prima di `@vite`, mette il
precarico dei file di quella lingua, così il browser comincia a scaricarli insieme al JS d'ingresso.

```blade
{{ \Zeiras\Core\Cornice::precaricoDellaLingua() }}
@vite('resources/js/app.tsx')
```

- **Che cosa scrive**: in spagnolo una riga,
  `<link rel="preload" as="fetch" href="/build/assets/es-….json" crossorigin>` (fino alla `v4.30.0` anche quella
  dell'inglese: dalla `v4.31.0` la riga del Blade resta la stessa e precarica il solo file della lingua); in inglese o in una
  lingua che zr-core non ha, quella dell'inglese; in italiano niente. Sempre
  `as="fetch"` e `crossorigin`, la forma della richiesta di `fetch`: con un'altra il browser scaricherebbe il file due
  volte. La lingua è quella dell'app (`App::getLocale()`): la riga va dopo il middleware che la mette («La parte server»).
  Una lingua che non ha la forma di una lingua non precarica niente.
- **Dove trova i file**: nel manifest della build del modulo, con la chiave che Vite dà ai file del pacchetto (il percorso
  vero, relativo alla radice del frontend: va anche col pacchetto installato in symlink). Senza manifest, con Vite in
  sviluppo (`npm run dev`), o con un file che il manifest non ha, quella riga manca e la pagina va: la cornice chiede la sua
  lingua da sé, un giro di rete dopo. La radice è quella del frontend (`base_path()`), che dev'essere anche la `root` di
  Vite: con un'altra, o con il pacchetto in symlink nella build e copiato in produzione, le chiavi non combaciano e il
  precarico manca, senza errori.
- **Senza la riga**: tutto funziona, e la cornice di chi non parla italiano aspetta un giro di rete in più. Chi parla
  italiano non aspetta niente, con o senza.
- **Nei test del modulo**: `beforeAll(() => frasiInMemoria())` (vedi «Le notifiche») mette in memoria anche le lingue, e la
  cornice in inglese o in spagnolo si disegna al primo render.
