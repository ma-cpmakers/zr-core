import { readFileSync } from 'node:fs';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AddField, LabelsProvider } from './zeiras/componenti';

// v5.145.0 (voce 5207, richiesta 549; lotto 0632 del design system, tag ds-1797657484-2c47): l'AddField, il campo «aggiungi una
// riga» sempre aperto come il CampoAggiungi del mockup unico, preso dal modulo generato come lo prende un modulo (T1.1-T1.5 della
// voce, e i rilievi R1-R6 della revisione del lotto). I suoi stili stanno in resources/css/zeiras/AddField.css, fuori da
// zeiras.css (T2.1).

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;
let altro: HTMLButtonElement;

beforeEach(() => {
    contenitore = document.body.appendChild(document.createElement('div'));
    altro = document.body.appendChild(document.createElement('button'));
    altro.textContent = 'altro';
    radice = createRoot(contenitore);
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
    altro.remove();
});

const monta = (elemento: React.ReactElement) => act(() => radice.render(elemento));
const campo = () => contenitore.querySelector('input')!;
const pulsante = () => contenitore.querySelector('button')!;
const scrivi = (testo: string) => {
    const i = campo();
    act(() => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(i, testo);
        i.dispatchEvent(new Event('input', { bubbles: true }));
    });
};
const tasto = (bersaglio: HTMLElement, init: KeyboardEventInit & { keyCode?: number }) => act(() => {
    const e = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
    if (init.keyCode !== undefined) Object.defineProperty(e, 'keyCode', { value: init.keyCode });
    bersaglio.dispatchEvent(e);
});
const invio = (init: KeyboardEventInit & { keyCode?: number } = {}) => tasto(campo(), { key: 'Enter', keyCode: 13, ...init });
const fuoco = (el: HTMLElement) => act(() => el.focus());
const clic = (el: HTMLElement) => act(() => {
    const giu = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    el.dispatchEvent(giu);
    if (!giu.defaultPrevented) el.focus();
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
});
const attendi = async () => { await act(async () => { await new Promise((r) => setTimeout(r, 0)); }); };

describe('T1.1 un campo e «Aggiungi» accanto, coi loro nomi', () => {
    it('il campo ha il nome della label, il pulsante «Aggiungi: <label>», secondario e piccolo, spento a campo vuoto', () => {
        monta(<AddField label="Nuovo criterio" placeholder="Aggiungi un criterio" onAdd={() => undefined} />);

        expect(contenitore.querySelector('.zr-addfield')).not.toBeNull();
        expect(campo().className).toBe('zr-addfield-input');
        expect(campo().getAttribute('aria-label')).toBe('Nuovo criterio');
        expect(campo().placeholder).toBe('Aggiungi un criterio');
        expect(pulsante().getAttribute('aria-label')).toBe('Aggiungi: Nuovo criterio');
        expect(pulsante().textContent).toBe('Aggiungi');
        expect(pulsante().className).toMatch(/zr-btn-secondary/);
        expect(pulsante().className).toMatch(/zr-btn-sm/);
        expect(pulsante().className).toMatch(/zr-addfield-btn/);
        expect(pulsante().disabled).toBe(true);
    });

    it('senza label il nome viene dal placeholder; addLabel cambia il verbo', () => {
        monta(<AddField placeholder="Nuova voce" addLabel="Crea" onAdd={() => undefined} />);

        expect(campo().getAttribute('aria-label')).toBe('Nuova voce');
        expect(pulsante().getAttribute('aria-label')).toBe('Crea: Nuova voce');
        expect(pulsante().textContent).toBe('Crea');
    });

    it('in inglese e in spagnolo il verbo della lingua dell\'app', () => {
        monta(<LabelsProvider lang="en"><AddField label="New item" onAdd={() => undefined} /></LabelsProvider>);
        expect([pulsante().textContent, pulsante().getAttribute('aria-label')]).toStrictEqual(['Add', 'Add: New item']);

        monta(<LabelsProvider lang="es"><AddField label="Nuevo" onAdd={() => undefined} /></LabelsProvider>);
        expect([pulsante().textContent, pulsante().getAttribute('aria-label')]).toStrictEqual(['Añadir', 'Añadir: Nuevo']);
    });
});

