import { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { Alert, Dialog, Toast } from './zeiras/componenti';

// Richiesta 363 al design system, rimedio provvisorio della v5.6.0 (sì di zr-pm-a0 del 25/11, da zr-superadmin): il resto
// della pagina `inert` finché il `Dialog` è aperto (punto 2). Il punto 1, il `Dialog` descritto dalla sua `description`, dalla
// v5.99.0 lo fa il design system (richiesta 473): i casi della descrizione provano il `Dialog`, non i rimedi. In un file suo:
// i rimedi si mettono in ascolto una volta sola, quando arrivano.

const cambiato = () => new Promise((fatto) => setTimeout(fatto));
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: ReturnType<typeof createRoot> | undefined;
afterEach(() => {
    act(() => radice?.unmount());
    radice = undefined;
});

const monta = async (figlio: React.ReactNode) => {
    radice = createRoot(document.getElementById('pagina')!);
    act(() => radice!.render(figlio));
    await import('./rimedi');
    await cambiato();
};

const inerti = () => [...document.querySelectorAll('[inert]')].map((elemento) => elemento.id || elemento.className);

let apri: (quale: string) => void = () => {};

function Pagina({ conDescrizione = true }: { conDescrizione?: boolean }) {
    const [aperto, setAperto] = useState('');
    apri = setAperto;

    return (
        <>
            <button id="fuori" type="button">Fuori</button>
            <div id="avvisi"><Toast tone="info">Salvato</Toast><span id="accanto-agli-avvisi" /></div>
            <Dialog open={aperto !== ''} onClose={() => setAperto('')} title="Riattiva" description={conDescrizione ? 'La persona torna ad accedere.' : undefined}>
                <p id="nel-primo">Contenuto</p>
                <Dialog open={aperto === 'due'} onClose={() => setAperto('uno')} title="Sei sicuro?">Sì</Dialog>
            </Dialog>
        </>
    );
}

it('il dialogo è descritto dalla sua `description` con `aria-describedby`; senza `description` l\'attributo non c\'è (richiesta 473: lo fa il `Dialog`, il punto 1 della 363 è uscito dai rimedi; voce 5084 T1.2)', async () => {
    document.body.innerHTML = '<div class="zr-shell"><div id="pagina"></div></div>';
    await monta(<Pagina />);
    act(() => apri('uno'));
    await cambiato();

    const dialogo = document.querySelector<HTMLElement>('.zr-dialog')!;
    const descrizione = dialogo.querySelector<HTMLElement>(':scope > .zr-dialog-desc')!;

    expect(descrizione.id).not.toBe('');
    expect(dialogo.getAttribute('aria-describedby')).toBe(descrizione.id);
    expect(document.getElementById(dialogo.getAttribute('aria-describedby')!)?.textContent).toBe('La persona torna ad accedere.');

    act(() => radice!.render(<Pagina conDescrizione={false} />));
    await cambiato();
    expect(document.querySelector('.zr-dialog')?.hasAttribute('aria-describedby')).toBe(false);
});

it('a dialogo aperto il resto della pagina è `inert`, tranne i `Toast`; alla chiusura torna com\'era, e ciò che era già inerte resta inerte (richiesta 363, punto 2)', async () => {
    document.body.innerHTML = '<div class="zr-shell"><nav id="barra" inert></nav><header id="testa"></header><div id="pagina"></div></div><div id="fuori-dalla-cornice"></div>';
    await monta(<Pagina />);
    expect(inerti()).toStrictEqual(['barra']);

    act(() => apri('uno'));
    await cambiato();
    expect(inerti()).toStrictEqual(['barra', 'testa', 'fuori', 'accanto-agli-avvisi', 'fuori-dalla-cornice']);
    expect(document.querySelector('.zr-toast')?.closest('[inert]')).toBeNull();
    expect(document.querySelector('.zr-dialog')?.closest('[inert]')).toBeNull();

    act(() => apri(''));
    await cambiato();
    expect(inerti()).toStrictEqual(['barra']);
});

it('un dialogo aperto dentro un altro rende inerte ciò che gli sta accanto, mai il dialogo che lo contiene; chiuso, il primo torna come prima (richiesta 363, punto 2)', async () => {
    document.body.innerHTML = '<div class="zr-shell"><div id="pagina"></div></div>';
    await monta(<Pagina />);
    act(() => apri('uno'));
    await cambiato();
    const conUno = inerti();

    act(() => apri('due'));
    await cambiato();
    const [primo, secondo] = document.querySelectorAll<HTMLElement>('.zr-dialog');

    expect(secondo?.closest('[inert]')).toBeNull();
    expect(primo?.closest('[inert]')).toBeNull();
    expect(document.getElementById('nel-primo')?.hasAttribute('inert')).toBe(true);
    expect(primo?.querySelector(':scope > .zr-dialog-head')?.hasAttribute('inert')).toBe(true);

    act(() => apri('uno'));
    await cambiato();
    expect(inerti()).toStrictEqual(conUno);
    expect(document.getElementById('fuori')?.hasAttribute('inert')).toBe(true);
});

it('una zona che annuncia e contiene il dialogo non resta viva per intero: ciò che sta accanto al dialogo dentro la zona è `inert` (richiesta 363, revisione R1)', async () => {
    document.body.innerHTML = '<div class="zr-shell"><section aria-live="polite"><button id="nella-zona" type="button">Copia</button><div id="pagina"></div></section></div>';
    await monta(<Pagina />);
    act(() => apri('uno'));
    await cambiato();

    expect(document.getElementById('nella-zona')?.hasAttribute('inert')).toBe(true);
    expect(document.querySelector('.zr-dialog')?.closest('[inert]')).toBeNull();
});

it('un comando che annuncia da sé (un pulsante con `aria-live`, come «Copia l\'id» di zr-superadmin) non resta vivo a dialogo aperto: è `inert` come il resto; una zona che annuncia, sì (zr-superadmin-d9, 27/11)', async () => {
    document.body.innerHTML = '<div class="zr-shell"><main id="principale"><button id="copia" type="button" aria-live="polite">Copia</button><a id="vai" href="#x" role="status">Vai</a><p id="detto" aria-live="polite">Copiato</p><div id="pagina"></div></main></div>';
    await monta(<Pagina />);
    act(() => apri('uno'));
    await cambiato();

    expect(document.getElementById('copia')?.hasAttribute('inert')).toBe(true);
    expect(document.getElementById('vai')?.hasAttribute('inert')).toBe(true);
    expect(document.getElementById('detto')?.closest('[inert]')).toBeNull();
    expect(document.querySelector('.zr-toast')?.closest('[inert]')).toBeNull();
    expect(document.querySelector('.zr-dialog')?.closest('[inert]')).toBeNull();

    act(() => apri(''));
    await cambiato();
    expect(document.getElementById('copia')?.hasAttribute('inert')).toBe(false);
});

it('un `Alert` con un pulsante, fuori dal dialogo, è `inert` a dialogo aperto e non prende il fuoco; un `Toast` col suo «Annulla» e una zona che annuncia senza comandi restano vivi; alla chiusura l\'Alert torna vivo (voce 4515, da zr-superadmin, la sua voce 4376 T2.3)', async () => {
    document.body.innerHTML = '<div class="zr-shell"><main id="principale"><p id="detto" aria-live="polite">Copiato</p><div id="pagina"></div></main></div>';
    await monta(
        <>
            <Alert tone="danger" title="Errore" action={<button id="riprova" type="button">Riprova</button>}>Non salvato</Alert>
            <Alert tone="info" onClose={() => {}}>Da sapere</Alert>
            <div className="zr-toast-region" aria-live="polite"><Toast tone="info" actionLabel="Annulla" onAction={() => {}}>Archiviato</Toast></div>
            <Pagina />
        </>,
    );
    act(() => apri('uno'));
    await cambiato();
    const [errore, informa] = document.querySelectorAll<HTMLElement>('.zr-alert');

    // T1.1: l'Alert col pulsante (role alert, o status col pulsante di chiusura) è inerte, e il suo pulsante non prende il fuoco.
    expect(errore?.closest('[inert]')).not.toBeNull();
    expect(informa?.closest('[inert]')).not.toBeNull();
    const riprova = document.getElementById('riprova')!;
    riprova.focus();
    expect(document.activeElement).not.toBe(riprova);
    // T1.2: il Toast con «Annulla» e la zona che annuncia senza comandi restano vivi.
    expect(document.querySelector('.zr-toast-action')?.closest('[inert]')).toBeNull();
    expect(document.querySelector('.zr-toast-region')?.closest('[inert]')).toBeNull();
    expect(document.getElementById('detto')?.closest('[inert]')).toBeNull();
    expect(document.querySelector('.zr-dialog')?.closest('[inert]')).toBeNull();

    // T1.3: chiuso il dialogo, l'Alert torna vivo.
    act(() => apri(''));
    await cambiato();
    expect(errore?.closest('[inert]')).toBeNull();
    expect(informa?.closest('[inert]')).toBeNull();
});

it('un `Toast` muto (`announce={false}`, richiesta 472), fuori da una `ToastRegion`, resta vivo a dialogo aperto, fuori da ogni `[inert]`; un `Alert` col suo pulsante resta inerte (voce 5084 T1.1, R2 della revisione della PR 309)', async () => {
    document.body.innerHTML = '<div class="zr-shell"><main id="principale"><div id="pagina"></div></main></div>';
    await monta(
        <>
            <Alert tone="danger" title="Errore" action={<button id="riprova" type="button">Riprova</button>}>Non salvato</Alert>
            <div id="muto"><Toast tone="info" announce={false} actionLabel="Annulla" onAction={() => {}}>Archiviato</Toast></div>
            <Pagina />
        </>,
    );
    act(() => apri('uno'));
    await cambiato();

    const azione = document.querySelector<HTMLButtonElement>('#muto .zr-toast-action')!;
    expect(azione.closest('.zr-toast')?.hasAttribute('role')).toBe(false);
    // happy-dom non ferma fuoco e clic sotto `inert`: la prova qui è che nessun antenato è inerte; clic e fuoco veri in Chromium.
    expect(azione.closest('[inert]')).toBeNull();
    expect(document.querySelector('.zr-alert')?.closest('[inert]')).not.toBeNull();
});
it('un\'anteprima del dialogo (`inline`) non rende inerte niente', async () => {
    document.body.innerHTML = '<div class="zr-shell"><div id="pagina"></div></div>';
    await monta(<Dialog open inline title="Anteprima">Testo</Dialog>);

    expect(inerti()).toStrictEqual([]);
});
