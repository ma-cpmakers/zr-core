// L'aspetto delle pagine pubbliche di un workspace (voce #4225, richiesta 342 del design system): il tema, lo sfondo e il colore
// principale che il workspace sceglie (`aspetto_pubblico` del backoffice, #4211) diventano le variabili dei token sul contenitore
// della pagina, e i componenti del design system li prendono da lì senza uno stile scritto nel modulo. I colori liberi valgono
// solo sulle pagine pubbliche (eccezione di Luciano del 23/11, richiesta 342): fuori dal contenitore restano i token di sempre.
// È un ingresso a parte, `resources/js/aspetto`, come `resources/js/frasi`: i due ingressi della cornice non lo portano.
import { useLayoutEffect, useRef, type ReactNode } from 'react';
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
    /** Falso quando un testo non arriva a 4,5:1 (o un colore non è `#rrggbb`): quali, li dice `sotto`. */
    leggibile: boolean;
    /** Ciò che non arriva alla soglia, `testo su fondo` coi nomi dei token (`--danger su --surface`); `sfondo` o `principale` se non è `#rrggbb`. */
    sotto: string[];
}

/** Il testo normale: WCAG 2.x, criterio 1.4.3. */
const TESTO = 4.5;
/** Il contorno del fuoco e i segni che non sono testo: WCAG 2.x, criterio 1.4.11. */
const SEGNO = 3;
/** Quanto del colore principale c'è nella sua tinta tenue (`--pine-soft`), sopra lo sfondo. */
const TINTA = 0.12;
/** Quanto si sposta il principale verso il testo della pagina al passaggio del puntatore (`--pine-hover`). */
const PASSAGGIO = 0.15;
/** I colori dei token che si scrivono come testo sullo sfondo: i testi, gli stati e gli accenti (un rimando, `--danger` → `--coral`, si segue). */
const TESTI_SULLO_SFONDO = ['ink', 'ink-muted', 'danger', 'warning', 'info', 'success', 'coral', 'sky', 'citrus-ink', 'tang-text', 'plum', 'indigo', 'rose'];

/** Il valore di una variabile, coi rimandi (`var(--coral)`) seguiti fino al colore; `''` se non arriva a un colore. */
function risolto(variabili: Record<string, string>, nome: string, passi = 0): string {
    const valore = variabili[`--${nome}`] ?? '';
    const rimando = /^var\(--([a-z0-9-]+)\)$/.exec(valore);

    return rimando && passi < 8 ? risolto(variabili, rimando[1] ?? '', passi + 1) : valore;
}

/** Il rapporto, o 0 quando uno dei due non è `#rrggbb` (un token che il design system ha cambiato forma): non arriva a nessuna soglia. */
const rapportoSicuro = (a: string, b: string) => (ESADECIMALE.test(a) && ESADECIMALE.test(b) ? rapportoDiContrasto(a, b) : 0);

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

/** Fra i candidati, il primo che sta almeno a `soglia` sul fondo; se nessuno ci arriva, quello col rapporto più alto. */
function sopra(fondo: string, candidati: string[], soglia: number): string {
    return candidati.find((colore) => rapportoSicuro(colore, fondo) >= soglia) ?? ilPiuLeggibile(fondo, candidati);
}

/** Il candidato col rapporto più alto sul fondo. */
function ilPiuLeggibile(fondo: string, candidati: string[]): string {
    return [...candidati].sort((x, y) => rapportoSicuro(y, fondo) - rapportoSicuro(x, fondo))[0] ?? fondo;
}

/** Il colore se è `#rrggbb`, altrimenti `null`: un valore del backoffice in un'altra forma vale come non scelto. */
const colore = (valore: string | null) => (valore !== null && ESADECIMALE.test(valore) ? valore : null);

/**
 * Le variabili dei token per il contenitore di una pagina pubblica. La famiglia dei token è quella del tema scelto o, con uno
 * sfondo, quella il cui `--ink` si legge meglio su di lui (uno sfondo scuro prende i token scuri anche col tema chiaro: con
 * quelli chiari nessun testo si leggerebbe); `dataTheme` la dice. Tutti i colori e le ombre della famiglia (così un rimando,
 * `--danger: var(--coral)`, si risolve sul contenitore), e sopra: `--surface` lo sfondo, `--pine` il principale, `--on-pine` il
 * suo chiaro o il suo scuro, quello col rapporto più alto, `--ink-muted` il suo se arriva a 4,5:1 (se no `--ink`), `--focus` e
 * `--line-strong` il loro che sta a 3:1 sullo sfondo (se no `--ink`), `--pine-soft` il principale al 12% sullo sfondo,
 * `--pine-hover` il principale spostato del 15% verso `--ink` (se il testo sopra resta a 4,5:1, se no il principale). Un colore
 * che non è `#rrggbb` vale come non scelto, e la pagina non è leggibile.
 */
