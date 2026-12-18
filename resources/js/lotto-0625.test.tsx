import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SetupFlow } from './zeiras/componenti';
import type { SetupField, SetupStep } from '../zeiras/index';

// Lotto 0625 del design system (tag ds-1797575166-481c, voce #5271; richiesta 532 di zr-project): il campo `list` di SetupFlow
// col tetto `max` ha `maxHint`, la frase che compare al posto di «Aggiungi» quando le righe salvate e le bozze arrivano al tetto, e
// descrive il campo per il lettore di schermo. Deve fallire se: la frase compare sotto il tetto, conta solo le righe salvate, o il
// campo senza `maxHint` cambia (le copie derivate del tag di prima non hanno `maxHint`).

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

const FRASE = 'Al massimo 2 rischi.';
const lista = (righe: number, maxHint?: string): SetupField => ({
    key: 'rischi', kind: 'list', label: 'I rischi', max: 2, ...(maxHint ? { maxHint } : {}),
    columns: [{ key: 'nome', label: 'Rischio' }],
    rows: Array.from({ length: righe }, (_, i) => ({ id: `r${i}`, values: { nome: `Rischio ${i}` } })),
    onAdd: () => new Promise<string>(() => {}), onChange: () => {}, onRemove: () => {},
});
const rendi = async (campo: SetupField) => {
    const steps: SetupStep[] = [{ id: 'a', title: 'Rischi', done: false, fields: [campo] }];
    await act(async () => radice.render(
        <SetupFlow title="Prepara il progetto" steps={steps} step={0} onStepChange={() => {}} onSkip={() => {}} onCreate={() => {}} noSummary />));
};
const gruppo = () => contenitore.querySelector('fieldset.zr-setup-list') as HTMLFieldSetElement;
const frase = () => contenitore.querySelector('.zr-setup-max');
const aggiungi = () => Array.from(contenitore.querySelectorAll('button')).find((b) => b.textContent === 'Aggiungi');

describe('lotto 0625 del design system (richiesta 532)', () => {
    it('532 sotto il tetto niente frase; con una riga e una bozza la frase prende il posto di «Aggiungi» e descrive il campo', async () => {
        await rendi(lista(1, FRASE));
        expect(frase()).toBeNull();
        expect(gruppo().getAttribute('aria-describedby')).toBeNull();
        await act(async () => aggiungi()!.click());
        expect(frase()?.textContent).toBe(FRASE);
        expect(aggiungi()).toBeUndefined();
        expect(gruppo().getAttribute('aria-describedby')).toBe(frase()!.id);
    });

    it('532 con due righe salvate la frase c\'è, accanto all\'aiuto del campo nella descrizione', async () => {
        await rendi({ ...lista(2, FRASE), hint: 'Uno per riga.' });
        const ids = gruppo().getAttribute('aria-describedby')!.split(' ');
        expect(ids).toHaveLength(2);
        expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual(['Uno per riga.', FRASE]);
    });

    it('532 senza maxHint al tetto niente frase e nessuna descrizione', async () => {
        await rendi(lista(2));
        expect(frase()).toBeNull();
        expect(aggiungi()).toBeUndefined();
        expect(gruppo().getAttribute('aria-describedby')).toBeNull();
    });
});
