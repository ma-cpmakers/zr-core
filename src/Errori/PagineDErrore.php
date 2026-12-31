<?php

namespace Zeiras\Core\Errori;

use Closure;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Contracts\Support\Responsable;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Exceptions\Handler;
use Illuminate\Http\Client\HttpClientException;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Support\ViewErrorBag;
use Illuminate\Validation\ValidationException;
use ReflectionMethod;
use RuntimeException;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;
use Zeiras\Auth\Errori\BackofficeNonRisponde;
use Zeiras\Auth\Errori\ErroreApi;
use Zeiras\Auth\Errori\GettoneRifiutato;
use Zeiras\Auth\Http\Middleware\SoloDallaPersona;
use Zeiras\Auth\Sessione;
use Zeiras\Core\Cornice;
use Zeiras\Core\Http\GuastoDelBackoffice;

/**
 * Le pagine d'errore di Zeiras (voce #4716, dalla `v5.38.0`): il provider registra `rendi` fra i `renderable` del gestore delle
 * eccezioni. Risponde con la pagina minima solo a una richiesta che non vuole JSON, per gli stati di PaginaMinima::STATI — il 500
 * solo con `app.debug` spento —, e mai per uno stato di cui il modulo ha la sua vista (`errors/<stato>`, `errors/4xx`, `errors/5xx`, in una delle
 * `view.paths`). Le `render` del modulo, registrate prima, rispondono prima; un `respond` passa dopo e vince. Le eccezioni che
 * Laravel risolve da sé (validazione, autenticazione, una risposta già pronta) restano sue. Con la sessione, e se il modulo
 * l'ha chiesto con conLaCornice, la pagina la disegna il modulo dentro la sua cornice; senza, o se il disegno non riesce, è la
 * pagina minima.
 */
final class PagineDErrore
{
    /** La chiave del container con cui il modulo dà la sua closure (conLaCornice): un'app nuova, nei test, non ce l'ha. */
    private const DISEGNA = 'zr-core.errori.disegna';

    /** La chiave del container col middleware che il modulo fa passare prima del disegno (il secondo argomento di conLaCornice). */
    private const PRIMA = 'zr-core.errori.prima';

    /**
     * Il modulo disegna le pagine d'errore dentro la sua cornice: la chiama una volta nel `boot()` del suo provider, con una
     * closure che riceve le props della pagina (`stato`, `testi` con `titolo`, `testo` e `azione` nella lingua della persona,
     * `indirizzo` del pulsante) e la richiesta, e rende una risposta, di solito la `render` di Inertia della pagina `ZrErrore` con
     * quelle props. Il pacchetto la usa solo con la sessione, e rimette lo stato dell'errore sulla risposta. Il secondo argomento
     * è il middleware che prepara la pagina (per Inertia `HandleInertiaRequests::class`, coi suoi `share`, `version` e
     * `rootView`): il disegno passa da lui, perché un 419 o un 403 dell'origine nascono prima che lui giri.
     *
     * @param  callable(array{stato: int, testi: array{titolo: string, testo: string, azione: string}, indirizzo: string}, Request): mixed  $disegna
     * @param  class-string|null  $prima
     */
    public static function conLaCornice(callable $disegna, ?string $prima = null): void
    {
        app()->instance(self::DISEGNA, Closure::fromCallable($disegna));
        app()->instance(self::PRIMA, $prima);
    }

