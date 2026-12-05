import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import inglese from '../lingue/en.json';
import spagnolo from '../lingue/es.json';
import { DataTable, LabelsProvider } from './zeiras/componenti';

// Richiesta 382 al design system, rimedio provvisorio della v5.16.0 (Decisione 30366 di zr-pm): la riga della DataTable con
// onRowClick si apre anche con Spazio, come con Invio, e il testo di partenza che la riga col fuoco fa leggere lo dice. In un
// file suo: i rimedi si mettono in ascolto una volta sola, quando arrivano.

const cambiato = () => new Promise((fatto) => setTimeout(fatto));
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: ReturnType<typeof createRoot> | undefined;
afterEach(() => {
    act(() => radice?.unmount());
    radice = undefined;
    document.documentElement.lang = '';
});

type Riga = { id: string; nome: string };

/**
 * Dalla `v5.41.0` (richiesta 398) la DataTable del design system porta solo l'italiano: inglese e spagnolo li dà la cornice,
 * dai file delle lingue, col LabelsProvider. Qui li dà la prova, come la cornice, nella lingua della pagina.
 */
const DELLA_TABELLA: Record<string, { DataTable: typeof inglese.DataTable } | undefined> = { en: { DataTable: inglese.DataTable }, es: { DataTable: spagnolo.DataTable } };

function Tabella({ apri, openRow }: { apri?: (r: Riga) => void; openRow?: string }) {
    return (
        <LabelsProvider texts={DELLA_TABELLA[document.documentElement.lang] ?? {}}>
        <DataTable<Riga>
            rows={[{ id: 'r1', nome: 'Anna Bianchi' }]}
            onRowClick={apri}
            labels={openRow ? { openRow } : undefined}
            columns={[
                { key: 'nome', label: 'Nome' },
                { key: 'nota', label: 'Nota', sortable: false, render: () => <input aria-label="Nota" className="nota" /> },
                { key: 'az', label: '', srLabel: 'Azioni', sortable: false, render: () => <button type="button" className="azione">Rimuovi</button> },
            ]}
        />
        </LabelsProvider>
    );
}

const monta = async (figlio: React.ReactNode, lingua = 'it') => {
    document.documentElement.lang = lingua;
    document.body.innerHTML = '<div class="zr-shell"><div id="pagina"></div></div>';
    radice = createRoot(document.getElementById('pagina')!);
    act(() => radice!.render(figlio));
    await import('./rimedi');
    await cambiato();
};

const riga = () => document.querySelector<HTMLElement>('tbody tr')!;
const letto = () => document.getElementById(riga().getAttribute('aria-describedby') ?? '')?.textContent;
const premi = (dove: Element, opzioni: KeyboardEventInit = {}) => {
    const tasto = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true, ...opzioni });
    act(() => { dove.dispatchEvent(tasto); });

    return tasto;
};

it('Spazio sulla riga col fuoco la apre una volta, e la pagina non scorre; Invio la apre come prima (richiesta 382)', async () => {
    const apri = vi.fn();
    await monta(<Tabella apri={apri} />);

    expect(premi(riga()).defaultPrevented).toBe(true);
    expect(apri).toHaveBeenCalledTimes(1);
    expect(apri).toHaveBeenCalledWith({ id: 'r1', nome: 'Anna Bianchi' });

    premi(riga(), { key: 'Enter' });
    expect(apri).toHaveBeenCalledTimes(2);
});

it('Spazio su un campo o un pulsante dentro la riga resta loro: la riga non si apre e lo spazio non si ferma (richiesta 382)', async () => {
    const apri = vi.fn();
    await monta(<Tabella apri={apri} />);

    expect(premi(riga().querySelector('.nota')!).defaultPrevented).toBe(false);
    expect(premi(riga().querySelector('.azione')!).defaultPrevented).toBe(false);
    expect(apri).not.toHaveBeenCalled();
});

it('Spazio coi modificatori, tenuto premuto o già fermato dal modulo non apre la riga (richiesta 382)', async () => {
    const apri = vi.fn();
    await monta(<Tabella apri={apri} />);

    for (const opzioni of [{ shiftKey: true }, { ctrlKey: true }, { altKey: true }, { metaKey: true }, { repeat: true }]) {
        expect(premi(riga(), opzioni).defaultPrevented).toBe(false);
    }
    const fermo = (tasto: KeyboardEvent) => tasto.preventDefault();
    riga().addEventListener('keydown', fermo);
    premi(riga());
    riga().removeEventListener('keydown', fermo);

    expect(apri).not.toHaveBeenCalled();
});

it('una riga senza onRowClick non prende Spazio e non ha il testo (richiesta 382)', async () => {
    await monta(<Tabella />);

    expect(riga().hasAttribute('tabindex')).toBe(false);
    expect(premi(riga()).defaultPrevented).toBe(false);
    expect(document.querySelector('.zr-table-wrap > [hidden]')).toBeNull();
});

it.each([
    ['it', 'Invio o Spazio per aprire'],
    ['en', 'Press Enter or Space to open'],
    ['es', 'Pulsa Intro o Espacio para abrir'],
])('il testo di partenza della riga col fuoco dice anche Spazio, nella lingua della pagina: %s (richiesta 382)', async (lingua, testo) => {
    await monta(<Tabella apri={vi.fn()} />, lingua);

    expect(letto()).toBe(testo);
});

it('a un cambio di lingua il testo di partenza della nuova lingua dice anche Spazio (richiesta 382)', async () => {
    await monta(<Tabella apri={vi.fn()} />);
    expect(letto()).toBe('Invio o Spazio per aprire');

    document.documentElement.lang = 'en';
    act(() => radice!.render(<Tabella apri={vi.fn()} />));
    await cambiato();

    expect(letto()).toBe('Press Enter or Space to open');
});

it('il testo che il modulo passa in labels.openRow resta il suo (richiesta 382)', async () => {
    await monta(<Tabella apri={vi.fn()} openRow="Invio per aprire i destinatari in una finestra" />);

    expect(letto()).toBe('Invio per aprire i destinatari in una finestra');
});
