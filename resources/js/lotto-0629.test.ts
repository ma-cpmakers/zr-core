import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Lotto 0629 del design system (tag ds-1797610681-5704, voce #5203; richieste 545 e 546): fra 720,02 e 1279 px la barra laterale
// è a icone, larga 64 px, coi nomi nel `title` e i menu accanto alla barra; il cassetto resta fino a 720 px (prima fino a 1023).
// La geometria in Chromium la provano le righe della UAT; qui le copie derivate e i moduli generati. Deve fallire se restano
// quelli del tag di prima, che non avevano la barra a icone e aprivano il cassetto fino a 1023 px.

const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const una = (testo: string, regola: string) => testo.split(regola).length - 1;
const CSS = ['zeiras/bundle.css', 'css/bundle.css', 'css/zeiras.css'];

describe('lotto 0629 del design system (richieste 545 e 546)', () => {
    it('T1.1 fra 720,02 e 1279 px la barra è da 64 px, le voci da 44 e i nomi nascosti alla vista', () => {
        for (const file of CSS) {
            const css = leggi(file);
            expect(una(css, '@media (min-width: 720.02px) and (max-width: 1279.98px) {')).toBe(1);
            expect(una(css, `:root .zr-shell { --sidebar-width: ${64}px; }`)).toBe(1);
            expect(css).toMatch(/> \.zr-nav-item \{ position: relative; width: 44px; height: 44px; min-height: 44px; padding: 0;/);
            expect(css).toMatch(/> \.zr-nav-item > \.zr-count \{ position: absolute; top: 2p[x]; right: 0;/);
        }
    });

    it('T1.2 e T1.6 il cassetto c\'è solo fino a 720 px, e lo scrim solo col cassetto', () => {
        for (const file of CSS) {
            const css = leggi(file);
            expect(una(css, '.zr-side-scrim { display: none; }')).toBe(1);
            expect(una(css, '.zr-side-scrim { display: block; position: fixed; inset: 0;')).toBe(1);
            expect(css).toMatch(/@media \(max-width: 720px\) \{ \/\* il cassetto: fino a 720 px/);
        }
        expect(leggi('js/zeiras/interni/TOP_NARROW.js')).toContain("var TOP_NARROW = '(max-width: 720px)';");
        expect(leggi('js/zeiras/interni/drawerBack.js')).toContain('window.matchMedia(TOP_NARROW).matches');
        expect(leggi('js/zeiras/interni/drawerBack.js')).not.toContain('1023px');
    });

    it('T1.3 i menu Moduli e dei workspace si aprono accanto alla barra, larghi 240 px', () => {
        for (const file of CSS) {
            expect(leggi(file)).toMatch(/:root :is\(\.zr-product-menu, \.zr-side > \.zr-ws > \.zr-ws-menu\) \{ position: fixed; left: calc\(var\(--sidebar-width\) \+ var\(--space-2\)\); right: auto; z-index: var\(--z-dropdown\); width: 240px;/);
        }
    });

    it('T1.4 il «+» resta, icona da 44, e il suo menu si apre accanto alla barra', () => {
        for (const file of CSS) {
            expect(leggi(file)).toContain(':root .zr-brand-row .zr-create { top: auto; width: 44px; height: 44px; min-height: 44px;');
        }
        expect(leggi('js/zeiras/AppShell.js')).toContain("align: rail ? 'beside' : undefined");
        expect(leggi('js/zeiras/Menu.js')).toContain("var bs = p.align === 'beside';");
    });

    it('T1.5 nella barra a icone il nome nel title, e la sigla del workspace', () => {
        const shell = leggi('js/zeiras/AppShell.js');
        expect(shell).toContain('title: rail ? it.label : undefined');
        expect(shell).toContain("var wsSigla = onPersonal ? '' : sigla(");
        expect(leggi('js/zeiras/AssistantNav.js')).toContain('title: rail ? full : undefined');
        const interni = leggi('js/zeiras/interni/SIDE_DLG.js');
        expect(interni).toContain("var RAIL = '(min-width: 720.02px) and (max-width: 1279.98px)';");
        expect(interni).toContain('function useRail()');
        for (const file of CSS) expect(leggi(file)).toContain(':root .zr-ws-switch[data-sigla]::before { content: attr(data-sigla);');
    });

    it('la barra a icone resta intera in zeiras.css: le sue righe dell\'assistente non vanno in AssistantNav.css', () => {
        const nav = leggi('css/zeiras/AssistantNav.css');
        expect(nav).not.toContain(':root .zr-asst-label:focus-visible');
        expect(nav).not.toContain(':root .zr-asst { position: relative; width: 44px;');
        expect(una(leggi('css/zeiras.css'), ':root .zr-asst .zr-asst-count { position: absolute;')).toBe(1);
    });
});