    /**
     * L'avviso di un'azione rifiutata per il ruolo (pagine d'errore comuni, zr-pm 31/12, criterio 5): la persona resta sulla
     * pagina, ciò che ha scritto resta nei campi, e il modulo mostra `AvvisoDiRifiuto` (`resources/js/errori`) vicino al pulsante
     * premuto, con questi dati. I testi sono nella lingua della persona, come quelli delle pagine; `indirizzo` è Persone del
     * workspace aperto, da aprire in un'altra scheda, e null senza sessione, senza workspace o per l'ospite, che Persone non la
     * apre: allora l'avviso non ha il collegamento. Vale solo per un rifiuto che dipende dal ruolo: per un altro motivo il modulo
     * dice quel motivo, e un avviso suo che dice già cosa non è stato salvato resta il solo. Non chiama il backoffice.
     *
     * @return array{titolo: string, testo: string, collegamento: string, nuovaScheda: string, indirizzo: string|null}
     */
    public static function rifiuto(Request $richiesta): array
    {
        try {
            $indirizzo = Sessione::utente() !== null ? Cornice::aChiChiedere() : null;
        } catch (Throwable) {
            $indirizzo = null;
        }

        return [
            'titolo' => PaginaMinima::testo($richiesta, 'refused.title'),
            'testo' => PaginaMinima::testo($richiesta, 'refused.text'),
            'collegamento' => PaginaMinima::testo($richiesta, 'whoToAsk'),
            'nuovaScheda' => PaginaMinima::testo($richiesta, 'newTab'),
            'indirizzo' => $indirizzo,
        ];
    }

    /**
     * La risposta della pagina d'errore, o null quando la risposta resta a Laravel o al modulo. Non lancia. `$gestore` è il gestore
     * delle eccezioni: con lui vale anche lo `shouldRenderJsonWhen` del modulo.
     */
    public static function rendi(Throwable $errore, Request $richiesta, ?Handler $gestore = null): ?Response
    {
        try {
            if (self::vuoleJson($errore, $richiesta, $gestore)
                || $errore instanceof ValidationException
                || $errore instanceof AuthenticationException
                || $errore instanceof HttpResponseException
                || self::bloccoDellaSessione($errore, $richiesta)) {
                return null;
            }
            // Un errore del backoffice che arriva fin qui: non risponde o è guasto → 503, che dice di riprovare (col Retry-After
            // che dà), e senza cornice, che chiederebbe di nuovo al backoffice; un 403, un 404 o un 429 col suo stato.
            $guasto = $errore instanceof BackofficeNonRisponde || ($errore instanceof ErroreApi && GuastoDelBackoffice::guasto($errore));
            // riprovaFra di BackofficeNonRisponde c'è dalle patch più recenti di zr-auth 0.12: con quelle di prima si legge null.
            $riprovaFra = ($errore instanceof BackofficeNonRisponde || $errore instanceof ErroreApi) && property_exists($errore, 'riprovaFra') ? $errore->riprovaFra : null;
            [$stato, $intestazioni] = match (true) {
                $errore instanceof HttpExceptionInterface => [$errore->getStatusCode(), $errore->getHeaders()],
                $guasto => [503, $riprovaFra !== null ? ['Retry-After' => (string) $riprovaFra] : []],
                $errore instanceof ErroreApi && in_array($errore->stato, [403, 404, 429], true) => [$errore->stato, $riprovaFra !== null ? ['Retry-After' => (string) $riprovaFra] : []],
                default => [500, []],
            };
            if (! in_array($stato, PaginaMinima::STATI, true) || ($stato === 500 && config('app.debug'))) {
                return null;
            }
            $vista = self::delModulo($stato);
            if ($vista !== null) {
                // Senza il messaggio e senza l'errore di partenza: quello del backoffice dice il suo codice e il percorso /v1, che una vista
                // del modulo stamperebbe (R17, R19). Il registro dei guasti l'ha già avuto intero.
                $comeHttp = $errore instanceof HttpExceptionInterface ? $errore : new HttpException($stato, '', null, $intestazioni);
                if ($vista !== (string) $stato) {
                    // `errors/4xx` o `errors/5xx`: Laravel la cerca dopo la sua vista dello stato, che per questi sei ha sempre, e
                    // non la renderebbe mai. La rende il pacchetto, con ciò che Laravel le darebbe.
                    return response()->view('errors.'.$vista, ['errors' => new ViewErrorBag, 'exception' => $comeHttp], $stato, $intestazioni);
                }

                // La vista dello stato la rende Laravel; un errore che non è HTTP gliela fa rendere col suo stato.
                // Anche il 500 di un ErroreApi: Laravel gli darebbe il messaggio del backoffice (seconda lettura di R17).
                return $errore instanceof HttpExceptionInterface || ($stato === 500 && ! $errore instanceof ErroreApi) || $gestore === null ? null : $gestore->render($richiesta, $comeHttp);
            }

            $colLaCornice = $guasto ? null : self::colLaCornice($stato, $richiesta, $intestazioni);
            if ($colLaCornice === null && $richiesta->header('X-Inertia') !== null) {
                // Una visita di Inertia mostrerebbe la pagina minima nel suo riquadro: una visita intera
                // verso la stessa pagina per un GET, che riceve la pagina minima; per un invio verso l'indirizzo di «Riprova».
                $verso = $richiesta->isMethod('GET') || $richiesta->isMethod('HEAD') ? PaginaMinima::stessaPagina($richiesta) : PaginaMinima::dati($stato, $richiesta, $intestazioni)['indirizzo'];

                return new Response('', 409, ['X-Inertia-Location' => $verso]);
            }
            $risposta = $colLaCornice ?? PaginaMinima::risposta($stato, $richiesta, $intestazioni);
            // Retry-After del 429 e del 503 della manutenzione, come li darebbe Laravel.
            $risposta->headers->add($intestazioni);

            return $risposta;
        } catch (Throwable) {
            // Una pagina d'errore che non si disegna lascia la risposta a Laravel: un errore qui sarebbe un 500 senza pagina.
            return null;
        }
    }