export function aspettoPubblico(aspetto: AspettoPubblico | null): VariabiliDellAspetto {
    // null: il workspace non ha scelto (contratto di #4211), vale l'aspetto di partenza, il tema chiaro senza colori
    const sfondo = colore(aspetto?.sfondo ?? null);
    const principale = colore(aspetto?.principale ?? null);
    const scelto: Tema = aspetto?.tema === 'scuro' ? 'dark' : 'light';
    const daTema = (tema: Tema) => (nome: string) => risolto(temi[tema], nome);
    const [chiaro, scuro] = [daTema('light'), daTema('dark')];
    const dataTheme: Tema = sfondo === null ? scelto : rapportoSicuro(chiaro('ink'), sfondo) >= rapportoSicuro(scuro('ink'), sfondo) ? 'light' : 'dark';
    const [delTema, dellAltro] = dataTheme === 'light' ? [chiaro, scuro] : [scuro, chiaro];
    const variabili: Record<string, string> = { ...temi[dataTheme] };
    const superficie = sfondo ?? delTema('surface');
    const pine = principale ?? delTema('pine');
    const ink = delTema('ink');
    const onPine = ilPiuLeggibile(pine, [delTema('on-pine'), dellAltro('on-pine')]);
    const tinta = principale === null ? delTema('pine-soft') : mescola(pine, superficie, TINTA);
    const passaggio = principale === null ? delTema('pine-hover') : ESADECIMALE.test(ink) ? mescola(ink, pine, PASSAGGIO) : pine;
    const muted = delTema('ink-muted');

    Object.assign(variabili, {
        '--surface': superficie,
        '--pine': pine,
        '--pine-hover': rapportoSicuro(onPine, passaggio) >= TESTO ? passaggio : pine,
        '--pine-soft': tinta,
        '--on-pine': onPine,
        '--ink-muted': rapportoSicuro(muted, superficie) >= TESTO ? muted : ink,
        '--focus': sopra(superficie, [delTema('focus'), dellAltro('focus'), ink], SEGNO),
        '--line-strong': sopra(superficie, [delTema('line-strong'), dellAltro('line-strong'), ink], SEGNO),
        // gli stati restano quelli del design system: `--success` rimanda a `--pine`, e col principale del workspace «Fatto»
        // prenderebbe il suo colore (voce 4702, zr-pm-70 04/12)
        ...(principale === null ? {} : { '--success': delTema('success'), '--success-soft': delTema('success-soft') }),
    });

    const coppie: [string, string][] = [
        ...TESTI_SULLO_SFONDO.map((testo): [string, string] => [testo, 'surface']),
        ['ink', 'surface-raised'],
        ['ink', 'surface-sunken'],
        ['pine', 'surface'],
        ['pine', 'pine-soft'],
        ['ink', 'pine-soft'],
        ['on-pine', 'pine'],
        ['on-pine', 'pine-hover'],
    ];
    const sotto = [
        ...(['sfondo', 'principale'] as const).filter((nome) => (aspetto?.[nome] ?? null) !== null && colore(aspetto?.[nome] ?? null) === null),
        ...coppie
            .filter(([testo, fondo]) => rapportoSicuro(risolto(variabili, testo), risolto(variabili, fondo)) < TESTO)
            .map(([testo, fondo]) => `--${testo} su --${fondo}`),
    ];

    return { dataTheme, variabili, leggibile: sotto.length === 0, sotto };
}

/**
 * Sì o no: la pagina con questo sfondo e questo principale si legge bene (voce #4700, #4627 di zr-home). È `leggibile` di
 * `aspettoPubblico`, con le stesse soglie (i testi a 4,5:1, i segni a 3:1): serve a chi fa scegliere i colori, prima di salvarli.
 * In PHP è `Zeiras\Core\Aspetto\Contrasto::siLeggeBene()`, coi casi di `tests/aspetto/casi.json`.
 */
export function siLeggeBene(sfondo: string | null, principale: string | null, tema: AspettoPubblico['tema'] = 'chiaro'): boolean {
    return aspettoPubblico({ tema, sfondo, principale }).leggibile;
}

/**
 * Il contenitore di una pagina pubblica: `data-theme` e le variabili dell'aspetto sul suo elemento soltanto, con lo sfondo e il
 * colore del testo. Fuori, nella stessa pagina, i token restano quelli di sempre. Nessun foglio di stile e nessun attributo
 * `style`: le variabili le scrive un effetto, una per una, sull'elemento (una CSP senza `'unsafe-inline'` lo lascia fare; un
 * attributo `style` di un disegno sul server, Inertia SSR, la CSP lo fermerebbe).
 */
export function PaginaPubblica({ aspetto, children }: { aspetto: AspettoPubblico | null; children?: ReactNode }) {
    const { dataTheme, variabili } = aspettoPubblico(aspetto);
    const elemento = useRef<HTMLDivElement>(null);
    const chiave = JSON.stringify(variabili);

    useLayoutEffect(() => {
        const stile = elemento.current?.style;
        const tutte: Record<string, string> = { ...(JSON.parse(chiave) as Record<string, string>), 'color-scheme': dataTheme, background: 'var(--surface)', color: 'var(--ink)' };
        for (const [nome, valore] of Object.entries(tutte)) {
            stile?.setProperty(nome, valore);
        }

        return () => Object.keys(tutte).forEach((nome) => stile?.removeProperty(nome));
    }, [chiave, dataTheme]);

    return (
        <div ref={elemento} data-theme={dataTheme}>
            {children}
        </div>
    );
}
