<?php

use Illuminate\Contracts\Http\Kernel as HttpKernel;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Symfony\Component\HttpFoundation\Response;
use Zeiras\Auth\Http\Middleware\ConGettone;
use Zeiras\Auth\Http\Middleware\SoloDallaPersona;
use Zeiras\Core\Http\RedirectDopoScrittura;

// Voce #5112 (zr-project #5111, Decisione di zr-pm del 15/12). Un `back()` dopo una DELETE, chiesta da una `fetch` senza
// `X-Inertia`, usciva 302: il browser ripeteva la DELETE sull'indirizzo di provenienza. Il pacchetto mette il middleware primo
// del gruppo `web`, da sé: le rotte di questi casi sono quelle di un modulo, nel gruppo `web`, senza niente registrato a mano.
// Senza la guardia di zr-auth e il controllo del CSRF: qui si prova il redirect, non l'ingresso.

const VERBI_CHE_SCRIVONO = ['post', 'put', 'patch', 'delete'];

/** Una rotta del modulo nel gruppo `web`, per ogni verbo, con la risposta data. */
function rottaDelModulo(string $percorso, Closure $risposta, array $altri = []): void
{
    foreach ([...VERBI_CHE_SCRIVONO, 'get', 'options'] as $verbo) {
        Route::middleware(['web', ...$altri])
            ->withoutMiddleware([ConGettone::class, SoloDallaPersona::class, PreventRequestForgery::class])
            ->{$verbo}($percorso, $risposta);
    }
}

it('T1.1 · un 302 o un 301 dopo POST, PUT, PATCH e DELETE esce 303, senza X-Inertia e con, con lo stesso Location', function () {
    rottaDelModulo('/prova/302', fn () => redirect('/altrove'));
    rottaDelModulo('/prova/301', fn () => redirect('/altrove', 301));

    foreach (VERBI_CHE_SCRIVONO as $verbo) {
        foreach (['/prova/302', '/prova/301'] as $percorso) {
            foreach ([[], ['X-Inertia' => 'true']] as $intestazioni) {
                $this->{$verbo}($percorso, [], $intestazioni)
                    ->assertStatus(303)
                    ->assertHeader('Location', url('/altrove'));
            }
        }
    }
});

it('T1.1 · deve fallire se una DELETE senza X-Inertia con back() resta 302: la pagina di provenienza non riceve una DELETE', function () {
    rottaDelModulo('/progetti/7/nomine/3', fn () => back());

    $this->delete('/progetti/7/nomine/3', [], ['Referer' => url('/progetti/7')])
        ->assertStatus(303)
        ->assertHeader('Location', url('/progetti/7'));
});

it('T1.2 · dopo GET e OPTIONS il 302 resta 302; dopo HEAD pure', function () {
    rottaDelModulo('/prova/lettura', fn () => redirect('/altrove'));

    $this->get('/prova/lettura')->assertStatus(302);
    $this->call('OPTIONS', '/prova/lettura')->assertStatus(302);
    $this->call('HEAD', '/prova/lettura')->assertStatus(302);
});

it('T1.2 · un 307 e un 308 restano come sono dopo ogni verbo, e una risposta che non è un redirect non cambia', function () {
    rottaDelModulo('/prova/307', fn () => redirect('/altrove', 307));
    rottaDelModulo('/prova/308', fn () => redirect('/altrove', 308));
    rottaDelModulo('/prova/201', fn () => response('fatto', 201));
    rottaDelModulo('/prova/302-senza-location', fn () => response('', 302));

    foreach (VERBI_CHE_SCRIVONO as $verbo) {
        $this->{$verbo}('/prova/307')->assertStatus(307);
        $this->{$verbo}('/prova/308')->assertStatus(308);
        $this->{$verbo}('/prova/201')->assertStatus(201);
        $this->{$verbo}('/prova/302-senza-location')->assertStatus(302);
    }
});

it('T1.3 · il pacchetto lo mette primo del gruppo web, senza una riga del modulo: primo anche dopo l\'ordinamento per priorità', function () {
    // Il gruppo il router lo riceve dal kernel quando il kernel nasce: prima di una richiesta, lo si fa nascere.
    app(HttpKernel::class);
    $rotta = Route::middleware('web')->delete('/prova/ordine', fn () => back());
    $raccolti = app('router')->gatherRouteMiddleware($rotta);

    expect($raccolti[0] ?? null)->toBe(RedirectDopoScrittura::class)
        ->and(array_count_values($raccolti)[RedirectDopoScrittura::class])->toBe(1)
        ->and(array_count_values(app('router')->getMiddlewareGroups()['web'])[RedirectDopoScrittura::class])->toBe(1);
});

it('T1.3 · la guardia di zr-auth che rimanda all\'ingresso una DELETE senza sessione dà 303, e la rotta non gira', function () {
    $girata = false;
    Route::middleware('web')->delete('/progetti/{id}', function () use (&$girata) {
        $girata = true;

        return back();
    });

    $risposta = $this->delete('/progetti/7');

    $risposta->assertStatus(303);
    expect($risposta->headers->get('Location'))->not->toBeNull()
        ->and($girata)->toBeFalse();
});

it('T1.1 · una POST con _method=DELETE, come un form, dà 303', function () {
    rottaDelModulo('/prova/form', fn () => back());

    $this->post('/prova/form', ['_method' => 'DELETE'], ['Referer' => url('/pagina')])
        ->assertStatus(303)
        ->assertHeader('Location', url('/pagina'));
});

it('T1.3 · deve fallire se la validazione che fallisce su una DELETE esce 302: anche il redirect di un\'eccezione è 303', function () {
    rottaDelModulo('/prova/valida', fn (Request $richiesta) => $richiesta->validate(['motivo' => 'required']));

    foreach (VERBI_CHE_SCRIVONO as $verbo) {
        $this->{$verbo}('/prova/valida', [], ['Referer' => url('/pagina')])
            ->assertStatus(303)
            ->assertHeader('Location', url('/pagina'));
    }
});

it('T1.3 · anche il redirect di un middleware della rotta, come una guardia, è 303', function () {
    rottaDelModulo('/prova/guardia', fn () => 'mai', [GuardiaCheRimanda::class]);

    $this->delete('/prova/guardia')->assertStatus(303)->assertHeader('Location', url('/entra'));
    $this->get('/prova/guardia')->assertStatus(302);
});

it('T1.4 · deve fallire se una rotta fuori dal gruppo web cambia: lì il 302 resta 302', function () {
    Route::post('/fuori/302', fn () => redirect('/altrove'));
    Route::middleware('api')->withoutMiddleware([ConGettone::class, SoloDallaPersona::class])
        ->delete('/fuori/api', fn () => redirect('/altrove'));

    $this->post('/fuori/302')->assertStatus(302);
    $this->delete('/fuori/api')->assertStatus(302);
});

/** Un middleware della rotta che rimanda all'ingresso, come farebbe una guardia. */
final class GuardiaCheRimanda
{
    public function handle(Request $richiesta, Closure $avanti): Response
    {
        return redirect('/entra');
    }
}
