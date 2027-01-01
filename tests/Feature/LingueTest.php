<?php

use Illuminate\Support\Facades\File;

// Sprint 1 · T5 e T7 (voce #1255). Le lingue della cornice, una per file in resources/lingue: italiano, spagnolo e inglese per
// partire, ognuna con tutti i testi dell'`AppShell` (`AppShellLabels` di index.d.ts) e quelli di zr-core (`products`, `dashboard`,
// `notificationTitle` e il nome di ogni prodotto del registro, con l'id per chiave: T7, decisione 5926 di Luciano; dallo sprint 3 ·
// T5 anche il nome di ogni tipo di risorsa del registro, il gruppo dei risultati della ricerca, con `<prodotto>.<tipo>` per chiave). L'italiano è quello del design system
// delle copie in resources/zeiras/ (`APPSHELL_LABELS` e il menu di partenza di bundle.js), tranne i testi che una decisione ha
// cambiato prima che lo faccia il design system (`italianoDecisoPrimaDelDesignSystem()`, sprint 21 · T1). Nessun testo dell'interfaccia sta
// nel codice TS/TSX: i testi vengono dalle lingue. Il ripiego sull'inglese e le lingue scoperte dai file li prova
// resources/js/lingue.test.ts. Sprint 12 · T3 (voce #1463): di zr-core sono anche il titolo di ogni tipo di notifica, con
// `notificationTitle.<tipo>` per chiave (`notificationTitle` da solo è il ripiego, per un tipo che zr-core non conosce), e
// `unreadOne`, il singolare delle non lette: `unread` è dell'`AppShell`, e in italiano resta quello del design system.
// Sprint 17 · T1 (voce #1481): di zr-core sono anche `markingAllRead` e `markRestRead`, i testi del pulsante «Segna tutte come
// lette» mentre la richiesta è in corso e quando ne restano: `markAllRead` è dell'`AppShell`, e in italiano resta quello del design system.
// Sprint 22 · T2 (voce #1712): di zr-core è anche `unreadNone`, ciò che l'avviso della cornice dice al lettore di schermo quando
// l'ultima non letta è stata letta: `notifications` e `unread`, con cui dice un numero, sono dell'`AppShell`.
// Sprint 24 · T2 (voce #1745): di zr-core sono anche i quattro testi di chi non ha accettato i documenti legali in vigore —
// `acceptanceTitle`, `acceptanceText` e `acceptanceAction` per l'avviso sopra la pagina, `acceptanceOff` per campanella e ricerca
// spente —, e nessuno nomina un documento né una versione: quali mancano lo sa la pagina dell'accettazione, non la cornice.

/** @return list<string> le chiavi di `DataTableLabels` in index.d.ts */
function chiaviDiDataTableLabels(): array
{
    // Come `AppShellLabels`, e i commenti hanno «{n}» dentro; dalla `v5.49.0` (richiesta 421) l'interfaccia sta su due righe:
    // si legge fino alla prima graffa che chiude una riga.
    preg_match('/^export interface DataTableLabels \{(.*?)\}\s*$/ms', File::get(__DIR__.'/../../resources/zeiras/index.d.ts'), $trovato);
    preg_match_all('/(\w+)\?: string/', $trovato[1] ?? '', $chiavi);

    return $chiavi[1];
}

/** @return list<string> le chiavi di `TreeTableLabels` in index.d.ts (`v5.56.0`, richiesta 390): un `Partial<Record<…>>` su una riga */
function chiaviDiTreeTableLabels(): array
{
    preg_match('/^export type TreeTableLabels = Partial<Record<(.*?), string>>;$/m', File::get(__DIR__.'/../../resources/zeiras/index.d.ts'), $trovato);
    preg_match_all("/'(\\w+)'/", $trovato[1] ?? '', $chiavi);

    return $chiavi[1];
}

/**
 * Dalla `v5.41.0` (richiesta 398, voce 4735) i testi della DataTable stanno nelle lingue che non sono l'italiano, sotto
 * «DataTable»: un oggetto con le chiavi di `DataTableLabels`, nessuna vuota. L'italiano li ha dal design system. Dalla `v5.56.0`
 * (richiesta 390, voce 4614) lo stesso per il TreeTable, sotto «TreeTable», con le chiavi di `TreeTableLabels`.
 *
 * @return list<string>
 */
function problemiDellaTabella(string $codice, mixed $tabella, string $gruppo = 'DataTable'): array
{
    if (! is_array($tabella)) {
        return ["$codice: «{$gruppo}» non ha i testi della {$gruppo}"];
    }
    $chiavi = $gruppo === 'TreeTable' ? chiaviDiTreeTableLabels() : chiaviDiDataTableLabels();
    $problemi = [];
    foreach (array_diff($chiavi, array_keys($tabella)) as $chiave) {
        $problemi[] = "$codice: manca «{$gruppo}.{$chiave}»";
    }
    foreach ($tabella as $chiave => $testo) {
        if (! in_array($chiave, $chiavi, true)) {
            $problemi[] = "$codice: «{$gruppo}.{$chiave}» non è un testo della {$gruppo}";
        } elseif (! is_string($testo) || trim($testo) === '') {
            $problemi[] = "$codice: «{$gruppo}.{$chiave}» è vuoto";
        }
    }

    return $problemi;
}

/** @return list<string> le chiavi di `AppShellLabels` in index.d.ts, nel loro ordine */
function chiaviDiAppShellLabels(): array
{
    // L'interfaccia sta su una riga, fino all'ultima graffa: dal lotto 0518 un commento ha «{n}» dentro (`searchCount`).
    preg_match('/^export interface AppShellLabels \{(.*)\}\s*$/m', File::get(__DIR__.'/../../resources/zeiras/index.d.ts'), $trovato);
    preg_match_all('/(\w+)\?: string/', $trovato[1] ?? '', $chiavi);

    return $chiavi[1];
}

/**
 * @return array<string, string> i testi italiani del design system: `APPSHELL_LABELS` e il menu di partenza di bundle.js (il titolo
 *                               del gruppo dei prodotti, la Dashboard, i nomi dei prodotti per id)
 */
function testiItalianiDelDesignSystem(): array
{
    $bundle = File::get(__DIR__.'/../../resources/zeiras/bundle.js');
    // Una stringa JS fra apici, anche con un apice col backslash dentro (`'Prova con un\'altra parola'`), e il suo testo.
    $stringa = "'((?:[^'\\\\]|\\\\.)*)'";
    $testo = fn (string $letto): string => (string) preg_replace('/\\\\(.)/s', '$1', $letto);

    preg_match('/var APPSHELL_LABELS = \{(.*?)\};/s', $bundle, $trovato);
    preg_match_all("/(\\w+): $stringa/", $trovato[1] ?? '', $coppie, PREG_SET_ORDER);

    $testi = [];
    foreach ($coppie as [, $chiave, $letto]) {
        $testi[$chiave] = $testo($letto);
    }
    // Il menu che l'`AppShell` mostra senza `nav`: il titolo del gruppo dei prodotti, poi la Dashboard e i prodotti, per id.
    preg_match('/var MODULES_NAV = \{(.*?)\] \};/s', $bundle, $menu);
    preg_match("/group: $stringa, products: true/", $menu[1] ?? '', $prodotti);
    preg_match_all("/\\{ id: '(\\w+)', label: $stringa/", $menu[1] ?? '', $voci, PREG_SET_ORDER);
    $testi += ['products' => $testo($prodotti[1] ?? '')];
    foreach ($voci as [, $id, $nome]) {
        $testi += [$id === 'home' ? 'dashboard' : $id => $testo($nome)];
    }

    return $testi;
}

/**
 * @param  string  $cartella  sotto resources/lingue: `''` per i testi, `'notifiche/'` per le frasi delle notifiche
 * @return array<string, array<string, mixed>> i file di quella cartella, per codice (il nome del file)
 */
function fileDelleLingue(string $cartella): array
{
    $perCodice = [];
    foreach (File::glob(__DIR__.'/../../resources/lingue/'.$cartella.'*.json') as $file) {
        $perCodice[basename($file, '.json')] = json_decode(File::get($file), true, flags: JSON_THROW_ON_ERROR);
    }

    return $perCodice;
}

/**
 * @return array<string, array<string, mixed>> ogni lingua di resources/lingue, per codice (il nome del file): i testi e, dallo
 *                                             sprint 30, le frasi delle notifiche, che stanno in resources/lingue/notifiche in
 *                                             un file con lo stesso nome. Che i due file non si pestino lo dice `problemiDeiDueFile`.
 *                                             Dalla `v3.7.0` anche i testi dei due avvisi della cornice ridotta, che stanno in
 *                                             resources/lingue/avvisi (`chiaviDegliAvvisi`)
 */
function lingueDellaCornice(): array
{
    $frasi = fileDelleLingue('notifiche/');
    $avvisi = fileDelleLingue('avvisi/');
    $lingue = [];
    foreach (fileDelleLingue('') as $codice => $testi) {
        $lingue[$codice] = [...$testi, ...($frasi[$codice] ?? []), ...($avvisi[$codice] ?? [])];
    }

    return $lingue;
}

/**
 * I testi di una lingua su un livello solo: dalla `v5.41.0` (richiesta 398) i file di inglese e spagnolo portano i testi della
 * `DataTable` in un gruppo, `DataTable`, e le guardie che leggono ogni testo li vedono come `DataTable.<chiave>`.
 *
 * @param  array<string, mixed>  $testi
 * @return array<string, string>
 */
function testiPiatti(array $testi): array
{
    $piatti = [];
    foreach ($testi as $chiave => $testo) {
        if (is_array($testo)) {
            foreach ($testo as $sotto => $valore) {
                $piatti["{$chiave}.{$sotto}"] = (string) $valore;
            }
        } else {
            $piatti[$chiave] = (string) $testo;
        }
    }

    return $piatti;
}

/**
 * Cosa non torna fra i due file di ogni lingua (sprint 30 · T1.9): i testi della cornice stanno in resources/lingue, le frasi
 * delle notifiche — le chiavi `notificationTitle.<tipo>`, `notificationTitleWhoWhat.<tipo>`, `notificationTitleWho.<tipo>` e,
 * dallo sprint 34 · T2, le tre della riga sotto il titolo, `notificationUnder.<quale>`, e dalla v4.16.0 i titoli per esito,
 * `notificationTitleOutcome.<tipo>.<esito>` — in
 * resources/lingue/notifiche, e la cornice le carica quando si apre la campanella. `notificationTitle` da solo è il titolo di
 * ripiego e resta fra i testi: serve anche a chi le frasi non le ha ancora.
 *
 * @param  array<string, array<string, mixed>>  $testi  per codice
 * @param  array<string, array<string, mixed>>  $frasi  per codice
 * @return list<string>
 */
function problemiDeiDueFile(array $testi, array $frasi): array
{
    $eUnaFrase = fn (string $chiave): bool => preg_match('/^notification(Title(Who(What)?|WhatWhen|When|Outcome|Person(Who)?|In)?|Under|Action|Role)\../', $chiave) === 1;

    $problemi = [];
    foreach (array_diff(array_keys($testi), array_keys($frasi)) as $codice) {
        $problemi[] = "$codice: non ha il file delle frasi";
    }
    foreach (array_diff(array_keys($frasi), array_keys($testi)) as $codice) {
        $problemi[] = "$codice: non ha il file dei testi";
    }
    foreach ($testi as $codice => $delCodice) {
        foreach (array_filter(array_map(strval(...), array_keys($delCodice)), $eUnaFrase) as $chiave) {
            $problemi[] = "$codice: «{$chiave}» è una frase delle notifiche e sta fra i testi";
        }
    }
    foreach ($frasi as $codice => $delCodice) {
        foreach (array_filter(array_map(strval(...), array_keys($delCodice)), fn (string $chiave): bool => ! $eUnaFrase($chiave)) as $chiave) {
            $problemi[] = "$codice: «{$chiave}» non è una frase delle notifiche e sta fra le frasi";
        }
    }

    return $problemi;
}

/**
 * I tipi di evento del contratto pubblicato di `/v1`, scritti qui dal contratto: una notifica porta in `tipo` quello dell'evento
 * che l'ha generata. Un tipo nuovo del contratto entra qui e nelle lingue insieme, con una versione nuova di zr-core: tranne
 * un tipo che non genera notifiche, che qui non sta e non ha un titolo. Dal 12/10/2026 il contratto ne ha uno,
 * `com.zeiras.crm.persona.anonimizzata`: i tipi di evento del contratto sono 37, e qui ce ne sono 36. Dal 14/10/2026 due, con
 * `com.zeiras.crm.campo.modificato` (le impostazioni di un campo del CRM).
 *
 * @return list<string>
 */
function tipiDiNotificaDelContratto(): array
{
    return [
        'com.zeiras.app.modificata',
        'com.zeiras.workspace.creato',
        'com.zeiras.workspace.modificato',
        'com.zeiras.workspace.membro.creato',
        'com.zeiras.workspace.membro.modificato',
        'com.zeiras.workspace.membro.eliminato',
        'com.zeiras.board.cartella.creata',
        'com.zeiras.board.cartella.modificata',
        'com.zeiras.board.cartella.eliminata',
        'com.zeiras.board.board.creata',
        'com.zeiras.board.board.modificata',
        'com.zeiras.board.lista.creata',
        'com.zeiras.board.lista.modificata',
        'com.zeiras.board.scheda.creata',
        'com.zeiras.board.scheda.modificata',
        'com.zeiras.board.scheda.eliminata',
        'com.zeiras.board.etichetta.creata',
        'com.zeiras.board.etichetta.modificata',
        'com.zeiras.board.etichetta.eliminata',
        ...array_keys(titoliDelleNotificheDelCrm()),
        ...array_keys(titoliDelleNotificheDiVisteEAziende()),
        ...array_keys(titoliDelleNotificheDiOpportunitaEAttivita()),
        ...array_keys(titoliDelleNotificheDeiMotiviDiPerdita()),
        ...array_keys(titoliDelleNotificheDegliSprint()),
    ];
}

/**
 * I tipi che hanno un titolo: i tipi di evento del contratto più le quattro notifiche «assegnata» del CRM, che non sono eventi e
 * nel contratto stanno solo nella descrizione di `tipo` delle notifiche (sprint 22 · T5.4), e quella di Project Management a
 * chi viene assegnata una scheda, che non è un evento nemmeno lei (sprint 24 · T3).
 * Dallo sprint 26 (T6) anche quella a chi viene menzionato in un commento, di Project Management: non è un evento.
 * Dalla v2.25.3 anche quella del CRM sul credito di un pacchetto sotto zero: non è un evento nemmeno lei.
 * Dalla v2.25.4 anche le due delle scadenze del CRM, il preavviso e il riepilogo del giorno: non sono eventi.
 * Dalla v3.2.2 anche quella del CRM sulla modifica che un cliente chiede dal link di un preventivo: non è un evento.
 * Dalla v3.5.0 anche quella di Project Management sulle schede rimaste senza assegnatario: non è un evento.
 * Dalla v3.6.0 anche le tre di Bookings, il promemoria di una To-do, le due scadenze di una scheda e l'invito accettato.
 * Dalla v4.12.0 anche quella di Project Management sul Gate deciso.
 *
 * @return list<string>
 */
function tipiDiNotificaConUnTitolo(): array
{
    return [...tipiDiNotificaDelContratto(), ...array_keys(titoliDelleNotificheDiCioCheVieneAssegnato()), ...array_keys(titoloDellaNotificaDellaSchedaAssegnata()), ...array_keys(titoloDellaNotificaDellaMenzioneInUnCommento()), ...array_keys(titoloDellaNotificaDelCreditoSottoZero()), ...array_keys(titoliDelleNotificheDelleScadenze()), ...array_keys(titoloDellaNotificaDellaRichiestaSulPreventivo()), ...array_keys(titoliDelleNotificheDiBookings()), ...array_keys(titoliDelleNotificheDaClienteDiBookings()), ...array_keys(titoloDellaNotificaDelleSchedeSenzaAssegnatario()), ...array_keys(titoliDiPromemoriaScadenzeEInviti()), ...array_keys(titoloDellaNotificaDelGateDeciso()), ...array_keys(titoliDegliAvvisiDiFinanze()), ...array_keys(titoloDeiCreditiDegliAssistentiFiniti()), ...array_keys(titoliDelleNotificheDiAiBoard()), ...array_keys(titoloDellaNotificaDellaMenzioneNelPiano()), ...array_keys(titoloDeiCodiciSbagliatiPerUnInvito()), ...array_keys(titoliDelleNotificheDiProjectDellaV5321())];
}

