import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { A_RIPOSO, ANELLO, CONTRASTI_DELLA_CORNICE, dettaglioDelCampo } from '../../scripts/uat-misure.mjs';

// Voce #4203 (R2 e R3 della revisione della v5.3.0): le misure del giro `--accessibilita` di uat-cornice. Il DOM finto non calcola
// gli stili: ogni elemento ha il suo a riposo e quello col fuoco, e `getComputedStyle` dà l'uno o l'altro.
type Stile = Partial<Record<'backgroundColor' | 'outlineStyle' | 'outlineWidth' | 'outlineColor' | 'outlineOffset' | 'boxShadow' | 'borderTopWidth' | 'borderTopColor', string>>;
const BASE: Stile = { backgroundColor: 'rgba(0, 0, 0, 0)', outlineStyle: 'none', outlineWidth: '0px', outlineColor: 'rgb(0, 0, 0)', outlineOffset: '0px', boxShadow: 'none', borderTopWidth: '0px', borderTopColor: 'rgb(0, 0, 0)' };
const aRiposo = new Map<Element, Stile>();
const colFuoco = new Map<Element, Stile>();

function comando(stile: Stile, fuoco: Stile): HTMLButtonElement {
    const pulsante = document.createElement('button');
    pulsante.textContent = 'Comando';
    document.body.append(pulsante);
    aRiposo.set(pulsante, stile);
    colFuoco.set(pulsante, fuoco);
    return pulsante;
}

function anelloDi(pulsante: HTMLElement): ReturnType<typeof ANELLO> {
    pulsante.focus();
    return ANELLO();
}

beforeEach(() => {
    aRiposo.set(document.body, { backgroundColor: 'rgb(255, 255, 255)' });
    vi.spyOn(window, 'getComputedStyle').mockImplementation((el) => ({
        ...BASE, ...aRiposo.get(el), ...(document.activeElement === el ? colFuoco.get(el) : {}),
    }) as CSSStyleDeclaration);
});

afterEach(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
    aRiposo.clear();
    colFuoco.clear();
});

const OMBRA = 'rgba(0, 0, 0, 0.06) 0px 1px 2px 0px';

