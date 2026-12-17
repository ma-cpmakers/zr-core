// pubblica.html: l'aspetto delle pagine pubbliche (dalla `v5.16.0`, voce #4225, richiesta 342), preso dal suo ingresso,
// `resources/js/aspetto`, come lo usa zr-bookings per le pagine che il workspace pubblica. Il tema e i due colori vengono
// dall'indirizzo, senza il cancelletto: `?tema=scuro&sfondo=1a1a2e&principale=ff8fa3` (senza un colore, quello del tema). Dentro
// il contenitore un pulsante primario, un link, un orario scelto, un servizio scelto fra più, un campo con l'errore e una
// casella spuntata; fuori, una riga coi token di sempre. La
// UAT (righe PB di uat-cornice, `--pubblica`) ne misura i contrasti in Chromium.
import { createRoot } from 'react-dom/client';
import { aspettoPubblico, PaginaPubblica, type AspettoPubblico } from '../js/aspetto';
// Prima gli stili del pacchetto, poi i componenti: il CSS a parte di un componente (ToggleGroup.css) viene dopo zeiras.css, come
// nei moduli che lo collegano dal loro app.css (revisione della PR 341, R2: al tocco i chip restavano a 40 px).
import '../css/zeiras.css';
import '../css/zeiras-token.css';
import { Button, Checkbox, Field, PageHeader, ToggleGroup } from '../js/zeiras/componenti';

const scelti = new URLSearchParams(window.location.search);
const colore = (nome: string) => {
    const valore = scelti.get(nome);

    return valore ? `#${valore}` : null;
};
const aspetto: AspettoPubblico = { tema: scelti.get('tema') === 'scuro' ? 'scuro' : 'chiaro', sfondo: colore('sfondo'), principale: colore('principale') };
const { leggibile } = aspettoPubblico(aspetto);
console.log('UAT aspetto', JSON.stringify(aspetto), leggibile ? 'leggibile' : 'illeggibile');

function Pagina() {
    return (
        <>
            <header>
                <p data-uat-fuori="" style={{ margin: 0, padding: 'var(--space-2) var(--space-4)', color: 'var(--ink)', background: 'var(--surface)' }}>
                    UAT fuori dalla pagina pubblica
                </p>
            </header>
            <PaginaPubblica aspetto={aspetto}>
                <main data-uat-pagina="" data-uat-leggibile={leggibile ? 'sì' : 'no'} style={{ maxWidth: '560px', margin: '0 auto', padding: 'var(--space-6) var(--space-4)' }}>
                    <PageHeader title="UAT Prenota una visita" />
                    <p style={{ color: 'var(--ink-muted)' }}>UAT Scegli un orario e conferma.</p>
                    <ToggleGroup aria-label="UAT Orario" options={['09:00', '10:30', '12:00']} defaultValue="10:30" />
                    <div data-uat-servizi="">
                        <ToggleGroup aria-label="UAT Servizi" multiple options={['UAT Visita', 'UAT Controllo']} defaultValue={['UAT Visita']} />
                    </div>
                    <Field label="UAT Email" type="email" defaultValue="uat" error="UAT Scrivi un indirizzo email valido" />
                    <p>
                        <a data-uat-link="" href="#condizioni" style={{ color: 'var(--pine)' }}>UAT Condizioni della prenotazione</a>
                    </p>
                    <Checkbox label="UAT Ricordamelo il giorno prima" defaultChecked />
                    <p>
                        <Button variant="primary" data-uat-primario="">UAT Prenota</Button>
                    </p>
                </main>
            </PaginaPubblica>
        </>
    );
}

createRoot(document.getElementById('pagina')!).render(<Pagina />);