/**
 * I titoli delle sette notifiche del CRM che il contratto ha (contatti, pipeline, note), con le parole di zr-crm: nel CRM una
 * `persona` è un «contatto». La tabella è scritta qui, non letta dai file delle lingue. Ogni titolo è un testo intero per tipo:
 * in italiano e in spagnolo «pipeline» e «nota» sono al femminile, e un titolo composto da «Nuovo» e dal nome della cosa lo
 * sbaglierebbe (sprint 21 · T2.1).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoliDelleNotificheDelCrm(): array
{
    return [
        'com.zeiras.crm.persona.creata' => ['it' => 'Nuovo contatto', 'en' => 'New contact', 'es' => 'Nuevo contacto'],
        'com.zeiras.crm.persona.modificata' => ['it' => 'Contatto modificato', 'en' => 'Contact changed', 'es' => 'Contacto modificado'],
        'com.zeiras.crm.pipeline.creata' => ['it' => 'Nuova pipeline', 'en' => 'New pipeline', 'es' => 'Nueva pipeline'],
        'com.zeiras.crm.pipeline.modificata' => ['it' => 'Pipeline modificata', 'en' => 'Pipeline changed', 'es' => 'Pipeline modificada'],
        'com.zeiras.crm.nota.creata' => ['it' => 'Nuova nota', 'en' => 'New note', 'es' => 'Nueva nota'],
        'com.zeiras.crm.nota.modificata' => ['it' => 'Nota modificata', 'en' => 'Note changed', 'es' => 'Nota modificada'],
        'com.zeiras.crm.nota.eliminata' => ['it' => 'Nota eliminata', 'en' => 'Note deleted', 'es' => 'Nota eliminada'],
    ];
}

/**
 * I titoli dei cinque tipi che il contratto porta dall'11/10/2026: le viste salvate di una board (Project Management) e le
 * aziende del CRM, con le parole dei due moduli. Nel contratto un'azienda è una `organizzazione`: nel CRM si chiama «azienda»,
 * «company», «empresa», e il titolo non si ricava dal tipo. La tabella è scritta qui, non letta dai file delle lingue
 * (sprint 21 · T5.1).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoliDelleNotificheDiVisteEAziende(): array
{
    return [
        'com.zeiras.board.vista.creata' => ['it' => 'Nuova vista', 'en' => 'New view', 'es' => 'Nueva vista'],
        'com.zeiras.board.vista.modificata' => ['it' => 'Vista modificata', 'en' => 'View changed', 'es' => 'Vista modificada'],
        'com.zeiras.board.vista.eliminata' => ['it' => 'Vista eliminata', 'en' => 'View deleted', 'es' => 'Vista eliminada'],
        'com.zeiras.crm.organizzazione.creata' => ['it' => 'Nuova azienda', 'en' => 'New company', 'es' => 'Nueva empresa'],
        'com.zeiras.crm.organizzazione.modificata' => ['it' => 'Azienda modificata', 'en' => 'Company changed', 'es' => 'Empresa modificada'],
    ];
}

/**
 * I titoli dei cinque tipi di evento che il contratto porta dallo sprint 25g di zr-backoffice (11/10/2026, sera): le opportunità e
 * le attività del CRM, con le parole di zr-crm. Nel contratto un'opportunità è una `trattativa`: nel CRM si chiama «opportunità»,
 * «opportunity», «oportunidad», e il titolo non si ricava dal tipo. La tabella è scritta qui, non letta dai file delle lingue
 * (sprint 22 · T5.1).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoliDelleNotificheDiOpportunitaEAttivita(): array
{
    return [
        'com.zeiras.crm.trattativa.creata' => ['it' => 'Nuova opportunità', 'en' => 'New opportunity', 'es' => 'Nueva oportunidad'],
        'com.zeiras.crm.trattativa.modificata' => ['it' => 'Opportunità modificata', 'en' => 'Opportunity changed', 'es' => 'Oportunidad modificada'],
        'com.zeiras.crm.attivita.creata' => ['it' => 'Nuova attività', 'en' => 'New activity', 'es' => 'Nueva actividad'],
        'com.zeiras.crm.attivita.modificata' => ['it' => 'Attività modificata', 'en' => 'Activity changed', 'es' => 'Actividad modificada'],
        'com.zeiras.crm.attivita.eliminata' => ['it' => 'Attività eliminata', 'en' => 'Activity deleted', 'es' => 'Actividad eliminada'],
    ];
}

/**
 * I titoli dei due tipi di evento che il contratto porta dal 13/10/2026 (10:23 UTC): un motivo di perdita del CRM creato o
 * modificato, con le parole di zr-crm («loss reason», «motivo de pérdida»). In italiano e in spagnolo «motivo» è al maschile:
 * ogni titolo è un testo intero per tipo. La tabella è scritta qui, non letta dai file delle lingue (sprint 36 · T5.1).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoliDelleNotificheDeiMotiviDiPerdita(): array
{
    return [
        'com.zeiras.crm.motivo.creato' => ['it' => 'Nuovo motivo di perdita', 'en' => 'New loss reason', 'es' => 'Nuevo motivo de pérdida'],
        'com.zeiras.crm.motivo.modificato' => ['it' => 'Motivo di perdita modificato', 'en' => 'Loss reason changed', 'es' => 'Motivo de pérdida modificado'],
    ];
}

/**
 * I titoli dei due tipi di evento degli sprint di Project Management che il contratto porta dal 27/10/2026, con le parole di
 * zr-board (nota 18909): «modificato» anche all'avvio e alla chiusura di uno sprint, che fanno lo stesso evento. Dei tipi del
 * contratto del 27/10 sono i soli che arrivano alla campanella (zr-backoffice-55: lo Sprint notifica, gli altri modelli no).
 * La tabella è scritta qui, non letta dai file delle lingue (sprint 79 · T1.1, voce 2820).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoliDelleNotificheDegliSprint(): array
{
    return [
        'com.zeiras.board.sprint.creato' => ['it' => 'Sprint creato', 'en' => 'Sprint created', 'es' => 'Sprint creado'],
        'com.zeiras.board.sprint.modificato' => ['it' => 'Sprint modificato', 'en' => 'Sprint updated', 'es' => 'Sprint modificado'],
    ];
}

/**
 * I titoli delle quattro notifiche che il CRM manda a chi diventa responsabile di un contatto, di un'azienda, di un'opportunità o
 * di un'attività. Non sono eventi: il `tipo` arriva com'è nel backoffice, senza `com.zeiras.` davanti, e la chiave del titolo è
 * `notificationTitle.crm.persona.assegnata`. La tabella è scritta qui, non letta dai file delle lingue (sprint 22 · T5.1, T5.2).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoliDelleNotificheDiCioCheVieneAssegnato(): array
{
    return [
        'crm.persona.assegnata' => ['it' => 'Ti è stato assegnato un contatto', 'en' => 'A contact was assigned to you', 'es' => 'Se te ha asignado un contacto'],
        'crm.organizzazione.assegnata' => ['it' => "Ti è stata assegnata un'azienda", 'en' => 'A company was assigned to you', 'es' => 'Se te ha asignado una empresa'],
        'crm.trattativa.assegnata' => ['it' => "Ti è stata assegnata un'opportunità", 'en' => 'An opportunity was assigned to you', 'es' => 'Se te ha asignado una oportunidad'],
        'crm.attivita.assegnata' => ['it' => "Ti è stata assegnata un'attività", 'en' => 'An activity was assigned to you', 'es' => 'Se te ha asignado una actividad'],
    ];
}

/**
 * Il titolo della notifica che Project Management manda a chi viene assegnata una scheda, con le parole di zr-board (nota 10451
 * del #95). Non è un evento: il `tipo` arriva com'è nel backoffice, senza `com.zeiras.` davanti, e la chiave del titolo è
 * `notificationTitle.board.scheda.assegnata`. Scritto qui, non letto dai file delle lingue (sprint 24 · T3.1).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoloDellaNotificaDellaSchedaAssegnata(): array
{
    return [
        'board.scheda.assegnata' => ['it' => 'Ti è stata assegnata una scheda', 'en' => 'A card was assigned to you', 'es' => 'Se te ha asignado una tarjeta'],
    ];
}

/**
 * Il titolo della notifica che Project Management manda a chi viene menzionato in un commento, con le parole di zr-board (nota
 * 10846 del #95). Non è un evento nemmeno lei: il `tipo` arriva senza `com.zeiras.` davanti, e la chiave del titolo è
 * `notificationTitle.board.commento.menzione`. Scritto qui, non letto dai file delle lingue (sprint 26 · T6.1).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoloDellaNotificaDellaMenzioneInUnCommento(): array
{
    return [
        'board.commento.menzione' => ['it' => 'Ti hanno menzionato in un commento', 'en' => 'You were mentioned in a comment', 'es' => 'Te han mencionado en un comentario'],
    ];
}

/**
 * I titoli delle sette notifiche di Project della v5.32.1 (zr-backoffice-bb e zr-project-29, 03/12, U4 di Project; approvati da
 * zr-pm-a6): non sono eventi, arrivano con `app: "project"` e senza `com.zeiras.` davanti, senza chi; le parole sono di
 * zr-project. Scritti qui, non letti dai file delle lingue.
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoliDelleNotificheDiProjectDellaV5321(): array
{
    return [
        'project.gate.richiesto' => ['it' => 'Un gate del piano aspetta la tua approvazione', 'en' => 'A plan gate is waiting for your approval', 'es' => 'Un gate del plan espera tu aprobación'],
        'project.gate.deciso' => ['it' => 'Gate del piano deciso', 'en' => 'Plan gate decided', 'es' => 'Gate del plan decidido'],
        'project.richiesta.da_decidere' => ['it' => 'Una richiesta di modifica aspetta la tua decisione', 'en' => 'A change request is waiting for your decision', 'es' => 'Una solicitud de cambio espera tu decisión'],
        'project.richiesta.decisa' => ['it' => 'Richiesta di modifica decisa', 'en' => 'Change request decided', 'es' => 'Solicitud de cambio decidida'],
        'project.decisione.registrata_a_nome' => ['it' => 'Una decisione è stata registrata a tuo nome', 'en' => 'A decision was recorded on your behalf', 'es' => 'Se registró una decisión en tu nombre'],
        'project.nomina.sostituita' => ['it' => 'Una nomina del progetto è stata sostituita', 'en' => 'A project appointment was replaced', 'es' => 'Se sustituyó un nombramiento del proyecto'],
        'project.promemoria' => ['it' => 'Promemoria su una voce del piano', 'en' => 'Reminder for a plan item', 'es' => 'Recordatorio de un elemento del plan'],
    ];
}

/**
 * Voce 4333: le due frasi col nome della persona di cui la notifica parla (chi è uscito dal workspace), in forma neutra: il nome
 * non dice il genere. `{what}` è il nome della persona, `{who}` chi l'ha tolta. Scritte qui, non lette dai file delle lingue.
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function frasiConLaPersona(): array
{
    return [
        'notificationTitlePerson.com.zeiras.workspace.membro.eliminato' => ['it' => '{what} non fa più parte del workspace', 'en' => '{what} left the workspace', 'es' => '{what} ya no está en el workspace'],
        'notificationTitlePersonWho.com.zeiras.workspace.membro.eliminato' => ['it' => '{who} ha tolto {what} dal workspace', 'en' => '{who} removed {what} from the workspace', 'es' => '{who} ha quitado a {what} del workspace'],
    ];
}

/**
 * Voce #5212: il nome in minuscolo di ogni funzione dell'enum delle nomine di /v1 (`Nomina.funzione`, 15 codici), coi nomi di
 * zr-project (`gov.*`, `ruoli.*`), al posto di `{role}` nell'avviso a chi perde una nomina. Scritti qui, non letti dalle lingue.
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function nomiDelleFunzioniDiProject(): array
{
    $nomi = [
        'sponsor_responsabile' => ['sponsor responsabile', 'accountable sponsor', 'patrocinador responsable'],
        'altro_sponsor' => ['sponsor', 'sponsor', 'patrocinador'],
        'comitato' => ['comitato guida', 'steering committee', 'comité de dirección'],
        'pm_responsabile' => ['project manager responsabile', 'lead project manager', 'director de proyecto responsable'],
        'altro_pm' => ['project manager', 'project manager', 'director de proyecto'],
        'utente_senior' => ['utente senior', 'senior user', 'usuario principal'],
        'fornitore_senior' => ['fornitore senior', 'senior supplier', 'proveedor principal'],
        'organizzazione_sponsor' => ['organizzazione sponsor', 'sponsoring organization', 'organización patrocinadora'],
        'assicurazione' => ['assicurazione di progetto', 'project assurance', 'aseguramiento del proyecto'],
        'project_office' => ['project office', 'project office', 'oficina de proyecto'],
        'garanzia' => ['garanzia del progetto', 'project assurance', 'aseguramiento del proyecto'],
        'supporto' => ['supporto al progetto', 'project support', 'apoyo al proyecto'],
        'product_owner' => ['product owner', 'product owner', 'product owner'],
        'scrum_master' => ['scrum master', 'scrum master', 'scrum master'],
        'developer' => ['developer', 'developer', 'developer'],
    ];
    $chiavi = [];
    foreach ($nomi as $funzione => [$it, $en, $es]) {
        $chiavi["notificationRole.{$funzione}"] = ['it' => $it, 'en' => $en, 'es' => $es];
    }

    return $chiavi;
}

/**
 * Voce #5140 (zr-project #5136): le frasi delle notifiche di Project coi nomi che il contratto dà — `{who}` chi chiede
 * (`autore_nome`), `{what}` il gate, la riga o la voce (`risorsa_nome`; per la nomina, il nuovo titolare), `{project}` il
 * progetto (`progetto_nome`), `{by}` chi ha deciso (`decisore_nome`) —, una per ogni insieme di nomi (il nome della variante
 * dopo «/» dice quali posti ha), e la riga di sotto che dice cosa fare. Scritte qui, non lette dai file delle lingue.
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function frasiDiProjectConINomi(): array
{
    return [
        'notificationTitleIn.project.gate.richiesto/who-what-project' => ['it' => '{who} ti chiede di approvare «{what}» in «{project}»', 'en' => '{who} asks you to approve “{what}” in “{project}”', 'es' => '{who} te pide que apruebes «{what}» en «{project}»'],
        'notificationTitleIn.project.gate.richiesto/who-what' => ['it' => '{who} ti chiede di approvare «{what}»', 'en' => '{who} asks you to approve “{what}”', 'es' => '{who} te pide que apruebes «{what}»'],
        'notificationTitleIn.project.gate.richiesto/who-project' => ['it' => '{who} ti chiede di approvare un gate in «{project}»', 'en' => '{who} asks you to approve a gate in “{project}”', 'es' => '{who} te pide que apruebes un gate en «{project}»'],
        'notificationTitleIn.project.gate.richiesto/who' => ['it' => '{who} ti chiede di approvare un gate del piano', 'en' => '{who} asks you to approve a plan gate', 'es' => '{who} te pide que apruebes un gate del plan'],
        'notificationTitleIn.project.gate.richiesto/what-project' => ['it' => 'Il gate «{what}» di «{project}» aspetta la tua approvazione', 'en' => 'The gate “{what}” in “{project}” is waiting for your approval', 'es' => 'El gate «{what}» de «{project}» espera tu aprobación'],
        'notificationTitleIn.project.gate.richiesto/what' => ['it' => 'Il gate «{what}» aspetta la tua approvazione', 'en' => 'The gate “{what}” is waiting for your approval', 'es' => 'El gate «{what}» espera tu aprobación'],
        'notificationTitleIn.project.gate.richiesto/project' => ['it' => 'Un gate di «{project}» aspetta la tua approvazione', 'en' => 'A gate in “{project}” is waiting for your approval', 'es' => 'Un gate de «{project}» espera tu aprobación'],
        'notificationTitleIn.project.gate.deciso/by-what-project' => ['it' => '{by} ha deciso il gate «{what}» in «{project}»', 'en' => '{by} decided the gate “{what}” in “{project}”', 'es' => '{by} ha decidido el gate «{what}» en «{project}»'],
        'notificationTitleIn.project.gate.deciso/by-what' => ['it' => '{by} ha deciso il gate «{what}»', 'en' => '{by} decided the gate “{what}”', 'es' => '{by} ha decidido el gate «{what}»'],
        'notificationTitleIn.project.gate.deciso/by-project' => ['it' => '{by} ha deciso un gate in «{project}»', 'en' => '{by} decided a gate in “{project}”', 'es' => '{by} ha decidido un gate en «{project}»'],
        'notificationTitleIn.project.gate.deciso/by' => ['it' => '{by} ha deciso un gate del piano', 'en' => '{by} decided a plan gate', 'es' => '{by} ha decidido un gate del plan'],
        'notificationTitleIn.project.gate.deciso/what-project' => ['it' => 'Il gate «{what}» di «{project}» è stato deciso', 'en' => 'The gate “{what}” in “{project}” was decided', 'es' => 'El gate «{what}» de «{project}» ha sido decidido'],
        'notificationTitleIn.project.gate.deciso/what' => ['it' => 'Il gate «{what}» è stato deciso', 'en' => 'The gate “{what}” was decided', 'es' => 'El gate «{what}» ha sido decidido'],
        'notificationTitleIn.project.gate.deciso/project' => ['it' => 'Un gate di «{project}» è stato deciso', 'en' => 'A gate in “{project}” was decided', 'es' => 'Un gate de «{project}» ha sido decidido'],
        'notificationTitleIn.project.gate.deciso.approvato/by-what-project' => ['it' => '{by} ha approvato il gate «{what}» in «{project}»', 'en' => '{by} approved the gate “{what}” in “{project}”', 'es' => '{by} ha aprobado el gate «{what}» en «{project}»'],
        'notificationTitleIn.project.gate.deciso.approvato/by-what' => ['it' => '{by} ha approvato il gate «{what}»', 'en' => '{by} approved the gate “{what}”', 'es' => '{by} ha aprobado el gate «{what}»'],
        'notificationTitleIn.project.gate.deciso.approvato/by-project' => ['it' => '{by} ha approvato un gate in «{project}»', 'en' => '{by} approved a gate in “{project}”', 'es' => '{by} ha aprobado un gate en «{project}»'],
        'notificationTitleIn.project.gate.deciso.approvato/by' => ['it' => '{by} ha approvato un gate del piano', 'en' => '{by} approved a plan gate', 'es' => '{by} ha aprobado un gate del plan'],
        'notificationTitleIn.project.gate.deciso.approvato/what-project' => ['it' => 'Il gate «{what}» di «{project}» è stato approvato', 'en' => 'The gate “{what}” in “{project}” was approved', 'es' => 'El gate «{what}» de «{project}» ha sido aprobado'],
        'notificationTitleIn.project.gate.deciso.approvato/what' => ['it' => 'Il gate «{what}» è stato approvato', 'en' => 'The gate “{what}” was approved', 'es' => 'El gate «{what}» ha sido aprobado'],
        'notificationTitleIn.project.gate.deciso.approvato/project' => ['it' => 'Un gate di «{project}» è stato approvato', 'en' => 'A gate in “{project}” was approved', 'es' => 'Un gate de «{project}» ha sido aprobado'],
        'notificationTitleIn.project.gate.deciso.approvato_con_prescrizioni/by-what-project' => ['it' => '{by} ha approvato con prescrizioni il gate «{what}» in «{project}»', 'en' => '{by} approved the gate “{what}” in “{project}” with prescriptions', 'es' => '{by} ha aprobado con prescripciones el gate «{what}» en «{project}»'],
        'notificationTitleIn.project.gate.deciso.approvato_con_prescrizioni/by-what' => ['it' => '{by} ha approvato con prescrizioni il gate «{what}»', 'en' => '{by} approved the gate “{what}” with prescriptions', 'es' => '{by} ha aprobado con prescripciones el gate «{what}»'],
        'notificationTitleIn.project.gate.deciso.approvato_con_prescrizioni/by-project' => ['it' => '{by} ha approvato con prescrizioni un gate in «{project}»', 'en' => '{by} approved a gate in “{project}” with prescriptions', 'es' => '{by} ha aprobado con prescripciones un gate en «{project}»'],
        'notificationTitleIn.project.gate.deciso.approvato_con_prescrizioni/by' => ['it' => '{by} ha approvato con prescrizioni un gate del piano', 'en' => '{by} approved a plan gate with prescriptions', 'es' => '{by} ha aprobado con prescripciones un gate del plan'],
        'notificationTitleIn.project.gate.deciso.approvato_con_prescrizioni/what-project' => ['it' => 'Il gate «{what}» di «{project}» è stato approvato con prescrizioni', 'en' => 'The gate “{what}” in “{project}” was approved with prescriptions', 'es' => 'El gate «{what}» de «{project}» ha sido aprobado con prescripciones'],
        'notificationTitleIn.project.gate.deciso.approvato_con_prescrizioni/what' => ['it' => 'Il gate «{what}» è stato approvato con prescrizioni', 'en' => 'The gate “{what}” was approved with prescriptions', 'es' => 'El gate «{what}» ha sido aprobado con prescripciones'],
        'notificationTitleIn.project.gate.deciso.approvato_con_prescrizioni/project' => ['it' => 'Un gate di «{project}» è stato approvato con prescrizioni', 'en' => 'A gate in “{project}” was approved with prescriptions', 'es' => 'Un gate de «{project}» ha sido aprobado con prescripciones'],
        'notificationTitleIn.project.gate.deciso.respinto/by-what-project' => ['it' => '{by} ha respinto il gate «{what}» in «{project}»', 'en' => '{by} rejected the gate “{what}” in “{project}”', 'es' => '{by} ha rechazado el gate «{what}» en «{project}»'],
        'notificationTitleIn.project.gate.deciso.respinto/by-what' => ['it' => '{by} ha respinto il gate «{what}»', 'en' => '{by} rejected the gate “{what}”', 'es' => '{by} ha rechazado el gate «{what}»'],
        'notificationTitleIn.project.gate.deciso.respinto/by-project' => ['it' => '{by} ha respinto un gate in «{project}»', 'en' => '{by} rejected a gate in “{project}”', 'es' => '{by} ha rechazado un gate en «{project}»'],
        'notificationTitleIn.project.gate.deciso.respinto/by' => ['it' => '{by} ha respinto un gate del piano', 'en' => '{by} rejected a plan gate', 'es' => '{by} ha rechazado un gate del plan'],
        'notificationTitleIn.project.gate.deciso.respinto/what-project' => ['it' => 'Il gate «{what}» di «{project}» è stato respinto', 'en' => 'The gate “{what}” in “{project}” was rejected', 'es' => 'El gate «{what}» de «{project}» ha sido rechazado'],
        'notificationTitleIn.project.gate.deciso.respinto/what' => ['it' => 'Il gate «{what}» è stato respinto', 'en' => 'The gate “{what}” was rejected', 'es' => 'El gate «{what}» ha sido rechazado'],
        'notificationTitleIn.project.gate.deciso.respinto/project' => ['it' => 'Un gate di «{project}» è stato respinto', 'en' => 'A gate in “{project}” was rejected', 'es' => 'Un gate de «{project}» ha sido rechazado'],
        'notificationTitleIn.project.richiesta.da_decidere/who-project' => ['it' => '{who} ti chiede di decidere una richiesta di modifica in «{project}»', 'en' => '{who} asks you to decide on a change request in “{project}”', 'es' => '{who} te pide que decidas una solicitud de cambio en «{project}»'],
        'notificationTitleIn.project.richiesta.da_decidere/who' => ['it' => '{who} ti chiede di decidere una richiesta di modifica', 'en' => '{who} asks you to decide on a change request', 'es' => '{who} te pide que decidas una solicitud de cambio'],
        'notificationTitleIn.project.richiesta.da_decidere/project' => ['it' => 'Una richiesta di modifica in «{project}» aspetta la tua decisione', 'en' => 'A change request in “{project}” is waiting for your decision', 'es' => 'Una solicitud de cambio en «{project}» espera tu decisión'],
        'notificationTitleIn.project.richiesta.decisa/by-project' => ['it' => '{by} ha deciso una richiesta di modifica in «{project}»', 'en' => '{by} decided a change request in “{project}”', 'es' => '{by} ha decidido una solicitud de cambio en «{project}»'],
        'notificationTitleIn.project.richiesta.decisa/by' => ['it' => '{by} ha deciso una richiesta di modifica', 'en' => '{by} decided a change request', 'es' => '{by} ha decidido una solicitud de cambio'],
        'notificationTitleIn.project.richiesta.decisa/project' => ['it' => 'Una richiesta di modifica in «{project}» è stata decisa', 'en' => 'A change request in “{project}” was decided', 'es' => 'Se ha decidido una solicitud de cambio en «{project}»'],
        'notificationTitleIn.project.richiesta.decisa.autorizzata/by-project' => ['it' => '{by} ha autorizzato una richiesta di modifica in «{project}»', 'en' => '{by} authorised a change request in “{project}”', 'es' => '{by} ha autorizado una solicitud de cambio en «{project}»'],
        'notificationTitleIn.project.richiesta.decisa.autorizzata/by' => ['it' => '{by} ha autorizzato una richiesta di modifica', 'en' => '{by} authorised a change request', 'es' => '{by} ha autorizado una solicitud de cambio'],
        'notificationTitleIn.project.richiesta.decisa.autorizzata/project' => ['it' => 'Una richiesta di modifica in «{project}» è stata autorizzata', 'en' => 'A change request in “{project}” was authorised', 'es' => 'Se ha autorizado una solicitud de cambio en «{project}»'],
        'notificationTitleIn.project.richiesta.decisa.autorizzata_con_modifiche/by-project' => ['it' => '{by} ha autorizzato con modifiche una richiesta di modifica in «{project}»', 'en' => '{by} authorised a change request in “{project}” with changes', 'es' => '{by} ha autorizado con cambios una solicitud de cambio en «{project}»'],
        'notificationTitleIn.project.richiesta.decisa.autorizzata_con_modifiche/by' => ['it' => '{by} ha autorizzato con modifiche una richiesta di modifica', 'en' => '{by} authorised a change request with changes', 'es' => '{by} ha autorizado con cambios una solicitud de cambio'],
        'notificationTitleIn.project.richiesta.decisa.autorizzata_con_modifiche/project' => ['it' => 'Una richiesta di modifica in «{project}» è stata autorizzata con modifiche', 'en' => 'A change request in “{project}” was authorised with changes', 'es' => 'Se ha autorizado con cambios una solicitud de cambio en «{project}»'],
        'notificationTitleIn.project.richiesta.decisa.differita/by-project' => ['it' => '{by} ha differito una richiesta di modifica in «{project}»', 'en' => '{by} deferred a change request in “{project}”', 'es' => '{by} ha aplazado una solicitud de cambio en «{project}»'],
        'notificationTitleIn.project.richiesta.decisa.differita/by' => ['it' => '{by} ha differito una richiesta di modifica', 'en' => '{by} deferred a change request', 'es' => '{by} ha aplazado una solicitud de cambio'],
        'notificationTitleIn.project.richiesta.decisa.differita/project' => ['it' => 'Una richiesta di modifica in «{project}» è stata differita', 'en' => 'A change request in “{project}” was deferred', 'es' => 'Se ha aplazado una solicitud de cambio en «{project}»'],
        'notificationTitleIn.project.richiesta.decisa.rifiutata/by-project' => ['it' => '{by} ha rifiutato una richiesta di modifica in «{project}»', 'en' => '{by} rejected a change request in “{project}”', 'es' => '{by} ha rechazado una solicitud de cambio en «{project}»'],
        'notificationTitleIn.project.richiesta.decisa.rifiutata/by' => ['it' => '{by} ha rifiutato una richiesta di modifica', 'en' => '{by} rejected a change request', 'es' => '{by} ha rechazado una solicitud de cambio'],
        'notificationTitleIn.project.richiesta.decisa.rifiutata/project' => ['it' => 'Una richiesta di modifica in «{project}» è stata rifiutata', 'en' => 'A change request in “{project}” was rejected', 'es' => 'Se ha rechazado una solicitud de cambio en «{project}»'],
        'notificationTitleIn.project.decisione.registrata_a_nome/who-what-project' => ['it' => '{who} ha registrato a tuo nome una decisione su «{what}» in «{project}»', 'en' => '{who} recorded a decision on “{what}” in “{project}” on your behalf', 'es' => '{who} ha registrado en tu nombre una decisión sobre «{what}» en «{project}»'],
        'notificationTitleIn.project.decisione.registrata_a_nome/who-what' => ['it' => '{who} ha registrato a tuo nome una decisione su «{what}»', 'en' => '{who} recorded a decision on “{what}” on your behalf', 'es' => '{who} ha registrado en tu nombre una decisión sobre «{what}»'],
        'notificationTitleIn.project.decisione.registrata_a_nome/who-project' => ['it' => '{who} ha registrato a tuo nome una decisione in «{project}»', 'en' => '{who} recorded a decision in “{project}” on your behalf', 'es' => '{who} ha registrado en tu nombre una decisión en «{project}»'],
        'notificationTitleIn.project.decisione.registrata_a_nome/who' => ['it' => '{who} ha registrato una decisione a tuo nome', 'en' => '{who} recorded a decision on your behalf', 'es' => '{who} ha registrado una decisión en tu nombre'],
        'notificationTitleIn.project.decisione.registrata_a_nome/what-project' => ['it' => 'Una decisione su «{what}» in «{project}» è stata registrata a tuo nome', 'en' => 'A decision on “{what}” in “{project}” was recorded on your behalf', 'es' => 'Se registró en tu nombre una decisión sobre «{what}» en «{project}»'],
        'notificationTitleIn.project.decisione.registrata_a_nome/what' => ['it' => 'Una decisione su «{what}» è stata registrata a tuo nome', 'en' => 'A decision on “{what}” was recorded on your behalf', 'es' => 'Se registró en tu nombre una decisión sobre «{what}»'],
        'notificationTitleIn.project.decisione.registrata_a_nome/project' => ['it' => 'Una decisione in «{project}» è stata registrata a tuo nome', 'en' => 'A decision in “{project}” was recorded on your behalf', 'es' => 'Se registró en tu nombre una decisión en «{project}»'],
        // Voce #5212 (zr-project #5210): chi perde la nomina legge quale, dove, chi la ha adesso e chi l'ha cambiata.
        'notificationTitleIn.project.nomina.sostituita/role-who-what-project' => ['it' => 'Non sei più {role} di «{project}»: ora è {what}. L’ha cambiato {who}.', 'en' => 'You’re no longer {role} of “{project}”: it’s now {what}. Changed by {who}.', 'es' => 'Ya no eres {role} de «{project}»: ahora es {what}. Lo ha cambiado {who}.'],
        'notificationTitleIn.project.nomina.sostituita/who-what-project' => ['it' => '{who} ha passato una nomina di «{project}» a {what}', 'en' => '{who} handed over an appointment in “{project}” to {what}', 'es' => '{who} ha pasado un nombramiento de «{project}» a {what}'],
        'notificationTitleIn.project.nomina.sostituita/who-what' => ['it' => '{who} ha passato una nomina del progetto a {what}', 'en' => '{who} handed over a project appointment to {what}', 'es' => '{who} ha pasado un nombramiento del proyecto a {what}'],
        'notificationTitleIn.project.nomina.sostituita/who-project' => ['it' => '{who} ha sostituito una nomina di «{project}»', 'en' => '{who} replaced an appointment in “{project}”', 'es' => '{who} ha sustituido un nombramiento de «{project}»'],
        'notificationTitleIn.project.nomina.sostituita/who' => ['it' => '{who} ha sostituito una nomina del progetto', 'en' => '{who} replaced a project appointment', 'es' => '{who} ha sustituido un nombramiento del proyecto'],
        'notificationTitleIn.project.nomina.sostituita/what-project' => ['it' => 'Una nomina di «{project}» è passata a {what}', 'en' => 'An appointment in “{project}” passed to {what}', 'es' => 'Un nombramiento de «{project}» ha pasado a {what}'],
        'notificationTitleIn.project.nomina.sostituita/what' => ['it' => 'Una nomina del progetto è passata a {what}', 'en' => 'A project appointment passed to {what}', 'es' => 'Un nombramiento del proyecto ha pasado a {what}'],
        'notificationTitleIn.project.nomina.sostituita/project' => ['it' => 'Una nomina di «{project}» è stata sostituita', 'en' => 'An appointment in “{project}” was replaced', 'es' => 'Se sustituyó un nombramiento de «{project}»'],
        'notificationTitleIn.project.promemoria/what-project' => ['it' => 'Promemoria su «{what}» in «{project}»', 'en' => 'Reminder for “{what}” in “{project}”', 'es' => 'Recordatorio de «{what}» en «{project}»'],
        'notificationTitleIn.project.promemoria/what' => ['it' => 'Promemoria su «{what}»', 'en' => 'Reminder for “{what}”', 'es' => 'Recordatorio de «{what}»'],
        'notificationTitleIn.project.promemoria/project' => ['it' => 'Promemoria su una voce di «{project}»', 'en' => 'Reminder for an item in “{project}”', 'es' => 'Recordatorio de un elemento de «{project}»'],
        'notificationTitleIn.project.commento.menzione/who-what-project' => ['it' => '{who} ti ha menzionato nella voce «{what}» di «{project}»', 'en' => '{who} mentioned you in the item “{what}” in “{project}”', 'es' => '{who} te ha mencionado en el elemento «{what}» de «{project}»'],
        'notificationTitleIn.project.commento.menzione/who-project' => ['it' => '{who} ti ha menzionato in un commento di «{project}»', 'en' => '{who} mentioned you in a comment in “{project}”', 'es' => '{who} te ha mencionado en un comentario de «{project}»'],
        'notificationTitleIn.project.commento.menzione/what-project' => ['it' => 'Ti hanno menzionato nella voce «{what}» di «{project}»', 'en' => 'You were mentioned in the item “{what}” in “{project}”', 'es' => 'Te han mencionado en el elemento «{what}» de «{project}»'],
        'notificationTitleIn.project.commento.menzione/project' => ['it' => 'Ti hanno menzionato in un commento di «{project}»', 'en' => 'You were mentioned in a comment in “{project}”', 'es' => 'Te han mencionado en un comentario de «{project}»'],
        'notificationAction.project.gate.richiesto' => ['it' => 'Apri il gate per decidere', 'en' => 'Open the gate to decide', 'es' => 'Abre el gate para decidir'],
        'notificationAction.project.gate.deciso' => ['it' => 'Apri il gate per leggere la decisione', 'en' => 'Open the gate to read the decision', 'es' => 'Abre el gate para leer la decisión'],
        'notificationAction.project.richiesta.da_decidere' => ['it' => 'Apri la richiesta per decidere', 'en' => 'Open the request to decide', 'es' => 'Abre la solicitud para decidir'],
        'notificationAction.project.richiesta.decisa' => ['it' => 'Apri la richiesta per leggere la decisione', 'en' => 'Open the request to read the decision', 'es' => 'Abre la solicitud para leer la decisión'],
        'notificationAction.project.decisione.registrata_a_nome' => ['it' => 'Apri la decisione per controllarla', 'en' => 'Open the decision to check it', 'es' => 'Abre la decisión para revisarla'],
        'notificationAction.project.nomina.sostituita' => ['it' => 'Apri il progetto per vedere le nomine', 'en' => 'Open the project to see the appointments', 'es' => 'Abre el proyecto para ver los nombramientos'],
        'notificationAction.project.promemoria' => ['it' => 'Apri la voce del piano', 'en' => 'Open the plan item', 'es' => 'Abre el elemento del plan'],
        'notificationAction.project.commento.menzione' => ['it' => 'Apri il commento per rispondere', 'en' => 'Open the comment to reply', 'es' => 'Abre el comentario para responder'],
    ];
}

/**
 * I titoli per esito del Gate deciso e della richiesta di modifica decisa di Project (v5.32.1): l'esito arriva in `dati.esito`
 * (zr-backoffice-bb, 03/12: tre per il Gate, quattro per la richiesta). Scritti qui, non letti dai file delle lingue.
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoliPerEsitoDiProjectDellaV5321(): array
{
    return [
        'notificationTitleOutcome.project.gate.deciso.approvato' => ['it' => 'Gate del piano approvato', 'en' => 'Plan gate approved', 'es' => 'Gate del plan aprobado'],
        'notificationTitleOutcome.project.gate.deciso.approvato_con_prescrizioni' => ['it' => 'Gate del piano approvato con prescrizioni', 'en' => 'Plan gate approved with prescriptions', 'es' => 'Gate del plan aprobado con prescripciones'],
        'notificationTitleOutcome.project.gate.deciso.respinto' => ['it' => 'Gate del piano respinto', 'en' => 'Plan gate rejected', 'es' => 'Gate del plan rechazado'],
        'notificationTitleOutcome.project.richiesta.decisa.autorizzata' => ['it' => 'Richiesta di modifica autorizzata', 'en' => 'Change request authorised', 'es' => 'Solicitud de cambio autorizada'],
        'notificationTitleOutcome.project.richiesta.decisa.autorizzata_con_modifiche' => ['it' => 'Richiesta di modifica autorizzata con modifiche', 'en' => 'Change request authorised with changes', 'es' => 'Solicitud de cambio autorizada con cambios'],
        'notificationTitleOutcome.project.richiesta.decisa.differita' => ['it' => 'Richiesta di modifica differita', 'en' => 'Change request deferred', 'es' => 'Solicitud de cambio aplazada'],
        'notificationTitleOutcome.project.richiesta.decisa.rifiutata' => ['it' => 'Richiesta di modifica rifiutata', 'en' => 'Change request rejected', 'es' => 'Solicitud de cambio rechazada'],
    ];
}

/**
 * Il titolo della notifica dei codici sbagliati per un invito (voce #4630; zr-backoffice-bb, 01/12, U1 di Project): qualcuno ha
 * superato i 50 tentativi per l'email invitata, e la riceve chi ha mandato l'invito. Non è un evento: il `tipo` arriva senza
 * `com.zeiras.` davanti, coi `dati` vuoti e senza chi. Scritto qui, non letto dai file delle lingue.
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoloDeiCodiciSbagliatiPerUnInvito(): array
{
    return [
        'io.invito.codici_sbagliati' => ['it' => 'Qualcuno sta provando codici sbagliati per un tuo invito', 'en' => 'Someone is trying wrong codes for one of your invitations', 'es' => 'Alguien está probando códigos incorrectos para una de tus invitaciones'],
    ];
}

/**
 * Il titolo della notifica che Project manda a chi viene menzionato in un commento di una voce del piano (voce #4626, R-09 B di
 * zr-backoffice), con le parole di zr-project (01/12): suo, non quello della Board, perché ogni titolo è un testo diverso. Non è
 * un evento: il `tipo` arriva senza `com.zeiras.` davanti. Scritto qui, non letto dai file delle lingue.
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoloDellaNotificaDellaMenzioneNelPiano(): array
{
    return [
        'project.commento.menzione' => ['it' => 'Ti hanno menzionato in un commento del piano', 'en' => 'You were mentioned in a plan comment', 'es' => 'Te han mencionado en un comentario del plan'],
    ];
}

/**
 * Il titolo della notifica che il CRM manda al responsabile del contatto (o ai proprietari del workspace) quando un consumo porta
 * sotto zero il credito di un pacchetto, con le parole di zr-crm (nota 16079 del #95). Non è un evento: il `tipo` arriva senza
 * `com.zeiras.` davanti, e la chiave del titolo è `notificationTitle.crm.acquisto.scoperto`; l'evento che ha lo stesso nome col
 * prefisso, `com.zeiras.crm.acquisto.scoperto`, non genera notifiche. Scritto qui, non letto dai file delle lingue (v2.25.3).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoloDellaNotificaDelCreditoSottoZero(): array
{
    return [
        'crm.acquisto.scoperto' => ['it' => 'Credito sotto zero: cliente da avvisare', 'en' => 'Credit below zero: client to notify', 'es' => 'Crédito bajo cero: cliente por avisar'],
    ];
}

/**
 * I titoli delle due notifiche delle scadenze del CRM (CRM-09), con le parole di zr-crm (Decisioni 16179 e 16181 del #95): il
 * preavviso di una scadenza, al suo responsabile, e il riepilogo del giorno, che prende il posto dei preavvisi quando lo stesso
 * giorno sono più di cinque. Non sono eventi: il `tipo` arriva senza `com.zeiras.` davanti, come quello del credito sotto zero.
 * Scritti qui, non letti dai file delle lingue (v2.25.4).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoliDelleNotificheDelleScadenze(): array
{
    return [
        'crm.scadenza.in_preavviso' => ['it' => 'Una scadenza si avvicina', 'en' => 'A deadline is coming up', 'es' => 'Se acerca un vencimiento'],
        'crm.scadenze.riepilogo_del_giorno' => ['it' => 'Scadenze in preavviso oggi', 'en' => 'Deadlines coming up today', 'es' => 'Vencimientos en aviso hoy'],
    ];
}

/**
 * Il titolo della notifica che il backoffice manda al responsabile del contatto (o ai proprietari del workspace) quando un
 * cliente chiede una modifica dal link di un preventivo (#2391 di zr-backoffice), con le parole di zr-crm (Decisione 16510 del
 * #95). Non è un evento: il `tipo` arriva senza `com.zeiras.` davanti; gli eventi dei preventivi non generano notifiche. Scritto
 * qui, non letto dai file delle lingue (v3.2.2).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoloDellaNotificaDellaRichiestaSulPreventivo(): array
{
    return [
        'crm.preventivo.richiesta' => ['it' => 'Un cliente ha chiesto una modifica al preventivo', 'en' => 'A client asked for changes to the quote', 'es' => 'Un cliente ha pedido un cambio en el presupuesto'],
    ];
}

/**
 * I titoli delle tre notifiche di Bookings: un ospite ha prenotato, spostato o annullato dalla pagina pubblica (spec dei metodi
 * di zr-bookings §3.3, decisione di zr-pm del 24/10). Sono notifiche personali, non eventi del contratto: il `tipo` arriva
 * senza `com.zeiras.` davanti, e lo spostamento è `.spostata` (zr-backoffice-55, #2652, 26/10). Scritti qui, non letti dai
 * file delle lingue (sprint 74 · T1).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoliDelleNotificheDiBookings(): array
{
    return [
        'bookings.prenotazione.creata' => ['it' => 'Nuova prenotazione', 'en' => 'New booking', 'es' => 'Nueva reserva'],
        'bookings.prenotazione.spostata' => ['it' => 'Prenotazione spostata', 'en' => 'Booking moved', 'es' => 'Reserva movida'],
        'bookings.prenotazione.annullata' => ['it' => 'Prenotazione annullata', 'en' => 'Booking cancelled', 'es' => 'Reserva cancelada'],
    ];
}

/**
 * I titoli delle quattro notifiche da cliente di Bookings (contratto 8e80fafb, zr-backoffice #3323): la prenotazione di chi è
 * cliente di un'azienda confermata, spostata, annullata, e il suo promemoria. Le legge chi ha prenotato, nella cornice del
 * cliente, con le sue parole: nessuno è il titolo di un altro tipo, nemmeno dei tre di Bookings dello staff. Non sono eventi del
 * contratto: il `tipo` arriva senza `com.zeiras.` davanti. Scritti qui, non letti dai file delle lingue (sprint 116 · T2.1).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoliDelleNotificheDaClienteDiBookings(): array
{
    return [
        'bookings.cliente.prenotazione.confermata' => ['it' => 'La tua prenotazione è confermata', 'en' => 'Your booking is confirmed', 'es' => 'Tu reserva está confirmada'],
        'bookings.cliente.prenotazione.spostata' => ['it' => 'La tua prenotazione è stata spostata', 'en' => 'Your booking was moved', 'es' => 'Tu reserva ha sido movida'],
        'bookings.cliente.prenotazione.annullata' => ['it' => 'La tua prenotazione è stata annullata', 'en' => 'Your booking was cancelled', 'es' => 'Tu reserva ha sido cancelada'],
        'bookings.cliente.prenotazione.promemoria' => ['it' => 'Promemoria della tua prenotazione', 'en' => 'Booking reminder', 'es' => 'Recordatorio de tu reserva'],
    ];
}

/**
 * Il titolo della notifica che il backoffice manda al proprietario e agli amministratori quando una persona lascia il workspace
 * e restano schede vive senza nessun assegnatario (#2596 di zr-backoffice), con le parole di Project Management. Non è un
 * evento: il `tipo` arriva senza `com.zeiras.` davanti. Scritto qui, non letto dai file delle lingue (v3.5.0).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoloDellaNotificaDelleSchedeSenzaAssegnatario(): array
{
    return [
        'board.schede.senza_assegnatario' => ['it' => 'Restano schede senza assegnatario', 'en' => 'Some cards have no assignee', 'es' => 'Quedan tarjetas sin asignar'],
    ];
}

/**
 * I titoli di quattro notifiche che non sono eventi, col `tipo` senza `com.zeiras.` davanti (zr-backoffice-55, 26/10/2026): il
 * promemoria di una To-do e la scheda che scade domani o oggi, con le parole di Project Management — la scadenza è divisa in
 * due tipi, Decisione di zr-pm del 26/10, e non ha chi —, e l'invito accettato, senza prodotto, che ha chi: chi ha accettato.
 * Scritti qui, non letti dai file delle lingue (v3.6.0).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoliDiPromemoriaScadenzeEInviti(): array
{
    return [
        'board.todo.promemoria' => ['it' => 'Promemoria: hai una cosa da fare', 'en' => 'Reminder: you have something to do', 'es' => 'Recordatorio: tienes algo que hacer'],
        'board.scheda.scade_domani' => ['it' => 'Una scheda scade domani', 'en' => 'A card is due tomorrow', 'es' => 'Una tarjeta vence mañana'],
        'board.scheda.scade_oggi' => ['it' => 'Una scheda scade oggi', 'en' => 'A card is due today', 'es' => 'Una tarjeta vence hoy'],
        'io.invito.accettato' => ['it' => 'Il tuo invito è stato accettato', 'en' => 'Your invitation was accepted', 'es' => 'Tu invitación fue aceptada'],
    ];
}

/**
 * Il titolo della notifica di Project Management quando un Gate è deciso (#2791, zr-auth v0.12.132), con le parole di zr-board:
 * uno per tipo, senza chi e senza l'esito — i titoli per esito vogliono l'esito nella risposta della rotta, e sono un lavoro a
 * parte. Non è un evento: il `tipo` arriva senza `com.zeiras.` davanti. Scritto qui, non letto dai file delle lingue (v4.12.0).
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoloDellaNotificaDelGateDeciso(): array
{
    return [
        'board.gate.deciso' => ['it' => 'Gate deciso', 'en' => 'Gate decided', 'es' => 'Gate decidido'],
    ];
}

/**
 * I titoli dei due avvisi di Finanze che arrivano alla campanella (voce #3569; zr-backoffice-ea e zr-cashflow-47, 09/11), con le
 * parole di Finanze. Non sono eventi: li scrive il compito degli avvisi del backoffice, senza chi, e il `tipo` arriva senza
 * `com.zeiras.` davanti. Scritti qui, non letti dai file delle lingue.
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoliDegliAvvisiDiFinanze(): array
{
    return [
        'flow.avviso.saldo_non_basta' => ['it' => 'Nei prossimi 30 giorni i soldi non bastano', 'en' => "Money won't last the next 30 days", 'es' => 'El dinero no alcanza para los próximos 30 días'],
        'flow.avviso.addebito_non_arrivato' => ['it' => 'Un addebito atteso non è ancora arrivato', 'en' => "An expected charge hasn't arrived yet", 'es' => 'Un cargo esperado todavía no ha llegado'],
    ];
}

/**
 * Il titolo della notifica dei crediti degli assistenti finiti (voce #4325; zr-backoffice #4310, Decisione 28599 di zr-pm-a0, 24/11).
 * Non è un evento: la scrive il backoffice per gli amministratori dell'azienda, senza chi e coi `dati` vuoti, e il `tipo` arriva
 * senza `com.zeiras.` davanti. Scritto qui, non letto dai file delle lingue.
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoloDeiCreditiDegliAssistentiFiniti(): array
{
    return [
        'assistenti.crediti.finiti' => ['it' => "I crediti degli assistenti sono finiti: si fermano finché l'azienda non li ricarica", 'en' => 'Assistant credits have run out: assistants are paused until the company tops up', 'es' => 'Se han agotado los créditos de los asistentes: se detienen hasta que la empresa recargue'],
    ];
}

/**
 * Voce #5907 (zr-backoffice-73 e zr-aiboard, 28/12): i titoli delle due notifiche di AI Board, senza chi, con le parole del
 * modulo: un «lavoro» che aspetta il «sì» di chi lo guarda, e la «proposta» di un agente.
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoliDelleNotificheDiAiBoard(): array
{
    return [
        'aiboard.lavoro.aspetta_si' => ['it' => 'Un lavoro aspetta il tuo sì', 'en' => 'A job is waiting for your go-ahead', 'es' => 'Un trabajo espera tu sí'],
        'aiboard.proposta.nuova' => ['it' => 'Un agente ha fatto una proposta', 'en' => 'An agent has made a proposal', 'es' => 'Un agente ha hecho una propuesta'],
    ];
}

/**
 * I titoli della notifica del Gate deciso per esito (v4.16.0, sprint 114 · T2, #3302), con le parole di zr-board (`gate.esito.*`):
 * la chiave è `notificationTitleOutcome.<tipo>.<esito>`, e senza l'esito, o con uno che non è qui, resta il titolo del tipo.
 * Scritti qui, non letti dai file delle lingue.
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function titoliDelGatePerEsito(): array
{
    return [
        'notificationTitleOutcome.board.gate.deciso.approvato' => ['it' => 'Gate approvato', 'en' => 'Gate approved', 'es' => 'Gate aprobado'],
        'notificationTitleOutcome.board.gate.deciso.con_prescrizioni' => ['it' => 'Gate approvato con prescrizioni', 'en' => 'Gate approved with prescriptions', 'es' => 'Gate aprobado con prescripciones'],
        'notificationTitleOutcome.board.gate.deciso.respinto' => ['it' => 'Gate respinto', 'en' => 'Gate rejected', 'es' => 'Gate rechazado'],
    ];
}

/** @return list<string> le chiavi dei titoli delle notifiche: `notificationTitle.<tipo>`, una per ogni tipo che ha un titolo */
function chiaviDeiTitoliDelleNotifiche(): array
{
    return array_map(fn (string $tipo) => "notificationTitle.$tipo", tipiDiNotificaConUnTitolo());
}

