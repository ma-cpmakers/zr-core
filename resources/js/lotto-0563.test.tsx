import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import inglese from '../lingue/en.json';
import spagnolo from '../lingue/es.json';
import { Cornice, CorniceDelCliente, CorniceDelloStaff, type DatiDelCliente, type DatiDellaCornice } from './index';
import { TREETABLE_LABELS, TreeTable } from './zeiras/componenti';

// v5.56.0 (lotto 0563 del design system, tag ds-1796591285-101c). Richiesta 390 (voce 4614, Decisione 31497): il TreeTable, la
// tabella ad albero. Porta solo l'italiano, come la DataTable dalla richiesta 398: inglese e spagnolo stanno nel file della lingua
// della cornice, sotto «TreeTable», e arrivano alla pagina col `LabelsProvider` della cornice. Il suo CSS sta in un file suo.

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
    document.documentElement.lang = '';
});

type Riga = { id: number; nome: string; parentId?: number };
const righe: Riga[] = [
    { id: 1, nome: 'Fase 1' },
    { id: 2, nome: 'Analisi', parentId: 1 },
];
const albero = <TreeTable label="Piano" columns={[{ key: 'nome', label: 'Nome' }]} rows={righe} onMove={() => {}} />;

const TESTI = { it: TREETABLE_LABELS, en: inglese.TreeTable, es: spagnolo.TreeTable } as const;
type Lingua = keyof typeof TESTI;
/** Testi e attributi della pagina: il nome del ramo sta in un `aria-label`, l'aiuto in uno span nascosto. */
const visibile = () => [contenitore.textContent ?? '', ...[...contenitore.querySelectorAll('*')].flatMap((e) => [...e.attributes].map((a) => a.value))].join('\n');
const chiudi = (lingua: Lingua) => TESTI[lingua].collapse.replace('{name}', 'Fase 1');
const altre = (lingua: Lingua) => (Object.keys(TESTI) as Lingua[]).filter((altra) => altra !== lingua).flatMap((altra) => [TESTI[altra].hint, chiudi(altra)]);
const mostra = async (elemento: React.ReactElement, lingua: string) => {
    document.documentElement.lang = lingua;
    await act(async () => radice.render(elemento));
};
const inSuaLingua = (lingua: Lingua) => {
    expect(visibile()).toContain(TESTI[lingua].hint + TESTI[lingua].hintMove);
    expect(visibile()).toContain(chiudi(lingua));
    expect(altre(lingua).filter((testo) => visibile().includes(testo))).toStrictEqual([]);
    expect(visibile()).not.toMatch(/\b(?:hintMove|inClosed|cantMove)\b/);
};

const dati: DatiDellaCornice = { lingua: 'it', persona: { nome: 'Ada Lovelace', email: 'ada@example.com' }, workspace: { nome: 'Marketing', slug: 'acme-marketing' }, prodotti: { project: 'attivo' } };
const datiDelCliente: DatiDelCliente = { lingua: 'it', persona: { nome: 'Marta Rossi', email: 'marta.rossi@example.com', impronta: 'a1b2c3' }, aziende: [], aggiornati_il: '2026-11-06T09:00:00+00:00' };
const persona = { nome: 'Ada Lovelace', email: 'ada@example.com' };

