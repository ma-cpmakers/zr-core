<?php

namespace Zeiras\Core\Http;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Zeiras\Core\Errori\PaginaMinima;
use Zeiras\Core\Favicon;
use Zeiras\Core\Registro;

/**
 * La web app del modulo (voce 5646): il manifest, il service worker comune e la pagina «senza rete». Tre rotte fuori dal gruppo
 * `web`, senza sessione né cookie: niente della persona o del workspace. Il modulo è quello del registro il cui indirizzo ha l'host
 * di `app.url`; la Dashboard di zr-home, e un indirizzo che il registro non ha, sono «Zeiras».
 */
final class WebAppDelModulo
{
    private const RISORSE = __DIR__.'/../../resources';

    /** Il marchio: non si traduce, e da solo è il nome della Dashboard. */
    private const MARCHIO = 'Zeiras';

    /** Le due icone, generate da `npm run favicon` e pubblicate dal provider con la favicon. */
    public const ICONE = [192, 512];

    public function manifest(Request $richiesta): JsonResponse
    {
        $lingue = PaginaMinima::lingue();
        $preferita = $richiesta->getPreferredLanguage($lingue);
        $lingua = is_string($preferita) && in_array($preferita, $lingue, true) ? $preferita : $lingue[0];
        $marchio = self::MARCHIO;
        $prodotto = self::prodotto();
        $nome = $prodotto === null ? null : self::testi($lingua)[$prodotto] ?? null;

        return new JsonResponse([
            'lang' => $lingua,
            'name' => is_string($nome) ? $marchio.' '.$nome : $marchio,
            'short_name' => is_string($nome) ? $nome : $marchio,
            'start_url' => '/',
            'scope' => '/',
            'display' => 'standalone',
            'theme_color' => Favicon::coloreDelTema(),
            'background_color' => Favicon::coloreDelTema(),
            'icons' => array_map(fn (int $lato) => ['src' => '/icona-'.$lato.'.png', 'sizes' => $lato.'x'.$lato, 'type' => 'image/png', 'purpose' => 'any'], self::ICONE),
        ], 200, ['Content-Type' => 'application/manifest+json', 'Cache-Control' => 'no-cache', 'Vary' => 'Accept-Language'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    }

    public function serviceWorker(): Response
    {
        $codice = (string) file_get_contents(self::RISORSE.'/web-app/sw.js');
        $lingue = array_map(fn (string $lingua) => (string) file_get_contents(self::RISORSE.'/lingue/errori/'.$lingua.'.json'), PaginaMinima::lingue());
        $foglio = PaginaMinima::indirizzoDelFoglio();
        // Con la CSP nell'impronta, una CSP che cambia rinnova anche la pagina «senza rete» tenuta in cache con le intestazioni di prima.
        $versione = substr(hash('sha256', $codice.PaginaMinima::impronta().implode('', $lingue).IntestazioniSicurezza::CSP), 0, 16);
        $codice = str_replace(['__VERSIONE__', "'__FOGLIO__'"], [$versione, (string) json_encode($foglio, JSON_UNESCAPED_SLASHES)], $codice);

        return new Response($codice, 200, ['Content-Type' => 'text/javascript; charset=UTF-8', 'Cache-Control' => 'no-cache']);
    }

    public function senzaRete(Request $richiesta): Response
    {
        return PaginaMinima::senzaRete($richiesta);
    }

    /** L'id del modulo che ha l'host di `app.url`, null per la Dashboard e per un host che il registro non ha. */
    private static function prodotto(): ?string
    {
        $host = strtolower((string) parse_url((string) config('app.url'), PHP_URL_HOST));
        foreach (Registro::voci() as $voce) {
            $indirizzo = $voce['indirizzo'] ?? null;
            if ($voce['id'] !== 'home' && is_string($indirizzo) && $host !== '' && strtolower((string) parse_url($indirizzo, PHP_URL_HOST)) === $host) {
                return $voce['id'];
            }
        }

        return null;
    }

    /** @return array<string, mixed> i testi della cornice in quella lingua */
    private static function testi(string $lingua): array
    {
        $file = self::RISORSE.'/lingue/'.$lingua.'.json';
        $testi = is_readable($file) ? json_decode((string) file_get_contents($file), true) : null;

        return is_array($testi) ? $testi : [];
    }
}
