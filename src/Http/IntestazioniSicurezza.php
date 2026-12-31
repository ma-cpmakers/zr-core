<?php

namespace Zeiras\Core\Http;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;
use Throwable;
use Zeiras\Auth\Ingresso;
use Zeiras\Auth\Sessione;

/**
 * Le intestazioni di sicurezza dei frontend di Zeiras, su ogni risposta che passa dai middleware di Laravel: solo HTTPS per un
 * anno su questo host, la CSP, la provenienza ridotta all'origine verso gli altri siti, sensori, fotocamera, microfono,
 * posizione, pagamenti e USB spenti, il tipo del contenuto mai indovinato. Un frontend lo registra primo dei middleware
 * globali, nel suo bootstrap/app.php (`$middleware->prepend(IntestazioniSicurezza::class)`): così le hanno anche le risposte
 * d'errore e il 503 della manutenzione. zr-core non lo registra da sé.
 *
 * La CSP è quella di tutti, più ciò che un modulo aggiunge per sempre (`zr-core.csp`) e ciò che una pagina aggiunge per sé (un
 * insieme di `zr-core.csp_pagine`, chiesto per nome con perLaPagina). Un modulo e una pagina aggiungono sorgenti, e solo a sei
 * direttive: non tolgono niente e non toccano le altre. Una pagina, e lei sola, aggiunge sorgenti anche a `form-action`: la
 * pagina che manda il suo modulo a un altro host lo dichiara per sé, e le altre restano a `'self'`. Una sorgente è `'self'`
 * oppure un'origine `https://` scritta per intero. Tutto il resto è scartato, mai aggiustato: il ramo sicuro è la CSP più stretta.
 * Un'eccezione sola, dalla v5.36.0: `blob:`, scritto così, in `img-src` di una pagina con nome — le immagini che la pagina si
 * scarica da sé e mostra come blob:. Dal modulo, o in un'altra direttiva, è scartato come il resto.
 *
 * `frame-src` nella CSP di tutti non c'è: finché nessuno la scrive le cornici seguono `default-src`, e dalla prima sorgente
 * vale solo ciò che è scritto lì — chi incornicia anche la propria origine scrive anche `'self'`. La classe non lo aggiunge
 * da sé: alla CSP di una pagina non aggiunge niente che il modulo non abbia dichiarato.
 *
 * Una CSP che la risposta porta già non si tocca: resta, e quella del modulo le esce accanto. Una sola è scartata, quella che
 * PHP all'invio non saprebbe scrivere: al suo posto esce la più stretta (PIU_STRETTA), e lo dice il log (handle).
 *
 * `frame-ancestors` è `'none'` per tutti. Un'eccezione sola, dalla v5.203.0: una pagina pubblica che un cliente incornicia nel suo
 * sito (le prenotazioni di Bookings) dice a runtime da quali origini (incorniciabileDa), perché le origini sono dati del cliente e
 * non configurazione. Solo `https://` scritte per intero, al più MAX_CORNICI, mai `'self'` né jolly; e solo su una risposta a una
 * richiesta senza la sessione di una persona né un gettone: con quelli `frame-ancestors` resta `'none'` (Decisione di zr-pm-ac, 31/12).
 * Dalla v5.208.0 la stessa pagina può dire invece «da ogni sito https» (incorniciabileDaOgniSito: `frame-ancestors https:`), con la
 * stessa condizione; lo schema non entra mai dalle origini date, che restano dati del cliente (Decisione di zr-pm-ac, 31/12).
 */
final class IntestazioniSicurezza
{
    /** La CSP di tutti: quella di un modulo che non aggiunge niente. */
    public const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

    /** La Permissions-Policy di tutti: le otto funzioni spente. */
    public const PERMESSI = 'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()';

    /** L'ordine delle direttive nell'intestazione: una che la CSP di tutti non ha (`frame-src`) prende il suo posto qui. */
    private const ORDINE = ['default-src', 'script-src', 'style-src', 'img-src', 'font-src', 'connect-src', 'frame-src', 'object-src', 'base-uri', 'form-action', 'frame-ancestors'];

    /** Le direttive a cui aggiungono sorgenti sia il modulo sia una pagina; a SOLO_PER_UNA_PAGINA la pagina sola. Le altre sono uguali per tutti. */
    private const ESTENDIBILI = ['script-src', 'style-src', 'img-src', 'font-src', 'connect-src', 'frame-src'];

