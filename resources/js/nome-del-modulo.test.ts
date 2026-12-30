import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it, vi } from 'vitest';

// zr-bookings 30/12, sì di zr-pm-ac 30/12 (R19 di `rimedi.css`; richiesta 663 per il suggerimento al tocco e col fuoco). Sotto i
// 720 px, col testo al 200%, il nome del modulo accanto ad «Apri il menu» portava la barra oltre i 320 px («Bookings» 326,
// «Reservas» 322): si accorcia con «…», e dalla voce #6103 si legge intero nel suggerimento del design system (`suggerimento.ts`). La misura vera nel browser la fa la UAT.

const rimedi = readFileSync(resolve(__dirname, '..', 'css/rimedi.css'), 'utf8');

describe('il nome del modulo nella barra stretta (R19)', () => {
    it('sotto i 720 px il nome si accorcia con «…», solo con le azioni del modulo già nel cassetto o senza azioni, e il pulsante resta largo almeno 44 px', () => {
        const quando = '.zr-shell:is(:has(.zr-side-actions), :not(:has(.zr-top-actions > :not(.zr-bell, .zr-avatar-btn, .zr-pop, .zr-profile-menu, .zr-visually-hidden))))';
        const regola = rimedi.split('\n').find((riga) => riga.startsWith('@media (max-width: 720px) { .zr-shell:is(')) ?? '';

        expect(regola).toContain(`${quando} .zr-top-menu { min-width: 44px; flex-shrink: 1; }`);
        expect(regola).toContain(`${quando} .zr-top-menu > .zr-top-product {`);
        expect(regola).toMatch(/\.zr-top-product \{ flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; \}/);
    });

    it('il nome intero sta nel suggerimento del design system, solo quando è accorciato, senza `title`; un pulsante ridisegnato si attacca nello stesso giro e il testo segue la lingua (voce #6103)', async () => {
        const update = vi.fn();
        const attachTooltip = vi.fn(() => ({ update, detach: vi.fn() }));
        vi.doMock('./zeiras/componenti', () => ({ attachTooltip }));
        document.body.innerHTML = '<div class="zr-shell"><header class="zr-top"><button class="zr-top-menu" title="Amministrazione"><svg></svg><span class="zr-top-product">Amministrazione</span></button></header></div>';
        await import('./suggerimento');
        const menu = document.querySelector<HTMLElement>('.zr-top-menu')!;
        const nome = document.querySelector<HTMLElement>('.zr-top-product')!;

        expect(attachTooltip).toHaveBeenCalledOnce();
        expect(attachTooltip).toHaveBeenCalledWith(menu, { text: 'Amministrazione', whenTruncated: nome });
        expect(menu.hasAttribute('title')).toBe(false);

        nome.textContent = 'Administración';
        nome.dispatchEvent(new Event('pointerover', { bubbles: true }));
        expect(attachTooltip).toHaveBeenCalledOnce();
        expect(update).toHaveBeenLastCalledWith({ text: 'Administración', whenTruncated: nome });

        document.querySelector('.zr-top')!.innerHTML = '<button class="zr-top-menu"><span class="zr-top-product">Bookings</span></button>';
        const nuovo = document.querySelector<HTMLElement>('.zr-top-menu')!;
        const ascoltato = vi.fn();
        nuovo.addEventListener('pointerdown', ascoltato);
        nuovo.dispatchEvent(new Event('pointerdown', { bubbles: true }));
        expect(attachTooltip).toHaveBeenLastCalledWith(nuovo, { text: 'Bookings', whenTruncated: nuovo.firstElementChild });
        expect(ascoltato).toHaveBeenCalledOnce();
        vi.doUnmock('./zeiras/componenti');
    });

    it.each([[true, 1], [false, 0]])('il pezzo dei rimedi chiede quello del suggerimento solo con la finestra stretta (stretta: %s)', async (stretta, volte) => {
        vi.resetModules();
        const arrivato = vi.fn(() => ({}));
        vi.doMock('./suggerimento', arrivato);
        vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(max-width: 720px)' && stretta, addEventListener: vi.fn() }));
        await import('./rimedi');
        await new Promise((fatto) => setTimeout(fatto, 50));
        expect(arrivato).toHaveBeenCalledTimes(volte);
        vi.unstubAllGlobals();
        vi.doUnmock('./suggerimento');
    });
});
