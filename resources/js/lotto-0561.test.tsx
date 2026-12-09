import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LabelsProvider, SHARE_TEXTS, ShareDialog } from './zeiras/componenti';
import type { ShareLink, ShareRequest, ShareThing } from '../zeiras/index';

// v5.51.0 (lotto 0561 del design system, tag ds-1796562605-c9bd). Richiesta 426 (voce 4613, il dialogo comune «Condividi»
// di Project, del CRM e della Board): controllato, la pagina dà cosa si condivide, i link e le funzioni; il dialogo chiede e
// non salva niente. Testi in tre lingue (SHARE_TEXTS), CSS in un file suo (resources/css/zeiras/ShareDialog.css).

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
    vi.restoreAllMocks();
});

const cose: ShareThing[] = [{ id: 'piano', title: 'Il piano del progetto', description: 'Fasi e scadenze' }];
const links: ShareLink[] = [
    { id: 7, title: 'Il piano del progetto', who: 'anyone', expires: '2026-12-31', code: true, status: 'active', url: 'https://example.test/s/7' },
    { id: 6, title: 'Il piano del progetto', who: 'members', status: 'revoked', revoked: true },
];

const dialogo = () => document.querySelector<HTMLElement>('[role="dialog"]');
const pulsanti = () => [...(dialogo()?.querySelectorAll<HTMLButtonElement>('button') ?? [])];
const pulsante = (testo: string) => pulsanti().find((b) => b.textContent?.trim() === testo);

describe('lotto 0561 · ShareDialog (richiesta 426)', () => {
    it('T426.1 aperto: le sezioni Cosa si condivide, Link e Link attivi col numero dei soli attivi (uno su due)', () => {
        act(() => radice.render(<ShareDialog open things={cose} links={links} today="2026-12-06" onCreate={() => 8} />));
        const testo = dialogo()?.textContent ?? '';
        expect(testo).toContain('Cosa si condivide');
        expect(testo).toContain('Chi può aprirlo');
        expect(testo).toContain('Link attivi · 1');
        expect(testo).toContain('Il piano del progetto');
    });

    it('T426.2 «Crea il link» chiama onCreate coi membri di serie, senza scadenza e senza codice', () => {
        const onCreate = vi.fn((_req: ShareRequest) => 8);
        act(() => radice.render(<ShareDialog open things={cose} links={[]} today="2026-12-06" onCreate={onCreate} />));
        act(() => pulsante('Crea il link')!.click());
        expect(onCreate).toHaveBeenCalledTimes(1);
        const req = onCreate.mock.calls[0][0];
        expect(req.thing).toBe('piano');
        expect(req.who).toBe('members');
        expect(req.expires).toBeNull();
        expect(req.code).toBe(false);
    });

    it('T426.3 chi non gestisce: il testo al posto del modulo, nessun «Crea il link» spento', () => {
        act(() => radice.render(<ShareDialog open things={cose} links={links} canCreate={false} today="2026-12-06" onCreate={vi.fn()} />));
        expect(dialogo()?.textContent).toContain('Solo chi gestisce può creare un link.');
        expect(pulsante('Crea il link')).toBeUndefined();
    });

    it('T426.4 chiuso non rende niente', () => {
        act(() => radice.render(<ShareDialog open={false} things={cose} links={links} />));
        expect(dialogo()).toBeNull();
    });

    it('T426.5 nella lingua dell\'app, dalla sola lang del LabelsProvider: inglese e spagnolo da SHARE_TEXTS, con le stesse chiavi dell\'italiano', () => {
        const chiavi = Object.keys(SHARE_TEXTS.it).sort();
        expect(Object.keys(SHARE_TEXTS.en).sort()).toEqual(chiavi);
        expect(Object.keys(SHARE_TEXTS.es).sort()).toEqual(chiavi);
        act(() => radice.render(
            <LabelsProvider lang="es">
                <ShareDialog open things={cose} links={[]} today="2026-12-06" onCreate={() => 8} />
            </LabelsProvider>,
        ));
        expect(pulsante(SHARE_TEXTS.es.create)).toBeDefined();
        expect(pulsante('Crea il link')).toBeUndefined();
    });
});
