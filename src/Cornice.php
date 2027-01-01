<?php

namespace Zeiras\Core;

use Illuminate\Foundation\ViteException;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\HtmlString;
use LogicException;
use RuntimeException;
use Throwable;
use Zeiras\Auth\Api;
use Zeiras\Auth\Errori\BackofficeNonRisponde;
use Zeiras\Auth\Errori\ErroreApi;
use Zeiras\Auth\Persona;
use Zeiras\Auth\Sessione;
use Zeiras\Core\Http\FotoDellaCornice;

/**
 * I dati della cornice per la pagina del frontend: chi è la persona, la sua lingua, il workspace in cui è entrata, lo stato
 * delle app in quel workspace, le aziende della persona coi loro workspace e le notifiche non lette nel workspace. Si leggono
 * dalla sessione di zr-auth e dal backoffice: app.elenca (GET /v1/app) e io.mostra (GET /v1/io) col gettone del workspace,
 * io.aziende.elenca (GET /v1/io/aziende) e io.workspace.elenca (GET /v1/io/workspace) col gettone della persona; il gettone
 * resta nella sessione. Il frontend li condivide con la pagina (con Inertia, nel suo `share()`), e la `Cornice` di
 * resources/js li riceve in `dati`.
 *
 * La lingua e il nome della sessione sono quelli dell'ingresso: un cambio fatto dopo nel profilo non ci arriva da solo. Per
 * questo a ogni lettura la risposta di io.mostra, che la cornice legge già per le non lette, va a `Sessione::aggiorna` di
 * zr-auth (dalla 0.12), che mette nella sessione la lingua e il nome del profilo che prende (dalla 0.12.63 anche l'email;
 * la lingua, dalla 0.12.12, solo se è una di Zeiras; e dalla `v2.11.4` non quella di una lettura più vecchia di quella che l'ha confermata:
 * `conLaLinguaRicordata()`), e i dati li portano da quella stessa lettura.
 * Un modulo che mette la lingua della pagina prima del controller la prende da `lingua()`, che fa quella stessa lettura: in una
 * richiesta io.mostra si legge una volta per tutte e due (vedi `lettura()`); e dalla `v2.15.0` la lettura di `lingua()` riuscita
 * resta nella sessione per la richiesta rimandata della stessa pagina, dove `dopo()` la usa una volta (`perLaRimandata()`).
 *
 * Ogni lettura porta un segno, `aggiornati_il`: l'istante in cui è cominciata. La `Cornice` lo confronta con quello dei dati
 * che ha e con gli istanti delle due rotte delle notifiche, e non torna a dati letti prima: per questo la sua forma è una
 * sola, quella di `Segno::adesso()`, che `segno()` di resources/js/servizi.ts riconosce; in un'altra forma nel browser
 * varrebbe «senza segno», in silenzio. E i dati di due letture non sono mai uguali, nemmeno quando niente è cambiato:
 * Inertia, in una visita alla stessa pagina, ridà l'oggetto di prima per i dati uguali in profondità, e senza segno la
 * campanella resterebbe al numero di prima.
 */
final class Cornice
{
    /** Dove sta, fra gli attributi della richiesta, la lettura di io.mostra che `lingua()` e `dati()` hanno in comune. */
    private const LETTURA = 'zr-core.io-mostra';

    /** Dove sta, nella sessione, l'assistenza letta da accessi.corrente.mostra per l'accesso della sessione (dalla `v4.22.0`). */
    private const ASSISTENZA = 'zr-core.assistenza';

    /** Dove sta, fra gli attributi della richiesta, la lettura di io.mostra del cliente che `linguaDelCliente()` e `datiDelCliente()` hanno in comune. */
    private const LETTURA_DEL_CLIENTE = 'zr-core.io-mostra-del-cliente';

    /**
     * Il segno della lingua, nella sessione: di chi è (l'id della persona) e l'inizio della lettura di io.mostra che ha
     * confermato la sua lingua. Sta nella sessione e non sulla richiesta: `subito()` lo dà in una richiesta che non legge.
     */
    private const LINGUA = 'zr-core.lingua';

    /**
     * La lettura di io.mostra riuscita che `lingua()` ha fatto per la pagina, nella sessione, per la richiesta rimandata della
     * stessa pagina (dalla `v2.15.0`): `dopo()` la prende una volta sola, e la toglie che la usi o no (`perLaRimandata()`).
     */
    private const RIMANDATA = 'zr-core.io-mostra-rimandata';

    /** Il primo istante che la forma dei segni può dire, l'inizio dell'anno 0000: il segno di `ridotta()` senza una lettura. */
    private const IL_PIU_VECCHIO = '0000-01-01T00:00:00.000000Z';

    /** Il momento di una foto più lungo che i dati portano (un istante ISO 8601 ne ha una trentina): oltre, senza foto. */
    private const FOTO_IL_PIU_LUNGO = 64;

    /** Fino a quanti secondi dal suo segno la lettura tenuta per la richiesta rimandata vale. */
    private const SECONDI_DELLA_RIMANDATA = 10;

    /**
     * La cache dei dati della cornice nella sessione (dalla `v5.37.0`, voce #4715): le letture di `dati()` dopo io.mostra — app.elenca,
     * io.aziende.elenca, io.workspace.elenca — di una persona in un workspace e in un accesso. io.mostra non ci sta dalla `v5.93.0`
     * (voce #5078): tema, lingua e non lette cambiati in un altro modulo si vedono alla pagina dopo. Fra gli attributi della
     * richiesta, la stessa chiave dice che in questa richiesta la cache non vale più (`dimentica()`, o già usata).
     */
    private const CACHE = 'zr-core.cache-della-cornice';

    /** Fra gli attributi della richiesta: una `dati()` ha preso le tre letture dalla cache (per `risposta_il` di `dopo()`). */
    private const DALLA_CACHE = 'zr-core.dati-dalla-cache';

    /** Il tema della persona come lo vuole `data-theme` (voce #4820), per ciò che io.mostra dà in `utente.tema`. */
    private const TEMA_PER_DATA_THEME = ['chiaro' => 'light', 'scuro' => 'dark', 'sistema' => 'system'];

    /** I valori che `tema()` può dare. */
    private const TEMI = ['light', 'dark', 'system'];

    /** Il tema senza una lettura che lo dica: segue il sistema. */
    private const TEMA_DI_RIPIEGO = 'system';

    /** Per quanti secondi, sull'orologio di questo server, la cache vale: oltre, le tre letture si rifanno. */
    private const SECONDI_DELLA_CACHE = 60;

    /** La lingua che sta nel JS d'ingresso della cornice e quella del ripiego, dai nomi dei file di resources/lingue (dalla `v4.4.0`). */
    private const LINGUA_DELL_INGRESSO = 'it';

    private const LINGUA_DEL_RIPIEGO = 'en';

    /** La forma di una lingua: due o tre lettere, poi parti di lettere e cifre unite da `-` o `_` (`it`, `pt-BR`, `zh-Hans-CN`). */
    private const FORMA_DI_UNA_LINGUA = '/\A[A-Za-z]{2,3}(?:[-_][A-Za-z0-9]{1,8})*\z/';

    /**
     * I colori di un workspace che il selettore mostra: i toni che il design system ammette per un workspace, gli stessi di
     * `tonoDelWorkspace` (resources/js/tono.ts). Il backoffice ha anche `neutral`, che vale «nessun colore scelto».
     */
    private const TONI_DI_UN_WORKSPACE = ['pine', 'citrus', 'coral', 'sky', 'plum'];

