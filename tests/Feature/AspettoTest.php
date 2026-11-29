<?php

use Zeiras\Core\Aspetto\Contrasto;

// Voce #4225 (richiesta 342), A2: la funzione del contrasto in PHP, coi casi della tabella che legge anche vitest
// (resources/js/aspetto.test.tsx): una tabella sola, così PHP e TS non danno mai due esiti diversi sullo stesso caso.

/** @return array{rapporti: list<array{a: string, b: string, rapporto: float|int}>, non_validi: list<string>} */
function casiDellAspetto(): array
{
    return json_decode((string) file_get_contents(__DIR__.'/../aspetto/casi.json'), true, flags: JSON_THROW_ON_ERROR);
}

it('dà il rapporto di WCAG 2.x della tabella, arrotondato a due cifre, nei due versi (A2)', function (string $a, string $b, float|int $rapporto) {
    expect(round(Contrasto::rapporto($a, $b), 2))->toEqual((float) $rapporto)
        ->and(round(Contrasto::rapporto($b, $a), 2))->toEqual((float) $rapporto);
})->with(fn () => array_map(fn (array $caso) => [$caso['a'], $caso['b'], $caso['rapporto']], casiDellAspetto()['rapporti']));

it('un colore che non è #rrggbb è un errore detto (A2)', function (string $colore) {
    expect(fn () => Contrasto::rapporto($colore, casiDellAspetto()['rapporti'][0]['a']))->toThrow(InvalidArgumentException::class);
})->with(fn () => array_map(fn (string $colore) => [$colore], casiDellAspetto()['non_validi']));

it('la tabella ha i tre casi dell\'AC: bianco e nero 21, uguali 1, il grigio più chiaro che sta a 4,5 su bianco 4,54 (A1, A2)', function () {
    $rapporti = array_column(casiDellAspetto()['rapporti'], 'rapporto');

    expect($rapporti)->toContain(21, 1, 4.54);
});
