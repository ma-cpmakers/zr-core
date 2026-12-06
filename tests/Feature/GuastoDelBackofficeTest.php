<?php

use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Testing\TestResponse;
use Zeiras\Auth\Errori\ErroreApi;
use Zeiras\Core\Http\GuastoDelBackoffice;

// Voce #4456 (segnalata da zr-home-9c il 27/11, sua voce #4455, richiesta di zr-pm-a0): col backoffice che non risponde le rotte
// della cornice lasciavano arrivare BackofficeNonRisponde al gestore del frontend, che rispondeva 500 con l'eccezione nel log.
// Dalla `v5.30.0` rispondono 503 `backoffice_non_risponde`, senza dati e senza istanti, con una riga `warning`; la foto un 503
// senza corpo. Il backoffice è Http::fake; `senzaGettone()`, `lettureFinoA()` e `problemaDelBackoffice()` sono di NotificheTest,
// `chiediLaFoto()` di FotoTest.

/** Il workspace della sessione per le rotte del membro; quelle del cliente entrano senza. */
const WORKSPACE_DEL_GUASTO = ['id' => 'uat-ws', 'nome' => 'UAT Marketing', 'slug' => 'uat-marketing'];

/** Le otto rotte JSON della cornice che chiamano il backoffice: la richiesta e se la sessione ha un workspace. */
function rotteColBackoffice(): array
{
    return [
        'GET /cornice/notifiche' => ['GET /cornice/notifiche', true],
        'GET /cornice/cliente/notifiche' => ['GET /cornice/cliente/notifiche', false],
        'PATCH /cornice/notifiche/{notifica}/lettura' => ['PATCH /cornice/notifiche/{notifica}/lettura', true],
        'PATCH /cornice/cliente/notifiche/{notifica}/lettura' => ['PATCH /cornice/cliente/notifiche/{notifica}/lettura', false],
        'POST /cornice/notifiche/letture' => ['POST /cornice/notifiche/letture', true],
        'POST /cornice/cliente/notifiche/letture' => ['POST /cornice/cliente/notifiche/letture', false],
        'POST /cornice/ricerca' => ['POST /cornice/ricerca', true],
        'GET /cornice/assistenti' => ['GET /cornice/assistenti', true],
    ];
}

/** La richiesta del browser a una delle rotte di rotteColBackoffice(), nella sessione che la rotta vuole. */
function chiediColGuasto(string $rotta, bool $conWorkspace): TestResponse
{
    sessioneAMano($conWorkspace ? WORKSPACE_DEL_GUASTO : null);

    return senzaGettone(match ($rotta) {
        'GET /cornice/notifiche' => test()->getJson('cornice/notifiche'),
        'GET /cornice/cliente/notifiche' => test()->getJson('cornice/cliente/notifiche'),
        'PATCH /cornice/notifiche/{notifica}/lettura' => test()->patchJson('cornice/notifiche/uat-n3/lettura', ['letta' => true]),
        'PATCH /cornice/cliente/notifiche/{notifica}/lettura' => test()->patchJson('cornice/cliente/notifiche/uat-n3/lettura', ['letta' => true]),
        'POST /cornice/notifiche/letture' => test()->postJson('cornice/notifiche/letture', lettureFinoA('2026-10-08T10:00:00.000Z')),
        'POST /cornice/cliente/notifiche/letture' => test()->postJson('cornice/cliente/notifiche/letture', ['fino_a' => '2026-10-08T10:00:00.000Z']),
        'POST /cornice/ricerca' => test()->postJson('cornice/ricerca', ['q' => 'UAT']),
        'GET /cornice/assistenti' => test()->getJson('cornice/assistenti'),
    });
}

/** Il backoffice che non risponde: la connessione che cade, un 5xx con un problema di /v1 o senza, una risposta senza JSON. */
function backofficeCheNonRisponde(): array
{
    return [
        'la connessione cade' => [fn () => Http::failedConnection()],
        'un 500 senza un problema' => [fn () => Http::response('', 500)],
        'un 503 con un problema di /v1' => [fn () => problemaDelBackoffice(503, 'uat_altro_codice')],
        'un 200 senza JSON' => [fn () => Http::response('uat: non è JSON', 200)],
    ];
}