    /** Le direttive a cui aggiunge sorgenti solo una pagina, chiesta per nome: mai il modulo per sempre (dalla v4.24.0). */
    private const SOLO_PER_UNA_PAGINA = ['form-action'];

    /** La sola sorgente che non è un'origine e che una pagina, lei sola, aggiunge a `img-src`: le immagini fatte nella pagina (dalla v5.36.0). */
    private const BLOB = 'blob:';

    /** L'attributo della richiesta su cui una pagina scrive il nome del suo insieme di sorgenti (perLaPagina). */
    private const PAGINA = 'zr-core.csp-pagina';

    /**
     * La politica più stretta, che esce al posto di una CSP della risposta che non si può mandare: il browser non carica e non
     * esegue niente, non manda moduli, non lascia incorniciare la pagina, e `sandbox` senza permessi toglie il resto. Che cosa
     * chiedesse il valore scartato non si sa, o non si può dire al browser: di sicuro questa non è più larga.
     */
    private const PIU_STRETTA = "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; sandbox";

    /** L'attributo della richiesta su cui una pagina pubblica scrive le origini che la possono incorniciare (incorniciabileDa). */
    private const CORNICI = 'zr-core.csp-cornici';

    /** Il valore dell'attributo CORNICI che dice «ogni sito https» (incorniciabileDaOgniSito): incorniciabileDa dà sempre una lista. */
    private const OGNI_SITO = 'https:';

    /** Quante origini, al più, entrano in `frame-ancestors`: le altre sono scartate, e l'avviso dice quante. */
    public const MAX_CORNICI = 20;

    /** Quanti scarti porta, al più, la riga d'avviso di una risposta: degli altri dice solo quanti sono. */
    private const SCARTI_NELL_AVVISO = 5;

    /**
     * Scrive le cinque intestazioni sulla risposta, qualunque sia. Quattro con `set`: una volta sola, e al posto di ciò che la
     * risposta aveva. La CSP no: quella che la risposta porta già resta, e quella del modulo le esce accanto, dopo — il
     * browser le applica tutte e due, e passa solo ciò che ammettono entrambe. Così una risposta può stringere la CSP del
     * modulo e mai allargarla: Laravel ne mette una con `sandbox` sui file che serve da un disco, e toglierla farebbe girare
     * nell'origine del modulo un file caricato da una persona. Una sola non resta: quella che non si può mandare, su cui
     * l'invio si fermerebbe fuori da qui (nonSiPuoMandare). Toglierla e basta farebbe uscire la pagina con una CSP più larga
     * di quella che il suo codice aveva chiesto, dove prima non usciva affatto: al suo posto esce la più stretta, e la pagina,
     * caricata come documento, resta ferma finché l'errore non è corretto (a una visita di Inertia o a una risposta JSON il
     * browser non applica nessuna CSP: lì resta solo l'avviso). È il middleware più esterno, e un suo errore sarebbe un 500 senza
     * intestazioni: dopo la risposta non lancia mai. Se la CSP non si compone esce quella di tutti, e le altre quattro escono
     * lo stesso. Ciò che è stato scartato va nel log come avviso, una riga per risposta, con gli scarti della risposta per
     * primi: una sorgente sbagliata nella configurazione lo scrive a ogni risposta finché non la si corregge, e riempirebbe
     * la riga da sola.
     */
    public function handle(Request $richiesta, Closure $next): Response
    {
        /** @var Response $risposta */
        $risposta = $next($richiesta);

        try {
            [$csp, $scartate] = self::dellaRisposta();
        } catch (Throwable $errore) {
            // Dell'errore solo il nome della classe: il suo messaggio può portare qualunque cosa.
            [$csp, $scartate] = [self::CSP, ['la CSP non si è composta ('.get_debug_type($errore).'): esce quella di tutti']];
        }

        try {
            // Senza includeSubDomains né preload: gli altri indirizzi del dominio non sono di questo servizio.
            $risposta->headers->set('Strict-Transport-Security', 'max-age=31536000');
            [$sue, $nonInviabili] = self::giaNellaRisposta($risposta, $csp);
            $scartate = [...$nonInviabili, ...$scartate];
            $risposta->headers->set('Content-Security-Policy', [...$sue, $csp]);
            // Una risposta che ne chiede una più stretta la tiene, se è il suo unico valore: il rimando dell'ingresso di zr-auth
            // porta il codice nell'indirizzo, ed è `no-referrer`.
            if ($risposta->headers->all('referrer-policy') !== ['no-referrer']) {
                $risposta->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
            }
            $risposta->headers->set('Permissions-Policy', self::PERMESSI);
            $risposta->headers->set('X-Content-Type-Options', 'nosniff');
        } catch (Throwable) {
            // La risposta esce com'è.
        }

        if ($scartate !== []) {
            try {
                Log::warning(self::avviso($scartate));
            } catch (Throwable) {
                // Un log che non scrive non ferma la risposta; e l'avviso non passa dal gestore delle eccezioni di Laravel, che
                // può lanciare a sua volta.
            }
        }

        return $risposta;
    }

