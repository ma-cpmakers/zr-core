// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È DateField di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { DATE_FIELD_TEXTS, DateFieldOne, DateFieldRange } from './interni/DATE_FIELD_TEXTS';
import { useCompLabels } from './interni/useCompLabels';

  function DateField(p) {
    var L = useCompLabels(DATE_FIELD_TEXTS, p.labels);
    return p.mode === 'range' ? h(DateFieldRange, Object.assign({}, p, { L: L })) : h(DateFieldOne, Object.assign({}, p, { L: L, mode: p.mode === 'datetime' ? 'datetime' : 'date' }));
  }

export { DateField };
