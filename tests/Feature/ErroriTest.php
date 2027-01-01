<?php

use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Contracts\Debug\ExceptionHandler;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Contracts\Support\Responsable;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Exceptions\Handler;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Foundation\Http\Middleware\PreventRequestsDuringMaintenance;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\Request;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Illuminate\View\Middleware\ShareErrorsFromSession;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Zeiras\Auth\Errori\BackofficeNonRisponde;
use Zeiras\Auth\Errori\ErroreApi;
use Zeiras\Auth\Http\Middleware\ConGettone;
use Zeiras\Auth\Sessione;
use Zeiras\Core\Errori\PaginaMinima;
use Zeiras\Core\Errori\PagineDErrore;
use Zeiras\Core\Http\IntestazioniSicurezza;
use Zeiras\Core\Http\SessioneSoloSeCEra;

/*
 * Voce #4716 (v5.38.0): la pagina d'errore minima, la vista `zr-core::errori.pagina` coi dati di PaginaMinima. Senza
 * script, senza attributi style; dalla v5.88.0 (voce #5071) il CSS da un file solo, /zr-core/errore-stile, e la CSP di tutti; il testo nella
 * lingua della sessione, del browser o in italiano; il pulsante alla Dashboard o alla pagina da riprovare.
 */

function testiDegliErrori(string $lingua): array
{
    return json_decode((string) file_get_contents(__DIR__.'/../../resources/lingue/errori/'.$lingua.'.json'), true, flags: JSON_THROW_ON_ERROR);
}

function paginaMinima(int $stato, Request $richiesta): string
{
    return (string) PaginaMinima::risposta($stato, $richiesta)->getContent();
}

it('ogni stato ha la sua pagina in ogni lingua: stato HTTP, titolo, frase, pulsante e <html lang>', function (string $lingua) {
    $testi = testiDegliErrori($lingua);
    foreach (PaginaMinima::STATI as $stato) {
        $risposta = PaginaMinima::risposta($stato, Request::create('/x', 'GET', server: ['HTTP_ACCEPT_LANGUAGE' => $lingua]));
        $html = (string) $risposta->getContent();

        expect($risposta->getStatusCode())->toBe($stato)
            ->and($html)->toContain('<html lang="'.$lingua.'">')
            ->and($html)->toContain('<title>'.e($testi[$stato.'.title']).'</title>')
            ->and($html)->toContain('<h1 class="zr-errore-titolo">'.e($testi[$stato.'.title']).'</h1>')
            ->and($html)->toContain('<p class="zr-errore-testo">'.e($testi[$stato.'.text']).'</p>')
            ->and($html)->toContain('>'.e($testi[in_array($stato, [403, 404], true) ? 'backToDashboard' : 'retry']).'</a>');
    }
})->with(['it', 'en', 'es']);

it('i testi nuovi delle pagine d\'errore comuni (zr-pm, 31/12, E.1-E.10) sono quelli approvati, nelle tre lingue', function (string $lingua, array $attesi) {
    $testi = testiDegliErrori($lingua);
    foreach ($attesi as $chiave => $testo) {
        expect($testi[$chiave] ?? null)->toBe($testo, $lingua.' '.$chiave);
    }
})->with([
    'it' => ['it', [
        '404.text' => 'L\'indirizzo è sbagliato, oppure ciò che cercavi è stato eliminato o non è disponibile per te.',
        'whoToAsk' => 'Vedi a chi chiedere',
        '429.text' => 'Sono arrivate troppe richieste in poco tempo. Aspetta qualche minuto e riprova.',
        '429.textMinute' => 'Sono arrivate troppe richieste in poco tempo. Riprova fra 1 minuto.',
        '429.textMinutes' => 'Sono arrivate troppe richieste in poco tempo. Riprova fra {n} minuti.',
        'refused.title' => 'Il tuo ruolo non lo permette',
        'refused.text' => 'Se ti serve, chiedilo a chi amministra il workspace.',
        'newTab' => '(si apre in una nuova scheda)',
        'afterSubmit' => 'Non sappiamo se l\'operazione è riuscita. Controlla prima di ripeterla.',
        'backToPrevious' => 'Torna alla pagina di prima',
    ]],
    'en' => ['en', [
        '404.text' => 'The address is wrong, or what you were looking for has been deleted or isn\'t available to you.',
        'whoToAsk' => 'See who to ask',
        '429.text' => 'Too many requests arrived in a short time. Wait a few minutes and try again.',
        '429.textMinute' => 'Too many requests arrived in a short time. Try again in 1 minute.',
        '429.textMinutes' => 'Too many requests arrived in a short time. Try again in {n} minutes.',
        'refused.title' => 'Your role doesn\'t allow it',
        'refused.text' => 'If you need it, ask the workspace administrator.',
        'newTab' => '(opens in a new tab)',
        'afterSubmit' => 'We don\'t know if the action went through. Check before repeating it.',
        'backToPrevious' => 'Back to the previous page',
    ]],
    'es' => ['es', [
        '404.text' => 'La dirección es incorrecta, o lo que buscabas se ha eliminado o no está disponible para ti.',
        'whoToAsk' => 'Ver a quién pedirlo',
        '429.text' => 'Han llegado demasiadas solicitudes en poco tiempo. Espera unos minutos y vuelve a intentarlo.',
        '429.textMinute' => 'Han llegado demasiadas solicitudes en poco tiempo. Vuelve a intentarlo en 1 minuto.',
        '429.textMinutes' => 'Han llegado demasiadas solicitudes en poco tiempo. Vuelve a intentarlo en {n} minutos.',
        'refused.title' => 'Tu rol no lo permite',
        'refused.text' => 'Si lo necesitas, pídeselo a quien administra el workspace.',
        'newTab' => '(se abre en una pestaña nueva)',
        'afterSubmit' => 'No sabemos si la operación se ha completado. Compruébalo antes de repetirla.',
        'backToPrevious' => 'Volver a la página anterior',
    ]],
]);

it('la lingua è quella della sessione, poi quella che il browser preferisce fra quelle di Zeiras, poi l\'italiano', function (?string $sessione, ?string $browser, string $attesa) {
    if ($sessione !== null) {
        sessioneAMano(null, $sessione);
    }
    // Request::create mette da sé «en-us,en;q=0.5»: senza browser l'intestazione non c'è.
    $richiesta = Request::create('/x', 'GET', server: $browser === null ? [] : ['HTTP_ACCEPT_LANGUAGE' => $browser]);
    if ($browser === null) {
        $richiesta->headers->remove('Accept-Language');
    }

    expect(PaginaMinima::lingua($richiesta))->toBe($attesa);
})->with([
    'la sessione vince sul browser' => ['es', 'en-US,en;q=0.9', 'es'],
    'la sessione con la regione' => ['en-GB', 'it', 'en'],
    'una lingua della sessione che Zeiras non ha' => ['fr', 'es-ES,es;q=0.8', 'es'],
    'il browser con la regione' => [null, 'en-US,en;q=0.9', 'en'],
    'il browser in una lingua che Zeiras non ha' => [null, 'de-DE,de;q=0.9', 'it'],
    'niente di niente' => [null, null, 'it'],
]);

it('«Torna alla Dashboard» porta alla Dashboard di zr-home del registro: nel workspace della sessione, o la radice', function () {
    $senza = PaginaMinima::dati(404, Request::create('/x'));
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing e vendite']);
    $con = PaginaMinima::dati(403, Request::create('/x'));

    expect($senza['indirizzo'])->toBe('https://app.zeiras.com')
        ->and($con['indirizzo'])->toBe('https://app.zeiras.com/w/marketing%20e%20vendite');
});

