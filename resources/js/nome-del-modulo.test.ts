import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

// zr-bookings 30/12, sì di zr-pm-ac 30/12 (R19 di `rimedi.css`; richiesta 663 per il suggerimento al tocco e col fuoco). Sotto i
// 720 px, col testo al 200%, il nome del modulo accanto ad «Apri il menu» portava la barra oltre i 320 px («Bookings» 326,
// «Reservas» 322): si accorcia con «…», e col mouse il pulsante lo dice intero nel `title`. La misura vera nel browser la fa la UAT.

const rimedi = readFileSync(resolve(__dirname, '..', 'css/rimedi.css'), 'utf8');

describe('il nome del modulo nella barra stretta (R19)', () => {
    it('sotto i 720 px il nome si accorcia con «…», solo con le azioni del modulo già nel cassetto o senza azioni, e il pulsante resta largo almeno 44 px', () => {
        const quando = '.zr-shell:is(:has(.zr-side-actions), :not(:has(.zr-top-actions > :not(.zr-bell, .zr-avatar-btn, .zr-pop, .zr-profile-menu, .zr-visually-hidden))))';
        const regola = rimedi.split('\n').find((riga) => riga.startsWith('@media (max-width: 720px) { .zr-shell:is(')) ?? '';

        expect(regola).toContain(`${quando} .zr-top-menu { min-width: 44px; flex-shrink: 1; }`);
        expect(regola).toContain(`${quando} .zr-top-menu > .zr-top-product {`);
        expect(regola).toMatch(/\.zr-top-product \{ flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; \}/);
    });

    it('col mouse sopra il pulsante il `title` dice il nome intero solo quando è accorciato', async () => {
        document.body.innerHTML = '<div class="zr-shell"><header class="zr-top"><button class="zr-top-menu"><svg></svg><span class="zr-top-product">Amministrazione</span></button></header></div>';
        await import('./rimedi');
        const menu = document.querySelector<HTMLElement>('.zr-top-menu')!;
        const nome = document.querySelector<HTMLElement>('.zr-top-product')!;
        const larghezze = (piena: number, vista: number) => {
            Object.defineProperty(nome, 'scrollWidth', { configurable: true, value: piena });
            Object.defineProperty(nome, 'clientWidth', { configurable: true, value: vista });
        };

        larghezze(180, 96);
        nome.dispatchEvent(new Event('pointerover', { bubbles: true }));
        expect(menu.title).toBe('Amministrazione');

        larghezze(96, 96);
        menu.dispatchEvent(new Event('pointerover', { bubbles: true }));
        expect(menu.title).toBe('');
        expect(menu.textContent).toBe('Amministrazione');
    });
});
