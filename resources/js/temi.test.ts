// Voce #5511 T1.3 (richiesta 614): l'elenco dei temi pronti dei workspace, per la scelta di zr-home, esce da un ingresso del
// pacchetto, `resources/js/temi`, coi nomi nelle lingue di zr-core e i colori dell'anteprima dei token: zr-home non scrive né un
// nome né un colore nel suo codice.
import { describe, expect, it } from 'vitest';
import pronti from '../aspetto/temi-pronti.json';
import inglese from '../lingue/temi/en.json';
import spagnolo from '../lingue/temi/es.json';
import italiano from '../lingue/temi/it.json';
import tokens from '../zeiras/tokens.json';
import { TEMI_PRONTI, temiPronti } from './temi';

const DEI_TOKEN = (tokens as unknown as { workspaceThemes: { themes: { id: string; name: string }[] } }).workspaceThemes.themes;
const lingue = import.meta.glob<Record<string, string>>('../lingue/temi/*.json', { eager: true, import: 'default' });

describe('i temi pronti dei workspace, dall\'ingresso `resources/js/temi` (voce 5511, T1.3)', () => {
    it('TEMI_PRONTI sono gli id dei token, nel loro ordine, e chi installa non li cambia', () => {
        expect(TEMI_PRONTI).toStrictEqual(DEI_TOKEN.map((tema) => tema.id));
        expect(Object.isFrozen(TEMI_PRONTI)).toBe(true);
    });

    it('ogni lingua ha il nome di ognuno dei cinque, e solo quelli, scritto', () => {
        expect(Object.keys(lingue).sort()).toStrictEqual(['../lingue/temi/en.json', '../lingue/temi/es.json', '../lingue/temi/it.json']);
        for (const nomi of Object.values(lingue)) {
            expect(Object.keys(nomi)).toStrictEqual([...TEMI_PRONTI]);
            expect(Object.values(nomi).filter((nome) => nome.trim() === '' || nome !== nome.trim())).toStrictEqual([]);
        }
    });

    it('l\'italiano è il nome dei token', () => {
        expect(Object.values(italiano)).toStrictEqual(DEI_TOKEN.map((tema) => tema.name));
    });

    it.each([
        ['it', italiano, 'it'],
        ['it-IT', italiano, 'it'],
        ['IT', italiano, 'it'],
        ['es', spagnolo, 'es'],
        ['es-AR', spagnolo, 'es'],
        ['en', inglese, 'en'],
        ['de', inglese, 'en'],
        ['', inglese, 'en'],
    ])('«%s»: i cinque, coi nomi della lingua e i colori dei token nei due modi', async (lingua, nomi, lang) => {
        const temi = await temiPronti(lingua);

        expect(temi).toStrictEqual(TEMI_PRONTI.map((id) => ({
            id,
            nome: (nomi as Record<string, string>)[id],
            light: (pronti as Record<string, { light: unknown }>)[id]!.light,
            dark: (pronti as Record<string, { dark: unknown }>)[id]!.dark,
            lang,
        })));
    });

    it('chi cambia ciò che ha ricevuto non cambia la chiamata dopo', async () => {
        const prima = await temiPronti('it');
        prima[0]!.light.principale = 'x';
        prima[0]!.nome = 'x';

        const dopo = await temiPronti('it');
        expect(dopo[0]!.light.principale).toBe((pronti as Record<string, { light: { principale: string } }>)[TEMI_PRONTI[0]!]!.light.principale);
        expect(dopo[0]!.nome).toBe((italiano as Record<string, string>)[TEMI_PRONTI[0]!]);
    });
});
