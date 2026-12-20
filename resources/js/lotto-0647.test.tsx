import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { KanbanColumn } from './zeiras/componenti';

/** Lotto 0647, voci 5445 e 5446 (richieste 596 e 597). Altezze e a capo li misura il banco, nei tre browser. */
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let radice: Root;
let container: HTMLElement;

beforeEach(() => {
    container = document.body.appendChild(document.createElement('div'));
    radice = createRoot(container);
});

afterEach(() => {
    act(() => radice.unmount());
    container.remove();
});

const css = (file: string) => readFileSync(resolve(__dirname, file), 'utf8');

describe('la testa della lista (KanbanColumn, voce 5445)', () => {
    it.each([
        ['oltre il limite', 6, 5, false, true],
        ['al limite che blocca', 5, 5, true, true],
        ['sotto il limite', 4, 5, false, false],
        ['senza limite', 128, undefined, false, false],
    ])('%s: il numero sta %s', (_nome, count, limit, blocca, sotto) => {
        act(() => radice.render(<KanbanColumn id="a" title="In corso" count={count} {...(limit === undefined ? {} : { limit })} {...(blocca ? { blocks: true } : {})} />));
        const nome = container.querySelector('.zr-col-head > .zr-col-name')!;
        expect(nome.firstElementChild!.className).toBe('zr-col-title');
        expect(nome.classList.contains('is-limit')).toBe(sotto);
        const riga = nome.querySelector(':scope > .zr-col-limit');
        expect(riga !== null).toBe(sotto);
        expect((riga ?? nome).querySelector(':scope > .zr-count')).not.toBeNull();
        if (sotto) expect(riga!.querySelector('.zr-col-warn')!.textContent).not.toBe('');
    });

    it.each(['../css/bundle.css', '../css/zeiras.css'])('%s: col limite il nome prende tutta la riga, senza va sotto il numero solo sotto i 10 caratteri', (file) => {
        expect(css(file)).toContain('.zr-col-name.is-limit > .zr-col-title { flex-basis: 100%; max-width: none; }');
        expect(css(file)).toContain('.zr-col-name > .zr-col-title { flex: 1 1 10ch;');
    });
});

describe('la X del dialogo (voce 5446)', () => {
    it.each(['../css/bundle.css', '../css/zeiras.css'])('%s: sta accanto alla prima riga del titolo, non a metà altezza', (file) => {
        expect(css(file)).toMatch(/\.zr-dialog-head \{ display: flex; align-items: flex-start;/);
        expect(css(file)).toMatch(/\.zr-dialog-head > h2:not\(:last-child\) \{[^}]* margin-top: max\(0px, \([1-9]\d*px - 1lh\) \/ 2\); \}/);
    });
});
