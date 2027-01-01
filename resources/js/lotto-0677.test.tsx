import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import * as Componenti from './zeiras/componenti';

// Voce 5887 (lotto 0677 del design system, richiesta 646; da zr-board #4544 M.3, sì di zr-pm-ac 28/12). AddField con showLabel:
// l'etichetta si vede sopra il campo, va a capo fra le parole ed è la label dell'input (for/id), senza aria-label. Il nome
// accessibile, lo scorrimento e il testo al 200% li prova il banco del lotto in Chromium (React 18 e 19, 390 e 1280 px).
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C = Componenti as Record<string, any>;
const dom = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d; };
const campo = (extra: Record<string, unknown> = {}) =>
    dom(renderToStaticMarkup(createElement(C.AddField, { label: 'Nuova etichetta della scheda', placeholder: 'Scrivi…', onAdd: () => true, ...extra })));

describe('lotto 0677 · AddField con l\u0027etichetta visibile (richiesta 646)', () => {
    it('646.1 con showLabel la label sta sopra il campo, legata con for/id, e l\u0027input non ha aria-label', () => {
        const d = campo({ showLabel: true });
        const label = d.querySelector('label.zr-addfield-label');
        const input = d.querySelector('input.zr-addfield-input');
        expect(label?.textContent).toBe('Nuova etichetta della scheda');
        expect(input?.id).toBeTruthy();
        expect(label?.getAttribute('for')).toBe(input?.id);
        expect(input?.hasAttribute('aria-label')).toBe(false);
        expect(d.querySelector('.zr-addfield')?.classList.contains('has-label')).toBe(true);
        expect(label?.compareDocumentPosition(input as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });
    it('646.2 senza showLabel resta com\u0027era: nessuna label, il nome nell\u0027aria-label', () => {
        const d = campo();
        expect(d.querySelector('label')).toBeNull();
        expect(d.querySelector('input')?.getAttribute('aria-label')).toBe('Nuova etichetta della scheda');
        expect(d.querySelector('.zr-addfield')?.classList.contains('has-label')).toBe(false);
    });
    it('646.3 showLabel senza label non mostra niente', () => {
        expect(campo({ showLabel: true, label: undefined }).querySelector('label')).toBeNull();
    });
    it('646.4 il CSS dell\u0027AddField manda a capo l\u0027etichetta su una riga sua, e il tipo ha showLabel', () => {
        const css = leggi('css/zeiras/AddField.css');
        expect(css).toContain('.zr-addfield-label { flex: 1 1 100%;');
        expect(css).toContain('overflow-wrap: break-word;');
        expect(leggi('zeiras/index.d.ts')).toMatch(/AddField<[^]*?showLabel\?: boolean/);
    });
});
