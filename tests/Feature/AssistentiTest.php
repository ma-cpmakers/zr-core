<?php

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Testing\TestResponse;
use Zeiras\Auth\Testing\Gettone;
use Zeiras\Core\Http\AssistentiDellaCornice;

// v5.57.0 (voce #4797): gli assistenti del workspace per la sezione «Assistenti» della barra. La parte server legge
// assistenti.attivazioni.elenca col gettone del workspace e dà al browser di ogni assistente solo codice e stato; la risposta
// resta nella sessione 60 secondi, della persona e del workspace. Il backoffice è Http::fake.

/** Il workspace in cui entra la sessione dei test. */
const WORKSPACE_DEGLI_ASSISTENTI = ['id' => 'uat-ws', 'nome' => 'UAT Marketing', 'slug' => 'uat-marketing'];

/** La riga di assistenti.attivazioni.elenca com'è nel contratto: con canali e chiave, che dalla parte server non escono. */
function attivazione(string $agente, string $stato): array
{
    return ['agente' => $agente, 'stato' => $stato, 'slack' => ['messaggi_diretti' => true, 'canali_permessi' => ['segno-del-canale']], 'chiave' => ['segno-della-chiave' => true]];
}

/** La richiesta della cornice; ogni sua risposta è senza gettone. */
function assistenti(): TestResponse
{
    $risposta = test()->getJson('cornice/assistenti');
    Gettone::assenteDa($risposta);

    return $risposta;
}

it('GET /cornice/assistenti legge assistenti.attivazioni.elenca col gettone del workspace e dà di ogni assistente solo `agente` e `stato`: canali e chiave non arrivano al browser, una riga senza codice o con uno stato che non conosce non passa (#4797 · T1.1)', function () {
    $gettoni = sessioneAMano(WORKSPACE_DEGLI_ASSISTENTI);
    Http::fake(fn (Request $richiesta) => match (parse_url($richiesta->url(), PHP_URL_PATH)) {
        '/v1/assistenti/attivazioni' => Http::response($richiesta->hasHeader('Authorization', 'Bearer '.$gettoni['workspace'])
            ? ['data' => [attivazione('zed', 'attivo'), attivazione('ivy', 'spento'), attivazione('kai', 'sospeso'), ['stato' => 'attivo'], attivazione('dex', 'segno-di-uno-stato')], 'successivo' => null]
            : ['data' => [attivazione('zed', 'spento')], 'successivo' => null]),
    });

    $corpo = assistenti()->assertOk()->assertExactJson(['data' => [
        ['agente' => 'zed', 'stato' => 'attivo'],
        ['agente' => 'ivy', 'stato' => 'spento'],
        ['agente' => 'kai', 'stato' => 'sospeso'],
    ], 'workspace' => 'uat-marketing'])->getContent();
    expect($corpo)->not->toContain('segno-');
    Http::assertSentCount(1);
});

it('una seconda richiesta entro 60 secondi, della stessa persona e nello stesso workspace, non chiama il backoffice; dopo 60 secondi, o in un altro workspace, lo richiama (#4797 · T1.2)', function () {
    sessioneAMano(WORKSPACE_DEGLI_ASSISTENTI);
    $volte = 0;
    Http::fake(function () use (&$volte) {
        $volte++;

        return Http::response(['data' => [attivazione('zed', $volte === 1 ? 'spento' : 'attivo')], 'successivo' => null]);
    });

    assistenti()->assertOk()->assertExactJson(['data' => [['agente' => 'zed', 'stato' => 'spento']], 'workspace' => 'uat-marketing']);
    $this->travel(59)->seconds();
    assistenti()->assertOk()->assertExactJson(['data' => [['agente' => 'zed', 'stato' => 'spento']], 'workspace' => 'uat-marketing']);
    expect($volte)->toBe(1);

    $this->travel(2)->seconds();
    assistenti()->assertOk()->assertExactJson(['data' => [['agente' => 'zed', 'stato' => 'attivo']], 'workspace' => 'uat-marketing']);
    expect($volte)->toBe(2);

    sessioneAMano(['id' => 'uat-ws-2', 'nome' => 'UAT Vendite', 'slug' => 'uat-vendite']);
    // La risposta dice di quale workspace è (R1 della revisione della v5.57.0): il browser scarta quella di un altro.
    assistenti()->assertOk()->assertJsonPath('workspace', 'uat-vendite');
    expect($volte)->toBe(3);
});