    /**
     * Le CSP che la risposta porta già, e che restano: ogni valore com'è, nel suo ordine. Non restano un valore vuoto, che non
     * è una CSP, e uno uguale a quella del modulo, che esce una volta sola (il middleware passato due volte sulla stessa
     * risposta). E non resta un valore che non si può mandare (nonSiPuoMandare): quello è uno scarto, e di lui l'avviso dice
     * il tipo, mai il valore. Al posto del primo scarto va la politica più stretta, una volta sola per risposta, e non se la
     * risposta la porta già uguale, scritta dal suo codice: allora resta dov'è. (Al secondo passaggio del middleware non c'è
     * più niente da scartare.)
     *
     * @return array{list<mixed>, list<string>} le CSP che restano, e gli scarti
     */
    private static function giaNellaRisposta(Response $risposta, string $csp): array
    {
        /** @var list<mixed> $valori Symfony li dice testi, ma non lo impone: un valore di un altro tipo, se si può mandare, resta com'è. */
        $valori = $risposta->headers->all('Content-Security-Policy');

        $restano = [];
        $scartate = [];
        $posto = null;
        foreach ($valori as $valore) {
            if (is_string($valore) ? trim($valore) === '' || $valore === $csp : $valore === null) {
                continue;
            }
            $perche = self::nonSiPuoMandare($valore);
            if ($perche === null) {
                $restano[] = $valore;
            } else {
                $posto ??= count($restano);
                $scartate[] = 'risposta: una sua CSP '.$perche.' ('.get_debug_type($valore).'), sostituita dalla più stretta';
            }
        }

        if ($posto !== null && ! in_array(self::PIU_STRETTA, $restano, true)) {
            array_splice($restano, $posto, 0, [self::PIU_STRETTA]);
        }

        return [$restano, $scartate];
    }

    /**
     * Perché PHP all'invio non saprebbe scrivere questo valore in un'intestazione, o `null` se lo sa scrivere. Symfony lo
     * concatena al nome: su un oggetto che non si legge come testo PHP lancia; su una lista avvisa, e `header()` avvisa su un
     * a capo o un byte nullo, e Laravel di ogni avviso fa un'eccezione. Succederebbe fuori dai middleware: un 500 senza
     * intestazioni. Come `header()`, non guarda gli spazi e gli a capo in fondo al testo, che all'invio taglia: una CSP che
     * finisce con un a capo si può mandare, e resta.
     *
     * Di un oggetto si guarda il testo di questa lettura, e l'oggetto resta lo stesso: all'invio Symfony lo rilegge. È una
     * lettura in più di quelle della v1.7.0: un `__toString()` che non dà sempre lo stesso testo può passare di qui e fermare
     * l'invio, anche con un testo che alla prima lettura si poteva mandare.
     */
    private static function nonSiPuoMandare(mixed $valore): ?string
    {
        if (is_array($valore)) {
            return 'non si può leggere come testo';
        }
        try {
            $testo = (string) $valore;
        } catch (Throwable) {
            // Un oggetto senza `__toString()`, o il cui `__toString()` lancia. Dell'errore non si dice niente.
            return 'non si può leggere come testo';
        }

        return strpbrk(rtrim($testo, " \t\n\v\f\r"), "\r\n\0") === false ? null : 'ha un a capo in mezzo o un byte nullo';
    }

    /**
     * La pagina che risponde a questa richiesta chiede, in più, le sorgenti di un insieme che il modulo ha dichiarato in
     * `zr-core.csp_pagine`. Dice solo il nome: le origini stanno nella configurazione, e un nome che lì non c'è non aggiunge
     * niente. Il nome si scrive nel codice, non si prende dalla richiesta. Vale per la risposta a questa richiesta sola, e
     * chiamata due volte vale l'ultimo nome. Il nome sta sulla richiesta del container, non su quella che ha in mano il
     * controller: una FormRequest è una copia, e il middleware non la vedrebbe.
     */
    public static function perLaPagina(string $nome): void
    {
        request()->attributes->set(self::PAGINA, $nome);
    }