describe('l\'anello di fuoco è ciò che compare al fuoco, col colore composto sul fondo (voce 4203, R2)', () => {
    it('un\'ombra che il comando ha già a riposo non è un anello: nessuno, 0:1', () => {
        const pulsante = comando({ boxShadow: OMBRA }, {});
        A_RIPOSO();

        expect(anelloDi(pulsante)).toMatchObject({ anello: 'nessuno', rapporto: 0 });
    });

    it('l\'ombra che allarga il comando al fuoco è l\'anello, misurata sul fondo', () => {
        const pulsante = comando({ boxShadow: OMBRA }, { boxShadow: `${OMBRA}, rgb(20, 80, 60) 0px 0px 0px 2px` });
        A_RIPOSO();

        expect(anelloDi(pulsante)).toMatchObject({ anello: 'box-shadow 2px', rapporto: 9.36 });
    });

    it('un contorno nero al 20% si misura composto sul bianco: 1,61:1, non 21:1', () => {
        const pulsante = comando({}, { outlineStyle: 'solid', outlineWidth: '2px', outlineColor: 'rgba(0, 0, 0, 0.2)' });
        A_RIPOSO();

        expect(anelloDi(pulsante)).toMatchObject({ anello: 'outline 2px', rapporto: 1.61 });
    });

    it('il contorno trasparente dei colori forzati non nasconde l\'anello disegnato con l\'ombra (R1)', () => {
        const pulsante = comando({}, { outlineStyle: 'solid', outlineWidth: '2px', outlineColor: 'rgba(0, 0, 0, 0)', boxShadow: 'rgb(20, 80, 60) 0px 0px 0px 3px' });
        A_RIPOSO();

        expect(anelloDi(pulsante)).toMatchObject({ anello: 'box-shadow 3px', rapporto: 9.36 });
    });

    it.each(['rgb(0, 0, 0) 0px 2px 8px 0px', 'rgb(0, 0, 0) 0px 10px 28px 4px'])('un rilievo che compare al fuoco non è un anello: %s (R4)', (ombra) => {
        const pulsante = comando({}, { boxShadow: ombra });
        A_RIPOSO();

        expect(anelloDi(pulsante)).toMatchObject({ anello: 'nessuno', rapporto: 0 });
    });

    // Seconda lettura, N1: il filtro dell'allargamento non basta a provarlo, l'ombra a riposo qui è netta e allarga di 1 px.
    it('un bordo disegnato con l\'ombra, uguale a riposo e al fuoco, non è un anello', () => {
        const bordo = 'rgb(51, 51, 51) 0px 0px 0px 1px inset';
        const pulsante = comando({ boxShadow: bordo }, { boxShadow: bordo });
        A_RIPOSO();

        expect(anelloDi(pulsante)).toMatchObject({ anello: 'nessuno', rapporto: 0 });
    });

    it('un contorno uguale a riposo e al fuoco non è un anello', () => {
        const contorno = { outlineStyle: 'solid', outlineWidth: '1px', outlineColor: 'rgb(51, 51, 51)' };
        const pulsante = comando(contorno, contorno);
        A_RIPOSO();

        expect(anelloDi(pulsante)).toMatchObject({ anello: 'nessuno', rapporto: 0 });
    });

    it('la linea netta sotto una linguetta che compare al fuoco è un anello (M3)', () => {
        const pulsante = comando({}, { boxShadow: 'rgb(20, 80, 60) 0px -2px 0px 0px inset' });
        A_RIPOSO();

        expect(anelloDi(pulsante)).toMatchObject({ anello: 'box-shadow inset 0px', rapporto: 9.36 });
    });

    it('un contorno con outline-offset negativo si misura sul fondo del comando (R9)', () => {
        const pulsante = comando({ backgroundColor: 'rgb(20, 80, 60)' }, { outlineStyle: 'solid', outlineWidth: '2px', outlineColor: 'rgb(255, 255, 255)', outlineOffset: '-3px' });
        A_RIPOSO();

        expect(anelloDi(pulsante)).toMatchObject({ anello: 'outline 2px', rapporto: 9.36 });
    });

    it('un anello disegnato dentro il comando si misura sul fondo del comando, non su quello dietro (R9)', () => {
        const pulsante = comando({ backgroundColor: 'rgb(20, 80, 60)' }, { boxShadow: 'rgb(255, 255, 255) 0px 0px 0px 2px inset' });
        A_RIPOSO();

        expect(anelloDi(pulsante)).toMatchObject({ anello: 'box-shadow inset 2px', rapporto: 9.36 });
    });

    it('il fondo dietro compone gli strati trasparenti fino al primo opaco: 3,62:1 sul velo, non 9,36:1 sul bianco (R9)', () => {
        const pulsante = comando({}, { boxShadow: 'rgb(20, 80, 60) 0px 0px 0px 2px' });
        const velo = document.createElement('div');
        velo.append(pulsante);
        document.body.append(velo);
        aRiposo.set(velo, { backgroundColor: 'rgba(20, 80, 60, 0.5)' });
        A_RIPOSO();

        expect(anelloDi(pulsante)).toMatchObject({ rapporto: 3.62 });
    });

    it('un comando montato dopo A_RIPOSO si legge quando entra, prima del fuoco (N4)', async () => {
        A_RIPOSO();
        const bordo = 'rgb(51, 51, 51) 0px 0px 0px 1px inset';
        const dopo = comando({ boxShadow: bordo }, { boxShadow: bordo });
        await Promise.resolve();

        expect(anelloDi(dopo)).toStrictEqual({ nome: 'button «Comando»', anello: 'nessuno', rapporto: 0 });
    });

    // Terza lettura, M1: lo stile a riposo che arriva dopo l'inserimento (una classe data in un effetto) si rilegge.
    it('un comando che cambia classe dopo essere entrato si rilegge: il suo bordo a riposo non diventa un anello', async () => {
        A_RIPOSO();
        const dopo = comando({}, {});
        await Promise.resolve();
        const bordo = 'rgb(51, 51, 51) 0px 0px 0px 1px inset';
        aRiposo.set(dopo, { boxShadow: bordo });
        colFuoco.set(dopo, { boxShadow: bordo });
        dopo.className = 'con-il-bordo';
        await Promise.resolve();

        expect(anelloDi(dopo)).toMatchObject({ anello: 'nessuno', rapporto: 0 });
        expect(anelloDi(dopo)).not.toHaveProperty('nonLetto');
    });

    // M2: un elemento che c'era già e prende `tabindex` dopo (il pannello della ricerca che scorre) si legge quando lo prende.
    it('un elemento che prende tabindex dopo A_RIPOSO si legge allora', async () => {
        const pannello = document.createElement('div');
        document.body.append(pannello);
        A_RIPOSO();
        aRiposo.set(pannello, {});
        colFuoco.set(pannello, { outlineStyle: 'solid', outlineWidth: '2px', outlineColor: 'rgb(20, 80, 60)' });
        pannello.tabIndex = 0;
        await Promise.resolve();

        expect(anelloDi(pannello)).toStrictEqual({ nome: 'div', anello: 'outline 2px', rapporto: 9.36 });
    });

    it('un comando che ha avuto il fuoco non si rilegge più', async () => {
        const pulsante = comando({}, { outlineStyle: 'solid', outlineWidth: '2px', outlineColor: 'rgb(20, 80, 60)' });
        A_RIPOSO();
        pulsante.focus();
        pulsante.blur();
        aRiposo.set(pulsante, { outlineStyle: 'solid', outlineWidth: '2px', outlineColor: 'rgb(20, 80, 60)' });
        pulsante.className = 'cambiato';
        await Promise.resolve();

        expect(anelloDi(pulsante)).toMatchObject({ anello: 'outline 2px', rapporto: 9.36 });
    });

    it('un comando che A_RIPOSO non ha letto esce col segno: la sua misura non vale', () => {
        A_RIPOSO();
        const dopo = comando({ boxShadow: 'rgb(51, 51, 51) 0px 0px 0px 1px inset' }, {});

        expect(anelloDi(dopo)).toMatchObject({ anello: 'box-shadow inset 1px', nonLetto: true });
    });
});

