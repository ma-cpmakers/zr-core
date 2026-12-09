import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// La sezione «Assistenti» (dalla v5.57.0, voce 4797) ha i suoi casi in assistenti-a-richiesta.test.tsx e assistenti-indirizzi.test.tsx.
// Dalla revisione (R7) ogni cornice di un modulo richiede lo stato al montaggio, e la risposta di un caso arriverebbe nella `fetch`
// finta del caso dopo: qui il pezzo non chiama la rotta.
vi.mock('../js/assistenti', () => ({ sezioneDellAssistente: async () => null }));

// Sprint 19 · T1 (voce #1669). La pagina di prova della `Cornice` com'è, caricata nel DOM finto con la sua query: sulle aziende
// che `?aziende=` sceglie, «Nuovo workspace» c'è solo dove la persona può creare un workspace nell'azienda del workspace dei dati,
// e un clic scrive in console l'indirizzo che la cornice aprirebbe. È ciò che le righe della UAT guardano in un browser: se i
// dati d'esempio non distinguessero chi può da chi è solo membro, quelle righe non proverebbero niente.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('la pagina di prova della Cornice e «Nuovo workspace»', () => {
    const fetchDiPrima = window.fetch;
    /** Le aziende di default coi loro workspace, come il selettore aperto le mostra. */
    const dueAziende = [
        ['UAT Acme', ['UAT Vendite', 'UAT Marketing']],
        ['UAT Beta Consulenze', ['UAT Ricerca e sviluppo dei nuovi prodotti internazionali']],
    ];

    beforeEach(() => {
        // La pagina legge la query e monta la cornice quando il modulo si carica: un modulo nuovo a ogni test.
        vi.resetModules();
        vi.spyOn(console, 'info').mockImplementation(() => {});
        vi.spyOn(console, 'error');
        document.body.innerHTML = '<div id="pagina"></div>';
    });

    afterEach(() => {
        // Prima si rimette tutto com'era, poi si guarda: se un caso ha scritto un errore, quelli dopo non devono partire col
        // `fetch` finto e con le spie di questo (sprint 19 · review, R10).
        const errori = vi.mocked(console.error).mock.calls.slice();
        vi.restoreAllMocks();
        // Le rotte finte della pagina prendono il posto di `fetch`.
        window.fetch = fetchDiPrima;
        document.body.innerHTML = '';
        expect(errori).toStrictEqual([]);
    });

    /** La pagina di prova caricata con quella query. */
    async function apri(query: string): Promise<void> {
        (window as unknown as { happyDOM: { setURL(url: string): void } }).happyDOM.setURL(`https://uat.example.com/${query}`);
        // Moduli nuovi, e con loro la memoria delle frasi delle notifiche e delle lingue: qui sono già arrivate, come a una seconda
        // apertura (in un browser sono file a richiesta: lo guarda la UAT, non questi casi, che contano i giri delle rotte finte).
        // Prima della pagina, dalla `v4.4.0`: una cornice in inglese o in spagnolo aspetta la sua lingua per disegnarsi.
        const { frasiInMemoria } = await import('../js/prove');
        await frasiInMemoria();
        await act(async () => {
            await import('./index');
        });
        // I pezzi a richiesta che la cornice chiede al montaggio: i rimedi e, nello stato ridotto, i testi degli avvisi.
        await act(() => vi.dynamicImportSettled());
    }

    function uno(selettore: string): HTMLElement | null {
        return document.querySelector<HTMLElement>(`#pagina ${selettore}`);
    }

    async function clic(elemento: Element | null): Promise<void> {
        expect(elemento).not.toBeNull();
        await act(async () => (elemento as HTMLElement).click());
    }

    /** Il selettore aperto: ogni azienda coi suoi workspace, nell'ordine in cui stanno. */
    function nelSelettore(): (string | string[])[][] {
        return [...document.querySelectorAll('#pagina .zr-ws-menu .zr-ws-group')].map((gruppo) => [
            gruppo.querySelector('.zr-ws-group-title')?.textContent ?? '',
            [...gruppo.querySelectorAll('.zr-ws-item .zr-nav-label')].map((voce) => voce.textContent ?? ''),
        ]);
    }

    /** Gli indirizzi che la pagina ha scritto in console al posto di aprirli. */
    function scritti(): unknown[][] {
        return vi.mocked(console.info).mock.calls.filter(([che]) => che === 'UAT naviga').map(([, ...indirizzo]) => indirizzo);
    }

    it.each([[''], ['?aziende=due'], ['?prodotto=pm'], ['?lingua=en&prodotto=crm']])('con «%s» il selettore ha «Nuovo workspace» in fondo, e un clic scrive in console la pagina di zr-home nel workspace dei dati (sprint 19 · T1.6)', async (query) => {
        await apri(query);

        expect(uno('.zr-ws-switch .zr-ws-company')?.textContent).toBe('UAT Acme');
        await clic(uno('.zr-ws-switch'));
        expect(nelSelettore()).toStrictEqual(dueAziende);
        expect(uno('.zr-ws-menu')?.lastElementChild?.className).toBe('zr-ws-item zr-ws-new');
        await clic(uno('.zr-ws-new'));
        expect(scritti()).toStrictEqual([['https://app.zeiras.com/w/uat-marketing/nuovo-workspace']]);
    });

    // Sprint 22 · T3 (voce #1716; seconda lettura della PR #31, S1). La pagina dà alla cornice gli stessi dati finché non
    // cambiano: qui lo dice il numero sulla campanella, letto dal DOM dopo che la pagina si è ridisegnata. Contare le scritte
    // di demo.tsx non basta: con `useMemo` e una dipendenza che cambia a ogni disegno le scritte sono le stesse, e il numero torna.
    it('dopo «Segna tutte come lette» un clic che naviga ridisegna la pagina e non rimette il numero sulla campanella (sprint 22 · T3.2)', async () => {
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
        try {
            const numero = () => uno('.zr-bell-count')?.textContent ?? null;
            // Le rotte finte rispondono dopo 800 ms.
            const risponde = () => act(async () => {
                await vi.advanceTimersByTimeAsync(800);
            });
            await apri('');

            expect(numero()).toBe('7');
            await clic(uno('.zr-bell'));
            await risponde();
            await clic(uno('.zr-notif .zr-pop-head button'));
            await risponde();
            expect(numero()).toBeNull();
            // Un clic che naviga: la prima notifica, «Nuova scheda», dallo sprint 24 (T3) apre la sua scheda, cioè la pagina di
            // prova scrive l'indirizzo e si ridisegna. È già letta: dallo sprint 53 (T3.1) il clic chiede la lettura anche per lei, e
            // apre alla risposta.
            await clic(uno('.zr-notif-list .zr-notif-item'));
            expect(scritti()).toStrictEqual([]);
            await risponde();
            expect(scritti()).toStrictEqual([['https://board.zeiras.com/w/uat-marketing/c/uat-scheda-1']]);
            expect(numero()).toBeNull();
        } finally {
            vi.useRealTimers();
        }
    });

    it('con «?aziende=membro» le aziende sono quelle di default e la persona è solo membro: «Nuovo workspace» non c\'è (sprint 19 · T1.6)', async () => {
        await apri('?aziende=membro');

        expect(uno('.zr-ws-switch .zr-ws-company')?.textContent).toBe('UAT Acme');
        await clic(uno('.zr-ws-switch'));
        expect(nelSelettore()).toStrictEqual(dueAziende);
        expect(uno('.zr-ws-menu')?.lastElementChild?.className).toBe('zr-ws-group');
        expect(uno('.zr-ws-new')).toBeNull();
    });

    it.each([['?aziende=nessuna'], ['?aziende=senza-corrente']])('con «%s» il workspace resta testo, e «Nuovo workspace» non c\'è (sprint 19 · T1.6)', async (query) => {
        await apri(query);

        expect(uno('.zr-workspace')?.textContent).toBe('UAT Marketing');
        expect(uno('.zr-ws-switch')).toBeNull();
        expect(uno('.zr-ws-new')).toBeNull();
    });

    // Sprint 24 · T2 (voce #1745): chi non ha accettato i documenti legali in vigore. Con `?accettazione=1` la pagina dà alla
    // cornice i dati ridotti, come la parte server; con `?accettazione=dopo` i dati sono quelli di sempre, e lo dicono le rotte finte.
    const moduli = () => [...(document.querySelector('#pagina .zr-nav .zr-nav-group')?.querySelectorAll('a.zr-nav-item .zr-nav-label') ?? [])].map((voce) => voce.textContent);

    it.each([['?accettazione=1'], ['?accettazione=1&prodotto=pm']])('con «%s» la cornice è ridotta: solo la Dashboard nel menu Moduli, nessun numero sulla campanella, l\'avviso sopra il contenuto della pagina, che resta, e un clic sul pulsante scrive in console la pagina dell\'accettazione (sprint 24 · T2.1, T2.3)', async (query) => {
        await apri(query);

        expect(moduli()).toStrictEqual(['Dashboard']);
        expect([uno('.zr-product-switch'), uno('.zr-bell-count')]).toStrictEqual([null, null]);
        expect(uno('main .zr-alert strong')?.textContent).toBe('Ci sono documenti da accettare');
        expect(uno('main #uat-scelte')).not.toBeNull();
        await clic(uno('main .zr-alert button'));
        expect(scritti()).toStrictEqual([[`https://app.zeiras.com/legale/accetta?ritorno=${encodeURIComponent(`https://uat.example.com/${query}`)}`]]);
    });

    // Sprint 29 · T3 (voce #1865): è ciò che la riga 3 della UAT guarda in un browser. Con `?frasi=1` il pannello ha tre notifiche
    // di Project Management: la prima dice chi e che cosa in una riga sola, la seconda solo chi, la terza il titolo col nome sotto.
    it.each([
        ['?frasi=1', [['\u{2068}Marta Rossi\u{2069} ha modificato la scheda «\u{2068}UAT Preparare il lancio\u{2069}»', null], ['\u{2068}Bruno Neri\u{2069} ha eliminato una scheda', null], ['Scheda modificata', 'UAT Rivedere il piano editoriale']]],
        ['?frasi=1&lingua=en', [['\u{2068}Marta Rossi\u{2069} changed the card “\u{2068}UAT Preparare il lancio\u{2069}”', null], ['\u{2068}Bruno Neri\u{2069} deleted a card', null], ['Card changed', 'UAT Rivedere il piano editoriale']]],
        ['?frasi=1&lingua=es', [['\u{2068}Marta Rossi\u{2069} ha modificado la tarjeta «\u{2068}UAT Preparare il lancio\u{2069}»', null], ['\u{2068}Bruno Neri\u{2069} ha eliminado una tarjeta', null], ['Tarjeta modificada', 'UAT Rivedere il piano editoriale']]],
    ])('con «%s», aperta la campanella, tre righe di Project Management: chi e che cosa senza riga di sotto, solo chi, e senza chi il titolo col nome sotto (sprint 29 · T3.1)', async (query, attese) => {
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
        try {
            await apri(query);
            await clic(uno('.zr-bell'));
            // Le rotte finte rispondono dopo 800 ms.
            await act(async () => {
                await vi.advanceTimersByTimeAsync(800);
            });

            const righe = [...document.querySelectorAll('#pagina .zr-notif-list .zr-notif-item')].map((voce) => [voce.querySelector('.zr-notif-title')?.textContent ?? null, voce.querySelector('.zr-notif-sub')?.textContent ?? null]);
            expect(righe.slice(2, 5)).toStrictEqual(attese);
        } finally {
            vi.useRealTimers();
        }
    });

    it('con «?accettazione=dopo» la pagina è quella di sempre finché una rotta non risponde: aperta la campanella la cornice passa allo stato ridotto, e il pannello ha la frase, non l\'errore di caricamento (sprint 24 · T2.5)', async () => {
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
        try {
            await apri('?accettazione=dopo&prodotto=pm');
            expect([uno('.zr-product-switch') !== null, uno('.zr-bell-count')?.textContent, uno('main .zr-alert')]).toStrictEqual([true, '7', null]);

            await clic(uno('.zr-bell'));
            // Le rotte finte rispondono dopo 800 ms.
            await act(async () => {
                await vi.advanceTimersByTimeAsync(800);
            });
            await act(() => vi.dynamicImportSettled());
            expect(moduli()).toStrictEqual(['Dashboard']);
            expect([uno('.zr-product-switch'), uno('.zr-bell-count')]).toStrictEqual([null, null]);
            expect(uno('main .zr-alert strong')?.textContent).toBe('Ci sono documenti da accettare');
            expect(uno('.zr-notif .zr-notif-state p')?.textContent).toBe('Non disponibile finché non accetti i documenti.');
            expect(uno('main #uat-scelte')).not.toBeNull();
        } finally {
            vi.useRealTimers();
        }
    });

    // Sprint 28 · T5.2 (seconda lettura della PR #60, S4). Con `?senza_moduli=1` nei dati di prova nessun modulo è attivo, e lo
    // dice l'invito della ricerca, che nomina i soli membri: senza il ramo dei dati di prova nominerebbe le schede di Project
    // Management, e con `?crm_attivo=1` anche le fonti del CRM. `senza_moduli` vince sugli altri due parametri: con `?senza_crm=1`
    // il CRM resta com'è nei dati di prova, e nel menu Moduli non è «in arrivo».
    const inArrivo = () => [...document.querySelectorAll('#pagina .zr-nav a.zr-nav-item.is-soon .zr-nav-label')].map((voce) => voce.textContent);

    it.each([['?senza_moduli=1'], ['?senza_moduli=1&crm_attivo=1'], ['?senza_moduli=1&senza_crm=1']])('con «%s» nessun modulo è attivo: l\'invito della ricerca nomina i soli membri (sprint 28 · T5.2)', async (query) => {
        await apri(query);

        await act(async () => uno('.zr-search input')?.focus());
        expect(uno('.zr-search-note')?.textContent).toBe('Cerca membri: scrivi almeno 2 caratteri.');
        expect(inArrivo()).not.toContain('CRM');
    });

    it.each([
        ['', 'Cerca schede, board, aree e membri: scrivi almeno 2 caratteri.', false],
        ['?senza_crm=1', 'Cerca schede, board, aree e membri: scrivi almeno 2 caratteri.', true],
    ])('senza `?senza_moduli`, con «%s», l\'invito nomina anche le fonti di Project Management, e il CRM è in arrivo solo con `?senza_crm=1`: i casi di sopra non sono verdi da soli (sprint 28 · T5.2)', async (query, invito, crmInArrivo) => {
        await apri(query);

        await act(async () => uno('.zr-search input')?.focus());
        expect(uno('.zr-search-note')?.textContent).toBe(invito);
        expect(inArrivo().includes('CRM')).toBe(crmInArrivo);
    });

    it('con «?rimedi=1» la pagina ha un dialogo e un pannello di dettaglio da aprire, e il dialogo si apre anche da dentro il pannello (sprint 30 · T4)', async () => {
        await apri('?rimedi=1');
        const pulsante = (testo: string, dentro = '#uat-rimedi') => [...document.querySelectorAll<HTMLElement>(`#pagina ${dentro} button`)].find((uno) => uno.textContent === testo) ?? null;
        expect([uno('.zr-detail'), uno('.zr-scrim')]).toStrictEqual([null, null]);

        await clic(pulsante('UAT apri il pannello'));
        expect(uno('.zr-detail [aria-label="UAT titolo"]')).not.toBeNull();
        expect(uno('.zr-scrim')).toBeNull();

        await clic(pulsante('UAT apri il dialogo', '.zr-detail'));
        expect(uno('.zr-scrim:not(.is-inline) > .zr-dialog [aria-label="UAT nome"]')).not.toBeNull();
        // Tutti e due aperti, uno sopra l'altro: è la prova di T4.4.
        expect(uno('.zr-detail')).not.toBeNull();

        await clic(pulsante('UAT annulla', '.zr-dialog'));
        expect(uno('.zr-scrim')).toBeNull();
        expect(uno('.zr-detail')).not.toBeNull();
    });

    it('con «?rimedi=1&iframe=0» il dialogo ha in fondo un riquadro largo e alto zero; «UAT attendi» apre un dialogo senza pulsanti che si chiude da sé, e «UAT attendi e poi fatto» al suo posto ne apre uno con la «×» (sprint 32 · T5)', async () => {
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
        try {
            await apri('?rimedi=1&iframe=0');
            const pulsante = (testo: string) => [...document.querySelectorAll<HTMLElement>('#pagina #uat-rimedi button')].find((uno) => uno.textContent === testo) ?? null;
            const titolo = () => uno('.zr-dialog h2')?.textContent ?? null;
            const dopoQuattroSecondi = async () => act(async () => {
                await vi.advanceTimersByTimeAsync(4000);
            });

            await clic(pulsante('UAT apri il dialogo'));
            const ultimo = [...document.querySelectorAll('.zr-dialog button, .zr-dialog input, .zr-dialog iframe')].pop();
            expect([ultimo?.tagName, ultimo?.getAttribute('width'), ultimo?.getAttribute('height')]).toStrictEqual(['IFRAME', '0', '0']);
            await clic(pulsante('UAT annulla'));

            await clic(pulsante('UAT attendi'));
            expect([titolo(), document.querySelectorAll('.zr-dialog button, .zr-dialog input, .zr-dialog a').length]).toStrictEqual(['UAT attendi', 0]);
            await dopoQuattroSecondi();
            expect(uno('.zr-scrim')).toBeNull();

            await clic(pulsante('UAT attendi e poi fatto'));
            expect(titolo()).toBe('UAT attendi');
            await dopoQuattroSecondi();
            expect([titolo(), document.querySelectorAll('.zr-dialog').length, uno('.zr-dialog-head button')?.getAttribute('aria-label')]).toStrictEqual(['UAT fatto', 1, 'Chiudi']);
        } finally {
            vi.useRealTimers();
        }
    });

    it('con «?rimedi=1», senza `iframe`, il dialogo non ha un riquadro (sprint 32 · T5)', async () => {
        await apri('?rimedi=1');
        await clic([...document.querySelectorAll<HTMLElement>('#pagina #uat-rimedi button')].find((uno) => uno.textContent === 'UAT apri il dialogo') ?? null);
        expect(uno('.zr-dialog')).not.toBeNull();
        expect(uno('.zr-dialog iframe')).toBeNull();
    });

    it.each([[''], ['?prodotto=pm']])('con «%s» la prova dei rimedi non c\'è (sprint 30 · T4)', async (query) => {
        await apri(query);
        expect(uno('.zr-shell')).not.toBeNull();
        expect(uno('#uat-rimedi')).toBeNull();
    });
});
