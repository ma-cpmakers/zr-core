import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Componenti from './zeiras/componenti';

// Voce 5678 (lotto 0670 del design system, richiesta 634; da zr-aiboard, Decisione zr-pm 25/12). Sotto i 560 px, con la barra, anche
// lo stato del SetupFlow («✓ Salvato», la frase dell'autosalvataggio) sta nel passo sopra il piede, che resta su una riga; dentro un
// contenitore che scorre il piede fisso si ferma a filo del fondo (bottom = −padding) e non copre la fine del passo; al tocco i pulsanti
// del piede sono alti almeno 44 px. Le misure vere le prova il banco del lotto in Chromium; qui il markup, l'effetto e le regole.
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C = Componenti as Record<string, any>;
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const dom = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d; };
const stretta = (si: boolean) => vi.stubGlobal('matchMedia', (query: string) => ({ matches: si && query === '(max-width: 559.98px)', media: query,
    addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
const passi = (campo: boolean) => [
    { id: 'a', title: 'Il nome', done: !campo, fields: campo ? [{ key: 'n', label: 'Nome', kind: 'text', value: '', onSave: () => {} }] : [] },
    { id: 'b', title: 'Le date', done: false },
];
const flusso = (campo: boolean) => createElement(C.SetupFlow, { title: 'Prepara', sequential: true, step: 0, onStepChange: () => {}, steps: passi(campo) });
let radice: Root | null = null;
afterEach(() => {
    if (radice) { const r = radice; act(() => { r.unmount(); }); radice = null; }
    document.body.innerHTML = '';
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe('lotto 0670 · SetupFlow sotto i 560 px, lo stato nel passo (richiesta 634)', () => {
    it('sotto i 560 px lo stato è un paragrafo del passo con role="status", e nel piede al suo posto c è lo spazio vuoto', () => {
        stretta(true);
        const d = dom(renderToStaticMarkup(flusso(false)));
        const stato = d.querySelector('p.zr-setup-status.is-step');
        expect(stato).not.toBeNull();
        expect(stato?.getAttribute('role')).toBe('status');
        expect(stato?.closest('.zr-setup-foot')).toBeNull();
        expect(d.querySelector('.zr-setup-foot .zr-setup-status')).toBeNull();
        expect(d.querySelector('.zr-setup-foot .zr-setup-gap')).not.toBeNull();
        expect(d.querySelector('form')?.className).toContain('has-step-status');
    });

    it('sopra i 560 px lo stato resta nel piede, come prima', () => {
        stretta(false);
        const d = dom(renderToStaticMarkup(flusso(false)));
        expect(d.querySelector('.is-step')).toBeNull();
        expect(d.querySelector('.zr-setup-foot span.zr-setup-status')?.getAttribute('role')).toBe('status');
        expect(d.querySelector('form')?.className).not.toContain('has-step-status');
    });

    it('con la frase di nextBlocked nel passo lo stato resta nel passo anche lui, e il CSS lo fa solo leggere', () => {
        stretta(true);
        const d = dom(renderToStaticMarkup(flusso(true)));
        expect(d.querySelector('p.zr-setup-block.is-step')).not.toBeNull();
        expect(d.querySelector('p.zr-setup-status.is-step')).not.toBeNull();
        const regola = '.zr-setup.has-bar .zr-setup-form.has-step-block .zr-setup-status.is-step { position: absolute; width: 1px; height: 1px;';
        expect(leggi('zeiras/bundle.css')).toContain(regola);
        expect(leggi('css/zeiras/SetupFlow.css')).toContain(regola);
    });

    it('le regole dello stato nel passo stanno nel bundle e nel CSS diviso del SetupFlow', () => {
        const regola = '.zr-setup.has-bar .zr-setup-status.is-step { display: flex; margin: auto 0 0; }';
        expect(leggi('zeiras/bundle.css')).toContain(regola);
        expect(leggi('css/zeiras/SetupFlow.css')).toContain(regola);
    });
});

describe('lotto 0670 · SetupFlow, il piede fisso dentro un contenitore che scorre (richiesta 634)', () => {
    // jsdom non fa il layout: il contenitore scorre e ha il padding, il piede è sticky, solo per getComputedStyle
    const monta = (padding: string) => {
        const originale = window.getComputedStyle.bind(window);
        vi.spyOn(window, 'getComputedStyle').mockImplementation((el: Element, pseudo?: string | null) => {
            const cs = originale(el, pseudo);
            const finto = (cambi: Record<string, string>) => new Proxy(cs, { get: (t, k) => (typeof k === 'string' && k in cambi ? cambi[k] : Reflect.get(t, k)) });
            if ((el as HTMLElement).dataset?.scorre) return finto({ overflowY: 'auto', paddingBottom: padding });
            if (el.classList?.contains('zr-setup-foot')) return finto({ position: 'sticky' });
            return cs;
        });
        vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
        stretta(true);
        const sc = document.createElement('div');
        sc.dataset.scorre = '1';
        document.body.appendChild(sc);
        const r = createRoot(sc);
        radice = r;
        act(() => { r.render(flusso(false)); });
        return sc.querySelector('.zr-setup-foot') as HTMLElement;
    };

    it('col padding in fondo al contenitore il piede si ferma a filo del fondo: bottom = −padding', () => {
        expect(monta('24px').style.bottom).toBe('-24px');
    });

    it('senza padding il piede non ha bottom', () => {
        expect(monta('0px').style.bottom).toBe('');
    });

    it('allo smontaggio il bottom si toglie', () => {
        const piede = monta('24px');
        const r = radice as Root;
        act(() => { r.render(createElement('div')); });
        expect(piede.style.bottom).toBe('');
    });
});

describe('lotto 0670 · SetupFlow al tocco (richiesta 634)', () => {
    it('i pulsanti del piede sono alti almeno 44 px col dito, nel CSS del primo carico e nel bundle', () => {
        for (const f of ['css/zeiras.css', 'zeiras/bundle.css']) {
            expect(leggi(f)).toMatch(/@media \(pointer: coarse\) \{[^}]*\.zr-setup-foot \.zr-btn \{ min-height: 44px; \}/);
        }
    });
});