/**
 * Le frasi delle notifiche di Project Management che dicono chi ha fatto che cosa (sprint 29 · T2): per ogni tipo la frase con
 * chi e che cosa (`notificationTitleWhoWhat.<tipo>`, coi posti `{who}` e `{what}`) e quella con solo chi
 * (`notificationTitleWho.<tipo>`, col solo `{who}`). Un tipo `….eliminata` ha solo la seconda: di una cosa eliminata il
 * backoffice non dà il nome. Dallo sprint 31 (T1) anche i 18 tipi del CRM, con le parole di zr-crm: hanno la sola frase con chi
 * — il nome di un contatto è un dato personale, di una nota il contratto non dà il nome —, tranne le due della pipeline
 * e, dallo sprint 32 (T4), le sei di aziende, opportunità e attività create o modificate e, dallo sprint 34 (T3), le tre di un'azienda,
 * un'opportunità o un'attività assegnata: l'assegnazione di un contatto resta con la sola frase con chi.
 * Con T2 anche i cinque del workspace e `com.zeiras.app.modificata`, con le parole di zr-home: ogni tipo che ha un titolo ha la
 * frase con solo chi. Di un membro il contratto non dà il nome; di un modulo dà il codice, e la cornice ne scrive il nome.
 * La tabella è scritta qui, non letta dai file delle lingue.
 *
 * @return array<string, array{chiECosa: array{it: string, en: string, es: string}|null, chi: array{it: string, en: string, es: string}}>
 */
function frasiDelleNotificheConChi(): array
{
    return [
        'com.zeiras.board.cartella.creata' => [
            'chiECosa' => ['it' => '{who} ha creato l\'area «{what}»', 'en' => '{who} created the area “{what}”', 'es' => '{who} ha creado el área «{what}»'],
            'chi' => ['it' => '{who} ha creato un\'area', 'en' => '{who} created an area', 'es' => '{who} ha creado un área'],
        ],
        'com.zeiras.board.cartella.modificata' => [
            'chiECosa' => ['it' => '{who} ha modificato l\'area «{what}»', 'en' => '{who} changed the area “{what}”', 'es' => '{who} ha modificado el área «{what}»'],
            'chi' => ['it' => '{who} ha modificato un\'area', 'en' => '{who} changed an area', 'es' => '{who} ha modificado un área'],
        ],
        'com.zeiras.board.cartella.eliminata' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha eliminato un\'area', 'en' => '{who} deleted an area', 'es' => '{who} ha eliminado un área'],
        ],
        'com.zeiras.board.board.creata' => [
            'chiECosa' => ['it' => '{who} ha creato la board «{what}»', 'en' => '{who} created the board “{what}”', 'es' => '{who} ha creado el tablero «{what}»'],
            'chi' => ['it' => '{who} ha creato una board', 'en' => '{who} created a board', 'es' => '{who} ha creado un tablero'],
        ],
        'com.zeiras.board.board.modificata' => [
            'chiECosa' => ['it' => '{who} ha modificato la board «{what}»', 'en' => '{who} changed the board “{what}”', 'es' => '{who} ha modificado el tablero «{what}»'],
            'chi' => ['it' => '{who} ha modificato una board', 'en' => '{who} changed a board', 'es' => '{who} ha modificado un tablero'],
        ],
        'com.zeiras.board.lista.creata' => [
            'chiECosa' => ['it' => '{who} ha creato la lista «{what}»', 'en' => '{who} created the list “{what}”', 'es' => '{who} ha creado la lista «{what}»'],
            'chi' => ['it' => '{who} ha creato una lista', 'en' => '{who} created a list', 'es' => '{who} ha creado una lista'],
        ],
        'com.zeiras.board.lista.modificata' => [
            'chiECosa' => ['it' => '{who} ha modificato la lista «{what}»', 'en' => '{who} changed the list “{what}”', 'es' => '{who} ha modificado la lista «{what}»'],
            'chi' => ['it' => '{who} ha modificato una lista', 'en' => '{who} changed a list', 'es' => '{who} ha modificado una lista'],
        ],
        'com.zeiras.board.scheda.creata' => [
            'chiECosa' => ['it' => '{who} ha creato la scheda «{what}»', 'en' => '{who} created the card “{what}”', 'es' => '{who} ha creado la tarjeta «{what}»'],
            'chi' => ['it' => '{who} ha creato una scheda', 'en' => '{who} created a card', 'es' => '{who} ha creado una tarjeta'],
        ],
        'com.zeiras.board.scheda.modificata' => [
            'chiECosa' => ['it' => '{who} ha modificato la scheda «{what}»', 'en' => '{who} changed the card “{what}”', 'es' => '{who} ha modificado la tarjeta «{what}»'],
            'chi' => ['it' => '{who} ha modificato una scheda', 'en' => '{who} changed a card', 'es' => '{who} ha modificado una tarjeta'],
        ],
        'com.zeiras.board.scheda.eliminata' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha eliminato una scheda', 'en' => '{who} deleted a card', 'es' => '{who} ha eliminado una tarjeta'],
        ],
        'com.zeiras.board.etichetta.creata' => [
            'chiECosa' => ['it' => '{who} ha creato l\'etichetta «{what}»', 'en' => '{who} created the label “{what}”', 'es' => '{who} ha creado la etiqueta «{what}»'],
            'chi' => ['it' => '{who} ha creato un\'etichetta', 'en' => '{who} created a label', 'es' => '{who} ha creado una etiqueta'],
        ],
        'com.zeiras.board.etichetta.modificata' => [
            'chiECosa' => ['it' => '{who} ha modificato l\'etichetta «{what}»', 'en' => '{who} changed the label “{what}”', 'es' => '{who} ha modificado la etiqueta «{what}»'],
            'chi' => ['it' => '{who} ha modificato un\'etichetta', 'en' => '{who} changed a label', 'es' => '{who} ha modificado una etiqueta'],
        ],
        'com.zeiras.board.etichetta.eliminata' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha eliminato un\'etichetta', 'en' => '{who} deleted a label', 'es' => '{who} ha eliminado una etiqueta'],
        ],
        'com.zeiras.board.vista.creata' => [
            'chiECosa' => ['it' => '{who} ha creato la vista «{what}»', 'en' => '{who} created the view “{what}”', 'es' => '{who} ha creado la vista «{what}»'],
            'chi' => ['it' => '{who} ha creato una vista', 'en' => '{who} created a view', 'es' => '{who} ha creado una vista'],
        ],
        'com.zeiras.board.vista.modificata' => [
            'chiECosa' => ['it' => '{who} ha modificato la vista «{what}»', 'en' => '{who} changed the view “{what}”', 'es' => '{who} ha modificado la vista «{what}»'],
            'chi' => ['it' => '{who} ha modificato una vista', 'en' => '{who} changed a view', 'es' => '{who} ha modificado una vista'],
        ],
        'com.zeiras.board.vista.eliminata' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha eliminato una vista', 'en' => '{who} deleted a view', 'es' => '{who} ha eliminado una vista'],
        ],
        // Sprint 79 · T1.2 (voce 2820): degli sprint zr-board ha dato la sola frase con chi.
        'com.zeiras.board.sprint.creato' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha creato uno sprint', 'en' => '{who} created a sprint', 'es' => '{who} ha creado un sprint'],
        ],
        'com.zeiras.board.sprint.modificato' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha cambiato uno sprint', 'en' => '{who} changed a sprint', 'es' => '{who} ha cambiado un sprint'],
        ],
        'board.scheda.assegnata' => [
            'chiECosa' => ['it' => '{who} ti ha assegnato la scheda «{what}»', 'en' => '{who} assigned you the card “{what}”', 'es' => '{who} te ha asignado la tarjeta «{what}»'],
            'chi' => ['it' => '{who} ti ha assegnato una scheda', 'en' => '{who} assigned you a card', 'es' => '{who} te ha asignado una tarjeta'],
        ],
        'board.commento.menzione' => [
            'chiECosa' => ['it' => '{who} ti ha menzionato in «{what}»', 'en' => '{who} mentioned you in “{what}”', 'es' => '{who} te ha mencionado en «{what}»'],
            'chi' => ['it' => '{who} ti ha menzionato in un commento', 'en' => '{who} mentioned you in a comment', 'es' => '{who} te ha mencionado en un comentario'],
        ],
        // Voce #4626 (zr-project-29, 01/12): la menzione nel piano di Project, con {what} il nome della voce.
        'project.commento.menzione' => [
            'chiECosa' => ['it' => '{who} ti ha menzionato nella voce «{what}»', 'en' => '{who} mentioned you in the item “{what}”', 'es' => '{who} te ha mencionado en el elemento «{what}»'],
            'chi' => ['it' => '{who} ti ha menzionato in un commento del piano', 'en' => '{who} mentioned you in a plan comment', 'es' => '{who} te ha mencionado en un comentario del plan'],
        ],
        // v2.25.3: il credito sotto zero ha la sola frase con chi; del contatto il contratto non dà il nome.
        'crm.acquisto.scoperto' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha registrato un consumo oltre i crediti: cliente da avvisare', 'en' => '{who} recorded usage beyond the credits: client to notify', 'es' => '{who} registró un consumo por encima de los créditos: cliente por avisar'],
        ],
        // v2.25.4: le due delle scadenze le manda il backoffice da solo, e la frase con chi c'è come per ogni tipo; il nome no.
        'crm.scadenza.in_preavviso' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who}: una scadenza si avvicina', 'en' => '{who}: a deadline is coming up', 'es' => '{who}: se acerca un vencimiento'],
        ],
        'crm.scadenze.riepilogo_del_giorno' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who}: scadenze in preavviso oggi', 'en' => '{who}: deadlines coming up today', 'es' => '{who}: vencimientos en aviso hoy'],
        ],
        // v3.2.2: la richiesta sul preventivo la fa un cliente, non un membro, e la frase con chi c'è come per ogni tipo; il nome no.
        'crm.preventivo.richiesta' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who}: un cliente ha chiesto una modifica al preventivo', 'en' => '{who}: a client asked for changes to the quote', 'es' => '{who}: un cliente ha pedido un cambio en el presupuesto'],
        ],
        // v3.6.0: chi ha accettato l'invito è l'autore della notifica (zr-backoffice-55); il nome della cosa non c'è.
        'io.invito.accettato' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha accettato il tuo invito', 'en' => '{who} accepted your invitation', 'es' => '{who} aceptó tu invitación'],
        ],
        // v3.5.0: chi ha lasciato il workspace è l'autore della notifica; il nome di una scheda non c'è, solo il loro numero.
        'board.schede.senza_assegnatario' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha lasciato il workspace: restano schede senza assegnatario', 'en' => '{who} left the workspace: some cards have no assignee', 'es' => '{who} ha dejado el workspace: quedan tarjetas sin asignar'],
        ],
        'com.zeiras.crm.persona.creata' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha creato un contatto', 'en' => '{who} created a contact', 'es' => '{who} ha creado un contacto'],
        ],
        'com.zeiras.crm.persona.modificata' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha modificato un contatto', 'en' => '{who} edited a contact', 'es' => '{who} ha modificado un contacto'],
        ],
        'com.zeiras.crm.organizzazione.creata' => [
            'chiECosa' => ['it' => '{who} ha creato l\'azienda «{what}»', 'en' => '{who} created the company “{what}”', 'es' => '{who} ha creado la empresa «{what}»'],
            'chi' => ['it' => '{who} ha creato un\'azienda', 'en' => '{who} created a company', 'es' => '{who} ha creado una empresa'],
        ],
        'com.zeiras.crm.organizzazione.modificata' => [
            'chiECosa' => ['it' => '{who} ha modificato l\'azienda «{what}»', 'en' => '{who} edited the company “{what}”', 'es' => '{who} ha modificado la empresa «{what}»'],
            'chi' => ['it' => '{who} ha modificato un\'azienda', 'en' => '{who} edited a company', 'es' => '{who} ha modificado una empresa'],
        ],
        'com.zeiras.crm.trattativa.creata' => [
            'chiECosa' => ['it' => '{who} ha creato l\'opportunità «{what}»', 'en' => '{who} created the opportunity “{what}”', 'es' => '{who} ha creado la oportunidad «{what}»'],
            'chi' => ['it' => '{who} ha creato un\'opportunità', 'en' => '{who} created an opportunity', 'es' => '{who} ha creado una oportunidad'],
        ],
        'com.zeiras.crm.trattativa.modificata' => [
            'chiECosa' => ['it' => '{who} ha modificato l\'opportunità «{what}»', 'en' => '{who} edited the opportunity “{what}”', 'es' => '{who} ha modificado la oportunidad «{what}»'],
            'chi' => ['it' => '{who} ha modificato un\'opportunità', 'en' => '{who} edited an opportunity', 'es' => '{who} ha modificado una oportunidad'],
        ],
        'com.zeiras.crm.attivita.creata' => [
            'chiECosa' => ['it' => '{who} ha creato l\'attività «{what}»', 'en' => '{who} created the activity “{what}”', 'es' => '{who} ha creado la actividad «{what}»'],
            'chi' => ['it' => '{who} ha creato un\'attività', 'en' => '{who} created an activity', 'es' => '{who} ha creado una actividad'],
        ],
        'com.zeiras.crm.attivita.modificata' => [
            'chiECosa' => ['it' => '{who} ha modificato l\'attività «{what}»', 'en' => '{who} edited the activity “{what}”', 'es' => '{who} ha modificado la actividad «{what}»'],
            'chi' => ['it' => '{who} ha modificato un\'attività', 'en' => '{who} edited an activity', 'es' => '{who} ha modificado una actividad'],
        ],
        'com.zeiras.crm.attivita.eliminata' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha eliminato un\'attività', 'en' => '{who} deleted an activity', 'es' => '{who} ha eliminado una actividad'],
        ],
        // Sprint 36 · T5: i motivi di perdita, con la sola frase con chi (zr-crm non ne ha data una col nome).
        'com.zeiras.crm.motivo.creato' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha creato un motivo di perdita', 'en' => '{who} created a loss reason', 'es' => '{who} ha creado un motivo de pérdida'],
        ],
        'com.zeiras.crm.motivo.modificato' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha modificato un motivo di perdita', 'en' => '{who} edited a loss reason', 'es' => '{who} ha modificado un motivo de pérdida'],
        ],
        'com.zeiras.crm.nota.creata' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha creato una nota', 'en' => '{who} created a note', 'es' => '{who} ha creado una nota'],
        ],
        'com.zeiras.crm.nota.modificata' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha modificato una nota', 'en' => '{who} edited a note', 'es' => '{who} ha modificado una nota'],
        ],
        'com.zeiras.crm.nota.eliminata' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha eliminato una nota', 'en' => '{who} deleted a note', 'es' => '{who} ha eliminado una nota'],
        ],
        'com.zeiras.crm.pipeline.creata' => [
            'chiECosa' => ['it' => '{who} ha creato la pipeline «{what}»', 'en' => '{who} created the pipeline “{what}”', 'es' => '{who} ha creado la pipeline «{what}»'],
            'chi' => ['it' => '{who} ha creato una pipeline', 'en' => '{who} created a pipeline', 'es' => '{who} ha creado una pipeline'],
        ],
        'com.zeiras.crm.pipeline.modificata' => [
            'chiECosa' => ['it' => '{who} ha modificato la pipeline «{what}»', 'en' => '{who} edited the pipeline “{what}”', 'es' => '{who} ha modificado la pipeline «{what}»'],
            'chi' => ['it' => '{who} ha modificato una pipeline', 'en' => '{who} edited a pipeline', 'es' => '{who} ha modificado una pipeline'],
        ],
        'crm.persona.assegnata' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ti ha assegnato un contatto', 'en' => '{who} assigned you a contact', 'es' => '{who} te ha asignado un contacto'],
        ],
        'crm.organizzazione.assegnata' => [
            'chiECosa' => ['it' => '{who} ti ha assegnato l\'azienda «{what}»', 'en' => '{who} assigned you the company “{what}”', 'es' => '{who} te ha asignado la empresa «{what}»'],
            'chi' => ['it' => '{who} ti ha assegnato un\'azienda', 'en' => '{who} assigned you a company', 'es' => '{who} te ha asignado una empresa'],
        ],
        'crm.trattativa.assegnata' => [
            'chiECosa' => ['it' => '{who} ti ha assegnato l\'opportunità «{what}»', 'en' => '{who} assigned you the opportunity “{what}”', 'es' => '{who} te ha asignado la oportunidad «{what}»'],
            'chi' => ['it' => '{who} ti ha assegnato un\'opportunità', 'en' => '{who} assigned you an opportunity', 'es' => '{who} te ha asignado una oportunidad'],
        ],
        'crm.attivita.assegnata' => [
            'chiECosa' => ['it' => '{who} ti ha assegnato l\'attività «{what}»', 'en' => '{who} assigned you the activity “{what}”', 'es' => '{who} te ha asignado la actividad «{what}»'],
            'chi' => ['it' => '{who} ti ha assegnato un\'attività', 'en' => '{who} assigned you an activity', 'es' => '{who} te ha asignado una actividad'],
        ],
        'com.zeiras.workspace.creato' => [
            'chiECosa' => ['it' => '{who} ha creato il workspace «{what}»', 'en' => '{who} created the workspace “{what}”', 'es' => '{who} ha creado el workspace «{what}»'],
            'chi' => ['it' => '{who} ha creato il workspace', 'en' => '{who} created the workspace', 'es' => '{who} ha creado el workspace'],
        ],
        'com.zeiras.workspace.modificato' => [
            'chiECosa' => ['it' => '{who} ha modificato il workspace «{what}»', 'en' => '{who} changed the workspace “{what}”', 'es' => '{who} ha modificado el workspace «{what}»'],
            'chi' => ['it' => '{who} ha modificato il workspace', 'en' => '{who} changed the workspace', 'es' => '{who} ha modificado el workspace'],
        ],
        'com.zeiras.workspace.membro.creato' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} è ora nel workspace', 'en' => '{who} joined the workspace', 'es' => '{who} ya está en el workspace'],
        ],
        'com.zeiras.workspace.membro.modificato' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha cambiato il ruolo di un membro', 'en' => '{who} changed a member\'s role', 'es' => '{who} ha cambiado el rol de un miembro'],
        ],
        'com.zeiras.workspace.membro.eliminato' => [
            'chiECosa' => null,
            'chi' => ['it' => '{who} ha tolto una persona dal workspace', 'en' => '{who} removed someone from the workspace', 'es' => '{who} ha quitado a una persona del workspace'],
        ],
        'com.zeiras.app.modificata' => [
            'chiECosa' => ['it' => '{who} ha attivato o disattivato il modulo «{what}»', 'en' => '{who} turned the module “{what}” on or off', 'es' => '{who} ha activado o desactivado el módulo «{what}»'],
            'chi' => ['it' => '{who} ha attivato o disattivato un modulo', 'en' => '{who} turned a module on or off', 'es' => '{who} ha activado o desactivado un módulo'],
        ],
    ];
}

