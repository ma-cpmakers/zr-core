import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { EmptyState, LabelsProvider, SectionCard, StatCard, StatGrid } from './zeiras/componenti';

// Lotto 0626 del design system (tag ds-1797580595-03a0, voce #5201; richieste 533-537, aderenza al mockup unico): la StatCard che è
// un comando (533), lo StatGrid (534), la SectionCard coi numeri (535) e la Panoramica (537), i primi passi dell'EmptyState (536).
// Deve fallire se: la tessera con `href` o `onClick` non è un link o un pulsante, lo StatGrid non è un `dl` col suo nome, il titolo
// della carta coi numeri non apre la cosa, i primi passi non compaiono o compaiono senza `steps` (le copie del tag di prima non hanno
// niente di tutto questo).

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

const rendi = async (elemento: React.ReactElement) => {
    await act(async () => radice.render(elemento));
};

describe('lotto 0626: numeri e sezioni come nel mockup unico (voce 5201)', () => {
    it('533 con href la tessera è un link, con onClick un pulsante, senza nessuno dei due nessun comando', async () => {
        await rendi(<StatCard label="Clienti" value="12" href="/clienti" />);
        expect(contenitore.querySelector('a')?.getAttribute('href')).toBe('/clienti');
        // Il nome letto è etichetta e valore: `aria-labelledby` nomina tutti e due.
        const nome = (contenitore.querySelector('a')!.getAttribute('aria-labelledby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent);
        expect(nome).toStrictEqual(['Clienti', '12']);
        await rendi(<StatCard label="Clienti" value="12" onClick={() => {}} />);
        const pulsante = contenitore.querySelector('button')!;
        expect((pulsante.getAttribute('aria-labelledby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent)).toStrictEqual(['Clienti', '12']);
        await rendi(<StatCard label="Clienti" value="12" />);
        expect(contenitore.querySelectorAll('a, button')).toHaveLength(0);
        // La riga del piede c'è anche senza `delta`: in una fila le tessere sono alte uguali.
        expect(contenitore.querySelector('.zr-stat-foot')).not.toBeNull();
    });

    it('534 lo StatGrid è un elenco di definizioni col nome dato, una coppia dt/dd per tessera', async () => {
        await rendi(<StatGrid label="I numeri del mese"><StatCard label="Clienti" value="12" /><StatCard label="Ordini" value="3" /></StatGrid>);
        const elenco = contenitore.querySelector('dl')!;
        expect(elenco.getAttribute('aria-label')).toBe('I numeri del mese');
        expect([elenco.querySelectorAll('dt').length, elenco.querySelectorAll('dd').length]).toStrictEqual([2, 2]);
    });

    it('535 la carta coi numeri: il titolo apre la cosa col nome «Apri …» e il piede dice ciò che chiede attenzione', async () => {
        await rendi(<SectionCard variant="numbers" title="Vendite" icon="chart" href="/vendite" attention={{ text: '2 offerte scadute', tone: 'coral' }}>x</SectionCard>);
        const apri = contenitore.querySelector('a[href="/vendite"]')!;
        expect(apri.getAttribute('aria-label')).toBe('Apri Vendite');
        expect(contenitore.textContent).toContain('2 offerte scadute');
        let aperta = 0;
        await rendi(<SectionCard variant="numbers" title="Vendite" icon="chart" onOpen={() => { aperta += 1; }}>x</SectionCard>);
        const pulsante = contenitore.querySelector('button')!;
        expect(pulsante.getAttribute('aria-label')).toBe('Apri Vendite');
        act(() => pulsante.click());
        expect(aperta).toBe(1);
    });

    it('537 la Panoramica e la sezione di sempre hanno classi diverse; senza variante niente comando nel titolo', async () => {
        await rendi(<SectionCard variant="overview" title="Panoramica">x</SectionCard>);
        expect(contenitore.querySelector('section')?.classList.contains('is-overview')).toBe(true);
        await rendi(<SectionCard title="Panoramica">x</SectionCard>);
        expect(contenitore.querySelector('.is-overview')).toBeNull();
        expect(contenitore.querySelectorAll('a, button')).toHaveLength(0);
    });

    it('536 coi steps «Per cominciare» e un pulsante per passo; senza steps niente', async () => {
        await rendi(<EmptyState title="Nessun cliente" steps={[{ text: 'Importa i contatti', action: { label: 'Importa', onClick: () => {} } }, { text: 'Crea il primo', action: { label: 'Crea', href: '/nuovo' } }]} />);
        expect(contenitore.textContent).toContain('Per cominciare');
        expect([...contenitore.querySelectorAll('button, a')].map((e) => e.textContent)).toStrictEqual(['Importa', 'Crea']);
        await rendi(<EmptyState title="Nessun cliente" />);
        expect(contenitore.textContent).not.toContain('Per cominciare');
        // Il titolo viene dalle etichette comuni: segue la lingua della pagina.
        await rendi(<LabelsProvider lang="en"><EmptyState title="No customers" steps={[{ text: 'Import', action: { label: 'Import' } }]} /></LabelsProvider>);
        expect(contenitore.textContent).toContain('Get started');
    });
});
