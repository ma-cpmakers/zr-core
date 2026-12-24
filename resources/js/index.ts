// I componenti di zr-core: il design system di Zeiras intero (`Zeiras`, una copia sola per app), la cornice (`Cornice`, e
// `LayoutDellaCornice` che la tiene montata fra una pagina e l'altra, con `useCornice` per ciò che le dà la pagina) e il
// registro dei prodotti coi loro nomi in ogni lingua (`registro`, `nomeDellaVoce`), per chi li mostra fuori dalla cornice; e,
// per chi mostra un workspace in una pagina sua, il tono che ha nel selettore della cornice (`tonoDelWorkspace`). Titolo e riga
// di una notifica (`titoloDellaNotifica`, `rigaDellaNotifica`, `risorsaDellaNotifica`) dalla `v2.0.0` non si esportano da qui:
// si importano da `./frasi`, e dalla `v3.0.0` con loro l'indirizzo che una notifica apre (`destinazioneDellaNotifica`). Un ingresso che li riesporta si riporta nel JS d'ingresso
// ciò che la cornice chiede a richiesta (`./campanella`).
export { Zeiras } from './zeiras';
export { registro, type IdDiProdotto, type VoceDelRegistro } from './registro';
export { tonoDelWorkspace } from './tono';
export { assistentiCambiati, Cornice, type CorniceProps, type DatiDellaCornice, type DatiDopo, type DatiSubito, type GruppoDiVoci } from './cornice';
export { nomeDellaVoce } from './lingue';
export { LayoutDellaCornice, useCornice, type CorniceDellaPagina, type LayoutDellaCorniceProps } from './layout';
// La cornice dello staff (dalla `v3.16.0`): per zr-superadmin, senza i dati della persona. In coda, perché i nomi di ciò che sta sopra
// non cambino; un'app che non la usa non la porta nella build.
export { CorniceDelloStaff, type CorniceDelloStaffProps } from './staff';
// Il Toast della cornice (dalla `v3.17.0`): quello del design system già messo in basso a sinistra. In coda, come la cornice dello
// staff; un'app che non lo usa non lo porta nella build.
export { ToastDellaCornice, type ToastDellaCorniceProps } from './toast';
// La cornice del cliente (dalla `v4.13.0`): per le pagine «Il mio spazio» di zr-home, coi dati di `Cornice::datiDelCliente()`. In
// coda, come la cornice dello staff; un'app che non la usa non la porta nella build.
export { CorniceDelCliente, type CorniceDelClienteProps, type DatiDelCliente } from './cliente';
// Il Toast di turno (dalla `v5.0.0`): `mostraToast` e `chiudiToast`, con la durata, «Annulla» e un Toast alla volta della cornice.
// In coda, come il Toast della cornice; un'app che non lo usa non lo porta nella build.
export { chiudiToast, mostraToast, type ToastDaMostrare } from './turno';
// Il campo file con la zona di rilascio (dalla `v5.1.0`, voce #3813): provvisorio, finché il design system non porta il suo
// (richiesta 264). In coda, come il Toast di turno; un'app che non lo usa non lo porta nella build.
export { CampoFile, type CampoFileProps, type EtichetteDelCampoFile } from './campo-file';
export { CampoChiave, type CampoChiaveProps, type EtichetteDelCampoChiave } from './campo-chiave';
// La pagina d'ingresso ammessa (dalla `v5.33.0`, voce #4554): per un modulo che a un 401 JSON segue il campo `ingresso`. In coda,
// come il campo file; un'app che non la usa non la porta nella build.
export { ingressoAmmesso } from './ingresso';