    /**
     * null senza una sessione entrata in un workspace: la pagina non ha un workspace, e il backoffice non si chiama. Il
     * workspace è quello del gettone, mai quello dell'indirizzo. Un backoffice che non risponde lancia BackofficeNonRisponde
     * (zr-auth), e così un elenco che la cornice non sa leggere (dalla `v2.17.0`, `testi()`): mai una lista di app vuota, che farebbe «Presto» di ogni prodotto, né un elenco di aziende vuoto o zero non
     * lette.
     *
     * Con una sola eccezione, che non è un guasto: se a una delle letture il backoffice risponde 403 `accettazione_richiesta`
     * (la persona non ha ancora accettato i documenti legali in vigore: vedi Accettazione) i dati escono ridotti — lingua,
     * persona e workspace della sessione, nessuna app, nessuna azienda, zero non lette, il segno — e portano in più
     * `accettazione_richiesta: true`, in fondo. La chiave c'è solo lì, mai a `false`: i dati di chi ha accettato sono quelli
     * di sempre. Con quella chiave la lista di app vuota non dice «Presto» di ogni prodotto: dice che il backoffice non le
     * ha date. Dopo quel 403 il backoffice non si chiama più.
     *
     * `aggiornati_il` è l'istante in cui la lettura comincia, preso prima di chiamare il backoffice (i dati sono almeno
     * freschi quanto il segno), nella forma di `Segno::adesso()`: in UTC qualunque sia il fuso dell'applicazione, coi
     * microsecondi sempre a sei cifre e `Z` in fondo (`2026-10-09T21:31:05.123456Z`), così due segni si ordinano anche come
     * stringhe. Le non lette si contano per prime, subito dopo il segno: è il numero che la cornice confronta col segno, e
     * contato dopo le altre letture sarebbe più fresco del suo segno di tre chiamate. Se in questa richiesta `lingua()` ha già
     * letto io.mostra, le non lette e il segno sono quelli di quella lettura, che non si rifà: il segno resta l'istante preso
     * prima di contarle. Una seconda `dati()` nella stessa richiesta rilegge tutto, col suo segno. Nella richiesta rimandata
     * la lettura di `lingua()` può essere quella della pagina (`dopo()`, dalla `v2.15.0`).
     *
     * La lingua e il nome sono quelli della sessione riletta dopo `Sessione::aggiorna`, mai quelli di io.mostra presi da qui:
     * che cosa vale lo decide zr-auth (i dati di un'altra persona e un valore vuoto non entrano), e i dati della cornice non
     * dicono altro dalla sessione. Workspace e ruolo restano quelli dell'ingresso; l'email anche fino alla zr-auth 0.12.62, e
     * dalla 0.12.63 `Sessione::aggiorna` mette anche lei (il cambio dell'email di zr-home): `persona.email` è sempre quella della
     * sessione riletta, e StessaPersona la confronta da lì.
     *
     * Accanto all'email la persona porta l'impronta di zr-auth (`Persona::impronta()`, dalla `v2.20.0`; anche in `subito()`): un
     * HMAC dell'id, né l'id né l'email, null per una sessione senza id o con un id che non è un testo non vuoto (dalla `v2.21.1`
     * StessaPersona dà 409 a quest'ultima). La cornice la manda in `X-Zr-Persona`, e StessaPersona la
     * confronta: un'email passata da un account a un altro non basta più a una scheda rimasta aperta. Non va mai a schermo.
     *
     * Dalla `v4.1.0`, se la persona ha una foto e i dati non sono ridotti, la persona porta anche `foto`: l'indirizzo della rotta
     * della foto (`/cornice/foto`, FotoDellaCornice) col `?v=` di `utente.foto_aggiornata_il` della stessa lettura di
     * io.mostra. Senza foto la chiave non c'è. `subito()` non la porta: non legge il backoffice.
     *
     * Dalla `v4.22.0` (#2909), se il gettone è di assistenza — lo staff è entrato con «Accedi come» (zr-backoffice #2914) —, dopo il
     * segno c'è `assistenza`: la persona assistita (nome, cognome o null, email) e `sola_lettura`, da accessi.corrente.mostra (GET
     * /v1/accessi/corrente), letta col gettone del workspace una volta per sessione e tenuta nella sessione (`assistenza()`). Per
     * ogni altro gettone la chiave non c'è, nemmeno null. Né l'id dell'assistenza né chi la fa escono. La lettura è l'ultima, dopo
     * le aziende; dopo il 403 `accettazione_richiesta` non parte, e i dati ridotti portano l'assistenza solo se è già stata letta,
     * prima di `accettazione_richiesta`. Una risposta che la cornice non sa leggere è BackofficeNonRisponde, mai «non è
     * un'assistenza», e non resta nella sessione: la pagina dopo rilegge.
     *
     * @return array{lingua: string, persona: array{nome: string, email: string, impronta: string|null, foto?: string}, workspace: array{nome: string, slug: string}, prodotti: array<string, string>, aziende: list<array{id: string, nome: string, workspace: list<array{id: string, nome: string, slug: string, colore?: string}>, nuovo_workspace: bool}>, non_lette: int, tema?: array{sfondo: string|null, principale: string|null}|array{pronto: string}, moduli?: string, persone?: string, ospite?: true, aggiornati_il: string, assistenza?: array{persona: array{nome: string, cognome: string|null, email: string}, sola_lettura: bool}, accettazione_richiesta?: true}|null
     */
    public static function dati(): ?array
    {
        self::tenuta();
        $utente = Sessione::utente();
        $workspace = Sessione::workspace();

        if ($utente === null || $workspace === null) {
            return null;
        }

        $lettura = self::lettura($utente, $workspace, true);
        $esito = $lettura['esito'];

        // La lettura fallita di `lingua()`, che non lancia, è ancora un errore per i dati: lo stesso, senza rileggere. Il 403
        // `accettazione_richiesta` no: i dati escono ridotti.
        if (! is_int($esito) && ! Accettazione::richiesta($esito)) {
            throw $esito;
        }

        // Se intanto la sessione è scaduta zr-auth non dà più la persona, e la lettura dopo lancia GettoneRifiutato prima che
        // la persona serva: il ripiego su quella letta all'inizio tiene `$utente` un array qualunque sia l'ordine delle letture
        // (`Sessione::utente()` può dare null). Oggi nessun test lo distingue, e l'analisi statica non lo chiede.
        $utente = Sessione::utente() ?? $utente;

        // Le tre letture dopo io.mostra dalla cache di una pagina di prima, con le non lette di questa lettura (voce #5078); se no
        // dal backoffice, e nella cache. Con io.mostra fallito niente: né la cache né le tre letture.
        $letti = null;
        if (is_int($esito)) {
            $inCache = self::dallaCache($lettura['di']);
            $letti = $inCache === null ? self::appEAziende($esito, $workspace['slug']) : [...$inCache, 'non_lette' => $esito];
            request()->attributes->set(self::DALLA_CACHE, $inCache !== null);
            if ($inCache === null && $letti !== null) {
                self::nellaCache($lettura, $letti);
            }
        }

        return [
            'lingua' => $utente['lingua'],
            'persona' => ['nome' => $utente['nome'], 'email' => $utente['email'], 'impronta' => Persona::impronta(), ...($letti === null ? [] : self::foto($lettura['foto'], $lettura['di'][0]))],
            'workspace' => ['nome' => $workspace['nome'], 'slug' => $workspace['slug']],
            ...($letti ?? ['prodotti' => [], 'aziende' => [], 'non_lette' => 0]),
            ...($letti === null ? [] : self::moduli($workspace['slug'])),
            ...($letti === null ? [] : self::persone($workspace['slug'])),
            ...self::ospite(),
            'aggiornati_il' => $lettura['segno'],
            ...self::assistenza($letti !== null),
            ...($letti === null ? ['accettazione_richiesta' => true] : []),
        ];
    }

    /**
     * La parte dei dati che sta nella sessione — lingua, persona, workspace —, per il frontend che non vuole aspettare il
     * backoffice prima del primo disegno (dalla `v2.1.0`): il resto lo dà `dopo()`, che può arrivare più tardi. Non chiama mai
     * il backoffice, nemmeno per rileggere la lingua: lingua e nome (e dalla zr-auth 0.12.63 l'email) sono quelli dell'ingresso finché una `dopo()`, una
     * `dati()` o una `lingua()` non hanno riletto io.mostra, e dalla richiesta dopo sono quelli nuovi (la lingua no, se quella
     * lettura era più vecchia di quella che l'ha confermata: `conLaLinguaRicordata()`). null senza sessione o
     * senza workspace, come `dati()`.
     *
     * In fondo c'è il segno della sessione, `sessione_il` (dalla `v2.3.0`): l'istante in cui lingua e persona sono state lette.
     * Nel browser dice se questi dati sono più vecchi di chi la cornice mostra: una pagina ripresa dalla cronologia con
     * Indietro porta il `subito` di allora, e non riporta a schermo la persona di allora.
     *
     * Dopo c'è il segno della lingua, `lingua_il` (dalla `v2.11.0`): l'istante in cui è cominciata la lettura di io.mostra che ha
     * confermato la lingua della sessione per questa persona, ricordato nella sessione, mai quello di adesso. Un `subito`
     * riletto mentre `dopo` è in lettura porta la sessione di adesso e la lingua di prima: col segno di adesso varrebbe nel
     * browser sopra la lingua nuova. Senza una lettura che l'abbia confermata, o se quella era di un'altra persona, non c'è.
     *
     * In fondo, dalla `v4.22.0`, `assistenza` come nei dati, se una pagina di prima l'ha già letta per questo accesso: `subito()`
     * non la legge.
     *
     * Prima del segno della sessione, dalla `v5.157.0` (#5405), `ospite` come nei dati: il ruolo è nella sessione, e la cornice in
     * attesa non mostra all'ospite la Dashboard né il nome «Home», che con `dopo` sparirebbero.
     *
     * @return array{lingua: string, persona: array{nome: string, email: string, impronta: string|null}, workspace: array{nome: string, slug: string}, ospite?: true, sessione_il: string, lingua_il?: string, assistenza?: array{persona: array{nome: string, cognome: string|null, email: string}, sola_lettura: bool}}|null
     */
    public static function subito(): ?array
    {
        $utente = Sessione::utente();
        $workspace = Sessione::workspace();

        self::tenuta();

        if ($utente === null || $workspace === null) {
            return null;
        }

        return [
            'lingua' => $utente['lingua'],
            'persona' => ['nome' => $utente['nome'], 'email' => $utente['email'], 'impronta' => Persona::impronta()],
            'workspace' => ['nome' => $workspace['nome'], 'slug' => $workspace['slug']],
            ...self::ospite(),
            'sessione_il' => Segno::adesso(),
            ...self::linguaIl(),
            ...self::assistenza(false),
        ];
    }

