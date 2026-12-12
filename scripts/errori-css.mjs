// Genera resources/errori/pagina.css (voce #4716), il CSS della pagina d'errore minima, dai token del design system
// (resources/zeiras/tokens.json, copia derivata); il testo lo dà scripts/errori-genera.mjs. Si lancia con `npm run errori` a ogni
// riallineamento dei token; `npm run errori -- --controlla` non scrive: rigenera in memoria, confronta col file ed esce con 1 se è
// diverso. Dalla v5.88.0 (voce #5071) il pacchetto lo serve a /zr-core/errore-stile, con la sua impronta nell'indirizzo: un file
// ritoccato a mano cambierebbe l'impronta senza che lo veda nessuno.
import { readFileSync, writeFileSync } from 'node:fs';
import { cssDellaPaginaDErrore } from './errori-genera.mjs';

const token = JSON.parse(readFileSync(new URL('../resources/zeiras/tokens.json', import.meta.url), 'utf8'));
const percorso = 'resources/errori/pagina.css';
const css = cssDellaPaginaDErrore(token);

if (process.argv.includes('--controlla')) {
    let scritto = null;
    try {
        scritto = readFileSync(new URL(`../${percorso}`, import.meta.url), 'utf8');
    } catch {
        // Il file che manca non è quello che i token generano: lo dice il confronto qui sotto.
    }
    if (scritto !== css) {
        console.error(`${percorso} non è quello che resources/zeiras/tokens.json genera${scritto === null ? ' (il file non c\'è)' : ''}.\nEsce solo da \`npm run errori\`: non si ritocca a mano, e si rigenera quando i token cambiano.`);
        process.exit(1);
    }
    console.log(`${percorso}: è quello che resources/zeiras/tokens.json genera (${Buffer.byteLength(css)} B)`);
} else {
    writeFileSync(new URL(`../${percorso}`, import.meta.url), css);
    console.log(`scritto ${percorso} (${Buffer.byteLength(css)} B)`);
}