it('403 e 404 portano alla home del modulo di app.url, col suo nome: nel workspace della sessione, o la radice (#5632, A1-A4)', function () {
    config(['app.url' => 'https://CRM.zeiras.com']);
    $senza = PaginaMinima::dati(404, Request::create('/x'));
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'en');
    $con = PaginaMinima::dati(403, Request::create('/x'));
    $invio = PaginaMinima::dati(503, Request::create('https://crm.zeiras.com/x', 'POST', server: ['HTTP_REFERER' => 'https://altro.example/x']));

    expect([$senza['azione'], $senza['indirizzo']])->toBe(['Back to the CRM', 'https://crm.zeiras.com'])
        ->and([$con['azione'], $con['indirizzo']])->toBe(['Back to the CRM', 'https://crm.zeiras.com/w/marketing'])
        ->and([$invio['azione'], $invio['indirizzo']])->toBe(['Back to the CRM', 'https://crm.zeiras.com/w/marketing']);
});

it('un host che il registro non ha, o di un modulo «Presto», porta alla Dashboard di zr-home (#5632, A1)', function (string $indirizzo) {
    config(['app.url' => $indirizzo]);
    $dati = PaginaMinima::dati(404, Request::create('/x'));

    expect([$dati['azione'], $dati['indirizzo']])->toBe([testiDegliErrori('en')['backToDashboard'], 'https://app.zeiras.com']);
})->with(['https://report.zeiras.com', 'https://crm.zeiras.com.altro.example', 'non è un indirizzo']);

it('con la cornice il 404 porta alla home del modulo, il 403 resta «Vedi a chi chiedere» (#5632, A3)', function (int $stato, string $azione, string $indirizzo) {
    rotteDegliErrori();
    senzaVisteDelModulo();
    config(['app.url' => 'https://board.zeiras.com']);
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'it');
    $ricevute = [];
    PagineDErrore::conLaCornice(function (array $props) use (&$ricevute) {
        $ricevute[] = $props;

        return response('<!DOCTYPE html><p>cornice</p>');
    });

    $this->get('https://board.zeiras.com/errore/'.$stato)->assertStatus($stato);

    expect($ricevute)->toHaveCount(1)
        ->and([$ricevute[0]['testi']['azione'], $ricevute[0]['indirizzo']])->toBe([testiDegliErrori('it')[$azione], $indirizzo]);
})->with([[404, 'backTo.pm', 'https://board.zeiras.com/w/marketing'], [403, 'whoToAsk', 'https://app.zeiras.com/w/marketing/impostazioni/membri']]);

it('«Riprova» porta alla stessa pagina per un GET, alla pagina di prima della stessa origine per le altre, se no alla Dashboard', function () {
    $get = PaginaMinima::dati(429, Request::create('http://localhost/progetti?pagina=2'));
    $stessa = PaginaMinima::dati(419, Request::create('http://localhost/progetti', 'POST', server: ['HTTP_REFERER' => 'http://localhost/progetti/nuovo']));
    $altra = PaginaMinima::dati(419, Request::create('http://localhost/progetti', 'POST', server: ['HTTP_REFERER' => 'https://altro.example/trappola']));
    $sottodominio = PaginaMinima::dati(500, Request::create('http://localhost/progetti', 'POST', server: ['HTTP_REFERER' => 'http://localhost.example/trappola']));
    $senza = PaginaMinima::dati(503, Request::create('http://localhost/progetti', 'DELETE'));

    expect($get['indirizzo'])->toBe('/progetti?pagina=2')
        ->and($stessa['indirizzo'])->toBe('http://localhost/progetti/nuovo')
        ->and($altra['indirizzo'])->toBe('https://app.zeiras.com')
        ->and($sottodominio['indirizzo'])->toBe('https://app.zeiras.com')
        ->and($senza['indirizzo'])->toBe('https://app.zeiras.com');
});

it('il 429 dice i minuti del Retry-After, per eccesso, al singolare e al plurale; senza o illeggibile «qualche minuto» (criterio 10)', function (array $intestazioni, string $chiave, ?int $minuti) {
    Carbon::setTestNow('2026-12-31 10:00:00');
    $testi = testiDegliErrori('it');

    $dati = PaginaMinima::dati(429, Request::create('http://localhost/progetti', server: ['HTTP_ACCEPT_LANGUAGE' => 'it']), $intestazioni);

    expect($dati['testo'])->toBe(str_replace('{n}', (string) $minuti, $testi[$chiave]))
        ->and($dati['azione'])->toBe($testi['retry'])
        ->and($dati['indirizzo'])->toBe('/progetti');
})->with([
    'nessuno' => [[], '429.text', null],
    'illeggibile' => [['Retry-After' => 'presto'], '429.text', null],
    '42 s' => [['Retry-After' => '42'], '429.textMinute', 1],
    '0 s' => [['retry-after' => '0'], '429.textMinute', 1],
    '60 s' => [['Retry-After' => '60'], '429.textMinute', 1],
    '61 s' => [['Retry-After' => '61'], '429.textMinutes', 2],
    'in un array' => [['Retry-After' => ['300']], '429.textMinutes', 5],
    'data HTTP' => [['Retry-After' => 'Thu, 31 Dec 2026 10:04:30 GMT'], '429.textMinutes', 5],
]);

it('il 500 e il 503 dopo un invio: «Non sappiamo se l\'operazione è riuscita» e la pagina di prima, se no la Dashboard; dopo un GET «Riprova» (criteri 7 e 8)', function () {
    $testi = testiDegliErrori('it');
    $intesta = ['HTTP_ACCEPT_LANGUAGE' => 'it'];
    $conPrima = PaginaMinima::dati(500, Request::create('http://localhost/progetti/7', 'DELETE', server: $intesta + ['HTTP_REFERER' => 'http://localhost/progetti/7']));
    $senzaPrima = PaginaMinima::dati(503, Request::create('http://localhost/progetti', 'POST', server: $intesta + ['HTTP_REFERER' => 'https://altro.example/x']));
    $get = PaginaMinima::dati(500, Request::create('http://localhost/progetti', server: $intesta));
    $scaduta = PaginaMinima::dati(419, Request::create('http://localhost/progetti', 'POST', server: $intesta + ['HTTP_REFERER' => 'http://localhost/progetti/nuovo']));

    expect([$conPrima['testo'], $conPrima['azione'], $conPrima['indirizzo']])->toBe([$testi['afterSubmit'], $testi['backToPrevious'], 'http://localhost/progetti/7'])
        ->and([$senzaPrima['testo'], $senzaPrima['azione'], $senzaPrima['indirizzo']])->toBe([$testi['afterSubmit'], $testi['backToDashboard'], 'https://app.zeiras.com'])
        ->and([$conPrima['titolo'], $senzaPrima['titolo']])->toBe([$testi['500.title'], $testi['503.title']])
        ->and([$get['testo'], $get['azione']])->toBe([$testi['500.text'], $testi['retry']])
        ->and([$scaduta['testo'], $scaduta['azione']])->toBe([$testi['419.text'], $testi['retry']]);
});

it('il 429 della pagina minima dice i minuti del Retry-After che la risposta tiene', function () {
    rotteDegliErrori();
    Route::get('/troppe', fn () => throw new ThrottleRequestsException('troppe', null, ['Retry-After' => '150']));

    $risposta = $this->get('/troppe', ['Accept-Language' => 'it']);

    $risposta->assertStatus(429)->assertHeader('Retry-After', '150');
    expect($risposta->getContent())->toContain(e(str_replace('{n}', '3', testiDegliErrori('it')['429.textMinutes'])));
});

