<?php

namespace Zeiras\Core\Copie;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Zeiras\Core\Registro;

/**
 * Voce #5955, T1.2: la pagina /zr/copie, che il pacchetto registra in ogni modulo. La cornice di un modulo la apre in un riquadro
 * nascosto per contare le copie dei testi che stanno nel browser per l'origine di quel modulo, o per toglierne un elenco. Non ha
 * dati della persona: niente sessione, niente cookie, e l'impronta arriva nel messaggio. Porta l'elenco esatto delle origini dei
 * moduli dal registro (`data-origini`), a cui sole lo script risponde, e lo script da un file solo, /zr/copie.js, generato da
 * `npm run copie` (resources/copie/pagina.js) e servito con la sua impronta nell'indirizzo: la CSP di tutti, `script-src 'self'`.
 */
final class PaginaDelleCopie
{
    public const PAGINA = '/zr/copie';

    public const SCRIPT = '/zr/copie.js';

    private static ?string $script = null;

    /**
     * Le origini dei moduli, una per voce del registro e nel suo ordine: `https://` e l'host, senza percorso né jolly.
     *
     * @return list<string>
     */
    public static function origini(): array
    {
        $origini = [];
        foreach (Registro::voci() as $voce) {
            $parti = parse_url((string) $voce['indirizzo']);
            if (($parti['scheme'] ?? null) === 'https' && isset($parti['host']) && ! isset($parti['port'])) {
                $origini[] = 'https://'.$parti['host'];
            }
        }

        return array_values(array_unique($origini));
    }

    /** Lo script della pagina, com'è nel file. */
    public static function script(): string
    {
        return self::$script ??= (string) file_get_contents(__DIR__.'/../../resources/copie/pagina.js');
    }

    /** L'impronta dello script (16 cifre del suo sha256): cambia col file, e con lei l'indirizzo che il browser tiene in cache. */
    public static function impronta(): string
    {
        return substr(hash('sha256', self::script()), 0, 16);
    }

    /** L'HTML della pagina: l'elenco delle origini e lo script, niente altro. */
    public static function html(): string
    {
        $origini = htmlspecialchars((string) json_encode(self::origini(), JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR), ENT_QUOTES);

        return '<!DOCTYPE html><html lang="it" data-origini="'.$origini.'"><head><meta charset="utf-8"><meta name="robots" content="noindex">'
            .'<title>Zeiras</title><script src="'.self::SCRIPT.'?v='.self::impronta().'"></script></head><body></body></html>';
    }

    public function pagina(): Response
    {
        return new Response(self::html(), 200, ['Content-Type' => 'text/html; charset=UTF-8', 'Cache-Control' => 'no-cache', 'X-Robots-Tag' => 'noindex']);
    }

    public function codice(Request $richiesta): Response
    {
        $cache = $richiesta->query('v') === self::impronta() ? 'public, max-age=31536000, immutable' : 'no-cache';

        return new Response(self::script(), 200, ['Content-Type' => 'text/javascript; charset=UTF-8', 'Cache-Control' => $cache]);
    }
}
