<?php

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\View\ViewException;
use Zeiras\Core\Favicon;
use Zeiras\Core\ZrCoreServiceProvider;

// Sprint 15 · T3 (voce #1585): la favicon di Zeiras arriva dal pacchetto. Tre file statici in public/ del frontend — favicon.svg,
// che è la copia del design system, favicon.ico e apple-touch-icon.png, generati da quella con `npm run favicon` — e una vista
// che dà le righe del <head>. Nessuna rotta: /favicon.ico lo serve il server web, come ogni file di public/. Che i due file
// generati siano la resa della favicon lo guarda la CI (`npm run favicon -- --controlla`), che li confronta con ciò che lo
// script genera oggi; qui se ne leggono i byte, con le attese scritte nel test: quante immagini, di che misura, e niente alfa
// nell'icona Apple. Così uno script cambiato non porta con sé un file sbagliato.

/**
 * I file della favicon (e, dalla voce #5646, le due icone della web app) come stanno in public/ del frontend: il nome lì → il file del pacchetto da cui viene.
 *
 * @return array<string, string|false>
 */
function fileDellaFavicon(): array
{
    return [
        'apple-touch-icon.png' => realpath(__DIR__.'/../../resources/favicon/apple-touch-icon.png'),
        'favicon.ico' => realpath(__DIR__.'/../../resources/favicon/favicon.ico'),
        'favicon.svg' => realpath(__DIR__.'/../../resources/zeiras/logos/zeiras-favicon.svg'),
        'icona-192.png' => realpath(__DIR__.'/../../resources/favicon/icona-192.png'),
        'icona-512.png' => realpath(__DIR__.'/../../resources/favicon/icona-512.png'),
    ];
}

/** Lo sha256 che tests/zeiras.sha256 dà a quella copia del design system. Null se l'elenco non la nomina. */
function sha256NellElenco(string $copia): ?string
{
    preg_match('/^([0-9a-f]{64})  '.preg_quote($copia, '/').'$/m', File::get(__DIR__.'/../zeiras.sha256'), $riga);

    return $riga[1] ?? null;
}

/**
 * Che cosa c'è in un PNG, letto dai suoi byte: la firma; misure, bit e tipo di colore (2 = RGB, 6 = con l'alfa) del suo IHDR; i
 * nomi dei blocchi nell'ordine in cui stanno, fino all'IEND; e quanti byte restano dopo.
 *
 * @return array{firma: bool, larghezza: int|null, altezza: int|null, bit: int|null, colore: int|null, blocchi: list<string>, dopo: int}
 */
function dentroIlPng(string $png): array
{
    $testa = strlen($png) >= 26 ? unpack('Nlarghezza/Naltezza/Cbit/Ccolore', $png, 16) : [];
    $blocchi = [];
    $da = 8;
    while ($da + 12 <= strlen($png) && end($blocchi) !== 'IEND') {
        $blocco = unpack('Nlunghezza/a4nome', $png, $da);
        $blocchi[] = $blocco['nome'];
        $da += 12 + $blocco['lunghezza'];
    }

    return [
        'firma' => str_starts_with($png, "\x89PNG\r\n\x1a\n"),
        'larghezza' => $testa['larghezza'] ?? null,
        'altezza' => $testa['altezza'] ?? null,
        'bit' => $testa['bit'] ?? null,
        'colore' => $testa['colore'] ?? null,
        'blocchi' => $blocchi,
        'dopo' => strlen($png) - $da,
    ];
}

/**
 * Che cosa c'è in un ICO, letto dai suoi byte: i tre numeri dell'intestazione; per ogni voce le misure che dichiara, piani e
 * bit, se la sua immagine comincia dove finisce quella di prima (la prima subito dopo le voci) e che cosa c'è in
 * quell'immagine; e quanti byte restano dopo l'ultima.
 *
 * @return array{testa: array<string, int>, voci: list<array<string, mixed>>, dopo: int}
 */
function dentroLIco(string $ico): array
{
    $testa = strlen($ico) >= 6 ? unpack('vriservato/vtipo/vimmagini', $ico) : ['riservato' => -1, 'tipo' => -1, 'immagini' => 0];
    $posto = 6 + 16 * $testa['immagini'];
    $voci = [];
    for ($i = 0; $i < $testa['immagini'] && 22 + 16 * $i <= strlen($ico); $i++) {
        $voce = unpack('Clarghezza/Caltezza/x2/vpiani/vbit/Vlunghezza/Vposto', $ico, 6 + 16 * $i);
        $voci[] = [
            'larghezza' => $voce['larghezza'],
            'altezza' => $voce['altezza'],
            'piani' => $voce['piani'],
            'bit' => $voce['bit'],
            'di_seguito' => $voce['posto'] === $posto,
            'png' => dentroIlPng(substr($ico, $voce['posto'], $voce['lunghezza'])),
        ];
        $posto += $voce['lunghezza'];
    }

    return ['testa' => $testa, 'voci' => $voci, 'dopo' => strlen($ico) - $posto];
}