it('la pagina minima del 403 porta sempre alla Dashboard, anche col workspace (criterio 4)', function () {
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'it');

    $dati = PaginaMinima::dati(403, Request::create('/x'));

    expect([$dati['azione'], $dati['indirizzo']])->toBe([testiDegliErrori('it')['backToDashboard'], 'https://app.zeiras.com/w/marketing']);
});

it('la pagina non chiama il backoffice, non ha script né attributi style, e chiede un file solo, il suo foglio', function () {
    Http::fake();
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing']);
    $html = paginaMinima(404, Request::create('/x'));

    Http::assertNothingSent();
    expect($html)->not->toContain('<script')
        ->and($html)->not->toMatch('/\sstyle\s*=/i')
        ->and($html)->not->toMatch('/\ssrc\s*=/i')
        ->and(substr_count($html, '<link'))->toBe(1)
        ->and($html)->not->toContain('@import')
        ->and($html)->not->toContain('url(')
        ->and(PaginaMinima::css())->not->toContain('@import')->not->toContain('url(')
        ->and(preg_match_all('/\shref\s*=/i', $html))->toBe(2)
        ->and($html)->toContain('href="https://app.zeiras.com/w/marketing"');
});

it('lo stile arriva da un solo <link> al foglio del pacchetto, con l\'impronta del file: nessun <style> e nessun attributo style', function () {
    $html = paginaMinima(500, Request::create('/x'));
    $impronta = substr(hash('sha256', (string) file_get_contents(__DIR__.'/../../resources/errori/pagina.css')), 0, 16);

    expect(substr_count($html, '<style'))->toBe(0)
        ->and(preg_match('/\sstyle\s*=/i', $html))->toBe(0)
        ->and(preg_match_all('/<link\b[^>]*>/i', $html, $link))->toBe(1)
        ->and($link[0][0])->toBe('<link rel="stylesheet" href="/zr-core/errore-stile?v='.$impronta.'">')
        ->and(PaginaMinima::indirizzoDelFoglio())->toBe('/zr-core/errore-stile?v='.$impronta)
        // il server web dei moduli serve da sé .js, .css e .svg: un indirizzo così non arriverebbe a PHP
        ->and(PaginaMinima::FOGLIO)->not->toMatch('/\\.(js|css|svg)$/');
});

it('GET /zr-core/errore-stile dà il CSS del file, senza sessione né cookie, in cache a lungo solo con l\'impronta giusta', function () {
    $file = (string) file_get_contents(__DIR__.'/../../resources/errori/pagina.css');

    $giusta = $this->get(PaginaMinima::indirizzoDelFoglio());
    $vecchia = $this->get('/zr-core/errore-stile?v=0000000000000000');

    $giusta->assertOk()->assertHeader('Content-Type', 'text/css; charset=UTF-8');
    expect($giusta->getContent())->toBe($file)
        ->and($giusta->headers->getCookies())->toBe([])
        ->and($giusta->headers->get('Cache-Control'))->toContain('max-age=31536000')->toContain('immutable')
        ->and($vecchia->getContent())->toBe($file)
        ->and($vecchia->headers->get('Cache-Control'))->not->toContain('max-age=31536000')->toContain('no-cache')
        ->and(app('session')->isStarted())->toBeFalse();
});

it('il segno di Zeiras è in linea, uno per tema, col nome per il lettore di schermo', function () {
    $html = paginaMinima(404, Request::create('/x'));

    expect($html)->toContain('<svg class="zr-errore-segno-chiaro" xmlns="http://www.w3.org/2000/svg"')
        ->and($html)->toContain('<svg class="zr-errore-segno-scuro" xmlns="http://www.w3.org/2000/svg"')
        ->and(substr_count($html, 'aria-label="Zeiras"'))->toBe(2);
});

it('ciò che arriva dalla richiesta esce come testo: un indirizzo con le virgolette non apre un attributo né uno script', function () {
    $html = paginaMinima(429, Request::create('http://localhost/x?q="><script>alert(1)</script>'));

    expect($html)->not->toContain('<script')
        ->and($html)->not->toContain('alert(1)</');
});

/*
 * Voce 4716 (v5.38.0), quarto pezzo: il renderable del provider risponde con la pagina minima, e la CSP di quella risposta sola
 * ammette in style-src l'hash del suo <style>.
 */

/** IntestazioniSicurezza prima dei globali, come la registra un frontend, e la manutenzione dopo di lei. */
function conLeIntestazioni(): void
{
    app(Kernel::class)->prependMiddleware(IntestazioniSicurezza::class);
    app(Kernel::class)->pushMiddleware(PreventRequestsDuringMaintenance::class);
}

/** Le rotte del modulo finto: un abort per stato, un errore qualsiasi, una pagina normale. */
function rotteDegliErrori(): void
{
    // Fuori da ogni gruppo, come le rotte di prova delle intestazioni: il gruppo web del pacchetto chiede la sessione.
    Route::get('/errore/{stato}', fn (int $stato) => abort($stato));
    Route::get('/guasto', fn () => throw new RuntimeException('guasto del modulo'));
    Route::get('/normale', fn () => response('<!DOCTYPE html><p>normale</p>'));
}

/** Un modulo senza viste d'errore sue: lo scheletro di Testbench ha errors/503.blade.php, che vincerebbe sulla pagina minima. */
function senzaVisteDelModulo(): void
{
    config(['view.paths' => [sys_get_temp_dir().'/zr-core-nessuna-vista']]);
}

function cspDi(TestResponse $risposta): string
{
    return implode(' | ', $risposta->baseResponse->headers->all('content-security-policy'));
}

it('a un errore il modulo risponde con la pagina minima, nello stato e nella lingua del browser, senza chiamare il backoffice', function (int $stato) {
    Http::fake();
    config(['app.debug' => false]);
    senzaVisteDelModulo();
    rotteDegliErrori();
    $testi = testiDegliErrori('es');

    $risposta = $stato === 500
        ? $this->get('/guasto', ['Accept-Language' => 'es'])
        : $this->get('/errore/'.$stato, ['Accept-Language' => 'es']);

    $risposta->assertStatus($stato);
    expect($risposta->getContent())->toContain('<html lang="es">')
        ->and($risposta->getContent())->toContain('<h1 class="zr-errore-titolo">'.e($testi[$stato.'.title']).'</h1>');
    Http::assertNothingSent();
})->with([403, 404, 419, 429, 500, 503]);

it('con la sessione la pagina minima è nella lingua della persona', function () {
    Http::fake();
    rotteDegliErrori();
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'es');

    $risposta = $this->get('/errore/404', ['Accept-Language' => 'en']);

    $risposta->assertNotFound();
    expect($risposta->getContent())->toContain('<html lang="es">')
        ->and($risposta->getContent())->toContain('href="https://app.zeiras.com/w/marketing"');
});

it('il 429 tiene Retry-After, come lo darebbe Laravel', function () {
    rotteDegliErrori();
    Route::get('/troppe', fn () => throw new ThrottleRequestsException('troppe', null, ['Retry-After' => '42']));

    $risposta = $this->get('/troppe');

    $risposta->assertStatus(429)->assertHeader('Retry-After', '42');
    expect($risposta->getContent())->toContain('zr-errore-titolo');
});

