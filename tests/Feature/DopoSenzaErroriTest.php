<?php

use Illuminate\Contracts\Http\Kernel as HttpKernel;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\MessageBag;
use Illuminate\Support\ViewErrorBag;
use Zeiras\Auth\Http\Middleware\ConGettone;
use Zeiras\Auth\Http\Middleware\SoloDallaPersona;
use Zeiras\Core\Http\DopoSenzaErrori;

// Voce #5606 (zr-aiboard, patch nella nota 47646). La richiesta rimandata di `dopo` parte subito dopo ogni visita e, per Inertia,
// `errors` è una proprietà «sempre»: la risposta parziale lo riportava vuoto e cancellava dal browser l'errore del server appena
// mostrato; e se partiva fra la scrittura e il GET del suo redirect consumava il flash. Il pacchetto mette il middleware nel gruppo
// `web` da sé: le rotte di questi casi sono quelle di un modulo, senza niente registrato a mano. Senza la guardia di zr-auth e il
// CSRF: qui si provano gli errori, non l'ingresso. La pagina risponde come Inertia, senza Inertia: il pacchetto non lo richiede.

const PAGINA_ERRORI_5606 = '/progetti/7/modifica';

/** La pagina del modulo, che risponde come Inertia (gli errori dalla sessione, il primo messaggio per campo), e la scrittura che la validazione rifiuta. */
function paginaCheScriveErrori(): void
{
    Route::middleware('web')
        ->withoutMiddleware([ConGettone::class, SoloDallaPersona::class, PreventRequestForgery::class])
        ->group(function () {
            Route::get(PAGINA_ERRORI_5606, function () {
                $borsa = session()->get('errors');
                $errori = $borsa instanceof ViewErrorBag ? array_map(fn (array $messaggi) => $messaggi[0], $borsa->getBag('default')->messages()) : [];
                if (! request()->hasHeader('X-Inertia')) {
                    return response('<div id="app"></div>');
                }

                return response()->json([
                    'component' => 'progetto-modifica',
                    'props' => [
                        'errors' => (object) $errori,
                        'dopo' => ['persona' => 'Anna Rossi', 'filtri' => new stdClass, 'notifiche' => []],
                        'titolo' => 'Perché è già così? Ελληνικά 🙂 <b> & \'x\' "y"',
                    ],
                    'url' => PAGINA_ERRORI_5606,
                    'version' => '',
                ], 200, ['X-Inertia' => 'true', 'Vary' => 'X-Inertia']);
            });
            Route::put('/progetti/7', fn () => back()->withErrors(['nome' => 'Scrivi qualcosa qui.']));
        });
}

/** @return array<string, string> */
function parzialeDiDopo5606(string $chieste): array
{
    return ['X-Inertia' => 'true', 'X-Inertia-Partial-Component' => 'progetto-modifica', 'X-Inertia-Partial-Data' => $chieste];
}

function erroriInSessione5606(): ViewErrorBag
{
    return (new ViewErrorBag)->put('default', new MessageBag(['nome' => ['Scrivi qualcosa qui.']]));
}

it('T1.1 · deve fallire se la parziale di `dopo` porta `errors`, anche vuoto: le altre proprietà restano', function () {
    paginaCheScriveErrori();

    foreach (['dopo', ' dopo ', 'altro,dopo', 'dopo,errors_x'] as $chieste) {
        $this->withSession(['errors' => erroriInSessione5606()])->get(PAGINA_ERRORI_5606, parzialeDiDopo5606($chieste))
            ->assertOk()
            ->assertJsonMissingPath('props.errors')
            ->assertJsonPath('props.dopo.persona', 'Anna Rossi')
            ->assertHeader('X-Inertia', 'true');
        $this->get(PAGINA_ERRORI_5606, parzialeDiDopo5606($chieste))->assertOk()->assertJsonMissingPath('props.errors');
    }
});

it('T1.2 · deve fallire se la parziale in volo fra la scrittura e il GET del redirect consuma il flash: la visita ha l\'errore, quella dopo no', function () {
    paginaCheScriveErrori();

    $this->from(PAGINA_ERRORI_5606)->put('/progetti/7', ['nome' => ''])->assertRedirect(PAGINA_ERRORI_5606);
    $this->get(PAGINA_ERRORI_5606, parzialeDiDopo5606('dopo'))->assertOk()->assertJsonMissingPath('props.errors');
    $this->get(PAGINA_ERRORI_5606, ['X-Inertia' => 'true'])->assertOk()->assertJsonPath('props.errors.nome', 'Scrivi qualcosa qui.');
    $this->get(PAGINA_ERRORI_5606, ['X-Inertia' => 'true'])->assertOk()->assertJsonPath('props.errors', []);
});

