import { act } from 'react';
import { renderToString } from 'react-dom/server';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import * as dallIngresso from './index';
import * as dallIngressoDelleApp from './app';
import { ToastDellaCornice, type ToastDellaCorniceProps } from './toast';
import { Dialog, Toast } from './zeiras/componenti';

// Sprint 94 (voce #2910, Decisioni 19935 e 19940 di zr-pm-07): il `Toast` del design system già messo al suo posto, sopra
// dialoghi, pannelli e cassetto. Il modulo non lo riposiziona col suo CSS. Dalla voce 5211 (Decisione 41414) in basso a
// sinistra, a 24 px dal bordo e a 72 dal fondo, sopra la StatusBar, su tutte le larghezze (era in basso al centro).
// Sprint 95 (voce #2951, Decisione 19956): con un `Dialog` aperto si rende dentro il dialogo, e il testo entra nella regione
// `role="status"` 100 ms dopo la regione.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let pagina: HTMLDivElement;
let radice: Root;

beforeEach(() => {
    vi.useFakeTimers();
    // La pagina sta dentro un pannello che scorre: un antenato con `transform` sposterebbe un `position: fixed` reso lì dentro.
    pagina = document.createElement('div');
    pagina.style.transform = 'translateX(0)';
    document.body.append(pagina);
    radice = createRoot(pagina);
});

afterEach(() => {
    act(() => radice.unmount());
    pagina.remove();
    vi.useRealTimers();
});

const mostra = (props: ToastDellaCorniceProps): HTMLElement => {
    act(() => radice.render(<ToastDellaCornice {...props} />));
    act(() => vi.advanceTimersByTime(100));

    return document.querySelector<HTMLElement>('.zr-toast')!;
};

describe('il Toast della cornice si mette da sé in basso a sinistra, sopra la StatusBar (sprint 94 · T1.1; voce voce 5211 · T1.1-T1.4)', () => {
    it('lo stile del contenitore, coi soli token: fisso, a --space-5 da sinistra e a --space-5 + --space-7 dal fondo, più i bordi sicuri, a --z-toast', () => {
        const stile = mostra({ children: 'Fatto' }).parentElement!.getAttribute('style') ?? '';

        expect(stile).toContain('position: fixed');
        // voce 5211 · T1.1: come il mockup unico (`.ag-toast`) e il README del Toast, non più centrato.
        expect(stile).toContain('left: calc(var(--space-5) + env(safe-area-inset-left, 0px))');
        expect(stile).not.toContain('50%');
        expect(stile).not.toContain('transform');
        // voce 5211 · T1.1 e T1.2: il fondo a 72 px, sopra la StatusBar (36 px a 32 px dal fondo).
        // voce 5227 · T1.1-T1.3: --space-5 sopra le barre fisse in basso della pagina (`--zr-barre-in-basso`);
        // senza la variabile vale --space-7, e la posizione è quella di prima. La misura vera la fa TO.6 in Chromium.
        expect(stile).toContain('bottom: calc(var(--space-5) + var(--zr-barre-in-basso, var(--space-7)) + env(safe-area-inset-bottom, 0px))');
        expect(stile).toContain('z-index: var(--z-toast)');
        // voce 5211 · T1.3: 24 px a sinistra e 8 a destra, come il mockup.
        expect(stile).toContain('max-width: calc(100vw - var(--space-6) - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px))');
        expect(stile).toContain('width: max-content');
        // voce 5211 · T1.4: la pausa al passaggio del puntatore resta: il Toast prende i clic, a differenza del mockup.
        expect(stile).not.toContain('pointer-events');
    });

    it('nessun valore scritto a mano al posto di un token', () => {
        const stile = mostra({ children: 'Fatto' }).parentElement!.getAttribute('style') ?? '';

        expect(stile).not.toMatch(/\b(24|16|32)px\b/);
        expect(stile).not.toMatch(/z-index:\s*\d/);
    });
});

