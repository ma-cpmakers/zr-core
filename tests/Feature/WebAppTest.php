<?php

use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\File;
use Zeiras\Core\Errori\PaginaMinima;
use Zeiras\Core\Favicon;
use Zeiras\Core\Http\IntestazioniSicurezza;
use Zeiras\Core\Registro;

// Voce #5646: la cornice come web app per il telefono. Il manifest per modulo, il service worker comune e la pagina «senza rete»
// vengono dal pacchetto: un modulo non scrive niente oltre all'aggiornamento di zr-core.

/** Il manifest come lo chiede il browser di quel modulo, in quella lingua. */
function manifestDi(string $indirizzo, string $lingua = 'it'): array
{
    config(['app.url' => $indirizzo]);
    $risposta = test()->withHeaders(['Accept-Language' => $lingua])->get('/manifest.webmanifest');
    $risposta->assertOk();
    expect($risposta->headers->get('Content-Type'))->toStartWith('application/manifest+json');

    return json_decode((string) $risposta->getContent(), true, flags: JSON_THROW_ON_ERROR);
}

it('#5646 T1.1 dà il manifest del modulo, col nome dal registro e dalle traduzioni', function () {
    $board = manifestDi('https://board.zeiras.com');
    $testi = json_decode((string) file_get_contents(__DIR__.'/../../resources/lingue/it.json'), true);

    expect($board['name'])->toBe('Zeiras '.$testi['pm'])
        ->and($board['short_name'])->toBe($testi['pm'])
        ->and($board['start_url'])->toBe('/')
        ->and($board['scope'])->toBe('/')
        ->and($board['display'])->toBe('standalone')
        ->and($board['theme_color'])->toBe(Favicon::coloreDelTema())
        ->and($board['background_color'])->toMatch('/^#[0-9a-f]{6}$/i')
        ->and($board['lang'])->toBe('it');
});

it('#5646 T1.1 dà un nome diverso a ogni modulo, nella lingua del browser, e «Zeiras» alla Dashboard', function () {
    $nomi = [];
    foreach (Registro::voci() as $voce) {
        if (! is_string($voce['indirizzo'] ?? null) || $voce['id'] === 'home') {
            continue;
        }
        $nomi[$voce['id']] = manifestDi($voce['indirizzo'])['name'];
    }
    expect(count($nomi))->toBeGreaterThan(3)
        ->and(array_unique($nomi))->toHaveCount(count($nomi));

    $home = manifestDi('https://app.zeiras.com');
    expect($home['name'])->toBe('Zeiras')->and($home['short_name'])->toBe('Zeiras');

    $testiEs = json_decode((string) file_get_contents(__DIR__.'/../../resources/lingue/es.json'), true);
    $es = manifestDi('https://crm.zeiras.com', 'es-ES,es;q=0.9');
    expect($es['name'])->toBe('Zeiras '.$testiEs['crm'])->and($es['lang'])->toBe('es');
});

it('#5646 T1.1 non scrive i nomi dei moduli nel codice e non porta dati della persona', function () {
    $codice = file_get_contents(__DIR__.'/../../src/Http/WebAppDelModulo.php');
    foreach (['Board', 'CRM', 'Bookings', 'Finanze', 'Project', 'AI Board'] as $nome) {
        expect($codice)->not->toContain("'".$nome."'")->not->toContain('"'.$nome.'"');
    }

    config(['app.url' => 'https://board.zeiras.com']);
    $risposta = $this->get('/manifest.webmanifest');
    expect($risposta->headers->getCookies())->toBe([])
        ->and($risposta->headers->get('Vary'))->toContain('Accept-Language')
        ->and(array_keys(json_decode((string) $risposta->getContent(), true)))
        ->toEqualCanonicalizing(['lang', 'name', 'short_name', 'start_url', 'scope', 'display', 'theme_color', 'background_color', 'icons']);
});

