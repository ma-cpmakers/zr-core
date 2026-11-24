// I tipi di scripts/uat-misure.mjs per il caso di vitest che ne prova le misure (resources/demo/uat-misure.test.ts, voce #4203).

/** Un campo della cornice e il suo confine migliore contro il fondo dietro. */
export interface CampoMisurato {
    campo: string;
    ricerca: boolean;
    rapporto: number;
    dove: string;
}

/** Il contrasto non testuale dei campi della cornice (gira nella pagina). */
export const CONTRASTI_DELLA_CORNICE: () => { campi: CampoMisurato[] };

/** Lo stile a riposo dei comandi, prima del giro del Tab (gira nella pagina). */
export const A_RIPOSO: () => void;

/** L'anello di fuoco del comando che ha il fuoco (gira nella pagina). */
export const ANELLO: () => null | { dellaPagina: true } | { nome: string; anello: string; rapporto: number; nonLetto?: true };

/** Le richieste al design system già aperte, coi loro numeri. */
export const RICHIESTE_NOTE: ReadonlyArray<readonly [RegExp, number]>;

/** Il dettaglio della riga AC.3, col numero della richiesta già aperta accanto al ❌. */
export function dettaglioDelCampo(campo: Omit<CampoMisurato, 'ricerca'> & { ricerca?: boolean }): string;
