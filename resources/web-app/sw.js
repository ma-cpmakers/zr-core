// Il service worker comune dei moduli di Zeiras (voce 5646): lo dà il pacchetto, a /sw.js, con la versione e il foglio al posto dei
// segnaposti (la versione cambia coi testi e col foglio della pagina «senza rete», e con questo file). In cache vanno solo i file della
// build che hanno l'impronta nel nome (/build/assets/), al più TENUTI, e la pagina «senza rete» col suo foglio. Una navigazione va
// sempre alla rete, e se la rete non risponde arriva quella pagina; tutto il resto (le visite di Inertia, le chiamate della cornice,
// le richieste che non sono GET) non passa di qui.
const CACHE = 'zr-core-__VERSIONE__';
const SENZA_RETE = '/zr-core/senza-rete';
const FOGLIO = '__FOGLIO__';
const TENUTI = 80;

// Una risposta rinviata (un portale della rete, un proxy) non è la pagina: l'installazione fallisce e riprova alla visita dopo.
const prendi = (indirizzo) => fetch(new Request(indirizzo, { cache: 'reload' })).then((risposta) => {
    if (!risposta.ok || risposta.redirected) throw new Error(indirizzo);
    return [indirizzo, risposta];
});

self.addEventListener('install', (evento) => {
    evento.waitUntil(
        Promise.all([prendi(SENZA_RETE), prendi(FOGLIO)])
            .then((prese) => caches.open(CACHE).then((cache) => Promise.all(prese.map(([indirizzo, risposta]) => cache.put(indirizzo, risposta)))))
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener('activate', (evento) => {
    evento.waitUntil(
        caches.keys()
            .then((nomi) => Promise.all(nomi.filter((nome) => nome.startsWith('zr-core-') && nome !== CACHE).map((nome) => caches.delete(nome))))
            .then(() => self.clients.claim()),
    );
});

// I file della build di un deploy vecchio escono per primi: la cache tiene gli ultimi TENUTI.
const pota = (cache) => cache.keys().then((chiavi) => {
    const build = chiavi.filter((chiave) => new URL(chiave.url).pathname.startsWith('/build/'));
    return Promise.all(build.slice(0, Math.max(0, build.length - TENUTI)).map((chiave) => cache.delete(chiave)));
});

self.addEventListener('fetch', (evento) => {
    const richiesta = evento.request;
    if (richiesta.method !== 'GET') return;
    const indirizzo = new URL(richiesta.url);
    if (indirizzo.origin !== self.location.origin) return;
    if (richiesta.mode === 'navigate') {
        evento.respondWith(fetch(richiesta).catch(() => caches.open(CACHE).then((cache) => cache.match(SENZA_RETE)).then((pagina) => pagina || Response.error())));
        return;
    }
    if (indirizzo.pathname + indirizzo.search === FOGLIO) {
        evento.respondWith(caches.open(CACHE).then((cache) => cache.match(FOGLIO)).then((tenuto) => tenuto || fetch(richiesta)));
        return;
    }
    if (indirizzo.pathname.startsWith('/build/assets/') && indirizzo.search === '') {
        evento.respondWith(
            caches.open(CACHE).then((cache) =>
                cache.match(richiesta).then((tenuta) =>
                    tenuta ||
                    fetch(richiesta).then((risposta) => {
                        // Solo un 200 vero della build: non un 206, non un rinvio, non la pagina HTML di una rotta di ripiego.
                        const html = (risposta.headers.get('Content-Type') || '').startsWith('text/html');
                        if (risposta.status === 200 && risposta.type === 'basic' && !risposta.redirected && !html) {
                            evento.waitUntil(cache.put(richiesta, risposta.clone()).then(() => pota(cache)).catch(() => 0));
                        }
                        return risposta;
                    }),
                ),
            ),
        );
    }
});
