// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È SectionNav di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { cx } from './interni/cx';
import { useId } from './interni/uid';
import '../../css/zeiras/SectionNav.css';

  /* ---------- SectionNav: l'indice delle sezioni (Impostazioni), link e non schede (richiesta 432) ---------- */
  function SectionNav(p) {
    var gid = useId('secnav');
    var groups = (p.groups && p.groups.length ? p.groups : p.items && p.items.length ? [{ items: p.items }] : []).filter(function (g) { return g && g.items && g.items.length; });
    /* la voce aperta è una sola: la prima che corrisponde, anche se l'app ripete lo stesso id in due gruppi */
    var cur = null;
    if (p.current != null) groups.some(function (g) { return g.items.some(function (it) { if (String(it.id) === String(p.current)) { cur = it; return true; } return false; }); });
    if (!groups.length) return null;
    function semplice(e) { return !e.button && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey; }
    function spa(e) { var a = e.currentTarget; return !!(p.navigate && !e.defaultPrevented && semplice(e) && a.protocol === location.protocol && a.host === location.host); }
    function go(it, on, e) {
      if (on && !p.subpage && semplice(e)) { e.preventDefault(); return; } /* la pagina già aperta non si rivisita col clic semplice: si perderebbe un modulo non salvato; Ctrl, Maiusc e gli altri restano al browser */
      if (p.onNavigate) p.onNavigate(it, e);
      if (spa(e)) { e.preventDefault(); p.navigate(e.currentTarget.href); } /* l'indirizzo assoluto, come l'AppShell */
    }
    return h('nav', { className: cx('zr-secnav', p.className), 'aria-label': p.label },
      groups.map(function (g, gi) {
        var lid = g.label ? gid + '-' + gi : undefined;
        return h('div', { key: g.id || gi, className: 'zr-secnav-group' },
          g.label ? h('p', { id: lid, className: 'zr-secnav-label' }, g.label) : null,
          h('ul', { className: 'zr-secnav-list', 'aria-labelledby': lid },
            g.items.map(function (it) {
              var on = it === cur;
              return h('li', { key: it.id },
                h('a', { href: it.href, className: cx('zr-secnav-item', on && 'is-current'), 'aria-current': on ? (p.subpage ? 'true' : 'page') : undefined, onClick: function (e) { go(it, on, e); } }, it.label));
            })),
          g.note ? h('div', { className: 'zr-secnav-note' }, g.note) : null); /* un div: la nota può portare un paragrafo o un link */
      }));
  }

export { SectionNav };
