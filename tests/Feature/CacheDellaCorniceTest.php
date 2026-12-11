<?php

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Route;
use Zeiras\Auth\Api;
use Zeiras\Auth\Errori\ErroreApi;
use Zeiras\Core\Cornice;

// Voce #4715 (zr-project #4684, zr-pm-70 04/12). La cornice non rifà a ogni pagina le quattro letture del backoffice — app.elenca
// (/v1/app), io.mostra (/v1/io), io.workspace.elenca (/v1/io/workspace), io.aziende.elenca (/v1/io/aziende) —: le tiene nella
// sessione per 60 secondi, con la chiave persona + workspace + accesso. Le letture si contano con richiesteA(), il backoffice
// è backoffice() di CorniceDatiTest.

/** Le quattro letture che la cache risparmia. */
const LE_QUATTRO = ['/v1/app', '/v1/io', '/v1/io/workspace', '/v1/io/aziende'];

/** Quante volte è stata fatta ognuna delle quattro letture, per percorso. */
function quanteLetture(): array
{
    return collect(LE_QUATTRO)->mapWithKeys(fn (string $percorso) => [$percorso => richiesteA($percorso)->count()])->all();
}

/** @return array<string, int> le quattro letture fatte $volte volte ognuna */
function letteVolte(int $volte): array
{
    return array_fill_keys(LE_QUATTRO, $volte);
}

/** Un secondo workspace della stessa persona. */
function vendite(): array
{
    return ['id' => 'ws-vendite', 'nome' => 'UAT vendite', 'slug' => 'uat-vendite'];
}

/**
 * Il backoffice coi conti che cambiano a ogni lettura: io.mostra dà le non lette di $nonLette, che il caso cambia, e app.elenca
 * un prodotto il cui stato è $stato. Una POST a /v1/io/profilo risponde 200, e /v1/vietato lo stato e il codice di $vietato.
 */
function backofficeCheCambia(int &$nonLette, string &$stato, array &$vietato = [403, 'permesso_negato']): void
{
    backoffice([
        '/v1/io' => function () use (&$nonLette) {
            return Http::response(ioMostra($nonLette));
        },
        '/v1/app' => function () use (&$stato) {
            return Http::response(['data' => [['codice' => 'pm', 'stato' => $stato]], 'successivo' => null]);
        },
        '/v1/io/profilo' => ['data' => ['ok' => true]],
        '/v1/vietato' => function () use (&$vietato) {
            return Http::response(['codice' => $vietato[1], 'detail' => 'no'], $vietato[0]);
        },
        '/v1/io/aziende' => ['data' => [['id' => 'az-b', 'nome' => 'UAT agenzia']], 'successivo' => null],
        '/v1/io/workspace' => ['data' => [[...marketing(), 'ruolo' => 'membro', 'azienda_id' => 'az-b'], [...vendite(), 'ruolo' => 'membro', 'azienda_id' => 'az-b']], 'successivo' => null],
    ]);
}

beforeEach(function () {
    Carbon::setTestNow(Carbon::parse('2026-12-10 09:00:00', 'UTC'));
});

it('due pagine di fila della stessa persona nello stesso workspace, entro 60 s: la seconda non rifà le quattro letture e mostra gli stessi dati (#4715 T1.1)', function () {
    $nonLette = 3;
    $stato = 'attivo';
    sessioneAMano(marketing());
    backofficeCheCambia($nonLette, $stato);

    $prima = $this->get('w/uat-marketing/cornice')->assertOk()->json();
    expect(quanteLetture())->toBe(letteVolte(1));

    $nonLette = 9;
    $stato = 'disponibile';
    Carbon::setTestNow(now()->addSeconds(30));
    $seconda = $this->get('w/uat-marketing/cornice')->assertOk()->json();

    expect(quanteLetture())->toBe(letteVolte(1))
        ->and($seconda)->toBe($prima)
        ->and($seconda['non_lette'])->toBe(3)
        ->and($seconda['prodotti'])->toBe(['pm' => 'attivo']);
});

it('due dati() nella stessa richiesta rileggono ancora tutto, col loro segno: la cache vale dalla pagina dopo (#4715 T1.1)', function () {
    $nonLette = 3;
    $stato = 'attivo';
    sessioneAMano(marketing());
    backofficeCheCambia($nonLette, $stato);
    Route::middleware('web')->get('w/{slug}/due-volte', fn () => [Cornice::dati(), Cornice::dati()]);

    $this->get('w/uat-marketing/due-volte')->assertOk();

    expect(quanteLetture())->toBe(letteVolte(2));
});

