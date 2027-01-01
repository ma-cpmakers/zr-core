// Il CSS nell'ordine del README: prima il design system (il suo @import dei font è la prima regola), poi i token.
import '../css/bundle.css';
import '../css/zeiras-token.css';
import { createInertiaApp, http, router } from '@inertiajs/react';
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import type { Chiedi, DatiDellaCornice, GruppoDiVoci } from '../js/cornice';
import { PaginaDErrore } from '../js/errori';
import { LayoutDellaCornice, useCornice, type LayoutDellaCorniceProps } from '../js/layout';
import erroriEn from '../lingue/errori/en.json';
import erroriEs from '../lingue/errori/es.json';
import erroriIt from '../lingue/errori/it.json';
import registroDeiProdotti from '../registro/prodotti.json';
import { Zeiras } from '../js/zeiras';
import { chiaveDellaSessione, clientFinto, colSegno, conIlSegnoDellaLingua, conLaSessione, fermaIlSegno, istanteDellaLettura, lettura, sessioneFinta } from './parte-server-finta';
import type { Entrata } from './parte-server-finta';
import { notifichePartite, rotteFinte } from './rotte-finte';

// La pagina di prova del layout, per la UAT: `LayoutDellaCornice` sotto Inertia vera, la versione dei frontend, senza server.
// Sei pagine: «Lunga» (più alta della finestra: dà alla cornice le sue cose con `useCornice`), «Corta» (non lo chiama, e porta
// altri dati dello stesso workspace: un altro nome, 3 non lette), «Altro workspace» (un altro slug: la cornice si rifà), «Senza
// dati» (`cornice` `null`, e chiama `useCornice` lo stesso), «Percorso» (dà il percorso al layout con `Percorso.layout`) e
// «Nessuna attiva» (dà `active: null` con `useCornice`: nessuna voce della barra è attiva, anche se il layout dà «UAT Oggi»). Da una
// all'altra si passa con una visita vera di Inertia (`router.visit`) e con Indietro e Avanti del browser: la parte server è un
// client HTTP finto (parte-server-finta.ts), che risponde la pagina che l'indirizzo dice coi dati di una lettura nuova. È nella
// risposta di una visita che Inertia ridà l'oggetto di prima per i dati uguali: per questo ogni lettura porta in `cornice` il
// segno `aggiornati_il`, come lo mette la parte server di zr-core. `layout.html?pagina=corta` apre già quella. Due parametri,
// letti al caricamento e tenuti negli indirizzi: `?segno=no` toglie il segno (è la parte server della `v1.2.0`: alla visita dopo
// alla stessa pagina, dalla «Lunga» alla «Lunga», con gli stessi dati la campanella resta com'era; verso un'altra pagina Inertia
// dà comunque un oggetto nuovo, e il difetto non si vede) e `?non_lette=<n>` dà quel numero alle pagine di «UAT Marketing» (la «Lunga»
// e la «Percorso»; senza, 7). Con `?non_lette=0` i dati dicono 0 e la campanella non ha un numero; aperta, il pannello carica le
// due non lette d'esempio (rotte-finte.ts) e la campanella dice «2»; alla visita dopo, coi dati che dicono di nuovo 0, non ha più
// un numero. Per vedere una risposta letta prima di un'azione e arrivata dopo: «UAT alla Corta lenta» e «UAT alla Lunga lenta»
// fanno una visita con `lenta=6000` nell'indirizzo, che la parte server legge al clic e consegna sei secondi dopo; «UAT scarica
// prima la Corta» è il `prefetch` di Inertia, che tiene la pagina trenta secondi e la dà alla visita dopo senza un'altra
// richiesta. Le rotte della cornice sono finte (rotte-finte.ts): quelle delle notifiche dicono quando sull'orologio dei dati,
// salvo con `?segno=no`. Gli indirizzi che la cornice apre si scrivono in console. Non entra nel pacchetto.

const scelti = new URLSearchParams(window.location.search);
// v5.35.0 (#4701): con `?theme=dark` la persona è in scuro, come la scrive un modulo dalla sua scelta (`data-theme` su <html>).
if (scelti.get('theme') === 'dark') {
    document.documentElement.dataset['theme'] = 'dark';
}
/** Il segno della lettura nei dati: c'è, salvo con `?segno=no`. */
const segno = colSegno(window.location.search);
// Sprint 46 · T3 (voce #2067): con `?segno=fermo` ogni lettura ha il segno della prima, anche quelle di un'altra persona: la
// parità dei segni, che dalla `v2.11.0` dà la cornice a chi arriva, si vede in un browser.
fermaIlSegno(scelti.get('segno') === 'fermo');

// Dalla `v4.4.0` con `?lingua=es` la persona parla spagnolo: servita da `scripts/servi-demo.mjs`, la pagina ha anche `<html lang>`
// e i precarichi della riga del Blade, come in un modulo (uat-cornice, R.L).
const marketing: DatiDellaCornice = {
    lingua: scelti.get('lingua') ?? 'it',
    persona: { nome: 'UAT Ada Lovelace', email: 'uat-zr-core@example.com' },
    workspace: { nome: 'UAT Marketing', slug: 'uat-marketing' },
    prodotti: { pm: 'attivo', crm: 'disponibile', bookings: 'in_arrivo', reports: 'attivo' },
    aziende: [{ id: 'uat-1', nome: 'UAT Acme', workspace: [{ id: 'uat-ws-2', nome: 'UAT Vendite', slug: 'uat-vendite' }, { id: 'uat-ws-3', nome: 'UAT Marketing', slug: 'uat-marketing' }], nuovo_workspace: true }],
    non_lette: Number(scelti.get('non_lette') ?? 7),
    // Sprint 115 · T3 (#2909): con `?assistenza=1` lo staff è entrato con «Accedi come», con `?assistenza=lettura` di sola
    // lettura: sopra la pagina la fascia di assistenza, e la campanella mostra senza scrivere.
    ...(scelti.has('assistenza') && { assistenza: { persona: { nome: 'UAT Anna', cognome: 'Bianchi', email: 'uat-anna@example.com' }, sola_lettura: scelti.get('assistenza') === 'lettura' } }),
    // v4.32.0 (#3686): con `?ospite=1` la persona è ospite del workspace, e il menu Moduli ha i soli moduli `attivo`.
    ...(scelti.has('ospite') && { ospite: true as const }),
    // v5.147.0 (#5285): con `?amministra=1` la persona amministra il workspace (`moduli` nei dati): nel selettore c'è «Impostazioni
    // del workspace», e il CRM spento porta a Impostazioni › Moduli.
    ...(scelti.has('amministra') && { moduli: 'https://app.zeiras.com/w/uat-marketing/impostazioni/moduli' }),
    // v5.35.0 (#4701): con `?principale=6a1b9a` (e `&sfondo=101820`), i colori senza il cancelletto come in pubblica.html, il
    // workspace ha un tema, che la cornice mette sui token di <html>; con `&theme=dark` la persona è in scuro.
    ...((scelti.has('principale') || scelti.has('sfondo')) && { tema: { sfondo: scelti.has('sfondo') ? `#${scelti.get('sfondo')}` : null, principale: scelti.has('principale') ? `#${scelti.get('principale')}` : null } }),
};
// Lo stesso workspace dopo un cambio di nome, con altre non lette: la cornice resta montata e mostra i dati nuovi.
const marketingDopo: DatiDellaCornice = {
    ...marketing,
    workspace: { nome: 'UAT Marketing Europa', slug: 'uat-marketing' },
    aziende: [{ id: 'uat-1', nome: 'UAT Acme', workspace: [{ id: 'uat-ws-2', nome: 'UAT Vendite', slug: 'uat-vendite' }, { id: 'uat-ws-3', nome: 'UAT Marketing Europa', slug: 'uat-marketing' }], nuovo_workspace: true }],
    non_lette: 3,
};
// Un altro workspace (un altro slug): la cornice si rifà.
const vendite: DatiDellaCornice = { ...marketing, workspace: { nome: 'UAT Vendite', slug: 'uat-vendite' }, non_lette: 5 };