/**
 * Le righe di un pezzo di HTML, una per elemento, senza rientri e senza righe vuote.
 *
 * @return list<string>
 */
function righeDi(string $html): array
{
    return array_values(array_filter(array_map('trim', preg_split('/\R/', $html) ?: []), fn (string $riga) => $riga !== ''));
}

/**
 * Le cinque righe che la vista deve dare, col colore del tema calcolato qui da tokens.json: il token `surface`, tema chiaro.
 *
 * @return list<string>
 */
function righeAtteseDellaFavicon(): array
{
    $token = json_decode(File::get(__DIR__.'/../../resources/zeiras/tokens.json'), true, flags: JSON_THROW_ON_ERROR);
    $surface = collect($token['color']['tokens'])->firstWhere('name', 'surface')['value']['light'];

    return [
        '<link rel="icon" href="/favicon.ico" sizes="32x32">',
        '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
        '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
        '<link rel="manifest" href="/manifest.webmanifest">',
        '<meta name="theme-color" content="'.$surface.'">',
    ];
}

// I file che la vista chiede ci sono, come in un frontend che li ha committati: la vista nei test si ferma senza (voce del
// 01/01, zr-pm-ac). Ciò che un caso pubblica nello scheletro di Testbench si toglie dopo, file per file.
beforeEach(function () {
    foreach (Favicon::FILE as $nome) {
        File::put(public_path($nome), '');
    }
});

afterEach(function () {
    foreach (array_keys(fileDellaFavicon()) as $nome) {
        File::delete(public_path($nome));
    }
});

it('vendor:publish mette in public/ favicon.svg, favicon.ico e apple-touch-icon.png, e favicon.svg è il file del design system: col tag di zr-core e con laravel-assets, quello che i frontend lanciano già a ogni composer update (sprint 15 · T3.1)', function (string $tag) {
    $attesi = fileDellaFavicon();
    // Come in un frontend di oggi: in public/ c'è già un favicon.ico vuoto, quello dello scheletro di Laravel.
    File::put(public_path('favicon.ico'), '');

    // Ciò che il provider dichiara per quel tag: i file della favicon, ognuno col suo nome nella radice di public/, e niente altro.
    $dichiarati = collect(ServiceProvider::pathsToPublish(ZrCoreServiceProvider::class, $tag))
        ->mapWithKeys(fn (string $a, string $da) => [Str::after($a, public_path().DIRECTORY_SEPARATOR) => realpath($da)])
        ->sortKeys()->all();
    $uscita = Artisan::call('vendor:publish', ['--tag' => $tag, '--force' => true]);
    $pubblicati = array_map(fn (string $nome) => File::exists(public_path($nome)) ? hash_file('sha256', public_path($nome)) : null, array_combine(array_keys($attesi), array_keys($attesi)));

    expect($attesi)->not->toContain(false)
        ->and($dichiarati)->toBe($attesi)
        ->and($uscita)->toBe(0)
        ->and($pubblicati)->toBe(array_map(fn (string $origine) => hash_file('sha256', $origine), $attesi))
        ->and($pubblicati['favicon.svg'])->toBe(sha256NellElenco('resources/zeiras/logos/zeiras-favicon.svg'))
        ->and(File::size(public_path('favicon.ico')))->toBeGreaterThan(0);
})->with(['zr-core-favicon', 'laravel-assets']);

