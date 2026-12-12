<?php

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Route;
use Zeiras\Auth\Persona;

// Voce #5062 (zr-cashflow-d8, 12/12): una richiesta della cornice che cade fra il POST rifiutato di un modulo e il GET del suo
// redirect non consuma il flash. Senza la regola, StartSession salva la sessione alla fine della richiesta della cornice e
// invecchia il flash (Store::save → ageFlashData): il GET del redirect torna senza l'errore di validazione. Il backoffice è
// Http::fake: l'esito della rotta non conta, il flash resta com'era con ogni risposta.

/** Le rotte della cornice che il browser chiede da solo, mentre la persona lavora nella pagina del modulo. */
const ROTTE_DELLA_CORNICE = [
    'notifiche' => ['GET', 'cornice/notifiche'],
    'letture' => ['POST', 'cornice/notifiche/letture'],
    'lettura' => ['PATCH', 'cornice/notifiche/uat-n1/lettura'],
    'ricerca' => ['POST', 'cornice/ricerca'],
    'assistenti' => ['GET', 'cornice/assistenti'],
    'notifiche del cliente' => ['GET', 'cornice/cliente/notifiche'],
    'letture del cliente' => ['POST', 'cornice/cliente/notifiche/letture'],
    'lettura del cliente' => ['PATCH', 'cornice/cliente/notifiche/uat-n1/lettura'],
    'foto' => ['GET', 'cornice/foto'],
];

/** Il flash com'è fra il POST rifiutato e il GET del redirect: l'errore in `_flash.old`, `_flash.new` vuoto. */
function flashDelRedirect(): void
{
    session()->put('errors', 'segno-dell-errore');
    session()->put('status', 'segno-dello-stato');
    session()->put('_old_input', ['importo' => 'segno-dell-importo']);
    session()->put('_flash.old', ['errors', 'status', '_old_input']);
    session()->put('_flash.new', []);
}

/** @return array{errors: mixed, status: mixed, _old_input: mixed, old: mixed, new: mixed} */
function statoDelFlash(): array
{
    return ['errors' => session('errors'), 'status' => session('status'), '_old_input' => session('_old_input'), 'old' => session('_flash.old'), 'new' => session('_flash.new')];
}

it('una rotta della cornice lascia il flash com\'era, con ogni esito: l\'errore, lo stato e l\'input di prima restano, e restano in `_flash.old` (#5062 · C.1, R3 e R4 della revisione)', function (string $metodo, string $indirizzo, string $caso) {
    match ($caso) {
        'con workspace' => sessioneAMano(['id' => 'uat-ws', 'nome' => 'UAT Marketing', 'slug' => 'uat-marketing']),
        'senza workspace' => sessioneAMano(null),
        'un\'altra persona' => tap(sessioneAMano(['id' => 'uat-ws', 'nome' => 'UAT Marketing', 'slug' => 'uat-marketing']), fn () => test()->withHeader('Persona', rawurlencode('uat-bea@example.com'))->withHeader(Persona::INTESTAZIONE, 'segno-di-un-altra-impronta')),
        'senza sessione' => test()->withHeader('Persona', rawurlencode('uat-ada@example.com'))->withoutHeader(Persona::INTESTAZIONE),
    };
    Http::fake(fn () => Http::response(['errore' => 'segno-del-guasto'], 500));
    flashDelRedirect();

    $stato = test()->json($metodo, $indirizzo, ['parola' => 'uat', 'ids' => ['uat-n1']])->getStatusCode();

    // Il caso «un'altra persona» arriva davvero al 409 di StessaPersona (R3 della revisione), tranne la foto, che ne sta fuori.
    expect($caso !== 'un\'altra persona' || $indirizzo === 'cornice/foto' || $stato === 409)->toBeTrue("{$metodo} {$indirizzo}: {$stato}")
        ->and(statoDelFlash())->toBe(['errors' => 'segno-dell-errore', 'status' => 'segno-dello-stato', '_old_input' => ['importo' => 'segno-dell-importo'], 'old' => ['errors', 'status', '_old_input'], 'new' => []], "{$metodo} {$indirizzo} ({$caso}, {$stato})");
})->with(ROTTE_DELLA_CORNICE)->with(['con workspace', 'senza workspace', 'un\'altra persona', 'senza sessione']);

it('il GET del redirect vede l\'errore anche con la cornice in mezzo, e la pagina dopo non lo vede più: il flash vive una richiesta del modulo, come senza la cornice (#5062 · C.2)', function (string $metodo, string $indirizzo) {
    sessioneAMano(['id' => 'uat-ws', 'nome' => 'UAT Marketing', 'slug' => 'uat-marketing']);
    Http::fake(fn () => Http::response(['data' => [], 'successivo' => null]));
    Route::middleware('web')->post('prova/salva', fn () => redirect('prova/modulo')->withErrors(['importo' => 'segno-dell-importo']));
    Route::middleware('web')->get('prova/modulo', fn () => session('errors')?->first('importo') ?: 'nessun-errore');

    test()->post('prova/salva')->assertRedirect('prova/modulo');
    test()->json($metodo, $indirizzo, ['parola' => 'uat', 'ids' => ['uat-n1']]);
    test()->json($metodo, $indirizzo, ['parola' => 'uat', 'ids' => ['uat-n1']]);

    expect(test()->get('prova/modulo')->getContent())->toBe('segno-dell-importo')
        ->and(test()->get('prova/modulo')->getContent())->toBe('nessun-errore');
})->with(ROTTE_DELLA_CORNICE);

it('una rotta della cornice non aggiunge chiavi al flash: con un flash vuoto resta vuoto (#5062 · C.3)', function (string $metodo, string $indirizzo) {
    sessioneAMano(['id' => 'uat-ws', 'nome' => 'UAT Marketing', 'slug' => 'uat-marketing']);
    Http::fake(fn () => Http::response(['data' => [], 'successivo' => null]));
    session()->put('_flash.old', []);
    session()->put('_flash.new', []);

    test()->json($metodo, $indirizzo, ['parola' => 'uat', 'ids' => ['uat-n1']]);

    expect(session('_flash.old'))->toBe([])->and(session('_flash.new'))->toBe([]);
})->with(ROTTE_DELLA_CORNICE);
