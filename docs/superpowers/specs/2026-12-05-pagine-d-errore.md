# Le pagine d'errore di Zeiras nel pacchetto (voce #4716, v5.38.0)

Data: 05/12/2026 · da: zr-core · per: zr-pm-70 · origine: zr-pm-70 04/12, il 404 nudo di Laravel su project.zeiras.com.
Seconda stesura, con le risposte di zr-pm-70 del 05/12: tre righe per modulo nella guida (sì), CSS in linea ridotto dai
token al posto del CSS pubblicato (no ai 123 KB), ripiego con due condizioni (sì), v5.38.0 l'11/12 (sì).
**I testi del §1 sono approvati da zr-pm-70 (05/12), col titolo del 503 corretto: «Servizio non disponibile», perché di solito è giù un modulo o un servizio, non tutta Zeiras.**

## Cosa cambia per chi apre un indirizzo sbagliato

Oggi un modulo senza pagine sue risponde a un indirizzo che non esiste con «404 | Not Found» di Laravel, su bianco, in
inglese. Dalla v5.38.0 risponde con una pagina di Zeiras che dice cosa è successo e cosa fare, nella lingua della persona.
Due forme:

- **con la sessione** la pagina sta **dentro la cornice** (la barra, il menu dei moduli, il profilo): la persona resta nel
  prodotto e ne esce da sé;
- **senza la sessione** (o in manutenzione, o col backoffice che non risponde) è una **pagina minima**: il segno di
  Zeiras, il titolo, una frase, un pulsante. Non chiama il backoffice, non ha JavaScript e non chiede nessun file: si vede
  anche col modulo che non serve i suoi file statici.

## 1. I testi (da leggere prima del codice)

Un titolo (cosa è successo), una frase (perché, e cosa fare), un pulsante. 500 e 503 senza dettagli tecnici. Il pulsante è
**«Torna alla Dashboard»** dove riprovare non serve (404, 403) e **«Riprova»** dove serve (419, 429, 500, 503): sono
`dashboard` e `retry` dei testi della cornice, le stesse parole.

| Stato | Quando | Titolo | Frase | Pulsante |
|---|---|---|---|---|
| 404 | l'indirizzo non esiste, o la cosa è stata eliminata | Pagina non trovata | L'indirizzo è sbagliato, oppure ciò che cercavi è stato eliminato. Riparti dalla Dashboard. | Torna alla Dashboard |
| 403 | la persona non ha il permesso | Non hai accesso a questa pagina | Il tuo ruolo in questo workspace non lo permette. Se ti serve, chiedi l'accesso a chi amministra il workspace. | Torna alla Dashboard |
| 419 | la pagina è rimasta aperta troppo | La pagina è scaduta | È rimasta aperta a lungo senza essere usata. Riprova: se avevi scritto qualcosa, potresti doverlo riscrivere. | Riprova |
| 429 | troppe richieste in poco tempo | Troppe richieste | Sono arrivate troppe richieste in poco tempo. Aspetta un minuto e riprova. | Riprova |
| 500 | un guasto nostro | Qualcosa non ha funzionato | Il problema è nostro, non di quello che hai fatto. Riprova fra qualche minuto. | Riprova |
| 503 | manutenzione, o il backoffice non risponde | Servizio non disponibile | Stiamo facendo manutenzione, oppure un servizio non risponde. Riprova fra qualche minuto. | Riprova |

| Stato | Title (en) | Sentence (en) | Button |
|---|---|---|---|
| 404 | Page not found | The address is wrong, or what you were looking for has been deleted. Start again from the Dashboard. | Back to the Dashboard |
| 403 | You don't have access to this page | Your role in this workspace doesn't allow it. If you need it, ask the workspace administrator for access. | Back to the Dashboard |
| 419 | This page has expired | It was left open for a long time without being used. Try again: if you had typed something, you may need to type it again. | Try again |
| 429 | Too many requests | Too many requests arrived in a short time. Wait a minute and try again. | Try again |
| 500 | Something went wrong | The problem is on our side, not with what you did. Try again in a few minutes. | Try again |
| 503 | Service unavailable | We're doing maintenance, or a service isn't responding. Try again in a few minutes. | Try again |

