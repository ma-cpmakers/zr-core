import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

const delRepo = (percorso: string) => fileURLToPath(new URL(`./${percorso}`, import.meta.url));

// I tre file della favicon alla radice della build, coi nomi che hanno in public/ di un frontend dopo `vendor:publish`: le
// pagine di prova li chiedono come li chiede un frontend (/favicon.ico, /favicon.svg, /apple-touch-icon.png).
const favicon = (): Plugin => ({
    name: 'zr-core:favicon-di-prova',
    generateBundle() {
        const file = {
            'favicon.svg': 'resources/zeiras/logos/zeiras-favicon.svg',
            'favicon.ico': 'resources/favicon/favicon.ico',
            'apple-touch-icon.png': 'resources/favicon/apple-touch-icon.png',
        };
        for (const [fileName, origine] of Object.entries(file)) {
            this.emitFile({ type: 'asset', fileName, source: readFileSync(delRepo(origine)) });
        }
    },
});

// Le pagine di prova della UAT (resources/demo): `npm run demo` le costruisce in dist/demo, `npx vite preview --config
// vite.demo.config.ts` le serve. Dieci ingressi: index.html (la `Cornice` montata dalla pagina, presa dall'ingresso di sempre),
// app.html (la stessa pagina, con la `Cornice` dell'ingresso per le app), layout.html (il layout della cornice sotto Inertia) e,
// dalla `v3.16.0`, staff.html (la cornice dello staff), dalla `v4.13.0`, cliente.html (la cornice del cliente) e, dalla `v5.1.0`,
// campo-file.html (il campo file con la zona di rilascio), dalla `v5.16.0` pubblica.html (l'aspetto delle pagine pubbliche) e, dalla voce 4258, schede.html (le
// schede che non scorrono di lato), dalla `v5.144.0`, ripetizione.html (la ripetizione di una data, il RecurrenceField) e, dalla `v5.145.0`, aggiungi.html (il campo «aggiungi una riga», l'AddField).
// Non entrano nel pacchetto. Con `ZR_PEZZI_ALTROVE=1 npm run demo` il pezzo della campanella va in una cartella dentro quella del
// JS d'ingresso (`assets/pezzi/`), come lo può mettere un frontend: è la build con cui si prova «Riprova» (README, «Le notifiche»).
// Con `ZR_INGRESSO_CON_CODA=1 npm run demo` la build ha la sola app.html, così la `Cornice` sta nel JS d'ingresso, e la pagina lo
// chiede con una coda (`?v=3`), come un frontend che serve i suoi file così: è l'altra forma di quella prova.
const conLaCoda = (): Plugin => ({
    name: 'zr-core:ingresso-con-la-coda',
    transformIndexHtml: { order: 'post', handler: (pagina) => pagina.replace(/(<script[^>]+src="[^"]+\.js)"/, '$1?v=3"') },
});
const solaLApp = (pagina: string) => !process.env.ZR_INGRESSO_CON_CODA || pagina === 'app.html';

export default defineConfig({
    plugins: [react(), favicon(), ...(process.env.ZR_INGRESSO_CON_CODA ? [conLaCoda()] : [])],
    root: 'resources/demo',
    base: './',
    build: {
        outDir: '../../dist/demo',
        emptyOutDir: true,
        // Il manifest, come quello di un modulo: `scripts/servi-demo.mjs` ci trova i file delle lingue da precaricare (dalla `v4.4.0`).
        manifest: true,
        rolldownOptions: {
            input: ['index.html', 'app.html', 'layout.html', 'staff.html', 'cliente.html', 'campo-file.html', 'pubblica.html', 'schede.html', 'ripetizione.html', 'aggiungi.html', 'campo-chiave.html'].filter(solaLApp).map((pagina) => delRepo(`resources/demo/${pagina}`)),
            output: process.env.ZR_PEZZI_ALTROVE
                ? { chunkFileNames: (pezzo) => `assets/${pezzo.name === 'campanella' ? 'pezzi/' : ''}[name]-[hash].js` }
                : {},
        },
    },
});
