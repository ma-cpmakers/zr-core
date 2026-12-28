import { beforeEach, describe, expect, it, vi } from 'vitest';
import { contaCopie, leggiCopia, salvaCopia } from './copie';
import { avviaLaPaginaDelleCopie, rispostaAlMessaggio } from './pagina-delle-copie';

// Voce #5955, T1.2: la pagina /zr/copie, registrata dal pacchetto in ogni modulo e senza dati della persona, risponde con
// postMessage ai soli conteggi per tipo e alla cancellazione di un elenco di id. Controlla l'origine (l'elenco esatto delle
// origini dei moduli dal registro, niente jolly) e la forma del messaggio. Deve fallire se: risponde a un'origine fuori elenco
// o a un messaggio di forma diversa, o la risposta porta il testo di una copia.

const ANNA = 'impronta-anna';
const BRUNO = 'impronta-bruno';
const ORA = Date.UTC(2026, 11, 28, 19, 0, 0);
const ORIGINI = ['https://app.zeiras.com', 'https://board.zeiras.com'];

beforeEach(() => {
    localStorage.clear();
});

function conta(persona: string = ANNA): Record<string, unknown> {
    return { zr: 'copie', richiesta: 'r1', azione: 'conta', persona };
}

describe('pagina /zr/copie: a chi risponde e cosa (voce 5955, T1.2)', () => {
    it('P1: il conto per tipo della persona del messaggio, senza il testo di nessuna copia', () => {
        salvaCopia(ANNA, { id: 'board:nota:1', tipo: 'esito_da_controllare', testo: 'Testo riservato di Anna' }, ORA);
        salvaCopia(ANNA, { id: 'board:nota:2', tipo: 'non_partita', testo: 'Altro testo riservato' }, ORA);
        salvaCopia(BRUNO, { id: 'board:nota:3', tipo: 'non_partita', testo: 'Testo di Bruno' }, ORA);

        const risposta = rispostaAlMessaggio(conta(), 'https://board.zeiras.com', ORIGINI, ORA + 1000);

        expect(risposta).toEqual({ zr: 'copie', richiesta: 'r1', conto: { esito_da_controllare: 1, non_partita: 1 } });
        expect(JSON.stringify(risposta)).not.toMatch(/riservat|Bruno|board:nota/);
    });

    it('P2: un conto non noto resta non noto (null), mai zero', () => {
        localStorage.setItem('zr-copia:rotta', '{non si legge');

        expect(rispostaAlMessaggio(conta(), 'https://app.zeiras.com', ORIGINI, ORA)).toEqual({ zr: 'copie', richiesta: 'r1', conto: null });
    });

    it.each([
        ['un\u2019altra origine Zeiras che non è nell\u2019elenco', 'https://crm.zeiras.com'],
        ['un host che comincia come uno dell\u2019elenco', 'https://app.zeiras.com.esempio.it'],
        ['la stessa origine in http', 'http://app.zeiras.com'],
        ['un\u2019altra porta', 'https://app.zeiras.com:8443'],
        ['l\u2019origine nulla di un riquadro isolato', 'null'],
        ['un sottodominio', 'https://x.app.zeiras.com'],
    ])('P3: niente risposta da %s', (_nome, origine) => {
        salvaCopia(ANNA, { id: 'board:nota:1', tipo: 'non_partita', testo: 'Testo' }, ORA);

        expect(rispostaAlMessaggio(conta(), origine, ORIGINI, ORA)).toBeNull();
        expect(rispostaAlMessaggio({ zr: 'copie', richiesta: 'r1', azione: 'togli', persona: ANNA, ids: ['board:nota:1'] }, origine, ORIGINI, ORA)).toBeNull();
        expect(leggiCopia(ANNA, 'board:nota:1', ORA)).not.toBeNull();
    });

    it('P4: un elenco con un jolly non vale per nessuna origine', () => {
        expect(rispostaAlMessaggio(conta(), 'https://app.zeiras.com', ['*'], ORA)).toBeNull();
        expect(rispostaAlMessaggio(conta(), 'https://app.zeiras.com', ['https://*.zeiras.com'], ORA)).toBeNull();
    });

    it.each([
        ['un testo', 'conta'],
        ['null', null],
        ['un elenco', [conta()]],
        ['senza zr', { richiesta: 'r1', azione: 'conta', persona: ANNA }],
        ['zr diverso', { zr: 'copia', richiesta: 'r1', azione: 'conta', persona: ANNA }],
        ['senza richiesta', { zr: 'copie', azione: 'conta', persona: ANNA }],
        ['richiesta non testo', { zr: 'copie', richiesta: 1, azione: 'conta', persona: ANNA }],
        ['richiesta vuota', { zr: 'copie', richiesta: '', azione: 'conta', persona: ANNA }],
        ['richiesta troppo lunga', { zr: 'copie', richiesta: 'r'.repeat(65), azione: 'conta', persona: ANNA }],
        ['azione sconosciuta', { zr: 'copie', richiesta: 'r1', azione: 'leggi', persona: ANNA }],
        ['senza persona', { zr: 'copie', richiesta: 'r1', azione: 'conta' }],
        ['persona vuota', { zr: 'copie', richiesta: 'r1', azione: 'conta', persona: '' }],
        ['una chiave in più', { ...conta(), id: 'board:nota:1' }],
        ['conta con ids', { ...conta(), ids: [] }],
        ['togli senza ids', { zr: 'copie', richiesta: 'r1', azione: 'togli', persona: ANNA }],
        ['togli con ids non elenco', { zr: 'copie', richiesta: 'r1', azione: 'togli', persona: ANNA, ids: 'board:nota:1' }],
        ['togli con un id non testo', { zr: 'copie', richiesta: 'r1', azione: 'togli', persona: ANNA, ids: ['board:nota:1', 7] }],
        ['togli con troppi id', { zr: 'copie', richiesta: 'r1', azione: 'togli', persona: ANNA, ids: Array.from({ length: 501 }, (_v, i) => `board:nota:${i}`) }],
    ])('P5: niente risposta e niente tolto a un messaggio di forma diversa: %s', (_nome, dati) => {
        salvaCopia(ANNA, { id: 'board:nota:1', tipo: 'non_partita', testo: 'Testo' }, ORA);

        expect(rispostaAlMessaggio(dati, 'https://app.zeiras.com', ORIGINI, ORA)).toBeNull();
        expect(leggiCopia(ANNA, 'board:nota:1', ORA)).not.toBeNull();
    });

    it('P6: togli toglie le copie dell\u2019elenco della persona, non le altre né quelle di un\u2019altra persona', () => {
        salvaCopia(ANNA, { id: 'board:nota:1', tipo: 'esito_da_controllare', testo: 'Uno' }, ORA);
        salvaCopia(ANNA, { id: 'board:nota:2', tipo: 'non_partita', testo: 'Due' }, ORA);
        salvaCopia(BRUNO, { id: 'board:nota:3', tipo: 'non_partita', testo: 'Tre' }, ORA);

        const risposta = rispostaAlMessaggio(
            { zr: 'copie', richiesta: 'r2', azione: 'togli', persona: ANNA, ids: ['board:nota:1', 'board:nota:3', 'board:nota:9'] },
            'https://app.zeiras.com',
            ORIGINI,
            ORA,
        );

        expect(risposta).toEqual({ zr: 'copie', richiesta: 'r2', tolte: true });
        expect(leggiCopia(ANNA, 'board:nota:1', ORA)).toBeNull();
        expect(leggiCopia(ANNA, 'board:nota:2', ORA)).not.toBeNull();
        expect(leggiCopia(BRUNO, 'board:nota:3', ORA)).not.toBeNull();
        expect(contaCopie(ANNA, ORA)).toEqual({ esito_da_controllare: 0, non_partita: 1 });
    });
});