| Estado | Título (es) | Frase (es) | Botón |
|---|---|---|---|
| 404 | Página no encontrada | La dirección es incorrecta, o lo que buscabas se ha eliminado. Vuelve a empezar desde el Dashboard. | Volver al Dashboard |
| 403 | No tienes acceso a esta página | Tu rol en este workspace no lo permite. Si lo necesitas, pide acceso a quien administra el workspace. | Volver al Dashboard |
| 419 | La página ha caducado | Ha estado abierta mucho tiempo sin usarse. Reintenta: si habías escrito algo, puede que tengas que volver a escribirlo. | Reintentar |
| 429 | Demasiadas solicitudes | Han llegado demasiadas solicitudes en poco tiempo. Espera un minuto y vuelve a intentarlo. | Reintentar |
| 500 | Algo no ha funcionado | El problema es nuestro, no de lo que has hecho. Vuelve a intentarlo en unos minutos. | Reintentar |
| 503 | Servicio no disponible | Estamos haciendo mantenimiento, o un servicio no responde. Vuelve a intentarlo en unos minutos. | Reintentar |

I testi stanno in `resources/lingue/errori/{it,es,en}.json`; la CI controlla che ogni lingua li abbia tutti (come le frasi
delle notifiche). Dove va il pulsante: «Torna alla Dashboard» all'indirizzo di zr-home del registro (`/w/<slug>` del
workspace con la sessione, la radice senza); «Riprova» alla stessa pagina se la richiesta era un GET, se no alla pagina di
prima (`Referer` della stessa origine), se no alla Dashboard. Nella cornice il titolo è l'`EmptyState` del design system con
`headingLevel={1}` (richiesta 236), icona `search` (404), `lock` (403), `clock` (419, 429), `alert` (500, 503).

## 2. Come lo fa il pacchetto

1. **Il provider registra un `renderable`** sull'`ExceptionHandler` (`callAfterResolving`), non `respondUsing`, che ha un
   posto solo e lo toglierebbe al modulo. Prende solo:
   - le richieste che non vogliono JSON (`expectsJson()` falso: le API restano come sono);
   - gli stati 404, 403, 419, 429, 503 (eccezioni HTTP, dopo che Laravel ha tradotto `ModelNotFound`, `Authorization`,
     `TokenMismatch`), e il 500 di un'eccezione qualsiasi **solo con `app.debug` spento**: in sviluppo resta la pagina di
     Laravel col guasto;
   - mai `ValidationException`, `AuthenticationException`, `HttpResponseException` (Laravel li risolve da sé);
   - mai uno stato per cui il modulo ha la sua vista (`resources/views/errors/<stato>.blade.php` in una delle `view.paths`).

   **Chi ha già le sue pagine non vede cambiare niente**: le `render` di `bootstrap/app.php` del modulo sono registrate prima
   del provider e rispondono per prime, e un `respond` (come `Inertia::handleExceptionsUsing`) passa dopo e vince. Oggi
   (05/12, lettura dei repo) hanno pagine d'errore loro **zr-home** (`PagineErrore`, tutti e sei gli stati), **zr-crm**
   (viste 404 e 429, `render` di `HttpException` e `NotFoundHttpException`), **zr-cashflow** (`render` di `HttpException` e
   `NotFoundHttpException`) e **zr-bookings** (solo gli errori del backoffice e il freno): per loro la v5.38.0 cambia solo gli
   stati che non coprono. Non ne hanno **zr-board**, **zr-project**, **zr-superadmin**, **zr-squadra**.
