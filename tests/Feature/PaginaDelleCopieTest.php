<?php

use Zeiras\Core\Copie\PaginaDelleCopie;

/*
 * Voce #5955, T1.2: la pagina /zr/copie, registrata dal pacchetto in ogni modulo, senza dati della persona: porta l'elenco esatto
 * delle origini dei moduli dal registro, niente jolly, e lo script che risponde con postMessage (resources/copie/pagina.js, da
 * `npm run copie`; i casi del messaggio sono in resources/js/pagina-delle-copie.test.ts). Deve fallire se: l'elenco non è
 * quello del registro o ha un jolly, o la pagina porta un dato della persona.
 */

function originiDelRegistro(): array
{
    $voci = json_decode((string) file_get_contents(__DIR__.'/../../resources/registro/prodotti.json'), true, flags: JSON_THROW_ON_ERROR)['prodotti'];

    return array_values(array_unique(array_map(fn (array $v): string => 'https://'.parse_url($v['indirizzo'], PHP_URL_HOST), $voci)));
}

it('GET /zr/copie dà la pagina con l\'elenco esatto delle origini del registro e lo script con la sua impronta, senza sessione né cookie', function () {
    $risposta = $this->get('/zr/copie');

    $risposta->assertOk()->assertHeader('Content-Type', 'text/html; charset=UTF-8');
    $html = (string) $risposta->getContent();
    preg_match('/data-origini="([^"]*)"/', $html, $origini);

    expect(json_decode(html_entity_decode($origini[1] ?? ''), true))->toBe(originiDelRegistro())
        ->and(originiDelRegistro())->toContain('https://app.zeiras.com')->toContain('https://board.zeiras.com')
        ->and($html)->not->toContain('*')
        ->and($html)->toContain('<script src="/zr/copie.js?v='.PaginaDelleCopie::impronta().'"></script>')
        ->and(substr_count($html, '<script'))->toBe(1)
        ->and($risposta->headers->getCookies())->toBe([])
        ->and(app('session')->isStarted())->toBeFalse();
});

it('la pagina delle copie non porta dati della persona nemmeno con la sessione di una persona', function () {
    $risposta = $this->withSession(['persona' => 'Anna Rossi', 'email' => 'anna@esempio.it'])->get('/zr/copie');

    expect((string) $risposta->getContent())->toBe(PaginaDelleCopie::html())
        ->not->toContain('Anna')->not->toContain('esempio.it');
});

it('GET /zr/copie.js dà lo script del file, senza cookie, in cache a lungo solo con l\'impronta giusta', function () {
    $file = (string) file_get_contents(__DIR__.'/../../resources/copie/pagina.js');

    $giusta = $this->get('/zr/copie.js?v='.PaginaDelleCopie::impronta());
    $vecchia = $this->get('/zr/copie.js?v=0000000000000000');

    $giusta->assertOk()->assertHeader('Content-Type', 'text/javascript; charset=UTF-8');
    expect($giusta->getContent())->toBe($file)
        ->and($file)->toContain('postMessage')->toContain('data-origini')
        ->and($giusta->headers->getCookies())->toBe([])
        ->and($giusta->headers->get('Cache-Control'))->toContain('immutable')
        ->and($vecchia->getContent())->toBe($file)
        ->and($vecchia->headers->get('Cache-Control'))->toContain('no-cache')->not->toContain('immutable');
});
