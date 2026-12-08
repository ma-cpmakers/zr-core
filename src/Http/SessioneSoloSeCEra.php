<?php

namespace Zeiras\Core\Http;

use Closure;
use Illuminate\Session\ArraySessionHandler;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Session\Store;
use Symfony\Component\HttpFoundation\Response;

/**
 * La sessione della rotta di ripiego (voce #4970): la riprende solo se la richiesta porta il cookie della sessione. Senza (un
 * indirizzo che non c'è chiesto da chi non è mai entrato, o da un programma che prova indirizzi) la pagina minima non apre una
 * sessione: nessun cookie nella risposta e niente scritto nello store. La richiesta riceve una sessione in memoria, che nessuno
 * salva, perché i middleware del gruppo `web` che la leggono (gli errori della validazione, Inertia) non si fermino. Estende
 * `StartSession` per prenderne il posto nell'ordine del gruppo.
 */
final class SessioneSoloSeCEra extends StartSession
{
    public function handle($request, Closure $next): Response
    {
        $nome = $this->manager->getSessionConfig()['cookie'] ?? null;
        if (is_string($nome) && filled($request->cookies->get($nome))) {
            return parent::handle($request, $next);
        }
        $request->setLaravelSession(new Store(is_string($nome) && $nome !== '' ? $nome : 'zr_core_ripiego', new ArraySessionHandler(0)));

        return $next($request);
    }
}
