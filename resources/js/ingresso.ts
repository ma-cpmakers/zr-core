import { registro } from './registro';

/**
 * Vero se `url` è una pagina di zr-home: comincia, nome senza distinzione fra maiuscole, con l'indirizzo della voce `home` del
 * registro (https, solo il nome) e una barra. È la regola di `Ingresso::ammesso` di zr-auth (dalla v0.12.171) dalla parte del
 * browser, per un modulo che a un 401 JSON segue il campo `ingresso` (voce #4554, dalla `v5.33.0`): un indirizzo di un altro
 * sito non si segue. Il confronto è sul testo e non sulle parti di un URL, come in zr-auth: dove due lettori di un indirizzo non
 * sono d'accordo (un utente prima della @, una barra rovesciata) qui non passa. Un valore che non è un testo dà false.
 * La cornice non la usa: al 401 ricarica la pagina, e decide la guardia del modulo. L'indirizzo si legge dentro la funzione,
 * perché un'app che non la usa non la porti nel JS d'ingresso.
 */
export function ingressoAmmesso(url: unknown): boolean {
    const home = registro.find((voce) => voce.id === 'home')?.indirizzo.replace(/\/+$/, '') ?? '';

    return typeof url === 'string' && /^https:\/\/[a-z0-9.-]+$/i.test(home) && url.toLowerCase().startsWith(`${home.toLowerCase()}/`);
}