    /**
     * La parte dei dati che si legge dal backoffice: le stesse letture di `dati()`, e gli stessi dati, anche ridotti davanti
     * al 403 `accettazione_richiesta`. Dice di chi sono (dalla `v2.4.0`): porta lingua e persona come sono nella sessione
     * dopo quella lettura (la lingua e il nome riletti da io.mostra — la lingua no, se la lettura è più vecchia di quella che l'ha
     * confermata: vedi `conLaLinguaRicordata()` —; l'email, quella dell'ingresso fino alla zr-auth 0.12.62 e di io.mostra
     * dalla 0.12.63) e, in fondo, `sessione_il`, l'istante di quella lettura. Questi dati si leggono in una richiesta che
     * non è quella di `subito()`, e fra le due la sessione può essere passata a un'altra persona o a un altro workspace, da
     * un'altra scheda: nel browser lingua, persona, workspace e `sessione_il` di `dopo()` valgono su quelli di `subito()`
     * (dalla `v2.9.0` la lingua è quella del più recente dei due, con la stessa persona),
     * e i dati di una persona non stanno mai sotto il nome di un'altra. Se il backoffice non risponde — la
     * connessione, un 5xx, un 429; dalla `v2.17.0` anche un 404, un 409 o un 422, e una risposta che la cornice non sa leggere —
     * non lancia: dà `non_letti` col segno della lettura, lascia nel log una riga
     * d'avviso, e la cornice esce ridotta con un avviso suo invece di una pagina d'errore. Anche `non_letti` dice di chi è
     * (dalla `v2.7.0`): dopo `non_letti` e `aggiornati_il` porta lingua, persona e workspace come sono nella sessione dopo
     * il fallimento — letti come li legge `subito()`, senza un'altra chiamata al backoffice — e in fondo `sessione_il`. I due segni
     * sono quello della lettura di io.mostra di questa richiesta — l'istante in cui è cominciata, come nei dati riusciti,
     * anche se l'ha fatta `lingua()` — e non quello in cui è fallita: un `non_letti` arrivato tardi non vale sopra i dati
     * di chi è entrato intanto. Niente di ciò che dà il backoffice. Così la cornice ridotta non
     * resta col nome di chi c'era prima. Se intanto la sessione è finita — chiusa, o col gettone scaduto — dà null come senza
     * sessione, e non scrive la riga nel log. Il segno `aggiornati_il` serve al browser come
     * quello dei dati: un `non_letti` più vecchio dei dati che la cornice ha (Indietro su una visita di prima) non la riduce. Ogni altro errore di /v1 passa com'è (un 403 dice che la persona non ha più accesso, e
     * la cornice ridotta lo nasconderebbe), e GettoneRifiutato pure: la sessione è finita, e lo tratta il frontend come con `dati()`. null senza sessione o senza workspace.
     *
     * In fondo, dopo `sessione_il`, c'è il segno della lingua, `lingua_il` (dalla `v2.11.0`), come in `subito()`: quello
     * ricordato per la persona della sessione, che la lettura di questa richiesta porta avanti solo se io.mostra ha risposto
     * per lei e la lettura è più avanti (`ricordaLaLingua()`); una lettura più vecchia lo lascia com'è, e dalla `v2.11.4` lascia
     * com'è anche la lingua (`conLaLinguaRicordata()`): lingua e segno restano una coppia. Niente se non c'è.
     * Anche in `non_letti`.
     *
     * @return array{lingua: string, persona: array{nome: string, email: string, impronta: string|null, foto?: string}, workspace: array{nome: string, slug: string}, prodotti: array<string, string>, aziende: list<array{id: string, nome: string, workspace: list<array{id: string, nome: string, slug: string, colore?: string}>, nuovo_workspace: bool}>, non_lette: int, tema?: array{sfondo: string|null, principale: string|null}|array{pronto: string}, moduli?: string, persone?: string, ospite?: true, aggiornati_il: string, assistenza?: array{persona: array{nome: string, cognome: string|null, email: string}, sola_lettura: bool}, accettazione_richiesta?: true, sessione_il: string, lingua_il?: string, risposta_il?: string}|array{non_letti: true, aggiornati_il: string, lingua: string, persona: array{nome: string, email: string, impronta: string|null}, workspace: array{nome: string, slug: string}, ospite?: true, sessione_il: string, lingua_il?: string, assistenza?: array{persona: array{nome: string, cognome: string|null, email: string}, sola_lettura: bool}}|null
     */
    public static function dopo(): ?array
    {
        // Se la lettura fallisce il suo segno è quello di quando è cominciata, come nei dati riusciti: il backoffice può
        // metterci secondi a non rispondere, e col segno della fine un `non_letti` in ritardo varrebbe nel browser sopra i
        // dati di chi è entrato intanto. Questo è il ripiego: di norma il segno è quello che `lettura()` tiene (sotto).
        $prima = Segno::adesso();
        self::perLaRimandata();

        try {
            $dati = self::dati();
        } catch (BackofficeNonRisponde|ErroreApi $errore) {
            // Un 404, un 409 o un 422 non parlano di accesso: sono la cornice ridotta come un 5xx (dalla `v2.17.0`). Ogni altro 4xx
            // passa: un 403 dice che la persona non ha più accesso, e la cornice ridotta lo nasconderebbe; un 401
            // `cliente_non_riconosciuto` è il frontend configurato male; uno che zr-core non conosce (un 410) non si indovina.
            if ($errore instanceof ErroreApi && $errore->stato < 500 && ! in_array($errore->stato, [404, 409, 422, 429], true)) {
                throw $errore;
            }

            // Se intanto la sessione è finita nessuna cornice esce ridotta: nel log niente.
            $ridotta = self::laRidotta($prima);
            if ($ridotta !== null) {
                self::avvisa($errore, 'dati della cornice: il backoffice non ha risposto (%s): la cornice esce ridotta');
            }

            return $ridotta;
        }

        if ($dati === null) {
            return null;
        }

        // La persona è stata letta con questi dati: il suo segno è il loro. Dati con le letture della cache di una pagina di prima
        // (dalla `v5.37.0`) hanno una parte letta prima, ma la risposta è di adesso: in fondo `risposta_il`, l'istante di questa
        // richiesta, con cui nel browser completano una cornice ridotta letta dopo di loro (dalla `v5.86.0`, voce #5038).
        return [...$dati, 'sessione_il' => $dati['aggiornati_il'], ...self::linguaIl(), ...(request()->attributes->get(self::DALLA_CACHE) === true ? ['risposta_il' => $prima] : [])];
    }

    /**
     * La cornice ridotta, `non_letti`, com'è nel ramo ridotto di `dopo()` (dalla `v2.18.0`): per il frontend che la vuole lui,
     * per esempio quando il 403 di `dopo()` si ripete dopo la ricarica. Non chiama il backoffice e non scrive nel log: la chiede
     * il frontend, non è un guasto che zr-core ha visto. Il segno, in `aggiornati_il` e in `sessione_il`, è quello della lettura
     * di io.mostra che questa richiesta ha usato — l'istante in cui è cominciata —, e senza una lettura il primo istante che la
     * forma dei segni può dire: una cornice ridotta non vale mai sopra dati veri arrivati dopo. null senza sessione o senza workspace.
     *
     * @return array{non_letti: true, aggiornati_il: string, lingua: string, persona: array{nome: string, email: string, impronta: string|null}, workspace: array{nome: string, slug: string}, ospite?: true, sessione_il: string, lingua_il?: string, assistenza?: array{persona: array{nome: string, cognome: string|null, email: string}, sola_lettura: bool}}|null
     */
    public static function ridotta(): ?array
    {
        return self::laRidotta(self::IL_PIU_VECCHIO);
    }

    /**
     * La cornice ridotta di `dopo()` e di `ridotta()`. Di chi è lo dice la sessione che questa richiesta ha in mano — con lingua e
     * nome riletti, se io.mostra aveva risposto —, mai un'altra chiamata a /v1; se intanto è finita — chiusa, o col gettone
     * scaduto — non è di nessuno: null come senza sessione. Il segno è quello della lettura di io.mostra di questa richiesta, che
     * `dati()` ha fatto o ha trovato già fatta da `lingua()` (il frontend che mette la lingua prima del controller): lo stesso che i
     * dati riusciti avrebbero; senza una lettura, `$ripiego`.
     *
     * @return array{non_letti: true, aggiornati_il: string, lingua: string, persona: array{nome: string, email: string, impronta: string|null}, workspace: array{nome: string, slug: string}, ospite?: true, sessione_il: string, lingua_il?: string, assistenza?: array{persona: array{nome: string, cognome: string|null, email: string}, sola_lettura: bool}}|null
     */
    private static function laRidotta(string $ripiego): ?array
    {
        $chi = self::subito();
        if ($chi === null) {
            return null;
        }

        $tenuta = request()->attributes->get(self::LETTURA);
        $segno = is_array($tenuta) ? $tenuta['segno'] : $ripiego;

        // Le due chiavi di sempre davanti, quelle della `v2.7.0` dopo, e `lingua_il` di `subito()` resta in fondo.
        return ['non_letti' => true, 'aggiornati_il' => $segno, ...$chi, 'sessione_il' => $segno];
    }

    /**
     * Ciò che dei dati si legge dopo io.mostra — lo stato di ogni app nel workspace (app.elenca) e le aziende della persona —,
     * con le non lette già contate. null se a una di quelle letture il backoffice risponde col 403 `accettazione_richiesta`
     * (Accettazione): da lì non lo si chiama più, e ciò che era già letto non esce.
     *
     * Dalla `v5.35.0` (voce #4701) dopo le non lette c'è `tema`, il tema del workspace della sessione, se ne ha uno valido
     * (`temaDelWorkspace()`): sta nella riga di io.workspace.elenca che la cornice legge già.
     *
     * @param  int<0, max>  $nonLette
     * @return array{prodotti: array<string, string>, aziende: list<array{id: string, nome: string, workspace: list<array{id: string, nome: string, slug: string, colore?: string}>, nuovo_workspace: bool}>, non_lette: int<0, max>, tema?: array{sfondo: string|null, principale: string|null}|array{pronto: string}}|null
     */
    private static function appEAziende(int $nonLette, string $slug): ?array
    {
        try {
            $prodotti = [];
            foreach (Api::workspace()->tutti('/v1/app') as $app) {
                [$codice, $stato] = self::testi($app, ['codice', 'stato'], 'GET /v1/app');
                $prodotti[$codice] = $stato;
            }

            $tema = [];
            $aziende = self::aziende($slug, $tema);

            return ['prodotti' => $prodotti, 'aziende' => $aziende, 'non_lette' => $nonLette, ...$tema];
        } catch (ErroreApi $errore) {
            if (Accettazione::richiesta($errore)) {
                return null;
            }

            throw $errore;
        }
    }

    /**
     * I dati della cornice di chi è solo cliente (dalla `v4.13.0`, voce #3319, da zr-home #3317): le pagine «Il mio spazio» di
     * zr-home, con la sessione dell'accesso anche senza workspace (design zr-account--il-mio-spazio). La persona e la lingua sono
     * quelle della sessione dopo `Sessione::aggiorna` con io.mostra, letto col gettone dell'accesso (Api::persona), che a
     * workspace, ruolo e non lette risponde null; la foto come in `dati()`; le aziende in cui la persona è membro, coi loro
     * workspace, come in `dati()` (la persona che è anche membro sceglie lì un suo workspace: schermata 13). Un workspace nella
     * sessione non conta, e nei dati non c'è: col suo gettone si legge solo l'assistenza, sotto. Le aziende di cui la persona è cliente non
     * ci sono ancora: aspettano zr-backoffice #3320. Dalla `v4.23.0` (#3398) `non_lette` è il numero delle sue notifiche da cliente
     * non lette, `notifiche_non_lette` della stessa lettura di io.mostra: un intero da 0 in su, e 0 quando il backoffice dà null,
     * non lo dà o dà altro (prima del #3323 a quel gettone dava null). Dalla `v4.14.0` (#3335), dopo una
     * `linguaDelCliente()` nella stessa richiesta usa la sua lettura di io.mostra, una volta, e i dati hanno il suo segno.
     *
     * `$lingua` è la lingua della pagina (dalla `v4.15.0`, voce #3341, Decisione 21833 di zr-pm): con il prefisso di lingua
     * nell'indirizzo (`/en/spazio/...`) la cornice segue il prefisso, e la dà il modulo, che il prefisso lo ha già letto. Senza,
     * o se non ha la forma di una lingua (vedi `inForma()`), è quella del profilo. La sessione non la prende: vale per la pagina.
     *
     * null senza sessione, senza chiamare il backoffice. Col 403 `accettazione_richiesta` i dati escono ridotti, come in
     * `dati()`: la persona della sessione senza foto, nessuna azienda, senza `non_lette` e con `accettazione_richiesta`. Ogni altro errore arriva a chi
     * chiama com'è, e una risposta di io.mostra senza la persona è BackofficeNonRisponde.
     *
     * Dalla `v4.35.0` (voce #3878, R3 della revisione della `v4.34.0`) in una sessione col solo gettone del workspace — quella di
     * un'assistenza: da zr-auth 0.12.141 `Sessione::entraInAssistenza` toglie l'accesso — dopo il segno c'è `assistenza`, come in
     * `dati()` e letta allo stesso modo (accessi.corrente.mostra col gettone del workspace, una volta per sessione, tenuta nella
     * sessione: `assistenza()`): lo staff che assiste un membro che è anche cliente e apre «Il mio spazio» vede la fascia. Il
     * backoffice apre un'assistenza solo in un workspace della persona: chi è solo cliente non si assiste. Con il gettone
     * dell'accesso nella sessione non è un'assistenza, e non si chiama. Coi dati ridotti l'assistenza c'è solo se già letta.
     *
     * @return array{lingua: string, persona: array{nome: string, email: string, impronta: string|null, foto?: string}, aziende: list<array{id: string, nome: string, workspace: list<array{id: string, nome: string, slug: string, colore?: string}>, nuovo_workspace: bool}>, non_lette?: int<0, max>, aggiornati_il: string, assistenza?: array{persona: array{nome: string, cognome: string|null, email: string}, sola_lettura: bool}, accettazione_richiesta?: true}|null
     */
    public static function datiDelCliente(?string $lingua = null): ?array
    {
        $utente = Sessione::utente();

        if ($utente === null) {
            return null;
        }

        $lettura = self::letturaDelCliente($utente, true);
        $segno = $lettura['segno'];

        try {
            if ($lettura['esito'] !== true) {
                throw $lettura['esito'];
            }
            $letti = ['foto' => $lettura['foto'], 'aziende' => self::aziende(), 'non_lette' => $lettura['non_lette']];
        } catch (ErroreApi $errore) {
            if (! Accettazione::richiesta($errore)) {
                throw $errore;
            }
            $letti = null;
        }

        $utente = Sessione::utente() ?? $utente;

        return [
            'lingua' => self::inForma($lingua) ?? $utente['lingua'],
            'persona' => ['nome' => $utente['nome'], 'email' => $utente['email'], 'impronta' => Persona::impronta(), ...($letti === null ? [] : self::foto($letti['foto'], $utente['id'] ?? null))],
            'aziende' => $letti['aziende'] ?? [],
            ...($letti === null ? [] : ['non_lette' => $letti['non_lette']]),
            'aggiornati_il' => $segno,
            ...(Sessione::accesso() === null && Sessione::workspace() !== null ? self::assistenza($letti !== null) : []),
            ...($letti === null ? ['accettazione_richiesta' => true] : []),
        ];
    }

