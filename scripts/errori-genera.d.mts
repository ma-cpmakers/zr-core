// I tipi di scripts/errori-genera.mjs per i casi di vitest che ne importano la funzione (voce #4716).

/** I token del design system, come li legge scripts/errori-genera.mjs (resources/zeiras/tokens.json). */
export type Token = Record<string, unknown>;

/** Il testo di resources/errori/pagina.css, il CSS in linea della pagina d'errore minima. */
export function cssDellaPaginaDErrore(token: Token): string;
