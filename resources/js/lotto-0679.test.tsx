import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Tabs } from './zeiras/componenti';

// Voce 5944 (lotto 0679 del design system, richiesta 648; da zr-aiboard #5906, sì di zr-pm-ac 28/12). Con `href` su ogni
// voce il Tabs è un <nav> di link: la scelta con aria-current="page", Tab da un link all'altro, niente frecce né pannelli,
// lo stesso aspetto. Senza href resta il tablist di prima. jsdom non misura: la fila «entra» se le misure dicono che c'è spazio.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;

beforeEach(() => {
    const vero = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => {
        const s = vero(el, pseudo);
        return new Proxy(s, { get: (o, k) => (typeof k === 'string' && /^(padding|border)(Left|Right)(Width)?$/.test(k) ? '0' : Reflect.get(o, k)) });
    });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
        const largo = this.classList.contains('zr-seg-item') ? 80 : 1000;
        return { x: 0, y: 0, left: 0, top: 0, right: largo, bottom: 40, width: largo, height: 40, toJSON: () => ({}) } as DOMRect;
    });
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
    vi.restoreAllMocks();
});

const px = (n: number) => `${n}px`;
const viste = [
    { value: 'panoramica', label: 'Panoramica', href: '/lavori/7' },
    { value: 'passi', label: 'Passi', href: '/lavori/7/passi' },
    { value: 'file', label: 'File', href: '/lavori/7/file' },
];
const regola = (css: string, selettore: string) => {
    const i = css.indexOf(`${selettore} {`);
    return i < 0 ? '' : css.slice(i, css.indexOf('}', i) + 1);
};

describe('lotto 0679 · Tabs coi link (richiesta 648)', () => {
    it('648.1 con href su ogni voce un nav col nome dato, un link per voce, aria-current="page" solo sulla scelta, nessun ruolo di schede', () => {
        act(() => radice.render(<Tabs items={viste} value="passi" aria-label="Sezioni del lavoro" />));
        const nav = contenitore.querySelector('nav.zr-seg');
        expect(nav?.getAttribute('aria-label')).toBe('Sezioni del lavoro');
        expect(nav?.getAttribute('aria-hidden')).toBeNull();
        expect([...nav!.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['/lavori/7', '/lavori/7/passi', '/lavori/7/file']);
        expect(contenitore.querySelectorAll('[role="tablist"], [role="tab"], [role="tabpanel"], [aria-selected]')).toHaveLength(0);
        expect([...contenitore.querySelectorAll('[aria-current]')].map((a) => `${a.getAttribute('href')}=${a.getAttribute('aria-current')}`)).toEqual(['/lavori/7/passi=page']);
    });

    it('648.2 i link hanno le classi delle linguette, is-active sulla scelta', () => {
        act(() => radice.render(<Tabs items={viste} value="file" variant="underline" aria-label="Sezioni" />));
        const voci = [...contenitore.querySelectorAll('nav a')];
        expect(voci.every((a) => a.classList.contains('zr-seg-item'))).toBe(true);
        expect(voci.map((a) => a.classList.contains('is-active'))).toEqual([false, false, true]);
        expect(contenitore.querySelector('nav')?.classList.contains('is-underline')).toBe(true);
    });

    for (const file of ['../css/zeiras.css', '../css/bundle.css']) {
        it(`648.2 648.4 in ${file.slice(7)} il link non è sottolineato, misura col bordo come il pulsante e non ha un'altezza sua (al tocco vale quella delle linguette)`, () => {
            const css = readFileSync(resolve(__dirname, file), 'utf8');
            const link = regola(css, 'a.zr-seg-item');
            expect(link).toContain('text-decoration: none;');
            expect(link).toContain('box-sizing: border-box;');
            expect(link).not.toMatch(/height|padding/);
            expect(css).toContain(`min-height: ${px(44)}`);
        });
    }

    it('648.3 Tab passa da un link all\'altro (nessun tabindex), le frecce non spostano il fuoco', () => {
        act(() => radice.render(<Tabs items={viste} value="panoramica" aria-label="Sezioni" />));
        const voci = [...contenitore.querySelectorAll<HTMLAnchorElement>('nav a')];
        expect(voci.map((a) => a.getAttribute('tabindex'))).toEqual([null, null, null]);
        voci[0].focus();
        for (const key of ['ArrowRight', 'ArrowLeft', 'End', 'Home']) {
            act(() => { voci[0].dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); });
            expect(document.activeElement).toBe(voci[0]);
        }
    });

    it('648.3 il clic dà onChange(value, evento) e col preventDefault la navigazione resta al modulo; Ctrl+clic resta al browser', () => {
        const scelte: string[] = [];
        let fermato = false;
        act(() => radice.render(<Tabs items={viste} defaultValue="panoramica" aria-label="Sezioni" onChange={(v, e) => { scelte.push(v); e?.preventDefault(); fermato = e?.defaultPrevented === true; }} />));
        const passi = contenitore.querySelectorAll<HTMLAnchorElement>('nav a')[1];
        act(() => { passi.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true })); });
        expect(scelte).toEqual([]);
        const clic = new MouseEvent('click', { bubbles: true, cancelable: true });
        act(() => { passi.dispatchEvent(clic); });
        expect(scelte).toEqual(['passi']);
        expect(fermato).toBe(true);
        expect(clic.defaultPrevented).toBe(true);
        expect(passi.getAttribute('aria-current')).toBe('page');
    });

    it('648.5 senza href, o con una voce sola senza, resta il tablist di prima con aria-selected e le frecce', () => {
        const meta = viste.map((v, i) => (i === 2 ? { value: v.value, label: v.label } : v));
        act(() => radice.render(<><Tabs items={viste.map(({ value, label }) => ({ value, label }))} value="passi" aria-label="Senza" /><Tabs items={meta} value="passi" aria-label="Meta" /></>));
        expect(contenitore.querySelectorAll('nav, a')).toHaveLength(0);
        const file = [...contenitore.querySelectorAll('[role="tablist"]')];
        expect(file).toHaveLength(2);
        const prima = [...file[0].querySelectorAll<HTMLButtonElement>('[role="tab"]')];
        expect(prima.map((b) => b.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false']);
        expect(prima.map((b) => b.getAttribute('tabindex'))).toEqual(['-1', '0', '-1']);
        prima[1].focus();
        act(() => { prima[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); });
        expect(document.activeElement).toBe(prima[2]);
    });
});
