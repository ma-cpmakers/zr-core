import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import { RecordHeader } from './zeiras/componenti';

// v5.152.0 (voci 5340-5343; lotto 0637 del design system; richieste 561-564). La geometria e i tocchi veri a 1440, 1280, 900 e
// 390 px li prova il banco del lotto (~/.local/share/zr-core/revisioni/banco-0637) e, sulle pagine di prova, le righe LG, CE e RL
// di uat-cornice: qui le copie derivate e i moduli generati. Deve fallire se restano quelli del tag di prima.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const una = (testo: string, regola: string) => testo.split(regola).length - 1;
const interi = ['zeiras/bundle.css', 'css/bundle.css'];
const primoCarico = [...interi, 'css/zeiras.css'];

describe('lotto 0637 del design system (richieste 561-564)', () => {
    it('i collegamenti del meta di RecordHeader hanno .zr-link, chi non ha href resta testo (richiesta 561)', () => {
        const contenitore = document.body.appendChild(document.createElement('div'));
        const radice = createRoot(contenitore);
        act(() => radice.render(<RecordHeader name="Maria Rossi" meta={[{ icon: 'mail', text: 'maria@esempio.it', href: '#mail' }, { icon: 'phone', text: '+39 02 123', href: '#tel' }, { icon: 'building', text: 'Torino' }]} />));
        expect([...contenitore.querySelectorAll('.zr-record-meta a')].map((a) => [a.className, a.getAttribute('href')])).toStrictEqual([['zr-link', '#mail'], ['zr-link', '#tel']]);
        expect(contenitore.querySelectorAll('.zr-record-meta li')[2].textContent).toBe('Torino');
        act(() => radice.unmount());
        contenitore.remove();
    });

    it('al tocco le aree dei contatti stanno sotto i testi, così a capo ognuno apre il suo; il rimedio R12 non c\'è più (richieste 561 e 396)', () => {
        for (const file of primoCarico) {
            expect(una(leggi(file), '@media (pointer: coarse) { .zr-record-meta { isolation: isolate; } .zr-record-meta .zr-link::after { z-index: -1; } .zr-record-meta li:has(> a) { pointer-events: none; } .zr-record-meta li > a { pointer-events: auto; } }')).toBe(1);
        }
        expect(leggi('css/rimedi.css')).not.toContain('.zr-record-meta');
    });

    it('il «+» accanto al logo non si abbassa del 50% della testata, e nella barra a icone resta com\'era (richiesta 562)', () => {
        for (const file of primoCarico) {
            const css = leggi(file);
            expect(una(css, '\n.zr-brand-row .zr-create { position: relative; top: auto; transform: none; }')).toBe(1);
            expect(una(css, ':root .zr-brand-row .zr-create { top: auto; width: 44px; height: 44px; min-height: 44px;')).toBe(1);
        }
    });

    it('la ricerca ha un anello solo, attorno al campo intero, e la × nel colore dell\'icona senza immagini (richiesta 563)', () => {
        for (const file of primoCarico) {
            const css = leggi(file);
            expect(css.match(/\n\.zr-search:has\(input:focus-visible\) \{ outline: \d+px solid var\(--focus\); outline-offset: \d+px; \}/g)).toHaveLength(1);
            expect(una(css, '.zr-search:has(input:focus-visible) input { outline: none; }')).toBe(1);
            expect(css).not.toContain('.zr-search:not(.is-open):has(input:focus-visible)');
            const svuota = css.match(/\.zr-search input::-webkit-search-cancel-button \{([^}]*)\}/)?.[1] ?? '';
            expect(svuota).toContain('appearance: none;');
            expect(svuota).toContain('color: var(--ink-muted);');
            expect(svuota).toContain('currentColor');
            expect(svuota).not.toContain('url(');
            // WebKit dà al segno una maschera sua, e i colori forzati tolgono le sfumature (revisione, R1 e R2)
            expect(svuota).toContain('-webkit-mask: none; mask: none; align-self: center;');
            expect(una(css, '@media (forced-colors: active) { .zr-search input::-webkit-search-cancel-button { forced-color-adjust: none; color: CanvasText; } }')).toBe(1);
            expect(una(css, '@media (pointer: coarse) { .zr-search input { align-self: stretch; } .zr-search input::-webkit-search-cancel-button { width: 44px; height: 44px; margin-left: 0; } }')).toBe(1);
            expect(una(css, '.zr-search input:placeholder-shown::-webkit-search-cancel-button { display: none; }')).toBe(1);
        }
    });

    it('il pulsante d\'invio degli assistenti è alto come il campo, e in basso se il campo cresce (richiesta 564)', () => {
        for (const file of [...interi, 'css/zeiras/AssistantPanel.css']) {
            const css = leggi(file);
            expect(una(css, '.zr-acomp { display: flex; align-items: flex-end; gap: var(--space-2); }')).toBe(1);
            // Dal lotto 0716 (richiesta 700) il campo ha una min-height in rem, che col testo cresce: il pulsante resta della stessa misura in px.
            const campo = ((r) => (r === undefined ? undefined : String(Number(r) * 16)))(css.match(/\n\.zr-acomp-input \{[^}]* min-height: ([\d.]+)rem;/)?.[1]);
            expect(campo).toBeDefined();
            expect(css.match(/\n\.zr-acomp > \.zr-btn\.zr-acomp-send \{ flex: none; width: (\d+)px; height: (\d+)px; \}/)?.slice(1)).toStrictEqual([campo, campo]);
            expect(css).toMatch(/\.zr-acomp-input \{ min-height: 2\.75rem; \} \.zr-acomp > \.zr-btn\.zr-acomp-send \{ width: 44px; height: 44px; \}/);
            expect(css).toMatch(/\.zr-acomp-input \{ box-sizing: border-box;/);
        }
    });
});
