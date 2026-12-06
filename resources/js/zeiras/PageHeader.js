// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È PageHeader di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { cx } from './interni/cx';
import { countParts } from './interni/countParts';
import { Breadcrumb } from './Breadcrumb';
import { fmtNum } from './interni/fmtNum';
import { useCompLabels } from './interni/useCompLabels';
import { PAGE_HEAD_TEXTS } from './interni/PAGE_HEAD_TEXTS';

  function PageHeader(p) {
    var L = useCompLabels(PAGE_HEAD_TEXTS, p.labels, 'PageHeader');
    return h('div', { className: cx('zr-page-head', p.size === 'object' && 'is-object') },
      h('div', { className: 'zr-page-head-text' },
        p.crumbs && p.crumbs.length ? h(Breadcrumb, { items: p.crumbs, label: L.crumbs, className: 'zr-page-crumbs' }) : p.overline ? h('span', { className: 'zr-overline' }, p.overline) : null,
        h('h1', null, p.title, p.count != null ? countParts(p.count > 99 ? '99+' : fmtNum(p.count), 'zr-count zr-page-count', p.countLabel || fmtNum(p.count)) : null),
        p.subtitle ? h('p', null, p.subtitle) : null),
      p.actions ? h('div', { className: 'zr-page-actions' }, p.actions) : null);
  }

export { PageHeader };
