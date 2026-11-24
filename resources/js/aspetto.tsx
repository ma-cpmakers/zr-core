// L'aspetto delle pagine pubbliche di un workspace (voce #4225, richiesta 342 del design system): il tema, lo sfondo e il colore
// principale che il workspace sceglie (`aspetto_pubblico` del backoffice, #4211) diventano le variabili dei token sul contenitore
// della pagina, e i componenti del design system li prendono da lì senza uno stile scritto nel modulo. I colori liberi valgono
// solo sulle pagine pubbliche (eccezione di Luciano del 23/11, richiesta 342): fuori dal contenitore restano i token di sempre.
// È un ingresso a parte, `resources/js/aspetto`, come `resources/js/frasi`: i due ingressi della cornice non lo portano.
import type { CSSProperties, ReactNode } from 'react';
import temi from '../aspetto/temi.json';

/** Il tema di un token: chiaro o scuro, coi nomi di `tokens.json`. */
type Tema = 'light' | 'dark';

/** Ciò che il workspace sceglie per le sue pagine pubbliche, come lo dà il backoffice (`aspetto_pubblico`, #4211). */
export interface AspettoPubblico {
    tema: 'chiaro' | 'scuro';
    /** Lo sfondo della pagina, `#rrggbb`; `null` vale lo sfondo del tema. */
    sfondo: string | null;
    /** Il colore principale (pulsanti, link, ciò che è scelto), `#rrggbb`; `null` vale quello del tema. */
    principale: string | null;
}

/** Ciò che `aspettoPubblico` dà per il contenitore della pagina. */
export interface VariabiliDellAspetto {
    /** Il valore di `data-theme` del contenitore. */
    dataTheme: Tema;
    /** Le variabili dei token, `--nome` → valore, da mettere sullo stile del contenitore. */
    variabili: Record<string, string>;
    /** Falso quando un testo col colore principale (un link, l'orario scelto) o sopra di lui non arriva a 4,5:1. */
    leggibile: boolean;
}

/** Il testo normale: WCAG 2.x, criterio 1.4.3. */
const TESTO = 4.5;
/** Il contorno del fuoco e i segni che non sono testo: WCAG 2.x, criterio 1.4.11. */
const SEGNO = 3;
/** Quanto del colore principale c'è nella sua tinta tenue (`--pine-soft`), sopra lo sfondo. */
const TINTA = 0.12;

const ESADECIMALE = /^#[0-9a-f]{6}$/i;

/** I tre canali di un colore `#rrggbb`, da 0 a 255. Un'altra forma (`#rgb`, un nome, gli spazi) è un errore detto. */
function canali(colore: string): [number, number, number] {
    if (!ESADECIMALE.test(colore)) {
        throw new RangeError(`Un colore dell'aspetto si scrive #rrggbb: «${colore}» non lo è.`);
    }

    return [1, 3, 5].map((da) => parseInt(colore.slice(da, da + 2), 16)) as [number, number, number];
}

