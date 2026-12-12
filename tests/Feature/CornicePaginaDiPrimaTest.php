<?php

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Route;
use Zeiras\Auth\Persona;

// Voce #5065: le GET della cornice arrivano dalla `fetch` senza `X-Requested-With`, e StartSession (storeCurrentUrl, alla fine
// della richiesta) le ricordava come `_previous.url`: il `back()` di un modulo portava a un JSON. La foto lo evita dalla v4.1.0.
// Il backoffice è Http::fake: l'esito della rotta non conta, la pagina di prima resta quella del modulo con ogni risposta.

/** Le GET della cornice che il browser chiede da solo, mentre la persona lavora nella pagina del modulo. */
const GET_DELLA_CORNICE = [
    'notifiche' => ['cornice/notifiche'],
    'assistenti' => ['cornice/assistenti'],
    'notifiche del cliente' => ['cornice/cliente/notifiche'],
    'foto' => ['cornice/foto'],
];

/** Una pagina del modulo e un invio che il modulo rifiuta con `back()`. */
function paginaDelModulo(): void
{
    Route::middleware('web')->get('prova/modulo', fn () => 'pagina-del-modulo');
    Route::middleware('web')->get('prova/altra', fn () => 'altra-pagina');
    Route::middleware('web')->post('prova/salva', fn () => back()->withErrors(['importo' => 'segno-dell-importo']));
}

it('una GET della cornice, con ogni esito, lascia la pagina del modulo come pagina di prima (#5065 · T1.1)', function (string $indirizzo, int $esito) {
    sessioneAMano(['id' => 'uat-ws', 'nome' => 'UAT Marketing', 'slug' => 'uat-marketing']);
    Http::fake(fn () => Http::response($esito === 200 ? ['data' => [], 'successivo' => null] : ['errore' => 'segno-del-guasto'], $esito));
    paginaDelModulo();

    test()->get('prova/modulo')->assertOk();
    test()->get($indirizzo);

    expect(session()->previousUrl())->toBe(url('prova/modulo'), "{$indirizzo} ({$esito})");
})->with(GET_DELLA_CORNICE)->with([200, 403, 500]);

it('il back() di un invio rifiutato torna alla pagina del modulo anche con una GET della cornice in mezzo (#5065 · T1.2)', function (string $indirizzo) {
    sessioneAMano(['id' => 'uat-ws', 'nome' => 'UAT Marketing', 'slug' => 'uat-marketing']);
    Http::fake(fn () => Http::response(['data' => [], 'successivo' => null]));
    paginaDelModulo();

    test()->get('prova/modulo')->assertOk();
    test()->get($indirizzo);

    test()->post('prova/salva')->assertRedirect(url('prova/modulo'));
})->with(GET_DELLA_CORNICE);

it('una pagina del modulo dopo la cornice resta la pagina di prima: la regola è solo delle rotte della cornice (#5065 · T1.3)', function (string $indirizzo) {
    sessioneAMano(['id' => 'uat-ws', 'nome' => 'UAT Marketing', 'slug' => 'uat-marketing']);
    Http::fake(fn () => Http::response(['data' => [], 'successivo' => null]));
    paginaDelModulo();

    test()->get('prova/modulo')->assertOk();
    test()->get($indirizzo);
    test()->get('prova/altra')->assertOk();

    expect(session()->previousUrl())->toBe(url('prova/altra'));
})->with(GET_DELLA_CORNICE);

it('senza sessione la guardia di zr-auth risponde come prima, perché la richiesta è segnata come del JS solo dopo la rotta: una navigazione va all\'ingresso e ricorda il ritorno (#5065 · T1.4, R1 della revisione)', function (string $indirizzo) {
    Http::fake(fn () => Http::response(['data' => [], 'successivo' => null]));
    test()->withoutHeader('Persona')->withoutHeader(Persona::INTESTAZIONE);

    test()->get($indirizzo, ['Sec-Fetch-Dest' => 'document', 'Accept' => '*/*'])->assertRedirect();

    expect((string) session('url.intended'))->toContain($indirizzo);
    Http::assertNothingSent();
})->with(GET_DELLA_CORNICE);
