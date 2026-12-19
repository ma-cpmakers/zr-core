import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppShell, LabelsProvider, SavedViewsMenu, SetupFlow } from './zeiras/componenti';

// v5.148.0 (voci 5218, 5294, 5295, 5296; lotto 0633 del design system, ds-1797677680-6ed0; richieste 550-553). Il banco del
// lotto (93 prove con React 18 e 19, le geometrie a 390, 720 e 1280 px) sta in ~/.local/share/zr-core/revisioni/banco-0633:
// qui le regole che i moduli prendono dal pacchetto.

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

const CSS = ['zeiras/bundle.css', 'css/bundle.css', 'css/zeiras.css'];
const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const trova = (selettore: string) => document.querySelector<HTMLElement>(selettore);

describe('550 il percorso sotto i 720 px e la freccia del selettore', () => {
    const nav = [{ group: 'Moduli', products: true, items: [{ id: 'home', label: 'Home', icon: 'home' as const, tone: 'pine' as const, href: '/' }] }];
    const disegna = (crumbs: { label: string; href?: string }[]) => act(() => radice.render(<AppShell product="home" nav={nav} crumbs={crumbs} />));
    const percorso = () => trova('nav.zr-shell-crumbs')!;
    const solo = () => trova('main')!.classList.contains('is-crumb-solo');

    it('T1.2 il percorso è intero, senza «‹ genitore», e la prima voce porta il segno solo quando è il nome del modulo', () => {
        disegna([{ label: 'Marketing', href: '/w/marketing' }, { label: 'Lancio' }]);
        // deve fallire se: torna «‹ genitore», o a 390 px sparisce una prima voce che non è il modulo
        expect(percorso().querySelector('.zr-crumb-back')).toBeNull();
        expect(percorso().classList.contains('is-in-module')).toBe(false);
        expect(solo()).toBe(false);
        disegna([{ label: 'Home', href: '/' }, { label: 'Impostazioni Home', href: '/i' }, { label: 'Profilo' }]);
        // deve fallire se: «Home» si legge due volte, accanto ad «Apri il menu» e nel percorso
        expect(percorso().classList.contains('is-in-module')).toBe(true);
        expect(solo()).toBe(false);
    });

    it('T1.3 quando senza il nome del modulo resta solo la pagina aperta, il percorso non c\'è', () => {
        disegna([{ label: 'Home', href: '/' }, { label: 'Notifiche' }]);
        // deve fallire se: resta una riga col solo titolo della pagina
        expect(solo()).toBe(true);
    });

    it('T1.1 a T1.3 nei tre CSS: a capo sotto i 720 px, la voce del modulo e il percorso di una voce sola nascosti, la freccia del selettore non rovesciata da chiuso', () => {
        for (const file of CSS) {
            const css = leggi(file);
            const riga = css.split('\n').find((una) => una.startsWith('@media (max-width: 720px) { .zr-shell-crumbs {'));
            expect(riga).toContain('.zr-shell-crumbs.is-in-module > :first-child, .zr-shell-crumbs.is-in-module > :first-child + svg, .zr-main.is-crumb-solo > .zr-crumbbar { display: none; }');
            expect(css).not.toMatch(/\.zr-shell-crumbs[^{]*\{[^}]*flex-wrap: nowrap/);
            // deve fallire se: il selettore chiuso in fondo alla barra ha la freccia in su (richiesta 415)
            expect(css).not.toContain('.zr-side > .zr-ws .zr-ws-chev');
        }
    });
});

describe('551 SetupFlow: il tetto facoltativo di un campo e il contatore vicino al limite', () => {
    const disegna = (lang: string, value: string, maxLength?: number) => act(() => radice.render(
        <LabelsProvider lang={lang}>
            <SetupFlow title="Avvio" step={0} onStepChange={() => undefined} onSkip={() => undefined} onCreate={() => undefined} steps={[{ id: 'a', title: 'Passo', done: false, fields: [{ key: 'd', label: 'Descrizione', kind: 'longtext', value, maxLength, onSave: () => undefined }] }]} />
        </LabelsProvider>,
    ));

    it('T1.1 a 9.951 caratteri su 10.000 il contatore nelle tre lingue; a 8.999 non c\'è', () => {
        for (const [lang, testo] of [['it', '9.951 di 10.000 caratteri'], ['en', '9,951 of 10,000 characters'], ['es', '9.951 de 10.000 caracteres']] as const) {
            disegna(lang, 'x'.repeat(9951), 10000);
            // deve fallire se: il contatore manca, o resta «9951/10000»
            expect(trova('.zr-field-count')?.textContent).toBe(testo);
            act(() => radice.render(null));
        }
        disegna('it', 'x'.repeat(8999), 10000);
        // deve fallire se: il contatore c'è anche lontano dal limite
        expect(trova('.zr-field-count')).toBeNull();
    });

    it('T1.2 e T1.3 senza tetto nessun contatore; col tetto il testo oltre non si taglia', () => {
        disegna('it', 'x'.repeat(9999));
        expect(trova('.zr-field-count')).toBeNull();
        act(() => radice.render(null));
        disegna('it', 'x'.repeat(10050), 10000);
        const campo = trova('textarea') as HTMLTextAreaElement;
        // deve fallire se: il campo taglia ciò che la persona incolla
        expect(campo.value).toHaveLength(10050);
        expect(campo.hasAttribute('maxlength')).toBe(false);
        expect(trova('.zr-field-count')?.textContent).toBe('10.050 di 10.000 caratteri');
    });
});

describe('552 SavedViewsMenu: il messaggio del rifiuto nel dialogo', () => {
    const clic = (elemento: Element | null | undefined) => act(async () => { (elemento as HTMLElement).click(); });
    const pulsante = (testo: RegExp) => [...document.querySelectorAll<HTMLElement>('button, [role^=menuitem]')].find((uno) => testo.test(uno.getAttribute('aria-label') ?? '') || testo.test(uno.textContent ?? ''));

    async function rifiuta(azione: 'onRename' | 'onDelete', errore: unknown) {
        const rifiuto = vi.fn(() => Promise.reject(errore));
        act(() => radice.render(<SavedViewsMenu activeId={1} views={[{ id: 1, name: 'Vista', own: true, editable: true }]} {...{ [azione]: rifiuto }} />));
        await clic(trova('.zr-svm-toggle'));
        await clic(pulsante(azione === 'onRename' ? /Rinomina/ : /Elimina/));
        if (azione === 'onRename') {
            const campo = trova('.zr-dialog input') as HTMLInputElement;
            act(() => {
                Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(campo, 'Altra');
                campo.dispatchEvent(new Event('input', { bubbles: true }));
            });
            await clic(trova('.zr-dialog .zr-btn-primary'));
        } else {
            await clic(trova('.zr-dialog .zr-btn-danger'));
        }
        expect(rifiuto).toHaveBeenCalledTimes(1);
        const testo = trova('.zr-dialog [role=alert]')?.textContent;
        act(() => radice.render(null));

        return testo;
    }

    for (const azione of ['onRename', 'onDelete'] as const) {
        it(`T1.1 a T1.3 ${azione}: il messaggio dell'Error del modulo, se no il testo fisso`, async () => {
            // deve fallire se: il dialogo si chiude, o dice il testo fisso al posto del messaggio del modulo
            expect(await rifiuta(azione, new Error('Nome già usato'))).toBe('Nome già usato');
            const fisso = await rifiuta(azione, undefined);
            // deve fallire se: l'avviso è vuoto, o mostra il messaggio di un errore che non è del modulo
            expect(fisso).toMatch(/\S/);
            expect(fisso).not.toBe('Nome già usato');
            for (const altro of [new Error(''), new Error('  '), new TypeError('Failed to fetch'), 'Nome già usato', { message: 'Nome già usato' }]) {
                expect(await rifiuta(azione, altro)).toBe(fisso);
            }
        });
    }
});

describe('553 DataTable a schede sotto i 720 px', () => {
    it('T1.1 e T1.2 nella scheda anche i numeri a sinistra, e solo sotto i 720 px', () => {
        for (const file of CSS) {
            const righe = leggi(file).split('\n');
            const regola = righe.findIndex((riga) => riga.startsWith('  .zr-table > :where(thead,tbody,tfoot) > :where(tr) > td.is-right { text-align: left; }'));
            const apre = righe.slice(0, regola).filter((riga) => riga.startsWith('@media')).at(-1);
            // deve fallire se: la regola manca, o vale anche in tabella a 1280 px
            expect(regola).toBeGreaterThan(0);
            expect(apre).toContain('(max-width: 720px)');
        }
    });
});
