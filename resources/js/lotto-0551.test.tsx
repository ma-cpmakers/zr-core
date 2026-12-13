import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Button, DataTable, Dialog } from './zeiras/componenti';

// v5.40.0 (lotto 0551 del design system, tag ds-1796470868-ef9d). Richiesta 406 (voce 4722, zr-project-2d): una DataTable con le
// righe che si aprono col clic ha una fermata del Tab per riga; se la prima cella ha il link che apre il record, la fermata è il
// link (col suo anello) e la riga esce dal giro; senza link resta la riga, con Invio che la apre. Richiesta 407 (voce 4723): il
// Dialog destructive è un alertdialog descritto dalla domanda, e all'apertura il fuoco va sull'azione che non distrugge, mai sulla
// «×» né sull'azione distruttiva. happy-dom non disegna: getClientRects vuoto per tutti, e qui ogni elemento conta come visibile.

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
    vi.restoreAllMocks();
});

type Riga = { id: number; nome: string };
const righe: Riga[] = [{ id: 1, nome: 'Alfa' }, { id: 2, nome: 'Beta' }];
const conLink = (tabIndex?: number) => [
    { key: 'nome', label: 'Nome', render: (r: Riga) => <a href={`/progetti/${r.id}`} tabIndex={tabIndex}>{r.nome}</a> },
    { key: 'id', label: 'Numero' },
];
const senzaLink = [{ key: 'nome', label: 'Nome' }, { key: 'id', label: 'Numero' }];
const righeDelCorpo = () => [...contenitore.querySelectorAll<HTMLElement>('tbody tr.is-clickable')];

describe('richiesta 406: DataTable, una fermata del Tab per riga', () => {
    it('A1: col link nella prima cella la riga non è una fermata, il link sì', async () => {
        await act(async () => radice.render(<DataTable columns={conLink()} rows={righe} onRowClick={() => {}} />));
        expect(righeDelCorpo()).toHaveLength(2);
        righeDelCorpo().forEach((tr) => {
            expect(tr.hasAttribute('tabindex')).toBe(false);
            expect(tr.querySelector('a[href]')!.hasAttribute('tabindex')).toBe(false);
        });
    });

    it('A1: un link con tabindex -1 non è una fermata, e la riga resta nel giro', async () => {
        await act(async () => radice.render(<DataTable columns={conLink(-1)} rows={righe} onRowClick={() => {}} />));
        righeDelCorpo().forEach((tr) => expect(tr.getAttribute('tabindex')).toBe('0'));
    });

    it('A1: il link che compare dopo, senza un disegno della tabella, toglie la riga dal giro', async () => {
        let mostra: () => void = () => {};
        const Cella = ({ r }: { r: Riga }) => {
            const [pronto, setPronto] = useState(false);
            if (r.id === 1) mostra = () => setPronto(true);
            return pronto ? <a href={`/progetti/${r.id}`}>{r.nome}</a> : <span>{r.nome}</span>;
        };
        const colonne = [{ key: 'nome', label: 'Nome', render: (r: Riga) => <Cella r={r} /> }, { key: 'id', label: 'Numero' }];
        await act(async () => radice.render(<DataTable columns={colonne} rows={righe} onRowClick={() => {}} />));
        expect(righeDelCorpo()[0]!.getAttribute('tabindex')).toBe('0');
        await act(async () => mostra());
        await act(async () => {});
        expect(righeDelCorpo()[0]!.hasAttribute('tabindex')).toBe(false);
        expect(righeDelCorpo()[1]!.getAttribute('tabindex')).toBe('0');
    });

    it('A2: senza link la riga è la fermata e Invio la apre', async () => {
        const apri = vi.fn();
        await act(async () => radice.render(<DataTable columns={senzaLink} rows={righe} onRowClick={apri} />));
        const tr = righeDelCorpo()[1]!;
        expect(tr.getAttribute('tabindex')).toBe('0');
        tr.focus();
        await act(async () => { tr.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); });
        expect(apri).toHaveBeenCalledWith(righe[1]);
    });

    it('A2: senza onRowClick nessuna riga entra nel giro del Tab', async () => {
        await act(async () => radice.render(<DataTable columns={senzaLink} rows={righe} />));
        contenitore.querySelectorAll('tbody tr').forEach((tr) => expect(tr.hasAttribute('tabindex')).toBe(false));
    });
});

describe('richiesta 407: Dialog destructive', () => {
    beforeEach(() => {
        vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(() => [{}] as unknown as DOMRectList);
    });

    const piede = (
        <>
            <Button variant="danger">Elimina</Button>
            <Button variant="secondary">Annulla</Button>
        </>
    );
    const apri = (extra: { destructive?: boolean; description?: string; footer?: React.ReactNode; children?: React.ReactNode }) =>
        act(async () => radice.render(<Dialog open title="Eliminare il progetto?" onClose={() => {}} footer={piede} {...extra} />));
    const dialogo = () => document.querySelector('.zr-dialog')!;

    it('lotto 0551: è un alertdialog descritto dalla domanda', async () => {
        await apri({ destructive: true, description: 'Le schede restano nel cestino per 30 giorni.' });
        expect(dialogo().getAttribute('role')).toBe('alertdialog');
        const descrizione = document.getElementById(dialogo().getAttribute('aria-describedby')!);
        expect(descrizione?.textContent).toBe('Le schede restano nel cestino per 30 giorni.');
    });

    it('lotto 0553 (richiesta 409): senza description niente descrizione, non il corpo coi suoi campi, e la console lo dice', async () => {
        const avviso = vi.spyOn(console, 'warn').mockImplementation(() => {});
        await apri({ destructive: true, children: <p>Non si torna indietro.</p> });
        expect(dialogo().hasAttribute('aria-describedby')).toBe(false);
        expect(avviso).toHaveBeenCalledWith(expect.stringContaining('Dialog destructive senza description'));
    });

    it('A1: il fuoco va su Annulla, non sulla «×» né su Elimina', async () => {
        await apri({ destructive: true });
        expect(document.activeElement?.textContent).toBe('Annulla');
    });

    it('A1: senza un\'azione che non distrugge il fuoco resta sul dialogo', async () => {
        await apri({ destructive: true, footer: <Button variant="danger">Elimina</Button> });
        expect(document.activeElement).toBe(dialogo());
    });

    it('A1: data-autofocus vince', async () => {
        await apri({ destructive: true, children: <input data-autofocus aria-label="Nome del progetto" /> });
        expect(document.activeElement?.getAttribute('aria-label')).toBe('Nome del progetto');
    });

    it('A2: senza destructive resta dialog e il fuoco va al primo elemento; la description è la descrizione anche qui (richiesta 473, lotto 0593)', async () => {
        await apri({ description: 'Le schede restano nel cestino.' });
        expect(dialogo().getAttribute('role')).toBe('dialog');
        expect(document.getElementById(dialogo().getAttribute('aria-describedby') ?? '')?.textContent).toBe('Le schede restano nel cestino.');
        expect(document.activeElement).toBe(dialogo().querySelector('.zr-dialog-head button'));
    });
});
