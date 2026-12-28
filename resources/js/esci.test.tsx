import { describe, expect, it, vi } from 'vitest';
import { salvaCopia } from './copie';
import { esciConLaConferma, esitoDellUscita, originiDaContare } from './esci';
import { registro } from './registro';

const casa = new URL(registro.find((voce) => voce.id === 'home')!.indirizzo).origin;
const di = (id: string) => new URL(registro.find((voce) => voce.id === id)!.indirizzo).origin;

describe('voce #5955 · «Esci» con la conferma', () => {
    it('T1.14 senza promessa, o con una promessa che si rompe o dà altro, l’esito è «non noto»', async () => {
        expect(await esitoDellUscita(undefined)).toBe('non_noto');
        expect(await esitoDellUscita(Promise.resolve('riuscita'))).toBe('riuscita');
        expect(await esitoDellUscita(Promise.resolve('fallita'))).toBe('fallita');
        expect(await esitoDellUscita(Promise.resolve('altro'))).toBe('non_noto');
        expect(await esitoDellUscita(Promise.reject(new Error('rete')))).toBe('non_noto');
    });

    it('T1.4 conta nella pagina, nella Dashboard e nei soli moduli attivi, mai in un «Presto» o in uno disponibile', () => {
        const qui = 'https://qui.zeiras.test';
        const origini = originiDaContare({ crm: 'attivo', bookings: 'disponibile' }, qui);
        expect(origini).toEqual([qui, casa, di('crm')]);
        expect(origini).not.toContain(di('bookings'));
        expect(originiDaContare(undefined, qui)).toEqual([qui, casa]);
    });

    it('T1.4 e T1.14 zero copie: onLogout una volta, come oggi, e nessuna conferma', async () => {
        localStorage.clear();
        const onLogout = vi.fn();
        const mostra = vi.fn();
        await esciConLaConferma({ origini: [location.origin], persona: 'p1', lingua: 'it', onLogout, mostra });
        expect(onLogout).toHaveBeenCalledTimes(1);
        expect(mostra).not.toHaveBeenCalled();
    });

    it('T1.4 un secondo «Esci» durante il conto non ne avvia un altro: un conto alla volta, e dopo il conto un clic conta di nuovo (zr-pm-ac 28/12)', async () => {
        localStorage.clear();
        const onLogout = vi.fn();
        const mostra = vi.fn();
        const dati = { origini: [location.origin], persona: 'p1', lingua: 'it', onLogout, mostra };
        const primo = esciConLaConferma(dati);
        const secondo = esciConLaConferma(dati);
        await Promise.all([primo, secondo]);
        expect(secondo).toBe(primo);
        expect(onLogout).toHaveBeenCalledTimes(1);
        await esciConLaConferma(dati);
        expect(onLogout).toHaveBeenCalledTimes(2);
    });

    it('T1.4 con una copia la conferma, e onLogout non parte', async () => {
        localStorage.clear();
        salvaCopia('p1', { id: 'n1', tipo: 'esito_da_controllare', testo: 'la nota' });
        const onLogout = vi.fn();
        const mostra = vi.fn();
        await esciConLaConferma({ origini: [location.origin], persona: 'p1', lingua: 'it', onLogout, mostra });
        expect(onLogout).not.toHaveBeenCalled();
        expect(mostra).toHaveBeenCalledTimes(1);
        expect(mostra.mock.calls[0]![0]).not.toBeNull();
        localStorage.clear();
    });
});