it('la cache è della persona, del workspace e dell\'accesso: un\'altra persona, la stessa in un altro workspace o in un accesso nuovo rileggono e vedono i loro dati (#4715 T1.2, T1.4)', function (Closure $cambia, int $nonLetteDopo) {
    $nonLette = 3;
    $stato = 'attivo';
    sessioneAMano(marketing());
    backofficeCheCambia($nonLette, $stato);
    $this->get('w/uat-marketing/cornice')->assertOk();

    $nonLette = $nonLetteDopo;
    $stato = 'disponibile';
    Carbon::setTestNow(now()->addSeconds(10));
    $cambia();
    $dopo = $this->get('w/uat-marketing/cornice')->assertOk()->json();

    expect(quanteLetture())->toBe(letteVolte(2))
        ->and($dopo['non_lette'])->toBe($nonLetteDopo)
        ->and($dopo['prodotti'])->toBe(['pm' => 'disponibile']);
})->with([
    'un\'altra persona' => [fn () => sessioneAMano(marketing(), 'en', ['id' => 'uat-bea', 'nome' => 'UAT Bea', 'email' => 'uat-bea@example.com']), 5],
    'la stessa in un altro workspace' => [fn () => sessioneAMano(vendite()), 6],
    'la stessa in un accesso nuovo' => [fn () => sessioneAMano(marketing()), 7],
]);

it('dopo 60 s le quattro letture si rifanno; a 59 s no (#4715 T1.3)', function (int $secondi, int $volte) {
    $nonLette = 3;
    $stato = 'attivo';
    sessioneAMano(marketing());
    backofficeCheCambia($nonLette, $stato);
    $this->get('w/uat-marketing/cornice')->assertOk();

    $nonLette = 4;
    Carbon::setTestNow(now()->addSeconds($secondi));
    $dopo = $this->get('w/uat-marketing/cornice')->assertOk()->json();

    expect(quanteLetture())->toBe(letteVolte($volte))
        ->and($dopo['non_lette'])->toBe($volte === 1 ? 3 : 4);
})->with([
    '59 s' => [59, 1],
    '61 s' => [61, 2],
]);

it('dopo una modifica mandata al backoffice (una POST col gettone della persona) la pagina dopo rilegge e mostra il dato nuovo (#4715 T1.4)', function () {
    $nonLette = 3;
    $stato = 'attivo';
    sessioneAMano(marketing());
    backofficeCheCambia($nonLette, $stato);
    Route::middleware('web')->post('w/{slug}/profilo', fn () => Api::persona()->post('/v1/io/profilo', ['nome' => 'UAT Ada']));
    $this->get('w/uat-marketing/cornice')->assertOk();

    $stato = 'disponibile';
    $this->post('w/uat-marketing/profilo')->assertOk();
    $dopo = $this->get('w/uat-marketing/cornice')->assertOk()->json();

    expect(quanteLetture())->toBe(letteVolte(2))
        ->and($dopo['prodotti'])->toBe(['pm' => 'disponibile']);
});

it('un 401 o un 403 dell\'API svuota la cache: la pagina dopo rilegge (#4715 T1.5)', function (int $codiceHttp, string $codice) {
    $nonLette = 3;
    $stato = 'attivo';
    $vietato = [$codiceHttp, $codice];
    sessioneAMano(marketing());
    backofficeCheCambia($nonLette, $stato, $vietato);
    Route::middleware('web')->get('w/{slug}/vietato', function () {
        try {
            Api::workspace()->get('/v1/vietato');
        } catch (ErroreApi) {
            return 'rifiutato';
        }

        return 'passato';
    });
    $this->get('w/uat-marketing/cornice')->assertOk();

    $this->get('w/uat-marketing/vietato')->assertOk()->assertSee('rifiutato');
    $this->get('w/uat-marketing/cornice')->assertOk();

    expect(quanteLetture())->toBe(letteVolte(2));
})->with([
    '403' => [403, 'permesso_negato'],
    '401 che non chiude la sessione' => [401, 'cliente_non_riconosciuto'],
]);

it('una lettura del backoffice che riesce non svuota la cache, e una chiamata a un altro indirizzo nemmeno (#4715 T1.1)', function () {
    $nonLette = 3;
    $stato = 'attivo';
    sessioneAMano(marketing());
    backofficeCheCambia($nonLette, $stato);
    Route::middleware('web')->get('w/{slug}/legge', fn () => Api::workspace()->get('/v1/io'));
    $this->get('w/uat-marketing/cornice')->assertOk();

    $this->get('w/uat-marketing/legge')->assertOk();
    $this->get('w/uat-marketing/cornice')->assertOk();

    expect(richiesteA('/v1/app')->count())->toBe(1);
});

it('dati ridotti dal 403 accettazione_richiesta non restano in cache: la pagina dopo rilegge (#4715 T1.5)', function () {
    sessioneAMano(marketing());
    $chiamate = 0;
    backoffice([
        '/v1/app' => function () use (&$chiamate) {
            $chiamate++;

            return Http::response(['codice' => 'accettazione_richiesta', 'detail' => 'accetta'], 403);
        },
    ]);

    $this->get('w/uat-marketing/cornice')->assertOk()->assertJsonPath('accettazione_richiesta', true);
    $this->get('w/uat-marketing/cornice')->assertOk()->assertJsonPath('accettazione_richiesta', true);

    expect($chiamate)->toBe(2);
});

