// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È PlusState di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { Button } from './Button';
import { useCompLabels } from './interni/useCompLabels';
import { PLUS_LABELS } from './PLUS_LABELS';
import { PlusMark } from './PlusMark';

  var PLUS_TEXTS = { it: PLUS_LABELS,
    en: { plus: 'Plus', region: '{title}: needs the Plus plan', upgrade: 'Upgrade to Plus', ask: 'Ask the owner' },
    es: { plus: 'Plus', region: '{title}: requiere el plan Plus', upgrade: 'Pasar a Plus', ask: 'Pídeselo al propietario' } };
  function PlusState(p) {
    var L = useCompLabels(PLUS_TEXTS, p.labels), lvl = p.headingLevel >= 2 && p.headingLevel <= 4 ? p.headingLevel : 3;
    return h('section', { className: cx('zr-plus-state', p.className), role: 'region', 'aria-label': L.region.replace('{title}', p.title) },
      h('span', { className: 'zr-plus-state-icon' }, h(Icon, { name: 'lock', size: 20 })),
      h('div', { className: 'zr-plus-state-text' }, h('h' + lvl, null, p.title, ' ', h(PlusMark, { labels: p.labels })), p.children ? h('p', null, p.children) : null),
      p.onAction ? h(Button, { variant: p.canUpgrade ? 'primary' : 'secondary', onClick: p.onAction }, p.canUpgrade ? L.upgrade : L.ask) : null);
  }

export { PlusState };
