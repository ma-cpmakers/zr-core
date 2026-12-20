import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Button, Dialog, FilterBar, Tabs, Toast } from './zeiras/componenti';

/** Lotto 0648, voci 5447 e 5448 (richieste 598 e 599). L'avviso del browser e i 12 px li misura il banco, nei tre browser. */
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let container: HTMLElement;

beforeEach(() => {
    container = document.body.appendChild(document.createElement('div'));
    radice = createRoot(container);
});

afterEach(() => {
    act(() => radice.unmount());
    container.remove();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

const css = (file: string) => readFileSync(resolve(__dirname, file), 'utf8');

describe('FilterBar con le linguette (voce 5447)', () => {
    it('quando cambia solo ciò che c\'è dentro, la forma cambia nel fotogramma dopo; quando cambia la barra, subito', () => {
        let pezzo = 300;
        const osservatori: ResizeObserverCallback[] = [];
        const fotogrammi: FrameRequestCallback[] = [];
        vi.stubGlobal('ResizeObserver', class {
            constructor(richiamo: ResizeObserverCallback) { osservatori.push(richiamo); }
            observe() {}
            unobserve() {}
            disconnect() {}
        });
        vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => fotogrammi.push(f));
        vi.stubGlobal('cancelAnimationFrame', (n: number) => { fotogrammi[n - 1] = () => undefined; });
        vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
            return new DOMRect(0, 0, this.classList.contains('zr-filterbar') ? 1000 : pezzo, 40);
        });
        // jsdom dà '' dove nessuno scrive margini e bordi, e la barra ne fa un conto.
        const stile = window.getComputedStyle.bind(window);
        vi.stubGlobal('getComputedStyle', (e: Element) => new Proxy(stile(e), { get: (s, nome) => { const v = Reflect.get(s, nome, s) as unknown; return typeof v === 'function' ? v.bind(s) : v === '' ? '0' : v; } }));
        const passa = () => act(() => { fotogrammi.splice(0).forEach((f) => f(0)); });
        act(() => radice.render(<FilterBar views={<Tabs value="a" onChange={() => undefined} items={[{ value: 'a', label: 'Tutti' }, { value: 'b', label: 'Miei' }]} />} query="" onQuery={() => undefined} />));
        passa();
        const barra = container.querySelector('.zr-filterbar')!;
        const avvisa = (target: Element) => act(() => osservatori.forEach((f) => f([{ target } as ResizeObserverEntry], {} as ResizeObserver)));
        const unaRiga = () => barra.classList.contains('is-one-row');
        expect(unaRiga()).toBe(true);

        pezzo = 600;
        avvisa(barra.firstElementChild!);
        expect(unaRiga()).toBe(true);
        passa();
        expect(unaRiga()).toBe(false);

        passa();
        pezzo = 300;
        avvisa(barra);
        expect(unaRiga()).toBe(true);
    });

    it.each([
        ['nella riga unica della FilterBar le linguette che non ci stanno non passano al menu', 'zr-filterbar is-one-row', 'zr-filter-views', true],
        ['nella stessa barra, fra i filtri, sì', 'zr-filterbar is-one-row', 'zr-filter-panel', false],
        ['altrove sì', '', 'zr-filter-views', false],
    ])('%s', (_, barra, dentro, senzaMenu) => {
        vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
        const stile = window.getComputedStyle.bind(window);
        vi.stubGlobal('getComputedStyle', (e: Element) => new Proxy(stile(e), { get: (s, nome) => { const v = Reflect.get(s, nome, s) as unknown; return typeof v === 'function' ? v.bind(s) : v === '' ? '0' : v; } }));
        // Le voci chiedono 300 px e il posto è 100.
        vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
            return new DOMRect(0, 0, this.matches('[role="tab"]') ? 300 : 100, 40);
        });
        act(() => radice.render(
            <div className={barra}><div className={dentro}>
                <Tabs value="a" onChange={() => undefined} items={[{ value: 'a', label: 'Tutti' }, { value: 'b', label: 'Miei' }]} />
            </div></div>,
        ));
        expect(container.querySelector('[aria-haspopup]') === null).toBe(senzaMenu);
    });
});

describe('lo spazio sopra la ricerca (voce 5448)', () => {
    it.each(['../css/bundle.css', '../css/zeiras.css'])('%s: 12 px col dito e, con i 4 della fila sotto, col mouse', (file) => {
        const regole = css(file).match(/\.zr-filterbar\.has-views:not\(\.is-one-row\) > \.zr-filter-views:not\(:empty\) \{ margin-bottom: var\(--space-\d\); \}/g);
        expect(regole?.map((r) => /space-\d/.exec(r)![0])).toStrictEqual(['space-3', 'space-2']);
    });
});

describe('Azione e ✕ del Toast insieme (voce 5451)', () => {
    const gruppo = () => [...container.querySelectorAll('.zr-toast > .zr-toast-actions > button')].map((b) => b.className);

    it('stanno in un gruppo solo, l\'ultimo della riga; senza azione né chiusura il gruppo non c\'è', () => {
        act(() => radice.render(<Toast actionLabel="Annulla" onAction={() => undefined} onClose={() => undefined}>Invito creato</Toast>));
        expect(gruppo()).toEqual(['zr-toast-action', 'zr-toast-close']);
        expect(container.querySelector('.zr-toast')!.lastElementChild!.className).toBe('zr-toast-actions');
        act(() => radice.render(<Toast onClose={() => undefined}>Invito creato</Toast>));
        expect(gruppo()).toEqual(['zr-toast-close']);
        act(() => radice.render(<Toast>Invito creato</Toast>));
        expect(container.querySelector('.zr-toast-actions')).toBeNull();
    });

    it('una parola lunga va a capo, e nel dialogo i Toast sono larghi quanto il testo', () => {
        const regole = css('../css/zeiras.css');
        expect(regole).toMatch(/\.zr-toast \{[^}]*max-width: min\(420px, 100vw - 2 \* var\(--space-4\) - var\(--space-3\) - var\(--space-4\)\);/);
        expect(regole).toMatch(/\.zr-toast-close \{[^}]*flex: none;/);
        expect(regole).toMatch(/\.zr-toast-text \{[^}]*overflow-wrap: break-word/);
        expect(regole).toMatch(/\.zr-dialog-toasts \.zr-toast \{[^}]*width: 100%[^}]*max-width: none/);
        expect(regole).toContain('.zr-dialog-toasts:not(:empty) { padding: var(--space-3) var(--space-5); }');
    });

    it('all\'apertura il fuoco non va sull\'azione di un Toast: al primo pulsante del piede o, senza, al dialogo', async () => {
        vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(() => [{}] as unknown as DOMRectList);
        const toast = <Toast actionLabel="Annulla" onAction={() => undefined}>Invito creato</Toast>;
        await act(async () => radice.render(<Dialog open title="Revocare l'invito?" toast={toast} />));
        expect(document.querySelector('.zr-dialog .zr-toast-action')).not.toBeNull();
        expect(document.activeElement).toBe(document.querySelector('.zr-dialog'));
        await act(async () => radice.render(<Dialog open={false} title="Revocare l'invito?" toast={toast} />));
        await act(async () => radice.render(<Dialog open title="Revocare l'invito?" toast={toast} footer={<Button>Tieni l'invito</Button>} />));
        expect(document.activeElement?.textContent).toBe("Tieni l'invito");
    });
});
