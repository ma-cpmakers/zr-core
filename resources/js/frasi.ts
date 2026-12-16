import { frasiARichiesta, frasiPronte, rigaConLeFrasi, titoloConLeFrasi } from './campanella';
import type { FrasiDelleNotifiche } from './lingue';

export { destinazioneDellaNotifica, risorsaDellaNotifica } from './campanella';

// Le notifiche in una pagina che non è il pannello della cornice (zr-home, la pagina di tutte le notifiche): gli stessi titoli
// e le stesse righe, subito, al primo disegno. Dalla `v2.0.0` questo è l'ingresso delle funzioni per le pagine: i due ingressi del
// pacchetto non le riesportano, perché ciò che compone le righe (`./campanella`) resti fuori dal JS d'ingresso di chi non le usa.
// Dalla `v3.0.0` è anche l'ingresso di `destinazioneDellaNotifica`, che i due ingressi non esportano più.
//
// Voce #4833 (zr-pm-70, 06/12): fino alla `v5.54.0` qui c'erano le frasi di tutte e tre le lingue, nel JS della pagina. Adesso ogni
// lingua è un pezzo a sé (`import()`), e quella della pagina, `<html lang>`, si chiede appena il modulo si carica.
// Voce #5063 (Decisione 38786 di zr-pm-ac, 12/12): fino alla `v5.90.0` la si aspettava con un `await` in cima al modulo, che
// costringeva il bundler a spezzare l'ingresso dell'app in più pezzi con inizializzazioni asincrone. Adesso è una promessa,
// `frasiDellaPagina`, che la pagina aspetta prima del primo disegno: allora i titoli sono scritti, senza sfarfallio. Le altre
// lingue arrivano solo se la pagina ne chiede una (`caricaFrasiDellaLingua`); finché non arriva, i titoli restano nella lingua
// della pagina. Le frasi che la cornice ha già (la campanella aperta in quella lingua, o `frasiInMemoria` nei casi di vitest) si
// prendono da lei. Un pezzo che non arriva lascia i titoli di ripiego della cornice: il codice del tipo non si mostra mai.

const pezzi = import.meta.glob<FrasiDelleNotifiche>('../lingue/notifiche/*.json', { import: 'default' });
const { pronte, carica } = frasiARichiesta(pezzi, pezzi['../lingue/notifiche/en.json'] as () => Promise<FrasiDelleNotifiche>);
const NESSUNA: Readonly<FrasiDelleNotifiche> = Object.freeze({});
const linguaDellaPagina = typeof document === 'undefined' ? '' : document.documentElement.lang;
// Un pezzo che non risponde non ferma la pagina: dopo `ATTESA_DELLA_LINGUA` la promessa si compie lo stesso, coi titoli di
// ripiego, e le frasi arrivano quando arrivano (R2 della revisione della `v5.55.0`). Come per i file della campanella, 10 secondi.
const ATTESA_DELLA_LINGUA = 10_000;

/**
 * Si compie quando le frasi della lingua della pagina (`<html lang>`) sono arrivate: la pagina la aspetta prima del primo disegno
 * (per esempio nel `setup` di `createInertiaApp`), e allora `titoloDellaNotifica` e `rigaDellaNotifica` danno i titoli di quella
 * lingua. Non si rompe mai: se il pezzo non arriva, o non risponde entro 10 secondi, si compie lo stesso e i titoli restano quelli
 * di ripiego. Per un'altra lingua, o sul server, dove `<html lang>` non c'è, si aspetta `caricaFrasiDellaLingua`.
 */
export const frasiDellaPagina: Promise<void> = new Promise<void>((finita) => {
    const attesa = setTimeout(finita, ATTESA_DELLA_LINGUA);
    carica(linguaDellaPagina)
        .catch(() => undefined)
        .then(() => {
            clearTimeout(attesa);
            finita();
        });
});

/**
 * Un esito com'è nella parte server della cornice (`NotificheDellaCornice`): un testo di lettere minuscole e `_`, da 1 a 40; ogni
 * altro valore non c'è. Nel pezzo della campanella non c'è un controllo che pesi: lo fanno la parte server e, per le pagine, questo
 * modulo. Senza, un esito col punto si incastrerebbe col tipo (`board.gate` e `deciso.approvato`).
 */
const inForma = (esito: unknown): string | undefined => (typeof esito === 'string' && /^[a-z_]{1,40}$/.test(esito) ? esito : undefined);

/**
 * Le frasi di una lingua, se sono arrivate, con quella lingua: altrimenti la chiede, e intanto dà quelle della lingua della pagina
 * con la lingua della pagina, perché date, ripiego e nome del prodotto della riga siano nella stessa lingua della frase (R7 della
 * revisione della `v5.55.0`). Una lingua che zr-core non ha è l'inglese.
 */
