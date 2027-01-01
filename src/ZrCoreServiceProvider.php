<?php

namespace Zeiras\Core;

use Illuminate\Contracts\Debug\ExceptionHandler;
use Illuminate\Contracts\Http\Kernel as HttpKernel;
use Illuminate\Foundation\Exceptions\Handler;
use Illuminate\Foundation\Http\Kernel;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Foundation\Http\Middleware\PreventRequestsDuringMaintenance;
use Illuminate\Http\Client\Events\ConnectionFailed;
use Illuminate\Http\Client\Events\ResponseReceived;
use Illuminate\Http\Request;
use Illuminate\Routing\Events\Routing;
use Illuminate\Routing\Router;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\MethodNotAllowedHttpException;
use Throwable;
use Zeiras\Auth\Http\Middleware\ConGettone;
use Zeiras\Auth\Http\Middleware\SoloDallaPersona;
use Zeiras\Core\Errori\PaginaMinima;
use Zeiras\Core\Errori\PagineDErrore;
use Zeiras\Core\Http\DopoSenzaErrori;
use Zeiras\Core\Http\FlashDelModulo;
use Zeiras\Core\Http\RedirectDopoScrittura;
use Zeiras\Core\Http\SessioneSoloSeCEra;

/**
 * Il punto d'ingresso di zr-core nell'app che lo installa: Laravel lo trova da solo (extra.laravel.providers nel
 * composer.json). Registra le rotte che la cornice chiama dal browser (routes/cornice.php), nel gruppo `web` del frontend, la
 * favicon di Zeiras — la vista `zr-core::favicon` e i tre file statici che `vendor:publish` mette in public/ — e i valori di
 * partenza della configurazione (config/zr-core.php), e il resolver di Vite che scrive i file della build col solo percorso.
 * Il middleware delle intestazioni di sicurezza non lo registra: il suo posto, primo dei globali, lo decide il frontend nel suo
 * bootstrap/app.php. Registra invece, primo del gruppo `web`, quello che porta a 303 il redirect dopo una scrittura.
 */
class ZrCoreServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // I valori di partenza: una chiave scritta nel config/zr-core.php del frontend vince.
        $this->mergeConfigFrom(__DIR__.'/../config/zr-core.php', 'zr-core');
    }

    public function boot(): void
    {
        $this->loadRoutesFrom(__DIR__.'/../routes/cornice.php');
        // Il foglio della pagina d'errore minima risponde anche in manutenzione: il 503 di artisan down lo chiede (voce #5071).
        // Anche la web app (voce #5646): in manutenzione il service worker si installa lo stesso, con la pagina «senza rete».
        PreventRequestsDuringMaintenance::except([ltrim(PaginaMinima::FOGLIO, '/'), 'sw.js', 'manifest.webmanifest', 'zr-core/senza-rete']);
        $this->loadViewsFrom(__DIR__.'/../resources/views', 'zr-core');

        // Il flash del modulo (voce #5062): FlashDelModulo subito dopo StartSession, prima della guardia di zr-auth, così anche una
        // rotta della cornice a cui la guardia risponde lascia il flash com'era. Solo sulle rotte che lo nominano (routes/cornice.php).
        $this->callAfterResolving(HttpKernel::class, function (HttpKernel $kernel): void {
            if ($kernel instanceof Kernel) {
                $kernel->addToMiddlewarePriorityAfter(StartSession::class, FlashDelModulo::class);
                // Il 303 dopo ogni scrittura (voce #5112): primo del gruppo `web`. Se zr-auth parte prima (l'ordine alfabetico dei
                // pacchetti) sta fuori anche dalla sua SessioneChiusa, se no subito dentro: è indifferente, SessioneChiusa non rimanda.
                // Due volte non entra: prependMiddlewareToGroup guarda se c'è già.
                if (array_key_exists('web', $kernel->getMiddlewareGroups())) {
                    $kernel->prependMiddlewareToGroup('web', RedirectDopoScrittura::class);
                    // La parziale di `dopo` senza `errors` e senza consumare i flash (voce #5606): in coda al gruppo, quindi dentro
                    // StartSession, che salva la sessione dopo che la risposta gli è tornata. Due volte non entra nemmeno lui.
                    $kernel->appendMiddlewareToGroup('web', DopoSenzaErrori::class);
                }
            }
        });

        // Le pagine d'errore di Zeiras (voce 4716): un renderable, non respondUsing, che ha un posto solo e lo toglierebbe al
        // modulo. Le render del modulo, registrate prima, rispondono prima.
        $this->callAfterResolving(ExceptionHandler::class, function (ExceptionHandler $gestore): void {
            if ($gestore instanceof Handler) {
                $gestore->renderable(fn (Throwable $errore, Request $richiesta) => PagineDErrore::rendi($errore, $richiesta, $gestore));
            }
        });

        // La rotta di ripiego delle pagine d'errore (voce 4716): un indirizzo che non corrisponde a nessuna rotta fallisce prima della
        // sessione, e senza ripiego la pagina non saprebbe chi è la persona. Tutti i verbi (un ripiego dei soli GET farebbe di un POST
        // un 405), nel gruppo `web` per la sessione, senza la guardia di zr-auth (chi non è entrato riceve il 404, non l'ingresso, e
        // l'indirizzo che non c'è non diventa la pagina di ritorno) e senza il controllo del CSRF (un POST senza gettone è un 404,
        // non un 419): la rotta dà 404, o 405 se l'indirizzo ha una rotta per un altro verbo (ripiego()). Si aggiunge al primo evento Routing, quando le rotte del modulo sono
        // tutte caricate, anche dalla cache, e solo se nessuna è di ripiego: chi ne ha già una tiene la sua. Si spegne con
        // `zr-core.errori.ripiego` = false.
        $ripiegoGuardato = false;
        Event::listen(Routing::class, function () use (&$ripiegoGuardato): void {
            if ($ripiegoGuardato) {
                return;
            }
            $ripiegoGuardato = true;
            // Una configurazione che non si legge non ferma la pagina: senza ripiego, come prima della v5.38.0.
            if (! rescue(fn () => config('zr-core.errori.ripiego', true), false, false)) {
                return;
            }
            foreach (Route::getRoutes()->getRoutes() as $rotta) {
                if ($rotta->isFallback) {
                    return;
                }
            }
            // Il gruppo `web` del modulo, con la sessione che riparte solo se la richiesta ne porta una (voce #4970): un 404 di chi
            // non ha il cookie non apre una sessione nello store.
            $gruppo = array_map(
                fn (mixed $voce) => is_string($voce) && is_a(explode(':', $voce, 2)[0], StartSession::class, true) ? SessioneSoloSeCEra::class : $voce,
                app('router')->resolveMiddleware(['web']),
            );
            Route::middleware($gruppo)
                ->withoutMiddleware([ConGettone::class, SoloDallaPersona::class, PreventRequestForgery::class])
                ->any('{zrCoreRipiego}', fn (Request $richiesta) => self::ripiego($richiesta))
                ->where('zrCoreRipiego', '.*')
                ->fallback()
                ->name('zr-core.ripiego');
        });

        // La cache dei dati della cornice (voce #4715) si toglie a ogni modifica mandata al backoffice — una richiesta che non è GET
        // o HEAD, anche se la risposta non arriva (ConnectionFailed: il backoffice può averla applicata) — e a ogni 401 o 403 che
        // il backoffice dà: la pagina dopo rilegge. Una richiesta a un altro indirizzo non la tocca.
        Event::listen(ResponseReceived::class, function (ResponseReceived $evento): void {
            if (self::alBackoffice($evento->request->url()) && (! in_array($evento->request->method(), ['GET', 'HEAD'], true) || in_array($evento->response->status(), [401, 403], true))) {
                Cornice::dimentica();
            }
        });
        Event::listen(ConnectionFailed::class, function (ConnectionFailed $evento): void {
            if (self::alBackoffice($evento->request->url()) && ! in_array($evento->request->method(), ['GET', 'HEAD'], true)) {
                Cornice::dimentica();
            }
        });

        // Gli indirizzi dei file della build: senza `ASSET_URL` Laravel li scrive con la radice della richiesta (l'header
        // `Host`, o `X-Forwarded-Host` se il frontend si fida dei proxy), e chi manda un host suo lo ritrova nel documento.
        // Qui `@vite` scrive il solo percorso; con `ASSET_URL` l'indirizzo resta intero, perché non viene dalla richiesta. Un
        // resolver che il frontend registra nel `boot()` del suo provider parte dopo, e vince; nel `register()` no: questo lo
        // sovrascrive. E guarda `ASSET_URL` com'è nella configurazione: un'origine data a tempo d'esecuzione non la vede.
        Vite::createAssetPathsUsing(fn (string $path, ?bool $secure = null): string => filled(config('app.asset_url')) ? asset($path, $secure) : '/'.ltrim($path, '/'));

        // La favicon: file statici, nessuna rotta (/favicon.ico lo serve il server web). Due tag: quello di zr-core, e
        // `laravel-assets`, che un frontend Laravel pubblica già a ogni `composer update` (il suo post-update-cmd): senza il
        // secondo, a chi aggiorna zr-core i file non arriverebbero. favicon.svg è la copia del design system, col nome che il
        // browser chiede; gli altri due li genera `npm run favicon` da quella.
        $this->publishes([
            __DIR__.'/../resources/zeiras/logos/zeiras-favicon.svg' => public_path('favicon.svg'),
            __DIR__.'/../resources/favicon/favicon.ico' => public_path('favicon.ico'),
            __DIR__.'/../resources/favicon/apple-touch-icon.png' => public_path('apple-touch-icon.png'),
            // Le icone del manifest della web app (voce 5646), anche loro da `npm run favicon`.
            __DIR__.'/../resources/favicon/icona-192.png' => public_path('icona-192.png'),
            __DIR__.'/../resources/favicon/icona-512.png' => public_path('icona-512.png'),
        ], ['zr-core-favicon', 'laravel-assets']);

        // La configurazione ha un tag suo, e non `laravel-assets`: lì un `--force` a ogni aggiornamento riscriverebbe le
        // sorgenti che il modulo ha aggiunto alla CSP.
        $this->publishes([__DIR__.'/../config/zr-core.php' => config_path('zr-core.php')], 'zr-core-config');
    }

    /**
     * Il ripiego delle pagine d'errore: 404, ma un indirizzo che ha una rotta per un altro verbo dà 405 con Allow, e OPTIONS la
     * risposta vuota con Allow, come li darebbe Laravel senza ripiego (voce 4716, R4).
     */
    private static function ripiego(Request $richiesta): Response
    {
        $verbi = [];
        foreach (Route::getRoutes()->getRoutes() as $rotta) {
            if (! $rotta->isFallback && $rotta->matches($richiesta, false)) {
                $verbi = [...$verbi, ...$rotta->methods()];
            }
        }
        // Nell'ordine di Laravel.
        $verbi = array_values(array_intersect(Router::$verbs, $verbi));
        if ($verbi === []) {
            abort(404);
        }
        if ($richiesta->isMethod('OPTIONS')) {
            return new Response('', 200, ['Allow' => implode(',', $verbi)]);
        }

        throw new MethodNotAllowedHttpException($verbi, sprintf('The %s method is not supported for route %s. Supported methods: %s.', $richiesta->method(), $richiesta->path(), implode(', ', $verbi)));
    }

    /**
     * Se l'indirizzo è del backoffice (`zr-auth.api`): schema, host e porta confrontati dopo `parse_url`, host senza maiuscole e
     * porta 443 come quella di https, poi il percorso come inizio.
     */
    private static function alBackoffice(string $indirizzo): bool
    {
        $forma = function (string $url): ?array {
            $parti = parse_url($url);
            if (! is_array($parti) || ! isset($parti['scheme'], $parti['host'])) {
                return null;
            }
            $schema = strtolower($parti['scheme']);

            return [$schema, strtolower($parti['host']), $parti['port'] ?? ($schema === 'https' ? 443 : 80), rtrim($parti['path'] ?? '', '/').'/'];
        };
        $api = $forma((string) config('zr-auth.api'));
        $questo = $forma($indirizzo);

        return $api !== null && $questo !== null && array_slice($api, 0, 3) === array_slice($questo, 0, 3) && str_starts_with($questo[3], $api[3]);
    }
}
