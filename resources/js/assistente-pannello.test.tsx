import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AssistantPanel } from './zeiras/componenti';

// v5.129.0 (voce #5200, richieste 520-522, lotto 0618; zr-pm-ac 17/12): il pannello dell'assistente come nel mockup unico. La
// testata su una riga coi comandi a icona (schermo intero, Impostazioni con `onSettings`, Chiudi), la riga del contesto e quella dei
// suggerimenti senza a capo, con «…». Le misure a 320, 400 e 480 px sono del banco del lotto; qui la forma e le regole del CSS.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const css = readFileSync(resolve(process.cwd(), 'resources/css/zeiras/AssistantPanel.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const regola = (selettore: string) => {
    const trovate = [...css.matchAll(/(^|\n)([^@{}\n][^{}]*)\{([^{}]*)\}/g)].filter((r) => r[2].trim() === selettore);
    expect(trovate, selettore).toHaveLength(1);
    return trovate[0][3];
};

const NOME = 'Giulia Bianchi Ferraris De Santis della Valle';
const LUNGO = 'il preventivo numero 2026-0412 per la ristrutturazione completa degli uffici della sede di via Roma, terzo piano';
let radice: Root;
let contenitore: HTMLElement;

function disegna(props: Record<string, unknown>) {
    act(() => radice.render(<AssistantPanel assistant="zed" name={NOME} messages={[]} onClose={() => {}} onSend={() => {}} {...props} />));
}

beforeEach(() => {
    document.documentElement.lang = 'it';
    contenitore = document.body.appendChild(document.createElement('div'));
    radice = createRoot(contenitore);
});

afterEach(() => {
    act(() => radice.unmount());
    contenitore.remove();
    document.documentElement.lang = '';
});

describe('la testata dell\'AssistantPanel su una riga (richiesta 520)', () => {
    it('T1.1 i comandi a icona nell\'ordine schermo intero, Impostazioni, Chiudi, col nome accessibile e il title dal loro testo', () => {
        disegna({ fullScreenHref: '/assistenti/a1', onSettings: () => {} });
        const comandi = [...contenitore.querySelectorAll('.zr-apanel-head > a, .zr-apanel-head > button')];
        expect(comandi.map((c) => c.getAttribute('aria-label'))).toStrictEqual(['Apri a schermo intero', 'Impostazioni', 'Chiudi la conversazione']);
        for (const c of comandi) expect(c.getAttribute('title')).toBe(c.getAttribute('aria-label'));
        expect(comandi.map((c) => c.classList.contains('zr-btn-ghost'))).toStrictEqual([true, true, true]);
    });

    it('T1.1 «Impostazioni» c\'è solo con `onSettings`', () => {
        disegna({ onFullScreen: () => {} });
        expect(contenitore.querySelector('.zr-apanel-settings')).toBeNull();
        expect(contenitore.querySelectorAll('.zr-apanel-head > button')).toHaveLength(2);
    });

    it.each([
        ['en', 'Open full screen', 'Settings', 'Close the conversation'],
        ['es', 'Abrir a pantalla completa', 'Configuración', 'Cerrar la conversación'],
    ])('T1.1 i nomi e i title dei tre comandi in %s', (lingua, intero, impostazioni, chiudi) => {
        document.documentElement.lang = lingua;
        disegna({ onFullScreen: () => {}, onSettings: () => {} });
        const comandi = [...contenitore.querySelectorAll('.zr-apanel-head > button')];
        expect(comandi.map((c) => c.getAttribute('aria-label'))).toStrictEqual([intero, impostazioni, chiudi]);
        for (const c of comandi) expect(c.getAttribute('title')).toBe(c.getAttribute('aria-label'));
    });

    it('T1.1 il nome lungo resta intero nel title e si accorcia con «…» senza spingere fuori i comandi', () => {
        disegna({ onSettings: () => {} });
        expect(contenitore.querySelector('.zr-apanel-name b')?.getAttribute('title')).toBe(NOME);
        expect(regola('.zr-apanel-head')).toMatch(/flex-wrap: nowrap;.*gap: var\(--space-2\);.*padding: var\(--space-2\) var\(--space-2\) var\(--space-2\) var\(--space-4\)/);
        expect(regola('.zr-apanel-head > .zr-btn')).toContain('flex: none');
        expect(regola('.zr-apanel-who')).toMatch(/min-width: 0;.*overflow: hidden/);
        expect(regola('.zr-apanel-head .zr-apanel-name b')).toMatch(/min-width: 0;.*text-overflow: ellipsis;.*white-space: nowrap/);
    });
});

describe('la riga del contesto (richiesta 521)', () => {
    it('T1.2 su una riga con «…», il testo intero nel DOM e, se è una stringa, nel title', () => {
        disegna({ context: LUNGO });
        const testo = contenitore.querySelector('.zr-actx-text');
        expect(testo?.textContent).toContain(LUNGO);
        expect(testo?.getAttribute('title')).toContain(LUNGO);
        expect(regola('.zr-actx-text')).toMatch(/min-width: 0;.*overflow: hidden;.*text-overflow: ellipsis;.*white-space: nowrap/);
        expect(regola('.zr-actx')).toContain('padding: var(--space-1) var(--space-2) var(--space-1) var(--space-4)');
    });

    it('T1.2 un contesto che non è una stringa non ha title; col contesto tolto la riga è quella di prima', () => {
        disegna({ context: <i>la scheda</i> });
        expect(contenitore.querySelector('.zr-actx-text')?.hasAttribute('title')).toBe(false);
        disegna({ context: LUNGO, contextOff: true, onContextRestore: () => {} });
        const tolto = contenitore.querySelector('.zr-actx.is-off');
        expect([...(tolto?.children ?? [])].map((e) => e.tagName)).toStrictEqual(['SPAN', 'BUTTON']);
        expect(tolto?.querySelector('.zr-actx-text')).toBeNull();
        expect(regola('.zr-actx.is-off')).toContain('padding-block: var(--space-1-5)');
    });
});

describe('i suggerimenti (richiesta 522)', () => {
    it('T1.3 una riga che scorre senza barra, al più l\'85 % ognuno, col testo intero nel nome e nel title', () => {
        disegna({ suggestions: [LUNGO, 'Riassumi'] });
        const voci = [...contenitore.querySelectorAll('.zr-asugg-item')];
        expect(voci[0].textContent).toBe(LUNGO);
        expect(voci[0].getAttribute('title')).toBe(LUNGO);
        expect(regola('.zr-asugg')).toMatch(/flex-wrap: nowrap;.*gap: var\(--space-2\);.*overflow-x: auto;.*scrollbar-width: none;.*scroll-padding/);
        expect(regola('.zr-asugg::-webkit-scrollbar')).toContain('display: none');
        expect(regola('.zr-asugg-item')).toMatch(/flex: none;.*max-width: 85%/);
        expect(regola('.zr-asugg-item > span')).toMatch(/min-width: 0;.*overflow: hidden;.*text-overflow: ellipsis;.*white-space: nowrap/);
    });
});