/**
 * Le frasi con che cosa e la data, senza chi (`notificationTitleWhatWhen.<tipo>`, coi posti `{what}` e `{date}` o `{what}` e
 * `{when}`): per una notifica che non ha un autore. La cornice la prova quando la notifica ha il nome della cosa e un `quando`
 * che sa scrivere: al posto di `{date}` il giorno, il mese per esteso e l'anno, senza l'ora; al posto di `{when}` il giorno e
 * l'ora. Quella del preavviso di una scadenza del CRM, con le parole di zr-crm (sprint 74 · T1.7, zr-pm), e le tre di Bookings,
 * col nome del servizio prenotato e senza il nome dell'ospite (sprint 74 · T1.1, T1.2; Decisione di zr-pm del 26/10), con le
 * parole della spec dei testi di zr-bookings. La tabella è scritta qui, non letta dai file delle lingue.
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function frasiDelleNotificheSenzaChiConLaData(): array
{
    return [
        'crm.scadenza.in_preavviso' => ['it' => '{what} scade il {date}', 'en' => '{what} is due {date}', 'es' => '{what} vence el {date}'],
        'bookings.prenotazione.creata' => ['it' => 'Nuova prenotazione: {what}, {when}', 'en' => 'New booking: {what}, {when}', 'es' => 'Nueva reserva: {what}, {when}'],
        'bookings.prenotazione.spostata' => ['it' => 'Prenotazione spostata: {what}, a {when}', 'en' => 'Booking moved: {what}, to {when}', 'es' => 'Reserva movida: {what}, al {when}'],
        'bookings.prenotazione.annullata' => ['it' => 'Prenotazione annullata: {what}, {when}', 'en' => 'Booking cancelled: {what}, {when}', 'es' => 'Reserva cancelada: {what}, {when}'],
        // Sprint 116 · T2.1: le quattro da cliente, con le parole di chi ha prenotato.
        'bookings.cliente.prenotazione.confermata' => ['it' => 'La tua prenotazione è confermata: {what}, {when}', 'en' => 'Your booking is confirmed: {what}, {when}', 'es' => 'Tu reserva está confirmada: {what}, {when}'],
        'bookings.cliente.prenotazione.spostata' => ['it' => 'La tua prenotazione è stata spostata: {what}, a {when}', 'en' => 'Your booking was moved: {what}, to {when}', 'es' => 'Tu reserva ha sido movida: {what}, al {when}'],
        'bookings.cliente.prenotazione.annullata' => ['it' => 'La tua prenotazione è stata annullata: {what}, {when}', 'en' => 'Your booking was cancelled: {what}, {when}', 'es' => 'Tu reserva ha sido cancelada: {what}, {when}'],
        'bookings.cliente.prenotazione.promemoria' => ['it' => 'Promemoria: {what}, {when}', 'en' => 'Reminder: {what}, {when}', 'es' => 'Recordatorio: {what}, {when}'],
    ];
}

/**
 * Le frasi con la sola data (`notificationTitleWhen.<tipo>`, col posto `{when}`): per una notifica senza chi e senza il nome
 * della cosa che ha un `quando` che la cornice sa scrivere. Le tre di Bookings quando il backoffice non dà il nome del servizio
 * (sprint 74 · T1.2; Decisione di zr-pm del 26/10). La tabella è scritta qui, non letta dai file delle lingue.
 *
 * @return array<string, array{it: string, en: string, es: string}>
 */
function frasiDelleNotificheConLaSolaData(): array
{
    return [
        'bookings.prenotazione.creata' => ['it' => 'Nuova prenotazione, {when}', 'en' => 'New booking, {when}', 'es' => 'Nueva reserva, {when}'],
        'bookings.prenotazione.spostata' => ['it' => 'Prenotazione spostata a {when}', 'en' => 'Booking moved to {when}', 'es' => 'Reserva movida al {when}'],
        'bookings.prenotazione.annullata' => ['it' => 'Prenotazione annullata, {when}', 'en' => 'Booking cancelled, {when}', 'es' => 'Reserva cancelada, {when}'],
        // Sprint 116 · T2.1: le quattro da cliente.
        'bookings.cliente.prenotazione.confermata' => ['it' => 'La tua prenotazione è confermata, {when}', 'en' => 'Your booking is confirmed, {when}', 'es' => 'Tu reserva está confirmada, {when}'],
        'bookings.cliente.prenotazione.spostata' => ['it' => 'La tua prenotazione è stata spostata a {when}', 'en' => 'Your booking was moved to {when}', 'es' => 'Tu reserva ha sido movida al {when}'],
        'bookings.cliente.prenotazione.annullata' => ['it' => 'La tua prenotazione è stata annullata, {when}', 'en' => 'Your booking was cancelled, {when}', 'es' => 'Tu reserva ha sido cancelada, {when}'],
        'bookings.cliente.prenotazione.promemoria' => ['it' => 'Promemoria: la tua prenotazione, {when}', 'en' => 'Reminder: your booking, {when}', 'es' => 'Recordatorio: tu reserva, {when}'],
    ];
}

/** @return list<string> le chiavi delle frasi coi nomi: `notificationTitleWhatWhen.<tipo>`, `notificationTitleWhen.<tipo>`, `notificationTitleWhoWhat.<tipo>` e `notificationTitleWho.<tipo>` */
function chiaviDelleFrasiConChi(): array
{
    $chiavi = [
        ...array_map(fn (string $tipo): string => "notificationTitleWhatWhen.$tipo", array_keys(frasiDelleNotificheSenzaChiConLaData())),
        ...array_map(fn (string $tipo): string => "notificationTitleWhen.$tipo", array_keys(frasiDelleNotificheConLaSolaData())),
    ];
    foreach (frasiDelleNotificheConChi() as $tipo => $frasi) {
        if ($frasi['chiECosa'] !== null) {
            $chiavi[] = "notificationTitleWhoWhat.$tipo";
        }
        $chiavi[] = "notificationTitleWho.$tipo";
    }

    return $chiavi;
}

/**
 * Cosa non torna nelle frasi con chi di una lingua: una frase di un tipo che non ha un titolo (`notificationTitle.<tipo>`), o
 * una che non ha esattamente i suoi segnaposto, una volta ciascuno: `{what}` e la data, `{date}` (il giorno) o `{when}` (il
 * giorno e l'ora), quella con che cosa e la data, senza chi (dallo sprint 74), il solo `{when}` quella con la sola data (dallo
 * sprint 74), `{who}` e `{what}` quella con chi e che cosa, il solo `{who}` l'altra.
 *
 * @param  array<string, mixed>  $testi
 * @return list<string>
 */
function problemiDelleFrasiConChi(array $testi): array
{
    $problemi = [];
    foreach ($testi as $chiave => $testo) {
        if (preg_match('/^notificationTitle(Who|WhoWhat|When|WhatWhen|Person|PersonWho)\.(.+)$/', (string) $chiave, $parti) !== 1) {
            continue;
        }
        if (! array_key_exists('notificationTitle.'.$parti[2], $testi)) {
            $problemi[] = "«{$chiave}» è di un tipo che non ha un titolo";
        }
        preg_match_all('/\{[^{}]*\}/', is_string($testo) ? $testo : '', $segnaposto);
        $trovati = $segnaposto[0];
        sort($trovati);
        $attesi = match ($parti[1]) {
            'WhatWhen' => in_array('{when}', $trovati, true) ? ['{what}', '{when}'] : ['{date}', '{what}'],
            'When' => ['{when}'],
            'WhoWhat' => ['{what}', '{who}'],
            'Person' => ['{what}'],
            'PersonWho' => ['{what}', '{who}'],
            default => ['{who}'],
        };
        if ($trovati !== $attesi) {
            $problemi[] = "«{$chiave}» ha ".($trovati === [] ? 'nessun segnaposto' : implode(' ', $trovati)).' invece di '.implode(' ', $attesi);
        }
    }

    return $problemi;
}

/**
 * I testi italiani che una decisione ha cambiato prima che lo faccia il design system: la chiave e il testo di zr-core. «Moduli» è
 * il nome unico di Project Management, CRM e gli altri (regola di Luciano dell'11/10/2026; sprint 21 · T1), e il design system
 * dice ancora «Prodotti» nel menu di partenza e nel testo d'aiuto della ricerca. Quando un riallineamento porta il testo nuovo,
 * la riga qui non serve più: il caso «l'italiano si scosta dal design system solo dove…» diventa rosso, e la si toglie.
 * Il segnaposto e l'invito della ricerca non promettono ciò che la ricerca non trova (zr-pm, note 10255 e 10288 del progetto;
 * sprint 22 · T8): dallo sprint 25 (T4) l'invito lo compone la cornice dalle fonti del workspace, dallo sprint 27 (T7) il
 * segnaposto è uno solo e non le nomina, e questi due sono quelli senza fonti.
 * Il design system ha ancora due testi fissi, che dicono progetti, schede e contatti in ogni workspace.
 *
 * @return array<string, string>
 */
function italianoDecisoPrimaDelDesignSystem(): array
{
    return [
        'searchHint' => 'Scrivi almeno 2 caratteri.',
        'searchPlaceholder' => 'Cerca…',
    ];
}

/**
 * L'italiano atteso, in un posto solo: quello del design system, e dove c'è una decisione il testo deciso.
 *
 * @return array<string, string>
 */
function italianoAtteso(): array
{
    return [...array_diff_key(testiItalianiDelDesignSystem(), array_flip(testiDellAppShellCheLaCorniceNonUsa())), ...italianoDecisoPrimaDelDesignSystem()];
}

/**
 * I testi dell'`AppShell` che la cornice non mostra mai, e che quindi non stanno nelle sue lingue (sprint 104, design system
 * ds-1793812748-4f74): l'invito e il «Premi Invio» della ricerca che parte solo a Invio (`searchOn: 'submit'`, riga 164), che la
 * cornice non chiede. Nelle lingue della cornice, che stanno nel JS d'ingresso, costerebbero 85 byte con gzip; li ha la cornice
 * dello staff, con le sue lingue, quando cerca all'invio (voce #2965). Dal lotto 0512 del design system anche «Da attivare» (`off`,
 * richiesta 78): la cornice non segna moduli `off`. «Impostazioni del workspace» la mostra dalla `v5.147.0` (voce #5285). Dal design system 1793914149-8632 anche i tre testi dello spazio cliente di zr-account («Il mio
 * spazio», «Come cliente», «Crea il tuo workspace»): nelle lingue della cornice non ci sono, e senza aziende non ha il selettore;
 * dalla `v4.25.0` (#3417) la cornice dei membri passa `personal` con la prop `spazio`, e i due testi stanno nel pezzo degli avvisi. Dal
 * lotto 0518 (`v4.18.0`) anche quanti risultati ha la ricerca (`searchCount`): non sta nelle lingue della cornice ma coi testi del
 * pezzo della ricerca (`resources/lingue/ricerca/`), che la cornice dà all'`AppShell` solo coi risultati. Dalla `v4.31.0` anche i due
 * del riquadro del piano (`planTitle`, `planText`): la cornice dei membri non lo mostra, perché nei moduli non si parla di prezzo
 * (regola di Luciano del 10/11, zr-pm-97); la cornice dello staff ha i suoi, in `resources/lingue/staff/`.
 * Né `crumbBack`: dalla `v5.148.0` l'`AppShell` non ha più «‹ genitore» (richiesta 550).
 *
 * @return list<string>
 */
function testiDellAppShellCheLaCorniceNonUsa(): array
{
    return ['searchSubmitHint', 'searchPressEnter', 'searchCount', 'off', 'personal', 'personalGroup', 'firstWorkspace', 'planTitle', 'planText', 'crumbBack'];
}

/**
 * Le tre frasi della riga sotto il titolo di una notifica (sprint 34 · T2, voce #1930): quante azioni racconta e in quale board
 * sta la cosa, il solo conto, la sola board. `{n}` è il conto, da due in su; `{board}` il nome della board, che la cornice
 * pulisce e isola. Le parole sono di zr-board. Scritte qui, non lette dai file delle lingue.
 *
 * @return array<string, array{it: string, es: string, en: string}>
 */
function frasiSottoIlTitolo(): array
{
    return [
        'notificationUnder.countBoard' => ['it' => '{n} volte, nella board «{board}»', 'es' => '{n} veces, en el tablero «{board}»', 'en' => '{n} times, on the board “{board}”'],
        'notificationUnder.count' => ['it' => '{n} volte', 'es' => '{n} veces', 'en' => '{n} times'],
        'notificationUnder.board' => ['it' => 'Nella board «{board}»', 'es' => 'En el tablero «{board}»', 'en' => 'On the board “{board}”'],
    ];
}

it('le frasi di Project coi nomi e la riga che dice cosa fare sono quelle della tabella, nelle tre lingue, e ogni variante ha i posti del suo nome, una volta sola (voce #5140, T1.2-T1.5)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $postiSbagliati = [];
    foreach (frasiDiProjectConINomi() as $chiave => $frase) {
        preg_match_all('/\{[^{}]*\}/', $frase[$codice], $trovati);
        $attesi = str_starts_with($chiave, 'notificationAction.') ? [] : array_map(fn (string $nome): string => "{{$nome}}", explode('-', substr($chiave, strrpos($chiave, '/') + 1)));
        if ($trovati[0] !== array_unique($trovati[0]) || array_diff($trovati[0], $attesi) !== [] || array_diff($attesi, $trovati[0]) !== []) {
            $postiSbagliati[] = $chiave;
        }
    }

    expect(array_intersect_key($testi, frasiDiProjectConINomi()))->toBe(array_map(fn (array $frase): string => $frase[$codice], frasiDiProjectConINomi()))
        ->and(frasiDiProjectConINomi())->toHaveCount(83)
        ->and($postiSbagliati)->toBe([]);
})->with(['it', 'en', 'es']);

it('ogni funzione dell\'enum delle nomine di /v1 ha il suo nome in minuscolo, quello della tabella, in ogni lingua (voce #5212, T1.3)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $nelleLingue = array_filter($testi, fn (string $chiave): bool => str_starts_with($chiave, 'notificationRole.'), ARRAY_FILTER_USE_KEY);
    ksort($nelleLingue);
    $attesi = array_map(fn (array $nome): string => $nome[$codice], nomiDelleFunzioniDiProject());
    ksort($attesi);

    expect($nelleLingue)->toBe($attesi)
        ->and(nomiDelleFunzioniDiProject())->toHaveCount(15)
        ->and(array_filter($attesi, fn (string $nome): bool => $nome !== mb_strtolower($nome)))->toBe([]);
})->with(['it', 'en', 'es']);

it('le due frasi col nome di chi è uscito dal workspace sono quelle della tabella, nelle tre lingue (voce 4333, T1.1, T1.2)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];

    expect(array_intersect_key($testi, frasiConLaPersona()))->toBe(array_map(fn (array $frase): string => $frase[$codice], frasiConLaPersona()))
        ->and(problemiDelleFrasiConChi($testi))->toBe([]);
})->with(['it', 'en', 'es']);

/**
 * Cosa non torna nelle tre lingue di partenza: un testo che manca, una chiave che non è della cornice, un testo vuoto, un testo
 * italiano diverso da quello atteso (`italianoAtteso()`), un prodotto che ha per id una chiave dei testi dell'`AppShell` (il suo
 * nome finirebbe anche lì).
 *
 * @param  array<string, array<string, mixed>>  $lingue
 * @param  list<string>|null  $prodotti  gli id dei prodotti; senza, quelli del registro
 * @return list<string>
 */
function problemiDelleLingue(array $lingue, ?array $prodotti = null): array
{
    $prodotti ??= idDeiProdotti();
    $chiavi = [
        // `unreadOne` e `mainContent` erano testi di zr-core; dalla `v4.17.0` sono anche dell'`AppShell` (righe 13 e 30), e vengono da lì.
        ...array_diff(chiaviDiAppShellLabels(), testiDellAppShellCheLaCorniceNonUsa()), 'products', 'dashboard', 'home', 'notificationTitle', 'markingAllRead', 'markRestRead', 'unreadNone',
        ...chiaviDegliAvvisi(), 'skipToContent',
        // Voce 3753 (dalla `v4.35.0`): la voce del menu del profilo che apre l'informativa privacy, e la sua pagina su zeiras.com.
        'privacy', 'privacyUrl',
        // Sprint 25 · T4: i due testi della ricerca dei workspace con le fonti, e il nome da elenco di ogni tipo di risorsa.
        // Dalla `v1.17.0` le fonti le nomina il solo invito: il segnaposto è uno, e la sua chiave resta.
        'searchPlaceholderSources', 'searchHintSources',
        ...chiaviDeiTitoliDelleNotifiche(), ...chiaviDelleFrasiConChi(), ...array_keys(frasiSottoIlTitolo()), ...array_keys(titoliDelGatePerEsito()), ...array_keys(titoliPerEsitoDiProjectDellaV5321()), ...array_keys(frasiConLaPersona()), ...array_keys(frasiDiProjectConINomi()), ...array_keys(nomiDelleFunzioniDiProject()), ...$prodotti, ...tipiDiRisorsa(),
        ...array_map(fn (string $tipo): string => "searchSource.$tipo", tipiDiRisorsa()),
        // Sprint 74 · T2.5 (voce 2549): delle risorse di resources/registro/ricerca.json le lingue della cornice hanno il solo nome da elenco.
        ...array_map(fn (string $tipo): string => "searchSource.$tipo", tipiDellaRicerca()),
        // Sprint 27 · T1: il testo di ogni codice che il registro dà a una chiave di `contesto` (il ruolo di un membro) stava qui;
        // dalla `v3.9.0` (Decisione 18762) sta coi testi del pezzo della ricerca, e qui è un testo che la cornice non ha.
    ];

    $problemi = [];
    foreach (array_intersect($prodotti, chiaviDiAppShellLabels()) as $id) {
        $problemi[] = "«{$id}» è l'id di un prodotto e un testo dell'AppShell";
    }
    // Ogni lingua, anche una aggiunta: dalla `v4.31.0` (voce 3530) la cornice chiede il solo file della lingua, senza l'inglese.
    foreach (array_unique(['it', 'es', 'en', ...array_keys($lingue)]) as $codice) {
        $testi = $lingue[$codice] ?? [];
        // Ogni lingua che non è l'italiano ha i testi della DataTable (revisione della v5.41.0, R2): senza, la tabella sarebbe in
        // italiano e non nel ripiego inglese.
        if ($codice !== 'it') {
            foreach (['DataTable', 'TreeTable'] as $gruppo) {
                $problemi = [...$problemi, ...problemiDellaTabella($codice, $testi[$gruppo] ?? null, $gruppo)];
                unset($testi[$gruppo]);
            }
        }
        foreach (array_diff($chiavi, array_keys($testi)) as $chiave) {
            $problemi[] = "$codice: manca «{$chiave}»";
        }
        foreach (array_diff(array_keys($testi), $chiavi) as $chiave) {
            $problemi[] = "$codice: «{$chiave}» non è un testo della cornice";
        }
        foreach ($testi as $chiave => $testo) {
            if (! is_string($testo) || trim($testo) === '') {
                $problemi[] = "$codice: «{$chiave}» è vuoto";
            }
        }
    }
    $decisi = italianoDecisoPrimaDelDesignSystem();
    foreach (italianoAtteso() as $chiave => $testo) {
        if (array_key_exists($chiave, $lingue['it'] ?? []) && $lingue['it'][$chiave] !== $testo) {
            $problemi[] = array_key_exists($chiave, $decisi)
                ? "it: «{$chiave}» non è il testo deciso prima del design system"
                : "it: «{$chiave}» non è il testo del design system";
        }
    }

    return $problemi;
}

/** @return list<array{testo: string, fraDueTag: bool}> le stringhe del codice e i testi fra due tag JSX, fuori dai commenti */
function testiDelCodice(string $codice): array
{
    preg_match_all(
        '~\'((?:[^\'\\\\\n]|\\\\.)*)\'|"((?:[^"\\\\\n]|\\\\.)*)"|`((?:[^`\\\\]|\\\\.)*)`|>([^<>{}]*\pL[^<>{}]*)</~su',
        senzaCommenti($codice),
        $trovati,
        PREG_SET_ORDER | PREG_UNMATCHED_AS_NULL,
    );

    return array_map(fn (array $trovato) => [
        'testo' => trim((string) preg_replace('/\\\\(.)/s', '$1', $trovato[1] ?? $trovato[2] ?? $trovato[3] ?? $trovato[4] ?? '')),
        'fraDueTag' => isset($trovato[4]),
    ], $trovati);
}

/**
 * I testi dell'interfaccia scritti nel codice: una stringa uguale a un testo delle lingue, o un testo fra due tag JSX.
 *
 * @param  list<string>  $testiDelleLingue
 * @return list<string>
 */
function testiScrittiNelCodice(string $codice, array $testiDelleLingue): array
{
    $scritti = [];
    foreach (testiDelCodice($codice) as ['testo' => $testo, 'fraDueTag' => $fraDueTag]) {
        if ($fraDueTag || in_array($testo, $testiDelleLingue, true)) {
            $scritti[] = $testo;
        }
    }

    return $scritti;
}

/**
 * Le lingue elencate a mano nel codice: una stringa uguale al codice di una lingua, o il file di una lingua importato da solo.
 * L'inglese e l'italiano no: l'inglese è il ripiego di tutte, l'italiano la lingua del JS d'ingresso (dalla `v4.4.0`, Decisione
 * 20618 di zr-pm), e si nominano apposta.
 *
 * @param  list<string>  $codici
 * @return list<string>
 */
function lingueElencateNelCodice(string $codice, array $codici): array
{
    $elencate = [];
    foreach (testiDelCodice($codice) as ['testo' => $testo, 'fraDueTag' => $fraDueTag]) {
        $file = preg_match('~lingue/([\w-]+)\.json$~', $testo, $lingua) === 1 ? $lingua[1] : null;
        if (! $fraDueTag && (in_array($testo, $codici, true) || (! in_array($file, ['en', 'it'], true) && in_array($file, $codici, true)))) {
            $elencate[] = $testo;
        }
    }

    return $elencate;
}

/** @return list<SplFileInfo> il codice TS/TSX di zr-core in resources/js, test esclusi */
function fileDelCodice(): array
{
    return array_values(array_filter(
        File::allFiles(__DIR__.'/../../resources/js'),
        fn (SplFileInfo $file) => in_array($file->getExtension(), ['ts', 'tsx'], true)
            && ! preg_match('/\.test\.tsx?$/', $file->getFilename()),
    ));
}

it('italiano, spagnolo e inglese hanno ogni testo della cornice e il nome di ogni prodotto, e l\'italiano è quello del design system o, dove c\'è una decisione, quello deciso (T5.1, T7.1; sprint 21 · T1)', function () {
    $lingue = lingueDellaCornice();

    expect(array_keys($lingue))->toContain('it', 'es', 'en')
        ->and(problemiDelleLingue($lingue))->toBe([])
        ->and($lingue['it'])->toMatchArray(italianoAtteso())
        ->and(array_intersect_key($lingue['it'], array_flip(idDeiProdotti())))->toBe([
            'pm' => 'Board', 'crm' => 'CRM', 'bookings' => 'Bookings', 'flow' => 'Finanze', 'project' => 'Project', 'aiboard' => 'AI Board', 'business' => 'Amministrazione', 'reports' => 'Report',
            'automations' => 'Automazioni', 'content' => 'Contenuti',
        ])
        ->and(array_intersect_key($lingue['it'], array_flip(tipiDiRisorsa())))->toBe([
            'home.workspace.membro' => 'Membri',
            'pm.board.scheda' => 'Schede', 'pm.board.board' => 'Board', 'pm.board.cartelle' => 'Aree',
            'crm.crm.persona' => 'Contatti', 'crm.crm.organizzazione' => 'Aziende', 'crm.crm.trattativa' => 'Opportunità',
        ]);
});

it('il controllo trova un testo che manca, un testo vuoto, un italiano diverso dal design system e un prodotto con l\'id di un testo dell\'AppShell (T5.1, T7.1)', function () {
    $italiano = testiItalianiDelDesignSystem();
    $lingue = lingueDellaCornice();
    unset($lingue['en']['logout'], $lingue['en']['content'], $lingue['en']['pm.board.cartelle']);
    // Il nome di un tipo che il registro non ha più (le schede, finché la ricerca non le cerca) non è un testo della cornice.
    $lingue['es']['pm.scheda'] = 'Tarjetas';
    $lingue['es']['retry'] = ' ';
    $lingue['it']['soon'] = 'Fra poco';
    $lingue['it']['reports'] = 'Reports';
    $lingue['it']['ciao'] = 'Ciao';
    // Sprint 104: un testo dell'`AppShell` che la cornice non mostra non sta nelle sue lingue.
    $lingue['es']['searchPressEnter'] = 'Pulsa Intro para buscar';

    // Le letture del design system non sono vuote: chiavi, testi con l'apostrofo, menu di partenza coi nomi dei prodotti.
    expect(chiaviDiAppShellLabels())->toContain('soon', 'logout', 'crumbs')
        // `crumbBack` sta ancora nei tipi del design system, deprecata, ma un testo non ce l'ha più (lotto 0633).
        // AI Board (voce #5584) e Amministrazione (id business, voce #6014) il design system non le ha ancora: il loro nome sta solo nelle lingue della cornice, differenza dichiarata.
        ->and(array_keys($italiano))->toEqualCanonicalizing([...array_diff(chiaviDiAppShellLabels(), ['crumbBack']), 'products', 'dashboard', ...array_diff(idDeiProdotti(), ['aiboard', 'business'])])
        ->and($italiano['searchEmptyText'])->toStartWith("Prova con un'altra parola")
        ->and($italiano['dashboard'])->toBe('Dashboard')
        ->and($italiano['automations'])->toBe('Automazioni')
        ->and(problemiDelleLingue($lingue))->toEqualCanonicalizing([
            'en: manca «logout»',
            'en: manca «content»',
            'en: manca «pm.board.cartelle»',
            'es: «retry» è vuoto',
            'es: «pm.scheda» non è un testo della cornice',
            'es: «searchPressEnter» non è un testo della cornice',
            'it: «ciao» non è un testo della cornice',
            'it: «soon» non è il testo del design system',
            'it: «reports» non è il testo del design system',
        ])
        // Un prodotto che si chiamasse `search` darebbe il suo nome anche alla ricerca dell'AppShell.
        ->and(problemiDelleLingue(lingueDellaCornice(), [...idDeiProdotti(), 'search']))
        ->toBe(["«search» è l'id di un prodotto e un testo dell'AppShell"]);
});

