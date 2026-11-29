<?php

namespace Zeiras\Core\Aspetto;

use InvalidArgumentException;

/**
 * Il rapporto di contrasto di WCAG 2.x fra due colori `#rrggbb` (voce #4225, richiesta 342 del design system), lo stesso di
 * `rapportoDiContrasto` di `resources/js/aspetto`: i casi sono una tabella sola, `tests/aspetto/casi.json`, che leggono Pest e
 * vitest. Serve alla parte server di un modulo che deve rifiutare un aspetto pubblico illeggibile (un colore del workspace sotto
 * 4,5:1) con la stessa regola che il browser mostra.
 */
final class Contrasto
{
    /** Il rapporto, da 1 a 21, uguale nei due versi. Un colore che non è `#rrggbb` (`#rgb`, un nome, gli spazi) è un errore detto. */
    public static function rapporto(string $a, string $b): float
    {
        $luminanze = [self::luminanza($a), self::luminanza($b)];
        sort($luminanze);

        return ($luminanze[1] + 0.05) / ($luminanze[0] + 0.05);
    }

    /** La luminanza relativa: ogni canale sRGB linearizzato, poi pesato. */
    private static function luminanza(string $colore): float
    {
        if (preg_match('/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/iD', $colore, $canali) !== 1) {
            throw new InvalidArgumentException("Un colore dell'aspetto si scrive #rrggbb: «{$colore}» non lo è.");
        }

        [$r, $g, $b] = array_map(static function (string $canale): float {
            $c = hexdec($canale) / 255;

            return $c <= 0.04045 ? $c / 12.92 : (($c + 0.055) / 1.055) ** 2.4;
        }, array_slice($canali, 1));

        return 0.2126 * $r + 0.7152 * $g + 0.0722 * $b;
    }
}
