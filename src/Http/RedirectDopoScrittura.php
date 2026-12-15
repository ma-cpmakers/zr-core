<?php

namespace Zeiras\Core\Http;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Ogni redirect 301 o 302 dato dopo una richiesta che scrive (POST, PUT, PATCH, DELETE, e ogni verbo che non è GET, HEAD o
 * OPTIONS) esce come 303 (voce #5112, zr-project #5111). Col 302 la `fetch` del browser ripete lo stesso metodo sull'indirizzo
 * del redirect: un `back()` dopo una DELETE rifiutata, senza `X-Inertia`, faceva una DELETE sulla pagina di provenienza. Il 303
 * il browser lo segue sempre con una GET. Inertia fa lo stesso, ma solo per le sue richieste (`X-Inertia`) e solo per PUT,
 * PATCH e DELETE: qui vale per tutte. Un 307 o un 308, che chiedono di ripetere il metodo, restano come sono.
 *
 * Lo registra il pacchetto, primo del gruppo `web` (ZrCoreServiceProvider): fuori da tutto il gruppo e dai middleware della
 * rotta, vede anche il redirect di una guardia e quello che Laravel rende da un'eccezione (la validazione che fallisce).
 */
final class RedirectDopoScrittura
{
    public function handle(Request $richiesta, Closure $avanti): Response
    {
        $risposta = $avanti($richiesta);

        if (in_array($risposta->getStatusCode(), [301, 302], true)
            && $risposta->headers->has('Location')
            && ! in_array($richiesta->getMethod(), ['GET', 'HEAD', 'OPTIONS'], true)) {
            $risposta->setStatusCode(303);
        }

        return $risposta;
    }
}
