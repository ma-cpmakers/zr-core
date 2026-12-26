import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import * as Componenti from './zeiras/componenti';

// Voci 5678 e 5745 (lotto 0668 del design system, richieste 625, 631 e 632; da zr-aiboard #5728). Sotto i 560 px il SetupFlow tiene
// il piede su una riga e la frase di nextBlocked nel passo (625); lo StepNav dà i passi di un percorso con una pagina per tappa, a
// link (631); la SetupCard con href ha per pulsante un link vero alla pagina del passo che manca (632). Le misure vere le prova il
// banco del lotto in Chromium; qui il markup e le regole, nel bundle e nel CSS diviso che le pagine caricano.
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C = Componenti as Record<string, any>;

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
