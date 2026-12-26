import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Componenti from './zeiras/componenti';

// Voci 5678 e 5745 (lotto 0668 del design system, richieste 625, 631 e 632; da zr-aiboard #5728). Sotto i 560 px il SetupFlow tiene
// il piede su una riga e la frase di nextBlocked nel passo (625); lo StepNav dà i passi di un percorso con una pagina per tappa, a
// link (631); la SetupCard con href ha per pulsante un link vero alla pagina del passo che manca (632). Le misure vere le prova il
// banco del lotto in Chromium; qui il markup e le regole, nel bundle e nel CSS diviso che le pagine caricano.
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C = Componenti as Record<string, any>;
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const dom = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d; };
afterEach(() => { vi.unstubAllGlobals(); });

describe('lotto 0668 · StepNav (richiesta 631)', () => {
    const passi = [
        { id: 'a', title: 'Azienda', href: '/passi/a' },
        { id: 'b', title: 'Squadra', text: 'Chi lavora', href: '/passi/b' },
        { id: 'c', title: 'Prova', href: '/passi/c' },
    ];

    it('è un nome del modulo dei componenti, coi suoi testi', () => {
        expect(typeof C.StepNav).toBe('function');
        expect(C.STEPNAV_LABELS.stepOf).toBe('Passo {n} di {total}');
    });

    it('ogni passo con href è un link, quello di adesso ha aria-current="step" e lo stato è scritto', () => {
        const html = renderToStaticMarkup(createElement(C.StepNav, { steps: passi, current: 1 }));
        expect(html).toMatch(/^<nav class="zr-stepnav" aria-label="Passi">/);
        expect(html.match(/<a class="zr-stepnav-link"/g)).toHaveLength(3);
        expect(html.match(/aria-current="step"/g)).toHaveLength(1);
        expect(html).toContain('href="/passi/b" aria-current="step"');
        expect(html).toContain('<span class="zr-visually-hidden"> (fatto)</span>');
        expect(html).toContain('<span class="zr-visually-hidden"> (il passo di adesso)</span>');
        expect(html).toContain('<span class="zr-visually-hidden"> (dopo)</span>');
        expect(html).toContain('<b>Passo 2 di 3</b> · Squadra');
    });

    it('un passo senza href non è un link', () => {
        const html = renderToStaticMarkup(createElement(C.StepNav, { steps: [{ title: 'Solo' }], current: 0 }));
        expect(html).not.toContain('<a ');
        expect(html).toContain('<span class="zr-stepnav-link" aria-current="step">');
    });

    it('i suoi stili stanno in resources/css/zeiras/StepNav.css, che il modulo importa, e non nel CSS del primo carico', () => {
        expect(leggi('css/zeiras/StepNav.css')).toContain('.zr-stepnav-list');
        expect(leggi('js/zeiras/StepNav.js')).toContain("import '../../css/zeiras/StepNav.css';");
        expect(leggi('css/zeiras.css')).not.toContain('zr-stepnav');
        expect(leggi('zeiras/bundle.css')).toContain('@media (pointer: coarse) { .zr-stepnav-link { min-height: 44px; } }');
    });
});

