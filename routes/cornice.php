<?php

use Illuminate\Support\Facades\Route;
use Zeiras\Auth\Http\Middleware\SoloDallaPersona;
use Zeiras\Auth\Sessione;
use Zeiras\Core\Errori\FoglioDellaPaginaMinima;
use Zeiras\Core\Errori\PaginaMinima;
use Zeiras\Core\Http\AssistentiDellaCornice;
use Zeiras\Core\Http\ConWorkspace;
use Zeiras\Core\Http\FlashDelModulo;
use Zeiras\Core\Http\FotoDellaCornice;
use Zeiras\Core\Http\NotificheDellaCornice;
use Zeiras\Core\Http\RicercaDellaCornice;
use Zeiras\Core\Http\StessaPersona;
use Zeiras\Core\Http\WebAppDelModulo;

// Le rotte di zr-core per il browser, sull'origine del frontend: nel gruppo `web`, con la sessione, la guardia di zr-auth e
// il CSRF, e nel workspace della sessione (ConWorkspace). La cornice chiama l'elenco delle notifiche, le letture e la
// ricerca e, dalla v1.12.0, di nuovo la lettura di una notifica sola (col clic che apre la sua risorsa). La parte
// server le gira al backoffice col gettone del workspace, che resta nella sessione. Un valore che dall'indirizzo finisce nel
// percorso chiamato sul backoffice ha il suo vincolo qui: fuori dai caratteri ammessi la rotta non c'è (404).
// La ricerca è una POST dalla v1.8.0: la parola cercata sta nel corpo, mai nell'indirizzo della richiesta del browser, e una
// GET non ha una rotta. Dalla v1.15.0 sta nel corpo anche dal server del modulo al backoffice (ricerca.crea, una POST).
// Le letture tengono il blocco della sessione (`Route::block`) per tutta la loro durata, con l'attesa di zr-auth: possono
// durare una quindicina di secondi, e finendo rimetterebbero la sessione di prima a chi intanto è uscito o è entrato in un
// altro workspace. Il blocco dura tenutaDelBlocco() secondi da quando è preso: una richiesta che i middleware del frontend
// tengono più a lungo prima della rotta ci arriva a blocco scaduto. Solo loro, e mai il gruppo: col blocco sulle GET due
// richieste della stessa persona si metterebbero in fila.
// Dalla v2.6.0 ogni rotta del gruppo confronta la persona che la richiesta dice con quella della sessione, prima di ogni
// controllo suo (StessaPersona): una rotta nuova sta qui dentro, e la regola ce l'ha (tranne la foto, sotto). Dalla v2.12.0 la regola viene prima
// anche di ConWorkspace: senza workspace una scheda di un'altra persona riceve il 409, e il 403 non dice chi è nella sessione.
// Dalla v2.19.0 il gruppo esce da SoloDallaPersona di zr-auth (dalla 0.12.41, acceso da `zr-auth.persona.controllo`), che
// vuole l'impronta della persona in `X-Zr-Persona`: la cornice dice la persona in `Persona` (dalla v2.20.0 anche l'impronta in
// `X-Zr-Persona`, e dalla v2.21.0 senza l'impronta è un 409), e il confronto lo fa StessaPersona, che resta. Esce solo questo gruppo: le scritture del frontend nel gruppo `web` restano sotto SoloDallaPersona.
// Dalla v5.87.1 (voce #5062) ogni rotta della cornice, foto compresa, lascia com'è il flash del modulo (FlashDelModulo): il
// browser le chiede da solo, e una che cade fra il POST rifiutato e il GET del redirect non fa perdere l'errore di validazione.
Route::middleware(['web', FlashDelModulo::class, StessaPersona::class, ConWorkspace::class])->withoutMiddleware(SoloDallaPersona::class)->prefix('cornice')->group(function (): void {
    Route::get('notifiche', [NotificheDellaCornice::class, 'elenco']);
    Route::post('notifiche/letture', [NotificheDellaCornice::class, 'letture'])
        ->block(NotificheDellaCornice::tenutaDelBlocco(), Sessione::BLOCCO_ATTESA);
    Route::patch('notifiche/{notifica}/lettura', [NotificheDellaCornice::class, 'lettura'])->where('notifica', NotificheDellaCornice::ID);
    Route::post('ricerca', [RicercaDellaCornice::class, 'cerca']);
    // Dalla v5.57.0 (#4797) gli assistenti del workspace, per la sezione «Assistenti» della barra: solo codice e stato.
    Route::get('assistenti', [AssistentiDellaCornice::class, 'elenco']);
});

// Dalla v4.23.0 (#3398) le notifiche da cliente, per la cornice di chi è solo cliente (`CorniceDelCliente`): le stesse tre rotte
// sotto `cornice/cliente/`, con StessaPersona e la guardia di zr-auth come le altre, ma fuori da ConWorkspace. La parte server le
// gira al backoffice col gettone dell'accesso, anche senza un workspace nella sessione, e quello di un workspace non lo usa mai.
Route::middleware(['web', FlashDelModulo::class, StessaPersona::class])->withoutMiddleware(SoloDallaPersona::class)->prefix('cornice/cliente')->group(function (): void {
    Route::get('notifiche', [NotificheDellaCornice::class, 'elencoDelCliente']);
    Route::post('notifiche/letture', [NotificheDellaCornice::class, 'lettureDelCliente'])
        ->block(NotificheDellaCornice::tenutaDelBlocco(), Sessione::BLOCCO_ATTESA);
    Route::patch('notifiche/{notifica}/lettura', [NotificheDellaCornice::class, 'letturaDelCliente'])->where('notifica', NotificheDellaCornice::ID);
});

// Dalla v4.1.0 la foto della persona: la chiede un `<img>`, che non manda le intestazioni della persona della pagina, e per
// questo sta fuori da StessaPersona. Risponde solo alla persona della sessione, con la sua foto, letta col gettone della
// persona: anche senza un workspace, e fuori da ConWorkspace (FotoDellaCornice). La guardia di zr-auth resta; da
// SoloDallaPersona esce come le altre, e una GET non la vedrebbe comunque.
Route::middleware(['web', FlashDelModulo::class])->withoutMiddleware(SoloDallaPersona::class)->prefix('cornice')->get('foto', [FotoDellaCornice::class, 'mostra']);

// Il foglio di stile della pagina d'errore minima (voce #5071, dalla v5.88.0): fuori dal gruppo web, senza sessione né cookie, e
// fuori dalla manutenzione (ZrCoreServiceProvider), perché anche il 503 di artisan down lo chiede.
Route::get(ltrim(PaginaMinima::FOGLIO, '/'), FoglioDellaPaginaMinima::class)->name('zr-core.errori.foglio');

// La web app del modulo (voce #5646, dalla v5.180.0): il manifest, il service worker comune e la pagina «senza rete» che il service
// worker tiene in cache. Fuori dal gruppo web, senza sessione né cookie: non portano niente della persona né del workspace.
Route::get('manifest.webmanifest', [WebAppDelModulo::class, 'manifest'])->name('zr-core.web-app.manifest');
Route::get('sw.js', [WebAppDelModulo::class, 'serviceWorker'])->name('zr-core.web-app.service-worker');
Route::get('zr-core/senza-rete', [WebAppDelModulo::class, 'senzaRete'])->name('zr-core.web-app.senza-rete');
