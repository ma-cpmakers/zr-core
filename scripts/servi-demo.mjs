#!/usr/bin/env node
/**
 * Le pagine di prova (`dist/demo`, da `npm run demo`) servite in locale come le serve un modulo: con le intestazioni di
 * sicurezza che zr-core scrive. Prima di un tag `uat-cornice.mjs` gira su queste, e la riga R.C guarda che la CSP di tutti
 * non fermi niente della cornice (dalla `v4.0.0`, #2946: senza Google Fonts).
 *
 *   node scripts/servi-demo.mjs [--porta 4173] [--csp "<politica>"] [--senza-csp]
 *
 * La CSP è la costante `IntestazioniSicurezza::CSP`, letta dal sorgente PHP del repo (`--csp` la sostituisce, per provare
 * la riga nei due versi; `--senza-csp` non la manda).
 *
 * Dalla `v4.4.0` una pagina chiesta con `?lingua=<lingua>` arriva come la manda un modulo con la riga
 * `{{ \Zeiras\Core\Cornice::precaricoDellaLingua() }}` nel Blade: `<html lang>` è quella lingua, e prima del JS d'ingresso ci
 * c'è il precarico del file della sua lingua, o dell'inglese per una lingua che zr-core non ha (fino alla `v4.30.0`
 * anche quello dell'inglese accanto all'altra lingua), preso dal manifest della build con la stessa regola (in italiano
 * nessuno). Con `&precarico=0` la pagina ha la lingua e non i precarichi: è il modulo senza la riga.
 *
 * Dalla `v5.38.0` (voce #4716) `/errore/<stato>` è la pagina d'errore minima com'è resa in un modulo: la vista
 * `resources/views/errori/pagina.blade.php` coi dati di `PaginaMinima::dati()` (il `<link>` al suo foglio, i due segni del
 * design system, i testi di `resources/lingue/errori` nella lingua di `?lingua=`, l'italiano senza), e la CSP di tutti. Dalla
 * `v5.88.0` (voce #5071) il foglio è `/zr-core/errore-stile`, il CSS di `resources/errori/pagina.css`, come lo serve il pacchetto.
 */
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const argomenti = process.argv.slice(2);
const opzione = (nome, altrimenti) => {
    const indice = argomenti.indexOf(nome);
    return indice >= 0 && argomenti[indice + 1] !== undefined ? argomenti[indice + 1] : altrimenti;
};

const radice = fileURLToPath(new URL('..', import.meta.url));
const cartella = join(radice, 'dist/demo');
const porta = Number(opzione('--porta', '4173'));
const csp = argomenti.includes('--senza-csp')
    ? null
    : opzione('--csp', null) ?? readFileSync(join(radice, 'src/Http/IntestazioniSicurezza.php'), 'utf8').match(/public const CSP = "([^"]+)";/)?.[1];

if (csp === undefined) {
    console.error('la costante CSP non si legge da src/Http/IntestazioniSicurezza.php');
    process.exit(1);
}

const manifest = existsSync(join(cartella, '.vite/manifest.json')) ? JSON.parse(readFileSync(join(cartella, '.vite/manifest.json'), 'utf8')) : {};
const FORMA_DI_UNA_LINGUA = /^[A-Za-z]{2,3}(?:[-_][A-Za-z0-9]{1,8})*$/;

/** La pagina com'è nel modulo per chi parla `lingua`: la regola di `Cornice::precaricoDellaLingua()`, coi file di `resources/lingue`. */
function nellaLingua(pagina, lingua, conIlPrecarico) {
    const codice = lingua.toLowerCase().replace(/_/g, '-');
    const sua = [codice, codice.split('-')[0]].find((scelto) => ['it', 'en', 'es'].includes(scelto));
    const precarichi = !conIlPrecarico || sua === 'it' ? [] : [sua ?? 'en']
        .map((scelto) => manifest[`../lingue/${scelto}.json`]?.file)
        .filter(Boolean)
        .map((file) => `<link rel="preload" as="fetch" href="./${file}" crossorigin>`);

    return pagina.replace(/<html lang="[^"]*">/, `<html lang="${lingua}">`).replace(/(\s*)<script type="module"/, `${precarichi.map((riga) => `$1${riga}`).join('')}$1<script type="module"`);
}

