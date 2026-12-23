import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as dallIngresso from './index';
import * as dallIngressoDelleApp from './app';
import { CampoChiave, type CampoChiaveProps } from './campo-chiave';
import italiano from '../lingue/campo-chiave/it.json';
import spagnolo from '../lingue/campo-chiave/es.json';
import inglese from '../lingue/campo-chiave/en.json';

// Voce 5559 (AI Board, fetta F2; Decisione 46589 di zr-pm-ac): la chiave mostrata una volta, col pulsante «Copia». Provvisoria e
// dichiarata come il CampoFile: coi soli pezzi del design system, finché il design system non porta il suo.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const CHIAVE = 'zg_9fK2mQ7xVb4LpT8sWn3RcY6hJd1EuA5o';

let pagina: HTMLDivElement;
let radice: Root;

beforeEach(() => {
    document.documentElement.lang = 'it';
    pagina = document.createElement('div');
    document.body.append(pagina);
    radice = createRoot(pagina);
});

afterEach(() => {
    act(() => radice.unmount());
    pagina.remove();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    window.getSelection()?.removeAllRanges();
});

const disegna = (props: Partial<CampoChiaveProps> = {}) => act(() => radice.render(<CampoChiave label="Chiave dell'agente" chiave={CHIAVE} {...props} />));
const chiave = () => pagina.querySelector<HTMLElement>('[data-chiave]')!;
const copia = () => pagina.querySelector<HTMLButtonElement>('[data-copia-chiave]')!;
const regione = () => pagina.querySelector<HTMLElement>('[aria-live="polite"]')!;
const errore = () => pagina.querySelector<HTMLElement>('.zr-field-msg.is-error');
const testo = (): typeof inglese => ({ it: italiano, es: spagnolo, en: inglese })[document.documentElement.lang as 'it'] ?? inglese;
/** Gli appunti finti: `scrivi` risolve o rifiuta come chiede il caso. */
const appunti = (scrivi: (testo: string) => Promise<void>) => {
    const writeText = vi.fn(scrivi);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });

    return writeText;
};
const clicca = async () => {
    await act(async () => {
        copia().click();
    });
};

describe('T1.1 la chiave intera, in sola lettura, con l’avviso legato al campo', () => {
    it('mostra la chiave intera e l’avviso «non verrà più mostrata», letto col campo', () => {
        disegna();
        expect(chiave().textContent).toBe(CHIAVE);
        expect(chiave().getAttribute('role')).toBe('textbox');
        expect(chiave().getAttribute('aria-readonly')).toBe('true');
        const descritto = (chiave().getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent ?? '');
        expect(descritto.join(' ')).toContain(testo().once);
        const etichetta = document.getElementById(chiave().getAttribute('aria-labelledby') ?? '');
        expect(etichetta?.textContent).toBe("Chiave dell'agente");
    });

    it('la chiave va a capo invece di tagliarsi', () => {
        disegna();
        expect(chiave().style.overflowWrap).toBe('anywhere');
        expect(chiave().style.overflow).not.toBe('hidden');
    });
});

describe('T1.2 «Copia» mette negli appunti esattamente la chiave e lo annuncia', () => {
    it('negli appunti la chiave senza niente in più; il pulsante dice «Copiata»; la regione live lo annuncia', async () => {
        const writeText = appunti(async () => undefined);
        disegna({ chiave: `${CHIAVE}` });
        await clicca();
        expect(writeText).toHaveBeenCalledTimes(1);
        expect(writeText).toHaveBeenCalledWith(CHIAVE);
        expect(copia().textContent).toContain(testo().copied);
        expect(regione().textContent).toBe(testo().copiedNotice);
        expect(errore()).toBeNull();
    });

    it('una seconda copia si annuncia di nuovo', async () => {
        appunti(async () => undefined);
        disegna();
        await clicca();
        const primo = regione().firstElementChild;
        await clicca();
        expect(regione().textContent).toBe(testo().copiedNotice);
        expect(regione().firstElementChild).not.toBe(primo);
    });

    it('chi lo usa sa che è stata copiata', async () => {
        appunti(async () => undefined);
        const onCopy = vi.fn();
        disegna({ onCopy });
        await clicca();
        expect(onCopy).toHaveBeenCalledTimes(1);
    });
});