it('dopo AssistentiDellaCornice::cambiati() la richiesta dopo, anche entro 60 secondi, richiama il backoffice e dà lo stato nuovo (#5050 · C.3)', function () {
    sessioneAMano(WORKSPACE_DEGLI_ASSISTENTI);
    $volte = 0;
    Http::fake(function () use (&$volte) {
        $volte++;

        return Http::response(['data' => [attivazione('zed', $volte === 1 ? 'spento' : 'attivo')], 'successivo' => null]);
    });

    assistenti()->assertOk()->assertJsonPath('data.0.stato', 'spento');
    AssistentiDellaCornice::cambiati();
    $this->travel(5)->seconds();
    assistenti()->assertOk()->assertExactJson(['data' => [['agente' => 'zed', 'stato' => 'attivo']], 'workspace' => 'uat-marketing']);
    expect($volte)->toBe(2);
});

it('senza sessione 401, con la sessione ma senza workspace 403, e il backoffice non si chiama (#4797 · T1.3)', function () {
    Http::fake();

    assistenti()->assertUnauthorized();

    sessioneAMano(null);

    assistenti()->assertForbidden()->assertExactJson(['errore' => 'gettone_senza_workspace']);
    Http::assertNothingSent();
});

it('una risposta del backoffice che non è una lista di /v1 è un guasto: 503 `backoffice_non_risponde`, mai un elenco vuoto, e non resta nella sessione (#4797 · T1.4)', function (mixed $corpo) {
    sessioneAMano(WORKSPACE_DEGLI_ASSISTENTI);
    $volte = 0;
    Http::fake(function () use (&$volte, $corpo) {
        $volte++;

        return Http::response($volte === 1 ? $corpo : ['data' => [attivazione('zed', 'attivo')], 'successivo' => null]);
    });

    assistenti()->assertStatus(503)->assertJsonPath('errore', 'backoffice_non_risponde');
    assistenti()->assertOk()->assertExactJson(['data' => [['agente' => 'zed', 'stato' => 'attivo']], 'workspace' => 'uat-marketing']);
})->with([
    'senza data' => [['successivo' => null]],
    'data un oggetto' => [['data' => ['agente' => 'zed', 'stato' => 'attivo']]],
]);

it('una lettura che fallisce per un altro motivo (il backoffice finto di zr-auth che non conosce il metodo) non è mai un 500: elenco vuoto col workspace, una riga nel log, e non resta nella sessione (#4797, zr-pm-70 06/12)', function () {
    sessioneAMano(WORKSPACE_DEGLI_ASSISTENTI);
    Log::spy();
    $volte = 0;
    Http::fake(function () use (&$volte) {
        if (++$volte === 1) {
            throw new LogicException('RichiestaSconosciuta: assistenti.attivazioni.elenca');
        }

        return Http::response(['data' => [attivazione('zed', 'attivo')], 'successivo' => null]);
    });

    assistenti()->assertOk()->assertExactJson(['data' => [], 'workspace' => 'uat-marketing']);
    Log::shouldHaveReceived('warning')->once()->withArgs(fn (string $riga): bool => str_contains($riga, 'GET /cornice/assistenti') && str_contains($riga, 'LogicException'));
    assistenti()->assertOk()->assertExactJson(['data' => [['agente' => 'zed', 'stato' => 'attivo']], 'workspace' => 'uat-marketing']);
    expect($volte)->toBe(2);
});