// Le voci del prodotto: quelle del layout, e quelle che dà la «Lunga», con una in più. Senza indirizzo: il clic chiama `onNavigate`.
const vociDellAgenda: GruppoDiVoci['items'] = [{ id: 'oggi', label: 'UAT Oggi', icon: 'calendar' }, { id: 'risorse', label: 'UAT Risorse', icon: 'users' }];
const vociDelLayout: GruppoDiVoci[] = [{ group: 'UAT Agenda', items: vociDellAgenda }];
const vociDellaLunga: GruppoDiVoci[] = [
    { group: 'UAT Agenda', items: [...vociDellAgenda, { id: 'solo-lunga', label: 'UAT Solo della Lunga', icon: 'star' }] },
];

/** Ciò che il «server» dà a ogni pagina: i dati della cornice, la cartella della «Percorso» e il numero della visita. */
interface Props {
    cornice: DatiDellaCornice | null;
    /** Solo la «Due dati»: i dati della sessione, e quelli del backoffice quando arrivano (sprint 34 · T4). */
    subito?: LayoutDellaCorniceProps['subito'];
    dopo?: LayoutDellaCorniceProps['dopo'];
    cartella?: string;
    visita?: number;
}

/** Quante volte la pagina si è montata dall'inizio della visita: `vai`, Indietro e Avanti ripartono da zero. */
let montaggi = 0;
let visite = 1;
window.addEventListener('popstate', () => {
    montaggi = 0;
});

// Sprint 52 · T5 (voce #2079): l'esempio del README («La cornice in due dati», l'evento prima della ricarica). Subito prima di ricaricare la pagina per
// un cambio di persona la cornice manda `zr-core:altra-persona`: la pagina ricorda solo che è successo, in questa scheda, e
// dopo la ricarica lo dice una volta. Niente della persona resta nel browser.
const chiaveDellAvviso = 'uat-cambiato-l-accesso';
window.addEventListener('zr-core:altra-persona', () => sessionStorage.setItem(chiaveDellAvviso, '1'));
const cambiatoLAccesso = sessionStorage.getItem(chiaveDellAvviso) !== null;
sessionStorage.removeItem(chiaveDellAvviso);

/**
 * I montaggi della pagina in questa visita e i suoi render, contati mentre si rende: mostrarli non la fa rendere di nuovo. Senza
 * `StrictMode`, che in sviluppo renderebbe due volte.
 */
function useContatori() {
    const conta = useRef({ montata: false, render: 0 });
    if (!conta.current.montata) {
        conta.current.montata = true;
        montaggi += 1;
    }
    conta.current.render += 1;

    return (
        <p>
            UAT montaggi: <output data-uat="montaggi">{montaggi}</output> · render: <output data-uat="render">{conta.current.render}</output>
        </p>
    );
}

/** Il numero delle `GET /cornice/notifiche` partite. Un componente suo: quando cambia, la pagina non si rende. */
function Partite() {
    const partite = useSyncExternalStore(notifichePartite.ascolta, notifichePartite.quante);

    return (
        <p>
            UAT GET /cornice/notifiche partite: <output data-uat="partite">{partite}</output>
        </p>
    );
}

function Lunga({ visita }: Props) {
    const contatori = useContatori();
    const [conteggio, setConteggio] = useState(0);
    const [senzaMargine, setSenzaMargine] = useState(false);
    const [dialogo, setDialogo] = useState(false);
    // Un clic si segna nel DOM, non nello stato: segnarlo non fa rendere la pagina, e «render» conta solo i clic su «conta».
    const ultimoClic = useRef<HTMLOutputElement>(null);
    const segna = (testo: string) => {
        if (ultimoClic.current !== null) {
            ultimoClic.current.textContent = testo;
        }
    };

    // Funzioni nuove a ogni render, che chiudono sul conteggio di quel render: il clic deve trovare l'ultima.
    useCornice({
        nav: vociDellaLunga,
        active: 'risorse',
        onNavigate: (id) => segna(`UAT voce «${id}» col conteggio ${conteggio}`),
        create: [{ label: 'UAT Board', icon: 'board', onClick: () => segna(`UAT «+» UAT Board col conteggio ${conteggio}`) }, { label: 'UAT Elenco' }, { label: 'UAT Cartella', onClick: () => setDialogo(true) }],
        actions: <Zeiras.Button variant="secondary" size="sm" onClick={() => segna(`UAT azione col conteggio ${conteggio}`)}>UAT azione</Zeiras.Button>,
        flush: senzaMargine,
    });

    return (
        <>
            <h1>UAT Lunga</h1>
            <p>UAT visita {visita}. Chiama useCornice: il «+» con «UAT Board», la voce attiva «UAT Risorse», «UAT azione» in topbar, le voci del prodotto con «UAT Solo della Lunga».</p>
            {contatori}
            <Partite />
            <p>
                <button type="button" data-uat="conta" onClick={() => setConteggio(conteggio + 1)}>UAT conta: {conteggio}</button>{' '}
                <button type="button" data-uat="margine" onClick={() => setSenzaMargine(!senzaMargine)}>
                    {senzaMargine ? 'UAT flush sì: l\'area è senza margine e non scorre' : 'UAT flush no: l\'area ha il margine'}
                </button>
            </p>
            <p>UAT ultimo clic: <output data-uat="ultimo-clic" ref={ultimoClic} /></p>
            <Collegamenti />
            <DialogoDelModulo aperto={dialogo} onChiudi={() => setDialogo(false)} />
            {scelti.get('dialogo') === '1' && <DialogoDelDesignSystem />}
            {(scelti.get('lavagna') === '1' || scelti.get('lavagna') === 'margine') && <LavagnaDelDesignSystem margine={scelti.get('lavagna') === 'margine'} />}
            {scelti.get('lavagna') === 'board' && <BoardDelDesignSystem />}
            {scelti.get('tocco') === '1' && <ComandiAlTocco />}
            {scelti.get('fermate') === '1' && <FermateDelTab />}
            {scelti.get('azioni') === '1' && <AzioniDellaTabella />}
            {Array.from({ length: 60 }, (_, riga) => <p key={riga}>UAT riga {riga + 1}</p>)}
            <Collegamenti />
        </>
    );
}

