<?php

namespace Zeiras\Core\Errori;

use DateTimeImmutable;
use DateTimeZone;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Carbon;
use Throwable;
use Zeiras\Auth\Sessione;
use Zeiras\Core\Http\HostFidati;
use Zeiras\Core\Registro;

/**
 * La pagina d'errore minima di Zeiras (voce #4716, dalla `v5.38.0`): la vista `zr-core::errori.pagina` coi suoi dati. È la
 * pagina di chi non ha la sessione, del modulo in manutenzione e del backoffice che non risponde: non chiama il backoffice, non
 * ha JavaScript e chiede un file solo, il suo foglio di stile (FOGLIO, dalla v5.88.0: la CSP è quella di tutti). Il testo è quello di `resources/lingue/errori/`, nella lingua della sessione se c'è, se no in
 * quella che il browser preferisce fra quelle di Zeiras, se no in italiano. Il pulsante: «Torna alla Dashboard» per 404 e 403,
 * alla Dashboard di zr-home del registro (`/w/<slug>` del workspace della sessione, la radice senza); «Riprova» per gli altri
 * stati, alla stessa pagina se la richiesta era un GET, se no alla pagina di prima se è della stessa origine, se no alla
 * Dashboard. Dalla voce delle pagine d'errore comuni (zr-pm, 31/12): il 429 dice i minuti del Retry-After, arrotondati per
 * eccesso, se il server li dà; il 500 e il 503 dopo un invio dicono che non si sa se l'operazione è riuscita, e il pulsante
 * torna alla pagina di prima della stessa origine, riletta dal server, se no alla Dashboard.
 *
 * @internal La usa il pacchetto quando risponde a un errore: non è per chi installa il pacchetto.
 */
final class PaginaMinima
{
    /** Gli stati che hanno una pagina di Zeiras. */
    public const STATI = [403, 404, 419, 429, 500, 503];

    /** Gli stati il cui pulsante porta alla Dashboard: riprovare non serve. */
    private const VERSO_LA_DASHBOARD = [403, 404];

    /** Gli stati che dopo un invio non dicono se l'operazione è riuscita: si torna a guardare, non si riprova (E.9, E.10). */
    private const DOPO_UN_INVIO = [500, 503];

    /** L'indirizzo del foglio di stile della pagina (voce #5071, dalla v5.88.0): lo serve FoglioDellaPaginaMinima. */
    public const FOGLIO = '/zr-core/errore-stile';

    /** La lingua quando né la sessione né il browser ne dicono una di Zeiras. */
    private const LINGUA_DI_RIPIEGO = 'it';

    private const CARTELLA = __DIR__.'/../../resources';

    /** @var array<string, array<string, string>> i testi già letti, per lingua */
    private static array $testi = [];

    private static ?string $css = null;

    /** La risposta della pagina minima per quello stato, nella lingua della richiesta. */
    /** @param  array<string, mixed>  $intestazioni  quelle della risposta d'errore: del 429 conta il Retry-After */
    public static function risposta(int $stato, Request $richiesta, array $intestazioni = []): Response
    {
        return new Response(view()->file(self::CARTELLA.'/views/errori/pagina.blade.php', self::dati($stato, $richiesta, $intestazioni))->render(), $stato, ['Content-Type' => 'text/html; charset=UTF-8']);
    }

    /**
     * I dati della vista: lingua, titolo, frase, testo e indirizzo del pulsante, l'indirizzo del foglio di stile e i due segni.
     *
     * @param  array<string, mixed>  $intestazioni  quelle della risposta d'errore: del 429 conta il Retry-After
     * @return array{lingua: string, titolo: string, testo: string, azione: string, indirizzo: string, foglio: string, segnoChiaro: string, segnoScuro: string}
     */
    public static function dati(int $stato, Request $richiesta, array $intestazioni = []): array
    {
        $stato = in_array($stato, self::STATI, true) ? $stato : 500;
        $lingua = self::lingua($richiesta);
        $testi = self::testi($lingua);
        [$modulo, $dashboard] = self::casaDelModulo();
        $versoLaDashboard = in_array($stato, self::VERSO_LA_DASHBOARD, true);
        $dopoUnInvio = in_array($stato, self::DOPO_UN_INVIO, true) && ! $richiesta->isMethod('GET') && ! $richiesta->isMethod('HEAD');
        $minuti = $stato === 429 ? self::minutiDiAttesa($intestazioni) : null;
        $prima = $dopoUnInvio ? self::primaDellaStessaOrigine($richiesta) : null;
        [$azione, $indirizzo] = match (true) {
            $versoLaDashboard, $dopoUnInvio && $prima === null => ['backTo.'.$modulo, $dashboard],
            $dopoUnInvio => ['backToPrevious', $prima],
            default => ['retry', self::riprova($richiesta, $dashboard)],
        };

        return [
            'lingua' => $lingua,
            'titolo' => $testi[$stato.'.title'],
            'testo' => match (true) {
                $dopoUnInvio => $testi['afterSubmit'],
                $minuti === 1 => $testi['429.textMinute'],
                $minuti !== null => str_replace('{n}', (string) $minuti, $testi['429.textMinutes']),
                default => $testi[$stato.'.text'],
            },
            'azione' => $testi[$azione],
            'indirizzo' => $indirizzo,
            'foglio' => self::indirizzoDelFoglio(),
            'segnoChiaro' => self::segno('zeiras-mark.svg', 'zr-errore-segno-chiaro'),
            'segnoScuro' => self::segno('zeiras-mark-dark.svg', 'zr-errore-segno-scuro'),
        ];
    }

