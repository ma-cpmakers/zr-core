import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import avvisiInglesi from '../lingue/avvisi/en.json';
import avvisiSpagnoli from '../lingue/avvisi/es.json';
import avvisiItaliani from '../lingue/avvisi/it.json';
import fileInglese from '../lingue/en.json';
import fileSpagnolo from '../lingue/es.json';
import italiano from '../lingue/it.json';
import frasiInglesi from '../lingue/notifiche/en.json';
import frasiSpagnole from '../lingue/notifiche/es.json';
import frasiItaliane from '../lingue/notifiche/it.json';
import ricercaInglese from '../lingue/ricerca/en.json';
import ricercaSpagnola from '../lingue/ricerca/es.json';
import ricercaItaliana from '../lingue/ricerca/it.json';
import risorseDellaRicerca from '../registro/ricerca.json';
import { testiDegliAvvisi } from './avvisi';
import { frasiARichiesta, frasiDiOgniLingua, rigaConLeFrasi } from './campanella';
import { caricaLingue, elencoDelleFonti, indirizziDelleLingue, linguaDeiTesti, lingue, nomeDellaVoce, nomePulito, pezzoARichiesta, testi, testiDellaRicerca, type FrasiDelleNotifiche, type TestiDellaCornice } from './lingue';
import { fontiDellaRicerca, registro, type RisorsaDelProdotto, type TipoDellaRicerca, type TipoDiRisorsa } from './registro';

// Sprint 1 · T5 (voce #1255). Il ripiego sull'inglese, testo per testo, e le lingue scoperte dai file di resources/lingue. Che
// italiano, spagnolo e inglese abbiano ogni testo, che l'italiano sia quello del design system (o, dove c'è una decisione, quello
// deciso prima che il design system lo porti) e che nessuna lingua sia elencata nel codice lo prova tests/Feature/LingueTest.php.

/** I tipi di risorsa del registro, `<voce>.<tipo>`, nel suo ordine: le chiavi dei loro nomi nelle lingue. */
// I testi della cornice di una lingua: il suo file senza i testi dei componenti (`DataTable` dalla `v5.41.0`, `TreeTable` dalla `v5.56.0`), che vanno al
// `LabelsProvider` e non sono di `testi(lingua)`.
const { DataTable: tabellaInglese, TreeTable: alberoInglese, ...inglese } = fileInglese;
const { DataTable: tabellaSpagnola, TreeTable: alberoSpagnolo, ...spagnolo } = fileSpagnolo;
const tipiDelRegistro = registro.flatMap((voce) => (voce.risorse ?? []).map((risorsa) => `${voce.id}.${risorsa.tipo}`));
/** I codici che il registro dà alle chiavi di `contesto`, `<voce>.<tipo>.<chiave>.<codice>`: le chiavi dei loro testi nei testi del pezzo della ricerca (dalla `v3.9.0`), con `searchContext.` davanti. */
const codiciDelRegistro = registro.flatMap((voce) =>
    (voce.risorse ?? []).flatMap((risorsa) => Object.entries(risorsa.codici ?? {}).flatMap(([chiave, codici]) => codici.map((codice) => `${voce.id}.${risorsa.tipo}.${chiave}.${codice}`))),
);
/** Le fonti della ricerca di Project Management e quelle del CRM, nell'ordine del registro. */
const diProjectManagement: TipoDiRisorsa[] = ['pm.board.scheda', 'pm.board.board', 'pm.board.cartelle'];
const delCrm: TipoDiRisorsa[] = ['crm.crm.persona', 'crm.crm.organizzazione', 'crm.crm.trattativa'];
/** La fonte che non è di un modulo: il membro del workspace, che nel registro sta nella voce della Dashboard. */
const deiMembri: TipoDiRisorsa[] = ['home.workspace.membro'];
/** Le fonti di Bookings (dalla `v3.6.0`, voce 2549): i tipi di `fonti` della sua voce, le cui risorse stanno in `resources/registro/ricerca.json`. */
const diBookings: TipoDellaRicerca[] = ['bookings.bookings.prenotazione', 'bookings.bookings.calendario'];
/**
 * Le sette notifiche di Project della v5.32.1 (zr-backoffice-bb e zr-project-29, 03/12; titoli approvati da zr-pm-a6): non sono
 * eventi del contratto, arrivano con `app: "project"` e senza chi nel titolo; due hanno anche un titolo per esito (`dati.esito`).
 */
const PROJECT_SENZA_CHI = ['project.gate.richiesto', 'project.gate.deciso', 'project.richiesta.da_decidere', 'project.richiesta.decisa', 'project.decisione.registrata_a_nome', 'project.nomina.sostituita', 'project.promemoria'];

