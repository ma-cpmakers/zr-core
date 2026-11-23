import { act, useState } from 'react';
import { createPortal } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Button, DataTable, Dialog } from './zeiras/componenti';

// v5.15.0 (richiesta 341, voce 4200; zr-pm-a0 23/11, dal caso di zr-superadmin: «Rimuovi» apriva il dialogo e subito dopo la
// riga cambiava pagina): con onRowClick il clic apre la riga solo quando non nasce da un controllo dentro di lei, né da ciò che
// una cella apre fuori dalla riga. Il clic sul resto della riga e Invio sulla riga col fuoco la aprono come prima.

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

type Riga = { id: string; nome: string };

const Portale = () => createPortal(<div id="aperto-dalla-cella">Contenuto aperto da una cella</div>, document.body);

async function tabella(apri: (r: Riga) => void, rimuovi: () => void) {
    await act(async () =>
        radice.render(
            <DataTable<Riga>
                rows={[{ id: 'r1', nome: 'Anna Bianchi' }]}
                onRowClick={apri}
                columns={[
                    { key: 'nome', label: 'Nome', render: (r) => <span className="testo">{r.nome}</span> },
                    { key: 'ruolo', label: 'Ruolo', render: () => <select aria-label="Ruolo" className="campo"><option>Membro</option></select> },
                    { key: 'nota', label: 'Nota', render: () => <input aria-label="Nota" className="nota" /> },
                    { key: 'scheda', label: 'Scheda', sortable: false, render: () => <a className="link" href="#scheda" onClick={(e) => e.preventDefault()}>Scheda</a> },
                    { key: 'nudo', label: 'Apri', sortable: false, render: () => <button type="button" className="nudo"><span className="dentro">Senza clic suo</span></button> },
                    { key: 'voce', label: 'Voce', sortable: false, render: () => <span role="menuitem" tabIndex={0} className="voce">Voce</span> },
                    { key: 'az', label: '', srLabel: 'Azioni', sortable: false, render: () => <span><Button className="rimuovi" variant="secondary" size="sm" onClick={rimuovi}>Rimuovi</Button><Portale /></span> },
                ]}
            />,
        ),
    );
}

const clic = (el: Element | null) => act(() => { el!.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
const invio = (el: Element | null) => act(() => { el!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); });
const qui = (sel: string) => contenitore.querySelector(`tbody tr ${sel}`);

it('il clic sul testo della cella apre la riga, come prima (R1)', async () => {
    const apri = vi.fn();
    await tabella(apri, vi.fn());
    await clic(qui('.testo'));
    await clic(qui('td'));
    expect(apri).toHaveBeenCalledTimes(2);
    expect(apri).toHaveBeenCalledWith({ id: 'r1', nome: 'Anna Bianchi' });
});

it('il clic su un pulsante dentro la riga fa solo la sua azione e non apre la riga (R2)', async () => {
    const apri = vi.fn();
    const rimuovi = vi.fn();
    await tabella(apri, rimuovi);
    await clic(qui('.rimuovi'));
    expect(rimuovi).toHaveBeenCalledTimes(1);
    expect(apri).not.toHaveBeenCalled();
});

it('Invio su un pulsante dentro la riga non la apre; Invio sulla riga col fuoco sì (R3)', async () => {
    const apri = vi.fn();
    const rimuovi = vi.fn();
    await tabella(apri, rimuovi);
    // Invio su un pulsante: il tasto e poi il clic che il browser ne fa
    await invio(qui('.rimuovi'));
    await clic(qui('.rimuovi'));
    expect(rimuovi).toHaveBeenCalledTimes(1);
    expect(apri).not.toHaveBeenCalled();
    await invio(contenitore.querySelector('tbody tr'));
    expect(apri).toHaveBeenCalledTimes(1);
});

it('link, campi, voci di menu e un pulsante senza clic suo non aprono la riga, nemmeno dal testo dentro il pulsante (R4)', async () => {
    const apri = vi.fn();
    await tabella(apri, vi.fn());
    for (const sel of ['.link', '.campo', '.nota', '.nudo', '.dentro', '.voce']) await clic(qui(sel));
    expect(apri).not.toHaveBeenCalled();
});

it('il clic su ciò che una cella apre fuori dalla riga non apre la riga (R5)', async () => {
    const apri = vi.fn();
    await tabella(apri, vi.fn());
    await clic(document.getElementById('aperto-dalla-cella'));
    expect(apri).not.toHaveBeenCalled();
});

it('il clic dentro un Dialog del design system aperto da una cella non apre la riga: il Dialog sta nella cella (R6)', async () => {
    const apri = vi.fn();
    await act(async () =>
        radice.render(
            <DataTable<Riga>
                rows={[{ id: 'r1', nome: 'Anna Bianchi' }]}
                onRowClick={apri}
                columns={[
                    { key: 'nome', label: 'Nome' },
                    { key: 'az', label: '', srLabel: 'Azioni', sortable: false, render: () => <Dialog open title="Togliere Anna?"><p className="corpo">Corpo del dialogo</p></Dialog> },
                ]}
            />,
        ),
    );
    const dialogo = contenitore.querySelector('tbody tr [role="dialog"]');
    expect(dialogo).not.toBeNull();
    await clic(dialogo!.querySelector('.corpo'));
    await clic(contenitore.querySelector('tbody tr .zr-scrim'));
    expect(apri).not.toHaveBeenCalled();
});

it('il clic che segue il mousedown sullo sfondo di un Dialog che si chiude non apre la riga; il clic dopo sì (R7)', async () => {
    const apri = vi.fn();
    function CellaCheSiChiude() {
        const [aperto, setAperto] = useState(true);
        return <Dialog open={aperto} title="Togliere Anna?" onClose={() => setAperto(false)}><p>Corpo</p></Dialog>;
    }
    await act(async () =>
        radice.render(
            <DataTable<Riga>
                rows={[{ id: 'r1', nome: 'Anna Bianchi' }]}
                onRowClick={apri}
                columns={[
                    { key: 'nome', label: 'Nome', render: (r) => <span className="testo">{r.nome}</span> },
                    { key: 'az', label: '', srLabel: 'Azioni', sortable: false, render: () => <CellaCheSiChiude /> },
                ]}
            />,
        ),
    );
    // il browser che manda il clic all'antenato comune fra lo sfondo tolto e la cella sotto il puntatore
    await act(() => { contenitore.querySelector('tbody tr .zr-scrim')!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, detail: 1 })); });
    expect(contenitore.querySelector('tbody tr [role="dialog"]')).toBeNull();
    await act(() => { contenitore.querySelector('tbody tr td')!.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })); });
    expect(apri).not.toHaveBeenCalled();
    await act(() => { qui('.testo')!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, detail: 1 })); });
    await act(() => { qui('.testo')!.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })); });
    expect(apri).toHaveBeenCalledTimes(1);
});
