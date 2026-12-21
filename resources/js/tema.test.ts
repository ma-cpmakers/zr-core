import { afterEach, describe, expect, it, vi } from 'vitest';
import casi from '../../tests/aspetto/casi.json';
import { aspettoPubblico } from './aspetto';
import { applicaIlTema } from './tema';
import temi from '../aspetto/temi.json';
import pronti from '../aspetto/temi-pronti.json';

// Voce 4701 (v5.35.0): il tema del workspace su tutto il portale. I colori stanno in tests/aspetto/casi.json
// (`tema_del_workspace`): qui non si scrive un colore a mano (TokenCssTest, T3.2).

const { principale, principale_illeggibile: illeggibile, chiaro, scuro } = casi.tema_del_workspace;
const radice = document.documentElement;
const variabile = (nome: string) => radice.style.getPropertyValue(nome);
let via = new AbortController();

afterEach(() => {
    via.abort();
    via = new AbortController();
    delete radice.dataset['theme'];
    vi.unstubAllGlobals();
});

describe('applicaIlTema: il tema del workspace sui token di <html> (voce 4701)', () => {
    it('T1.1 il principale scelto prende il posto del verde, con le derivazioni di aspettoPubblico; deve fallire se resta il verde di sempre', () => {
        applicaIlTema({ sfondo: null, principale }, via.signal);

        const atteso = aspettoPubblico({ tema: 'chiaro', sfondo: null, principale }).variabili;
        expect(variabile('--pine')).toBe(principale);
        expect(variabile('--pine')).not.toBe(temi.light['--pine']);
        // Ciò che resta uguale al token (il testo sul principale, qui) non si scrive: vale quello dei fogli.
        expect(['--pine-hover', '--pine-soft', '--on-pine'].map((nome) => variabile(nome) || (temi.light as Record<string, string>)[nome])).toStrictEqual(['--pine-hover', '--pine-soft', '--on-pine'].map((nome) => atteso[nome]));
        expect(radice.getAttribute('data-tema-del-workspace')).toBe('applicato');
    });

    it('T1.1 con lo sfondo del suo modo cambiano anche la superficie e ciò che ne deriva; il resto dei token resta quello dei fogli', () => {
        applicaIlTema(chiaro, via.signal);

        expect(variabile('--surface')).toBe(chiaro.sfondo);
        expect(variabile('--pine')).toBe(chiaro.principale);
        // Solo ciò che cambia sta su <html>: un token uguale a quello del tema non si scrive.
        expect(variabile('--coral')).toBe('');
    });

    it('T1.2 un principale che non si legge bene non si applica: restano i token di sempre, e lo dice l\'attributo; deve fallire se applica un tema illeggibile', () => {
        expect(aspettoPubblico({ tema: 'chiaro', sfondo: null, principale: illeggibile }).leggibile).toBe(false);

        applicaIlTema({ sfondo: null, principale: illeggibile }, via.signal);

        expect(radice.style.length).toBe(0);
        expect(radice.getAttribute('data-tema-del-workspace')).toBe('illeggibile');
    });

    it('T1.3 in scuro il tema vale coi token scuri, e data-theme resta quello della persona; deve fallire se il tema cambia il modo', () => {
        radice.dataset['theme'] = 'dark';
        applicaIlTema(scuro, via.signal);

        expect(radice.dataset['theme']).toBe('dark');
        expect(radice.style.getPropertyValue('color-scheme')).toBe('');
        expect(variabile('--surface')).toBe(scuro.sfondo);
        expect(variabile('--pine')).toBe(scuro.principale);
        expect(radice.getAttribute('data-tema-del-workspace')).toBe('applicato');
    });

    it('T1.3 lo sfondo scuro non si porta nel modo chiaro: del tema vale il principale, se si legge bene sullo sfondo chiaro, se no niente', () => {
        applicaIlTema(scuro, via.signal);

        // Il principale di questo tema è chiaro: sullo sfondo chiaro dei token non si legge, e non resta niente.
        expect(aspettoPubblico({ tema: 'chiaro', sfondo: null, principale: scuro.principale }).leggibile).toBe(false);
        expect(radice.dataset['theme']).toBeUndefined();
        expect(radice.style.length).toBe(0);
        expect(radice.getAttribute('data-tema-del-workspace')).toBe('illeggibile');
    });

    it('T1.3 lo sfondo chiaro non si porta nel modo scuro: del tema resta il principale se si legge sullo sfondo scuro, se no niente', () => {
        radice.dataset['theme'] = 'dark';
        applicaIlTema(chiaro, via.signal);

        expect(aspettoPubblico({ tema: 'scuro', sfondo: null, principale: chiaro.principale }).leggibile).toBe(false);
        expect(variabile('--surface')).toBe('');
        expect(radice.getAttribute('data-tema-del-workspace')).toBe('illeggibile');
    });

    it('T1.3 quando la persona passa allo scuro il tema si ricalcola nel modo nuovo', async () => {
        applicaIlTema(scuro, via.signal);
        radice.dataset['theme'] = 'dark';
        await Promise.resolve();

        expect(variabile('--surface')).toBe(scuro.sfondo);
        expect(radice.getAttribute('data-tema-del-workspace')).toBe('applicato');
    });

    it('T1.3 con data-theme="system" il modo è quello del sistema', () => {
        vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(prefers-color-scheme: dark)', addEventListener() {}, removeEventListener() {} }));
        radice.dataset['theme'] = 'system';
        applicaIlTema(scuro, via.signal);

        expect(variabile('--surface')).toBe(scuro.sfondo);
    });

    it('con il segnale già fermo non lo applica', () => {
        via.abort();
        applicaIlTema(chiaro, via.signal);

        expect(radice.style.length).toBe(0);
        expect(radice.getAttribute('data-tema-del-workspace')).toBeNull();
    });

    it('toglierlo lascia <html> com\'era: nessuna variabile, nessun attributo, e un cambio di modo dopo non lo rimette', async () => {
        applicaIlTema(chiaro, via.signal);
        via.abort();
        radice.dataset['theme'] = 'dark';
        await Promise.resolve();

        expect(radice.style.length).toBe(0);
        expect(radice.getAttribute('data-tema-del-workspace')).toBeNull();
    });
});

