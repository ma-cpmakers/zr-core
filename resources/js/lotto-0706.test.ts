import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Voce 0706 (lotto 0706 del design system, richieste 686 e 687; da zr-cashflow, sì di zr-pm-ac 01/01). Il Pager va a capo
// col testo grande: la scelta delle righe per pagina e «Pagina 1 di 10» non escono dalla riga a finestra stretta. La ricerca
// della FilterBar scende sotto la sua larghezza propria (min-width 0 sul campo) e non allarga la colonna che la contiene.
// L'aspetto lo prova il banco del lotto in Chromium (it, en, es, testo al 200%); qui le regole nei CSS che si installano.
const leggi = (percorso: string) => readFileSync(resolve(__dirname, '..', percorso), 'utf8');
const righe = (css: string) => css.split('\n').map((riga) => riga.replace(/\/\*.*?\*\//g, '').trim());

describe('lotto 0706 · Pager a capo (richiesta 686)', () => {
    const pager = righe(leggi('css/zeiras/Pager.css'));
    it('686.1 la scelta delle righe per pagina va a capo e non supera la riga', () => {
        const regola = pager.find((riga) => riga.startsWith('.zr-pager-size {')) ?? '';
        expect(regola).toContain('flex-wrap: wrap');
        expect(regola).toContain('max-width: 100%');
    });
    it('686.2 sotto la finestra stretta la scelta si centra, nel CSS del Pager', () => {
        const inizio = pager.findIndex((riga) => riga.startsWith('@media (max-width: 719px)'));
        expect(inizio).toBeGreaterThan(-1);
        expect(pager.slice(inizio, pager.indexOf('}', inizio))).toContain('.zr-pager-size { justify-content: center; }');
    });
    it('686.3 sotto la finestra stretta l\'etichetta va a capo dopo il suo nowrap; «Pagina 1 di 10» no (lotto 0712, richiesta 696)', () => {
        const nowrap = pager.findIndex((riga) => riga.startsWith('.zr-pager-size label {') && riga.includes('white-space: nowrap'));
        const inizio = pager.findIndex((riga, posto) => posto > nowrap && riga.startsWith('@media (max-width: 719px)'));
        const normale = pager.findIndex((riga, posto) => posto > inizio && riga === '.zr-pager-size label { white-space: normal; }');
        expect(nowrap).toBeGreaterThan(-1);
        expect(inizio).toBeGreaterThan(nowrap);
        expect(normale).toBeGreaterThan(inizio);
        expect(pager.slice(inizio, normale)).not.toContain('}');
        expect(pager.join('\n')).not.toMatch(/\.zr-pager-of[^{]*\{[^}]*white-space: normal/);
    });
});

describe('lotto 0706 · ricerca della FilterBar (richiesta 687)', () => {
    const zeiras = righe(leggi('css/zeiras.css'));
    it('687.1 il campo della ricerca scende sotto la sua larghezza propria', () => {
        expect(zeiras).toContain('.zr-filter-search input { min-width: 0; }');
    });
    it('687.2 la ricerca non supera la larghezza di chi la contiene', () => {
        expect(zeiras.find((riga) => riga.startsWith('.zr-filter-search {'))).toContain('max-width: 100%');
    });
    it('687.3 le due regole stanno anche nel CSS intero', () => {
        const bundle = righe(leggi('css/bundle.css'));
        expect(bundle).toContain('.zr-filter-search input { min-width: 0; }');
        expect(bundle).toContain('.zr-pager-size label { white-space: normal; }');
    });
});
