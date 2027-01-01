import { afterEach, describe, expect, it, vi } from 'vitest';
import righe from '../registro/notifiche.json';
import { destinazioneDellaNotifica } from './frasi';
import { destinazioneDellaNotificaDelCliente } from './notifiche';
import { registro, type DatiDellaCornice } from './index';

// Sprint 21 · T3 (voce #1641). Dove si apre una notifica: lo dice il registro dei prodotti (`notifiche` della voce), col tipo
// intero dell'evento e un percorso coi suoi segnaposto, e gli id li porta la notifica (`ids`, dalla parte server). La funzione è
// quella del pannello della cornice, esportata per chi mostra le notifiche in una pagina sua: un indirizzo, o niente quando il
// pannello apre la pagina delle notifiche. Parole e indirizzi del CRM sono di zr-crm (11/10/2026).
// Sprint 70 · T1 (voce #2429): dalla `v3.0.0` le righe non stanno più nelle voci del registro ma in un file loro,
// `resources/registro/notifiche.json` (per id del prodotto), che legge solo il pezzo della campanella; e la funzione si importa
// da `./frasi`, non più dai due ingressi.

const prodotti: DatiDellaCornice['prodotti'] = { pm: 'attivo', crm: 'attivo', bookings: 'attivo', reports: 'attivo' };
const CRM = 'https://crm.zeiras.com/w/acme-marketing';
/** Una notifica del CRM come la dà GET /cornice/notifiche: il tipo senza `com.zeiras.crm.`, e gli id che porta. */
const delCrm = (tipo: string, ids?: unknown) => ({ id: 'uat-n1', creata_il: '2026-10-06T11:55:00Z', letta: false, app: 'crm', tipo: `com.zeiras.crm.${tipo}`, ids });
const apre = (notifica: Parameters<typeof destinazioneDellaNotifica>[0], stati = prodotti) => destinazioneDellaNotifica(notifica, 'acme-marketing', stati);

