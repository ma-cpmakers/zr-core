// I temi pronti dei workspace, per la pagina che li fa scegliere (Impostazioni del workspace di zr-home; voce #5511, richiesta 614,
// sì di Luciano del 21/12 sulla voce #4702): l'id, il nome nella lingua chiesta e i due colori dell'anteprima, sfondo e principale,
// in chiaro e in scuro. I colori sono quelli dei token (`workspaceThemes` di tokens.json, risolti da `npm run token` in
// resources/aspetto/temi-pronti.json), i nomi stanno nelle lingue di zr-core, `resources/lingue/temi/`: chi sceglie il tema non
// scrive né un nome né un colore. È un ingresso a parte, `resources/js/temi`, come quello della squadra: i due ingressi della
// cornice non lo portano, e i nomi di una lingua arrivano a richiesta, solo quella chiesta.
import pronti from '../aspetto/temi-pronti.json';

/** I due colori dell'anteprima di un tema in un modo. */
export interface ColoriDelTema {
    sfondo: string;
    principale: string;
}

/** Ciò che `temiPronti` dà per ogni tema. */
export interface TemaPronto {
    /** Ciò che il workspace salva e la cornice riceve (`tema.pronto`). */
    id: string;
    nome: string;
    light: ColoriDelTema;
    dark: ColoriDelTema;
    /** La lingua del nome: quella chiesta, o l'inglese per una lingua che zr-core non ha. */
    lang: string;
}

const COLORI = pronti as Record<string, { light: ColoriDelTema; dark: ColoriDelTema }>;

/** Gli id dei temi pronti, nell'ordine del design system (congelati: chi installa non li cambia per gli altri). */
export const TEMI_PRONTI: readonly string[] = Object.freeze(Object.keys(COLORI));

const nomi = import.meta.glob<Record<string, string>>('../lingue/temi/*.json', { import: 'default' });

// Le lingue non si elencano nel codice (una lingua nuova è solo un file): il ripiego è il file dell'inglese.
const DELL_INGLESE = '../lingue/temi/en.json';
const fileDi = (lingua: string) => {
    const file = `../lingue/temi/${lingua.slice(0, 2).toLowerCase()}.json`;

    return file in nomi ? file : DELL_INGLESE;
};

/** I temi pronti, nell'ordine del design system, coi nomi nella lingua `lingua` (`it`, `en`, `es`; un'altra è inglese). */
export async function temiPronti(lingua: string): Promise<TemaPronto[]> {
    const file = fileDi(lingua);
    const testi = await nomi[file]!();
    const lang = file.slice(-7, -5);

    return TEMI_PRONTI.map((id) => {
        const { light, dark } = COLORI[id]!;

        return { id, nome: testi[id] ?? id, light: { ...light }, dark: { ...dark }, lang };
    });
}