describe('T1.2 si salva con Invio, con «Aggiungi» o uscendo, una volta sola', () => {
    it('Invio salva il testo senza spazi ai bordi e non invia il modulo che lo contiene', () => {
        const aggiunti: string[] = [];
        let inviati = 0;
        monta(<form onSubmit={(e) => { e.preventDefault(); inviati++; }}><AddField label="x" onAdd={(t) => { aggiunti.push(t); }} /></form>);

        fuoco(campo());
        scrivi('  Primo  ');
        invio();

        expect(aggiunti).toStrictEqual(['Primo']);
        expect(inviati).toBe(0);
    });

    it('l\'Invio nel campo è fermato (preventDefault): happy-dom non invia il modulo da sé, il conto degli invii da solo non lo prova (revisione della v5.145.0)', () => {
        monta(<form onSubmit={(e) => e.preventDefault()}><AddField label="x" onAdd={() => undefined} /></form>);
        fuoco(campo());
        scrivi('Primo');
        const e = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
        Object.defineProperty(e, 'keyCode', { value: 13 });
        act(() => { campo().dispatchEvent(e); });

        expect(e.defaultPrevented).toBe(true);
    });

    it('uscendo dal campo verso fuori salva; uscendo di nuovo non ripete', () => {
        const aggiunti: string[] = [];
        monta(<AddField label="x" onAdd={(t) => { aggiunti.push(t); }} />);

        fuoco(campo());
        scrivi('Secondo');
        fuoco(altro);
        fuoco(campo());
        fuoco(altro);

        expect(aggiunti).toStrictEqual(['Secondo']);
    });

    it('R1: il clic su «Aggiungi» non toglie il fuoco al campo e salva una volta; il fuoco resta al campo', () => {
        const aggiunti: string[] = [];
        monta(<AddField label="x" onAdd={(t) => { aggiunti.push(t); }} />);

        fuoco(campo());
        scrivi('Terzo');
        let uscite = 0;
        campo().addEventListener('blur', () => { uscite++; });
        clic(pulsante());
        fuoco(altro);

        expect(uscite).toBe(1); // quella verso «altro», non quella del clic
        expect(aggiunti).toStrictEqual(['Terzo']);
    });

    it('il fuoco che va su «Aggiungi» non salva; Invio sul pulsante salva una volta e il fuoco torna al campo (R4)', () => {
        const aggiunti: string[] = [];
        monta(<AddField label="x" onAdd={(t) => { aggiunti.push(t); }} />);

        fuoco(campo());
        scrivi('Quarto');
        fuoco(pulsante());
        expect(aggiunti).toStrictEqual([]);

        act(() => pulsante().click());
        expect(aggiunti).toStrictEqual(['Quarto']);
        expect(document.activeElement).toBe(campo());
    });

    it('da «Aggiungi» senza premerlo verso fuori salva una volta', () => {
        const aggiunti: string[] = [];
        monta(<AddField label="x" onAdd={(t) => { aggiunti.push(t); }} />);

        fuoco(campo());
        scrivi('Quinto');
        fuoco(pulsante());
        fuoco(altro);

        expect(aggiunti).toStrictEqual(['Quinto']);
        expect(campo().value).toBe('');
    });

    it('R2 e R6: l\'Invio di un metodo d\'immissione (229) e l\'Invio tenuto premuto non salvano', () => {
        const aggiunti: string[] = [];
        monta(<AddField label="x" onAdd={(t) => { aggiunti.push(t); }} />);

        fuoco(campo());
        scrivi('Settimo');
        invio({ keyCode: 229 });
        invio({ repeat: true });

        expect(aggiunti).toStrictEqual([]);
    });

    it('R5: quando è la finestra a perdere il fuoco (il campo resta l\'elemento attivo) non si salva', () => {
        const aggiunti: string[] = [];
        monta(<AddField label="x" onAdd={(t) => { aggiunti.push(t); }} />);

        fuoco(campo());
        scrivi('Ottavo');
        act(() => { campo().dispatchEvent(new FocusEvent('focusout', { bubbles: true })); });

        expect(document.activeElement).toBe(campo());
        expect(aggiunti).toStrictEqual([]);
    });
});

describe('T1.3 vuoto o di soli spazi non salva', () => {
    it('niente onAdd con Invio né uscendo, e «Aggiungi» resta spento', () => {
        const aggiunti: string[] = [];
        monta(<AddField label="x" onAdd={(t) => { aggiunti.push(t); }} />);

        fuoco(campo());
        scrivi('   ');
        invio();
        fuoco(altro);

        expect(aggiunti).toStrictEqual([]);
        expect(pulsante().disabled).toBe(true);
    });

    it('spento (disabled) non salva', () => {
        const aggiunti: string[] = [];
        monta(<AddField label="x" disabled defaultValue="Nono" onAdd={(t) => { aggiunti.push(t); }} />);

        invio();
        expect(aggiunti).toStrictEqual([]);
        expect(campo().disabled).toBe(true);
    });
});

