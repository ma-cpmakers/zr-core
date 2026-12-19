// La sezione «Assistenti» della barra di un modulo, in un pezzo a richiesta (dalla `v5.57.0`, voce #4797, Decisioni di zr-pm-70
// del 06/12): l'assistente del modulo — quale lo dice il registro di zr-core, `resources/registro/assistenti-dei-moduli.json`, letto dall'ingresso; gli indirizzi
// stanno in `resources/registro/assistenti.json`, letto solo da qui — col suo
// stato nel workspace, letto dalla rotta della cornice `GET /cornice/assistenti` (assistenti.attivazioni.elenca del backoffice,
// che a ogni richiesta legge il backoffice; qui la risposta resta finché la pagina vive, per workspace: una richiesta sola, voce #5050). Attivo: l'avatar, il nome e il mestiere, col clic sulla
// sua scheda in Azienda › Agenti di zr-home quando il registro ne ha l'indirizzo (`scheda`), senza clic finché è vuoto. Spento:
// nome e mestiere con «Attiva», un link con l'aspetto del pulsante verso Azienda › Agenti (`attiva`), che la barra non attiva da sé; finché
// l'indirizzo è vuoto niente sezione. Sospeso dallo staff: niente sezione. Senza risposta, o con un errore, niente sezione: la pagina non cambia. La riga è fatta coi
// pezzi dell'AssistantNav del design system ma senza il pulsante della conversazione, che qui non c'è: provvisoria, finché il
// design system non ha una riga senza conversazione e quella di un assistente da attivare. Nessun ingresso riesporta niente da qui.