    /**
     * La pagina pubblica che risponde a questa richiesta si lascia incorniciare dalle origini date, e da nessun'altra: `frame-ancestors`
     * le porta al posto di `'none'`. Le origini sono dati (il sito del cliente), non configurazione: per questo si danno a runtime, e
     * per questo l'avviso di uno scarto non ne dice il valore. Entra un'origine `https://` scritta per intero, come per le altre
     * direttive, ma non `'self'`; al più MAX_CORNICI, nell'ordine dato e una volta sola. Nessuna valida, o nessuna data: `'none'`.
     * Vale solo se la richiesta non ha la sessione di una persona né un gettone (conPersona): con quelli resta `'none'`, sempre. Vale
     * per la risposta a questa richiesta sola, e chiamata due volte vale l'ultima. Sta sulla richiesta del container, come perLaPagina.
     *
     * @param  array<mixed>  $origini
     */
    public static function incorniciabileDa(array $origini): void
    {
        request()->attributes->set(self::CORNICI, $origini);
    }

    /**
     * La pagina pubblica che risponde a questa richiesta si lascia incorniciare da ogni sito `https://`: `frame-ancestors https:` al
     * posto di `'none'`. Il modulo la sceglie rotta per rotta, per una pagina fatta per stare nel sito di chiunque (un calendario di
     * Bookings incorniciato da un cliente che non ha detto i suoi siti); dai siti http e dagli schemi diversi resta chiusa. Come
     * incorniciabileDa vale solo se la richiesta non ha la sessione di una persona né un gettone (conPersona): con quelli resta
     * `'none'`, sempre. Vale per la risposta a questa richiesta sola, e fra le due chiamate vale l'ultima.
     */
    public static function incorniciabileDaOgniSito(): void
    {
        request()->attributes->set(self::CORNICI, self::OGNI_SITO);
    }

    /**
     * Se un'origine entra in `frame-ancestors` con incorniciabileDa: `https://` scritta per intero, come nelle altre direttive, e non
     * `'self'`. Il modulo la chiama quando il cliente salva i suoi siti, perché uno scritto male non resti un avviso a ogni visita.
     */
    public static function puoIncorniciare(string $origine): bool
    {
        return $origine !== "'self'" && self::ammessa($origine);
    }

    /**
     * Le origini che possono incorniciare la risposta a questa richiesta, già scritte per `frame-ancestors`, o null per `'none'`; e gli
     * scarti, senza i valori; `https:` con incorniciabileDaOgniSito. Senza nessuna delle due chiamate, o con una persona nella richiesta, null e nessuno scarto.
     *
     * @return array{0: ?string, 1: list<string>}
     */
    private static function cornici(): array
    {
        $richiesta = request();
        if (! $richiesta->attributes->has(self::CORNICI) || self::conPersona($richiesta)) {
            return [null, []];
        }

        $date = $richiesta->attributes->get(self::CORNICI);
        if ($date === self::OGNI_SITO) {
            return [self::OGNI_SITO, []];
        }
        if (! is_array($date)) {
            return [null, ['cornici: le origini non sono una lista ('.get_debug_type($date).')']];
        }

        // Le origini come chiavi: una volta sola senza cercarle in una lista. Oltre MAX_CORNICI si contano e basta.
        $origini = [];
        $oltre = 0;
        $scartate = [];
        foreach ($date as $origine) {
            if (! is_string($origine)) {
                $scartate[] = 'cornici: un\'origine non è un testo ('.get_debug_type($origine).')';
            } elseif (! self::puoIncorniciare($origine)) {
                $scartate[] = 'cornici: un\'origine non ammessa';
            } elseif (isset($origini[$origine])) {
                continue;
            } elseif (count($origini) < self::MAX_CORNICI) {
                $origini[$origine] = true;
            } else {
                $oltre++;
            }
        }
        if ($oltre > 0) {
            $scartate[] = 'cornici: '.$oltre.' origini oltre le '.self::MAX_CORNICI;
        }

        return [$origini === [] ? null : implode(' ', array_keys($origini)), $scartate];
    }

