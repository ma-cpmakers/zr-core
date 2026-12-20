// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È RecordHeader di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { Icon } from './Icon';
import { Label } from './Label';
import { Avatar } from './interni/Avatar';
import { useEffect } from './interni/useEffect';
import { useCompLabels } from './interni/useCompLabels';
import { ToastRegion } from './ToastRegion';
import { Toast } from './Toast';
import { StatusLabel } from './StatusLabel';
import { RECORD_HEADER_TEXTS } from './interni/RECORD_HEADER_TEXTS';
import { copyText } from './interni/copyText';
import { breakMoney } from './interni/breakMoney';
import { Menu } from './Menu';

  function RecordHeader(p) {
    var L = useCompLabels(RECORD_HEADER_TEXTS, p.labels), btn = useRef(null), mo = useState(false), open = mo[0], ts = useState(null), toast = ts[0], timer = useRef(0);
    useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
    var ty = typeof p.type === 'string' ? { label: p.type } : p.type;
    var acts = (p.copyLink ? [{ icon: 'link', label: L.copyLink, onClick: function () {
      var url = typeof p.copyLink === 'string' ? p.copyLink : window.location.href;
      copyText(url).then(function () { return 'success'; }, function () { return 'danger'; }).then(function (tone) {
        clearTimeout(timer.current); ts[1]({ tone: tone, n: Date.now() }); timer.current = setTimeout(function () { ts[1](null); }, 4000);
        if (tone === 'success' && p.onCopyLink) p.onCopyLink(url);
      });
    } }] : []).concat(p.menuActions || []);
    return h('header', { className: 'zr-record' },
      h(Avatar, { name: p.name, size: 'lg' }),
      h('div', { className: 'zr-record-main' },
        h('div', { className: 'zr-record-title' }, h('h1', null, p.name),
          ty && ty.label ? h(Label, { tone: ty.tone || 'neutral', className: 'zr-record-type' }, ty.icon ? h(Icon, { name: ty.icon, size: 14 }) : null, ty.label) : null, /* il tipo prima dello stato (richiesta 402) */
          ty && ty.label && p.status ? h('span', { className: 'zr-record-gap' }, ' ') : null, /* uno spazio di testo, non un margine: a capo lo stato non rientra */
          p.status ? h(StatusLabel, { status: p.status, tone: p.statusTone }) : null), /* statusTone come tone nelle liste (richiesta 174) */
        p.subtitle ? h('p', null, breakMoney(p.subtitle)) : null,
        p.meta ? h('ul', { className: 'zr-record-meta' }, p.meta.map(function (m) { return h('li', { key: m.text }, h(Icon, { name: m.icon, size: 14 }), m.href ? h('a', { className: 'zr-link', href: m.href }, m.text) : breakMoney(m.text)); })) : null),
      p.actions || acts.length ? h('div', { className: 'zr-page-actions' }, p.actions,
        acts.length ? h('button', { ref: btn, type: 'button', className: 'zr-btn zr-btn-ghost zr-btn-sm zr-btn-icon', 'aria-label': L.more, 'aria-haspopup': 'menu', 'aria-expanded': open, onClick: function () { mo[1](!open); } }, h(Icon, { name: 'more', size: 16 })) : null) : null,
      open ? h(Menu, { anchor: btn.current, align: 'end', label: L.more, items: acts, onClose: function () { mo[1](false); } }) : null,
      p.copyLink ? h(ToastRegion, { className: 'zr-record-toast' }, toast ? h(Toast, { key: toast.n, tone: toast.tone, onClose: function () { clearTimeout(timer.current); ts[1](null); } }, toast.tone === 'success' ? L.copied : L.copyFailed) : null) : null); /* la regione c'è prima della conferma: il lettore di schermo la dice */
  }

export { RecordHeader };
