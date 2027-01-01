import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import * as Componenti from './zeiras/componenti';

// Voce 0707 (lotto 0707 del design system, richieste 684 e 685; da zr-board, sì di zr-pm-ac 01/01). DataTable con sortBar={false}:
// niente «Ordina per» sopra le schede quando l'ordine lo dà la pagina. AddField con showLabel="narrow": l'etichetta si vede solo
// col campo sotto i 30em (container query), sopra resta la label ma nascosta. L'aspetto lo prova il banco del lotto in Chromium;
// qui le copie derivate e i moduli generati. Deve fallire se restano quelli del tag di prima.
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C = Componenti as Record<string, any>;
const dom = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d; };
const colonne = [{ key: 'nome', label: 'Nome', sortable: true }, { key: 'quando', label: 'Quando', sortable: true }];
const righe = [{ id: 1, nome: 'Anna', quando: 'lunedì' }, { id: 2, nome: 'Bruno', quando: 'martedì' }];
const tabella = (extra: Record<string, unknown> = {}) =>
    dom(renderToStaticMarkup(createElement(C.DataTable, { columns: colonne, rows: righe, ...extra })));
const campo = (extra: Record<string, unknown> = {}) =>
    dom(renderToStaticMarkup(createElement(C.AddField, { label: 'Nuova etichetta', placeholder: 'Scrivi…', onAdd: () => true, ...extra })));

describe('lotto 0707 · DataTable sortBar (richiesta 684)', () => {
    it('684.1 con sortBar={false} non c\u0027è «Ordina per» sopra le schede', () => {
        expect(tabella({ sortBar: false }).querySelector('.zr-table-sortbar')).toBeNull();
    });
    it('684.2 senza sortBar resta com\u0027era: la scelta c\u0027è', () => {
        expect(tabella().querySelector('.zr-table-sortbar')).not.toBeNull();
        expect(tabella({ sortBar: true }).querySelector('.zr-table-sortbar')).not.toBeNull();
    });
    it('684.3 il tipo ha sortBar', () => {
        expect(leggi('zeiras/index.d.ts')).toContain('sortBar?: boolean;');
    });
});

describe('lotto 0707 · AddField showLabel="narrow" (richiesta 685)', () => {
    it('685.1 con "narrow" la label c\u0027è, legata all\u0027input, e il riquadro ha is-label-narrow', () => {
        const d = campo({ showLabel: 'narrow' });
        const label = d.querySelector('label.zr-addfield-label');
        const input = d.querySelector('input.zr-addfield-input');
        expect(label?.getAttribute('for')).toBe(input?.id);
        expect(d.querySelector('.zr-addfield')?.classList.contains('is-label-narrow')).toBe(true);
    });
    it('685.2 con showLabel vero resta com\u0027era: niente is-label-narrow', () => {
        expect(campo({ showLabel: true }).querySelector('.zr-addfield')?.classList.contains('is-label-narrow')).toBe(false);
    });
    it('685.3 sopra i 30em l\u0027etichetta è nascosta ma leggibile, nel CSS dell\u0027AddField e in quello intero', () => {
        for (const file of ['css/zeiras/AddField.css', 'css/bundle.css']) {
            const css = leggi(file);
            expect(css, file).toContain('.zr-addfield.is-label-narrow { container: zr-addfield / inline-size; }');
            expect(css, file).toMatch(/@container zr-addfield \(min-width: 30em\) \{ \.zr-addfield-label \{ position: absolute; width: 1px; height: 1px;[^}]*clip-path: inset\(50%\);/);
        }
        expect(leggi('zeiras/index.d.ts')).toContain("showLabel?: boolean | 'narrow';");
    });
});
