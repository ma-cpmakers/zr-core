import { act, StrictMode, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LabelsProvider, ShareDialog, type ShareAddress } from './zeiras/componenti';

/** Lotto 0650, voce 5464 (richiesta 605): il ShareDialog con la prop `address`. Le misure (tocco, 320 px, testo ingrandito) le prova il banco, in Chromium. */
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const URL_BOARD = 'https://board.esempio.it/w/acme/board/lancio';
const cose = [{ id: 'b', title: 'Lancio di primavera', description: 'Le liste e le schede.' }];
let radice: Root;
let container: HTMLElement;
let scrive: ReturnType<typeof vi.fn<(testo: string) => Promise<void>>>;
let apri: (aperto: boolean) => void;

function Prova({ address, lang }: { address?: ShareAddress; lang: string }) {
    const [open, setOpen] = useState(true);
    apri = setOpen;
    return <LabelsProvider lang={lang}><ShareDialog open={open} onClose={() => setOpen(false)} things={cose} address={address} links={address ? undefined : []} onCreate={() => undefined} /></LabelsProvider>;
}

beforeEach(() => {
    vi.useFakeTimers();
    container = document.body.appendChild(document.createElement('div'));
    radice = createRoot(container);
    scrive = vi.fn<(testo: string) => Promise<void>>(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: scrive } });
    document.execCommand = vi.fn(() => false);
});

afterEach(() => {
    act(() => radice.unmount());
    container.remove();
    vi.useRealTimers();
    Reflect.deleteProperty(navigator, 'clipboard');
    Reflect.deleteProperty(document, 'execCommand');
});

const mostra = (address?: ShareAddress, lang = 'it') => act(() => radice.render(<StrictMode><Prova address={address} lang={lang} /></StrictMode>));
const dialogo = () => container.querySelector<HTMLElement>('[role="dialog"]')!;
const copia = () => dialogo().querySelector<HTMLButtonElement>('.zr-share-addr button')!;
const stato = () => dialogo().querySelector('[role="status"]')!.textContent;
const avviso = () => dialogo().querySelector('[role="alert"]')?.textContent ?? null;
const passa = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

describe('ShareDialog con address: solo l’indirizzo (voce 5464)', () => {
    it('mostra la cosa, l’indirizzo in sola lettura, la riga e l’azione; niente link da creare', () => {
        const invita = vi.fn();
        mostra({ url: URL_BOARD, note: 'Lo apre solo chi ha già accesso.', action: { label: 'Invita', onClick: invita } });
        const campo = dialogo().querySelector('input')!;
        expect([campo.value, campo.readOnly]).toEqual([URL_BOARD, true]);
        expect(document.getElementById(campo.getAttribute('aria-describedby')!)!.textContent).toBe('Lo apre solo chi ha già accesso.');
        expect(dialogo().textContent).toContain('Lancio di primavera');
        expect(dialogo().textContent).toContain('Le liste e le schede.');
        act(() => dialogo().querySelector<HTMLButtonElement>('.zr-dialog-foot button')!.click());
        expect(invita).toHaveBeenCalledOnce();
        expect(dialogo().querySelector('form, section, select, h3, [role="radiogroup"], .zr-share-list')).toBeNull();
    });

    it('senza azione non c’è la barra in fondo, e un’azione con href è un link', () => {
        mostra({ url: URL_BOARD });
        expect(dialogo().querySelector('.zr-dialog-foot')).toBeNull();
        mostra({ url: URL_BOARD, action: { label: 'Invita', href: '/persone' } });
        expect(dialogo().querySelector('.zr-dialog-foot a')!.getAttribute('href')).toBe('/persone');
    });

    it.each([['it', 'Indirizzo copiato.', 'Il browser non ha permesso'], ['en', 'Address copied.', 'Your browser didn’t allow'], ['es', 'Dirección copiada.', 'El navegador no permitió']])('%s: la copia riuscita si annuncia ogni volta, quella negata si dice', async (lang, fatto, negato) => {
        mostra({ url: URL_BOARD }, lang);
        for (let volta = 0; volta < 2; volta++) {
            act(() => copia().click());
            expect(stato()).toBe('');
            await passa(100);
            expect([stato(), avviso()]).toEqual([fatto, null]);
        }
        expect(scrive.mock.calls).toEqual([[URL_BOARD], [URL_BOARD]]);
        scrive.mockRejectedValue(new Error('negato'));
        act(() => copia().click());
        await passa(100);
        expect(stato()).toBe('');
        expect(avviso()).toContain(negato);
    });

    it('una copia che finisce dopo la chiusura non scrive niente nel dialogo riaperto', async () => {
        mostra({ url: URL_BOARD });
        act(() => copia().click());
        act(() => apri(false));
        act(() => apri(true));
        await passa(200);
        expect([stato(), avviso()]).toEqual(['', null]);
    });

    it('l’esito si porta in vista, e finché l’indirizzo non c’è «Copia» resta in attesa', async () => {
        const inVista = vi.fn();
        Element.prototype.scrollIntoView = inVista;
        mostra({ url: '' });
        expect([copia().getAttribute('aria-busy'), dialogo().querySelector('input')!.value]).toEqual(['true', '']);
        act(() => copia().click());
        await passa(100);
        expect([scrive.mock.calls.length, stato(), inVista.mock.calls.length]).toEqual([0, '', 0]);
        mostra({ url: URL_BOARD });
        act(() => copia().click());
        await passa(100);
        expect(inVista.mock.contexts.at(-1)).toBe(dialogo().querySelector('[role="status"]'));
        scrive.mockRejectedValue(new Error('negato'));
        act(() => copia().click());
        await passa(100);
        expect(inVista.mock.contexts.at(-1)).toBe(dialogo().querySelector('[role="alert"]'));
        Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    });

    it('senza address resta il dialogo dei link', () => {
        mostra();
        expect(dialogo().querySelector('.zr-share-addr')).toBeNull();
        expect(dialogo().querySelectorAll('section')).toHaveLength(3);
        expect(dialogo().querySelector('form')).not.toBeNull();
    });
});