const STATI_DELLA_PAGINA_MINIMA = ['403', '404', '419', '429', '500', '503'];
const VERSO_LA_DASHBOARD = ['403', '404'];
// #5632: 403 e 404 portano alla home del modulo, col suo nome; `?modulo=<id>` dice quale (senza, zr-home), come `app.url` nel pacchetto.
const MODULI = JSON.parse(readFileSync(join(radice, 'resources/registro/prodotti.json'), 'utf8')).prodotti.filter((voce) => !voce.presto);
const testoHtml = (testo) => testo.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
const segno = (file, classe) => readFileSync(join(radice, 'resources/zeiras/logos', file), 'utf8').trim().replace(/^<svg /, `<svg class="${classe}" `);

/** La pagina d'errore minima di uno stato, come la rende la vista del pacchetto, e la CSP della sua risposta. */
function paginaMinima(stato, lingua, indirizzo, modulo) {
    const casa = MODULI.find((voce) => voce.id === modulo) ?? MODULI.find((voce) => voce.id === 'home');
    const css = readFileSync(join(radice, 'resources/errori/pagina.css'), 'utf8');
    const sua = ['it', 'en', 'es'].includes(lingua) ? lingua : 'it';
    const testi = JSON.parse(readFileSync(join(radice, `resources/lingue/errori/${sua}.json`), 'utf8'));
    const versoLaDashboard = VERSO_LA_DASHBOARD.includes(stato);
    const dati = {
        lingua: sua,
        titolo: testi[`${stato}.title`],
        testo: testi[`${stato}.text`],
        azione: testi[versoLaDashboard ? `backTo.${casa.id}` : 'retry'],
        indirizzo: versoLaDashboard ? casa.indirizzo : indirizzo,
        foglio: `/zr-core/errore-stile?v=${createHash('sha256').update(css).digest('hex').slice(0, 16)}`,
        segnoChiaro: segno('zeiras-mark.svg', 'zr-errore-segno-chiaro'),
        segnoScuro: segno('zeiras-mark-dark.svg', 'zr-errore-segno-scuro'),
    };
    const pagina = readFileSync(join(radice, 'resources/views/errori/pagina.blade.php'), 'utf8')
        .replace(/^\{\{--[\s\S]*?--\}\}\n/, '')
        .replace(/\{!! \$(\w+) !!\}/g, (_, nome) => dati[nome])
        .replace(/\{\{ \$(\w+) \}\}/g, (_, nome) => testoHtml(dati[nome]));

    return { pagina, csp };
}

if (!existsSync(join(cartella, 'index.html'))) {
    console.error('manca dist/demo: prima `npm run demo`');
    process.exit(1);
}

const tipi = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon' };