    /**
     * La lingua della persona già aggiornata dal profilo, per il modulo che mette la lingua della pagina in un middleware,
     * prima del controller: legge io.mostra, lo dà a `Sessione::aggiorna` e risponde con la lingua della sessione, che cosa
     * vale lo decide zr-auth. Senza la riga la lingua letta dalla sessione prima di `dati()` è ancora quella dell'ingresso, e
     * dopo un cambio nel profilo la prima pagina esce con la cornice nella lingua nuova e il contenuto nella vecchia.
     *
     * null senza una sessione, o se la lingua della sessione non ha la forma di una lingua (FORMA_DI_UNA_LINGUA, 35 caratteri
     * al più): ciò che esce da qui va a `App::setLocale`, che su una barra, due punti di fila o un byte nullo lancia dopo aver
     * già scritto `app.locale`, e nella sessione una lingua malfatta può esserci: all'ingresso zr-auth ci mette la persona
     * com'è, e fino alla 0.12.11 `Sessione::aggiorna` prende da io.mostra ogni testo non vuoto (dalla 0.12.12 solo una
     * lingua di Zeiras). `dati()` porta invece la lingua della sessione com'è. Senza un workspace è la lingua della
     * sessione, e il backoffice non si chiama. Costa una lettura, io.mostra, e in una richiesta in cui c'è anche `dati()`
     * nessuna in più: è la stessa (vedi `lettura()`). Se il backoffice non risponde non lancia, perché la lingua di una
     * pagina non diventi un 500: dà la lingua che la sessione ha, lascia un avviso nel log, e l'errore lo lancia `dati()`,
     * se in quella richiesta c'è. Davanti al 403 `accettazione_richiesta` dà la lingua della sessione allo stesso modo, ma
     * senza avviso, e `dati()` non lancia: non è un guasto, e i dati escono ridotti. GettoneRifiutato passa: la sessione è
     * finita, e lo tratta il frontend come da ogni altra chiamata.
     */
    public static function lingua(): ?string
    {
        $utente = Sessione::utente();

        if ($utente === null) {
            return null;
        }

        $workspace = Sessione::workspace();

        if ($workspace === null) {
            session()->forget(self::RIMANDATA);
        } else {
            self::lettura($utente, $workspace, false);
            // Come in `dati()`: se intanto la sessione è scaduta resta la persona letta all'inizio.
            $utente = Sessione::utente() ?? $utente;
        }

        return self::inForma($utente['lingua'] ?? null);
    }

    /**
     * La lingua della persona già aggiornata dal profilo per le pagine di chi è solo cliente (dalla `v4.14.0`, voce #3335,
     * Decisione 21806 di zr-pm): quello che `lingua()` è per le pagine di un workspace, nel middleware che mette la lingua della
     * pagina prima del controller (con Inertia, prima delle prop condivise), dove la cornice è `CorniceDelCliente`. Legge
     * io.mostra col gettone dell'accesso, anche con un workspace nella sessione, come `datiDelCliente()`, lo dà a
     * `Sessione::aggiorna` e risponde con la lingua della sessione, se ha la forma di una lingua (vedi `lingua()`). Nella stessa
     * richiesta `datiDelCliente()` usa questa lettura invece di rifarla.
     *
     * null senza una sessione, e il backoffice non si chiama. Non lancia: se il backoffice non risponde, o risponde con un errore,
     * dà la lingua che la sessione ha e lascia un avviso nel log, e l'errore lo lancia `datiDelCliente()`, se in quella richiesta
     * c'è; col 403 `accettazione_richiesta` senza avviso, e i dati escono ridotti. GettoneRifiutato passa.
     */
    public static function linguaDelCliente(): ?string
    {
        $utente = Sessione::utente();

        if ($utente === null) {
            return null;
        }

        self::letturaDelCliente($utente, false);

        return self::inForma((Sessione::utente() ?? $utente)['lingua'] ?? null);
    }

    /** La lingua se ha la forma di una lingua (FORMA_DI_UNA_LINGUA, 35 caratteri al più), per `App::setLocale`; se no null. */
    private static function inForma(mixed $lingua): ?string
    {
        return is_string($lingua) && strlen($lingua) <= 35 && preg_match(self::FORMA_DI_UNA_LINGUA, $lingua) === 1 ? $lingua : null;
    }

    /**
     * Il freno di questa richiesta: l'errore con cui il backoffice ha risposto 429 alla lettura di io.mostra che `lingua()` o
     * `dati()` hanno fatto, o null. È per il modulo che dopo la riga chiamerebbe ancora /v1: dopo un 429 non si richiama, e
     * risponde col suo 429, coi secondi di `Retry-After` che stanno in `riprovaFra` (null se il backoffice non li dice).
     * Guarda la lettura tenuta sulla richiesta e non ne fa partire una: senza una lettura dà null, e la richiesta dopo non
     * trova il freno di questa. Il freno è lo stato, 429, con qualunque codice e chiunque l'abbia dato; un altro errore
     * tenuto (il 403 `accettazione_richiesta`, un 404, il backoffice che non risponde) non lo è.
     */
    public static function frenata(): ?ErroreApi
    {
        $esito = request()->attributes->get(self::LETTURA)['esito'] ?? null;

        return $esito instanceof ErroreApi && $esito->stato === 429 ? $esito : null;
    }

    /**
     * Dove si crea un workspace (dalla `v3.5.0`), per una pagina di un modulo che manda la persona a farne uno: l'indirizzo di
     * «Nuovo workspace» di zr-home nel workspace della sessione (`https://app.zeiras.com/w/<slug>/nuovo-workspace`), con la
     * regola del pulsante del selettore, `nuovo_workspace` di `aziende()`: la persona è `proprietario` o `amministratore` in
     * almeno un workspace dell'azienda del workspace della sessione. Il ruolo della sessione non conta, e quello di un'altra
     * azienda nemmeno. In ogni altro caso null, e il modulo spiega senza offrire la strada: anche se il workspace della sessione
     * non è nell'elenco. Offre soltanto: se la persona può davvero lo decide il backoffice (io.workspace.crea).
     *
     * Senza sessione o senza workspace dà null e non chiama il backoffice. Altrimenti legge io.workspace.elenca col gettone
     * della persona, ogni volta, e nient'altro; un errore non diventa null (il modulo direbbe «non puoi» a chi può): arriva a
     * chi chiama com'è, e una riga senza `slug` o `azienda_id` testuali è BackofficeNonRisponde. Anche il 403
     * `accettazione_richiesta`, che `dati()` prende per i dati ridotti. L'azienda non si confronta con io.aziende.elenca, come
     * nella pagina di zr-home: se quell'elenco non la ha, il selettore manca e qui l'indirizzo c'è.
     */
    public static function nuovoWorkspace(): ?string
    {
        $slug = Sessione::workspace()['slug'] ?? null;

        if (Sessione::utente() === null || ! is_string($slug)) {
            return null;
        }

        $righe = [];
        foreach (Api::persona()->tutti('/v1/io/workspace') as $workspace) {
            [$diSlug, $azienda] = self::testi($workspace, ['slug', 'azienda_id'], 'GET /v1/io/workspace');
            $righe[] = [$diSlug, $azienda, in_array($workspace['ruolo'] ?? null, ['proprietario', 'amministratore'], true)];
        }

        // L'azienda del workspace della sessione, dalla sua riga: senza la riga non c'è un'azienda in cui guardare.
        $sua = array_values(array_filter($righe, fn (array $riga) => $riga[0] === $slug))[0][1] ?? null;
        $puo = $sua !== null && array_filter($righe, fn (array $riga) => $riga[1] === $sua && $riga[2]) !== [];

        return $puo ? self::inHome($slug, '/nuovo-workspace') : null;
    }

