import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: un modulo interno del design system, senza dichiarazioni (index.d.ts dà solo i nomi esportati da componenti.js)
import { piedeInFlusso as senzaTipi } from './zeiras/interni/radioChosen';
const piedeInFlusso = senzaTipi as (foot: HTMLElement, alto: number) => boolean;

// Voce 5647 (lotto 0664 del design system, richiesta 623; da zr-pm-ac dopo il foglio della voce 5635). Il piede fisso col testo al 200 %
// lo prova il banco del lotto in Chromium, WebKit e Firefox; qui la regola che decide quando il piede smette di essere fisso e il CSS.
const css = readFileSync(resolve(__dirname, '..', 'zeiras/bundle.css'), 'utf8');

function piede(righe: Array<{ top: number; bottom: number }>) {
    const foot = document.createElement('div');
    for (const r of righe) {
        const b = foot.appendChild(document.createElement('button'));
        b.className = 'zr-btn';
        b.getBoundingClientRect = () => ({ ...r, height: r.bottom - r.top, left: 0, right: 0, width: 0, x: 0, y: r.top, toJSON: () => r }) as DOMRect;
    }
    return foot;
}

describe('lotto 0664: col testo grande il piede fisso scorre col contenuto (richiesta 623)', () => {
    it('T1.1 pulsanti su due righe: il piede prende is-flow (deve fallire se resta fisso)', () => {
        const foot = piede([{ top: 0, bottom: 44 }, { top: 52, bottom: 96 }]);
        expect(piedeInFlusso(foot, 844)).toBe(true);
        expect(foot.classList.contains('is-flow')).toBe(true);
    });

    it('T1.1 altezza disponibile sotto i 500 px: is-flow anche coi pulsanti su una riga', () => {
        expect(piedeInFlusso(piede([{ top: 0, bottom: 44 }, { top: 0, bottom: 44 }]), 499)).toBe(true);
    });

    it('T1.4 pulsanti su una riga e 500 px o più: il piede resta fisso, e perde is-flow se l\u2019aveva', () => {
        const foot = piede([{ top: 0, bottom: 44 }, { top: 2, bottom: 42 }]);
        foot.classList.add('is-flow');
        expect(piedeInFlusso(foot, 500)).toBe(false);
        expect(foot.classList.contains('is-flow')).toBe(false);
    });

    it('T1.1 e T1.3 is-flow toglie il fisso al piede di SetupFlow (nei due blocchi stretti) e a quello del Dialog', () => {
        expect(css.match(/\.zr-setup\.has-bar \.zr-setup-foot\.is-flow\s*\{\s*position:\s*static;?\s*\}/g)).toHaveLength(2); // non dagli spazi (R6)
        expect(css).toContain(':root .zr-dialog > .zr-dialog-foot.zr-dialog-foot.is-flow { position: static; }');
    });

    it('T1.2 la frase d\u2019aiuto sta sopra i pulsanti (order: -1), mai sotto', () => {
        const righe = css.split('\n').filter((r) => r.includes('.zr-setup.has-bar .zr-setup-foot > .zr-setup-status, .zr-setup.has-bar .zr-setup-block {'));
        expect(righe.length).toBeGreaterThan(0);
        for (const r of righe) expect(r).toMatch(/\.zr-setup-block \{ order: -1;/);
    });
});