createServer((richiesta, risposta) => {
    let percorso;
    let domanda;
    try {
        ({ pathname: percorso, searchParams: domanda } = new URL(richiesta.url, 'http://localhost'));
        percorso = decodeURIComponent(percorso);
    } catch {
        risposta.writeHead(400).end();
        return;
    }
    if (percorso === '/zr-core/errore-stile') {
        risposta.writeHead(200, { 'Content-Type': 'text/css; charset=UTF-8', ...(csp ? { 'Content-Security-Policy': csp } : {}) });
        risposta.end(readFileSync(join(radice, 'resources/errori/pagina.css'), 'utf8'));
        return;
    }
    const errore = percorso.match(/^\/errore\/(\d{3})$/);
    if (errore && STATI_DELLA_PAGINA_MINIMA.includes(errore[1])) {
        const { pagina, csp: suaCsp } = paginaMinima(errore[1], domanda.get('lingua') ?? 'it', `http://${richiesta.headers.host}${richiesta.url}`, domanda.get('modulo'));
        risposta.writeHead(Number(errore[1]), { 'Content-Type': 'text/html; charset=UTF-8', ...(suaCsp ? { 'Content-Security-Policy': suaCsp } : {}) });
        risposta.end(pagina);
        return;
    }
    // La web app (voce 5646) come la serve il pacchetto, perché la cornice registra /sw.js anche nelle pagine di prova: il manifest
    // (fuori dal registro, l'host della demo dà «Zeiras»), il service worker con la sua versione, la pagina «senza rete» e le icone.
    const delBrowser = (richiesta.headers['accept-language'] ?? '').slice(0, 2).toLowerCase();
    const linguaDelBrowser = ['it', 'en', 'es'].includes(delBrowser) ? delBrowser : 'it';
    if (percorso === '/manifest.webmanifest') {
        const tokens = JSON.parse(readFileSync(join(radice, 'resources/zeiras/tokens.json'), 'utf8'));
        const superficie = tokens.color.tokens.find((token) => token.name === 'surface').value.light;
        const icone = [192, 512].map((lato) => ({ src: `/icona-${lato}.png`, sizes: `${lato}x${lato}`, type: 'image/png', purpose: 'any' }));
        risposta.writeHead(200, { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'no-cache', ...(csp ? { 'Content-Security-Policy': csp } : {}) });
        risposta.end(JSON.stringify({ lang: linguaDelBrowser, name: 'Zeiras', short_name: 'Zeiras', start_url: '/', scope: '/', display: 'standalone', theme_color: superficie, background_color: superficie, icons: icone }));
        return;
    }
    if (percorso === '/sw.js') {
        const codice = readFileSync(join(radice, 'resources/web-app/sw.js'), 'utf8');
        risposta.writeHead(200, { 'Content-Type': 'text/javascript; charset=UTF-8', 'Cache-Control': 'no-cache' });
        const css = readFileSync(join(radice, 'resources/errori/pagina.css'), 'utf8');
        const foglio = `/zr-core/errore-stile?v=${createHash('sha256').update(css).digest('hex').slice(0, 16)}`;
        risposta.end(codice.replace('__VERSIONE__', createHash('sha256').update(codice + css).digest('hex').slice(0, 16)).replace("'__FOGLIO__'", JSON.stringify(foglio)));
        return;
    }
    if (percorso === '/zr-core/senza-rete') {
        const { pagina, csp: suaCsp } = paginaMinima('offline', linguaDelBrowser, '');
        risposta.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8', ...(suaCsp ? { 'Content-Security-Policy': suaCsp } : {}) });
        risposta.end(pagina);
        return;
    }
    const icona = percorso.match(/^\/icona-(192|512)\.png$/);
    if (icona) {
        risposta.writeHead(200, { 'Content-Type': 'image/png' });
        createReadStream(join(radice, `resources/favicon/icona-${icona[1]}.png`)).pipe(risposta);
        return;
    }
    let file = normalize(join(cartella, percorso));
    if (file !== cartella && !file.startsWith(cartella + sep)) {
        risposta.writeHead(403).end();
        return;
    }
    if (existsSync(file) && statSync(file).isDirectory()) {
        file = join(file, 'index.html');
    }
    if (!existsSync(file)) {
        risposta.writeHead(404).end();
        return;
    }
    risposta.writeHead(200, { 'Content-Type': tipi[extname(file)] ?? 'application/octet-stream', ...(csp ? { 'Content-Security-Policy': csp } : {}) });
    const lingua = domanda.get('lingua');
    if (extname(file) === '.html' && lingua && FORMA_DI_UNA_LINGUA.test(lingua)) {
        risposta.end(nellaLingua(readFileSync(file, 'utf8'), lingua, domanda.get('precarico') !== '0'));
        return;
    }
    createReadStream(file).on('error', () => risposta.destroy()).pipe(risposta);
}).listen(porta, '127.0.0.1', () => console.log(`dist/demo su http://127.0.0.1:${porta}/ · CSP: ${csp ?? 'nessuna'}`));
