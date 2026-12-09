<?php

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Zeiras\Core\Cornice;

// Voce #4820 (zr-board-27, voce #4794 della Board; decisione di zr-pm-70 del 06/12). `Cornice::tema()` dà il tema scelto dalla
// persona, `utente.tema` di io.mostra, già nella forma dell'attributo `data-theme` di `<html>`: «chiaro» `light`, «scuro» `dark`,
// ogni altra cosa `system`. Lo prende dalla lettura di io.mostra che la richiesta ha già fatto per `dati()` o `lingua()`, e
// non chiama mai il backoffice. Il backoffice è backofficeDiChiHaAccettato() di CorniceDatiTest.

/** io.mostra di Ada con tre non lette e `utente.tema` com'è dato; `$senza` lo toglie. */
function ioMostraColTema(mixed $tema, bool $senza = false): array
{
    $io = ioMostra(3);
    if (! $senza) {
        $io['data']['utente']['tema'] = $tema;
    }

    return $io;
}

beforeEach(function () {
    Carbon::setTestNow(Carbon::parse('2026-12-06 10:00:00.000000', 'UTC'));
});

it('dopo dati() o lingua() Cornice::tema() dà il tema della persona come lo vuole data-theme, senza rileggere io.mostra (#4820 T1.1, T1.2)', function (string $quale, mixed $tema, bool $senza, string $atteso) {
    sessioneAMano(marketing());
    backofficeDiChiHaAccettato(['/v1/io' => ioMostraColTema($tema, $senza)]);

    $quale === 'dati' ? Cornice::dati() : Cornice::lingua();

    expect(Cornice::tema())->toBe($atteso)
        ->and(Cornice::tema())->toBe($atteso)
        ->and(array_count_values(percorsiChiamati())['/v1/io'])->toBe(1);
})->with([
    'scuro, dopo dati()' => ['dati', 'scuro', false, 'dark'],
    'scuro, dopo lingua()' => ['lingua', 'scuro', false, 'dark'],
    'chiaro' => ['dati', 'chiaro', false, 'light'],
    'sistema' => ['dati', 'sistema', false, 'system'],
    'un valore ignoto' => ['dati', 'notte', false, 'system'],
    'già in inglese' => ['dati', 'dark', false, 'system'],
    'maiuscolo' => ['dati', 'Scuro', false, 'system'],
    'null' => ['dati', null, false, 'system'],
    'un numero' => ['dati', 1, false, 'system'],
    'una lista' => ['dati', ['scuro'], false, 'system'],
    'che manca' => ['dati', null, true, 'system'],
]);

it('senza una lettura di io.mostra nella richiesta Cornice::tema() dà system e non chiama il backoffice (#4820 T1.2)', function (bool $conSessione) {
    if ($conSessione) {
        sessioneAMano(marketing());
    }
    backofficeDiChiHaAccettato(['/v1/io' => ioMostraColTema('scuro')]);

    expect(Cornice::tema())->toBe('system');
    Http::assertNothingSent();
})->with(['con la sessione' => [true], 'senza sessione' => [false]]);

it('con la lettura di io.mostra fallita Cornice::tema() dà system, senza riprovare (#4820 T1.2)', function (mixed $risposta) {
    sessioneAMano(marketing());
    backofficeDiChiHaAccettato(['/v1/io' => $risposta]);

    Cornice::lingua();

    expect(Cornice::tema())->toBe('system')
        ->and(array_count_values(percorsiChiamati())['/v1/io'])->toBe(1);
})->with([
    'la connessione cade' => [fn () => Http::failedConnection()],
    '500' => [fn () => Http::response(['codice' => 'errore'], 500)],
    '403 accettazione_richiesta' => [fn () => accettazioneRichiesta()],
]);

it('letto il tema, se la sessione passa a un altro workspace o a un\'altra persona Cornice::tema() dà system, senza chiamate (#4820 T1.2)', function (Closure $dopo) {
    sessioneAMano(marketing());
    backofficeDiChiHaAccettato(['/v1/io' => ioMostraColTema('scuro')]);
    Cornice::lingua();
    expect(Cornice::tema())->toBe('dark');

    $dopo();

    expect(Cornice::tema())->toBe('system')
        ->and(array_count_values(percorsiChiamati())['/v1/io'])->toBe(1);
})->with([
    'un altro workspace' => [fn () => sessioneAMano(vendite())],
    'un\'altra persona' => [fn () => sessioneAMano(marketing(), 'en', ['id' => 'uat-bea'])],
]);

it('un tema che io.mostra dà per un\'altra persona non vale (#4820 T1.2)', function () {
    sessioneAMano(marketing());
    $io = ioMostraColTema('scuro');
    $io['data']['utente']['id'] = 'uat-bea';
    backofficeDiChiHaAccettato(['/v1/io' => $io]);

    Cornice::dati();

    expect(Cornice::tema())->toBe('system');
});

it('dalla cache della cornice la pagina dopo ha lo stesso tema, senza rileggere io.mostra (#4820 T1.3)', function () {
    sessioneAMano(marketing());
    backofficeDiChiHaAccettato(['/v1/io' => ioMostraColTema('scuro')]);

    Cornice::dati();
    richiestaNuova();
    Carbon::setTestNow(now()->addSeconds(30));
    Cornice::dati();

    expect(Cornice::tema())->toBe('dark')
        ->and(array_count_values(percorsiChiamati())['/v1/io'])->toBe(1);
});

it('una cache scritta da una versione senza tema non vale: la pagina dopo rilegge io.mostra e ha il tema (#4820 T1.3)', function () {
    sessioneAMano(marketing());
    // I workspace in una pagina sola, che risponde a ogni lettura: qui le letture sono due.
    backofficeDiChiHaAccettato(['/v1/io' => ioMostraColTema('scuro'), '/v1/io/workspace' => ['data' => [[...marketing(), 'ruolo' => 'membro', 'azienda_id' => 'az-b']], 'successivo' => null]]);

    Cornice::dati();
    $cache = session('zr-core.cache-della-cornice');
    expect($cache)->toBeArray()->toHaveKey('tema');
    unset($cache['tema']);
    session()->put('zr-core.cache-della-cornice', $cache);
    richiestaNuova();
    Carbon::setTestNow(now()->addSeconds(30));
    Cornice::dati();

    expect(Cornice::tema())->toBe('dark')
        ->and(array_count_values(percorsiChiamati())['/v1/io'])->toBe(2);
});

it('la richiesta rimandata dà il tema della lettura della pagina, senza rileggere io.mostra; una lettura tenuta da una versione senza tema dà system (#4820 T1.3)', function (bool $vecchia, string $atteso) {
    sessioneAMano(marketing());
    backofficeDiChiHaAccettato(['/v1/io' => ioMostraColTema('scuro')]);

    Cornice::lingua();
    if ($vecchia) {
        $tenuta = session('zr-core.io-mostra-rimandata');
        unset($tenuta['tema']);
        session()->put('zr-core.io-mostra-rimandata', $tenuta);
    }
    richiestaNuova();
    Carbon::setTestNow(Carbon::parse('2026-12-06 10:00:02.000000', 'UTC'));
    Cornice::dopo();

    expect(Cornice::tema())->toBe($atteso)
        ->and(array_count_values(percorsiChiamati())['/v1/io'])->toBe(1);
})->with(['tenuta ora' => [false, 'dark'], 'tenuta da una versione di prima' => [true, 'system']]);
