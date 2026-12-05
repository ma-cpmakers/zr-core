<?php

namespace Zeiras\Core\Errori;

use Closure;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Contracts\Support\Responsable;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;
use Zeiras\Auth\Sessione;
use Zeiras\Core\Http\IntestazioniSicurezza;

/**
 * Le pagine d'errore di Zeiras (voce #4716, dalla `v5.38.0`): il provider registra `rendi` fra i `renderable` del gestore delle
 * eccezioni. Risponde con la pagina minima solo a una richiesta che non vuole JSON, per gli stati di PaginaMinima::STATI — il 500
 * solo con `app.debug` spento —, e mai per uno stato di cui il modulo ha la sua vista (`errors/<stato>.blade.php` in una delle
 * `view.paths`). Le `render` del modulo, registrate prima, rispondono prima; un `respond` passa dopo e vince. Le eccezioni che
 * Laravel risolve da sé (validazione, autenticazione, una risposta già pronta) restano sue. Con la sessione, e se il modulo
 * l'ha chiesto con conLaCornice, la pagina la disegna il modulo dentro la sua cornice; senza, o se il disegno non riesce, è la
 * pagina minima.
 */
final class PagineDErrore
{
    /** La chiave del container con cui il modulo dà la sua closure (conLaCornice): un'app nuova, nei test, non ce l'ha. */
    private const DISEGNA = 'zr-core.errori.disegna';

    /**
     * Il modulo disegna le pagine d'errore dentro la sua cornice: la chiama una volta nel `boot()` del suo provider, con una
     * closure che riceve le props della pagina (`stato`, `testi` con `titolo`, `testo` e `azione` nella lingua della persona,
     * `indirizzo` del pulsante) e rende una risposta, di solito la `render` di Inertia della pagina `ZrErrore` con quelle props. Il pacchetto la usa solo
     * con la sessione, e rimette lo stato dell'errore sulla risposta.
     *
     * @param  callable(array{stato: int, testi: array{titolo: string, testo: string, azione: string}, indirizzo: string}): mixed  $disegna
     */
    public static function conLaCornice(callable $disegna): void
    {
        app()->instance(self::DISEGNA, Closure::fromCallable($disegna));
    }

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

            $colLaCornice = self::colLaCornice($stato, $richiesta);
            $risposta = $colLaCornice ?? PaginaMinima::risposta($stato, $richiesta);
            // Retry-After del 429 e del 503 della manutenzione, come li darebbe Laravel.
            $risposta->headers->add($intestazioni);
            if ($colLaCornice === null) {
                IntestazioniSicurezza::perLaPaginaMinima();
            }

            return $risposta;
        } catch (Throwable) {
            // Una pagina d'errore che non si disegna lascia la risposta a Laravel: un errore qui sarebbe un 500 senza pagina.
            return null;
        }
    }

    /** La pagina disegnata dal modulo nella sua cornice, nello stato dell'errore; null senza closure, senza sessione o se non riesce. */
    private static function colLaCornice(int $stato, Request $richiesta): ?Response
    {
        $disegna = app()->bound(self::DISEGNA) ? app(self::DISEGNA) : null;
        if (! $disegna instanceof Closure) {
            return null;
        }

        try {
            if (Sessione::utente() === null) {
                return null;
            }
            $dati = PaginaMinima::dati($stato, $richiesta);
            $disegnata = $disegna(['stato' => $stato, 'testi' => ['titolo' => $dati['titolo'], 'testo' => $dati['testo'], 'azione' => $dati['azione']], 'indirizzo' => $dati['indirizzo']]);
            $risposta = $disegnata instanceof Responsable ? $disegnata->toResponse($richiesta) : $disegnata;
        } catch (Throwable) {
            // Una cornice che non si disegna (il backoffice che non risponde, un errore del modulo) lascia la pagina minima.
            return null;
        }

        return $risposta instanceof Response ? $risposta->setStatusCode($stato) : null;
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