/**
 * Con `?lavagna=1` (dalla `v4.35.2`, richiesta 293), una `DealPipeline` del design system con sei fasi, per le righe TC della UAT
 * (`--tocco`): a 390 px le fasi escono di lato e la lavagna scorre. La carta 1.2 è senza importo (`amountText="—"`, dalla `v5.1.0`,
 * richiesta 259: riga TC.11). «UAT spostata» dice l'ultimo `onMove`, «UAT aperta» l'ultimo
 * `onOpen`. Con `?lavagna=margine` (dalla `v4.35.4`) la lavagna sta dentro un margine di `--space-6` per lato, come sul CRM: le
 * righe TC.6 lasciano la carta col dito nel margine.
 */
function LavagnaDelDesignSystem({ margine = false }: { margine?: boolean }) {
    const [spostata, setSpostata] = useState('');
    const [aperta, setAperta] = useState('');
    const fasi = ['UAT Nuovo', 'UAT Qualificato', 'UAT Proposta', 'UAT Negoziazione', 'UAT Vinto', 'UAT Perso'].map((title, fase) => ({
        id: `f${fase + 1}`,
        title,
        deals: fase < 2 ? [1, 2].map((carta) => ({ id: `t${fase + 1}${carta}`, title: `UAT Trattativa ${fase + 1}.${carta}`, company: 'UAT Azienda', amount: 1000, probability: 10, ...(fase === 0 && carta === 2 ? { amountText: '—' } : {}) })) : [],
    }));

    return (
        <section data-uat="lavagna" style={margine ? { paddingInline: 'var(--space-6)' } : undefined}>
            <Zeiras.DealPipeline stages={fasi} onMove={(trattativa, verso, da) => setSpostata(`${trattativa.id} ${da} ${verso}`)} onOpen={(trattativa) => setAperta(trattativa.id)} />
            <p>UAT spostata: <output data-uat="spostata">{spostata}</output> · UAT aperta: <output data-uat="aperta">{aperta}</output></p>
        </section>
    );
}

/**
 * Con `?lavagna=board` (dalla `v4.36.0`, richiesta 294), una `KanbanBoard` del design system con sei liste, per le righe TK della
 * UAT (`--tocco`): a 390 px le liste escono di lato e la board scorre. La terza lista rifiuta le schede. «UAT spostata» dice
 * l'ultimo `onMove` (scheda, da, verso, prima di quale), «UAT aperta» l'ultimo `onOpenCard`, «UAT rifiutata» l'ultimo `onRefuse`.
 */
function BoardDelDesignSystem() {
    const [liste, setListe] = useState(() =>
        ['UAT Da fare', 'UAT In corso', 'UAT Bloccata', 'UAT Verifica', 'UAT Pronta', 'UAT Fatta'].map((title, lista) => ({
            id: `l${lista + 1}`,
            title,
            cards: lista < 2 ? [1, 2].map((scheda) => ({ id: `b${lista + 1}${scheda}`, title: `UAT Scheda ${lista + 1}.${scheda}` })) : [],
            // la lista vuota che lo scrive lo dice (richiesta 616); «UAT Fatta» non lo scrive e resta muta
            ...(lista >= 2 && lista < 5 ? { empty: `UAT Nessuna scheda in ${title.slice(4).toLowerCase()}` } : {}),
        })),
    );
    const [spostata, setSpostata] = useState('');
    const [aperta, setAperta] = useState('');
    const [rifiutata, setRifiutata] = useState('');

    return (
        <section data-uat="board">
            <Zeiras.KanbanBoard
                title="UAT Board"
                crumbs={false}
                lists={liste}
                canEnter={(_scheda, verso) => (verso.id === 'l3' ? 'UAT serve l\'approvazione' : true)}
                onRefuse={(scheda, verso, perche) => setRifiutata(`${scheda.id} ${verso.id} ${perche}`)}
                onOpenCard={(scheda) => setAperta(scheda.id)}
                onMove={(scheda, verso, da, prima) => {
                    setSpostata(`${scheda.id} ${da} ${verso} ${prima ?? '-'}`);
                    setListe((ora) => {
                        const senza = ora.map((lista) => ({ ...lista, cards: lista.cards.filter((questa) => questa.id !== scheda.id) }));
                        const mossa = ora.flatMap((lista) => lista.cards).find((questa) => questa.id === scheda.id);

                        return mossa ? senza.map((lista) => {
                            if (lista.id !== verso) {
                                return lista;
                            }
                            const dove = prima ? lista.cards.findIndex((questa) => questa.id === prima) : -1;

                            return { ...lista, cards: dove < 0 ? [...lista.cards, mossa] : [...lista.cards.slice(0, dove), mossa, ...lista.cards.slice(dove)] };
                        }) : ora;
                    });
                }}
            />
            <p>UAT spostata: <output data-uat="spostata">{spostata}</output> · UAT aperta: <output data-uat="aperta">{aperta}</output> · UAT rifiutata: <output data-uat="rifiutata">{rifiutata}</output></p>
        </section>
    );
}

/**
 * Con `?tocco=1` (dalla `v5.31.0`, voce 4385), i comandi del design system che al tocco si prendono su 44 px o stanno a 12 px fra
 * loro, per le righe AT della UAT (`--al-tocco`): una `DataTable` con le caselle e l'ordinamento (richieste 272 e 304), uno `Switch`
 * (242), una `SectionCard` e una `ActivityTimeline` con le azioni che vanno a capo (273), e un `DetailPanel` in pagina col contesto
 * lungo e due azioni accanto alla ✕ (302 e 305). «UAT scelte» dice l'ultimo `onSelect`, «UAT aperta» l'ultima riga aperta (`onRowClick`, voce #5091).
 */
function ComandiAlTocco() {
    const [scelte, setScelte] = useState('');
    const [aperta, setAperta] = useState('');
    const righe = ['Anna', 'Bruno', 'Carla', 'Dario'].map((nome, riga) => ({ id: riga + 1, nome: `UAT ${nome}`, stato: riga % 2 ? 'UAT attivo' : 'UAT in pausa' }));
    const azioni = ['Esporta', 'Duplica', 'Archivia', 'Condividi', 'Rinomina', 'Sposta'].map((nome) => <Zeiras.Button key={nome} size="sm" variant="secondary">{`UAT ${nome}`}</Zeiras.Button>);

    return (
        <section data-uat="al-tocco">
            <Zeiras.DataTable
                columns={[{ key: 'nome', label: 'UAT Nome', sortable: true }, { key: 'stato', label: 'UAT Stato', sortable: true }]}
                rows={righe}
                selectable
                rowName={(riga) => riga.nome}
                onSelect={(ids) => setScelte(ids.join(' '))}
                onRowClick={(riga) => setAperta(riga.nome)}
            />
            <p>UAT scelte: <output data-uat="scelte">{scelte}</output></p>
            <p>UAT aperta: <output data-uat="aperta">{aperta}</output></p>
            <Zeiras.Switch label="UAT avvisi" data-uat="interruttore" />
            <Zeiras.SectionCard title="UAT Azioni" actions={<>{azioni}</>}><p>UAT corpo</p></Zeiras.SectionCard>
            <Zeiras.ActivityTimeline items={[{ id: 1, type: 'note', title: 'UAT Nota', time: 'UAT oggi', actions: ['Modifica', 'Duplica', 'Archivia', 'Condividi', 'Elimina'].map((label) => ({ label: `UAT ${label}` })) }]} />
            <Zeiras.DetailPanel
                inline
                label="UAT pannello"
                head="UAT Marketing › UAT Campagne d'autunno › UAT Lancio del corso di primavera per i clienti di lunga data"
                actions={<><Zeiras.Button size="sm" variant="ghost" icon="edit" aria-label="UAT modifica" /><Zeiras.Button size="sm" variant="ghost" icon="more" aria-label="UAT altre azioni" /></>}
                onClose={() => undefined}
            >
                <p>UAT dettaglio</p>
            </Zeiras.DetailPanel>
        </section>
    );
}