it('chi vuole JSON riceve il JSON di Laravel, e uno stato fuori dai sei la pagina di Laravel', function () {
    rotteDegliErrori();

    $json = $this->getJson('/errore/404');
    $altro = $this->get('/errore/402');

    $json->assertNotFound()->assertHeader('Content-Type', 'application/json');
    expect($json->getContent())->not->toContain('zr-errore')
        ->and($altro->getStatusCode())->toBe(402)
        ->and($altro->getContent())->not->toContain('zr-errore');
});

it('con app.debug acceso il 500 resta la pagina di Laravel col guasto', function () {
    config(['app.debug' => true]);
    rotteDegliErrori();

    $risposta = $this->get('/guasto');

    $risposta->assertStatus(500);
    // La pagina di Laravel mostra anche il codice di questo file: si cerca il titolo della pagina minima come esce, non il nome della classe.
    expect($risposta->getContent())->not->toContain('<h1 class="zr-errore-titolo">')
        ->and($risposta->getContent())->toContain('guasto del modulo');
});

it('la vista del modulo per uno stato vince, e gli altri stati restano del pacchetto', function () {
    $cartella = sys_get_temp_dir().'/zr-core-viste-'.Str::random(8);
    mkdir($cartella.'/errors', 0777, true);
    file_put_contents($cartella.'/errors/404.blade.php', '<p>404 del modulo</p>');
    config(['view.paths' => [$cartella]]);
    rotteDegliErrori();

    try {
        $suo = $this->get('/errore/404');
        $nostro = $this->get('/errore/403');
    } finally {
        unlink($cartella.'/errors/404.blade.php');
        rmdir($cartella.'/errors');
        rmdir($cartella);
    }

    $suo->assertNotFound();
    expect($suo->getContent())->toContain('404 del modulo')->not->toContain('zr-errore')
        ->and($nostro->getContent())->toContain('zr-errore-titolo');
});

it('la render del modulo, registrata prima, risponde prima della pagina minima', function () {
    // Come bootstrap/app.php: la render del modulo entra nel gestore quando nasce, prima del renderable del provider.
    $this->app->forgetInstance(ExceptionHandler::class);
    $this->app->singleton(ExceptionHandler::class, function ($app) {
        $gestore = new Handler($app);
        $gestore->renderable(fn (NotFoundHttpException $e) => response('404 della render del modulo', 404));

        return $gestore;
    });
    rotteDegliErrori();

    $risposta = $this->get('/errore/404');

    $risposta->assertNotFound();
    expect($risposta->getContent())->toBe('404 della render del modulo');
});

it('con la sessione e conLaCornice la pagina la disegna il modulo: props nella lingua della persona, lo stato dell\'errore, senza l\'hash della pagina minima', function (int $stato, string $azione) {
    conLeIntestazioni();
    rotteDegliErrori();
    senzaVisteDelModulo();
    config(['app.debug' => false]);
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'es');
    $ricevute = [];
    PagineDErrore::conLaCornice(function (array $props) use (&$ricevute) {
        $ricevute[] = $props;

        // Come Inertia::render: una risposta da rendere, in 200.
        return new class($props) implements Responsable
        {
            /** @param  array<string, mixed>  $props */
            public function __construct(private array $props) {}

            public function toResponse($request)
            {
                return response('<!DOCTYPE html><p>cornice del modulo '.json_encode($this->props).'</p>');
            }
        };
    });
    $testi = testiDegliErrori('es');

    $risposta = $stato === 500 ? $this->get('/guasto', ['Accept-Language' => 'en']) : $this->get('/errore/'.$stato, ['Accept-Language' => 'en']);

    $risposta->assertStatus($stato);
    expect($risposta->getContent())->toStartWith('<!DOCTYPE html><p>cornice del modulo ')
        ->and($ricevute)->toHaveCount(1)
        ->and($ricevute[0]['stato'])->toBe($stato)
        ->and($ricevute[0]['testi'])->toBe(['titolo' => $testi[$stato.'.title'], 'testo' => $testi[$stato.'.text'], 'azione' => $testi[$azione]])
        ->and($ricevute[0]['indirizzo'])->toBe(match ($azione) {
            'backToDashboard' => 'https://app.zeiras.com/w/marketing',
            'whoToAsk' => 'https://app.zeiras.com/w/marketing/impostazioni/membri',
            default => '/'.($stato === 500 ? 'guasto' : 'errore/'.$stato),
        })
        ->and(cspDi($risposta))->not->toContain('sha256-');
})->with([[403, 'whoToAsk'], [404, 'backToDashboard'], [419, 'retry'], [429, 'retry'], [500, 'retry'], [503, 'retry']]);

