<?php

use Zeiras\Core\Aspetto\Contrasto;

// Voce #4225 (richiesta 342), A2: la funzione del contrasto in PHP, coi casi della tabella che legge anche vitest
// (resources/js/aspetto.test.tsx): una tabella sola, così PHP e TS non danno mai due esiti diversi sullo stesso caso.

/** @return array{rapporti: list<array{a: string, b: string, rapporto: float|int}>, non_validi: list<string>, esiti: list<array{tema: string, sfondo: ?string, principale: ?string, sotto: list<string>}>} */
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

// Voce #4700 (#4627 di zr-home): la regola intera di `leggibile` anche in PHP. La tabella `esiti` la scrive il browser
// (aspettoPubblico) e la leggono tutti e due: un esito diverso qui è PHP che diverge dalla pagina che lo mostra.
it('siLeggeBene e sotto danno l\'esito della tabella, lo stesso di aspettoPubblico nel browser (#4700, T1.1, T1.2)', function (string $tema, ?string $sfondo, ?string $principale, array $sotto) {
    expect(Contrasto::sotto($sfondo, $principale, $tema))->toBe($sotto)
        ->and(Contrasto::siLeggeBene($sfondo, $principale, $tema))->toBe($sotto === []);
})->with(fn () => array_map(fn (array $caso) => [$caso['tema'], $caso['sfondo'], $caso['principale'], $caso['sotto']], casiDellAspetto()['esiti']));

it('la tabella degli esiti ha sì e no, e senza il tema vale il chiaro (#4700, T1.1)', function () {
    $esiti = casiDellAspetto()['esiti'];

    expect(array_values(array_unique(array_map(fn (array $caso) => $caso['sotto'] === [], $esiti))))->toEqualCanonicalizing([true, false])
        ->and(Contrasto::siLeggeBene(null, null))->toBeTrue();
    foreach ($esiti as $caso) {
        if ($caso['tema'] === 'chiaro') {
            expect(Contrasto::siLeggeBene($caso['sfondo'], $caso['principale']))->toBe($caso['sotto'] === []);
        }
    }
});

// Voce #4701: il tema del workspace si prova in Chromium prima del tag (righe TW di uat-cornice con --tema), e il README lo dice
// nella sua sezione e nella riga della v5.35.0.
it('uat-cornice prova il tema del workspace con --tema, e il README lo dice (#4701)', function () {
    $radice = dirname(__DIR__, 2);

    expect(file_get_contents("$radice/scripts/uat-cornice.mjs"))
        ->toContain("opzione('--tema'")
        ->toContain("'TW.1'")
        ->toContain("'TW.2'")
        ->toContain("'TW.3'")
        ->toContain("'TW.4'")
        ->and(file_get_contents("$radice/README.md"))
        ->toContain('- **La prova in Chromium** sono le righe TW di `uat-cornice`')
        ->toContain('| `v5.35.0` | il tema del workspace su tutto il portale');
});