describe('la destinazione di una notifica', () => {
    it.each([
        ['persona.creata', { id: 'uat-persona-1' }, '/contacts/uat-persona-1'],
        ['persona.modificata', { id: 'uat-persona-1' }, '/contacts/uat-persona-1'],
        ['pipeline.creata', { id: 'uat-pipeline-1' }, '/pipeline/uat-pipeline-1/settings'],
        ['pipeline.modificata', { id: 'uat-pipeline-1' }, '/pipeline/uat-pipeline-1/settings'],
        // Una nota non ha una pagina sua: si apre il contatto a cui è attaccata, mai `/contacts/<id della nota>`.
        ['nota.creata', { id: 'uat-nota-1', persona_id: 'uat-persona-2' }, '/contacts/uat-persona-2'],
        ['nota.modificata', { id: 'uat-nota-1', persona_id: 'uat-persona-2' }, '/contacts/uat-persona-2'],
        ['nota.eliminata', { id: 'uat-nota-1', persona_id: 'uat-persona-2' }, '/contacts/uat-persona-2'],
        // Sprint 21 · T5: nel contratto un'azienda è una `organizzazione`; la pagina del CRM è `/companies`, mai `/organizzazioni`.
        ['organizzazione.creata', { id: 'uat-azienda-1' }, '/companies/uat-azienda-1'],
        ['organizzazione.modificata', { id: 'uat-azienda-1' }, '/companies/uat-azienda-1'],
    ])('una notifica del CRM di tipo «%s» apre la sua risorsa nel CRM, dopo `/w/<slug>` del workspace (sprint 21 · T3.1, T5.2)', (tipo, ids, percorso) => {
        expect(apre(delCrm(tipo, ids))).toBe(CRM + percorso);
    });

    // Sprint 23 · T3: una nota ha tre percorsi, dal più specifico: l'opportunità, poi (`altrimenti`) il contatto, poi l'azienda.
    // Un'attività non ha una pagina sua: apre «Da fare», un percorso senza un id.
    it('le ventiquattro destinazioni del CRM sono quelle del registro (dalla `v2.7.0` anche i due motivi di perdita: sprint 41 · T2.1; dalla v2.25.3 il credito sotto zero; dalla v3.0.0 le due delle Scadenze: sprint 70 · T2.1; dalla v3.2.2 la richiesta sul preventivo), e ogni tipo ha il suo percorso; ne ha quattro anche Project Management, tre di una scheda e una di una menzione in un commento, e nessun altro prodotto (sprint 21 · T3.1, T5.2; sprint 23 · T3.1-T3.4; sprint 24 · T3.4; sprint 26 · T6.2)', () => {
        const dellaNota = { percorso: '/opportunities/{trattativa_id}', altrimenti: ['/contacts/{persona_id}', '/companies/{organizzazione_id}'] };

        // Sprint 70 · T1.4: le voci del registro non hanno più `notifiche`; le righe sono per id del prodotto, nell'ordine del registro.
        expect(registro.filter((voce) => 'notifiche' in voce)).toStrictEqual([]);
        // Sprint 74 · T1.3: anche Bookings, con le tre righe delle prenotazioni. v3.6.1: e per prima la Dashboard, con l'invito
        // accettato.
        // Voce 3569: e Finanze, coi due avvisi che arrivano alla campanella.
        // Voce 4626: e Project, con la menzione in un commento di una voce del piano.
        // Voce 5907: e AI Board, col lavoro che aspetta il sì; dalla voce 5818 anche la proposta nuova, nella sua pagina.
        expect(Object.keys(righe)).toStrictEqual(['home', 'pm', 'crm', 'bookings', 'flow', 'project', 'aiboard']);
        expect(righe.aiboard).toStrictEqual([{ tipo: 'aiboard.lavoro.aspetta_si', percorso: '/jobs?job={id}' }, { tipo: 'aiboard.proposta.nuova', percorso: '/proposals/{id}' }]);
        expect(righe.project).toStrictEqual([
            { tipo: 'project.commento.menzione', percorso: '/progetti/{progetto_id}/wbs?riga={id}' },
            ...['richiesto', 'deciso'].map((fine) => ({ tipo: `project.gate.${fine}`, percorso: '/progetti/{progetto_id}/progetto/fasi?gate={riga_id}' })),
            ...['da_decidere', 'decisa'].map((fine) => ({ tipo: `project.richiesta.${fine}`, percorso: '/progetti/{progetto_id}/modifiche/richieste?richiesta={richiesta_id}' })),
            { tipo: 'project.decisione.registrata_a_nome', percorso: '/progetti/{progetto_id}/registri/decisioni' },
            { tipo: 'project.nomina.sostituita', percorso: '/progetti/{progetto_id}' },
            { tipo: 'project.promemoria', percorso: '/progetti/{progetto_id}/wbs?riga={riga_id}' },
        ]);
        expect(righe.flow).toStrictEqual(['saldo_non_basta', 'addebito_non_arrivato'].map((fine) => ({ tipo: `flow.avviso.${fine}`, percorso: '/avvisi/{avviso_id}', altrimenti: ['/avvisi'] })));
        // Sprint 116 · T2.2: e dopo le quattro da cliente di Bookings, che aprono «Il mio spazio».
        expect(righe.home).toStrictEqual([{ tipo: 'io.invito.accettato', percorso: '/impostazioni/membri' }, { tipo: 'io.invito.codici_sbagliati', percorso: '/impostazioni/membri' }, { tipo: 'assistenti.crediti.finiti', percorso: '/azienda/agenti#crediti' }, ...['confermata', 'spostata', 'annullata', 'promemoria'].map((fine) => ({ tipo: `bookings.cliente.prenotazione.${fine}`, percorso: '/spazio/prenotazioni/{id}' }))]);
        // Sprint 24 · T3 (voce #1748): una scheda nuova, modificata o assegnata, e nessun altro tipo della board.
        // Sprint 26 · T6 (voce #1773): la quarta, una menzione in un commento, apre la scheda del commento.
        expect(righe.pm).toStrictEqual([
            { tipo: 'com.zeiras.board.scheda.creata', percorso: '/c/{id}' },
            { tipo: 'com.zeiras.board.scheda.modificata', percorso: '/c/{id}' },
            { tipo: 'board.scheda.assegnata', percorso: '/c/{id}' },
            { tipo: 'board.commento.menzione', percorso: '/c/{id}' },
            // v3.6.1: le scadenze di una scheda e il promemoria di una To-do.
            { tipo: 'board.scheda.scade_domani', percorso: '/c/{id}' },
            { tipo: 'board.scheda.scade_oggi', percorso: '/c/{id}' },
            // v4.12.0 (#2791): il Gate deciso apre il Gate, che è una scheda.
            { tipo: 'board.gate.deciso', percorso: '/c/{id}' },
            { tipo: 'board.todo.promemoria', percorso: '/todo?todo={id}' },
            // #5818: le schede senza assegnatario aprono la To-do con la scelta «Senza assegnatario» (#4330 di zr-board).
            { tipo: 'board.schede.senza_assegnatario', percorso: '/todo?vista=senza-assegnatario' },
        ]);
        expect(righe.crm).toStrictEqual([
            { tipo: 'com.zeiras.crm.persona.creata', percorso: '/contacts/{id}' },
            { tipo: 'com.zeiras.crm.persona.modificata', percorso: '/contacts/{id}' },
            { tipo: 'com.zeiras.crm.pipeline.creata', percorso: '/pipeline/{id}/settings' },
            { tipo: 'com.zeiras.crm.pipeline.modificata', percorso: '/pipeline/{id}/settings' },
            { tipo: 'com.zeiras.crm.motivo.creato', percorso: '/settings' },
            { tipo: 'com.zeiras.crm.motivo.modificato', percorso: '/settings' },
            { tipo: 'com.zeiras.crm.nota.creata', ...dellaNota },
            { tipo: 'com.zeiras.crm.nota.modificata', ...dellaNota },
            { tipo: 'com.zeiras.crm.nota.eliminata', ...dellaNota },
            { tipo: 'com.zeiras.crm.organizzazione.creata', percorso: '/companies/{id}' },
            { tipo: 'com.zeiras.crm.organizzazione.modificata', percorso: '/companies/{id}' },
            { tipo: 'com.zeiras.crm.trattativa.creata', percorso: '/opportunities/{id}' },
            { tipo: 'com.zeiras.crm.trattativa.modificata', percorso: '/opportunities/{id}' },
            { tipo: 'crm.trattativa.assegnata', percorso: '/opportunities/{id}' },
            { tipo: 'com.zeiras.crm.attivita.creata', percorso: '/to-do' },
            { tipo: 'com.zeiras.crm.attivita.modificata', percorso: '/to-do' },
            { tipo: 'com.zeiras.crm.attivita.eliminata', percorso: '/to-do' },
            { tipo: 'crm.attivita.assegnata', percorso: '/to-do' },
            { tipo: 'crm.persona.assegnata', percorso: '/contacts/{id}' },
            { tipo: 'crm.organizzazione.assegnata', percorso: '/companies/{id}' },
            // v2.25.3 (zr-crm, nota 16079 del #95): il credito sotto zero apre il contatto, non l'acquisto.
            { tipo: 'crm.acquisto.scoperto', percorso: '/contacts/{persona_id}' },
            // Sprint 70 · T2.1 (zr-backoffice, #2428 SC.6): il preavviso di una scadenza apre il contatto, poi l'azienda, poi le
            // scadenze; il riepilogo del giorno le scadenze.
            { tipo: 'crm.scadenza.in_preavviso', percorso: '/contacts/{persona_id}', altrimenti: ['/companies/{organizzazione_id}', '/renewals'] },
            { tipo: 'crm.scadenze.riepilogo_del_giorno', percorso: '/renewals' },
            // v3.2.2 (zr-crm, Decisione 16510 del #95): la modifica chiesta da un cliente dal link apre il preventivo.
            { tipo: 'crm.preventivo.richiesta', percorso: '/quotes/{id}' },
        ]);
    });

    it.each([
        ['crm.scadenza.in_preavviso', { id: 'uat-scadenza-1', persona_id: 'uat-persona-7', organizzazione_id: 'uat-azienda-2' }, '/contacts/uat-persona-7'],
        ['crm.scadenza.in_preavviso', { id: 'uat-scadenza-1', organizzazione_id: 'uat-azienda-2' }, '/companies/uat-azienda-2'],
        ['crm.scadenza.in_preavviso', { id: 'uat-scadenza-1' }, '/renewals'],
        ['crm.scadenze.riepilogo_del_giorno', {}, '/renewals'],
    ])('una notifica «%s» con gli id %j apre %s nel CRM, mai la scadenza (sprint 70 · T2.1)', (tipo, ids, percorso) => {
        expect(apre({ app: 'crm', tipo, ids })).toBe(CRM + percorso);
    });

    it('un id di 64 caratteri fra lettere, cifre, - e _ passa com\'è, e gli id in più non contano (sprint 21 · T3.1)', () => {
        const lungo = `${'a'.repeat(31)}-B_9${'z'.repeat(29)}`;

        expect(lungo).toHaveLength(64);
        expect(apre(delCrm('persona.creata', { id: lungo, lista_id: 'uat-lista-1' }))).toBe(`${CRM}/contacts/${lungo}`);
        // Disponibile ma non ancora attivo: il modulo si può aprire, come dal menu.
        expect(apre(delCrm('persona.creata', { id: '42' }), { crm: 'disponibile' })).toBe(`${CRM}/contacts/42`);
    });

    // Review della PR #31, R7: lo slug entra nell'indirizzo solo con la forma che il contratto del backoffice gli dà
    // (`^[a-z0-9]+(-[a-z0-9]+)*$`). `encodeURIComponent` non tocca i punti: con `..` il browser aprirebbe un'altra pagina.
    it.each([['acme'], ['acme-marketing'], ['a'], ['9'], ['uat-marketing-2'], ['a-b-c']])('lo slug del workspace entra nell\'indirizzo com\'è: %s (sprint 21 · review della PR #31, R7)', (slug) => {
        expect(destinazioneDellaNotifica(delCrm('persona.creata', { id: 'uat-persona-1' }), slug, prodotti)).toBe(`https://crm.zeiras.com/w/${slug}/contacts/uat-persona-1`);
    });

    it.each<[string, unknown]>([
        ['vuoto', ''],
        ['uno spazio', ' '],
        ['un punto', '.'],
        ['due punti', '..'],
        ['../ davanti', '../acme'],
        ['con una barra', 'acme/marketing'],
        ['con un punto', 'acme.marketing'],
        ['con uno spazio', 'uat marketing'],
        ['con una maiuscola', 'Acme'],
        ['con un trattino basso', 'acme_marketing'],
        ['con un trattino davanti', '-acme'],
        ['con un trattino in fondo', 'acme-'],
        ['con due trattini di fila', 'acme--marketing'],
        ['con una lettera accentata', 'acmè'],
        ['con un a capo in fondo', 'acme\n'],
        ['con un punto di domanda', 'acme?x=1'],
        ['con un cancelletto', 'acme#x'],
        ['già codificato', 'acme%2Fmarketing'],
        ['che non è un testo: manca', undefined],
        ['che non è un testo: null', null],
        ['che non è un testo: un numero', 42],
    ])('senza uno slug con la forma di uno slug non c\'è un indirizzo, nemmeno a metà: %s (sprint 21 · review della PR #31, R7)', (_caso, slug) => {
        expect(destinazioneDellaNotifica(delCrm('persona.creata', { id: 'uat-persona-1' }), slug as string, prodotti)).toBeUndefined();
    });

    it.each([
        ['del workspace, senza app', { app: null, tipo: 'com.zeiras.workspace.membro.creato', ids: { id: 'uat-membro-1' } }],
        // Sprint 24 · T3: una scheda nuova, modificata o assegnata ora si apre (più sotto). Di Project Management restano senza una
        // destinazione una scheda eliminata, gli altri tipi della board, e i tipi scritti quasi come quelli del registro.
        ['di una scheda eliminata, di Project Management', { app: 'pm', tipo: 'com.zeiras.board.scheda.eliminata', ids: { id: 'uat-scheda-1', board_id: 'uat-board-1' } }],
        ['di una lista di una board', { app: 'pm', tipo: 'com.zeiras.board.lista.creata', ids: { id: 'uat-lista-1', board_id: 'uat-board-1' } }],
        ['di una board modificata', { app: 'pm', tipo: 'com.zeiras.board.board.modificata', ids: { id: 'uat-board-1' } }],
        ['di una scheda assegnata, con `com.zeiras.` davanti', { app: 'pm', tipo: 'com.zeiras.board.scheda.assegnata', ids: { id: 'uat-scheda-1' } }],
        ['di una scheda nuova, senza `com.zeiras.` davanti', { app: 'pm', tipo: 'board.scheda.creata', ids: { id: 'uat-scheda-1' } }],
        ['di una scheda assegnata, con l\'app del CRM', { app: 'crm', tipo: 'board.scheda.assegnata', ids: { id: 'uat-scheda-1' } }],
        ['di una scheda assegnata, senza app', { app: null, tipo: 'board.scheda.assegnata', ids: { id: 'uat-scheda-1' } }],
        // Sprint 26 · T6 (voce #1773): una menzione in un commento si apre (più sotto) solo col suo tipo intero, senza
        // `com.zeiras.` davanti, e nella voce di Project Management.
        ['di una menzione in un commento, con `com.zeiras.` davanti', { app: 'pm', tipo: 'com.zeiras.board.commento.menzione', ids: { id: 'uat-scheda-1' } }],
        ['di un commento, col solo pezzo del tipo della menzione', { app: 'pm', tipo: 'board.commento', ids: { id: 'uat-scheda-1' } }],
        ['di una menzione in un commento, con un pezzo in più in fondo', { app: 'pm', tipo: 'board.commento.menzione.poi', ids: { id: 'uat-scheda-1' } }],
        ['di una menzione in un commento, con l\'app del CRM', { app: 'crm', tipo: 'board.commento.menzione', ids: { id: 'uat-scheda-1' } }],
        ['di una menzione in un commento, senza app', { app: null, tipo: 'board.commento.menzione', ids: { id: 'uat-scheda-1' } }],
        // v2.25.3: il credito sotto zero si apre (più sotto) solo col tipo della notifica, senza `com.zeiras.` davanti, nella voce del CRM.
        ['dell\'evento del credito sotto zero, con `com.zeiras.` davanti', { app: 'crm', tipo: 'com.zeiras.crm.acquisto.scoperto', ids: { persona_id: 'uat-persona-1' } }],
        ['del credito sotto zero, con l\'app di Project Management', { app: 'pm', tipo: 'crm.acquisto.scoperto', ids: { persona_id: 'uat-persona-1' } }],
        ['del credito sotto zero, senza app', { app: null, tipo: 'crm.acquisto.scoperto', ids: { persona_id: 'uat-persona-1' } }],
        ['del CRM, di un tipo che zr-core non conosce', delCrm('persona.assegnata', { id: 'uat-persona-1' })],
        ['del CRM, di un tipo che ne continua uno conosciuto', delCrm('persona.creata.v2', { id: 'uat-persona-1' })],
        ['del CRM, col solo pezzo di un tipo conosciuto', delCrm('persona', { id: 'uat-persona-1' })],
        // Il contratto non ha l'eliminazione di un'azienda, né un tipo `azienda`: la parola del modulo sta nel percorso, non nel tipo.
        ['del CRM, di un\'azienda eliminata, che il contratto non ha', delCrm('organizzazione.eliminata', { id: 'uat-azienda-1' })],
        // Sprint 23 · T3: un tipo `eliminata` di una risorsa con una pagina sua non è nel registro, e il tipo si cerca intero —
        // un «assegnata» non ha `com.zeiras.` davanti, un evento sì.
        ['del CRM, di un\'opportunità eliminata, che aprirebbe una pagina che non c\'è', delCrm('trattativa.eliminata', { id: 'uat-opp-1' })],
        ['del CRM, di un\'opportunità assegnata, con `com.zeiras.` davanti', delCrm('trattativa.assegnata', { id: 'uat-opp-1' })],
        ['del CRM, di un\'opportunità nuova, senza `com.zeiras.` davanti', { app: 'crm', tipo: 'crm.trattativa.creata', ids: { id: 'uat-opp-1' } }],
        ['del CRM, di un\'attività nuova, senza `com.zeiras.` davanti', { app: 'crm', tipo: 'crm.attivita.creata', ids: {} }],
        ['di un\'attività assegnata, con l\'app di Project Management', { app: 'pm', tipo: 'crm.attivita.assegnata', ids: {} }],
        ['del CRM, con `azienda` nel tipo', delCrm('azienda.creata', { id: 'uat-azienda-1' })],
        ['di una vista di una board, di Project Management', { app: 'pm', tipo: 'com.zeiras.board.vista.creata', ids: { id: 'uat-vista-1', board_id: 'uat-board-1' } }],
        ['del CRM, col tipo in maiuscole', { app: 'crm', tipo: 'COM.ZEIRAS.CRM.PERSONA.CREATA', ids: { id: 'uat-persona-1' } }],
        // La destinazione si cerca nella voce dell'app della notifica: un tipo del CRM con l'app di un altro prodotto non la trova.
        ['con un tipo del CRM ma l\'app di Project Management', { app: 'pm', tipo: 'com.zeiras.crm.persona.creata', ids: { id: 'uat-persona-1' } }],
        ['con un tipo del CRM ma senza app', { app: null, tipo: 'com.zeiras.crm.persona.creata', ids: { id: 'uat-persona-1' } }],
        ['con un tipo del CRM ma senza la chiave app', { tipo: 'com.zeiras.crm.persona.creata', ids: { id: 'uat-persona-1' } }],
        ['con un tipo del CRM e un\'app che il registro non ha', { app: 'uat-ignota', tipo: 'com.zeiras.crm.persona.creata', ids: { id: 'uat-persona-1' } }],
        ['con un tipo del CRM e l\'app della Dashboard', { app: 'home', tipo: 'com.zeiras.crm.persona.creata', ids: { id: 'uat-persona-1' } }],
        ['con un\'app che non è un testo', { app: 7, tipo: 'com.zeiras.crm.persona.creata', ids: { id: 'uat-persona-1' } }],
        ['del CRM, senza tipo', { app: 'crm', ids: { id: 'uat-persona-1' } }],
        ['del CRM, con un tipo che non è un testo', { app: 'crm', tipo: ['com.zeiras.crm.persona.creata'], ids: { id: 'uat-persona-1' } }],
        // Voce 4325 · T1.2, e voce 4326 · T1.2: i crediti degli assistenti finiti si aprono solo senza app (la Dashboard).
        ['dei crediti degli assistenti finiti, con l\'app della Dashboard', { app: 'home', tipo: 'assistenti.crediti.finiti', ids: {} }],
        ['dei crediti degli assistenti finiti, con l\'app di Finanze', { app: 'flow', tipo: 'assistenti.crediti.finiti', ids: { id: 'uat-workspace-1' } }],
    ])('una notifica %s non ha una destinazione nel registro: niente, e il pannello apre la pagina delle notifiche (sprint 21 · T3.2)', (_quale, notifica) => {
        expect(apre(notifica)).toBeUndefined();
    });

    // Voce 5907 · T1.1: il lavoro di AI Board che aspetta il sì apre il suo cassetto nella pagina dei lavori, nel workspace della
    // notifica; senza id, con un id fuori forma, con AI Board spento o con l'app di un altro prodotto il pannello apre le notifiche.
    it('una notifica `aiboard.lavoro.aspetta_si` apre il cassetto del lavoro in AI Board col suo `id`; senza id, con un id fuori forma, AI Board spento o un\'altra app no (voce 5907 · T1.1)', () => {
        const tipo = 'aiboard.lavoro.aspetta_si';
        const conAiBoard = { ...prodotti, aiboard: 'attivo' } as DatiDellaCornice['prodotti'];

        expect(apre({ app: 'aiboard', tipo, ids: { id: 'uat-lavoro-1', progetto_id: 'uat-progetto-1', agente_id: 'uat-agente-1' } }, conAiBoard)).toBe('https://agents.zeiras.com/w/acme-marketing/jobs?job=uat-lavoro-1');
        expect(destinazioneDellaNotifica({ app: 'aiboard', tipo, ids: { id: 'uat-lavoro-1' } }, 'altro-ws', conAiBoard)).toBe('https://agents.zeiras.com/w/altro-ws/jobs?job=uat-lavoro-1');
        expect(apre({ app: 'aiboard', tipo, ids: { progetto_id: 'uat-progetto-1' } }, conAiBoard)).toBeUndefined();
        expect(apre({ app: 'aiboard', tipo, ids: { id: '../x' } }, conAiBoard)).toBeUndefined();
        expect(apre({ app: 'aiboard', tipo, ids: { id: 'uat-lavoro-1' } })).toBeUndefined();
        expect(apre({ app: 'pm', tipo, ids: { id: 'uat-lavoro-1' } }, conAiBoard)).toBeUndefined();
    });

    // Voce 5818, con la destinazione data da zr-aiboard il 31/12 (rotta proposals.show): la proposta nuova di un agente apre la
    // sua pagina in AI Board, nel workspace della notifica; senza id, con un id fuori forma, AI Board spento o un'altra app no.
    it('una notifica `aiboard.proposta.nuova` apre la proposta in AI Board col suo `id`; senza id, con un id fuori forma, AI Board spento o un\'altra app no (voce 5818, zr-aiboard 31/12)', () => {
        const tipo = 'aiboard.proposta.nuova';
        const conAiBoard = { ...prodotti, aiboard: 'attivo' } as DatiDellaCornice['prodotti'];

        expect(apre({ app: 'aiboard', tipo, ids: { id: 'uat-proposta-1', agente_id: 'uat-agente-1' } }, conAiBoard)).toBe('https://agents.zeiras.com/w/acme-marketing/proposals/uat-proposta-1');
        expect(destinazioneDellaNotifica({ app: 'aiboard', tipo, ids: { id: 'uat-proposta-1' } }, 'altro-ws', conAiBoard)).toBe('https://agents.zeiras.com/w/altro-ws/proposals/uat-proposta-1');
        expect(apre({ app: 'aiboard', tipo, ids: { agente_id: 'uat-agente-1' } }, conAiBoard)).toBeUndefined();
        expect(apre({ app: 'aiboard', tipo, ids: { id: '../x' } }, conAiBoard)).toBeUndefined();
        expect(apre({ app: 'aiboard', tipo, ids: { id: 'uat-proposta-1' } })).toBeUndefined();
        expect(apre({ app: 'pm', tipo, ids: { id: 'uat-proposta-1' } }, conAiBoard)).toBeUndefined();
    });

    // v2.25.3 (zr-crm, nota 16079 del #95). Il credito di un pacchetto sotto zero apre il contatto col `persona_id` dei `dati`:
    // l'`id` è quello dell'acquisto, che non ha una pagina sua, e non prende il posto del contatto.
    it('una notifica del credito sotto zero apre il contatto col suo `persona_id`; con il solo `id` dell\'acquisto, o con un id fuori forma, il pannello apre la pagina delle notifiche (v2.25.3)', () => {
        expect(apre({ app: 'crm', tipo: 'crm.acquisto.scoperto', ids: { persona_id: 'uat-persona-1' } })).toBe(CRM + '/contacts/uat-persona-1');
        expect(apre({ app: 'crm', tipo: 'crm.acquisto.scoperto', ids: { persona_id: 'uat-persona-1', id: 'uat-acquisto-1' } })).toBe(CRM + '/contacts/uat-persona-1');
        expect(apre({ app: 'crm', tipo: 'crm.acquisto.scoperto', ids: { id: 'uat-acquisto-1' } })).toBeUndefined();
        expect(apre({ app: 'crm', tipo: 'crm.acquisto.scoperto', ids: {} })).toBeUndefined();
        expect(apre({ app: 'crm', tipo: 'crm.acquisto.scoperto', ids: { persona_id: '../x' } })).toBeUndefined();
    });

    // v3.2.2 (zr-crm, Decisione 16510 del #95). La modifica che un cliente chiede dal link apre il preventivo col suo `id`:
    // l'opportunità non prende il suo posto, e l'evento con lo stesso nome col prefisso non ha una destinazione.
    // Sprint 74 · T1.3 (voce 2548). Le tre notifiche di Bookings aprono la prenotazione, col suo `id`, nel workspace della
    // notifica; con Bookings che il workspace non ha, o senza un id che si possa scrivere, il pannello apre la pagina delle notifiche.
    it.each(['creata', 'spostata', 'annullata'])('una notifica `bookings.prenotazione.%s` apre la prenotazione nel suo workspace; con Bookings spento, con un id fuori forma, col prefisso `com.zeiras.` o di un\'altra app no (sprint 74 · T1.3)', (fine) => {
        const tipo = `bookings.prenotazione.${fine}`;

        expect(apre({ app: 'bookings', tipo, ids: { id: 'uat-prenotazione-1' } })).toBe('https://bookings.zeiras.com/w/acme-marketing/prenotazioni/uat-prenotazione-1');
        expect(destinazioneDellaNotifica({ app: 'bookings', tipo, ids: { id: 'uat-prenotazione-1' } }, 'altro-ws', prodotti)).toBe('https://bookings.zeiras.com/w/altro-ws/prenotazioni/uat-prenotazione-1');
        expect(apre({ app: 'bookings', tipo, ids: { id: 'uat-prenotazione-1' } }, { pm: 'attivo', crm: 'attivo' })).toBeUndefined();
        expect(apre({ app: 'bookings', tipo, ids: {} })).toBeUndefined();
        expect(apre({ app: 'bookings', tipo, ids: { id: '../x' } })).toBeUndefined();
        expect(apre({ app: 'bookings', tipo: `com.zeiras.bookings.prenotazione.${fine}`, ids: { id: 'uat-prenotazione-1' } })).toBeUndefined();
        expect(apre({ app: 'bookings', tipo: 'bookings.prenotazione.cambiata', ids: { id: 'uat-prenotazione-1' } })).toBeUndefined();
        expect(apre({ app: 'crm', tipo, ids: { id: 'uat-prenotazione-1' } })).toBeUndefined();
    });

    // Voce 3569 · T2.1 (zr-cashflow-47, 09/11). Un avviso di Finanze apre l'avviso, con l'`avviso_id` dei `dati` (non l'id del
    // soggetto né quello della notifica), nel workspace della notifica; senza `avviso_id` la lista degli avvisi; con Finanze che il
    // workspace non ha, un id fuori forma, il prefisso `com.zeiras.` o l'app di un altro prodotto, il pannello apre la pagina delle
    // notifiche.
    it.each(['saldo_non_basta', 'addebito_non_arrivato'])('una notifica `flow.avviso.%s` apre l\'avviso in Finanze col suo `avviso_id`, e senza la lista degli avvisi; con Finanze spento, un id fuori forma, il prefisso o un\'altra app no (voce 3569 · T2.1)', (fine) => {
        const tipo = `flow.avviso.${fine}`;
        const FLOW = 'https://flow.zeiras.com/w/acme-marketing';
        const conFinanze = { ...prodotti, flow: 'attivo' } as DatiDellaCornice['prodotti'];

        expect(apre({ app: 'flow', tipo, ids: { avviso_id: 'uat-avviso-1' } }, conFinanze)).toBe(`${FLOW}/avvisi/uat-avviso-1`);
        expect(apre({ app: 'flow', tipo, ids: { id: 'uat-notifica-1', avviso_id: 'uat-avviso-1' } }, conFinanze)).toBe(`${FLOW}/avvisi/uat-avviso-1`);
        expect(apre({ app: 'flow', tipo, ids: { id: 'uat-notifica-1' } }, conFinanze)).toBe(`${FLOW}/avvisi`);
        expect(apre({ app: 'flow', tipo, ids: {} }, conFinanze)).toBe(`${FLOW}/avvisi`);
        expect(apre({ app: 'flow', tipo, ids: { avviso_id: '../x' } }, conFinanze)).toBe(`${FLOW}/avvisi`);
        expect(destinazioneDellaNotifica({ app: 'flow', tipo, ids: { avviso_id: 'uat-avviso-1' } }, 'altro-ws', conFinanze)).toBe('https://flow.zeiras.com/w/altro-ws/avvisi/uat-avviso-1');
        expect(apre({ app: 'flow', tipo, ids: { avviso_id: 'uat-avviso-1' } })).toBeUndefined();
        expect(apre({ app: 'flow', tipo: `com.zeiras.${tipo}`, ids: { avviso_id: 'uat-avviso-1' } }, conFinanze)).toBeUndefined();
        expect(apre({ app: 'flow', tipo: `flow.avvisi.${fine}`, ids: { avviso_id: 'uat-avviso-1' } }, conFinanze)).toBeUndefined();
        expect(apre({ app: 'crm', tipo, ids: { avviso_id: 'uat-avviso-1' } }, conFinanze)).toBeUndefined();
        expect(apre({ app: null, tipo, ids: { avviso_id: 'uat-avviso-1' } }, conFinanze)).toBeUndefined();
    });

    // Voce 4626 · T1.2 (zr-project-29, 01/12). La menzione in un commento di una voce del piano apre la voce nel piano del suo
    // progetto, col `progetto_id` e l'`id` (della voce) dei `dati`; il commento non ha un indirizzo suo. Senza uno dei due, con
    // Project che il workspace non ha, un id fuori forma, il prefisso `com.zeiras.` o l'app di un altro prodotto, il pannello apre
    // la pagina delle notifiche.
    it('una notifica `project.commento.menzione` apre la voce nel piano del progetto, col `progetto_id` e l\'`id`; senza uno dei due, con Project spento, un id fuori forma, il prefisso o un\'altra app no (voce 4626 · T1.2)', () => {
        const tipo = 'project.commento.menzione';
        const PROJECT = 'https://project.zeiras.com/w/acme-marketing';
        const conProject = { ...prodotti, project: 'attivo' } as DatiDellaCornice['prodotti'];
        const ids = { id: 'uat-riga-1', progetto_id: 'uat-progetto-1' };

        expect(apre({ app: 'project', tipo, ids }, conProject)).toBe(`${PROJECT}/progetti/uat-progetto-1/wbs?riga=uat-riga-1`);
        expect(destinazioneDellaNotifica({ app: 'project', tipo, ids }, 'altro-ws', conProject)).toBe('https://project.zeiras.com/w/altro-ws/progetti/uat-progetto-1/wbs?riga=uat-riga-1');
        expect(apre({ app: 'project', tipo, ids: { id: 'uat-riga-1' } }, conProject)).toBeUndefined();
        expect(apre({ app: 'project', tipo, ids: { progetto_id: 'uat-progetto-1' } }, conProject)).toBeUndefined();
        expect(apre({ app: 'project', tipo, ids: { ...ids, progetto_id: '../x' } }, conProject)).toBeUndefined();
        expect(apre({ app: 'project', tipo, ids })).toBeUndefined();
        expect(apre({ app: 'project', tipo: `com.zeiras.${tipo}`, ids }, conProject)).toBeUndefined();
        expect(apre({ app: 'project', tipo: 'board.commento.menzione', ids }, conProject)).toBeUndefined();
        expect(apre({ app: 'pm', tipo, ids }, conProject)).toBeUndefined();
        expect(apre({ app: null, tipo, ids }, conProject)).toBeUndefined();
    });

    // v5.32.1 (zr-project-29, 03/12): le sette notifiche di Project aprono la pagina del progetto che zr-project ha dato, coi soli
    // id che i `dati` hanno sempre; senza il `progetto_id`, o senza l'id che il percorso chiede, il pannello apre la pagina delle
    // notifiche. Su un progetto Scrum, che non ha /wbs, è zr-project a rimandare alla Scheda del progetto. Dalla v5.32.2 (zr-project-29,
    // 03/12) il gate si apre dalle fasi del progetto, che vede anche lo sponsor, chi decide: la WBS non la vede.
    it('le sette notifiche di Project della v5.32.1 aprono il gate, la richiesta di modifica, il registro delle decisioni, la Scheda del progetto o la voce del piano, coi loro id; senza un id che il percorso chiede, con Project spento, il prefisso o un\'altra app no (v5.32.1)', () => {
        const PROJECT = 'https://project.zeiras.com/w/acme-marketing/progetti/uat-progetto-1';
        const conProject = { ...prodotti, project: 'attivo' } as DatiDellaCornice['prodotti'];
        const ids = { progetto_id: 'uat-progetto-1', riga_id: 'uat-riga-1', richiesta_id: 'uat-richiesta-1' };
        const attese: [tipo: string, indirizzo: string, chiede: string[]][] = [
            ['project.gate.richiesto', `${PROJECT}/progetto/fasi?gate=uat-riga-1`, ['progetto_id', 'riga_id']],
            ['project.gate.deciso', `${PROJECT}/progetto/fasi?gate=uat-riga-1`, ['progetto_id', 'riga_id']],
            ['project.richiesta.da_decidere', `${PROJECT}/modifiche/richieste?richiesta=uat-richiesta-1`, ['progetto_id', 'richiesta_id']],
            ['project.richiesta.decisa', `${PROJECT}/modifiche/richieste?richiesta=uat-richiesta-1`, ['progetto_id', 'richiesta_id']],
            ['project.decisione.registrata_a_nome', `${PROJECT}/registri/decisioni`, ['progetto_id']],
            ['project.nomina.sostituita', PROJECT, ['progetto_id']],
            ['project.promemoria', `${PROJECT}/wbs?riga=uat-riga-1`, ['progetto_id', 'riga_id']],
        ];

        for (const [tipo, indirizzo, chiede] of attese) {
            expect([tipo, apre({ app: 'project', tipo, ids }, conProject)]).toStrictEqual([tipo, indirizzo]);
            for (const chiave of chiede) {
                expect([tipo, chiave, apre({ app: 'project', tipo, ids: { ...ids, [chiave]: undefined } }, conProject)]).toStrictEqual([tipo, chiave, undefined]);
            }
            expect([tipo, apre({ app: 'project', tipo, ids })]).toStrictEqual([tipo, undefined]);
            expect([tipo, apre({ app: 'project', tipo: `com.zeiras.${tipo}`, ids }, conProject)]).toStrictEqual([tipo, undefined]);
            expect([tipo, apre({ app: 'pm', tipo, ids }, conProject)]).toStrictEqual([tipo, undefined]);
            expect([tipo, apre({ app: null, tipo, ids }, conProject)]).toStrictEqual([tipo, undefined]);
        }
        expect(apre({ app: 'project', tipo: 'project.gate.deciso', ids: { ...ids, riga_id: '../x' } }, conProject)).toBeUndefined();
    });

    // Sprint 116 · T2.2 (voce #3398). Le quattro notifiche da cliente aprono la prenotazione in «Il mio spazio» di zr-home, nella
    // voce della Dashboard e fuori da ogni workspace: il cliente non è membro di quello dell'azienda. Gli `ids` sono quelli che la
    // parte server ha preso dalla voce della Dashboard, e solo per una notifica da cliente: senza, non si apre niente — nemmeno
    // un percorso della Dashboard che non chiede id —, e la stessa notifica nella cornice di un workspace non ha una destinazione.
    it.each(['confermata', 'spostata', 'annullata', 'promemoria'])('una notifica da cliente `bookings.cliente.prenotazione.%s` apre la prenotazione in «Il mio spazio», `app.zeiras.com/spazio/prenotazioni/<id>`, fuori dal workspace; senza l\'id, con un id fuori forma, o con la sua app nella cornice di un workspace no (sprint 116 · T2.2)', (fine) => {
        const tipo = `bookings.cliente.prenotazione.${fine}`;

        expect(destinazioneDellaNotificaDelCliente({ app: 'bookings', tipo, ids: { id: 'uat-prenotazione-1' } })).toBe('https://app.zeiras.com/spazio/prenotazioni/uat-prenotazione-1');
        expect(destinazioneDellaNotificaDelCliente({ app: null, tipo, ids: { id: 'uat-prenotazione-1' } })).toBe('https://app.zeiras.com/spazio/prenotazioni/uat-prenotazione-1');
        expect(destinazioneDellaNotificaDelCliente({ app: 'bookings', tipo, ids: { id: 'uat-prenotazione-1', calendario_id: 'uat-calendario-1' } })).toBe('https://app.zeiras.com/spazio/prenotazioni/uat-prenotazione-1');
        for (const ids of [{}, { calendario_id: 'uat-calendario-1' }, { id: '../x' }, { id: 7 }, undefined, null]) {
            expect([ids, destinazioneDellaNotificaDelCliente({ app: 'bookings', tipo, ids })]).toStrictEqual([ids, undefined]);
        }
        expect(destinazioneDellaNotificaDelCliente({ app: 'bookings', tipo: `com.zeiras.${tipo}`, ids: { id: 'uat-prenotazione-1' } })).toBeUndefined();
        expect(apre({ app: 'bookings', tipo, ids: { id: 'uat-prenotazione-1' } })).toBeUndefined();
    });

    it('nella cornice del cliente non si apre una notifica che non è da cliente: i tre tipi di Bookings dello staff, l\'invito accettato (che non chiede id) e uno del CRM (sprint 116 · T2.2)', () => {
        for (const [app, tipo] of [['bookings', 'bookings.prenotazione.creata'], [null, 'io.invito.accettato'], ['crm', 'com.zeiras.crm.persona.creata']] as const) {
            for (const ids of [{}, { id: 'uat-1' }]) {
                expect([tipo, ids, destinazioneDellaNotificaDelCliente({ app, tipo, ids })]).toStrictEqual([tipo, ids, undefined]);
            }
        }
    });

    it('una notifica della richiesta sul preventivo apre il preventivo col suo `id`; senza `id`, con la sola opportunità, con un id fuori forma o col tipo col prefisso, il pannello apre la pagina delle notifiche (v3.2.2)', () => {
        expect(apre({ app: 'crm', tipo: 'crm.preventivo.richiesta', ids: { id: 'uat-preventivo-1' } })).toBe(CRM + '/quotes/uat-preventivo-1');
        expect(apre({ app: 'crm', tipo: 'crm.preventivo.richiesta', ids: { id: 'uat-preventivo-1', trattativa_id: 'uat-opportunita-1' } })).toBe(CRM + '/quotes/uat-preventivo-1');
        expect(apre({ app: 'crm', tipo: 'crm.preventivo.richiesta', ids: { trattativa_id: 'uat-opportunita-1' } })).toBeUndefined();
        expect(apre({ app: 'crm', tipo: 'crm.preventivo.richiesta', ids: {} })).toBeUndefined();
        expect(apre({ app: 'crm', tipo: 'crm.preventivo.richiesta', ids: { id: '../x' } })).toBeUndefined();
        expect(apre({ app: 'crm', tipo: 'com.zeiras.crm.preventivo.richiesta', ids: { id: 'uat-preventivo-1' } })).toBeUndefined();
        expect(apre({ app: 'pm', tipo: 'crm.preventivo.richiesta', ids: { id: 'uat-preventivo-1' } })).toBeUndefined();
    });

    // Sprint 23 · T3 (voce #1743). I nove tipi che dallo sprint 22 (T5, voce #1720) avevano un titolo e nessuna destinazione ora
    // aprono la loro risorsa, coi nomi delle pagine di zr-crm (nota 10406 del #95): un'opportunità `/opportunities/<id>` — nel
    // contratto è una `trattativa`, e `/trattative` in un indirizzo è il difetto —, un contatto o un'azienda assegnati la loro
    // pagina. I quattro «assegnata» arrivano senza `com.zeiras.` davanti. Resta ciò che il caso di prima provava per gli altri id:
    // conta solo quello che il percorso chiede.
    it.each([
        ['com.zeiras.crm.trattativa.creata', '/opportunities/uat-risorsa-1'],
        ['com.zeiras.crm.trattativa.modificata', '/opportunities/uat-risorsa-1'],
        ['crm.trattativa.assegnata', '/opportunities/uat-risorsa-1'],
        ['crm.persona.assegnata', '/contacts/uat-risorsa-1'],
        ['crm.organizzazione.assegnata', '/companies/uat-risorsa-1'],
    ])('una notifica del CRM di tipo «%s» apre la sua risorsa, con l\'`id` che porta; senza, o con un id fuori forma, il pannello apre la pagina delle notifiche (sprint 23 · T3.1, T3.3)', (tipo, percorso) => {
        expect(apre({ app: 'crm', tipo, ids: { id: 'uat-risorsa-1' } })).toBe(CRM + percorso);
        expect(apre({ app: 'crm', tipo, ids: { id: 'uat-risorsa-1', persona_id: 'uat-x-2', organizzazione_id: 'uat-x-3', trattativa_id: 'uat-x-4' } })).toBe(CRM + percorso);
        // Gli altri id non prendono il posto di quello che il percorso chiede.
        expect(apre({ app: 'crm', tipo, ids: { persona_id: 'uat-x-2', organizzazione_id: 'uat-x-3', trattativa_id: 'uat-x-4' } })).toBeUndefined();
        expect(apre({ app: 'crm', tipo, ids: {} })).toBeUndefined();
        expect(apre({ app: 'crm', tipo, ids: { id: '../x' } })).toBeUndefined();
    });

    // Un'attività non ha una pagina sua: la sua notifica apre «Da fare», e il suo id non entra mai in un indirizzo. Dalla parte
    // server `ids` arriva vuoto, perché il percorso non ha un segnaposto; chi mostra le notifiche in una pagina sua può darle di più.
    it.each([
        ['com.zeiras.crm.attivita.creata'], ['com.zeiras.crm.attivita.modificata'], ['com.zeiras.crm.attivita.eliminata'], ['crm.attivita.assegnata'],
    ])('una notifica di un\'attività, di tipo «%s», apre la pagina «Da fare» del CRM, e l\'id dell\'attività non entra nell\'indirizzo (sprint 23 · T3.2)', (tipo) => {
        expect(apre({ app: 'crm', tipo, ids: {} })).toBe(`${CRM}/to-do`);
        expect(apre({ app: 'crm', tipo, ids: { id: 'uat-attivita-1' } })).toBe(`${CRM}/to-do`);
        expect(apre({ app: 'crm', tipo, ids: null })).toBe(`${CRM}/to-do`);
        expect(apre({ app: 'crm', tipo })).toBe(`${CRM}/to-do`);
        // Il resto vale come per ogni destinazione: lo slug con la forma di uno slug, e un modulo che si può aprire.
        expect(destinazioneDellaNotifica({ app: 'crm', tipo, ids: {} }, 'Acme', prodotti)).toBeUndefined();
        expect(apre({ app: 'crm', tipo, ids: {} }, { crm: 'in_arrivo' })).toBeUndefined();
    });

    // Sprint 41 · T2.1 (voce #1997): dalla `v2.7.0` un motivo di perdita creato o modificato apre le Impostazioni del CRM, dove i
    // motivi stanno (zr-crm, 13/10/2026): `/impostazioni` dopo `/w/<slug>` (`/settings` dalla #5815), un percorso senza segnaposto, e quindi senza id.
    it.each([['com.zeiras.crm.motivo.creato'], ['com.zeiras.crm.motivo.modificato']])('una notifica di un motivo di perdita, di tipo «%s», apre le Impostazioni del CRM nel workspace, con o senza id (sprint 41 · T2.1)', (tipo) => {
        expect(apre({ app: 'crm', tipo, ids: {} })).toBe(`${CRM}/settings`);
        expect(apre({ app: 'crm', tipo, ids: { id: 'uat-motivo-1' } })).toBe(`${CRM}/settings`);
        expect(apre({ app: 'crm', tipo, ids: null })).toBe(`${CRM}/settings`);
        expect(apre({ app: 'crm', tipo })).toBe(`${CRM}/settings`);
        // Il resto vale come per ogni destinazione: lo slug con la forma di uno slug, e un modulo che si può aprire.
        expect(destinazioneDellaNotifica({ app: 'crm', tipo, ids: {} }, 'Acme', prodotti)).toBeUndefined();
        expect(apre({ app: 'crm', tipo, ids: {} }, { crm: 'in_arrivo' })).toBeUndefined();
    });

    // Sprint 41 · T2.2: la riga vale per quei due tipi interi, non per ogni tipo dei motivi né per tutto il CRM.
    it.each([['com.zeiras.crm.motivo.eliminato'], ['com.zeiras.crm.motivo'], ['crm.motivo.creato'], ['com.zeiras.crm.motivo.creato.x'], ['com.zeiras.crm.persona.eliminata']])('una notifica del CRM di tipo «%s», che il registro non ha, resta senza destinazione (sprint 41 · T2.2)', (tipo) => {
        expect(apre({ app: 'crm', tipo, ids: {} })).toBeUndefined();
        expect(apre({ app: 'crm', tipo, ids: { id: 'uat-motivo-1' } })).toBeUndefined();
    });

    // Sprint 24 · T3 (voce #1748). Project Management ha le sue prime destinazioni: una scheda nuova, modificata o assegnata a
    // chi riceve la notifica apre la pagina della scheda in zr-board, `/c/<id>` dopo `/w/<slug>` (zr-board, nota 10451 del #95:
    // quella pagina legge la scheda e rimanda al suo dettaglio nella board). «assegnata» non è un evento: arriva senza
    // `com.zeiras.` davanti. L'id è quello della scheda, `id`: la board e la lista non prendono il suo posto.
    // Sprint 26 · T6 (voce #1773): la quarta è la notifica a chi viene menzionato in un commento, che non è un evento nemmeno
    // lei. Apre la scheda del commento, con lo stesso `id`.
    const BOARD = 'https://board.zeiras.com/w/acme-marketing';
    const diUnaScheda = [['board.scheda.assegnata'], ['com.zeiras.board.scheda.creata'], ['com.zeiras.board.scheda.modificata'], ['board.commento.menzione']];

    it.each(diUnaScheda)('una notifica di Project Management di tipo «%s» apre la scheda, con l\'`id` che porta, dopo `/w/<slug>` del workspace che si dà (sprint 24 · T3.2, T3.4)', (tipo) => {
        expect(apre({ app: 'pm', tipo, ids: { id: 'uat-scheda-1' } })).toBe(`${BOARD}/c/uat-scheda-1`);
        // Un evento, per il contratto, porta anche la lista e la board: conta solo l'id della scheda.
        expect(apre({ app: 'pm', tipo, ids: { id: '01jb2m5k8q9r7s6t4v3w2x1y0z', lista_id: 'uat-lista-1', board_id: 'uat-board-1' } })).toBe(`${BOARD}/c/01jb2m5k8q9r7s6t4v3w2x1y0z`);
        // Lo slug è quello che si dà, il workspace dell'elenco: non un altro.
        expect(destinazioneDellaNotifica({ app: 'pm', tipo, ids: { id: 'uat-scheda-1' } }, 'acme-vendite', prodotti)).toBe('https://board.zeiras.com/w/acme-vendite/c/uat-scheda-1');
        // Disponibile ma non ancora attivo: il modulo si può aprire, come dal menu.
        expect(apre({ app: 'pm', tipo, ids: { id: 'uat-scheda-1' } }, { pm: 'disponibile' })).toBe(`${BOARD}/c/uat-scheda-1`);
    });

    // v3.6.1 (zr-backoffice-55, dal giro del 27/10/2026 i `dati` portano l'`id`): la scadenza di una scheda, domani e oggi, apre
    // la scheda; il promemoria di una To-do apre la To-do nella sua pagina; l'invito accettato, che non è di un'app (`app: null`),
    // apre Impostazioni › Membri della Dashboard.
    it.each([['board.scheda.scade_domani'], ['board.scheda.scade_oggi']])('una notifica della scadenza di una scheda, «%s», apre la scheda col suo `id`; senza `id` o con un id fuori forma il pannello apre la pagina delle notifiche (v3.6.1)', (tipo) => {
        expect(apre({ app: 'pm', tipo, ids: { id: 'uat-scheda-1' } })).toBe(`${BOARD}/c/uat-scheda-1`);
        expect(apre({ app: 'pm', tipo, ids: {} })).toBeUndefined();
        expect(apre({ app: 'pm', tipo, ids: { id: 'uat scheda' } })).toBeUndefined();
        expect(apre({ app: 'crm', tipo, ids: { id: 'uat-scheda-1' } })).toBeUndefined();
    });

    // v4.12.0 (#2791, zr-board-6b): il Gate è una scheda, e il Gate deciso lo apre col suo `id`.
    it('una notifica del Gate deciso apre il Gate, `/c/<id>`; senza `id`, con un id fuori forma o con l\'app di un altro prodotto il pannello apre la pagina delle notifiche (v4.12.0)', () => {
        const gate = { tipo: 'board.gate.deciso', ids: { id: '01jb2m5k8q9r7s6t4v3w2x1y0z' } };
        expect(apre({ ...gate, app: 'pm' })).toBe(`${BOARD}/c/01jb2m5k8q9r7s6t4v3w2x1y0z`);
        expect(apre({ ...gate, app: 'pm', ids: {} })).toBeUndefined();
        expect(apre({ ...gate, app: 'pm', ids: { id: 'uat/gate' } })).toBeUndefined();
        expect(apre({ ...gate, app: 'crm' })).toBeUndefined();
        expect(apre({ ...gate, app: null })).toBeUndefined();
    });

    // #5818 (zr-board-2c, Decisione di zr-pm-ac 27/12): Board ha la pagina delle schede senza assegnatario (#4330), la To-do con
    // la scelta «Senza assegnatario»; prima (v5.30.0, #4331) il clic apriva la Board del workspace.
    it('una notifica delle schede senza assegnatario apre la To-do con la scelta «Senza assegnatario», `https://board.zeiras.com/w/<slug>/todo?vista=senza-assegnatario`, con o senza id; con lo slug fuori forma, con l\'app di un altro prodotto o con la Board non raggiungibile il pannello apre la pagina delle notifiche (voce 5818)', () => {
        const schede = { app: 'pm', tipo: 'board.schede.senza_assegnatario' };
        const senzaAssegnatario = `${BOARD}/todo?vista=senza-assegnatario`;
        expect(apre({ ...schede, ids: {} })).toBe(senzaAssegnatario);
        expect(apre({ ...schede })).toBe(senzaAssegnatario);
        expect(apre({ ...schede, ids: { id: 'uat-scheda-1' } })).toBe(senzaAssegnatario);
        expect(apre({ ...schede })).not.toBe(BOARD);
        expect(destinazioneDellaNotifica({ ...schede, ids: {} }, '', prodotti)).toBeUndefined();
        expect(destinazioneDellaNotifica({ ...schede, ids: {} }, 'acme/marketing', prodotti)).toBeUndefined();
        expect(apre({ ...schede, app: 'crm' })).toBeUndefined();
        expect(apre({ ...schede, app: null })).toBeUndefined();
        expect(apre({ ...schede }, { pm: 'in_arrivo' })).toBeUndefined();
    });

    it('una notifica del promemoria di una To-do apre la To-do, `/todo?todo=<id>`; senza `id`, con un id fuori forma o con l\'app di un altro prodotto il pannello apre la pagina delle notifiche (v3.6.1)', () => {
        expect(apre({ app: 'pm', tipo: 'board.todo.promemoria', ids: { id: 'uat-todo-1' } })).toBe(`${BOARD}/todo?todo=uat-todo-1`);
        expect(apre({ app: 'pm', tipo: 'board.todo.promemoria', ids: {} })).toBeUndefined();
        expect(apre({ app: 'pm', tipo: 'board.todo.promemoria', ids: { id: 'uat&todo=2' } })).toBeUndefined();
        expect(apre({ app: 'crm', tipo: 'board.todo.promemoria', ids: { id: 'uat-todo-1' } })).toBeUndefined();
        expect(apre({ app: 'pm', tipo: 'board.todo.promemoria', ids: { id: 'uat-todo-1' } }, { pm: 'in_arrivo' })).toBeUndefined();
    });

    it('una notifica dell\'invito accettato, senza app, apre Impostazioni › Membri della Dashboard nel workspace; con l\'app della Dashboard, di un prodotto o senza la chiave `app` non ha una destinazione (v3.6.1)', () => {
        const invito = { tipo: 'io.invito.accettato', ids: { id: 'uat-invito-1' } };
        expect(apre({ ...invito, app: null })).toBe('https://app.zeiras.com/w/acme-marketing/impostazioni/membri');
        // La Dashboard non è un prodotto dello stato dei prodotti: si apre anche senza moduli attivi.
        expect(apre({ ...invito, app: null }, {})).toBe('https://app.zeiras.com/w/acme-marketing/impostazioni/membri');
        expect(destinazioneDellaNotifica({ ...invito, app: null }, 'uat ws', prodotti)).toBeUndefined();
        expect(apre({ ...invito, app: 'home' })).toBeUndefined();
        expect(apre({ ...invito, app: 'pm' })).toBeUndefined();
        expect(apre(invito)).toBeUndefined();
    });

    // Voce 4326 (Decisione 40962 di zr-pm; sì di zr-pm-ac 16/12): i crediti degli assistenti finiti aprono la sezione dei crediti di
    // Azienda › Agenti della Dashboard, con l'ancora; l'id dell'azienda, se la notifica lo porta, non entra nell'indirizzo.
    it('una notifica dei crediti degli assistenti finiti, senza app, apre Azienda › Agenti della Dashboard alla sezione dei crediti; con l\'app della Dashboard, di un prodotto o senza la chiave `app` non ha una destinazione (voce 4326 · T1.1, T1.2)', () => {
        const crediti = { tipo: 'assistenti.crediti.finiti', ids: {} };
        expect(apre({ ...crediti, app: null })).toBe('https://app.zeiras.com/w/acme-marketing/azienda/agenti#crediti');
        expect(apre({ ...crediti, app: null, ids: { azienda_id: 'uat-azienda-1', id: 'uat-azienda-1' } })).toBe('https://app.zeiras.com/w/acme-marketing/azienda/agenti#crediti');
        expect(apre({ ...crediti, app: null }, {})).toBe('https://app.zeiras.com/w/acme-marketing/azienda/agenti#crediti');
        expect(apre({ ...crediti, app: 'home' })).toBeUndefined();
        expect(apre({ ...crediti, app: 'flow' }, { flow: 'attivo' })).toBeUndefined();
        expect(apre(crediti)).toBeUndefined();
        expect(destinazioneDellaNotificaDelCliente({ ...crediti, app: null })).toBeUndefined();
    });

    // Voce 4630 · T1.2 (zr-backoffice-bb, 01/12): i codici sbagliati per un invito aprono Impostazioni › Membri, dove sta l'invito,
    // come l'invito accettato: senza id, e i `dati` vuoti non cambiano niente.
    it('una notifica dei codici sbagliati per un invito, senza app, apre Impostazioni › Membri della Dashboard nel workspace, anche senza id; con l\'app della Dashboard, di un prodotto o senza la chiave `app` non ha una destinazione (voce 4630 · T1.2)', () => {
        const codici = { tipo: 'io.invito.codici_sbagliati', ids: {} };
        expect(apre({ ...codici, app: null })).toBe('https://app.zeiras.com/w/acme-marketing/impostazioni/membri');
        expect(apre({ ...codici, app: null, ids: { id: 'uat-invito-1' } })).toBe('https://app.zeiras.com/w/acme-marketing/impostazioni/membri');
        expect(apre({ ...codici, app: null }, {})).toBe('https://app.zeiras.com/w/acme-marketing/impostazioni/membri');
        expect(apre({ ...codici, app: null, tipo: 'com.zeiras.io.invito.codici_sbagliati' })).toBeUndefined();
        expect(apre({ ...codici, app: 'home' })).toBeUndefined();
        expect(apre({ ...codici, app: 'pm' })).toBeUndefined();
        expect(apre(codici)).toBeUndefined();
    });

    it.each(diUnaScheda)('una notifica di una scheda, di tipo «%s», senza l\'id o con un id fuori forma non ha una destinazione: mai un indirizzo con dentro quell\'id, e la board o la lista non lo sostituiscono (sprint 24 · T3.3)', (tipo) => {
        const conId = (id: unknown) => apre({ app: 'pm', tipo, ids: { id } });
        const fuoriForma: unknown[] = ['..', '../x', 'uat-scheda-1/x', 'uat scheda', 'uat.scheda', 'uat%2Fscheda', '', 'a'.repeat(65), 42, null, undefined, ['uat-scheda-1']];

        expect(fuoriForma.map(conId)).toStrictEqual(fuoriForma.map(() => undefined));
        // Il più lungo che passa è di 64 caratteri.
        expect(conId('a'.repeat(64))).toBe(`${BOARD}/c/${'a'.repeat(64)}`);
        expect(apre({ app: 'pm', tipo, ids: { board_id: 'uat-board-1', lista_id: 'uat-lista-1' } })).toBeUndefined();
        expect(apre({ app: 'pm', tipo, ids: {} })).toBeUndefined();
        expect(apre({ app: 'pm', tipo, ids: null })).toBeUndefined();
        expect(apre({ app: 'pm', tipo })).toBeUndefined();
    });

    it.each([
        ['il backoffice lo dà in arrivo', { pm: 'in_arrivo', crm: 'attivo' }],
        ['i dati non lo elencano', { crm: 'attivo' }],
        ['nessun modulo è elencato', {}],
    ])('una notifica di una scheda in un workspace dove Project Management non si può aprire non ha una destinazione — %s (sprint 24 · T3.2)', (_quale, stati) => {
        expect(diUnaScheda.map(([tipo]) => apre({ app: 'pm', tipo, ids: { id: 'uat-scheda-1' } }, stati as DatiDellaCornice['prodotti']))).toStrictEqual([undefined, undefined, undefined, undefined]);
    });

    // Sprint 26 · T6 (voce #1773). La notifica a chi viene menzionato in un commento porta nei `dati` l'id della scheda e quello
    // del commento. Si apre la scheda: zr-board non ha un indirizzo che porti dritto a un commento (nota 10846 del #95), e la
    // parte server dà al browser il solo `id`. Se `commento_id` arrivasse, nell'indirizzo non entrerebbe.
    it('una menzione in un commento apre la scheda, `/c/<id>` con l\'id della scheda: `commento_id` non entra nell\'indirizzo, e da solo non apre niente (sprint 26 · T6.2)', () => {
        const menzione = (ids: Record<string, unknown>) => apre({ app: 'pm', tipo: 'board.commento.menzione', ids });

        expect(menzione({ id: 'uat-scheda-1' })).toBe(`${BOARD}/c/uat-scheda-1`);
        expect(menzione({ id: 'uat-scheda-1', commento_id: 'uat-commento-9' })).toBe(`${BOARD}/c/uat-scheda-1`);
        expect(menzione({ commento_id: 'uat-commento-9' })).toBeUndefined();
    });

    // Una nota non ha una pagina sua, e può essere legata a più cose: si apre la più specifica (decisione di zr-pm, nota 10252
    // del #95, punto 3) — l'opportunità, poi il contatto, poi l'azienda. Un legame che manca nel contratto è `null`. Dalla parte
    // server arrivano i soli id del percorso che si apre; qui la regola è la stessa anche con tutti e tre.
    describe.each(['creata', 'modificata', 'eliminata'])('una nota %s', (quando) => {
        const nota = (ids: unknown) => apre(delCrm(`nota.${quando}`, ids));

        it.each<[string, Record<string, unknown>, string]>([
            ['legata a un\'opportunità, a un contatto e a un\'azienda apre l\'opportunità', { trattativa_id: 'uat-opp-1', persona_id: 'uat-persona-2', organizzazione_id: 'uat-azienda-3' }, '/opportunities/uat-opp-1'],
            ['legata a un\'opportunità e a un contatto apre l\'opportunità', { trattativa_id: 'uat-opp-1', persona_id: 'uat-persona-2' }, '/opportunities/uat-opp-1'],
            ['con la sola opportunità, come la dà la parte server, apre l\'opportunità', { trattativa_id: 'uat-opp-1' }, '/opportunities/uat-opp-1'],
            ['legata a un contatto e a un\'azienda apre il contatto', { trattativa_id: null, persona_id: 'uat-persona-2', organizzazione_id: 'uat-azienda-3' }, '/contacts/uat-persona-2'],
            ['col solo contatto apre il contatto', { persona_id: 'uat-persona-2' }, '/contacts/uat-persona-2'],
            ['con la sola azienda apre l\'azienda', { trattativa_id: null, persona_id: null, organizzazione_id: 'uat-azienda-3' }, '/companies/uat-azienda-3'],
            ['con l\'opportunità fuori forma e il contatto buono apre il contatto', { trattativa_id: '../x', persona_id: 'uat-persona-2', organizzazione_id: 'uat-azienda-3' }, '/contacts/uat-persona-2'],
            ['con opportunità e contatto fuori forma e l\'azienda buona apre l\'azienda', { trattativa_id: 'uat/opp', persona_id: '..', organizzazione_id: 'uat-azienda-3' }, '/companies/uat-azienda-3'],
            ['con un\'opportunità che è un numero e il contatto buono apre il contatto', { trattativa_id: 42, persona_id: 'uat-persona-2' }, '/contacts/uat-persona-2'],
        ])('%s (sprint 23 · T3.4)', (_quale, legami, percorso) => {
            expect(nota({ id: 'uat-nota-1', ...legami })).toBe(CRM + percorso);
            expect(nota(legami)).toBe(CRM + percorso);
        });

        it.each<[string, unknown]>([
            ['senza legami, col solo suo id', { id: 'uat-nota-1' }],
            ['coi tre legami `null`', { id: 'uat-nota-1', trattativa_id: null, persona_id: null, organizzazione_id: null }],
            ['coi tre legami fuori forma', { id: 'uat-nota-1', trattativa_id: '../x', persona_id: 'uat/persona', organizzazione_id: '' }],
            ['senza `ids`', undefined],
        ])('%s non ha una destinazione, e l\'id della nota non apre niente (sprint 23 · T3.4)', (_quale, ids) => {
            expect(nota(ids)).toBeUndefined();
        });
    });

    it.each([
        ['una nota senza `persona_id`', delCrm('nota.creata', { id: 'uat-nota-1' })],
        ['una nota col `persona_id` malfatto e l\'id buono', delCrm('nota.creata', { id: 'uat-nota-1', persona_id: '../x' })],
        ['senza `ids`, come da una parte server di prima', delCrm('persona.creata')],
        ['`ids` null', delCrm('persona.creata', null)],
        ['`ids` vuoto', delCrm('persona.creata', {})],
        ['`ids` è una lista', delCrm('persona.creata', ['uat-persona-1'])],
        ['`ids` è un testo', delCrm('persona.creata', 'uat-persona-1')],
        ['`ids` è un numero', delCrm('persona.creata', 7)],
        // Un id che `ids` ha solo per eredità non è suo.
        ['l\'id è ereditato', delCrm('persona.creata', Object.create({ id: 'uat-persona-1' }))],
        ['l\'id è vuoto', delCrm('persona.creata', { id: '' })],
        ['l\'id è un numero', delCrm('persona.creata', { id: 42 })],
        ['l\'id è null', delCrm('persona.creata', { id: null })],
        ['l\'id è true', delCrm('persona.creata', { id: true })],
        ['l\'id è un oggetto', delCrm('persona.creata', { id: { id: 'uat-persona-1' } })],
        ['l\'id è una lista', delCrm('persona.creata', { id: ['uat-persona-1'] })],
        ['l\'id è ../x', delCrm('persona.creata', { id: '../x' })],
        ['l\'id ha una barra', delCrm('persona.creata', { id: 'uat-persona-1/x' })],
        ['l\'id ha un punto di domanda', delCrm('persona.creata', { id: 'uat-persona-1?x=1' })],
        ['l\'id ha un cancelletto', delCrm('persona.creata', { id: 'uat-persona-1#x' })],
        ['l\'id ha uno spazio', delCrm('persona.creata', { id: 'uat persona' })],
        ['l\'id ha un punto', delCrm('persona.creata', { id: 'uat.persona' })],
        ['l\'id ha una barra già codificata', delCrm('persona.creata', { id: 'uat%2Fpersona' })],
        ['l\'id ha un a capo in fondo', delCrm('persona.creata', { id: 'uat-persona-1\n' })],
        ['l\'id ha una lettera accentata', delCrm('persona.creata', { id: 'uat-personà' })],
        ['l\'id è lungo 65 caratteri', delCrm('persona.creata', { id: 'a'.repeat(65) })],
        ['la pipeline ha solo `pipeline_id`', delCrm('pipeline.creata', { pipeline_id: 'uat-pipeline-1' })],
        ['l\'azienda ha solo `organizzazione_id`', delCrm('organizzazione.creata', { organizzazione_id: 'uat-azienda-1' })],
        ['l\'azienda ha un id con una barra', delCrm('organizzazione.modificata', { id: 'uat-azienda-1/x' })],
    ])('una notifica del CRM a cui manca l\'id che il percorso chiede, o che ne ha uno che non ha la forma di un id, non ha una destinazione — %s (sprint 21 · T3.3)', (_quale, notifica) => {
        expect(apre(notifica)).toBeUndefined();
    });

    it.each([
        ['il backoffice lo dà in arrivo', { pm: 'attivo', crm: 'in_arrivo' }],
        ['i dati non lo elencano', { pm: 'attivo' }],
        ['il suo stato è scritto `undefined`', { pm: 'attivo', crm: undefined }],
        ['ha uno stato che zr-core non conosce', { pm: 'attivo', crm: 'sospeso' }],
        ['nessun modulo è elencato', {}],
    ])('una notifica del CRM in un workspace dove il CRM non si può aprire non ha una destinazione — %s (sprint 21 · T3.4)', (_quale, stati) => {
        expect(apre(delCrm('persona.creata', { id: 'uat-persona-1' }), stati as DatiDellaCornice['prodotti'])).toBeUndefined();
        expect(apre(delCrm('nota.eliminata', { id: 'uat-nota-1', persona_id: 'uat-persona-2' }), stati as DatiDellaCornice['prodotti'])).toBeUndefined();
    });
});