it('con la cornice il 403 dell\'ospite porta alla Dashboard: Persone non la apre (criterio 4)', function () {
    rotteDegliErrori();
    senzaVisteDelModulo();
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'it');
    Sessione::entra(['gettone' => 'zr_'.Str::random(48), 'scade_il' => now()->addHour()->toIso8601String(), 'utente' => Sessione::utente(), 'workspace' => ['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'ruolo' => 'ospite']);
    $ricevute = [];
    PagineDErrore::conLaCornice(function (array $props) use (&$ricevute) {
        $ricevute[] = $props;

        return response('<!DOCTYPE html><p>cornice</p>');
    });

    $this->get('/errore/403')->assertForbidden();

    expect($ricevute)->toHaveCount(1)
        ->and([$ricevute[0]['testi']['azione'], $ricevute[0]['indirizzo']])->toBe([testiDegliErrori('it')['backToDashboard'], 'https://app.zeiras.com/w/marketing']);
});

it('l\'avviso di un\'azione rifiutata per il ruolo: titolo, frase, «Vedi a chi chiedere» e il testo della scheda nuova nella lingua della persona, con Persone del workspace (criterio 5)', function () {
    Route::post('/azione', fn (Request $richiesta) => response()->json(PagineDErrore::rifiuto($richiesta)));
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'es');
    $testi = testiDegliErrori('es');

    $this->postJson('/azione', [], ['Accept-Language' => 'en'])->assertOk()->assertExactJson([
        'titolo' => $testi['refused.title'],
        'testo' => $testi['refused.text'],
        'collegamento' => $testi['whoToAsk'],
        'nuovaScheda' => $testi['newTab'],
        'indirizzo' => 'https://app.zeiras.com/w/marketing/impostazioni/membri',
    ]);
});

it('l\'avviso di un\'azione rifiutata non ha l\'indirizzo per l\'ospite, senza workspace o senza sessione, e i testi restano (criterio 5)', function (string $caso) {
    Route::post('/azione', fn (Request $richiesta) => response()->json(PagineDErrore::rifiuto($richiesta)));
    match ($caso) {
        'ospite' => (function () {
            sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'it');
            Sessione::entra(['gettone' => 'zr_'.Str::random(48), 'scade_il' => now()->addHour()->toIso8601String(), 'utente' => Sessione::utente(), 'workspace' => ['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'ruolo' => 'ospite']);
        })(),
        'senza workspace' => sessioneAMano(null, 'it'),
        default => null,
    };
    $testi = testiDegliErrori($caso === 'senza sessione' ? 'es' : 'it');

    $dati = $this->postJson('/azione', [], ['Accept-Language' => 'es'])->assertOk()->json();

    expect($dati)->toBe(['titolo' => $testi['refused.title'], 'testo' => $testi['refused.text'], 'collegamento' => $testi['whoToAsk'], 'nuovaScheda' => $testi['newTab'], 'indirizzo' => null]);
})->with(['ospite', 'senza workspace', 'senza sessione']);

it('conLaCornice senza sessione, o con un disegno che lancia o non rende una risposta, lascia la pagina minima', function (?string $caso) {
    Http::fake();
    rotteDegliErrori();
    senzaVisteDelModulo();
    if ($caso !== null) {
        sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'es');
    }
    $chiamate = 0;
    PagineDErrore::conLaCornice(function () use ($caso, &$chiamate) {
        $chiamate++;

        return $caso === 'lancia' ? throw new RuntimeException('il backoffice non risponde') : 'non è una risposta';
    });

    $risposta = $this->get('/errore/404', ['Accept-Language' => 'es']);

    $risposta->assertNotFound();
    expect($risposta->getContent())->toContain('<h1 class="zr-errore-titolo">'.e(testiDegliErrori('es')['404.title']).'</h1>')
        ->and($chiamate)->toBe($caso === null ? 0 : 1);
})->with(['senza sessione' => [null], 'il disegno lancia' => ['lancia'], 'il disegno non è una risposta' => ['testo']]);

it('con conLaCornice chi vuole JSON riceve ancora il JSON di Laravel', function () {
    rotteDegliErrori();
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'es');
    PagineDErrore::conLaCornice(fn () => response('cornice del modulo'));

    $risposta = $this->getJson('/errore/404');

    $risposta->assertNotFound()->assertJsonStructure(['message']);
});

it('a una visita di Inertia senza conLaCornice il respond del modulo riceve il 409, e la render del modulo risponde col suo stato (#5037)', function () {
    conLeIntestazioni();
    senzaVisteDelModulo();
    rotteDegliErrori();
    $visti = [];
    app(ExceptionHandler::class)->respondUsing(function ($risposta) use (&$visti) {
        $visti[] = [$risposta->getStatusCode(), $risposta->headers->get('X-Inertia-Location')];

        return $risposta;
    });

    $this->get('/errore/404', ['X-Inertia' => 'true'])->assertStatus(409);

    expect($visti)->toBe([[409, '/errore/404']]);

    // Come bootstrap/app.php: la render entra nel gestore quando nasce, prima del renderable del provider, e vede il 404.
    $this->app->forgetInstance(ExceptionHandler::class);
    $this->app->singleton(ExceptionHandler::class, function ($app) {
        $gestore = new Handler($app);
        $gestore->renderable(fn (NotFoundHttpException $e) => response('404 della render del modulo', 404));

        return $gestore;
    });

    $risposta = $this->get('/errore/404', ['X-Inertia' => 'true']);

    $risposta->assertNotFound();
    expect($risposta->getContent())->toBe('404 della render del modulo');
});

it('la CSP della pagina minima è quella di tutti, senza hash né unsafe-inline, come quella delle altre risposte', function () {
    conLeIntestazioni();
    rotteDegliErrori();

    $pagina = $this->get('/errore/404');
    $normale = $this->get('/normale');
    $json = $this->getJson('/errore/404');

    expect($pagina->getContent())->toContain('zr-errore-titolo')->not->toContain('<style')
        ->and(cspDi($pagina))->toBe(IntestazioniSicurezza::CSP)
        ->and(cspDi($normale))->toBe(IntestazioniSicurezza::CSP)
        ->and(cspDi($json))->toBe(IntestazioniSicurezza::CSP);
});

it('un 404 che il modulo disegna dopo il renderable (respond) non riceve l\'hash', function () {
    conLeIntestazioni();
    rotteDegliErrori();
    app(ExceptionHandler::class)->respondUsing(fn ($risposta) => $risposta->getStatusCode() === 404 ? response('404 disegnato dal modulo', 404) : $risposta);

    $risposta = $this->get('/errore/404');

    expect($risposta->getContent())->toBe('404 disegnato dal modulo')
        ->and(cspDi($risposta))->toBe(IntestazioniSicurezza::CSP);
});

it('il 503 della manutenzione è la pagina minima, con Retry-After e la CSP di tutti, e il suo foglio risponde 200', function () {
    conLeIntestazioni();
    senzaVisteDelModulo();
    rotteDegliErrori();
    $this->app->maintenanceMode()->activate(['except' => [], 'redirect' => null, 'retry' => 60, 'refresh' => null, 'secret' => null, 'status' => 503, 'template' => null]);

    try {
        $risposta = $this->get('/normale');
        $foglio = $this->get(PaginaMinima::indirizzoDelFoglio());
    } finally {
        $this->app->maintenanceMode()->deactivate();
    }

    $risposta->assertStatus(503)->assertHeader('Retry-After', '60');
    $foglio->assertOk()->assertHeader('Content-Type', 'text/css; charset=UTF-8');
    expect($risposta->getContent())->toContain('zr-errore-titolo')->toContain('href="'.PaginaMinima::indirizzoDelFoglio().'"')
        ->and(cspDi($risposta))->toBe(IntestazioniSicurezza::CSP)
        ->and($foglio->getContent())->toBe(PaginaMinima::css());
});

/** La rotta di ripiego del pacchetto, se c'è dopo la prima richiesta. */
function ripiegoDelPacchetto(): ?Illuminate\Routing\Route
{
    return collect(Route::getRoutes()->getRoutes())->first(fn (Illuminate\Routing\Route $rotta) => $rotta->getName() === 'zr-core.ripiego');
}

it('senza un ripiego del modulo il pacchetto aggiunge il suo: chi non è entrato riceve la pagina minima del 404, non l\'ingresso', function () {
    Http::fake();
    senzaVisteDelModulo();
    rotteDegliErrori();

    $risposta = $this->get('/indirizzo/che-non-c-e', ['Accept-Language' => 'en']);

    $risposta->assertNotFound();
    expect($risposta->getContent())->toContain('<h1 class="zr-errore-titolo">'.e(testiDegliErrori('en')['404.title']).'</h1>')
        ->and(ripiegoDelPacchetto()?->isFallback)->toBeTrue()
        ->and(ripiegoDelPacchetto()?->gatherMiddleware())->toContain(EncryptCookies::class)
        ->and(ripiegoDelPacchetto()?->methods())->toContain('POST');
    Http::assertNothingSent();
});

it('un POST, un PUT o un DELETE verso un indirizzo che non c\'è danno 404, non 405', function (string $verbo) {
    Http::fake();
    senzaVisteDelModulo();
    rotteDegliErrori();

    $this->call($verbo, '/normale/che-non-c-e')->assertNotFound();
})->with(['POST', 'PUT', 'PATCH', 'DELETE']);

it('il ripiego del pacchetto non passa dalla guardia di zr-auth né dal CSRF, e tiene la sessione del gruppo web al suo posto', function () {
    rotteDegliErrori();
    $this->get('/indirizzo/che-non-c-e');

    expect(ripiegoDelPacchetto()?->excludedMiddleware())->toContain(ConGettone::class)
        ->and(ripiegoDelPacchetto()?->excludedMiddleware())->toContain(PreventRequestForgery::class)
        ->and(collect(app('router')->gatherRouteMiddleware(ripiegoDelPacchetto()))->contains(fn ($voce) => is_string($voce) && is_a($voce, StartSession::class, true)))->toBeTrue()
        ->and(app('router')->gatherRouteMiddleware(ripiegoDelPacchetto()))->not->toContain(ConGettone::class)
        ->and(array_values(array_filter(app('router')->gatherRouteMiddleware(ripiegoDelPacchetto()), fn ($voce) => is_string($voce) && is_a($voce, StartSession::class, true))))->toBe([SessioneSoloSeCEra::class])
        ->and(array_search(SessioneSoloSeCEra::class, app('router')->gatherRouteMiddleware(ripiegoDelPacchetto()), true))
        ->toBeLessThan(array_search(ShareErrorsFromSession::class, app('router')->gatherRouteMiddleware(ripiegoDelPacchetto()), true));
});

/** Ciò che lo store di prova (driver `array`) tiene dopo la richiesta. */
function sessioniNelloStore(): array
{
    return (fn () => $this->storage)->call(app('session')->driver()->getHandler());
}

it('a un indirizzo che non c\'è, senza il cookie della sessione, il ripiego non apre una sessione: nessun cookie, niente nello store (#4970)', function (string $verbo, ?string $valore) {
    Http::fake();
    senzaVisteDelModulo();
    rotteDegliErrori();

    $cookie = $valore === null ? [] : [config('session.cookie') => $valore];
    $risposta = $this->withUnencryptedCookies($cookie)->call($verbo, '/indirizzo/che-non-c-e', [], [], [], ['HTTP_ACCEPT_LANGUAGE' => 'en']);

    $risposta->assertNotFound()->assertCookieMissing(config('session.cookie'));
    expect($risposta->headers->getCookies())->toBe([])
        ->and($risposta->getContent())->toContain('<h1 class="zr-errore-titolo">'.e(testiDegliErrori('en')['404.title']).'</h1>')
        ->and(app('session')->driver()->isStarted())->toBeFalse()
        ->and(sessioniNelloStore())->toBe([]);
    Http::assertNothingSent();
})->with([
    'GET senza cookie' => ['GET', null],
    'POST senza cookie' => ['POST', null],
    'un cookie della sessione che non si decifra' => ['GET', 'non-cifrato'],
]);

it('un cookie della sessione che non è un id di sessione non apre una sessione, anche fuori dalla cifratura (#4970, R2)', function (string $valore) {
    Http::fake();
    senzaVisteDelModulo();
    rotteDegliErrori();
    EncryptCookies::except(config('session.cookie'));
    try {
        $risposta = $this->withUnencryptedCookies([config('session.cookie') => $valore])->get('/indirizzo/che-non-c-e');
    } finally {
        EncryptCookies::flushState();
    }

    $risposta->assertNotFound()->assertCookieMissing(config('session.cookie'));
    expect(app('session')->driver()->isStarted())->toBeFalse()
        ->and(sessioniNelloStore())->toBe([]);
})->with([
    'corto' => ['abc'],
    'quaranta caratteri non alfanumerici' => [str_repeat('a', 39).'-'],
    'quarantuno' => [str_repeat('a', 41)],
]);

it('con il cookie della sessione il ripiego la riprende come il gruppo web: la risposta rimanda il cookie (#4970)', function () {
    Http::fake();
    senzaVisteDelModulo();
    rotteDegliErrori();

    $risposta = $this->withCookie(config('session.cookie'), Str::random(40))->get('/indirizzo/che-non-c-e');

    $risposta->assertNotFound()->assertCookie(config('session.cookie'));
    // Store::save() a fine richiesta rimette `started` a false: la prova è la sessione salvata nello store.
    expect(sessioniNelloStore())->not->toBe([]);
});

it('un ripiego del modulo vince: il pacchetto non aggiunge il suo', function (string $forma) {
    rotteDegliErrori();
    if ($forma === 'Route::fallback') {
        Route::fallback(fn () => response('ripiego del modulo', 404));
    } else {
        Route::any('{tutto}', fn () => response('ripiego del modulo', 404))->where('tutto', '.*')->fallback();
    }

    $this->get('/indirizzo/che-non-c-e')->assertNotFound()->assertSee('ripiego del modulo');
    expect(ripiegoDelPacchetto())->toBeNull();
})->with(['Route::fallback', 'Route::any(...)->fallback()']);

it('con zr-core.errori.ripiego spento il pacchetto non aggiunge il ripiego', function () {
    config(['zr-core.errori.ripiego' => false]);
    rotteDegliErrori();

    $this->get('/indirizzo/che-non-c-e')->assertNotFound();
    expect(ripiegoDelPacchetto())->toBeNull();
});

/** Il middleware che il modulo fa passare prima del disegno (HandleInertiaRequests, nei moduli): segna che è passato. */
final class ErroriPreparaLaPagina
{
    public function handle(Request $richiesta, Closure $avanti): Response
    {
        app()->instance('zr-core.prova.preparata', $richiesta->path());
        $risposta = $avanti($richiesta);
        $risposta->headers->set('X-Preparata', '1');

        return $risposta;
    }
}

function vistaDelModulo(string $nome, string $estensione = 'blade.php'): string
{
    $cartella = sys_get_temp_dir().'/zr-core-viste-'.Str::random(8);
    mkdir($cartella.'/errors', 0777, true);
    file_put_contents($cartella.'/errors/'.$nome.'.'.$estensione, '<p>'.$nome.' del modulo</p>');
    config(['view.paths' => [$cartella]]);

    return $cartella;
}

it('la vista 4xx o 5xx del modulo vince come la cerca Laravel, con ogni estensione delle viste (R1)', function (string $nome, string $estensione, int $stato) {
    config(['app.debug' => false]);
    rotteDegliErrori();
    vistaDelModulo($nome, $estensione);

    $risposta = $stato === 500 ? $this->get('/guasto') : $this->get('/errore/'.$stato);

    $risposta->assertStatus($stato);
    expect($risposta->getContent())->toContain($nome.' del modulo')->not->toContain('zr-errore');
})->with([['4xx', 'blade.php', 404], ['4xx', 'php', 403], ['4xx', 'blade.php', 419], ['5xx', 'blade.php', 503], ['5xx', 'php', 500]]);

it('conLaCornice fa passare il disegno dal middleware del modulo e dà la richiesta alla closure, anche per un 419 (R2)', function () {
    rotteDegliErrori();
    Route::post('/errore/{stato}', fn (int $stato) => abort($stato));
    senzaVisteDelModulo();
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'es');
    $richieste = [];
    PagineDErrore::conLaCornice(function (array $props, Request $richiesta) use (&$richieste) {
        $richieste[] = [$richiesta->path(), app()->bound('zr-core.prova.preparata')];

        return response('<!DOCTYPE html><p>cornice del modulo</p>');
    }, ErroriPreparaLaPagina::class);

    $risposta = $this->post('/errore/419');

    $risposta->assertStatus(419)->assertHeader('X-Preparata', '1');
    expect($risposta->getContent())->toContain('cornice del modulo')
        ->and($richieste)->toBe([['errore/419', true]]);
});