    /**
     * Dove mandare il browser dopo l'uscita (dalla `v4.32.0`): la rotta di uscita del modulo lo chiede prima di chiudere la sessione,
     * perché dopo la sessione non sa più se era un'assistenza. Se lo era (lo staff è entrato con «Accedi come»), la radice del
     * pannello dello staff con `?assistenza=chiusa`, dall'indirizzo che zr-auth conosce (`zr-auth.admin`, `ZR_ADMIN_URL`): «Termina
     * l'assistenza» riporta lo staff da dove è partito (decisione di zr-pm-97, 12/11). Altrimenti `$altrimenti`, la destinazione di
     * sempre del modulo. L'indirizzo dello staff resta sul server: al browser arriva solo nel rimando.
     *
     * L'assistenza è quella tenuta nella sessione, o letta da accessi.corrente.mostra se la sessione non l'ha ancora. Un'uscita non
     * si ferma: se il backoffice non risponde, o l'indirizzo dello staff non è un indirizzo, vale `$altrimenti`.
     */
    public static function dopoLUscita(string $altrimenti): string
    {
        if (Sessione::utente() === null) {
            return $altrimenti;
        }

        // Ogni errore della lettura: il backoffice che non risponde (BackofficeNonRisponde, ErroreApi), il gettone rifiutato
        // (GettoneRifiutato) o una sessione senza il gettone del workspace (LogicException di `Api::workspace()`). Dalla `v4.32.1`:
        // nella `v4.32.0` gli ultimi due arrivavano alla rotta di uscita, che rispondeva 500 (rilievo di zr-crm, 13/11).
        try {
            $assistenza = self::assistenza(true);
        } catch (RuntimeException|LogicException) {
            return $altrimenti;
        }

        $admin = config('zr-auth.admin');
        if ($assistenza === [] || ! is_string($admin) || ! str_starts_with($admin, 'https://')) {
            return $altrimenti;
        }

        return rtrim($admin, '/').'/?assistenza=chiusa';
    }

    /**
     * Il precarico dei testi della cornice nella lingua della pagina (dalla `v4.4.0`), da mettere nella testa del documento
     * prima di `@vite`: `{{ \Zeiras\Core\Cornice::precaricoDellaLingua() }}`. Nel JS d'ingresso c'è solo l'italiano; le altre
     * lingue sono file `.json` della build che la cornice chiede con `fetch` (resources/js/lingue.ts): fino alla `v4.30.0` il suo e
     * quello inglese, dalla `v4.31.0` (voce 3530) il suo solo, che ha tutti i testi, o l'inglese per una lingua che zr-core non
     * ha. Qui esce come `preload; as=fetch; crossorigin`, la forma della richiesta di `fetch`: senza `crossorigin` il browser
     * scaricherebbe il file due volte. In italiano niente.
     *
     * La lingua è quella dell'app (`App::getLocale()`), che il modulo mette dalla sessione. Il file si cerca nel manifest del
     * frontend con la chiave di Vite: il suo percorso, risolti i link simbolici, relativo alla radice del frontend. Senza
     * manifest, con Vite in sviluppo, o con un file che il manifest non ha, quel precarico manca e la pagina va: la cornice lo
     * chiede da sé, un giro di rete dopo. Una lingua che non ha la forma di una lingua non precarica niente.
     */
    public static function precaricoDellaLingua(): HtmlString
    {
        $lingua = (string) App::getLocale();

        if (preg_match(self::FORMA_DI_UNA_LINGUA, $lingua) !== 1 || Vite::isRunningHot()) {
            return new HtmlString('');
        }

        // Il file della lingua com'è nei nomi (`es_MX` → `es-mx`), o della sua lingua base; l'inglese per una lingua che non c'è.
        $file = [];
        foreach (glob(__DIR__.'/../resources/lingue/*.json') ?: [] as $percorso) {
            $file[strtolower(basename($percorso, '.json'))] = $percorso;
        }
        $codice = strtolower(str_replace('_', '-', $lingua));
        $sua = array_values(array_filter([$codice, explode('-', $codice)[0]], fn (string $scelto) => isset($file[$scelto])))[0]
            ?? self::LINGUA_DEL_RIPIEGO;

        if ($sua === self::LINGUA_DELL_INGRESSO || ! isset($file[$sua])) {
            return new HtmlString('');
        }

        try {
            return new HtmlString('<link rel="preload" as="fetch" href="'.e(Vite::asset(self::percorsoPerVite($file[$sua]))).'" crossorigin>');
        } catch (ViteException) {
            // Il manifest non c'è, o non ha il file: il precarico manca.
            return new HtmlString('');
        }
    }

    /** Il percorso di un file come lo scrive Vite nelle chiavi del manifest: relativo alla radice del frontend, senza link simbolici. */
    private static function percorsoPerVite(string $percorso): string
    {
        $da = explode('/', trim((string) realpath(base_path()), '/'));
        $a = explode('/', trim((string) realpath($percorso), '/'));
        $comuni = 0;
        while (isset($da[$comuni], $a[$comuni]) && $da[$comuni] === $a[$comuni]) {
            $comuni++;
        }

        return implode('/', [...array_fill(0, count($da) - $comuni, '..'), ...array_slice($a, $comuni)]);
    }

    /**
     * La lettura di io.mostra di questa richiesta, una sola per `lingua()` e `dati()`: prende il segno, legge, dà la risposta a
     * `Sessione::aggiorna` e tiene fra gli attributi della richiesta di chi è (l'id della persona e il workspace della
     * sessione), il segno, l'esito (le non lette, o l'errore al loro posto), se una `dati()` l'ha già usata e, dalla `v4.1.0`,
     * il momento della foto della persona (`fotoAggiornataIl()`). Della risposta di io.mostra non tiene altro. Sta sulla richiesta e non in una proprietà statica, che passerebbe alla richiesta dopo
     * dove il processo resta vivo; e porta di chi è, perché le non lette di un workspace non escano nei dati di un altro se
     * la sessione cambia a metà richiesta. Senza l'id della persona non si sa di chi è: la lettura tenuta non si usa.
     *
     * `lingua()` usa la lettura che c'è, sempre. `dati()` la usa una volta sola: la seconda `dati()` rilegge, com'era prima
     * che la lettura si tenesse, e i suoi dati hanno un altro segno. Si tengono anche BackofficeNonRisponde ed ErroreApi,
     * perché una lettura fallita non riparta nella stessa richiesta; GettoneRifiutato non si prende, e non si tiene niente.
     * L'errore preso per `lingua()`, che non lo lancia, va nel log come avviso: in una richiesta senza `dati()` non ne
     * resterebbe traccia. Il 403 `accettazione_richiesta` no: non è un guasto, e non lascia un avviso.
     *
     * @param  array<string, mixed>  $utente  la persona della sessione
     * @param  array<string, mixed>  $workspace  il workspace della sessione
     *                                           Una lettura nuova porta `orologio`, l'ora di questo server in cui è cominciata: da lì conta la cache delle altre tre letture
     *                                           (`dallaCache()`). io.mostra non sta nella cache (dalla `v5.93.0`, voce #5078): si legge a ogni pagina.
     * @return array{di: array{mixed, array<string, mixed>}, segno: string, esito: int<0, max>|BackofficeNonRisponde|ErroreApi, nei_dati: bool, foto: string|null, tema: string, orologio?: string}
     */
    private static function lettura(array $utente, array $workspace, bool $perIDati): array
    {
        $di = [$utente['id'] ?? null, $workspace];
        $tenuta = request()->attributes->get(self::LETTURA);

        if (is_array($tenuta) && $di[0] !== null && $tenuta['di'] === $di && ! ($perIDati && $tenuta['nei_dati'])) {
            if ($perIDati) {
                $tenuta['nei_dati'] = true;
                request()->attributes->set(self::LETTURA, $tenuta);
            }

            return $tenuta;
        }

        // Il segno prima della lettura: viaggia con le non lette, chiunque le usi dopo. L'orologio anche: dice quando comincia la cache.
        $segno = Segno::adesso();
        $orologio = Segno::orologio();

        try {
            $io = self::ioMostra();
            Sessione::aggiorna(self::conLaLinguaRicordata($io, $segno));
            self::ricordaLaLingua($io, $segno);
            $esito = $io['notifiche_non_lette'];
            $foto = self::fotoAggiornataIl($io, $di[0]);
            $tema = self::temaDi($io, $di[0]);
        } catch (BackofficeNonRisponde|ErroreApi $errore) {
            $esito = $errore;
            $foto = null;
            $tema = self::TEMA_DI_RIPIEGO;
            // Il 403 `accettazione_richiesta` non è un guasto: non lascia un avviso.
            if (! $perIDati && ! Accettazione::richiesta($errore)) {
                self::avvisa($errore);
            }
        }

        $lettura = ['di' => $di, 'segno' => $segno, 'esito' => $esito, 'nei_dati' => $perIDati, 'foto' => $foto, 'tema' => $tema, 'orologio' => $orologio];
        request()->attributes->set(self::LETTURA, $lettura);

        // La lettura della pagina, se è riuscita, resta per la sua richiesta rimandata; una fallita non resta, e toglie quella di prima.
        if (! $perIDati) {
            is_int($esito) ? session()->put(self::RIMANDATA, ['di' => $di, 'segno' => $segno, 'esito' => $esito, 'il' => Segno::orologio(), 'foto' => $foto, 'tema' => $tema]) : session()->forget(self::RIMANDATA);
        }

        return $lettura;
    }

    /**
     * La lettura di io.mostra del cliente di questa richiesta, una sola per `linguaDelCliente()` e `datiDelCliente()` (dalla
     * `v4.14.0`): come `lettura()`, ma col gettone dell'accesso, e le non lette sono quelle da cliente (dalla `v4.23.0`; prima del
     * #3323 a quel gettone il backoffice le dava null, e sono 0 anche per un valore che non è un intero da 0 in su); e
     * senza la richiesta rimandata, che la cornice del cliente non fa. Prende il segno, legge, dà la risposta a `Sessione::aggiorna`
     * e tiene fra gli attributi della richiesta di chi è (l'id della persona), il segno, l'esito (`true`, o l'errore), se una
     * `datiDelCliente()` l'ha già usata e il momento della foto. `linguaDelCliente()` usa la lettura che c'è, sempre;
     * `datiDelCliente()` una volta sola. Una risposta senza la persona è BackofficeNonRisponde, e di lei non si prende niente.
     * L'errore preso per `linguaDelCliente()`, che non lo lancia, va nel log come avviso, salvo il 403 `accettazione_richiesta`.
     * GettoneRifiutato non si prende, e non si tiene niente.
     *
     * @param  array<string, mixed>  $utente  la persona della sessione
     * @return array{di: mixed, segno: string, esito: true|BackofficeNonRisponde|ErroreApi, nei_dati: bool, foto: string|null, non_lette: int<0, max>}
     */
    private static function letturaDelCliente(array $utente, bool $perIDati): array
    {
        $di = $utente['id'] ?? null;
        $tenuta = request()->attributes->get(self::LETTURA_DEL_CLIENTE);

        if (is_array($tenuta) && $di !== null && $tenuta['di'] === $di && ! ($perIDati && $tenuta['nei_dati'])) {
            if ($perIDati) {
                $tenuta['nei_dati'] = true;
                request()->attributes->set(self::LETTURA_DEL_CLIENTE, $tenuta);
            }

            return $tenuta;
        }

        $segno = Segno::adesso();

        try {
            $io = Api::persona()->get('/v1/io')['data'] ?? null;
            if (! is_array($io) || ! is_array($io['utente'] ?? null)) {
                throw new BackofficeNonRisponde('La risposta di GET /v1/io non porta la persona.');
            }
            Sessione::aggiorna(self::conLaLinguaRicordata($io, $segno));
            self::ricordaLaLingua($io, $segno);
            $esito = true;
            $foto = self::fotoAggiornataIl($io, $di);
            // Senza l'accesso, in una sessione con un workspace (quella del ricevitore di un modulo), io.mostra si è letto col gettone
            // del workspace, e le sue non lette sono quelle del workspace: per il cliente 0 (revisione di sicurezza dello sprint 116, S1).
            $soloDelWorkspace = Sessione::workspace() !== null && Sessione::accesso() === null;
            $nonLette = ! $soloDelWorkspace && is_int($io['notifiche_non_lette'] ?? null) && $io['notifiche_non_lette'] >= 0 ? $io['notifiche_non_lette'] : 0;
        } catch (BackofficeNonRisponde|ErroreApi $errore) {
            $esito = $errore;
            $foto = null;
            $nonLette = 0;
            if (! $perIDati && ! Accettazione::richiesta($errore)) {
                self::avvisa($errore);
            }
        }

        $lettura = ['di' => $di, 'segno' => $segno, 'esito' => $esito, 'nei_dati' => $perIDati, 'foto' => $foto, 'non_lette' => $nonLette];
        request()->attributes->set(self::LETTURA_DEL_CLIENTE, $lettura);

        return $lettura;
    }

