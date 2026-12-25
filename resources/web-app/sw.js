// Il service worker comune dei moduli di Zeiras (voce 5646): lo dà il pacchetto, a /sw.js, con la versione al posto del segnaposto
// (cambia coi testi e col foglio della pagina «senza rete», e con questo file). In cache vanno solo i file della build, che hanno
// l'impronta nel nome, e la pagina «senza rete». Una navigazione va sempre alla rete, e se la rete non risponde arriva quella
// pagina; tutto il resto (le visite di Inertia, le chiamate della cornice, le richieste che non sono GET) non passa di qui.
const CACHE = 'zr-core-__VERSIONE__';
const SENZA_RETE = '/zr-core/senza-rete';

self.addEventListener('install', (evento) => {
    evento.waitUntil(caches.open(CACHE).then((cache) => cache.add(new Request(SENZA_RETE, { cache: 'reload' }))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (evento) => {
    evento.waitUntil(
        caches.keys()
            .then((nomi) => Promise.all(nomi.filter((nome) => nome.startsWith('zr-core-') && nome !== CACHE).map((nome) => caches.delete(nome))))
            .then(() => self.clients.claim()),
    );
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
    if (indirizzo.pathname.startsWith('/build/') && indirizzo.search === '') {
        evento.respondWith(
            caches.open(CACHE).then((cache) =>
                cache.match(richiesta).then((tenuta) =>
                    tenuta ||
                    fetch(richiesta).then((risposta) => {
                        if (risposta.ok && risposta.type === 'basic') cache.put(richiesta, risposta.clone());
                        return risposta;
                    }),
                ),
            ),
        );
    }
});
