import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppShell } from './zeiras/componenti';

// v5.75.0 (richiesta 449, voce 4963; lotto 0580 del design system, tag ds-*; zr-board #4960): sotto i 720 px il
// percorso dell'AppShell sta su una riga. Le voci di mezzo si accorciano per prime con «…» (al più 10em, almeno 2,5em),
// la pagina corrente per ultima; il nome intero resta al lettore di schermo e nel title. La misura vera è nel banco del
// lotto (Chromium); qui la forma: title, testo che si taglia dentro il link, regole del CSS.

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

const voci = [
    { label: 'Board', href: '/board' },
    { label: 'UAT area della prova con un nome molto lungo', href: '/aree/1' },
    { label: 'UAT board della prova di oggi' },
];

describe('lotto 0580: il percorso su una riga sotto i 720 px (richiesta 449)', () => {
    it('T1.3 ogni voce ha il nome intero nel title e nel testo, e il link taglia il testo dentro di sé', () => {
        act(() => radice.render(<AppShell nav={[]} crumbs={voci}><p>contenuto</p></AppShell>));
        const nav = contenitore.querySelector('.zr-shell-crumbs');
        expect(nav).not.toBeNull();
        const elementi = [...nav!.querySelectorAll<HTMLElement>(':scope > a:not(.zr-crumb-back), :scope > [aria-current=page]')];
        // deve fallire se: il nome intero non resta al passaggio del mouse o al lettore di schermo
        expect(elementi.map((e) => [e.title, e.textContent])).toStrictEqual(voci.map((v) => [v.label, v.label]));
        // deve fallire se: il link stesso taglia (overflow) e l'area di tocco da 44 px del suo ::after resta tagliata
        for (const a of elementi.filter((e) => e.tagName === 'A')) {
            expect(a.querySelector(':scope > .zr-crumb-text')?.textContent).toBe(a.textContent);
        }
    });

    it('T1.1 e T1.2 il CSS fino a 720 px compresi tiene il percorso interno della KanbanBoard su una riga e accorcia prima le voci di mezzo (dalla v5.148.0 quello dell\'AppShell va a capo, richiesta 550)', () => {
        const css = readFileSync(resolve(__dirname, '../zeiras/bundle.css'), 'utf8');
        const blocco = css.split('\n').find((riga) => riga.startsWith('@media (max-width: 720px) { .zr-board-crumbs { flex-wrap: nowrap; }'));
        // deve fallire se: sotto i 720 px il percorso della lavagna va ancora a capo
        expect(blocco).toBeDefined();
        // deve fallire se: la pagina corrente si accorcia insieme alle voci di mezzo
        expect(blocco).toContain('.zr-board-crumbs > a { flex: 0 1000000 auto; min-width: 2.5em; max-width: 10em; }');
        expect(blocco).toContain('.zr-board-crumbs > [aria-current] { flex: 0 1 auto; min-width: 0; }');
        expect(blocco).toContain('text-overflow: ellipsis; white-space: nowrap;');
    });
});
