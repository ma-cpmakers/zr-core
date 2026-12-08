// Voce #4954 (v5.69.0): un importo scritto in un campo, letto con la lingua della pagina, in centesimi. Un ingresso a parte, come
// `aspetto` e `squadra`: i due ingressi della cornice non lo portano. Da zr-project (#4947), dove «1.500» in italiano diventava 1,50.

/** Il separatore delle migliaia (`group`) o dei decimali (`decimal`) della lingua; null se Intl non la conosce. */
function separatore(lingua: string, tipo: 'group' | 'decimal'): string | null {
    try {
        if (Intl.NumberFormat.supportedLocalesOf(lingua).length === 0) {
            return null;
        }

        return new Intl.NumberFormat(lingua).formatToParts(11111.5).find((parte) => parte.type === tipo)?.value ?? '';
    } catch {
        return null;
    }
}

/**
 * Il numero scritto, con le sole cifre e il punto dei decimali («1.500,50» in italiano → «1500.50»), o null se non si legge. La
 * virgola o il punto da soli sono i decimali in ogni lingua («7,5» e «7.5»), tranne con tre cifre dopo quando sono le migliaia
 * della lingua («1.000» in italiano è mille, in inglese uno). Le migliaia insieme ai decimali devono essere quelle della lingua
 * («1,500.50» in italiano non si legge), e il primo gruppo non comincia con lo zero.
 */
function normalizza(testo: string, lingua: string): string | null {
    const migliaia = separatore(lingua, 'group');
    if (migliaia === null) {
        return null;
    }
    const t = testo.trim();
    if (/^\d+([.,]\d+)?$/.test(t)) {
        const soloMigliaia = migliaia !== '' && /^[1-9]\d{0,2}[.,]\d{3}$/.test(t) && t.includes(migliaia);

        return soloMigliaia ? t.replace(migliaia, '') : t.replace(',', '.');
    }
    const parti = /^([1-9]\d{0,2}(?:([.,])\d{3})(?:\2\d{3})*)(?:([.,])(\d+))?$/.exec(t);
    if (!parti || parti[2] !== migliaia || parti[2] === parti[3]) {
        return null;
    }
    const intero = (parti[1] ?? '').replace(/[.,]/g, '');

    return parti[4] === undefined ? intero : `${intero}.${parti[4]}`;
}

/** Un numero scritto in un campo, letto con la lingua come `centesimi` ma senza i limiti di un importo. Ciò che non si legge è NaN. */
export function leggiNumero(testo: string, lingua: string): number {
    const numero = normalizza(testo, lingua);

    return numero === null ? NaN : Number(numero);
}

/**
 * Un importo scritto in un campo, letto con la lingua della pagina, in centesimi: in italiano e in spagnolo «1.500», «1.500 €» e
 * «€ 1.500» sono 150000, «1.500,50» è 150050; in inglese «1,500» è 150000. Vuoto è null. Ciò che non è un importo da zero in su
 * con al più due decimali è NaN: «1,500» in italiano, «1.500» in inglese, tre decimali, uno spazio o un simbolo fra le cifre, il
 * meno, un testo, una lingua che Intl non conosce. Un simbolo di valuta si salta all'inizio o alla fine, non tutti e due. Il conto
 * è sulle cifre, non in virgola mobile. Il campo non può essere `type="number"`: il browser leggerebbe «1.500» come uno e mezzo
 * prima di questa funzione.
 */
export function centesimi(scritto: string, lingua: string): number | null {
    const t = scritto.trim();
    if (t === '') {
        return null;
    }
    const senzaInTesta = t.replace(/^\p{Sc}\s*/u, '');
    const numero = normalizza(senzaInTesta !== t ? senzaInTesta : t.replace(/\s*\p{Sc}$/u, ''), lingua);
    const [intero = '', decimali = ''] = numero?.split('.') ?? [];
    const c = Number(intero + decimali.padEnd(2, '0'));

    return numero !== null && decimali.length <= 2 && Number.isSafeInteger(c) ? c : NaN;
}

/**
 * Il numero da rimettere nel campo, senza migliaia e coi decimali della lingua: un importo del server in centesimi, diviso per
 * 100, si rilegge uguale con `centesimi` e `leggiNumero`.
 */
export function daScrivere(n: number, lingua: string): string {
    return String(n).replace('.', separatore(lingua, 'decimal') || '.');
}
