// aggiungi.html: il campo «aggiungi una riga» (dalla `v5.145.0`, voce 5207, richiesta 549), l'AddField del design system preso da
// zr-core come lo prende un modulo, dentro un `form` che conta gli invii (l'Invio nel campo non deve inviarlo) e con un campo dopo,
// per uscire col Tab. Una riga che c'è già non si aggiunge: `onAdd` torna false e il testo resta nel campo. Con `?lingua=es` o
// `?lingua=en` la pagina è in quella lingua. Ciò che il campo dà al modulo la pagina lo scrive sotto, e in console («UAT aggiungi»).
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AddField, PageHeader } from '../js/zeiras/componenti';
import '../css/zeiras.css';
import '../css/zeiras-token.css';

const scelti = new URLSearchParams(window.location.search);
document.documentElement.lang = scelti.get('lingua') ?? 'it';
const TESTI = {
    it: { titolo: 'UAT Criteri di accettazione', campo: 'Nuovo criterio', segnaposto: 'Aggiungi un criterio', note: 'UAT Note', nessuna: 'nessuna' },
    es: { titolo: 'UAT Criterios de aceptación', campo: 'Nuevo criterio', segnaposto: 'Añade un criterio', note: 'UAT Notas', nessuna: 'ninguna' },
    en: { titolo: 'UAT Acceptance criteria', campo: 'New criterion', segnaposto: 'Add a criterion', note: 'UAT Notes', nessuna: 'none' },
}[document.documentElement.lang === 'es' || document.documentElement.lang === 'en' ? document.documentElement.lang : 'it'];

function Pagina() {
    const [righe, mettiRighe] = useState<string[]>([]);
    const [chiamate, mettiChiamate] = useState(0);
    const [invii, mettiInvii] = useState(0);

    return (
        <main style={{ maxWidth: '640px', margin: '0 auto', padding: 'var(--space-6) var(--space-4)' }}>
            <PageHeader title={TESTI.titolo} />
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    mettiInvii((n) => n + 1);
                }}
            >
                <ul data-uat-righe="">
                    {righe.map((riga) => (
                        <li key={riga}>{riga}</li>
                    ))}
                </ul>
                <AddField
                    label={TESTI.campo}
                    placeholder={TESTI.segnaposto}
                    onAdd={(testo) => {
                        mettiChiamate((n) => n + 1);
                        console.log('UAT aggiungi', JSON.stringify(testo));
                        if (righe.includes(testo)) return false;
                        mettiRighe((prima) => [...prima, testo]);
                        return true;
                    }}
                />
                <p>
                    <label>
                        {TESTI.note} <input name="note" />
                    </label>
                </p>
            </form>
            <p data-uat-aggiungi="" data-chiamate={chiamate} data-invii={invii} style={{ overflowWrap: 'anywhere' }}>
                {righe.length ? JSON.stringify(righe) : TESTI.nessuna}
            </p>
        </main>
    );
}

createRoot(document.getElementById('pagina')!).render(<Pagina />);
