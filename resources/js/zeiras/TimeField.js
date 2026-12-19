// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È TimeField di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useCompLabels } from './interni/useCompLabels';
import { TIME_FIELD_TEXTS, TimeFieldOne, TimeFieldRange } from './interni/TIME_FIELD_TEXTS';

  function TimeField(p) {
    var L = useCompLabels(TIME_FIELD_TEXTS, p.labels);
    return p.mode === 'range' ? h(TimeFieldRange, Object.assign({}, p, { L: L })) : h(TimeFieldOne, Object.assign({}, p, { L: L }));
  }

export { TimeField };