it('favicon.ico e apple-touch-icon.png, letti byte per byte: nell\'ICO tre immagini PNG di 16, 32 e 48 px, una di seguito all\'altra e niente dopo; l\'icona Apple è un PNG 180×180 senza canale alfa, coi soli blocchi IHDR, IDAT e IEND (sprint 15 · T3.2)', function () {
    $file = fileDellaFavicon();
    $png = fn (int $misura, int $colore) => ['firma' => true, 'larghezza' => $misura, 'altezza' => $misura, 'bit' => 8, 'colore' => $colore, 'blocchi' => ['IHDR', 'IDAT', 'IEND'], 'dopo' => 0];
    // Nell'ICO la favicon com'è, con gli angoli trasparenti: PNG con l'alfa (tipo di colore 6). L'icona Apple no (2): senza
    // l'alfa e senza un blocco tRNS nessun suo pixel può essere trasparente.
    $voce = fn (int $misura) => ['larghezza' => $misura, 'altezza' => $misura, 'piani' => 1, 'bit' => 32, 'di_seguito' => true, 'png' => $png($misura, 6)];

    expect($file)->not->toContain(false)
        ->and(dentroLIco(File::get($file['favicon.ico'])))->toBe(['testa' => ['riservato' => 0, 'tipo' => 1, 'immagini' => 3], 'voci' => [$voce(16), $voce(32), $voce(48)], 'dopo' => 0])
        ->and(dentroIlPng(File::get($file['apple-touch-icon.png'])))->toBe($png(180, 2))
        // Le icone della web app (voce #5646): la favicon com'è, con l'alfa.
        ->and(dentroIlPng(File::get($file['icona-192.png'])))->toBe($png(192, 6))
        ->and(dentroIlPng(File::get($file['icona-512.png'])))->toBe($png(512, 6));
});

it('@include(\'zr-core::favicon\') dà cinque righe: le due icone, l\'icona Apple, il manifest (voce #5646) e il theme-color, col valore del token surface nel tema chiaro letto da tokens.json (sprint 15 · T3.4)', function () {
    $attese = righeAtteseDellaFavicon();

    expect($attese[4])->toMatch('/^<meta name="theme-color" content="#[0-9a-f]{6}">$/')
        ->and(righeDi(Blade::render("@include('zr-core::favicon')")))->toBe($attese)
        ->and('<meta name="theme-color" content="'.Favicon::coloreDelTema().'">')->toBe($attese[4]);
});

it('la vista della favicon non prende niente dalla richiesta: su un altro dominio, con un altro percorso e una query, dà le stesse quattro righe (sprint 15 · T3.4)', function () {
    Route::get('uat/{pagina}', fn () => view('zr-core::favicon'));

    $risposta = $this->get('https://altro.example/uat/altra-pagina?theme-color=%23000000&href=//altro.example/favicon.ico');

    expect($risposta->status())->toBe(200)
        ->and(righeDi((string) $risposta->getContent()))->toBe(righeAtteseDellaFavicon());
});

it('nei test del frontend la vista della favicon si ferma se in public/ mancano le icone del manifest, e dice quali e come pubblicarle (zr-pm-ac, 01/01: 7 moduli su 8 senza)', function () {
    File::delete(public_path('icona-192.png'));
    File::delete(public_path('icona-512.png'));

    expect(fn () => Blade::render("@include('zr-core::favicon')"))
        ->toThrow(ViewException::class, 'zr-core: in public/ mancano icona-192.png, icona-512.png, che la testa della pagina chiede: php artisan vendor:publish --tag=zr-core-favicon, poi si committano.');
});

it('nei test del frontend la vista si ferma anche senza la favicon o l\'icona Apple: ogni file che chiede', function (string $nome) {
    File::delete(public_path($nome));

    expect(fn () => Blade::render("@include('zr-core::favicon')"))->toThrow(ViewException::class, 'mancano '.$nome.', che');
})->with(['favicon.ico', 'favicon.svg', 'apple-touch-icon.png']);

it('fuori dai test la vista della favicon non controlla public/: senza nessun file dà le stesse cinque righe', function () {
    foreach (Favicon::FILE as $nome) {
        File::delete(public_path($nome));
    }
    app()['env'] = 'production';

    expect(righeDi(Blade::render("@include('zr-core::favicon')")))->toBe(righeAtteseDellaFavicon());
});

it('le pagine di prova hanno nella testa le righe della vista della favicon, com\'è resa, e nessun altro link (sprint 15 · T3.5; dallo sprint 25 anche app.html)', function (string $pagina) {
    $testa = Str::between(File::get(__DIR__.'/../../resources/demo/'.$pagina), '<head>', '</head>');
    $nellaPagina = array_values(array_filter(righeDi($testa), fn (string $riga) => str_starts_with($riga, '<link') || str_contains($riga, 'name="theme-color"')));

    expect($nellaPagina)->toBe(righeDi(Blade::render("@include('zr-core::favicon')")))
        ->and($nellaPagina)->toHaveCount(5);
})->with(['index.html', 'layout.html', 'app.html', 'staff.html', 'cliente.html', 'campo-file.html', 'pubblica.html', 'schede.html', 'ripetizione.html', 'aggiungi.html', 'campo-chiave.html']);
