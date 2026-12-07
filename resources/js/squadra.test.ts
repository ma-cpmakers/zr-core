import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { assistenteDellaSquadra, SQUADRA } from './squadra';

// Voce #4836 (Decisione 35412 di zr-pm-70, 07/12): i testi degli assistenti per Azienda › Agenti di zr-home, nelle lingue di
// zr-core. Il mestiere sta in `resources/lingue/assistenti/<lingua>.json`, il resto in `resources/lingue/assistenti/profili/`.

const cartella = (percorso: string) => fileURLToPath(new URL(percorso, import.meta.url));
const lingueDellaBarra = readdirSync(cartella('../lingue/assistenti/')).filter((nome) => nome.endsWith('.json')).map((nome) => nome.slice(0, -5)).sort();
const leggi = (percorso: string) => JSON.parse(readFileSync(cartella(percorso), 'utf8')) as Record<string, unknown>;
const pieno = (testo: unknown) => typeof testo === 'string' && testo.trim() === testo && testo !== '';

describe('i testi degli assistenti della squadra (voce 4836)', () => {
    it('T1.5: ogni lingua della barra ha i suoi profili, e nessun profilo sta in una lingua che la barra non ha', () => {
        const lingueDeiProfili = readdirSync(cartella('../lingue/assistenti/profili/')).map((nome) => nome.replace(/\.json$/, '')).sort();
        expect(lingueDeiProfili).toStrictEqual(lingueDellaBarra);
        expect(lingueDellaBarra).toEqual(expect.arrayContaining(['en', 'es', 'it']));
    });

    it.each(lingueDellaBarra)('T1.1: in «%s» i cinque hanno mestiere, tratto, voce, le tre righe di «cosa fa» e «non fa mai», e nient\'altro', (lingua) => {
        const mestieri = leggi(`../lingue/assistenti/${lingua}.json`);
        const profili = leggi(`../lingue/assistenti/profili/${lingua}.json`);
        expect(Object.keys(profili)).toStrictEqual([...SQUADRA]);
        for (const codice of SQUADRA) {
            const profilo = profili[codice] as Record<string, unknown>;
            expect(pieno(mestieri[codice]), `${lingua}.${codice}`).toBe(true);
            expect(Object.keys(profilo).sort()).toStrictEqual(['does', 'never', 'trait', 'voice']);
            expect([profilo.trait, profilo.voice, profilo.never].every(pieno), `${lingua}.${codice}`).toBe(true);
            expect(Array.isArray(profilo.does) && profilo.does.length === 3 && profilo.does.every(pieno), `${lingua}.${codice}.does`).toBe(true);
        }
    });

    it('T1.1: le tre lingue dicono cose diverse (un file copiato da un\'altra lingua è rosso)', () => {
        const tutte = ['it', 'en', 'es'].map((lingua) => JSON.stringify(leggi(`../lingue/assistenti/profili/${lingua}.json`)));
        expect(new Set(tutte).size).toBe(3);
    });

    it('T1.2: in italiano gli apostrofi sono quelli tipografici del design, mai quello dritto', () => {
        const testo = readFileSync(cartella('../lingue/assistenti/profili/it.json'), 'utf8');
        expect(testo).not.toContain("'");
        expect(testo).toContain('l’apertura del progetto');
    });

    it('T1.3: dà nome, mestiere e testi nella lingua chiesta', async () => {
        await expect(assistenteDellaSquadra('ivy', 'it')).resolves.toStrictEqual({
            code: 'ivy',
            name: 'Ivy',
            role: 'Segreteria',
            trait: 'Precisa e gentile.',
            voice: 'Cortese, chiara, con l’orario sempre scritto.',
            does: ['Segnala prenotazioni da confermare, no-show e buchi in agenda', 'Prepara promemoria e proposte di un nuovo orario', 'Riempie i buchi con chi è in lista d’attesa'],
            never: 'Annullare o spostare una prenotazione da sola. Scrivere fuori dai testi approvati.',
            lang: 'it',
        });
        expect((await assistenteDellaSquadra('kai', 'es-ES'))?.lang).toBe('es');
    });

    it.each(['de', 'pt-BR', ''])('T1.3: «%s», una lingua che zr-core non ha, è inglese', async (lingua) => {
        const inglese = await assistenteDellaSquadra('dex', 'en');
        expect(inglese?.lang).toBe('en');
        await expect(assistenteDellaSquadra('dex', lingua)).resolves.toStrictEqual(inglese);
    });

    it('T1.3: la lingua si legge dalle prime due lettere, maiuscole o no', async () => {
        expect((await assistenteDellaSquadra('zed', 'IT'))?.role).toBe('Project manager');
        expect((await assistenteDellaSquadra('zed', 'IT'))?.lang).toBe('it');
    });

    it('T1.3: la squadra è congelata', () => {
        expect(Object.isFrozen(SQUADRA)).toBe(true);
    });

    it.each(['lex', 'ari', 'pm', 'Zed', '__proto__', 'toString', ''])('T1.3: «%s» non è nella squadra: null', async (codice) => {
        await expect(assistenteDellaSquadra(codice, 'it')).resolves.toBeNull();
    });
});