    /** Chi vuole JSON: la richiesta lo dice, o lo dice lo `shouldRenderJsonWhen` del modulo (le rotte `api/*`). */
    private static function vuoleJson(Throwable $errore, Request $richiesta, ?Handler $gestore): bool
    {
        if ($richiesta->expectsJson()) {
            return true;
        }
        if ($gestore === null) {
            return false;
        }

        return (bool) (new ReflectionMethod($gestore, 'shouldReturnJson'))->invoke($gestore, $richiesta, $errore);
    }

    /**
     * Il timeout del blocco della sessione è di zr-auth, che ne fa un 503 col suo Retry-After: si lascia a lui qualunque sia
     * l'ordine dei provider (la sua condizione: una rotta col blocco e nessuna sessione sulla richiesta).
     */
    private static function bloccoDellaSessione(Throwable $errore, Request $richiesta): bool
    {
        return $errore instanceof LockTimeoutException && $richiesta->route() instanceof Route && (bool) $richiesta->route()->locksFor() && ! $richiesta->hasSession();
    }

    /**
     * La pagina disegnata dal modulo nella sua cornice, nello stato dell'errore; null senza closure, senza sessione o se non riesce.
     * Il 403 col workspace aperto porta a chi chiedere, Persone di zr-home, se la persona può aprirla (criterio 4); se no alla Dashboard.
     *
     * @param  array<string, mixed>  $intestazioni
     */
    private static function colLaCornice(int $stato, Request $richiesta, array $intestazioni): ?Response
    {
        $disegna = app()->bound(self::DISEGNA) ? app(self::DISEGNA) : null;
        if (! $disegna instanceof Closure) {
            return null;
        }

        try {
            if (Sessione::utente() === null || ! self::dellaPersona($richiesta)) {
                return null;
            }
            $dati = PaginaMinima::dati($stato, $richiesta, $intestazioni);
            $aChiChiedere = $stato === 403 ? Cornice::aChiChiedere() : null;
            if ($aChiChiedere !== null) {
                $dati['azione'] = PaginaMinima::testo($richiesta, 'whoToAsk');
                $dati['indirizzo'] = $aChiChiedere;
            }
            $props = ['stato' => $stato, 'testi' => ['titolo' => $dati['titolo'], 'testo' => $dati['testo'], 'azione' => $dati['azione']], 'indirizzo' => $dati['indirizzo']];
            $disegnaLaRisposta = function (Request $richiesta) use ($disegna, $props): Response {
                $disegnata = $disegna($props, $richiesta);
                $risposta = $disegnata instanceof Responsable ? $disegnata->toResponse($richiesta) : $disegnata;
                if (! $risposta instanceof Response) {
                    throw new RuntimeException('Il disegno della pagina d\'errore non è una risposta.');
                }

                return $risposta;
            };
            $prima = app()->bound(self::PRIMA) ? app(self::PRIMA) : null;
            $risposta = is_string($prima) ? app($prima)->handle($richiesta, $disegnaLaRisposta) : $disegnaLaRisposta($richiesta);
        } catch (Throwable $errore) {
            // Una cornice che non si disegna (il backoffice che non risponde, un errore del modulo) lascia la pagina minima.
            self::diLog($errore, $stato);

            return null;
        }

        if (! $risposta instanceof Response) {
            return null;
        }

        // Lo stato dell'errore, ma non su un rimando o sul 409 di Inertia (la versione cambiata) del middleware del modulo.
        return $risposta->isRedirection() || $risposta->headers->has('X-Inertia-Location') ? $risposta : $risposta->setStatusCode($stato);
    }

