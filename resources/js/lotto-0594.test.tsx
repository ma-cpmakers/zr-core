import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppShell, KanbanBoard } from './zeiras/componenti';

// v5.98.0 (voce #5085; lotto 0594 del design system, ds-1797174388-981c; richiesta 476). Il banco del lotto (384 prove con
// React 18 e 19, le geometrie a 390 e 720 px di Board, CRM e Project) sta in ~/.local/share/zr-core/revisioni/banco-0594:
// qui la regola che i moduli prendono dal pacchetto, «‹ genitore» solo dove il genitore porta da qualche parte.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;

beforeEach(() => {
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
});

const LISTE = [{ id: 'a', title: 'Da fare', cards: [] }];

describe('lotto 0594: sotto i 720 px il percorso della lavagna è «‹ genitore»', () => {
    it('T1.1 (476) con onCrumb la KanbanBoard ha «‹ genitore» col percorso completo nel nome, e il clic dice il livello', () => {
        const onCrumb = vi.fn();
        act(() => radice.render(<KanbanBoard product="Board" folder="Marketing" title="Lancio di primavera" lists={LISTE} onCrumb={onCrumb} />));
        const nav = contenitore.querySelector('nav.zr-board-crumbs');
        const indietro = nav?.querySelector('a.zr-crumb-back');
        // deve fallire se: «‹ genitore» manca, il suo nome non porta il genitore e la pagina, o il clic non arriva al modulo
        expect(nav?.classList.contains('has-back')).toBe(true);
        expect(indietro?.getAttribute('aria-label')).toMatch(/Marketing.*Board.*Lancio di primavera/);
        act(() => (indietro as HTMLAnchorElement).click());
        expect(onCrumb).toHaveBeenCalledWith('folder', expect.anything());
    });

    it('T1.1 (474, 476) senza onCrumb non c\'è «‹ genitore»: il percorso resta su una riga, come nella v5.97.0', () => {
        act(() => radice.render(<KanbanBoard product="Board" folder="Marketing" title="Lancio di primavera" lists={LISTE} />));
        const nav = contenitore.querySelector('nav.zr-board-crumbs');
        // deve fallire se: un genitore che non porta da nessuna parte diventa un link «‹ genitore»
        expect(nav?.querySelector('.zr-crumb-back')).toBeNull();
        expect(nav?.classList.contains('has-back')).toBe(false);
        expect(nav?.querySelectorAll('a .zr-crumb-text')).toHaveLength(2);
    });

    it('T1.1 (476) AppShell: «‹ genitore» col testo dato in labels quando il genitore ha href; senza href né onCrumb non c\'è', () => {
        const crumbBack = 'Volver a {parent}. Ruta: {path}';
        act(() => radice.render(<AppShell crumbs={[{ label: 'Marketing', href: '/w/marketing' }, { label: 'Lancio' }]} labels={{ crumbBack }} />));
        const indietro = contenitore.querySelector('nav.zr-shell-crumbs a.zr-crumb-back');
        // deve fallire se: il genitore con href non diventa «‹ genitore», o il nome non viene dal testo della lingua
        expect(indietro?.getAttribute('href')).toBe('/w/marketing');
        expect(indietro?.getAttribute('aria-label')).toMatch(/^Volver a Marketing\. Ruta: .*Marketing.*Lancio/);
        act(() => radice.render(<AppShell crumbs={[{ label: 'Marketing' }, { label: 'Lancio' }]} labels={{ crumbBack }} />));
        // deve fallire se: un genitore che non porta da nessuna parte diventa un link
        expect(contenitore.querySelector('nav.zr-shell-crumbs .zr-crumb-back')).toBeNull();
    });
});
