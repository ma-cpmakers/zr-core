<?php

namespace Zeiras\Core\Aspetto;

use InvalidArgumentException;

/**
 * Il rapporto di contrasto di WCAG 2.x fra due colori `#rrggbb` (voce #4225, richiesta 342 del design system), lo stesso di
 * `rapportoDiContrasto` di `resources/js/aspetto`: i casi sono una tabella sola, `tests/aspetto/casi.json`, che leggono Pest e
 * vitest. Serve alla parte server di un modulo che deve rifiutare un aspetto pubblico illeggibile (un colore del workspace sotto
 * 4,5:1) con la stessa regola che il browser mostra. Dalla voce #4700 anche la regola intera di `leggibile` di `aspettoPubblico`
 * (`siLeggeBene` e `sotto`), con la stessa derivazione dai token di `resources/aspetto/temi.json`.
 */
final class Contrasto
{
    /** Il testo normale: WCAG 2.x, criterio 1.4.3. */
    private const TESTO = 4.5;

    /** Il contorno del fuoco e i segni che non sono testo: WCAG 2.x, criterio 1.4.11. */
    private const SEGNO = 3;

    /** Quanto del colore principale c'è nella sua tinta tenue (`--pine-soft`), sopra lo sfondo. */
    private const TINTA = 0.12;

    /** Quanto si sposta il principale verso il testo della pagina al passaggio del puntatore (`--pine-hover`). */
    private const PASSAGGIO = 0.15;

    /** I colori dei token che si scrivono come testo sullo sfondo, come in `resources/js/aspetto.tsx`. */
    private const TESTI_SULLO_SFONDO = ['ink', 'ink-muted', 'danger', 'warning', 'info', 'success', 'coral', 'sky', 'citrus-ink', 'tang-text', 'plum', 'indigo', 'rose'];

    private const ESADECIMALE = '/^#[0-9a-f]{6}$/iD';

    /** @var array{light: array<string, string>, dark: array<string, string>}|null */
    private static ?array $temi = null;

    /**
     * Sì o no: la pagina con questo sfondo e questo principale (`#rrggbb` o `null`, il tema `chiaro` o `scuro`) si legge bene.
     * È `siLeggeBene` di `resources/js/aspetto`, e `leggibile` di `aspettoPubblico`: i testi a 4,5:1, i segni a 3:1.
     */
    public static function siLeggeBene(?string $sfondo, ?string $principale, string $tema = 'chiaro'): bool
    {
        return self::sotto($sfondo, $principale, $tema) === [];
    }

    /**
     * Ciò che non arriva alla soglia, come `sotto` di `aspettoPubblico`: `--danger su --surface` coi nomi dei token, `sfondo` o
     * `principale` per un colore che non è `#rrggbb`. Vuoto quando la pagina si legge bene.
     *
     * @return list<string>
     */
    public static function sotto(?string $sfondo, ?string $principale, string $tema = 'chiaro'): array
    {
        $temi = self::temi();
        $sceltoSfondo = self::colore($sfondo);
        $sceltoPrincipale = self::colore($principale);
        $chiaro = static fn (string $nome): string => self::risolto($temi['light'], $nome);
        $scuro = static fn (string $nome): string => self::risolto($temi['dark'], $nome);
        $dataTheme = $sceltoSfondo === null
            ? ($tema === 'scuro' ? 'dark' : 'light')
            : (self::rapportoSicuro($chiaro('ink'), $sceltoSfondo) >= self::rapportoSicuro($scuro('ink'), $sceltoSfondo) ? 'light' : 'dark');
        [$delTema, $dellAltro] = $dataTheme === 'light' ? [$chiaro, $scuro] : [$scuro, $chiaro];
        $variabili = $temi[$dataTheme];
        $superficie = $sceltoSfondo ?? $delTema('surface');
        $pine = $sceltoPrincipale ?? $delTema('pine');
        $ink = $delTema('ink');
        $onPine = self::ilPiuLeggibile($pine, [$delTema('on-pine'), $dellAltro('on-pine')]);
        $tinta = $sceltoPrincipale === null ? $delTema('pine-soft') : self::mescola($pine, $superficie, self::TINTA);
        $passaggio = $sceltoPrincipale === null
            ? $delTema('pine-hover')
            : (preg_match(self::ESADECIMALE, $ink) === 1 ? self::mescola($ink, $pine, self::PASSAGGIO) : $pine);
        $muted = $delTema('ink-muted');

        $variabili = array_merge($variabili, [
            '--surface' => $superficie,
            '--pine' => $pine,
            '--pine-hover' => self::rapportoSicuro($onPine, $passaggio) >= self::TESTO ? $passaggio : $pine,
            '--pine-soft' => $tinta,
            '--on-pine' => $onPine,
            '--ink-muted' => self::rapportoSicuro($muted, $superficie) >= self::TESTO ? $muted : $ink,
            '--focus' => self::sopra($superficie, [$delTema('focus'), $dellAltro('focus'), $ink], self::SEGNO),
            '--line-strong' => self::sopra($superficie, [$delTema('line-strong'), $dellAltro('line-strong'), $ink], self::SEGNO),
        ], $sceltoPrincipale === null ? [] : [
            // gli stati restano quelli del design system: `--success` rimanda a `--pine` (voce 4702)
            '--success' => $delTema('success'),
            '--success-soft' => $delTema('success-soft'),
        ]);

        $coppie = [
            ...array_map(static fn (string $testo): array => [$testo, 'surface'], self::TESTI_SULLO_SFONDO),
            ['ink', 'surface-raised'],
            ['ink', 'surface-sunken'],
            ['pine', 'surface'],
            ['pine', 'pine-soft'],
            ['ink', 'pine-soft'],
            ['on-pine', 'pine'],
            ['on-pine', 'pine-hover'],
        ];
        $sotto = [];
        foreach (['sfondo' => $sfondo, 'principale' => $principale] as $nome => $valore) {
            if ($valore !== null && self::colore($valore) === null) {
                $sotto[] = $nome;
            }
        }
        foreach ($coppie as [$testo, $fondo]) {
            if (self::rapportoSicuro(self::risolto($variabili, $testo), self::risolto($variabili, $fondo)) < self::TESTO) {
                $sotto[] = "--{$testo} su --{$fondo}";
            }
        }

        return $sotto;
    }

