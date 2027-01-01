import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CampoFile, type CampoFileProps } from './campo-file';
import italiano from '../lingue/campo-file/it.json';
import spagnolo from '../lingue/campo-file/es.json';
import inglese from '../lingue/campo-file/en.json';

// Voce 5876 (richiesta di zr-project-10 del 28/12, decisione di zr-pm-ac): la misura del file scelto, e quella del limite
// nel rifiuto, con una cifra dopo la virgola dal migliaio in su, come nell'elenco e nel rifiuto del modulo («25,0 MB»).

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let pagina: HTMLDivElement;
let radice: Root;

beforeEach(() => {
    document.documentElement.lang = 'it';
    pagina = document.createElement('div');
    document.body.append(pagina);
    radice = createRoot(pagina);
});

afterEach(() => {
    act(() => radice.unmount());
    pagina.remove();
});

const disegna = (props: Partial<CampoFileProps> = {}) => act(() => radice.render(<CampoFile label="Allegato" {...props} />));
const campo = () => pagina.querySelector<HTMLInputElement>('input[type="file"]')!;
const zona = () => pagina.querySelector<HTMLElement>('[data-zona-file]')!;
const errore = () => pagina.querySelector<HTMLElement>('.zr-field-msg.is-error');
/** Il testo con gli spazi che Intl mette fra numero e unità (anche quelli che non vanno a capo) scritti come spazi. */
const piano = (testo: string | null | undefined) => (testo ?? '').replace(/[\u00a0\u202f]/g, ' ');

/** Un file della misura data, senza riempirne la memoria: `size` è quello che il campo legge. */
const unFile = (nome: string, byte: number) => {
    const file = new File(['x'], nome);
    Object.defineProperty(file, 'size', { value: byte });

    return file;
};

const dallaFinestra = (file: File) =>
    act(() => {
        const dati = new DataTransfer();
        dati.items.add(file);
        campo().files = dati.files;
        campo().dispatchEvent(new Event('change', { bubbles: true }));
    });

describe('CampoFile, la misura con un decimale (voce 5876)', () => {
    it.each([
        [25_000_000, '25,0 MB'],
        [3_000, '3,0 kB'],
        [1_234_567, '1,2 MB'],
        [2_048, '2,0 kB'],
    ])('T1.1 %i byte scelti si leggono «%s»', (byte, atteso) => {
        disegna();
        dallaFinestra(unFile('verbale.pdf', byte));
        expect(piano(zona().textContent)).toContain(atteso);
    });

    it.each([
        [999, '999 byte'],
        [1, '1 byte'],
    ])('T1.2 sotto il migliaio i byte restano interi: %i → «%s»', (byte, atteso) => {
        disegna();
        dallaFinestra(unFile('nota.txt', byte));
        expect(piano(zona().textContent)).toContain(atteso);
        expect(piano(zona().textContent)).not.toMatch(/\d[,.]\d byte/);
    });

    it.each([
        ['en', '25.0 MB'],
        ['es', '25,0 MB'],
        ['it', '25,0 MB'],
    ])('T1.3 con lang="%s" il separatore è quello della lingua: «%s»', (lingua, atteso) => {
        document.documentElement.lang = lingua;
        disegna();
        dallaFinestra(unFile('verbale.pdf', 25_000_000));
        expect(piano(zona().textContent)).toContain(atteso);
    });

    it.each([
        ['it', italiano, '25,0 MB'],
        ['es', spagnolo, '25,0 MB'],
        ['en', inglese, '25.0 MB'],
    ])('T1.3 con lang="%s" il rifiuto scatta agli stessi byte, e dice il limite con un decimale', (lingua, attesi, limite) => {
        document.documentElement.lang = lingua;
        const onChange = vi.fn();
        disegna({ onChange, maxSize: 25_000_000 });
        dallaFinestra(unFile('grande.pdf', 25_000_001));
        expect(onChange).not.toHaveBeenCalled();
        expect(piano(errore()?.textContent)).toBe(attesi.tooBig.replace('{name}', 'grande.pdf').replace('{size}', limite));
        dallaFinestra(unFile('giusto.pdf', 25_000_000));
        expect(onChange).toHaveBeenCalledOnce();
        expect(errore()).toBeNull();
    });
});
