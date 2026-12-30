/**
 * Il nome del modulo accanto ad «Apri il menu», accorciato con «…» sotto i 720 px (R19 di `rimedi.css`), si legge intero nel
 * suggerimento del design system: col mouse, col fuoco da tastiera e col dito tenuto fermo (richiesta 663, lotto 0687; la linea
 * guida 10 dal lotto 0689: niente `title`). Il suggerimento compare solo quando il nome è accorciato (`whenTruncated`). Il pezzo
 * lo chiede quello dei rimedi quando la finestra è stretta; arrivato, attacca il pulsante che c'è e, a ogni passaggio, fuoco o
 * tocco, quello che la cornice ha ridisegnato, nello stesso giro: gli ascolti del pulsante aggiunti durante la cattura scattano
 * già per quell'evento. Il testo si rilegge ogni volta, perché cambia con la lingua. Provvisorio finché l'`AppShell` non lo fa
 * da sé (voce #6103).
 */
import { attachTooltip } from './zeiras/componenti';

const attaccati = new WeakMap<HTMLElement, ReturnType<typeof attachTooltip>>();

export function attacca(da: EventTarget | null = document): void {
    const menu = da instanceof Element ? da.closest<HTMLElement>('.zr-shell .zr-top-menu') : document.querySelector<HTMLElement>('.zr-shell .zr-top-menu');
    const nome = menu?.querySelector<HTMLElement>(':scope > .zr-top-product');
    if (!menu || !nome) {
        return;
    }
    const dati = { text: nome.textContent ?? '', whenTruncated: nome };
    const io = attaccati.get(menu);
    if (io) {
        io.update(dati);
    } else {
        menu.removeAttribute('title');
        attaccati.set(menu, attachTooltip(menu, dati));
    }
}

for (const tipo of ['pointerover', 'pointerdown', 'focusin']) {
    document.addEventListener(tipo, (evento) => attacca(evento.target), true);
}
attacca();
