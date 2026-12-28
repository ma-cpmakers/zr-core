// Genera resources/copie/pagina.js (voce #5955, T1.2), lo script della pagina /zr/copie che il pacchetto serve a ogni modulo:
// resources/js/pagina-delle-copie.ts col pezzo `copie`, in un file solo che si avvia da sé. Si lancia con `npm run copie` a ogni
// modifica dei due sorgenti; `npm run copie -- --controlla` non scrive: rigenera in memoria, confronta col file ed esce con 1 se è
// diverso. Il pacchetto lo serve con la sua impronta nell'indirizzo: un file ritoccato a mano la cambierebbe senza che lo veda nessuno.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const percorso = 'resources/copie/pagina.js';
const ingresso = 'virtual:zr-copie-avvio';
const pagina = fileURLToPath(new URL('../resources/js/pagina-delle-copie.ts', import.meta.url));

const uscita = await build({
    configFile: false,
    logLevel: 'silent',
    plugins: [
        {
            name: 'zr-copie-avvio',
            enforce: 'pre',
            resolveId: (id) => (id.endsWith(ingresso) ? '\0' + ingresso : null),
            load: (id) => (id === '\0' + ingresso ? `import { avviaLaPaginaDelleCopie } from ${JSON.stringify(pagina)};\navviaLaPaginaDelleCopie(window);\n` : null),
        },
    ],
    build: {
        write: false,
        minify: true,
        target: 'es2020',
        lib: { entry: ingresso, formats: ['iife'], name: 'zrCopie', fileName: () => 'pagina.js' },
    },
});
const risultati = Array.isArray(uscita) ? uscita : [uscita];
const pezzo = risultati.flatMap((r) => r.output).find((o) => o.type === 'chunk');
if (pezzo === undefined) {
    console.error('la build non ha dato lo script della pagina delle copie');
    process.exit(1);
}
const js = pezzo.code;

if (process.argv.includes('--controlla')) {
    let scritto = null;
    try {
        scritto = readFileSync(new URL(`../${percorso}`, import.meta.url), 'utf8');
    } catch {
        // Il file che manca non è quello che i sorgenti generano: lo dice il confronto qui sotto.
    }
    if (scritto !== js) {
        console.error(`${percorso} non è quello che resources/js/pagina-delle-copie.ts genera${scritto === null ? ' (il file non c\'è)' : ''}.\nEsce solo da \`npm run copie\`: non si ritocca a mano, e si rigenera quando i sorgenti cambiano.`);
        process.exit(1);
    }
    console.log(`${percorso}: è quello che resources/js/pagina-delle-copie.ts genera (${Buffer.byteLength(js)} B)`);
} else {
    writeFileSync(new URL(`../${percorso}`, import.meta.url), js);
    console.log(`scritto ${percorso} (${Buffer.byteLength(js)} B)`);
}