it('ogni lingua ha il titolo di ognuno dei 75 tipi di notifica, 40 tipi di evento del contratto (gli altri, che non generano notifiche, non hanno un titolo) più i trentacinque che non sono eventi — i cinque «assegnata», quattro del CRM e uno di Project Management, la menzione in un commento, il credito sotto zero, le due delle scadenze, la richiesta sul preventivo, le schede senza assegnatario, le tre di Bookings, il promemoria di una To-do, le due scadenze di una scheda, l\'invito accettato, il Gate deciso, le quattro da cliente di Bookings, i due avvisi di Finanze, i crediti degli assistenti finiti, la menzione nel piano di Project, i codici sbagliati per un invito e le sette di Project della v5.32.1 —, né uno in più né uno in meno (sprint 12 · T3.3; sprint 21 · T2.1, T5.3; sprint 22 · T5.4; sprint 24 · T3.1; sprint 26 · T6.1; v2.25.3; v2.25.4; v3.2.2; v3.5.0; v3.6.0; sprint 79 · T1.1; v4.12.0; sprint 116 · T2.1)', function (string $codice) {
    $titoli = array_values(array_filter(
        array_keys(lingueDellaCornice()[$codice] ?? []),
        fn (string $chiave) => str_starts_with($chiave, 'notificationTitle.'),
    ));

    expect(array_unique(tipiDiNotificaDelContratto()))->toHaveCount(40)
        ->and(array_unique(tipiDiNotificaConUnTitolo()))->toHaveCount(77)
        ->and($titoli)->toEqualCanonicalizing(chiaviDeiTitoliDelleNotifiche());
})->with(['it', 'es', 'en']);

it('le sette notifiche del CRM hanno il titolo della tabella nella lingua, e un tipo del CRM che il contratto non ha ancora non ha un titolo (sprint 21 · T2.1, T2.2)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $titoli = [];
    foreach (array_keys(titoliDelleNotificheDelCrm()) as $tipo) {
        $titoli[$tipo] = $testi["notificationTitle.$tipo"] ?? null;
    }

    // Tutti e sette insieme: un rosso li mostra tutti, non solo il primo che manca.
    expect($titoli)->toBe(array_map(fn (array $perLingua) => $perLingua[$codice], titoliDelleNotificheDelCrm()))
        // Il tipo vero è `crm.persona.assegnata`, senza `com.zeiras.` davanti (sprint 22 · T5.2): col prefisso resta un tipo che
        // zr-core non conosce, col titolo di ripiego.
        ->and(array_keys($testi))->not->toContain('notificationTitle.com.zeiras.crm.persona.assegnata')
        ->and($testi['notificationTitle'] ?? null)->not->toBeIn(array_values($titoli));
})->with(['it', 'en', 'es']);

it('le cinque notifiche nuove del contratto, viste di una board e aziende del CRM, hanno il titolo della tabella nella lingua, e un\'azienda non è chiamata «organizzazione» (sprint 21 · T5.1)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $titoli = [];
    foreach (array_keys(titoliDelleNotificheDiVisteEAziende()) as $tipo) {
        $titoli[$tipo] = $testi["notificationTitle.$tipo"] ?? null;
    }

    // Tutti e cinque insieme: un rosso li mostra tutti, non solo il primo che manca.
    expect($titoli)->toBe(array_map(fn (array $perLingua) => $perLingua[$codice], titoliDelleNotificheDiVisteEAziende()))
        // Nessuno dei cinque è il titolo di ripiego.
        ->and($testi['notificationTitle'] ?? null)->not->toBeIn(array_values($titoli))
        // La parola è quella del CRM, non quella del contratto: «organizzazione», «organization», «organización».
        ->and(implode(' · ', array_map(fn (?string $titolo) => (string) $titolo, $titoli)))->not->toMatch('/organi[zs]/iu');
})->with(['it', 'en', 'es']);

it('le nove notifiche nuove del CRM, opportunità, attività e ciò che viene assegnato a una persona, hanno il titolo della tabella nella lingua, e un\'opportunità non è chiamata con la parola del contratto (sprint 22 · T5.1)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = [...titoliDelleNotificheDiOpportunitaEAttivita(), ...titoliDelleNotificheDiCioCheVieneAssegnato()];
    $titoli = [];
    foreach (array_keys($tabella) as $tipo) {
        $titoli[$tipo] = $testi["notificationTitle.$tipo"] ?? null;
    }

    // Tutti e nove insieme: un rosso li mostra tutti, non solo il primo che manca.
    expect($tabella)->toHaveCount(9)
        ->and($titoli)->toBe(array_map(fn (array $perLingua) => $perLingua[$codice], $tabella))
        // Nessuno dei nove è il titolo di ripiego.
        ->and($testi['notificationTitle'] ?? null)->not->toBeIn(array_values($titoli))
        // La parola è quella del CRM, non quella del contratto: «trattativa», «deal», «negociación».
        ->and(implode(' · ', array_map(fn (?string $titolo) => (string) $titolo, $titoli)))->not->toMatch('/trattativ|\bdeals?\b|negociaci/iu');
})->with(['it', 'en', 'es']);

it('le due notifiche dei motivi di perdita del CRM hanno il titolo della tabella nella lingua, non quello di ripiego né quello di un\'altra lingua, e sono tipi di evento del contratto (sprint 36 · T5.1)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoliDelleNotificheDeiMotiviDiPerdita();
    $titoli = [];
    foreach (array_keys($tabella) as $tipo) {
        $titoli[$tipo] = $testi["notificationTitle.$tipo"] ?? null;
    }
    $delleAltreLingue = [];
    foreach ($tabella as $perLingua) {
        unset($perLingua[$codice]);
        $delleAltreLingue = [...$delleAltreLingue, ...array_values($perLingua)];
    }

    // Tutti e due insieme: un rosso li mostra tutti, non solo il primo che manca.
    expect($tabella)->toHaveCount(2)
        ->and($titoli)->toBe(array_map(fn (array $perLingua) => $perLingua[$codice], $tabella))
        // Nessuno dei due è il titolo di ripiego, né il testo di un'altra lingua.
        ->and($testi['notificationTitle'] ?? null)->not->toBeIn(array_values($titoli))
        ->and(array_intersect(array_values($titoli), $delleAltreLingue))->toBe([])
        // Sono eventi: il tipo ha `com.zeiras.` davanti, e senza non ha un titolo.
        ->and(array_diff(array_keys($tabella), tipiDiNotificaDelContratto()))->toBe([])
        ->and($testi)->not->toHaveKey('notificationTitle.crm.motivo.creato')
        ->and($testi)->not->toHaveKey('notificationTitle.crm.motivo.modificato');
})->with(['it', 'en', 'es']);

it('i quattro «assegnata» hanno il titolo sotto il tipo com\'è nel backoffice, senza `com.zeiras.` davanti: lo stesso nome col prefisso resta senza titolo, e nessuno dei quattro è un tipo di evento del contratto (sprint 22 · T5.2, T5.4)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoliDelleNotificheDiCioCheVieneAssegnato();
    $titoli = [];
    $colPrefisso = [];
    foreach (array_keys($tabella) as $tipo) {
        $titoli[$tipo] = $testi["notificationTitle.$tipo"] ?? null;
        $colPrefisso[$tipo] = array_key_exists("notificationTitle.com.zeiras.$tipo", $testi);
    }

    expect(array_keys($tabella))->toBe(['crm.persona.assegnata', 'crm.organizzazione.assegnata', 'crm.trattativa.assegnata', 'crm.attivita.assegnata'])
        ->and($titoli)->toBe(array_map(fn (array $perLingua) => $perLingua[$codice], $tabella))
        ->and(array_filter($colPrefisso))->toBe([])
        ->and(array_intersect(array_keys($tabella), tipiDiNotificaDelContratto()))->toBe([]);
})->with(['it', 'en', 'es']);

it('la notifica a chi viene assegnata una scheda ha il titolo della tabella nella lingua, sotto il tipo com\'è nel backoffice, senza `com.zeiras.` davanti: lo stesso nome col prefisso resta senza titolo, non è un tipo di evento del contratto, e il titolo non è quello di ripiego né quello di un altro tipo (sprint 24 · T3.1)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoloDellaNotificaDellaSchedaAssegnata();
    $titolo = $testi['notificationTitle.board.scheda.assegnata'] ?? null;
    $deiTitoli = array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitle'), ARRAY_FILTER_USE_KEY);

    expect(array_keys($tabella))->toBe(['board.scheda.assegnata'])
        ->and($titolo)->toBe($tabella['board.scheda.assegnata'][$codice])
        ->and(array_key_exists('notificationTitle.com.zeiras.board.scheda.assegnata', $testi))->toBe(false)
        // Una parola per ogni `not->toContain`: con due si ferma alla prima che manca, e una sola nel contratto passerebbe.
        ->and(tipiDiNotificaDelContratto())->not->toContain('board.scheda.assegnata')
        ->and(tipiDiNotificaDelContratto())->not->toContain('com.zeiras.board.scheda.assegnata')
        // Un titolo suo: nessun'altra notifica, e nemmeno il ripiego, si chiama così.
        ->and(array_keys($deiTitoli, $titolo, true))->toBe(['notificationTitle.board.scheda.assegnata']);
})->with(['it', 'en', 'es']);

it('la notifica a chi viene menzionato in un commento ha il titolo della tabella nella lingua, sotto il tipo com\'è nel backoffice, senza `com.zeiras.` davanti: lo stesso nome col prefisso, un pezzo del tipo e il tipo con un pezzo in più restano senza titolo, non è un tipo di evento del contratto, e il titolo non è quello di ripiego né quello di un altro tipo (sprint 26 · T6.1)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoloDellaNotificaDellaMenzioneInUnCommento();
    $titolo = $testi['notificationTitle.board.commento.menzione'] ?? null;
    $deiTitoli = array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitle'), ARRAY_FILTER_USE_KEY);

    expect(array_keys($tabella))->toBe(['board.commento.menzione'])
        ->and($titolo)->toBe($tabella['board.commento.menzione'][$codice])
        ->and(array_key_exists('notificationTitle.com.zeiras.board.commento.menzione', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.board.commento', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.board.commento.menzione.poi', $testi))->toBe(false)
        // Una parola per ogni `not->toContain`: con due si ferma alla prima che manca, e una sola nel contratto passerebbe.
        ->and(tipiDiNotificaDelContratto())->not->toContain('board.commento.menzione')
        ->and(tipiDiNotificaDelContratto())->not->toContain('com.zeiras.board.commento.menzione')
        // Un titolo suo: nessun'altra notifica, e nemmeno il ripiego, si chiama così.
        ->and(array_keys($deiTitoli, $titolo, true))->toBe(['notificationTitle.board.commento.menzione']);
})->with(['it', 'en', 'es']);

// v5.32.1 (zr-backoffice-bb e zr-project-29, 03/12): le sette notifiche di Project hanno i titoli loro, senza chi, e il Gate deciso e
// la richiesta decisa anche quelli per esito; nessuna è un tipo di evento del contratto, e col prefisso `com.zeiras.` non hanno titolo.
it('le sette notifiche di Project della v5.32.1 hanno i titoli della tabella nella lingua, senza chi, e il Gate deciso e la richiesta di modifica decisa quelli per esito; ognuno è diverso da ogni altro titolo, col prefisso `com.zeiras.` non c\'è, e nessuna è un tipo di evento del contratto (v5.32.1)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoliDelleNotificheDiProjectDellaV5321();
    $perEsito = titoliPerEsitoDiProjectDellaV5321();
    $deiTitoli = array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitle'), ARRAY_FILTER_USE_KEY);

    expect(array_map(fn (string $tipo) => $testi["notificationTitle.$tipo"] ?? null, array_keys($tabella)))->toBe(array_column($tabella, $codice))
        ->and(array_map(fn (string $chiave) => $testi[$chiave] ?? null, array_keys($perEsito)))->toBe(array_column($perEsito, $codice));
    foreach (array_keys($tabella) as $tipo) {
        $titolo = $testi["notificationTitle.$tipo"] ?? null;
        expect(array_keys($deiTitoli, $titolo, true))->toBe(["notificationTitle.$tipo"])
            ->and(array_key_exists("notificationTitle.com.zeiras.$tipo", $testi))->toBe(false)
            ->and(array_key_exists("notificationTitleWho.$tipo", $testi))->toBe(false)
            ->and(array_key_exists("notificationTitleWhoWhat.$tipo", $testi))->toBe(false)
            ->and(tipiDiNotificaDelContratto())->not->toContain($tipo)
            ->and(tipiDiNotificaDelContratto())->not->toContain("com.zeiras.$tipo");
    }
    foreach ($perEsito as $chiave => $titoli) {
        expect(array_keys($deiTitoli, $titoli[$codice], true))->toBe([$chiave]);
    }
})->with(['it', 'en', 'es']);

// Voce #4630 (zr-backoffice-bb, 01/12): i codici sbagliati per un invito hanno il loro titolo, senza chi e diverso da ogni altro;
// il tipo col prefisso `com.zeiras.` non ha un titolo, e non è un tipo di evento del contratto.
it('i codici sbagliati per un invito hanno il titolo della tabella nella lingua, senza chi e diverso da ogni altro; il tipo col prefisso `com.zeiras.` resta senza titolo, e non è un tipo di evento del contratto (voce #4630 · T1.1)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoloDeiCodiciSbagliatiPerUnInvito();
    $titolo = $testi['notificationTitle.io.invito.codici_sbagliati'] ?? null;
    $deiTitoli = array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitle'), ARRAY_FILTER_USE_KEY);

    expect(array_keys($tabella))->toBe(['io.invito.codici_sbagliati'])
        ->and($titolo)->toBe($tabella['io.invito.codici_sbagliati'][$codice])
        ->and(array_key_exists('notificationTitle.com.zeiras.io.invito.codici_sbagliati', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitleWho.io.invito.codici_sbagliati', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitleWhoWhat.io.invito.codici_sbagliati', $testi))->toBe(false)
        ->and(tipiDiNotificaDelContratto())->not->toContain('io.invito.codici_sbagliati')
        ->and(tipiDiNotificaDelContratto())->not->toContain('com.zeiras.io.invito.codici_sbagliati')
        ->and(array_keys($deiTitoli, $titolo, true))->toBe(['notificationTitle.io.invito.codici_sbagliati']);
})->with(['it', 'en', 'es']);

// Voce #4626 (R-09 B di zr-backoffice, zr-project-29 01/12): la menzione in un commento di una voce del piano di Project ha il
// titolo suo, diverso da quello della Board; il tipo col prefisso `com.zeiras.` non ha un titolo, e non è un tipo del contratto.
it('la notifica a chi viene menzionato in un commento del piano di Project ha il titolo della tabella nella lingua, diverso da quello della Board; il tipo col prefisso `com.zeiras.` e un pezzo del tipo restano senza titolo, e non è un tipo di evento del contratto (voce #4626 · T1.1)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoloDellaNotificaDellaMenzioneNelPiano();
    $titolo = $testi['notificationTitle.project.commento.menzione'] ?? null;
    $deiTitoli = array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitle'), ARRAY_FILTER_USE_KEY);

    expect(array_keys($tabella))->toBe(['project.commento.menzione'])
        ->and($titolo)->toBe($tabella['project.commento.menzione'][$codice])
        ->and($titolo)->not->toBe($testi['notificationTitle.board.commento.menzione'] ?? null)
        ->and(array_key_exists('notificationTitle.com.zeiras.project.commento.menzione', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.project.commento', $testi))->toBe(false)
        ->and(tipiDiNotificaDelContratto())->not->toContain('project.commento.menzione')
        ->and(tipiDiNotificaDelContratto())->not->toContain('com.zeiras.project.commento.menzione')
        // Un titolo suo: nessun'altra notifica, e nemmeno il ripiego, si chiama così.
        ->and(array_keys($deiTitoli, $titolo, true))->toBe(['notificationTitle.project.commento.menzione']);
})->with(['it', 'en', 'es']);

it('la notifica del credito sotto zero ha il titolo della tabella nella lingua, sotto il tipo com\'è nel backoffice, senza `com.zeiras.` davanti: l\'evento con lo stesso nome col prefisso, un pezzo del tipo e il tipo con un pezzo in più restano senza titolo, non è un tipo di evento del contratto, e il titolo non è quello di ripiego né quello di un altro tipo (v2.25.3)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoloDellaNotificaDelCreditoSottoZero();
    $titolo = $testi['notificationTitle.crm.acquisto.scoperto'] ?? null;
    $deiTitoli = array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitle'), ARRAY_FILTER_USE_KEY);

    expect(array_keys($tabella))->toBe(['crm.acquisto.scoperto'])
        ->and($titolo)->toBe($tabella['crm.acquisto.scoperto'][$codice])
        ->and(array_key_exists('notificationTitle.com.zeiras.crm.acquisto.scoperto', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.crm.acquisto', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.crm.acquisto.scoperto.poi', $testi))->toBe(false)
        // Una parola per ogni `not->toContain`: con due si ferma alla prima che manca, e una sola nel contratto passerebbe.
        ->and(tipiDiNotificaDelContratto())->not->toContain('crm.acquisto.scoperto')
        ->and(tipiDiNotificaDelContratto())->not->toContain('com.zeiras.crm.acquisto.scoperto')
        // Un titolo suo: nessun'altra notifica, e nemmeno il ripiego, si chiama così.
        ->and(array_keys($deiTitoli, $titolo, true))->toBe(['notificationTitle.crm.acquisto.scoperto']);
})->with(['it', 'en', 'es']);

it('le due notifiche delle scadenze hanno il titolo della tabella nella lingua, sotto il tipo com\'è nel backoffice, senza `com.zeiras.` davanti: l\'evento col prefisso, il tipo al plurale o al singolare sbagliato e un pezzo del tipo restano senza titolo, non sono tipi di evento del contratto, e ognuna ha un titolo suo (v2.25.4)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoliDelleNotificheDelleScadenze();
    $deiTitoli = array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitle'), ARRAY_FILTER_USE_KEY);

    expect(array_keys($tabella))->toBe(['crm.scadenza.in_preavviso', 'crm.scadenze.riepilogo_del_giorno'])
        ->and($testi['notificationTitle.crm.scadenza.in_preavviso'] ?? null)->toBe($tabella['crm.scadenza.in_preavviso'][$codice])
        ->and($testi['notificationTitle.crm.scadenze.riepilogo_del_giorno'] ?? null)->toBe($tabella['crm.scadenze.riepilogo_del_giorno'][$codice])
        ->and(array_key_exists('notificationTitle.com.zeiras.crm.scadenza.in_preavviso', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.crm.scadenze.in_preavviso', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.crm.scadenza.riepilogo_del_giorno', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.crm.scadenza', $testi))->toBe(false)
        // Una parola per ogni `not->toContain`: con due si ferma alla prima che manca, e una sola nel contratto passerebbe.
        ->and(tipiDiNotificaDelContratto())->not->toContain('crm.scadenza.in_preavviso')
        ->and(tipiDiNotificaDelContratto())->not->toContain('crm.scadenze.riepilogo_del_giorno')
        // Un titolo suo: nessun'altra notifica, e nemmeno il ripiego, si chiama così.
        ->and(array_keys($deiTitoli, $testi['notificationTitle.crm.scadenza.in_preavviso'] ?? null, true))->toBe(['notificationTitle.crm.scadenza.in_preavviso'])
        ->and(array_keys($deiTitoli, $testi['notificationTitle.crm.scadenze.riepilogo_del_giorno'] ?? null, true))->toBe(['notificationTitle.crm.scadenze.riepilogo_del_giorno']);
})->with(['it', 'en', 'es']);

it('la notifica della richiesta sul preventivo ha il titolo della tabella nella lingua, sotto il tipo com\'è nel backoffice, senza `com.zeiras.` davanti: l\'evento col prefisso, la riga della cronologia e un pezzo del tipo restano senza titolo, non è un tipo di evento del contratto, e il titolo non è quello di ripiego né quello di un altro tipo (v3.2.2)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoloDellaNotificaDellaRichiestaSulPreventivo();
    $titolo = $testi['notificationTitle.crm.preventivo.richiesta'] ?? null;
    $deiTitoli = array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitle'), ARRAY_FILTER_USE_KEY);

    expect(array_keys($tabella))->toBe(['crm.preventivo.richiesta'])
        ->and($titolo)->toBe($tabella['crm.preventivo.richiesta'][$codice])
        ->and(array_key_exists('notificationTitle.com.zeiras.crm.preventivo.richiesta', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.preventivo.richiesta', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.crm.preventivo', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.com.zeiras.crm.preventivo.visto', $testi))->toBe(false)
        // Una parola per ogni `not->toContain`: con due si ferma alla prima che manca, e una sola nel contratto passerebbe.
        ->and(tipiDiNotificaDelContratto())->not->toContain('crm.preventivo.richiesta')
        ->and(tipiDiNotificaDelContratto())->not->toContain('com.zeiras.crm.preventivo.richiesta')
        // Un titolo suo: nessun'altra notifica, e nemmeno il ripiego, si chiama così.
        ->and(array_keys($deiTitoli, $titolo, true))->toBe(['notificationTitle.crm.preventivo.richiesta']);
})->with(['it', 'en', 'es']);

// Sprint 74 · T1 (voce #2548). Le tre notifiche di Bookings hanno un titolo per tipo nella lingua, sotto il tipo com'è nel
// backoffice, senza `com.zeiras.` davanti (zr-backoffice-55, #2652, 26/10): è il titolo di chi non ha le frasi, e quello di una
// notifica senza una data che la cornice sa scrivere.
it('le tre notifiche di Bookings hanno il titolo della tabella nella lingua, sotto il tipo com\'è nel backoffice, senza `com.zeiras.` davanti: il tipo col prefisso e la `.cambiata` di prima restano senza titolo, e nessun\'altra notifica si chiama così (sprint 74 · T1.2, T1.8)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $deiTitoli = array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitle'), ARRAY_FILTER_USE_KEY);

    foreach (titoliDelleNotificheDiBookings() as $tipo => $titolo) {
        expect($testi["notificationTitle.$tipo"] ?? null)->toBe($titolo[$codice])
            ->and(array_key_exists("notificationTitle.com.zeiras.$tipo", $testi))->toBe(false)
            ->and(array_keys($deiTitoli, $titolo[$codice], true))->toBe(["notificationTitle.$tipo"])
            ->and(tipiDiNotificaDelContratto())->not->toContain($tipo);
    }
    // Una parola per ogni `not->toHaveKey`: con due si ferma alla prima che manca.
    expect($testi)->not->toHaveKey('notificationTitle.bookings.prenotazione.cambiata')
        ->and($testi)->not->toHaveKey('notificationTitle.com.zeiras.bookings.prenotazione.cambiata')
        ->and($testi)->not->toHaveKey('notificationTitle.bookings.prenotazione');
})->with(['it', 'en', 'es']);

// Sprint 116 · T2.1 (voce #3398). Le quattro notifiche da cliente di Bookings hanno un titolo per tipo nella lingua, sotto il tipo
// com'è nel backoffice, senza `com.zeiras.` davanti; nessun'altra notifica si chiama così, e nemmeno una frase con la data è
// quella di un altro tipo: i tre di Bookings dello staff hanno le loro.
it('le quattro notifiche da cliente di Bookings hanno il titolo della tabella nella lingua, sotto il tipo senza `com.zeiras.` davanti, e nessun titolo né frase con la data è quella di un altro tipo, i tre di Bookings dello staff compresi (sprint 116 · T2.1)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $daCliente = titoliDelleNotificheDaClienteDiBookings();

    expect(array_keys($daCliente))->toBe(['bookings.cliente.prenotazione.confermata', 'bookings.cliente.prenotazione.spostata', 'bookings.cliente.prenotazione.annullata', 'bookings.cliente.prenotazione.promemoria']);
    foreach (['notificationTitle', 'notificationTitleWhatWhen', 'notificationTitleWhen'] as $forma) {
        $dellaForma = array_filter($testi, fn (string $chiave) => str_starts_with($chiave, "$forma."), ARRAY_FILTER_USE_KEY);
        foreach (array_keys($daCliente) as $tipo) {
            $testo = $testi["$forma.$tipo"] ?? null;
            expect([$forma, $tipo, is_string($testo) && trim($testo) !== ''])->toBe([$forma, $tipo, true])
                ->and([$forma, $tipo, array_keys($dellaForma, $testo, true)])->toBe([$forma, $tipo, ["$forma.$tipo"]])
                ->and(array_key_exists("$forma.com.zeiras.$tipo", $testi))->toBe(false);
        }
    }
    foreach ($daCliente as $tipo => $titolo) {
        expect($testi["notificationTitle.$tipo"] ?? null)->toBe($titolo[$codice])
            ->and($titolo[$codice])->not->toBe($testi['notificationTitle'] ?? null)
            ->and(tipiDiNotificaDelContratto())->not->toContain($tipo);
    }
})->with(['it', 'en', 'es']);

// Sprint 79 · T1.1 (voce 2820). Gli sprint di Project Management hanno un titolo per tipo nella lingua, sotto il tipo dell'evento
// col prefisso: senza `com.zeiras.` davanti, o col tipo a metà, resta il ripiego.
it('i due tipi degli sprint hanno il titolo della tabella nella lingua, sotto il tipo dell\'evento con `com.zeiras.` davanti: senza il prefisso o con un pezzo del tipo restano senza titolo, e nessun\'altra notifica si chiama così (sprint 79 · T1.1)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoliDelleNotificheDegliSprint();
    $deiTitoli = array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitle'), ARRAY_FILTER_USE_KEY);

    expect(array_keys($tabella))->toBe(['com.zeiras.board.sprint.creato', 'com.zeiras.board.sprint.modificato'])
        ->and(array_key_exists('notificationTitle.board.sprint.creato', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.board.sprint.modificato', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.com.zeiras.board.sprint', $testi))->toBe(false);
    foreach ($tabella as $tipo => $titoli) {
        expect($testi['notificationTitle.'.$tipo] ?? null)->toBe($titoli[$codice])
            ->and(array_keys($deiTitoli, $titoli[$codice], true))->toBe(['notificationTitle.'.$tipo]);
    }
})->with(['it', 'en', 'es']);

/**
 * La copia dei tipi di evento del contratto e quelli che non arrivano mai alla campanella, con la fonte del backoffice
 * (tests/contratto/x-eventi.json; prima di un tag la confronta col contratto pubblicato scripts/tipi-del-contratto.mjs).
 *
 * @return array{versione: string, tipi: list<string>, non_arrivano: array<string, string>}
 */
