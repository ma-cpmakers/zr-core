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

/**
 * Gli assistenti del workspace per la sezione «Assistenti» della barra (dalla `v5.57.0`, voce #4797): la parte server legge
 * assistenti.attivazioni.elenca (GET /v1/assistenti/attivazioni) col gettone del workspace della sessione e dà alla cornice
 * di ogni assistente solo il codice e lo stato (`attivo`, `spento`, `sospeso`), niente chiavi né canali. Quale assistente
 * è di un modulo lo dice il registro di zr-core (`resources/registro/assistenti.json`), mai il backoffice. Ogni richiesta legge
 * il backoffice (voce #5050, R1 della revisione): «Attiva» e «Disattiva» stanno in zr-home, un'altra origine con un'altra
 * sessione, e una risposta tenuta qui mostrerebbe lo stato di prima. Le richieste le risparmia la cornice: una per workspace
 * finché la pagina vive.
 * Un backoffice che non risponde è 503 `backoffice_non_risponde` (GuastoDelBackoffice), mai un elenco vuoto.
 */
final class AssistentiDellaCornice
{
    private const STATI = ['attivo', 'spento', 'sospeso'];

    public function elenco(): JsonResponse
    {
        return GuastoDelBackoffice::tieni('GET /cornice/assistenti', function (): JsonResponse {
            $workspace = Sessione::workspace()['slug'] ?? null;

            try {
                $elenco = Api::workspace()->get('/v1/assistenti/attivazioni')['data'] ?? null;
            } catch (ErroreApi $errore) {
                return Accettazione::rispostaA($errore, StessaPersona::chiRisponde());
            } catch (BackofficeNonRisponde $errore) {
                throw $errore;
            } catch (Throwable $errore) {
                // Mai un 500 a un modulo (zr-pm-70, 06/12): una lettura che fallisce per un altro motivo — il backoffice finto di
                // zr-auth che non conosce il metodo, per esempio — è un elenco vuoto, la sezione non compare, e l'errore va nel log.
                Log::warning(sprintf('zr-core, GET /cornice/assistenti: la lettura degli assistenti non è riuscita (%s): elenco vuoto', get_debug_type($errore)));

                return new JsonResponse(['data' => [], 'workspace' => $workspace]);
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

            return new JsonResponse(['data' => $data, 'workspace' => $workspace]);
        });
    }
}