    /** Il rapporto, da 1 a 21, uguale nei due versi. Un colore che non è `#rrggbb` (`#rgb`, un nome, gli spazi) è un errore detto. */
    public static function rapporto(string $a, string $b): float
    {
        $luminanze = [self::luminanza($a), self::luminanza($b)];
        sort($luminanze);

        return ($luminanze[1] + 0.05) / ($luminanze[0] + 0.05);
    }

    /** I colori e le ombre dei due temi, come li scrive `npm run token`. @return array{light: array<string, string>, dark: array<string, string>} */
    private static function temi(): array
    {
        /** @var array{light: array<string, string>, dark: array<string, string>} $temi */
        $temi = self::$temi ??= json_decode((string) file_get_contents(dirname(__DIR__, 2).'/resources/aspetto/temi.json'), true, flags: JSON_THROW_ON_ERROR);

        return $temi;
    }

    /** Il colore se è `#rrggbb`, altrimenti `null`: un valore in un'altra forma vale come non scelto. */
    private static function colore(?string $valore): ?string
    {
        return $valore !== null && preg_match(self::ESADECIMALE, $valore) === 1 ? $valore : null;
    }

    /**
     * Il valore di una variabile, coi rimandi (`var(--coral)`) seguiti fino al colore; `''` se non arriva a un colore.
     *
     * @param  array<string, string>  $variabili
     */
    private static function risolto(array $variabili, string $nome, int $passi = 0): string
    {
        $valore = $variabili["--{$nome}"] ?? '';

        return preg_match('/^var\(--([a-z0-9-]+)\)$/D', $valore, $rimando) === 1 && $passi < 8 ? self::risolto($variabili, $rimando[1], $passi + 1) : $valore;
    }

    /** Il rapporto, o 0 quando uno dei due non è `#rrggbb`: non arriva a nessuna soglia. */
    private static function rapportoSicuro(string $a, string $b): float
    {
        return preg_match(self::ESADECIMALE, $a) === 1 && preg_match(self::ESADECIMALE, $b) === 1 ? self::rapporto($a, $b) : 0.0;
    }

    /** Il colore che sta fra due, `quanto` del primo, canale per canale in sRGB (come `color-mix(in srgb, …)`). */
    private static function mescola(string $a, string $b, float $quanto): string
    {
        [$x, $y] = [self::canali($a), self::canali($b)];

        return '#'.implode('', array_map(
            static fn (int $canale, int $altro): string => str_pad(dechex((int) floor($canale * $quanto + $altro * (1 - $quanto) + 0.5)), 2, '0', STR_PAD_LEFT),
            $x,
            $y,
        ));
    }

    /**
     * Fra i candidati, il primo che sta almeno a `soglia` sul fondo; se nessuno ci arriva, quello col rapporto più alto.
     *
     * @param  list<string>  $candidati
     */
    private static function sopra(string $fondo, array $candidati, float $soglia): string
    {
        foreach ($candidati as $candidato) {
            if (self::rapportoSicuro($candidato, $fondo) >= $soglia) {
                return $candidato;
            }
        }

        return self::ilPiuLeggibile($fondo, $candidati);
    }

    /**
     * Il candidato col rapporto più alto sul fondo; a pari rapporto il primo, come l'ordinamento stabile del browser.
     *
     * @param  list<string>  $candidati
     */
    private static function ilPiuLeggibile(string $fondo, array $candidati): string
    {
        usort($candidati, static fn (string $x, string $y): int => self::rapportoSicuro($y, $fondo) <=> self::rapportoSicuro($x, $fondo));

        return $candidati[0] ?? $fondo;
    }

    /**
     * I tre canali di un colore `#rrggbb`, da 0 a 255. Un'altra forma è un errore detto.
     *
     * @return list<int>
     */
    private static function canali(string $colore): array
    {
        if (preg_match('/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/iD', $colore, $canali) !== 1) {
            throw new InvalidArgumentException("Un colore dell'aspetto si scrive #rrggbb: «{$colore}» non lo è.");
        }

        return array_map(static fn (string $canale): int => (int) hexdec($canale), array_slice($canali, 1));
    }

    /** La luminanza relativa: ogni canale sRGB linearizzato, poi pesato. */
    private static function luminanza(string $colore): float
    {
        [$r, $g, $b] = array_map(static function (int $canale): float {
            $c = $canale / 255;

            return $c <= 0.04045 ? $c / 12.92 : (($c + 0.055) / 1.055) ** 2.4;
        }, self::canali($colore));

        return 0.2126 * $r + 0.7152 * $g + 0.0722 * $b;
    }
}
