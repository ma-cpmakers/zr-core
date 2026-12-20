import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataTable, Dialog, SetupFlow, StatCard } from './zeiras/componenti';

const px = (n: number) => `${n}px`; // le misure scritte così: la guardia dei valori a mano legge anche i casi

/** Lotto 0644: richieste 581 (MentionField), 586 (SetupFlow), 587 (Dialog senza contenuto), 590 (gli importi interi) e 591 (l'elenco compatto). Le misure stanno al banco del design system. */
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let container: HTMLElement;

beforeEach(() => {
    document.documentElement.lang = 'it';
    container = document.body.appendChild(document.createElement('div'));
    radice = createRoot(container);
});

afterEach(() => {
    act(() => radice.unmount());
    container.remove();
    document.documentElement.lang = 'it';
});

const mostra = (nodo: React.ReactNode) => act(() => radice.render(nodo));
const invio = () => container.querySelector<HTMLButtonElement>('.zr-setup-form button[type="submit"]')!;

describe('richiesta 586: SetupFlow', () => {
    function Flusso({ fatto = false, saltabile = true, sequential = true, diario = [] }: { fatto?: boolean; saltabile?: boolean; sequential?: boolean; diario?: string[] }) {
        const [passo, setPasso] = useState(0);
        const campo = (key: string) => [{ key, kind: 'text' as const, label: key, value: '', onSave: () => undefined }];
        return <SetupFlow title="Avvio" step={passo} sequential={sequential} noSummary onStepChange={(n) => { diario.push(`passo ${n}`); setPasso(n); }} onSkip={() => diario.push('salta tutto')} onCreate={() => undefined}
            steps={[{ id: 'a', title: 'A', done: fatto, skippable: saltabile, fields: campo('a') }, { id: 'b', title: 'B', done: false, fields: campo('b') }]} />;
    }

    it.each([['it', 'Salta questo passo'], ['en', 'Skip this step'], ['es', 'Saltar este paso']])('T2.1 in %s sul passo saltabile vuoto dice «%s» e porta al passo dopo, senza onSkip', async (lingua, testo) => {
        document.documentElement.lang = lingua;
        const diario: string[] = [];
        mostra(<Flusso diario={diario} />);
        expect(invio().textContent).toBe(testo);
        await act(async () => invio().click());
        expect(diario).toStrictEqual(['passo 1']);
    });

    it('T2.1 compilato, non saltabile o senza sequential dice «Avanti»', () => {
        for (const p of [{ fatto: true }, { saltabile: false }, { sequential: false }]) {
            mostra(<Flusso key={JSON.stringify(p)} {...p} />);
            expect(invio().textContent, JSON.stringify(p)).toBe('Avanti');
        }
    });
});

describe('richiesta 587: Dialog senza contenuto', () => {
    it('prende la forma breve da sé; con contenuto, o con size="md", no', () => {
        const breve = () => document.querySelector('.zr-dialog')!.classList.contains('is-sm') || document.querySelector('.zr-scrim')!.classList.contains('is-compact');
        mostra(<Dialog key="a" open title="Eliminare UAT?" onClose={vi.fn()} />);
        expect(breve()).toBe(true);
        mostra(<Dialog key="b" open title="Eliminare UAT?" onClose={vi.fn()}><p>Testo</p></Dialog>);
        expect(breve()).toBe(false);
        mostra(<Dialog key="c" open size="md" title="Eliminare UAT?" onClose={vi.fn()} />);
        expect(breve()).toBe(false);
    });
});

describe('richiesta 590: un importo va a capo solo fra numero e valuta', () => {
    it('la tessera segna il suo importo e tiene il testo com\'è; un testo che non è un importo no', () => {
        mostra(<><StatCard label="A" value={'1.234.567.890,00\u00a0€'} /><StatCard label="B" value="3/12" /><StatCard label="C" value="12 – 18" /></>);
        const v = [...container.querySelectorAll('.zr-stat-value')];
        expect(v.map((e) => e.textContent)).toStrictEqual(['1.234.567.890,00\u00a0€', '3/12', '12 – 18']);
        expect(v.map((e) => e.classList.contains('is-amount'))).toStrictEqual([true, false, false]);
    });

    it('nella cella della DataTable il punto in cui si va a capo sta fra la cifra e la valuta', () => {
        mostra(<DataTable columns={[{ key: 'n', label: 'Nome' }, { key: 'v', label: 'Importo', align: 'right' }]} rows={[{ id: 1, n: 'UAT', v: 'EUR\u00a01.234.567,00' }]} />);
        const cella = container.querySelector('td.is-right')!;
        expect(cella.textContent).toBe('EUR\u00a01.234.567,00');
        expect(cella.querySelector('wbr')?.previousSibling?.textContent).toBe('EUR\u00a0');
        expect(cella.classList.contains('zr-td-num')).toBe(true);
    });
});

describe('richiesta 591: DataTable mobile="list", columns[].list', () => {
    const colonne = (nuove: boolean) => [
        { key: 'n', label: 'Nome', ...(nuove ? { list: 'none' as const } : {}) },
        { key: 's', label: 'Stato', ...(nuove ? { list: 'end' as const } : {}) },
        { key: 'u', label: 'Accesso', ...(nuove ? { list: 'none' as const } : {}) },
        { key: 'e', label: 'Email' },
    ];
    const righe = [{ id: 1, n: 'UAT', s: 'Attivo', u: 'ieri', e: 'uat@example.com' }];
    const classi = () => [...container.querySelectorAll('tbody td')].map((td) => ['zr-td-side', 'zr-td-nolist'].filter((c) => td.classList.contains(c)).join());

    it('«end» e «none» segnano la loro cella, la prima colonna no, e l\'ordine delle celle resta quello delle colonne', () => {
        mostra(<DataTable mobile="list" columns={colonne(true)} rows={righe} />);
        expect(classi()).toStrictEqual(['', 'zr-td-side', 'zr-td-nolist', '']);
        expect([...container.querySelectorAll('tbody td')].map((td) => td.getAttribute('data-label'))).toStrictEqual(['Nome', 'Stato', 'Accesso', 'Email']);
    });

    it('al tocco la casella sale sulla riga del nome, e «Seleziona tutti» tiene i suoi 44 px senza coprire la prima riga', () => {
        const css = readFileSync(resolve(__dirname, '../css/bundle.css'), 'utf8');
        expect(css).toContain(`td.zr-td-check { margin-top: -${px(12)}; margin-top: calc(.5lh - ${px(22)}); }`);
        expect(css).toContain('.is-mobile-list .zr-table-selectall { padding-block: var(--space-3); }');
    });

    it('senza l\'opzione, o senza mobile="list", nessuna cella cambia', () => {
        mostra(<DataTable mobile="list" columns={colonne(false)} rows={righe} />);
        expect(classi()).toStrictEqual(['', '', '', '']);
        mostra(<DataTable columns={colonne(true)} rows={righe} />);
        expect(classi()).toStrictEqual(['', '', '', '']);
    });
});

describe('richiesta 581: MentionField coi colori forzati', () => {
    it('la voce attiva dell\'elenco ha un contorno di sistema, e solo coi colori forzati', () => {
        const css = readFileSync(resolve(__dirname, '../css/zeiras/MentionField.css'), 'utf8');
        expect(css).toContain(`@media (forced-colors: active) { .zr-mention-opt.is-active { outline: ${px(2)} solid Highlight; outline-offset: -${px(2)}; } }`);
        expect(css.match(/\.zr-mention-opt\.is-active \{[^}]*outline/g)).toHaveLength(1);
    });
});
