// La sezione «Assistenti» della barra di un modulo, in un pezzo a richiesta (dalla `v5.57.0`, voce #4797, Decisioni di zr-pm-70
// del 06/12): l'assistente del modulo — quale lo dice il registro di zr-core, `resources/registro/assistenti.json` — col suo
// stato nel workspace, letto dalla rotta della cornice `GET /cornice/assistenti` (assistenti.attivazioni.elenca del backoffice,
// 60 secondi nella sessione e 60 qui, per le pagine che non ricaricano). Attivo: l'avatar, il nome e il mestiere, col clic sulla
// sua scheda in Azienda › Agenti di zr-home quando il registro ne ha l'indirizzo (`scheda`), senza clic finché è vuoto. Non
// attivo: «Attiva», un link con l'aspetto del pulsante verso Azienda › Agenti (`attiva`), che la barra non attiva da sé; finché
// l'indirizzo è vuoto niente sezione. Senza risposta, o con un errore, niente sezione: la pagina non cambia. La riga è fatta coi
// pezzi dell'AssistantNav del design system ma senza il pulsante della conversazione, che qui non c'è: provvisoria, finché il
// design system non ha una riga senza conversazione e quella di un assistente da attivare. Nessun ingresso riesporta niente da qui.

import '../css/zeiras/AssistantNav.css';
import { createElement as h, type MouseEvent, type ReactNode } from 'react';
import registro from '../registro/assistenti.json';
import { chiama, type Persona } from './chiamate';
import { linguaDeiTesti } from './lingue';
import type { AssistantId } from '../zeiras/index';
import { ASSISTANTS, AssistantAvatar } from './zeiras/componenti';

/** I testi della sezione: un file per lingua in `resources/lingue/assistenti/`; una lingua che lì non c'è è in inglese. */
type Testi = Record<'group' | 'activate' | 'activateName', string> & Partial<Record<AssistantId, string>>;
const lingue = import.meta.glob<Testi>('../lingue/assistenti/*.json', { eager: true, import: 'default' });
const testi = (lingua: string) => lingue[`../lingue/assistenti/${linguaDeiTesti(lingua)}.json`] ?? lingue['../lingue/assistenti/en.json']!;

/** Lo stato chiesto, per workspace: una promessa sola per 60 secondi, anche per due cornici che chiedono insieme. */
const chiesti = new Map<string, { il: number; stati: Promise<Record<string, string>> }>();

function stati(workspace: string, persona: Persona, adesso = Date.now()) {
    const tenuto = chiesti.get(workspace);
    if (tenuto && adesso - tenuto.il < 60_000) return tenuto.stati;
    const nuovo = chiama('/cornice/assistenti', persona).then((corpo) => {
        const elenco = (corpo as { data?: unknown } | null)?.data;
        if (!Array.isArray(elenco)) throw new Error('assistenti');

        return Object.fromEntries(elenco.map((riga: { agente?: unknown; stato?: unknown }) => [String(riga.agente), String(riga.stato)]));
    });
    chiesti.set(workspace, { il: adesso, stati: nuovo });
    nuovo.catch(() => chiesti.delete(workspace));

    return nuovo;
}

/** Il clic semplice su un indirizzo di questa origine passa da `naviga`, come nella barra; gli altri restano del browser. */
const conNaviga = (naviga: (indirizzo: string) => void) => (evento: MouseEvent<HTMLAnchorElement>) => {
    const link = evento.currentTarget;
    if (!evento.button && !evento.ctrlKey && !evento.metaKey && !evento.shiftKey && !evento.altKey && link.host === location.host) {
        evento.preventDefault();
        naviga(link.href);
    }
};

/**
 * La sezione per l'`assistantNav` dell'`AppShell`, o null quando non c'è niente da mostrare. `agente` è l'assistente del modulo
 * nel registro, `workspace` lo slug del workspace dei dati, la persona quella della pagina.
 */
export async function sezioneDellAssistente(agente: AssistantId, workspace: string, lingua: string, persona: Persona, naviga: (indirizzo: string) => void): Promise<ReactNode> {
    const stato = (await stati(workspace, persona).catch(() => undefined))?.[agente];
    const t = testi(lingua);
    const nome = ASSISTANTS[agente].name;
    const attivo = stato === 'attivo';
    const indirizzo = attivo ? registro.scheda : registro.attiva;
    if (!stato || (!attivo && !indirizzo)) return null;
    const id = `zr-asst-${agente}`;
    const etichetta = [h('span', { key: 'n', className: 'zr-asst-name' }, nome), h('small', { key: 'r' }, t[agente])];

    return h(
        'div',
        { className: 'zr-nav-group is-assistants', role: 'group', 'aria-labelledby': id },
        h('div', { className: 'zr-nav-title', id }, t.group),
        h(
            'div',
            { className: 'zr-asst', 'data-asst': agente, style: { cursor: 'default' } },
            h('span', { className: 'zr-asst-open' }, h(AssistantAvatar, { assistant: agente, size: 28, decorative: true, muted: !attivo }), attivo && h('i', { className: 'zr-asst-dot', 'aria-hidden': 'true' })),
            attivo
                ? indirizzo
                    ? h('a', { className: 'zr-asst-label', href: indirizzo, onClick: conNaviga(naviga) }, etichetta)
                    : h('span', { className: 'zr-asst-label' }, etichetta)
                : h('span', { className: 'zr-asst-label' }, etichetta[0], h('a', { className: 'zr-btn zr-btn-secondary zr-btn-sm', href: indirizzo, 'aria-label': t.activateName.replace('{name}', nome), onClick: conNaviga(naviga) }, t.activate)),
        ),
    );
}