describe('richiesta 390: il TreeTable nella lingua della cornice (voce 4614)', () => {
    it('i file di inglese e spagnolo hanno tutti i testi del TreeTable, ognuno diverso dall\'italiano dove l\'italiano è una frase', () => {
        for (const testi of [inglese.TreeTable, spagnolo.TreeTable]) {
            expect(Object.keys(testi).sort()).toStrictEqual(Object.keys(TREETABLE_LABELS).sort());
            expect([testi.inClosed[0], testi.hintMove[0]]).toStrictEqual([' ', ' ']);
            expect(testi.hint).not.toBe(TREETABLE_LABELS.hint);
        }
    });

    it.each(['it', 'en', 'es'] as const)('nella Cornice in "%s" il TreeTable ha i suoi testi, mai quelli di un\'altra lingua né le chiavi', async (lingua) => {
        await mostra(<Cornice dati={{ ...dati, lingua }} product="project" onLogout={() => {}}>{albero}</Cornice>, lingua);
        inSuaLingua(lingua);
    });

    it.each(['it', 'en', 'es'] as const)('nella CorniceDelloStaff in "%s" il TreeTable ha i suoi testi', async (lingua) => {
        await mostra(<CorniceDelloStaff lingua={lingua} persona={persona} onLogout={() => {}}>{albero}</CorniceDelloStaff>, lingua);
        inSuaLingua(lingua);
    });

    it.each(['it', 'en', 'es'] as const)('nella CorniceDelCliente in "%s" il TreeTable ha i suoi testi', async (lingua) => {
        await mostra(<CorniceDelCliente dati={{ ...datiDelCliente, lingua }} onLogout={() => {}}>{albero}</CorniceDelCliente>, lingua);
        inSuaLingua(lingua);
    });

    it('in una lingua che zr-core non ha il TreeTable della cornice è in inglese, come la cornice', async () => {
        await mostra(<Cornice dati={{ ...dati, lingua: 'fr' }} product="project" onLogout={() => {}}>{albero}</Cornice>, 'fr');
        inSuaLingua('en');
    });

    it('fuori dalla cornice il TreeTable è nell\'italiano del design system', async () => {
        await mostra(albero, 'en');
        inSuaLingua('it');
    });
});

describe('richiesta 390: il TreeTable è un albero per il lettore di schermo, col suo CSS a parte (voce 4614)', () => {
    it('role treegrid col nome, e ogni riga dice il suo livello', async () => {
        await mostra(albero, 'it');
        const griglia = contenitore.querySelector('[role="treegrid"]');
        expect(griglia?.getAttribute('aria-label')).toBe('Piano');
        expect([...contenitore.querySelectorAll('tr[data-tt]')].map((riga) => riga.getAttribute('aria-level'))).toStrictEqual(['1', '2']);
    });

    it('con onEdit la colonna editable è un InlineEdit, senza è testo; con onMove ogni riga ha la maniglia «Sposta», senza no (T1.1)', async () => {
        const colonne = [{ key: 'nome', label: 'Nome', editable: true }];
        await mostra(<TreeTable label="Piano" columns={colonne} rows={righe} onEdit={() => {}} onMove={() => {}} />, 'it');
        expect(contenitore.querySelectorAll('.zr-inline-edit')).toHaveLength(2);
        expect([...contenitore.querySelectorAll('.zr-tt-handle')].map((m) => m.getAttribute('aria-label'))).toStrictEqual(
            ['Fase 1', 'Analisi'].map((nome) => TREETABLE_LABELS.handle.replace('{name}', nome)),
        );
        await mostra(<TreeTable label="Piano" columns={colonne} rows={righe} />, 'it');
        expect(contenitore.querySelectorAll('.zr-inline-edit, .zr-tt-handle')).toHaveLength(0);
        expect(contenitore.textContent).toContain('Analisi');
    });

    it('il ramo si chiude con Freccia sinistra e si riapre con Freccia destra, e la riga dice aria-expanded (T1.2)', async () => {
        await mostra(albero, 'it');
        const fase = () => contenitore.querySelector('tr[data-tt="1"]') as HTMLElement;
        const premi = async (key: string) => {
            fase().focus();
            await act(async () => { fase().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); });
        };
        expect(fase().getAttribute('aria-expanded')).toBe('true');
        expect(contenitore.querySelector('tr[data-tt="2"]')).not.toBeNull();
        await premi('ArrowLeft');
        expect(fase().getAttribute('aria-expanded')).toBe('false');
        expect(contenitore.querySelector('tr[data-tt="2"]')).toBeNull();
        await premi('ArrowRight');
        expect(fase().getAttribute('aria-expanded')).toBe('true');
        expect(contenitore.querySelector('tr[data-tt="2"]')).not.toBeNull();
    });

    it('le regole .zr-tt stanno in resources/css/zeiras/TreeTable.css, che il modulo importa, e non nel CSS del primo carico', () => {
        const css = (percorso: string) => readFileSync(resolve(__dirname, percorso), 'utf8');
        expect(css('../css/zeiras/TreeTable.css')).toMatch(/\.zr-tt\b/);
        expect(css('../css/zeiras.css')).not.toMatch(/\.zr-tt\b/);
        expect(css('./zeiras/TreeTable.js')).toContain("import '../../css/zeiras/TreeTable.css';");
    });
});