it('col backoffice che non risponde o guasto la pagina è il 503 minimo col Retry-After che dà, senza chiedere la cornice (R3)', function (Throwable $errore, ?string $dopo) {
    config(['app.debug' => false]);
    senzaVisteDelModulo();
    Route::get('/backoffice', fn () => throw $errore);
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'es');
    $chiamate = 0;
    PagineDErrore::conLaCornice(function () use (&$chiamate) {
        $chiamate++;

        return response('cornice del modulo');
    });

    $risposta = $this->get('/backoffice');

    $risposta->assertStatus(503);
    expect($risposta->getContent())->toContain('<h1 class="zr-errore-titolo">'.e(testiDegliErrori('es')['503.title']).'</h1>')
        ->and($risposta->headers->get('Retry-After'))->toBe($dopo)
        ->and($chiamate)->toBe(0);
})->with([
    // riprovaFra c'è dalle patch più recenti di zr-auth 0.12: con la più bassa che il vincolo accetta il caso è il 503 senza Retry-After.
    'non risponde, con Retry-After' => [fn () => property_exists(BackofficeNonRisponde::class, 'riprovaFra') ? new BackofficeNonRisponde('giù', riprovaFra: 30) : new BackofficeNonRisponde('giù'), property_exists(BackofficeNonRisponde::class, 'riprovaFra') ? '30' : null],
    'non risponde' => [fn () => new BackofficeNonRisponde('giù'), null],
    'risponde 502' => [fn () => new ErroreApi(502, null, null, null), null],
]);