describe('le lingue della cornice', () => {
    it("dove una lingua non ha un testo, o l'ha vuoto, quel testo è in inglese (T5.2)", () => {
        const tedesco = caricaLingue({ '../lingue/de.json': { soon: 'Bald', logout: ' ' } }).testi('de');

        // Tutti i testi, sempre: con uno solo in meno l'`AppShell` mostrerebbe il suo default italiano.
        expect(tedesco).toStrictEqual({ ...inglese, soon: 'Bald' });
        expect(tedesco.notificationsEmptyText).not.toBe(italiano.notificationsEmptyText);
    });

    // v4.31.0 (regola di Luciano del 10/11, zr-pm-97): nei moduli non si parla di prezzo, e i testi del riquadro del piano escono.
    it('nessuna lingua della cornice ha i testi del riquadro del piano, né un testo che parla di prezzo (v4.31.0)', () => {
        for (const lingua of [italiano, spagnolo, inglese]) {
            expect(lingua).not.toHaveProperty('planTitle');
            expect(lingua).not.toHaveProperty('planText');
            // v5.148.0 (richiesta 550): l'AppShell non ha più «‹ genitore», e il suo testo è uscito dalle lingue.
            expect(lingua).not.toHaveProperty('crumbBack');
            expect(Object.values(lingua).join('\n')).not.toMatch(/gratis|free\b|senza limiti|sin límites|no limits/i);
        }
    });

    it('una lingua senza il nome di un prodotto, o col nome vuoto, lo mostra in inglese, non in italiano (T7.2)', () => {
        const tedesco = caricaLingue({ '../lingue/de.json': { pm: 'Projektmanagement', content: ' ' } }).testi('de');

        expect([tedesco.pm, tedesco.automations, tedesco.content]).toStrictEqual(['Projektmanagement', 'Automations', 'Content']);
        expect(tedesco.automations).not.toBe(italiano.automations);
    });

    it('nomeDellaVoce dà il nome di una voce del registro nella lingua: la Dashboard col testo `dashboard`, un prodotto col suo id (T7.2)', () => {
        expect(registro.map((voce) => nomeDellaVoce(voce, 'es')))
            .toStrictEqual(['Dashboard', 'Board', 'CRM', 'Reservas', 'Finanzas', 'Project', 'AI Board', 'Administración', 'Informes', 'Automatismos', 'Contenidos']);
        expect(nomeDellaVoce({ id: 'content' }, 'pt-BR')).toBe('Content');
    });

    it('con una lingua che non esiste, tutti i testi sono in inglese: né il default italiano né il nome della chiave (T5.2)', () => {
        expect(testi('zz')).toStrictEqual(inglese);
        expect(testi('')).toStrictEqual(inglese);
        expect(testi('constructor')).toStrictEqual(inglese);
        expect(testi('zz').logout).not.toBe('logout');
    });

    it('una variante regionale senza file prende la lingua base; una lingua che non c\'è, l\'inglese (T5.2)', () => {
        expect(testi('it-IT')).toStrictEqual(italiano);
        expect(testi('IT')).toStrictEqual(italiano);
        expect(testi('es_ES')).toStrictEqual(spagnolo);
        expect(testi('pt-BR')).toStrictEqual(inglese);
    });

    it('date e ore stanno nella lingua dei testi: quella del file, della lingua base o l\'inglese, in un codice che `Intl` accetta (sprint 3 · T4.1)', () => {
        expect(['it', 'it-IT', 'IT', 'it_IT', 'es_ES', 'en', 'pt-BR', 'zz', ''].map((lingua) => linguaDeiTesti(lingua)))
            .toStrictEqual(['it', 'it', 'it', 'it', 'es', 'en', 'en', 'en', 'en']);
    });

    it('una lingua che c\'è dà i suoi testi', () => {
        expect(testi('it')).toStrictEqual(italiano);
        expect(testi('es')).toStrictEqual(spagnolo);
        expect(testi('en')).toStrictEqual(inglese);
    });

    it('i testi della DataTable stanno nel file della lingua ma non nei testi della cornice, nemmeno per una lingua che prende l\'inglese (v5.41.0, richiesta 398)', () => {
        expect(Object.keys(tabellaInglese).length).toBeGreaterThan(0);
        expect(Object.keys(tabellaSpagnola).length).toBe(Object.keys(tabellaInglese).length);
        expect(Object.keys(alberoSpagnolo)).toStrictEqual(Object.keys(alberoInglese));
        for (const lingua of ['it', 'es', 'en', 'zz']) {
            expect(testi(lingua)).not.toHaveProperty('DataTable');
            // Dalla v5.56.0 (richiesta 390) anche quelli del TreeTable.
            expect(testi(lingua)).not.toHaveProperty('TreeTable');
        }
    });

    it('una lingua nuova si aggiunge con un file in resources/lingue, senza toccare il codice (T5.3)', () => {
        expect(lingue).toEqual(expect.arrayContaining(['it', 'es', 'en']));

        // Un file in più, e nessuna riga di codice: il francese c'è, e dove non ha un testo è in inglese.
        const conIlFrancese = caricaLingue({ '../lingue/en.json': inglese, '../lingue/fr.json': { soon: 'Bientôt' } });
        expect(conIlFrancese.lingue).toStrictEqual(['en', 'fr']);
        expect(conIlFrancese.testi('fr')).toStrictEqual({ ...inglese, soon: 'Bientôt' });
    });

    // Sprint 16 · review, R12: il pannello chiede un titolo a `titoloDellaNotifica` per ogni notifica, a ogni render, e ogni volta
    // `testi` ricomponeva tutti i testi della lingua. Ora li compone una volta per file, e dà sempre lo stesso oggetto.
    it('i testi di una lingua si compongono una volta sola: la stessa lingua e una sua variante regionale danno ogni volta lo stesso oggetto, e le lingue che zr-core non ha ne hanno uno solo fra tutte (sprint 16 · review, R12)', () => {
        expect(testi('it')).toBe(testi('it'));
        expect(testi('it-IT')).toBe(testi('it'));
        expect(testi('IT')).toBe(testi('it'));
        expect(testi('es_ES')).toBe(testi('es'));
        // Una lingua che non c'è non lascia niente di suo: `pt-BR`, `zz`, il vuoto e `constructor` hanno lo stesso oggetto.
        expect(testi('pt-BR')).toBe(testi('zz'));
        expect(testi('')).toBe(testi('constructor'));
        expect(testi('zz')).toStrictEqual(inglese);
        // Lingue diverse, oggetti diversi: non uno per tutte.
        expect(testi('it')).not.toBe(testi('es'));
        expect(testi('zz')).not.toBe(testi('it'));
        expect(testi('it')).toStrictEqual(italiano);
        expect(testi('es')).toStrictEqual(spagnolo);

        // Ogni elenco di file ha i suoi: il tedesco di un elenco non è quello di un altro.
        const conIlTedesco = caricaLingue({ '../lingue/en.json': inglese, '../lingue/de.json': { soon: 'Bald' } });
        // Chiesti per la prima volta con una variante regionale e con una lingua che non c'è: nemmeno così lasciano un oggetto loro.
        const dellaVariante = conIlTedesco.testi('de-AT');
        const diUnaCheNonCE = conIlTedesco.testi('pt-BR');
        expect(conIlTedesco.testi('de')).toBe(dellaVariante);
        expect(conIlTedesco.testi('zz')).toBe(diUnaCheNonCE);
        expect(conIlTedesco.testi('')).toBe(diUnaCheNonCE);
        expect(diUnaCheNonCE).not.toBe(dellaVariante);
        expect(conIlTedesco.testi('de')).not.toBe(caricaLingue({ '../lingue/en.json': inglese, '../lingue/de.json': { soon: 'Bald' } }).testi('de'));
        expect(conIlTedesco.testi('de')).toStrictEqual({ ...inglese, soon: 'Bald' });
    });

    it('i testi che `testi` dà sono di tutti quelli che li chiedono, e non si cambiano da fuori: l\'oggetto è congelato, e l\'inglese dei file resta com\'è (sprint 16 · review, R12)', () => {
        const t = testi('it');

        expect(Object.isFrozen(t)).toBe(true);
        expect(() => {
            (t as { logout: string }).logout = 'uat';
        }).toThrow(TypeError);
        // Lo dice anche il tipo (seconda lettura, N3): una scrittura non passa `tsc`, e chi la scrive lo sa prima del browser.
        expect(() => {
            // @ts-expect-error i testi sono di sola lettura
            t.logout = 'uat';
        }).toThrow(TypeError);
        expect(testi('it').logout).toBe(italiano.logout);
        // Congelato è l'oggetto composto, non il file dell'inglese, che è anche il ripiego di ogni lingua.
        expect(testi('en')).not.toBe(inglese);
        expect(Object.isFrozen(inglese)).toBe(false);
    });

    // Sprint 12 · T3 (voce #1463): il titolo di una notifica è quello del suo tipo, con `notificationTitle.<tipo>` per chiave.
    it('il titolo di un tipo di notifica che una lingua non ha è in inglese, e un tipo che l\'inglese non ha non esiste (sprint 12 · T3.3)', () => {
        const { 'notificationTitle.com.zeiras.board.scheda.creata': tolto, ...senzaUnTitolo } = frasiSpagnole;
        const conLoSpagnoloCambiato = frasiDiOgniLingua({
            '../lingue/notifiche/en.json': frasiInglesi,
            '../lingue/notifiche/es.json': { ...senzaUnTitolo, 'notificationTitle.com.zeiras.crm.contatto.creato': 'Nuevo contacto' },
        }, frasiInglesi);
        const f = conLoSpagnoloCambiato('es');
        const tipiCheHa = (frasi: object) => Object.keys(frasi).filter((chiave) => chiave.startsWith('notificationTitle.')).sort();

        expect(tolto).toBe('Nueva tarjeta');
        expect(f['notificationTitle.com.zeiras.board.scheda.creata']).toBe('New card');
        // Gli altri titoli restano in spagnolo, e il ripiego pure: è un testo della cornice, non una frase.
        expect(f['notificationTitle.com.zeiras.board.scheda.modificata']).toBe('Tarjeta modificada');
        expect(testi('es').notificationTitle).toBe('Novedades en el workspace');
        // I tipi che zr-core conosce li dicono le chiavi dell'inglese: 63 (dallo sprint 74 anche i tre di Bookings, i due promemoria
        // delle scadenze, quello delle To-do e l'invito accettato; dallo sprint 79 i due degli sprint; dalla v4.12.0 il Gate deciso; dallo sprint 116 le quattro da cliente di Bookings), in ogni lingua, anche con un
        // file che ne ha uno in più.
        // Voce 3569: e i due avvisi di Finanze. Voce 4325: e i crediti degli assistenti finiti. Voce 4626: e la menzione nel piano di Project. Voce 4630: e i codici sbagliati per un invito. v5.32.1: e le sette di Project (gate, richieste di modifica, decisione a nome, nomina, promemoria). Voce 5907: e le due di AI Board.
        expect(tipiCheHa(frasiInglesi)).toHaveLength(77);
        expect(tipiCheHa(f)).toStrictEqual(tipiCheHa(frasiInglesi));
        expect(tipiCheHa(conLoSpagnoloCambiato('it'))).toStrictEqual(tipiCheHa(frasiInglesi));
        expect(tipiCheHa(conLoSpagnoloCambiato('zz'))).toStrictEqual(tipiCheHa(frasiInglesi));
        // Composte una volta per file, e congelate: sono di tutti quelli che le chiedono.
        expect(conLoSpagnoloCambiato('es-ES')).toBe(f);
        expect(Object.isFrozen(f)).toBe(true);
        expect(Object.isFrozen(frasiInglesi)).toBe(false);
    });

    // Sprint 16 · T5 (voce #1479): il titolo di un tipo di notifica per chi lo mostra fuori dalla cornice, dall'ingresso del
    // pacchetto. Che sia lo stesso testo del pannello delle notifiche lo prova cornice.test.tsx.
    /** I tipi che zr-core conosce: le chiavi dell'inglese, senza `notificationTitle.` davanti. */
    const tipiConosciuti = Object.keys(frasiInglesi).flatMap((chiave) => (chiave.startsWith('notificationTitle.') ? [chiave.slice('notificationTitle.'.length)] : []));
    /** Il titolo di ripiego, per lingua. */
    const diRipiego = { it: 'Novità nel workspace', es: 'Novedades en el workspace', en: 'News in the workspace' };

    it.each<[lingua: 'it' | 'es' | 'en', file: Record<string, string>, dellaSchedaCreata: string]>([
        ['it', frasiItaliane, 'Nuova scheda'],
        ['es', frasiSpagnole, 'Nueva tarjeta'],
        ['en', frasiInglesi, 'New card'],
    ])('titoloDellaNotifica, dall\'ingresso del pacchetto, con la lingua "%s" dà per ognuno dei 77 tipi che zr-core conosce il titolo che ha nel file di quella lingua, mai quello di ripiego (sprint 16 · T5.1; sprint 21 · T2.1, T5.3; sprint 22 · T5.4; sprint 24 · T3.1; sprint 26 · T6.1; v2.25.3; v3.2.2; sprint 79 · T1.1)', async (lingua, file, dellaSchedaCreata) => {
        const { titoloDellaNotifica } = await import('./frasi');
        const titoli = tipiConosciuti.map((tipo) => titoloDellaNotifica(tipo, lingua));

        expect(tipiConosciuti).toHaveLength(77);
        expect(titoli).toStrictEqual(tipiConosciuti.map((tipo) => file[`notificationTitle.${tipo}`]));
        expect(titoloDellaNotifica('com.zeiras.board.scheda.creata', lingua)).toBe(dellaSchedaCreata);
        // Nessun tipo conosciuto esce col titolo di ripiego, e i 77 titoli sono 77 testi diversi.
        expect(titoli).not.toContain(diRipiego[lingua]);
        expect(new Set(titoli).size).toBe(77);
    });

    // Sprint 21 · T2 (voce #1641): i sette tipi del CRM che il contratto ha. La tabella è quella della voce, scritta qui e non
    // letta dai file delle lingue: nel CRM una `persona` è un «contatto», e in italiano e in spagnolo «pipeline» e «nota» sono
    // al femminile. Un titolo è un testo intero per tipo, mai «Nuovo» più il nome della cosa.
    const titoliDelCrm: [tipo: string, it: string, en: string, es: string][] = [
        ['com.zeiras.crm.persona.creata', 'Nuovo contatto', 'New contact', 'Nuevo contacto'],
        ['com.zeiras.crm.persona.modificata', 'Contatto modificato', 'Contact changed', 'Contacto modificado'],
        ['com.zeiras.crm.pipeline.creata', 'Nuova pipeline', 'New pipeline', 'Nueva pipeline'],
        ['com.zeiras.crm.pipeline.modificata', 'Pipeline modificata', 'Pipeline changed', 'Pipeline modificada'],
        ['com.zeiras.crm.nota.creata', 'Nuova nota', 'New note', 'Nueva nota'],
        ['com.zeiras.crm.nota.modificata', 'Nota modificata', 'Note changed', 'Nota modificada'],
        ['com.zeiras.crm.nota.eliminata', 'Nota eliminata', 'Note deleted', 'Nota eliminada'],
    ];

    it.each(titoliDelCrm.flatMap(([tipo, it, en, es]) => [[tipo, 'it', it], [tipo, 'en', en], [tipo, 'es', es]]))(
        'titoloDellaNotifica dà a %s, con la lingua "%s", il titolo «%s» (sprint 21 · T2.1)',
        async (tipo, lingua, titolo) => {
            const { titoloDellaNotifica } = await import('./frasi');

            expect(titoloDellaNotifica(tipo, lingua)).toBe(titolo);
        },
    );

    it.each(['it', 'es', 'en'] as const)('con la lingua "%s", un tipo del CRM che zr-core non conosce ancora ha il titolo di ripiego, non quello del tipo a cui somiglia (sprint 21 · T2.2)', async (lingua) => {
        const { titoloDellaNotifica } = await import('./frasi');
        // Il tipo vero è `crm.persona.assegnata`, senza `com.zeiras.` davanti (sprint 22 · T5.2): col prefisso zr-core non lo
        // conosce; gli altri sono pezzi di un tipo che conosce.
        const cheNonConosce = ['com.zeiras.crm.persona.assegnata', 'com.zeiras.crm.persona', 'com.zeiras.crm.persona.creata.poi', 'com.zeiras.crm.nota', 'com.zeiras.crm'];

        expect(cheNonConosce.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(cheNonConosce.map(() => diRipiego[lingua]));
    });

    // Sprint 21 · T5 (voce #1706): i cinque tipi che il contratto porta dall'11/10/2026, le viste salvate di una board e le
    // aziende del CRM, con le parole dei due moduli. Nel contratto un'azienda è una `organizzazione`: il titolo non si ricava
    // dal tipo.
    const titoliDiVisteEAziende: [tipo: string, it: string, en: string, es: string][] = [
        ['com.zeiras.board.vista.creata', 'Nuova vista', 'New view', 'Nueva vista'],
        ['com.zeiras.board.vista.modificata', 'Vista modificata', 'View changed', 'Vista modificada'],
        ['com.zeiras.board.vista.eliminata', 'Vista eliminata', 'View deleted', 'Vista eliminada'],
        // Sprint 79 · T1.1 (voce 2820): gli sprint di Project Management, con le parole di zr-board.
        ['com.zeiras.board.sprint.creato', 'Sprint creato', 'Sprint created', 'Sprint creado'],
        ['com.zeiras.board.sprint.modificato', 'Sprint modificato', 'Sprint updated', 'Sprint modificado'],
        ['com.zeiras.crm.organizzazione.creata', 'Nuova azienda', 'New company', 'Nueva empresa'],
        ['com.zeiras.crm.organizzazione.modificata', 'Azienda modificata', 'Company changed', 'Empresa modificada'],
    ];

    it.each(titoliDiVisteEAziende.flatMap(([tipo, it, en, es]) => [[tipo, 'it', it], [tipo, 'en', en], [tipo, 'es', es]]))(
        'titoloDellaNotifica dà a %s, con la lingua "%s", il titolo «%s» (sprint 21 · T5.1)',
        async (tipo, lingua, titolo) => {
            const { titoloDellaNotifica } = await import('./frasi');

            expect(titoloDellaNotifica(tipo, lingua)).toBe(titolo);
        },
    );

    it.each(['it', 'en', 'es'] as const)('con la lingua "%s", nessun titolo chiama «organizzazione» un\'azienda del CRM, e un tipo delle viste o delle aziende che il contratto non ha resta col titolo di ripiego (sprint 21 · T5.1, T5.3)', async (lingua) => {
        const { titoloDellaNotifica } = await import('./frasi');
        const delleAziende = ['com.zeiras.crm.organizzazione.creata', 'com.zeiras.crm.organizzazione.modificata'].map((tipo) => titoloDellaNotifica(tipo, lingua));
        // Il contratto non ha l'eliminazione di un'azienda, né un tipo `azienda`: la parola del modulo sta nel titolo, non nel tipo.
        const cheIlContrattoNonHa = ['com.zeiras.crm.organizzazione.eliminata', 'com.zeiras.crm.azienda.creata', 'com.zeiras.crm.organizzazione', 'com.zeiras.board.vista', 'com.zeiras.board.vista.creata.poi'];

        expect(delleAziende.join(' · ')).not.toMatch(/organi[zs]/i);
        expect(delleAziende).not.toContain(diRipiego[lingua]);
        expect(cheIlContrattoNonHa.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(cheIlContrattoNonHa.map(() => diRipiego[lingua]));
    });

    // Sprint 22 · T5 (voce #1720): i nove tipi che lo sprint 25g di zr-backoffice porta, con le parole di zr-crm. Nel contratto
    // un'opportunità è una `trattativa`: il titolo non si ricava dal tipo. I quattro «assegnata» non sono eventi: il tipo arriva
    // com'è nel backoffice, senza `com.zeiras.` davanti.
    const titoliDiOpportunitaAttivitaEAssegnate: [tipo: string, it: string, en: string, es: string][] = [
        ['com.zeiras.crm.trattativa.creata', 'Nuova opportunità', 'New opportunity', 'Nueva oportunidad'],
        ['com.zeiras.crm.trattativa.modificata', 'Opportunità modificata', 'Opportunity changed', 'Oportunidad modificada'],
        ['com.zeiras.crm.attivita.creata', 'Nuova attività', 'New activity', 'Nueva actividad'],
        ['com.zeiras.crm.attivita.modificata', 'Attività modificata', 'Activity changed', 'Actividad modificada'],
        ['com.zeiras.crm.attivita.eliminata', 'Attività eliminata', 'Activity deleted', 'Actividad eliminada'],
        ['crm.persona.assegnata', 'Ti è stato assegnato un contatto', 'A contact was assigned to you', 'Se te ha asignado un contacto'],
        ['crm.organizzazione.assegnata', 'Ti è stata assegnata un\'azienda', 'A company was assigned to you', 'Se te ha asignado una empresa'],
        ['crm.trattativa.assegnata', 'Ti è stata assegnata un\'opportunità', 'An opportunity was assigned to you', 'Se te ha asignado una oportunidad'],
        ['crm.attivita.assegnata', 'Ti è stata assegnata un\'attività', 'An activity was assigned to you', 'Se te ha asignado una actividad'],
    ];

    it.each(titoliDiOpportunitaAttivitaEAssegnate.flatMap(([tipo, it, en, es]) => [[tipo, 'it', it], [tipo, 'en', en], [tipo, 'es', es]]))(
        'titoloDellaNotifica dà a %s, con la lingua "%s", il titolo «%s» (sprint 22 · T5.1)',
        async (tipo, lingua, titolo) => {
            const { titoloDellaNotifica } = await import('./frasi');

            expect(titoloDellaNotifica(tipo, lingua)).toBe(titolo);
        },
    );

    it.each(['it', 'en', 'es'] as const)('con la lingua "%s", nessuno dei nove titoli nuovi del CRM chiama un\'opportunità con la parola del contratto, e nessuno è il titolo di ripiego (sprint 22 · T5.1)', async (lingua) => {
        const { titoloDellaNotifica } = await import('./frasi');
        const titoli = titoliDiOpportunitaAttivitaEAssegnate.map(([tipo]) => titoloDellaNotifica(tipo, lingua));

        expect(titoli).toHaveLength(9);
        // «trattativa», «deal», «negociación»: le parole del contratto, non quelle del CRM.
        expect(titoli.join(' · ')).not.toMatch(/trattativ|\bdeals?\b|negociaci/i);
        expect(titoli).not.toContain(diRipiego[lingua]);
    });

    // Sprint 36 · T5 (voce #1970): i due tipi che il contratto ha dal 13/10/2026 per i motivi di perdita del CRM, con le parole di
    // zr-crm. Hanno il titolo e la frase con solo chi; senza chi, la riga è il solo titolo, come gli altri tipi del CRM.
    const titoliDeiMotiviDiPerdita: [tipo: string, it: string, en: string, es: string][] = [
        ['com.zeiras.crm.motivo.creato', 'Nuovo motivo di perdita', 'New loss reason', 'Nuevo motivo de pérdida'],
        ['com.zeiras.crm.motivo.modificato', 'Motivo di perdita modificato', 'Loss reason changed', 'Motivo de pérdida modificado'],
    ];

    it.each(titoliDeiMotiviDiPerdita.flatMap(([tipo, it, en, es]) => [[tipo, 'it', it], [tipo, 'en', en], [tipo, 'es', es]]))(
        'titoloDellaNotifica dà a %s, con la lingua "%s", il titolo «%s», e senza chi la riga è il solo titolo (sprint 36 · T5.1, T5.2)',
        async (tipo, lingua, titolo) => {
            const { rigaDellaNotifica, titoloDellaNotifica } = await import('./frasi');

            expect(titoloDellaNotifica(tipo, lingua)).toBe(titolo);
            expect(rigaDellaNotifica({ tipo }, lingua)).toStrictEqual({ titolo });
            expect(rigaDellaNotifica({ tipo, autore_nome: null, risorsa_nome: null }, lingua)).toStrictEqual({ titolo });
            // È un evento: senza `com.zeiras.` davanti il tipo non ha un titolo, e resta quello di ripiego.
            expect(Object.values(diRipiego)).toContain(titoloDellaNotifica(tipo.slice('com.zeiras.'.length), lingua));
        },
    );

    it.each(['it', 'en', 'es'] as const)('con la lingua "%s", i quattro «assegnata» hanno il titolo col tipo senza `com.zeiras.` davanti: lo stesso nome col prefisso, e un evento senza il suo, restano col titolo di ripiego (sprint 22 · T5.2)', async (lingua) => {
        const { titoloDellaNotifica } = await import('./frasi');
        const assegnate = titoliDiOpportunitaAttivitaEAssegnate.map(([tipo]) => tipo).filter((tipo) => tipo.endsWith('.assegnata'));
        // Un evento ha `com.zeiras.` davanti: senza, non è un tipo che zr-core conosce.
        const eventiSenzaPrefisso = ['crm.trattativa.creata', 'crm.attivita.eliminata', 'crm.persona.creata'];

        expect(assegnate).toStrictEqual(['crm.persona.assegnata', 'crm.organizzazione.assegnata', 'crm.trattativa.assegnata', 'crm.attivita.assegnata']);
        expect(assegnate.map((tipo) => titoloDellaNotifica(tipo, lingua))).not.toContain(diRipiego[lingua]);
        expect(assegnate.map((tipo) => titoloDellaNotifica(`com.zeiras.${tipo}`, lingua))).toStrictEqual(assegnate.map(() => diRipiego[lingua]));
        expect(eventiSenzaPrefisso.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(eventiSenzaPrefisso.map(() => diRipiego[lingua]));
    });

    // Sprint 24 · T3 (voce #1748): la notifica che Project Management manda a chi viene assegnata una scheda, con le parole di
    // zr-board (nota 10451 del #95). Non è un evento nemmeno lei: il tipo arriva senza `com.zeiras.` davanti.
    it.each<[lingua: 'it' | 'en' | 'es', titolo: string]>([
        ['it', 'Ti è stata assegnata una scheda'],
        ['en', 'A card was assigned to you'],
        ['es', 'Se te ha asignado una tarjeta'],
    ])('con la lingua "%s", titoloDellaNotifica dà a `board.scheda.assegnata` il titolo «%s»; lo stesso nome col prefisso, un evento della scheda senza il suo e un tipo che gli somiglia restano col titolo di ripiego (sprint 24 · T3.1)', async (lingua, titolo) => {
        const { titoloDellaNotifica } = await import('./frasi');
        const cheNonConosce = ['com.zeiras.board.scheda.assegnata', 'board.scheda.creata', 'board.scheda', 'board.scheda.assegnata.poi', 'BOARD.SCHEDA.ASSEGNATA'];

        expect(titoloDellaNotifica('board.scheda.assegnata', lingua)).toBe(titolo);
        expect(titolo).not.toBe(diRipiego[lingua]);
        expect(cheNonConosce.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(cheNonConosce.map(() => diRipiego[lingua]));
    });

    // Sprint 26 · T6 (voce #1773): la notifica che Project Management manda a chi viene menzionato in un commento, con le parole
    // di zr-board (nota 10846 del #95). Non è un evento nemmeno lei: il tipo arriva senza `com.zeiras.` davanti.
    it.each<[lingua: 'it' | 'en' | 'es', titolo: string]>([
        ['it', 'Ti hanno menzionato in un commento'],
        ['en', 'You were mentioned in a comment'],
        ['es', 'Te han mencionado en un comentario'],
    ])('con la lingua "%s", titoloDellaNotifica dà a `board.commento.menzione` il titolo «%s»; lo stesso nome col prefisso, un pezzo del tipo, il tipo con un pezzo in più e un altro tipo di un commento restano col titolo di ripiego (sprint 26 · T6.1)', async (lingua, titolo) => {
        const { titoloDellaNotifica } = await import('./frasi');
        const cheNonConosce = ['com.zeiras.board.commento.menzione', 'board.commento', 'board.commento.menzione.poi', 'board.commento.creato', 'BOARD.COMMENTO.MENZIONE'];

        expect(titoloDellaNotifica('board.commento.menzione', lingua)).toBe(titolo);
        expect(titolo).not.toBe(diRipiego[lingua]);
        expect(cheNonConosce.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(cheNonConosce.map(() => diRipiego[lingua]));
    });

    // Voce 4626 (R-09 B di zr-backoffice, zr-project-29 01/12): la menzione in un commento di una voce del piano di Project. Non è
    // un evento: il tipo arriva senza `com.zeiras.` davanti. Il titolo è suo, non quello della Board: ogni titolo è un testo diverso.
    it.each<[lingua: 'it' | 'en' | 'es', titolo: string, dellaBoard: string]>([
        ['it', 'Ti hanno menzionato in un commento del piano', 'Ti hanno menzionato in un commento'],
        ['en', 'You were mentioned in a plan comment', 'You were mentioned in a comment'],
        ['es', 'Te han mencionado en un comentario del plan', 'Te han mencionado en un comentario'],
    ])('con la lingua "%s", titoloDellaNotifica dà a `project.commento.menzione` il titolo «%s», non quello della Board; il tipo col prefisso, un pezzo del tipo e il tipo con un pezzo in più restano col titolo di ripiego (voce 4626 · T1.1)', async (lingua, titolo, dellaBoard) => {
        const { titoloDellaNotifica } = await import('./frasi');
        const cheNonConosce = ['com.zeiras.project.commento.menzione', 'project.commento', 'project.commento.menzione.poi', 'project.riga.commento.creato', 'PROJECT.COMMENTO.MENZIONE'];

        expect(titoloDellaNotifica('project.commento.menzione', lingua)).toBe(titolo);
        expect(titoloDellaNotifica('board.commento.menzione', lingua)).toBe(dellaBoard);
        expect(titolo).not.toBe(diRipiego[lingua]);
        expect(cheNonConosce.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(cheNonConosce.map(() => diRipiego[lingua]));
    });

    // v2.25.3: la notifica che il CRM manda quando un consumo porta sotto zero il credito di un pacchetto, con le parole di zr-crm
    // (nota 16079 del #95). Non è un evento: il tipo arriva senza `com.zeiras.` davanti, e l'evento con lo stesso nome non ha un titolo.
    it.each<[lingua: 'it' | 'en' | 'es', titolo: string]>([
        ['it', 'Credito sotto zero: cliente da avvisare'],
        ['en', 'Credit below zero: client to notify'],
        ['es', 'Crédito bajo cero: cliente por avisar'],
    ])('con la lingua "%s", titoloDellaNotifica dà a `crm.acquisto.scoperto` il titolo «%s»; l\'evento col prefisso, un pezzo del tipo, il tipo con un pezzo in più e un altro tipo di un acquisto restano col titolo di ripiego (v2.25.3)', async (lingua, titolo) => {
        const { titoloDellaNotifica } = await import('./frasi');
        const cheNonConosce = ['com.zeiras.crm.acquisto.scoperto', 'crm.acquisto', 'crm.acquisto.scoperto.poi', 'com.zeiras.crm.acquisto.creato', 'CRM.ACQUISTO.SCOPERTO'];

        expect(titoloDellaNotifica('crm.acquisto.scoperto', lingua)).toBe(titolo);
        expect(titolo).not.toBe(diRipiego[lingua]);
        expect(cheNonConosce.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(cheNonConosce.map(() => diRipiego[lingua]));
    });

    // v2.25.4: le due notifiche delle scadenze del CRM, il preavviso e il riepilogo del giorno, con le parole di zr-crm (Decisioni
    // 16179 e 16181 del #95). Non sono eventi: il tipo arriva senza `com.zeiras.` davanti.
    it.each<[lingua: 'it' | 'en' | 'es', preavviso: string, riepilogo: string]>([
        ['it', 'Una scadenza si avvicina', 'Scadenze in preavviso oggi'],
        ['en', 'A deadline is coming up', 'Deadlines coming up today'],
        ['es', 'Se acerca un vencimiento', 'Vencimientos en aviso hoy'],
    ])('con la lingua "%s", titoloDellaNotifica dà a `crm.scadenza.in_preavviso` il titolo «%s» e a `crm.scadenze.riepilogo_del_giorno` «%s»; l\'evento col prefisso, il singolare e il plurale scambiati e un pezzo del tipo restano col titolo di ripiego (v2.25.4)', async (lingua, preavviso, riepilogo) => {
        const { titoloDellaNotifica } = await import('./frasi');
        const cheNonConosce = ['com.zeiras.crm.scadenza.in_preavviso', 'crm.scadenze.in_preavviso', 'crm.scadenza.riepilogo_del_giorno', 'crm.scadenza', 'CRM.SCADENZA.IN_PREAVVISO'];

        expect(titoloDellaNotifica('crm.scadenza.in_preavviso', lingua)).toBe(preavviso);
        expect(titoloDellaNotifica('crm.scadenze.riepilogo_del_giorno', lingua)).toBe(riepilogo);
        expect([preavviso, riepilogo]).not.toContain(diRipiego[lingua]);
        expect(cheNonConosce.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(cheNonConosce.map(() => diRipiego[lingua]));
    });

    // v3.2.2: la modifica che un cliente chiede dal link di un preventivo, con le parole di zr-crm (Decisione 16510 del #95). Non è
    // un evento: il tipo arriva senza `com.zeiras.` davanti, e gli eventi dei preventivi non hanno un titolo.
    it.each<[lingua: 'it' | 'en' | 'es', titolo: string]>([
        ['it', 'Un cliente ha chiesto una modifica al preventivo'],
        ['en', 'A client asked for changes to the quote'],
        ['es', 'Un cliente ha pedido un cambio en el presupuesto'],
    ])('con la lingua "%s", titoloDellaNotifica dà a `crm.preventivo.richiesta` il titolo «%s»; l\'evento col prefisso, la riga della cronologia, un pezzo del tipo e la prima apertura del link restano col titolo di ripiego (v3.2.2)', async (lingua, titolo) => {
        const { titoloDellaNotifica } = await import('./frasi');
        const cheNonConosce = ['com.zeiras.crm.preventivo.richiesta', 'preventivo.richiesta', 'crm.preventivo', 'com.zeiras.crm.preventivo.visto', 'CRM.PREVENTIVO.RICHIESTA'];

        expect(titoloDellaNotifica('crm.preventivo.richiesta', lingua)).toBe(titolo);
        expect(titolo).not.toBe(diRipiego[lingua]);
        expect(cheNonConosce.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(cheNonConosce.map(() => diRipiego[lingua]));
    });

    // Sprint 77 · T3 (zr-backoffice #2596): le schede rimaste senza assegnatario quando una persona lascia il workspace, con le
    // parole di Project Management. Non è un evento: il tipo arriva senza `com.zeiras.` davanti.
    it.each<[lingua: 'it' | 'en' | 'es', titolo: string]>([
        ['it', 'Restano schede senza assegnatario'],
        ['en', 'Some cards have no assignee'],
        ['es', 'Quedan tarjetas sin asignar'],
    ])('con la lingua "%s", titoloDellaNotifica dà a `board.schede.senza_assegnatario` il titolo «%s»; il tipo col prefisso, un pezzo del tipo e la scheda al singolare restano col titolo di ripiego (sprint 77 · T3.1)', async (lingua, titolo) => {
        const { titoloDellaNotifica } = await import('./frasi');
        const cheNonConosce = ['com.zeiras.board.schede.senza_assegnatario', 'board.schede', 'schede.senza_assegnatario', 'board.scheda.senza_assegnatario', 'BOARD.SCHEDE.SENZA_ASSEGNATARIO'];

        expect(titoloDellaNotifica('board.schede.senza_assegnatario', lingua)).toBe(titolo);
        expect(titolo).not.toBe(diRipiego[lingua]);
        expect(cheNonConosce.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(cheNonConosce.map(() => diRipiego[lingua]));
    });

    // Sprint 74 (zr-backoffice-55, 26/10; Decisione di zr-pm: la scadenza di una scheda è divisa in due tipi): il promemoria di
    // una To-do e la scheda che scade domani o oggi, con le parole di Project Management, e l'invito accettato. Non sono eventi:
    // il tipo arriva senza `com.zeiras.` davanti.
    it.each<[lingua: 'it' | 'en' | 'es', titoli: [promemoria: string, domani: string, oggi: string, invito: string]]>([
        ['it', ['Promemoria: hai una cosa da fare', 'Una scheda scade domani', 'Una scheda scade oggi', 'Il tuo invito è stato accettato']],
        ['en', ['Reminder: you have something to do', 'A card is due tomorrow', 'A card is due today', 'Your invitation was accepted']],
        ['es', ['Recordatorio: tienes algo que hacer', 'Una tarjeta vence mañana', 'Una tarjeta vence hoy', 'Tu invitación fue aceptada']],
    ])('con la lingua "%s", titoloDellaNotifica dà il titolo del promemoria di una To-do, delle due scadenze di una scheda e dell\'invito accettato; il tipo col prefisso, la scadenza non divisa e un pezzo del tipo restano col titolo di ripiego (sprint 74, zr-backoffice-55)', async (lingua, titoli) => {
        const { titoloDellaNotifica } = await import('./frasi');
        const tipi = ['board.todo.promemoria', 'board.scheda.scade_domani', 'board.scheda.scade_oggi', 'io.invito.accettato'];
        const cheNonConosce = ['com.zeiras.board.todo.promemoria', 'com.zeiras.io.invito.accettato', 'board.scheda.scade', 'board.todo', 'io.invito', 'invito.accettato'];

        expect(tipi.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(titoli);
        expect(titoli).not.toContain(diRipiego[lingua]);
        expect(cheNonConosce.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(cheNonConosce.map(() => diRipiego[lingua]));
    });

    // v4.12.0 (#2791, zr-board-6b): il Gate deciso ha un titolo solo, senza l'esito; i titoli per esito sono un lavoro a parte.
    it.each<[lingua: 'it' | 'en' | 'es', titolo: string]>([
        ['it', 'Gate deciso'],
        ['en', 'Gate decided'],
        ['es', 'Gate decidido'],
    ])('con la lingua "%s", titoloDellaNotifica dà a `board.gate.deciso` il titolo «%s»; il tipo col prefisso, un pezzo del tipo e un esito dopo il tipo restano col titolo di ripiego (v4.12.0)', async (lingua, titolo) => {
        const { titoloDellaNotifica } = await import('./frasi');
        const cheNonConosce = ['com.zeiras.board.gate.deciso', 'board.gate', 'gate.deciso', 'board.gate.deciso.approvato', 'BOARD.GATE.DECISO'];

        expect(titoloDellaNotifica('board.gate.deciso', lingua)).toBe(titolo);
        expect(titolo).not.toBe(diRipiego[lingua]);
        expect(cheNonConosce.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(cheNonConosce.map(() => diRipiego[lingua]));
    });

    // Voce 3569 (zr-backoffice-ea e zr-cashflow-47, 09/11): i due avvisi di Finanze che arrivano alla campanella, con le parole di
    // Finanze. Non sono eventi: il tipo arriva senza `com.zeiras.` davanti, al singolare (`flow.avviso.`), e gli altri due avvisi di
    // Finanze (`spesa_fuori_dal_solito`, `estratto_fermo`) non arrivano alla campanella.
    it.each<[lingua: 'it' | 'en' | 'es', titoli: [saldo: string, addebito: string]]>([
        ['it', ['Nei prossimi 30 giorni i soldi non bastano', 'Un addebito atteso non è ancora arrivato']],
        ['en', ["Money won't last the next 30 days", "An expected charge hasn't arrived yet"]],
        ['es', ['El dinero no alcanza para los próximos 30 días', 'Un cargo esperado todavía no ha llegado']],
    ])('con la lingua "%s", titoloDellaNotifica dà ai due avvisi di Finanze i loro titoli, non scambiati; il tipo col prefisso, al plurale, un pezzo del tipo e gli avvisi che non arrivano alla campanella restano col titolo di ripiego (voce 3569 · T1.1, T1.2)', async (lingua, titoli) => {
        const { titoloDellaNotifica } = await import('./frasi');
        const tipi = ['flow.avviso.saldo_non_basta', 'flow.avviso.addebito_non_arrivato'];
        const cheNonConosce = ['com.zeiras.flow.avviso.saldo_non_basta', 'flow.avvisi.saldo_non_basta', 'flow.avvisi.addebito_non_arrivato', 'flow.avviso', 'avviso.saldo_non_basta', 'flow.avviso.spesa_fuori_dal_solito', 'flow.avviso.estratto_fermo'];

        expect(tipi.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(titoli);
        expect(titoli).not.toContain(diRipiego[lingua]);
        expect(cheNonConosce.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(cheNonConosce.map(() => diRipiego[lingua]));
    });

    // Voce 4325 (zr-backoffice 4310, Decisione 28599 di zr-pm-a0, 24/11): i crediti degli assistenti dell'azienda sono finiti. Non è un
    // evento del contratto: il tipo arriva senza `com.zeiras.` davanti e con `dati` vuoto, e il titolo è fisso, mai dai dati.
    it.each<[lingua: 'it' | 'en' | 'es', titolo: string]>([
        ['it', "I crediti degli assistenti sono finiti: si fermano finché l'azienda non li ricarica"],
        ['en', 'Assistant credits have run out: assistants are paused until the company tops up'],
        ['es', 'Se han agotado los créditos de los asistentes: se detienen hasta que la empresa recargue'],
    ])('con la lingua "%s", titoloDellaNotifica dà ai crediti degli assistenti finiti il loro titolo, anche con un testo nei dati; il tipo col prefisso, un pezzo del tipo o i crediti che non sono finiti restano col titolo di ripiego (voce 4325 · T1.1)', async (lingua, titolo) => {
        const { titoloDellaNotifica, rigaDellaNotifica } = await import('./frasi');
        const cheNonConosce = ['com.zeiras.assistenti.crediti.finiti', 'assistenti.crediti', 'crediti.finiti', 'assistenti.credito.finito', 'assistenti.crediti.ricaricati'];

        expect(titoloDellaNotifica('assistenti.crediti.finiti', lingua)).toBe(titolo);
        expect(titolo).not.toBe(diRipiego[lingua]);
        expect(cheNonConosce.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(cheNonConosce.map(() => diRipiego[lingua]));
        expect(JSON.stringify(rigaDellaNotifica({ tipo: 'assistenti.crediti.finiti', dati: { testo: 'Testo mandato dal backoffice' } }, lingua))).not.toContain('Testo mandato dal backoffice');
    });

    // v5.32.1 (zr-backoffice-bb e zr-project-29, 03/12, U4 di Project; titoli approvati da zr-pm-a6): sette notifiche di Project coi
    // titoli loro, senza chi e mai dai dati; il Gate deciso e la richiesta decisa dicono anche l'esito, che arriva in `dati.esito`.
    it.each<[lingua: 'it' | 'en' | 'es', titoli: string[], perEsito: string[]]>([
        ['it', ['Un gate del piano aspetta la tua approvazione', 'Gate del piano deciso', 'Una richiesta di modifica aspetta la tua decisione', 'Richiesta di modifica decisa', 'Una decisione è stata registrata a tuo nome', 'Una nomina del progetto è stata sostituita', 'Promemoria su una voce del piano'],
            ['Gate del piano approvato', 'Gate del piano approvato con prescrizioni', 'Gate del piano respinto', 'Richiesta di modifica autorizzata', 'Richiesta di modifica autorizzata con modifiche', 'Richiesta di modifica differita', 'Richiesta di modifica rifiutata']],
        ['en', ['A plan gate is waiting for your approval', 'Plan gate decided', 'A change request is waiting for your decision', 'Change request decided', 'A decision was recorded on your behalf', 'A project appointment was replaced', 'Reminder for a plan item'],
            ['Plan gate approved', 'Plan gate approved with prescriptions', 'Plan gate rejected', 'Change request authorised', 'Change request authorised with changes', 'Change request deferred', 'Change request rejected']],
        ['es', ['Un gate del plan espera tu aprobación', 'Gate del plan decidido', 'Una solicitud de cambio espera tu decisión', 'Solicitud de cambio decidida', 'Se registró una decisión en tu nombre', 'Se sustituyó un nombramiento del proyecto', 'Recordatorio de un elemento del plan'],
            ['Gate del plan aprobado', 'Gate del plan aprobado con prescripciones', 'Gate del plan rechazado', 'Solicitud de cambio autorizada', 'Solicitud de cambio autorizada con cambios', 'Solicitud de cambio aplazada', 'Solicitud de cambio rechazada']],
    ])('con la lingua "%s", titoloDellaNotifica e rigaDellaNotifica danno alle sette notifiche di Project i loro titoli, senza chi, e al Gate deciso e alla richiesta decisa quello del loro esito; il tipo col prefisso, un esito che non c\'è o quello del Gate della Board restano sul titolo del tipo (v5.32.1)', async (lingua, titoli, perEsito) => {
        const { titoloDellaNotifica, rigaDellaNotifica } = await import('./frasi');
        const esiti: [tipo: string, esito: string][] = [
            ...['approvato', 'approvato_con_prescrizioni', 'respinto'].map((esito): [string, string] => ['project.gate.deciso', esito]),
            ...['autorizzata', 'autorizzata_con_modifiche', 'differita', 'rifiutata'].map((esito): [string, string] => ['project.richiesta.decisa', esito]),
        ];

        expect(PROJECT_SENZA_CHI.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(titoli);
        // Dalla voce 5140 chi chiede entra nel titolo (`notificationTitleIn`, provata nel suo blocco): qui la notifica senza nomi, col titolo del tipo e sotto cosa fare.
        expect(PROJECT_SENZA_CHI.map((tipo) => rigaDellaNotifica({ tipo, dati: { progetto_id: '01JD0000000000000000000000' } }, lingua).titolo)).toStrictEqual(titoli);
        // I tre tipi che non hanno chi (il gate e la richiesta decisi hanno il decisore, il promemoria nessuno): col solo autore restano sul titolo del tipo.
        const senzaFraseConChi = ['project.gate.deciso', 'project.richiesta.decisa', 'project.promemoria'];
        expect(senzaFraseConChi.map((tipo) => rigaDellaNotifica({ tipo, autore_nome: 'Giulia Bianchi' }, lingua).titolo)).toStrictEqual(senzaFraseConChi.map((tipo) => titoli[PROJECT_SENZA_CHI.indexOf(tipo)]));
        expect(esiti.map(([tipo, esito]) => rigaDellaNotifica({ tipo, dati: { esito } }, lingua).titolo)).toStrictEqual(perEsito);
        expect(new Set([...titoli, ...perEsito, diRipiego[lingua]]).size).toBe(15);
        expect(rigaDellaNotifica({ tipo: 'project.gate.deciso', dati: { esito: 'con_prescrizioni' } }, lingua).titolo).toBe(titoli[1]);
        expect(rigaDellaNotifica({ tipo: 'project.richiesta.decisa', dati: { esito: 'approvato' } }, lingua).titolo).toBe(titoli[3]);
        expect(rigaDellaNotifica({ tipo: 'project.decisione.registrata_a_nome', dati: { oggetto: 'gate', esito: 'approvato' } }, lingua).titolo).toBe(titoli[4]);
        expect(PROJECT_SENZA_CHI.map((tipo) => titoloDellaNotifica(`com.zeiras.${tipo}`, lingua))).toStrictEqual(PROJECT_SENZA_CHI.map(() => diRipiego[lingua]));
        expect(titoloDellaNotifica('project.gate', lingua)).toBe(diRipiego[lingua]);
    });

    // Voce 4630 (zr-backoffice-bb, 01/12, U1 di Project): qualcuno prova codici sbagliati per un invito, oltre i 50 tentativi per
    // l'email invitata; la riceve chi l'ha mandato. Non è un evento del contratto: il tipo arriva senza `com.zeiras.` e con `dati`
    // vuoto, e il titolo è fisso, senza chi, mai dai dati.
    it.each<[lingua: 'it' | 'en' | 'es', titolo: string]>([
        ['it', 'Qualcuno sta provando codici sbagliati per un tuo invito'],
        ['en', 'Someone is trying wrong codes for one of your invitations'],
        ['es', 'Alguien está probando códigos incorrectos para una de tus invitaciones'],
    ])('con la lingua "%s", titoloDellaNotifica dà ai codici sbagliati per un invito il loro titolo, senza chi e anche con un testo nei dati; il tipo col prefisso o un pezzo del tipo restano col titolo di ripiego (voce 4630 · T1.1)', async (lingua, titolo) => {
        const { titoloDellaNotifica, rigaDellaNotifica } = await import('./frasi');
        const cheNonConosce = ['com.zeiras.io.invito.codici_sbagliati', 'io.invito.codici', 'invito.codici_sbagliati', 'io.invito.codice_sbagliato'];

        expect(titoloDellaNotifica('io.invito.codici_sbagliati', lingua)).toBe(titolo);
        expect(titolo).not.toBe(diRipiego[lingua]);
        expect(titolo).not.toBe(titoloDellaNotifica('io.invito.accettato', lingua));
        expect(cheNonConosce.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(cheNonConosce.map(() => diRipiego[lingua]));
        expect(rigaDellaNotifica({ tipo: 'io.invito.codici_sbagliati', autore_nome: 'Giulia Bianchi', dati: { testo: 'Testo mandato dal backoffice' } }, lingua)).toStrictEqual({ titolo });
    });

    // Sprint 114 · T2 (voce #3302): dalla v4.16.0 il titolo del Gate dice com'è stato deciso, dall'esito che la parte server passa
    // (`esito`) o, in una pagina che legge le notifiche dal backoffice, da `dati.esito`. Le parole sono quelle di zr-board (`gate.esito.*`).
    const DEL_GATE: Record<'it' | 'en' | 'es', [esito: string, titolo: string][]> = {
        it: [['approvato', 'Gate approvato'], ['con_prescrizioni', 'Gate approvato con prescrizioni'], ['respinto', 'Gate respinto']],
        es: [['approvato', 'Gate aprobado'], ['con_prescrizioni', 'Gate aprobado con prescripciones'], ['respinto', 'Gate rechazado']],
        en: [['approvato', 'Gate approved'], ['con_prescrizioni', 'Gate approved with prescriptions'], ['respinto', 'Gate rejected']],
    };
    const frasiDellaLingua = { it: frasiItaliane, es: frasiSpagnole, en: frasiInglesi } as Record<'it' | 'en' | 'es', FrasiDelleNotifiche>;

    it.each(['it', 'es', 'en'] as const)('con la lingua "%s" nel pannello il Gate deciso ha il titolo del suo esito: approvato, con prescrizioni, respinto (sprint 114 · T2.1)', (lingua) => {
        const titoli = DEL_GATE[lingua].map(([esito]) => rigaConLeFrasi(frasiDellaLingua[lingua], { tipo: 'board.gate.deciso', esito, autore_nome: 'Giulia Bianchi', risorsa_nome: 'Lancio corso' }, lingua).titolo);

        expect(titoli).toStrictEqual(DEL_GATE[lingua].map(([, titolo]) => titolo));
        expect(new Set(titoli).size).toBe(3);
    });

    it.each(['it', 'es', 'en'] as const)('con la lingua "%s" il Gate senza esito, con un esito che zr-core non ha o che non è un testo, ha il titolo di prima; un esito non cambia il titolo di un altro tipo (sprint 114 · T2.2)', (lingua) => {
        const diPrima = frasiDellaLingua[lingua]['notificationTitle.board.gate.deciso'];
        // Un esito che non è un testo lo ferma chi chiama (la parte server, `./frasi`): T2.3.
        const esiti: unknown[] = [undefined, null, '', 'in_approvazione', 'in_preparazione', 'uat_ignoto', 'APPROVATO', 'approvato.poi', 42, { esito: 'approvato' }];

        expect(diPrima).toBeTruthy();
        expect(esiti.map((esito) => rigaConLeFrasi(frasiDellaLingua[lingua], { tipo: 'board.gate.deciso', esito }, lingua).titolo)).toStrictEqual(esiti.map(() => diPrima));
        expect(rigaConLeFrasi(frasiDellaLingua[lingua], { tipo: 'board.todo.promemoria', esito: 'approvato' }, lingua).titolo).toBe(frasiDellaLingua[lingua]['notificationTitle.board.todo.promemoria']);
        expect(rigaConLeFrasi(frasiDellaLingua[lingua], { tipo: 'com.zeiras.uat.ignoto', esito: 'approvato' }, lingua).titolo).toBe(diRipiego[lingua]);
        // Una frase per esito vuota non è un titolo: resta quello del tipo.
        expect(rigaConLeFrasi({ 'notificationTitle.uat.tipo': 'UAT titolo', 'notificationTitleOutcome.uat.tipo.si': '' }, { tipo: 'uat.tipo', esito: 'si' }, lingua).titolo).toBe('UAT titolo');
    });

    it.each(['it', 'es', 'en'] as const)('con la lingua "%s" rigaDellaNotifica e titoloDellaNotifica, per le pagine, danno il titolo dell\'esito, da `esito` o da `dati.esito` (sprint 114 · T2.3)', async (lingua) => {
        const { rigaDellaNotifica, titoloDellaNotifica } = await import('./frasi');

        for (const [esito, titolo] of DEL_GATE[lingua]) {
            expect(rigaDellaNotifica({ tipo: 'board.gate.deciso', dati: { id: 'uat-gate-1', board_id: 'uat-board-1', esito } }, lingua).titolo).toBe(titolo);
            expect(rigaDellaNotifica({ tipo: 'board.gate.deciso', esito }, lingua).titolo).toBe(titolo);
            expect(titoloDellaNotifica('board.gate.deciso', lingua, esito)).toBe(titolo);
        }
        expect(rigaDellaNotifica({ tipo: 'board.gate.deciso', dati: null }, lingua).titolo).toBe(frasiDellaLingua[lingua]['notificationTitle.board.gate.deciso']);
        expect(rigaDellaNotifica({ tipo: 'board.gate.deciso', dati: 'respinto' }, lingua).titolo).toBe(frasiDellaLingua[lingua]['notificationTitle.board.gate.deciso']);
        // Un esito col punto non si incastra col tipo: `board.gate` col suo «deciso.approvato» resta un tipo che zr-core non ha.
        expect(rigaDellaNotifica({ tipo: 'board.gate', dati: { esito: 'deciso.approvato' } }, lingua).titolo).toBe(diRipiego[lingua]);
        expect(titoloDellaNotifica('board.gate', lingua, 'deciso.approvato')).toBe(diRipiego[lingua]);
        for (const fuori of [['respinto'], { toString: () => 'respinto' }, 42, 'RESPINTO', 'respinto\n', 'a'.repeat(41)]) {
            expect(rigaDellaNotifica({ tipo: 'board.gate.deciso', esito: fuori }, lingua).titolo).toBe(frasiDellaLingua[lingua]['notificationTitle.board.gate.deciso']);
            expect(rigaDellaNotifica({ tipo: 'board.gate.deciso', dati: { esito: fuori } }, lingua).titolo).toBe(frasiDellaLingua[lingua]['notificationTitle.board.gate.deciso']);
            expect(titoloDellaNotifica('board.gate.deciso', lingua, fuori)).toBe(frasiDellaLingua[lingua]['notificationTitle.board.gate.deciso']);
        }
    });

    it('ogni titolo per esito (`notificationTitleOutcome.<tipo>.<esito>`) è di un tipo che ha il suo titolo, e le tre lingue hanno gli stessi (sprint 114 · T2.4)', () => {
        const perEsito = (frasi: object) => Object.keys(frasi).filter((chiave) => chiave.startsWith('notificationTitleOutcome.')).sort();

        expect(perEsito(frasiItaliane)).toStrictEqual(['notificationTitleOutcome.board.gate.deciso.approvato', 'notificationTitleOutcome.board.gate.deciso.con_prescrizioni', 'notificationTitleOutcome.board.gate.deciso.respinto', ...['approvato', 'approvato_con_prescrizioni', 'respinto'].map((esito) => `notificationTitleOutcome.project.gate.deciso.${esito}`), ...['autorizzata', 'autorizzata_con_modifiche', 'differita', 'rifiutata'].map((esito) => `notificationTitleOutcome.project.richiesta.decisa.${esito}`)]);
        expect(perEsito(frasiSpagnole)).toStrictEqual(perEsito(frasiItaliane));
        expect(perEsito(frasiInglesi)).toStrictEqual(perEsito(frasiItaliane));
        for (const frasi of [frasiItaliane, frasiSpagnole, frasiInglesi] as FrasiDelleNotifiche[]) {
            for (const chiave of perEsito(frasi)) {
                const tipo = chiave.slice('notificationTitleOutcome.'.length).replace(/\.[a-z_]+$/, '');
                expect([chiave, typeof frasi[`notificationTitle.${tipo}`], typeof frasi[chiave as `notificationTitleOutcome.${string}`]]).toStrictEqual([chiave, 'string', 'string']);
                // Il titolo per esito è l'ultimo ripiego (`rigaConLeFrasi`): un tipo con le frasi con chi, che cosa o la data non lo userebbe mai.
                expect([chiave, ...['Who', 'WhoWhat', 'When', 'WhatWhen'].map((famiglia) => frasi[`notificationTitle${famiglia}.${tipo}` as `notificationTitleWho.${string}`])]).toStrictEqual([chiave, undefined, undefined, undefined, undefined]);
            }
        }
    });

    it.each(['it', 'es', 'en'] as const)('con la lingua "%s", titoloDellaNotifica dà il titolo di ripiego a un tipo che zr-core non conosce, vuoto, mancante o che non è un testo: mai il codice del tipo, mai un testo vuoto (sprint 16 · T5.2)', async (lingua) => {
        const { titoloDellaNotifica } = await import('./frasi');
        const tipi: unknown[] = [
            // Un tipo che il contratto non ha ancora, e uno che ha solo il nome di un altro davanti o dietro.
            'com.zeiras.crm.contatto.creato', 'com.zeiras.board.scheda', 'com.zeiras.board.scheda.creata.poi', 'COM.ZEIRAS.BOARD.SCHEDA.CREATA', ' com.zeiras.board.scheda.creata',
            // Nomi che ogni oggetto ha, e il vuoto.
            'constructor', '__proto__', 'toString', '',
            // Mancante, e ciò che non è un testo: anche un elenco che, scritto come testo, sarebbe un tipo conosciuto.
            undefined, null, 7, true, ['com.zeiras.board.scheda.creata'], { toString: () => 'com.zeiras.board.scheda.creata' },
        ];

        expect(tipi.map((tipo) => titoloDellaNotifica(tipo, lingua))).toStrictEqual(tipi.map(() => diRipiego[lingua]));
    });

    it('con una lingua che zr-core non ha, titoloDellaNotifica dà l\'inglese, per un tipo conosciuto e per il ripiego; con una variante regionale, la lingua base (sprint 16 · T5.2)', async () => {
        const { titoloDellaNotifica } = await import('./frasi');
        const cheNonHa = ['pt-BR', 'zz', '', 'constructor'];

        expect(cheNonHa.map((lingua) => titoloDellaNotifica('com.zeiras.board.scheda.creata', lingua))).toStrictEqual(cheNonHa.map(() => 'New card'));
        expect(cheNonHa.map((lingua) => titoloDellaNotifica('uat-tipo-ignoto', lingua))).toStrictEqual(cheNonHa.map(() => 'News in the workspace'));
        expect(['it-IT', 'IT', 'es_ES'].map((lingua) => titoloDellaNotifica('com.zeiras.board.scheda.creata', lingua))).toStrictEqual(['Nuova scheda', 'Nuova scheda', 'Nueva tarjeta']);
        expect(['it-IT', 'IT', 'es_ES'].map((lingua) => titoloDellaNotifica(undefined, lingua))).toStrictEqual(['Novità nel workspace', 'Novità nel workspace', 'Novedades en el workspace']);
    });

    // Sprint 20 · T1.8 (review della PR #24, R1): la seconda riga di una notifica è il nome della cosa, che il backoffice dà in
    // `risorsa_nome`. Per una notifica su un'app dà il codice dell'app: il nome lo dicono il registro e le lingue, come per `app`.
    it.each([
        ['it', 'Board', 'Report', 'Contenuti'],
        ['es', 'Board', 'Informes', 'Contenidos'],
        ['en', 'Board', 'Reports', 'Content'],
        // Una variante regionale prende la lingua base; una lingua che zr-core non ha, l'inglese.
        ['es_ES', 'Board', 'Informes', 'Contenidos'],
        ['fr', 'Board', 'Reports', 'Content'],
    ] as const)('risorsaDellaNotifica, dall\'ingresso del pacchetto, con la lingua "%s": per una notifica su un\'app (un tipo `com.zeiras.app.…`) dà il nome che il prodotto ha nella lingua, mai il codice, e niente se il registro non ha quel codice; per ogni altro tipo dà `risorsa_nome` com\'è, senza gli spazi intorno (sprint 20 · T1.8)', async (lingua, pm, reports, content) => {
        const { risorsaDellaNotifica } = await import('./frasi');
        const suUnApp = (risorsa_nome: unknown, tipo: unknown = 'com.zeiras.app.modificata') => risorsaDellaNotifica({ tipo, risorsa_nome }, lingua);

        expect([suUnApp('pm'), suUnApp(' reports\n'), suUnApp('content'), suUnApp('crm')]).toStrictEqual([pm, reports, content, 'CRM']);
        // Ogni prodotto del registro ha il suo nome, anche «Presto»; la Dashboard non è un prodotto.
        expect(registro.filter((voce) => voce.id !== 'home').map((voce) => suUnApp(voce.id))).toStrictEqual(registro.filter((voce) => voce.id !== 'home').map((voce) => nomeDellaVoce(voce, lingua)));
        expect([suUnApp('home'), suUnApp('uat-app-nuova'), suUnApp('PM'), suUnApp('Project Management'), suUnApp('pm crm')]).toStrictEqual(Array(5).fill(undefined));
        // Seconda lettura della PR #24, S2: il codice si cerca nel registro, non fra i testi delle lingue né fra i nomi che ogni oggetto ha.
        const prodotti = registro.filter((voce) => voce.id !== 'home').map((voce): string => voce.id);
        const testiCheNonSonoProdotti = Object.keys(italiano).filter((chiave) => !prodotti.includes(chiave));
        expect(testiCheNonSonoProdotti).toEqual(expect.arrayContaining(['dashboard', 'products', 'unread', 'pm.board.board']));
        const nonSonoApp = [...testiCheNonSonoProdotti, 'constructor', 'toString', '__proto__', 'hasOwnProperty'];
        expect(nonSonoApp.map((codice) => suUnApp(codice))).toStrictEqual(nonSonoApp.map(() => undefined));
        // Un tipo della stessa famiglia che zr-core non conosce ancora ha la stessa regola.
        expect([suUnApp('pm', 'com.zeiras.app.uat-nuovo'), suUnApp('uat-app-nuova', 'com.zeiras.app.uat-nuovo')]).toStrictEqual([pm, undefined]);
        // Fuori da quella famiglia «pm» è il nome di una cosa: una cartella, una board, una scheda.
        expect(['com.zeiras.board.cartella.creata', 'com.zeiras.applicazione.uat', 'com.zeiras.app', 'uat.com.zeiras.app.modificata', '', undefined, null, 7].map((tipo) => risorsaDellaNotifica({ tipo, risorsa_nome: ' pm ' }, lingua))).toStrictEqual(Array(8).fill('pm'));
        expect(risorsaDellaNotifica({ tipo: 'com.zeiras.board.board.creata', risorsa_nome: '  UAT Lancio Q4 ' }, lingua)).toBe('UAT Lancio Q4');
    });

    it('risorsaDellaNotifica non dà niente quando il nome non c\'è — `null`, vuoto, di soli spazi, senza la chiave, o un valore che non è un testo — per ogni tipo; e prende una notifica com\'è, del backoffice o della rotta della cornice (sprint 20 · T1.8)', async () => {
        const { risorsaDellaNotifica } = await import('./frasi');
        const senzaNome = [null, undefined, '', ' \t\n ', 0, 7, false, true, ['pm'], { nome: 'pm' }];

        for (const tipo of ['com.zeiras.board.cartella.creata', 'com.zeiras.app.modificata', undefined]) {
            expect(senzaNome.map((risorsa_nome) => risorsaDellaNotifica({ tipo, risorsa_nome }, 'it'))).toStrictEqual(senzaNome.map(() => undefined));
            expect(risorsaDellaNotifica({ tipo }, 'it')).toBeUndefined();
        }
        expect(risorsaDellaNotifica({}, 'it')).toBeUndefined();
        // Le altre chiavi di una notifica non contano: né `app`, né `soggetto`.
        const delBackoffice = { id: 'uat-n1', tipo: 'com.zeiras.app.modificata', app: null, soggetto: '/v1/app/crm', dati: {}, letta_il: null, creata_il: '2026-10-11T07:00:00Z', autore: null, risorsa_nome: 'pm', per_me: null };
        const dellaCornice = { id: 'uat-n2', creata_il: '2026-10-11T07:00:00Z', letta: false, app: 'crm', tipo: 'com.zeiras.board.scheda.creata', autore_nome: null, risorsa_nome: 'UAT Scrivere il brief', per_me: null };
        expect([risorsaDellaNotifica(delBackoffice, 'it'), risorsaDellaNotifica(dellaCornice, 'it')]).toStrictEqual(['Board', 'UAT Scrivere il brief']);
    });

    // Sprint 17 · T1 (voce #1481): i due testi che il pulsante «Segna tutte come lette» ha mentre la richiesta è in corso e quando
    // ne restano sono chiavi di zr-core, non valori cambiati a `markAllRead`, che è dell'`AppShell` e resta com'è in ogni lingua.
    it('i due testi del pulsante delle notifiche sono chiavi di zr-core nelle tre lingue, e `markAllRead` resta il testo di prima; in una lingua che zr-core non ha sono in inglese (sprint 17 · T1.6)', () => {
        expect([italiano, spagnolo, inglese].map((file) => [file.markingAllRead, file.markRestRead])).toStrictEqual([
            ['Segno…', 'Segna le altre'],
            ['Marcando…', 'Marcar las demás'],
            ['Marking…', 'Mark the rest'],
        ]);
        expect([italiano, spagnolo, inglese].map((file) => file.markAllRead)).toStrictEqual(['Segna tutte come lette', 'Marcar todas como leídas', 'Mark all as read']);

        // Una lingua che ha solo il testo dell'`AppShell`: i due di zr-core li prende dall'inglese, e il suo resta suo.
        const tedesco = caricaLingue({ '../lingue/de.json': { markAllRead: 'Alle als gelesen markieren' } }).testi('de');
        expect([tedesco.markAllRead, tedesco.markingAllRead, tedesco.markRestRead]).toStrictEqual(['Alle als gelesen markieren', 'Marking…', 'Mark the rest']);
        expect([testi('pt-BR').markingAllRead, testi('pt-BR').markRestRead]).toStrictEqual(['Marking…', 'Mark the rest']);
    });

    // Sprint 22 · T2 (voce #1712): ciò che l'avviso della cornice dice quando l'ultima non letta è stata letta. Con un numero
    // dice il nome della campanella, coi testi dell'`AppShell`; a zero quel nome non ha un numero da dire, e il testo è di zr-core.
    it('il testo dell\'avviso senza non lette è una chiave di zr-core nelle tre lingue, e in una lingua che zr-core non ha è in inglese (sprint 22 · T2.6)', () => {
        expect([italiano, spagnolo, inglese].map((file) => file.unreadNone)).toStrictEqual(['Nessuna notifica non letta', 'Ninguna notificación sin leer', 'No unread notifications']);
        expect(['it', 'es', 'en', 'pt-BR'].map((lingua) => testi(lingua).unreadNone)).toStrictEqual(['Nessuna notifica non letta', 'Ninguna notificación sin leer', 'No unread notifications', 'No unread notifications']);

        const tedesco = caricaLingue({ '../lingue/de.json': { notifications: 'Benachrichtigungen' } }).testi('de');
        expect([tedesco.notifications, tedesco.unreadNone]).toStrictEqual(['Benachrichtigungen', 'No unread notifications']);
    });

    // Sprint 24 · T2 (voce #1745): i testi di chi non ha accettato i documenti legali in vigore. Titolo, frase e pulsante
    // dell'avviso sopra la pagina, e la frase di campanella e ricerca spente: nessuno nomina un documento.
    it('i quattro testi di chi non ha accettato i documenti legali sono chiavi di zr-core nelle tre lingue, nei file degli avvisi e non fra i testi della cornice, e in una lingua che zr-core non ha sono in inglese (sprint 24 · T2.4; dalla v3.7.0 nel pezzo degli avvisi)', () => {
        const chiavi = ['acceptanceTitle', 'acceptanceText', 'acceptanceAction', 'acceptanceOff'] as const;
        const inInglese = ['There are documents to accept', 'To use Zeiras you need to accept the legal documents in force. Until then modules, notifications and search stay off.', 'Go to the documents', 'Not available until you accept the documents.'];
        expect([avvisiItaliani, avvisiSpagnoli, avvisiInglesi].map((file: Record<string, string>) => chiavi.map((chiave) => file[chiave]))).toStrictEqual([
            ['Ci sono documenti da accettare', 'Per usare Zeiras devi accettare i documenti legali in vigore. Fino ad allora moduli, notifiche e ricerca restano spenti.', 'Vai ai documenti', 'Non disponibile finché non accetti i documenti.'],
            ['Hay documentos por aceptar', 'Para usar Zeiras tienes que aceptar los documentos legales vigentes. Hasta entonces los módulos, las notificaciones y la búsqueda quedan desactivados.', 'Ir a los documentos', 'No disponible hasta que aceptes los documentos.'],
            inInglese,
        ]);
        expect(chiavi.map((chiave) => testiDegliAvvisi('pt-BR')[chiave])).toStrictEqual(inInglese);
        expect(chiavi.map((chiave) => testiDegliAvvisi('it-IT')[chiave])).toStrictEqual(chiavi.map((chiave) => avvisiItaliani[chiave]));
        expect([testiDegliAvvisi('es_ES').downTitle, testiDegliAvvisi('IT').downOff]).toStrictEqual([avvisiSpagnoli.downTitle, avvisiItaliani.downOff]);
        expect([italiano, spagnolo, inglese].map((file) => chiavi.filter((chiave) => chiave in file))).toStrictEqual([[], [], []]);
    });

    // Sprint 28 · T4 (voce #1828): «Salta al contenuto», il primo elemento della cornice da tastiera. L'`AppShell` non ha un
    // testo per lui: è una chiave di zr-core.
    it('il testo di «Salta al contenuto» è una chiave di zr-core nelle tre lingue, e in una lingua che zr-core non ha è in inglese (sprint 28 · T4.1)', () => {
        expect([italiano, spagnolo, inglese].map((file: Record<string, string>) => file.skipToContent)).toStrictEqual(['Salta al contenuto', 'Saltar al contenido', 'Skip to content']);
        expect([testi('it').skipToContent, testi('es').skipToContent, testi('pt-BR').skipToContent]).toStrictEqual(['Salta al contenuto', 'Saltar al contenido', 'Skip to content']);

        // Una lingua che ha solo un testo dell'`AppShell`: quello di zr-core lo prende dall'inglese.
        const tedesco = caricaLingue({ '../lingue/de.json': { notifications: 'Benachrichtigungen' } }).testi('de');
        expect([tedesco.notifications, tedesco.skipToContent]).toStrictEqual(['Benachrichtigungen', 'Skip to content']);
    });

    // Sprint 25 · T4 (voce #1639): il segnaposto del campo di ricerca e l'invito sotto il campo dicono le fonti della ricerca nel
    // workspace — i tipi di risorsa dei moduli attivi —, col nome da elenco che la lingua ha per ogni tipo. Senza fonti restano
    // due testi corti, che non promettono niente. I puntini del segnaposto sono il carattere «…».
    // Sprint 27 · T7 (voce #1810): il segnaposto è uno solo, uguale in ogni workspace e in ogni modulo, e non nomina più le
    // fonti: le dice l'invito. La chiave resta (`searchPlaceholderSources`: il segnaposto di una ricerca che ha delle fonti),
    // senza il posto dell'elenco; quello corto resta a chi non ha fonti, cioè a chi non ha accettato i documenti legali.
    it('i due testi della ricerca senza fonti, il segnaposto unico e l\'invito che nomina le fonti sono nelle tre lingue, e in una lingua che zr-core non ha sono in inglese (sprint 25 · T4.3; sprint 27 · T7.1)', () => {
        const chiavi = ['searchPlaceholder', 'searchHint', 'searchPlaceholderSources', 'searchHintSources'] as const;
        const inInglese = ['Search…', 'Type at least 2 characters.', 'Search the workspace…', 'Search {sources}: type at least 2 characters.'];
        expect([italiano, spagnolo, inglese].map((file: Record<string, string>) => chiavi.map((chiave) => file[chiave]))).toStrictEqual([
            ['Cerca…', 'Scrivi almeno 2 caratteri.', 'Cerca nel workspace…', 'Cerca {sources}: scrivi almeno 2 caratteri.'],
            ['Busca…', 'Escribe al menos 2 caracteres.', 'Busca en el workspace…', 'Busca {sources}: escribe al menos 2 caracteres.'],
            inInglese,
        ]);
        expect(chiavi.map((chiave) => testi('pt-BR')[chiave])).toStrictEqual(inInglese);
    });

    it.each<[lingua: string, file: Record<string, string>]>([
        ['it', italiano],
        ['en', inglese],
        ['es', spagnolo],
    ])('con la lingua "%s", l\'invito che nomina le fonti ha una volta sola il posto dell\'elenco, il segnaposto unico e i due testi senza fonti non lo hanno, nessuno dei quattro nomina una fonte, e i due segnaposto finiscono coi puntini (sprint 25 · T4.3; sprint 27 · T7.5)', (_lingua, file) => {
        const volte = (testo: string | undefined, parola: string) => (testo ?? '').toLowerCase().split(parola.toLowerCase()).length - 1;
        const daElenco = tipiDelRegistro.map((tipo) => file[`searchSource.${tipo}`] ?? '?');

        expect([volte(file['searchPlaceholderSources'], '{sources}'), volte(file['searchHintSources'], '{sources}')]).toStrictEqual([0, 1]);
        expect([volte(file['searchPlaceholder'], '{'), volte(file['searchHint'], '{'), volte(file['searchPlaceholderSources'], '{')]).toStrictEqual([0, 0, 0]);
        expect(daElenco.filter((nome) => volte(`${file['searchPlaceholder']} ${file['searchHint']} ${file['searchPlaceholderSources']} ${file['searchHintSources']}`, nome) > 0)).toStrictEqual([]);
        // I puntini in fondo sono il carattere «…», non tre punti.
        for (const segnaposto of [file['searchPlaceholder'] ?? '', file['searchPlaceholderSources'] ?? '']) {
            expect([segnaposto.endsWith('…'), segnaposto.includes('.')]).toStrictEqual([true, false]);
        }
    });

    it.each<[lingua: string, file: Record<string, string>, gruppi: string[], daElenco: string[]]>([
        // Dallo sprint 27 il primo è il membro del workspace, che nel registro sta nella voce della Dashboard (T1.3).
        ['it', italiano, ['Membri', 'Schede', 'Board', 'Aree', 'Contatti', 'Aziende', 'Opportunità'], ['membri', 'schede', 'board', 'aree', 'contatti', 'aziende', 'opportunità']],
        ['es', spagnolo, ['Miembros', 'Tarjetas', 'Tableros', 'Áreas', 'Contactos', 'Empresas', 'Oportunidades'], ['miembros', 'tarjetas', 'tableros', 'áreas', 'contactos', 'empresas', 'oportunidades']],
        ['en', inglese, ['Members', 'Cards', 'Boards', 'Areas', 'Contacts', 'Companies', 'Opportunities'], ['members', 'cards', 'boards', 'areas', 'contacts', 'companies', 'opportunities']],
    ])('con la lingua "%s", ogni tipo di risorsa del registro ha il nome del suo gruppo e il suo nome da elenco, minuscolo: un tipo che entra nel registro senza i suoi testi fa rosso questo caso (sprint 25 · T4.5)', (_lingua, file, gruppi, daElenco) => {
        expect(tipiDelRegistro).toStrictEqual(['home.workspace.membro', 'pm.board.scheda', 'pm.board.board', 'pm.board.cartelle', 'crm.crm.persona', 'crm.crm.organizzazione', 'crm.crm.trattativa']);
        expect(tipiDelRegistro.map((tipo) => file[tipo])).toStrictEqual(gruppi);
        expect(tipiDelRegistro.map((tipo) => file[`searchSource.${tipo}`])).toStrictEqual(daElenco);
        expect(daElenco.map((nome) => nome.toLowerCase())).toStrictEqual(daElenco);
    });

    // Sprint 27 · T1 (voce #1787): la ricerca trova i membri del workspace. Il membro non è di un modulo: la sua pagina è
    // Impostazioni › Membri di app, e nel registro sta nella voce della Dashboard. Il ruolo arriva dal backoffice come codice, mai
    // come testo da mostrare: quali codici, lo dice il registro (`codici`), e il testo di ognuno è delle lingue.
    it('nel registro il membro del workspace è la sola risorsa della voce della Dashboard: icona `user`, la pagina dei membri di app, e per seconda riga il ruolo, coi suoi tre codici, e dallo sprint 119 l\'email, senza codici (sprint 27 · T1.1, sprint 119 · T1.1)', () => {
        expect(registro.filter((voce) => voce.risorse !== undefined).map((voce) => voce.id)).toStrictEqual(['home', 'pm', 'crm']);
        expect(registro.find((voce) => voce.id === 'home')?.risorse).toStrictEqual([
            { tipo: 'workspace.membro', icona: 'user', percorso: '/impostazioni/membri/{id}', contenitore: false, contesto: ['ruolo', 'email'], codici: { ruolo: ['proprietario', 'amministratore', 'membro'] } },
        ]);
        // Il ruolo di un membro è un codice: quello di un contatto del CRM è un testo libero, e resta senza codici. Dallo sprint 28
        // ha dei codici anche l'opportunità, per l'esito (T1.4).
        expect(registro.flatMap((voce) => (voce.risorse ?? []).filter((risorsa) => risorsa.codici !== undefined).map((risorsa) => risorsa.tipo))).toStrictEqual(['workspace.membro', 'crm.trattativa']);
        expect(registro.flatMap((voce) => (voce.risorse ?? []).filter((risorsa) => risorsa.tipo === 'crm.persona').map((risorsa) => risorsa.contesto))).toStrictEqual([['organizzazione', 'ruolo']]);
    });

    // Sprint 28 · T1 (voce #1826): un'opportunità chiusa dice l'esito. Il backoffice dà `esito` come codice — `aperta`, `vinta`,
    // `persa` —, e il registro ne dà alla chiave due soli: `aperta` non è un codice, non ha un testo nelle lingue, ed è così che
    // di un'opportunità aperta non si mostra.
    it('nel registro l\'opportunità ha per seconda riga pipeline, fase ed esito, e dell\'esito i soli due codici di un\'opportunità chiusa: `aperta` non è fra quelli (sprint 28 · T1.4)', () => {
        expect(registro.find((voce) => voce.id === 'crm')?.risorse?.find((risorsa) => risorsa.tipo === 'crm.trattativa')).toStrictEqual(
            { tipo: 'crm.trattativa', icona: 'target', percorso: '/opportunities/{id}', contenitore: false, contesto: ['pipeline', 'fase', 'esito'], codici: { esito: ['vinta', 'persa'] } },
        );
        expect(codiciDelRegistro.filter((codice) => codice.endsWith('.aperta'))).toStrictEqual([]);
        expect([italiano, spagnolo, inglese, ricercaItaliana, ricercaSpagnola, ricercaInglese].flatMap((file) => Object.keys(file).filter((chiave) => chiave.startsWith('searchContext.') && chiave.endsWith('.aperta')))).toStrictEqual([]);
    });

    // Dalla `v3.9.0` (Decisione 18762 di zr-pm) i testi dei codici stanno coi testi del pezzo della ricerca, che è il solo a
    // mostrarli: le lingue della cornice, che stanno nell'ingresso, non ne hanno più nessuno.
    it.each<[lingua: string, file: Record<string, string>, dellaRicerca: Record<string, string>, ruoli: string[]]>([
        ['it', italiano, ricercaItaliana, ['Proprietario', 'Amministratore', 'Membro', 'Vinta', 'Persa']],
        ['es', spagnolo, ricercaSpagnola, ['Propietario', 'Administrador', 'Miembro', 'Ganada', 'Perdida']],
        ['en', inglese, ricercaInglese, ['Owner', 'Admin', 'Member', 'Won', 'Lost']],
    ])('con la lingua "%s", ogni codice che il registro dà a una chiave di `contesto` ha il suo testo, quello della pagina dei membri, nei testi del pezzo della ricerca, e la lingua della cornice non ne ha nessuno (sprint 27 · T1.3; v3.9.0)', (_lingua, file, dellaRicerca, ruoli) => {
        expect(codiciDelRegistro).toStrictEqual([
            'home.workspace.membro.ruolo.proprietario', 'home.workspace.membro.ruolo.amministratore', 'home.workspace.membro.ruolo.membro',
            'crm.crm.trattativa.esito.vinta', 'crm.crm.trattativa.esito.persa',
        ]);
        expect(codiciDelRegistro.map((codice) => (dellaRicerca as Record<string, string>)[`searchContext.${codice}`])).toStrictEqual(ruoli);
        expect(Object.keys(file).filter((chiave) => chiave.startsWith('searchContext.'))).toStrictEqual([]);
    });

    // Sprint 27 · T2 (voce #1787): il membro del workspace non è di un modulo, e il backoffice lo cerca in ogni workspace: è una
    // fonte anche dove nessun modulo è attivo. Nel registro sta nella prima voce, quella della Dashboard, ma fra le fonti viene
    // per ultimo: l'invito nomina prima quelle dei moduli.
    it.each<[caso: string, prodotti: Parameters<typeof fontiDellaRicerca>[0], fonti: (TipoDiRisorsa | TipoDellaRicerca)[]]>([
        ['Project Management attivo e il CRM solo disponibile', { pm: 'attivo', crm: 'disponibile' }, [...diProjectManagement, ...deiMembri]],
        // Nell'ordine del registro, non in quello dei dati.
        ['tutti e due attivi', { crm: 'attivo', pm: 'attivo' }, [...diProjectManagement, ...delCrm, ...deiMembri]],
        ['il CRM attivo e Project Management in arrivo', { pm: 'in_arrivo', crm: 'attivo' }, [...delCrm, ...deiMembri]],
        ['attivi solo moduli senza risorse', { pm: 'disponibile', crm: 'in_arrivo', flow: 'attivo', reports: 'attivo' }, deiMembri],
        // Sprint 74 · T2.5 (voce 2549): Bookings attivo dà i tipi di `fonti` della sua voce, al suo posto nell'ordine del registro;
        // disponibile o in arrivo, niente.
        ['Bookings attivo', { pm: 'disponibile', crm: 'in_arrivo', bookings: 'attivo', reports: 'attivo' }, [...diBookings, ...deiMembri]],
        ['tre moduli attivi', { bookings: 'attivo', crm: 'attivo', pm: 'attivo' }, [...diProjectManagement, ...delCrm, ...diBookings, ...deiMembri]],
        ['Bookings disponibile', { pm: 'attivo', bookings: 'disponibile' }, [...diProjectManagement, ...deiMembri]],
        ['Bookings in arrivo', { bookings: 'in_arrivo' }, deiMembri],
        ['nessun modulo', {}, deiMembri],
        ['uno stato che zr-core non conosce, e uno scritto `undefined`', { pm: 'sospeso', crm: undefined }, deiMembri],
    ])('con %s, le fonti della ricerca sono i tipi di risorsa dei moduli attivi nel workspace, nell\'ordine del registro, e per ultimo il membro del workspace, che c\'è in ogni workspace (sprint 25 · T4.3; sprint 27 · T2.4)', (_caso, prodotti, fonti) => {
        expect(fontiDellaRicerca(prodotti)).toStrictEqual(fonti);
    });

    it.each<[lingua: string, prodotti: Parameters<typeof fontiDellaRicerca>[0], segnaposto: string, invito: string]>([
        ['it', { pm: 'attivo', crm: 'attivo' }, 'Cerca nel workspace…', 'Cerca schede, board, aree, contatti, aziende, opportunità e membri: scrivi almeno 2 caratteri.'],
        ['it', { pm: 'attivo', crm: 'disponibile' }, 'Cerca nel workspace…', 'Cerca schede, board, aree e membri: scrivi almeno 2 caratteri.'],
        ['it', { pm: 'disponibile', crm: 'in_arrivo' }, 'Cerca nel workspace…', 'Cerca membri: scrivi almeno 2 caratteri.'],
        // Sprint 74 · T2.5 (voce 2549): il segnaposto resta quello unico anche con Bookings; l'invito lo nomina solo dov'è attivo.
        ['it', { crm: 'attivo', bookings: 'attivo' }, 'Cerca nel workspace…', 'Cerca contatti, aziende, opportunità, prenotazioni, calendari e membri: scrivi almeno 2 caratteri.'],
        ['it', { crm: 'attivo', bookings: 'disponibile' }, 'Cerca nel workspace…', 'Cerca contatti, aziende, opportunità e membri: scrivi almeno 2 caratteri.'],
        ['es', { bookings: 'attivo' }, 'Busca en el workspace…', 'Busca reservas, calendarios y miembros: escribe al menos 2 caracteres.'],
        ['en', { bookings: 'attivo' }, 'Search the workspace…', 'Search bookings, calendars, and members: type at least 2 characters.'],
        ['es', { pm: 'attivo', crm: 'attivo' }, 'Busca en el workspace…', 'Busca tarjetas, tableros, áreas, contactos, empresas, oportunidades y miembros: escribe al menos 2 caracteres.'],
        ['es', {}, 'Busca en el workspace…', 'Busca miembros: escribe al menos 2 caracteres.'],
        ['en', { pm: 'attivo', crm: 'attivo' }, 'Search the workspace…', 'Search cards, boards, areas, contacts, companies, opportunities, and members: type at least 2 characters.'],
        ['en', {}, 'Search the workspace…', 'Search members: type at least 2 characters.'],
    ])('con la lingua "%s" e i moduli %j, l\'invito nomina i membri dopo le fonti dei moduli attivi, per ultimi, e senza moduli attivi sono la sola fonte, mai l\'invito corto; il segnaposto è lo stesso con qualunque modulo attivo e non nomina nessuna fonte (sprint 27 · T2.4, T7.1, T7.3)', (lingua, prodotti, segnaposto, invito) => {
        expect(testiDellaRicerca(lingua, fontiDellaRicerca(prodotti))).toStrictEqual({ searchPlaceholder: segnaposto, searchHint: invito });
    });

    it.each<[lingua: string, fonti: TipoDiRisorsa[], segnaposto: string, invito: string]>([
        ['it', [], 'Cerca…', 'Scrivi almeno 2 caratteri.'],
        ['it', ['pm.board.scheda'], 'Cerca nel workspace…', 'Cerca schede: scrivi almeno 2 caratteri.'],
        ['it', ['pm.board.scheda', 'pm.board.board'], 'Cerca nel workspace…', 'Cerca schede e board: scrivi almeno 2 caratteri.'],
        ['it', diProjectManagement, 'Cerca nel workspace…', 'Cerca schede, board e aree: scrivi almeno 2 caratteri.'],
        ['it', delCrm, 'Cerca nel workspace…', 'Cerca contatti, aziende e opportunità: scrivi almeno 2 caratteri.'],
        // L'invito le nomina tutte, quante che siano.
        ['it', [...diProjectManagement, ...delCrm], 'Cerca nel workspace…', 'Cerca schede, board, aree, contatti, aziende e opportunità: scrivi almeno 2 caratteri.'],
        ['es', [], 'Busca…', 'Escribe al menos 2 caracteres.'],
        ['es', diProjectManagement, 'Busca en el workspace…', 'Busca tarjetas, tableros y áreas: escribe al menos 2 caracteres.'],
        ['es', [...diProjectManagement, ...delCrm], 'Busca en el workspace…', 'Busca tarjetas, tableros, áreas, contactos, empresas y oportunidades: escribe al menos 2 caracteres.'],
        ['en', [], 'Search…', 'Type at least 2 characters.'],
        ['en', diProjectManagement, 'Search the workspace…', 'Search cards, boards, and areas: type at least 2 characters.'],
        ['en', [...diProjectManagement, ...delCrm], 'Search the workspace…', 'Search cards, boards, areas, contacts, companies, and opportunities: type at least 2 characters.'],
        // Una variante regionale scritta come `Intl` non la accetta: la lingua dell'elenco è quella del file dei testi.
        ['es_ES', diProjectManagement, 'Busca en el workspace…', 'Busca tarjetas, tableros y áreas: escribe al menos 2 caracteres.'],
        // Una lingua che zr-core non ha: tutto in inglese, anche la congiunzione.
        ['pt-BR', diProjectManagement, 'Search the workspace…', 'Search cards, boards, and areas: type at least 2 characters.'],
    ])('con la lingua "%s" e le fonti %j, l\'invito le nomina tutte, con la congiunzione della lingua, e il segnaposto è quello unico, che non ne nomina nessuna; senza fonti i due testi corti (sprint 25 · T4.3; sprint 27 · T7.1, T7.2)', (lingua, fonti, segnaposto, invito) => {
        expect(testiDellaRicerca(lingua, fonti)).toStrictEqual({ searchPlaceholder: segnaposto, searchHint: invito });
    });

    it('i due testi della ricerca non toccano quelli della lingua, che sono di tutti: dopo, `testi` dà ancora i due senza fonti, il segnaposto unico e l\'invito col posto dell\'elenco (sprint 25 · T4.3)', () => {
        testiDellaRicerca('it', diProjectManagement);

        expect([testi('it').searchPlaceholder, testi('it').searchHint, testi('it').searchPlaceholderSources, testi('it').searchHintSources])
            .toStrictEqual(['Cerca…', 'Scrivi almeno 2 caratteri.', 'Cerca nel workspace…', 'Cerca {sources}: scrivi almeno 2 caratteri.']);
    });

    // v5.12.0 (voce 4112, richiesta 295): le fonti unite sono anche la frase del pannello senza risultati, «Qui puoi cercare {sources}.»,
    // che la cornice passa all'`AppShell` come `searchSources` di un nome solo. Deve fallire se l'elenco del pannello non è quello
    // dell'invito, o se senza fonti la frase c'è lo stesso.
    it.each(['it', 'es', 'en', 'pt-BR'])('con la lingua "%s" l\'elenco delle fonti è quello dell\'invito, la frase del pannello ha il posto dell\'elenco una volta, e senza fonti non c\'è elenco (v5.12.0, voce 4112)', (lingua) => {
        const elenco = elencoDelleFonti(lingua, diProjectManagement);
        expect(elenco).toBeTypeOf('string');
        expect(testiDellaRicerca(lingua, diProjectManagement).searchHint).toBe(testi(lingua).searchHintSources.replace('{sources}', () => elenco ?? ''));
        expect(testi(lingua).searchSources.split('{sources}')).toHaveLength(2);
        expect(elencoDelleFonti(lingua, [])).toBeUndefined();
    });

    // Sprint 26 · T5 (voce #1767; lettura della PR #56, R9). L'elenco delle fonti lo scrive `Intl.ListFormat`, e un browser può non
    // averlo anche quando ha il resto di `Intl`: lì l'invito è quello della lingua che non nomina fonti, e niente lancia.
    // Sprint 27 · T7 (voce #1810): il segnaposto non passa più dall'elenco: dove `Intl.ListFormat` manca è quello unico, come
    // dove c'è, e non quello corto, che resta a chi non ha fonti.
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it.each<[lingua: string, corto: string, invito: string, unico: string]>([
        ['it', 'Cerca…', 'Scrivi almeno 2 caratteri.', 'Cerca nel workspace…'],
        ['es', 'Busca…', 'Escribe al menos 2 caracteres.', 'Busca en el workspace…'],
        ['en', 'Search…', 'Type at least 2 characters.', 'Search the workspace…'],
        // Una lingua che zr-core non ha: in inglese, come dove l'elenco c'è.
        ['pt-BR', 'Search…', 'Type at least 2 characters.', 'Search the workspace…'],
    ])('dove `Intl.ListFormat` manca, con la lingua "%s" il segnaposto è quello unico e l\'invito quello senza fonti, quante che siano le fonti, e niente lancia; senza fonti i due testi corti; dove c\'è, l\'invito le nomina (sprint 26 · T5.1; sprint 27 · T7.2)', (lingua, corto, invito, unico) => {
        const conLElenco = testiDellaRicerca(lingua, diProjectManagement);
        expect(conLElenco.searchPlaceholder).toBe(unico);
        expect(conLElenco.searchHint).not.toBe(invito);

        // Il resto di `Intl` c'è: manca solo l'elenco, come in un browser che non lo ha ancora.
        vi.stubGlobal('Intl', Object.create(Intl, { ListFormat: { value: undefined } }));
        expect(Intl.ListFormat).toBeUndefined();
        expect(typeof Intl.DateTimeFormat).toBe('function');
        expect(testiDellaRicerca(lingua, diProjectManagement)).toStrictEqual({ searchPlaceholder: unico, searchHint: invito });
        expect(testiDellaRicerca(lingua, [...diProjectManagement, ...delCrm])).toStrictEqual({ searchPlaceholder: unico, searchHint: invito });
        expect(testiDellaRicerca(lingua, [])).toStrictEqual({ searchPlaceholder: corto, searchHint: invito });

        vi.unstubAllGlobals();
        expect(testiDellaRicerca(lingua, diProjectManagement)).toStrictEqual(conLElenco);
    });
});

// Sprint 29 · T2 (voce #1865). Una notifica di Project Management dice chi ha fatto che cosa: il titolo è una frase delle lingue
// col nome di chi e, quando c'è, quello della cosa; senza chi resta il titolo di prima, col nome della cosa sotto. La dà una
// funzione sola, `rigaDellaNotifica`, al pannello della cornice e a chi mostra le notifiche in una pagina sua.
describe('rigaDellaNotifica', () => {
    type Lingua = 'it' | 'en' | 'es';
    /** Per ogni tipo con le frasi, e per lingua: la frase con «Giulia Bianchi» e «Lancio corso» (un tipo `….eliminata` non la ha), e quella con la sola Giulia. */
    const frasi: [tipo: string, perLingua: Record<Lingua, [conCosa: string | null, soloChi: string]>][] = [
        ['com.zeiras.board.cartella.creata', { it: ['Giulia Bianchi ha creato l\'area «Lancio corso»', 'Giulia Bianchi ha creato un\'area'], en: ['Giulia Bianchi created the area “Lancio corso”', 'Giulia Bianchi created an area'], es: ['Giulia Bianchi ha creado el área «Lancio corso»', 'Giulia Bianchi ha creado un área'] }],
        ['com.zeiras.board.cartella.modificata', { it: ['Giulia Bianchi ha modificato l\'area «Lancio corso»', 'Giulia Bianchi ha modificato un\'area'], en: ['Giulia Bianchi changed the area “Lancio corso”', 'Giulia Bianchi changed an area'], es: ['Giulia Bianchi ha modificado el área «Lancio corso»', 'Giulia Bianchi ha modificado un área'] }],
        ['com.zeiras.board.cartella.eliminata', { it: [null, 'Giulia Bianchi ha eliminato un\'area'], en: [null, 'Giulia Bianchi deleted an area'], es: [null, 'Giulia Bianchi ha eliminado un área'] }],
        ['com.zeiras.board.board.creata', { it: ['Giulia Bianchi ha creato la board «Lancio corso»', 'Giulia Bianchi ha creato una board'], en: ['Giulia Bianchi created the board “Lancio corso”', 'Giulia Bianchi created a board'], es: ['Giulia Bianchi ha creado el tablero «Lancio corso»', 'Giulia Bianchi ha creado un tablero'] }],
        ['com.zeiras.board.board.modificata', { it: ['Giulia Bianchi ha modificato la board «Lancio corso»', 'Giulia Bianchi ha modificato una board'], en: ['Giulia Bianchi changed the board “Lancio corso”', 'Giulia Bianchi changed a board'], es: ['Giulia Bianchi ha modificado el tablero «Lancio corso»', 'Giulia Bianchi ha modificado un tablero'] }],
        ['com.zeiras.board.lista.creata', { it: ['Giulia Bianchi ha creato la lista «Lancio corso»', 'Giulia Bianchi ha creato una lista'], en: ['Giulia Bianchi created the list “Lancio corso”', 'Giulia Bianchi created a list'], es: ['Giulia Bianchi ha creado la lista «Lancio corso»', 'Giulia Bianchi ha creado una lista'] }],
        ['com.zeiras.board.lista.modificata', { it: ['Giulia Bianchi ha modificato la lista «Lancio corso»', 'Giulia Bianchi ha modificato una lista'], en: ['Giulia Bianchi changed the list “Lancio corso”', 'Giulia Bianchi changed a list'], es: ['Giulia Bianchi ha modificado la lista «Lancio corso»', 'Giulia Bianchi ha modificado una lista'] }],
        ['com.zeiras.board.scheda.creata', { it: ['Giulia Bianchi ha creato la scheda «Lancio corso»', 'Giulia Bianchi ha creato una scheda'], en: ['Giulia Bianchi created the card “Lancio corso”', 'Giulia Bianchi created a card'], es: ['Giulia Bianchi ha creado la tarjeta «Lancio corso»', 'Giulia Bianchi ha creado una tarjeta'] }],
        ['com.zeiras.board.scheda.modificata', { it: ['Giulia Bianchi ha modificato la scheda «Lancio corso»', 'Giulia Bianchi ha modificato una scheda'], en: ['Giulia Bianchi changed the card “Lancio corso”', 'Giulia Bianchi changed a card'], es: ['Giulia Bianchi ha modificado la tarjeta «Lancio corso»', 'Giulia Bianchi ha modificado una tarjeta'] }],
        ['com.zeiras.board.scheda.eliminata', { it: [null, 'Giulia Bianchi ha eliminato una scheda'], en: [null, 'Giulia Bianchi deleted a card'], es: [null, 'Giulia Bianchi ha eliminado una tarjeta'] }],
        ['com.zeiras.board.etichetta.creata', { it: ['Giulia Bianchi ha creato l\'etichetta «Lancio corso»', 'Giulia Bianchi ha creato un\'etichetta'], en: ['Giulia Bianchi created the label “Lancio corso”', 'Giulia Bianchi created a label'], es: ['Giulia Bianchi ha creado la etiqueta «Lancio corso»', 'Giulia Bianchi ha creado una etiqueta'] }],
        ['com.zeiras.board.etichetta.modificata', { it: ['Giulia Bianchi ha modificato l\'etichetta «Lancio corso»', 'Giulia Bianchi ha modificato un\'etichetta'], en: ['Giulia Bianchi changed the label “Lancio corso”', 'Giulia Bianchi changed a label'], es: ['Giulia Bianchi ha modificado la etiqueta «Lancio corso»', 'Giulia Bianchi ha modificado una etiqueta'] }],
        ['com.zeiras.board.etichetta.eliminata', { it: [null, 'Giulia Bianchi ha eliminato un\'etichetta'], en: [null, 'Giulia Bianchi deleted a label'], es: [null, 'Giulia Bianchi ha eliminado una etiqueta'] }],
        ['com.zeiras.board.vista.creata', { it: ['Giulia Bianchi ha creato la vista «Lancio corso»', 'Giulia Bianchi ha creato una vista'], en: ['Giulia Bianchi created the view “Lancio corso”', 'Giulia Bianchi created a view'], es: ['Giulia Bianchi ha creado la vista «Lancio corso»', 'Giulia Bianchi ha creado una vista'] }],
        ['com.zeiras.board.vista.modificata', { it: ['Giulia Bianchi ha modificato la vista «Lancio corso»', 'Giulia Bianchi ha modificato una vista'], en: ['Giulia Bianchi changed the view “Lancio corso”', 'Giulia Bianchi changed a view'], es: ['Giulia Bianchi ha modificado la vista «Lancio corso»', 'Giulia Bianchi ha modificado una vista'] }],
        ['com.zeiras.board.vista.eliminata', { it: [null, 'Giulia Bianchi ha eliminato una vista'], en: [null, 'Giulia Bianchi deleted a view'], es: [null, 'Giulia Bianchi ha eliminado una vista'] }],
        // Sprint 79 · T1.2 (voce 2820): degli sprint la sola frase con chi.
        ['com.zeiras.board.sprint.creato', { it: [null, 'Giulia Bianchi ha creato uno sprint'], en: [null, 'Giulia Bianchi created a sprint'], es: [null, 'Giulia Bianchi ha creado un sprint'] }],
        ['com.zeiras.board.sprint.modificato', { it: [null, 'Giulia Bianchi ha cambiato uno sprint'], en: [null, 'Giulia Bianchi changed a sprint'], es: [null, 'Giulia Bianchi ha cambiado un sprint'] }],
        ['board.scheda.assegnata', { it: ['Giulia Bianchi ti ha assegnato la scheda «Lancio corso»', 'Giulia Bianchi ti ha assegnato una scheda'], en: ['Giulia Bianchi assigned you the card “Lancio corso”', 'Giulia Bianchi assigned you a card'], es: ['Giulia Bianchi te ha asignado la tarjeta «Lancio corso»', 'Giulia Bianchi te ha asignado una tarjeta'] }],
        ['board.commento.menzione', { it: ['Giulia Bianchi ti ha menzionato in «Lancio corso»', 'Giulia Bianchi ti ha menzionato in un commento'], en: ['Giulia Bianchi mentioned you in “Lancio corso”', 'Giulia Bianchi mentioned you in a comment'], es: ['Giulia Bianchi te ha mencionado en «Lancio corso»', 'Giulia Bianchi te ha mencionado en un comentario'] }],
        // Voce 4626 (zr-project-29, 01/12): la menzione in un commento di una voce del piano di Project, con parole sue.
        ['project.commento.menzione', { it: ['Giulia Bianchi ti ha menzionato nella voce «Lancio corso»', 'Giulia Bianchi ti ha menzionato in un commento del piano'], en: ['Giulia Bianchi mentioned you in the item “Lancio corso”', 'Giulia Bianchi mentioned you in a plan comment'], es: ['Giulia Bianchi te ha mencionado en el elemento «Lancio corso»', 'Giulia Bianchi te ha mencionado en un comentario del plan'] }],
        // Sprint 31 · T1 (voce #1866). I 18 tipi del CRM, con le parole di zr-crm: la sola frase con chi, tranne le due della pipeline
        // e, dallo sprint 32 (T4, voce #1914), le sei di aziende, opportunità e attività create o modificate.
        ['com.zeiras.crm.persona.creata', { it: [null, 'Giulia Bianchi ha creato un contatto'], en: [null, 'Giulia Bianchi created a contact'], es: [null, 'Giulia Bianchi ha creado un contacto'] }],
        ['com.zeiras.crm.persona.modificata', { it: [null, 'Giulia Bianchi ha modificato un contatto'], en: [null, 'Giulia Bianchi edited a contact'], es: [null, 'Giulia Bianchi ha modificado un contacto'] }],
        ['com.zeiras.crm.organizzazione.creata', { it: ['Giulia Bianchi ha creato l\'azienda «Lancio corso»', 'Giulia Bianchi ha creato un\'azienda'], en: ['Giulia Bianchi created the company “Lancio corso”', 'Giulia Bianchi created a company'], es: ['Giulia Bianchi ha creado la empresa «Lancio corso»', 'Giulia Bianchi ha creado una empresa'] }],
        ['com.zeiras.crm.organizzazione.modificata', { it: ['Giulia Bianchi ha modificato l\'azienda «Lancio corso»', 'Giulia Bianchi ha modificato un\'azienda'], en: ['Giulia Bianchi edited the company “Lancio corso”', 'Giulia Bianchi edited a company'], es: ['Giulia Bianchi ha modificado la empresa «Lancio corso»', 'Giulia Bianchi ha modificado una empresa'] }],
        ['com.zeiras.crm.trattativa.creata', { it: ['Giulia Bianchi ha creato l\'opportunità «Lancio corso»', 'Giulia Bianchi ha creato un\'opportunità'], en: ['Giulia Bianchi created the opportunity “Lancio corso”', 'Giulia Bianchi created an opportunity'], es: ['Giulia Bianchi ha creado la oportunidad «Lancio corso»', 'Giulia Bianchi ha creado una oportunidad'] }],
        ['com.zeiras.crm.trattativa.modificata', { it: ['Giulia Bianchi ha modificato l\'opportunità «Lancio corso»', 'Giulia Bianchi ha modificato un\'opportunità'], en: ['Giulia Bianchi edited the opportunity “Lancio corso”', 'Giulia Bianchi edited an opportunity'], es: ['Giulia Bianchi ha modificado la oportunidad «Lancio corso»', 'Giulia Bianchi ha modificado una oportunidad'] }],
        ['com.zeiras.crm.attivita.creata', { it: ['Giulia Bianchi ha creato l\'attività «Lancio corso»', 'Giulia Bianchi ha creato un\'attività'], en: ['Giulia Bianchi created the activity “Lancio corso”', 'Giulia Bianchi created an activity'], es: ['Giulia Bianchi ha creado la actividad «Lancio corso»', 'Giulia Bianchi ha creado una actividad'] }],
        ['com.zeiras.crm.attivita.modificata', { it: ['Giulia Bianchi ha modificato l\'attività «Lancio corso»', 'Giulia Bianchi ha modificato un\'attività'], en: ['Giulia Bianchi edited the activity “Lancio corso”', 'Giulia Bianchi edited an activity'], es: ['Giulia Bianchi ha modificado la actividad «Lancio corso»', 'Giulia Bianchi ha modificado una actividad'] }],
        ['com.zeiras.crm.attivita.eliminata', { it: [null, 'Giulia Bianchi ha eliminato un\'attività'], en: [null, 'Giulia Bianchi deleted an activity'], es: [null, 'Giulia Bianchi ha eliminado una actividad'] }],
        ['com.zeiras.crm.motivo.creato', { it: [null, 'Giulia Bianchi ha creato un motivo di perdita'], en: [null, 'Giulia Bianchi created a loss reason'], es: [null, 'Giulia Bianchi ha creado un motivo de pérdida'] }],
        ['com.zeiras.crm.motivo.modificato', { it: [null, 'Giulia Bianchi ha modificato un motivo di perdita'], en: [null, 'Giulia Bianchi edited a loss reason'], es: [null, 'Giulia Bianchi ha modificado un motivo de pérdida'] }],
        ['com.zeiras.crm.nota.creata', { it: [null, 'Giulia Bianchi ha creato una nota'], en: [null, 'Giulia Bianchi created a note'], es: [null, 'Giulia Bianchi ha creado una nota'] }],
        ['com.zeiras.crm.nota.modificata', { it: [null, 'Giulia Bianchi ha modificato una nota'], en: [null, 'Giulia Bianchi edited a note'], es: [null, 'Giulia Bianchi ha modificado una nota'] }],
        ['com.zeiras.crm.nota.eliminata', { it: [null, 'Giulia Bianchi ha eliminato una nota'], en: [null, 'Giulia Bianchi deleted a note'], es: [null, 'Giulia Bianchi ha eliminado una nota'] }],
        ['com.zeiras.crm.pipeline.creata', { it: ['Giulia Bianchi ha creato la pipeline «Lancio corso»', 'Giulia Bianchi ha creato una pipeline'], en: ['Giulia Bianchi created the pipeline “Lancio corso”', 'Giulia Bianchi created a pipeline'], es: ['Giulia Bianchi ha creado la pipeline «Lancio corso»', 'Giulia Bianchi ha creado una pipeline'] }],
        ['com.zeiras.crm.pipeline.modificata', { it: ['Giulia Bianchi ha modificato la pipeline «Lancio corso»', 'Giulia Bianchi ha modificato una pipeline'], en: ['Giulia Bianchi edited the pipeline “Lancio corso”', 'Giulia Bianchi edited a pipeline'], es: ['Giulia Bianchi ha modificado la pipeline «Lancio corso»', 'Giulia Bianchi ha modificado una pipeline'] }],
        ['crm.persona.assegnata', { it: [null, 'Giulia Bianchi ti ha assegnato un contatto'], en: [null, 'Giulia Bianchi assigned you a contact'], es: [null, 'Giulia Bianchi te ha asignado un contacto'] }],
        ['crm.organizzazione.assegnata', { it: ['Giulia Bianchi ti ha assegnato l\'azienda «Lancio corso»', 'Giulia Bianchi ti ha assegnato un\'azienda'], en: ['Giulia Bianchi assigned you the company “Lancio corso”', 'Giulia Bianchi assigned you a company'], es: ['Giulia Bianchi te ha asignado la empresa «Lancio corso»', 'Giulia Bianchi te ha asignado una empresa'] }],
        ['crm.trattativa.assegnata', { it: ['Giulia Bianchi ti ha assegnato l\'opportunità «Lancio corso»', 'Giulia Bianchi ti ha assegnato un\'opportunità'], en: ['Giulia Bianchi assigned you the opportunity “Lancio corso”', 'Giulia Bianchi assigned you an opportunity'], es: ['Giulia Bianchi te ha asignado la oportunidad «Lancio corso»', 'Giulia Bianchi te ha asignado una oportunidad'] }],
        ['crm.attivita.assegnata', { it: ['Giulia Bianchi ti ha assegnato l\'attività «Lancio corso»', 'Giulia Bianchi ti ha assegnato un\'attività'], en: ['Giulia Bianchi assigned you the activity “Lancio corso”', 'Giulia Bianchi assigned you an activity'], es: ['Giulia Bianchi te ha asignado la actividad «Lancio corso»', 'Giulia Bianchi te ha asignado una actividad'] }],
        // v2.25.3: il credito sotto zero, con le parole di zr-crm (nota 16079 del #95): la sola frase con chi, perché il nome che
        // arriva è quello della voce del catalogo, e resta sotto.
        ['crm.acquisto.scoperto', { it: [null, 'Giulia Bianchi ha registrato un consumo oltre i crediti: cliente da avvisare'], en: [null, 'Giulia Bianchi recorded usage beyond the credits: client to notify'], es: [null, 'Giulia Bianchi registró un consumo por encima de los créditos: cliente por avisar'] }],
        // v2.25.4: le due delle scadenze, con le parole di zr-crm: la sola frase con chi; il contratto non dà il nome di ciò che scade.
        ['crm.scadenza.in_preavviso', { it: [null, 'Giulia Bianchi: una scadenza si avvicina'], en: [null, 'Giulia Bianchi: a deadline is coming up'], es: [null, 'Giulia Bianchi: se acerca un vencimiento'] }],
        ['crm.scadenze.riepilogo_del_giorno', { it: [null, 'Giulia Bianchi: scadenze in preavviso oggi'], en: [null, 'Giulia Bianchi: deadlines coming up today'], es: [null, 'Giulia Bianchi: vencimientos en aviso hoy'] }],
        // v3.2.2: la richiesta sul preventivo, con le parole di zr-crm: la sola frase con chi; il contratto non dà il nome del preventivo.
        ['crm.preventivo.richiesta', { it: [null, 'Giulia Bianchi: un cliente ha chiesto una modifica al preventivo'], en: [null, 'Giulia Bianchi: a client asked for changes to the quote'], es: [null, 'Giulia Bianchi: un cliente ha pedido un cambio en el presupuesto'] }],
        // Sprint 77 · T3: le schede senza assegnatario, con le parole di Project Management: la sola frase con chi, che è chi è uscito.
        // Sprint 74: l'invito accettato, con chi l'ha accettato (zr-backoffice-55: l'autore è lui).
        ['io.invito.accettato', { it: [null, 'Giulia Bianchi ha accettato il tuo invito'], en: [null, 'Giulia Bianchi accepted your invitation'], es: [null, 'Giulia Bianchi aceptó tu invitación'] }],
        ['board.schede.senza_assegnatario', { it: [null, 'Giulia Bianchi ha lasciato il workspace: restano schede senza assegnatario'], en: [null, 'Giulia Bianchi left the workspace: some cards have no assignee'], es: [null, 'Giulia Bianchi ha dejado el workspace: quedan tarjetas sin asignar'] }],
        // Sprint 31 · T2 (voce #1866). I cinque tipi del workspace, con le parole di zr-home: di un membro il backoffice non dà il nome.
        // `com.zeiras.app.modificata` ha le sue frasi e un caso suo, più sotto: il suo `{what}` è il nome di un modulo, non un nome scritto da una persona.
        ['com.zeiras.workspace.creato', { it: ['Giulia Bianchi ha creato il workspace «Lancio corso»', 'Giulia Bianchi ha creato il workspace'], en: ['Giulia Bianchi created the workspace “Lancio corso”', 'Giulia Bianchi created the workspace'], es: ['Giulia Bianchi ha creado el workspace «Lancio corso»', 'Giulia Bianchi ha creado el workspace'] }],
        ['com.zeiras.workspace.modificato', { it: ['Giulia Bianchi ha modificato il workspace «Lancio corso»', 'Giulia Bianchi ha modificato il workspace'], en: ['Giulia Bianchi changed the workspace “Lancio corso”', 'Giulia Bianchi changed the workspace'], es: ['Giulia Bianchi ha modificado el workspace «Lancio corso»', 'Giulia Bianchi ha modificado el workspace'] }],
        ['com.zeiras.workspace.membro.creato', { it: [null, 'Giulia Bianchi è ora nel workspace'], en: [null, 'Giulia Bianchi joined the workspace'], es: [null, 'Giulia Bianchi ya está en el workspace'] }],
        ['com.zeiras.workspace.membro.modificato', { it: [null, 'Giulia Bianchi ha cambiato il ruolo di un membro'], en: [null, 'Giulia Bianchi changed a member\'s role'], es: [null, 'Giulia Bianchi ha cambiado el rol de un miembro'] }],
        ['com.zeiras.workspace.membro.eliminato', { it: [null, 'Giulia Bianchi ha tolto una persona dal workspace'], en: [null, 'Giulia Bianchi removed someone from the workspace'], es: [null, 'Giulia Bianchi ha quitado a una persona del workspace'] }],
    ];
    /** I soli testi di un file delle lingue, senza quelli della DataTable (un oggetto, dalla `v5.41.0`). */
    const soloTesti = (file: object) => Object.fromEntries(Object.entries(file).filter(([, testo]) => typeof testo === 'string')) as Record<string, string>;
    /** I testi e le frasi delle notifiche di ogni lingua, insieme: i due file che ha in resources/lingue. */
    const lingueDiPartenza: [Lingua, Record<string, string>][] = [['it', { ...italiano, ...frasiItaliane }], ['en', { ...soloTesti(inglese), ...frasiInglesi }], ['es', { ...soloTesti(spagnolo), ...frasiSpagnole }]];
    /** Le due frasi di `com.zeiras.app.modificata`, con «Giulia Bianchi»: il posto di `{what}` lo prende il nome del modulo nella lingua. */
    const diUnModulo: Record<Lingua, [conIlModulo: (modulo: string) => string, soloChi: string]> = {
        it: [(modulo) => `Giulia Bianchi ha attivato o disattivato il modulo «${modulo}»`, 'Giulia Bianchi ha attivato o disattivato un modulo'],
        en: [(modulo) => `Giulia Bianchi turned the module “${modulo}” on or off`, 'Giulia Bianchi turned a module on or off'],
        es: [(modulo) => `Giulia Bianchi ha activado o desactivado el módulo «${modulo}»`, 'Giulia Bianchi ha activado o desactivado un módulo'],
    };
    const SU_UN_APP = 'com.zeiras.app.modificata';
    /** Sprint 74 · T1: i tre tipi di Bookings, che non hanno frasi con `{who}` (l'ospite non è un membro): le loro frasi, con la data, le prova «le notifiche di Bookings, con la data». */
    /** Sprint 116 · T2: e le quattro da cliente, che hanno anche loro le sole frasi con la data (le prova «le notifiche da cliente di Bookings»). */
    const DI_BOOKINGS = ['bookings.prenotazione.creata', 'bookings.prenotazione.spostata', 'bookings.prenotazione.annullata', ...['confermata', 'spostata', 'annullata', 'promemoria'].map((fine) => `bookings.cliente.prenotazione.${fine}`)];
    /** Sprint 74: il promemoria di una To-do e le due scadenze di una scheda non hanno chi (le manda il backoffice da sé): niente frasi con `{who}`. */
    /** v4.12.0: nemmeno il Gate deciso, che ha un titolo solo. */
    /** Voce 3569: nemmeno i due avvisi di Finanze, che scrive il compito degli avvisi. Voce 5907: nemmeno le due di AI Board. */
    const SENZA_CHI = ['board.todo.promemoria', 'board.scheda.scade_domani', 'board.scheda.scade_oggi', 'board.gate.deciso', 'flow.avviso.saldo_non_basta', 'flow.avviso.addebito_non_arrivato', 'assistenti.crediti.finiti', 'io.invito.codici_sbagliati', 'aiboard.lavoro.aspetta_si', 'aiboard.proposta.nuova', ...PROJECT_SENZA_CHI];
    const diGiulia = (tipo: unknown, risorsa_nome?: unknown) => ({ tipo, autore_nome: 'Giulia Bianchi', risorsa_nome });
    /** Un titolo atteso coi suoi nomi fra U+2068 e U+2069: dallo sprint 30 in una frase ogni nome è isolato (T2.1). */
    const coiNomiIsolati = (titolo: string, ...nomi: string[]) => [...new Set(nomi)].reduce((testo, nome) => testo.replaceAll(nome, () => `\u{2068}${nome}\u{2069}`), titolo);
    const NOMI_DEI_CASI = ['Giulia Bianchi', 'Lancio corso', 'Corsi 2026', 'Urgente', 'Da fare', 'Vendite'];

    it.each(lingueDiPartenza)('con la lingua "%s" ognuno dei sedici tipi di Project Management, della menzione nel piano di Project, dei due «per me», degli undici del CRM (pipeline, aziende, opportunità e attività, e le tre assegnate) e dei due del workspace ha la frase con chi e che cosa, senza riga di sotto, e quella con solo chi; gli altri tredici del CRM, i tre di un membro, le schede senza assegnatario e i due degli sprint la sola frase con chi (sprint 29 · T2.1, T2.2, T2.4; sprint 31 · T1.1, T1.2, T2.1; sprint 32 · T4.1, T4.2; sprint 34 · T3.1, T3.2; sprint 79 · T1.2)', async (lingua) => {
        const { rigaDellaNotifica } = await import('./frasi');

        // Voce 4626: e la menzione nel piano di Project.
        expect(frasi).toHaveLength(52);
        expect(frasi.filter(([tipo]) => tipo.startsWith('com.zeiras.workspace.'))).toHaveLength(5);
        expect(frasi.flatMap(([tipo, perLingua]) => (tipo.startsWith('com.zeiras.workspace.') && perLingua[lingua][0] !== null ? [tipo] : []))).toStrictEqual(['com.zeiras.workspace.creato', 'com.zeiras.workspace.modificato']);
        // Dallo sprint 79 (T1.2) anche i due degli sprint, con la sola frase con chi.
        expect(frasi.filter(([tipo]) => tipo.startsWith('com.zeiras.board.'))).toHaveLength(18);
        // Del CRM hanno la frase col nome della cosa la pipeline e, dallo sprint 32 (T4.1, T4.2), aziende, opportunità e attività create o
        // modificate: il nome di un contatto è un dato personale, e di una nota e di un'attività eliminata il backoffice non lo dà. Dallo
        // sprint 34 (T3.1) anche un'azienda, un'opportunità e un'attività assegnate; il contatto assegnato resta con la sola frase con chi (T3.2).
        expect(frasi.filter(([tipo]) => /(^|\.)crm\./.test(tipo))).toHaveLength(24);
        expect(frasi.flatMap(([tipo, perLingua]) => (/(^|\.)crm\./.test(tipo) && perLingua[lingua][0] !== null ? [tipo] : []))).toStrictEqual([
            'com.zeiras.crm.organizzazione.creata', 'com.zeiras.crm.organizzazione.modificata', 'com.zeiras.crm.trattativa.creata', 'com.zeiras.crm.trattativa.modificata',
            'com.zeiras.crm.attivita.creata', 'com.zeiras.crm.attivita.modificata', 'com.zeiras.crm.pipeline.creata', 'com.zeiras.crm.pipeline.modificata',
            'crm.organizzazione.assegnata', 'crm.trattativa.assegnata', 'crm.attivita.assegnata',
        ]);
        for (const [tipo, perLingua] of frasi) {
            const [conCosa, soloChi] = [perLingua[lingua][0] === null ? null : coiNomiIsolati(perLingua[lingua][0], ...NOMI_DEI_CASI), coiNomiIsolati(perLingua[lingua][1], ...NOMI_DEI_CASI)];
            // Dalla voce 5140 un tipo di Project che sotto non ha altro dice cosa fare (`notificationAction.<tipo>`).
            const azione = ({ it: frasiItaliane, en: frasiInglesi, es: frasiSpagnole } as Record<string, FrasiDelleNotifiche | undefined>)[lingua]?.[`notificationAction.${tipo}`];
            const conAzione = (riga: { titolo: string }) => (azione ? { ...riga, sotto: azione } : riga);
            // Di una cosa eliminata il backoffice non dà il nome: se arrivasse, resta sotto, e non si legge due volte.
            expect([tipo, rigaDellaNotifica(diGiulia(tipo, 'Lancio corso'), lingua)]).toStrictEqual([tipo, conCosa === null ? { titolo: soloChi, sotto: 'Lancio corso' } : conAzione({ titolo: conCosa })]);
            for (const senzaNome of [null, '', ' \t\n ', undefined, 7]) {
                expect([tipo, rigaDellaNotifica(diGiulia(tipo, senzaNome), lingua)]).toStrictEqual([tipo, conAzione({ titolo: soloChi })]);
            }
            expect(rigaDellaNotifica({ tipo, autore_nome: 'Giulia Bianchi' }, lingua)).toStrictEqual(conAzione({ titolo: soloChi }));
        }
    });

    it('le frasi dei criteri, parola per parola, nelle tre lingue; gli spazi intorno ai due nomi non sono dei nomi (sprint 29 · T2.1, T2.2, T2.4)', async () => {
        const { rigaDellaNotifica } = await import('./frasi');
        const titolo = (tipo: string, lingua: string, cosa: unknown = 'Lancio corso') => rigaDellaNotifica(diGiulia(tipo, cosa), lingua);

        expect(titolo('com.zeiras.board.scheda.modificata', 'it')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ha modificato la scheda «Lancio corso»', ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.board.scheda.modificata', 'en')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi changed the card “Lancio corso”', ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.board.scheda.modificata', 'es')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ha modificado la tarjeta «Lancio corso»', ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.board.scheda.modificata', 'it', null)).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ha modificato una scheda', ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.board.scheda.eliminata', 'it', null)).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ha eliminato una scheda', ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.board.board.creata', 'it', 'Corsi 2026')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ha creato la board «Corsi 2026»', ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.board.etichetta.modificata', 'it', 'Urgente')).toStrictEqual({ titolo: coiNomiIsolati("Giulia Bianchi ha modificato l'etichetta «Urgente»", ...NOMI_DEI_CASI) });
        expect(titolo('board.scheda.assegnata', 'it')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ti ha assegnato la scheda «Lancio corso»', ...NOMI_DEI_CASI) });
        expect(titolo('board.commento.menzione', 'it')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ti ha menzionato in «Lancio corso»', ...NOMI_DEI_CASI) });
        expect(titolo('board.scheda.assegnata', 'en')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi assigned you the card “Lancio corso”', ...NOMI_DEI_CASI) });
        expect(titolo('board.commento.menzione', 'es')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi te ha mencionado en «Lancio corso»', ...NOMI_DEI_CASI) });
        // Sprint 31 · T1.2: del CRM la pipeline dice anche che cosa; un contatto e un'opportunità assegnata, solo chi.
        expect(titolo('com.zeiras.crm.pipeline.modificata', 'it', 'Vendite')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ha modificato la pipeline «Vendite»', ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.crm.pipeline.modificata', 'en', 'Vendite')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi edited the pipeline “Vendite”', ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.crm.pipeline.creata', 'es', 'Vendite')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ha creado la pipeline «Vendite»', ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.crm.persona.creata', 'it', null)).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ha creato un contatto', ...NOMI_DEI_CASI) });
        expect(titolo('crm.trattativa.assegnata', 'it', null)).toStrictEqual({ titolo: coiNomiIsolati("Giulia Bianchi ti ha assegnato un'opportunità", ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.crm.persona.modificata', 'en', null)).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi edited a contact', ...NOMI_DEI_CASI) });
        // Sprint 31 · T2.3: per il contratto chi ha fatto, in `membro.creato`, è la persona entrata; di un membro non c'è il nome.
        expect(titolo('com.zeiras.workspace.membro.creato', 'it', null)).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi è ora nel workspace', ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.workspace.membro.eliminato', 'it', null)).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ha tolto una persona dal workspace', ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.workspace.membro.modificato', 'it', null)).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ha cambiato il ruolo di un membro', ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.workspace.membro.modificato', 'en', null)).toStrictEqual({ titolo: coiNomiIsolati("Giulia Bianchi changed a member's role", ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.workspace.membro.creato', 'es', null)).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ya está en el workspace', ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.workspace.modificato', 'it', 'Corsi 2026')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ha modificato il workspace «Corsi 2026»', ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.workspace.creato', 'en', 'Corsi 2026')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi created the workspace “Corsi 2026”', ...NOMI_DEI_CASI) });
        expect(rigaDellaNotifica({ tipo: 'com.zeiras.board.lista.creata', autore_nome: '  Giulia Bianchi ', risorsa_nome: '\tDa fare ' }, 'it')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ha creato la lista «Da fare»', ...NOMI_DEI_CASI) });
        // Una variante regionale prende la lingua base; una lingua che zr-core non ha, l'inglese.
        expect(titolo('com.zeiras.board.scheda.creata', 'es_ES')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ha creado la tarjeta «Lancio corso»', ...NOMI_DEI_CASI) });
        expect(titolo('com.zeiras.board.scheda.creata', 'fr')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi created the card “Lancio corso”', ...NOMI_DEI_CASI) });
    });

    it('senza chi — `null`, vuoto, di soli spazi, senza la chiave, o un valore che non è un testo — la riga è quella di prima: il titolo del tipo e il nome della cosa sotto (sprint 29 · T2.3)', async () => {
        const { rigaDellaNotifica, risorsaDellaNotifica, titoloDellaNotifica } = await import('./frasi');
        const senzaChi = [null, '', '   ', '\n', undefined, 7, true, { nome: 'Giulia Bianchi' }, ['Giulia Bianchi']];

        for (const [lingua] of lingueDiPartenza) {
            for (const [tipo] of frasi) {
                const diPrima = { titolo: titoloDellaNotifica(tipo, lingua), sotto: risorsaDellaNotifica({ tipo, risorsa_nome: 'Lancio corso' }, lingua) };
                expect(senzaChi.map((autore_nome) => rigaDellaNotifica({ tipo, autore_nome, risorsa_nome: 'Lancio corso' }, lingua))).toStrictEqual(senzaChi.map(() => diPrima));
                expect(rigaDellaNotifica({ tipo, risorsa_nome: 'Lancio corso' }, lingua)).toStrictEqual(diPrima);
                // Senza chi e senza cosa: il solo titolo, e la chiave `sotto` non c'è; dalla voce 5140 un tipo di Project ha sotto cosa fare.
                expect(Object.keys(rigaDellaNotifica({ tipo }, lingua))).toStrictEqual(tipo.startsWith('project.') ? ['titolo', 'sotto'] : ['titolo']);
            }
        }
        expect(rigaDellaNotifica({ tipo: 'com.zeiras.board.scheda.modificata', autore_nome: null, risorsa_nome: 'Lancio corso' }, 'it')).toStrictEqual({ titolo: 'Scheda modificata', sotto: 'Lancio corso' });
    });

    it('ogni tipo che ha un titolo ha le sue frasi; uno che zr-core non conosce, o che non è un testo, resta com\'è anche con chi (sprint 29 · T2.5; sprint 31 · T2.1)', async () => {
        const { rigaDellaNotifica, titoloDellaNotifica } = await import('./frasi');
        const conLeFrasi = new Set([...frasi.map(([tipo]) => tipo), SU_UN_APP, ...DI_BOOKINGS, ...SENZA_CHI]);
        const conUnTitolo = Object.keys(frasiInglesi).flatMap((chiave) => (chiave.startsWith('notificationTitle.') ? [chiave.slice('notificationTitle.'.length)] : []));

        expect(conUnTitolo).toHaveLength(77);
        expect(conUnTitolo.filter((tipo) => !conLeFrasi.has(tipo))).toStrictEqual([]);
        for (const [lingua, file] of lingueDiPartenza) {
            for (const tipo of ['com.zeiras.board.scheda.spostata', 'com.zeiras.board.scheda', 'scheda.modificata', '', undefined, null, 7]) {
                expect(rigaDellaNotifica(diGiulia(tipo, 'Lancio corso'), lingua)).toStrictEqual({ titolo: titoloDellaNotifica(tipo, lingua), sotto: 'Lancio corso' });
                expect(rigaDellaNotifica(diGiulia(tipo, 'Lancio corso'), lingua).titolo).toBe(file.notificationTitle);
            }
        }
    });

    // Sprint 31 · T2.2. Di un modulo il backoffice dà il codice (`pm`): nella frase c'è il nome nella lingua, mai il codice.
    it.each(lingueDiPartenza)('con la lingua "%s" un modulo attivato o disattivato da Giulia ha nella frase il nome del modulo; con un codice che il registro non ha, o senza, la frase con solo chi; senza chi resta il titolo di prima (sprint 31 · T2.2)', async (lingua, file) => {
        const { rigaDellaNotifica } = await import('./frasi');
        const [conIlModulo, soloChi] = diUnModulo[lingua];
        const modulo = file.pm ?? '';

        expect(modulo).not.toBe('');
        expect(rigaDellaNotifica(diGiulia(SU_UN_APP, 'pm'), lingua)).toStrictEqual({ titolo: coiNomiIsolati(conIlModulo(modulo), 'Giulia Bianchi', modulo) });
        for (const codice of ['uat-modulo-che-non-c-e', 'Project Management', null, '', undefined, 7]) {
            expect([codice, rigaDellaNotifica(diGiulia(SU_UN_APP, codice), lingua)]).toStrictEqual([codice, { titolo: coiNomiIsolati(soloChi, 'Giulia Bianchi') }]);
        }
        expect(rigaDellaNotifica({ tipo: SU_UN_APP, autore_nome: null, risorsa_nome: 'pm' }, lingua)).toStrictEqual({ titolo: file[`notificationTitle.${SU_UN_APP}`], sotto: modulo });
        // Il codice non si legge mai: né nella frase, né sotto.
        expect(JSON.stringify([rigaDellaNotifica(diGiulia(SU_UN_APP, 'pm'), lingua), rigaDellaNotifica(diGiulia(SU_UN_APP, 'uat-modulo-che-non-c-e'), lingua)])).not.toMatch(/\bpm\b|uat-modulo/);
    });

    it('la frase di un modulo, parola per parola: in italiano «Giulia Bianchi ha attivato o disattivato il modulo «Project Management»» (sprint 31 · T2.2)', async () => {
        const { rigaDellaNotifica } = await import('./frasi');

        expect(rigaDellaNotifica(diGiulia(SU_UN_APP, 'pm'), 'it')).toStrictEqual({ titolo: '\u{2068}Giulia Bianchi\u{2069} ha attivato o disattivato il modulo «\u{2068}Board\u{2069}»' });
        expect(rigaDellaNotifica(diGiulia(SU_UN_APP, 'uat-modulo-che-non-c-e'), 'it')).toStrictEqual({ titolo: '\u{2068}Giulia Bianchi\u{2069} ha attivato o disattivato un modulo' });
        expect(rigaDellaNotifica(diGiulia(SU_UN_APP, 'pm'), 'en').titolo).toMatch(/^\u{2068}Giulia Bianchi\u{2069} turned the module “\u{2068}.+\u{2069}” on or off$/u);
    });

    it('un nome con dentro `{what}`, `{who}`, `$&` o `<b>` si legge com\'è scritto, una volta sola: nessun posto si riempie due volte (sprint 29 · T2.6)', async () => {
        const { rigaDellaNotifica } = await import('./frasi');
        const riga = (autore_nome: string, risorsa_nome: string | null, tipo = 'com.zeiras.board.scheda.modificata') => rigaDellaNotifica({ tipo, autore_nome, risorsa_nome }, 'it');

        expect(riga('Ada {what}', 'Piano {who}')).toStrictEqual({ titolo: coiNomiIsolati('Ada {what} ha modificato la scheda «Piano {who}»', 'Ada {what}', 'Piano {who}') });
        expect(riga('{who} {what}', '{what} {who}')).toStrictEqual({ titolo: coiNomiIsolati('{who} {what} ha modificato la scheda «{what} {who}»', '{who} {what}', '{what} {who}') });
        expect(riga("$& $1 $` $' $$", "$& $1 $` $' $$")).toStrictEqual({ titolo: coiNomiIsolati("$& $1 $` $' $$ ha modificato la scheda «$& $1 $` $' $$»", "$& $1 $` $' $$") });
        expect(riga('<b>Ada</b>', '<i>Piano</i> & co.')).toStrictEqual({ titolo: coiNomiIsolati('<b>Ada</b> ha modificato la scheda «<i>Piano</i> & co.»', '<b>Ada</b>', '<i>Piano</i> & co.') });
        expect(riga('Ada {what} $&', null)).toStrictEqual({ titolo: coiNomiIsolati('Ada {what} $& ha modificato una scheda', 'Ada {what} $&') });
        expect(riga('Ada {what}', 'Piano {who}', 'com.zeiras.board.scheda.eliminata')).toStrictEqual({ titolo: coiNomiIsolati('Ada {what} ha eliminato una scheda', 'Ada {what}'), sotto: 'Piano {who}' });
        // Ogni nome è isolato una volta: due caratteri di apertura e due di chiusura, non di più.
        expect(riga('{who} {what}', '{what} {who}').titolo.match(/[\u{2068}\u{2069}]/gu)).toHaveLength(4);
    });

    it.each(lingueDiPartenza)('nella lingua "%s" le frasi sono 82, ognuna di un tipo che ha un titolo e coi suoi posti una volta sola: `{who}` e `{what}`, o il solo `{who}` (sprint 29 · T2.7; sprint 31 · T1.1, T2.1; sprint 32 · T4.3; sprint 34 · T3.1; sprint 74 · T1.1)', (_lingua, file) => {
        const posti = (testo: string) => (testo.match(/\{[^{}]*\}/g) ?? []).sort();
        const chiavi = Object.keys(file).filter((chiave) => chiave.startsWith('notificationTitleWho'));

        expect(chiavi.sort()).toStrictEqual(frasi.flatMap(([tipo, perLingua]) => [...(perLingua.it[0] === null ? [] : [`notificationTitleWhoWhat.${tipo}`]), `notificationTitleWho.${tipo}`]).concat([`notificationTitleWhoWhat.${SU_UN_APP}`, `notificationTitleWho.${SU_UN_APP}`]).sort());
        // Sprint 74 · T1 (Decisione di zr-pm del 26/10): nessuna delle tre notifiche di Bookings, che non dicono mai chi.
        // Sprint 74: nemmeno il promemoria di una To-do e le due scadenze di una scheda, che non hanno chi; l'invito accettato sì.
        // Voce 4626: e le due della menzione nel piano di Project.
        expect(chiavi).toHaveLength(82);
        expect(chiavi.filter((chiave) => [...DI_BOOKINGS, ...SENZA_CHI].some((tipo) => chiave.endsWith(`.${tipo}`)))).toStrictEqual([]);
        for (const chiave of chiavi) {
            const [famiglia, tipo] = [chiave.slice(0, chiave.indexOf('.')), chiave.slice(chiave.indexOf('.') + 1)];
            expect([chiave, posti(file[chiave] ?? '')]).toStrictEqual([chiave, { notificationTitleWhoWhat: ['{what}', '{who}'] }[famiglia] ?? ['{who}']]);
            expect([chiave, typeof file[`notificationTitle.${tipo}`]]).toStrictEqual([chiave, 'string']);
        }
    });

    it('una frase che una lingua non ha è quella dell\'inglese; e una frase si usa solo se è un testo e se ha i nomi che chiede (sprint 29 · T2.3, T2.7)', async () => {
        const { fraseConINomi } = await import('./campanella');
        const { 'notificationTitleWhoWhat.com.zeiras.board.scheda.modificata': tolta, ...senzaUnaFrase } = frasiSpagnole;
        const conUnaInMeno = frasiDiOgniLingua({ '../lingue/notifiche/en.json': frasiInglesi, '../lingue/notifiche/es.json': senzaUnaFrase }, frasiInglesi);

        expect(tolta).toBe('{who} ha modificado la tarjeta «{what}»');
        expect(conUnaInMeno('es')['notificationTitleWhoWhat.com.zeiras.board.scheda.modificata']).toBe('{who} changed the card “{what}”');
        expect(conUnaInMeno('es')['notificationTitleWho.com.zeiras.board.scheda.modificata']).toBe('{who} ha modificado una tarjeta');
        // Un file scritto male: una frase che chiede il nome della cosa non si usa quando il nome non c'è, e una senza testo mai.
        expect(fraseConINomi('{who} + {what}', 'Giulia Bianchi', 'Lancio corso')).toBe('\u{2068}Giulia Bianchi\u{2069} + \u{2068}Lancio corso\u{2069}');
        expect(fraseConINomi('{who} + {what}', 'Giulia Bianchi')).toBeUndefined();
        expect(fraseConINomi('{who} ha creato una scheda', 'Giulia Bianchi')).toBe('\u{2068}Giulia Bianchi\u{2069} ha creato una scheda');
        expect([undefined, '', null, 7].map((frase) => fraseConINomi(frase, 'Giulia Bianchi', 'Lancio corso'))).toStrictEqual([undefined, undefined, undefined, undefined]);
    });

    // Sprint 33 · T1.1 (voce #1915): dalla `v2.0.0` le tre funzioni per le pagine si importano da `./frasi`, e i due ingressi
    // non le hanno più — né loro né altro del pezzo della campanella, che così resta fuori dal JS d'ingresso.
    it('dalla v2 si importa da `./frasi`, con `titoloDellaNotifica` e `risorsaDellaNotifica`: i due ingressi non ne esportano nessuna (sprint 33 · T1.1)', async () => {
        const [diSempre, perLeApp, delleFrasi] = await Promise.all([import('./index'), import('./app'), import('./frasi')]);
        const perLePagine = ['rigaDellaNotifica', 'risorsaDellaNotifica', 'titoloDellaNotifica'];

        expect(perLePagine.filter((nome) => nome in diSempre || nome in perLeApp)).toStrictEqual([]);
        expect(perLePagine.map((nome) => typeof (delleFrasi as Record<string, unknown>)[nome])).toStrictEqual(['function', 'function', 'function']);
        // Sincrone, come prima dello sprint 30: un testo, non una promessa (sprint 30 · T1.8).
        expect(delleFrasi.rigaDellaNotifica(diGiulia('com.zeiras.board.scheda.modificata', 'Lancio corso'), 'it')).toStrictEqual({ titolo: coiNomiIsolati('Giulia Bianchi ha modificato la scheda «Lancio corso»', ...NOMI_DEI_CASI) });
        expect(delleFrasi.titoloDellaNotifica('com.zeiras.board.scheda.modificata', 'it')).toBe('Scheda modificata');
        expect(delleFrasi.risorsaDellaNotifica(diGiulia('com.zeiras.board.scheda.modificata', ' Lancio corso '), 'it')).toBe('Lancio corso');
    });
});

// Sprint 30 · T1 (voce #1875). Le frasi delle notifiche stanno in un file loro per lingua (resources/lingue/notifiche) e la
// cornice le carica quando servono, una volta sola: fino alla `v4.29.0` il file della lingua e quello dell'inglese, dalla
// `v4.30.0` (voce 3511 · AC 7 e 8) solo quello della lingua, che ha tutte le frasi dell'inglese (lo controlla `LingueTest.php`).
// Chi mostra le notifiche in una pagina sua le ha subito, da `./frasi`, e gli stessi testi.
describe('le frasi delle notifiche a richiesta (sprint 30 · T1)', () => {
    /** Tre file che dicono quando sono chiesti; `rotti` non arrivano. */
    function fileFinti(rotti = new Set<string>()) {
        const chiesti: string[] = [];
        const file = (codice: string, frasi: FrasiDelleNotifiche) => async (): Promise<FrasiDelleNotifiche> => {
            chiesti.push(codice);
            if (rotti.has(codice)) {
                throw new TypeError('Failed to fetch dynamically imported module');
            }

            return frasi;
        };
        const { 'notificationTitle.com.zeiras.board.scheda.creata': _tolto, ...spagnoleConUnaInMeno } = frasiSpagnole;
        const aRichiesta = frasiARichiesta({
            '../lingue/notifiche/en.json': file('en', frasiInglesi),
            '../lingue/notifiche/es.json': file('es', { ...spagnoleConUnaInMeno, 'notificationTitle.com.zeiras.crm.contatto.creato': 'Nuevo contacto', 'notificationTitle.com.zeiras.board.scheda.modificata': '  ' }),
            '../lingue/notifiche/it.json': file('it', frasiItaliane),
        }, file('en', frasiInglesi));

        return { chiesti, rotti, ...aRichiesta };
    }

    it('per una lingua parte il suo file solo, mai l\'inglese né gli altri; prima non c\'è niente in memoria, dopo le frasi restano e non si richiedono, e due richieste insieme sono una (T1.3, T1.6; voce 3511 · 7)', async () => {
        const frasi = fileFinti();
        expect(frasi.chiesti).toStrictEqual([]);
        expect(frasi.pronte('it')).toBeUndefined();

        const [prime, insieme] = await Promise.all([frasi.carica('it-IT'), frasi.carica('it')]);
        expect(frasi.chiesti).toStrictEqual(['it']);
        expect(insieme).toBe(prime);
        expect(prime).toStrictEqual(frasiItaliane);
        expect(Object.isFrozen(prime)).toBe(true);
        expect(frasi.pronte('IT')).toBe(prime);
        // Le altre lingue non sono in memoria finché nessuno le chiede.
        expect(frasi.pronte('es')).toBeUndefined();
        expect(frasi.pronte('en')).toBeUndefined();

        expect(await frasi.carica('it')).toBe(prime);
        expect(frasi.chiesti).toHaveLength(1);
    });

    // Fino alla `v4.29.0` una lingua senza una frase la aveva in inglese. Dalla `v4.30.0` (voce 3511 · AC 10) una lingua di
    // zr-core non può essere senza una frase: lo ferma la CI (`LingueTest.php`), e la cornice non chiede l'inglese per niente.
    it('le frasi di una lingua sono quelle del suo file, senza l\'inglese; l\'inglese, e una lingua che zr-core non ha, chiedono il solo inglese (T1.4; voce 3511 · 7, 8)', async () => {
        const frasi = fileFinti();
        const spagnole = await frasi.carica('es');

        expect(frasi.chiesti).toStrictEqual(['es']);
        expect(spagnole['notificationTitle.com.zeiras.board.scheda.creata']).toBeUndefined();
        expect(spagnole['notificationTitle.com.zeiras.board.cartella.creata']).toBe('Nueva área');
        expect(spagnole['notificationTitle.com.zeiras.crm.contatto.creato']).toBe('Nuevo contacto');

        frasi.chiesti.length = 0;
        expect(await frasi.carica('en-GB')).toStrictEqual(frasiInglesi);
        expect(frasi.chiesti).toStrictEqual(['en']);

        frasi.chiesti.length = 0;
        const diNessuno = await frasi.carica('zz');
        expect(frasi.chiesti).toStrictEqual(['en']);
        expect(diNessuno).toStrictEqual(frasiInglesi);
        expect(frasi.pronte('constructor')).toBe(diNessuno);
    });

    it('se un file non arriva la promessa è respinta e niente resta in memoria: la richiesta dopo riparte, e se arriva le frasi ci sono (T1.5)', async () => {
        for (const [lingua, rotto] of [['it', 'it'], ['en', 'en'], ['zz', 'en']] as const) {
            const frasi = fileFinti(new Set([rotto]));

            await expect(frasi.carica(lingua)).rejects.toThrow('Failed to fetch dynamically imported module');
            expect(frasi.pronte(lingua)).toBeUndefined();

            frasi.rotti.clear();
            frasi.chiesti.length = 0;
            expect(await frasi.carica(lingua)).toStrictEqual(rotto === 'it' ? frasiItaliane : frasiInglesi);
            expect(frasi.chiesti).toStrictEqual([rotto]);
        }
    });

    // Sprint 31 · T4.2 (voce #1908; review della PR #63, S8). Le attese sono scritte qui a mano, una per famiglia di frase: il
    // pannello e la pagina passano dalla stessa funzione, e confrontati fra loro un nome perso lo perdono insieme. Che le frasi
    // caricate dalla cornice siano quelle dei file lo prova `frasi-con-fetch.test.ts`, dal caricatore vero (T4.1).
    // Sprint 32 · T2.2 (voce #1912; review della PR #64): le attese a mano sono per un tipo di ogni famiglia di notifica —
    // Project Management, CRM, workspace — e con loro si confronta anche ciò che mostra il pannello, non solo la funzione della
    // pagina: una frase cambiata in un file delle frasi fa rosso questo caso. Dallo sprint 32 (T4.1, voce #1914) anche il tipo
    // del CRM ha la frase con chi e che cosa.
    const isolato = (nome: string) => `\u{2068}${nome}\u{2069}`;
    const [GIULIA, LANCIO] = [isolato('Giulia Bianchi'), isolato('Lancio corso')];
    type AMano = [tipo: string, conChiECosa: string | null, conSoloChi: string, titolo: string];
    const inInglese: AMano[] = [
        ['com.zeiras.board.scheda.modificata', `${GIULIA} changed the card “${LANCIO}”`, `${GIULIA} changed a card`, 'Card changed'],
        ['com.zeiras.crm.organizzazione.modificata', `${GIULIA} edited the company “${LANCIO}”`, `${GIULIA} edited a company`, 'Company changed'],
        ['com.zeiras.workspace.modificato', `${GIULIA} changed the workspace “${LANCIO}”`, `${GIULIA} changed the workspace`, 'The workspace was changed'],
    ];

    it.each<[lingua: string, file: FrasiDelleNotifiche, aMano: AMano[]]>([
        ['it', frasiItaliane, [
            ['com.zeiras.board.scheda.modificata', `${GIULIA} ha modificato la scheda «${LANCIO}»`, `${GIULIA} ha modificato una scheda`, 'Scheda modificata'],
            ['com.zeiras.crm.organizzazione.modificata', `${GIULIA} ha modificato l'azienda «${LANCIO}»`, `${GIULIA} ha modificato un'azienda`, 'Azienda modificata'],
            ['com.zeiras.workspace.modificato', `${GIULIA} ha modificato il workspace «${LANCIO}»`, `${GIULIA} ha modificato il workspace`, 'Il workspace è stato modificato'],
        ]],
        ['es', frasiSpagnole, [
            ['com.zeiras.board.scheda.modificata', `${GIULIA} ha modificado la tarjeta «${LANCIO}»`, `${GIULIA} ha modificado una tarjeta`, 'Tarjeta modificada'],
            ['com.zeiras.crm.organizzazione.modificata', `${GIULIA} ha modificado la empresa «${LANCIO}»`, `${GIULIA} ha modificado una empresa`, 'Empresa modificada'],
            ['com.zeiras.workspace.modificato', `${GIULIA} ha modificado el workspace «${LANCIO}»`, `${GIULIA} ha modificado el workspace`, 'Se modificó el workspace'],
        ]],
        ['en', frasiInglesi, inInglese],
        ['zz', frasiInglesi, inInglese],
    ])('con la lingua "%s" il pannello e chi mostra le notifiche in una pagina sua hanno i testi scritti qui a mano per un tipo di Project Management, uno del CRM e uno del workspace — con chi e che cosa, con solo chi, titolo e riga sotto —, e per ogni altro tipo il pannello ha gli stessi della pagina (T1.8; sprint 31 · T4.2; sprint 32 · T2.2)', async (lingua, file, aMano) => {
        const { rigaConLeFrasi, titoloConLeFrasi } = await import('./campanella');
        const { rigaDellaNotifica, titoloDellaNotifica } = await import('./frasi');
        const caricate = { ...frasiInglesi, ...file };
        const tipi = [...Object.keys(frasiInglesi).filter((chiave) => chiave.startsWith('notificationTitle.')).map((chiave) => chiave.slice('notificationTitle.'.length)), 'com.zeiras.uat.ignoto', '', undefined, 7];
        const righe: [di: string, riga: (notifica: { tipo: string; autore_nome?: string; risorsa_nome?: string }) => { titolo: string; sotto?: string }][] = [
            ['la pagina', (notifica) => rigaDellaNotifica(notifica, lingua)],
            ['il pannello', (notifica) => rigaConLeFrasi(caricate, notifica, lingua)],
        ];

        expect(aMano.map(([tipo]) => tipo.split('.')[2])).toStrictEqual(['board', 'crm', 'workspace']);
        for (const [tipo, conChiECosa, conSoloChi, titolo] of aMano) {
            for (const [di, riga] of righe) {
                expect([di, tipo, riga({ tipo, autore_nome: 'Giulia Bianchi', risorsa_nome: 'Lancio corso' })]).toStrictEqual([di, tipo, conChiECosa === null ? { titolo: conSoloChi, sotto: 'Lancio corso' } : { titolo: conChiECosa }]);
                expect([di, tipo, riga({ tipo, autore_nome: 'Giulia Bianchi' })]).toStrictEqual([di, tipo, { titolo: conSoloChi }]);
                expect([di, tipo, riga({ tipo, risorsa_nome: 'Lancio corso' })]).toStrictEqual([di, tipo, { titolo, sotto: 'Lancio corso' }]);
            }
            expect([tipo, titoloDellaNotifica(tipo, lingua), titoloConLeFrasi(caricate, tipo, lingua)]).toStrictEqual([tipo, titolo, titolo]);
        }
        expect(tipi).toHaveLength(77 + 4);
        for (const tipo of tipi) {
            for (const notifica of [{ tipo, autore_nome: 'Giulia Bianchi', risorsa_nome: 'Lancio corso' }, { tipo, autore_nome: 'Giulia Bianchi' }, { tipo, risorsa_nome: 'Lancio corso' }]) {
                expect([tipo, rigaConLeFrasi(caricate, notifica, lingua)]).toStrictEqual([tipo, rigaDellaNotifica(notifica, lingua)]);
            }
            expect([tipo, titoloConLeFrasi(caricate, tipo, lingua)]).toStrictEqual([tipo, titoloDellaNotifica(tipo, lingua)]);
        }
        // Un tipo che le lingue non hanno ha il titolo di ripiego, che è un testo della cornice.
        expect(titoloDellaNotifica('com.zeiras.uat.ignoto', lingua)).toBe(testi(lingua).notificationTitle);
    });

    it('il titolo di ripiego è fra i testi della cornice e non fra le frasi; fra i testi non c\'è nessuna frase (T1.9)', () => {
        // Dalla v4.16.0 (sprint 114 · T2.4) anche i titoli per esito, `notificationTitleOutcome.`; dalla voce 5212 i nomi delle funzioni, `notificationRole.`.
        const eUnaFrase = (chiave: string) => /^notification(Title(Who(What)?|WhatWhen|When|Outcome|Person(Who)?|In)?|Under|Action|Role)\../.test(chiave);

        for (const [testiDelFile, frasiDelFile] of [[italiano, frasiItaliane], [spagnolo, frasiSpagnole], [inglese, frasiInglesi]] as const) {
            expect(typeof testiDelFile.notificationTitle).toBe('string');
            expect(Object.keys(testiDelFile).filter(eUnaFrase)).toStrictEqual([]);
            expect(Object.keys(frasiDelFile).filter((chiave) => !eUnaFrase(chiave))).toStrictEqual([]);
            expect(Object.keys(frasiDelFile).sort()).toStrictEqual(Object.keys(frasiInglesi).sort());
        }
    });
});

// Sprint 30 · T2 (voce #1875). I due nomi di una notifica li scrive una persona e arrivano dal backoffice com'è stata scritta:
// finché il backoffice non li rifiuta alla scrittura (sua voce #1880) la difesa è qui. I caratteri sono scritti col loro
// codice, mai incollati: in un file di prova un carattere di direzione non si vede.
describe('il nome nella frase: pulito e isolato (sprint 30 · T2)', () => {
    const INIZIO = '\u{2068}';
    const FINE = '\u{2069}';
    const isolato = (nome: string) => `${INIZIO}${nome}${FINE}`;
    const modificata = 'com.zeiras.board.scheda.modificata';
    const eliminata = 'com.zeiras.board.scheda.eliminata';
    const DI_DIREZIONE = [0x061c, 0x200e, 0x200f, 0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x2066, 0x2067, 0x2068, 0x2069].map((codice) => String.fromCodePoint(codice));
    const DI_CONTROLLO = [...Array.from({ length: 0x20 }, (_, codice) => codice), ...Array.from({ length: 0x21 }, (_, indice) => 0x7f + indice), 0x2028, 0x2029].map((codice) => String.fromCodePoint(codice));
    const riga = (notifica: { tipo?: unknown; autore_nome?: unknown; risorsa_nome?: unknown }) => rigaConLeFrasi(frasiItaliane, notifica, 'it');
    const quanti = (testo: string, carattere: string) => testo.split(carattere).length - 1;

    it('nel titolo ognuno dei due nomi sta fra U+2068 e U+2069, e solo i nomi: non la frase, non la riga di sotto (T2.1)', () => {
        expect(riga({ tipo: modificata, autore_nome: 'Giulia Bianchi', risorsa_nome: 'Lancio corso' })).toStrictEqual({ titolo: `${isolato('Giulia Bianchi')} ha modificato la scheda «${isolato('Lancio corso')}»` });
        expect(riga({ tipo: modificata, autore_nome: 'Giulia Bianchi' })).toStrictEqual({ titolo: `${isolato('Giulia Bianchi')} ha modificato una scheda` });
        // Una cosa eliminata non ha la frase col nome della cosa: il nome è la riga di sotto, da solo, e lì non c'è da isolarlo.
        expect(riga({ tipo: eliminata, autore_nome: 'Giulia Bianchi', risorsa_nome: 'Lancio corso' })).toStrictEqual({ titolo: `${isolato('Giulia Bianchi')} ha eliminato una scheda`, sotto: 'Lancio corso' });
        // Senza chi il titolo è quello di prima: nessun nome dentro, nessun carattere di isolamento.
        expect(riga({ tipo: modificata, risorsa_nome: 'Lancio corso' })).toStrictEqual({ titolo: frasiItaliane[`notificationTitle.${modificata}`], sotto: 'Lancio corso' });
        for (const frasi of [frasiItaliane, frasiSpagnole, frasiInglesi]) {
            const { titolo } = rigaConLeFrasi(frasi, { tipo: modificata, autore_nome: 'Giulia Bianchi', risorsa_nome: 'Lancio corso' }, 'it');

            expect(titolo.startsWith(`${isolato('Giulia Bianchi')} `)).toBe(true);
            expect(titolo).toContain(isolato('Lancio corso'));
            expect([quanti(titolo, INIZIO), quanti(titolo, FINE)]).toStrictEqual([2, 2]);
        }
    });

    it.each(DI_DIREZIONE.map((carattere) => [`U+${(carattere.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0')}`, carattere]))('un nome con %s arriva nel titolo, nella riga di sotto e in `nomePulito` senza quel carattere, e la frase dopo il nome non resta dentro un cambio di direzione (T2.2)', (_, carattere) => {
        const sporco = { autore_nome: `${carattere}Giu${carattere}lia Bianchi${carattere}`, risorsa_nome: `${carattere}Lancio${carattere} corso${carattere}` };

        expect(riga({ tipo: modificata, ...sporco })).toStrictEqual({ titolo: `${isolato('Giulia Bianchi')} ha modificato la scheda «${isolato('Lancio corso')}»` });
        expect(riga({ tipo: eliminata, ...sporco })).toStrictEqual({ titolo: `${isolato('Giulia Bianchi')} ha eliminato una scheda`, sotto: 'Lancio corso' });
        expect(riga({ tipo: modificata, risorsa_nome: sporco.risorsa_nome })).toStrictEqual({ titolo: frasiItaliane[`notificationTitle.${modificata}`], sotto: 'Lancio corso' });
        expect(nomePulito(sporco.autore_nome)).toBe('Giulia Bianchi');
    });

    it('la pulizia è del nome, non della frase delle lingue: un carattere di direzione scritto in una frase resta (T2.2)', () => {
        const frasi: FrasiDelleNotifiche = { 'notificationTitleWho.uat.tipo': '\u{200F}{who} \u{202B}fatto\u{202C}', 'notificationTitleWhoWhat.uat.tipo': '{what}\u{200E}: {who}' };

        expect(rigaConLeFrasi(frasi, { tipo: 'uat.tipo', autore_nome: 'Ada\u{202E}' }, 'it').titolo).toBe(`\u{200F}${isolato('Ada')} \u{202B}fatto\u{202C}`);
        expect(rigaConLeFrasi(frasi, { tipo: 'uat.tipo', autore_nome: 'Ada\u{202E}', risorsa_nome: '\u{202E}Piano' }, 'it').titolo).toBe(`${isolato('Piano')}\u{200E}: ${isolato('Ada')}`);
    });

    it('a capo, tabulazioni e gli altri caratteri di controllo diventano uno spazio, e più spazi di fila uno solo (T2.3)', () => {
        expect(DI_CONTROLLO).toHaveLength(32 + 33 + 2);
        for (const carattere of DI_CONTROLLO) {
            const codice = carattere.codePointAt(0);

            expect([codice, nomePulito(`Giulia${carattere}Bianchi`)]).toStrictEqual([codice, 'Giulia Bianchi']);
            expect([codice, nomePulito(`${carattere}Giulia Bianchi${carattere}`)]).toStrictEqual([codice, 'Giulia Bianchi']);
        }
        expect(nomePulito('  Giulia \r\n\t  Bianchi \u{2028} ')).toBe('Giulia Bianchi');
        expect(riga({ tipo: modificata, autore_nome: 'Giulia\nBianchi', risorsa_nome: 'Lancio\t\tcorso\u{0085}Q4' })).toStrictEqual({ titolo: `${isolato('Giulia Bianchi')} ha modificato la scheda «${isolato('Lancio corso Q4')}»` });
        // Ciò che non è un carattere di controllo né di direzione resta: uno spazio che non va a capo, un'emoji, un accento.
        expect(nomePulito('Zoë\u{00A0}D\u{2019}Arcy 🎉')).toBe('Zoë\u{00A0}D\u{2019}Arcy 🎉');
    });

    it.each([
        ['di soli spazi e a capo', ' \n\t '],
        ['di soli caratteri di direzione', '\u{202E}\u{2066}\u{2069}'],
        ['di caratteri di controllo e di direzione', '\u{0000}\u{202E} \u{009F}\u{200F}'],
        ['vuoto', ''],
        // Sprint 33 · T4.1 (voce #1910): i caratteri che non si vedono e che la pulizia non toglie.
        ['di soli caratteri a larghezza zero', '\u{200B}\u{2060}\u{00AD}\u{200D}\u{FEFF}'],
        ['di soli riempitivi', '\u{3164}\u{2800}'],
        ['di caratteri che non si vedono misti a spazi', ' \u{200B} \u{3164}\n\u{2800} \u{00AD}\u{2060} '],
    ])('un nome %s dopo la pulizia è un nome che manca: il titolo di prima, senza frase (T2.3; sprint 33 · T4.1)', (_, nome) => {
        expect(nomePulito(nome)).toBeUndefined();
        expect(riga({ tipo: modificata, autore_nome: nome, risorsa_nome: 'Lancio corso' })).toStrictEqual(riga({ tipo: modificata, risorsa_nome: 'Lancio corso' }));
        expect(riga({ tipo: modificata, autore_nome: 'Giulia Bianchi', risorsa_nome: nome })).toStrictEqual(riga({ tipo: modificata, autore_nome: 'Giulia Bianchi' }));
        expect(riga({ tipo: modificata, autore_nome: nome, risorsa_nome: nome })).toStrictEqual({ titolo: frasiItaliane[`notificationTitle.${modificata}`] });
    });

    // Sprint 33 · T4.2 (voce #1910). I caratteri che non si vedono non si tolgono da dentro un nome: tengono insieme un'emoji.
    it('un nome con un carattere che si vede resta com\'è, coi caratteri a larghezza zero che ha dentro: un\'emoji composta resta intera (sprint 33 · T4.2)', () => {
        const famiglia = '\u{1F469}\u{200D}\u{1F469}\u{200D}\u{1F467}\u{200D}\u{1F466}';

        expect([famiglia, `Ada ${famiglia}`, 'Ada\u{200B}Neri', 'Ada \u{2764}\u{FE0F}'].map(nomePulito)).toStrictEqual([famiglia, `Ada ${famiglia}`, 'Ada\u{200B}Neri', 'Ada \u{2764}\u{FE0F}']);
        // Review della PR #66 (R6). In testa a un nome non tengono insieme niente, e l'avatar prende l'iniziale dal primo
        // carattere: lì si tolgono, come gli spazi.
        expect(['\u{200B}A', '\u{3164}.', '\u{2800}\u{2801}', ' \u{3164} \u{200B}Mario Rossi', `\u{3164}${famiglia}`].map(nomePulito)).toStrictEqual(['A', '.', '\u{2801}', 'Mario Rossi', famiglia]);
        expect(riga({ tipo: modificata, autore_nome: `${'\u{3164}'.repeat(59)}Mario Rossi` }).titolo).toBe(`${isolato('Mario Rossi')} ha modificato una scheda`);
        expect(riga({ tipo: modificata, autore_nome: famiglia }).titolo).toBe(`${isolato(famiglia)} ha modificato una scheda`);
    });

    it('ciò che non è un testo non è un nome (T2.3)', () => {
        expect([undefined, null, 7, true, {}, ['Ada']].map(nomePulito)).toStrictEqual(Array(6).fill(undefined));
    });

    // Sprint 33 · T2 (voce #1890). Nel titolo il nome di chi ha fatto, oltre i 60 caratteri, è tagliato: i primi 59 e «…». Si conta
    // dopo la pulizia, e per caratteri come li vede chi legge (`Intl.Segmenter`): un'emoji o una lettera con l'accento composto
    // valgono uno e non si spezzano. Il taglio sta nel pezzo della campanella, non nel JS d'ingresso (`peso.test.ts`).
    describe('il nome di chi ha fatto oltre i 60 caratteri (sprint 33 · T2)', () => {
        const titoloDi = (nome: string) => riga({ tipo: modificata, autore_nome: nome }).titolo;
        const conIlNome = (nome: string) => `${isolato(nome)} ha modificato una scheda`;
        const famiglia = '\u{1F469}\u{200D}\u{1F469}\u{200D}\u{1F467}\u{200D}\u{1F466}';
        const accentata = 'e\u{0301}';

        it('di 60 sta intero; di 61 o più sta coi primi 59 e «…» (T2.1)', () => {
            expect(titoloDi('a'.repeat(60))).toBe(conIlNome('a'.repeat(60)));
            expect(titoloDi('a'.repeat(61))).toBe(conIlNome(`${'a'.repeat(59)}…`));
            expect(titoloDi('a'.repeat(255))).toBe(conIlNome(`${'a'.repeat(59)}…`));
        });

        it.each([
            ['un\'emoji composta', famiglia],
            ['una lettera con l\'accento composto', accentata],
        ])('%s vale un carattere e non si spezza (T2.1)', (_, carattere) => {
            expect(titoloDi(`${'a'.repeat(59)}${carattere}`)).toBe(conIlNome(`${'a'.repeat(59)}${carattere}`));
            expect(titoloDi(`${'a'.repeat(58)}${carattere}aa`)).toBe(conIlNome(`${'a'.repeat(58)}${carattere}…`));
            expect(titoloDi(carattere.repeat(60))).toBe(conIlNome(carattere.repeat(60)));
            expect(titoloDi(carattere.repeat(61))).toBe(conIlNome(`${carattere.repeat(59)}…`));
        });

        it('si conta dopo la pulizia: gli spazi intorno, quelli di fila e i caratteri di direzione non contano (T2.1)', () => {
            expect(titoloDi(`  \u{202E}${'a'.repeat(30)} \n\t ${'a'.repeat(29)}\u{2069} \n`)).toBe(conIlNome(`${'a'.repeat(30)} ${'a'.repeat(29)}`));
            expect(titoloDi(` ${'a'.repeat(30)}  ${'a'.repeat(30)} `)).toBe(conIlNome(`${'a'.repeat(30)} ${'a'.repeat(28)}…`));
        });

        // Review della PR #66 (R8).
        it('se il taglio cade dopo uno spazio, prima di «…» lo spazio non resta (T2.1)', () => {
            expect(titoloDi(`${'a'.repeat(58)} ${'b'.repeat(10)}`)).toBe(conIlNome(`${'a'.repeat(58)}…`));
        });

        it('dove `Intl.Segmenter` manca si conta per punti di codice: un\'emoji di due unità non si spezza (T2.1)', () => {
            const segmenter = Intl.Segmenter;
            Reflect.set(Intl, 'Segmenter', undefined);
            try {
                expect(titoloDi('a'.repeat(60))).toBe(conIlNome('a'.repeat(60)));
                expect(titoloDi(`${'a'.repeat(58)}\u{1F600}aa`)).toBe(conIlNome(`${'a'.repeat(58)}\u{1F600}…`));
                expect(titoloDi('\u{1F600}'.repeat(61))).toBe(conIlNome(`${'\u{1F600}'.repeat(59)}…`));
            } finally {
                Reflect.set(Intl, 'Segmenter', segmenter);
            }
            expect(Intl.Segmenter).toBe(segmenter);
        });

        it('il nome della cosa non si taglia, nel titolo e nella seconda riga; `nomePulito` non taglia (T2.2, T2.3)', () => {
            const cosa = 'c'.repeat(255);

            expect(riga({ tipo: modificata, autore_nome: 'Ada', risorsa_nome: cosa })).toStrictEqual({ titolo: `${isolato('Ada')} ha modificato la scheda «${isolato(cosa)}»` });
            expect(riga({ tipo: modificata, autore_nome: 'a'.repeat(61), risorsa_nome: cosa })).toStrictEqual({ titolo: `${isolato(`${'a'.repeat(59)}…`)} ha modificato la scheda «${isolato(cosa)}»` });
            expect(riga({ tipo: eliminata, autore_nome: 'a'.repeat(61), risorsa_nome: cosa })).toStrictEqual({ titolo: `${isolato(`${'a'.repeat(59)}…`)} ha eliminato una scheda`, sotto: cosa });
            expect(riga({ tipo: modificata, risorsa_nome: cosa }).sotto).toBe(cosa);
            expect(nomePulito('a'.repeat(255))).toBe('a'.repeat(255));
        });
    });

    it.each(['{{cosa}}', '%s', '{what}', '{who}', '$&', '$1', '$\'', '<b>x</b>', '&lt;'])('un nome «%s» resta nel titolo carattere per carattere (T2.5)', (nome) => {
        expect(riga({ tipo: modificata, autore_nome: nome, risorsa_nome: nome })).toStrictEqual({ titolo: `${isolato(nome)} ha modificato la scheda «${isolato(nome)}»` });
        expect(riga({ tipo: eliminata, autore_nome: nome, risorsa_nome: nome })).toStrictEqual({ titolo: `${isolato(nome)} ha eliminato una scheda`, sotto: nome });
        expect(nomePulito(nome)).toBe(nome);
    });
});

// Sprint 34 · T1 (voce #1929). In Chromium un `import()` che non è arrivato resta fallito, per quell'indirizzo, finché la
// pagina non si ricarica: la richiesta dopo importa lo stesso indirizzo con una coda, che cambia a ogni tentativo fallito.
// L'indirizzo non è quello che dice l'errore del browser, che dallo sprint 39 (T4) non si legge: è il nome che la build ha
// scritto nel testo di `importa`, risolto sull'indirizzo del JS. Qui al posto di `import()` c'è il caso.
describe('un pezzo a richiesta che non arriva si richiede con un altro indirizzo (sprint 34 · T1)', () => {
    const ORIGINE = 'https://app.zeiras.test';
    const CARTELLA = `${ORIGINE}/build/assets/`;
    const PEZZO = `${CARTELLA}campanella-D5veh6YO.js`;
    const nonArrivato = (indirizzo: string) => new TypeError(`Failed to fetch dynamically imported module: ${indirizzo}`);

    // Sprint 50 · T5 (voce #2056): dopo un pezzo non arrivato la richiesta dopo aspetta. Nei casi che non guardano l'attesa
    // l'orologio della pagina fa un minuto e un secondo a ogni lettura: ogni richiesta arriva quando l'attesa è finita.
    beforeEach(() => {
        let adesso = 0;
        vi.spyOn(performance, 'now').mockImplementation(() => (adesso += 61_000));
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    /**
     * Chi importa, al posto di `import()`: respinge con gli errori dati, uno per tentativo, e poi dà il pezzo. `testo` è la
     * funzione che importa il pezzo come la scrive la build, col nome che ha dato al file; `qui` l'indirizzo del JS che la
     * contiene. In `chiamate` c'è ciò che è stato importato: niente per l'`import()` di prima, o l'indirizzo.
     */
    function chiImporta(errori: unknown[] = [], { testo = '()=>import("./campanella-D5veh6YO.js")', qui = `${CARTELLA}app-BkT9x0aa.js` } = {}) {
        const chiamate: (string | undefined)[] = [];
        const prova = async (indirizzo?: string) => {
            chiamate.push(indirizzo);
            if (errori.length > 0) {
                throw errori.shift();
            }

            return 'il pezzo';
        };

        return { chiamate, chiedi: pezzoARichiesta(Object.assign(() => prova(), { toString: () => testo }), (indirizzo) => prova(indirizzo), qui) };
    }

    it('il pezzo che arriva al primo colpo si importa senza un indirizzo e senza coda, e a ogni richiesta allo stesso modo (T1.4)', async () => {
        const { chiamate, chiedi } = chiImporta();

        await expect(chiedi()).resolves.toBe('il pezzo');
        await expect(chiedi()).resolves.toBe('il pezzo');
        expect(chiamate).toStrictEqual([undefined, undefined]);
    });

    it('dopo un pezzo non arrivato la richiesta dopo importa il suo indirizzo con una coda, diversa a ogni tentativo, e l\'errore che esce è quello del browser (T1.1, T1.2)', async () => {
        const [primo, secondo] = [nonArrivato(PEZZO), nonArrivato(`${PEZZO}?r=1`)];
        const { chiamate, chiedi } = chiImporta([primo, secondo]);

        await expect(chiedi()).rejects.toBe(primo);
        await expect(chiedi()).rejects.toBe(secondo);
        await expect(chiedi()).resolves.toBe('il pezzo');
        expect(chiamate).toStrictEqual([undefined, `${PEZZO}?r=1`, `${PEZZO}?r=2`]);
    });

    // Sprint 35 · T3 (voce #1945). La coda cambia a ogni tentativo fallito, non a ogni richiesta: due richieste fatte insieme
    // importano lo stesso indirizzo, e per il browser lo stesso indirizzo è una richiesta sola e un modulo solo.
    it('dopo un pezzo non arrivato due richieste fatte insieme importano lo stesso indirizzo, con la stessa coda (sprint 35 · T3.1)', async () => {
        const { chiamate, chiedi } = chiImporta([nonArrivato(PEZZO)]);

        await expect(chiedi()).rejects.toThrow();
        await Promise.all([chiedi(), chiedi()]);
        expect(chiamate).toStrictEqual([undefined, `${PEZZO}?r=1`, `${PEZZO}?r=1`]);
    });

    it('se due richieste fatte insieme falliscono tutte e due, la richiesta dopo ha una coda che nessuna delle due aveva (sprint 35 · T3.1)', async () => {
        const { chiamate, chiedi } = chiImporta([nonArrivato(PEZZO), nonArrivato(`${PEZZO}?r=1`), nonArrivato(`${PEZZO}?r=1`)]);

        await expect(chiedi()).rejects.toThrow();
        await Promise.allSettled([chiedi(), chiedi()]);
        await chiedi();
        const ultimo = chiamate.at(-1);
        expect(chiamate.slice(1, 3)).toStrictEqual([`${PEZZO}?r=1`, `${PEZZO}?r=1`]);
        expect([ultimo?.startsWith(`${PEZZO}?r=`), ultimo === `${PEZZO}?r=1`]).toStrictEqual([true, false]);
    });

    it('arrivato il pezzo dopo un tentativo fallito, la richiesta dopo importa l\'indirizzo arrivato, con la stessa coda: il browser non lo scarica e non lo valuta da capo (sprint 35 · T3.2)', async () => {
        const { chiamate, chiedi } = chiImporta([nonArrivato(PEZZO)]);

        await expect(chiedi()).rejects.toThrow();
        await expect(chiedi()).resolves.toBe('il pezzo');
        await expect(chiedi()).resolves.toBe('il pezzo');
        expect(chiamate).toStrictEqual([undefined, `${PEZZO}?r=1`, `${PEZZO}?r=1`]);
    });

    // Sprint 39 · T4 (voci #1972 e #1973). L'indirizzo del pezzo non si legge più dall'errore del browser: è quello che la
    // build ha scritto nella funzione che lo importa, risolto sull'indirizzo del JS che la contiene.
    it.each([
        ['una coda sua', `${CARTELLA}app-BkT9x0aa.js?v=3`],
        ['una coda con una barra e due punti', `${CARTELLA}app-BkT9x0aa.js?da=/altro/../x`],
        ['un frammento', `${CARTELLA}app-BkT9x0aa.js#/pagina`],
    ])('se l\'indirizzo del JS d\'ingresso ha %s la richiesta dopo importa lo stesso il pezzo, dalla sua cartella e senza quella coda (sprint 39 · T4.1)', async (_caso, qui) => {
        const { chiamate, chiedi } = chiImporta([nonArrivato(PEZZO)], { qui });

        await expect(chiedi()).rejects.toThrow();
        await chiedi();
        expect(chiamate).toStrictEqual([undefined, `${PEZZO}?r=1`]);
    });

    it.each([
        ['in una cartella dentro quella dell\'ingresso', '()=>import("./pezzi/campanella-D5veh6YO.js")', `${CARTELLA}pezzi/campanella-D5veh6YO.js`],
        ['in una cartella accanto a quella dell\'ingresso', '()=>import("../pezzi/campanella-D5veh6YO.js")', `${ORIGINE}/build/pezzi/campanella-D5veh6YO.js`],
        ['in una cartella detta dalla radice', '()=>import("/build/pezzi/campanella-D5veh6YO.js")', `${ORIGINE}/build/pezzi/campanella-D5veh6YO.js`],
    ])('coi pezzi a richiesta %s la richiesta dopo importa il pezzo da lì (sprint 39 · T4.2)', async (_caso, testo, pezzo) => {
        const { chiamate, chiedi } = chiImporta([nonArrivato(pezzo)], { testo });

        await expect(chiedi()).rejects.toThrow();
        await chiedi();
        expect(chiamate).toStrictEqual([undefined, `${pezzo}?r=1`]);
    });

    // Come la build scrive la funzione non è di zr-core: il nome è l'argomento di `import(`, fra virgolette di qualunque
    // tipo, anche con altro prima.
    it.each([
        ['fra apici', '()=>import(\'./campanella-D5veh6YO.js\')'],
        ['fra accenti', '()=>import(`./campanella-D5veh6YO.js`)'],
        ['dentro la funzione che carica prima ciò che al pezzo serve', '()=>t(()=>import("./campanella-D5veh6YO.js"),__vite__mapDeps([0,1]))'],
        ['dopo un altro testo fra virgolette', '()=>t("./altro-file.js",()=>import("./campanella-D5veh6YO.js"))'],
        ['su più righe', '() => {\n    return import("./campanella-D5veh6YO.js");\n}'],
    ])('il nome del pezzo scritto %s si legge lo stesso (sprint 39 · T4.2)', async (_caso, testo) => {
        const { chiamate, chiedi } = chiImporta([nonArrivato(PEZZO)], { testo });

        await expect(chiedi()).rejects.toThrow();
        await chiedi();
        expect(chiamate).toStrictEqual([undefined, `${PEZZO}?r=1`]);
    });

    it.each([
        ['non ha un `import(`', '()=>carica("./campanella-D5veh6YO.js")'],
        ['importa un nome che non è scritto lì', '()=>import(nome)'],
        ['è vuoto', ''],
    ])('se il testo della funzione %s la richiesta dopo è l\'`import()` di prima, senza un indirizzo (sprint 39 · T4.2)', async (_caso, testo) => {
        const { chiamate, chiedi } = chiImporta([nonArrivato(PEZZO), nonArrivato(PEZZO)], { testo });

        await expect(chiedi()).rejects.toThrow();
        await expect(chiedi()).rejects.toThrow();
        await chiedi();
        expect(chiamate).toStrictEqual([undefined, undefined, undefined]);
    });

    // Ciò che l'errore dice non conta: in `import()` entra il pezzo della campanella, mai un indirizzo letto da un messaggio.
    it.each<[string, unknown]>([
        ['nomina un altro file della stessa cartella', nonArrivato(`${CARTELLA}altro-file.js`)],
        ['nomina un file di una cartella dentro quella', nonArrivato(`${CARTELLA}chunks/altro-file.js`)],
        ['nomina il pezzo con una coda sua', nonArrivato(`${PEZZO}?v=3`)],
        ['nomina il pezzo e poi altro', nonArrivato(`${PEZZO} e altro`)],
        ['risale con `..`', nonArrivato(`${CARTELLA}../../caricati/x.js`)],
        ['risale con `%2e%2e`', nonArrivato(`${CARTELLA}%2e%2e/%2E%2e/caricati/x.js`)],
        ['risale con la barra rovescia', nonArrivato(`${CARTELLA}..\\..\\caricati\\x.js`)],
        ['dice un indirizzo di un\'altra origine', nonArrivato('https://altro.example/campanella.js')],
        ['dice un indirizzo che comincia come l\'origine ma è di un altro host', nonArrivato(`${ORIGINE}.altro.example/campanella.js`)],
        ['dice un indirizzo di un\'altra origine con la cartella nella coda', nonArrivato(`https://altro.example/x.js?da=${CARTELLA}../x.js`)],
        ['scrive un `import(` suo', new TypeError('import("https://altro.example/x.js") failed')],
        ['non dice un indirizzo', new TypeError('Importing a module script failed.')],
        ['non è un errore', undefined],
    ])('se l\'errore %s la richiesta dopo chiede il pezzo della campanella, e l\'errore esce com\'è (sprint 39 · T4.3)', async (_caso, errore) => {
        const { chiamate, chiedi } = chiImporta([errore, errore]);

        await expect(chiedi()).rejects.toBe(errore);
        await expect(chiedi()).rejects.toBe(errore);
        await chiedi();
        expect(chiamate).toStrictEqual([undefined, `${PEZZO}?r=1`, `${PEZZO}?r=2`]);
    });

    /** L'orologio della pagina fermo dove dice il caso. */
    function orologio() {
        const ora = { adesso: 0 };
        vi.spyOn(performance, 'now').mockImplementation(() => ora.adesso);

        return ora;
    }

    it('dopo ogni pezzo non arrivato la richiesta dopo aspetta 1 secondo dal fallimento, poi 2, 4 e così via, fino a 60 e non di più: nell\'attesa non importa niente ed è respinta con l\'errore di prima; arrivato il pezzo niente aspetta (sprint 50 · T5.1, T5.2)', async () => {
        const ora = orologio();
        const errori = Array.from({ length: 9 }, (_, n) => nonArrivato(n ? `${PEZZO}?r=${n}` : PEZZO));
        const { chiamate, chiedi } = chiImporta([...errori]);

        await expect(chiedi()).rejects.toBe(errori[0]);
        for (const [n, secondi] of [1, 2, 4, 8, 16, 32, 60, 60].entries()) {
            const fallito = ora.adesso;
            ora.adesso = fallito + secondi * 1_000 - 1;
            await expect(chiedi()).rejects.toBe(errori[n]);
            expect(chiamate).toHaveLength(n + 1);

            ora.adesso = fallito + secondi * 1_000;
            await expect(chiedi()).rejects.toBe(errori[n + 1]);
            expect(chiamate).toHaveLength(n + 2);
            expect(chiamate.at(-1)).toBe(`${PEZZO}?r=${n + 1}`);
        }

        ora.adesso += 60_000;
        await expect(chiedi()).resolves.toBe('il pezzo');
        await expect(chiedi()).resolves.toBe('il pezzo');
        expect(chiamate.slice(-2)).toStrictEqual([`${PEZZO}?r=9`, `${PEZZO}?r=9`]);
    });

    it('chi chiede senza attesa — «Riprova» del pannello delle notifiche — importa subito, anche nell\'attesa, e un altro fallimento allunga l\'attesa di chi chiede dopo (sprint 50 · T5.5)', async () => {
        const ora = orologio();
        const errori = [nonArrivato(PEZZO), nonArrivato(`${PEZZO}?r=1`)];
        const { chiamate, chiedi } = chiImporta([...errori]);

        await expect(chiedi()).rejects.toBe(errori[0]);
        ora.adesso = 500;
        await expect(chiedi(true)).rejects.toBe(errori[1]);
        expect(chiamate).toStrictEqual([undefined, `${PEZZO}?r=1`]);

        ora.adesso = 2_499;
        await expect(chiedi()).rejects.toBe(errori[1]);
        expect(chiamate).toHaveLength(2);
        ora.adesso = 2_500;
        await expect(chiedi()).resolves.toBe('il pezzo');
        expect(chiamate).toStrictEqual([undefined, `${PEZZO}?r=1`, `${PEZZO}?r=2`]);
    });

    // Sprint 52 · T3 (voce #2081). Il primo fuoco nel campo della ricerca e la prima parola chiedono il pezzo insieme: se non
    // arriva, per l'attesa e per la coda è un tentativo fallito solo. Conta il fallimento della richiesta partita col numero
    // di tentativi di adesso; quello di una richiesta partita insieme a lei, che arriva dopo, no.
    it('due richieste partite insieme, che non arrivano, contano un fallimento solo: la richiesta dopo aspetta 1 secondo e ha la coda `?r=1` (sprint 52 · T3.1)', async () => {
        const ora = orologio();
        const errori = [nonArrivato(PEZZO), nonArrivato(PEZZO)];
        const { chiamate, chiedi } = chiImporta([...errori]);

        await Promise.allSettled([chiedi(), chiedi()]);
        expect(chiamate).toStrictEqual([undefined, undefined]);

        ora.adesso = 999;
        await expect(chiedi()).rejects.toThrow();
        expect(chiamate).toHaveLength(2);
        ora.adesso = 1_000;
        await expect(chiedi()).resolves.toBe('il pezzo');
        expect(chiamate).toStrictEqual([undefined, undefined, `${PEZZO}?r=1`]);
    });

    it('anche dopo un fallimento due richieste partite insieme, che non arrivano, sono un tentativo solo: l\'attesa dopo è di 2 secondi e non di 4, e la coda `?r=2` (sprint 52 · T3.1)', async () => {
        const ora = orologio();
        const errori = [nonArrivato(PEZZO), nonArrivato(`${PEZZO}?r=1`), nonArrivato(`${PEZZO}?r=1`)];
        const { chiamate, chiedi } = chiImporta([...errori]);

        await expect(chiedi()).rejects.toBe(errori[0]);
        ora.adesso = 1_000;
        await Promise.allSettled([chiedi(), chiedi()]);
        expect(chiamate).toStrictEqual([undefined, `${PEZZO}?r=1`, `${PEZZO}?r=1`]);

        ora.adesso = 2_999;
        await expect(chiedi()).rejects.toThrow();
        expect(chiamate).toHaveLength(3);
        ora.adesso = 3_000;
        await expect(chiedi()).resolves.toBe('il pezzo');
        expect(chiamate.at(-1)).toBe(`${PEZZO}?r=2`);
    });
});

// Sprint 34 · T2 (voce #1930). Una notifica può raccontare più azioni, e la cosa di cui parla può stare in una board: la parte
// server li dà in `azioni` (un intero da 1 in su) e `board_nome`. Quando sotto il titolo non c'è il nome della cosa, la riga di
// sotto dice quante volte (da due in su) e in quale board. Il nome della board lo ha scritto una persona: pulito e isolato.
describe('la riga sotto il titolo: quante azioni, e in quale board (sprint 34 · T2)', () => {
    const isolato = (nome: string) => `\u{2068}${nome}\u{2069}`;
    const modificata = 'com.zeiras.board.scheda.modificata';
    const eliminata = 'com.zeiras.board.scheda.eliminata';
    const diAda = { tipo: modificata, autore_nome: 'Ada', risorsa_nome: 'Bozza' };
    const titoloDiAda = `${isolato('Ada')} ha modificato la scheda «${isolato('Bozza')}»`;
    const LINGUE = [['it', frasiItaliane], ['es', frasiSpagnole], ['en', frasiInglesi]] as const;
    const riga = (notifica: Record<string, unknown>, lingua = 'it') => rigaConLeFrasi(frasiDi(lingua), notifica, lingua);
    const frasiDi = (lingua: string): FrasiDelleNotifiche => ({ ...frasiInglesi, ...(LINGUE.find(([codice]) => codice === lingua)?.[1] ?? {}) });

    it('con 3 azioni e la board «Lancio» sotto il titolo c\'è «3 volte, nella board «Lancio»», in spagnolo «en el tablero», in inglese “on the board”, mai “in the board” (T2.1)', () => {
        expect(riga({ ...diAda, azioni: 3, board_nome: 'Lancio' })).toStrictEqual({ titolo: titoloDiAda, sotto: `3 volte, nella board «${isolato('Lancio')}»` });
        expect(riga({ ...diAda, azioni: 3, board_nome: 'Lancio' }, 'es').sotto).toBe(`3 veces, en el tablero «${isolato('Lancio')}»`);
        expect(riga({ ...diAda, azioni: 3, board_nome: 'Lancio' }, 'en').sotto).toBe(`3 times, on the board “${isolato('Lancio')}”`);
        expect(LINGUE.map(([lingua]) => riga({ ...diAda, azioni: 12, board_nome: 'Lancio' }, lingua).sotto).join(' ')).not.toMatch(/in the board/i);
    });

    it('con una sola azione e la board c\'è solo la board; con 3 azioni e senza board solo il conto; con una sola e senza board niente, come prima: mai «1 volte» né «1 volta» (T2.2)', () => {
        const attese = { it: [`Nella board «${isolato('Lancio')}»`, '3 volte'], es: [`En el tablero «${isolato('Lancio')}»`, '3 veces'], en: [`On the board “${isolato('Lancio')}”`, '3 times'] };
        for (const [lingua] of LINGUE) {
            expect([lingua, riga({ ...diAda, azioni: 1, board_nome: 'Lancio' }, lingua).sotto, riga({ ...diAda, azioni: 3, board_nome: null }, lingua).sotto]).toStrictEqual([lingua, ...attese[lingua]]);
            // Senza la chiave della board è come con null: CRM, workspace, cartella, o una parte server di prima.
            expect(riga({ ...diAda, azioni: 3 }, lingua).sotto).toBe(attese[lingua][1]);
            expect(riga({ ...diAda, azioni: 1, board_nome: null }, lingua)).toStrictEqual(riga(diAda, lingua));
            expect(Object.keys(riga({ ...diAda, azioni: 1, board_nome: null }, lingua))).toStrictEqual(['titolo']);
        }
        // Il conto si scrive da due in su, e solo se è un intero: ogni altro valore è una sola azione.
        for (const azioni of [1, 0, -3, 2.5, '3', null, undefined, true, Number.NaN, Number.POSITIVE_INFINITY, [3]]) {
            expect([azioni, riga({ ...diAda, azioni, board_nome: 'Lancio' }).sotto]).toStrictEqual([azioni, `Nella board «${isolato('Lancio')}»`]);
            expect([azioni, Object.keys(riga({ ...diAda, azioni }))]).toStrictEqual([azioni, ['titolo']]);
        }
        expect(JSON.stringify(LINGUE.map(([lingua]) => [1, 2, 3].map((azioni) => riga({ ...diAda, azioni, board_nome: 'Lancio' }, lingua))))).not.toMatch(/\b1 (volt|ve[cz]|time)/);
    });

    it('quando sotto il titolo c\'è il nome della cosa resta il nome: senza chi ha fatto, e con la frase con solo chi; senza il nome sotto, conto e board (T2.3)', () => {
        const conto = { azioni: 3, board_nome: 'Lancio' };
        const sotto = `3 volte, nella board «${isolato('Lancio')}»`;

        // Il titolo di prima, col nome sotto: come nella `v2.0.0`.
        expect(riga({ tipo: modificata, autore_nome: null, risorsa_nome: 'Bozza', ...conto })).toStrictEqual({ titolo: 'Scheda modificata', sotto: 'Bozza' });
        expect(riga({ tipo: 'com.zeiras.uat.ignoto', autore_nome: 'Ada', risorsa_nome: 'Bozza', ...conto })).toStrictEqual({ titolo: testi('it').notificationTitle, sotto: 'Bozza' });
        // Una cosa eliminata non ha il nome: la frase con solo chi, e sotto il conto e la board.
        expect(riga({ tipo: eliminata, autore_nome: 'Ada', risorsa_nome: null, ...conto })).toStrictEqual({ titolo: `${isolato('Ada')} ha eliminato una scheda`, sotto });
        // Né chi né il nome: il titolo di prima, e sotto il conto e la board.
        expect(riga({ tipo: modificata, ...conto })).toStrictEqual({ titolo: 'Scheda modificata', sotto });
    });

    it('il nome della board esce pulito e isolato; uno di soli caratteri che non si vedono è una board che manca; un segnaposto o un `$&` nel nome restano testo (T2.4)', () => {
        const conLaBoard = (board_nome: unknown, azioni = 3) => riga({ ...diAda, azioni, board_nome }).sotto;

        expect(conLaBoard('Lan\u{202E}cio')).toBe(`3 volte, nella board «${isolato('Lancio')}»`);
        expect(conLaBoard('\u{202E}oicnaL')).not.toContain('\u{202E}');
        expect(conLaBoard(' \tLancio\nQ4 ')).toBe(`3 volte, nella board «${isolato('Lancio Q4')}»`);
        expect(conLaBoard('\u{2068}Lancio\u{2069}', 1)).toBe(`Nella board «${isolato('Lancio')}»`);
        for (const vuota of ['', '   ', '\u{202E}', '\u{202E}\u{200B} \n', null, undefined, 7, ['Lancio'], { nome: 'Lancio' }]) {
            expect([vuota, conLaBoard(vuota), conLaBoard(vuota, 1)]).toStrictEqual([vuota, '3 volte', undefined]);
        }
        expect(conLaBoard('{n} {board} {who}')).toBe(`3 volte, nella board «${isolato('{n} {board} {who}')}»`);
        expect(conLaBoard('$& $1 $`')).toBe(`3 volte, nella board «${isolato('$& $1 $`')}»`);
    });

    it('il pannello e chi mostra le notifiche in una pagina sua hanno la stessa riga di sotto, in ogni lingua; senza le frasi della riga non c\'è niente, mai un segnaposto (T2.6)', async () => {
        const { rigaDellaNotifica } = await import('./frasi');
        const notifiche = [1, 2, 3, 40].flatMap((azioni) => ['Lancio', null].flatMap((board_nome) => [diAda, { tipo: eliminata, autore_nome: 'Ada' }, { tipo: modificata, risorsa_nome: 'Bozza' }, { tipo: modificata }].map((notifica) => ({ ...notifica, azioni, board_nome }))));

        expect(notifiche).toHaveLength(32);
        for (const lingua of ['it', 'es', 'en', 'es-AR', 'zz']) {
            for (const notifica of notifiche) {
                expect([lingua, notifica, riga(notifica, lingua.slice(0, 2))]).toStrictEqual([lingua, notifica, rigaDellaNotifica(notifica, lingua)]);
            }
        }
        expect(rigaDellaNotifica({ ...diAda, azioni: 3, board_nome: 'Lancio' }, 'it')).toStrictEqual({ titolo: titoloDiAda, sotto: `3 volte, nella board «${isolato('Lancio')}»` });
        // Frasi arrivate senza quelle della riga di sotto (un file di prima, ancora in memoria): la riga non c'è.
        const diPrima = Object.fromEntries(Object.entries(frasiItaliane).filter(([chiave]) => !chiave.startsWith('notificationUnder'))) as FrasiDelleNotifiche;
        expect(rigaConLeFrasi(diPrima, { ...diAda, azioni: 3, board_nome: 'Lancio' }, 'it')).toStrictEqual({ titolo: titoloDiAda });
    });
});

// Sprint 74 · T1 (voce 2548; Decisione di zr-pm del 26/10). Le tre notifiche di Bookings dicono quando: la parte server passa
// `quando` (l'istante in UTC e il fuso della pagina), e la cornice scrive il giorno e l'ora in quel fuso e nella lingua di chi
// legge, al posto di `{when}`. Chi prenota è un ospite, e il backoffice non ne dà il nome (`autore_nome` null): il titolo dice il
// nome del servizio (`risorsa_nome`) e la data, o la sola data quando il nome non c'è. Senza un `quando` che sa scrivere il
// titolo è quello del tipo, senza la data: mai un segnaposto, mai «Invalid Date», mai un posto vuoto.
describe('le notifiche di Bookings, con la data', () => {
    const frasiDi = { it: frasiItaliane, en: frasiInglesi, es: frasiSpagnole } as Record<string, FrasiDelleNotifiche>;
    const ROMA = { il: '2026-11-04T09:00:00Z', fuso: 'Europe/Rome' };
    const TOKYO = { il: '2026-11-04T09:00:00Z', fuso: 'Asia/Tokyo' };
    const prenotazione = (fine: string, quando?: unknown, risorsa_nome: unknown = 'Personal training') => ({ tipo: `bookings.prenotazione.${fine}`, autore_nome: null, risorsa_nome, quando });
    const isolato = (titolo: string) => titolo.replace('Personal training', '\u2068Personal training\u2069');
    const conLaData = (titolo: string, data: string) => `${isolato(titolo)}\u2068${data}\u2069`;
    const riga = (fine: string, lingua: string, quando?: unknown, risorsa_nome?: unknown) => rigaConLeFrasi(frasiDi[lingua]!, prenotazione(fine, quando, risorsa_nome), lingua);
    const quandiCheNonSiScrivono: unknown[] = [
        undefined, null, '2026-11-04T09:00:00Z', 7, [], {}, { il: '2026-11-04T09:00:00Z' }, { fuso: 'Europe/Rome' },
        { il: '2026-11-04T09:00:00Z', fuso: 'Europa/Roma' }, { il: '2026-11-04T09:00:00Z', fuso: '' }, { il: '2026-11-04T09:00:00Z', fuso: 7 },
        { il: 'domani', fuso: 'Europe/Rome' }, { il: '', fuso: 'Europe/Rome' }, { il: null, fuso: 'Europe/Rome' },
    ];

    it.each([
        ['it', 'creata', 'Nuova prenotazione: Personal training, ', 'Nuova prenotazione, ', 'mer 4 nov, 10:00', 'mer 4 nov, 18:00'],
        ['it', 'spostata', 'Prenotazione spostata: Personal training, a ', 'Prenotazione spostata a ', 'mer 4 nov, 10:00', 'mer 4 nov, 18:00'],
        ['it', 'annullata', 'Prenotazione annullata: Personal training, ', 'Prenotazione annullata, ', 'mer 4 nov, 10:00', 'mer 4 nov, 18:00'],
        ['en', 'creata', 'New booking: Personal training, ', 'New booking, ', 'Wed, Nov 4, 10:00 AM', 'Wed, Nov 4, 06:00 PM'],
        ['en', 'spostata', 'Booking moved: Personal training, to ', 'Booking moved to ', 'Wed, Nov 4, 10:00 AM', 'Wed, Nov 4, 06:00 PM'],
        ['en', 'annullata', 'Booking cancelled: Personal training, ', 'Booking cancelled, ', 'Wed, Nov 4, 10:00 AM', 'Wed, Nov 4, 06:00 PM'],
        ['es', 'creata', 'Nueva reserva: Personal training, ', 'Nueva reserva, ', 'mié, 4 nov, 10:00', 'mié, 4 nov, 18:00'],
        ['es', 'spostata', 'Reserva movida: Personal training, al ', 'Reserva movida al ', 'mié, 4 nov, 10:00', 'mié, 4 nov, 18:00'],
        ['es', 'annullata', 'Reserva cancelada: Personal training, ', 'Reserva cancelada, ', 'mié, 4 nov, 10:00', 'mié, 4 nov, 18:00'],
    ])('in "%s" la notifica `.%s` ha il titolo col servizio e la data, o con la sola data senza il servizio, nel fuso della notifica e non in UTC o in quello del browser (sprint 74 · T1.1, T1.2)', (lingua, fine, colServizio, soloData, aRoma, aTokyo) => {
        expect(riga(fine, lingua, ROMA)).toStrictEqual({ titolo: conLaData(colServizio, aRoma) });
        expect(riga(fine, lingua, TOKYO)).toStrictEqual({ titolo: conLaData(colServizio, aTokyo) });
        for (const senzaNome of [null, '', '   ']) {
            expect([senzaNome, riga(fine, lingua, ROMA, senzaNome)]).toStrictEqual([senzaNome, { titolo: conLaData(soloData, aRoma) }]);
        }
    });

    it.each([
        ['it', 'creata', 'Nuova prenotazione'], ['it', 'spostata', 'Prenotazione spostata'], ['it', 'annullata', 'Prenotazione annullata'],
        ['en', 'creata', 'New booking'], ['en', 'spostata', 'Booking moved'], ['en', 'annullata', 'Booking cancelled'],
        ['es', 'creata', 'Nueva reserva'], ['es', 'spostata', 'Reserva movida'], ['es', 'annullata', 'Reserva cancelada'],
    ])('in "%s" la notifica `.%s` senza un `quando` che si sa scrivere ha il titolo del tipo, col servizio sotto se c\'è (sprint 74 · T1.2, T1.4)', (lingua, fine, delTipo) => {
        for (const quando of quandiCheNonSiScrivono) {
            const conIlServizio = riga(fine, lingua, quando);
            expect([quando, conIlServizio]).toStrictEqual([quando, { titolo: delTipo, sotto: 'Personal training' }]);
            expect([quando, riga(fine, lingua, quando, null)]).toStrictEqual([quando, { titolo: delTipo }]);
            expect(conIlServizio.titolo).not.toMatch(/\{when\}|\{what\}|Invalid|NaN|\u2068\u2069|, $| $/);
        }
    });

    it.each(['it', 'en', 'es'])('in "%s" nessun nome di persona nel titolo, nemmeno se il backoffice lo mandasse, con la data o senza (sprint 74 · T1.1, T1.4; Decisione di zr-pm del 26/10; revisione, R1)', (lingua) => {
        for (const fine of ['creata', 'spostata', 'annullata']) {
            for (const risorsa_nome of ['Personal training', null]) {
                for (const quando of [ROMA, ...quandiCheNonSiScrivono]) {
                    // Lo stesso titolo, e la stessa riga di sotto, che senza chi (seconda lettura della revisione, N2).
                    const conChi = rigaConLeFrasi(frasiDi[lingua]!, { ...prenotazione(fine, quando, risorsa_nome), autore_nome: 'Mario Rossi' }, lingua);
                    expect([fine, risorsa_nome, quando, conChi]).toStrictEqual([fine, risorsa_nome, quando, riga(fine, lingua, quando, risorsa_nome)]);
                    expect(conChi.titolo.includes('Mario Rossi')).toBe(false);
                }
            }
        }
    });

    it('i tipi di Bookings che il backoffice non manda — col prefisso `com.zeiras.`, o la `.cambiata` di prima — hanno il titolo di ripiego (sprint 74 · T1.8)', async () => {
        const { titoloDellaNotifica } = await import('./frasi');
        for (const tipo of ['com.zeiras.bookings.prenotazione.creata', 'com.zeiras.bookings.prenotazione.spostata', 'bookings.prenotazione.cambiata', 'com.zeiras.bookings.prenotazione.cambiata', 'bookings.prenotazione']) {
            expect([tipo, titoloDellaNotifica(tipo, 'it')]).toStrictEqual([tipo, 'Novità nel workspace']);
        }
        expect(titoloDellaNotifica('bookings.prenotazione.spostata', 'it')).toBe('Prenotazione spostata');
    });

    // Revisione dello sprint 74 (R1): la data si scrive nella lingua dei testi (`linguaDeiTesti`), come la ricerca e la data
    // relativa del pannello: con «es_ES» Intl rifiuterebbe il codice, e con una lingua che la cornice non ha la frase è inglese.
    it.each([
        ['es_ES', 'es', 'Nueva reserva: Personal training, ', 'mié, 4 nov, 10:00', '3 de noviembre de 2026'],
        ['zz', 'en', 'New booking: Personal training, ', 'Wed, Nov 4, 10:00 AM', 'November 3, 2026'],
        ['fr', 'en', 'New booking: Personal training, ', 'Wed, Nov 4, 10:00 AM', 'November 3, 2026'],
    ])('con la lingua "%s" la data del titolo è nella lingua dei testi ("%s"), come la frase (revisione dello sprint 74, R1)', (lingua, deiTesti, titolo, aRoma, giorno) => {
        expect(rigaConLeFrasi(frasiDi[deiTesti]!, prenotazione('creata', ROMA), lingua)).toStrictEqual({ titolo: conLaData(titolo, aRoma) });
        const scadenza = rigaConLeFrasi(frasiDi[deiTesti]!, { tipo: 'crm.scadenza.in_preavviso', autore_nome: null, risorsa_nome: 'Certificato medico', quando: { il: '2026-11-02T23:00:00Z', fuso: 'Europe/Rome' } }, lingua);
        expect(scadenza.titolo.endsWith(`\u2068${giorno}\u2069`)).toBe(true);
    });

    // Sprint 74 · T1.7 (zr-pm, zr-crm): il preavviso di una scadenza non ha chi; col nome del tipo (`risorsa_nome`) e `quando`
    // il titolo dice che cosa scade e il giorno, nel fuso della notifica, col mese per esteso e l'anno, senza l'ora.
    it.each([
        ['it', 'Certificato medico scade il ', '3 novembre 2026'],
        ['en', 'Certificato medico is due ', 'November 3, 2026'],
        ['es', 'Certificato medico vence el ', '3 de noviembre de 2026'],
    ])('in "%s" il preavviso di una scadenza col nome e la data ha il titolo con che cosa e il giorno nel fuso della notifica; senza il nome o la data, il titolo di prima (sprint 74 · T1.7)', (lingua, titolo, giorno) => {
        const scadenza = (risorsa_nome: unknown, quando: unknown, autore_nome: unknown = null) => rigaConLeFrasi(frasiDi[lingua]!, { tipo: 'crm.scadenza.in_preavviso', autore_nome, risorsa_nome, quando }, lingua);
        // Mezzanotte del 3 novembre a Roma: in UTC è ancora il 2.
        const MEZZANOTTE = { il: '2026-11-02T23:00:00Z', fuso: 'Europe/Rome' };
        const conLaData = `${titolo.replace('Certificato medico', '\u2068Certificato medico\u2069')}\u2068${giorno}\u2069`;
        const diPrima = frasiDi[lingua]!['notificationTitle.crm.scadenza.in_preavviso'];

        expect(scadenza('Certificato medico', MEZZANOTTE)).toStrictEqual({ titolo: conLaData });
        expect(scadenza('Certificato medico', MEZZANOTTE, 'Giulia Bianchi')).toStrictEqual({ titolo: conLaData });
        expect(scadenza(null, MEZZANOTTE)).toStrictEqual({ titolo: diPrima });
        for (const quando of [null, undefined, { il: '2026-11-02T23:00:00Z' }, { il: '2026-11-02T23:00:00Z', fuso: 'Europa/Roma' }]) {
            expect(scadenza('Certificato medico', quando)).toStrictEqual({ titolo: diPrima, sotto: 'Certificato medico' });
        }
        expect(typeof diPrima).toBe('string');
    });

    it('senza la frase col servizio resta quella con la sola data, col servizio sotto; e `{when}` dentro il nome del servizio resta testo (sprint 74 · T1.4)', () => {
        const { 'notificationTitleWhatWhen.bookings.prenotazione.creata': _tolta, ...frasi } = frasiItaliane as FrasiDelleNotifiche;
        expect(rigaConLeFrasi(frasi, prenotazione('creata', ROMA), 'it')).toStrictEqual({ titolo: 'Nuova prenotazione, \u2068mer 4 nov, 10:00\u2069', sotto: 'Personal training' });
        expect(rigaConLeFrasi(frasiItaliane, prenotazione('creata', ROMA, 'Corso {when} {what}'), 'it').titolo).toBe('Nuova prenotazione: \u2068Corso {when} {what}\u2069, \u2068mer 4 nov, 10:00\u2069');
    });
});

// Sprint 116 · T2 (voce 3398). Le quattro notifiche da cliente di Bookings (contratto 8e80fafb, zr-backoffice 3323): la prenotazione di chi
// è cliente di un'azienda confermata, spostata, annullata, e il suo promemoria. Le legge chi ha prenotato, non lo staff: le
// parole sono sue («la tua prenotazione»), e nessun titolo è quello di un altro tipo, nemmeno dei tre di Bookings dello staff.
// Come quelli, col servizio (`risorsa_nome`) e la data, o con la sola data quando il servizio non c'è.
describe('le notifiche da cliente di Bookings', () => {
    const frasiDi = { it: frasiItaliane, en: frasiInglesi, es: frasiSpagnole } as Record<string, FrasiDelleNotifiche>;
    const ROMA = { il: '2026-11-04T09:00:00Z', fuso: 'Europe/Rome' };
    const daCliente = (fine: string, quando?: unknown, risorsa_nome: unknown = 'Personal training') => ({ tipo: `bookings.cliente.prenotazione.${fine}`, autore_nome: null, risorsa_nome, quando });
    const conLaData = (titolo: string, data: string) => `${titolo.replace('Personal training', '⁨Personal training⁩')}⁨${data}⁩`;
    const riga = (fine: string, lingua: string, quando?: unknown, risorsa_nome?: unknown) => rigaConLeFrasi(frasiDi[lingua]!, daCliente(fine, quando, risorsa_nome), lingua);

    it.each([
        ['it', 'confermata', 'La tua prenotazione è confermata', 'La tua prenotazione è confermata: Personal training, ', 'La tua prenotazione è confermata, ', 'mer 4 nov, 10:00'],
        ['it', 'spostata', 'La tua prenotazione è stata spostata', 'La tua prenotazione è stata spostata: Personal training, a ', 'La tua prenotazione è stata spostata a ', 'mer 4 nov, 10:00'],
        ['it', 'annullata', 'La tua prenotazione è stata annullata', 'La tua prenotazione è stata annullata: Personal training, ', 'La tua prenotazione è stata annullata, ', 'mer 4 nov, 10:00'],
        ['it', 'promemoria', 'Promemoria della tua prenotazione', 'Promemoria: Personal training, ', 'Promemoria: la tua prenotazione, ', 'mer 4 nov, 10:00'],
        ['en', 'confermata', 'Your booking is confirmed', 'Your booking is confirmed: Personal training, ', 'Your booking is confirmed, ', 'Wed, Nov 4, 10:00 AM'],
        ['en', 'spostata', 'Your booking was moved', 'Your booking was moved: Personal training, to ', 'Your booking was moved to ', 'Wed, Nov 4, 10:00 AM'],
        ['en', 'annullata', 'Your booking was cancelled', 'Your booking was cancelled: Personal training, ', 'Your booking was cancelled, ', 'Wed, Nov 4, 10:00 AM'],
        ['en', 'promemoria', 'Booking reminder', 'Reminder: Personal training, ', 'Reminder: your booking, ', 'Wed, Nov 4, 10:00 AM'],
        ['es', 'confermata', 'Tu reserva está confirmada', 'Tu reserva está confirmada: Personal training, ', 'Tu reserva está confirmada, ', 'mié, 4 nov, 10:00'],
        ['es', 'spostata', 'Tu reserva ha sido movida', 'Tu reserva ha sido movida: Personal training, al ', 'Tu reserva ha sido movida al ', 'mié, 4 nov, 10:00'],
        ['es', 'annullata', 'Tu reserva ha sido cancelada', 'Tu reserva ha sido cancelada: Personal training, ', 'Tu reserva ha sido cancelada, ', 'mié, 4 nov, 10:00'],
        ['es', 'promemoria', 'Recordatorio de tu reserva', 'Recordatorio: Personal training, ', 'Recordatorio: tu reserva, ', 'mié, 4 nov, 10:00'],
    ])('in "%s" la notifica da cliente `.%s` ha il titolo suo, col servizio e la data, con la sola data, o senza data (sprint 116 · T2.1)', (lingua, fine, delTipo, colServizio, soloData, aRoma) => {
        expect(riga(fine, lingua, ROMA)).toStrictEqual({ titolo: conLaData(colServizio, aRoma) });
        expect(riga(fine, lingua, ROMA, null)).toStrictEqual({ titolo: conLaData(soloData, aRoma) });
        expect(riga(fine, lingua)).toStrictEqual({ titolo: delTipo, sotto: 'Personal training' });
        expect(riga(fine, lingua, undefined, null)).toStrictEqual({ titolo: delTipo });
    });

    it.each(['it', 'en', 'es'])('in "%s" i quattro titoli da cliente sono diversi fra loro e da quello di ogni altro tipo, i tre di Bookings dello staff compresi (sprint 116 · T2.1)', (lingua) => {
        const frasi = frasiDi[lingua] as Record<string, string>;
        const daCliente = ['confermata', 'spostata', 'annullata', 'promemoria'].map((fine) => `bookings.cliente.prenotazione.${fine}`);
        for (const forma of ['notificationTitle', 'notificationTitleWhatWhen', 'notificationTitleWhen']) {
            const loro = daCliente.map((tipo) => frasi[`${forma}.${tipo}`]);
            const altri = Object.entries(frasi).flatMap(([chiave, testo]) => (chiave.startsWith(`${forma}.`) && !daCliente.includes(chiave.slice(forma.length + 1)) ? [testo] : []));
            expect([forma, loro.every((testo) => typeof testo === 'string' && testo.trim() !== '')]).toStrictEqual([forma, true]);
            expect([forma, new Set(loro).size]).toStrictEqual([forma, 4]);
            expect([forma, loro.filter((testo) => altri.includes(testo!))]).toStrictEqual([forma, []]);
        }
        expect(daCliente.map((tipo) => frasi[`notificationTitle.${tipo}`])).not.toContain(frasi['notificationTitle']);
    });
});

// Sprint 74 · T2 (voce 2549): le risorse della ricerca di Bookings stanno in `resources/registro/ricerca.json`, i loro testi in
// `resources/lingue/ricerca/`, e li legge solo il pezzo della ricerca; nella voce del registro ci sono solo i loro tipi (`fonti`),
// e nelle lingue della cornice i loro nomi da elenco, per l'invito.
describe('le risorse della ricerca fuori dal registro (sprint 74 · T2)', () => {
    const dellaRicerca = risorseDellaRicerca as Record<string, RisorsaDelProdotto[]>;
    const fileDellaRicerca = import.meta.glob<Record<string, unknown>>('../lingue/ricerca/*.json', { eager: true, import: 'default' });
    /**
     * Le chiavi dei testi del pezzo: il nome del gruppo di ogni risorsa, `<voce>.<tipo>`, e il testo di ogni suo codice; poi,
     * dalla `v3.9.0`, il testo di ogni codice delle risorse del registro.
     */
    const chiavi = [
        ...Object.entries(dellaRicerca).flatMap(([id, risorse]) =>
            risorse.flatMap((risorsa) => [`${id}.${risorsa.tipo}`, ...Object.entries(risorsa.codici ?? {}).flatMap(([chiave, codici]) => codici.map((codice) => `searchContext.${id}.${risorsa.tipo}.${chiave}.${codice}`))]),
        ),
        ...codiciDelRegistro.map((codice) => `searchContext.${codice}`),
        // Dalla `v3.10.0` quanti risultati ha trovato (voce 2801), che dice solo il pezzo.
        'searchCount',
    ];

    it('ogni lingua della cornice ha il suo file dei testi della ricerca, con tutte e sole le chiavi delle risorse di ricerca.json e dei codici del registro, e testi non vuoti senza spazi ai bordi (T2.1, T2.2, T2.3; v3.9.0)', () => {
        expect(Object.keys(fileDellaRicerca).map((percorso) => percorso.replace(/^.*\/|\.json$/g, '')).sort()).toStrictEqual([...lingue].sort());
        expect(chiavi).toStrictEqual([
            'bookings.bookings.prenotazione', 'searchContext.bookings.bookings.prenotazione.stato.confermata', 'searchContext.bookings.bookings.prenotazione.stato.svolta',
            'searchContext.bookings.bookings.prenotazione.stato.non_presentato', 'searchContext.bookings.bookings.prenotazione.stato.annullata', 'bookings.bookings.calendario',
            'searchContext.home.workspace.membro.ruolo.proprietario', 'searchContext.home.workspace.membro.ruolo.amministratore', 'searchContext.home.workspace.membro.ruolo.membro',
            'searchContext.crm.crm.trattativa.esito.vinta', 'searchContext.crm.crm.trattativa.esito.persa', 'searchCount',
        ]);
        for (const testi of Object.values(fileDellaRicerca)) {
            expect(Object.keys(testi).sort()).toStrictEqual([...chiavi].sort());
            expect(Object.values(testi).filter((testo) => typeof testo !== 'string' || testo === '' || testo.trim() !== testo)).toStrictEqual([]);
        }
    });

    it('una voce del registro ha `risorse` o `fonti`, mai tutte e due; `fonti` sono i tipi delle sue risorse in ricerca.json, nel loro ordine, e ognuno ha il suo nome da elenco nelle lingue della cornice (T2.5)', () => {
        expect(registro.filter((voce) => voce.risorse && voce.fonti).map((voce) => voce.id)).toStrictEqual([]);
        expect(registro.filter((voce) => voce.fonti).map((voce) => [voce.id, voce.fonti])).toStrictEqual(Object.entries(dellaRicerca).map(([id, risorse]) => [id, risorse.map((risorsa) => risorsa.tipo)]));
        const tipi: TipoDellaRicerca[] = ['bookings.bookings.prenotazione', 'bookings.bookings.calendario'];
        expect(Object.entries(dellaRicerca).flatMap(([id, risorse]) => risorse.map((risorsa) => `${id}.${risorsa.tipo}`))).toStrictEqual(tipi);
        expect([italiano, spagnolo, inglese].map((file) => tipi.map((tipo) => (file as Record<string, string>)[`searchSource.${tipo}`]))).toStrictEqual([
            ['prenotazioni', 'calendari'],
            ['reservas', 'calendarios'],
            ['bookings', 'calendars'],
        ]);
        // Il nome del gruppo e i testi dei codici non stanno nelle lingue della cornice: sono del pezzo.
        expect([italiano, spagnolo, inglese].flatMap((file) => chiavi.filter((chiave) => Object.hasOwn(file, chiave)))).toStrictEqual([]);
    });
});

// Sprint 106 · T1 (voce 3015, Decisione 20618 di zr-pm): nel JS d'ingresso resta l'italiano, la lingua di quasi tutte le persone
// di Zeiras; le altre lingue, inglese compreso, arrivano a richiesta. Fino alla `v4.30.0` chi aveva un'altra lingua la aspettava
// con l'inglese, il ripiego dei testi che le mancano; dalla `v4.31.0` (voce 3530) solo con la sua: ogni file dei testi ha ogni
// testo dell'italiano, e lo controlla la CI (`LingueTest.php`).
describe('le lingue a richiesta (sprint 106 · T1)', () => {
    /** Un file che arriva quando lo si chiede, e conta le richieste. */
    const arriva = (testi: Partial<TestiDellaCornice>) => vi.fn(() => Promise.resolve(testi));
    const conLeDue = () => {
        const dellInglese = arriva(inglese);
        const delloSpagnolo = arriva(spagnolo);
        const lingueDiProva = caricaLingue({ '../lingue/it.json': italiano }, { '../lingue/en.json': dellInglese, '../lingue/es.json': delloSpagnolo });

        return { dellInglese, delloSpagnolo, ...lingueDiProva };
    };

    it("l'italiano è pronto subito, senza richieste; lo spagnolo quando è arrivato il suo file, senza l'inglese, e prima i suoi testi sono quelli dell'italiano (T1.2; voce 3530 · 1)", async () => {
        const { dellInglese, delloSpagnolo, pronta, carica, testi: testiDiProva } = conLeDue();

        expect(pronta('it-IT')).toBe(true);
        await carica('it');
        expect([dellInglese, delloSpagnolo].map((file) => file.mock.calls.length)).toStrictEqual([0, 0]);
        expect(testiDiProva('it')).toStrictEqual(italiano);

        expect(pronta('es-ES')).toBe(false);
        expect(testiDiProva('es')).toStrictEqual(italiano);
        await carica('es-ES');
        expect([dellInglese, delloSpagnolo].map((file) => file.mock.calls.length)).toStrictEqual([0, 1]);
        expect(pronta('es')).toBe(true);
        expect(testiDiProva('es_ES')).toStrictEqual(spagnolo);

        // Nemmeno dopo: richiesta di nuovo, la lingua arrivata non chiede niente, e l'inglese non parte mai.
        await carica('es');
        expect([dellInglese, delloSpagnolo].map((file) => file.mock.calls.length)).toStrictEqual([0, 1]);
    });

    it("l'inglese, e una lingua che zr-core non ha, chiedono il solo inglese, una volta; un testo che manca a una lingua arrivata è in inglese, se l'inglese c'è (T1.2; voce 3530 · 2)", async () => {
        const dellInglese = arriva(inglese);
        const delloSpagnolo = arriva({ ...spagnolo, logout: ' ' });
        const { pronta, carica, testi: testiDiProva } = caricaLingue({ '../lingue/it.json': italiano }, { '../lingue/en.json': dellInglese, '../lingue/es.json': delloSpagnolo });

        await Promise.all([carica('pt-BR'), carica('en'), carica('en-GB')]);
        await carica('pt-BR');
        expect([dellInglese.mock.calls.length, delloSpagnolo.mock.calls.length]).toStrictEqual([1, 0]);
        expect(pronta('pt-BR')).toBe(true);
        expect(testiDiProva('pt-BR')).toStrictEqual(inglese);
        expect(testiDiProva('en')).toStrictEqual(inglese);

        await carica('es');
        expect([dellInglese.mock.calls.length, delloSpagnolo.mock.calls.length]).toStrictEqual([1, 1]);
        expect(testiDiProva('es')).toStrictEqual({ ...spagnolo, logout: inglese.logout });
    });

    it("lo spagnolo è pronto senza l'inglese; due richieste insieme sono una; un file non arrivato si richiede alla chiamata dopo (T1.2; voce 3530 · 1)", async () => {
        const dellInglese = arriva(inglese);
        const delloSpagnolo = vi.fn().mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValue(spagnolo);
        const { pronta, carica, testi: testiDiProva } = caricaLingue({ '../lingue/it.json': italiano }, { '../lingue/en.json': dellInglese, '../lingue/es.json': delloSpagnolo });

        const insieme = [carica('es'), carica('es-ES')];
        await expect(Promise.all(insieme)).rejects.toThrow('Failed to fetch');
        expect([dellInglese.mock.calls.length, delloSpagnolo.mock.calls.length]).toStrictEqual([0, 1]);
        expect(pronta('es')).toBe(false);
        expect(testiDiProva('es')).toStrictEqual(italiano);

        await carica('es');
        expect(delloSpagnolo).toHaveBeenCalledTimes(2);
        expect(dellInglese).not.toHaveBeenCalled();
        expect(pronta('es')).toBe(true);
        expect(testiDiProva('es')).toStrictEqual(spagnolo);
    });

    it("`lingue` e `linguaDeiTesti` non aspettano: prima dell'arrivo lo spagnolo è `es` e una lingua che zr-core non ha è `en` (T1.3)", () => {
        const { lingue: diProva, linguaDeiTesti: linguaDiProva } = conLeDue();

        expect([...diProva].sort()).toStrictEqual(['en', 'es', 'it']);
        expect(['es-ES', 'pt-BR', 'it_IT', ''].map((lingua) => linguaDiProva(lingua))).toStrictEqual(['es', 'en', 'it', 'en']);
    });

    it("la cornice chiede a richiesta l'inglese e lo spagnolo, mai l'italiano, che sta nell'ingresso (T1.1)", () => {
        expect(Object.keys(indirizziDelleLingue).sort()).toStrictEqual(['../lingue/en.json', '../lingue/es.json']);
        expect(lingue).toEqual(expect.arrayContaining(['it', 'es', 'en']));
    });
});

// Voce 4333: di `com.zeiras.workspace.membro.eliminato` il backoffice dà `persona` = {id, nome} (zr-backoffice 4332), e la parte
// server della cornice ne passa il nome in `persona_nome`. Nel titolo, in forma neutra: il nome non dice il genere.
describe('il nome di chi è uscito dal workspace (voce 4333)', () => {
    const isolato = (nome: string) => `\u{2068}${nome}\u{2069}`;
    const tipo = 'com.zeiras.workspace.membro.eliminato';
    const frasiDi = { it: frasiItaliane, es: frasiSpagnole, en: frasiInglesi } as const;
    const LINGUE = ['it', 'es', 'en'] as const;
    const riga = (notifica: Record<string, unknown>, lingua: (typeof LINGUE)[number]) => rigaConLeFrasi(frasiDi[lingua], { tipo, ...notifica }, lingua);
    const senzaChi = { it: `${isolato('Ada Rossi')} non fa più parte del workspace`, es: `${isolato('Ada Rossi')} ya no está en el workspace`, en: `${isolato('Ada Rossi')} left the workspace` };
    const conChi = { it: `${isolato('Giulia')} ha tolto ${isolato('Ada Rossi')} dal workspace`, es: `${isolato('Giulia')} ha quitado a ${isolato('Ada Rossi')} del workspace`, en: `${isolato('Giulia')} removed ${isolato('Ada Rossi')} from the workspace` };

    it('col nome, il titolo lo dice nelle tre lingue e sotto non c\'è niente; senza nome resta la frase di prima, senza «null» (T1.1)', () => {
        for (const lingua of LINGUE) {
            expect([lingua, riga({ persona_nome: 'Ada Rossi' }, lingua)]).toStrictEqual([lingua, { titolo: senzaChi[lingua] }]);
            const diPrima = { titolo: frasiDi[lingua][`notificationTitle.${tipo}`] };
            for (const persona_nome of [null, undefined, '', '   ', 7, { nome: 'Ada' }]) {
                expect([lingua, persona_nome, riga({ persona_nome }, lingua)]).toStrictEqual([lingua, persona_nome, diPrima]);
            }
            expect(JSON.stringify(riga({ persona_nome: null }, lingua))).not.toMatch(/null|\{(who|what)\}|⁨⁩/);
        }
        expect(senzaChi.it).not.toMatch(/uscit[oa]/);
    });

    it('con chi ha agito e il nome, la frase li dice tutti e due al loro posto; senza nome resta «{who} ha tolto una persona» (T1.2)', () => {
        for (const lingua of LINGUE) {
            expect([lingua, riga({ autore_nome: 'Giulia', persona_nome: 'Ada Rossi' }, lingua)]).toStrictEqual([lingua, { titolo: conChi[lingua] }]);
            expect([lingua, riga({ autore_nome: 'Giulia', persona_nome: null }, lingua).titolo]).toStrictEqual([lingua, frasiDi[lingua][`notificationTitleWho.${tipo}`].replace('{who}', isolato('Giulia'))]);
        }
    });

    it('il nome è testo: un <b> resta com\'è scritto, isolato come ogni nome (T1.3)', () => {
        expect(riga({ persona_nome: '<b>Ada</b>' }, 'it')).toStrictEqual({ titolo: `${isolato('<b>Ada</b>')} non fa più parte del workspace` });
    });

    it('rigaDellaNotifica legge persona_nome, o persona.nome com\'è nel backoffice; un altro tipo non lo usa (T1.5)', async () => {
        const { rigaDellaNotifica } = await import('./frasi');
        // La firma di `rigaDellaNotifica` resta quella della v5.54.0: la notifica com'è nel backoffice, con le sue chiavi in più.
        const conPersona = (notifica: Record<string, unknown>) => ({ tipo, ...notifica });
        expect(rigaDellaNotifica(conPersona({ persona_nome: 'Ada Rossi' }), 'it')).toStrictEqual({ titolo: senzaChi.it });
        expect(rigaDellaNotifica(conPersona({ persona: { id: 'p1', nome: 'Ada Rossi' } }), 'it')).toStrictEqual({ titolo: senzaChi.it });
        expect(rigaDellaNotifica(conPersona({ persona: { id: 'p1', nome: null } }), 'it')).toStrictEqual({ titolo: frasiItaliane[`notificationTitle.${tipo}`] });
        expect(rigaDellaNotifica(conPersona({ persona: null }), 'it')).toStrictEqual({ titolo: frasiItaliane[`notificationTitle.${tipo}`] });
        const modificata = { tipo: 'com.zeiras.board.scheda.modificata', autore_nome: 'Giulia' };
        expect(rigaDellaNotifica(conPersona({ ...modificata, persona_nome: 'Ada Rossi' }), 'it')).toStrictEqual(rigaDellaNotifica(modificata, 'it'));
    });
});

describe('gli avvisi di Project coi nomi, e sotto cosa fare (voce 5140)', () => {
    const isolato = (nome: string) => `\u{2068}${nome}\u{2069}`;
    const frasiDi = { it: frasiItaliane, es: frasiSpagnole, en: frasiInglesi } as Record<string, FrasiDelleNotifiche>;
    const LINGUE = ['it', 'es', 'en'] as const;
    const riga = (notifica: Record<string, unknown>, lingua: string) => rigaConLeFrasi(frasiDi[lingua] as FrasiDelleNotifiche, notifica, lingua);
    const NOMI = { autore_nome: 'Marta Rinaldi', risorsa_nome: 'Gate 1 · avvio approvato', progetto_nome: 'UAT Project - PMP', decisore_nome: 'Luca Neri' };
    // I tipi di Project e le chiavi dei nomi che il contratto dà a ognuno (R-43): `decisore` solo alle due decise.
    const TIPI: Record<string, (keyof typeof NOMI)[]> = {
        'project.gate.richiesto': ['autore_nome', 'risorsa_nome', 'progetto_nome'],
        'project.gate.deciso': ['decisore_nome', 'risorsa_nome', 'progetto_nome'],
        'project.richiesta.da_decidere': ['autore_nome', 'progetto_nome'],
        'project.richiesta.decisa': ['decisore_nome', 'progetto_nome'],
        'project.decisione.registrata_a_nome': ['autore_nome', 'risorsa_nome', 'progetto_nome'],
        'project.nomina.sostituita': ['autore_nome', 'risorsa_nome', 'progetto_nome'],
        'project.promemoria': ['risorsa_nome', 'progetto_nome'],
        'project.commento.menzione': ['autore_nome', 'risorsa_nome', 'progetto_nome'],
    };
    const ESITI: Record<string, (string | undefined)[]> = {
        'project.gate.deciso': [undefined, 'approvato', 'approvato_con_prescrizioni', 'respinto'],
        'project.richiesta.decisa': [undefined, 'autorizzata', 'autorizzata_con_modifiche', 'differita', 'rifiutata'],
    };
    const sottoinsiemi = <T,>(elenco: T[]): T[][] => elenco.reduce<T[][]>((tutti, uno) => [...tutti, ...tutti.map((parte) => [...parte, uno])], [[]]);

    it('il gate da approvare dice chi chiede, il gate e il progetto, e sotto cosa fare (T1.2)', () => {
        const titoli = {
            it: `${isolato('Marta Rinaldi')} ti chiede di approvare «${isolato('Gate 1 · avvio approvato')}» in «${isolato('UAT Project - PMP')}»`,
            en: `${isolato('Marta Rinaldi')} asks you to approve “${isolato('Gate 1 · avvio approvato')}” in “${isolato('UAT Project - PMP')}”`,
            es: `${isolato('Marta Rinaldi')} te pide que apruebes «${isolato('Gate 1 · avvio approvato')}» en «${isolato('UAT Project - PMP')}»`,
        };
        const sotto = { it: 'Apri il gate per decidere', en: 'Open the gate to decide', es: 'Abre el gate para decidir' };
        for (const lingua of LINGUE) {
            expect([lingua, riga({ tipo: 'project.gate.richiesto', ...NOMI }, lingua)]).toStrictEqual([lingua, { titolo: titoli[lingua], sotto: sotto[lingua] }]);
        }
    });

    it('ogni nome che manca toglie il suo pezzo: senza chi, senza progetto, e senza niente il titolo fisso (T1.3)', () => {
        const tipo = 'project.gate.richiesto';
        expect(riga({ tipo, risorsa_nome: 'Gate 1', progetto_nome: 'PMP' }, 'it')).toStrictEqual({ titolo: `Il gate «${isolato('Gate 1')}» di «${isolato('PMP')}» aspetta la tua approvazione`, sotto: 'Apri il gate per decidere' });
        expect(riga({ tipo, autore_nome: 'Marta', risorsa_nome: 'Gate 1', progetto_nome: '  ' }, 'it')).toStrictEqual({ titolo: `${isolato('Marta')} ti chiede di approvare «${isolato('Gate 1')}»`, sotto: 'Apri il gate per decidere' });
        for (const lingua of LINGUE) {
            expect([lingua, riga({ tipo, autore_nome: null, risorsa_nome: null, progetto_nome: null, decisore_nome: null }, lingua)]).toStrictEqual([lingua, { titolo: frasiDi[lingua]?.[`notificationTitle.${tipo}`], sotto: frasiDi[lingua]?.[`notificationAction.${tipo}`] }]);
        }
    });

    it('ogni tipo, ogni esito, ogni insieme di nomi, in ogni lingua: nessun posto, nessun «» vuoto, ogni nome dato sta nel titolo, isolato (T1.3, T1.4, T1.5)', () => {
        for (const [tipo, chiavi] of Object.entries(TIPI)) {
            for (const esito of ESITI[tipo] ?? [undefined]) {
                for (const date of sottoinsiemi(chiavi)) {
                    for (const lingua of LINGUE) {
                        const notifica = { tipo, esito, ...Object.fromEntries(chiavi.map((chiave) => [chiave, date.includes(chiave) ? NOMI[chiave] : null])) };
                        const { titolo, sotto } = riga(notifica, lingua);
                        const caso = [tipo, esito, date.join('+'), lingua];
                        expect([caso, titolo]).not.toStrictEqual([caso, expect.stringMatching(/[{}]|«»|“”|⁨⁩|null|undefined/)]);
                        // Il menzionato senza progetto ha la riga di prima, che non nomina il progetto e ha sotto la cosa quando non è nel titolo.
                        const diPrima = tipo === 'project.commento.menzione' && !date.includes('progetto_nome');
                        if (!diPrima) {
                            expect([caso, sotto]).toStrictEqual([caso, frasiDi[lingua]?.[`notificationAction.${tipo}`]]);
                        }
                        const attesi = diPrima ? [] : date;
                        for (const chiave of attesi) {
                            expect([caso, chiave, titolo.includes(isolato(NOMI[chiave]))]).toStrictEqual([caso, chiave, true]);
                        }
                        if (date.includes('progetto_nome')) {
                            expect([caso, titolo]).not.toStrictEqual([caso, frasiDi[lingua]?.[`notificationTitle.${tipo}`]]);
                        }
                    }
                }
            }
        }
    });

    it('per esito il titolo dice com\'è stato deciso, col decisore (T1.4)', () => {
        const conEsito = (tipo: string, esito: string) => riga({ tipo, esito, decisore_nome: 'Luca Neri', risorsa_nome: 'G1', progetto_nome: 'P' }, 'it').titolo;
        expect(conEsito('project.gate.deciso', 'respinto')).toBe(`${isolato('Luca Neri')} ha respinto il gate «${isolato('G1')}» in «${isolato('P')}»`);
        expect(conEsito('project.gate.deciso', 'approvato_con_prescrizioni')).toBe(`${isolato('Luca Neri')} ha approvato con prescrizioni il gate «${isolato('G1')}» in «${isolato('P')}»`);
        expect(conEsito('project.richiesta.decisa', 'differita')).toBe(`${isolato('Luca Neri')} ha differito una richiesta di modifica in «${isolato('P')}»`);
        expect(conEsito('project.gate.deciso', 'uat_di_domani')).toBe(`${isolato('Luca Neri')} ha deciso il gate «${isolato('G1')}» in «${isolato('P')}»`);
    });

    it('in ogni lingua le frasi di Project sono quelle dell\'italiano, chiave per chiave: nessuna lingua cade sul titolo fisso (T1.5)', () => {
        const diProject = (frasi: object) => Object.keys(frasi).filter((chiave) => /^notification(TitleIn|Action)\./.test(chiave)).sort();
        expect(diProject(frasiItaliane)).toHaveLength(83);
        expect(diProject(frasiInglesi)).toStrictEqual(diProject(frasiItaliane));
        expect(diProject(frasiSpagnole)).toStrictEqual(diProject(frasiItaliane));
    });

    it('un nome lungo si taglia a 60 caratteri, e un nome con dentro un posto resta testo (T1.5)', () => {
        const lungo = 'P'.repeat(80);
        const { titolo } = riga({ tipo: 'project.promemoria', risorsa_nome: '{project}', progetto_nome: lungo }, 'it');
        expect(titolo).toBe(`Promemoria su «${isolato('{project}')}» in «${isolato(`${'P'.repeat(59)}…`)}»`);
    });

    it('rigaDellaNotifica legge progetto_nome e decisore_nome, o progetto.nome e decisore.nome com\'è nel backoffice (T1.1)', async () => {
        const { rigaDellaNotifica } = await import('./frasi');
        const attesa = riga({ tipo: 'project.gate.deciso', esito: 'approvato', ...NOMI }, 'it');
        expect(rigaDellaNotifica({ tipo: 'project.gate.deciso', esito: 'approvato', ...NOMI }, 'it')).toStrictEqual(attesa);
        const { progetto_nome: _p, decisore_nome: _d, ...senza } = NOMI;
        expect(rigaDellaNotifica({ tipo: 'project.gate.deciso', dati: { esito: 'approvato' }, ...senza, progetto: { id: 'uat-p1', nome: 'UAT Project - PMP' }, decisore: { nome: 'Luca Neri' } } as never, 'it')).toStrictEqual(attesa);
    });
});

describe('chi perde una nomina di Project legge quale, dove, chi la ha adesso e chi l’ha cambiata (voce 5212)', () => {
    const isolato = (nome: string) => `\u{2068}${nome}\u{2069}`;
    const frasiDi = { it: frasiItaliane, es: frasiSpagnole, en: frasiInglesi } as Record<string, FrasiDelleNotifiche>;
    const riga = (notifica: Record<string, unknown>, lingua: string) => rigaConLeFrasi(frasiDi[lingua] as FrasiDelleNotifiche, notifica, lingua);
    const NOMINA = { tipo: 'project.nomina.sostituita', autore_nome: 'Anna', risorsa_nome: 'Bruno', progetto_nome: 'Sito nuovo', funzione: 'pm_responsabile' };
    // L'enum delle nomine di /v1 (`Nomina.funzione`), coi nomi di zr-project in minuscolo.
    const FUNZIONI: Record<string, [string, string, string]> = {
        sponsor_responsabile: ['sponsor responsabile', 'accountable sponsor', 'patrocinador responsable'],
        altro_sponsor: ['sponsor', 'sponsor', 'patrocinador'],
        comitato: ['comitato guida', 'steering committee', 'comité de dirección'],
        pm_responsabile: ['project manager responsabile', 'lead project manager', 'director de proyecto responsable'],
        altro_pm: ['project manager', 'project manager', 'director de proyecto'],
        utente_senior: ['utente senior', 'senior user', 'usuario principal'],
        fornitore_senior: ['fornitore senior', 'senior supplier', 'proveedor principal'],
        organizzazione_sponsor: ['organizzazione sponsor', 'sponsoring organization', 'organización patrocinadora'],
        assicurazione: ['assicurazione di progetto', 'project assurance', 'aseguramiento del proyecto'],
        project_office: ['project office', 'project office', 'oficina de proyecto'],
        garanzia: ['garanzia del progetto', 'project assurance', 'aseguramiento del proyecto'],
        supporto: ['supporto al progetto', 'project support', 'apoyo al proyecto'],
        product_owner: ['product owner', 'product owner', 'product owner'],
        scrum_master: ['scrum master', 'scrum master', 'scrum master'],
        developer: ['developer', 'developer', 'developer'],
    };

    it('in italiano: «Non sei più project manager responsabile di «Sito nuovo»: ora è Bruno. L’ha cambiato Anna.» (T1.1)', () => {
        expect(riga(NOMINA, 'it').titolo).toBe(`Non sei più project manager responsabile di «${isolato('Sito nuovo')}»: ora è ${isolato('Bruno')}. L’ha cambiato ${isolato('Anna')}.`);
    });

    it('in inglese e in spagnolo la stessa frase nella loro lingua (T1.2)', () => {
        expect(riga(NOMINA, 'en').titolo).toBe(`You’re no longer lead project manager of “${isolato('Sito nuovo')}”: it’s now ${isolato('Bruno')}. Changed by ${isolato('Anna')}.`);
        expect(riga(NOMINA, 'es').titolo).toBe(`Ya no eres director de proyecto responsable de «${isolato('Sito nuovo')}»: ahora es ${isolato('Bruno')}. Lo ha cambiado ${isolato('Anna')}.`);
    });

    it('ogni funzione dell’enum ha il suo nome in minuscolo nelle tre lingue, e il titolo lo dice (T1.3)', () => {
        for (const [funzione, nomi] of Object.entries(FUNZIONI)) {
            (['it', 'en', 'es'] as const).forEach((lingua, i) => {
                expect([funzione, lingua, frasiDi[lingua]?.[`notificationRole.${funzione}`]]).toStrictEqual([funzione, lingua, nomi[i]]);
                expect(riga({ ...NOMINA, funzione }, lingua).titolo.includes(` ${nomi[i]} `)).toBe(true);
            });
        }
        const nomiNelleLingue = (frasi: FrasiDelleNotifiche) => Object.keys(frasi).filter((chiave) => chiave.startsWith('notificationRole.')).sort();
        for (const frasi of [frasiItaliane, frasiInglesi, frasiSpagnole]) {
            expect(nomiNelleLingue(frasi)).toStrictEqual(Object.keys(FUNZIONI).map((funzione) => `notificationRole.${funzione}`).sort());
        }
    });

    it('senza la funzione, con una che le lingue non conoscono, o senza un nome, il titolo resta quello di prima (T1.4)', () => {
        const { funzione: _f, ...senza } = NOMINA;
        for (const lingua of ['it', 'en', 'es']) {
            const prima = riga(senza, lingua);
            expect(prima.titolo).not.toContain('pm_responsabile');
            for (const funzione of [undefined, null, '', 'presidente', 'toString', 'constructor', '__proto__']) {
                expect([lingua, funzione, riga({ ...senza, funzione }, lingua)]).toStrictEqual([lingua, funzione, prima]);
            }
            for (const manca of ['autore_nome', 'risorsa_nome', 'progetto_nome'] as const) {
                const { [manca]: _n, ...meno } = NOMINA;
                const { funzione: _g, ...menoSenza } = meno;
                expect([lingua, manca, riga(meno, lingua)]).toStrictEqual([lingua, manca, riga(menoSenza, lingua)]);
            }
        }
    });

    it('la funzione arriva dalla cornice o dai dati del backoffice, e solo un codice entra nel titolo (T1.5)', async () => {
        const { rigaDellaNotifica } = await import('./frasi');
        const { funzione: _f, ...senza } = NOMINA;
        const attesa = riga(NOMINA, 'it');
        expect(rigaDellaNotifica(NOMINA as never, 'it')).toStrictEqual(attesa);
        expect(rigaDellaNotifica({ ...senza, dati: { progetto_id: 'p1', funzione: 'pm_responsabile', nomina_id: 'n1' } } as never, 'it')).toStrictEqual(attesa);
        const prima = riga(senza, 'it');
        for (const funzione of ['<b>pm_responsabile</b>', 'pm responsabile', 'p'.repeat(200), ['pm_responsabile'], { toString: () => 'pm_responsabile' }]) {
            expect(riga({ ...senza, funzione }, 'it')).toStrictEqual(prima);
            expect(rigaDellaNotifica({ ...senza, dati: { funzione } } as never, 'it')).toStrictEqual(prima);
            // Una funzione fuori forma in cima non copre quella buona dei dati (R6 della revisione della PR 336).
            expect(rigaDellaNotifica({ ...senza, funzione, dati: { funzione: 'pm_responsabile' } } as never, 'it')).toStrictEqual(attesa);
        }
        expect(rigaDellaNotifica({ ...senza, funzione: '', dati: { funzione: 'pm_responsabile' } } as never, 'it')).toStrictEqual(attesa);
    });
});