describe('è reso nel body, fuori dalla pagina (T1.2)', () => {
    it('il contenitore è figlio del body, non della pagina che lo rende', () => {
        const contenitore = mostra({ children: 'Fatto' }).parentElement!;

        // Il contenitore con lo stile sta nel nodo del portale, che sta nel body (sprint 95: il nodo si sposta, non si ricrea).
        expect(contenitore.parentElement!.parentElement).toBe(document.body);
        expect(pagina.contains(contenitore)).toBe(false);
    });

    it('sul server (SSR) non cerca il body e non rende niente: arriva sul client', () => {
        expect(renderToString(<ToastDellaCornice>Fatto</ToastDellaCornice>)).toBe('');
    });

    it('smontato, nel body non resta niente', () => {
        mostra({ children: 'Fatto' });
        act(() => radice.render(<></>));

        expect(document.querySelector('.zr-toast')).toBeNull();
        expect([...document.body.children]).toEqual([pagina]);
    });
});

describe('dentro c\'è il Toast del design system com\'è (T1.3)', () => {
    it('classi del tono, ruolo, testo', () => {
        const toast = mostra({ children: 'Board creata', tone: 'info' });

        expect(toast.className).toBe('zr-toast zr-toast-info');
        expect(toast.getAttribute('role')).toBe('status');
        expect(toast.querySelector('.zr-toast-text')?.textContent).toBe('Board creata');
    });

    it('è il Toast di componenti, non uno rifatto: lo stesso HTML del Toast del design system reso da solo', () => {
        const props = { tone: 'warning' as const, actionLabel: 'Annulla', onAction: () => undefined, onClose: () => undefined, children: 'Scheda archiviata' };
        const altrove = document.createElement('div');
        const altraRadice = createRoot(altrove);

        act(() => altraRadice.render(<Toast {...props} />));
        expect(mostra(props).outerHTML).toBe(altrove.innerHTML);
        act(() => altraRadice.unmount());
    });

    it('senza tono è quello di successo, come nel design system', () => {
        expect(mostra({ children: 'Fatto' }).className).toBe('zr-toast zr-toast-success');
    });

    it('l\'azione chiama onAction e la X chiama onClose, una volta', () => {
        const onAction = vi.fn();
        const onClose = vi.fn();
        const toast = mostra({ children: 'Scheda archiviata', actionLabel: 'Annulla', onAction, onClose });

        act(() => toast.querySelector<HTMLButtonElement>('.zr-toast-action')!.click());
        act(() => toast.querySelector<HTMLButtonElement>('.zr-toast-close')!.click());

        expect(toast.querySelector('.zr-toast-action')?.textContent).toBe('Annulla');
        expect(onAction).toHaveBeenCalledTimes(1);
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});

describe('esportato dai due ingressi, coi tipi del Toast (T1.4)', () => {
    it('lo stesso componente da index e da app', () => {
        expect(dallIngresso.ToastDellaCornice).toBe(ToastDellaCornice);
        expect(dallIngressoDelleApp.ToastDellaCornice).toBe(ToastDellaCornice);
    });

    it('le props sono quelle del Toast', () => {
        expectTypeOf<ToastDellaCorniceProps>().toEqualTypeOf<Parameters<typeof Toast>[0]>();
        expectTypeOf<dallIngresso.ToastDellaCorniceProps>().toEqualTypeOf<ToastDellaCorniceProps>();
        expectTypeOf<dallIngressoDelleApp.ToastDellaCorniceProps>().toEqualTypeOf<ToastDellaCorniceProps>();
    });
});

/** Una pagina con un `Dialog` (aperto o no, anteprima o no) e il Toast. */
function ConDialogo({ aperto, anteprima = false, toast = true }: { aperto: boolean; anteprima?: boolean; toast?: boolean }) {
    return (
        <>
            <Dialog open={aperto} inline={anteprima} title="Archivia" onClose={() => undefined}>
                <button type="button">Conferma</button>
            </Dialog>
            {toast ? <ToastDellaCornice actionLabel="Annulla" onAction={() => undefined}>Scheda archiviata</ToastDellaCornice> : null}
        </>
    );
}

/** Dove sta il nodo del portale: il Toast, il contenitore con lo stile, il nodo, e sopra il dialogo o il body. */
const doveSta = (): Element | null => document.querySelector('.zr-toast')?.parentElement?.parentElement?.parentElement ?? null;

describe('con un Dialog aperto il Toast sta dentro il dialogo, dove arrivano il Tab e il lettore di schermo (sprint 95 · T1.1, T1.2)', () => {
    it('dialogo aperto: il contenitore del Toast è nel `.zr-dialog`, con lo stesso stile', async () => {
        await act(async () => radice.render(<ConDialogo aperto />));

        expect(doveSta()).toBe(document.querySelector('.zr-scrim > .zr-dialog'));
        expect(document.querySelector('.zr-toast')!.parentElement!.getAttribute('style')).toContain('z-index: var(--z-toast)');
        // voce 5211 · T1.5: nel dialogo nello stesso posto, in basso a sinistra, non centrato.
        expect(document.querySelector('.zr-toast')!.parentElement!.getAttribute('style')).toContain('left: calc(var(--space-5) + env(safe-area-inset-left, 0px))');
        expect(document.querySelector('.zr-toast')!.parentElement!.getAttribute('style')).not.toContain('50%');
    });

    it('un\'anteprima (`inline`) non lo prende: resta nel body', async () => {
        await act(async () => radice.render(<ConDialogo aperto anteprima />));

        expect(document.querySelector('.zr-scrim.is-inline')).not.toBeNull();
        expect(doveSta()).toBe(document.body);
    });

    it('il dialogo si chiude col Toast mostrato: torna nel body e resta, col suo testo', async () => {
        await act(async () => radice.render(<ConDialogo aperto />));
        act(() => vi.advanceTimersByTime(100));
        await act(async () => radice.render(<ConDialogo aperto={false} />));
        act(() => vi.advanceTimersByTime(100));

        expect(document.querySelector('.zr-dialog')).toBeNull();
        expect(doveSta()).toBe(document.body);
        expect(document.querySelector('.zr-toast-text')?.textContent).toBe('Scheda archiviata');
    });

    it('un dialogo che si apre dopo il Toast lo prende', async () => {
        await act(async () => radice.render(<ConDialogo aperto={false} />));
        expect(doveSta()).toBe(document.body);

        await act(async () => radice.render(<ConDialogo aperto />));

        expect(doveSta()).toBe(document.querySelector('.zr-dialog'));
    });

    it('smontato il Toast, l\'osservatore si spegne e il suo nodo esce dal documento', async () => {
        const spento = vi.spyOn(MutationObserver.prototype, 'disconnect');

        await act(async () => radice.render(<ConDialogo aperto={false} />));
        const nodo = document.querySelector('.zr-toast')!.parentElement!.parentElement!;
        await act(async () => radice.render(<ConDialogo aperto={false} toast={false} />));

        expect(spento).toHaveBeenCalledTimes(1);
        expect(nodo.isConnected).toBe(false);
        spento.mockRestore();
    });

    it('spostato fra body e dialogo, «Annulla» è lo stesso elemento e tiene il fuoco (rilievo 1 della revisione)', async () => {
        await act(async () => radice.render(<ConDialogo aperto={false} />));
        act(() => vi.advanceTimersByTime(100));
        const annulla = document.querySelector<HTMLButtonElement>('.zr-toast-action')!;
        annulla.focus();

        // Dal lotto 0522 (richiesta 4) il dialogo che si apre prende il fuoco: «Annulla» lo riprende dentro il dialogo.
        await act(async () => radice.render(<ConDialogo aperto />));
        expect(doveSta()).toBe(document.querySelector('.zr-dialog'));
        expect(document.querySelector('.zr-toast-action')).toBe(annulla);
        annulla.focus();
        expect(document.activeElement).toBe(annulla);

        await act(async () => radice.render(<ConDialogo aperto={false} />));
        expect(doveSta()).toBe(document.body);
        expect(annulla.isConnected).toBe(true);
    });

    it('un\'anteprima che diventa un dialogo aperto lo prende: l\'osservatore guarda anche le classi', async () => {
        await act(async () => radice.render(<ConDialogo aperto anteprima />));
        expect(doveSta()).toBe(document.body);

        document.querySelector('.zr-scrim')!.classList.remove('is-inline');
        await act(async () => undefined);

        expect(doveSta()).toBe(document.querySelector('.zr-dialog'));
    });

    it('se dopo il Toast arriva altro nel dialogo (un piede coi pulsanti), il Toast torna in coda', async () => {
        await act(async () => radice.render(<ConDialogo aperto />));
        const dialogo = document.querySelector('.zr-dialog')!;
        dialogo.append(document.createElement('footer'));
        await act(async () => undefined);

        expect(dialogo.lastElementChild!.querySelector('.zr-toast')).not.toBeNull();
    });
});

describe('il testo entra nella regione `role="status"` un passo dopo la regione, perché sia annunciato (sprint 95 · T1.4)', () => {
    it('subito la regione c\'è, vuota e trasparente; a 100 ms il testo, e il Toast si vede', () => {
        act(() => radice.render(<ToastDellaCornice actionLabel="Annulla">Scheda archiviata</ToastDellaCornice>));
        const regione = document.querySelector<HTMLElement>('[role="status"].zr-toast')!;

        expect(regione.querySelector('.zr-toast-text')?.textContent).toBe('');
        expect(regione.parentElement!.style.opacity).toBe('0');
        // Trasparente, e senza pulsanti: niente da premere che non si veda (rilievo 6 della revisione).
        expect(regione.querySelectorAll('button')).toHaveLength(0);

        act(() => vi.advanceTimersByTime(99));
        expect(regione.querySelector('.zr-toast-text')?.textContent).toBe('');

        act(() => vi.advanceTimersByTime(1));
        expect(document.querySelector('[role="status"].zr-toast')).toBe(regione);
        expect(regione.querySelector('.zr-toast-text')?.textContent).toBe('Scheda archiviata');
        expect(regione.querySelector('.zr-toast-action')?.textContent).toBe('Annulla');
        expect(regione.parentElement!.style.opacity).toBe('');
    });
});

// Voce #3537: due Toast della cornice insieme — quello di un modulo e quello di turno, mentre il modulo passa a `mostraToast` —
// volevano essere tutti e due l'ultimo figlio del `body`, e ognuno rimetteva in coda il suo nodo dopo l'altro: la pagina restava
// ferma in un giro di spostamenti senza fine. Un altro Toast dopo il proprio nodo non conta come «altro che arriva dopo».
describe('due Toast della cornice insieme non si rincorrono in coda al body (voce 3537)', () => {
    it('restano tutti e due, e il body si sposta un numero finito di volte', async () => {
        const append = HTMLElement.prototype.append;
        let volte = 0;
        const spia = vi.spyOn(HTMLElement.prototype, 'append').mockImplementation(function (this: HTMLElement, ...nodi) {
            if (++volte > 50) {
                throw new Error('i due Toast si rincorrono');
            }
            append.apply(this, nodi);
        });
        try {
            await act(async () =>
                radice.render(
                    <>
                        <ToastDellaCornice>Primo</ToastDellaCornice>
                        <ToastDellaCornice>Secondo</ToastDellaCornice>
                    </>,
                ),
            );
            await act(async () => vi.advanceTimersByTime(100));
        } finally {
            spia.mockRestore();
        }

        expect(volte).toBeLessThanOrEqual(4);
        expect([...document.querySelectorAll('.zr-toast-text')].map((testo) => testo.textContent)).toEqual(['Primo', 'Secondo']);
    });
});

describe('con la barra laterale il Toast parte dal bordo del contenuto (voce 5225 · T1.1-T1.3, richiesta 502)', () => {
    let largo = true;
    let shell: HTMLElement;
    const stile = (): string => document.querySelector('.zr-toast')!.parentElement!.getAttribute('style') ?? '';

    beforeEach(() => {
        largo = true;
        vi.stubGlobal('matchMedia', (q: string) => ({ matches: q === '(min-width: 720.02px)' && largo }));
        shell = document.createElement('div');
        shell.className = 'zr-shell';
        shell.innerHTML = '<aside class="zr-side"></aside>';
        document.body.prepend(shell);
    });

    afterEach(() => {
        shell.remove();
        vi.unstubAllGlobals();
    });

    it('T1.1: da 720,02 px con la barra (anche quella a icone da 64 px, voce 5203), a --sidebar-width + --space-5 da sinistra, e largo al più quanto il contenuto', () => {
        mostra({ children: 'Fatto' });
        expect(stile()).toContain('left: calc(var(--sidebar-width) + var(--space-5) + env(safe-area-inset-left, 0px))');
        expect(stile()).toContain('max-width: calc(100vw - var(--sidebar-width) - var(--space-6) - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px))');
    });

    it('con la barra a icone la larghezza è quella della barra, non i 232 px del body, e segue la finestra col Toast aperto (voce 5423 · T1.1, T1.2)', () => {
        const lato = shell.querySelector<HTMLElement>('.zr-side')!;
        lato.style.setProperty('--sidebar-width', '4rem');
        mostra({ children: 'Fatto' });
        expect(stile()).toContain('left: calc(4rem + var(--space-5) + env(safe-area-inset-left, 0px))');
        expect(stile()).toContain('max-width: calc(100vw - 4rem - var(--space-6) - ');

        lato.style.setProperty('--sidebar-width', '15rem');
        act(() => { dispatchEvent(new Event('resize')); });
        expect(stile()).toContain('left: calc(15rem + var(--space-5) + ');
        expect(stile()).toContain('max-width: calc(100vw - 15rem - ');

        largo = false;
        act(() => { dispatchEvent(new Event('resize')); });
        expect(stile()).toContain('left: calc(var(--space-5) + env(safe-area-inset-left, 0px))');
    });

    it('T1.2: fino a 720 px, o senza barra, resta a --space-5 dal bordo della finestra; segue la finestra e la pagina', () => {
        largo = false;
        mostra({ children: 'Fatto' });
        expect(stile()).toContain('left: calc(var(--space-5) + env(safe-area-inset-left, 0px))');

        largo = true;
        act(() => { dispatchEvent(new Event('resize')); });
        expect(stile()).toContain('left: calc(var(--sidebar-width) + var(--space-5)');

        act(() => { shell.remove(); });
        act(() => vi.advanceTimersByTime(0));
        return Promise.resolve().then(() => {
            act(() => { dispatchEvent(new Event('resize')); });
            expect(stile()).toContain('left: calc(var(--space-5) + env(safe-area-inset-left, 0px))');
        });
    });

    it('T1.3: con la barra il fondo resta --space-5 + --space-7 più i bordi sicuri, e il contenitore prende i clic', () => {
        mostra({ children: 'Fatto' });
        expect(stile()).toContain('bottom: calc(var(--space-5) + var(--zr-barre-in-basso, var(--space-7)) + env(safe-area-inset-bottom, 0px))');
        expect(stile()).not.toContain('pointer-events');
    });
});

describe('con un <dialog> nativo aperto con showModal() il Toast sta dentro, nel top layer (voce 5262 · T1, richiesta di zr-board)', () => {
    // happy-dom apre allo stesso modo con show() e con showModal() e non conosce `:modal`: il dialogo di prova fa come il
    // browser, `:modal` vero solo se aperto con showModal() e finché è aperto. Nel browser vero lo prova la UAT.
    const nativo = (prima = false): HTMLDialogElement => {
        const dialogo = document.createElement('dialog');
        let modale = false;
        const confronta = dialogo.matches.bind(dialogo);
        const apri = dialogo.show.bind(dialogo);
        dialogo.showModal = () => {
            modale = true;
            apri();
        };
        dialogo.matches = ((selettore: string) => (selettore === ':modal' ? modale && dialogo.open : confronta(selettore))) as HTMLDialogElement['matches'];
        dialogo.append(document.createElement('button'));
        document.body[prima ? 'prepend' : 'append'](dialogo);

        return dialogo;
    };

    afterEach(() => document.querySelectorAll('dialog').forEach((dialogo) => dialogo.remove()));

    it('T1: un <dialog> aperto con showModal() dopo il Toast lo prende, con lo stesso stile', async () => {
        await act(async () => radice.render(<ConDialogo aperto={false} />));
        const dialogo = nativo();

        await act(async () => dialogo.showModal());

        expect(doveSta()).toBe(dialogo);
        expect(document.querySelector('.zr-toast')!.parentElement!.getAttribute('style')).toContain('position: fixed');
    });

    it('T1: un <dialog> modale già aperto quando il Toast arriva lo prende', async () => {
        const dialogo = nativo();
        dialogo.showModal();

        await act(async () => radice.render(<ConDialogo aperto={false} />));

        expect(doveSta()).toBe(dialogo);
    });

    it('T1: un <dialog> aperto con show() non è modale e non lo prende: resta nel body', async () => {
        await act(async () => radice.render(<ConDialogo aperto={false} />));
        const dialogo = nativo();

        await act(async () => dialogo.show());

        expect(dialogo.open).toBe(true);
        expect(doveSta()).toBe(document.body);
    });

    it('T1: chiuso il <dialog> (l\'osservatore segue `open`), il Toast torna nel body col suo testo', async () => {
        await act(async () => radice.render(<ConDialogo aperto={false} />));
        act(() => vi.advanceTimersByTime(100));
        const dialogo = nativo();
        await act(async () => dialogo.showModal());
        expect(doveSta()).toBe(dialogo);

        await act(async () => dialogo.close());

        expect(doveSta()).toBe(document.body);
        expect(document.querySelector('.zr-toast-text')?.textContent).toBe('Scheda archiviata');
    });

    it('T1: con due <dialog> modali sta nell\'ultimo', async () => {
        await act(async () => radice.render(<ConDialogo aperto={false} />));
        const primo = nativo();
        const secondo = nativo();
        await act(async () => primo.showModal());
        await act(async () => secondo.showModal());

        expect(doveSta()).toBe(secondo);
    });

    it('R2 della revisione: sta nell\'ultimo aperto, che è in cima al top layer, anche se nel documento viene prima', async () => {
        await act(async () => radice.render(<ConDialogo aperto={false} />));
        const sotto = nativo();
        const sopra = nativo(true);
        await act(async () => sotto.showModal());
        await act(async () => sopra.showModal());

        expect(doveSta()).toBe(sopra);

        await act(async () => sopra.close());
        expect(doveSta()).toBe(sotto);
    });

    it('R2 della revisione: con un Dialog del design system aperto, un <dialog> modale aperto dopo lo prende anche se nel documento viene prima', async () => {
        await act(async () => radice.render(<ConDialogo aperto />));
        const dialogo = nativo(true);
        await act(async () => dialogo.showModal());

        expect(doveSta()).toBe(dialogo);
    });

    it('dentro il <dialog> modale, un Dialog del design system aperto lo prende', async () => {
        const dialogo = nativo();
        dialogo.showModal();
        const dentro = createRoot(dialogo);
        await act(async () => dentro.render(<Dialog open title="Conferma" onClose={() => undefined}><button type="button">Sì</button></Dialog>));
        await act(async () => radice.render(<ConDialogo aperto={false} />));

        expect(doveSta()).toBe(dialogo.querySelector('.zr-dialog'));
        act(() => dentro.unmount());
    });

    it('R1 della revisione: il nodo del Toast non prende spazio nel dialogo del modulo (`display: contents`)', async () => {
        await act(async () => radice.render(<ConDialogo aperto={false} />));
        const dialogo = nativo();
        await act(async () => dialogo.showModal());

        const nodo = document.querySelector('.zr-toast')!.parentElement!.parentElement!;
        expect(nodo.parentElement).toBe(dialogo);
        expect(nodo.style.display).toBe('contents');
    });
});

describe('fino a 720 px con un dialogo aperto il Toast sta nel dialogo, nel flusso (voce 5449)', () => {
    // Deve fallire con la v5.160.0: il Toast restava fisso in basso, sopra i pulsanti della conferma. Posizioni e tocco li prova la UAT, TO.8.
    let stretto = true;

    beforeEach(() => {
        stretto = true;
        vi.stubGlobal('matchMedia', (domanda: string) => ({ matches: domanda.includes('max-width: 720px') ? stretto : !stretto }));
    });

    afterEach(() => vi.unstubAllGlobals());

    const Prova = ({ breve = false, modulo = false, toast = ['UAT fatto'] }: { breve?: boolean; modulo?: boolean; toast?: string[] }) => (
        <>
            <Dialog open={modulo} title="UAT modulo" footer={<button type="button">Salva</button>}><input /></Dialog>
            <Dialog open={breve} title="UAT conferma" size="sm" footer={<button type="button">Revoca</button>}>Sicuro?</Dialog>
            {toast.map((testo) => <ToastDellaCornice key={testo}>{testo}</ToastDellaCornice>)}
        </>
    );
    const disegna = async (cosa: React.ReactElement) => {
        await act(async () => radice.render(cosa));
        await act(async () => { vi.advanceTimersByTime(100); });
    };
    const fasce = () => [...document.querySelectorAll<HTMLElement>('.zr-cornice-toasts')];
    const toast = () => [...document.querySelectorAll('.zr-toast')];
    const stile = (n = 0) => toast()[n]!.parentElement!.getAttribute('style');

    it('nella conferma breve sta sotto il titolo della scheda, in una fascia sola anche con due Toast, e chiusa torna in basso', async () => {
        await disegna(<Prova breve toast={['UAT uno', 'UAT due']} />);
        expect(fasce()).toHaveLength(1);
        expect(fasce()[0]!.parentElement).toBe(document.querySelector('.zr-dialog.is-sm'));
        expect(fasce()[0]!.previousElementSibling!.className).toBe('zr-dialog-head');
        expect(toast().map((t) => fasce()[0]!.contains(t))).toStrictEqual([true, true]);
        expect(stile()).not.toContain('position: fixed');

        await disegna(<Prova toast={['UAT uno', 'UAT due']} />);
        expect(fasce()).toHaveLength(0);
        expect(stile()).toContain('position: fixed');
        expect(stile()).toContain('bottom: calc(var(--space-5)');
    });

    it('nel dialogo a tutto schermo sta subito sopra il piede', async () => {
        await disegna(<Prova modulo />);
        expect(fasce()[0]!.nextElementSibling).toBe(document.querySelector('.zr-dialog-foot'));
        expect(fasce()[0]!.previousElementSibling!.className).toBe('zr-dialog-body');
    });

    it('la fascia che va via stacca il suo osservatore e l\'ascolto dello scorrimento: un Toast dopo l\'altro non li accumula', async () => {
        // Deve fallire se: a ogni fascia nuova restano sul dialogo un ResizeObserver e un ascolto di `scroll` (revisione della PR #411, R1).
        const stacca = vi.spyOn(ResizeObserver.prototype, 'disconnect');
        await disegna(<Prova modulo />);
        const dialogo = document.querySelector<HTMLElement>('.zr-dialog')!;
        const togli = vi.spyOn(dialogo, 'removeEventListener');
        await disegna(<Prova modulo toast={[]} />);
        expect(fasce()).toHaveLength(0);
        expect(stacca).toHaveBeenCalledTimes(1);
        expect(togli.mock.calls.map(([tipo]) => tipo)).toContain('scroll');
        stacca.mockRestore();
    });

    it('in un modulo a passi il piede arriva dopo: la fascia gli va sopra, il fuoco su «Annulla» resta, e senza piede c\'è il bordo sicuro', async () => {
        // Deve fallire se: spostando la fascia il fuoco cade nel body (R2), o «Annulla» finisce sotto l'indicatore del telefono (R3).
        const Passi = ({ piede }: { piede: boolean }) => (
            <>
                <Dialog open title="UAT passi" {...(piede ? { footer: <button type="button">Salva</button> } : {})}><input /></Dialog>
                {['UAT uno', 'UAT due'].map((testo) => <ToastDellaCornice key={testo} actionLabel="Annulla" onAction={() => undefined}>{testo}</ToastDellaCornice>)}
            </>
        );
        const sotto = () => (fasce()[0]!.firstElementChild as HTMLElement).style.paddingBottom;
        await disegna(<Passi piede={false} />);
        expect(sotto()).toContain('env(safe-area-inset-bottom');
        for (const n of [0, 1]) {
            const annulla = document.querySelectorAll<HTMLButtonElement>('.zr-toast-action')[n]!;
            await disegna(<Passi piede={false} />);
            annulla.focus();
            await disegna(<Passi piede />);
            expect(fasce()[0]!.nextElementSibling).toBe(document.querySelector('.zr-dialog-foot'));
            expect(document.activeElement).toBe(annulla);
            expect(sotto()).toBe('');
        }
    });

    it('due dialoghi: sta in quello sopra, e chiuso quello passa a quello sotto', async () => {
        await disegna(<Prova modulo breve />);
        expect(toast()[0]!.closest('.zr-dialog')!.classList.contains('is-sm')).toBe(true);
        await disegna(<Prova modulo />);
        expect(fasce()).toHaveLength(1);
        expect(toast()[0]!.closest('.zr-dialog')!.querySelector('.zr-dialog-body')).not.toBeNull();
        expect(toast()[0]!.closest('.zr-dialog')!.classList.contains('is-sm')).toBe(false);
    });

    it('il testo si annuncia una volta: cambiato posto non è più in una regione che annuncia, un testo nuovo sì', async () => {
        const UnToast = ({ testo, aperto }: { testo: string; aperto: boolean }) => (
            <>
                <Dialog open={aperto} title="UAT" size="sm">UAT</Dialog>
                <ToastDellaCornice>{testo}</ToastDellaCornice>
            </>
        );
        await disegna(<UnToast testo="UAT uno" aperto={false} />);
        expect(toast()[0]!.getAttribute('role')).toBe('status');
        await disegna(<UnToast testo="UAT uno" aperto />);
        expect(toast()[0]!.getAttribute('role')).toBeNull();
        await disegna(<UnToast testo="UAT uno" aperto={false} />);
        expect(toast()[0]!.getAttribute('role')).toBeNull();
        await disegna(<UnToast testo="UAT due" aperto={false} />);
        expect(toast()[0]!.getAttribute('role')).toBe('status');
    });

    it('sopra i 720 px resta fisso in basso anche col dialogo aperto', async () => {
        stretto = false;
        await disegna(<Prova breve />);
        expect(fasce()).toHaveLength(0);
        expect(stile()).toContain('position: fixed');
        expect(toast()[0]!.closest('.zr-dialog')).not.toBeNull();
    });
});