describe('T1.3 gli appunti rifiutano: l’errore si vede, si annuncia, e la chiave resta selezionata', () => {
    it('una scrittura rifiutata dà l’errore e seleziona la chiave', async () => {
        appunti(async () => {
            throw new Error('NotAllowedError');
        });
        const onCopy = vi.fn();
        disegna({ onCopy });
        await clicca();
        expect(errore()?.textContent).toContain(testo().copyFailed);
        expect(regione().textContent).toBe(testo().copyFailed);
        expect(window.getSelection()?.toString()).toBe(CHIAVE);
        expect(copia().textContent).not.toContain(testo().copied);
        expect(onCopy).not.toHaveBeenCalled();
        // L'errore si legge anche col pulsante e col campo.
        expect(copia().getAttribute('aria-describedby')).toContain(errore()!.id);
        expect(chiave().getAttribute('aria-describedby')).toContain(errore()!.id);
    });

    it('senza gli appunti (pagina non sicura) è lo stesso errore', async () => {
        vi.stubGlobal('navigator', { ...navigator, clipboard: undefined });
        disegna();
        await clicca();
        expect(errore()?.textContent).toContain(testo().copyFailed);
        expect(window.getSelection()?.toString()).toBe(CHIAVE);
    });

    it('dopo l’errore una copia riuscita lo toglie', async () => {
        let riesce = false;
        appunti(async () => {
            if (!riesce) {
                throw new Error('NotAllowedError');
            }
        });
        disegna();
        await clicca();
        riesce = true;
        await clicca();
        expect(errore()).toBeNull();
        expect(regione().textContent).toBe(testo().copiedNotice);
    });
});

describe('T1.4 al tocco e da tastiera', () => {
    it('il campo è alto almeno 44 px e il pulsante è il Button del design system, coi suoi 44 px al tocco', () => {
        disegna();
        expect(chiave().style.minHeight).toBe('44px');
        expect(copia().classList.contains('zr-btn')).toBe(true);
        expect(copia().getAttribute('type')).toBe('button');
    });

    it('Tab arriva alla chiave e poi a «Copia»', () => {
        disegna();
        expect(chiave().tabIndex).toBe(0);
        expect(copia().tabIndex).not.toBe(-1);
        expect(copia().disabled).toBe(false);
    });
});

describe('T1.5 la chiave non resta da nessuna parte', () => {
    it('niente storage, niente console; smontato, la chiave non c’è più', async () => {
        localStorage.clear();
        sessionStorage.clear();
        const console_ = (['log', 'info', 'warn', 'error', 'debug'] as const).map((m) => vi.spyOn(console, m));
        appunti(async () => undefined);
        disegna();
        await clicca();
        act(() => radice.unmount());
        radice = createRoot(pagina);
        expect(localStorage.length).toBe(0);
        expect(sessionStorage.length).toBe(0);
        expect(location.href).not.toContain(CHIAVE);
        expect(document.body.innerHTML).not.toContain(CHIAVE);
        for (const spia of console_) {
            expect(spia.mock.calls.flat().map(String).join(' ')).not.toContain(CHIAVE);
        }
    });

    // Revisione di sicurezza della PR 395, rilievo 3: anche la copia rifiutata non lascia la chiave da nessuna parte.
    it('con gli appunti che rifiutano: niente storage, niente cookie, niente console', async () => {
        localStorage.clear();
        sessionStorage.clear();
        const console_ = (['log', 'info', 'warn', 'error', 'debug'] as const).map((m) => vi.spyOn(console, m));
        appunti(async () => {
            throw new Error('NotAllowedError');
        });
        disegna();
        await clicca();
        expect(errore()).not.toBeNull();
        expect(localStorage.length).toBe(0);
        expect(sessionStorage.length).toBe(0);
        expect(document.cookie).not.toContain(CHIAVE);
        expect(location.href).not.toContain(CHIAVE);
        for (const spia of console_) {
            expect(spia.mock.calls.flat().map(String).join(' ')).not.toContain(CHIAVE);
        }
    });

    // Revisione di sicurezza della PR 395, rilievo 1: la chiave non passa dal traduttore del browser né dal correttore.
    it('la chiave non si traduce e non si corregge', () => {
        disegna();
        expect(chiave().getAttribute('translate')).toBe('no');
        expect(chiave().getAttribute('spellcheck')).toBe('false');
    });
});