    /**
     * Toglie la cache dei dati della cornice (dalla `v5.37.0`, voce #4715): la pagina dopo rilegge il backoffice, e in questa
     * richiesta la cache non vale più. La chiama zr-core a ogni modifica mandata al backoffice (una richiesta che non è GET o HEAD)
     * e a ogni 401 o 403 che il backoffice dà (ZrCoreServiceProvider); un frontend la chiama dopo una modifica che la cornice
     * mostra e che non passa da /v1. Una `dati()` dopo, nella stessa richiesta, rilegge le tre letture; io.mostra no, se la
     * richiesta l'ha già letto (`lingua()` prima della modifica): lingua, tema e non lette nuovi si vedono alla pagina dopo, come
     * prima della cache. Senza una sessione segna solo la richiesta.
     */
    public static function dimentica(): void
    {
        request()->attributes->set(self::CACHE, true);
        request()->attributes->remove(self::DALLA_CACHE);

        if (request()->hasSession()) {
            request()->session()->forget(self::CACHE);
        }
    }

    /**
     * Le tre letture della cache di una pagina di prima, se è della persona, del workspace e dell'accesso della sessione, ha meno
     * di SECONDI_DELLA_CACHE secondi sull'orologio di questo server e in questa richiesta vale ancora (non c'è stata `dimentica()`,
     * e non è già stata usata: una seconda `dati()` rilegge, come prima della cache). Usarla la consuma per questa richiesta. Una
     * cache scritta da una versione di prima della `v5.93.0` ha anche io.mostra: di quella si prendono solo le tre letture.
     *
     * @param  array{mixed, array<string, mixed>}  $di
     * @return array<string, mixed>|null
     */
    private static function dallaCache(array $di): ?array
    {
        $cache = session(self::CACHE);

        if ($di[0] === null || request()->attributes->has(self::CACHE) || ! is_array($cache) || ($cache['di'] ?? null) !== [...$di, self::accessoDellaSessione()]
            || ! is_string($cache['il'] ?? null) || ! Segno::negliUltimi($cache['il'], self::SECONDI_DELLA_CACHE)
            || ! is_array($cache['letti'] ?? null)) {
            return null;
        }

        request()->attributes->set(self::CACHE, true);

        return $cache['letti'];
    }

    /**
     * Mette nella cache le tre letture riuscite di `dati()` dopo io.mostra, se in questa richiesta la cache vale ancora: dopo una
     * `dimentica()` no. Il minuto della cache conta da `orologio`, l'inizio della lettura di io.mostra.
     *
     * @param  array{di: array{mixed, array<string, mixed>}, segno: string, esito: int<0, max>|BackofficeNonRisponde|ErroreApi, nei_dati: bool, foto: string|null, tema: string, orologio?: string}  $lettura
     * @param  array<string, mixed>  $letti
     */
    private static function nellaCache(array $lettura, array $letti): void
    {
        if ($lettura['di'][0] === null || ! isset($lettura['orologio']) || request()->attributes->has(self::CACHE)) {
            return;
        }

        request()->attributes->set(self::CACHE, true);
        session()->put(self::CACHE, [
            'di' => [...$lettura['di'], self::accessoDellaSessione()],
            'il' => $lettura['orologio'],
            'letti' => $letti,
        ]);
    }

    /** L'impronta dei gettoni della sessione: cambia a ogni accesso e a ogni ingresso in un workspace, e il gettone non esce. */
    private static function accessoDellaSessione(): string
    {
        return hash('sha256', serialize(session(Sessione::CHIAVE.'.gettoni')));
    }

    /**
     * La lettura tenuta per la richiesta rimandata, se è della persona e del workspace della sessione; se non lo è più (un
     * cambio di workspace, un'altra persona entrata, nessuna sessione) o non ha la sua forma, la toglie dalla sessione e dà null.
     *
     * @return array{di: array{0: string, 1: array<string, mixed>}, segno: string, esito: int, il: string, foto: string|null, tema: string}|null
     */
    private static function tenuta(): ?array
    {
        $tenuta = session(self::RIMANDATA);
        $id = Sessione::utente()['id'] ?? null;

        if (is_string($id) && is_array($tenuta) && ($tenuta['di'] ?? null) === [$id, Sessione::workspace()] && is_string($tenuta['segno'] ?? null) && is_int($tenuta['esito'] ?? null) && is_string($tenuta['il'] ?? null)
            && (($tenuta['foto'] ?? null) === null || is_string($tenuta['foto']))) {
            // Una lettura tenuta da una versione di prima della `v4.1.0` non ha `foto`: vale senza foto; una di prima della
            // `v5.52.0` non ha il tema: vale col tema di ripiego (voce #4820).
            $tema = $tenuta['tema'] ?? null;

            return [...$tenuta, 'foto' => $tenuta['foto'] ?? null, 'tema' => in_array($tema, self::TEMI, true) ? $tema : self::TEMA_DI_RIPIEGO];
        }

        session()->forget(self::RIMANDATA);

        return null;
    }

    /**
     * Nella richiesta rimandata, la lettura che `lingua()` ha fatto per la pagina diventa quella di questa richiesta, e i dati
     * non rileggono io.mostra: se è della persona e del workspace della sessione, se il suo segno è ancora quello che la
     * sessione ricorda per la lingua di quella persona (una lettura dopo, in un'altra richiesta, lo porta avanti) e se ha al più
     * `SECONDI_DELLA_RIMANDATA` secondi sull'orologio di questo server (`il`, preso quando è stata tenuta: un segno può stare avanti
     * dell'orologio, per il cookie). Vale una volta sola: la toglie dalla sessione sempre. Va prima di `lingua()` solo se la
     * richiesta non la chiama: `lingua()` dopo userebbe questa lettura.
     */
    private static function perLaRimandata(): void
    {
        $tenuta = self::tenuta();
        session()->forget(self::RIMANDATA);

        if ($tenuta !== null && ! request()->attributes->has(self::LETTURA) && $tenuta['segno'] === (self::linguaIl()['lingua_il'] ?? null) && Segno::negliUltimi($tenuta['il'], self::SECONDI_DELLA_RIMANDATA)) {
            request()->attributes->set(self::LETTURA, ['di' => $tenuta['di'], 'segno' => $tenuta['segno'], 'esito' => $tenuta['esito'], 'nei_dati' => false, 'foto' => $tenuta['foto'], 'tema' => $tenuta['tema'], 'orologio' => $tenuta['il']]);
        }
    }

    /**
     * Ricorda nella sessione il segno di una lettura di io.mostra che ha confermato la lingua: solo se io.mostra ha risposto con
     * l'id della persona della sessione (`Sessione::aggiorna` torna true solo se qualcosa cambia, e non lo dice), e solo se è
     * più avanti di quello già ricordato per lei: una lettura più vecchia, finita dopo, non lo porta indietro, e la sua lingua non
     * entra nella sessione (`conLaLinguaRicordata()`, dalla `v2.11.4`). Due richieste in
     * volo insieme no: Laravel salva la sessione intera alla fine di ognuna, e l'ultima che finisce riscrive la lingua e il suo
     * segno di quando era partita, una coppia che resta coerente, e che il `dopo` successivo rimette avanti.
     *
     * @param  array<string, mixed>  $io  i `data` di io.mostra
     */
    private static function ricordaLaLingua(array $io, string $segno): void
    {
        $id = Sessione::utente()['id'] ?? null;
        $di = is_array($io['utente'] ?? null) ? ($io['utente']['id'] ?? null) : null;

        if (is_string($id) && $di === $id && strcmp($segno, self::linguaIl()['lingua_il'] ?? '') > 0) {
            session()->put(self::LINGUA, ['persona' => $id, 'il' => $segno]);
        }
    }

    /**
     * La risposta di io.mostra da dare a `Sessione::aggiorna`: com'è, salvo la lingua quando io.mostra ha risposto per la persona
     * della sessione e la lettura non è più avanti del segno della lingua ricordato per lei — una lettura più vecchia, finita dopo
     * una più nuova. Allora la lingua è quella che la sessione ha, confermata dalla lettura ricordata, e lingua e segno restano
     * una coppia (dalla `v2.11.4`: prima la lingua superata entrava nella sessione sotto il segno più nuovo, e il browser a pari
     * segno la teneva). Senza un segno ricordato per la persona, o con una risposta per un'altra, la risposta passa com'è; il
     * resto della risposta — il nome, le non lette — passa com'è sempre.
     *
     * @param  array<string, mixed>  $io  i `data` di io.mostra
     * @return array<string, mixed>
     */
    private static function conLaLinguaRicordata(array $io, string $segno): array
    {
        $ricordato = self::linguaIl()['lingua_il'] ?? null;
        $utente = Sessione::utente();
        $chi = $io['utente'] ?? null;

        if ($ricordato === null || strcmp($segno, $ricordato) > 0 || ! is_array($chi) || ($chi['id'] ?? null) !== ($utente['id'] ?? null) || ! is_string($utente['lingua'] ?? null)) {
            return $io;
        }

        return [...$io, 'utente' => [...$chi, 'lingua' => $utente['lingua']]];
    }

