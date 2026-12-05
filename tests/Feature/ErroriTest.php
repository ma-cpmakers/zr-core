<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Zeiras\Core\Errori\PaginaMinima;

/*
 * Voce #4716 (v5.38.0): la pagina d'errore minima, la vista `zr-core::errori.pagina` coi dati di PaginaMinima. Senza
 * script, senza attributi style, senza file chiesti; il CSS in linea in un solo <style>, il suo hash per la CSP; il testo nella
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

it('«Riprova» porta alla stessa pagina per un GET, alla pagina di prima della stessa origine per le altre, se no alla Dashboard', function () {
    $get = PaginaMinima::dati(429, Request::create('http://localhost/progetti?pagina=2'));
    $stessa = PaginaMinima::dati(419, Request::create('http://localhost/progetti', 'POST', server: ['HTTP_REFERER' => 'http://localhost/progetti/nuovo']));
    $altra = PaginaMinima::dati(419, Request::create('http://localhost/progetti', 'POST', server: ['HTTP_REFERER' => 'https://altro.example/trappola']));
    $sottodominio = PaginaMinima::dati(500, Request::create('http://localhost/progetti', 'POST', server: ['HTTP_REFERER' => 'http://localhost.example/trappola']));
    $senza = PaginaMinima::dati(503, Request::create('http://localhost/progetti', 'DELETE'));

    expect($get['indirizzo'])->toBe('http://localhost/progetti?pagina=2')
        ->and($stessa['indirizzo'])->toBe('http://localhost/progetti/nuovo')
        ->and($altra['indirizzo'])->toBe('https://app.zeiras.com')
        ->and($sottodominio['indirizzo'])->toBe('https://app.zeiras.com')
        ->and($senza['indirizzo'])->toBe('https://app.zeiras.com');
});

it('la pagina non chiama il backoffice, non ha script né attributi style, e non chiede file', function () {
    Http::fake();
    sessioneAMano(['id' => 'ws-1', 'nome' => 'Marketing', 'slug' => 'marketing']);
    $html = paginaMinima(404, Request::create('/x'));

    Http::assertNothingSent();
    expect($html)->not->toContain('<script')
        ->and($html)->not->toMatch('/\sstyle\s*=/i')
        ->and($html)->not->toMatch('/\ssrc\s*=/i')
        ->and($html)->not->toContain('<link')
        ->and($html)->not->toContain('@import')
        ->and($html)->not->toContain('url(')
        ->and(preg_match_all('/\shref\s*=/i', $html))->toBe(1)
        ->and($html)->toContain('href="https://app.zeiras.com/w/marketing"');
});

it('il CSS sta in linea in un solo <style>, com\'è nel file, e l\'hash per la CSP è lo sha256 di ciò che c\'è dentro', function () {
    $html = paginaMinima(500, Request::create('/x'));

    expect(preg_match_all('/<style>(.*?)<\/style>/s', $html, $stili))->toBe(1)
        ->and(substr_count($html, '<style'))->toBe(1)
        ->and($stili[1][0])->toBe(file_get_contents(__DIR__.'/../../resources/errori/pagina.css'))
        ->and(PaginaMinima::hash())->toBe("'sha256-".base64_encode(hash('sha256', $stili[1][0], true))."'");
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
