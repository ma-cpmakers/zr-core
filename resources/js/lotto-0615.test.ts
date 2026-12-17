import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Voce #5234 (lotto 0615 del design system, tag ds-1797485915-985c, richiesta 509, Decisione di zr-pm-ac del 17/12): sotto i
// 400 px la testata del SetupFlow tiene il titolo su una riga sua e mette tipo, stato e «Salta» su quella dopo, «Salta» a destra.
// Il CSS d'ingresso dei moduli è zeiras.css, poi SetupFlow.css: la regola nuova deve arrivare una volta, dopo quella della testata
// che cambia (se no `align-items` e `justify-content` di sempre la scavalcano e «Salta» torna su una riga sua).

const leggi = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const NUOVA = '@container (max-width: 399px) { .zr-setup-head { align-items: center; justify-content: flex-start;';
const TESTATA = /^\.zr-setup-head \{ display: flex;/m;
// e dopo quella della sua parte sinistra, che la regola nuova toglie dal giro (`display: contents`): prima, `display: flex` la scavalcherebbe
// (revisione della PR 342, R2).
const SINISTRA = /^\.zr-setup-head-l \{ display: flex;/m;

describe('lotto 0615: la testata del SetupFlow a 390 px con «Salta» sulla riga dei chip (richiesta 509)', () => {
    it('T1.3 bundle.css ha la regola, dopo quelle della testata', () => {
        const bundle = leggi('css/bundle.css');
        expect(bundle.split(NUOVA)).toHaveLength(2);
        expect(bundle.search(TESTATA)).toBeGreaterThan(-1);
        expect(bundle.indexOf(NUOVA)).toBeGreaterThan(bundle.search(TESTATA));
        expect(bundle.search(SINISTRA)).toBeGreaterThan(-1);
        expect(bundle.indexOf(NUOVA)).toBeGreaterThan(bundle.search(SINISTRA));
    });

    it('T1.3 zeiras.css seguito da SetupFlow.css ha la regola una volta, dopo quelle della testata', () => {
        const ingresso = `${leggi('css/zeiras.css')}\n${leggi('css/zeiras/SetupFlow.css')}`;
        expect(ingresso.split(NUOVA)).toHaveLength(2);
        expect(ingresso.search(TESTATA)).toBeGreaterThan(-1);
        expect(ingresso.indexOf(NUOVA)).toBeGreaterThan(ingresso.search(TESTATA));
        expect(ingresso.search(SINISTRA)).toBeGreaterThan(-1);
        expect(ingresso.indexOf(NUOVA)).toBeGreaterThan(ingresso.search(SINISTRA));
    });
});
