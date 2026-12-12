<?php

namespace Zeiras\Core\Http;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Le rotte della cornice non consumano il flash che la sessione tiene per le pagine del modulo (voce #5062). Il browser le chiede da solo (gli assistenti a caricamento finito, le notifiche, la foto da un `<img>`), e una può
 * cadere fra il POST rifiutato di un modulo e il GET del suo redirect: alla fine di ogni richiesta StartSession salva la sessione
 * e invecchia il flash (Store::save → ageFlashData), e senza questa regola il GET del redirect tornerebbe senza l'errore di
 * validazione (zr-cashflow-d8, 12/12).
 *
 * Dopo la rotta rimette in `_flash.new` le chiavi di `_flash.old` (reflash): l'invecchiamento del salvataggio le riporta dov'erano,
 * e il flash vive una richiesta del modulo, non una di più.
 *
 * Sta subito dopo StartSession, prima della guardia di zr-auth (ZrCoreServiceProvider, priorità dei middleware): anche un 401
 * lascia il flash com'era.
 */
final class FlashDelModulo
{
    public function handle(Request $richiesta, Closure $avanti): Response
    {
        $risposta = $avanti($richiesta);

        if ($richiesta->hasSession()) {
            $richiesta->session()->reflash();
        }

        return $risposta;
    }
}
