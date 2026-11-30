import { readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as perLeApp from './app';
import * as diSempre from './index';
import { ingressoAmmesso } from './ingresso';
import { registro } from './registro';

// Voce #4554 (v5.33.0): `ingressoAmmesso(url)`, la stessa regola di `Ingresso::ammesso` di zr-auth (v0.12.171) dalla parte del
// browser. Un modulo che a un 401 JSON segue il campo `ingresso` lo segue solo se è una pagina di zr-home: l'origine della voce
// `home` del registro, poi una barra. Il confronto è sul testo, come in zr-auth: dove due lettori di un URL non sono d'accordo
// (un utente prima della @, una barra rovesciata) non passa.
const home = registro.find((voce) => voce.id === 'home')!.indirizzo.replace(/\/+$/, '');

describe('ingressoAmmesso (voce #4554)', () => {
    it('T1.1 ammette una pagina di zr-home e la sua radice', () => {
        expect(home).toMatch(/^https:\/\/[a-z0-9.-]+$/);
        expect(ingressoAmmesso(`${home}/`)).toBe(true);
        expect(ingressoAmmesso(`${home}/ingresso?app=crm&ritorno=%2Fw%2Facme`)).toBe(true);
        expect(ingressoAmmesso(`${home.toUpperCase()}/ACCEDI`)).toBe(true);
    });

    it('T1.1 non ammette un altro sito, http, un indirizzo relativo, «//», javascript: né l\'origine senza barra', () => {
        const nome = home.slice('https://'.length);
        for (const url of [
            `https://${nome}.esempio.it/`,
            'https://esempio.it/',
            `https://esempio.it/${nome}/`,
            `http://${nome}/`,
            `/ingresso`,
            `ingresso`,
            `//${nome}/`,
            `//esempio.it/`,
            `javascript:alert(1)//${nome}/`,
            home,
            `${home}?x=/`,
            `${home}#/`,
            `${home}@esempio.it/`,
            `${home}:443@esempio.it/`,
            `${home}.esempio.it/`,
            `${home}\\@esempio.it/`,
            ` ${home}/`,
            `https:${nome}/`,
            `https:/${nome}/`,
        ]) {
            expect(ingressoAmmesso(url), url).toBe(false);
        }
    });

    it('T1.2 un valore che non è un testo, o non è un indirizzo, dà false e non lancia', () => {
        for (const valore of [undefined, null, 0, 1, true, {}, [], [`${home}/`], { toString: () => `${home}/` }, '', 'ciao', 'https://', '://']) {
            expect(() => ingressoAmmesso(valore)).not.toThrow();
            expect(ingressoAmmesso(valore)).toBe(false);
        }
    });

    it('T1.1 è esportata dall\'ingresso per le app e da quello di sempre', () => {
        expect(perLeApp.ingressoAmmesso).toBe(ingressoAmmesso);
        expect(diSempre.ingressoAmmesso).toBe(ingressoAmmesso);
    });

    it('T1.3 la cornice non segue il campo `ingresso`, e il README dice ai moduli di usare la funzione', () => {
        const qui = `${dirname(fileURLToPath(import.meta.url))}/`;
        const chiamate = readFileSync(`${qui}chiamate.ts`, 'utf8');
        expect(chiamate).not.toMatch(/\.ingresso\b|\['ingresso'\]/);
        const readme = readFileSync(`${qui}../../README.md`, 'utf8');
        expect(readme).toContain('ingressoAmmesso(');
        expect(readme).toContain('Ingresso::ammesso');
    });
});
