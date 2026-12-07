// I testi degli assistenti della squadra, per le pagine che li presentano (Azienda › Agenti di zr-home, voce #4836, Decisione
// 35412 di zr-pm-70 del 07/12): nome, mestiere, tratto, voce, le tre cose che fa e quella che non fa mai, nella lingua chiesta. I
// testi stanno nelle lingue di zr-core: il mestiere in `resources/lingue/assistenti/`, accanto alla sezione della barra, il resto in
// `resources/lingue/assistenti/profili/`; l'italiano è quello del design `zr-squadra--agenti`, inglese e spagnolo li traduce zr-core.
// È un ingresso a parte, `resources/js/squadra`, come `resources/js/frasi`: i due ingressi della cornice non lo portano, e i
// testi di una lingua arrivano a richiesta, solo quella chiesta. Lex e Ari, che il design dà per il futuro, non ci sono.
import type { AssistantId } from '../zeiras/index';
import { ASSISTANTS } from './zeiras/componenti';

/** I testi di un assistente nella sua scheda. */
export interface Profilo {
    trait: string;
    voice: string;
    /** Le tre righe di «cosa fa», nell'ordine del design. */
    does: [string, string, string];
    never: string;
}

/** Ciò che `assistenteDellaSquadra` dà: il nome, il mestiere e i testi della scheda, in una lingua. */
export interface AssistenteDellaSquadra extends Profilo {
    code: AssistantId;
    name: string;
    role: string;
    /** La lingua dei testi: quella chiesta, o l'inglese per una lingua che zr-core non ha. */
    lang: string;
}

/** I codici della squadra, nell'ordine del design (congelati: chi installa non li cambia per gli altri). */
export const SQUADRA: readonly AssistantId[] = Object.freeze(['zed', 'kai', 'ivy', 'dex', 'rio'] as const);

const profili = import.meta.glob<Record<string, Profilo>>('../lingue/assistenti/profili/*.json', { import: 'default' });
const mestieri = import.meta.glob<Record<string, string>>('../lingue/assistenti/*.json', { import: 'default' });

/** La lingua dei testi: le prime due lettere, se zr-core ha quella lingua; altrimenti l'inglese. */
// Le lingue non si elencano nel codice (una lingua nuova è solo un file): il ripiego è il file dell'inglese, e la lingua il suo nome.
const DELL_INGLESE = '../lingue/assistenti/profili/en.json';
const linguaDi = (lingua: string) => {
    const file = `../lingue/assistenti/profili/${lingua.slice(0, 2).toLowerCase()}.json`;

    return (file in profili ? file : DELL_INGLESE).slice(-7, -5);
};

/**
 * Il nome, il mestiere e i testi dell'assistente `codice` (`zed`, `kai`, `ivy`, `dex`, `rio`) nella lingua `lingua` (`it`, `en`,
 * `es`; un'altra è inglese), o null per un codice che non è nella squadra. Carica i testi di quella lingua sola.
 */
export async function assistenteDellaSquadra(codice: string, lingua: string): Promise<AssistenteDellaSquadra | null> {
    // Un codice fuori dalla squadra non scarica niente (R3 della revisione): Lex e Ari restano fuori anche coi loro testi.
    if (!(SQUADRA as readonly string[]).includes(codice)) return null;
    const lang = linguaDi(lingua);
    const [testi, ruoli] = await Promise.all([profili[`../lingue/assistenti/profili/${lang}.json`]!(), mestieri[`../lingue/assistenti/${lang}.json`]!()]);
    const profilo = Object.hasOwn(testi, codice) ? testi[codice] : undefined;
    const ruolo = Object.hasOwn(ruoli, codice) ? ruoli[codice] : undefined;
    if (!profilo || !ruolo) return null;
    const code = codice as AssistantId;

    return { code, name: ASSISTANTS[code].name, role: ruolo, ...profilo, does: [...profilo.does] as Profilo['does'], lang };
}