it('con la pagina e la sua richiesta rimandata (Cornice::lingua() e poi Cornice::dopo()) la cache si scrive, e la pagina dopo non rilegge (#4715 T1.1, R1 della revisione)', function () {
    $nonLette = 3;
    $stato = 'attivo';
    sessioneAMano(marketing());
    backofficeCheCambia($nonLette, $stato);

    Cornice::lingua();
    richiestaNuova();
    Carbon::setTestNow(now()->addSeconds(2));
    Cornice::dopo();
    expect(quanteLetture())->toBe(letteVolte(1));

    richiestaNuova();
    Carbon::setTestNow(now()->addSeconds(20));
    Cornice::lingua();
    $dati = Cornice::dati();

    expect(quanteLetture())->toBe(letteVolte(1))
        ->and($dati['non_lette'] ?? null)->toBe(3);
});

it('Cornice::dopo() dalla cache dà i dati e la sessione col segno della loro lettura e, in fondo, `risposta_il` col segno di questa richiesta: nel browser completa la cornice ridotta di dopo 15 s (voce #5038)', function () {
    $nonLette = 3;
    $stato = 'attivo';
    sessioneAMano(marketing());
    backofficeCheCambia($nonLette, $stato);

    Cornice::lingua();
    richiestaNuova();
    Carbon::setTestNow(now()->addSeconds(2));
    $letti = (array) Cornice::dopo();

    // La pagina dopo, e la sua richiesta rimandata arrivata a 17 s: dalla cache.
    richiestaNuova();
    Carbon::setTestNow(now()->addSeconds(17));
    $dopo = (array) Cornice::dopo();

    expect(quanteLetture())->toBe(letteVolte(1))
        ->and(array_key_exists('risposta_il', $letti))->toBeFalse()
        ->and($dopo['aggiornati_il'] ?? null)->toBe('2026-12-10T09:00:00.000000Z')
        ->and($dopo['sessione_il'] ?? null)->toBe('2026-12-10T09:00:00.000000Z')
        ->and(array_key_last($dopo))->toBe('risposta_il')
        ->and($dopo['risposta_il'] ?? null)->toBe('2026-12-10T09:00:19.000000Z');
});

it('una modifica o un 403 a metà richiesta toglie anche la lettura che quella richiesta ha preso dalla cache: Cornice::dati() dopo rilegge (#4715 T1.4, T1.5, R2 della revisione)', function () {
    $nonLette = 3;
    $stato = 'attivo';
    sessioneAMano(marketing());
    backofficeCheCambia($nonLette, $stato);
    Route::middleware('web')->post('w/{slug}/modifica-e-cornice', function () {
        Cornice::lingua();
        Api::persona()->post('/v1/io/profilo', ['nome' => 'UAT Ada']);

        return Cornice::dati();
    });
    $this->get('w/uat-marketing/cornice')->assertOk();

    $stato = 'disponibile';
    $this->post('w/uat-marketing/modifica-e-cornice')->assertOk()->assertJsonPath('prodotti', ['pm' => 'disponibile']);

    expect(quanteLetture())->toBe(letteVolte(2));
});

it('una modifica che non riceve risposta (la connessione cade) toglie la cache lo stesso: il backoffice può averla applicata (#4715 T1.4, R4 della revisione)', function () {
    $nonLette = 3;
    $stato = 'attivo';
    sessioneAMano(marketing());
    backofficeCheCambia($nonLette, $stato);
    Http::fake(['*/v1/io/caduta' => fn () => Http::failedConnection()]);
    Route::middleware('web')->post('w/{slug}/caduta', function () {
        try {
            Api::persona()->post('/v1/io/caduta', ['nome' => 'UAT Ada']);
        } catch (Throwable) {
            return 'caduta';
        }

        return 'arrivata';
    });
    $this->get('w/uat-marketing/cornice')->assertOk();

    $this->post('w/uat-marketing/caduta')->assertOk()->assertSee('caduta');
    $this->get('w/uat-marketing/cornice')->assertOk();

    expect(richiesteA('/v1/app')->count())->toBe(2);
});

it('l\'indirizzo del backoffice si riconosce anche scritto con le maiuscole nell\'host o con la porta 443 (#4715 T1.4, R6 della revisione)', function () {
    $nonLette = 3;
    $stato = 'attivo';
    sessioneAMano(marketing());
    backofficeCheCambia($nonLette, $stato);
    $api = rtrim((string) config('zr-auth.api'), '/');
    $host = (string) parse_url($api, PHP_URL_HOST);
    Route::middleware('web')->post('w/{slug}/profilo', fn () => Api::persona()->post('/v1/io/profilo', ['nome' => 'UAT Ada']));
    $this->get('w/uat-marketing/cornice')->assertOk();

    config(['zr-auth.api' => str_replace($host, strtoupper($host).':443', $api)]);
    $this->post('w/uat-marketing/profilo')->assertOk();
    $this->get('w/uat-marketing/cornice')->assertOk();

    expect(richiesteA('/v1/app')->count())->toBe(2);
});
