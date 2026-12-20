// Lotto 0654 (voce #5471, richiesta 608): `cardsBelow` della DataTable, le schede secondo il riquadro e non secondo la finestra.
// Le larghezze vere le prova il banco, in Chromium e in WebKit.
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DataTable } from './zeiras/componenti';

const tabella = (props: Record<string, unknown>) =>
    renderToStaticMarkup(createElement(DataTable as never, { columns: [{ key: 'nome', label: 'Nome' }], rows: [{ id: 1, nome: 'Ana' }], ...props } as never));

/** Le righe di un pezzo di CSS senza commenti né rientri. */
const righe = (css: string) =>
    css
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .split('\n')
        .map((riga) => riga.replace(/\s+/g, ' ').trim())
        .filter(Boolean);

const bundle = readFileSync('resources/zeiras/bundle.css', 'utf8');
const ANNULLA = '/* da qui */';

describe('DataTable con cardsBelow (voce 5471)', () => {
    it('T1.1 con la prop la soglia arriva al CSS, e senza la prop il DOM è quello di prima', () => {
        const senza = tabella({});
        expect(senza).toMatch(/^<div class="zr-table-wrap">/);
        expect(tabella({ cardsBelow: 896 })).toBe(`<div class="zr-table-fit"><div class="zr-table-fit-in" style="--zr-fit:${896 / 240}">${senza}</div></div>`);
    });

    it('T1.2 le schede nel riquadro stretto sono la copia di quelle sotto i 720 px di finestra', () => {
        const inizio = bundle.indexOf('@media (max-width: 720px) {\n  .zr-table > thead {');
        const fine = bundle.indexOf('\n}\n', inizio);
        const alTocco = righe(bundle.slice(fine + 3)).slice(0, 2);
        const attese = [
            ...righe(bundle.slice(bundle.indexOf('\n', inizio), fine)),
            ...alTocco.map((riga) => riga.replace('@media (pointer: coarse) and (max-width: 720px)', '@media (pointer: coarse)')),
        ];
        const blocco = bundle.indexOf('@container zr-table-fit (max-width: 239.9px) {\n');

        expect(inizio).toBeGreaterThan(0);
        expect(attese.length).toBeGreaterThan(20);
        expect(righe(bundle.slice(bundle.indexOf('\n', blocco), bundle.indexOf(ANNULLA, blocco)))).toEqual(attese);
    });

    it('T1.4 le sue regole arrivano col CSS della DataTable, in fondo, e non col CSS di ogni pagina', () => {
        expect(readFileSync('resources/css/zeiras.css', 'utf8')).not.toContain('zr-table-fit');
        const suo = readFileSync('resources/css/zeiras/DataTable.css', 'utf8');
        expect(suo.split('@container zr-table-fit')).toHaveLength(2);
        expect(righe(suo.slice(suo.indexOf(ANNULLA))).at(-1)).toBe('}');
    });
});