    /**
     * Se la richiesta porta la sessione di una persona o un gettone: un'intestazione `Authorization`, o nella sessione lo stato di
     * zr-auth (una persona, un ospite, lo staff, un ingresso a metà). La sessione si legge a fine richiesta: una che la richiesta ha
     * chiuso o cambiato lì non c'è più, ma zr-auth lo segna sulla richiesta (Sessione::MIE, Sessione::TARDIVA), e vale come persona.
     * Nel dubbio sì: se la sessione non si legge, la pagina resta non incorniciabile.
     */
    private static function conPersona(Request $richiesta): bool
    {
        if ($richiesta->headers->has('Authorization')
            || $richiesta->attributes->has(Sessione::MIE)
            || $richiesta->attributes->has(Sessione::TARDIVA)) {
            return true;
        }
        try {
            if (! $richiesta->hasSession()) {
                return false;
            }
            $sessione = $richiesta->session();

            return $sessione->has(Sessione::CHIAVE) || $sessione->has(Ingresso::CHIAVE);
        } catch (Throwable) {
            return true;
        }
    }

    /**
     * La CSP di una risposta: quella di tutti, più ciò che il modulo aggiunge per sempre, più ciò che la pagina aggiunge per
     * sé. Le direttive escono nell'ordine di ORDINE, e una senza sorgenti non esce; dentro una direttiva prima le parole fra
     * apici e poi le origini, ognuna una volta sola e nell'ordine in cui sono dichiarate: tutti, modulo, pagina. Non lancia:
     * ciò che non ha la forma attesa è scartato.
     *
     * @internal un frontend scrive le sue sorgenti nella configurazione: questa funzione la chiama la classe
     *
     * @param  mixed  $delModulo  una mappa direttiva → lista di sorgenti
     * @param  mixed  $dellaPagina  lo stesso, per una pagina sola
     * @return array{0: string, 1: list<string>} la CSP, e ciò che è stato scartato: di chi era, la direttiva, il motivo
     */
    public static function componi(mixed $delModulo = [], mixed $dellaPagina = []): array
    {
        $direttive = [];
        foreach (explode('; ', self::CSP) as $direttiva) {
            $sorgenti = explode(' ', $direttiva);
            $direttive[array_shift($sorgenti)] = $sorgenti;
        }

        $scartate = [];
        foreach (['modulo' => $delModulo, 'pagina' => $dellaPagina] as $diChi => $aggiunte) {
            if (! is_array($aggiunte)) {
                $scartate[] = $diChi.': le aggiunte non sono una mappa di direttive ('.get_debug_type($aggiunte).')';

                continue;
            }
            foreach ($aggiunte as $nome => $sorgenti) {
                $dove = $diChi.', '.self::ritaglio((string) $nome).': ';
                if ($diChi === 'modulo' && in_array($nome, self::SOLO_PER_UNA_PAGINA, true)) {
                    $scartate[] = $dove.'si allarga solo per una pagina con nome';
                } elseif (! in_array($nome, self::ESTENDIBILI, true) && ! in_array($nome, self::SOLO_PER_UNA_PAGINA, true)) {
                    $scartate[] = $dove.'a questa direttiva non si aggiungono sorgenti';
                } elseif (! is_array($sorgenti)) {
                    $scartate[] = $dove.'le sorgenti non sono una lista ('.get_debug_type($sorgenti).')';
                } else {
                    foreach ($sorgenti as $sorgente) {
                        if (! is_string($sorgente)) {
                            $scartate[] = $dove.'una sorgente non è un testo ('.get_debug_type($sorgente).')';
                        } elseif ($sorgente === self::BLOB) {
                            if ($diChi === 'pagina' && $nome === 'img-src') {
                                $direttive[$nome][] = $sorgente;
                            } else {
                                $scartate[] = $dove.'blob: entra solo in img-src di una pagina con nome';
                            }
                        } elseif (! self::ammessa($sorgente)) {
                            $scartate[] = $dove.'sorgente non ammessa «'.self::ritaglio($sorgente).'»';
                        } else {
                            $direttive[$nome][] = $sorgente;
                        }
                    }
                }
            }
        }

        $pezzi = [];
        foreach (self::ORDINE as $nome) {
            $sorgenti = array_values(array_unique($direttive[$nome] ?? []));
            if ($sorgenti === []) {
                continue;
            }
            $fraApici = array_filter($sorgenti, fn (string $sorgente) => $sorgente[0] === "'");
            $pezzi[] = $nome.' '.implode(' ', [...$fraApici, ...array_diff($sorgenti, $fraApici)]);
        }

        return [implode('; ', $pezzi), $scartate];
    }

