// Ciò che scripts/errori-css.mjs scrive (voce #4716): il CSS della pagina d'errore minima, resources/errori/pagina.css,
// come funzione dei token del design system (resources/zeiras/tokens.json), così i casi di vitest provano il generatore anche
// con token che il file non ha. La pagina minima sta senza la cornice e senza i file del pacchetto: il suo unico stile è questo,
// in un file solo, /zr-core/errore-stile (dalla v5.88.0, voce #5071: prima un `<style>` col suo hash nella CSP). Prende dai token sfondo, testo, testo secondario, il pulsante primario e il suo
// anello del fuoco, gli spazi, il raggio e gli stili di testo, in chiaro e, con `prefers-color-scheme: dark`, in scuro; la
// famiglia è quella dei token, che dopo il nome del font ha i caratteri di sistema: la pagina non chiede file.

const COLORI = ['surface', 'ink', 'ink-muted', 'pine', 'pine-hover', 'on-pine', 'focus'];

/** Il token `nome` del gruppo, o un errore: un token che sparisce da tokens.json ferma la generazione, non la svuota. */
function delGruppo(gruppo, nome) {
    const trovato = gruppo.tokens.find((t) => t.name === nome);
    if (trovato === undefined) {
        throw new Error(`tokens.json non ha il token «${nome}», che serve alla pagina d'errore`);
    }
    return trovato.value;
}

function stile(token, nome) {
    const trovato = token.type.groups.flatMap((g) => g.styles).find((s) => s.name === nome);
    if (trovato === undefined) {
        throw new Error(`tokens.json non ha lo stile di testo «${nome}», che serve alla pagina d'errore`);
    }
    return trovato;
}

/** Un valore che rimanda a un altro colore (`{pine}`) si risolve, perché la pagina definisce solo i suoi. */
function risolto(token, valore, tema) {
    const rimando = /^\{([a-z0-9-]+)\}$/.exec(String(valore));
    if (rimando === null) {
        return String(valore);
    }
    const altro = delGruppo(token.color, rimando[1]);
    return risolto(token, altro[tema] ?? altro.light, tema);
}

const colori = (token, tema, rientro) => COLORI.map((nome) => {
    const valore = delGruppo(token.color, nome);
    return `${rientro}--${nome}: ${risolto(token, valore[tema] ?? valore.light, tema)};`;
}).join('\n');

const testo = ({ fontSize, lineHeight, fontWeight, letterSpacing }) =>
    `font-size: ${fontSize}; line-height: ${lineHeight}; font-weight: ${fontWeight};${letterSpacing === undefined ? '' : ` letter-spacing: ${letterSpacing};`}`;

/** Il testo di resources/errori/pagina.css. */
export function cssDellaPaginaDErrore(token) {
    const spazio = (nome) => delGruppo(token.spacing, nome);
    const raggio = delGruppo(token.radius, 'radius-md');

    return `/* Generato da scripts/errori-css.mjs dai token del design system (npm run errori): non si ritocca a mano. */
:root {
    color-scheme: light dark;
${colori(token, 'light', '    ')}
}
@media (prefers-color-scheme: dark) {
    :root {
${colori(token, 'dark', '        ')}
    }
}
* { box-sizing: border-box; }
html, body { margin: 0; min-height: 100%; }
body { display: flex; min-height: 100vh; align-items: center; justify-content: center; padding: ${spazio('space-5')}; background: var(--surface); color: var(--ink); font-family: ${token.type.families.sans}; ${testo(stile(token, 'body'))} }
.zr-errore { max-width: 32rem; text-align: center; }
.zr-errore-segno { display: inline-flex; margin-bottom: ${spazio('space-5')}; }
.zr-errore-segno svg { width: ${spazio('space-7')}; height: ${spazio('space-7')}; }
.zr-errore-segno-scuro { display: none; }
@media (prefers-color-scheme: dark) {
    .zr-errore-segno-chiaro { display: none; }
    .zr-errore-segno-scuro { display: inline; }
}
.zr-errore-titolo { margin: 0 0 ${spazio('space-2')}; ${testo(stile(token, 'heading-1'))} overflow-wrap: anywhere; }
.zr-errore-testo { margin: 0 0 ${spazio('space-5')}; color: var(--ink-muted); overflow-wrap: anywhere; }
.zr-errore-azione { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: ${spazio('space-1-5')} ${spazio('space-4')}; border: 1px solid transparent; border-radius: ${raggio}; background: var(--pine); color: var(--on-pine); font: inherit; font-weight: 600; text-decoration: none; cursor: pointer; }
.zr-errore-azione:hover { background: var(--pine-hover); }
.zr-errore-azione:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
@media (forced-colors: active) {
    .zr-errore-azione { border-color: ButtonText; }
}
`;
}
