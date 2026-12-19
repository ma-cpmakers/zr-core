// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È SectionCard di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { Button } from './Button';
import { useLabels } from './useLabels';
import '../../css/zeiras/SectionCard.css';

  /* Riquadro di sezione: titolo, azioni a destra, contenuto qualsiasi (dati di una scheda, un elenco, un modulo d'ingresso) */
  var sectionCardUid = 0;
  function SectionCard(p) {
    var idRef = useRef(null); if (!idRef.current) { sectionCardUid += 1; idRef.current = 'zr-section-card-' + sectionCardUid; }
    /* headingId è l'id del titolo (richiesta 568); con numbers il nome della sezione resta il solo titolo, senza «Apri» */
    var C = useLabels(), num = p.variant === 'numbers', tid = !num && p.headingId || idRef.current + '-t', data = {};
    Object.keys(p).forEach(function (k) { if (k.indexOf('data-') === 0) data[k] = p[k]; });
    var tag = p.headingLevel === 3 ? 'h3' : 'h2', title = p.title;
    if (num && p.title) {
      /* la testata della carta coi numeri (richiesta 535): icona, titolo che apre (nome letto «Apri <titolo>») e freccia; il nome della sezione resta il titolo */
      var nome = [p.icon ? h(Icon, { key: 'i', name: p.icon, size: 18, className: 'zr-section-card-icon' }) : null, h('span', { key: 't', id: tid }, p.title)];
      var open = p.href != null || p.onOpen;
      title = open ? h(p.href != null ? 'a' : 'button', { className: 'zr-section-card-open', href: p.href, type: p.href != null ? undefined : 'button', onClick: p.onOpen,
        'aria-label': typeof p.title === 'string' || typeof p.title === 'number' ? C.open + ' ' + p.title : undefined },
        nome, h(Icon, { name: 'arrow', size: 14, className: 'zr-section-card-arrow' })) : h('span', { className: 'zr-section-card-name' }, nome);
    }
    var head = p.title || p.actions ? h('header', { className: 'zr-section-card-head' },
      p.title ? h('div', { className: 'zr-section-card-heading' }, h(tag, { id: num ? p.headingId || undefined : tid, className: 'zr-section-card-title' }, title), p.subtitle ? h('p', { className: 'zr-section-card-sub' }, p.subtitle) : null) : h('span'),
      p.actions ? h('div', { className: 'zr-section-card-actions' }, p.actions) : null) : null;
    var att = num && p.attention && p.attention.text ? p.attention : null;
    /* la riga d'attenzione nel piede (richiesta 535): con attention o reserveAttention il piede c'è sempre, alto uguale */
    var attn = num && (att || p.reserveAttention) ? h('p', { className: cx('zr-section-card-attn', att && 'is-' + (att.tone === 'coral' ? 'coral' : 'citrus')) },
      att ? [h(Icon, { key: 'i', name: 'alert', size: 16, className: 'zr-section-card-attn-icon' }), h('span', { key: 't' }, att.text)] : null) : null;
    return h('section', Object.assign(data, { id: p.id, className: cx('zr-section-card', p.variant === 'standalone' && 'is-standalone', num && 'is-numbers', p.variant === 'overview' && 'is-overview', p.className), 'aria-labelledby': p.title ? tid : undefined, 'aria-label': p.title ? undefined : p['aria-label'] }),
      head,
      h('div', { className: 'zr-section-card-body' }, p.children,
        p.more ? h('div', { className: 'zr-section-card-more' }, p.more.href
          ? h('a', { className: 'zr-btn zr-btn-ghost zr-btn-sm', href: p.more.href, onClick: p.more.onClick }, h('span', null, p.more.label))
          : h(Button, { variant: 'ghost', size: 'sm', onClick: p.more.onClick }, p.more.label)) : null),
      attn,
      p.footer ? h('footer', { className: 'zr-section-card-foot' }, p.footer) : null);
  }

export { SectionCard };