it('col backoffice che non risponde la vista 503 del modulo vince, nello stato 503 (R3)', function () {
    config(['app.debug' => false]);
    rotteDegliErrori();
    vistaDelModulo('503');
    Route::get('/backoffice', fn () => throw new BackofficeNonRisponde('giù'));

    $this->get('/backoffice')->assertStatus(503)->assertSee('503 del modulo');
});

it('un 403, un 404 o un 429 del backoffice arrivato fin qui è la pagina del suo stato, non un 500 (R8)', function (int $stato) {
    config(['app.debug' => false]);
    senzaVisteDelModulo();
    Route::get('/backoffice', fn () => throw new ErroreApi($stato, 'codice', null, null, riprovaFra: $stato === 429 ? 12 : null));

    $risposta = $this->get('/backoffice', ['Accept-Language' => 'en']);

    $risposta->assertStatus($stato);
    expect($risposta->getContent())->toContain('<h1 class="zr-errore-titolo">'.e(testiDegliErrori('en')[$stato.'.title']).'</h1>')
        ->and($risposta->headers->get('Retry-After'))->toBe($stato === 429 ? '12' : null);
})->with([403, 404, 429]);

it('una visita di Inertia senza conLaCornice torna alla stessa pagina con una visita intera, non la pagina minima nel riquadro (R6)', function (bool $sessione) {
    conLeIntestazioni();
    senzaVisteDelModulo();
    rotteDegliErrori();
    if ($sessione) {
        sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'es');
    }

    $risposta = $this->get('/errore/404?pagina=2', ['X-Inertia' => 'true']);

    $risposta->assertStatus(409)->assertHeader('X-Inertia-Location', '/errore/404?pagina=2');
    expect($risposta->getContent())->toBe('')
        ->and(cspDi($risposta))->toContain('style-src')->not->toContain('sha256-');
})->with(['con la sessione' => [true], 'senza' => [false]]);

it('lo shouldRenderJsonWhen del modulo vale: le sue rotte api ricevono il JSON di Laravel (R5)', function () {
    senzaVisteDelModulo();
    Route::get('/api/progetti', fn () => abort(404));
    app(ExceptionHandler::class)->shouldRenderJsonWhen(fn (Request $richiesta) => $richiesta->is('api/*'));

    $risposta = $this->get('/api/progetti');

    $risposta->assertNotFound()->assertJsonStructure(['message']);
    expect($risposta->getContent())->not->toContain('zr-errore');
});

it('un 404 dal ripiego con la sessione e conLaCornice è disegnato dal modulo, e un modello che non c\'è è il 404 minimo (R9)', function () {
    senzaVisteDelModulo();
    rotteDegliErrori();
    Route::get('/modello', fn () => throw (new ModelNotFoundException)->setModel('Progetto'));
    $minima = $this->get('/modello', ['Accept-Language' => 'en']);
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'es');
    $stati = [];
    PagineDErrore::conLaCornice(function (array $props) use (&$stati) {
        $stati[] = $props['stato'];

        return response('<!DOCTYPE html><p>cornice del modulo</p>');
    });

    $ripiego = $this->get('/indirizzo/che-non-c-e');

    $minima->assertNotFound();
    expect($minima->getContent())->toContain('<h1 class="zr-errore-titolo">'.e(testiDegliErrori('en')['404.title']).'</h1>');
    $ripiego->assertNotFound();
    expect($ripiego->getContent())->toContain('cornice del modulo')
        ->and($stati)->toBe([404]);
});

it('un disegno che lancia lascia il 404 minimo e lo dice con una riga warning nel log, senza dati della persona (#5079 T1.1)', function () {
    senzaVisteDelModulo();
    rotteDegliErrori();
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'en');
    Log::spy();
    PagineDErrore::conLaCornice(fn () => throw new RuntimeException('Unable to locate file in Vite manifest: resources/js/pages/ZrErrore.tsx.'));

    $risposta = $this->get('/indirizzo/che-non-c-e', ['Accept-Language' => 'en']);

    $risposta->assertNotFound();
    expect($risposta->getContent())->toContain('<h1 class="zr-errore-titolo">'.e(testiDegliErrori('en')['404.title']).'</h1>');
    Log::shouldHaveReceived('warning')->once()->withArgs(function (string $messaggio, array $contesto = []): bool {
        $riga = $messaggio.' '.json_encode($contesto);

        return ($contesto['stato'] ?? null) === 404
            && ($contesto['eccezione'] ?? null) === RuntimeException::class
            && str_contains((string) ($contesto['messaggio'] ?? ''), 'Unable to locate file in Vite manifest: resources/js/pages/ZrErrore.tsx')
            && ! str_contains($riga, 'uat-ada') && ! str_contains($riga, 'indirizzo/che-non-c-e');
    });
});

it('senza sessione il disegno non si prova e il log tace (#5079 T1.2)', function () {
    senzaVisteDelModulo();
    rotteDegliErrori();
    Log::spy();
    $chiamate = 0;
    PagineDErrore::conLaCornice(function () use (&$chiamate) {
        $chiamate++;

        throw new RuntimeException('non si arriva qui');
    });

    $this->get('/indirizzo/che-non-c-e')->assertNotFound();

    expect($chiamate)->toBe(0);
    Log::shouldNotHaveReceived('warning');
});

it('un guasto del backoffice o del suo client nel disegno lascia il 404 minimo e il log ne dice al più il tipo, mai l\'indirizzo (#5079 R1, R3)', function (string $guasto) {
    senzaVisteDelModulo();
    rotteDegliErrori();
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'en');
    Log::spy();
    PagineDErrore::conLaCornice(fn () => throw ($guasto === 'backoffice'
        ? new BackofficeNonRisponde('GET https://backoffice.example/v1/io/workspace')
        : new ConnectionException('cURL error 7: https://backoffice.example/v1/app')));

    $this->get('/indirizzo/che-non-c-e')->assertNotFound();

    if ($guasto === 'backoffice') {
        Log::shouldNotHaveReceived('warning', [Mockery::on(fn ($m) => str_contains((string) $m, 'zr-core: la pagina d')), Mockery::any()]);
    } else {
        Log::shouldHaveReceived('warning')->once()->withArgs(fn (string $m, array $c = []): bool => ($c['eccezione'] ?? null) === ConnectionException::class && array_key_exists('messaggio', $c) && $c['messaggio'] === null);
    }
    Log::shouldNotHaveReceived('warning', [Mockery::any(), Mockery::on(fn ($c) => str_contains((string) json_encode($c), 'backoffice.example'))]);
})->with([
    'il backoffice non risponde' => ['backoffice'],
    'il client HTTP' => ['client'],
]);