2. **La pagina minima** è una vista Blade del pacchetto (`zr-core::errori.pagina`), autonoma:
   - **il CSS in linea**, in un solo `<style>`: `resources/errori/pagina.css`, **generato dai token** (`npm run errori`, nella
     CI con `--controlla` come `npm run token`): sfondo, testo, testo secondario, il pulsante primario col suo anello del
     fuoco, gli spazi e i raggi, in chiaro e in scuro da `prefers-color-scheme`. Al più 8 KB (oggi stimati sotto i 2): lo
     conta un caso di vitest. Niente `@font-face`: la pagina usa i caratteri di sistema dopo il nome del font dei token, così
     non chiede file;
   - **il segno di Zeiras in linea**: `zeiras-mark.svg` e `zeiras-mark-dark.svg` del design system (343 B l'uno, copie
     derivate già nel pacchetto), uno per tema, col nome «Zeiras» per il lettore di schermo. Il logo intero (10,8 KB l'uno)
     no: per una pagina d'errore basta il segno;
   - niente script, niente attributi `style`, nessuna immagine esterna; la lingua quella della sessione se c'è
     (`Cornice::subito()`, che non chiama il backoffice), se no `Accept-Language`, se no l'italiano; `<html lang>` di
     conseguenza.
3. **La CSP della pagina minima.** La CSP di tutti ha `style-src 'self'` e blocca lo `<style>` in linea. Sulla **sola
   risposta della pagina minima** `style-src` riceve in più l'hash `'sha256-…'` di quel CSS (calcolato dal file, non scritto
   a mano). Come `perLaPagina` della v5.36.0: il renderer lo segna sulla richiesta del container, e
   `IntestazioniSicurezza` lo aggiunge quando compone la CSP di quella risposta. Vale anche per il 503 della manutenzione
   (`artisan down`): `IntestazioniSicurezza` sta prima dei middleware globali e la risposta passa da lei. Nessun
   `'unsafe-inline'`, nessuna altra direttiva cambia, nessun'altra risposta riceve l'hash. **Tocca le intestazioni: revisione
   di sicurezza prima del tag**, come dice il CLAUDE.md; è un allargamento solo per quella risposta, dentro una versione
   minore con l'annuncio.
