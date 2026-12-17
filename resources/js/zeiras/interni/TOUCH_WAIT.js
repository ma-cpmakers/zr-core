// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 2 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { useRef } from './useRef';
import { useEffect } from './useEffect';
import '../../../css/zeiras/KanbanBoard.css';

  /* il trascinamento col dito di DealPipeline e KanbanBoard (richieste 293 e 294): il drag HTML5 col tocco non parte. Una pressione ferma di 250 ms prende la scheda, e una copia segue il dito; sotto il dito la lavagna riceve gli stessi eventi del drag che il mouse le manda (dragstart sulla scheda, dragenter, dragover e dragleave dove passa il dito, drop dove l'ultimo dragover è stato fermato, dragend), così lo spostamento passa dagli stessi onMove e onChange del mouse. Vicino ai bordi la lavagna scorre da sola. Un dito che si muove prima dei 250 ms fa scorrere la pagina come sempre, e un tocco breve resta un clic. La penna come il dito; il mouse, la tastiera e «Sposta in…» come prima */
  var TOUCH_WAIT = 250, TOUCH_SLOP = 8, TOUCH_EDGE = 48, TOUCH_STEP = 16;
  var touchBusy = false, touchHeld = false, touchNow = null; /* una pressione alla volta (touchNow: la sua lavagna e come finirla); presa la scheda, il dito non fa più scorrere la pagina */
  function touchHold(e) { if (touchHeld) e.preventDefault(); }
  /* un evento del drag come lo manda il browser; false se chi lo riceve l'ha fermato */
  function touchSend(el, type, x, y, rel) {
    var ev;
    try { ev = new DragEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, relatedTarget: rel || null, dataTransfer: new DataTransfer() }); }
    catch (err) { ev = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, relatedTarget: rel || null }); }
    return el.dispatchEvent(ev);
  }
  /* di quanto scorre chi va da a a b col dito in d: 0 lontano dai bordi, al più TOUCH_STEP px a fotogramma, più veloce più il dito è vicino al bordo */
  function touchSpeed(d, a, b) { var pre = a + TOUCH_EDGE - d, post = d - b + TOUCH_EDGE; return pre > 0 ? -Math.min(TOUCH_STEP, TOUCH_STEP * pre / TOUCH_EDGE) : post > 0 ? Math.min(TOUCH_STEP, TOUCH_STEP * post / TOUCH_EDGE) : 0; }
  /* il primo contenitore che scorre in verticale da el in su; la pagina se nessuno */
  function touchScroller(el) {
    for (var u = el; u && u !== document.documentElement; u = u.parentElement) if (u.scrollHeight > u.clientHeight && /auto|scroll/.test(getComputedStyle(u).overflowY)) return u;
    return document.scrollingElement || document.documentElement;
  }
  /* la pressione `down` (pointerdown col dito o con la penna) su una scheda della lavagna `lanes`; key: l'attributo che dice quale scheda (data-deal-id, id); side: la lavagna la scorre di lato questo pezzo (la DealPipeline) e non il componente (la KanbanBoard lo fa da sé col dragover) */
  function touchPress(down, lanes, key, side) {
    var hit = down.target instanceof Element ? down.target : null, card = hit && hit.closest('.zr-card[draggable="true"]');
    /* un comando dentro la scheda (il «⋯», il voto: draggable="false") resta un comando */
    if (touchBusy || !card || !lanes.contains(card) || hit.closest('[draggable]') !== card) return;
    touchBusy = true;
    /* il drag del browser no: Safari su iOS e Chrome su Android, col dito fermo più di mezzo secondo, avviano il loro su una scheda draggable e si prendono il dito (pointercancel) */
    card.style.setProperty('-webkit-user-drag', 'none');
    var pid = down.pointerId, id = card.getAttribute(key) || '', x = down.clientX, y = down.clientY;
    var taken = false, ghost = null, dx = 0, dy = 0, raf = 0, lastLeft = lanes.scrollLeft, here = null;
    /* la scheda com'è adesso: se la lavagna si aggiorna mentre il dito la tiene (il modulo rinnova le fasi), quella toccata può essere uscita dal documento, e la sua al suo posto ha la stessa chiave */
    function alive() { if (card.isConnected) return card; var all = lanes.querySelectorAll('[' + key + ']'); for (var i = 0; i < all.length; i++) if (all[i].getAttribute(key) === id) return all[i]; return card; }
    /* chi sta sotto il dito; nel margine accanto alla lavagna, alla sua altezza, il dito conta come sul bordo, e sul padding della lavagna come sulla colonna accanto */
    function under() {
      var b = lanes.getBoundingClientRect(), cs = getComputedStyle(lanes), inside = y >= b.top && y <= b.bottom;
      var q = document.elementFromPoint(inside ? Math.min(Math.max(x, b.left + 1), b.right - 1) : x, y);
      return inside && q === lanes ? document.elementFromPoint(Math.min(Math.max(x, b.left + parseFloat(cs.paddingLeft) + 1), b.right - parseFloat(cs.paddingRight) - 1), y) : q;
    }
    /* il dragover a chi sta sotto il dito nella lavagna, true se l'ha fermato (lì la scheda si lascia); chi arriva riceve dragenter e chi c'era dragleave, anche quando il dito esce dalla lavagna */
    function over() {
      var q = under(), inLanes = q && lanes.contains(q) ? q : null;
      if (inLanes !== here) { if (inLanes) touchSend(inLanes, 'dragenter', x, y, here); if (here) touchSend(here, 'dragleave', x, y, q); here = inLanes; }
      return !!inLanes && !touchSend(inLanes, 'dragover', x, y);
    }
    function follow() { if (ghost) ghost.style.transform = 'translate(' + (x - dx) + 'px, ' + (y - dy) + 'px)'; }
    /* i bordi che contano sono quelli che si vedono: una colonna o una lavagna che esce dallo schermo scorre quando il dito arriva al bordo dello schermo */
    function scroll() {
      var b = lanes.getBoundingClientRect(), col = touchScroller(under()), page = col === document.scrollingElement || col === document.documentElement;
      var r = page ? { top: 0, bottom: innerHeight } : col.getBoundingClientRect();
      var vx = side ? touchSpeed(x, Math.max(b.left, 0), Math.min(b.right, innerWidth)) : 0, vy = touchSpeed(y, Math.max(r.top, 0), Math.min(r.bottom, innerHeight));
      var moved = lanes.scrollLeft !== lastLeft; /* anche quando a scorrere, dal fotogramma di prima, è stata la board: sotto il dito fermo è arrivata un'altra lista */
      if (vx) lanes.scrollLeft += vx;
      col.scrollTop += vy;
      lastLeft = lanes.scrollLeft;
      if (vx || vy || moved) over();
      raf = requestAnimationFrame(scroll);
    }
    function take() {
      if (!card.isConnected) { end(); return; }
      var r = card.getBoundingClientRect();
      ghost = card.cloneNode(true);
      ghost.removeAttribute(key); ghost.removeAttribute('id'); ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
      ghost.classList.add('zr-card-ghost'); ghost.style.width = r.width + 'px';
      dx = x - r.left; dy = y - r.top; follow();
      document.body.appendChild(ghost);
      taken = touchHeld = true;
      /* i touchmove vanno alla scheda toccata anche quando è uscita dal documento, e da lì non arrivano più alla lavagna: li ascolta anche lei */
      card.addEventListener('touchmove', touchHold, { passive: false });
      touchSend(card, 'dragstart', x, y);
      raf = requestAnimationFrame(scroll);
    }
    function move(e) {
      if (e.pointerId !== pid) return;
      if (!taken && Math.hypot(e.clientX - x, e.clientY - y) > TOUCH_SLOP) { end(); return; }
      if (taken) { x = e.clientX; y = e.clientY; follow(); over(); }
    }
    function up(e) {
      if (e.pointerId !== pid) return;
      if (taken) {
        x = e.clientX; y = e.clientY;
        if (over() && here) touchSend(here, 'drop', x, y); /* come il browser: drop solo dove l'ultimo dragover è stato fermato */
        touchSend(alive(), 'dragend', x, y);
        /* il clic che il browser manda dopo il dito alzato non apre la scheda appena lasciata; se non lo manda, il clic dopo una nuova pressione resta un clic */
        addEventListener('click', stopClick, true);
        addEventListener('pointerdown', unstop, { capture: true, once: true });
        setTimeout(unstop, 400);
      }
      end();
    }
    function cancel(e) { if (e.pointerId !== pid) return; if (taken) touchSend(alive(), 'dragend', x, y); end(); }
    /* presa la scheda, il dito non apre il menu del browser né seleziona il testo; il drag vero del browser non parte */
    function block(e) { if (e.type === 'dragstart' ? e.isTrusted : taken) e.preventDefault(); }
    function unstop() { removeEventListener('click', stopClick, true); }
    function stopClick(e) { e.preventDefault(); e.stopPropagation(); unstop(); }
    var timer = setTimeout(take, TOUCH_WAIT);
    touchNow = { lanes: lanes, end: end };
    var listen = [['pointermove', move], ['pointerup', up], ['pointercancel', cancel], ['contextmenu', block], ['dragstart', block], ['selectstart', block]];
    function end() {
      touchHeld = false;
      card.style.removeProperty('-webkit-user-drag');
      card.removeEventListener('touchmove', touchHold);
      clearTimeout(timer); cancelAnimationFrame(raf);
      if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
      listen.forEach(function (l) { removeEventListener(l[0], l[1], true); });
      touchBusy = false; touchNow = null;
    }
    listen.forEach(function (l) { addEventListener(l[0], l[1], { capture: true, passive: false }); });
  }
  /* la lavagna ascolta il dito dal suo primo disegno: Chromium decide quando il dito si posa se i suoi touchmove si possono fermare, e lo sono solo se chi sta sotto ha già chi li ascolta senza passive */
  function useTouchDrag(ref, key, side) {
    var held = useRef(null);
    /* il touchmove senza passive solo da quando la lavagna ha schede che si trascinano: una board in sola lettura lascia scorrere il dito senza aspettare la pagina (revisione del lotto 0536, R2) */
    useEffect(function () {
      var el = ref.current; if (!el || held.current === el || !el.querySelector('.zr-card[draggable="true"]')) return;
      held.current = el; el.addEventListener('touchmove', touchHold, { passive: false });
    });
    useEffect(function () {
      var el = ref.current; if (!el) return;
      function down(e) { if (/touch|pen/.test(e.pointerType)) touchPress(e, el, key, side); }
      el.addEventListener('pointerdown', down, true);
      return function () {
        el.removeEventListener('pointerdown', down, true); el.removeEventListener('touchmove', touchHold, { passive: false }); held.current = null;
        if (touchNow && touchNow.lanes === el) touchNow.end(); /* smontata mentre il dito tiene una scheda (una navigazione): la copia, gli ascolti e lo scorrimento finiscono con lei (R3) */
      };
    }, []);
  }

export { useTouchDrag };
