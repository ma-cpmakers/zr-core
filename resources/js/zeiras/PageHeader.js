// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È PageHeader di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { cx } from './interni/cx';
import { countParts } from './interni/SIDE_DLG';
import { Icon } from './Icon';
import { Label } from './Label';
import { Breadcrumb } from './Breadcrumb';
import { fmtNum } from './interni/fmtNum';
import { PAGE_HEAD_TEXTS, fmtIntero } from './interni/fmtIntero';
import { Tabs } from './Tabs';
import { useLabels } from './useLabels';
import { useCompLabels } from './interni/useCompLabels';
import { StatusLabel } from './StatusLabel';

  function PageHeader(p) {
    var L = useCompLabels(PAGE_HEAD_TEXTS, p.labels, 'PageHeader'), ty = typeof p.type === 'string' ? { label: p.type } : p.type, tl = ty && ty.label;
    var lg = useLabels().lang, cn = p.count == null ? null : p.countFull ? fmtIntero(p.count, lg) : p.count > 99 ? '99+' : fmtNum(p.count); /* countFull: il numero intero nella testata, con le migliaia separate nella lingua dell'app; senza, oltre 99 «99+» (richiesta 682) */
    var t1 = h('h1', null, p.title, cn != null ? countParts(cn, 'zr-count zr-page-count', p.countLabel || (p.countFull ? cn : fmtNum(p.count))) : null);
    return h('div', { className: cx('zr-page-head', p.size === 'object' && 'is-object', p.tabs && 'has-tabs') },
      h('div', { className: 'zr-page-head-text' },
        p.crumbs && p.crumbs.length ? h(Breadcrumb, { items: p.crumbs, label: L.crumbs, className: 'zr-page-crumbs' }) : p.overline ? h('span', { className: 'zr-overline' }, p.overline) : null,
        tl || p.status ? h('div', { className: 'zr-page-title' }, t1, /* il tipo e lo stato accanto al titolo, come nel RecordHeader: gli stessi Label e StatusLabel, lo stesso spazio di testo fra loro (richiesta 450) */
          tl ? h(Label, { tone: ty.tone || 'neutral', className: 'zr-record-type' }, ty.icon ? h(Icon, { name: ty.icon, size: 14 }) : null, tl) : null,
          tl && p.status ? h('span', { className: 'zr-record-gap' }, ' ') : null,
          p.status ? h(StatusLabel, { status: p.status, tone: p.statusTone }) : null) : t1,
        p.subtitle ? h('p', null, p.subtitle) : null),
      p.actions ? h('div', { className: 'zr-page-actions' }, p.actions) : null,
      /* tabs: le schede della pagina sotto titolo e azioni, sottolineate, col filo sotto; la ricerca e i filtri vengono dopo (richiesta 698) */
      p.tabs ? h('div', { className: 'zr-page-tabs' }, h(Tabs, Object.assign({}, p.tabs, { variant: 'underline' }))) : null);
  }

export { PageHeader };