it('T1.3 · la visita intera e la parziale che chiede anche `errors` lo portano come la pagina lo dà', function () {
    paginaCheScriveErrori();

    $this->withSession(['errors' => erroriInSessione5606()])->get(PAGINA_ERRORI_5606, ['X-Inertia' => 'true'])
        ->assertOk()->assertJsonPath('props.errors.nome', 'Scrivi qualcosa qui.');
    $this->withSession(['errors' => erroriInSessione5606()])->get(PAGINA_ERRORI_5606, parzialeDiDopo5606('dopo,errors'))
        ->assertOk()->assertJsonPath('props.errors.nome', 'Scrivi qualcosa qui.');
    // `withSession` non è un flash: l'errore resta in sessione, e la parziale con lo spazio dopo la virgola lo chiede ancora.
    // I nomi si confrontano interi: `dopo_tardi` non è `dopo`.
    $this->withSession(['errors' => erroriInSessione5606()])->get(PAGINA_ERRORI_5606, parzialeDiDopo5606('dopo_tardi'))
        ->assertOk()->assertJsonPath('props.errors.nome', 'Scrivi qualcosa qui.');
    $this->get(PAGINA_ERRORI_5606, parzialeDiDopo5606('dopo, errors'))->assertOk()->assertJsonPath('props.errors.nome', 'Scrivi qualcosa qui.');
});

it('T1.3 · deve fallire se un `only` del modulo dopo una scrittura perde gli errori della validazione: senza `dopo` non cambia niente', function () {
    paginaCheScriveErrori();

    $this->from(PAGINA_ERRORI_5606)->put('/progetti/7', ['nome' => ''])->assertRedirect(PAGINA_ERRORI_5606);
    $this->get(PAGINA_ERRORI_5606, parzialeDiDopo5606('titolo'))->assertOk()->assertJsonPath('props.errors.nome', 'Scrivi qualcosa qui.');
    // Consumato dalla visita che lo ha mostrato, come sempre: la parziale senza `dopo` non lo rimette.
    $this->get(PAGINA_ERRORI_5606, ['X-Inertia' => 'true'])->assertOk()->assertJsonPath('props.errors', []);
});

it('T1.3 · una risposta che non è di Inertia resta com\'è, anche con le intestazioni della parziale', function () {
    paginaCheScriveErrori();
    Route::middleware('web')->withoutMiddleware([ConGettone::class, SoloDallaPersona::class, PreventRequestForgery::class])
        ->get('/progetti/7/esporta', fn () => response()->json(['props' => ['errors' => ['x' => 'y']]]));
    Route::middleware('web')->withoutMiddleware([ConGettone::class, SoloDallaPersona::class, PreventRequestForgery::class])
        ->match(['get', 'post'], '/progetti/7/anteprima', fn () => response()->json(['props' => ['errors' => ['x' => 'y']]], 200, ['X-Inertia' => 'true']));

    // Solo una GET con `X-Inertia`: una POST con le intestazioni della parziale, o una GET senza `X-Inertia`, resta com'è.
    $this->post('/progetti/7/anteprima', [], parzialeDiDopo5606('dopo'))->assertOk()->assertJsonPath('props.errors.x', 'y');
    $this->get('/progetti/7/anteprima', ['X-Inertia-Partial-Data' => 'dopo'])->assertOk()->assertJsonPath('props.errors.x', 'y');

    $this->get('/progetti/7/esporta', parzialeDiDopo5606('dopo'))->assertOk()->assertExactJson(['props' => ['errors' => ['x' => 'y']]]);
    $this->get(PAGINA_ERRORI_5606)->assertOk()->assertSee('<div id="app"></div>', false);
});

it('T1.4 · deve fallire se la risposta toccata cambia altro che `props.errors`: `{}` resta `{}`, `[]` resta `[]`, i testi uguali', function () {
    paginaCheScriveErrori();

    $contenuto = $this->get(PAGINA_ERRORI_5606, parzialeDiDopo5606('dopo'))->assertOk()->getContent();
    $intera = $this->get(PAGINA_ERRORI_5606, ['X-Inertia' => 'true'])->getContent();

    $attesa = json_decode((string) $intera, true);
    unset($attesa['props']['errors']);

    // I byte: le stesse opzioni di codifica della risposta, nient'altro tolto o riscritto.
    expect($intera)->toContain('"errors":{},')
        ->and($contenuto)->toBe(str_replace('"errors":{},', '', (string) $intera))
        ->and($contenuto)->toContain('"filtri":{}')
        ->and($contenuto)->toContain('"notifiche":[]')
        ->and($contenuto)->not->toContain('"errors"')
        ->and(json_decode((string) $contenuto, true))->toBe($attesa)
        ->and(json_decode((string) $contenuto, true)['props']['titolo'])->toBe('Perché è già così? Ελληνικά 🙂 <b> & \'x\' "y"');
});

it('T1.5 · il pacchetto lo mette nel gruppo web una volta, dopo StartSession anche dopo l\'ordinamento per priorità, senza una riga del modulo', function () {
    app(HttpKernel::class);
    $rotta = Route::middleware('web')->get('/prova/ordine-dopo', fn () => 'ok');
    $raccolti = app('router')->gatherRouteMiddleware($rotta);
    // La sessione è StartSession o una sua figlia (zr-auth ne registra una): la prima che lo è.
    $sessione = array_key_first(array_filter($raccolti, fn (mixed $voce) => is_string($voce) && is_a(explode(':', $voce, 2)[0], StartSession::class, true)));
    $mio = array_search(DopoSenzaErrori::class, $raccolti, true);

    expect($sessione)->toBeInt()
        ->and($mio)->toBeInt()
        ->and($mio)->toBeGreaterThan($sessione)
        ->and(array_count_values($raccolti)[DopoSenzaErrori::class])->toBe(1)
        ->and(array_count_values(app('router')->getMiddlewareGroups()['web'])[DopoSenzaErrori::class])->toBe(1);
});