describe('pagina /zr/copie: avvio dalla pagina (voce 5955, T1.2)', () => {
    function pagina(origini: string | null): { finestra: Window; ascolta: (e: MessageEvent) => void } {
        const radice = document.createElement('html');
        if (origini !== null) {
            radice.setAttribute('data-origini', origini);
        }
        let ascolta: (e: MessageEvent) => void = () => undefined;
        const finestra = {
            document: { documentElement: radice },
            addEventListener: (tipo: string, f: (e: MessageEvent) => void) => {
                if (tipo === 'message') {
                    ascolta = f;
                }
            },
        } as unknown as Window;
        avviaLaPaginaDelleCopie(finestra);

        return { finestra, ascolta: (e) => ascolta(e) };
    }

    it('P7: risponde a chi ha scritto, con la sua origine come destinazione, coi soli dati del conto', () => {
        const { ascolta } = pagina(JSON.stringify(ORIGINI));
        const postMessage = vi.fn();

        ascolta({ data: conta(), origin: 'https://board.zeiras.com', source: { postMessage } } as unknown as MessageEvent);

        expect(postMessage).toHaveBeenCalledTimes(1);
        expect(postMessage.mock.calls[0]?.[0]).toMatchObject({ zr: 'copie', richiesta: 'r1' });
        expect(postMessage.mock.calls[0]?.[1]).toBe('https://board.zeiras.com');
    });

    it.each([
        ['senza l\u2019elenco', null],
        ['con un elenco che non si legge', '{'],
        ['con un elenco che non è di testi', '[1]'],
    ])('P8: %s delle origini non risponde a nessuno', (_nome, origini) => {
        const { ascolta } = pagina(origini);
        const postMessage = vi.fn();

        ascolta({ data: conta(), origin: 'https://board.zeiras.com', source: { postMessage } } as unknown as MessageEvent);

        expect(postMessage).not.toHaveBeenCalled();
    });

    it('P9: da un\u2019origine fuori elenco non risponde', () => {
        const { ascolta } = pagina(JSON.stringify(ORIGINI));
        const postMessage = vi.fn();

        ascolta({ data: conta(), origin: 'https://crm.zeiras.com', source: { postMessage } } as unknown as MessageEvent);

        expect(postMessage).not.toHaveBeenCalled();
    });
});
