# Le pagine d'errore di Zeiras nel pacchetto (voce #4716, v5.38.0)

Data: 05/12/2026 · da: zr-core · per: zr-pm (le domande in fondo) · origine: zr-pm-70 04/12, il 404 nudo di Laravel su
project.zeiras.com.

## Cosa cambia per chi apre un indirizzo sbagliato

Oggi un modulo senza pagine sue risponde a un indirizzo che non esiste con «404 | Not Found» di Laravel, su bianco, in
inglese. Dalla v5.38.0 risponde con una pagina di Zeiras: dice cosa è successo e cosa fare, nella lingua della persona, coi
componenti del design system. Due forme:

- **con la sessione** la pagina sta **dentro la cornice** (la barra, il menu dei moduli, il profilo): la persona resta nel
  prodotto e ne esce da sé;
- **senza la sessione** (o col modulo in manutenzione, o col backoffice che non risponde) è una **pagina minima**: il logo,
  il titolo, una frase, un pulsante. Non chiama il backoffice e non ha JavaScript.

| Stato | Quando | Cosa dice (it) | Pulsante |
|---|---|---|---|
| 404 | l'indirizzo non esiste, o la cosa è stata eliminata | Questa pagina non c'è. L'indirizzo è sbagliato, oppure ciò che cercavi è stato eliminato. | Torna a {modulo} |
| 403 | la persona non ha il permesso | Non hai accesso a questa pagina. Chiedi a chi gestisce il workspace di dartelo. | Torna a {modulo} |
| 419 | la pagina è rimasta aperta troppo | La pagina è scaduta. Ricaricala e riprova: quello che avevi scritto potrebbe non essere stato salvato. | Ricarica |
| 429 | troppe richieste in poco tempo | Troppe richieste in poco tempo. Aspetta un minuto e riprova. | Riprova |
| 500 | un guasto nostro | Qualcosa non ha funzionato da parte nostra. Riprova fra poco; se si ripete, scrivici. | Riprova |
| 503 | manutenzione, o il backoffice non risponde | Stiamo facendo manutenzione. Torna fra qualche minuto. | Riprova |

I testi definitivi stanno in `resources/lingue/errori/{it,es,en}.json` (la CI controlla che ogni lingua li abbia tutti). Il
titolo è l'`EmptyState` del design system con `headingLevel={1}` (richiesta 236: l'EmptyState che è tutta la pagina, «una
pagina d'errore»), icona `search` (404), `lock` (403), `clock` (419, 429), `alert` (500, 503).

## Come lo fa il pacchetto

1. **Il provider registra un `renderable`** sull'`ExceptionHandler` (`callAfterResolving`): non `respondUsing`, che ha un
   posto solo e lo toglierebbe al modulo. Prende solo:
   - le richieste che non vogliono JSON (`expectsJson()` falso: le API restano come sono);
   - gli stati 404, 403, 419, 429, 503 (eccezioni HTTP, dopo che Laravel ha tradotto `ModelNotFound`, `Authorization`,
     `TokenMismatch`), e il 500 di un'eccezione qualsiasi **solo con `app.debug` spento**: in sviluppo resta la pagina di
     Laravel col guasto;
   - mai `ValidationException`, `AuthenticationException`, `HttpResponseException` (Laravel li risolve da sé);
   - mai uno stato per cui il modulo ha la sua vista (`resources/views/errors/<stato>.blade.php` in una delle `view.paths`):
     **chi ha già le sue pagine non vede cambiare niente**.
2. **La pagina minima** è una vista Blade del pacchetto (`zr-core::errori.pagina`): HTML senza script e senza `style`, con
   le classi del design system (`zr-empty`, `zr-btn`) e il logo come `<img>`. Il CSS è quello del design system che il
   pacchetto ha già (`resources/css/zeiras.css`, coi font), **pubblicato** in `public/vendor/zr-core/` col tag
   `laravel-assets`, come la favicon: lo serve il server web anche col modulo rotto o in manutenzione. CSP di tutti invariata
   (`style-src 'self'`, `font-src 'self'`, `img-src 'self'`). La lingua: quella della sessione se c'è (`Cornice::subito()`,
   che non chiama il backoffice), se no `Accept-Language`, se no l'italiano.
3. **La pagina con la cornice** la disegna il modulo, perché la pagina di Inertia la risolve lui. Il pacchetto dà:
   - in JS, un ingresso suo `resources/js/errori` con `PaginaDErrore({ stato, testi })` (l'`EmptyState` col pulsante), fuori
     dai due ingressi della cornice: **zero byte nell'ingresso** (tetto 21.186 invariato), un tetto suo;
   - in PHP, `PagineDErrore::conLaCornice(callable $disegna)`: il modulo la chiama una volta nel `boot()` del suo provider,
     con una closure che fa `Inertia::render('ZrErrore', $props)` col suo layout; `$props` (stato, testi nella lingua della
     persona, indirizzo del pulsante) li prepara il pacchetto. Il pacchetto la usa solo **con la sessione**; senza, o se la
     closure fallisce, la pagina minima.
   - una **rotta di ripiego** (`Route::fallback`, gruppo `web`), perché un 404 su un indirizzo che non corrisponde a nessuna
     rotta passa prima della sessione e la cornice non saprebbe chi è la persona. Si spegne con
     `config('zr-core.errori.ripiego') = false` per il modulo che ha già il suo `fallback`.
4. **Il passo del modulo** (README, «Le pagine d'errore»): tre righe — `PaginaDErrore` nel `resolve` di Inertia sotto il
   nome `ZrErrore`, la chiamata a `conLaCornice`, `vendor:publish --tag=laravel-assets` (che il suo `composer update` fa
   già). Chi non lo fa ha comunque la pagina minima al posto di quella di Laravel.

## Versione

**Minore**, v5.38.0: aggiunge e non toglie. Chi ha le sue viste d'errore le tiene; chi ha un `Route::fallback` suo lo tiene
(il suo vince sul nostro, e la config lo spegne). L'annuncio ai moduli dice il passo del punto 4.

## Le prove (gli AC della voce)

- Pest: un caso per stato (stato HTTP e testo), con e senza sessione, con la vista del modulo che vince, con JSON che resta
  JSON, il 500 con `debug` acceso che resta di Laravel, la pagina minima senza chiamate al backoffice (`Http::assertNothingSent`).
- vitest: `PaginaDErrore` per i sei stati nelle tre lingue; ogni lingua ha tutti i testi.
- Chromium (`uat-cornice --errori`, righe ER): la pagina di prova `errore.html` con la cornice e la pagina minima servita da
  `servi-demo` con la CSP di tutti, a 390 e 1280 px: nessuna violazione CSP in console, axe senza violazioni, testi a 4,5:1.

## Domande a zr-pm (sì/no)

1. La pagina **con la cornice** chiede al modulo il passo del punto 4 (tre righe, una volta): sì? (Senza, solo la pagina
   minima per tutti.)
2. La pagina minima usa il CSS del design system **pubblicato** in `public/vendor/zr-core/` (~123 KB, scaricato solo da chi
   vede un errore): sì?
3. La **rotta di ripiego** del pacchetto, spegnibile da config: sì?
4. Esce come **v5.38.0 l'11/12** (minore), dopo la v5.37.0 del 10/12: sì?