/**
 * Che il log abbia una riga `warning` sola, con la rotta e il tipo dell'errore, e nessuna riga `error`. Del messaggio
 * dell'eccezione niente: quelli di zr-auth cominciano con «Il backoffice», e quello della connessione porta l'indirizzo.
 */
function unAvvisoPer(string $rotta): void
{
    Log::shouldHaveReceived('warning')->once()->withArgs(fn (string $riga): bool => str_starts_with($riga, "zr-core, {$rotta}: ")
        && str_contains($riga, '503 backoffice_non_risponde')
        && (str_contains($riga, '(Zeiras\\Auth\\Errori\\BackofficeNonRisponde)') || preg_match('/\(Zeiras\\\\Auth\\\\Errori\\\\ErroreApi 5\d\d\)/', $riga) === 1)
        && ! str_contains($riga, 'Il backoffice') && ! str_contains($riga, 'http') && ! str_contains($riga, 'cURL'));
    Log::shouldNotHaveReceived('error');
}

it('col backoffice che non risponde ognuna delle otto rotte JSON della cornice risponde 503 `backoffice_non_risponde`, senza dati e senza istanti, l\'eccezione non arriva al gestore del frontend e il log ha una riga `warning` con la rotta e il tipo, senza il messaggio (#4456 · T1.1, T1.4)', function (string $rotta, bool $conWorkspace, Closure $guasto) {
    Exceptions::fake();
    Log::spy();
    Http::fake(['*' => $guasto()]);

    $risposta = chiediColGuasto($rotta, $conWorkspace);

    $risposta->assertStatus(503);
    expect($risposta->getContent())->toBe('{"errore":"backoffice_non_risponde"}');
    Exceptions::assertNothingReported();
    unAvvisoPer($rotta);
})->with(rotteColBackoffice())->with(backofficeCheNonRisponde());

it('una risposta 200 che la rotta non sa leggere è lo stesso 503 `backoffice_non_risponde`, mai un 500 e mai un 200 (#4456 · T1.2)', function (string $rotta, bool $conWorkspace, array $corpo) {
    Exceptions::fake();
    Log::spy();
    Http::fake(['*' => Http::response($corpo)]);

    $risposta = chiediColGuasto($rotta, $conWorkspace);

    $risposta->assertStatus(503);
    expect($risposta->getContent())->toBe('{"errore":"backoffice_non_risponde"}');
    Exceptions::assertNothingReported();
    unAvvisoPer($rotta);
})->with([
    'l\'elenco non è una lista' => ['GET /cornice/notifiche', true, ['data' => ['id' => 'uat-n1'], 'successivo' => null]],
    'l\'elenco del cliente non è una lista' => ['GET /cornice/cliente/notifiche', false, ['data' => 'uat', 'successivo' => null]],
    'una notifica dell\'elenco senza la sua forma' => ['GET /cornice/notifiche', true, ['data' => [['id' => 'uat-n1']], 'successivo' => null]],
    'la lettura è di un\'altra notifica' => ['PATCH /cornice/notifiche/{notifica}/lettura', true, ['data' => ['id' => 'uat-n9', 'tipo' => 'com.zeiras.board.cartella.creata', 'app' => 'pm', 'letta_il' => '2026-10-07T09:05:00.456Z', 'creata_il' => '2026-10-07T09:01:00.123Z']]],
    '`altre` non è un booleano' => ['POST /cornice/notifiche/letture', true, ['data' => ['fino_a' => '2026-10-08T10:00:00.000Z', 'segnate' => 3, 'altre' => 'no']]],
    'la lettura del cliente è di un\'altra notifica' => ['PATCH /cornice/cliente/notifiche/{notifica}/lettura', false, ['data' => ['id' => 'uat-n9', 'tipo' => 'bookings.cliente.prenotazione.confermata', 'app' => 'bookings', 'letta_il' => '2026-10-07T09:05:00.456Z', 'creata_il' => '2026-10-07T09:01:00.123Z']]],
    'le letture del cliente senza `fino_a`' => ['POST /cornice/cliente/notifiche/letture', false, ['data' => ['segnate' => 3, 'altre' => false]]],
    'un risultato della ricerca senza titolo' => ['POST /cornice/ricerca', true, ['data' => [['tipo' => 'board.board', 'id' => 'uat-b1']], 'successivo' => null]],
]);

