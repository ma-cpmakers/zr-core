import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Lotto 0616 del design system (tag ds-1797505669-8368, richieste 510-515): ogni regola nuova arriva una volta sola nel CSS
// che il modulo del suo componente porta con sé, e i moduli generati hanno ciò che le richieste chiedono. Deve fallire se
// le copie derivate restano quelle del tag di prima, o se una regola finisce in un CSS che il componente non importa.

const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const una = (testo: string, regola: string) => testo.split(regola).length - 1;

describe('lotto 0616 del design system (richieste 510-515)', () => {
    it('510 SettingsLayout ha il suo modulo e il suo CSS, col passaggio sotto i 900 px della pagina', () => {
        const modulo = leggi('js/zeiras/SettingsLayout.js');
        expect(modulo).toContain("import '../../css/zeiras/SettingsLayout.css';");
        expect(leggi('js/zeiras/componenti.js')).toMatch(/\bSettingsLayout\b/);
        const css = leggi('css/zeiras/SettingsLayout.css');
        expect(una(css, '.zr-settings-grid { display: grid; grid-template-columns: 240px minmax(0, 720px);')).toBe(1); // dal lotto 0623 (richiesta 530) le sezioni al più 720 px
        expect(una(css, '@container (max-width: 899.98px)')).toBe(1);
        expect(leggi('css/zeiras.css')).not.toContain('.zr-settings-grid');
    });

    it('511 le carte della DealPipeline: filo neutro, fase vinta e persa, trattativa ferma, nel CSS che DealPipeline importa', () => {
        expect(leggi('js/zeiras/DealPipeline.js')).toContain("import '../../css/zeiras/KanbanBoard.css';");
        expect(leggi('js/zeiras/DealPipeline.js')).toContain("'is-stage-' + k");
        const css = leggi('css/zeiras/KanbanBoard.css');
        // Dal lotto 0621 (richiesta 525) il colore dello stato sta sulla carta anche fuori dalla lavagna: il fantasma del tocco è nel body.
        // Dal lotto 0623 (richiesta 531) il filo neutro è --ink-muted, non più il tipo «attività».
        expect(una(css, '\n.zr-deal { --zr-deal-filo: var(--ink-muted); }')).toBe(1);
        expect(una(css, '} .zr-deal.is-stale, .zr-deal.is-stage-lost { --zr-deal-filo: var(--coral); }')).toBe(1);
        expect(una(css, '} .zr-deal.is-stage-won { --zr-deal-filo: var(--pine); }')).toBe(1);
        expect(css).not.toMatch(/\.zr-deal[^{]*\{[^}]*border-left/);
        // Il filo lo disegna questa regola, da 3 px (`--border-rule`, non i 4,5 px della carta colorata), e la tinta vince sullo
        // stato: la carta colorata non la prende. Sta nel CSS della DealPipeline, non nell'ingresso. Dal lotto 0621 (richiesta 525) è la
        // regola comune delle carte senza colore della lavagna, anche presa e trascinata (lotto-0621.test.ts).
        const filo = ':root .zr-lanes .zr-card:not(.has-color) { border-color: transparent; box-shadow: inset var(--border-rule) 0 0 var(--zr-deal-filo, var(--ink-muted)), var(--shadow-card-ring); }';
        expect(una(css, filo)).toBe(1);
        expect(una(css, ':root .zr-lanes .zr-card:not(.has-color):hover { box-shadow: inset var(--border-rule) 0 0 var(--zr-deal-filo, var(--ink-muted)),')).toBe(1);
        expect(leggi('css/zeiras.css')).not.toContain('--zr-deal-filo');
    });

    it('512 la barra di stato nella cornice: la prop statusBar dell\'AppShell e le sue regole nel CSS d\'ingresso', () => {
        expect(leggi('js/zeiras/AppShell.js')).toMatch(/has-status/);
        expect(leggi('js/zeiras/AppShell.js')).toMatch(/zr-main-status/);
        const ingresso = leggi('css/zeiras.css');
        expect(una(ingresso, '.zr-main.has-status { --zr-main-body-pt: 0px;')).toBe(1);
        expect(una(ingresso, '.zr-main-status { flex: none; padding-bottom: env(safe-area-inset-bottom, 0px);')).toBe(1);
    });

    it('513 la StatCard compatta nel CSS che StatCard importa', () => {
        expect(leggi('js/zeiras/StatCard.js')).toMatch(/is-compact/);
        const css = leggi('css/zeiras/StatCard.css');
        expect(una(css, '.zr-stat.is-compact .zr-stat-row { order: 0; }')).toBe(1);
        expect(una(css, '.zr-stat.is-compact .zr-stat-value { font-size: var(--text-heading-2);')).toBe(1);
    });

    it('514 MODULES_NAV dà alla Dashboard l\'icona della casa', () => {
        const modulo = leggi('js/zeiras/MODULES_NAV.js');
        expect(modulo).toContain("{ id: 'home', label: 'Dashboard', icon: 'home', home: true }");
        expect(modulo).not.toMatch(/label: 'Dashboard', icon: 'grid'/);
    });

    it('515 la DataTable in lista nasconde il «·» in fondo alla riga quando la cella dopo va a capo', () => {
        expect(leggi('js/zeiras/DataTable.js')).toContain("toggleAttribute('data-line-end'");
        // Una volta nell'elenco sotto i 720 px e una nella sua copia per il riquadro (`cardsBelow`, lotto 0654).
        expect(una(leggi('css/zeiras/DataTable.css'), 'td[data-line-end]::after { visibility: hidden; }')).toBe(2);
    });
});
