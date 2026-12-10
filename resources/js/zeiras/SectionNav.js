// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È SectionNav di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { useId } from './AppShell';
import '../../css/zeiras/SectionNav.css';

  /* ---------- SectionNav: l'indice delle sezioni (Impostazioni), link e non schede (richiesta 432) ---------- */
  function SectionNav(p) {
    var gid = useId('secnav'), ref = useRef(null);
    var groups = (p.groups && p.groups.length ? p.groups : p.items && p.items.length ? [{ items: p.items }] : []).filter(function (g) { return g && g.items && g.items.length; });
    /* la voce aperta è una sola: la prima che corrisponde, anche se l'app ripete lo stesso id in due gruppi */
    var cur = null;
    if (p.current != null) groups.some(function (g) { return g.items.some(function (it) { if (String(it.id) === String(p.current)) { cur = it; return true; } return false; }); });
    var firma = groups.map(function (g) { return g.items.map(function (it) { return it.id + '\u0001' + it.label; }).join('\u0002'); }).join('\u0003');
    /* sotto i 720 px ogni gruppo è una riga che scorre di lato: la voce aperta si porta in vista scorrendo solo la riga, mai la pagina */
    function scala(l) { var lb = l.getBoundingClientRect(); return { lb: lb, k: lb.width ? l.offsetWidth / lb.width : 1 }; } /* con lo zoom CSS getBoundingClientRect e scrollLeft non hanno la stessa scala */
    React.useLayoutEffect(function () {
      function allinea() {
        if (!ref.current) return;
        Array.prototype.forEach.call(ref.current.querySelectorAll('.zr-secnav-list'), function (l) {
          var a = l.querySelector('[aria-current]');
          if (a && l.scrollWidth > l.clientWidth) { var s = scala(l), x = (a.getBoundingClientRect().left - s.lb.left) * s.k + l.scrollLeft; l.scrollLeft = Math.max(0, x - Math.max(0, (l.clientWidth - a.offsetWidth) / 2)); /* più larga della riga: se ne vede l'inizio */ }
        });
      }
      allinea(); /* e di nuovo quando arrivano i font (le voci cambiano larghezza) e quando cambia la larghezza dell'indice (un telefono ruotato passa sotto i 720 px) */
      var vivo = true, w = ref.current ? ref.current.offsetWidth : 0, ro = null;
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (vivo) allinea(); });
      if (ref.current && typeof ResizeObserver === 'function') { ro = new ResizeObserver(function () { var n = ref.current ? ref.current.offsetWidth : 0; if (n !== w) { w = n; allinea(); } }); ro.observe(ref.current); }
      return function () { vivo = false; if (ro) ro.disconnect(); };
    }, [p.current, p.subpage, firma]);
    if (!groups.length) return null;
    /* col Tab la voce col fuoco esce dalla sfumatura del bordo destro: la riga scorre quanto basta */
    function inVista(e) {
      var a = e.target, l = a && a.closest ? a.closest('.zr-secnav-list') : null;
      if (!l || l.scrollWidth <= l.clientWidth) return;
      var s = scala(l), ab = a.getBoundingClientRect(), f = (parseFloat(getComputedStyle(l).paddingRight) || 0) / s.k, d = parseFloat(getComputedStyle(l).scrollPaddingLeft) / s.k || 0;
      if (ab.left < s.lb.left + d || ab.width > s.lb.width - f - d) l.scrollLeft -= (s.lb.left + d - ab.left) * s.k; /* più larga della parte che si vede (testo al 200 %): se ne vede l'inizio */
      else if (ab.right > s.lb.right - f) l.scrollLeft += (ab.right - (s.lb.right - f)) * s.k;
    }
    function semplice(e) { return !e.button && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey; }
    function spa(e) { var a = e.currentTarget; return !!(p.navigate && !e.defaultPrevented && semplice(e) && a.protocol === location.protocol && a.host === location.host); }
    function go(it, on, e) {
      if (on && !p.subpage && semplice(e)) { e.preventDefault(); return; } /* la pagina già aperta non si rivisita col clic semplice: si perderebbe un modulo non salvato; Ctrl, Maiusc e gli altri restano al browser */
      if (p.onNavigate) p.onNavigate(it, e);
      if (spa(e)) { e.preventDefault(); p.navigate(e.currentTarget.href); } /* l'indirizzo assoluto, come l'AppShell */
    }
    return h('nav', { ref: ref, className: cx('zr-secnav', p.className), 'aria-label': p.label, onFocus: inVista },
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