function tipiDiEventoDelContratto(): array
{
    return json_decode((string) file_get_contents(__DIR__.'/../contratto/x-eventi.json'), true, flags: JSON_THROW_ON_ERROR);
}

/**
 * I tipi della copia che non hanno né un titolo in ogni lingua né un posto nell'elenco, e quelli che hanno tutti e due.
 *
 * @param  list<string>  $tipi
 * @param  array<string, string>  $nonArrivano
 * @param  array<string, array<string, string>>  $lingue
 * @return array{senza: list<string>, doppi: list<string>}
 */
function tipiDelContrattoFuoriPosto(array $tipi, array $nonArrivano, array $lingue): array
{
    $conIlTitolo = fn (string $tipo) => array_reduce(array_keys($lingue), fn (bool $tutte, string $codice) => $tutte && isset($lingue[$codice]['notificationTitle.'.$tipo]), true);

    return [
        'senza' => array_values(array_filter($tipi, fn (string $tipo) => ! $conIlTitolo($tipo) && ! array_key_exists($tipo, $nonArrivano))),
        'doppi' => array_values(array_filter($tipi, fn (string $tipo) => $conIlTitolo($tipo) && array_key_exists($tipo, $nonArrivano))),
    ];
}

// Sprint 79 · T2 (voce 2820, Decisioni 18907 e 18918 di zr-pm). Il titolo di ripiego non torna di nascosto: ogni tipo di evento del
// contratto ha un titolo nelle tre lingue, o sta nell'elenco dei tipi che non arrivano alla campanella, e mai tutti e due.
it('ogni tipo di evento del contratto ha un titolo in ogni lingua o sta nell\'elenco dei tipi che non arrivano alla campanella, mai tutti e due; la copia ha i 233 tipi della versione 6f38a399 e l\'elenco 193, con crm.campo.creato, le viste dei moduli (crm.vista.*, board.vista_elenco.*), workspace.eliminato, le tre aperture, l\'invito e le tre vetrine di Bookings, la fattura e i mercati del CRM, la cancellazione dei dati di Finanze e i 95 eventi di Project, i due cambi di un lavoro di AI Board (sprint 79 · T2.1, T2.2, T2.3; 18/11/2026)', function () {
    $contratto = tipiDiEventoDelContratto();
    $lingue = array_intersect_key(lingueDellaCornice(), array_flip(['it', 'es', 'en']));
    $conIlTitolo = array_values(array_diff($contratto['tipi'], array_keys($contratto['non_arrivano'])));
    $inOrdine = $contratto['tipi'];
    sort($inOrdine, SORT_STRING);

    expect($contratto['versione'])->toBe('6f38a399')
        ->and($contratto['tipi'])->toHaveCount(233)
        // L'impronta dei tipi della copia (6f38a399), quella che scripts/tipi-del-contratto.mjs dice per il contratto: un tipo scritto male
        // nella copia e nell'elenco insieme non resta verde.
        ->and(hash('sha256', implode("\n", $inOrdine)))->toBe('c5be5c4f6d05196319f9b9c331a3a90ef4cf0286b0ddb260906fa9cd0282882f')
        ->and(array_unique($contratto['tipi']))->toHaveCount(233)
        ->and($contratto['non_arrivano'])->toHaveCount(193)
        ->and(array_diff(array_keys($contratto['non_arrivano']), $contratto['tipi']))->toBe([])
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.crm.campo.creato')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.workspace.eliminato')
        // Apertura::notifica() di zr-backoffice è false: le tre aperture di Bookings non arrivano alla campanella (6a67cc74).
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.bookings.apertura.creata')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.bookings.apertura.modificata')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.bookings.apertura.eliminata')
        // bookings.inviti.crea emette l'invito col solo id e non fa notifiche (zr-backoffice su bd078afd).
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.bookings.invito.creato')
        // crm.fatture.crea emette la fattura per le app: Fattura::notifica() è false (zr-backoffice-ab su 8e80fafb).
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.crm.fattura.creata')
        // Una vista salvata di un elenco non avvisa i colleghi: Board\Vista::notifica() è false (zr-backoffice-8f su c329b2b3, 08/12).
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.crm.vista.creata')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.crm.vista.modificata')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.crm.vista.eliminata')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.board.vista_elenco.creata')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.board.vista_elenco.modificata')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.board.vista_elenco.eliminata')
        // Anche una vista di un progetto: Board\Vista::notifica() è false (zr-backoffice-73 su abb3d620, giro del 12/12).
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.project.vista.creata')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.project.vista.modificata')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.project.vista.eliminata')
        // Un lavoro di AI Board che cambia fase o incaricato: Lavoro::notifica() è false (zr-backoffice 5eee4fa3, #6042 C1.6, 30/12).
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.aiboard.lavoro.fase_cambiata')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.aiboard.lavoro.incaricato_cambiato')
        // I segnali con cui un agente di AI Board si sveglia: notifica false (zr-backoffice 6f38a399, c1, 30/12).
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.aiboard.lavoro.assegnato')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.aiboard.lavoro.passato')
        // Il rimborso del CRM: Rimborso::notifica() è false (zr-backoffice 296ee1bc, 23/12).
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.crm.rimborso.creato')
        // I mercati del CRM: Mercato::notifica() è false (zr-backoffice-73 su 005e057c, 20/12).
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.crm.mercato.creato')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.crm.mercato.modificato')
        // Gli stati del CRM sono per le app: Stato::notifica() è false (zr-backoffice-0a su 9824c544, 04/12).
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.crm.stato.creato')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.crm.stato.modificato')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.crm.stato.eliminato')
        // Gli eventi sui dati di Finanze sono per le app: nel Catalogo delle notifiche di flow ci sono solo i due flow.avviso.* (zr-backoffice-ea su 6b369c95).
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.flow.movimento.creato')
        // La cancellazione dei dati di Finanze è una traccia col solo id del workspace, senza la persona: Cancellazione::EVENTO, e non è nel Catalogo (zr-backoffice su 27d335ea).
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.flow.dati.cancellati')
        // Una vetrina di Bookings non notifica i colleghi: Vetrina::notifica() è false, e non è nel Catalogo (zr-backoffice su d080a3e6).
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.bookings.vetrina.creata')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.bookings.vetrina.modificata')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.bookings.vetrina.eliminata')
        // Gli eventi di Project sono per le app, coi soli id: nessuno arriva alla campanella; la menzione in un commento del piano
        // arriva come project.commento.menzione, che non è un evento (zr-backoffice-bb su 8647609a, 01/12); altri 21 su 09e24757 (03/12), 10 su ba04db38 (03/12) e le 3 viste su abb3d620 (12/12),
        // e le notifiche di Project sono i soli tipi project.* senza com.zeiras. (v5.32.1).
        ->and(array_filter($contratto['tipi'], fn (string $tipo) => str_starts_with($tipo, 'com.zeiras.project.')))->toHaveCount(95)
        ->and(array_diff(array_filter($contratto['tipi'], fn (string $tipo) => str_starts_with($tipo, 'com.zeiras.project.')), array_keys($contratto['non_arrivano'])))->toBe([])
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.project.riga.commento.creato')
        ->and($contratto['tipi'])->not->toContain('project.commento.menzione')
        ->and($contratto['non_arrivano'])->toHaveKey('com.zeiras.project.richiesta.decisa')
        ->and($contratto['tipi'])->not->toContain('project.richiesta.decisa')
        ->and($contratto['non_arrivano'])->not->toHaveKey('com.zeiras.flow.avviso.saldo_non_basta')
        ->and($contratto['non_arrivano'])->not->toHaveKey('com.zeiras.board.sprint.creato')
        ->and($contratto['non_arrivano'])->not->toHaveKey('com.zeiras.board.sprint.modificato')
        ->and(array_filter($contratto['non_arrivano'], fn (string $fonte) => trim($fonte) === ''))->toBe([])
        ->and(tipiDelContrattoFuoriPosto($contratto['tipi'], $contratto['non_arrivano'], $lingue))->toBe(['senza' => [], 'doppi' => []])
        // I tipi del contratto che hanno un titolo sono quelli della tabella dei tipi di evento, né uno in più né uno in meno.
        ->and($conIlTitolo)->toEqualCanonicalizing(array_values(array_unique(tipiDiNotificaDelContratto())));
});

it('il controllo del contratto trova un tipo senza titolo né posto nell\'elenco, un titolo tolto e un tipo dell\'elenco che ha un titolo (sprint 79 · T2.1)', function () {
    $contratto = tipiDiEventoDelContratto();
    $lingue = array_intersect_key(lingueDellaCornice(), array_flip(['it', 'es', 'en']));
    $senzaLoSprint = $lingue;
    unset($senzaLoSprint['es']['notificationTitle.com.zeiras.board.sprint.creato']);

    expect(tipiDelContrattoFuoriPosto([...$contratto['tipi'], 'com.zeiras.board.sprint.chiuso'], $contratto['non_arrivano'], $lingue))->toBe(['senza' => ['com.zeiras.board.sprint.chiuso'], 'doppi' => []])
        ->and(tipiDelContrattoFuoriPosto($contratto['tipi'], $contratto['non_arrivano'], $senzaLoSprint))->toBe(['senza' => ['com.zeiras.board.sprint.creato'], 'doppi' => []])
        ->and(tipiDelContrattoFuoriPosto($contratto['tipi'], [...$contratto['non_arrivano'], 'com.zeiras.board.scheda.creata' => 'prova'], $lingue))->toBe(['senza' => [], 'doppi' => ['com.zeiras.board.scheda.creata']]);
});

it('la notifica delle schede senza assegnatario ha il titolo della tabella nella lingua, sotto il tipo com\'è nel backoffice, senza `com.zeiras.` davanti: il tipo col prefisso, un pezzo del tipo e la scheda al singolare restano senza titolo, non è un tipo di evento del contratto, e il titolo non è quello di ripiego né quello di un altro tipo (sprint 77 · T3.1)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoloDellaNotificaDelleSchedeSenzaAssegnatario();
    $titolo = $testi['notificationTitle.board.schede.senza_assegnatario'] ?? null;
    $deiTitoli = array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitle'), ARRAY_FILTER_USE_KEY);

    expect(array_keys($tabella))->toBe(['board.schede.senza_assegnatario'])
        ->and($titolo)->toBe($tabella['board.schede.senza_assegnatario'][$codice])
        ->and(array_key_exists('notificationTitle.com.zeiras.board.schede.senza_assegnatario', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.board.schede', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.board.scheda.senza_assegnatario', $testi))->toBe(false)
        // Una parola per ogni `not->toContain`: con due si ferma alla prima che manca, e una sola nel contratto passerebbe.
        ->and(tipiDiNotificaDelContratto())->not->toContain('board.schede.senza_assegnatario')
        ->and(tipiDiNotificaDelContratto())->not->toContain('com.zeiras.board.schede.senza_assegnatario')
        // Un titolo suo: nessun'altra notifica, e nemmeno il ripiego, si chiama così.
        ->and(array_keys($deiTitoli, $titolo, true))->toBe(['notificationTitle.board.schede.senza_assegnatario']);
})->with(['it', 'en', 'es']);

// Sprint 74 (zr-backoffice-55, 26/10): il promemoria di una To-do, le due scadenze di una scheda (un tipo per giorno, Decisione
// di zr-pm) e l'invito accettato hanno un titolo per tipo nella lingua, sotto il tipo com'è nel backoffice.
it('il promemoria di una To-do, le due scadenze di una scheda e l\'invito accettato hanno il titolo della tabella nella lingua, sotto il tipo com\'è nel backoffice, senza `com.zeiras.` davanti: il tipo col prefisso e la scadenza non divisa restano senza titolo, non sono tipi di evento del contratto, e nessun\'altra notifica si chiama così (v3.6.0)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $deiTitoli = array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitle'), ARRAY_FILTER_USE_KEY);

    expect(array_keys(titoliDiPromemoriaScadenzeEInviti()))->toBe(['board.todo.promemoria', 'board.scheda.scade_domani', 'board.scheda.scade_oggi', 'io.invito.accettato']);
    foreach (titoliDiPromemoriaScadenzeEInviti() as $tipo => $titolo) {
        expect($testi["notificationTitle.$tipo"] ?? null)->toBe($titolo[$codice])
            ->and(array_key_exists("notificationTitle.com.zeiras.$tipo", $testi))->toBe(false)
            ->and(array_keys($deiTitoli, $titolo[$codice], true))->toBe(["notificationTitle.$tipo"])
            ->and(tipiDiNotificaDelContratto())->not->toContain($tipo);
    }
    // Una parola per ogni `not->toHaveKey`: con due si ferma alla prima che manca.
    expect($testi)->not->toHaveKey('notificationTitle.board.scheda.scade')
        ->and($testi)->not->toHaveKey('notificationTitleWho.board.todo.promemoria')
        ->and($testi)->not->toHaveKey('notificationTitleWho.board.scheda.scade_oggi')
        ->and($testi['notificationTitleWho.io.invito.accettato'] ?? null)->toBe(frasiDelleNotificheConChi()['io.invito.accettato']['chi'][$codice]);
})->with(['it', 'en', 'es']);

// v4.16.0 (sprint 114 · T2.1, #3302): il Gate deciso ha anche un titolo per esito, nella lingua, e ognuno è suo.
it('la notifica del Gate deciso ha, per ognuno dei tre esiti, il titolo della tabella nella lingua, diverso da quello del tipo e dagli altri (sprint 114 · T2.1)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoliDelGatePerEsito();

    expect(array_map(fn (string $chiave) => $testi[$chiave] ?? null, array_keys($tabella)))->toBe(array_column($tabella, $codice))
        ->and(array_unique([...array_column($tabella, $codice), $testi['notificationTitle.board.gate.deciso'] ?? null]))->toHaveCount(4);
})->with(['it', 'en', 'es']);

// v4.12.0 (#2791, zr-board-6b): il Gate deciso ha un titolo solo, senza chi e senza l'esito; il clic apre il Gate, che è una scheda.
it('la notifica del Gate deciso ha il titolo della tabella nella lingua, sotto il tipo com\'è nel backoffice, senza `com.zeiras.` davanti: il tipo col prefisso, un pezzo del tipo e un titolo per esito restano senza titolo, non è un tipo di evento del contratto, non ha la frase con chi, e il titolo non è quello di ripiego né quello di un altro tipo (v4.12.0)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoloDellaNotificaDelGateDeciso();
    $titolo = $testi['notificationTitle.board.gate.deciso'] ?? null;
    $deiTitoli = array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitle'), ARRAY_FILTER_USE_KEY);

    expect(array_keys($tabella))->toBe(['board.gate.deciso'])
        ->and($titolo)->toBe($tabella['board.gate.deciso'][$codice])
        ->and(array_key_exists('notificationTitle.com.zeiras.board.gate.deciso', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.board.gate', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.board.gate.deciso.approvato', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitleWho.board.gate.deciso', $testi))->toBe(false)
        ->and(tipiDiNotificaDelContratto())->not->toContain('board.gate.deciso')
        ->and($titolo)->not->toBe($testi['notificationTitle'] ?? null)
        // Un titolo suo: nessun'altra notifica si chiama così.
        ->and(array_keys($deiTitoli, $titolo, true))->toBe(['notificationTitle.board.gate.deciso']);
})->with(['it', 'en', 'es']);

// Voce #3569 (zr-backoffice-ea e zr-cashflow-47, 09/11): i due avvisi di Finanze che arrivano alla campanella hanno il loro titolo,
// senza chi; il tipo col prefisso o al plurale e gli altri due avvisi di Finanze non hanno un titolo, e non sono tipi di evento.
it('i due avvisi di Finanze hanno il titolo della tabella nella lingua, non scambiati e senza chi: il tipo col prefisso `com.zeiras.` o con `flow.avvisi.`, e gli avvisi che non arrivano alla campanella, restano senza titolo, e nessuno è un tipo di evento del contratto (voce #3569 · T1.1, T1.2)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoliDegliAvvisiDiFinanze();
    $titoli = array_map(fn (string $tipo) => $testi["notificationTitle.$tipo"] ?? null, array_keys($tabella));

    expect($titoli)->toBe(array_column($tabella, $codice))
        ->and(array_unique($titoli))->toHaveCount(2)
        ->and($titoli)->not->toContain($testi['notificationTitle'] ?? null);
    foreach (array_keys($tabella) as $tipo) {
        $fine = substr($tipo, strlen('flow.avviso.'));
        expect(array_key_exists("notificationTitle.com.zeiras.$tipo", $testi))->toBe(false)
            ->and(array_key_exists("notificationTitle.flow.avvisi.$fine", $testi))->toBe(false)
            ->and(array_key_exists("notificationTitleWho.$tipo", $testi))->toBe(false)
            ->and(tipiDiNotificaDelContratto())->not->toContain($tipo);
    }
    expect(array_key_exists('notificationTitle.flow.avviso.spesa_fuori_dal_solito', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitle.flow.avviso.estratto_fermo', $testi))->toBe(false);
})->with(['it', 'en', 'es']);

// Voce #4325 (zr-backoffice #4310, Decisione 28599 di zr-pm-a0): i crediti degli assistenti finiti hanno il loro titolo, senza chi;
// il tipo col prefisso `com.zeiras.` non ha un titolo, e non è un tipo di evento del contratto.
it('i crediti degli assistenti finiti hanno il titolo della tabella nella lingua, senza chi; il tipo col prefisso `com.zeiras.` resta senza titolo, e non è un tipo di evento del contratto (voce #4325 · T1.1)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $tabella = titoloDeiCreditiDegliAssistentiFiniti();

    expect($testi['notificationTitle.assistenti.crediti.finiti'] ?? null)->toBe($tabella['assistenti.crediti.finiti'][$codice])
        ->and($tabella['assistenti.crediti.finiti'][$codice])->not->toBe($testi['notificationTitle'] ?? null)
        ->and(array_key_exists('notificationTitle.com.zeiras.assistenti.crediti.finiti', $testi))->toBe(false)
        ->and(array_key_exists('notificationTitleWho.assistenti.crediti.finiti', $testi))->toBe(false)
        ->and(tipiDiNotificaDelContratto())->not->toContain('assistenti.crediti.finiti')
        ->and(tipiDiNotificaDelContratto())->not->toContain('com.zeiras.assistenti.crediti.finiti');
})->with(['it', 'en', 'es']);

// Voce #5907 · T1.1, T1.2, T1.3: le due notifiche di AI Board hanno il titolo della tabella in ogni lingua, senza chi, e non il
// titolo di ripiego; il tipo col prefisso `com.zeiras.` non ha un titolo.
it('le due notifiche di AI Board hanno il titolo della tabella nella lingua, senza chi e non quello di ripiego; col prefisso `com.zeiras.` nessun titolo (voce #5907 · T1.1-T1.3)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];

    foreach (titoliDelleNotificheDiAiBoard() as $tipo => $titolo) {
        expect($testi["notificationTitle.$tipo"] ?? null)->toBe($titolo[$codice])
            ->and($titolo[$codice])->not->toBe($testi['notificationTitle'] ?? null)
            ->and(array_key_exists("notificationTitle.com.zeiras.$tipo", $testi))->toBe(false)
            ->and(array_key_exists("notificationTitleWho.$tipo", $testi))->toBe(false);
    }
})->with(['it', 'en', 'es']);

it('ogni lingua ha due file con lo stesso nome, i testi e le frasi delle notifiche: le frasi stanno solo nel secondo, il titolo di ripiego resta nel primo, e insieme sono i testi della cornice (sprint 30 · T1.9)', function () {
    $testi = fileDelleLingue('');
    $frasi = fileDelleLingue('notifiche/');

    expect(array_keys($testi))->toContain('it', 'es', 'en')
        ->and(problemiDeiDueFile($testi, $frasi))->toBe([])
        ->and(array_filter($frasi, fn (array $delCodice): bool => $delCodice === []))->toBe([])
        ->and(array_filter($testi, fn (array $delCodice): bool => ! is_string($delCodice['notificationTitle'] ?? null)))->toBe([])
        // Insieme, né un testo di meno né uno di più: è il controllo di sempre, sui due file di ogni lingua.
        ->and(problemiDelleLingue(lingueDellaCornice()))->toBe([]);
});

/**
 * Voce #3511 · AC 10 (Decisione 23057). Dalla `v4.30.0` la cornice chiede il solo file delle frasi della lingua della pagina, e
 * l'inglese non arriva più a coprire una frase che manca: per questo ogni file delle frasi, anche di una lingua aggiunta dopo
 * italiano, spagnolo e inglese, ha ogni chiave di `en.json`, con un testo non vuoto, e nessuna in più.
 *
 * @param  array<string, array<string, mixed>>  $frasi  i file delle frasi, per codice
 * @return list<string>
 */
function problemiDelleFrasiDiOgniLingua(array $frasi): array
{
    $inglesi = array_keys($frasi['en'] ?? []);
    $problemi = $inglesi === [] ? ['en: non ha il file delle frasi'] : [];
    foreach ($frasi as $codice => $delCodice) {
        foreach (array_diff($inglesi, array_keys($delCodice)) as $chiave) {
            $problemi[] = "$codice: manca «{$chiave}»";
        }
        foreach (array_diff(array_keys($delCodice), $inglesi) as $chiave) {
            $problemi[] = "$codice: «{$chiave}» non è una frase dell'inglese";
        }
        foreach ($delCodice as $chiave => $frase) {
            if (! is_string($frase) || trim($frase) === '') {
                $problemi[] = "$codice: «{$chiave}» è vuota";
            }
        }
    }

    return $problemi;
}

it('una lingua aggiunta ai testi della cornice con un testo in meno, uno vuoto o uno in più non passa: la cornice chiede il solo file della lingua (voce 3530 · 4)', function () {
    $lingue = lingueDellaCornice();
    $lingue['fr'] = $lingue['en'];
    unset($lingue['fr']['logout']);
    $lingue['fr']['soon'] = '  ';
    $lingue['fr']['ciao'] = 'Salut';

    expect(problemiDelleLingue(lingueDellaCornice()))->toBe([])
        ->and(problemiDelleLingue($lingue))->toEqualCanonicalizing([
            'fr: manca «logout»',
            'fr: «ciao» non è un testo della cornice',
            'fr: «soon» è vuoto',
        ]);
});

it('ogni file delle frasi ha ogni frase dell\'inglese, non vuota, e nessuna in più: la cornice chiede solo il file della lingua (voce #3511 · 10)', function () {
    $frasi = fileDelleLingue('notifiche/');

    expect(array_keys($frasi))->toContain('it', 'es', 'en')
        ->and(count($frasi['en']))->toBeGreaterThan(100)
        ->and(problemiDelleFrasiDiOgniLingua($frasi))->toBe([]);
});

it('il controllo delle frasi di ogni lingua trova una frase che manca, una vuota, una in più e un inglese che non c\'è, anche in una lingua aggiunta (voce #3511 · 10)', function () {
    $inglesi = ['notificationTitle.com.zeiras.board.scheda.creata' => 'New card', 'notificationUnder.count' => '{n} times'];

    expect(problemiDelleFrasiDiOgniLingua([
        'en' => $inglesi,
        'it' => ['notificationTitle.com.zeiras.board.scheda.creata' => 'Nuova scheda', 'notificationUnder.count' => '{n} volte'],
        'fr' => ['notificationTitle.com.zeiras.board.scheda.creata' => 'Nouvelle carte'],
        'es' => ['notificationTitle.com.zeiras.board.scheda.creata' => 'Nueva tarjeta', 'notificationUnder.count' => '  ', 'notificationTitle.uat' => 'UAT'],
    ]))->toEqualCanonicalizing([
        'fr: manca «notificationUnder.count»',
        'es: «notificationUnder.count» è vuota',
        'es: «notificationTitle.uat» non è una frase dell\'inglese',
    ])
        ->and(problemiDelleFrasiDiOgniLingua(['it' => ['notificationTitle.uat' => 'UAT']]))->toBe(['en: non ha il file delle frasi', 'it: «notificationTitle.uat» non è una frase dell\'inglese']);
});

/**
 * I sette testi dei due avvisi della cornice ridotta — chi non ha accettato i documenti legali e Zeiras che non risponde —:
 * dalla `v3.7.0` stanno in resources/lingue/avvisi, un file per lingua col nome del file dei testi, e la cornice li chiede in un
 * pezzo a richiesta (`resources/js/avvisi.ts`) solo in quei due stati, fuori dal JS d'ingresso (zr-pm, 26/10/2026). Dalla `v4.22.0`
 * (#2909) anche i quattro della fascia di assistenza, e il pezzo si chiede anche in assistenza. Dalla `v4.25.0` (#3417) anche i due
 * di «Il mio spazio» per il selettore della cornice dei membri, e il pezzo si chiede anche con la prop `spazio`.
 *
 * @return list<string>
 */
function chiaviDegliAvvisi(): array
{
    return ['acceptanceTitle', 'acceptanceText', 'acceptanceAction', 'acceptanceOff', 'downTitle', 'downText', 'downOff', 'assistTitle', 'assistText', 'assistReadOnly', 'assistEnd', 'personal', 'personalGroup'];
}

it('i testi dei due avvisi stanno in resources/lingue/avvisi, un file per ogni lingua dei testi con lo stesso nome, coi soli testi degli avvisi, sette e dalla v4.22.0 i quattro della fascia di assistenza, e dalla v4.25.0 i due di «Il mio spazio»; fra i testi della cornice non ci sono più (v3.7.0)', function () {
    $testi = fileDelleLingue('');
    $avvisi = fileDelleLingue('avvisi/');

    expect(array_keys($avvisi))->toEqualCanonicalizing(array_keys($testi))
        ->and(array_map(fn (array $delCodice): array => array_keys($delCodice), $avvisi))->toBe(array_fill_keys(array_keys($avvisi), chiaviDegliAvvisi()))
        ->and(array_filter(array_map(fn (array $delCodice): array => array_values(array_intersect(chiaviDegliAvvisi(), array_keys($delCodice))), $testi)))->toBe([]);
});

it('i testi della sezione «Assistenti» stanno in resources/lingue/assistenti, un file per ogni lingua dei testi con lo stesso nome, ognuno col titolo, «Attiva», «Attiva {name}» e il mestiere di ognuno dei cinque assistenti, nessuno vuoto (voce #4797, R5 della revisione della v5.57.0)', function () {
    $assistenti = fileDelleLingue('assistenti/');
    $chiavi = ['group', 'zed', 'kai', 'ivy', 'dex', 'rio', 'activate', 'activateName'];

    expect(array_keys($assistenti))->toEqualCanonicalizing(array_keys(fileDelleLingue('')))
        ->and(array_map(fn (array $delCodice): array => array_keys($delCodice), $assistenti))->toBe(array_fill_keys(array_keys($assistenti), $chiavi))
        ->and(array_filter(array_map(fn (array $delCodice): array => array_keys(array_filter($delCodice, fn (mixed $testo): bool => ! is_string($testo) || trim($testo) === '')), $assistenti)))->toBe([])
        ->and(array_filter($assistenti, fn (array $delCodice): bool => ! str_contains((string) $delCodice['activateName'], '{name}')))->toBe([]);
});

it('i testi della cornice dello staff stanno in resources/lingue/staff, un file per ogni lingua dei testi con lo stesso nome e le stesse chiavi (revisione dello sprint 93, R5)', function () {
    $staff = fileDelleLingue('staff/');
    $chiavi = array_keys($staff['en'] ?? []);

    expect(array_keys($staff))->toEqualCanonicalizing(array_keys(fileDelleLingue('')))
        ->and($chiavi)->toContain('area', 'logout', 'searchHint', 'searchEmptyText')
        ->and(array_map(fn (array $delCodice): array => array_keys($delCodice), $staff))->toBe(array_fill_keys(array_keys($staff), $chiavi));
});

