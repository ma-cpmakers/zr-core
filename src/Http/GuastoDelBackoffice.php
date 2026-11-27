<?php

namespace Zeiras\Core\Http;

use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Throwable;
use Zeiras\Auth\Errori\BackofficeNonRisponde;
use Zeiras\Auth\Errori\ErroreApi;

/**
 * Il backoffice che non dà una risposta da usare, per le rotte della cornice (dalla `v5.29.0`, #4456, segnalato da zr-home): un
 * timeout, una connessione che cade, un 5xx — con un problema di /v1 o senza —, una risposta che non ha la forma attesa. Non è
 * un difetto del frontend che ospita la cornice, e non arriva al suo gestore: la rotta risponde 503 `backoffice_non_risponde`,
 * senza dati e senza istanti, e il log ha una riga `warning` con la rotta e il tipo dell'errore, mai il suo messaggio, che può
 * portare l'indirizzo del backoffice. Resta un errore, mai un elenco vuoto: nel browser è un errore come il 500 di prima.
 * Un ErroreApi 4xx che la rotta non conosce resta com'è e va al gestore: è un difetto, non un guasto del backoffice.
 */
final class GuastoDelBackoffice
{
    /** Il codice della risposta, nella forma degli errori delle rotte della cornice. */
    public const CODICE = 'backoffice_non_risponde';

    /**
     * La risposta della rotta, o il 503 se il backoffice non ne ha data una da usare.
     *
     * @param  Closure(): JsonResponse  $risposta
     */
    public static function tieni(string $rotta, Closure $risposta): JsonResponse
    {
        try {
            return $risposta();
        } catch (BackofficeNonRisponde|ErroreApi $errore) {
            if (! self::guasto($errore)) {
                throw $errore;
            }

            self::avvisa($rotta, $errore);

            return new JsonResponse(['errore' => self::CODICE], 503);
        }
    }

    /** Se l'errore è del backoffice che non risponde: BackofficeNonRisponde, o un ErroreApi da 500 in su. */
    public static function guasto(BackofficeNonRisponde|ErroreApi $errore): bool
    {
        return $errore instanceof BackofficeNonRisponde || $errore->stato >= 500;
    }

    /**
     * La riga del log per un guasto: la rotta, il tipo dell'errore e, per un ErroreApi, lo stato del backoffice (un 500 non è un 503
     * di manutenzione). Un log che non scrive non cambia la risposta.
     */
    public static function avvisa(string $rotta, BackofficeNonRisponde|ErroreApi $errore): void
    {
        $tipo = get_debug_type($errore).($errore instanceof ErroreApi ? " {$errore->stato}" : '');

        try {
            Log::warning(sprintf('zr-core, %s: il backoffice non ha dato una risposta da usare (%s): 503 %s', $rotta, $tipo, self::CODICE));
        } catch (Throwable) {
            // La riga non lancia.
        }
    }
}