import '../css/zeiras/AssistantNav.css';
import { createElement as h, useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import registro from '../registro/assistenti.json';
import { chiama, type Persona } from './chiamate';
import { linguaDeiTesti } from './lingue';
import type { AssistantId } from '../zeiras/index';
import type { Chiedi } from './cornice';
import { ASSISTANTS, AssistantAsk, AssistantAvatar } from './zeiras/componenti';

/** I testi della sezione: un file per lingua in `resources/lingue/assistenti/`; una lingua che lì non c'è è in inglese. */
type Testi = Record<'group' | 'activate' | 'activateName', string> & Partial<Record<AssistantId, string>> & { ask?: Partial<Record<AssistantId, string>> };
const lingue = import.meta.glob<Testi>('../lingue/assistenti/*.json', { eager: true, import: 'default' });
const testi = (lingua: string) => lingue[`../lingue/assistenti/${linguaDeiTesti(lingua)}.json`] ?? lingue['../lingue/assistenti/en.json']!;

/** Lo stato chiesto, per giro e workspace: una promessa sola, anche per due cornici che chiedono insieme, che resta finché la pagina
 * vive (dalla voce #5050, Decisione di zr-pm-70 del 10/12): le pagine dopo non richiedono. Un errore non resta: la pagina dopo
 * richiede. Il giro cambia con `assistentiCambiati()` della cornice, e allora si richiede. Niente nel browser oltre la pagina. */
const chiesti = new Map<string, Promise<Record<string, string>>>();

function stati(workspace: string, persona: Persona, giro: number) {
    const chiave = `${giro} ${workspace}`;
    const nuovo =
        chiesti.get(chiave) ??
        chiama('/cornice/assistenti', persona).then((corpo) => {
            const { data: elenco, workspace: di } = (corpo ?? {}) as { data?: unknown; workspace?: unknown };
            // La risposta dice di quale workspace è (R1): se nel frattempo la sessione è passata a un altro, qui non vale.
            if (!Array.isArray(elenco) || di !== workspace) throw new Error('assistenti');

            return Object.fromEntries(elenco.map((riga: { agente?: unknown; stato?: unknown }) => [String(riga.agente), String(riga.stato)]));
        });
    chiesti.set(chiave, nuovo);
    nuovo.catch(() => chiesti.delete(chiave));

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
 * nel registro, `workspace` lo slug del workspace dei dati, la persona quella della pagina, `giro` quello della cornice.
 */
export async function sezioneDellAssistente(agente: AssistantId, workspace: string, lingua: string, persona: Persona, naviga: (indirizzo: string) => void, giro: number): Promise<ReactNode> {
    const stato = (await stati(workspace, persona, giro).catch(() => undefined))?.[agente];
    const t = testi(lingua);
    const nome = ASSISTANTS[agente].name;
    const attivo = stato === 'attivo';
    // «Attiva» solo per l'assistente spento: uno sospeso dallo staff non si attiva dal workspace (R3).
    const indirizzo = attivo ? registro.scheda : stato === 'spento' ? registro.attiva : '';
    if (!attivo && !indirizzo) return null;
    const id = `zr-asst-${agente}`;
    const etichetta = [h('span', { key: 'n', className: 'zr-asst-name' }, nome), h('small', { key: 'r' }, t[agente])];
    // Voce 5198 (lotto 0610, richiesta 498): nome e mestiere si accorciano con «…», il testo intero sta nel suggerimento.
    const title = `${nome} · ${t[agente]}`;

    return h(
        'div',
        { className: 'zr-nav-group is-assistants', role: 'group', 'aria-labelledby': id },
        h('div', { className: 'zr-nav-title', id }, t.group),
        // `data-asst` solo con un link (R6): il suo clic chiude il cassetto, quello di una riga che non porta da nessuna parte no.
        h(
            'div',
            { className: 'zr-asst', 'data-asst': indirizzo ? agente : undefined },
            h('span', { className: 'zr-asst-open' }, h(AssistantAvatar, { assistant: agente, size: 28, decorative: true, muted: !attivo }), attivo && h('i', { className: 'zr-asst-dot', 'aria-hidden': 'true' })),
            attivo && indirizzo ? h('a', { className: 'zr-asst-label', href: indirizzo, title, onClick: conNaviga(naviga) }, etichetta) : h('span', { className: 'zr-asst-label', title }, etichetta),
            // Il non attivo tiene nome e mestiere, e «Attiva» accanto (R4).
            !attivo && h('a', { className: 'zr-btn zr-btn-secondary zr-btn-sm', href: indirizzo, 'aria-label': t.activateName.replace('{name}', nome), onClick: conNaviga(naviga) }, t.activate),
        ),
    );
}

/**
 * Il campo «Chiedi al <mestiere>» nella barra in alto (dalla `v5.143.0`, voce #5205, richiesta 547): l'`AssistantAsk` del design
 * system per l'assistente del modulo, solo quando è attivo nel workspace (lo stato è quello della sezione, chiesto una volta). Le
 * risposte le dà la pagina: `chiedi` passa com'è, coi nomi del design system.
 */
export function CampoDellAssistente({ agente, workspace, lingua, persona, giro, chiedi }: { agente: AssistantId; workspace: string; lingua: string; persona: Persona; giro: number; chiedi: Chiedi }) {
    const [attivo, setAttivo] = useState<boolean>();
    useEffect(() => {
        let vale = true;
        stati(workspace, persona, giro).then(
            (stato) => vale && setAttivo(stato[agente] === 'attivo'),
            () => vale && setAttivo(false),
        );

        return () => void (vale = false);
    }, [agente, workspace, giro]);
    const t = testi(lingua);

    return attivo
        ? h(AssistantAsk, {
              assistant: agente,
              role: t[agente],
              label: t.ask?.[agente],
              context: chiedi.contesto,
              suggestions: chiedi.suggerimenti,
              onAsk: chiedi.onAsk,
              result: chiedi.risposta,
              onUndo: chiedi.onAnnulla,
              onChoice: chiedi.onScelta,
              onClear: chiedi.onChiudi,
          } as Parameters<typeof AssistantAsk>[0])
        : null;
}