describe('l\'anello di un campo può stare sul suo contenitore (voce 5394)', () => {
    const ANELLO_SUL_CAMPO = { outlineStyle: 'solid', outlineWidth: '2px', outlineColor: 'rgb(20, 80, 60)' };

    /** Un campo in un contenitore, il cui stile cambia quando il campo ha il fuoco, come `.zr-search:has(input:focus-visible)`. */
    function campo(riposo: Stile, fuoco: Stile, altro?: HTMLElement): HTMLInputElement {
        const contenitore = document.createElement('div');
        contenitore.className = 'zr-search';
        const ingresso = contenitore.appendChild(document.createElement('input'));
        if (altro) contenitore.append(altro);
        document.body.append(contenitore);
        vi.mocked(window.getComputedStyle).mockImplementation((el) => ({
            ...BASE, ...aRiposo.get(el), ...(el === contenitore ? (document.activeElement === ingresso ? { ...riposo, ...fuoco } : riposo) : {}),
        }) as CSSStyleDeclaration);
        return ingresso;
    }

    it('il contorno che compare sul contenitore è l\'anello, col nome di dove sta (T1.1)', () => {
        const ingresso = campo({ boxShadow: OMBRA }, ANELLO_SUL_CAMPO);
        A_RIPOSO();

        expect(anelloDi(ingresso)).toMatchObject({ anello: 'outline 2px sul contenitore .zr-search', rapporto: 9.36 });
        expect(ANELLO()).not.toHaveProperty('nonLetto');
    });

    it('senza niente al fuoco, né sul campo né sul contenitore, resta nessuno, 0:1 (T1.2)', () => {
        const ingresso = campo({}, {});
        A_RIPOSO();

        expect(anelloDi(ingresso)).toMatchObject({ anello: 'nessuno', rapporto: 0 });
    });

    it('il contorno o l\'ombra che il contenitore ha già a riposo non è un anello (T1.3)', () => {
        const ombra = campo({ boxShadow: 'rgb(51, 51, 51) 0px 0px 0px 1px' }, {});
        A_RIPOSO();
        expect(anelloDi(ombra)).toMatchObject({ anello: 'nessuno', rapporto: 0 });

        ombra.blur();
        document.body.replaceChildren();
        const contorno = campo(ANELLO_SUL_CAMPO, {});
        A_RIPOSO();
        expect(anelloDi(contorno)).toMatchObject({ anello: 'nessuno', rapporto: 0 });
    });

    it('un campo nascosto accanto non conta come un secondo campo', () => {
        const nascosto = document.createElement('input');
        nascosto.type = 'hidden';
        const ingresso = campo({}, ANELLO_SUL_CAMPO, nascosto);
        A_RIPOSO();

        expect(anelloDi(ingresso)).toMatchObject({ anello: 'outline 2px sul contenitore .zr-search', rapporto: 9.36 });
    });

    it('un contenitore che cambia aspetto dopo A_RIPOSO, senza fuoco, si rilegge: ciò che ha preso da solo non è l\'anello', async () => {
        const ingresso = campo({}, {});
        const contenitore = ingresso.parentElement!;
        A_RIPOSO();
        aRiposo.set(contenitore, ANELLO_SUL_CAMPO);
        contenitore.classList.add('is-on');
        await Promise.resolve();

        expect(anelloDi(ingresso)).toMatchObject({ anello: 'nessuno', rapporto: 0 });
    });

    it('col contenitore non letto a riposo, e nessun altro anello, la misura esce col segno', () => {
        const ingresso = campo({}, ANELLO_SUL_CAMPO, document.createElement('button'));
        ingresso.parentElement!.querySelector('button')!.focus();
        A_RIPOSO();
        // A_RIPOSO toglie il fuoco; qui il contenitore entra quando il fuoco è già dentro.
        (window as unknown as { zrAnelliARiposo: WeakMap<Element, unknown> }).zrAnelliARiposo.delete(ingresso.parentElement!);

        expect(anelloDi(ingresso)).toMatchObject({ anello: 'nessuno', nonLetto: true });
    });

    it('un contenitore con più campi, o uno non letto a riposo, non dà l\'anello a un campo solo', () => {
        const due = campo({}, ANELLO_SUL_CAMPO, document.createElement('input'));
        A_RIPOSO();
        expect(anelloDi(due)).toMatchObject({ anello: 'nessuno', rapporto: 0 });

        due.blur();
        document.body.replaceChildren();
        A_RIPOSO();
        (window as unknown as { zrAnelliOsservatore?: MutationObserver }).zrAnelliOsservatore?.disconnect();
        expect(anelloDi(campo({}, ANELLO_SUL_CAMPO))).toMatchObject({ anello: 'nessuno', nonLetto: true });
    });
});

