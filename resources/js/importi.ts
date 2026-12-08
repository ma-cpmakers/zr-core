// Voce #4954 (v5.69.0): un importo scritto in un campo, letto con la lingua della pagina, in centesimi. Un ingresso a parte, come
// `aspetto` e `squadra`: i due ingressi della cornice non lo portano. Da zr-project (#4947), dove «1.500» in italiano diventava 1,50.

/** Il separatore delle migliaia (`group`) o dei decimali (`decimal`) della lingua; null se Intl non accetta la lingua. */
function separatore(lingua: string, tipo: 'group' | 'decimal'): string | null {
    try {
        return new Intl.NumberFormat(lingua).formatToParts(11111.5).find((parte) => parte.type === tipo)?.value ?? '';
    } catch {
        return null;
    }
}

/**
 * Un numero scritto in un campo, con la virgola o col punto per i decimali: «7,5» e «7.5» sono sette e mezzo in ogni lingua. Il
 * separatore delle migliaia si riconosce solo dai gruppi di tre cifre: da solo, quando è quello della lingua («1.000» in italiano è
 * mille, in inglese uno); insieme all'altro, quando viene prima. Ciò che non si legge, o una lingua che Intl non accetta, è NaN.
 */
export function leggiNumero(testo: string, lingua: string): number {
    const migliaia = separatore(lingua, 'group');
    if (migliaia === null) {
        return NaN;
    }
    const t = testo.trim();
    if (/^\d+([.,]\d+)?$/.test(t)) {
        const soloMigliaia = migliaia !== '' && /^[1-9]\d{0,2}[.,]\d{3}$/.test(t) && t.includes(migliaia);

        return soloMigliaia ? Number(t.replace(/[.,]/, '')) : Number(t.replace(',', '.'));
    }
    const parti = /^(\d{1,3}(?:([.,])\d{3})(?:\2\d{3})*)(?:([.,])(\d+))?$/.exec(t);
    if (!parti || parti[2] === parti[3]) {
        return NaN;
    }

    return Number(`${(parti[1] ?? '').replace(/[.,]/g, '')}.${parti[4] ?? '0'}`);
}

/**
 * Un importo scritto in un campo, letto con la lingua della pagina, in centesimi: in italiano e in spagnolo «1.500», «1.500 €» e
 * «€ 1.500» sono 150000, «1.500,50» è 150050; in inglese «1,500» è 150000. Vuoto è null. Ciò che non è un importo da zero in su
 * con al più due decimali è NaN: «1,500» in italiano, «1.500» in inglese, tre decimali, uno spazio o un simbolo fra le cifre, il
 * meno, un testo. Il simbolo della valuta si salta solo all'inizio o alla fine. Il campo non può essere `type="number"`: il
 * browser leggerebbe «1.500» come uno e mezzo prima di questa funzione.
 */
export function centesimi(scritto: string, lingua: string): number | null {
    if (scritto.trim() === '') {
        return null;
    }
    const testo = scritto.trim().replace(/^\p{Sc}\s*|\s*\p{Sc}$/gu, '');
    const n = leggiNumero(testo, lingua);
    // Tre cifre o più dopo l'ultimo separatore vanno bene solo se sono migliaia.
    const troppiDecimali = /[.,]\d{3,}$/.test(testo) && n !== Number(testo.replace(/[.,]/g, ''));
    const c = Math.round(n * 100);

    return !troppiDecimali && Number.isSafeInteger(c) ? c : NaN;
}

/** Il numero da rimettere nel campo: senza migliaia e coi decimali della lingua, così che `leggiNumero` lo rilegga uguale. */
export function daScrivere(n: number, lingua: string): string {
    return String(n).replace('.', separatore(lingua, 'decimal') || '.');
}