    /**
     * Il log del modulo dice perché la cornice non si è disegnata (#5079: il blade che chiede a Vite la pagina ZrErrore), con lo
     * stato, il tipo dell'eccezione e il messaggio tagliato a 300 caratteri, senza la persona né l'indirizzo. Tace su un guasto del
     * backoffice, che il pacchetto dice già, e su un rimando voluto; di una query o del client HTTP scrive solo il tipo, perché il
     * messaggio porta i valori della query o l'indirizzo del backoffice. Un log che non scrive non ferma la pagina.
     */
    private static function diLog(Throwable $errore, int $stato): void
    {
        if ($errore instanceof BackofficeNonRisponde || $errore instanceof ErroreApi || $errore instanceof GettoneRifiutato
            || $errore instanceof HttpResponseException) {
            return;
        }
        $soloIlTipo = $errore instanceof QueryException || $errore instanceof HttpClientException;
        try {
            Log::warning('zr-core: la pagina d\'errore con la cornice non si è disegnata, resta quella minima.', [
                'stato' => $stato,
                'eccezione' => get_debug_type($errore),
                'messaggio' => $soloIlTipo ? null : Str::limit($errore->getMessage(), 300),
            ]);
        } catch (Throwable) {
            // Il canale del log che lancia non toglie la pagina minima.
        }
    }

    /**
     * La richiesta viene dalla persona della sessione, come la vuole SoloDallaPersona di zr-auth: un invio dalla scheda ferma di
     * un'altra persona (un 419, un 403 o il ripiego, che arrivano prima della guardia) non riceve la cornice di chi è entrato (R20).
     */
    private static function dellaPersona(Request $richiesta): bool
    {
        $risposta = app(SoloDallaPersona::class)->handle($richiesta, fn () => new Response(''), 'sempre');

        return $risposta->getStatusCode() !== Response::HTTP_CONFLICT;
    }

    /**
     * La vista del modulo per lo stato (`'404'`), o per la sua famiglia (`'4xx'`, `'5xx'`), in una delle cartelle delle viste e
     * con una delle estensioni che le viste conoscono; null se non ne ha.
     */
    private static function delModulo(int $stato): ?string
    {
        $estensioni = array_keys(view()->getExtensions());
        foreach ([(string) $stato, intdiv($stato, 100).'xx'] as $nome) {
            foreach ((array) config('view.paths', []) as $cartella) {
                foreach ($estensioni as $estensione) {
                    if (is_string($cartella) && is_file($cartella.'/errors/'.$nome.'.'.$estensione)) {
                        return $nome;
                    }
                }
            }
        }

        return null;
    }
}