it('i testi della cornice del cliente stanno in resources/lingue/cliente, un file per ogni lingua dei testi con lo stesso nome e le stesse chiavi, e nessuno nelle lingue della cornice (sprint 110 · T2.5)', function () {
    $cliente = fileDelleLingue('cliente/');
    $chiavi = array_keys($cliente['en'] ?? []);

    expect(array_keys($cliente))->toEqualCanonicalizing(array_keys(fileDelleLingue('')))
        ->and($chiavi)->toContain('personal', 'personalGroup', 'firstWorkspace', 'notificationsEmptyText')
        ->and(array_map(fn (array $delCodice): array => array_keys($delCodice), $cliente))->toBe(array_fill_keys(array_keys($cliente), $chiavi))
        // Nessun testo del cliente nelle lingue della cornice, che stanno nell'ingresso di ogni app; `notificationsEmptyText` è una
        // chiave dell'`AppShell` che il cliente dice a modo suo, come lo staff.
        ->and(array_filter(array_map(fn (array $delCodice): array => array_values(array_intersect(['personal', 'personalGroup', 'firstWorkspace'], array_keys($delCodice))), fileDelleLingue(''))))->toBe([])
        ->and(array_filter(array_map(fn (string $codice): array => array_values(array_intersect(array_values($cliente[$codice]), array_values(array_filter(fileDelleLingue('')[$codice], 'is_string')))), array_combine(array_keys($cliente), array_keys($cliente)))))->toBe([]);
});

it('«Annulla» del Toast di turno sta in resources/lingue/toast, un file per ogni lingua dei testi con lo stesso nome e la sola chiave undo, e non nelle lingue della cornice (voce 3537 · AC 4)', function () {
    $toast = fileDelleLingue('toast/');

    expect(array_keys($toast))->toEqualCanonicalizing(array_keys(fileDelleLingue('')))
        ->and(array_map(fn (array $delCodice): array => array_keys($delCodice), $toast))->toBe(array_fill_keys(array_keys($toast), ['undo']))
        ->and(array_map(fn (array $delCodice): bool => is_string($delCodice['undo']) && trim($delCodice['undo']) !== '', $toast))->each->toBeTrue()
        ->and(['it' => $toast['it']['undo'] ?? null, 'es' => $toast['es']['undo'] ?? null, 'en' => $toast['en']['undo'] ?? null])->toBe(['it' => 'Annulla', 'es' => 'Deshacer', 'en' => 'Undo'])
        // Nelle lingue della cornice, che stanno nell'ingresso di ogni app, non c'è: entra solo nella build di chi mostra un Toast di turno.
        ->and(array_filter(array_map(fn (array $delCodice): bool => array_key_exists('undo', $delCodice), fileDelleLingue(''))))->toBe([]);
});

it('i testi del campo file stanno in resources/lingue/campo-file, un file per ogni lingua dei testi con le stesse chiavi e nessun testo vuoto, e non nelle lingue della cornice (voce #3813 · T5.4)', function () {
    $campo = fileDelleLingue('campo-file/');
    $chiavi = ['choose', 'drop', 'remove', 'removeFile', 'chosen', 'removed', 'wrongType', 'tooBig', 'onlyOne', 'required', 'missing'];

    expect(array_keys($campo))->toEqualCanonicalizing(array_keys(fileDelleLingue('')))
        ->and(array_map(fn (array $delCodice): array => array_keys($delCodice), $campo))->toBe(array_fill_keys(array_keys($campo), $chiavi))
        ->and(array_map(fn (array $delCodice): bool => count(array_filter($delCodice, fn ($testo) => is_string($testo) && trim($testo) !== '')) === count($chiavi), $campo))->each->toBeTrue()
        ->and(['it' => $campo['it']['choose'] ?? null, 'es' => $campo['es']['choose'] ?? null, 'en' => $campo['en']['choose'] ?? null])->toBe(['it' => 'Scegli un file', 'es' => 'Elige un archivo', 'en' => 'Choose a file'])
        // I segnaposto sono gli stessi in ogni lingua: il campo sostituisce {name}, {types} e {size}.
        ->and(array_map(fn (array $delCodice): array => array_map(fn (string $testo): array => (preg_match_all('/\{(\w+)\}/', $testo, $trovati) ? $trovati[1] : []), $delCodice), $campo))->each->toBe(array_map(fn (string $testo): array => (preg_match_all('/\{(\w+)\}/', $testo, $trovati) ? $trovati[1] : []), $campo['en']))
        // Nelle lingue della cornice, che stanno nell'ingresso di ogni app, non ci sono: entrano solo nella build di chi usa il campo.
        ->and(array_filter(array_map(fn (array $delCodice): bool => array_key_exists('choose', $delCodice), fileDelleLingue(''))))->toBe([]);
});

it('i testi del campo della chiave stanno in resources/lingue/campo-chiave, un file per ogni lingua dei testi con le stesse chiavi e nessun testo vuoto, e non nelle lingue della cornice (voce #5559, revisione di PR #395)', function () {
    $campo = fileDelleLingue('campo-chiave/');
    $chiavi = ['copy', 'copied', 'copiedNotice', 'once', 'copyFailed'];

    // Una lingua nuova della cornice senza il suo file mostrerebbe l'inglese proprio sul campo che dà la chiave.
    expect(array_keys($campo))->toEqualCanonicalizing(array_keys(fileDelleLingue('')))
        ->and(array_map(fn (array $delCodice): array => array_keys($delCodice), $campo))->toBe(array_fill_keys(array_keys($campo), $chiavi))
        ->and(array_map(fn (array $delCodice): bool => count(array_filter($delCodice, fn ($testo) => is_string($testo) && trim($testo) !== '')) === count($chiavi), $campo))->each->toBeTrue()
        ->and(['it' => $campo['it']['copy'] ?? null, 'es' => $campo['es']['copy'] ?? null, 'en' => $campo['en']['copy'] ?? null])->toBe(['it' => 'Copia', 'es' => 'Copiar', 'en' => 'Copy'])
        ->and(array_filter(array_map(fn (array $delCodice): bool => array_key_exists('copiedNotice', $delCodice), fileDelleLingue(''))))->toBe([]);
});

it('i testi del rimedio della 259 non ci sono più: dalla v5.12.0 «valore non indicato» lo dice la DealCard del design system, nella lingua dell\'app (#4112, lotto 0534)', function () {
    expect(array_filter(array_map(fn (array $delCodice): bool => array_key_exists('noAmount', $delCodice), [...array_values(fileDelleLingue('')), ...array_values(fileDelleLingue('rimedi/'))])))->toBe([]);
});

it('il testo della riga della DataTable che si apre anche con Spazio sta in resources/lingue/rimedi, un file per ogni lingua dei testi, con quello di partenza del design system accanto (v5.16.0, richiesta 382, Decisione 30366)', function () {
    $rimedi = fileDelleLingue('rimedi/');

    expect(array_keys($rimedi))->toEqualCanonicalizing(array_keys(fileDelleLingue('')))
        ->and(array_map(fn (array $delCodice): array => array_keys($delCodice), $rimedi))->toBe(array_fill_keys(array_keys($rimedi), ['openRow', 'openRowPrima']))
        ->and(['it' => $rimedi['it']['openRow'] ?? null, 'es' => $rimedi['es']['openRow'] ?? null, 'en' => $rimedi['en']['openRow'] ?? null])->toBe(['it' => 'Invio o Spazio per aprire', 'es' => 'Pulsa Intro o Espacio para abrir', 'en' => 'Press Enter or Space to open']);

    $bundle = File::get(__DIR__.'/../../resources/zeiras/bundle.js');
    // Quando il design system porta la 382 il suo testo di partenza cambia: questo caso diventa rosso, e il rimedio si toglie. Dalla
    // v5.41.0 (richiesta 398) nel bundle c'è solo quello italiano: inglese e spagnolo stanno nei file delle lingue, in DataTable.openRow.
    $lingue = fileDelleLingue('');
    foreach ($rimedi as $codice => $delCodice) {
        if ($codice === 'it') {
            expect($bundle)->toContain("openRow: '{$delCodice['openRowPrima']}'");
        } else {
            expect($lingue[$codice]['DataTable']['openRow'] ?? null)->toBe($delCodice['openRowPrima']);
        }
    }
});

it('il controllo dei due file trova una lingua con un file solo, una frase rimasta fra i testi e un testo finito fra le frasi (sprint 30 · T1.9)', function () {
    $testi = [
        'it' => ['dashboard' => 'Dashboard', 'notificationTitle' => 'Novità nel workspace', 'notificationTitleWho.board.scheda.assegnata' => '{who} ti ha assegnato una scheda'],
        'es' => ['dashboard' => 'Dashboard', 'notificationTitle' => 'Novedades en el workspace', 'notificationUnder.count' => '{n} veces'],
        'en' => ['dashboard' => 'Dashboard', 'notificationTitle.com.zeiras.board.scheda.creata' => 'New card'],
    ];
    $frasi = [
        'it' => ['notificationTitle.com.zeiras.board.scheda.creata' => 'Nuova scheda', 'notificationTitle' => 'Novità nel workspace'],
        'en' => ['notificationTitleWhoWhat.com.zeiras.board.scheda.creata' => '{who} created the card “{what}”', 'unreadOne' => 'unread'],
        'fr' => ['notificationTitle.com.zeiras.board.scheda.creata' => 'Nouvelle carte'],
    ];

    expect(problemiDeiDueFile($testi, $frasi))->toEqualCanonicalizing([
        'es: non ha il file delle frasi',
        'fr: non ha il file dei testi',
        'it: «notificationTitleWho.board.scheda.assegnata» è una frase delle notifiche e sta fra i testi',
        'es: «notificationUnder.count» è una frase delle notifiche e sta fra i testi',
        'en: «notificationTitle.com.zeiras.board.scheda.creata» è una frase delle notifiche e sta fra i testi',
        'it: «notificationTitle» non è una frase delle notifiche e sta fra le frasi',
        'en: «unreadOne» non è una frase delle notifiche e sta fra le frasi',
    ]);
});

it('il controllo trova un tipo di notifica in più, uno in meno e il singolare delle non lette che manca (sprint 12 · T3.3)', function () {
    $lingue = lingueDellaCornice();
    // Un tipo che il contratto non ha: in una lingua sola, e anche nell'inglese, che è il ripiego. Un tipo del contratto tolto
    // da una lingua; il singolare tolto da un'altra.
    $lingue['es']['notificationTitle.com.zeiras.crm.contatto.creato'] = 'Nuevo contacto';
    $lingue['en']['notificationTitle.com.zeiras.board.scheda.spostata'] = 'Card moved';
    unset($lingue['it']['notificationTitle.com.zeiras.board.scheda.creata'], $lingue['es']['unreadOne']);

    expect(problemiDelleLingue($lingue))->toEqualCanonicalizing([
        'es: «notificationTitle.com.zeiras.crm.contatto.creato» non è un testo della cornice',
        'en: «notificationTitle.com.zeiras.board.scheda.spostata» non è un testo della cornice',
        'it: manca «notificationTitle.com.zeiras.board.scheda.creata»',
        'es: manca «unreadOne»',
    ]);
});

// Dalla `v4.18.0` il numero sceso lo dice l'`AppShell` (richiesta 56), con la chiave `unreadNone`: il testo glielo dà la cornice.
it('il testo dell\'avviso senza non lette c\'è nelle tre lingue, ed è la chiave `unreadNone` dell\'AppShell (sprint 22 · T2.6; v4.18.0)', function () {
    $lingue = lingueDellaCornice();

    expect([$lingue['it']['unreadNone'] ?? null, $lingue['en']['unreadNone'] ?? null, $lingue['es']['unreadNone'] ?? null])
        ->toBe(['Nessuna notifica non letta', 'No unread notifications', 'Ninguna notificación sin leer'])
        ->and(chiaviDiAppShellLabels())->toContain('unreadNone');
});

/**
 * I nomi di documenti legali e le versioni che un testo dice, nelle tre lingue: un testo dell'accettazione non ne deve dire
 * nessuno, perché la cornice non sa quali documenti mancano. Una parola che ne contiene un'altra non conta («determinato»).
 *
 * @return list<string>
 */
function documentiNominatiIn(string $testo): array
{
    $parole = ['termini', 'terms', 'términos', 'condizioni', 'conditions', 'condiciones', 'privacy', 'privacidad', 'cookie', 'cookies', 'dpa', 'informativa', 'versione', 'version', 'versión'];
    preg_match_all('/(?<![\p{L}\p{N}])(?:'.implode('|', $parole).'|v?\d+(?:\.\d+)+)(?![\p{L}\p{N}])/iu', $testo, $trovati);

    return array_values(array_unique(array_map(mb_strtolower(...), $trovati[0])));
}

it('i quattro testi di chi non ha accettato i documenti legali ci sono nelle tre lingue e sono di zr-core: l\'AppShell non ha una chiave con quei nomi (sprint 24 · T2.4)', function (string $chiave, array $attesi) {
    $lingue = lingueDellaCornice();

    expect([$lingue['it'][$chiave] ?? null, $lingue['en'][$chiave] ?? null, $lingue['es'][$chiave] ?? null])->toBe($attesi)
        ->and(chiaviDiAppShellLabels())->not->toContain($chiave);
})->with([
    'il titolo dell\'avviso' => ['acceptanceTitle', ['Ci sono documenti da accettare', 'There are documents to accept', 'Hay documentos por aceptar']],
    'la frase dell\'avviso' => ['acceptanceText', [
        'Per usare Zeiras devi accettare i documenti legali in vigore. Fino ad allora moduli, notifiche e ricerca restano spenti.',
        'To use Zeiras you need to accept the legal documents in force. Until then modules, notifications and search stay off.',
        'Para usar Zeiras tienes que aceptar los documentos legales vigentes. Hasta entonces los módulos, las notificaciones y la búsqueda quedan desactivados.',
    ]],
    'il pulsante dell\'avviso' => ['acceptanceAction', ['Vai ai documenti', 'Go to the documents', 'Ir a los documentos']],
    'campanella e ricerca spente' => ['acceptanceOff', ['Non disponibile finché non accetti i documenti.', 'Not available until you accept the documents.', 'No disponible hasta que aceptes los documentos.']],
]);

// Sprint 34 · T4 (voce #1932): quando la parte server non ha potuto leggere il backoffice (`Cornice::dopo()` con `non_letti`)
// la cornice esce ridotta con un avviso suo, senza pulsante. I tre testi sono di zr-core, e non parlano di documenti: non è
// lo stato di chi non ha accettato.
it('i tre testi di quando Zeiras non risponde ci sono nelle tre lingue, sono di zr-core e nessuno parla di documenti (sprint 34 · T4.6)', function (string $chiave, array $attesi) {
    $lingue = lingueDellaCornice();
    $nelleTre = [$lingue['it'][$chiave] ?? null, $lingue['en'][$chiave] ?? null, $lingue['es'][$chiave] ?? null];

    expect($nelleTre)->toBe($attesi)
        ->and(chiaviDiAppShellLabels())->not->toContain($chiave)
        ->and(array_filter($attesi, fn (string $testo): bool => preg_match('/document/iu', $testo) === 1))->toBe([]);
})->with([
    'il titolo dell\'avviso' => ['downTitle', ['Zeiras non risponde', 'Zeiras is not responding', 'Zeiras no responde']],
    'la frase dell\'avviso' => ['downText', [
        'Moduli, notifiche e ricerca tornano quando Zeiras risponde. Riprova fra poco.',
        'Modules, notifications and search come back when Zeiras responds. Try again shortly.',
        'Los módulos, las notificaciones y la búsqueda vuelven cuando Zeiras responda. Inténtalo de nuevo en breve.',
    ]],
    'campanella e ricerca spente' => ['downOff', ['Non disponibile finché Zeiras non risponde.', 'Not available until Zeiras responds.', 'No disponible hasta que Zeiras responda.']],
]);

// Sprint 28 · T4 (voce #1828): «Salta al contenuto», il primo elemento della cornice da tastiera. Dalla `v4.18.0` è dell'`AppShell`
// (richiesta 5), che ha la chiave `skipToContent`: il testo, nelle lingue di zr-core, glielo dà la cornice.
it('il testo di «Salta al contenuto» c\'è nelle tre lingue, ed è la chiave `skipToContent` dell\'AppShell (sprint 28 · T4.1; v4.18.0)', function () {
    $lingue = lingueDellaCornice();

    expect([$lingue['it']['skipToContent'] ?? null, $lingue['en']['skipToContent'] ?? null, $lingue['es']['skipToContent'] ?? null])
        ->toBe(['Salta al contenuto', 'Skip to content', 'Saltar al contenido'])
        ->and(chiaviDiAppShellLabels())->toContain('skipToContent')
        ->and(problemiDelleLingue(array_map(fn (array $testi): array => array_diff_key($testi, ['skipToContent' => true]), $lingue)))->not->toBe([]);
});

it('nessuno dei quattro testi di chi non ha accettato nomina un documento o una versione, in nessuna lingua (sprint 24 · T2.4)', function () {
    $nominati = [];
    foreach (lingueDellaCornice() as $codice => $testi) {
        foreach (['acceptanceTitle', 'acceptanceText', 'acceptanceAction', 'acceptanceOff'] as $chiave) {
            foreach (documentiNominatiIn((string) ($testi[$chiave] ?? '')) as $parola) {
                $nominati[] = "$codice: «{$chiave}» dice «{$parola}»";
            }
        }
    }

    expect($nominati)->toBe([]);
});

it('il controllo vede il nome di un documento e una versione, in mezzo a una frase e in maiuscolo, e non una parola che li contiene (sprint 24 · T2.4)', function () {
    expect(documentiNominatiIn('Devi accettare i Termini di servizio e la Privacy.'))->toBe(['termini', 'privacy'])
        ->and(documentiNominatiIn('Accept the Terms (version 3) and the DPA v2.1'))->toBe(['terms', 'version', 'dpa', 'v2.1'])
        ->and(documentiNominatiIn('Acepta los términos, la política de privacidad y las cookies.'))->toBe(['términos', 'privacidad', 'cookies'])
        ->and(documentiNominatiIn('Per usare Zeiras devi accettare i documenti legali in vigore, a tempo determinato.'))->toBe([])
        ->and(documentiNominatiIn('Hay 2 documentos por aceptar'))->toBe([]);
});

it('nessun testo dell\'interfaccia è scritto nel codice TS/TSX di zr-core (T5.4)', function () {
    // Sprint 74 · T2.5 (voce 2549): un id del registro non è un testo, anche quando una lingua ha un testo uguale. Il nome da
    // elenco inglese delle prenotazioni è «bookings», come l'id di Bookings, che il tipo `IdDiProdotto` di registro.ts elenca.
    // Revisione dello sprint 74 (R4): anche i testi della ricerca, che stanno in resources/lingue/ricerca. Revisione dello sprint 93
    // (R1): e quelli della cornice dello staff, in resources/lingue/staff. Sprint 110 · T2.5: e quelli della cornice del cliente.
    // Voce #3537 · AC 4: e «Annulla» del Toast di turno, in resources/lingue/toast. Voce #3813 · T5.4: e i testi del campo file, in
    // resources/lingue/campo-file. Richiesta 382 (v5.16.0): e il testo della riga della DataTable, in resources/lingue/rimedi.
    // Voce #4716 (v5.38.0): e i testi delle pagine d'errore, in resources/lingue/errori. Voce #4797 (v5.57.0, R5 della revisione): e
    // quelli della sezione «Assistenti», in resources/lingue/assistenti.
    $testi = array_values(array_diff(array_unique(array_merge(...array_values(array_map(fn (array $t): array => array_values(testiPiatti($t)), [...lingueDellaCornice(), ...array_values(fileDelleLingue('ricerca/')), ...array_values(fileDelleLingue('staff/')), ...array_values(fileDelleLingue('assistenti/')), ...array_values(fileDelleLingue('chiedi/')), ...array_values(fileDelleLingue('cliente/')), ...array_values(fileDelleLingue('toast/')), ...array_values(fileDelleLingue('campo-file/')), ...array_values(fileDelleLingue('rimedi/')), ...array_values(fileDelleLingue('errori/'))])))), idDeiProdotti()));

    $scritti = [];
    foreach (fileDelCodice() as $file) {
        foreach (testiScrittiNelCodice(File::get($file->getPathname()), $testi) as $testo) {
            $scritti[] = $file->getFilename().": $testo";
        }
    }

    expect($testi)->toContain('Moduli', 'Dashboard', 'Esci', 'calendars', 'prenotazioni', 'Calendari di prenotazione', 'Confermata', 'No-show', 'Esci dal backoffice', 'Log out of the back office', 'Annulla', 'Deshacer', 'Undo', 'Scegli un file', 'Elige un archivo', 'Choose a file', 'Invio o Spazio per aprire', 'Press Enter or Space to open', 'Pagina non trovata', 'Torna alla Dashboard')
        ->not->toContain('bookings')
        ->and(array_map(fn (SplFileInfo $file) => $file->getFilename(), fileDelCodice()))->toContain('lingue.ts', 'registro.ts')
        ->and($scritti)->toBe([]);
});

it('le lingue non sono elencate nel codice: una lingua nuova è solo un file in resources/lingue (T5.3)', function () {
    $codici = array_keys(lingueDellaCornice());

    $elencate = [];
    foreach (fileDelCodice() as $file) {
        foreach (lingueElencateNelCodice(File::get($file->getPathname()), $codici) as $codice) {
            $elencate[] = $file->getFilename().": $codice";
        }
    }

    expect($codici)->toContain('it', 'es', 'en')
        ->and($elencate)->toBe([]);
});

it('il controllo trova i testi e le lingue scritti nel codice, non quelli citati nei commenti (T5.3, T5.4)', function () {
    $codice = <<<'TS'
        // la voce «Prodotti» e 'Esci' in un commento non si vedono
        import italiano from '../lingue/it.json';
        import spagnolo from '../lingue/es.json';
        import inglese from '../lingue/en.json';
        const file = import.meta.glob('../lingue/*.json');
        const gruppo = 'Prodotti';
        /* 'Dashboard' in un commento */
        const voce = `Dashboard`;
        const chiave = 'dashboard';
        const lingue = ['it', 'es'];
        export const Esci = () => <button type="button">Esci</button>;
        export const Saluto = () => <p className="saluto">
            Benvenuto
        </p>;
        TS;

    expect(testiScrittiNelCodice($codice, ['Prodotti', 'Dashboard', 'Esci']))
        ->toBe(['Prodotti', 'Dashboard', 'Esci', 'Benvenuto'])
        ->and(lingueElencateNelCodice($codice, ['it', 'es', 'en']))->toBe(['../lingue/es.json', 'it', 'es']);
});

/**
 * Le parole con cui un testo chiamerebbe «prodotti» o «app» i moduli, per lingua: parole intere, al singolare e al plurale.
 * Una lingua nuova di resources/lingue entra qui con le sue parole: finché non c'è, il controllo non sa che cosa cercarvi, e lo
 * dice (sprint 21 · T1.4).
 *
 * @return array<string, list<string>>
 */
function paroleCheNonSonoModuli(): array
{
    return [
        'it' => ['prodotto', 'prodotti', 'app', 'applicazione', 'applicazioni'],
        'en' => ['product', 'products', 'app', 'apps', 'application', 'applications'],
        'es' => ['producto', 'productos', 'app', 'apps', 'aplicación', 'aplicaciones'],
    ];
}

/**
 * I testi delle lingue che chiamano «prodotti» o «app» i moduli: il nome è uno solo, «Moduli» (sprint 21 · T1.4). In ogni
 * lingua si cercano le parole di tutte: «products» in un testo italiano è lo stesso errore. Il controllo legge parole, non
 * significati: un testo giusto che usa una di queste parole per un'altra cosa (una risorsa di un modulo che si chiama
 * «Prodotti») lo fa rosso, e l'eccezione si decide allora, con la sua chiave. Nell'altro verso, ciò che non è una di queste
 * parole non lo vede: una forma fuori tabella («aplicacions»), un sinonimo («strumenti»), e i testi fissi dei componenti del
 * design system, che non stanno in `resources/lingue`.
 *
 * @param  array<string, array<string, string>>  $lingue
 * @return list<string>
 */
function testiCheNonDiconoModuli(array $lingue): array
{
    $parole = paroleCheNonSonoModuli();
    $tutte = array_map(fn (string $parola): string => preg_quote($parola, '/'), array_unique(array_merge(...array_values($parole))));
    // Parola intera: nessuna lettera subito prima né subito dopo («riprodotto» e «productivity» non lo sono).
    $unaDiQueste = '/(?<!\p{L})(?:'.implode('|', $tutte).')(?!\p{L})/iu';

    $trovati = [];
    foreach ($lingue as $codice => $testi) {
        $testi = testiPiatti($testi);
        if (! array_key_exists($codice, $parole)) {
            $trovati[] = "{$codice}: nessuna parola da cercare per questa lingua";
        }
        foreach ($testi as $chiave => $testo) {
            // Voce #5212: «product owner» è una funzione delle nomine di Project (Scrum), non un modulo: l'eccezione è questa chiave sola.
            if ($chiave !== 'notificationRole.product_owner' && preg_match($unaDiQueste, $testo) === 1) {
                $trovati[] = "{$codice}: {$chiave}";
            }
        }
    }

    return $trovati;
}

it('nelle tre lingue il testo ha la parola «moduli» al posto di quella di prima; l\'aiuto della ricerca, che la aveva, dalla v1.12.0 non la ha più (sprint 21 · T1.1, T1.4; sprint 22 · T8.2)', function (string $chiave, array $attesi) {
    $lingue = lingueDellaCornice();

    expect([$lingue['it'][$chiave], $lingue['en'][$chiave], $lingue['es'][$chiave]])->toBe($attesi);
})->with([
    'T1.1: il nome del menu' => ['products', ['Moduli', 'Modules', 'Módulos']],
    'T1.4: la notifica di un modulo attivato o disattivato' => ['notificationTitle.com.zeiras.app.modificata', [
        'Un modulo è stato attivato o disattivato',
        'A module was turned on or off',
        'Se activó o desactivó un módulo',
    ]],
]);

// Sprint 22 · T8 (voce #1728; zr-pm, note 10255 e 10288 del progetto), riscritto nello sprint 25 · T4 (voce #1639). Il
// segnaposto del campo di ricerca e l'invito sotto il campo li compone la cornice dalle fonti del workspace: le lingue danno i
// due testi senza fonti, i due col posto dell'elenco (`{sources}`) e, per ogni tipo di risorsa del registro, il nome da elenco.
// Sprint 27 · T7 (voce #1810): il segnaposto è uno solo in ogni workspace e in ogni modulo, e non nomina più le fonti: la sua
// chiave resta, senza il posto dell'elenco, che ha il solo invito.

it('nelle tre lingue ci sono i due testi della ricerca senza fonti, il segnaposto unico e l\'invito col posto dell\'elenco (sprint 25 · T4.3; sprint 27 · T7.1, T7.5)', function (string $chiave, array $attesi) {
    $lingue = lingueDellaCornice();

    expect([$lingue['it'][$chiave] ?? null, $lingue['en'][$chiave] ?? null, $lingue['es'][$chiave] ?? null])->toBe($attesi);
})->with([
    'il segnaposto senza fonti' => ['searchPlaceholder', ['Cerca…', 'Search…', 'Busca…']],
    'l\'invito senza fonti' => ['searchHint', ['Scrivi almeno 2 caratteri.', 'Type at least 2 characters.', 'Escribe al menos 2 caracteres.']],
    'il segnaposto unico, di una ricerca che ha delle fonti' => ['searchPlaceholderSources', ['Cerca nel workspace…', 'Search the workspace…', 'Busca en el workspace…']],
    'l\'invito con le fonti' => ['searchHintSources', [
        'Cerca {sources}: scrivi almeno 2 caratteri.',
        'Search {sources}: type at least 2 characters.',
        'Busca {sources}: escribe al menos 2 caracteres.',
    ]],
]);