4. **La pagina con la cornice** la disegna il modulo, perché la pagina di Inertia la risolve lui. Il pacchetto dà:
   - in JS, un ingresso suo `resources/js/errori` con `PaginaDErrore({ stato, testi })` (l'`EmptyState` col pulsante), fuori
     dai due ingressi della cornice: **zero byte nell'ingresso** (tetto 21.186 invariato), un tetto suo (la misura + 20);
   - in PHP, `PagineDErrore::conLaCornice(callable $disegna)`: il modulo la chiama una volta nel `boot()` del suo provider,
     con una closure che fa `Inertia::render('ZrErrore', $props)` col suo layout; `$props` (stato, testi nella lingua della
     persona, indirizzo del pulsante) li prepara il pacchetto. Il pacchetto la usa solo **con la sessione**; senza, o se la
     closure lancia, la pagina minima.
5. **La rotta di ripiego** (`Route::any` col segnaposto `.*` e `->fallback()`, gruppo `web`, che fa solo `abort(404)`):
   serve perché un indirizzo che non corrisponde a nessuna rotta fallisce prima della sessione, e senza ripiego la cornice
   non saprebbe chi è la persona. Tutti i verbi, come quelle di zr-crm e zr-bookings: un ripiego dei soli GET farebbe di un
   POST un 405. Le due condizioni di zr-pm:
   - **il pacchetto non la registra se il modulo ne ha già una**: la aggiunge al primo evento `Routing` (prima della
     ricerca della rotta, quando le rotte del modulo sono tutte caricate, anche dalla cache), e solo se fra le rotte nessuna
     è di ripiego (`isFallback`). Si spegne anche da `config('zr-core.errori.ripiego') = false`;
   - **i moduli che oggi hanno un ripiego loro** (lettura di `routes/web.php`, 05/12): **zr-home** (`Route::any`, verso
     `PagineErrore::ripiego`), **zr-crm** (`Route::any`, `abort(404)`), **zr-bookings** (`Route::match` di sei verbi,
     `abort(404)`), **zr-superadmin** (`Route::fallback` dentro la guardia dello staff, più `Route::match` delle scritture
     senza guardia). Per loro il pacchetto non aggiunge niente. Non ne hanno zr-board, zr-cashflow, zr-project, zr-squadra.
6. **Il passo del modulo** (guida d'adozione `MODULO-NUOVO.md` e README, «Le pagine d'errore»): tre righe —
   `PaginaDErrore` nel `resolve` di Inertia sotto il nome `ZrErrore`, la chiamata a `conLaCornice`, e niente altro da
   pubblicare. Chi non lo fa ha comunque la pagina minima al posto di quella di Laravel.

## Versione

**Minore**, v5.38.0 l'11/12, dopo la v5.37.0 del 10/12: aggiunge e non toglie. Chi ha le sue pagine d'errore o il suo
ripiego li tiene. L'annuncio ai moduli dice il passo del punto 6 e, a chi ha pagine sue, quali stati ora prende il pacchetto.

## Le prove (gli AC della voce)

- Pest: un caso per stato (stato HTTP, titolo e pulsante nella lingua), con e senza sessione; la vista del modulo e la sua
  `render` che vincono; JSON che resta JSON; il 500 con `debug` acceso che resta di Laravel; la pagina minima senza chiamate
  al backoffice (`Http::assertNothingSent`) e senza `<script>`, attributi `style`, `src`/`href` di file; l'hash di
  `style-src` uguale allo sha256 del contenuto dello `<style>` della pagina, e assente da ogni altra risposta (pagina
  normale, JSON, 404 disegnato dal modulo); il 503 di `artisan down` con la pagina minima e l'hash; il ripiego registrato
  senza un ripiego del modulo, non registrato con uno (`Route::fallback` e `Route::any(...)->fallback()`), spento dalla
  config, e un POST verso un indirizzo che non c'è che dà 404 e non 405.
- vitest: `PaginaDErrore` per i sei stati nelle tre lingue; ogni lingua ha tutti i testi; `pagina.css` sotto gli 8 KB e
  uguale a ciò che `npm run errori` genera dai token.
- Chromium (`uat-cornice --errori`, righe ER): `layout.html?pagina=errore` con la cornice e la pagina minima servita da `servi-demo` con
  la CSP di tutti più l'hash, in chiaro e in scuro, a 390 e 1280 px, nelle tre lingue: nessuna violazione CSP in console,
  axe senza violazioni, testi e pulsante a 4,5:1, il fuoco del pulsante visibile.

## Dal 31/12: le pagine comuni (v5.201.0)

La spec di zr-pm del 31/12 (`docs/team-ux/consegne/2026-12-31/pagine-errore-comuni.md` nel repo di zr-pm, testi della
versione 3) cambia quattro cose del pacchetto, senza pagine nuove. **Minore**: aggiunge e non toglie.

1. **I testi** E.1-E.10 nelle tre lingue (`resources/lingue/errori/`): la frase del 404, che non dice se la cosa esiste ma
   è riservata; «Il tuo ruolo non lo permette» al posto di «Non puoi farlo», che non c'è più in nessuna lingua.
2. **Il 403 di pagina**: con la cornice e un workspace aperto il pulsante è «Vedi a chi chiedere», verso Persone del
   workspace in zr-home (`Cornice::aChiChiedere()`); per l'ospite, senza workspace e nella pagina minima resta «Torna alla
   Dashboard».
3. **Il 429** coi minuti del `Retry-After` (secondi o data HTTP), arrotondati per eccesso, al singolare e al plurale; senza,
   «Aspetta qualche minuto». Niente conto alla rovescia, «Riprova» sempre attivo.
4. **Il 500 e il 503 dopo un invio** (un verbo che non è GET o HEAD): «Non sappiamo se l'operazione è riuscita» e «Torna
   alla pagina di prima», la pagina di partenza della stessa origine riletta dal server, se no la Dashboard. Nessuna pagina
   rimanda i dati da sola.
5. **Il 403 su un'azione** non cambia pagina: `PagineDErrore::rifiuto($richiesta)` dà i testi e l'indirizzo, e
   `AvvisoDiRifiuto` (ingresso `resources/js/errori`, tetto 4.121 B con gzip) li mostra vicino al pulsante premuto, con
   l'`Alert` del design system in `danger` e il collegamento che apre un'altra scheda.

Il criterio 9 (il «Controlla» quando il ritorno non mostra com'è finita) e la prova per modulo (13) sono dei moduli. La frase per il
lettore di schermo del collegamento, dalla voce del lotto 0700 (E.8, Decisione di zr-pm-ac del 31/12), è quella del `newTab` del
design system: «(si apre in una nuova scheda)», «(opens in a new tab)», «(se abre en una pestaña nueva)».
