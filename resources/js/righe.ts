// Voce #5973, T2.5 (zr-pm-ac 29/12 22:54 UTC): la DataTable del design system ricorda le righe per pagina di ogni lista nel cookie
// funzionale `zr_rows`, che il server del modulo legge alla prima pagina; porta solo il nome della lista e il numero. È l'unico
// cookie che il pacchetto scrive, e non resta dopo l'uscita: «Esci» lo toglie prima di chiamare `onLogout`.

/** Toglie il cookie `zr_rows` della pagina. */
export function togliLeRighe(): void {
    document.cookie = 'zr_rows=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
}

/** `onLogout` preceduto dalla cancellazione di `zr_rows`. */
export function esciSenzaRighe(onLogout: () => void): () => void {
    return () => {
        togliLeRighe();
        onLogout();
    };
}
