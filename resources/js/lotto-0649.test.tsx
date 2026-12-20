import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RichTextField, SetupFlow, richTextClean, type SetupField } from './zeiras/componenti';

/** Lotto 0649, voci 5450 e 5455 (richieste 602-604). La scrittura vera, la barra e le misure del Toast le prova il banco, in Chromium e WebKit. */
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
    vi.restoreAllMocks();
});

const css = (file: string) => readFileSync(resolve(__dirname, file), 'utf8');
const testo = () => container.querySelector<HTMLElement>('[role="textbox"]')!;
const scrivi = (html: string) => act(() => { testo().innerHTML = html; testo().dispatchEvent(new InputEvent('input', { bubbles: true })); });

describe('SetupFlow, il campo richtext (voce 5450)', () => {
    const salva = vi.fn<(html: string) => void | Promise<unknown>>();
    let daFuori: (html: string) => void;
    function Prova({ campo }: { campo?: Partial<SetupField> }) {
        const [valore, setValore] = useState('<p>Un <strong>testo</strong></p>');
        daFuori = setValore;
        const uno = { key: 'a', kind: 'richtext', label: 'Obiettivo', value: valore, onSave: salva, ...campo } as SetupField;
        return <SetupFlow title="Avvio" step={0} onStepChange={() => undefined} onSkip={() => undefined} onCreate={() => undefined} summary={[]}
            steps={[{ id: '1', title: 'Primo', done: false, fields: [uno, { key: 'b', kind: 'text', label: 'Nome', onSave: () => undefined }] }]} />;
    }
    const apri = (campo?: Partial<SetupField>) => { salva.mockReset(); act(() => radice.render(<Prova campo={campo} />)); };
    const altrove = () => act(() => container.querySelector<HTMLElement>('input:not([type="hidden"])')!.focus());

    it('mostra la barra e il testo con la sua forma, senza tag a vista', () => {
        apri();
        expect(container.querySelector('[role="toolbar"]')).not.toBeNull();
        expect(testo().textContent).toBe('Un testo');
        expect(testo().querySelector('strong')?.textContent).toBe('testo');
    });

    it('passare dal testo alla barra non salva; uscire dal campo salva una volta, con l\'HTML', () => {
        apri();
        act(() => testo().focus());
        scrivi('<p>Un <strong>testo</strong> nuovo</p>');
        act(() => container.querySelector<HTMLElement>('.zr-rte-btn')!.focus());
        expect(salva).not.toHaveBeenCalled();
        altrove();
        expect(salva.mock.calls).toEqual([['<p>Un <strong>testo</strong> nuovo</p>']]);
    });

    it('entrare e uscire senza scrivere non salva, e un valore di fuori non entra mentre si scrive', () => {
        apri();
        act(() => testo().focus());
        altrove();
        expect(salva).not.toHaveBeenCalled();
        act(() => testo().focus());
        scrivi('<p>mio</p>');
        act(() => daFuori('<p>altro</p>'));
        expect(testo().textContent).toBe('mio');
        altrove();
        expect(salva).toHaveBeenCalledTimes(1);
    });

    it('dopo un rifiuto il testo resta, e uscendo di nuovo si riprova', async () => {
        apri();
        salva.mockImplementation(() => Promise.reject(new Error('no')));
        act(() => testo().focus());
        scrivi('<p>mio</p>');
        await act(async () => { container.querySelector<HTMLElement>('input')!.focus(); await Promise.resolve(); });
        expect(testo().textContent).toBe('mio');
        act(() => testo().focus());
        await act(async () => { container.querySelector<HTMLElement>('input')!.focus(); await Promise.resolve(); });
        expect(salva).toHaveBeenCalledTimes(2);
    });

    it('un clic nel vuoto della barra lascia il fuoco nel testo', () => {
        apri();
        const giu = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
        act(() => { container.querySelector('[role="toolbar"]')!.dispatchEvent(giu); });
        expect(giu.defaultPrevented).toBe(true);
    });

    it('un valore di fuori uguale a uno scritto da poco entra lo stesso', () => {
        apri();
        act(() => testo().focus());
        scrivi('<p>Tron</p>');
        scrivi('<p>Troncato</p>');
        altrove();
        act(() => daFuori('<p>Troncato</p>'));
        act(() => daFuori('<p>Tron</p>'));
        expect(testo().textContent).toBe('Tron');
    });

    it('il contatore conta il testo e non i tag, e l\'errore segna il campo', () => {
        apri({ maxLength: 8, error: 'Troppo lungo' } as Partial<SetupField>);
        expect(container.querySelector('.zr-field-count')?.textContent).toBe('8 di 8 caratteri');
        expect(container.querySelector('.zr-field-count')?.classList.contains('is-over')).toBe(false);
        expect(testo().getAttribute('aria-describedby')).toContain(container.querySelector('.zr-field-count')!.id);
        expect(testo().getAttribute('aria-invalid')).toBe('true');
        expect(container.querySelector('[role="alert"]')?.textContent).toBe('Troppo lungo');
    });
});

describe('RichTextField, elenchi dentro elenchi (voce 5455)', () => {
    it.each([
        ['dentro una voce', '<ul><li>uno<ol><li>a</li></ol></li><li>due</li></ul>', '<ul><li>uno<ol><li>a</li></ol></li><li>due</li></ul>'],
        ['scritto fra le voci', '<ul><li>uno</li><ul><li>a</li></ul></ul>', '<ul><li>uno<ul><li>a</li></ul></li></ul>'],
        ['il quarto livello diventa una riga', '<ul><li>1<ul><li>2<ul><li>3<ul><li>4</li></ul></li></ul></li></ul></li></ul>', '<ul><li>1<ul><li>2<ul><li>3<br>4</li></ul></li></ul></li></ul>'],
        ['un elenco sciolto senza una voce prima non raddoppia le parole', '<ul><ul><li>ancora<ol><li>terzo</li><li>bis</li></ol></li></ul></ul>', '<ul><li>ancora<ol><li>terzo</li><li>bis</li></ol></li></ul>'],
        ['gli spazi e gli a capo accanto a un elenco interno', '<ul>\n<li>uno<br>\n <ul>\n<li>a</li>\n</ul>\n</li>\n</ul>', '<ul><li>uno<ul><li>a</li></ul></li></ul>'],
        ['senza attributi né script', '<ul><li style="a">u<ul class="z"><li><script>1</script>d</li></ul></li></ul>', '<ul><li>u<ul><li>d</li></ul></li></ul>'],
    ])('%s', (_nome, prima, dopo) => {
        expect(richTextClean(prima)).toBe(dopo);
        expect(richTextClean(dopo)).toBe(dopo);
    });

    it('nel testo semplice ogni livello ha due spazi davanti', () => {
        const cambia = vi.fn();
        act(() => radice.render(<RichTextField label="Note" onChange={cambia} />));
        scrivi('<ul><li>uno<ol><li>a</li><li>b</li></ol></li><li>due</li></ul><p>Fine</p>');
        expect(cambia.mock.calls.at(-1)![1]).toBe('- uno\n  1. a\n  2. b\n- due\nFine');
    });
});

describe('Toast, un\'azione con una parola molto lunga (voce 5455)', () => {
    it.each(['bundle.css', 'zeiras.css'])('%s la manda a capo', (file) => {
        expect(css(`../css/${file}`)).toMatch(/\.zr-toast-action \{ overflow-wrap: anywhere;/);
    });
});