describe('la destinazione di una notifica, con un registro di prova', () => {
    afterEach(() => {
        vi.doUnmock('../registro/prodotti.json');
        vi.doUnmock('../registro/notifiche.json');
        vi.resetModules();
    });

    /**
     * La funzione letta con un registro di prova: un prodotto «Presto» con una notifica, e uno aperto con un percorso a due id e
     * con due tipi che hanno più percorsi (`altrimenti`). Dalla `v3.0.0` le righe stanno in un file loro, per id del prodotto.
     */
    async function conUnRegistroDiProva() {
        vi.resetModules();
        vi.doMock('../registro/prodotti.json', () => ({
            default: {
                prodotti: [
                    { id: 'home', icona: 'home', indirizzo: 'https://app.zeiras.com', presto: false, in_arrivo: false },
                    { id: 'crm', icona: 'users', tono: 'sky', indirizzo: 'https://crm.zeiras.com', presto: true, in_arrivo: true },
                    { id: 'bookings', icona: 'calendar', tono: 'sky', indirizzo: 'https://bookings.zeiras.com', presto: false, in_arrivo: true },
                ],
            },
        }));
        vi.doMock('../registro/notifiche.json', () => ({
            default: {
                crm: [{ tipo: 'com.zeiras.crm.persona.creata', percorso: '/contacts/{id}' }],
                bookings: [
                    { tipo: 'com.zeiras.bookings.uat.scheda', percorso: '/b/{board_id}/c/{id}' },
                    { tipo: 'com.zeiras.bookings.uat.elenco', percorso: '/elenco' },
                    { tipo: 'com.zeiras.bookings.uat.scelta', percorso: '/b/{board_id}/c/{id}', altrimenti: ['/b/{board_id}', '/elenco'] },
                    { tipo: 'com.zeiras.bookings.uat.due', percorso: '/a/{primo_id}', altrimenti: ['/b/{secondo_id}/c/{id}'] },
                ],
            },
        }));

        return (await import('./notifiche')).destinazioneDellaNotifica;
    }

    it('un prodotto che il registro dà «Presto» non si apre, nemmeno se il backoffice lo dà attivo (sprint 21 · T3.4)', async () => {
        const destinazione = await conUnRegistroDiProva();
        const stati: DatiDellaCornice['prodotti'] = { crm: 'attivo', bookings: 'attivo' };

        expect(destinazione({ app: 'crm', tipo: 'com.zeiras.crm.persona.creata', ids: { id: 'uat-persona-1' } }, 'acme-marketing', stati)).toBeUndefined();
        // Lo stesso registro, un prodotto che non è «Presto»: la destinazione c'è, e il registro letto è quello di prova.
        expect(destinazione({ app: 'bookings', tipo: 'com.zeiras.bookings.uat.elenco', ids: {} }, 'acme-marketing', stati)).toBe('https://bookings.zeiras.com/w/acme-marketing/elenco');
    });

    it('un percorso con due segnaposto vuole tutti e due gli id: con uno solo non c\'è un indirizzo, nemmeno a metà (sprint 21 · T3.3)', async () => {
        const destinazione = await conUnRegistroDiProva();
        const stati: DatiDellaCornice['prodotti'] = { bookings: 'attivo' };
        const scheda = (ids: unknown) => destinazione({ app: 'bookings', tipo: 'com.zeiras.bookings.uat.scheda', ids }, 'acme-marketing', stati);

        expect(scheda({ id: 'uat-scheda-1', board_id: 'uat-board-1' })).toBe('https://bookings.zeiras.com/w/acme-marketing/b/uat-board-1/c/uat-scheda-1');
        expect(scheda({ id: 'uat-scheda-1' })).toBeUndefined();
        expect(scheda({ board_id: 'uat-board-1' })).toBeUndefined();
        expect(scheda({ id: 'uat-scheda-1', board_id: '../x' })).toBeUndefined();
        expect(scheda({ id: '{board_id}', board_id: 'uat-board-1' })).toBeUndefined();
    });

    it('con più percorsi si apre il primo che ha tutti i suoi id, nell\'ordine del registro — `percorso`, poi `altrimenti` —: un percorso a metà si scarta intero, e senza nessuno non c\'è un indirizzo (sprint 23 · T3.4)', async () => {
        const destinazione = await conUnRegistroDiProva();
        const stati: DatiDellaCornice['prodotti'] = { bookings: 'attivo' };
        const B = 'https://bookings.zeiras.com/w/acme-marketing';
        const scelta = (ids?: unknown) => destinazione({ app: 'bookings', tipo: 'com.zeiras.bookings.uat.scelta', ids }, 'acme-marketing', stati);
        const due = (ids: unknown) => destinazione({ app: 'bookings', tipo: 'com.zeiras.bookings.uat.due', ids }, 'acme-marketing', stati);

        expect(scelta({ id: 'uat-scheda-1', board_id: 'uat-board-1' })).toBe(`${B}/b/uat-board-1/c/uat-scheda-1`);
        // Manca l'id della scheda, o è fuori forma: il primo percorso si scarta intero, e si apre la board.
        expect(scelta({ board_id: 'uat-board-1' })).toBe(`${B}/b/uat-board-1`);
        expect(scelta({ id: '../x', board_id: 'uat-board-1' })).toBe(`${B}/b/uat-board-1`);
        // Senza la board resta l'elenco, che non chiede un id: mai `/b//c/uat-scheda-1`.
        expect(scelta({ id: 'uat-scheda-1' })).toBe(`${B}/elenco`);
        expect(scelta({ id: 'uat-scheda-1', board_id: 'uat/board' })).toBe(`${B}/elenco`);
        expect(scelta({})).toBe(`${B}/elenco`);
        expect(scelta()).toBe(`${B}/elenco`);
        // Due percorsi che chiedono tutti e due un id: vince il primo quando c'è, e senza gli id di nessuno non c'è un indirizzo.
        expect(due({ primo_id: 'uat-1' })).toBe(`${B}/a/uat-1`);
        expect(due({ primo_id: 'uat-1', secondo_id: 'uat-2', id: 'uat-3' })).toBe(`${B}/a/uat-1`);
        expect(due({ secondo_id: 'uat-2', id: 'uat-3' })).toBe(`${B}/b/uat-2/c/uat-3`);
        expect(due({ primo_id: 'uat/1', secondo_id: 'uat-2', id: 'uat-3' })).toBe(`${B}/b/uat-2/c/uat-3`);
        expect(due({ secondo_id: 'uat-2' })).toBeUndefined();
        expect(due({ id: 'uat-3' })).toBeUndefined();
        expect(due({})).toBeUndefined();
    });
});
