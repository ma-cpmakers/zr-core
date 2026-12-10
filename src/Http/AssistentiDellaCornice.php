<?php

namespace Zeiras\Core\Http;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Throwable;
use Zeiras\Auth\Api;
use Zeiras\Auth\Errori\BackofficeNonRisponde;
use Zeiras\Auth\Errori\ErroreApi;
use Zeiras\Auth\Sessione;
use Zeiras\Core\Accettazione;
use Zeiras\Core\Segno;

/**
 * Gli assistenti del workspace per la sezione «Assistenti» della barra (dalla `v5.57.0`, voce #4797): la parte server legge
 * assistenti.attivazioni.elenca (GET /v1/assistenti/attivazioni) col gettone del workspace della sessione e dà alla cornice
 * di ogni assistente solo il codice e lo stato (`attivo`, `spento`, `sospeso`), niente chiavi né canali. Quale assistente
 * è di un modulo lo dice il registro di zr-core (`resources/registro/assistenti.json`), mai il backoffice. La risposta resta
 * nella sessione per SECONDI secondi, della persona e del workspace: una pagina dopo l'altra non richiama il backoffice.
 * Un backoffice che non risponde è 503 `backoffice_non_risponde` (GuastoDelBackoffice), mai un elenco vuoto.
 */
final class AssistentiDellaCornice
{
    public const SECONDI = 60;

    private const CACHE = 'zr-core.assistenti-della-cornice';

    private const STATI = ['attivo', 'spento', 'sospeso'];

    /**
     * Lo stato degli assistenti del workspace è cambiato — dopo «Attiva» o «Disattiva» in Azienda › Agenti di zr-home: la
     * risposta tenuta nella sessione si dimentica, e la richiesta dopo richiama il backoffice (voce #5050). Nel browser lo stesso
     * fa `assistentiCambiati()` della cornice.
     */
    public static function cambiati(): void
    {
        session()->forget(self::CACHE);
    }

    public function elenco(): JsonResponse
    {
        return GuastoDelBackoffice::tieni('GET /cornice/assistenti', function (): JsonResponse {
            $di = [Sessione::utente()['id'] ?? null, Sessione::workspace()['slug'] ?? null];
            $cache = session(self::CACHE);

            if ($di[0] !== null && is_array($cache) && ($cache['di'] ?? null) === $di && is_string($cache['il'] ?? null)
                && Segno::negliUltimi($cache['il'], self::SECONDI) && is_array($cache['data'] ?? null)) {
                return new JsonResponse(['data' => $cache['data'], 'workspace' => $di[1]]);
            }

            $il = Segno::orologio();

            try {
                $elenco = Api::workspace()->get('/v1/assistenti/attivazioni')['data'] ?? null;
            } catch (ErroreApi $errore) {
                return Accettazione::rispostaA($errore, StessaPersona::chiRisponde());
            } catch (BackofficeNonRisponde $errore) {
                throw $errore;
            } catch (Throwable $errore) {
                // Mai un 500 a un modulo (zr-pm-70, 06/12): una lettura che fallisce per un altro motivo — il backoffice finto di
                // zr-auth che non conosce il metodo, per esempio — è un elenco vuoto, la sezione non compare, e l'errore va nel log.
                // Non resta nella sessione: la pagina dopo richiede.
                Log::warning(sprintf('zr-core, GET /cornice/assistenti: la lettura degli assistenti non è riuscita (%s): elenco vuoto', get_debug_type($errore)));

                return new JsonResponse(['data' => [], 'workspace' => $di[1]]);
            }

            if (! is_array($elenco) || ! array_is_list($elenco)) {
                throw new BackofficeNonRisponde('La risposta di GET /v1/assistenti/attivazioni non è una lista di /v1.');
            }

            $data = [];
            foreach ($elenco as $riga) {
                if (is_array($riga) && is_string($riga['agente'] ?? null) && in_array($riga['stato'] ?? null, self::STATI, true)) {
                    $data[] = ['agente' => $riga['agente'], 'stato' => $riga['stato']];
                }
            }

            if ($di[0] !== null) {
                session()->put(self::CACHE, ['di' => $di, 'il' => $il, 'data' => $data]);
            }

            return new JsonResponse(['data' => $data, 'workspace' => $di[1]]);
        });
    }
}