// Voce 5511 T1.2: un tema pronto arriva col solo nome (`{ pronto: 'cielo' }`); i due colori li dà il design system per ogni
// modo (`workspaceThemes` di tokens.json, risolti da `npm run token` in resources/aspetto/temi-pronti.json), e vale la coppia
// del modo della persona.
describe('applicaIlTema: un tema pronto, col nome (voce 5511 T1.2)', () => {
    const cielo = pronti.cielo;

    it('T1.2 in chiaro vale la coppia chiara del tema; deve fallire se il nome non porta i colori del design system', () => {
        applicaIlTema({ pronto: 'cielo' }, via.signal);

        expect(variabile('--pine') || temi.light['--pine']).toBe(cielo.light.principale);
        expect(variabile('--surface') || temi.light['--surface']).toBe(cielo.light.sfondo);
        expect(radice.getAttribute('data-tema-del-workspace')).toBe('applicato');
    });

    it('T1.2 in scuro vale la coppia scura; deve fallire se resta la chiara', () => {
        radice.dataset['theme'] = 'dark';
        applicaIlTema({ pronto: 'cielo' }, via.signal);

        expect(variabile('--surface')).toBe(cielo.dark.sfondo);
        expect(variabile('--pine') || temi.dark['--pine']).toBe(cielo.dark.principale);
        expect(variabile('--surface')).not.toBe(cielo.light.sfondo);
    });

    it('T1.2 quando la persona passa allo scuro il tema passa alla sua coppia scura', async () => {
        applicaIlTema({ pronto: 'cielo' }, via.signal);
        radice.dataset['theme'] = 'dark';
        await Promise.resolve();

        expect(variabile('--surface')).toBe(cielo.dark.sfondo);
    });

    it('T1.2 un nome che il design system non ha non cambia niente', () => {
        applicaIlTema({ pronto: 'rosa' }, via.signal);

        expect(radice.getAttribute('style') ?? '').toBe('');
        expect(radice.getAttribute('data-tema-del-workspace')).not.toBe('applicato');
    });
});
