// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È Tooltip di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { useId } from './AppShell';
import { attachTooltip } from './attachTooltip';

  /* <Tooltip> attorno a un solo pulsante o link: il figlio resta com'è, dentro uno span con display: contents. Il nome lo dà aria-label, non il suggerimento */
  function Tooltip(p) {
    var wrap = useRef(null), api = useRef(null), id = useId('tip'), desc = !!p.describe;
    var child = React.Children.only(p.children);
    if (desc) child = React.cloneElement(child, { 'aria-describedby': cx(child.props['aria-describedby'], id) }); /* aggiunta a quelle che ci sono; mai sul pulsante del menu (prenderebbe il posto di «Apri il menu») */
    var o = { text: p.text, placement: p.placement, group: p.group, whenTruncated: p.whenTruncated };
    React.useLayoutEffect(function () {
      var w = wrap.current, el = w && w.firstElementChild, a = api.current;
      while (el && el.classList.contains('zr-tooltip')) el = el.nextElementSibling; /* React mette il figlio nuovo dopo il suggerimento aperto */
      if (a && a.el !== el) { a.detach(); a = api.current = null; }
      if (!el) return;
      if (a) { a.update(o); return; }
      api.current = attachTooltip(el, o);
      try { if (process.env.NODE_ENV !== 'production') {
        if (!desc && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !(el.textContent || '').trim()) console.warn('Tooltip: il pulsante a sola icona vuole aria-label, il suggerimento non gli dà il nome (richiesta 663)');
        if (el.hasAttribute('title')) console.warn('Tooltip: togli il title dal pulsante, se no i suggerimenti sono due (richiesta 663)');
      } } catch (e) {}
    });
    React.useLayoutEffect(function () { return function () { if (api.current) { api.current.detach(); api.current = null; } }; }, []);
    return h('span', { ref: wrap, className: 'zr-tooltip-wrap' }, child, desc ? h('span', { id: id, className: 'zr-visually-hidden' }, p.text) : null);
  }

export { Tooltip };