describe('T1.6 lingue, ingressi', () => {
    it('le tre lingue hanno le stesse chiavi, tutte piene', () => {
        const chiavi = Object.keys(inglese).sort();
        for (const lingua of [italiano, spagnolo]) {
            expect(Object.keys(lingua).sort()).toEqual(chiavi);
        }
        for (const lingua of [italiano, spagnolo, inglese]) {
            for (const valore of Object.values(lingua)) {
                expect(valore.trim()).not.toBe('');
            }
        }
    });

    it.each([
        ['es', spagnolo],
        ['en', inglese],
        ['de', inglese],
    ])('in %s i testi sono quelli della sua lingua (l’inglese se zr-core non la ha)', (lingua, testi) => {
        document.documentElement.lang = lingua;
        disegna();
        expect(copia().textContent).toContain(testi.copy);
        expect(pagina.textContent).toContain(testi.once);
    });

    it('i testi di `labels` vincono, chiave per chiave', () => {
        disegna({ labels: { copy: 'Copia la chiave', once: '' } });
        expect(copia().textContent).toContain('Copia la chiave');
        expect(pagina.textContent).toContain(italiano.once);
    });

    it('esce dai due ingressi', () => {
        expect(dallIngresso.CampoChiave).toBe(CampoChiave);
        expect(dallIngressoDelleApp.CampoChiave).toBe(CampoChiave);
    });
});

describe('Revisione della PR 395: i casi al bordo', () => {
    it('senza chiave «Copia» non si preme: gli appunti restano com’erano, niente «Copiata»', async () => {
        const writeText = appunti(() => Promise.resolve());
        const onCopy = vi.fn();
        disegna({ chiave: '', onCopy });
        expect(copia().disabled).toBe(true);
        await clicca();
        expect(writeText).not.toHaveBeenCalled();
        expect(onCopy).not.toHaveBeenCalled();
        expect(copia().textContent).toBe(testo().copy);
    });

    it('una chiave nuova torna a «Copia», e l’errore di prima sparisce', async () => {
        appunti(() => Promise.resolve());
        disegna();
        await clicca();
        expect(copia().textContent).toBe(testo().copied);
        disegna({ chiave: 'zg_un_altra_chiave' });
        expect(copia().textContent).toBe(testo().copy);
        appunti(() => Promise.reject(new Error('no')));
        await clicca();
        expect(errore()).not.toBeNull();
        disegna({ chiave: 'zg_la_terza' });
        expect(errore()).toBeNull();
    });

    it('la chiave cambiata mentre si scriveva non si segna copiata', async () => {
        let finisci = () => undefined as void;
        appunti(() => new Promise<void>((r) => { finisci = r; }));
        const onCopy = vi.fn();
        disegna({ onCopy });
        await clicca();
        disegna({ chiave: 'zg_un_altra_chiave', onCopy });
        await act(async () => finisci());
        expect(copia().textContent).toBe(testo().copy);
        expect(onCopy).not.toHaveBeenCalled();
    });

    it('smontato mentre si scriveva, chi lo usa non viene chiamato', async () => {
        let finisci = () => undefined as void;
        appunti(() => new Promise<void>((r) => { finisci = r; }));
        const onCopy = vi.fn();
        disegna({ onCopy });
        await clicca();
        act(() => radice.render(<></>));
        await act(async () => finisci());
        expect(onCopy).not.toHaveBeenCalled();
    });

    it('il campo col fuoco ha l’anello del design system', () => {
        disegna();
        expect(chiave().style.outlineColor).toBe('');
        act(() => chiave().focus());
        expect(chiave().style.outlineColor).toBe('var(--focus)');
        expect(chiave().style.outlineStyle).toBe('solid');
        act(() => chiave().blur());
        expect(chiave().style.outlineColor).toBe('');
    });
});
