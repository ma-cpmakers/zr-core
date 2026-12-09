// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È PlusMark di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { useCompLabels } from './interni/useCompLabels';
import { PLUS_MARK_TEXTS } from './interni/PLUS_MARK';

  function PlusMark(p) {
    var L = useCompLabels(PLUS_MARK_TEXTS, p.labels);
    return h('span', { className: cx('zr-plus', p.className), title: L.plus }, h(Icon, { name: 'gem', size: p.size || 16 }), h('span', { className: 'zr-visually-hidden' }, L.plus));
  }

export { PlusMark };
