import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Lotto 0651, voce 5414 (richiesta 585): nell'`InlineEdit` la riga «Salvato» sta sotto l'anello del fuoco. Le misure le prova il banco, in Chromium. */
const foglio = (nome: string) => readFileSync(resolve(__dirname, `../css/zeiras/${nome}.css`), 'utf8');

describe('InlineEdit: la riga dell’esito sotto l’anello del fuoco', () => {
    it('T1.1 e T1.2 la riga scende di un token e resta alta uguale, solo col puntatore preciso', () => {
        const regola = foglio('InlineEdit').split('\n').find((riga) => riga.includes('> .zr-inline-edit-status {'));
        expect(regola).toContain('@media not all and (pointer: coarse)');
        expect(regola).toContain(':where(:not(.is-editing))');
        expect(regola).toContain('margin-top: var(--space-1); line-height:');
        expect(regola).not.toContain('position:'); // spostata senza occupare posto, usciva dalla cella: nella DataTable compariva una barra
    });
});
