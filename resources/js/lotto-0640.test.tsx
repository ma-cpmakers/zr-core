import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// v5.155.0 (voci 5374, 5379, 5380, 5381 e 5382; lotto 0640 del design system; richieste 574-578). Le misure vere, col mouse e col
// dito e col testo al 200%, le prova il banco del lotto (~/.local/share/zr-core/revisioni/banco-0640): qui le copie derivate e i
// moduli generati. Deve fallire se restano quelli del tag di prima.

const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const una = (testo: string, regola: string) => testo.split(regola).length - 1;

describe('lotto 0640 del design system (richieste 574-578)', () => {
    it('la scelta di «Ordina per» della DataTable va a capo invece di tagliarsi (richiesta 574)', () => {
        // Una volta nelle schede sotto i 720 px e una nella loro copia per il riquadro (`cardsBelow`, lotto 0654).
        expect(leggi('css/bundle.css').match(/\.zr-table-sortbar \.zr-select select \{ height: auto; min-height: \d+px;/g)).toHaveLength(2);
    });

    it('la FilterBar non ha più una soglia fissa: su una riga quando ci sta, da oneRowFrom se la pagina lo dà (richiesta 575)', () => {
        const barra = leggi('js/zeiras/FilterBar.js');
        expect(barra).toContain('from = p.oneRowFrom || 0');
        expect(barra).not.toMatch(/oneRowFrom[^;]*: 1192/);
        // Con la ricerca, sotto i 720 px della finestra, due righe: se no stringendo la finestra il comando usciva (revisione, R1).
        expect(barra).toContain("if (p.search !== false && window.matchMedia && window.matchMedia('(max-width: 720px)').matches) return false;");
    });

    it('con mobile="list" al tocco la casella stessa è 44×44 (richiesta 576)', () => {
        expect(leggi('css/bundle.css')).toMatch(/is-mobile-list[^{}]*td\.zr-td-check \.zr-check input \{[^}]*width: 44px; height: 44px;/);
    });

    it('col testo ingrandito «Presto» e il numero stanno sotto il nome nella barra laterale (richiesta 577)', () => {
        for (const file of ['css/bundle.css', 'css/zeiras.css']) {
            expect(una(leggi(file), '@container zr-voci (min-width: 4em) and (max-width: 12em) { .zr-nav-group:not(.is-products) .zr-nav-item { flex-wrap: wrap;'), file).toBe(1);
            // La pastiglia cresce col numero (revisione, R2).
            expect(leggi(file).match(/\.zr-nav-item > \.zr-count \{ height: auto; min-height: \d+px; \}/g), file).toHaveLength(1);
        }
    });

    it('al tocco la freccia del TreeTable sta sulla prima riga del nome, e la regola resta nel suo CSS (richiesta 578)', () => {
        expect(una(leggi('css/zeiras/TreeTable.css'), '.zr-tt-tree { align-items: baseline; }')).toBe(1);
        expect(leggi('css/zeiras.css')).not.toContain('zr-tt-tree');
    });
});