    /**
     * Il segno della lingua ricordato per la persona della sessione, come chiave da mettere nei dati; niente se non c'è, se è
     * di un'altra persona (ne è entrata un'altra nello stesso browser), o se sta avanti dell'orologio più di cinque minuti
     * (`Segno::troppoAvanti()`, dalla `v2.11.4`: l'ha ricordato un server con l'orologio avanti, e la lettura lo sostituisce).
     *
     * @return array{lingua_il?: string}
     */
    private static function linguaIl(): array
    {
        $ricordato = session(self::LINGUA);
        $id = Sessione::utente()['id'] ?? null;

        return is_string($id) && is_array($ricordato) && ($ricordato['persona'] ?? null) === $id && is_string($ricordato['il'] ?? null) && ! Segno::troppoAvanti($ricordato['il'])
            ? ['lingua_il' => $ricordato['il']]
            : [];
    }

    /**
     * L'avviso per l'errore che `lingua()` o `dopo()` prendono e non lanciano. Dell'errore dice solo il tipo, al posto di
     * `%s`: il suo messaggio può portare l'indirizzo del backoffice. Un log che non scrive non ferma la pagina.
     */
    private static function avvisa(BackofficeNonRisponde|ErroreApi $errore, string $riga = 'lingua della pagina: la lettura di io.mostra è fallita (%s): resta la lingua della sessione'): void
    {
        try {
            Log::warning('zr-core, '.sprintf($riga, get_debug_type($errore)));
        } catch (Throwable) {
            // La riga non lancia.
        }
    }

    /**
     * L'ospite del workspace (`ospite`, dalla `v4.32.0`, #3686): se il ruolo della sessione è `ospite`, `true`, e la cornice gli
     * mostra nel menu Moduli i soli moduli che il backoffice gli dà, senza «Presto» e senza la Dashboard, che Home non gli apre
     * (decisione di zr-pm-97, 12/11). Per ogni altro ruolo la chiave manca. Il ruolo resta qui: al browser arriva il booleano.
     *
     * @return array{ospite?: true}
     */
    private static function ospite(): array
    {
        return Sessione::ruolo() === 'ospite' ? ['ospite' => true] : [];
    }

    /**
     * Dove si attiva un modulo (`moduli`, dalla `v2.25.0`): l'indirizzo di Impostazioni › Moduli di zr-home nel workspace dei
     * dati, solo per chi lo amministra, cioè se il ruolo della sessione è `proprietario` o `amministratore` — come
     * `puoAmministrare()` di zr-home. Per ogni altro ruolo, o senza, la chiave manca: la cornice non offre un collegamento che
     * porterebbe a un rifiuto. Offre soltanto: se la persona può davvero attivare un modulo lo decide il backoffice. Il ruolo è
     * quello della sessione, e per saperlo non parte nessuna lettura in più.
     *
     * @return array{moduli?: string}
     */
    private static function moduli(string $slug): array
    {
        if (! in_array(Sessione::ruolo(), ['proprietario', 'amministratore'], true)) {
            return [];
        }

        $moduli = self::inHome($slug, '/impostazioni/moduli');

        return $moduli === null ? [] : ['moduli' => $moduli];
    }

    /**
     * Dove stanno le persone del workspace (`persone`, dalla `v5.43.0`, voce #4767, per il CampoPersona di zr-crm): l'indirizzo di
     * Home › Persone (Impostazioni › Persone, la pagina dei membri di zr-home) nel workspace dei dati. La pagina la apre ogni membro
     * del workspace tranne l'ospite (`delloSlugSenzaOspiti` di zr-home): la chiave c'è se il ruolo della sessione è `proprietario`,
     * `amministratore` o `membro`, e per ogni altro ruolo, o senza, manca, come `moduli`: la cornice non offre un collegamento che
     * porterebbe a un rifiuto. Chi può invitare lo decide il backoffice, sulla pagina. Nessuna lettura in più.
     *
     * @return array{persone?: string}
     */
    private static function persone(string $slug): array
    {
        if (! in_array(Sessione::ruolo(), ['proprietario', 'amministratore', 'membro'], true)) {
            return [];
        }

        $persone = self::inHome($slug, '/impostazioni/membri');

        return $persone === null ? [] : ['persone' => $persone];
    }

    /**
     * A chi chiedere, per il 403 della pagina d'errore con la cornice (pagine d'errore comuni, zr-pm 31/12): Persone del workspace
     * della sessione, come `persone` dei dati; null senza workspace o per un ruolo che non la apre (l'ospite).
     *
     * @internal La usa PagineDErrore.
     */
    public static function aChiChiedere(): ?string
    {
        $slug = Sessione::workspace()['slug'] ?? null;

        return is_string($slug) && $slug !== '' ? (self::persone($slug)['persone'] ?? null) : null;
    }

    /** Una pagina di zr-home nel workspace con quello slug, dall'indirizzo della voce `home` del registro; null se non ce l'ha. */
    private static function inHome(string $slug, string $pagina): ?string
    {
        foreach (Registro::voci() as $voce) {
            if ($voce['id'] === 'home' && is_string($voce['indirizzo'])) {
                return $voce['indirizzo'].'/w/'.rawurlencode($slug).$pagina;
            }
        }

        return null;
    }

    /**
     * Le aziende della persona nell'ordine di io.aziende.elenca, ognuna coi suoi workspace nell'ordine di
     * io.workspace.elenca: il backoffice dà le due liste, e raggruppare per `azienda_id` è della cornice. Col gettone della
     * persona, perché sono le aziende di tutti i suoi workspace e non di quello in cui è entrata. Un workspace di un'azienda
     * che l'elenco non ha resta fuori: non va sotto un'altra. Di ogni workspace escono l'id, il nome e lo slug, e il `colore` che
     * ha scelto solo se è uno dei cinque toni del selettore (dalla v3.6.0): `neutral`, che è il colore di chi non ne ha scelto uno,
     * e ogni altro valore restano qui, e la cornice dà il tono dall'id. Nient'altro della riga (ruolo e azienda no), e tutto sta
     * nella riga già letta.
     *
     * `nuovo_workspace` dice se la persona può creare un workspace in quell'azienda: è vero se in almeno una riga di
     * io.workspace.elenca di quell'azienda il suo ruolo è `proprietario` o `amministratore`, i ruoli a cui il backoffice lo
     * lascia fare (io.workspace.crea). Il ruolo di un'azienda non vale per un'altra, e resta qui: al browser arriva il
     * booleano. Ogni altro valore vale «no» — `membro`, un ruolo che zr-core non conosce, una riga senza ruolo —, perché qui
     * si decide solo se mostrare «Nuovo workspace» nel selettore: se la persona può davvero lo decide il backoffice.
     *
     * Con lo slug del workspace della sessione (dalla `v5.35.0`, voce #4701), in `$tema` il suo tema, da `temaDelWorkspace()`:
     * anche se la sua azienda non è nell'elenco, perché la riga è la sua. Di ogni altro workspace il tema non esce.
     *
     * @param  array{tema?: array{sfondo: string|null, principale: string|null}|array{pronto: string}}  $tema
     * @return list<array{id: string, nome: string, workspace: list<array{id: string, nome: string, slug: string, colore?: string}>, nuovo_workspace: bool}>
     */
    private static function aziende(?string $slug = null, array &$tema = []): array
    {
        $aziende = [];
        foreach (Api::persona()->tutti('/v1/io/aziende') as $azienda) {
            [$id, $nome] = self::testi($azienda, ['id', 'nome'], 'GET /v1/io/aziende');
            $aziende[$id] = ['id' => $id, 'nome' => $nome, 'workspace' => [], 'nuovo_workspace' => false];
        }

        // Di un workspace di un'azienda che non è nell'elenco si legge solo `azienda_id`: si salta, come sempre.
        foreach (Api::persona()->tutti('/v1/io/workspace') as $workspace) {
            [$azienda] = self::testi($workspace, ['azienda_id'], 'GET /v1/io/workspace');
            if ($slug !== null && ($workspace['slug'] ?? null) === $slug) {
                $tema = self::temaDelWorkspace($workspace['tema'] ?? null);
            }
            if (isset($aziende[$azienda])) {
                [$id, $nome, $slugDellaRiga] = self::testi($workspace, ['id', 'nome', 'slug'], 'GET /v1/io/workspace');
                $colore = $workspace['colore'] ?? null;
                $aziende[$azienda]['workspace'][] = ['id' => $id, 'nome' => $nome, 'slug' => $slugDellaRiga, ...(in_array($colore, self::TONI_DI_UN_WORKSPACE, true) ? ['colore' => $colore] : [])];
                if (in_array($workspace['ruolo'] ?? null, ['proprietario', 'amministratore'], true)) {
                    $aziende[$azienda]['nuovo_workspace'] = true;
                }
            }
        }

        return array_values($aziende);
    }

    /**
     * Il tema di un workspace come lo dà io.workspace.elenca (dalla `v5.35.0`, voce #4701, sulla bozza #4699 di zr-backoffice; #4627
     * di zr-home): `null`, o il `nome` del tema con lo `sfondo` e il `principale`. Un tema pronto del design system (dalla voce #5511) esce col solo
     * nome, `['pronto' => 'pino']`: i colori, uno per modo, li prende `tema.ts` dai token. Del tema `personalizzato` escono i suoi due
     * colori, ognuno `#rrggbb` (in minuscolo) o `null`, e almeno uno dei due: i temi pronti aspettano la loro voce (#4702), e
     * ogni altra forma — un colore in un'altra scrittura, un valore che non è un testo — vale «nessun tema», e la cornice resta
     * com'è. Se il tema si legge bene lo decide il browser, nel modo chiaro o scuro della persona (`tema.ts`).
     *
     * @return array{tema?: array{sfondo: string|null, principale: string|null}|array{pronto: string}}
     */
    private static function temaDelWorkspace(mixed $tema): array
    {
        if (! is_array($tema)) {
            return [];
        }
        if (($tema['nome'] ?? null) !== 'personalizzato') {
            return in_array($tema['nome'] ?? null, self::temiPronti(), true) ? ['tema' => ['pronto' => $tema['nome']]] : [];
        }

        $colori = [];
        foreach (['sfondo', 'principale'] as $chiave) {
            $colore = $tema[$chiave] ?? null;
            if ($colore !== null && (! is_string($colore) || preg_match('/^#[0-9a-f]{6}$/iD', $colore) !== 1)) {
                return [];
            }
            $colori[$chiave] = $colore === null ? null : strtolower($colore);
        }

        return $colori['sfondo'] === null && $colori['principale'] === null ? [] : ['tema' => ['sfondo' => $colori['sfondo'], 'principale' => $colori['principale']]];
    }

