import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Avatar, AvatarStack, ColorPicker, Dialog, KanbanCard, LabelsProvider, Toast, ToastRegion } from './zeiras/componenti';

// Voce 3821 (voce 3532 di zr-board): Avatar, AvatarStack, ColorPicker, Toast e KanbanCard del pacchetto con le correzioni delle
// richieste 260, 261, 265-267, 269 e 270, che il design system porta dai lotti 0531 e 0534. Il Dialog (268) resta com'è:
// richiesta parcheggiata (zr-pm-a0 25/11); la seconda azione del Toast (269, punto 4) non è nel design system.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let contenitore: HTMLElement;

beforeEach(() => {
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
});

const mostra = (nodo: React.ReactNode) => act(() => radice.render(nodo));

describe('voce 3821 · i componenti che zr-board chiede (voce 3532 di zr-board)', () => {
    it('T1.1 · Avatar con initials le mostra al posto di quelle dal nome; il nome resta al lettore di schermo (260)', () => {
        mostra(<Avatar name="Maria Rossi" initials="MX" />);
        const a = contenitore.querySelector('.zr-avatar')!;
        expect(a.textContent).toBe('MX');
        expect(a.getAttribute('aria-label')).toBe('Maria Rossi');
    });

    it('T1.1 · «É» scritta in NFD dà una lettera sola, un\'emoji non dà mezza coppia (267)', () => {
        mostra(<><Avatar name={'Émile Zola'} /><Avatar name="🙂 Anna Neri" /></>);
        const [nfd, emoji] = [...contenitore.querySelectorAll('.zr-avatar')].map((n) => n.textContent ?? '');
        expect(nfd).toBe('ÉZ');
        expect(nfd.normalize('NFC')).toBe(nfd);
        expect(emoji).toBe('AN');
        expect(/[\uD800-\uDFFF]/.test(emoji)).toBe(false);
    });

    it('T1.2 · AvatarStack: due persone con lo stesso nome restano due (265)', () => {
        const errori = vi.spyOn(console, 'error').mockImplementation(() => {});
        mostra(<AvatarStack people={[{ id: 1, name: 'Luca Bianchi' }, { id: 2, name: 'Luca Bianchi' }]} />);
        expect(contenitore.querySelectorAll('.zr-avatar[aria-label="Luca Bianchi"]')).toHaveLength(2);
        expect(errori.mock.calls.flat().join(' ')).not.toMatch(/same key/);
        errori.mockRestore();
    });

    it.each([
        ['it', 'altre 2 persone'],
        ['en', '2 more people'],
        ['es', '2 personas más'],
    ])('T1.2 · il «+n» ha un nome nella lingua dell\'app (%s), mai «altri» in inglese (265)', (lingua, nome) => {
        const persone = ['A Uno', 'B Due', 'C Tre', 'D Quattro', 'E Cinque'];
        mostra(<LabelsProvider lang={lingua}><AvatarStack people={persone} max={3} /></LabelsProvider>);
        const piu = [...contenitore.querySelectorAll('.zr-avatar')].find((n) => n.textContent === '+2')!;
        expect(piu.getAttribute('role')).toBe('img');
        expect(piu.getAttribute('aria-label')).toBe(nome);
        if (lingua === 'en') expect(piu.getAttribute('aria-label')).not.toContain('altri');
    });

    it('T1.3 · ColorPicker in un Dialog con autoFocus: il fuoco va al tondo scelto, che ha la spunta (261, 266)', async () => {
        await act(async () => {
            radice.render(
                <Dialog open title="Colore" onClose={() => {}}>
                    <ColorPicker aria-label="Colore" autoFocus defaultValue="coral" />
                </Dialog>,
            );
            await new Promise((r) => setTimeout(r, 30));
        });
        const scelto = document.querySelector<HTMLInputElement>('.zr-color input[value="coral"]')!;
        expect(scelto.checked).toBe(true);
        expect(document.activeElement).toBe(scelto);
        const tondi = [...document.querySelectorAll('.zr-color-dot')];
        expect(tondi.filter((t) => t.querySelector('svg'))).toHaveLength(1);
        expect(scelto.closest('.zr-color')!.querySelector('.zr-color-dot svg')).not.toBeNull();
    });

    it('T1.5 · Toast in una ToastRegion: la regione parla, il toast no; l\'azione ha il suo nome, il suo ref e aria-disabled in corso (269)', () => {
        const ref = { current: null as HTMLButtonElement | null };
        let clic = 0;
        mostra(
            <ToastRegion>
                <Toast actionLabel="Annulla" actionAriaLabel="Annulla l'archiviazione di Alfa" actionRef={ref} actionBusy onAction={() => { clic++; }}>Archiviata</Toast>
            </ToastRegion>,
        );
        const toast = contenitore.querySelector('.zr-toast')!;
        expect(toast.getAttribute('role')).toBeNull();
        expect(toast.closest('[aria-live]')).not.toBeNull();
        const azione = contenitore.querySelector<HTMLButtonElement>('.zr-toast-action')!;
        expect(ref.current).toBe(azione);
        expect(azione.getAttribute('aria-label')).toBe("Annulla l'archiviazione di Alfa");
        expect(azione.getAttribute('aria-disabled')).toBe('true');
        act(() => azione.click());
        expect(clic).toBe(0);
    });

    it('T1.5 · KanbanCard: due assegnatari con lo stesso nome danno due avatar, con le loro iniziali (270)', () => {
        const errori = vi.spyOn(console, 'error').mockImplementation(() => {});
        mostra(<KanbanCard title="Scheda" assignees={[{ id: 'a', name: 'Sara Verdi', initials: 'SV' }, { id: 'b', name: 'Sara Verdi', initials: 'SA' }]} />);
        const avatar = [...contenitore.querySelectorAll('.zr-avatar[aria-label="Sara Verdi"]')];
        expect(avatar.map((n) => n.textContent)).toEqual(['SV', 'SA']);
        expect(errori.mock.calls.flat().join(' ')).not.toMatch(/same key/);
        errori.mockRestore();
    });
});
