import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { DataTable } from './zeiras/componenti';

// Segnalato da un modulo il 31/12 (v5.200.0): un clic sull'imbuto dato subito dopo il caricamento, prima che arrivi il pezzo del filtro
// (interni/filtroARichiesta.js), si perdeva: il pulsante di attesa non aveva onClick. Ora lo ricorda, e arrivato il pezzo
// preme quello vero. In un file suo: il pezzo, una volta arrivato, resta per tutto il file.
it('un clic sull\'imbuto prima che arrivi il pezzo del filtro apre il pannello quando arriva', async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const dove = document.body.appendChild(document.createElement('div'));
    const radice = createRoot(dove);
    const righe = [{ id: 1, nome: 'Anna' }];
    const colonne = [{ key: 'nome', label: 'Nome', filter: { type: 'text' as const } }];

    React.act(() => {
        radice.render(React.createElement(DataTable, { columns: colonne, rows: righe }));
    });
    const attesa = dove.querySelector<HTMLButtonElement>('.zr-colfilter-btn');
    expect(attesa?.getAttribute('aria-expanded')).toBe('false');
    attesa?.click();

    await vi.waitFor(() => expect(dove.querySelector('.zr-colfilter-btn')?.getAttribute('aria-expanded')).toBe('true'));

    await React.act(async () => {
        radice.unmount();
    });
    dove.remove();
});
