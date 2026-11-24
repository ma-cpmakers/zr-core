// schede.html: le schede, i comandi della testata e i filtri del design system (dalla voce 4258, richiesta 344), presi da
// zr-core come li prende un modulo. Nessuna fila scorre di lato: le schede che non entrano diventano un menu con la scelta e il
// contatore, i filtri vanno a capo. Ciò che la pagina sceglie lo scrive in console («UAT scheda»): la UAT (righe SC) lo legge.
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, FilterBar, PageHeader, Tabs } from '../js/zeiras/componenti';
import '../css/zeiras.css';
import '../css/zeiras-token.css';

const VISTE = [
    { value: 'tutti', label: 'UAT Tutti', count: 12 },
    { value: 'aperti', label: 'UAT Aperti', count: 5 },
    { value: 'miei', label: 'UAT Assegnati a me', count: 3 },
    { value: 'scadenza', label: 'UAT In scadenza', count: 2 },
    { value: 'chiusi', label: 'UAT Chiusi', count: 7 },
    { value: 'archivio', label: 'UAT Archiviati', count: 40 },
];
const PERIODI = ['7', '30', '90', '365'].map((n) => ({ value: n, label: `UAT ${n} giorni` }));
const FILTRI = ['Fase', 'Responsabile', 'Valore', 'Data di chiusura', 'Etichette'];

function Caso({ id, children }: { id: string; children: ReactNode }) {
    return <section data-caso={id} style={{ marginBottom: 'var(--space-6)' }}>{children}</section>;
}

function Pagina() {
    const [vista, mettiVista] = useState('tutti');
    const [periodo, mettiPeriodo] = useState('7');
    const [due, mettiDue] = useState('uno');
    const scegli = (fila: string, mettere: (v: string) => void) => (v: string) => {
        mettere(v);
        console.log('UAT scheda', fila, v);
    };

    return (
        <main style={{ padding: 'var(--space-4)' }}>
            <Caso id="testata">
                <PageHeader
                    title="UAT Opportunità"
                    count={128}
                    actions={[
                        <Button key="esporta" variant="secondary" icon="download">UAT Esporta</Button>,
                        <Button key="viste" variant="secondary" icon="filter">UAT Viste salvate</Button>,
                        <Button key="nuova" variant="primary" icon="plus">UAT Nuova opportunità</Button>,
                    ]}
                />
            </Caso>
            <Caso id="sottolineate">
                <Tabs variant="underline" aria-label="UAT Viste" items={VISTE} value={vista} onChange={scegli('viste', mettiVista)} />
            </Caso>
            <Caso id="segmentate">
                <Tabs size="sm" aria-label="UAT Periodo" items={PERIODI} value={periodo} onChange={scegli('periodo', mettiPeriodo)} />
            </Caso>
            <Caso id="poche">
                <Tabs variant="underline" aria-label="UAT Due" items={[{ value: 'uno', label: 'Uno' }, { value: 'due', label: 'Due' }]} value={due} onChange={scegli('due', mettiDue)} />
            </Caso>
            <Caso id="filtri">
                <FilterBar compact searchLabel="UAT Cerca" actions={<Button variant="ghost" size="sm">UAT Azzera</Button>}>
                    {FILTRI.map((filtro) => <Button key={filtro} variant="secondary" size="sm" icon="chevronDown">{`UAT ${filtro}`}</Button>)}
                </FilterBar>
            </Caso>
        </main>
    );
}

createRoot(document.getElementById('pagina')!).render(<Pagina />);