    /**
     * La pagina «senza rete» della web app (voce 5646): la pagina minima, coi testi suoi, nella lingua del browser (la chiede il
     * service worker, senza sessione). «Riprova» porta alla stessa pagina: il service worker la dà al posto di una navigazione che
     * non arriva alla rete, e un `href` vuoto è l'indirizzo che il browser stava aprendo.
     */
    public static function senzaRete(Request $richiesta): Response
    {
        $lingue = self::lingue();
        $preferita = $richiesta->getPreferredLanguage($lingue);
        $lingua = is_string($preferita) && in_array($preferita, $lingue, true) ? $preferita : self::LINGUA_DI_RIPIEGO;
        $testi = self::testi($lingua);

        return new Response(view()->file(self::CARTELLA.'/views/errori/pagina.blade.php', [
            'lingua' => $lingua,
            'titolo' => $testi['offline.title'],
            'testo' => $testi['offline.text'],
            'azione' => $testi['retry'],
            'indirizzo' => '',
            'foglio' => self::indirizzoDelFoglio(),
            'segnoChiaro' => self::segno('zeiras-mark.svg', 'zr-errore-segno-chiaro'),
            'segnoScuro' => self::segno('zeiras-mark-dark.svg', 'zr-errore-segno-scuro'),
        ])->render(), 200, ['Content-Type' => 'text/html; charset=UTF-8', 'Cache-Control' => 'no-cache', 'Vary' => 'Accept-Language']);
    }

    /** Il CSS della pagina, com'è nel file. */
    public static function css(): string
    {
        return self::$css ??= (string) file_get_contents(self::CARTELLA.'/errori/pagina.css');
    }

    /** L'impronta del CSS (16 cifre del suo sha256): cambia col file, e con lei l'indirizzo che il browser tiene in cache. */
    public static function impronta(): string
    {
        return substr(hash('sha256', self::css()), 0, 16);
    }

    /** L'indirizzo del foglio di stile con l'impronta, quello del `<link>` della pagina. */
    public static function indirizzoDelFoglio(): string
    {
        return self::FOGLIO.'?v='.self::impronta();
    }

    /**
     * Le lingue che hanno i testi delle pagine d'errore, quella di ripiego per prima.
     *
     * @return list<string>
     */
    public static function lingue(): array
    {
        $lingue = array_map(fn (string $percorso) => basename($percorso, '.json'), glob(self::CARTELLA.'/lingue/errori/*.json') ?: []);

        return array_values(array_unique([self::LINGUA_DI_RIPIEGO, ...$lingue]));
    }

    /** La lingua della pagina: quella della sessione se è di Zeiras, se no la preferita del browser fra quelle, se no l'italiano. */
    public static function lingua(Request $richiesta): string
    {
        $lingue = self::lingue();

        try {
            $dellaSessione = Sessione::utente()['lingua'] ?? null;
        } catch (Throwable) {
            // Una pagina d'errore non diventa un altro errore: senza una sessione leggibile vale il browser.
            $dellaSessione = null;
        }

        if (is_string($dellaSessione)) {
            $primaria = strtolower(strtok(str_replace('_', '-', $dellaSessione), '-') ?: '');
            if (in_array($primaria, $lingue, true)) {
                return $primaria;
            }
        }

        $preferita = $richiesta->getPreferredLanguage($lingue);

        return is_string($preferita) && in_array($preferita, $lingue, true) ? $preferita : self::LINGUA_DI_RIPIEGO;
    }

    /** Un testo delle pagine d'errore nella lingua della richiesta. */
    public static function testo(Request $richiesta, string $chiave): string
    {
        return self::testi(self::lingua($richiesta))[$chiave];
    }

    /**
     * I testi delle pagine d'errore in quella lingua.
     *
     * @return array<string, string>
     */
    private static function testi(string $lingua): array
    {
        /** @var array<string, string> $testi */
        $testi = self::$testi[$lingua] ??= json_decode((string) file_get_contents(self::CARTELLA.'/lingue/errori/'.$lingua.'.json'), true, flags: JSON_THROW_ON_ERROR);

        return $testi;
    }