/**
 * Con `?azioni=1` (dalla `v5.84.0`, voce 4994, lotto 0587), per le righe TA della UAT (`--azioni`): una `DataTable` con otto colonne
 * da 160 px e la colonna delle azioni di riga (l'ultima, senza titolo visibile) in un riquadro da 600 px, più larga del riquadro, e
 * la stessa con due colonne, che ci sta (richiesta 455).
 */
function AzioniDellaTabella() {
    type Riga = { id: number; nome: string };
    const righe: Riga[] = ['Anna', 'Bruno', 'Carla'].map((nome, riga) => ({ id: riga + 1, nome: `UAT ${nome}` }));
    const azione = (riga: Riga) => <Zeiras.Button size="sm" variant="ghost" icon="more" aria-label={`UAT azioni di ${riga.nome}`} />;
    const altre = Array.from({ length: 7 }, (_, colonna) => ({ key: `c${colonna}`, label: `UAT Colonna ${colonna + 1}`, minWidth: '160px', render: () => `UAT valore ${colonna + 1}` }));
    const ultima = { key: 'azioni', label: '', srLabel: 'UAT Azioni', render: azione };

    return (
        <section data-uat="azioni">
            <div data-uat="azioni-larga" style={{ width: '600px' }}>
                <Zeiras.DataTable columns={[{ key: 'nome', label: 'UAT Nome', minWidth: '160px' }, ...altre, ultima]} rows={righe} />
            </div>
            <div data-uat="azioni-stretta" style={{ width: '600px' }}>
                <Zeiras.DataTable columns={[{ key: 'nome', label: 'UAT Nome' }, ultima]} rows={righe} />
            </div>
        </section>
    );
}

/**
 * Con `?fermate=1` (dalla `v5.40.0`, voci 4722 e 4723, lotto 0551), per le righe FD della UAT (`--fermate`): una `DataTable` con
 * `onRowClick` e il link nella prima cella (una fermata del Tab per riga, sul link, richiesta 406), una senza link (la riga è la
 * fermata, Invio la apre), e un `Dialog` `destructive` con «UAT Elimina» `danger` e «UAT Annulla» (il fuoco su Annulla, richiesta
 * 407). «UAT aperta» dice l'ultima riga aperta o l'ultimo link seguito. Dalla voce 5680 (richiesta 626, lotto 0664) anche una con
 * `mobile="list"` e il link nella seconda cella: una fermata per riga, sul link, anche lì. Dalla voce 5681 (richiesta 627) una con
 * `mobile="list"` e due colonne ordinabili, per le righe OL: «Ordina per» sopra l'elenco a 390 px, non a 1280.
 */
function FermateDelTab() {
    const [aperta, setAperta] = useState('');
    const [conferma, setConferma] = useState(false);
    type Riga = { id: number; nome: string };
    const righe: Riga[] = ['Anna', 'Bruno', 'Carla'].map((nome, riga) => ({ id: riga + 1, nome: `UAT ${nome}` }));
    const link = (riga: Riga) => (
        <a href={`#uat-riga-${riga.id}`} onClick={(evento) => { evento.preventDefault(); setAperta(`link ${riga.nome}`); }}>{riga.nome}</a>
    );

    return (
        <section data-uat="fermate">
            <div data-uat="con-link">
                <Zeiras.DataTable columns={[{ key: 'nome', label: 'UAT Nome', render: link }, { key: 'id', label: 'UAT Numero' }]} rows={righe} onRowClick={(riga: Riga) => setAperta(`riga ${riga.nome}`)} />
            </div>
            <div data-uat="link-dopo">
                <Zeiras.DataTable mobile="list" columns={[{ key: 'id', label: 'UAT Numero' }, { key: 'nome', label: 'UAT Cliente', render: link }]} rows={righe} onRowClick={(riga: Riga) => setAperta(`riga ${riga.nome}`)} />
            </div>
            <div data-uat="ordina-elenco">
                <Zeiras.DataTable mobile="list" columns={[{ key: 'nome', label: 'UAT Nome', sortable: true }, { key: 'id', label: 'UAT Numero', sortable: true }]} rows={righe} />
            </div>
            <div data-uat="senza-link">
                <Zeiras.DataTable columns={[{ key: 'nome', label: 'UAT Nome' }, { key: 'id', label: 'UAT Numero' }]} rows={righe} onRowClick={(riga: Riga) => setAperta(`riga ${riga.nome}`)} />
            </div>
            <p>UAT aperta: <output data-uat="aperta">{aperta}</output></p>
            <button type="button" data-uat="apre-distruttivo" onClick={() => setConferma(true)}>UAT elimina il progetto</button>
            <Zeiras.Dialog
                open={conferma}
                destructive
                title="UAT Eliminare il progetto?"
                description="UAT Il progetto e le sue schede spariscono."
                onClose={() => setConferma(false)}
                footer={<><Zeiras.Button variant="danger" onClick={() => setConferma(false)}>UAT Elimina</Zeiras.Button><Zeiras.Button variant="secondary" onClick={() => setConferma(false)}>UAT Annulla</Zeiras.Button></>}
            />
        </section>
    );
}

/**
 * Con `?dialogo=1`, un `Dialog` del design system che si apre col clic, per le righe G.1 e G.2 della UAT: dal lotto 0522 (richiesta
 * 4) il fuoco lo prende e lo rende il `Dialog`. Prima della «×» nessuna fermata; nel corpo un campo nascosto e un pulsante spento,
 * che il fuoco non prende. «Salva» lo chiude e apre un «Attendi» senza elementi, che si chiude dopo due secondi.
 */
function DialogoDelDesignSystem() {
    const [aperto, setAperto] = useState<'no' | 'dialogo' | 'attendi'>('no');
    useEffect(() => {
        const tempo = aperto === 'attendi' ? setTimeout(() => setAperto('no'), 2000) : undefined;

        return () => clearTimeout(tempo);
    }, [aperto]);

    return (
        <>
            <button type="button" data-uat="apre-ds" onClick={() => setAperto('dialogo')}>UAT apre il Dialog</button>
            <Zeiras.Dialog open={aperto === 'dialogo'} title="UAT" description="UAT descrizione" onClose={() => setAperto('no')} footer={<button type="button" data-uat="salva-ds" onClick={() => setAperto('attendi')}>Salva</button>}>
                <input type="hidden" name="uat" />
                <button type="button" disabled>Spento</button>
            </Zeiras.Dialog>
            <Zeiras.Dialog open={aperto === 'attendi'} title="UAT Attendi"><p>Attendi</p></Zeiras.Dialog>
        </>
    );
}

