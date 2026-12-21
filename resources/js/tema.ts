// Il tema del workspace su tutto il portale (dalla `v5.35.0`, voce #4701; #4627 di zr-home, decisioni d9e24bce e 4963cb92 di
// zr-pm-a6): lo sfondo e il colore principale che l'amministratore sceglie per il workspace diventano le variabili dei token su
// `<html>`, con le stesse derivazioni di `aspettoPubblico` (`aspetto.tsx`): l'AppShell, la pagina dentro e ciò che un dialogo
// apre fuori li prendono da lì, senza uno stile scritto nel modulo. È un pezzo a richiesta: la cornice lo chiede solo quando i
// dati portano un tema, e i due temi dei token (`temi.json`) non entrano nel suo JS d'ingresso.
//
// Chiaro e scuro restano della persona (T1.3): il modo è quello di `data-theme` su `<html>`, che il modulo scrive dalla scelta
// della persona (`dark`, o `system` col sistema scuro); il tema non lo cambia. Lo sfondo scelto vale solo nel suo modo, quello
// i cui testi ci si leggono sopra: nell'altro modo resta lo sfondo dei token, e del tema vale il principale. Ciò che non si legge
// bene (sotto AA: i testi a 4,5:1, i segni a 3:1) non si applica, e restano i token di sempre (T1.2): lo dice
// `data-tema-del-workspace="illeggibile"` su `<html>`, che con un tema applicato vale `applicato`.
import { aspettoPubblico } from './aspetto';
import temi from '../aspetto/temi.json';
import pronti from '../aspetto/temi-pronti.json';

/** Il tema del workspace come lo dà `Cornice::dati()`: i due colori `#rrggbb`, uno dei due può mancare. */
/** Dalla voce #5511 anche un tema pronto, col solo nome: i colori li dà il design system, una coppia per modo (`temi-pronti.json`). */
export type TemaDelWorkspace = { sfondo: string | null; principale: string | null; pronto?: undefined } | { pronto: string; sfondo?: undefined; principale?: undefined };

type Coppia = { sfondo: string | null; principale: string | null };

/** Il modo della persona, coi nomi dei token: lo dice `data-theme` su `<html>`. */
const modo = (radice: HTMLElement, scelto = radice.getAttribute('data-theme')): 'light' | 'dark' =>
    scelto === 'dark' || (scelto === 'system' && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';

/**
 * Le variabili che il tema cambia nel modo della persona, o `undefined` se non si legge bene: con lo sfondo, se è del suo modo;
 * altrimenti col solo principale sullo sfondo dei token.
 */
function cambiate(scelto: TemaDelWorkspace, delModo: 'light' | 'dark'): Record<string, string> | undefined {
    const coppia: Coppia | undefined = scelto.pronto === undefined ? scelto : (pronti as Record<string, Record<'light' | 'dark', Coppia>>)[scelto.pronto]?.[delModo];
    if (!coppia) {
        return undefined;
    }
    const { sfondo, principale } = coppia;
    const tema = delModo === 'dark' ? 'scuro' : 'chiaro';
    const conLoSfondo = aspettoPubblico({ tema, sfondo, principale });
    const aspetto = conLoSfondo.dataTheme === delModo ? conLoSfondo : aspettoPubblico({ tema, sfondo: null, principale });

    return aspetto.leggibile ? Object.fromEntries(Object.entries(aspetto.variabili).filter(([nome, valore]) => temi[delModo][nome as keyof (typeof temi)['light']] !== valore)) : undefined;
}

/**
 * Applica il tema a `radice` (di norma `<html>`) e lo tiene col modo della persona: quando `data-theme` cambia, o il sistema
 * passa da chiaro a scuro, lo ricalcola. Lo toglie, e con lui l'attributo, quando `finché` si ferma; già fermo, non lo applica.
 */
export function applicaIlTema(tema: TemaDelWorkspace, finche: AbortSignal, radice: HTMLElement = document.documentElement): void {
    let messe: string[] = [];
    const sistema = matchMedia('(prefers-color-scheme: dark)');
    const togli = () => {
        messe.forEach((nome) => radice.style.removeProperty(nome));
        messe = [];
    };
    const metti = () => {
        const variabili = cambiate(tema, modo(radice));

        togli();
        Object.entries(variabili ?? {}).forEach(([nome, valore]) => radice.style.setProperty(nome, valore));
        messe = Object.keys(variabili ?? {});
        radice.setAttribute('data-tema-del-workspace', variabili ? 'applicato' : 'illeggibile');
    };
    const osserva = new MutationObserver(metti);

    if (finche.aborted) {
        return;
    }
    metti();
    osserva.observe(radice, { attributeFilter: ['data-theme'] });
    sistema.addEventListener('change', metti);
    finche.addEventListener('abort', () => {
        osserva.disconnect();
        sistema.removeEventListener('change', metti);
        togli();
        radice.removeAttribute('data-tema-del-workspace');
    });
}