it('#5646 T1.2 il manifest porta le due icone del pacchetto, 192 e 512, purpose any', function () {
    $icone = manifestDi('https://board.zeiras.com')['icons'];

    expect($icone)->toBe([
        ['src' => '/icona-192.png', 'sizes' => '192x192', 'type' => 'image/png', 'purpose' => 'any'],
        ['src' => '/icona-512.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'any'],
    ]);
});

it('#5646 T1.3 la vista della favicon porta il collegamento al manifest', function () {
    foreach (Favicon::FILE as $nome) {
        File::put(public_path($nome), '');
    }

    try {
        expect(Blade::render("@include('zr-core::favicon')"))->toContain('<link rel="manifest" href="/manifest.webmanifest">');
    } finally {
        foreach (Favicon::FILE as $nome) {
            File::delete(public_path($nome));
        }
    }
});

it('#5646 T1.4 dà il service worker comune, senza cache del browser e senza cookie', function () {
    $risposta = $this->get('/sw.js');

    $risposta->assertOk();
    expect($risposta->headers->get('Content-Type'))->toStartWith('text/javascript')
        ->and($risposta->headers->get('Cache-Control'))->toContain('no-cache')
        ->and($risposta->headers->getCookies())->toBe([]);
    $codice = (string) $risposta->getContent();
    expect($codice)->toContain("'/zr-core/senza-rete'")
        ->toContain("'/build/'")
        ->not->toContain('__VERSIONE__')
        ->not->toContain('__FOGLIO__')
        ->toContain('const FOGLIO = "'.PaginaMinima::indirizzoDelFoglio().'";')
        ->toMatch("/const CACHE = 'zr-core-[0-9a-f]{16}'/");
});

it('#5646 T1.4 T1.7 il service worker non tocca le richieste che non sono GET e non mette in cache le risposte della cornice', function () {
    $codice = (string) file_get_contents(__DIR__.'/../../resources/web-app/sw.js');

    // La prima cosa del gestore di fetch: una richiesta che non è GET va alla rete senza respondWith.
    expect($codice)->toMatch("/addEventListener\\('fetch'[^\\n]*\\n[^\\n]*\\n\\s*if \\(richiesta\\.method !== 'GET'\\) return;/");
    // Due put in cache: all'installazione, solo la pagina «senza rete» e il suo foglio, presi senza rinvii; poi solo nel ramo dei
    // file della build con l'impronta, e solo per un 200 che non è un rinvio né una pagina HTML.
    $install = (int) strpos($codice, "addEventListener('install'");
    $fetch = (int) strpos($codice, "addEventListener('fetch'");
    $build = (int) strpos($codice, "startsWith('/build/assets/')");
    expect(substr_count($codice, '.put('))->toBe(2)
        ->and(strpos($codice, '.put(', $install))->toBeLessThan($fetch)
        ->and(substr($codice, $install, $fetch - $install))->toContain('Promise.all([prendi(SENZA_RETE), prendi(FOGLIO)])')
        ->and($codice)->toContain('if (!risposta.ok || risposta.redirected) throw')
        ->and(strpos($codice, '.put(', $fetch))->toBeGreaterThan($build)
        ->and($build)->toBeGreaterThan($fetch)
        ->and($codice)->toContain("risposta.status === 200 && risposta.type === 'basic' && !risposta.redirected && !html")
        ->and($codice)->not->toContain('/cornice');
});

it('#5646 in manutenzione manifest, service worker e pagina «senza rete» rispondono 200', function () {
    $this->app->maintenanceMode()->activate(['except' => [], 'redirect' => null, 'retry' => 60, 'refresh' => null, 'secret' => null, 'status' => 503, 'template' => null]);

    try {
        $risposte = array_map(fn (string $indirizzo) => $this->get($indirizzo), ['/manifest.webmanifest', '/sw.js', '/zr-core/senza-rete', PaginaMinima::indirizzoDelFoglio()]);
    } finally {
        $this->app->maintenanceMode()->deactivate();
    }

    foreach ($risposte as $risposta) {
        $risposta->assertOk();
    }
});

it('#5646 T1.5 la pagina «senza rete» è la pagina minima, coi testi suoi in ogni lingua e «Riprova» che ricarica', function () {
    foreach (['it', 'es', 'en'] as $lingua) {
        $testi = json_decode((string) file_get_contents(__DIR__.'/../../resources/lingue/errori/'.$lingua.'.json'), true);
        expect($testi)->toHaveKeys(['offline.title', 'offline.text', 'retry']);

        $risposta = $this->withHeaders(['Accept-Language' => $lingua])->get('/zr-core/senza-rete');
        $risposta->assertOk();
        $pagina = (string) $risposta->getContent();
        expect($pagina)->toContain('<html lang="'.$lingua.'">')
            ->toContain(e($testi['offline.title']))
            ->toContain(e($testi['offline.text']))
            ->toContain('<a class="zr-errore-azione" href="">'.e($testi['retry']).'</a>')
            ->and($risposta->headers->getCookies())->toBe([]);
    }

    // Gli stessi elementi della pagina minima d'errore, nessuno in più.
    $tag = fn (string $html) => (preg_match_all('/<([a-z][a-z0-9]*)\b/i', $html, $trovati) ? array_count_values($trovati[1]) : []);
    $errore = (string) $this->get('/zr-core-una-pagina-che-non-c-e')->getContent();
    expect($tag((string) $this->get('/zr-core/senza-rete')->getContent()))->toBe($tag($errore));
});

it('#5646 T1.7 la CSP di tutti non cambia', function () {
    // worker-src ricade su script-src 'self', manifest-src su default-src 'self': nessuna sorgente nuova.
    expect(IntestazioniSicurezza::CSP)->not->toContain('worker-src')->not->toContain('manifest-src')
        ->toContain("default-src 'self'")->toContain("script-src 'self'");
});