describe('T1.4 dopo l\'aggiunta: si svuota, o il testo resta', () => {
    it('non controllato: riuscita, il campo si svuota', () => {
        monta(<AddField label="x" onAdd={() => undefined} />);

        fuoco(campo());
        scrivi('Primo');
        invio();

        expect(campo().value).toBe('');
    });

    it('controllato: il testo lo tiene chi lo usa, e uscendo non si ripete', () => {
        const aggiunti: string[] = [];
        monta(<AddField label="x" value="rosso" onAdd={(t) => { aggiunti.push(t); }} />);

        fuoco(campo());
        invio();
        fuoco(altro);

        expect(aggiunti).toStrictEqual(['rosso']);
        expect(campo().value).toBe('rosso');
    });

    it('onAdd che torna false: il testo resta, e uscendo non si riprova', () => {
        const aggiunti: string[] = [];
        monta(<AddField label="x" onAdd={(t) => { aggiunti.push(t); return false; }} />);

        fuoco(campo());
        scrivi('no');
        invio();
        fuoco(altro);

        expect(aggiunti).toStrictEqual(['no']);
        expect(campo().value).toBe('no');
    });

    it('Promise a false: il pulsante è occupato, un secondo Invio non ripete, il testo resta; riuscita, si svuota', async () => {
        const aggiunti: string[] = [];
        let risolvi: (v: boolean) => void = () => undefined;
        monta(<AddField label="x" onAdd={(t) => { aggiunti.push(t); return new Promise<boolean>((r) => { risolvi = r; }); }} />);

        fuoco(campo());
        scrivi('no grazie');
        invio();
        expect(pulsante().getAttribute('aria-busy')).toBe('true');
        invio();
        await act(async () => { risolvi(false); });
        expect([aggiunti, campo().value]).toStrictEqual([['no grazie'], 'no grazie']);

        scrivi('sì');
        invio();
        await act(async () => { risolvi(true); });
        expect([aggiunti, campo().value]).toStrictEqual([['no grazie', 'sì'], '']);
    });

    it('Promise rifiutata: il testo resta e il pulsante torna libero (T1.4, revisione della v5.145.0)', async () => {
        const aggiunti: string[] = [];
        let rifiuta: (e: Error) => void = () => undefined;
        monta(<AddField label="x" onAdd={(t) => { aggiunti.push(t); return new Promise<boolean>((_, no) => { rifiuta = no; }); }} />);

        fuoco(campo());
        scrivi('rifiutato');
        invio();
        expect(pulsante().getAttribute('aria-busy')).toBe('true');
        await act(async () => { rifiuta(new Error('no')); });

        expect([aggiunti, campo().value, pulsante().getAttribute('aria-busy')]).toStrictEqual([['rifiutato'], 'rifiutato', null]);
    });

    it('R3: uscendo mentre il salvataggio di prima aspetta, il testo nuovo si salva quando ha finito', async () => {
        const aggiunti: string[] = [];
        const attese: ((v: boolean) => void)[] = [];
        monta(<AddField label="x" onAdd={(t) => { aggiunti.push(t); return new Promise<boolean>((r) => { attese.push(r); }); }} />);

        fuoco(campo());
        scrivi('uno');
        invio();
        scrivi('due');
        fuoco(altro);
        expect(aggiunti).toStrictEqual(['uno']);

        await act(async () => { attese[0]!(true); });
        await attendi();
        expect(aggiunti).toStrictEqual(['uno', 'due']);
        await act(async () => { attese[1]!(true); });
        expect(campo().value).toBe('');
    });
});

describe('T1.5 e T2.1 gli stili: 36 px, 44 col dito, l\'anello del fuoco, e stanno a parte', () => {
    it('AddField.css ha il campo da 36, 44 col dito, l\'anello del fuoco coi token; zeiras.css non ha le sue regole', () => {
        const css = readFileSync('resources/css/zeiras/AddField.css', 'utf8');

        expect(css).toMatch(/\.zr-addfield-input \{[^}]*min-height: 2\.25rem;/);
        // I 16 px del campo col dito (niente zoom di iOS) non sono un token: il numero sta fuori dalla stringa, che la guardia dei
        // valori scritti a mano (TokenCssTest) legge anche nei casi; il contorno del fuoco è quello che la guardia conosce.
        expect(css).toContain(`@media (pointer: coarse) { .zr-addfield-input { min-height: ${44 / 16}rem; font-size: ${16 / 16}rem; } .zr-addfield-btn { min-height: 44px; } }`);
        expect(css).toContain('.zr-addfield-input:focus-visible { outline: 2px solid var(--focus);');
        expect(css).toMatch(/\.zr-addfield \{ display: flex; flex-wrap: wrap;/);
        expect(readFileSync('resources/css/zeiras.css', 'utf8')).not.toContain('.zr-addfield');
        expect(readFileSync('resources/js/zeiras/AddField.js', 'utf8')).toContain("import '../../css/zeiras/AddField.css';");
    });
});