    /**
     * La CSP della risposta a questa richiesta, da ciò che il modulo ha scritto nella configurazione e dal nome che la pagina
     * ha dato, se l'ha dato. Una chiave che manca vale come vuota (una configurazione messa in cache prima di questa
     * versione). Un insieme che non è una mappa, un nome che non è un testo o che il modulo non ha dichiarato non aggiungono
     * niente e tornano fra gli scarti: senza il nome, che può essere arrivato dalla richiesta.
     *
     * @return array{0: string, 1: list<string>} la CSP, e ciò che è stato scartato
     */
    private static function dellaRisposta(): array
    {
        $pagine = config('zr-core.csp_pagine', []);
        $nome = request()->attributes->get(self::PAGINA);
        $dellaPagina = [];
        $scartate = [];

        if (! is_array($pagine)) {
            $scartate[] = 'pagine: zr-core.csp_pagine non è una mappa di insiemi ('.get_debug_type($pagine).')';
        } elseif ($nome !== null && ! is_string($nome)) {
            $scartate[] = 'pagina: il nome dell\'insieme non è un testo ('.get_debug_type($nome).')';
        } elseif ($nome !== null && ! array_key_exists($nome, $pagine)) {
            $scartate[] = 'pagina: il nome chiesto non è fra gli insiemi di zr-core.csp_pagine';
        } elseif ($nome !== null) {
            $dellaPagina = $pagine[$nome];
        }

        [$csp, $dallaComposizione] = self::componi(config('zr-core.csp', []), $dellaPagina);
        [$cornici, $dalleCornici] = self::cornici();
        if ($cornici !== null) {
            $csp = str_replace("frame-ancestors 'none'", 'frame-ancestors '.$cornici, $csp);
        }

        return [$csp, [...$dallaComposizione, ...$scartate, ...$dalleCornici]];
    }

    /**
     * La riga d'avviso di una risposta: quanti scarti, e i primi (handle mette davanti quelli della risposta). Ogni scarto
     * sta su una riga, e viene dalla configurazione, dal codice o dal tipo di un valore della risposta: mai dalla richiesta,
     * né dal valore.
     *
     * @param  list<string>  $scartate
     */
    private static function avviso(array $scartate): string
    {
        $altri = count($scartate) - self::SCARTI_NELL_AVVISO;

        return 'zr-core, intestazioni di sicurezza: scartato dalla CSP ('.count($scartate).') — '
            .implode(' · ', array_slice($scartate, 0, self::SCARTI_NELL_AVVISO))
            .($altri > 0 ? ' · e altri '.$altri : '');
    }

    /**
     * Una sorgente che un modulo o una pagina possono aggiungere: `'self'`, o un'origine https scritta per intero — un nome
     * di dominio in minuscolo con almeno un punto e, se c'è, una porta fra 1 e 65535 senza zeri davanti. Non un indirizzo IP
     * (l'ultima etichetta è di sole lettere), non punycode (`xn--`); etichette di 63 caratteri al più, 253 in tutto. Niente
     * schemi interi, jolly, percorsi, altre parole fra apici: vale solo ciò che è scritto esattamente così.
     */
    private static function ammessa(string $sorgente): bool
    {
        if ($sorgente === "'self'") {
            return true;
        }
        // 270 byte: lo schema, i 253 del nome e la porta. Una sorgente più lunga non arriva all'espressione regolare.
        if (strlen($sorgente) > 270
            || preg_match('~\Ahttps://((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63})(?::([1-9][0-9]{0,4}))?\z~', $sorgente, $pezzi) !== 1) {
            return false;
        }

        return strlen($pezzi[1]) <= 253
            && ! str_contains('.'.$pezzi[1], '.xn--')
            && (! isset($pezzi[2]) || (int) $pezzi[2] <= 65535);
    }

    /** Un pezzo di un valore scartato, per l'avviso: 60 byte al più, e solo caratteri ASCII che si stampano (mai un a capo). */
    private static function ritaglio(string $testo): string
    {
        return preg_replace('/[^\x20-\x7E]/', '?', substr($testo, 0, 60)).(strlen($testo) > 60 ? '…' : '');
    }
}