describe('il campo della ricerca si riconosce dal contenitore e il suo ❌ porta la richiesta 279 (voce 4203, R3)', () => {
    function campoDellaRicerca(classe: string): HTMLInputElement {
        const ricerca = document.createElement('div');
        ricerca.className = 'zr-search';
        const campo = document.createElement('input');
        campo.type = 'search';
        campo.className = classe;
        ricerca.append(campo);
        document.body.append(ricerca);
        aRiposo.set(campo, { backgroundColor: 'rgb(247, 247, 247)' });
        return campo;
    }

    const visibile = Object.getOwnPropertyDescriptor(Element.prototype, 'checkVisibility');

    beforeEach(() => {
        vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ width: 200, height: 40 } as DOMRect);
        Object.defineProperty(Element.prototype, 'checkVisibility', { value: () => true, configurable: true });
    });

    afterEach(() => {
        if (visibile) {
            Object.defineProperty(Element.prototype, 'checkVisibility', visibile);
        } else {
            Reflect.deleteProperty(Element.prototype, 'checkVisibility');
        }
    });

    it.each([['', 'input in .zr-search'], ['zr-search-input', 'input.zr-search-input in .zr-search']])('con la classe «%s» il campo è «%s» e il ❌ dice la 279, anche se il confine migliore è il suo fondo', (classe, nome) => {
        campoDellaRicerca(classe);
        const [campo] = CONTRASTI_DELLA_CORNICE().campi;

        expect([campo?.campo, campo?.ricerca, campo && dettaglioDelCampo(campo)]).toStrictEqual([nome, true, `1.07:1, fondo di ${nome.split(' in ')[0]} [richiesta 279]`]);
    });

    it('col confine a 3:1 il dettaglio non nomina richieste', () => {
        expect(dettaglioDelCampo({ campo: 'input in .zr-search', ricerca: true, rapporto: 4.04, dove: 'ombra interna di div.zr-search' })).toBe('4.04:1, ombra interna di div.zr-search');
    });
});