/**
 * Un dialogo come quelli dei moduli che il «+» apre (il «Nuova board» di zr-board): il `<dialog>` del browser, aperto con
 * `showModal` dopo il clic, col fuoco al campo. Alla chiusura il browser rende il fuoco a chi lo aveva quando si è aperto: la voce
 * del «+», che però è uscita col menu; il rimedio della cornice gli lascia il «+».
 */
function DialogoDelModulo({ aperto, onChiudi }: { aperto: boolean; onChiudi: () => void }) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialogo = ref.current;
        if (aperto && dialogo && !dialogo.open) {
            dialogo.showModal();
            dialogo.querySelector('input')?.focus();
        } else if (!aperto && dialogo?.open) {
            dialogo.close();
        }
    }, [aperto]);

    return (
        <dialog ref={ref} aria-label="UAT Cartella" data-uat="dialogo" onCancel={(evento) => { evento.preventDefault(); onChiudi(); }}>
            <label>UAT nome <input /></label>
        </dialog>
    );
}

function Corta({ visita }: Props) {
    const contatori = useContatori();

    return (
        <>
            <h1>UAT Corta</h1>
            <p>UAT visita {visita}. Non chiama useCornice: il «+» non c'è, la voce attiva è quella del layout («UAT Oggi»). Lo stesso workspace con un altro nome, «UAT Marketing Europa», e 3 non lette: la cornice resta montata.</p>
            {contatori}
            <Partite />
            <Collegamenti />
        </>
    );
}

function AltroWorkspace({ visita }: Props) {
    const contatori = useContatori();

    return (
        <>
            <h1>UAT Altro workspace</h1>
            <p>UAT visita {visita}. Un altro workspace, «UAT Vendite», con 5 non lette: la cornice si rifà, con la ricerca vuota e i pannelli chiusi. Non chiama useCornice.</p>
            {contatori}
            <Partite />
            <Collegamenti />
        </>
    );
}

function SenzaDati({ visita }: Props) {
    const contatori = useContatori();
    // Senza i dati la cornice non c'è: `useCornice` non fa niente, e non lancia.
    useCornice({ active: 'risorse', create: [{ label: 'UAT Board', icon: 'board' }] });

    return (
        <>
            <h1>UAT Senza dati</h1>
            <p>UAT visita {visita}. I dati della cornice sono null: la pagina ha sopra la barra minima (il logo, le voci del layout ed «Esci»), senza barra laterale né topbar. Chiama useCornice lo stesso.</p>
            {contatori}
            <Collegamenti />
        </>
    );
}

function Percorso({ visita }: Props) {
    const contatori = useContatori();
    useCornice({ create: [{ label: 'UAT Board', icon: 'board' }] });

    return (
        <>
            <h1>UAT Percorso</h1>
            <p>UAT visita {visita}. Dà il percorso al layout con Percorso.layout, e il «+» con useCornice: si monta una volta sola.</p>
            {contatori}
            <Collegamenti />
        </>
    );
}

// v5.38.0 (voce #4716): la pagina d'errore con la cornice, `PaginaDErrore` come il modulo la mette nel `resolve` sotto il nome
// `ZrErrore`, con le props che le prepara `PagineDErrore::conLaCornice`: lo stato di `?stato=` (senza, 404), i testi nella lingua
// della persona e l'indirizzo del pulsante (per 404 e 403 la home del modulo di `?modulo=`, senza zr-home, #5632; se no la stessa pagina). Righe ER di uat-cornice.
const testiDegliErrori: Record<string, Record<string, string>> = { it: erroriIt, en: erroriEn, es: erroriEs };

function Errore() {
    const stato = Number(scelti.get('stato') ?? '404');
    const testi: Record<string, string> = testiDegliErrori[(scelti.get('lingua') ?? 'it').split('-')[0] ?? 'it'] ?? erroriIt;
    const versoLaDashboard = stato === 403 || stato === 404;
    const modulo = registroDeiProdotti.prodotti.find((voce) => !voce.presto && voce.id === scelti.get('modulo')) ?? { id: 'home', indirizzo: 'https://app.zeiras.com' };

    return (
        <PaginaDErrore
            stato={stato}
            testi={{ titolo: testi[`${stato}.title`] ?? '', testo: testi[`${stato}.text`] ?? '', azione: testi[versoLaDashboard ? `backTo.${modulo.id}` : 'retry'] ?? '' }}
            indirizzo={versoLaDashboard ? `${modulo.indirizzo}/w/uat-marketing` : window.location.href}
        />
    );
}

// Il percorso viene dai dati del «server»: Inertia lo dà al layout mentre lo rende, prima che la pagina si monti. La prima voce
// ha un indirizzo di questa origine: un clic semplice passa da `naviga`, con un modificatore resta del browser (#2722).
Percorso.layout = (props: Props) => ({ crumbs: [{ label: props.cornice?.workspace.nome ?? '', href: indirizzoDi('lunga') }, { label: props.cartella ?? '' }] });

function NessunaAttiva({ visita }: Props) {
    const contatori = useContatori();
    // `null` è un valore: vince sulla voce che dà il layout («UAT Oggi»), finché la pagina è montata.
    useCornice({ active: null });

    return (
        <>
            <h1>UAT Nessuna attiva</h1>
            <p>UAT visita {visita}. Chiama useCornice con active: null: nessuna voce della barra è attiva, anche se il layout dà «UAT Oggi». Su un'altra pagina torna attiva «UAT Oggi».</p>
            {contatori}
            <Collegamenti />
        </>
    );
}

// Sprint 34 · T4 (voce #1932): la cornice in due dati. Il «server» dà subito i dati della sessione (`subito`) e non quelli del
// backoffice (`dopo`): la pagina li chiede lei con un ricaricamento parziale di Inertia, come fa Inertia per una prop
// rimandata, e arrivano dopo l'attesa della visita (`?lenta=`, in millisecondi). Con `?dopo=mai` non li chiede: la cornice
// resta in attesa. Con `?dopo=non_letti` il backoffice non ha risposto, con `?dopo=accettazione` ha risposto col 403 di chi
// non ha accettato i documenti legali. Il campo serve a vedere che ciò che si scrive resta quando `dopo` arriva.
const comeArrivaDopo = new URLSearchParams(window.location.search).get('dopo');
let chiestoDopo = false;

/** La richiesta dei soli dati del backoffice: un ricaricamento parziale di Inertia, a cui il «server» risponde con la sessione di adesso. */
function chiediDopo() {
    chiestoDopo = true;
    router.reload({ only: ['dopo'] });
}

let conLaLinguaDiPrima = false;

/**
 * Sprint 46 · T3 (voce #2067): la rilettura del solo `subito` come arriva mentre `dopo` è in lettura dopo un cambio di lingua: la
 * sessione di adesso, la lingua confermata prima dell'ultima e il suo segno. La cornice resta nella lingua del `dopo` che ha.
 */
