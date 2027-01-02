import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Lotto 0716 del design system (richiesta 700, zr-pm-ac 02/01): i componenti con del testo non hanno più un'altezza fissa in px,
// che col testo ingrandito lo tagliava; hanno una `min-height` in rem, che cresce con lui, o la stessa misura in rem. Un'altezza
// in px resta solo dove non c'è testo: icone, pallini, aree di tocco, separatori, barre. L'aspetto a 100 % e a 320 px col testo al
// 200 % lo prova il banco del lotto in Chromium e WebKit; qui la copia del design system e i CSS generati. Deve fallire sul tag di
// prima, che ne aveva 120.
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');

// Le regole del foglio, col selettore normalizzato e le dichiarazioni; quelle dentro un @media contano come le altre.
const regole = (css: string) =>
    [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
        selettore: m[1].split(/\s+/).filter(Boolean).join(' '),
        dichiarazioni: m[2].split(';').map((d) => d.trim()).filter(Boolean),
    }));
const altezzaInPx = (d: string) => {
    const m = /^height\s*:\s*([0-9.]+)px$/.exec(d);
    return m !== null && Number(m[1]) > 1;
};
const conAltezzaInPx = (css: string) => [...new Set(regole(css).filter((r) => r.dichiarazioni.some(altezzaInPx)).map((r) => r.selettore))].sort();

// I selettori che nel design system al tag ds-1798888394-4279 hanno ancora un'altezza in px: nessuno porta testo.
const SENZA_TESTO = [
    '.is-mobile-list .zr-table-selectall .zr-check input',
    '.zr-acomp > .zr-btn.zr-acomp-send',
    '.zr-actx-x',
    '.zr-address-ico',
    '.zr-ai-label .zr-icon',
    '.zr-appt-m .zr-ws-dot',
    '.zr-ask-btn',
    '.zr-ask-x',
    '.zr-asst-bubble::before',
    '.zr-asst-dot',
    '.zr-asst-dot.is-inline',
    '.zr-asst-open',
    '.zr-botcheck-box',
    '.zr-btn-icon.zr-btn-md',
    '.zr-btn-icon.zr-btn-sm',
    '.zr-btn-spin',
    '.zr-cal-dot',
    '.zr-cal-nav .zr-btn-icon',
    '.zr-cal.is-month .zr-cal-ev, .zr-cal.is-month .zr-cal-more',
    '.zr-card-actions',
    '.zr-card-actions::after',
    '.zr-card-cover',
    '.zr-card-vote::after',
    '.zr-check input',
    '.zr-check-box',
    '.zr-col-handle',
    '.zr-col-handle::after',
    '.zr-colfilter-btn',
    '.zr-colfilter-btn::after',
    '.zr-color',
    '.zr-combo-x',
    '.zr-combo-x::after',
    '.zr-datefield-beside.zr-btn-icon.zr-btn-md',
    '.zr-flow-add',
    '.zr-flow-link',
    '.zr-hero-shot-bar i',
    '.zr-iconbox',
    '.zr-iconbox-sm',
    '.zr-iconbox-xs',
    '.zr-label-dot',
    '.zr-label-x',
    '.zr-label-x::after',
    '.zr-label-x::after, .zr-label-add::after',
    '.zr-mention-plus',
    '.zr-mention-x',
    '.zr-mention-x::after',
    '.zr-notif-dot',
    '.zr-notif-item .zr-iconbox-sm',
    '.zr-plus-state-icon',
    '.zr-product-icon',
    '.zr-progress-track',
    '.zr-radio input',
    '.zr-radio-dot',
    '.zr-radio-dot::after',
    '.zr-reorder-handle',
    '.zr-search input::-webkit-search-cancel-button',
    '.zr-search-item .zr-iconbox-sm',
    '.zr-setup-chip-x',
    '.zr-setup-chip-x::after',
    '.zr-setupcard-icon',
    '.zr-skel span',
    '.zr-swatch',
    '.zr-switch-thumb',
    '.zr-switch-track',
    '.zr-table-selectall .zr-check::after',
    '.zr-table-wrap.is-mobile-list > .zr-table-scroll > .zr-table > tbody > tr > td.zr-td-check .zr-check input',
    '.zr-table-wrap.is-slow > .zr-table-scroll tbody td::after',
    '.zr-td-check .zr-check::after',
    '.zr-th-sort::after',
    '.zr-toast-close',
    '.zr-tt-spacer',
    '.zr-tt-toggle, .zr-tt-handle',
    '.zr-tt-toggle::after, .zr-tt-handle::after',
    '.zr-typing i',
    '.zr-ws-dot',
    '.zr-ws-me',
    ':is(.zr-page-actions, .zr-filterbar) .zr-btn-icon.zr-btn-md:not([role="dialog"] *, .zr-menu *)',
    ':root .zr-brand-row .zr-create',
    ':root :is(.zr-nav-group, .zr-side-foot) > .zr-nav-item',
];

describe('lotto 0716 · nessuna altezza fissa in px dove c\'è del testo (richiesta 700)', () => {
    it.each(['zeiras/bundle.css', 'css/bundle.css'])('in %s le altezze in px sono solo quelle senza testo', (f) => {
        const css = leggi(f);
        expect(conAltezzaInPx(css)).toStrictEqual(SENZA_TESTO);
        // Nessuna regola dà a un elemento un corpo del testo e un'altezza in px insieme.
        const conTesto = regole(css).filter((r) => r.dichiarazioni.some((d) => /^font-size\s*:/.test(d) && !/^font-size\s*:\s*0(?:px)?$/.test(d)));
        expect(conTesto.filter((r) => r.dichiarazioni.some(altezzaInPx)).map((r) => r.selettore)).toStrictEqual([]);
    });

    it('la Label cresce col testo: min-height in rem e nessuna altezza', () => {
        const label = regole(leggi('zeiras/bundle.css')).find((r) => r.selettore === '.zr-label');
        expect(label?.dichiarazioni.some((d) => /^min-height\s*:\s*[0-9.]+rem$/.test(d))).toBe(true);
        expect(label?.dichiarazioni.some((d) => /^height\s*:/.test(d))).toBe(false);
    });

    it('zeiras.css e i CSS divisi non hanno altezze in px che bundle.css non ha', () => {
        const divisi = readFileSync(resolve(__dirname, '..', 'css/zeiras.css'), 'utf8');
        for (const s of conAltezzaInPx(divisi)) expect(SENZA_TESTO).toContain(s);
    });
});
