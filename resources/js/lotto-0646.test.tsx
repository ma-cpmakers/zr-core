import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DealPipeline, KanbanColumn } from './zeiras/componenti';

/** Lotto 0646, voci 5439, 5440 e 5442 (richieste 593-595). I rettangoli della pillola li misura il banco, nei tre browser. */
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
    document.documentElement.lang = '';
});

const FOGLI = ['../css/bundle.css', '../css/zeiras.css'];
const css = (file: string) => readFileSync(resolve(__dirname, file), 'utf8');

describe('il numero nella testa della lista (KanbanColumn)', () => {
    it.each(FOGLI)('%s: non si stringe e non va a capo (5439 · T1.1 e T1.2)', (file) => {
        expect(css(file)).toMatch(/\.zr-col-name \.zr-count \{ flex: none; height: auto; min-height: \d+px; [^}]*white-space: nowrap; \}/);
    });

    it.each(FOGLI)('%s: oltre il limite è corallo, anche dopo la regola di «:root .zr-count» (5442 · T1.1)', (file) => {
        const t = css(file);
        expect(t).toContain(':root .zr-count.is-over { background: var(--coral-soft); color: var(--coral); }');
        expect(t).not.toMatch(/^\.zr-count\.is-over \{/m);
    });

    it.each([
        ['oltre il limite', 6, 5, false, true],
        ['al limite che blocca', 5, 5, true, true],
        ['sotto il limite', 4, 5, false, false],
    ])('%s (5442 · T1.1 e T1.2)', (_nome, count, limit, blocca, corallo) => {
        act(() => radice.render(<KanbanColumn id="a" title="In corso" count={count} limit={limit} {...(blocca ? { blocks: true } : {})} />));
        const n = container.querySelector('.zr-col-head .zr-count')!;
        expect([n.textContent, n.classList.contains('is-over')]).toStrictEqual([`${count}/${limit}`, corallo]);
    });
});

describe('gli importi a quattro cifre (5440)', () => {
    it.each(['it', 'es'])('col punto delle migliaia, in %s (T1.1)', (lingua) => {
        document.documentElement.lang = lingua;
        const carta = (id: string, currency?: string) => ({ id, title: `T${id}`, company: 'Acme', amount: 1200, probability: 50, ...(currency ? { currency } : {}) });
        act(() => radice.render(<DealPipeline stages={[{ id: 'a', title: 'A', deals: [carta('1')] }, { id: 'b', title: 'B', deals: [carta('2', 'MXN')] }]} />));
        const testo = container.textContent!.replace(/[\u00a0\u202f]/g, ' ');
        expect(testo).toContain('1.200 €');
        expect(testo).toContain('1.200 MXN');
        expect(testo).not.toMatch(/1200/);
    });
});
