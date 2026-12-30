// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È attachTooltip di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { cx } from './interni/cx';
import { TIP, tipEsc, tipG, tipListen } from './interni/TIP';

  /* il suggerimento su un elemento qualsiasi: lo usa Tooltip, e chi non disegna il pulsante con React. Torna { update(props), detach() } */
  function attachTooltip(el, o) {
    var s = {}, cutEl = null, inside = false, hover = false, focus = false, touch = false, off = false, gesture = false, byOther = false;
    var tE = 0, tU = 0, tP = 0, p0 = null, pop = null, raf = 0, areas = [], trail = null, desc = null, own = el.getAttribute('aria-describedby');
    function set(q) { q = q || {}; el.classList.add('zr-has-tooltip'); /* React riscrive class quando cambia className: la si rimette a ogni disegno */ s = { text: q.text == null ? '' : String(q.text), side: q.placement === 'side', group: q.group, cut: q.whenTruncated }; cutEl = null; if (pop) pop.textContent = s.text; if (desc) desc.textContent = s.text; }
    set(o);
    function grp() { var g = s.group; if (g && !g.nodeType && typeof g === 'object' && 'current' in g) g = g.current; if (typeof g === 'string') g = el.closest(g); return g && g.getBoundingClientRect ? g : el; }
    /* il testo tagliato: l'elemento dato, o il primo coi puntini (text-overflow: ellipsis), il pulsante stesso o un figlio */
    function cut() {
      if (!s.cut) return null; if (s.cut.nodeType === 1) return s.cut;
      if (!cutEl || !el.contains(cutEl)) { cutEl = el; if (getComputedStyle(el).textOverflow !== 'ellipsis') { var all = el.querySelectorAll('*'); for (var i = 0; i < all.length; i++) if (getComputedStyle(all[i]).textOverflow === 'ellipsis') { cutEl = all[i]; break; } } }
      return cutEl;
    }
    function serve() { var c = cut(); return el.isConnected && !el.disabled && el.getAttribute('aria-disabled') !== 'true' && el.getAttribute('aria-expanded') !== 'true' && (!c || over(c)); }
    function over(c) { /* scrollWidth è intero: 120,4 px in 120 non lo vede, la larghezza vera del testo sì */
      if (c.scrollWidth > c.clientWidth) return true;
      var r = document.createRange(), k = getComputedStyle(c); r.selectNodeContents(c);
      return r.getBoundingClientRect().width > c.getBoundingClientRect().width - parseFloat(k.paddingLeft) - parseFloat(k.paddingRight) - parseFloat(k.borderLeftWidth) - parseFloat(k.borderRightWidth) + 0.05;
    }
    if (o && o.describe) { /* la descrizione sta sempre nella pagina, anche a suggerimento chiuso, dopo quelle che c'erano (il Tooltip con describe la disegna da sé) */
      desc = document.createElement('span'); desc.className = 'zr-visually-hidden'; desc.id = 'zr-tip-' + (++tipG.n); desc.textContent = s.text; el.after(desc);
      el.setAttribute('aria-describedby', cx(own, desc.id));
    }

    function place() { /* a ogni fotogramma: finestra, testo, carattere, menu aperto, lista che scorre */
      if (!pop) return;
      if (!serve()) { io.drop(); return; }
      var b = el.getBoundingClientRect(), g = grp().getBoundingClientRect(), q = pop.getBoundingClientRect(), w = Math.ceil(q.width), a = Math.ceil(q.height);
      var W = document.documentElement.clientWidth, H = window.innerHeight, D = TIP.gap, B = TIP.edge;
      function keep(v, max) { return Math.max(B, Math.min(v, max - B)); }
      var gone = [{ top: 0, left: 0, right: W, bottom: H }].concat(areas.map(function (x) { return x.getBoundingClientRect(); })).some(function (x) { return b.bottom <= x.top || b.top >= x.bottom || b.right <= x.left || b.left >= x.right; });
      pop.style.visibility = gone ? 'hidden' : ''; /* il pulsante è uscito dalla finestra o dalla lista che scorre: torna con lui */
      var at = s.side && g.left - D - w >= B ? 'side' : b.top - D - a >= B ? 'top' : b.bottom + D + a <= H - B || H - b.bottom >= b.top ? 'bottom' : 'top';
      pop.setAttribute('data-place', at);
      pop.style.left = (at === 'side' ? g.left - D - w : keep(b.left + b.width / 2 - w / 2, W - w)) + 'px';
      pop.style.top = (at === 'side' ? keep(b.top + b.height / 2 - a / 2, H - a) : keep(at === 'top' ? b.top - D - a : b.bottom + D, H - a)) + 'px';
      raf = requestAnimationFrame(place);
    }
    function open() {
      if (pop) return;
      areas = []; for (var x = el.parentElement; x && x !== document.body; x = x.parentElement) if (getComputedStyle(x).overflowY !== 'visible') areas.push(x);
      if (tipG.pend && tipG.pend !== io) tipG.pend.hold(); tipG.pend = null; /* il mouse che aspettava altrove perde: vince l'ultimo gesto */
      if (tipG.open) tipG.open.drop(true); /* uno alla volta: vince l'ultimo gesto */
      pop = document.createElement('div'); pop.className = 'zr-tooltip'; pop.textContent = s.text; pop.setAttribute('aria-hidden', 'true'); pop.setAttribute('draggable', 'false'); /* dentro una scheda il dito sul suggerimento non la prende */
      pop.addEventListener('mousedown', function (e) { e.preventDefault(); }); /* il clic sul suggerimento non sposta il fuoco */
      pop.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { clearTimeout(tU); hover = true; } });
      pop.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') leave(); });
      pop.addEventListener('click', function (e) { e.stopPropagation(); if (touch) io.drop(); }); /* il tocco sul suggerimento chiude e basta; col mouse niente */
      if (pop.showPopover) { pop.setAttribute('popover', 'manual'); el.after(pop); pop.showPopover(); } /* accanto al pulsante: chi si chiude «col clic fuori» lo trova dentro (D1) */
      else { /* senza popover (D3): in fondo alla pagina o nel <dialog> aperto, col solo z-index; il clic non arriva a chi si chiude «col clic fuori» */
        (el.closest('dialog[open]') || document.body).appendChild(pop);
        ['mousedown', 'touchstart', 'pointerdown'].forEach(function (n) { pop.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); });
      }
      tipG.open = io; window.addEventListener('keydown', tipEsc, true); place();
    }
    function close() {
      if (!pop) return;
      cancelAnimationFrame(raf); pop.remove(); pop = null; tipG.closedAt = performance.now();
      if (tipG.open === io) { tipG.open = null; window.removeEventListener('keydown', tipEsc, true); }
    }
    function show() { cutEl = null; if ((hover || focus || touch) && !off && serve()) open(); else close(); if (!hover && !focus && !touch) off = false; }
    var io = { el: el, group: grp, pop: function () { return pop; }, seen: function () { return !!pop && pop.style.visibility !== 'hidden'; },
      hold: function () { clearTimeout(tE); },
      touched: function () { return touch; }, held: function () { return gesture; }, owns: function (t) { return el.contains(t) || !!(pop && pop.contains(t)); },
      untouch: function () { touch = false; show(); },
      /* tolto con Esc o col clic non torna finché non si va via; tolto da un altro suggerimento torna col mouse che rientra (D4) */
      drop: function (other) { if (!inside) hover = false; off = hover || focus; byOther = !!other; touch = false; clearTimeout(tE); close(); } };

    /* mouse; di lato, sulla strada verso il suggerimento del vicino, l'icona accanto conta solo se ci si ferma */
    function lane() { var a = tipG.open; return !!a && a !== io && !!a.pop() && a.group() === grp() && a.pop().getAttribute('data-place') === 'side'; }
    function wait() {
      clearTimeout(tE);
      var now = !lane() && ((tipG.open && tipG.open !== io && tipG.open.seen()) || performance.now() - tipG.closedAt < TIP.near);
      function go() { if (byOther) { off = false; byOther = false; } hover = true; show(); }
      if (now) go(); else { tipG.pend = io; tE = setTimeout(function () { if (tipG.pend === io) tipG.pend = null; go(); }, TIP.wait); }
    }
    function enter(e) { if (e.pointerType !== 'mouse') return; clearTimeout(tU); if (pop) { inside = hover = true; return; } if (e.type === 'pointerenter' ? e.clientX === tipG.mx && e.clientY === tipG.my : !tipG.moved) return; inside = true; wait(); }
    function leave() { clearTimeout(tU); tU = setTimeout(function () { hover = false; show(); }, TIP.out); }
    function pMove(e) {
      if (e.pointerType === 'mouse') { if (!inside) enter(e); else if (!pop && lane()) wait(); return; }
      if (gesture && !touch && Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) > TIP.slop) { clearTimeout(tP); gesture = false; }
    }
    function pLeave(e) {
      if (e.pointerType !== 'mouse') return;
      inside = false; clearTimeout(tE);
      if (!pop || pop.getAttribute('data-place') !== 'side') { leave(); return; }
      if (trail) window.removeEventListener('pointermove', trail, true);
      trail = function (m) { /* di lato: fra il pulsante e il suggerimento c'è l'icona accanto, passarci sopra non lo toglie */
        if (!pop || inside) { window.removeEventListener('pointermove', trail, true); trail = null; return; }
        var b = el.getBoundingClientRect(), q = pop.getBoundingClientRect();
        if (m.clientX >= q.left && m.clientX <= b.right && m.clientY >= Math.min(b.top, q.top) && m.clientY <= Math.max(b.bottom, q.bottom)) { clearTimeout(tU); return; }
        window.removeEventListener('pointermove', trail, true); trail = null; leave();
      };
      window.addEventListener('pointermove', trail, true); trail(e);
    }
    /* tastiera */
    function fIn() { if (!tipG.nav || !el.matches(':focus-visible')) return; focus = true; off = false; show(); }
    function fOut() { focus = false; show(); }
    /* dito e penna: prima dei 500 ms uno spostamento oltre 8 px o pointercancel annullano, dopo la comparsa no */
    function held() { clearTimeout(tP); if (touch || !serve()) return; touch = true; off = false; tipG.skip = io; show(); }
    function pDown(e) { if (e.pointerType === 'mouse' || el.matches('a[href]')) return; gesture = true; p0 = [e.clientX, e.clientY]; tP = setTimeout(held, TIP.press); }
    function pUp() { clearTimeout(tP); gesture = false; }
    function menu(e) { if (!gesture) return; e.preventDefault(); e.stopPropagation(); held(); } /* il telefono può riconoscere la pressione prima di noi; il tasto destro resta */
    function sel(e) { if (gesture) e.preventDefault(); }
    /* l'azione del pulsante toglie il suggerimento; il clic dopo il dito tenuto si scarta, una volta sola */
    function click(e) { if (tipG.skip === io && e.detail !== 0) { tipG.skip = null; e.preventDefault(); e.stopImmediatePropagation(); return; } if (inside) hover = true; io.drop(); }
    var on = [['pointerenter', enter], ['pointermove', pMove], ['pointerleave', pLeave], ['focus', fIn], ['blur', fOut], ['pointerdown', pDown], ['pointerup', pUp], ['pointercancel', pUp], ['contextmenu', menu], ['selectstart', sel]];
    on.forEach(function (x) { el.addEventListener(x[0], x[1]); }); el.addEventListener('click', click, true);
    el.classList.add('zr-has-tooltip');
    if (++tipG.uses === 1) tipListen(true);
    var done = false;
    return { el: el, update: set, detach: function () {
      if (done) return; done = true; if (tipG.pend === io) tipG.pend = null;
      clearTimeout(tE); clearTimeout(tU); clearTimeout(tP); if (trail) window.removeEventListener('pointermove', trail, true); trail = null;
      close(); if (tipG.skip === io) tipG.skip = null;
      on.forEach(function (x) { el.removeEventListener(x[0], x[1]); }); el.removeEventListener('click', click, true); el.classList.remove('zr-has-tooltip');
      if (desc) { desc.remove(); desc = null; if (own) el.setAttribute('aria-describedby', own); else el.removeAttribute('aria-describedby'); }
      if (--tipG.uses === 0) tipListen(false);
    } };
  }

export { attachTooltip };
