<?php

namespace Zeiras\Core\Errori;

use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Il foglio di stile della pagina d'errore minima (voce #5071, dalla `v5.88.0`): `GET /zr-core/errore-stile`, il CSS di
 * `resources/errori/pagina.css`. Così la pagina non ha `<style>` e la sua CSP è quella di tutti (`style-src 'self'`). La rotta sta
 * fuori dal gruppo `web` (niente sessione, niente cookie) e fuori dalla manutenzione: il 503 di `artisan down` ha il suo stile.
 * In cache un anno solo con l'impronta del file in `?v=`; con un'altra, o senza, il browser la richiede ogni volta.
 *
 * @internal La rotta la registra il pacchetto: non è per chi installa il pacchetto.
 */
final class FoglioDellaPaginaMinima
{
    public function __invoke(Request $richiesta): Response
    {
        $cache = $richiesta->query('v') === PaginaMinima::impronta() ? 'public, max-age=31536000, immutable' : 'no-cache';

        return new Response(PaginaMinima::css(), 200, ['Content-Type' => 'text/css; charset=UTF-8', 'Cache-Control' => $cache]);
    }
}