function rileggiSubitoConLaLinguaDiPrima() {
    conLaLinguaDiPrima = true;
    router.reload({ only: ['subito'] });
}

function DueDati({ visita, dopo }: Props) {
    const contatori = useContatori();
    useEffect(() => {
        if (dopo === undefined && comeArrivaDopo !== 'mai') {
            chiediDopo();
        }
    }, [dopo]);

    return (
        <>
            <h1>UAT Due dati</h1>
            <p>
                UAT visita {visita}. Il layout riceve subito e dopo al posto di cornice. I dati del backoffice:{' '}
                <output data-uat="dopo">{dopo === undefined || dopo === null ? 'in attesa' : dopo.non_letti ? 'non letti' : dopo.accettazione_richiesta ? 'da accettare' : 'arrivati'}</output>.
            </p>
            <p>
                <label>
                    UAT campo di prova <input data-uat="campo" type="text" />
                </label>
            </p>
            {/* Sprint 37 · T1: la rilettura del solo `dopo` da una scheda rimasta ferma. La risposta è di chi è nella sessione adesso. */}
            {scelti.has('sessione') && (
                <p>
                    <button type="button" data-uat="rileggi-dopo" onClick={chiediDopo}>UAT rileggi dopo</button>{' · '}
                    {/* Sprint 38 · T1 (voce 2027): la rilettura del solo `subito`, quella che un frontend non deve fare. Il `dopo` resta quello che la pagina aveva. */}
                    <button type="button" data-uat="rileggi-subito" onClick={() => router.reload({ only: ['subito'] })}>UAT rileggi subito</button>{' · '}
                    <button type="button" data-uat="rileggi-subito-lingua-di-prima" onClick={rileggiSubitoConLaLinguaDiPrima}>UAT rileggi subito con la lingua di prima</button>
                </p>
            )}
            {contatori}
            <Collegamenti />
        </>
    );
}

/**
 * Ciò che il «server» legge dal backoffice per la «Due dati», secondo `?dopo=`: col segno, col workspace e con chi ha letto
 * — lingua, persona e in fondo `sessione_il`, il segno di quella lettura —, come `Cornice::dopo()`, che dalla `v2.7.0` dice di
 * chi è anche `non_letti`.
 */
function dopoLetto({ lingua, persona }: Pick<DatiDellaCornice, 'lingua' | 'persona'>): NonNullable<Props['dopo']> {
    const { workspace, prodotti, aziende, non_lette } = marketing;
    const aggiornati_il = istanteDellaLettura();

    return comeArrivaDopo === 'non_letti'
        ? { lingua, persona, workspace, non_letti: true, aggiornati_il, sessione_il: aggiornati_il }
        : comeArrivaDopo === 'accettazione'
          ? { lingua, persona, workspace, prodotti: [], aziende: [], non_lette: 0, aggiornati_il, accettazione_richiesta: true, sessione_il: aggiornati_il }
          : { lingua, persona, workspace, prodotti, aziende, non_lette, aggiornati_il, sessione_il: aggiornati_il };
}

// Sprint 35 · T2 (voce #1945): con `?persona=altra` i dati della sessione della «Due dati» sono di un'altra persona, in
// inglese, nello stesso workspace. Dalla «Lunga» alla «Due dati» con `?dopo=mai` la cornice resta in attesa coi dati che aveva
// di quel workspace, e il menu del profilo e la lingua sono quelli della richiesta nuova. Il collegamento alla «Due dati» c'è solo
// con quel parametro: senza, la pagina è quella di prima, schermate comprese.
const altraPersona = scelti.get('persona') === 'altra';
const diUnAltra = { lingua: 'en', persona: { nome: 'UAT Grace Hopper', email: 'uat-zr-core-2@example.com' } };

// Sprint 36 · T1 (voci #1967, #1968): la «sessione» della parte server finta. È del browser, non della scheda
// (`localStorage`): un'altra scheda, o i due pulsanti che ci sono solo con `?sessione`, fanno entrare un'altra persona nello
// stesso workspace, e la visita dopo porta i suoi dati: nome e lingua, un'altra azienda, altri moduli, due non lette. Una
// pagina ripresa con Indietro porta invece i dati di allora, come li tiene Inertia. Senza quella chiave la pagina è quella di
// prima, schermate comprese.
//
// Sprint 37 · T1 (voci #1993, #1998, #1999): un terzo pulsante fa entrare l'altra persona su un altro workspace, «UAT
// Ricerca», qualunque pagina apra: è il workspace della sua sessione, e lo dicono anche i dati riletti dal backoffice. Con
// `?sessione` le rotte finte sanno chi è entrato: l'elenco delle notifiche e i risultati della ricerca sono i suoi, col nome nel
// testo («UAT scheda di Ada», «UAT Lancio di Grace»), anche in una scheda rimasta ferma su una pagina dell'altra persona.
//
// Sprint 40 · T5 (voce 2002): un quarto pulsante lascia la persona che c'è e le cambia la lingua, in spagnolo: dopo «UAT
// rileggi subito» e «UAT rileggi dopo», o dopo una visita, i testi della cornice sono nella lingua nuova, nome ed email gli
// stessi (col solo `subito` riletto resta la lingua del `dopo` di prima). È uno stato, non un interruttore: la chiave è una,
// e dopo «UAT entra un'altra persona» rimette la prima persona, in spagnolo. Gli stati della «sessione» stanno
// nella parte server finta (`sessioneFinta`), dove un caso li legge tutti: qui, solo i dati di chi può entrare.
// Sprint 38 · T1 (voce 2026): con `?accettazione=dopo&per_altra` è l'altra persona a non aver accettato i documenti legali. I
// dati che il backoffice dà per lei sono quelli ridotti, e le rotte finte rispondono 403 solo a lei: la prima resta com'era.
const delBackofficeDiUnAltra: Entrata['backoffice'] = scelti.get('accettazione') === 'dopo' && scelti.has('per_altra')
    ? { prodotti: [], aziende: [], non_lette: 0, accettazione_richiesta: true }
    : {
          prodotti: { pm: 'disponibile', crm: 'attivo' },
          aziende: (marketing.aziende ?? []).map((azienda) => ({ ...azienda, id: 'uat-9', nome: 'UAT Hopper' })),
          non_lette: 2,
      };

const ricerca = { nome: 'UAT Ricerca', slug: 'uat-ricerca' };
/**
 * Chi è entrato adesso, secondo ciò che i pulsanti scrivono nel `localStorage`: nessuno, finché un pulsante non lo dice; l'altra
 * persona, nello stesso workspace o su un altro; o la persona che c'è, in spagnolo.
 */
const entrata = sessioneFinta({ sessione: diUnAltra, backoffice: delBackofficeDiUnAltra }, ricerca, 'es');

const pagine = { lunga: Lunga, corta: Corta, 'altro-workspace': AltroWorkspace, 'senza-dati': SenzaDati, percorso: Percorso, 'nessuna-attiva': NessunaAttiva, 'due-dati': DueDati, errore: Errore };
type Nome = keyof typeof pagine;

