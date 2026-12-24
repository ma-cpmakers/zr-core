// I cinque temi pronti dei workspace del design system (lotto 0659, richiesta 614, voce #5511 T1.1): con i token del tag
// ognuno si legge in chiaro e in scuro, testi a 4,5:1 e segni a 3:1, con la regola delle pagine pubbliche che la cornice usa
// per il tema del workspace. Un token del marchio che cambia nel design system e porta un tema sotto soglia fa rosso qui.
import { describe, expect, it } from 'vitest';
import { aspettoPubblico, rapportoDiContrasto } from './aspetto';
import tokens, { color, workspaceThemes } from '../zeiras/tokens.json';
import pronti from '../aspetto/temi-pronti.json';
import { temiProntiDeiToken } from '../../scripts/token-genera.mjs';

type Modo = 'light' | 'dark';

const token = (nome: string, modo: Modo): string => {
    const valore = color.tokens.find((t) => t.name === nome)?.value[modo] ?? '';
    const rimando = /^\{(.+)\}$/.exec(valore);

    return rimando?.[1] ? token(rimando[1], modo) : valore;
};
const canali = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mescola = (a: string, b: string, quanto: number) => {
    const [x, y] = [canali(a), canali(b)];

    return `#${x.map((v, i) => Math.round(v * quanto + (y[i] ?? 0) * (1 - quanto)).toString(16).padStart(2, '0')).join('')}`;
};

describe('i temi pronti dei workspace (T1.1)', () => {
    it('sono i cinque del sì di Luciano, nell’ordine', () => {
        expect(workspaceThemes.themes.map(({ id }) => id)).toEqual(['pino', 'cielo', 'ardesia', 'laguna', 'indaco']);
    });

    describe.each(workspaceThemes.themes)('$id', (tema) => {
        it.each(['light', 'dark'] as const)('in %s il principale è un colore del marchio e lo sfondo la surface con un poco di lui', (modo) => {
            const principale = token(tema.primary[modo].slice(1, -1), modo);
            const surface = token('surface', modo);
            const sfondo = tema.background[modo];

            expect(principale).toMatch(/^#[0-9a-f]{6}$/);
            // in chiaro Laguna e Indaco stanno sulla surface com'è, gli altri tre ne prendono il 4%: deve fallire se un tema perde la tinta
            const atteso = modo === 'dark' ? mescola(principale, surface, 0.07) : ['laguna', 'indaco'].includes(tema.id) ? surface : mescola(principale, surface, 0.04);
            expect(sfondo).toBe(atteso);
        });

        it.each(['light', 'dark'] as const)('in %s si legge: testi a 4,5:1, fuoco e bordi a 3:1, il modo resta quello della persona', (modo) => {
            const principale = token(tema.primary[modo].slice(1, -1), modo);
            const aspetto = aspettoPubblico({ tema: modo === 'dark' ? 'scuro' : 'chiaro', sfondo: tema.background[modo], principale });
            const v = aspetto.variabili;

            expect(aspetto.sotto).toEqual([]);
            expect(aspetto.dataTheme).toBe(modo);
            expect(rapportoDiContrasto(v['--focus'] ?? '', tema.background[modo])).toBeGreaterThanOrEqual(3);
            expect(rapportoDiContrasto(v['--line-strong'] ?? '', tema.background[modo])).toBeGreaterThanOrEqual(3);
        });
    });
});

describe('resources/aspetto/temi-pronti.json (T1.2)', () => {
    it('per ogni tema e ogni modo ha i due colori del design system, coi rimandi risolti; deve fallire se un rimando resta `{pine}`', () => {
        expect(temiProntiDeiToken(tokens)).toBe(`${JSON.stringify(pronti, null, 4)}\n`);
        expect(Object.keys(pronti)).toEqual(workspaceThemes.themes.map(({ id }) => id));
        workspaceThemes.themes.forEach((tema) => {
            (['light', 'dark'] as const).forEach((modo) => {
                expect(pronti[tema.id as keyof typeof pronti][modo]).toEqual({ sfondo: tema.background[modo], principale: token(tema.primary[modo].slice(1, -1), modo) });
            });
        });
    });
});
