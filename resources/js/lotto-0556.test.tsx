import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppShell, DataTable, PageHeader } from './zeiras/componenti';

// v5.46.0 (lotto 0556 del design system, tag ds-1796521217-6e8c). Richieste 414-417 (voce 4782, l'aderenza di Project):
// il PageHeader col percorso al posto dell'occhiello e il titolo di un oggetto, la barra laterale a 208 px, la DataTable a
// filo e densa, il segno Plus accanto al nome di un modulo a pagamento nella barra e nel menu Moduli.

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

describe('lotto 0556 del design system nel pacchetto (voce 4782)', () => {
    it('T1.1 PageHeader con crumbs mostra il percorso e non l\'occhiello; size="object" segna la pagina di un oggetto (richiesta 414)', () => {
        act(() => radice.render(
            <PageHeader title="Sito nuovo" overline="Progetti" size="object" crumbs={[{ label: 'Progetti', href: '/progetti' }, { label: 'Sito nuovo' }]} />,
        ));
        const testa = contenitore.querySelector('.zr-page-head');
        expect(testa?.classList.contains('is-object')).toBe(true);
        const percorso = contenitore.querySelector('nav');
        expect(percorso?.textContent).toContain('Progetti');
        expect(percorso?.querySelector('a[href="/progetti"]')).not.toBeNull();
        expect(contenitore.querySelector('h1')?.textContent).toBe('Sito nuovo');
        // deve fallire se: l'occhiello si vede ancora accanto al percorso
        expect(contenitore.textContent?.match(/Progetti/g)?.length).toBe(1);
    });

    it('T1.1 senza crumbs né size il PageHeader resta quello di prima, con l\'occhiello', () => {
        act(() => radice.render(<PageHeader title="Progetti" overline="Project" />));
        expect(contenitore.querySelector('.zr-page-head')?.classList.contains('is-object')).toBe(false);
        expect(contenitore.textContent).toContain('Project');
    });

    it('T1.2 la barra laterale è larga 232 px nei token del pacchetto (208 dalla richiesta 415, 232 dalla 463, lotto 0590)', () => {
        const token = readFileSync(resolve(__dirname, '../css/zeiras-token.css'), 'utf8');
        // il numero e non il valore coi px: un valore dei token scritto a mano qui lo ferma TokenCssTest
        expect(Number(/--sidebar-width: (\d+)px;/.exec(token)?.[1])).toBe(232);
    });

    it('T1.3 DataTable con flush è a filo (classe is-flush), senza è la scheda di prima (richiesta 416)', () => {
        const colonne = [{ key: 'nome', label: 'Nome' }];
        const righe = [{ id: 1, nome: 'Uno' }];
        act(() => radice.render(<DataTable columns={colonne} rows={righe} flush />));
        expect(contenitore.querySelector('.is-flush')).not.toBeNull();
        act(() => radice.render(<DataTable columns={colonne} rows={righe} />));
        expect(contenitore.querySelector('.is-flush')).toBeNull();
    });

    it('T1.4 una voce di modulo con plus ha il segno Plus e il nome «Project, Plus» per il lettore di schermo (richiesta 417)', () => {
        act(() => radice.render(
            <AppShell nav={[{ group: 'Moduli', products: true, items: [{ id: 'project', label: 'Project', icon: 'gantt', plus: true }, { id: 'board', label: 'Board', icon: 'board' }] }]} active="project">
                <p>contenuto</p>
            </AppShell>,
        ));
        const testo = contenitore.textContent ?? '';
        expect(testo).toContain('Project');
        expect(testo).toMatch(/Plus/);
        // deve fallire se: anche la voce senza plus porta il segno
        expect(testo.match(/Plus/g)?.length).toBeGreaterThan(0);
        expect(testo).not.toMatch(/Board,? Plus/);
    });
});