it('il README dice la riga warning del disegno che lancia e che il blade non chiede a Vite la pagina ZrErrore (#5079 T1.3)', function (string $frase) {
    $readme = (string) preg_replace('/\s+/', ' ', (string) file_get_contents(__DIR__.'/../../README.md'));

    expect(substr_count($readme, $frase))->toBe(1);
})->with([
    'la riga nel log' => ['se lancia, la pagina è quella minima, e dalla `v5.95.0` (voce #5079) il log del modulo lo dice con una riga `warning` (la classe e il messaggio dell\'eccezione e lo stato, senza la persona né l\'indirizzo).'],
    'il blade e Vite' => ['La pagina `ZrErrore` è del pacchetto: il blade del modulo non la chiede a Vite come le sue pagine, perché `resources/js/pages/ZrErrore.tsx` non è nel manifest e il disegno lancerebbe.'],
]);

it('il timeout del blocco della sessione resta il 503 di zr-auth, qualunque sia l\'ordine dei provider (R10)', function () {
    senzaVisteDelModulo();
    Route::get('/bloccata', fn () => throw new LockTimeoutException)->block(10, 10);

    $risposta = $this->get('/bloccata');
    $richiesta = Request::create('/bloccata');
    $richiesta->setRouteResolver(fn () => collect(Route::getRoutes()->getRoutes())->first(fn ($rotta) => $rotta->uri() === 'bloccata'));

    $risposta->assertStatus(503)->assertHeader('Retry-After', '1');
    expect($risposta->getContent())->toBe('Riprova tra un istante.')
        ->and(PagineDErrore::rendi(new LockTimeoutException, $richiesta))->toBeNull();
});

it('il ripiego dà 405 con Allow se l\'indirizzo ha una rotta per un altro verbo, e OPTIONS la risposta vuota con Allow (R4)', function () {
    senzaVisteDelModulo();
    rotteDegliErrori();

    $post = $this->post('/normale');
    $opzioni = $this->call('OPTIONS', '/normale');

    $post->assertStatus(405);
    expect($post->headers->get('Allow'))->toBe('GET, HEAD');
    $opzioni->assertOk();
    expect($opzioni->headers->get('Allow'))->toBe('GET,HEAD');
});

it('un invio di Inertia senza conLaCornice va con una visita intera alla pagina di prima, non alla pagina minima nel riquadro (R12)', function () {
    senzaVisteDelModulo();
    Route::post('/errore/{stato}', fn (int $stato) => abort($stato));

    $risposta = $this->post('/errore/419', [], ['X-Inertia' => 'true', 'Referer' => 'http://localhost/progetti/nuovo']);

    $risposta->assertStatus(409)->assertHeader('X-Inertia-Location', 'http://localhost/progetti/nuovo');
});

it('«Riprova» non porta mai a un\'altra origine: un indirizzo che comincia con due barre ne ha una sola (R13)', function () {
    $dati = PaginaMinima::dati(429, Request::create('http://localhost//altro.example/x?y=1'));

    expect($dati['indirizzo'])->toBe('/altro.example/x?y=1');
});

it('una vista del modulo non riceve il messaggio del backoffice: né il codice né il percorso /v1 (R17, R19)', function (string $vista, Throwable $errore, int $stato) {
    config(['app.debug' => false]);
    $cartella = vistaDelModulo($vista);
    file_put_contents($cartella.'/errors/'.$vista.'.blade.php', '<p>vista:{{ $exception->getMessage() }}|{{ $exception->getPrevious()?->getMessage() }}</p>');
    Route::get('/backoffice', fn () => throw $errore);

    $risposta = $this->get('/backoffice');

    $risposta->assertStatus($stato);
    expect($risposta->getContent())->toContain('<p>vista:|</p>')->not->toContain('backoffice')->not->toContain('/v1');
})->with([
    'la vista dello stato, 403' => ['403', new ErroreApi(403, 'workspace_altrui', null, null), 403],
    'la vista 4xx, 404' => ['4xx', new ErroreApi(404, 'non_trovato', null, null), 404],
    'la vista 5xx, il backoffice che non risponde' => ['5xx', new BackofficeNonRisponde('GET /v1/io: il backoffice non risponde'), 503],
    'la vista 503, il backoffice che non risponde' => ['503', new BackofficeNonRisponde('GET /v1/io: il backoffice non risponde'), 503],
    'la vista 500, un altro stato del backoffice' => ['500', new ErroreApi(409, 'limite_raggiunto', null, null), 500],
]);

it('«Riprova» e la visita intera di Inertia non portano a un\'altra origine nemmeno con la barra rovescia (R21)', function (string $indirizzo) {
    $richiesta = Request::create('http://localhost/');
    $richiesta->server->set('REQUEST_URI', $indirizzo);

    expect(PaginaMinima::stessaPagina($richiesta))->toBe('/altro.example/x')
        ->and(PaginaMinima::dati(429, $richiesta)['indirizzo'])->toBe('/altro.example/x');
})->with(['/\\altro.example/x', '\\\\altro.example/x', '/\\/altro.example/x', '//\\altro.example/x', "/\t/altro.example/x", "/\n/altro.example/x", "/\r\\altro.example/x"]);

it('un invio dalla scheda ferma di un\'altra persona non riceve la cornice di chi è entrato, ma la pagina minima (R20)', function (?string $impronta) {
    Http::fake();
    senzaVisteDelModulo();
    Route::post('/errore/{stato}', fn (int $stato) => abort($stato));
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'es');
    $impronta === null ? $this->withoutHeader('X-Zr-Persona') : $this->withHeader('X-Zr-Persona', $impronta);
    $chiamate = 0;
    PagineDErrore::conLaCornice(function () use (&$chiamate) {
        $chiamate++;

        return response('<!DOCTYPE html><p>cornice di chi è entrato</p>');
    });

    $risposta = $this->post('/errore/419', [], ['Accept-Language' => 'es']);

    $risposta->assertStatus(419);
    expect($risposta->getContent())->not->toContain('cornice di chi è entrato')
        ->toContain('<h1 class="zr-errore-titolo">'.e(testiDegliErrori('es')['419.title']).'</h1>')
        ->and($chiamate)->toBe(0);
})->with(['l\'impronta di un\'altra persona' => ['di-un-altra-persona'], 'senza impronta' => [null]]);

it('un invio della persona della sessione riceve ancora la cornice (R20)', function () {
    senzaVisteDelModulo();
    Route::post('/errore/{stato}', fn (int $stato) => abort($stato));
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'es');
    PagineDErrore::conLaCornice(fn () => response('<!DOCTYPE html><p>cornice di chi è entrato</p>'));

    $this->post('/errore/419')->assertStatus(419)->assertSee('cornice di chi è entrato', false);
});

it('il 409 del middleware del modulo (la versione di Inertia cambiata) e un rimando non prendono lo stato dell\'errore (R11)', function (string $forma) {
    rotteDegliErrori();
    senzaVisteDelModulo();
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing'], 'es');
    app()->instance('zr-core.prova.forma', $forma);
    PagineDErrore::conLaCornice(fn () => response('<!DOCTYPE html><p>cornice del modulo</p>'), ErroriCambioDiVersione::class);

    $risposta = $this->get('/errore/403', ['X-Inertia' => 'true']);

    $forma === '409'
        ? $risposta->assertStatus(409)->assertHeader('X-Inertia-Location', '/errore/403')
        : $risposta->assertRedirect('/altrove');
})->with(['409', 'rimando']);

/** Come HandleInertiaRequests con una versione cambiata: risponde da sé, senza chiamare il disegno. */
final class ErroriCambioDiVersione
{
    public function handle(Request $richiesta, Closure $avanti): Response
    {
        return app('zr-core.prova.forma') === '409'
            ? new Illuminate\Http\Response('', 409, ['X-Inertia-Location' => $richiesta->getRequestUri()])
            : redirect('/altrove');
    }
}