function frasi(lingua: string): readonly [Readonly<FrasiDelleNotifiche>, string] {
    const arrivate = pronte(lingua) ?? frasiPronte(lingua);
    if (arrivate !== undefined) {
        return [arrivate, lingua];
    }
    carica(lingua).catch(() => undefined);
    const dellaPagina = pronte(linguaDellaPagina) ?? frasiPronte(linguaDellaPagina);

    return dellaPagina === undefined ? [NESSUNA, lingua] : [dellaPagina, linguaDellaPagina];
}

/**
 * Chiede le frasi di una lingua, per una pagina che cambia lingua senza ricaricarsi (dalla `v5.55.0`): la promessa si compie
 * quando i titoli di quella lingua sono pronti, e allora la pagina si ridisegna. Se non arrivano si compie lo stesso, e i titoli
 * restano nella lingua della pagina; alla chiamata dopo si richiedono, ma in Chrome un `import()` fallito resta fallito finché
 * la pagina non si ricarica (R2). Serve anche a una pagina la cui lingua non è quella di `<html lang>`, e al rendering sul server,
 * dove `<html lang>` non c'è: si attende prima di disegnare (R1 e R3).
 */
export function caricaFrasiDellaLingua(lingua: string): Promise<void> {
    return carica(lingua).then(
        () => undefined,
        () => undefined,
    );
}

/**
 * Il titolo di una notifica in una lingua: quello del suo tipo, fra le frasi della lingua (`notificationTitle.<tipo>`). Un tipo
 * che le lingue non hanno — nuovo nel contratto, vuoto, mancante, o che non è un testo — ha il titolo di ripiego, e il codice
 * del tipo non si mostra mai. È lo stesso titolo del pannello delle notifiche della cornice. Dalla `v4.16.0` prende anche
 * l'esito della cosa (`esito`, quello di `dati.esito` di un Gate deciso), e allora il titolo dice com'è stata decisa.
 */
export function titoloDellaNotifica(tipo: unknown, lingua: string, esito?: unknown): string {
    const [queste, della] = frasi(lingua);

    return titoloConLeFrasi(queste, tipo, della, inForma(esito));
}

/**
 * I nomi che la riga legge fuori dalla firma di `rigaDellaNotifica`, che resta quella della `v5.54.0`: quello della persona di cui
 * la notifica parla (voce 4333) e, dalla voce 5140, quello del progetto e di chi ha deciso. Ognuno com'è nella parte server della
 * cornice (`persona_nome`, `progetto_nome`, `decisore_nome`) o com'è nel backoffice (`persona.nome`, `progetto.nome`, `decisore.nome`).
 */
function nomiFuoriDallaFirma(notifica: object): { persona_nome: unknown; progetto_nome: unknown; decisore_nome: unknown } {
    type ConNome = { nome?: unknown } | null;
    const n = notifica as { persona_nome?: unknown; persona?: ConNome; progetto_nome?: unknown; progetto?: ConNome; decisore_nome?: unknown; decisore?: ConNome };

    return { persona_nome: n.persona_nome ?? n.persona?.nome, progetto_nome: n.progetto_nome ?? n.progetto?.nome, decisore_nome: n.decisore_nome ?? n.decisore?.nome };
}

/**
 * Il titolo e la riga di sotto di una notifica, in una lingua: con chi ha fatto e che cosa quando il backoffice lo dice e le
 * lingue hanno la frase di quel tipo, altrimenti `titoloDellaNotifica` e sotto `risorsaDellaNotifica` (`rigaConLeFrasi`). Quando
 * sotto il titolo non c'è il nome della cosa, la riga di sotto dice quante azioni la notifica racconta (`azioni`, da due in su)
 * e in quale board sta la cosa (`board_nome`). Dalla `v3.6.0`, con `quando` (`QuandoDellaCornice`), il titolo dei tipi che hanno
 * la frase con la data dice anche quando. Dalla `v4.16.0`, con l'esito (`esito`, o `dati.esito` della notifica com'è nel backoffice),
 * il titolo di un Gate deciso dice com'è stato deciso. Sono gli stessi testi del pannello delle notifiche della cornice.
 */
export function rigaDellaNotifica(notifica: { tipo?: unknown; autore_nome?: unknown; risorsa_nome?: unknown; azioni?: unknown; board_nome?: unknown; quando?: unknown; esito?: unknown; dati?: unknown }, lingua: string): { titolo: string; sotto?: string } {
    // La notifica com'è nel backoffice ha l'esito in `dati`; quella della parte server della cornice, in `esito`.
    const [queste, della] = frasi(lingua);
    // Dalla voce 5212 anche la funzione di una nomina di Project: `funzione` nella cornice, `dati.funzione` nel backoffice.
    const dati = notifica.dati as { esito?: unknown; funzione?: unknown } | null | undefined;

    return rigaConLeFrasi(queste, { ...notifica, esito: inForma(notifica.esito ?? dati?.esito), funzione: inForma((notifica as { funzione?: unknown }).funzione) ?? inForma(dati?.funzione), ...nomiFuoriDallaFirma(notifica) }, della);
}