    /**
     * La home del modulo (#5632): la voce del registro, non «Presto», col cui host coincide quello di `app.url`, e se
     * nessuna coincide zr-home; il suo indirizzo, come nel menu Moduli, nel workspace della sessione se c'è, se no la radice.
     *
     * @return array{0: string, 1: string} l'id del modulo e l'indirizzo
     */
    private static function casaDelModulo(): array
    {
        $atteso = HostFidati::atteso();
        [$modulo, $home] = ['home', '/'];
        foreach (Registro::voci() as $voce) {
            if (! is_string($voce['indirizzo']) || ! is_string($voce['id'])) {
                continue;
            }
            $host = parse_url($voce['indirizzo'], PHP_URL_HOST);
            $delModulo = $atteso !== null && ($voce['presto'] ?? false) === false && is_string($host) && strtolower($host) === $atteso;
            if ($delModulo || ($voce['id'] === 'home' && $modulo === 'home')) {
                [$modulo, $home] = [$voce['id'], $voce['indirizzo']];
            }
        }

        try {
            $slug = Sessione::workspace()['slug'] ?? null;
        } catch (Throwable) {
            $slug = null;
        }

        return [$modulo, is_string($slug) && $slug !== '' ? rtrim($home, '/').'/w/'.rawurlencode($slug) : $home];
    }

    /**
     * La pagina della richiesta, relativa e con una barra sola davanti: `//altro.example/x` sarebbe un'altra origine, e anche
     * `/\altro.example/x`, che il browser legge come `//` (R21).
     */
    public static function stessaPagina(Request $richiesta): string
    {
        // Tab e a capo il browser li toglie dall'indirizzo prima di leggerlo: `/<tab>/altro.example` sarebbe `//altro.example`.
        return '/'.ltrim(str_replace(["\t", "\n", "\r"], '', $richiesta->getRequestUri()), '/\\');
    }

    /** Dove porta «Riprova»: la stessa pagina per un GET, la pagina di prima della stessa origine, la Dashboard. */
    private static function riprova(Request $richiesta, string $dashboard): string
    {
        if ($richiesta->isMethod('GET') || $richiesta->isMethod('HEAD')) {
            // Relativo: l'host della richiesta può non essere ancora passato da HostFidati (il 503 della manutenzione viene prima).
            return self::stessaPagina($richiesta);
        }

        return self::primaDellaStessaOrigine($richiesta) ?? $dashboard;
    }

    /** La pagina di prima (il referer) se è della stessa origine della richiesta, se no null. */
    private static function primaDellaStessaOrigine(Request $richiesta): ?string
    {
        $prima = $richiesta->headers->get('referer');

        return is_string($prima) && self::origine($prima) === $richiesta->getSchemeAndHttpHost() ? $prima : null;
    }

    /**
     * I minuti da aspettare secondo il Retry-After (secondi, o una data HTTP), arrotondati per eccesso e almeno 1; null se la
     * risposta non lo dà o non si legge. I minuti vengono solo dal server: niente stime (criterio 10).
     *
     * @param  array<string, mixed>  $intestazioni
     */
    public static function minutiDiAttesa(array $intestazioni): ?int
    {
        $valore = null;
        foreach ($intestazioni as $nome => $v) {
            if (strcasecmp((string) $nome, 'Retry-After') === 0) {
                $valore = is_array($v) ? ($v[0] ?? null) : $v;
            }
        }
        if (! is_string($valore) && ! is_int($valore)) {
            return null;
        }
        $valore = trim((string) $valore);
        if ($valore !== '' && ctype_digit($valore)) {
            $secondi = (int) $valore;
        } else {
            $quando = DateTimeImmutable::createFromFormat(DATE_RFC7231, $valore, new DateTimeZone('GMT'));
            if ($quando === false) {
                return null;
            }
            $secondi = $quando->getTimestamp() - Carbon::now()->getTimestamp();
        }

        return max(1, (int) ceil($secondi / 60));
    }

    /** L'origine di un indirizzo assoluto (`https://host[:porta]`), null se non ne ha una. */
    private static function origine(string $indirizzo): ?string
    {
        $parti = parse_url($indirizzo);
        if (! is_array($parti) || ! isset($parti['scheme'], $parti['host']) || ! in_array(strtolower($parti['scheme']), ['http', 'https'], true)) {
            return null;
        }
        $schema = strtolower($parti['scheme']);
        $porta = isset($parti['port']) && $parti['port'] !== ($schema === 'https' ? 443 : 80) ? ':'.$parti['port'] : '';

        return $schema.'://'.strtolower($parti['host']).$porta;
    }

    /** Un segno di Zeiras del design system, in linea, con la classe che lo mostra nel suo tema. */
    private static function segno(string $file, string $classe): string
    {
        $svg = trim((string) file_get_contents(self::CARTELLA.'/zeiras/logos/'.$file));

        return preg_replace('/^<svg /', '<svg class="'.$classe.'" ', $svg, 1) ?? $svg;
    }
}
