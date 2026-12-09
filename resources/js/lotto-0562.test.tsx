import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import inglese from '../lingue/en.json';
import spagnolo from '../lingue/es.json';
import { ColumnsMenu, LabelsProvider } from './zeiras/componenti';
import type { Column } from '../zeiras/index';

// v5.54.0 (lotto 0562 del design system, tag ds-1796578572-ec94). Richiesta 423 (voce 4816, R4 della revisione della v5.49.0):
// nel selettore «Colonne» la casella dell'unica colonna visibile, che non si può togliere, dice perché è spenta; in italiano dal
// bundle, in inglese e spagnolo dal file della lingua (chiave DataTable). R1 della revisione della v5.54.0.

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

type Riga = { id: number; nome: string; email: string };
const libere: Column<Riga>[] = [
    { key: 'nome', label: 'Nome' },
    { key: 'email', label: 'Email' },
];

const casella = (chiave: string) => contenitore.querySelector<HTMLInputElement>(`[data-col="${chiave}"] input`)!;
const apri = () => act(() => contenitore.querySelector<HTMLButtonElement>('.zr-colmenu-toggle')!.click());

describe('richiesta 423: la casella dell\'unica colonna visibile dice perché è spenta (voce 4816)', () => {
    it('T1.1: con una sola colonna visibile la sua casella è spenta e si sente «Email, l\'unica visibile»', () => {
        act(() => radice.render(<ColumnsMenu columns={libere} visibleColumns={['email']} onChange={() => {}} />));
        apri();
        expect(casella('email').checked).toBe(true);
        expect(casella('email').getAttribute('aria-disabled')).toBe('true');
        expect(casella('email').getAttribute('aria-label')).toBe('Email, l\'unica visibile');
        expect(casella('nome').checked).toBe(false);
        expect(casella('nome').getAttribute('aria-label') ?? '').not.toContain('unica');
    });

    it('T1.2: con due colonne visibili nessuna casella dice «unica»', () => {
        act(() => radice.render(<ColumnsMenu columns={libere} visibleColumns={['nome', 'email']} onChange={() => {}} />));
        apri();
        for (const chiave of ['nome', 'email']) {
            expect(casella(chiave).getAttribute('aria-label') ?? '').not.toContain('unica');
            expect(casella(chiave).getAttribute('aria-disabled')).not.toBe('true');
        }
    });

    it('T1.2: l\'unica visibile che è anche obbligatoria resta «obbligatoria»', () => {
        const conObbligatoria: Column<Riga>[] = [{ key: 'nome', label: 'Nome', required: true }, { key: 'email', label: 'Email' }];
        act(() => radice.render(<ColumnsMenu columns={conObbligatoria} visibleColumns={['nome']} onChange={() => {}} />));
        apri();
        expect(casella('nome').getAttribute('aria-label')).toBe('Nome, obbligatoria');
    });

    it.each([
        ['en', inglese.DataTable, 'Email, the only visible column'],
        ['es', spagnolo.DataTable, 'Email, la única columna visible'],
    ])('T1.1: in %s il testo arriva dal file della lingua alla casella', (_l, testi, nome) => {
        act(() => radice.render(
            <LabelsProvider texts={{ DataTable: testi }}>
                <ColumnsMenu columns={libere} visibleColumns={['email']} onChange={() => {}} />
            </LabelsProvider>,
        ));
        apri();
        expect(casella('email').getAttribute('aria-label')).toBe(nome);
    });
});
