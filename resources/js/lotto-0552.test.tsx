import { act, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import inglese from '../lingue/en.json';
import italiano from '../lingue/it.json';
import spagnolo from '../lingue/es.json';
import { Cornice, CorniceDelCliente, CorniceDelloStaff, type DatiDelCliente, type DatiDellaCornice } from './index';
import { caricaLingue } from './lingue';
import { DataTable } from './zeiras/componenti';

// v5.41.0 (lotto 0552 del design system, tag ds-1796478563-b2f0). Richiesta 398 (voce 4735): la DataTable porta solo l'italiano, e
// le altre lingue gliele dà l'app con `LabelsProvider texts.DataTable`. La cornice le prende dal file della lingua che chiede già
// per sé (`resources/lingue/<lingua>.json`, chiave `DataTable`): nessuna richiesta in più, e la pagina dentro la cornice ha la
// tabella nella lingua della cornice. Fuori dalla cornice, senza `LabelsProvider`, la tabella è in italiano.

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
    vi.restoreAllMocks();
});

// Voce #5973 (richiesta 655, testi v9): la casella dell'intestazione è «Seleziona questa pagina» (`selectPage`), non più «Seleziona tutti».
const SELEZIONA_TUTTI = { it: 'Seleziona questa pagina', en: 'Select this page', es: 'Seleccionar esta página' } as const;
type Lingua = keyof typeof SELEZIONA_TUTTI;
const tabella = <DataTable columns={[{ key: 'nome', label: 'Nome' }]} rows={[{ id: 1, nome: 'Alfa' }]} selectable />;
/** Testi e attributi della pagina: «Seleziona questa pagina» è il nome della casella dell'intestazione. */
const visibile = () => [contenitore.textContent ?? '', ...[...contenitore.querySelectorAll('*')].flatMap((e) => [...e.attributes].map((a) => a.value))].join('\n');
const mostra = async (elemento: React.ReactElement, lingua: string) => {
    document.documentElement.lang = lingua;
    await act(async () => radice.render(elemento));
};
const altre = (lingua: Lingua) => (Object.keys(SELEZIONA_TUTTI) as Lingua[]).filter((altra) => altra !== lingua).map((altra) => SELEZIONA_TUTTI[altra]);

const dati: DatiDellaCornice = { lingua: 'it', persona: { nome: 'Ada Lovelace', email: 'ada@example.com' }, workspace: { nome: 'Marketing', slug: 'acme-marketing' }, prodotti: { crm: 'attivo' } };
const datiDelCliente: DatiDelCliente = { lingua: 'it', persona: { nome: 'Marta Rossi', email: 'marta.rossi@example.com', impronta: 'a1b2c3' }, aziende: [], aggiornati_il: '2026-11-06T09:00:00+00:00' };
const persona = { nome: 'Ada Lovelace', email: 'ada@example.com' };

describe('richiesta 398: la DataTable nella lingua della cornice (voce 4735 · T1.2)', () => {
    it.each(['it', 'en', 'es'] as const)('nella Cornice in "%s" la DataTable ha i suoi testi, mai quelli di un\'altra lingua né le chiavi', async (lingua) => {
        await mostra(<Cornice dati={{ ...dati, lingua }} product="crm" onLogout={() => {}}>{tabella}</Cornice>, lingua);
        expect(visibile()).toContain(SELEZIONA_TUTTI[lingua]);
        expect(altre(lingua).filter((testo) => visibile().includes(testo))).toStrictEqual([]);
        expect(visibile()).not.toMatch(/\bselectPage\b/);
    });

    it.each(['it', 'en', 'es'] as const)('nella CorniceDelloStaff in "%s" la DataTable ha i suoi testi', async (lingua) => {
        await mostra(<CorniceDelloStaff lingua={lingua} persona={persona} onLogout={() => {}}>{tabella}</CorniceDelloStaff>, lingua);
        expect(visibile()).toContain(SELEZIONA_TUTTI[lingua]);
        expect(altre(lingua).filter((testo) => visibile().includes(testo))).toStrictEqual([]);
    });

    it.each(['it', 'en', 'es'] as const)('nella CorniceDelCliente in "%s" la DataTable ha i suoi testi', async (lingua) => {
        await mostra(<CorniceDelCliente dati={{ ...datiDelCliente, lingua }} onLogout={() => {}}>{tabella}</CorniceDelCliente>, lingua);
        expect(visibile()).toContain(SELEZIONA_TUTTI[lingua]);
        expect(altre(lingua).filter((testo) => visibile().includes(testo))).toStrictEqual([]);
    });

    it('in una lingua che zr-core non ha la DataTable della cornice è in inglese, come la cornice', async () => {
        await mostra(<Cornice dati={{ ...dati, lingua: 'fr' }} product="crm" onLogout={() => {}}>{tabella}</Cornice>, 'fr');
        expect(visibile()).toContain(SELEZIONA_TUTTI.en);
        expect(altre('en').filter((testo) => visibile().includes(testo))).toStrictEqual([]);
    });

    it('quando la lingua della Cornice cambia la pagina resta montata e la DataTable passa alla lingua nuova (revisione R4)', async () => {
        let montata = 0;
        const Conta = () => {
            useEffect(() => {
                montata += 1;
            }, []);
            return null;
        };
        const pagina = <><Conta />{tabella}</>;
        await mostra(<Cornice dati={{ ...dati, lingua: 'en' }} product="crm" onLogout={() => {}}>{pagina}</Cornice>, 'en');
        expect(visibile()).toContain(SELEZIONA_TUTTI.en);
        await mostra(<Cornice dati={{ ...dati, lingua: 'es' }} product="crm" onLogout={() => {}}>{pagina}</Cornice>, 'es');
        await act(() => vi.dynamicImportSettled());

        expect([visibile().includes(SELEZIONA_TUTTI.es), ...altre('es').map((testo) => visibile().includes(testo)), montata]).toStrictEqual([true, false, false, 1]);
    });

    it('i file di inglese e spagnolo hanno i testi della DataTable, l\'italiano no (è del design system)', () => {
        expect(inglese.DataTable.selectPage).toBe(SELEZIONA_TUTTI.en);
        expect(spagnolo.DataTable.selectPage).toBe(SELEZIONA_TUTTI.es);
    });

    it('testiDellaTabella dà lo stesso oggetto a ogni chiamata, congelato; per l\'italiano e una lingua non pronta niente', () => {
        const lingue = caricaLingue({ '../lingue/it.json': italiano, '../lingue/en.json': inglese, '../lingue/es.json': spagnolo });
        const una = lingue.testiDellaTabella('es');
        expect(una?.DataTable?.selectPage).toBe(SELEZIONA_TUTTI.es);
        expect(lingue.testiDellaTabella('es-ES')).toBe(una);
        expect([una, lingue.testiDellaTabella('en')]).toStrictEqual([
            { DataTable: spagnolo.DataTable, TreeTable: spagnolo.TreeTable },
            { DataTable: inglese.DataTable, TreeTable: inglese.TreeTable },
        ]);
        expect(Object.isFrozen(una)).toBe(true);
        expect(lingue.testiDellaTabella('de')?.DataTable?.selectPage).toBe(SELEZIONA_TUTTI.en);
        expect(lingue.testiDellaTabella('it')).toStrictEqual({});
        expect('DataTable' in italiano).toBe(false);
        expect(caricaLingue({ '../lingue/it.json': italiano }, { '../lingue/es.json': () => Promise.resolve(spagnolo) }).testiDellaTabella('es')).toStrictEqual({});
    });
});
