/**
 * Il pezzo del campo «Chiedi al <mestiere>» (dalla `v5.143.0`, voce #5205, richiesta 547): la cornice lo chiede solo quando la
 * pagina dà `chiedi` e il modulo ha un assistente, e ne prende `CampoDellAssistente`. Lo stato dell'assistente è quello del pezzo
 * degli assistenti, chiesto una volta per workspace.
 */
import { createElement as h, useEffect, useState } from 'react';
import { stati, testi } from './assistenti';
import type { Persona } from './chiamate';
import type { Chiedi } from './cornice';
import { linguaDeiTesti } from './lingue';
import type { AssistantId } from '../zeiras/index';
import { AssistantAsk, LabelsProvider } from './zeiras/componenti';

/** Il nome del campo per assistente: un file per lingua in `resources/lingue/chiedi/`; una lingua che lì non c'è è in inglese. */
type Detti = Partial<Record<AssistantId, string>>;
const lingue = import.meta.glob<Detti>('../lingue/chiedi/*.json', { eager: true, import: 'default' });
type Props = Parameters<typeof AssistantAsk>[0];
const dettiDelCampo = (lingua: string) => lingue[`../lingue/chiedi/${linguaDeiTesti(lingua)}.json`] ?? lingue['../lingue/chiedi/en.json']!;

/**
 * Il campo «Chiedi al <mestiere>» nella barra in alto (dalla `v5.143.0`, voce #5205, richiesta 547): l'`AssistantAsk` del design
 * system per l'assistente del modulo, solo quando è attivo nel workspace (lo stato è quello della sezione, chiesto una volta). Le
 * risposte le dà la pagina: `chiedi` passa com'è, coi nomi del design system.
 */
export function CampoDellAssistente({ agente, workspace, lingua, persona, giro, chiedi }: { agente: AssistantId; workspace: string; lingua: string; persona: Persona; giro: number; chiedi: Chiedi }) {
    const [attivo, setAttivo] = useState<boolean>();
    useEffect(() => {
        let vale = true;
        // Un altro workspace, o un giro nuovo dopo `assistentiCambiati()`: niente campo finché lo stato nuovo non risponde (R6).
        setAttivo(undefined);
        stati(workspace, persona, giro).then(
            (stato) => vale && setAttivo(stato[agente] === 'attivo'),
            () => vale && setAttivo(false),
        );

        return () => void (vale = false);
    }, [agente, workspace, giro]);
    const t = testi(lingua);

    // Le proprietà con lo stesso nome del design system: `satisfies` ferma tsc se un lotto ne rinomina una (R5); i testi
    // dell'`AssistantAsk` («Annulla», «Chiudi»…) nella lingua della cornice, non in quella del documento (R2).
    const props = {
        assistant: agente,
        role: t[agente],
        label: dettiDelCampo(lingua)[agente],
        context: chiedi.contesto,
        suggestions: chiedi.suggerimenti,
        onAsk: chiedi.onAsk,
        result: chiedi.risposta,
        onUndo: chiedi.onAnnulla,
        onChoice: chiedi.onScelta,
        onClear: chiedi.onChiudi,
    } satisfies { [Nome in keyof Props]?: Props[Nome] | undefined };

    return attivo ? h(LabelsProvider, { lang: lingua }, h(AssistantAsk, props as Props)) : null;
}