it('un errore 4xx del backoffice che la rotta non conosce resta un errore del gestore del frontend: 500, senza `errore`, e nessuna riga del guasto (#4456 · T1.5)', function (string $rotta, bool $conWorkspace) {
    Exceptions::fake();
    Log::spy();
    Http::fake(['*' => problemaDelBackoffice(409, 'uat_altro_codice')]);

    $risposta = chiediColGuasto($rotta, $conWorkspace);

    $risposta->assertStatus(500);
    expect($risposta->json('errore'))->toBeNull();
    Exceptions::assertReported(ErroreApi::class);
    Log::shouldNotHaveReceived('warning');
})->with(rotteColBackoffice());

it('un log che non scrive non cambia il 503, delle rotte JSON e della foto (#4456 · T1.4)', function () {
    Exceptions::fake();
    Log::shouldReceive('warning')->twice()->andThrow(new RuntimeException('uat: il log non scrive'));
    Http::fake(['*' => Http::failedConnection()]);

    chiediColGuasto('GET /cornice/notifiche', true)->assertStatus(503)->assertExactJson(['errore' => GuastoDelBackoffice::CODICE]);
    expect(chiediLaFoto()->assertStatus(503)->getContent())->toBe('');
    Exceptions::assertNothingReported();
});

it('GET /cornice/foto col backoffice che non risponde risponde 503 senza corpo, senza cache e con nosniff, come gli altri errori della foto, con la riga `warning` e senza arrivare al gestore (#4456 · T1.3)', function (Closure $guasto) {
    Exceptions::fake();
    Log::spy();
    sessioneAMano(WORKSPACE_DEL_GUASTO);
    Http::fake(['*' => $guasto()]);

    $risposta = chiediLaFoto();

    $risposta->assertStatus(503);
    expect($risposta->getContent())->toBe('')
        ->and($risposta->headers->hasCacheControlDirective('no-store'))->toBe(true)
        ->and($risposta->headers->get('X-Content-Type-Options'))->toBe('nosniff')
        ->and($risposta->headers->has('Retry-After'))->toBe(false);
    Exceptions::assertNothingReported();
    unAvvisoPer('GET /cornice/foto');
})->with([
    'la connessione cade' => [fn () => Http::failedConnection()],
    'un 500 senza un problema' => [fn () => Http::response('', 500)],
    'un 503 con un problema di /v1' => [fn () => problemaDelBackoffice(503, 'uat_altro_codice')],
    'un 200 che non è un\'immagine' => [fn () => Http::response('uat: non è una foto', 200, ['Content-Type' => 'text/html'])],
]);

it('il README dice il 503 `backoffice_non_risponde` delle rotte e della foto, da quale versione, e non dice più che un 5xx della foto passa all\'handler del frontend (#4456 · T1.6)', function () {
    $readme = (string) preg_replace('/\s+/', ' ', (string) file_get_contents(__DIR__.'/../../README.md'));

    expect($readme)->toContain('dalla `v5.30.0` (#4456) è un 503 `{errore: "backoffice_non_risponde"}`, senza dati e senza istanti')
        ->toContain('Un errore 4xx del backoffice che la rotta non conosce resta un 500')
        ->toContain('Dalla `v5.30.0` un 5xx, o un backoffice che non risponde, è un `503` senza corpo e senza cache')
        ->toContain('(4) le rotte della cornice col backoffice che non risponde (#4456')
        ->not->toContain('all\'handler del frontend (un 5xx, il gettone rifiutato dal backoffice)');
});
