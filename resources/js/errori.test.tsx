// Voce #4716 (v5.38.0): `PaginaDErrore`, la pagina `ZrErrore` con la cornice, per i sei stati nelle tre lingue. I testi vengono da
// resources/lingue/errori, come li prepara `PagineDErrore::conLaCornice` in PHP: qui non se ne scrive uno a mano.
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import en from '../lingue/errori/en.json';
import es from '../lingue/errori/es.json';
import it_ from '../lingue/errori/it.json';
import PaginaDiDefault, { AvvisoDiRifiuto, PaginaDErrore } from './errori';

const LINGUE = { it: it_, en, es } as Record<string, Record<string, string>>;
const STATI = [404, 403, 419, 429, 500, 503];
const VERSO_LA_DASHBOARD = [404, 403];

let radice: Root | null = null;
let contenitore: HTMLElement | null = null;

afterEach(() => {
    act(() => radice?.unmount());
    contenitore?.remove();
    radice = null;
    contenitore = null;
});

function monta(stato: number, testi: Record<string, string>) {
    const props = {
        stato,
        testi: {
            titolo: testi[`${stato}.title`] ?? '',
            testo: testi[`${stato}.text`] ?? '',
            azione: (VERSO_LA_DASHBOARD.includes(stato) ? testi['backToDashboard'] : testi['retry']) ?? '',
        },
        indirizzo: VERSO_LA_DASHBOARD.includes(stato) ? '/w/acme' : '/progetti/7',
    };
    contenitore = document.createElement('div');
    document.body.append(contenitore);
    radice = createRoot(contenitore);
    act(() => radice?.render(<PaginaDErrore {...props} />));

    return { props, pagina: contenitore };
}

const casi = Object.keys(LINGUE).flatMap((lingua) => STATI.map((stato) => [lingua, stato] as const));

describe('PaginaDErrore: l\'EmptyState a tutta pagina coi testi del server (voce 4716)', () => {
    it.each(casi)('in %s, lo stato %i: un solo titolo di livello 1, la frase e il pulsante che porta all\'indirizzo', (lingua, stato) => {
        const { props, pagina } = monta(stato, LINGUE[lingua] ?? {});

        expect(props.testi.titolo).not.toBe('');
        expect([...pagina.querySelectorAll('h1')].map((titolo) => titolo.textContent)).toStrictEqual([props.testi.titolo]);
        expect(pagina.querySelector('h2, h3, h4')).toBeNull();
        expect(pagina.querySelector('p')?.textContent).toBe(props.testi.testo);
        const collegamenti = [...pagina.querySelectorAll('a')];
        expect(collegamenti.map((a) => [a.textContent, a.getAttribute('href')])).toStrictEqual([[props.testi.azione, props.indirizzo]]);
        expect(collegamenti[0]?.className).toBe('zr-btn zr-btn-primary zr-btn-md');
        expect(pagina.querySelector('button')).toBeNull();
    });

    it('un\'icona diversa per 404, 403, 419 e 500; 429 come 419 e 503 come 500; uno stato che non c\'è come 500', () => {
        const disegno = (stato: number) => {
            const { pagina } = monta(stato, LINGUE['it'] ?? {});
            const svg = pagina.querySelector('.zr-iconbox')?.innerHTML ?? '';
            act(() => radice?.unmount());
            radice = null;

            return svg;
        };
        const [d404, d403, d419, d429, d500, d503, d418] = [404, 403, 419, 429, 500, 503, 418].map(disegno);

        expect(new Set([d404, d403, d419, d500]).size).toBe(4);
        expect(d429).toBe(d419);
        expect(d503).toBe(d500);
        expect(d418).toBe(d500);
        expect(d404).not.toBe('');
    });

    it('è anche l\'esportazione di default, per il `resolve` di Inertia', () => {
        expect(PaginaDiDefault).toBe(PaginaDErrore);
    });
});

// Pagine d'errore comuni (zr-pm 31/12, criterio 5): l'avviso di un'azione rifiutata per il ruolo, coi testi E.6, E.7, E.2 ed E.8
// come li dà `PagineDErrore::rifiuto` in PHP.
describe('AvvisoDiRifiuto: l\'Alert del design system che il lettore di schermo annuncia, col collegamento in un\'altra scheda', () => {
    function avviso(testi: Record<string, string>, indirizzo: string | null) {
        const dati = {
            titolo: testi['refused.title'] ?? '',
            testo: testi['refused.text'] ?? '',
            collegamento: testi['whoToAsk'] ?? '',
            nuovaScheda: testi['newTab'] ?? '',
            indirizzo,
        };
        contenitore = document.createElement('div');
        document.body.append(contenitore);
        radice = createRoot(contenitore);
        act(() => radice?.render(<AvvisoDiRifiuto {...dati} />));

        return { dati, avviso: contenitore };
    }

    it.each(Object.keys(LINGUE))('in %s: role="alert", il titolo, la frase e «Vedi a chi chiedere» verso Persone, che si apre in un\'altra scheda', (lingua) => {
        const { dati, avviso: radiceDellAvviso } = avviso(LINGUE[lingua] ?? {}, 'https://app.zeiras.com/w/marketing/impostazioni/membri');
        const alert = radiceDellAvviso.querySelector('[role="alert"]');

        expect(dati.titolo).not.toBe('');
        expect(alert?.className).toBe('zr-alert zr-alert-danger');
        expect(alert?.querySelector('strong')?.textContent).toBe(dati.titolo);
        const collegamenti = [...(alert?.querySelectorAll('a') ?? [])];
        expect(collegamenti).toHaveLength(1);
        const [a] = collegamenti;
        expect([a?.getAttribute('href'), a?.getAttribute('target'), a?.getAttribute('rel')]).toStrictEqual([dati.indirizzo, '_blank', 'noopener']);
        expect(a?.textContent).toBe(`${dati.collegamento} ${dati.nuovaScheda}`);
        expect(a?.querySelector('.zr-visually-hidden')?.textContent).toBe(` ${dati.nuovaScheda}`);
        expect(alert?.querySelector('.zr-alert-body > div')?.textContent).toBe(`${dati.testo} ${dati.collegamento} ${dati.nuovaScheda}`);
        expect(radiceDellAvviso.querySelector('button')).toBeNull();
    });

    it('senza indirizzo (ospite, nessun workspace) l\'avviso ha titolo e frase, senza collegamento', () => {
        const { dati, avviso: radiceDellAvviso } = avviso(LINGUE['it'] ?? {}, null);

        expect(radiceDellAvviso.querySelector('[role="alert"] .zr-alert-body > div')?.textContent).toBe(dati.testo);
        expect(radiceDellAvviso.querySelector('a')).toBeNull();
    });
});