const propsDi: Record<Nome, Props> = {
    lunga: { cornice: marketing },
    corta: { cornice: marketingDopo },
    'altro-workspace': { cornice: vendite },
    'senza-dati': { cornice: null },
    percorso: { cornice: marketing, cartella: 'UAT Q4' },
    'nessuna-attiva': { cornice: marketing },
    errore: { cornice: marketing },
    'due-dati': { cornice: null, subito: altraPersona ? { ...diUnAltra, workspace: marketing.workspace } : { lingua: marketing.lingua, persona: marketing.persona, workspace: marketing.workspace } },
};

/** Quanto aspetta la risposta di una visita lenta, in millisecondi: il tempo di fare altro sulla pagina prima che arrivi. */
const attesaLenta = 6000;

/**
 * L'indirizzo di una pagina, coi due parametri del caricamento: un ricaricamento, o Indietro, ritrova la stessa parte server.
 * Con `lenta`, la risposta della visita a quell'indirizzo aspetta quei millisecondi.
 */
function indirizzoDi(nome: Nome, lenta?: number): string {
    const parametri = new URLSearchParams({ pagina: nome });
    for (const parametro of ['segno', 'non_lette', 'dopo', 'persona', 'sessione', 'assistenza', 'ospite']) {
        const valore = scelti.get(parametro);
        if (valore !== null) {
            parametri.set(parametro, valore);
        }
    }
    if (lenta !== undefined) {
        parametri.set('lenta', String(lenta));
    }

    return `${window.location.pathname}?${parametri}`;
}

/** La pagina che un indirizzo dice (`?pagina=`): senza, o con un nome che non c'è, la «Lunga». */
function paginaDi(parametri: string): Nome {
    const nome = new URLSearchParams(parametri).get('pagina');

    return nome !== null && Object.hasOwn(pagine, nome) ? (nome as Nome) : 'lunga';
}

const paginaDellIndirizzo = () => paginaDi(window.location.search);

/** Ciò che il «server» legge per una pagina, quando la visita gli arriva: i dati di una lettura nuova (col segno, salvo `?segno=no`). */
function leggi(nome: Nome): Props {
    // La richiesta che la «Due dati» fa dopo il primo disegno porta anche ciò che il «server» ha letto dal backoffice.
    const delBackoffice = nome === 'due-dati' && chiestoDopo ? { dopo: dopoLetto(altraPersona ? diUnAltra : marketing) } : {};
    chiestoDopo = false;

    // Come `Cornice::subito()`: i dati della sessione portano l'istante in cui sono stati letti (salvo `?segno=no`).
    const letta = lettura(propsDi[nome], segno);
    const dellaSessione = letta.subito && segno ? { subito: { ...letta.subito, sessione_il: istanteDellaLettura() } } : {};

    return conLaSessione({ ...letta, ...dellaSessione, ...delBackoffice }, entrata());
}

/**
 * Ciò che il «server» legge, col segno della lingua (dalla `v2.11.0`, come `Cornice::subito()` e `Cornice::dopo()`), salvo con
 * `?segno=no`: in `dopo` l'istante della sua lettura, in `subito` quello ricordato. Sprint 46 · T3 (voce #2067).
 */
function leggiConLaLingua(nome: Nome): Props {
    const letta = leggi(nome);
    const diPrima = conLaLinguaDiPrima;
    conLaLinguaDiPrima = false;

    return segno ? conIlSegnoDellaLingua(letta, diPrima) : letta;
}

/**
 * Una visita vera di Inertia, alla parte server finta. Verso l'indirizzo in cui si è già, Inertia sostituisce la voce della
 * cronologia. Con `lenta` la risposta aspetta quei millisecondi, e porta i dati letti al clic.
 */
function vai(nome: Nome, preserveScroll = false, lenta?: number) {
    router.visit(indirizzoDi(nome, lenta), { preserveScroll });
}

