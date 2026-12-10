import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { StatCard } from './zeiras/componenti';

// v5.73.0 (richiesta 438, voce 4923; lotto 0578 del design system, tag ds-1796741733-6402; zr-project #4915): StatCard prende
// subtitle, una riga sua sotto il numero e prima della variazione («57 % fatto»). Senza la prop la carta resta com'era.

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

function carta(props: Record<string, unknown>): HTMLElement {
    act(() => radice.render(<StatCard label="Avanzamento" value="57 %" delta={12} deltaLabel="rispetto alla settimana scorsa" {...props} />));
    const c = contenitore.querySelector<HTMLElement>('.zr-stat');
    expect(c).not.toBeNull();
    return c!;
}

describe('StatCard con subtitle (richiesta 438)', () => {
    it('A1 · il sottotitolo sta in una riga sua, dopo il numero e prima della variazione', () => {
        const c = carta({ subtitle: '57 % fatto' });
        const figli = [...c.children].map((e) => e.className);
        const sub = c.querySelector('.zr-stat-sub');
        expect(sub?.textContent).toBe('57 % fatto');
        expect(figli.indexOf('zr-stat-sub')).toBeGreaterThan(figli.indexOf('zr-stat-row'));
        expect(figli.indexOf('zr-stat-sub')).toBeLessThan(figli.indexOf('zr-stat-foot'));
    });

    it('A2 · senza la prop non c’è la riga del sottotitolo', () => {
        const c = carta({});
        expect(c.querySelector('.zr-stat-sub')).toBeNull();
    });
});