it('in ogni lingua ogni tipo di risorsa del registro ha il nome del gruppo e il nome da elenco, minuscolo; i quattro testi della ricerca non nominano nessuna fonte, l\'invito con le fonti ha una volta sola il posto dell\'elenco e gli altri tre non lo hanno, e i puntini dei segnaposto sono il carattere «…» (sprint 25 · T4.3, T4.5; sprint 27 · T7.5)', function (string $codice, array $gruppi, array $daElenco) {
    $testi = lingueDellaCornice()[$codice];
    $tipi = tipiDiRisorsa();
    $iQuattro = mb_strtolower(implode(' ', array_map(fn (string $chiave): string => (string) ($testi[$chiave] ?? ''), ['searchPlaceholder', 'searchHint', 'searchPlaceholderSources', 'searchHintSources'])));
    $segnaposto = [(string) ($testi['searchPlaceholder'] ?? ''), (string) ($testi['searchPlaceholderSources'] ?? '')];

    expect(array_map(fn (string $tipo) => $testi[$tipo] ?? null, $tipi))->toBe($gruppi)
        ->and(array_map(fn (string $tipo) => $testi["searchSource.$tipo"] ?? null, $tipi))->toBe($daElenco)
        ->and(array_map('mb_strtolower', $daElenco))->toBe($daElenco)
        ->and(array_values(array_filter($daElenco, fn (string $nome): bool => str_contains($iQuattro, $nome))))->toBe([])
        ->and([substr_count((string) ($testi['searchPlaceholderSources'] ?? ''), '{sources}'), substr_count((string) ($testi['searchHintSources'] ?? ''), '{sources}')])->toBe([0, 1])
        ->and(substr_count($testi['searchPlaceholder'].$testi['searchHint'].$testi['searchPlaceholderSources'], '{'))->toBe(0)
        ->and(array_map(fn (string $testo): string => mb_substr($testo, -1), $segnaposto))->toBe(['…', '…'])
        ->and(substr_count(implode('', $segnaposto), '.'))->toBe(0);
})->with([
    // Dallo sprint 27 il primo è il membro del workspace, che nel registro sta nella voce della Dashboard (T1.3).
    'italiano' => ['it', ['Membri', 'Schede', 'Board', 'Aree', 'Contatti', 'Aziende', 'Opportunità'], ['membri', 'schede', 'board', 'aree', 'contatti', 'aziende', 'opportunità']],
    'inglese' => ['en', ['Members', 'Cards', 'Boards', 'Areas', 'Contacts', 'Companies', 'Opportunities'], ['members', 'cards', 'boards', 'areas', 'contacts', 'companies', 'opportunities']],
    'spagnolo' => ['es', ['Miembros', 'Tarjetas', 'Tableros', 'Áreas', 'Contactos', 'Empresas', 'Oportunidades'], ['miembros', 'tarjetas', 'tableros', 'áreas', 'contactos', 'empresas', 'oportunidades']],
]);

// Sprint 27 · T1.3 (voce #1787): la ricerca trova i membri del workspace, e di un membro il backoffice dà il ruolo come codice
// (`amministratore`), mai come testo da mostrare. Il testo di ogni codice è delle lingue di zr-core (dalla `v3.9.0` di quelle
// del pezzo della ricerca, `resources/lingue/ricerca/`, e non più di quelle della cornice: Decisione 18762), sotto
// `searchContext.<voce>.<tipo>.<chiave>.<codice>`, con le parole della pagina Impostazioni › Membri di zr-home; quali
// codici, lo dice il registro (`risorse[].codici`), e le lingue hanno un testo per ognuno e per nessun altro.
// Sprint 28 · T1.4 (voce #1826): dopo i tre ruoli, i due esiti di un'opportunità chiusa, con le parole che zr-crm usa per lo
// stato di un'opportunità. `aperta` non è un codice del registro, e nessuna lingua le dà un testo.
it('in ogni lingua i tre ruoli di un membro del workspace e i due esiti di un\'opportunità chiusa hanno il loro testo sotto il codice del registro, nei testi del pezzo della ricerca e non in quelli della cornice; `aperta` non ne ha uno (sprint 27 · T1.3; sprint 28 · T1.4; v3.9.0)', function (string $codice, array $attesi) {
    $testi = json_decode((string) file_get_contents(__DIR__."/../../resources/lingue/ricerca/$codice.json"), true, flags: JSON_THROW_ON_ERROR);
    $dellaCornice = lingueDellaCornice()[$codice];

    expect(codiciDelContesto())->toBe([
        'home.workspace.membro.ruolo.proprietario', 'home.workspace.membro.ruolo.amministratore', 'home.workspace.membro.ruolo.membro',
        'crm.crm.trattativa.esito.vinta', 'crm.crm.trattativa.esito.persa',
    ])
        ->and(array_map(fn (string $delRegistro) => $testi["searchContext.$delRegistro"] ?? null, codiciDelContesto()))->toBe($attesi)
        ->and(array_values(preg_grep('/^searchContext\.(home|crm)\./', array_keys($testi)) ?: []))->toHaveCount(5)
        ->and(array_values(preg_grep('/^searchContext\./', array_keys($dellaCornice)) ?: []))->toBe([])
        ->and(array_values(preg_grep('/^searchContext\..*\.aperta$/', array_keys($testi)) ?: []))->toBe([]);
})->with([
    'italiano' => ['it', ['Proprietario', 'Amministratore', 'Membro', 'Vinta', 'Persa']],
    'inglese' => ['en', ['Owner', 'Admin', 'Member', 'Won', 'Lost']],
    'spagnolo' => ['es', ['Propietario', 'Administrador', 'Miembro', 'Ganada', 'Perdida']],
]);

// v3.9.0 (Decisione 18762): un testo di un codice nelle lingue della cornice tornerebbe nel JS d'ingresso. Il controllo lo trova,
// anche quello di un codice che il registro ha: sta coi testi del pezzo della ricerca (RegistroTest), e non qui.
it('il controllo trova il testo di un codice nelle lingue della cornice, che sia del registro, `aperta` o un codice che il registro non ha (sprint 27 · T1.3; sprint 28 · T1.4; v3.9.0)', function () {
    $lingue = lingueDellaCornice();
    $lingue['it']['searchContext.crm.crm.trattativa.esito.aperta'] = 'Aperta';
    $lingue['es']['searchContext.home.workspace.membro.ruolo.amministratore'] = 'Administrador';
    $lingue['en']['searchContext.crm.crm.trattativa.esito.persa'] = 'Lost';

    expect(problemiDelleLingue($lingue))->toBe([
        'it: «searchContext.crm.crm.trattativa.esito.aperta» non è un testo della cornice',
        'es: «searchContext.home.workspace.membro.ruolo.amministratore» non è un testo della cornice',
        'en: «searchContext.crm.crm.trattativa.esito.persa» non è un testo della cornice',
    ]);
});

it('il controllo trova un tipo di risorsa senza il nome da elenco, un testo della ricerca che manca e un nome da elenco di un tipo che il registro non ha (sprint 25 · T4.5)', function () {
    $lingue = lingueDellaCornice();
    unset($lingue['es']['searchSource.crm.crm.persona'], $lingue['it']['searchHintSources']);
    $lingue['en']['searchSource.uat.ignoto'] = 'things';

    expect(problemiDelleLingue($lingue))->toBe([
        'it: manca «searchHintSources»',
        'es: manca «searchSource.crm.crm.persona»',
        'en: «searchSource.uat.ignoto» non è un testo della cornice',
    ]);
});

it('nessun testo delle lingue di zr-core chiama «prodotti» o «app» i moduli, e ogni lingua ha le sue parole da cercare (sprint 21 · T1.4)', function () {
    expect(testiCheNonDiconoModuli(lingueDellaCornice()))->toBe([]);
});

it('il controllo vede la parola, in qualunque chiave e in qualunque lingua, in mezzo a una frase, da sola e in maiuscolo (sprint 21 · T1.4)', function (string $parola) {
    $lingue = [
        'it' => ['soon' => "Tutti i {$parola} del workspace", 'products' => 'Moduli'],
        'en' => ['retry' => ucfirst($parola), 'all' => 'All modules'],
        'es' => ['logout' => '¡'.mb_strtoupper($parola).'!'],
    ];

    expect(testiCheNonDiconoModuli($lingue))->toBe(['it: soon', 'en: retry', 'es: logout']);
})->with([
    'prodotto', 'prodotti', 'product', 'products', 'producto', 'productos', 'app', 'apps',
    'applicazione', 'applicazioni', 'application', 'applications', 'aplicación', 'aplicaciones',
]);

it('il controllo non scambia per una di quelle parole una parola che la contiene (sprint 21 · T1.4)', function (string $testo) {
    expect(testiCheNonDiconoModuli(['it' => ['soon' => $testo]]))->toBe([]);
})->with([
    'app, in testa' => ['Appena arrivato'],
    'product, in testa' => ['Productivity tips'],
    'producto, in testa' => ['La productora'],
    'prodotto, in coda' => ['Audio riprodotto'],
    'app, in mezzo' => ['What happened'],
]);

it('il controllo dice che per una lingua che non conosce non ha parole da cercare (sprint 21 · T1.4)', function () {
    expect(testiCheNonDiconoModuli(['fr' => ['products' => 'Produits'], 'it' => ['products' => 'Moduli']]))
        ->toBe(['fr: nessuna parola da cercare per questa lingua']);
});

it('l\'italiano si scosta dal design system solo dove lo dice una decisione, e finché il design system non la porta: il segnaposto e l\'invito della ricerca; dal design system del 21/10/2026 il nome del menu, «Moduli», è quello suo (sprint 21 · T1; sprint 22 · T8)', function () {
    $delDesignSystem = testiItalianiDelDesignSystem();
    $conIlTestoDiPrima = lingueDellaCornice();
    $conIlTestoDiPrima['it']['products'] = 'Prodotti';
    $colSegnapostoDelDesignSystem = lingueDellaCornice();
    $colSegnapostoDelDesignSystem['it']['searchPlaceholder'] = $delDesignSystem['searchPlaceholder'];

    expect(array_keys(italianoDecisoPrimaDelDesignSystem()))->toBe(['searchHint', 'searchPlaceholder'])
        // Il design system dice «Moduli» dal 21/10/2026: il nome del menu non è più uno scostamento.
        ->and($delDesignSystem['products'])->toBe('Moduli')
        ->and($delDesignSystem['searchHint'])->toBe('Cerca in tutti i moduli: scrivi almeno 2 caratteri.')
        // Il segnaposto del design system promette le stesse fonti in ogni workspace: nella cornice è un problema.
        ->and($delDesignSystem['searchPlaceholder'])->toBe('Cerca progetti, schede, contatti…')
        ->and(problemiDelleLingue($colSegnapostoDelDesignSystem))->toBe(['it: «searchPlaceholder» non è il testo deciso prima del design system'])
        // Il nome del menu ora è quello del design system: «Prodotti» è un problema.
        ->and(problemiDelleLingue($conIlTestoDiPrima))->toBe(['it: «products» non è il testo del design system']);
});

// Sprint 34 · T2 (voce #1930). La riga sotto il titolo di una notifica dice quante azioni racconta e in quale board sta la cosa:
// tre frasi per lingua, nel file delle frasi delle notifiche.

it('ogni lingua ha le tre frasi della riga sotto il titolo di una notifica, nel file delle frasi e non fra i testi, con le parole di zr-board e ogni segnaposto una volta sola (sprint 34 · T2.1, T2.2)', function (string $codice) {
    $frasi = fileDelleLingue('notifiche/')[$codice] ?? [];
    $sotto = array_filter($frasi, fn (string $chiave) => str_starts_with($chiave, 'notificationUnder'), ARRAY_FILTER_USE_KEY);
    $attese = array_map(fn (array $perLingua): string => $perLingua[$codice], frasiSottoIlTitolo());
    ksort($sotto);
    ksort($attese);

    expect($sotto)->toBe($attese)
        ->and(array_filter(array_keys(fileDelleLingue('')[$codice] ?? []), fn (string $chiave) => str_starts_with($chiave, 'notificationUnder')))->toBe([])
        // L'inglese dice «on the board», non «in the board».
        ->and(str_contains(implode(' ', $sotto), 'in the board'))->toBe(false)
        // Mai «1 volta»: il conto si scrive da due in su, e la frase ha solo il plurale.
        ->and(array_map(fn (string $frase): array => [substr_count($frase, '{n}'), substr_count($frase, '{board}')], $attese))
        ->toBe(['notificationUnder.board' => [0, 1], 'notificationUnder.count' => [1, 0], 'notificationUnder.countBoard' => [1, 1]]);
})->with(['it', 'en', 'es']);

// Sprint 29 · T2 (voce #1865). Una notifica di Project Management dice chi ha fatto che cosa: le frasi sono testi delle lingue,
// due famiglie di chiavi accanto ai titoli. Il nome di chi e quello della cosa li mette la cornice al posto dei segnaposto.

it('ogni tipo di notifica che ha un titolo ha in ogni lingua la frase con solo chi, e ventotto anche quella con chi e che cosa: 75 chiavi, coi testi della tabella e ognuna coi suoi segnaposto una volta sola (sprint 29 · T2.7; sprint 31 · T1.1, T2.1; sprint 32 · T4.3; sprint 34 · T3.1, T3.2; sprint 36 · T5.1; v2.25.3; v2.25.4)', function (string $codice) {
    $testi = lingueDellaCornice()[$codice] ?? [];
    $attese = [];
    foreach (frasiDelleNotificheConChi() as $tipo => $frasi) {
        if ($frasi['chiECosa'] !== null) {
            $attese["notificationTitleWhoWhat.$tipo"] = $frasi['chiECosa'][$codice];
        }
        $attese["notificationTitleWho.$tipo"] = $frasi['chi'][$codice];
    }
    $delleFrasi = array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitleWho'), ARRAY_FILTER_USE_KEY);
    ksort($attese);
    ksort($delleFrasi);
    $conLeFrasi = array_keys(frasiDelleNotificheConChi());
    // Sprint 74 · T1 (Decisione di zr-pm del 26/10; revisione, R1): i tre di Bookings non hanno frasi con chi. Chi prenota è un
    // ospite, non un membro, e il titolo non lo nomina mai, nemmeno se il backoffice ne mandasse il nome: le loro frasi sono
    // quelle con la data, senza chi (frasiDelleNotificheSenzaChiConLaData(), frasiDelleNotificheConLaSolaData()).
    // v3.6.0: nemmeno il promemoria di una To-do e le due scadenze di una scheda, che il backoffice manda da sé, senza chi.
    // v4.12.0: nemmeno il Gate deciso, che ha un titolo solo. Voce #3569: né i due avvisi di Finanze, senza chi.
    // Voce #4630: né i codici sbagliati per un invito, senza chi. v5.32.1: né le sette di Project, senza chi.
    $conUnTitolo = array_values(array_diff(array_unique(tipiDiNotificaConUnTitolo()), array_keys(titoliDelleNotificheDiBookings()), array_keys(titoliDelleNotificheDaClienteDiBookings()), array_keys(titoliDegliAvvisiDiFinanze()), array_keys(titoloDeiCreditiDegliAssistentiFiniti()), array_keys(titoliDelleNotificheDiAiBoard()), array_keys(titoloDeiCodiciSbagliatiPerUnInvito()), array_keys(titoliDelleNotificheDiProjectDellaV5321()), ['board.todo.promemoria', 'board.scheda.scade_domani', 'board.scheda.scade_oggi', 'board.gate.deciso']));
    sort($conLeFrasi);
    sort($conUnTitolo);

    // Sprint 74 · T1: nessuna di Bookings (le loro frasi, con la data, non cominciano con `notificationTitleWho`).
    // Voce #4626: e le due della menzione nel piano di Project.
    expect($attese)->toHaveCount(82)
        // Nessun tipo che ha un titolo resta senza la frase con solo chi (T2.1), e nessuna frase è di un tipo senza titolo.
        ->and($conLeFrasi)->toBe($conUnTitolo)
        ->and($conLeFrasi)->toHaveCount(53)
        ->and(array_filter(array_keys($delleFrasi), fn (string $chiave) => str_contains($chiave, '.bookings.')))->toBe([])
        ->and(array_filter(frasiDelleNotificheConChi(), fn (array $frasi) => $frasi['chiECosa'] !== null))->toHaveCount(29)
        // Sprint 74 · T1 (Decisione di zr-pm del 26/10): nessuna frase col nome dell'ospite, che il backoffice non dà; la frase con
        // la sola data l'hanno solo i tre di Bookings, e ognuno ha anche quella col nome del servizio e la data.
        ->and($delleFrasi)->not->toHaveKey('notificationTitleWhoWhat.bookings.prenotazione.creata')
        ->and(array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitleWhoWhatWhen.'), ARRAY_FILTER_USE_KEY))->toBe([])
        ->and(array_keys(frasiDelleNotificheConLaSolaData()))->toBe([...array_keys(titoliDelleNotificheDiBookings()), ...array_keys(titoliDelleNotificheDaClienteDiBookings())])
        ->and(array_diff_key(frasiDelleNotificheConLaSolaData(), frasiDelleNotificheSenzaChiConLaData()))->toBe([])
        ->and(array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitleWhen.'), ARRAY_FILTER_USE_KEY))
        ->toBe(array_map(fn (array $frase) => $frase[$codice], array_combine(array_map(fn (string $tipo) => "notificationTitleWhen.$tipo", array_keys(frasiDelleNotificheConLaSolaData())), frasiDelleNotificheConLaSolaData())))
        // Sprint 34 · T3.2: l'assegnazione di un contatto non ha la frase col nome, nemmeno se un nome arrivasse.
        ->and($delleFrasi)->not->toHaveKey('notificationTitleWhoWhat.crm.persona.assegnata')
        // v2.25.3: nemmeno il credito sotto zero; il nome che arriva è quello della voce del catalogo, non del cliente.
        ->and($delleFrasi)->not->toHaveKey('notificationTitleWhoWhat.crm.acquisto.scoperto')
        // v2.25.4: nemmeno le due delle scadenze; il contratto non dà il nome di ciò che scade.
        ->and($delleFrasi)->not->toHaveKey('notificationTitleWhoWhat.crm.scadenza.in_preavviso')
        ->and($delleFrasi)->not->toHaveKey('notificationTitleWhoWhat.crm.scadenze.riepilogo_del_giorno')
        // v3.2.2: nemmeno la richiesta sul preventivo; il contratto non dà il nome né il numero del preventivo.
        ->and($delleFrasi)->not->toHaveKey('notificationTitleWhoWhat.crm.preventivo.richiesta')
        // Sprint 74 · T1.7, T1.1: la frase senza chi, con la data, l'hanno il preavviso di una scadenza del CRM e i tre di Bookings.
        ->and(array_filter($testi, fn (string $chiave) => str_starts_with($chiave, 'notificationTitleWhatWhen.'), ARRAY_FILTER_USE_KEY))
        ->toBe(array_map(fn (array $frase) => $frase[$codice], array_combine(array_map(fn (string $tipo) => "notificationTitleWhatWhen.$tipo", array_keys(frasiDelleNotificheSenzaChiConLaData())), frasiDelleNotificheSenzaChiConLaData())))
        // v3.5.0: nemmeno le schede senza assegnatario; il backoffice ne dà solo il numero.
        ->and($delleFrasi)->not->toHaveKey('notificationTitleWhoWhat.board.schede.senza_assegnatario')
        // Tutte insieme: un rosso le mostra tutte, non solo la prima che manca.
        ->and($delleFrasi)->toBe($attese)
        ->and(problemiDelleFrasiConChi($testi))->toBe([]);
})->with(['it', 'en', 'es']);

it('il controllo delle frasi vede un segnaposto perso, uno che non è suo, uno scritto due volte, uno con un altro nome e la frase di un tipo senza titolo (sprint 29 · T2.7)', function () {
    $testi = [
        'notificationTitle.com.zeiras.board.scheda.modificata' => 'Tarjeta modificada',
        'notificationTitle.com.zeiras.board.scheda.creata' => 'Nueva tarjeta',
        'notificationTitleWhoWhat.com.zeiras.board.scheda.modificata' => '{who} ha modificado la tarjeta',
        'notificationTitleWho.com.zeiras.board.scheda.modificata' => '{who} ha modificado «{what}»',
        'notificationTitleWhoWhat.com.zeiras.board.scheda.creata' => '{who} y {who} han creado la tarjeta «{what}»',
        'notificationTitleWho.com.zeiras.board.scheda.creata' => '{quien} ha creado una tarjeta',
        'notificationTitleWho.com.zeiras.board.scheda.spostata' => '{who} ha movido una tarjeta',
        'notificationTitleWhen.com.zeiras.board.scheda.creata' => 'Nueva tarjeta, {when} {who}',
        'notificationTitleWhatWhen.com.zeiras.board.scheda.modificata' => 'Tarjeta «{what}» modificada {when} {date}',
        'notificationTitleWhoWhat.board.scheda.assegnata' => '{who} te ha asignado la tarjeta «{what}», {when}',
        'notificationTitleWhatWhen.com.zeiras.board.scheda.creata' => '{who} ha creado «{what}» el {when}',
    ];
    $giuste = [
        'notificationTitle.board.scheda.assegnata' => 'Se te ha asignado una tarjeta',
        'notificationTitleWhoWhat.board.scheda.assegnata' => '{who} te ha asignado la tarjeta «{what}»',
        'notificationTitleWho.board.scheda.assegnata' => '{who} te ha asignado una tarjeta',
        'notificationTitleWhen.board.scheda.assegnata' => 'Tarjeta asignada, {when}',
        'notificationTitleWhatWhen.board.scheda.assegnata' => 'La tarjeta «{what}» vence el {date}',
        'notificationTitleWhatWhen.board.scheda.assegnata.dopo' => 'La tarjeta «{what}», {when}',
        'notificationTitle.board.scheda.assegnata.dopo' => 'Tarjeta asignada',
        'unreadOne' => 'Tienes {n} sin leer',
    ];

    expect(problemiDelleFrasiConChi($testi))->toBe([
        '«notificationTitleWhoWhat.com.zeiras.board.scheda.modificata» ha {who} invece di {what} {who}',
        '«notificationTitleWho.com.zeiras.board.scheda.modificata» ha {what} {who} invece di {who}',
        '«notificationTitleWhoWhat.com.zeiras.board.scheda.creata» ha {what} {who} {who} invece di {what} {who}',
        '«notificationTitleWho.com.zeiras.board.scheda.creata» ha {quien} invece di {who}',
        '«notificationTitleWho.com.zeiras.board.scheda.spostata» è di un tipo che non ha un titolo',
        '«notificationTitleWhen.com.zeiras.board.scheda.creata» ha {when} {who} invece di {when}',
        '«notificationTitleWhatWhen.com.zeiras.board.scheda.modificata» ha {date} {what} {when} invece di {what} {when}',
        '«notificationTitleWhoWhat.board.scheda.assegnata» è di un tipo che non ha un titolo',
        '«notificationTitleWhoWhat.board.scheda.assegnata» ha {what} {when} {who} invece di {what} {who}',
        '«notificationTitleWhatWhen.com.zeiras.board.scheda.creata» ha {what} {when} {who} invece di {what} {when}',
    ])->and(problemiDelleFrasiConChi($giuste))->toBe([]);
});

// Voce #3753 (dalla `v4.35.0`, Decisione di zr-pm-cc del 13/11): il menu del profilo apre l'informativa privacy, per la verifica
// di Google. Ogni lingua della cornice ha la voce e la pagina su zeiras.com: le tre di oggi la loro, una lingua nuova la sua o
// quella inglese, mai un indirizzo che non sia del sito.
it('ogni lingua della cornice ha la voce dell\'informativa privacy e la sua pagina su zeiras.com (voce 3753)', function () {
    $lingue = fileDelleLingue('');
    $pagine = array_map(fn (array $testi): ?string => $testi['privacyUrl'] ?? null, $lingue);

    expect(array_keys($lingue))->toContain('it', 'es', 'en')
        ->and(array_filter($lingue, fn (array $testi): bool => trim((string) ($testi['privacy'] ?? '')) === ''))->toBe([])
        ->and(array_filter($pagine, fn (?string $pagina): bool => ! is_string($pagina) || preg_match('~^https://zeiras\.com/(?:[a-z]{2}/)?[a-z]+/$~', $pagina) !== 1))->toBe([])
        ->and(array_intersect_key($pagine, array_flip(['it', 'es', 'en'])))->toEqual([
            'it' => 'https://zeiras.com/privacy/',
            'es' => 'https://zeiras.com/es/privacy/',
            'en' => 'https://zeiras.com/en/privacy/',
        ]);
});

it('i testi della DataTable stanno solo nelle lingue che non sono l\'italiano, con le chiavi di DataTableLabels, nessuna vuota, e in ognuna (v5.41.0, richiesta 398, voce 4735)', function () {
    $lingue = lingueDellaCornice();

    expect(chiaviDiDataTableLabels())->toContain('selectAll', 'openRow')
        ->and(array_keys($lingue['en']['DataTable']))->toEqualCanonicalizing(chiaviDiDataTableLabels())
        ->and(array_keys($lingue['es']['DataTable']))->toEqualCanonicalizing(chiaviDiDataTableLabels())
        ->and($lingue['it'])->not->toHaveKey('DataTable')
        ->and(problemiDelleLingue($lingue))->toBe([]);

    $lingue['it']['DataTable'] = $lingue['en']['DataTable'];
    unset($lingue['en']['DataTable']['selectAll']);
    $lingue['en']['DataTable']['ciao'] = 'Hello';
    $lingue['es']['DataTable']['next'] = ' ';
    $lingue['fr'] = [...$lingue['en'], 'DataTable' => 'Tableau'];
    $lingue['pt'] = array_diff_key($lingue['en'], ['DataTable' => true]);

    expect(problemiDelleLingue($lingue))->toEqualCanonicalizing([
        'it: «DataTable» non è un testo della cornice',
        'it: «DataTable» è vuoto',
        'en: manca «DataTable.selectAll»',
        'en: «DataTable.ciao» non è un testo della DataTable',
        'es: «DataTable.next» è vuoto',
        'fr: «DataTable» non ha i testi della DataTable',
        'pt: «DataTable» non ha i testi della DataTable',
    ]);
});

it('i testi del TreeTable stanno solo nelle lingue che non sono l\'italiano, con le chiavi di TreeTableLabels, nessuna vuota, e in ognuna (v5.56.0, richiesta 390, voce 4614)', function () {
    $lingue = lingueDellaCornice();

    expect(chiaviDiTreeTableLabels())->toHaveCount(20)->toContain('expand', 'hint', 'hintMove', 'moveOff')
        ->and(array_keys($lingue['en']['TreeTable']))->toEqualCanonicalizing(chiaviDiTreeTableLabels())
        ->and(array_keys($lingue['es']['TreeTable']))->toEqualCanonicalizing(chiaviDiTreeTableLabels())
        ->and($lingue['it'])->not->toHaveKey('TreeTable')
        // Le due frasi che si attaccano a un'altra cominciano con uno spazio, come in italiano.
        ->and([$lingue['en']['TreeTable']['inClosed'][0], $lingue['es']['TreeTable']['hintMove'][0]])->toBe([' ', ' '])
        ->and(problemiDelleLingue($lingue))->toBe([]);

    unset($lingue['en']['TreeTable']['expand']);
    $lingue['en']['TreeTable']['ciao'] = 'Hello';
    $lingue['es']['TreeTable']['hint'] = ' ';
    $lingue['pt'] = array_diff_key($lingue['en'], ['TreeTable' => true]);

    expect(problemiDelleLingue($lingue))->toEqualCanonicalizing([
        'en: manca «TreeTable.expand»',
        'en: «TreeTable.ciao» non è un testo della TreeTable',
        'es: «TreeTable.hint» è vuoto',
        'pt: «TreeTable» non ha i testi della TreeTable',
    ]);
});