describe('lotto 0668 · SetupCard con href (richiesta 632)', () => {
    const passi = [{ id: 'uno', title: 'Uno', done: true }, { id: 'due', title: 'Due' }];

    // href è una stringa o una funzione dell'indice del primo passo che manca.
    it('con href il pulsante è un link vero alla pagina del passo che manca', () => {
        const html = renderToStaticMarkup(createElement(C.SetupCard, { id: 'setup', title: 'Prepara', steps: passi, href: (indice: number) => `/passi/${passi[indice].id}` }));
        expect(html).toContain('<a class="zr-btn zr-btn-primary zr-btn-md" href="/passi/due">');
    });

    it('senza href resta il pulsante di prima', () => {
        const html = renderToStaticMarkup(createElement(C.SetupCard, { id: 'setup', title: 'Prepara', steps: passi }));
        expect(html).not.toContain('<a ');
        expect(html).toMatch(/<button[^>]*class="zr-btn zr-btn-primary/);
    });
});

describe('lotto 0668 · SetupFlow sotto i 560 px (richiesta 625)', () => {
    it('la frase di nextBlocked sta nel passo sopra il piede, nel bundle e nel CSS diviso del SetupFlow', () => {
        const regola = '@media (max-width: 559.98px) { .zr-setup.has-bar .zr-setup-block.is-step {';
        expect(leggi('zeiras/bundle.css')).toContain(regola);
        expect(leggi('css/zeiras/SetupFlow.css')).toContain(regola);
    });
});

// Rilievi della revisione della PR 405: i rami che il markup di sopra non tocca.
describe('lotto 0668 · StepNav, i rami (revisione PR 405)', () => {
    it('un done esplicito vince sulla posizione: prima di adesso ma non fatto è «dopo», dopo adesso ma fatto è «fatto»', () => {
        const d = dom(renderToStaticMarkup(createElement(C.StepNav, { steps: [{ title: 'A', done: false }, { title: 'B' }, { title: 'C', done: true }], current: 1 })));
        expect([...d.querySelectorAll('.zr-stepnav-item')].map((li) => li.className)).toEqual(['zr-stepnav-item is-next', 'zr-stepnav-item is-current', 'zr-stepnav-item is-done']);
    });

    it('tutti fatti e current fuori dall elenco: il riepilogo dice «Tutti i passi sono fatti» e nessun passo è quello di adesso', () => {
        const html = renderToStaticMarkup(createElement(C.StepNav, { steps: [{ title: 'A', done: true }, { title: 'B', done: true }], current: 5 }));
        expect(html).toContain('<b>Tutti i passi sono fatti</b>');
        expect(html).not.toContain('aria-current');
    });

    it('current fuori dall elenco e passi da fare: niente riepilogo, niente aria-current, i passi senza done sono «dopo»', () => {
        const d = dom(renderToStaticMarkup(createElement(C.StepNav, { steps: [{ title: 'A' }, { title: 'B' }], current: -1 })));
        expect(d.querySelector('.zr-stepnav-sum')?.textContent).toBe('');
        expect(d.querySelectorAll('[aria-current]')).toHaveLength(0);
        expect(d.querySelectorAll('.is-next')).toHaveLength(2);
    });

    it('in inglese e in spagnolo, dalla lingua del LabelsProvider', () => {
        const passi = [{ title: 'A', href: '/a', done: true }, { title: 'B', href: '/b' }];
        const en = renderToStaticMarkup(createElement(C.LabelsProvider, { lang: 'en' }, createElement(C.StepNav, { steps: passi, current: 1 })));
        expect(en).toContain('aria-label="Steps"');
        expect(en).toContain('<b>Step 2 of 2</b>');
        expect(en).toContain(' (done)');
        const es = renderToStaticMarkup(createElement(C.LabelsProvider, { lang: 'es' }, createElement(C.StepNav, { steps: passi, current: 1 })));
        expect(es).toContain('aria-label="Pasos"');
        expect(es).toContain('<b>Paso 2 de 2</b>');
        expect(es).toContain(' (el paso actual)');
    });

    it('onNavigate riceve l indice del passo e l evento del clic sul link', async () => {
        const chiamate: [number, string][] = [];
        const contenitore = document.body.appendChild(document.createElement('div'));
        const radice = createRoot(contenitore);
        await act(async () => radice.render(createElement(C.StepNav, { steps: [{ title: 'A', href: '/a' }, { title: 'B', href: '/b' }], current: 1,
            onNavigate: (k: number, e: { type: string; preventDefault: () => void }) => { e.preventDefault(); chiamate.push([k, e.type]); } })));
        await act(async () => contenitore.querySelectorAll<HTMLAnchorElement>('a.zr-stepnav-link')[0].click());
        expect(chiamate).toEqual([[0, 'click']]);
        act(() => radice.unmount());
        contenitore.remove();
    });
});

describe('lotto 0668 · SetupCard con href, i rami (revisione PR 405)', () => {
    it('href come stringa fissa, e con un passo fatto il link dice «Continua»', () => {
        const html = renderToStaticMarkup(createElement(C.SetupCard, { id: 'setup', title: 'Prepara', steps: [{ id: 'uno', title: 'Uno', done: true }, { id: 'due', title: 'Due' }], href: '/passi' }));
        expect(html).toContain('<a class="zr-btn zr-btn-primary zr-btn-md" href="/passi"><span>Continua</span></a>');
    });

    it('nessun passo fatto: il link dice «Comincia»', () => {
        const html = renderToStaticMarkup(createElement(C.SetupCard, { id: 'setup', title: 'Prepara', steps: [{ id: 'uno', title: 'Uno' }], href: '/passi' }));
        expect(html).toContain('<span>Comincia</span></a>');
    });

    it('con href, onOpen riceve l indice del passo che manca e l evento del clic', async () => {
        const chiamate: [number, string][] = [];
        const contenitore = document.body.appendChild(document.createElement('div'));
        const radice = createRoot(contenitore);
        await act(async () => radice.render(createElement(C.SetupCard, { id: 'setup', title: 'Prepara', steps: [{ id: 'uno', title: 'Uno', done: true }, { id: 'due', title: 'Due' }],
            href: '/passi', onOpen: (k: number, e: { type: string; preventDefault: () => void }) => { e.preventDefault(); chiamate.push([k, e.type]); } })));
        await act(async () => contenitore.querySelector<HTMLAnchorElement>('a.zr-btn')?.click());
        expect(chiamate).toEqual([[1, 'click']]);
        act(() => radice.unmount());
        contenitore.remove();
    });
});

describe('lotto 0668 · SetupFlow, il rendering sotto e sopra i 560 px (revisione PR 405)', () => {
    const stretta = (si: boolean) => vi.stubGlobal('matchMedia', (query: string) => ({ matches: si && query === '(max-width: 559.98px)', media: query,
        addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
    const flusso = () => dom(renderToStaticMarkup(createElement(C.SetupFlow, { title: 'Prepara', sequential: true, step: 0, onStepChange: () => {},
        steps: [{ id: 'a', title: 'Il nome', done: false, fields: [{ key: 'n', label: 'Nome', kind: 'text', value: '', onSave: () => {} }] }, { id: 'b', title: 'Le date', done: false }] })));
    const avanti = (d: HTMLElement) => [...d.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Avanti');

    it('sotto i 560 px la frase è un paragrafo nel passo, fuori dalla riga dei pulsanti, e «Avanti» la cita', () => {
        stretta(true);
        const d = flusso();
        const frase = d.querySelector('p.zr-setup-block.is-step');
        expect(frase).not.toBeNull();
        expect(frase?.closest('.zr-setup-go')).toBeNull();
        expect(d.querySelector('.zr-setup-go .zr-setup-block')).toBeNull();
        expect(d.querySelector('form')?.className).toContain('has-step-block');
        expect(frase?.id).toMatch(/-b$/);
        expect(avanti(d)?.getAttribute('aria-describedby')).toBe(frase?.id);
    });

    it('sopra i 560 px la frase resta nella riga dei pulsanti, come prima', () => {
        stretta(false);
        const d = flusso();
        expect(d.querySelector('.is-step')).toBeNull();
        const frase = d.querySelector('.zr-setup-go span.zr-setup-block');
        expect(frase).not.toBeNull();
        expect(avanti(d)?.getAttribute('aria-describedby')).toBe(frase?.id);
        expect(d.querySelector('form')?.className).not.toContain('has-step-block');
    });
});