function Collegamenti() {
    const apri = (nome: Nome, preserveScroll = false, lenta?: number) => (evento: MouseEvent) => {
        evento.preventDefault();
        vai(nome, preserveScroll, lenta);
    };

    return (
        <>
            <p>
                <a href={indirizzoDi('lunga')} data-uat="vai-lunga" onClick={apri('lunga')}>UAT alla Lunga</a>{' · '}
                <a href={indirizzoDi('corta')} data-uat="vai-corta" onClick={apri('corta')}>UAT alla Corta</a>{' · '}
                <a href={indirizzoDi('altro-workspace')} data-uat="vai-altro-workspace" onClick={apri('altro-workspace')}>UAT alla Altro workspace</a>{' · '}
                <a href={indirizzoDi('senza-dati')} data-uat="vai-senza-dati" onClick={apri('senza-dati')}>UAT alla Senza dati</a>{' · '}
                <a href={indirizzoDi('percorso')} data-uat="vai-percorso" onClick={apri('percorso')}>UAT alla Percorso</a>{' · '}
                <a href={indirizzoDi('nessuna-attiva')} data-uat="vai-nessuna-attiva" onClick={apri('nessuna-attiva')}>UAT alla Nessuna attiva</a>{' · '}
                {(altraPersona || scelti.has('sessione')) && <><a href={indirizzoDi('due-dati')} data-uat="vai-due-dati" onClick={apri('due-dati')}>UAT alla Due dati</a>{' · '}</>}
                <a href={indirizzoDi('lunga')} data-uat="vai-lunga-preserve-scroll" onClick={apri('lunga', true)}>UAT alla Lunga con preserveScroll</a>
            </p>
            {/* Una risposta letta adesso e arrivata dopo: la visita lenta, e la pagina che Inertia scarica prima e tiene trenta secondi. */}
            <p>
                <a href={indirizzoDi('corta', attesaLenta)} data-uat="vai-corta-lenta" onClick={apri('corta', false, attesaLenta)}>UAT alla Corta lenta</a>{' · '}
                <a href={indirizzoDi('lunga', attesaLenta)} data-uat="vai-lunga-lenta" onClick={apri('lunga', false, attesaLenta)}>UAT alla Lunga lenta</a>{' · '}
                <button type="button" data-uat="prefetch-corta" onClick={() => router.prefetch(indirizzoDi('corta'), {}, { cacheFor: 30_000 })}>UAT scarica prima la Corta</button>
            </p>
            {cambiatoLAccesso && <p role="status" data-uat="avviso-altra-persona">UAT nel browser è cambiato l'accesso: la pagina si è ricaricata, e ciò che non era salvato è andato perso.</p>}
            {/* Sprint 36 · T1: chi è entrato, per la parte server finta. Vale dalla visita dopo, in ogni scheda di questo browser. */}
            {scelti.has('sessione') && (
                <p>
                    <button type="button" data-uat="entra-altra" onClick={() => localStorage.setItem(chiaveDellaSessione, 'altra')}>UAT entra un'altra persona</button>{' · '}
                    <button type="button" data-uat="entra-altrove" onClick={() => localStorage.setItem(chiaveDellaSessione, 'altrove')}>UAT entra un'altra persona su un altro workspace</button>{' · '}
                    <button type="button" data-uat="entra-lingua" onClick={() => localStorage.setItem(chiaveDellaSessione, 'lingua')}>UAT la stessa persona cambia lingua</button>{' · '}
                    <button type="button" data-uat="entra-prima" onClick={() => localStorage.removeItem(chiaveDellaSessione)}>UAT torna la prima persona</button>
                </p>
            )}
        </>
    );
}

// Sprint 19 · T2 (voce #1652): un frontend con `exactOptionalPropertyTypes` può scrivere `undefined` in ogni prop facoltativa
// del layout. Qui sono scritte tutte, e il layout della pagina le dà a `LayoutDellaCornice` prima delle sue: se una non lo
// accetta `tsc` si ferma col file stretto, e se ne nasce una che qui manca si ferma anche con quello di base.
type OgniFacoltativa<T> = Record<{ [K in keyof T]-?: {} extends Pick<T, K> ? K : never }[keyof T], undefined>;
const propsScritteUndefined = {
    cornice: undefined, subito: undefined, dopo: undefined, product: undefined, nav: undefined, active: undefined, onNavigate: undefined, crumbs: undefined, onCrumb: undefined,
    create: undefined, createLabel: undefined, actions: undefined, flush: undefined, naviga: undefined, piano: undefined, spazio: undefined, settings: undefined, vetrina: undefined, chiedi: undefined, statusBar: undefined, children: undefined,
} satisfies OgniFacoltativa<LayoutDellaCorniceProps> satisfies Partial<LayoutDellaCorniceProps>;

/**
 * Il layout della pagina di prova, come quello di un frontend: un componente a livello di modulo, dato a `createInertiaApp`.
 * Di ciò che Inertia gli passa (le props della pagina, e quelle di `Percorso.layout`) prende per nome i dati e il percorso.
 */
function Layout({ cornice, subito, dopo, crumbs, children }: Pick<LayoutDellaCorniceProps, 'cornice' | 'subito' | 'dopo' | 'crumbs' | 'children'>) {
    // Voce #5205: con `?chiedi=1` la pagina dà `chiedi`, e con `?assistente=attivo` lo Zed di Project è attivo e il campo c'è.
    // All'Invio la risposta finta: «Fatto» col testo, o le scelte se la domanda finisce con «?»; «Annulla», una scelta e
    // «Chiudi» la tolgono, e la console dice chi ha chiamato cosa.
    const [risposta, setRisposta] = useState<Chiedi['risposta']>(null);
    const chiedi: Chiedi | undefined =
        scelti.get('chiedi') === '1'
            ? {
                  onAsk: (testo) => {
                      console.info('UAT chiedi', testo);
                      setRisposta(testo.endsWith('?') ? { kind: 'choices', text: `UAT: ${testo}`, choices: ['UAT oggi', 'UAT domani'] } : { kind: 'done', short: testo, text: 'UAT: fatto nella pagina di prova.' });
                  },
                  contesto: 'Project › Oggi',
                  suggerimenti: ['UAT sposta le scadenze di oggi', 'UAT chi è in ritardo?'],
                  risposta,
                  onAnnulla: () => (console.info('UAT annulla'), setRisposta(null)),
                  onScelta: (scelta) => (console.info('UAT scelta', scelta), setRisposta(null)),
                  onChiudi: () => (console.info('UAT chiudi'), setRisposta(null)),
              }
            : undefined;

    return (
        <LayoutDellaCornice
            {...propsScritteUndefined}
            cornice={cornice}
            subito={subito}
            dopo={dopo}
            product="pm"
            nav={vociDelLayout}
            active="oggi"
            crumbs={crumbs}
            // Sprint 118 (#3417): con `?spazio=1` la persona è anche cliente, e il selettore ha in cima «Il mio spazio».
            spazio={scelti.has('spazio') ? { href: '/spazio' } : undefined}
            chiedi={chiedi}
            onLogout={() => console.info('UAT esci')}
            naviga={(indirizzo) => {
                console.info('UAT naviga', indirizzo);
                // Una pagina di prova (la prima voce del percorso) si apre con una visita di Inertia; il resto lo dice solo la console.
                const pagina = new URL(indirizzo, window.location.href).searchParams.get('pagina');
                if (pagina !== null && pagina in pagine) {
                    vai(pagina as Nome);
                }
            }}
        >
            {children}
        </LayoutDellaCornice>
    );
}

/** Workspace e persona che la parte server darebbe adesso alla pagina che l'indirizzo dice: la «sessione» delle rotte finte. */
function sessioneDelleRotte() {
    const { cornice, subito } = conLaSessione(propsDi[paginaDellIndirizzo()], entrata());

    return cornice ?? subito;
}

// La «sessione» è nel workspace della pagina che l'indirizzo dice: cambia con la visita, anche con Indietro; se è entrata
// un'altra persona su un altro workspace, è nel suo. Le due rotte delle notifiche dicono quando sull'orologio dei dati, come la
// parte server; con `?segno=no` non hanno un orologio. Con `?sessione` le rotte sanno anche chi è entrato adesso.
rotteFinte(() => sessioneDelleRotte()?.workspace.slug, segno ? istanteDellaLettura : undefined, scelti.has('sessione') ? () => sessioneDelleRotte()?.persona : undefined);

// La parte server, finta: ogni visita di Inertia arriva qui. I dati si leggono subito, quando la visita arriva, come fa una
// parte server vera: il segno è di quell'istante, e una risposta che parte dopo porta i dati di allora. La risposta è la pagina
// che l'indirizzo della richiesta dice, ed è pronta dopo un attimo, o dopo i millisecondi di `lenta`. I montaggi ripartono da
// zero, e le visite si contano, quando la risposta è pronta, non al clic e non alla lettura: fino ad allora la pagina di prima
// è ancora montata, e una visita annullata nel frattempo non conta. Di qui passa anche lo scaricamento in anticipo: quando la
// sua risposta è pronta i montaggi ripartono da zero e la visita si conta con la pagina di prima ancora montata, e la visita
// che poi prende la pagina tenuta non passa di qui. Fra lo scaricamento e la visita i montaggi mostrati non dicono niente.
http.setClient(clientFinto((indirizzo) => {
    const nome = paginaDi(indirizzo.search);
    const letta = leggiConLaLingua(nome);

    return () => {
        montaggi = 0;
        visite += 1;

        return { component: nome, props: { errors: {}, ...letta, visita: visite } };
    };
}));

const iniziale = paginaDellIndirizzo();

// `page` dà la prima pagina senza leggerla dal DOM. Senza la barra di avanzamento di Inertia: di suo metterebbe un `<style>` nella
// pagina, che la CSP ferma. Dalla `v4.33.0` (voce #3535) con `?barra=1` la barra c'è, come la
// chiede un modulo: `includeCSS: false` e nessun colore, con gli stili di resources/css/avanzamento.css; subito, senza il ritardo
// di Inertia, e una visita lenta («UAT alla Corta lenta») la tiene in vista sei secondi.
const conLaBarra = scelti.get('barra') === '1';
void createInertiaApp({
    page: {
        component: iniziale,
        url: window.location.pathname + window.location.search,
        props: { errors: {}, ...leggiConLaLingua(iniziale), visita: visite },
        version: null,
        flash: {},
        rescuedProps: [],
        rememberedState: {},
    },
    resolve: (nome) => pagine[nome as Nome],
    layout: () => Layout,
    progress: conLaBarra ? { includeCSS: false, delay: 0 } : false,
});