/** La luminanza relativa di WCAG 2.x: ogni canale sRGB linearizzato, poi pesato. */
function luminanza(colore: string): number {
    const [r, g, b] = canali(colore).map((canale) => {
        const c = canale / 255;

        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Il rapporto di contrasto di WCAG 2.x fra due colori `#rrggbb`, da 1 a 21, nei due versi uguale. */
export function rapportoDiContrasto(a: string, b: string): number {
    const [scuro, chiaro] = [luminanza(a), luminanza(b)].sort((x, y) => x - y) as [number, number];

    return (chiaro + 0.05) / (scuro + 0.05);
}

/** Il colore che sta fra due, `quanto` del primo, canale per canale in sRGB (come `color-mix(in srgb, …)`). */
function mescola(a: string, b: string, quanto: number): string {
    const [x, y] = [canali(a), canali(b)];

    return `#${x.map((canale, i) => Math.round(canale * quanto + (y[i] ?? 0) * (1 - quanto)).toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Il valore di un colore dei token in un tema, da resources/aspetto/temi.json (`npm run token`, da tokens.json): un rimando a un
 * altro token è già `var(--pine)`, come in zeiras-token.css.
 */
function delTema(nome: string, tema: Tema): string {
    const valore = (temi[tema] as Record<string, string>)[`--${nome}`];
    if (valore === undefined) {
        throw new Error(`Il token ${nome} non c'è in tokens.json.`);
    }

    return valore;
}

/** Fra i candidati, il primo che sta almeno a `soglia` sul fondo; se nessuno ci arriva, quello col rapporto più alto. */
function sopra(fondo: string, candidati: string[], soglia: number): string {
    return candidati.find((colore) => rapportoDiContrasto(colore, fondo) >= soglia) ?? ilPiuLeggibile(fondo, candidati);
}

/** Il candidato col rapporto più alto sul fondo. */
function ilPiuLeggibile(fondo: string, candidati: string[]): string {
    return [...candidati].sort((x, y) => rapportoDiContrasto(y, fondo) - rapportoDiContrasto(x, fondo))[0] ?? fondo;
}

/**
 * Le variabili dei token per il contenitore di una pagina pubblica. Tutti i colori e le ombre del tema scelto (così un token che
 * rimanda a un altro, `--success: var(--pine)`, prende il valore del contenitore e non quello della pagina), e sopra: `--surface`
 * lo sfondo, `--pine` il principale, `--ink` e `--on-pine` il loro chiaro o il loro scuro, quello col rapporto più alto,
 * `--ink-muted` il suo se arriva a 4,5:1 (se no `--ink`), `--focus` e `--line-strong` (il bordo dei campi) il loro che sta a 3:1
 * sullo sfondo (se no `--ink`), `--pine-hover` il principale, `--pine-soft` il principale al 12% sullo sfondo. Le superfici
 * rialzate prendono lo sfondo quando il testo scelto non vi si legge.
 */
export function aspettoPubblico({ tema, sfondo, principale }: AspettoPubblico): VariabiliDellAspetto {
    const dataTheme: Tema = tema === 'scuro' ? 'dark' : 'light';
    const altro: Tema = dataTheme === 'dark' ? 'light' : 'dark';
    const variabili: Record<string, string> = { ...temi[dataTheme] };
    const superficie = sfondo ?? delTema('surface', dataTheme);
    const pine = principale ?? delTema('pine', dataTheme);
    const ink = ilPiuLeggibile(superficie, [delTema('ink', dataTheme), delTema('ink', altro)]);
    const muted = sopra(superficie, [delTema('ink-muted', dataTheme), delTema('ink-muted', altro)], TESTO);
    const onPine = ilPiuLeggibile(pine, [delTema('on-pine', dataTheme), delTema('on-pine', altro)]);
    const tinta = principale === null ? delTema('pine-soft', dataTheme) : mescola(pine, superficie, TINTA);

    Object.assign(variabili, {
        '--surface': superficie,
        '--pine': pine,
        '--pine-hover': principale ?? delTema('pine-hover', dataTheme),
        '--pine-soft': tinta,
        '--on-pine': onPine,
        '--ink': ink,
        '--ink-muted': rapportoDiContrasto(muted, superficie) >= TESTO ? muted : ink,
        '--focus': sopra(superficie, [delTema('focus', dataTheme), delTema('focus', altro), ink], SEGNO),
        '--line-strong': sopra(superficie, [delTema('line-strong', dataTheme), delTema('line-strong', altro), ink], SEGNO),
    });
    for (const rialzata of ['surface-raised', 'surface-sunken']) {
        if (rapportoDiContrasto(ink, delTema(rialzata, dataTheme)) < TESTO) {
            variabili[`--${rialzata}`] = superficie;
        }
    }

    return {
        dataTheme,
        variabili,
        leggibile: [
            rapportoDiContrasto(pine, superficie),
            rapportoDiContrasto(pine, tinta),
            rapportoDiContrasto(onPine, pine),
            rapportoDiContrasto(ink, superficie),
        ]
            .every((rapporto) => rapporto >= TESTO),
    };
}

/**
 * Il contenitore di una pagina pubblica: `data-theme` e le variabili dell'aspetto sul suo elemento soltanto, con lo sfondo e il
 * colore del testo. Fuori, nella stessa pagina, i token restano quelli di sempre. Nessun foglio di stile: le variabili stanno
 * nello stile dell'elemento, che React scrive una per una (una CSP senza `'unsafe-inline'` lo lascia fare).
 */
export function PaginaPubblica({ aspetto, children }: { aspetto: AspettoPubblico; children?: ReactNode }) {
    const { dataTheme, variabili } = aspettoPubblico(aspetto);
    const stile = { ...variabili, colorScheme: dataTheme, background: 'var(--surface)', color: 'var(--ink)' } as CSSProperties;

    return (
        <div data-theme={dataTheme} style={stile}>
            {children}
        </div>
    );
}
