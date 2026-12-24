<?php

namespace Zeiras\Core\Http;

use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * La richiesta rimandata di `dopo` (la cornice in due dati) non porta `errors` e non consuma i flash (voce #5606, zr-aiboard).
 * Parte subito dopo ogni visita e, per Inertia, `errors` è una proprietà «sempre»: la risposta parziale lo riportava vuoto, perché
 * il flash l'aveva già letto la visita, e nel browser cancellava l'errore del server appena mostrato. E se partiva fra la scrittura
 * e il GET del suo redirect, consumava il flash: la visita non trovava più l'errore. Qui, per una parziale che chiede `dopo` e non
 * `errors`, `props.errors` esce dalla risposta (il browser tiene quelli della visita) e i flash restano per la richiesta dopo.
 *
 * Solo con `dopo`: una parziale del modulo (`only`, anche dopo una scrittura) resta com'è, con gli errori della validazione.
 * Il JSON si rilegge a oggetti, così un `{}` resta `{}`. Lo registra il pacchetto in coda al gruppo `web` (ZrCoreServiceProvider):
 * dentro `StartSession`, che salva la sessione dopo che la risposta gli è tornata.
 */
final class DopoSenzaErrori
{
    public function handle(Request $richiesta, Closure $avanti): Response
    {
        $risposta = $avanti($richiesta);

        if (! self::parzialeDiDopo($richiesta)) {
            return $risposta;
        }

        if ($richiesta->hasSession()) {
            $richiesta->session()->reflash();
        }

        if ($risposta instanceof JsonResponse && $risposta->headers->get('X-Inertia') === 'true') {
            $pagina = json_decode((string) $risposta->getContent(), false, 512, JSON_BIGINT_AS_STRING);
            if (is_object($pagina) && isset($pagina->props) && is_object($pagina->props) && property_exists($pagina->props, 'errors')) {
                unset($pagina->props->errors);
                $risposta->setData($pagina);
            }
        }

        return $risposta;
    }

    private static function parzialeDiDopo(Request $richiesta): bool
    {
        $chieste = $richiesta->headers->get('X-Inertia-Partial-Data');
        if (! $richiesta->isMethod('GET') || $richiesta->headers->get('X-Inertia') !== 'true' || ! is_string($chieste)) {
            return false;
        }
        $nomi = array_map('trim', explode(',', $chieste));

        return in_array('dopo', $nomi, true) && ! in_array('errors', $nomi, true);
    }
}