    /**
     * I nomi dei temi pronti dei workspace (dalla voce #5511, richiesta 614): le chiavi di resources/aspetto/temi-pronti.json, il file
     * che `npm run token` scrive dagli id di `workspaceThemes` dei token e da cui `tema.ts` prende i colori: PHP e JS leggono la
     * stessa fonte. Un nome che lì non c'è vale «nessun tema», e un file che non si legge nessun tema pronto, senza errore (R1 della
     * revisione di sicurezza): il tema personalizzato non lo legge.
     *
     * @return list<string>
     */
    private static function temiPronti(): array
    {
        static $nomi = null;
        if ($nomi === null) {
            $file = __DIR__.'/../resources/aspetto/temi-pronti.json';
            $temi = is_readable($file) ? json_decode((string) file_get_contents($file), true) : null;
            $nomi = is_array($temi) ? array_values(array_filter(array_keys($temi), 'is_string')) : [];
        }

        return $nomi;
    }

    /**
     * I campi di un elemento di un elenco di /v1 che la cornice legge, nell'ordine dato: ognuno dev'essere un testo. Un elemento
     * che non è un oggetto, o senza uno di quei campi, o con un campo che non è un testo, è un guasto come una risposta che non è
     * una lista: BackofficeNonRisponde (dalla `v2.17.0`; prima un ErrorException o un TypeError), e `dopo()` dà `non_letti`. Il
     * messaggio dice la rotta e il campo, mai l'indirizzo del backoffice né ciò che la risposta portava.
     *
     * @param  list<string>  $campi
     * @return list<string>
     */
    private static function testi(mixed $elemento, array $campi, string $rotta): array
    {
        $testi = [];
        foreach ($campi as $campo) {
            if (! is_array($elemento) || ! is_string($elemento[$campo] ?? null)) {
                throw new BackofficeNonRisponde("Un elemento della risposta di {$rotta} non ha `{$campo}` come testo.");
            }
            $testi[] = $elemento[$campo];
        }

        return $testi;
    }

    /**
     * Il tema scelto dalla persona della sessione (dalla `v5.52.0`, voce #4820), già nella forma dell'attributo `data-theme` di
     * `<html>`: `light` per «chiaro», `dark` per «scuro», `system` per «sistema» e per ogni altra cosa. Lo prende da `utente.tema`
     * della lettura di io.mostra che la richiesta ha già fatto per `dati()`, `dopo()` o `lingua()` (anche dalla lettura tenuta per
     * la richiesta rimandata; dalla `v5.93.0`, voce #5078, mai dalla cache della cornice), e non chiama mai il backoffice: senza una lettura della persona
     * e del workspace della sessione, o con la lettura fallita, dà `system`. Un modulo lo chiama nella vista, dopo i dati.
     */
    public static function tema(): string
    {
        $lettura = request()->attributes->get(self::LETTURA);
        $id = Sessione::utente()['id'] ?? null;

        if (! is_array($lettura) || $id === null || ($lettura['di'] ?? null) !== [$id, Sessione::workspace()] || ! is_int($lettura['esito'] ?? null)) {
            return self::TEMA_DI_RIPIEGO;
        }

        return in_array($lettura['tema'] ?? null, self::TEMI, true) ? $lettura['tema'] : self::TEMA_DI_RIPIEGO;
    }

    /**
     * Il tema di io.mostra (`utente.tema`) per `data-theme`, se la risposta è della persona della sessione; altrimenti, o con un
     * valore che non conosce, quello di ripiego.
     *
     * @param  array<string, mixed>  $io  i `data` di io.mostra
     */
    private static function temaDi(array $io, mixed $id): string
    {
        $chi = $io['utente'] ?? null;
        $tema = is_array($chi) && $id !== null && ($chi['id'] ?? null) === $id ? ($chi['tema'] ?? null) : null;

        return is_string($tema) && isset(self::TEMA_PER_DATA_THEME[$tema]) ? self::TEMA_PER_DATA_THEME[$tema] : self::TEMA_DI_RIPIEGO;
    }

    /**
     * Il momento della foto della persona in io.mostra (`utente.foto_aggiornata_il`, dalla `v4.1.0`): un testo non vuoto, se la
     * risposta è della persona della sessione e ha una foto; altrimenti null, e i dati sono senza foto. Non è un guasto: una foto
     * che non si legge lascia l'avatar con le iniziali.
     *
     * @param  array<string, mixed>  $io  i `data` di io.mostra
     */
    private static function fotoAggiornataIl(array $io, mixed $id): ?string
    {
        $chi = $io['utente'] ?? null;
        $il = is_array($chi) && $id !== null && ($chi['id'] ?? null) === $id ? ($chi['foto_aggiornata_il'] ?? null) : null;

        return is_string($il) && $il !== '' && strlen($il) <= self::FOTO_IL_PIU_LUNGO ? $il : null;
    }

    /**
     * La foto nella persona dei dati (dalla `v4.1.0`): `foto`, l'indirizzo della rotta della foto (FotoDellaCornice) col `?v=` del
     * momento della foto, che cambia a ogni sostituzione e la tiene fuori dalla cache del browser, e `p`, di chi è
     * (`FotoDellaCornice::diChi()`); senza foto, niente.
     *
     * @return array{foto?: string}
     */
    private static function foto(?string $aggiornataIl, mixed $id): array
    {
        $p = is_string($id) && $id !== '' ? FotoDellaCornice::diChi($id) : null;

        return $aggiornataIl === null || $p === null ? [] : ['foto' => '/cornice/foto?v='.rawurlencode($aggiornataIl).'&p='.$p];
    }

    /**
     * L'assistenza dei dati (dalla `v4.22.0`, #2909): quella tenuta nella sessione, se è di questo accesso — l'id della sessione, che
     * zr-auth rinnova a ogni ingresso, e la persona —; altrimenti, con `$leggi`, quella di accessi.corrente.mostra, che resta nella
     * sessione per le pagine dopo anche quando non è un'assistenza (allora `assistenza` è null e la chiave non esce). Senza
     * `$leggi` non chiama: `subito()` e i dati ridotti dal 403 `accettazione_richiesta`. Una lettura che lancia non tiene niente.
     *
     * @return array{assistenza?: array{persona: array{nome: string, cognome: string|null, email: string}, sola_lettura: bool}}
     */
    private static function assistenza(bool $leggi): array
    {
        $di = [session()->getId(), Sessione::utente()['id'] ?? null];
        $tenuta = session(self::ASSISTENZA);

        if (is_array($tenuta) && $di[1] !== null && ($tenuta['di'] ?? null) === $di && array_key_exists('assistenza', $tenuta)) {
            $assistenza = $tenuta['assistenza'];
        } elseif ($leggi) {
            $assistenza = self::accessoCorrente();
            session()->put(self::ASSISTENZA, ['di' => $di, 'assistenza' => $assistenza]);
        } else {
            return [];
        }

        return is_array($assistenza) ? ['assistenza' => $assistenza] : [];
    }

    /**
     * accessi.corrente.mostra (GET /v1/accessi/corrente), col gettone del workspace, quello con cui il modulo scrive: è quello che
     * dice se c'è un'assistenza. Il gettone dell'accesso no: se nel browser c'era già una sessione della stessa persona, zr-auth lo
     * tiene accanto a quello dell'assistenza (`Sessione::entra`), e con lui la risposta sarebbe «non è un'assistenza» mentre lo
     * staff scrive a nome della persona (revisione di sicurezza dello sprint 115). `impersonificazione` è null per ogni gettone che
     * non è di assistenza; per l'assistenza la persona assistita, mai chi la fa, e `sola_lettura`. Se ne prendono nome, cognome (un
     * testo, o null), email e `sola_lettura`; l'id e la scadenza no. Una risposta senza `impersonificazione`, o con una che non ha
     * quella forma (nome o email che non sono testi non vuoti, `sola_lettura` che non è un booleano), è BackofficeNonRisponde.
     *
     * @return array{persona: array{nome: string, cognome: string|null, email: string}, sola_lettura: bool}|null
     */
    private static function accessoCorrente(): ?array
    {
        $rotta = 'GET /v1/accessi/corrente';
        $corrente = Api::workspace()->get('/v1/accessi/corrente')['data'] ?? null;

        if (! is_array($corrente) || ! array_key_exists('impersonificazione', $corrente)) {
            throw new BackofficeNonRisponde("La risposta di {$rotta} non porta `impersonificazione`.");
        }

        $assistenza = $corrente['impersonificazione'];
        if ($assistenza === null) {
            return null;
        }

        $utente = is_array($assistenza) ? ($assistenza['utente'] ?? null) : null;
        [$nome, $email] = self::testi($utente, ['nome', 'email'], $rotta);
        $cognome = is_array($utente) ? ($utente['cognome'] ?? null) : null;

        if ($nome === '' || $email === '' || ($cognome !== null && ! is_string($cognome)) || ! is_array($assistenza) || ! is_bool($assistenza['sola_lettura'] ?? null)) {
            throw new BackofficeNonRisponde("L'impersonificazione della risposta di {$rotta} non ha la forma del contratto.");
        }

        return ['persona' => ['nome' => $nome, 'cognome' => $cognome, 'email' => $email], 'sola_lettura' => $assistenza['sola_lettura']];
    }

    /**
     * io.mostra (GET /v1/io), letto da `lettura()`: porta le notifiche non lette della persona nel workspace in cui è
     * entrata (`notifiche_non_lette`, il numero intero e non una pagina contata) e la persona com'è nel profilo, che va a
     * `Sessione::aggiorna`. Col gettone del workspace: con quello dell'accesso il backoffice non ha un workspace e alle non
     * lette risponde null. Un numero che manca, o che non è un intero da zero in su, è un guasto e non «zero non lette»: una
     * campanella vuota per un guasto non si distinguerebbe da nessuna notifica. E di una risposta guasta non si prende
     * niente, nemmeno la persona: lancia prima che la sessione cambi.
     *
     * @return array{notifiche_non_lette: int<0, max>, ...} i `data` di io.mostra
     */
    private static function ioMostra(): array
    {
        $io = Api::workspace()->get('/v1/io')['data'] ?? null;

        if (! is_array($io) || ! is_int($io['notifiche_non_lette'] ?? null) || $io['notifiche_non_lette'] < 0) {
            throw new BackofficeNonRisponde('La risposta di GET /v1/io non porta le notifiche non lette del workspace.');
        }

        return $io;
    }
}
