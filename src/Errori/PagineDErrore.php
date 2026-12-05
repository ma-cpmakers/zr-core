<?php

namespace Zeiras\Core\Errori;

use Illuminate\Auth\AuthenticationException;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;
use Zeiras\Core\Http\IntestazioniSicurezza;

/**
 * Le pagine d'errore di Zeiras (voce #4716, dalla `v5.38.0`): il provider registra `rendi` fra i `renderable` del gestore delle
 * eccezioni. Risponde con la pagina minima solo a una richiesta che non vuole JSON, per gli stati di PaginaMinima::STATI — il 500
 * solo con `app.debug` spento —, e mai per uno stato di cui il modulo ha la sua vista (`errors/<stato>.blade.php` in una delle
 * `view.paths`). Le `render` del modulo, registrate prima, rispondono prima; un `respond` passa dopo e vince. Le eccezioni che
 * Laravel risolve da sé (validazione, autenticazione, una risposta già pronta) restano sue.
 *
 * @internal La registra il provider: chi installa il pacchetto non la chiama.
 */
final class PagineDErrore
{
    /** La risposta della pagina minima per quell'errore, o null quando la risposta resta a Laravel o al modulo. Non lancia. */
    public static function rendi(Throwable $errore, Request $richiesta): ?Response
    {
        try {
            if ($richiesta->expectsJson()
                || $errore instanceof ValidationException
                || $errore instanceof AuthenticationException
                || $errore instanceof HttpResponseException) {
                return null;
            }
            [$stato, $intestazioni] = $errore instanceof HttpExceptionInterface ? [$errore->getStatusCode(), $errore->getHeaders()] : [500, []];
            if (! in_array($stato, PaginaMinima::STATI, true) || ($stato === 500 && config('app.debug')) || self::delModulo($stato)) {
                return null;
            }

            $risposta = PaginaMinima::risposta($stato, $richiesta);
            // Retry-After del 429 e del 503 della manutenzione, come li darebbe Laravel.
            $risposta->headers->add($intestazioni);
            IntestazioniSicurezza::perLaPaginaMinima();

            return $risposta;
        } catch (Throwable) {
            // Una pagina d'errore che non si disegna lascia la risposta a Laravel: un errore qui sarebbe un 500 senza pagina.
            return null;
        }
    }

    /** Il modulo ha la sua vista per lo stato, in una delle cartelle delle viste. */
    private static function delModulo(int $stato): bool
    {
        foreach ((array) config('view.paths', []) as $cartella) {
            if (is_string($cartella) && (is_file($cartella.'/errors/'.$stato.'.blade.php') || is_file($cartella.'/errors/'.$stato.'.php'))) {
                return true;
            }
        }

        return false;
    }
}
