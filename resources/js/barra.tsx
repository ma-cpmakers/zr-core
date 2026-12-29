import type { createElement } from 'react';
import type { GruppoDiVoci } from './cornice';
import type { TestiDellaCornice } from './lingue';
import type { Button as Pulsante, Logo as Marchio } from './zeiras/componenti';
import { esciSenzaRighe } from './righe';

// La barra di chi arriva su una pagina senza i dati della cornice (dalla `v2.24.0`): una barra sola con il logo, le voci del
// modulo ed «Esci», che non chiedono niente al backoffice, così la persona non resta senza strada. È un pezzo a richiesta: il
// layout lo chiede con `import()` quando la cornice non c'è, e nessun ingresso riesporta niente da qui. PROVVISORIA (sì di
// zr-pm, Decisione 15190): il design system non ha ancora la barra minima, e questa ha i soli suoi pezzi (`Logo`, `Button`);
// quando c'è, si toglie e la sostituisce lui. Non è una seconda cornice (linea guida 15): niente moduli, workspace, ricerca né
// notifiche.

// Il pezzo non importa niente a valore: il layout gli dà i componenti, i testi e `createElement` (`h`) che ha già nell'ingresso, e
// la build non spezza in pezzi a parte il modulo dei componenti, le lingue e il registro (misurato: +550 byte per chiunque usi il
// layout). Neanche `react/jsx-runtime`: con il JSX il pezzo lo importa, e nella build di un frontend che porta React dentro quel
// modulo diventa un chunk a sé, da 612 byte con gzip, perché il pezzo è l'unico a chiedere lui senza il resto di React (misurato su
// zr-crm, v2.24.0: +278 byte invece dei 110 del solo pezzo). Per questo niente JSX in questo file.
export interface BarraProps {
    h: typeof createElement;
    Button: typeof Pulsante;
    Logo: typeof Marchio;
    t: Readonly<TestiDellaCornice>;
    nav?: GruppoDiVoci[] | undefined;
    active?: string | null | undefined;
    onNavigate?: ((id: string) => void) | undefined;
    onLogout: () => void;
}

// Gli stili sono in linea, coi soli token del design system per nome: il design system non ha una classe per questa barra, e il
// pacchetto non aggiunge un foglio di stile per un pezzo provvisorio.
// Dalla `v5.2.0` (#3847) la barra va a capo invece di scorrere di lato: a 320 px col testo al 200% (WCAG 1.4.10 e 1.4.4) la nav
// stretta fra il logo ed «Esci» scorreva (zr-crm: 1.027 px di voci in 96) e le voci finivano sotto il marchio. Le voci vanno a capo
// dentro la nav, e la nav, che non scende sotto la sua voce più larga (`min-content`), va sulla riga dopo quando accanto al logo non
// ci sta. L'altezza è almeno quella della topbar: quando le voci ci stanno su una riga, la barra è quella di prima. Dalla `v5.2.1` il
// box-sizing lo dice la barra (`border-box`, bordo compreso): nei moduli il preflight di Tailwind 4 lo mette a tutto, e un min-height
// pensato per `content-box` la faceva alta 49 px (R1 della revisione della v5.2.0).
export default function Barra({ h, Button, Logo, t, nav, active, onNavigate, onLogout }: BarraProps) {
    return h(
        'header',
        {
            style: {
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 'var(--space-2) var(--space-3)',
                boxSizing: 'border-box',
                minHeight: 'var(--topbar-height)',
                padding: 'var(--space-2) var(--space-4)',
                background: 'var(--surface-raised)',
                borderBottom: '1px solid var(--line)',
            },
        },
        h(Logo),
        h(
            'nav',
            { 'aria-label': t.nav, style: { display: 'flex', flexWrap: 'wrap', flex: 1, gap: 'var(--space-1)', minWidth: 'min-content' } },
            nav
                ?.flatMap((gruppo) => gruppo.items)
                .map((voce) =>
                    h(Button, { key: voce.id, size: 'sm', variant: voce.id === active ? 'secondary' : 'ghost', icon: voce.icon, 'aria-current': voce.id === active ? 'page' : undefined, onClick: () => onNavigate?.(voce.id) }, voce.label),
                ),
        ),
        h(Button, { size: 'sm', variant: 'ghost', onClick: esciSenzaRighe(onLogout) }, t.logout),
    );
}
