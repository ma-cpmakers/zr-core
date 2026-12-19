// ripetizione.html: la ripetizione di una data (dalla `v5.144.0`, voce 5206, richiesta 548), il RecurrenceField del design system
// preso da zr-core come lo prende un modulo, con l'ora d'inizio e un `check` che tiene fuori il 25 dicembre col suo motivo e ogni
// domenica senza. Con `?lingua=es` o `?lingua=en` la pagina è in quella lingua. Ciò che il campo dà al modulo la pagina lo scrive
// sotto, e in console («UAT ripetizione»).
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PageHeader, RecurrenceField, type RecurrenceValue } from '../js/zeiras/componenti';
import '../css/zeiras.css';
import '../css/zeiras-token.css';

const scelti = new URLSearchParams(window.location.search);
document.documentElement.lang = scelti.get('lingua') ?? 'it';
// Revisione, R7: anche i testi della pagina nella lingua scelta.
const TESTI = {
    it: { titolo: 'UAT Nuovo appuntamento', festa: 'UAT Chiuso per festa', nessuna: 'nessuna' },
    es: { titolo: 'UAT Nueva cita', festa: 'UAT Cerrado por fiesta', nessuna: 'ninguna' },
    en: { titolo: 'UAT New appointment', festa: 'UAT Closed for the holiday', nessuna: 'none' },
}[document.documentElement.lang === 'es' || document.documentElement.lang === 'en' ? document.documentElement.lang : 'it'];

const INIZIO = '2026-12-21';
const controlla = (data: string) => (data.endsWith('-12-25') ? TESTI.festa : new Date(`${data}T12:00:00Z`).getUTCDay() === 0 ? false : null);

function Pagina() {
    const [valore, mettiValore] = useState<RecurrenceValue | null>(null);

    return (
        <main style={{ maxWidth: '640px', margin: '0 auto', padding: 'var(--space-6) var(--space-4)' }}>
            <PageHeader title={TESTI.titolo} />
            <form onSubmit={(e) => e.preventDefault()}>
                <RecurrenceField
                    start={INIZIO}
                    time
                    check={controlla}
                    onChange={(serie) => {
                        mettiValore(serie);
                        console.log('UAT ripetizione', JSON.stringify(serie));
                    }}
                />
            </form>
            <p data-uat-ripetizione="" style={{ overflowWrap: 'anywhere' }}>{valore ? JSON.stringify(valore) : TESTI.nessuna}</p>
        </main>
    );
}

createRoot(document.getElementById('pagina')!).render(<Pagina />);
